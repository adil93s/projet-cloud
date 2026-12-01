# Billetterie — projet Cloud (EFREI)

Plateforme de billetterie d'événements construite en microservices, conteneurisée
avec Docker et déployée sur Kubernetes derrière une gateway Istio.

Projet réalisé en binôme : Adil Chetouani et Aïssa Mehenni.

## Architecture

```
                        ┌──────────────────────────────┐
  navigateur ──HTTPS──▶ │   Istio ingress gateway      │
                        └──────┬───────────┬───────────┘
                               │ /         │ /api/*
                               ▼           ▼
                        ┌──────────┐  ┌─────────────────┐   gRPC   ┌─────────────────┐
                        │ frontend │  │ booking-service │ ───────▶ │ catalog-service │
                        │ Next.js  │  │  REST (Spring)  │          │ REST + gRPC     │
                        └──────────┘  └────────┬────────┘          └────────┬────────┘
                                               │                            │
                                               ▼                            ▼
                                        ┌────────────────────────────────────────┐
                                        │              PostgreSQL                │
                                        └────────────────────────────────────────┘
```

| Composant | Techno | Rôle |
|---|---|---|
| `services/catalog-service` | Spring Boot 4, REST + gRPC | Événements et places disponibles |
| `services/booking-service` | Spring Boot 4, REST, client gRPC | Réservations, réserve les places auprès du catalogue en gRPC |
| `frontend` | Next.js + HeroUI | Interface : liste des événements, réservation, mes billets |
| `k8s` | Kubernetes, Istio | Déploiements, services, gateway, mTLS, RBAC, NetworkPolicy |

## Avancement (barème du sujet)

- [ ] Un service en local : Dockerfile, image sur Docker Hub, Deployment et Service Kubernetes (10/20)
- [ ] Gateway (12/20)
- [ ] Deuxième service relié au premier (14/20)
- [ ] Base de données (16/20)
- [ ] Sécurisation du cluster (18/20)
- [ ] Déploiement cloud (20/20)
- [ ] Bonus : gRPC entre services, front-end
