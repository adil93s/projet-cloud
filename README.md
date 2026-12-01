# Billetterie — projet Cloud (EFREI)

Plateforme de billetterie d'événements construite en microservices, conteneurisée
avec Docker et déployée sur Kubernetes derrière une gateway Istio.

Projet réalisé en binôme : **Aïssa MEHENNI et Adil CHETOUANI** — cours *Cloud Integration* (B. Charroux).

![CI](https://github.com/adil93s/projet-cloud/actions/workflows/ci.yml/badge.svg)

## Fonctionnalités

- Catalogue des événements à venir (concerts, théâtre, sport, festivals, conférences) avec filtre par catégorie
  et jauge de remplissage.
- Réservation de 1 à 10 places, sans survente possible même en cas de réservations simultanées.
- « Mes billets » : retrouver ses réservations par adresse e-mail et les annuler (les places sont remises en vente).
- Mode dégradé : si le catalogue tombe, la réservation renvoie un message clair (503) au lieu d'une erreur technique.

## Architecture

```mermaid
flowchart LR
    user([Navigateur])
    subgraph cluster["Cluster Kubernetes (minikube / GKE)"]
        gw["Istio Ingress Gateway<br/>HTTPS · redirection HTTP"]
        subgraph ns["namespace billetterie · mTLS STRICT · deny-all"]
            front["frontend<br/>Next.js + HeroUI"]
            booking["booking-service<br/>Spring Boot 4 · REST"]
            catalog["catalog-service<br/>Spring Boot 4 · REST + gRPC"]
            pg[("PostgreSQL 18<br/>StatefulSet + PVC")]
        end
        obs["Prometheus · Kiali · Grafana"]
    end
    user -- "HTTPS" --> gw
    gw -- "/" --> front
    gw -- "/api/bookings" --> booking
    gw -- "/api/events (GET)" --> catalog
    booking -- "gRPC ReserveSeats / ReleaseSeats" --> catalog
    booking -- "JDBC · base booking" --> pg
    catalog -- "JDBC · base catalog" --> pg
    obs -. "métriques Envoy" .-> ns
```

| Composant | Techno | Rôle |
|---|---|---|
| `services/catalog-service` | Spring Boot 4.2, REST + **serveur gRPC**, JPA, Flyway | Événements et places disponibles (décrément atomique) |
| `services/booking-service` | Spring Boot 4.2, REST, **client gRPC**, JPA, Flyway | Réservations : réserve/libère les places auprès du catalogue en gRPC |
| `proto/` | Protocol Buffers | Contrat gRPC partagé, compilé par les deux services |
| `frontend` | Next.js 16 + HeroUI v3 (Tailwind 4) | Interface : liste des événements, réservation, mes billets |
| `k8s/base` | Kubernetes, Istio | Déploiements, services, PostgreSQL, gateway, mTLS, RBAC, NetworkPolicy |
| `k8s/overlays` | Kustomize | `dev` (minikube) et `cloud` (GKE : HPA, PDB, multi-zones) |
| `scripts/` | Bash | Installation d'Istio/observabilité, secrets et certificat générés (jamais dans git) |

Détails, choix techniques et correspondance avec le barème : [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Avancement (barème du sujet)

- [x] Un service en local : Dockerfile, image Docker Hub (`aissiuuuu/*`, publiée par `make images-push` ou la CI), Deployment et Service Kubernetes (10/20)
- [x] Gateway : Istio Ingress Gateway, `Gateway` + `VirtualService` (12/20)
- [x] Deuxième service relié au premier en **gRPC**, service mesh Istio, circuit breaker, Kiali (14/20)
- [x] Base de données : H2 en mémoire puis PostgreSQL (StatefulSet, PVC, ConfigMap, Secret, Flyway) (16/20)
- [x] Sécurisation du cluster : RBAC, mTLS STRICT, AuthorizationPolicy, NetworkPolicy, HTTPS, Pod Security « restricted », scan d'images (18/20)
- [x] Déploiement cloud : overlay GKE et procédure prêts ([docs/CLOUD.md](docs/CLOUD.md)) (20/20, bonus)
- [x] Bonus : gRPC entre services, front-end Next.js soigné, CI GitHub Actions, images multi-architecture signées

## Prérequis

| Outil | Version testée |
|---|---|
| Docker Desktop (buildx) | 29.2 |
| minikube | 1.39.0 (Kubernetes 1.37) |
| kubectl (Kustomize intégré) | 1.34 |
| Helm | 4.2 |
| JDK | 17 ou plus récent (le code cible Java 17) |
| Node.js | 26 LTS (uniquement pour développer le front) |

Ressources : minikube avec 6 CPU et 6 Go de RAM, environ 15 Go d'espace disque libre.

## Démarrage rapide (5 commandes)

```bash
make cluster    # minikube : driver docker, 6 CPU, 6 Go, CNI Calico
make istio      # Istio 1.32 + Istio CNI (Helm)
make images     # build des 3 images et chargement dans minikube
make deploy     # secrets aléatoires, certificat TLS, PostgreSQL et microservices
make demo       # https://localhost:8443
```

Puis ouvrir **https://localhost:8443** (certificat auto-signé à accepter) ou :

```bash
curl -k https://localhost:8443/api/events
```

Autres commandes : `make help` (liste complète), `make test`, `make validate`, `make scan`,
`make observability` (Prometheus, Kiali, Grafana), `make images-push` (Docker Hub, multi-arch).

Script de démonstration en 3 minutes : [docs/DEMO.md](docs/DEMO.md).

## API

| Méthode | Chemin | Description |
|---|---|---|
| `GET` | `/api/events?category=CONCERT` | Événements à venir (filtre optionnel) |
| `GET` | `/api/events/{id}` | Détail d'un événement |
| `POST` | `/api/bookings` | Réserver `{eventId, quantity, customerName, customerEmail}` |
| `GET` | `/api/bookings?email=…` | Réservations d'un client |
| `GET` | `/api/bookings/{reference}` | Détail d'une réservation |
| `POST` | `/api/bookings/{reference}/cancel` | Annuler (libère les places via gRPC) |

Les erreurs suivent la RFC 9457 (`application/problem+json`) : 404, 409 (plus assez de places), 503 (catalogue indisponible).
`POST /api/events` existe mais n'est volontairement **pas exposé** par la gateway (AuthorizationPolicy).

## Développement local

```bash
cd services/catalog-service && ./mvnw spring-boot:run          # REST :8080, gRPC :9090, base H2
cd services/booking-service && SERVER_PORT=8081 ./mvnw spring-boot:run
cd frontend && npm install && npm run dev                      # http://localhost:3000, /api relayé vers :8080 et :8081
```

Sans variable `DB_URL`, les services utilisent H2 en mémoire (mode PostgreSQL) avec les mêmes migrations Flyway.

## CI/CD

`.github/workflows/ci.yml` : tests Java 17 des deux services, lint/typage/build du front, validation
kubeconform des manifests et shellcheck des scripts. Sur un tag `v*` : build **multi-architecture**
(amd64/arm64) et publication sur Docker Hub, SBOM et provenance, scan Trivy bloquant, signature cosign.
Secrets à configurer dans le dépôt GitHub : `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`.

---

*Aïssa MEHENNI et Adil CHETOUANI*
