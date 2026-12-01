# Démo en 3 minutes

## Avant la démo (hors chrono)

```bash
make up                 # ou : make cluster istio deploy   (sans istioctl)
make observability      # Prometheus, Kiali, Grafana
make demo               # terminal 1 : https://localhost:8443
make kiali              # terminal 2 : http://localhost:20001
```

Ouvrir https://localhost:8443 (accepter le certificat auto-signé) et Kiali : *Traffic Graph*,
namespace `billetterie`, options *Security* et *Traffic Rate*. Terminal 3 pour la suite :

```bash
alias k="kubectl -n billetterie"
```

## 0:00 – 0:30 · Ce qui tourne

```bash
k get pods              # 7 pods en 2/2 : l'application + le sidecar Envoy d'Istio
```

> « Deux microservices Spring Boot, le front Next.js et PostgreSQL, deux réplicas par service,
> chacun avec son sidecar Istio. »

## 0:30 – 1:15 · Parcours utilisateur

1. Programme : filtrer par catégorie, ouvrir un événement.
2. Réserver des places : référence `BLT-…` et places restantes mises à jour.
3. « Mes billets » : retrouver la réservation par e-mail, l'annuler.

```bash
# L'appel gRPC booking-service -> catalog-service vu par Envoy (journal d'accès du sidecar)
k logs -l app=booking-service -c istio-proxy --tail=200 | grep -o '"POST /billetterie.catalog.v1.CatalogService/[A-Za-z]* HTTP/2" [0-9]*'
```

## 1:15 – 1:45 · Panne du catalogue

```bash
k scale deploy/catalog-service --replicas=0
```

Réserver dans le navigateur : erreur claire (HTTP 503 « Catalogue indisponible »), pas de plantage.

```bash
k scale deploy/catalog-service --replicas=2 && k rollout status deploy/catalog-service
```

## 1:45 – 2:30 · Sécurité

```bash
curl -s -o /dev/null -w "%{http_code} -> %{redirect_url}\n" http://localhost:8088/    # 301 vers HTTPS
curl -sk -X POST https://localhost:8443/api/events -H 'Content-Type: application/json' -d '{}'; echo   # 403
# mTLS STRICT : un appel en clair vers le port gRPC est coupé (code 56)
k exec deploy/booking-service -c istio-proxy -- curl -sS -m 3 http://catalog-service:9090/; echo "code $?"
# NetworkPolicy : booking-service ne peut pas joindre le port HTTP du catalogue (timeout, code 28)
k exec deploy/booking-service -c istio-proxy -- curl -sS -m 3 http://catalog-service:8081/; echo "code $?"
# RBAC
kubectl auth can-i get secrets -n billetterie --as=dev --as-group=billetterie:devs                        # no
kubectl auth can-i patch deployments -n billetterie --as=system:serviceaccount:billetterie:ci-deployer   # yes
```

Dans Kiali : cadenas mTLS sur toutes les flèches et arête gRPC booking-service → catalog-service.

## 2:30 – 3:00 · Persistance et cloud

```bash
k delete pod postgres-0 && k rollout status statefulset/postgres
curl -sk "https://localhost:8443/api/bookings?email=<e-mail utilisé>" | head -c 300; echo
```

> « Les données survivent au redémarrage grâce au volume persistant. Le même `k8s/` tourne sur
> Azure (AKS) avec `overlays/cloud` (autoscaling, PodDisruptionBudget, répartition sur les nœuds)
> et une adresse publique en HTTPS Let's Encrypt ; la variante Google Cloud est prête
> (`make gke-up`) : voir docs/CLOUD.md. »

*Aïssa MEHENNI et Adil CHETOUANI*
