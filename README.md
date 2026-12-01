# Billetterie — projet Cloud (EFREI)

Plateforme de billetterie d'événements (concerts, théâtre, sport, conférences,
festivals) construite en **microservices Spring Boot** qui communiquent en
**REST et gRPC**, conteneurisée avec **Docker**, déployée sur **Kubernetes**
derrière une **gateway Istio**, avec un front **Next.js + HeroUI**.

Projet réalisé en binôme : Adil Chetouani et Aïssa Mehenni.

**Déployé sur Azure Kubernetes Service** avec une adresse publique en HTTPS (Let's Encrypt).
Le cluster est arrêté entre les démos pour préserver le crédit étudiant : `make aks-up` le
relance et affiche l'adresse (voir [docs/CLOUD.md](docs/CLOUD.md)).

## Architecture

```mermaid
flowchart LR
    U([Navigateur]) -- HTTPS --> GW[Istio ingress gateway]
    subgraph cluster [namespace billetterie · mTLS STRICT]
        GW -- "/" --> FE[frontend<br/>Next.js + HeroUI]
        GW -- "/api/events (GET)" --> CAT[catalog-service<br/>REST + serveur gRPC]
        GW -- "/api/bookings" --> BK[booking-service<br/>REST + client gRPC]
        BK -- "gRPC ReserveSeats / ReleaseSeats" --> CAT
        CAT --> PG[(PostgreSQL<br/>base catalog)]
        BK --> PG2[(PostgreSQL<br/>base booking)]
    end
```

| Composant | Techno | Rôle |
|---|---|---|
| [`services/catalog-service`](services/catalog-service) | Spring Boot 4.2, JPA, Flyway | Événements (API REST publique) et stock de places (API gRPC interne, réservation atomique) |
| [`services/booking-service`](services/booking-service) | Spring Boot 4.2, client gRPC | Réservations : réserve les places au catalogue en gRPC, rend les places si l'enregistrement échoue ou à l'annulation |
| [`proto/`](proto/billetterie/catalog/v1/catalog.proto) | Protocol Buffers | Contrat gRPC partagé entre les deux services |
| [`frontend`](frontend) | Next.js 16, HeroUI v3, Tailwind 4 | Programme, page événement et réservation, « Mes billets » |
| [`k8s`](k8s) | Kustomize, Istio | Déploiements, gateway, routage, mTLS, autorisations, NetworkPolicy, RBAC |
| PostgreSQL 17 | StatefulSet + volume persistant | Une base et un utilisateur par service (*database per service*) |

## Barème du sujet

| Palier | Réalisation |
|---|---|
| **10/20** — un service, Docker, Docker Hub, Deployment, Service | Dockerfiles multi-étapes non root ; images publiées sur Docker Hub (`adil93r/billetterie-catalog`, `-booking`, `-frontend`, amd64 + arm64) ; [`k8s/catalog`](k8s/catalog) |
| **12/20** — gateway | Istio ingress gateway + VirtualService ([`k8s/istio`](k8s/istio)) : routage par chemin, timeouts, retries sur les lectures, disjoncteur |
| **14/20** — deuxième service relié | `booking-service` appelle `catalog-service` en **gRPC** (bonus) à travers le mesh |
| **16/20** — base de données | H2 en mémoire en dev (étape « in memory » du sujet), PostgreSQL en conteneur et sur Kubernetes, migrations Flyway |
| **18/20** — sécurité | mTLS STRICT, AuthorizationPolicy en refus par défaut, NetworkPolicy (Calico), RBAC, HTTPS, Pod Security « restricted », Secrets jamais commités, sortie Internet bloquée, scans Trivy en CI |
| **20/20** — cloud | Déployé sur **Azure Kubernetes Service** (Danemark de l'Est, 2 nœuds) avec les mêmes manifests et l'overlay [`overlays/cloud`](overlays/cloud) (HPA, PodDisruptionBudget, répartition sur les nœuds) ; adresse publique en HTTPS, certificat **Let's Encrypt** obtenu par **cert-manager**. Variante **Google Cloud (GKE)** prête : `make gke-up` ([docs/CLOUD.md](docs/CLOUD.md)) |
| Bonus | gRPC, front-end, CI GitHub Actions, Istio par **Helm**, observabilité (**Prometheus, Kiali, Grafana**), images signées (**cosign**, SBOM, provenance SLSA) |

## Lancer le projet

### En local avec Docker Compose

```bash
docker compose up --build
```

Puis ouvrir http://localhost:8000. Une gateway nginx reproduit le routage d'Istio :
`/api/events` vers le catalogue, `/api/bookings` vers les réservations, le reste
vers le front. Seule la gateway est exposée.

### Sur Kubernetes (minikube + Istio), en une commande

Prérequis : Docker, `minikube`, `kubectl`, `istioctl`, `openssl`.

```bash
./scripts/minikube-up.sh            # construit les images en local
PULL=1 ./scripts/minikube-up.sh     # ou utilise les images de Docker Hub
```

Le script crée un cluster avec Calico (pour que les NetworkPolicy soient
appliquées), installe Istio ([`infra/istio/install.yaml`](infra/istio/install.yaml)),
génère le certificat HTTPS et les mots de passe, puis applique `k8s/`. Ensuite :

```bash
kubectl -n istio-system port-forward svc/istio-ingressgateway 8443:443
```

et ouvrir https://localhost:8443 (certificat auto-signé).

### Variante pas à pas, avec Helm

Le [`Makefile`](Makefile) enchaîne les mêmes étapes (`make help`), avec Istio installé par
les charts Helm officiels au lieu d'istioctl :

```bash
make cluster istio deploy    # minikube, Istio (Helm), application
make observability           # Prometheus, Kiali, Grafana
make demo                    # https://localhost:8443
make kiali                   # graphe du mesh : http://localhost:20001
```

Déroulé de soutenance en 3 minutes : [docs/DEMO.md](docs/DEMO.md).

### Dans le cloud (Azure AKS, ou Google GKE)

```bash
az login && make aks-up                 # Azure : crée ou relance le cluster, affiche l'adresse
make aks-down                           # arrête le cluster entre les démos
PROJECT=<id> make gke-up                # variante Google Cloud, même overlay
```

Les scripts créent le cluster, installent Istio et cert-manager, demandent un certificat
Let's Encrypt pour `billetterie.<ip>.sslip.io` puis appliquent `overlays/cloud` avec les
images Docker Hub. Régions, tailles de VM, coûts et arrêt : [docs/CLOUD.md](docs/CLOUD.md).

### Développement

```bash
cd services/catalog-service && ./mvnw spring-boot:run   # H2 en mémoire, REST :8081, gRPC :9090
cd services/booking-service && ./mvnw spring-boot:run   # H2 en mémoire, REST :8082
cd frontend && npm install && API_PROXY_URL=http://localhost:8000 npm run dev
```

## API

| Méthode | Chemin | Service | Exposé par la gateway |
|---|---|---|---|
| `GET` | `/api/events?category=CONCERT` | catalog | oui |
| `GET` | `/api/events/{id}` | catalog | oui |
| `POST` | `/api/events` | catalog | **non** (refusé par Istio : 403) |
| `POST` | `/api/bookings` | booking | oui |
| `GET` | `/api/bookings?email=…` | booking | oui |
| `GET` | `/api/bookings/{référence}` | booking | oui |
| `POST` | `/api/bookings/{référence}/cancel` | booking | oui |
| gRPC | `billetterie.catalog.v1.CatalogService/*` | catalog :9090 | **non** (booking-service uniquement) |

Erreurs au format `application/problem+json` : 404 événement inconnu, 409 plus
assez de places, 503 catalogue indisponible (échéance gRPC de 3 s).

## Sécurité

| Mesure | Où | Vérification |
|---|---|---|
| mTLS obligatoire entre pods | [`peer-authentication.yaml`](k8s/security/peer-authentication.yaml) | un pod hors mesh ne joint pas le catalogue |
| Autorisations par identité (refus par défaut) | [`authorization-policies.yaml`](k8s/security/authorization-policies.yaml) | `POST /api/events` → 403 ; le front ne peut pas appeler le catalogue |
| Isolation réseau L3/L4 | [`network-policies.yaml`](k8s/security/network-policies.yaml) | appliquée par Calico |
| RBAC | [`rbac.yaml`](k8s/security/rbac.yaml) | `kubectl auth can-i get secrets -n billetterie --as=aissa --as-group=billetterie:devs` → no |
| HTTPS, HTTP redirigé | [`gateway.yaml`](k8s/istio/gateway.yaml) ; Let's Encrypt sur AKS, [`gen-tls.sh`](scripts/gen-tls.sh) en local | `curl -I http://…` → 301 |
| Pods durcis | namespace en Pod Security `restricted` | non root, lecture seule, aucune capability, seccomp |
| Secrets | [`gen-secrets.sh`](scripts/gen-secrets.sh) + `secretGenerator` | mots de passe aléatoires, jamais commités |
| Sortie Internet bloquée | `outboundTrafficPolicy: REGISTRY_ONLY` | les pods ne joignent que les services du mesh |
| Images et manifests scannés | Trivy en CI, [`.trivyignore`](.trivyignore) justifié | Guava corrigée (CVE HIGH) |
| Registre | publication en CI avec un jeton d'accès Docker Hub, jamais le mot de passe | secrets GitHub `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN` |
| Chaîne d'approvisionnement | images publiées avec SBOM et provenance SLSA, signées par cosign (sans clé, identité OIDC GitHub) | `cosign verify` sur l'image publiée |

## Intégration continue

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) : tests Maven des deux
services, lint + typage + build du front, rendu kustomize et contrôle Trivy des
manifests ; sur `main`, build des images, scan de vulnérabilités, puis publication
multi-architecture sur Docker Hub (`adil93r/billetterie-*`, tags `0.1.0`, `latest`,
`sha-…`) avec SBOM, provenance et signature cosign.

## Structure

```
proto/                 contrat gRPC
services/              catalog-service, booking-service (Spring Boot)
frontend/              Next.js + HeroUI
k8s/                   manifests (kustomize) : app, istio/, security/
overlays/cloud/        overlay cloud : HPA, PodDisruptionBudget, répartition, images Docker Hub
infra/                 Istio (istioctl et Helm), gateway nginx (compose), cert-manager (cloud)
scripts/               minikube-up, aks-up/down, gke-up/down, Istio Helm, observabilité, images, secrets, TLS
docs/                  CLOUD.md (AKS et GKE), DEMO.md (démo de 3 minutes)
Makefile               raccourcis : make help
docker-compose.yml     environnement local complet
```

## Suite

- Nom de domaine dédié à la place de sslip.io.
- Déploiement continu : la CI pousse les images, le compte `ci-deployer` (RBAC) mettrait à jour le cluster.
