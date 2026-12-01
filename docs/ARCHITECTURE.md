# Architecture et choix techniques

## Vue d'ensemble

```mermaid
sequenceDiagram
    autonumber
    actor U as Navigateur
    participant G as Istio Gateway (HTTPS)
    participant B as booking-service
    participant C as catalog-service
    participant DB as PostgreSQL
    U->>G: POST /api/bookings {eventId, quantity, ...}
    G->>B: HTTP (mTLS, identité istio-ingressgateway)
    B->>C: gRPC ReserveSeats (mTLS, identité booking-service, délai 3 s)
    C->>DB: UPDATE events SET available_seats = available_seats - q WHERE available_seats >= q
    C-->>B: EventSummary (titre, lieu, prix, places restantes)
    B->>DB: INSERT INTO bookings ...
    B-->>G: 201 Created {reference: "BK-…", totalPrice}
    G-->>U: 201
```

- **Pas de survente** : le décrément des places est une requête SQL conditionnelle unique, doublée d'une
  contrainte `CHECK (available_seats BETWEEN 0 AND capacity)` en base.
- **Cohérence entre services** : si l'enregistrement de la réservation échoue après la réservation des
  places, `booking-service` libère les places (compensation, `ReleaseSeats`).
- **Erreurs** : les codes gRPC (`NOT_FOUND`, `FAILED_PRECONDITION`, `INVALID_ARGUMENT`, `UNAVAILABLE`) sont
  traduits en erreurs HTTP RFC 9457 (404, 409, 400, 503).

## Pourquoi gRPC entre les services, REST à l'extérieur

Le contrat `proto/billetterie/catalog/v1/catalog.proto` est typé, versionné (`v1`) et compilé par les deux
services (plugin `protobuf-maven-plugin`, protoc et grpc-java versionnés par Spring Boot 4.2). Le navigateur
et les outils (curl) restent en REST/JSON, plus simple à consommer et à exposer derrière la gateway.

## Service mesh (Istio 1.32)

| Ressource | Rôle |
|---|---|
| `Gateway` | Point d'entrée unique, TLS (secret `billetterie-tls`), redirection HTTP → HTTPS |
| `VirtualService billetterie` | Routage par préfixe : `/api/bookings`, `/api/events`, `/` (front), délais et nouvelles tentatives |
| `VirtualService catalog-service-internal` | Trafic est-ouest gRPC : délai 5 s, nouvelles tentatives sur erreurs de transport uniquement |
| `DestinationRule` | Pool de connexions et **circuit breaker** (`outlierDetection` : éjection après 3 erreurs 5xx) |
| Sidecars + Istio CNI | Pas de conteneur d'init privilégié, ce qui permet d'imposer Pod Security « restricted » |
| Prometheus, Kiali, Grafana | Métriques Envoy (`istio_requests_total`, dont `request_protocol="grpc"`), graphe du mesh |

## Données

- Une instance PostgreSQL 18 (StatefulSet, PVC via `volumeClaimTemplates`, Service headless).
- **Une base et un rôle par microservice** (`catalog`/`catalog_app`, `booking`/`booking_app`) créés par un
  script d'initialisation (ConfigMap). `CONNECT` est retiré à `PUBLIC` : un service ne peut pas lire la base de l'autre.
- Schéma géré par **Flyway** ; Hibernate est en mode `validate`. Les mêmes migrations tournent sur H2
  (mode PostgreSQL) en local et dans les tests.
- Paramètres de connexion dans la ConfigMap `database-config`, mots de passe dans le Secret
  `postgres-credentials`, généré aléatoirement par `scripts/create-secrets.sh` (jamais dans git).

## Sécurité (défense en profondeur)

