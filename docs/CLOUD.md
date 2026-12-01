# Déploiement cloud (GKE)

> Ce document prépare le déploiement sur **Google Kubernetes Engine (Standard)**. Rien n'a été déployé
> dans le cloud : un cluster GKE est facturé à l'heure (nœuds, disques, load balancer). Vérifiez le coût
> avec le [simulateur de prix Google Cloud](https://cloud.google.com/products/calculator) et pensez à
> supprimer le cluster après la démonstration.

Le même code et les mêmes manifests sont utilisés qu'en local. Seul l'overlay Kustomize change :

| | `k8s/overlays/dev` (minikube) | `k8s/overlays/cloud` (GKE) |
|---|---|---|
| Réplicas services sans état | 1 | 2 minimum + HorizontalPodAutoscaler (jusqu'à 6) |
| Disponibilité | — | PodDisruptionBudget, étalement sur les zones |
| Images | préchargées (`minikube image load`) | `imagePullPolicy: Always` depuis Docker Hub |
| Volume PostgreSQL | 1 Gi (`standard`) | 10 Gi SSD (`premium-rwo`) |
| NetworkPolicy | Calico | GKE Dataplane V2 |

## 1. Prérequis

- Un projet Google Cloud avec facturation activée, et `gcloud` authentifié (`gcloud auth login`).
- `kubectl`, `helm`, `openssl` (déjà utilisés en local).
- Les images publiées sur Docker Hub en multi-architecture (`make images-push`, ou la CI sur un tag `v*`).

## 2. Création du cluster

```bash
export PROJECT_ID=<votre-projet>
export REGION=europe-west9          # Paris
gcloud config set project "$PROJECT_ID"
gcloud services enable container.googleapis.com

# Cluster régional, Dataplane V2 (applique les NetworkPolicy), Workload Identity, nœuds Shielded
gcloud container clusters create billetterie \
  --region "$REGION" \
  --num-nodes 1 \
  --machine-type e2-standard-4 \
  --enable-dataplane-v2 \
  --workload-pool "$PROJECT_ID.svc.id.goog" \
  --enable-shielded-nodes \
  --release-channel regular

gcloud container clusters get-credentials billetterie --region "$REGION"
export CTX=$(kubectl config current-context)
```

`--num-nodes 1` en régional crée un nœud par zone (3 nœuds), ce qui permet de tester l'étalement des réplicas.

## 3. Istio, secrets et certificat

```bash
# Istio 1.32 + CNI avec le profil de plateforme GKE (chemins CNI, ResourceQuota)
ISTIO_PLATFORM=gke ./scripts/install-istio.sh "$CTX"

# Mots de passe PostgreSQL aléatoires (jamais stockés dans git)
./scripts/create-secrets.sh "$CTX"

# Certificat : auto-signé pour un test rapide...
TLS_HOST=billetterie.example.com ./scripts/generate-tls.sh "$CTX"
```

Pour un vrai nom de domaine, remplacer le certificat auto-signé par un certificat Let's Encrypt géré par
[cert-manager](https://cert-manager.io/docs/) : un `Certificate` qui écrit dans le Secret
`istio-ingress/billetterie-tls` suffit, la `Gateway` n'a pas à changer (`credentialName: billetterie-tls`).

## 4. Déploiement de l'application

```bash
kubectl --context "$CTX" apply -k k8s/overlays/cloud
kubectl --context "$CTX" -n billetterie rollout status statefulset/postgres
kubectl --context "$CTX" -n billetterie rollout status deployment/catalog-service
kubectl --context "$CTX" -n billetterie rollout status deployment/booking-service
kubectl --context "$CTX" -n billetterie rollout status deployment/frontend

# Adresse publique du load balancer créé pour la gateway Istio
kubectl --context "$CTX" -n istio-ingress get svc istio-ingressgateway \
  -o jsonpath='{.status.loadBalancer.ingress[0].ip}'
```

Faire pointer un enregistrement DNS `A` vers cette IP (ou tester avec `curl -k --resolve`).

## 5. Vérifications

```bash
IP=$(kubectl --context "$CTX" -n istio-ingress get svc istio-ingressgateway -o jsonpath='{.status.loadBalancer.ingress[0].ip}')
curl -k https://$IP/api/events | head -c 300
kubectl --context "$CTX" -n billetterie get hpa,pdb,pods -o wide
```

## 6. Nettoyage (arrête la facturation)

```bash
gcloud container clusters delete billetterie --region "$REGION"
```

Les disques persistants créés par le StatefulSet sont supprimés avec le cluster ; vérifiez dans
*Compute Engine → Disques* qu'il n'en reste aucun.

## Alternative : AKS (Azure)

La démarche est identique : `az aks create --network-plugin azure --network-policy calico ...`,
puis `./scripts/install-istio.sh <contexte>` (sans `ISTIO_PLATFORM`), et changer la StorageClass de
l'overlay cloud en `managed-csi-premium`.

*Aïssa MEHENNI et Adil CHETOUANI*
