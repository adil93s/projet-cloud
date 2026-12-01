# Démo en 3 minutes

## Avant la démo (hors chrono)

```bash
make cluster istio observability images deploy   # si l'environnement n'existe pas encore
make demo                                        # terminal 1 : https://localhost:8443
kubectl -n istio-system port-forward svc/kiali 20001:20001   # terminal 2 : http://localhost:20001
```

Ouvrir https://localhost:8443 dans le navigateur (accepter le certificat auto-signé) et Kiali
(*Traffic Graph*, namespace `billetterie`, afficher *Security*). Terminal 3 pour les commandes ci-dessous.

```bash
alias k="kubectl -n billetterie"
```

## 0:00 – 0:30 · Architecture déployée

```bash
k get pods            # 4 pods en 2/2 : application + sidecar Envoy
k get svc,pvc
```

> « Trois microservices et PostgreSQL. Le 2/2, c'est le sidecar Istio injecté dans chaque pod. »

## 0:30 – 1:15 · Parcours utilisateur (front)

1. Accueil : filtrer **Concert**, ouvrir **Jazz à la Cité** (jauge « Dernières places »).
2. Réserver 2 places (nom + e-mail) : notification et référence `BK-…`, places restantes mises à jour.
3. **Voir mes billets** → annuler la réservation : les places reviennent dans le catalogue.

```bash
k logs deploy/catalog-service -c catalog-service --tail=20 | grep -E "Réservation|Annulation"
```

> « La réservation passe par booking-service, qui appelle le catalogue en **gRPC** pour décrémenter les places. »

## 1:15 – 1:45 · Résilience (circuit breaker)

```bash
k scale deploy/catalog-service --replicas=0
```

Réserver dans le navigateur : message « Service momentanément indisponible » (HTTP 503 propre, pas de crash).

```bash
k scale deploy/catalog-service --replicas=1 && k rollout status deploy/catalog-service
```

## 1:45 – 2:30 · Sécurité

```bash
# HTTPS obligatoire : HTTP est redirigé
curl -s -o /dev/null -w "%{http_code} -> %{redirect_url}\n" http://localhost:8080/

# La création d'événements n'est pas exposée (AuthorizationPolicy) : 403
curl -sk -X POST https://localhost:8443/api/events -H 'Content-Type: application/json' -d '{}'; echo

# mTLS STRICT : un appel en clair vers le port gRPC est refusé (connexion réinitialisée, code 56)
k exec deploy/booking-service -c istio-proxy -- curl -sS -m 3 http://catalog-service:9090/ ; echo "code $?"

# NetworkPolicy : booking-service n'a pas le droit de joindre le port HTTP du catalogue (timeout, code 28)
k exec deploy/booking-service -c istio-proxy -- curl -sS -m 3 http://catalog-service:8080/ ; echo "code $?"

# RBAC
kubectl auth can-i get secrets -n billetterie --as=system:serviceaccount:billetterie:ops-viewer           # no
kubectl auth can-i patch deployments/catalog-service -n billetterie --as=system:serviceaccount:billetterie:ci-deployer  # yes
```

Montrer dans Kiali les cadenas (mTLS) sur les flux, et l'arête **gRPC** booking-service → catalog-service.

## 2:30 – 3:00 · Persistance et cloud

```bash
k delete pod postgres-0 && k rollout status statefulset/postgres
curl -sk "https://localhost:8443/api/bookings?email=<email-utilisé>" | head -c 300; echo
```

> « Les données survivent au redémarrage grâce au PersistentVolumeClaim. Le même code se déploie sur GKE
> avec l'overlay `k8s/overlays/cloud` (HPA, PDB, multi-zones) : voir docs/CLOUD.md. »

*Aïssa MEHENNI et Adil CHETOUANI*