| Couche | Mesure |
|---|---|
| Entrée | HTTPS (TLS ≥ 1.2), HTTP redirigé ; seules les routes nécessaires sont exposées |
| Identité | Un ServiceAccount par composant, jeton API non monté (`automountServiceAccountToken: false`) |
| Transport | `PeerAuthentication` **STRICT** : tout le trafic interne est chiffré et authentifié (mTLS) |
| Autorisation L7 | `AuthorizationPolicy` deny-all + règles par identité SPIFFE, méthode, port et chemin |
| Réseau L3/L4 | `NetworkPolicy` default-deny en entrée **et** en sortie (Calico / GKE Dataplane V2) |
| Pods | non-root, système de fichiers en lecture seule, aucune capability, seccomp `RuntimeDefault`, Pod Security « restricted » imposé sur le namespace |
| Accès au cluster | RBAC : `ops-viewer` (lecture seule, sans Secrets) et `ci-deployer` (mise à jour d'images de 3 Deployments nommés) |
| Images | Multi-stage, JRE seul, utilisateur non root ; scan Trivy (local et CI, bloquant) ; signature cosign et SBOM en CI |
| Secrets | Aucun secret dans git ; mots de passe et certificat générés dans le cluster ; identifiants Docker Hub dans les secrets GitHub |

## Critère de notation → preuve dans le dépôt

| Palier / critère | Preuve |
|---|---|
| **10/20** Service REST en local | `services/catalog-service` (Spring Boot 4.2, Actuator liveness/readiness, 15 tests) |
| Dockerfile | `services/Dockerfile` (multi-stage, couches Spring Boot, utilisateur 10001), `frontend/Dockerfile` |
| Image Docker Hub | `docker.io/aissiuuuu/{catalog-service,booking-service,frontend}`, `make images-push`, job `images` de la CI |
| Deployment + Service | `k8s/base/catalog/deployment.yaml` (requests/limits, sondes startup/liveness/readiness), `service.yaml` |
| **12/20** Gateway | `k8s/base/istio/gateway.yaml`, `virtualservice.yaml`, `scripts/install-istio.sh` |
| **14/20** Deuxième service relié | `services/booking-service` → `GrpcCatalogClient.java` ; serveur `CatalogGrpcService.java` ; contrat `proto/` |
| Service mesh | Injection sidecar (`k8s/base/namespace.yaml`), `catalog-destinationrule.yaml` (circuit breaker), `catalog-internal-virtualservice.yaml` |
| Observabilité | `scripts/install-observability.sh` (Prometheus, Kiali, Grafana) |
| **16/20** Base de données | H2 en mémoire (profil par défaut), PostgreSQL : `k8s/base/postgres/*` (StatefulSet, PVC, ConfigMap, Secret), migrations `src/main/resources/db/migration` |
| **18/20** RBAC | `k8s/base/security/serviceaccounts.yaml`, `rbac.yaml` |
| mTLS | `k8s/base/security/peer-authentication.yaml` (STRICT) |
| Autorisations | `k8s/base/security/authorization-policies.yaml`, `network-policies.yaml` |
| HTTPS | `gateway.yaml` (port 443, `httpsRedirect`), `scripts/generate-tls.sh` |
| Sécurisation des images / registre | `securityContext` des Deployments, Pod Security « restricted », `make scan`, CI : Trivy + cosign + SBOM |
| **20/20** Cloud | `k8s/overlays/cloud` (HPA, PDB, multi-zones), `docs/CLOUD.md` (GKE pas à pas) |
| Bonus gRPC | `proto/billetterie/catalog/v1/catalog.proto`, métriques `request_protocol="grpc"` dans Prometheus |
| Front-end | `frontend/` (Next.js 16, HeroUI v3, responsive, états de chargement et d'erreur) |
| Qualité | `.github/workflows/ci.yml`, `Makefile`, 23 tests Java, kubeconform, shellcheck, actionlint |

## Versions

| Composant | Version |
|---|---|
| Java (cible) | 17 (images `eclipse-temurin:17-jre`) |
| Spring Boot / Spring gRPC | 4.2.0 / 1.1.2 (grpc-java 1.84.1, protobuf 4.36.2) |
| PostgreSQL | 18.7 (`postgres:18.7-alpine3.24`) |
| Next.js / React / HeroUI | 16.4.6 / 19.3.0 / 3.2.8 |
| Node.js (image du front) | 26.14.0 LTS |
| Kubernetes (minikube) | 1.37.0 (minikube 1.39.0, CNI Calico) |
| Istio | 1.32.0 (Helm, sidecar + Istio CNI) |

*Aïssa MEHENNI et Adil CHETOUANI*
