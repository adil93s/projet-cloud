# Déploiement cloud (GKE)

> Préparation du palier 20/20. **Rien n'a été déployé dans le cloud** : un cluster GKE est facturé à
> l'heure (nœuds, disques, load balancer). Estimez le coût avec le
> [simulateur de prix Google Cloud](https://cloud.google.com/products/calculator) et supprimez le
> cluster après la démonstration (étape 6).

Les manifests de `k8s/` sont repris tels quels. L'overlay Kustomize `overlays/cloud` ajoute seulement
ce qui a du sens dans le cloud :

| | `k8s/` (minikube) | `overlays/cloud` (GKE) |
|---|---|---|
| Réplicas | 2 | 2 à 6 (HorizontalPodAutoscaler sur la CPU) |
| Maintenance des nœuds | — | PodDisruptionBudget (au moins 1 pod disponible) |
| Placement | — | répartition des réplicas sur les zones de la région |
| Images | `IfNotPresent` (chargées dans minikube) | `Always`, tirées de Docker Hub (`adil93s/billetterie-*`) |
| Volume PostgreSQL | 1 Gi | 10 Gi SSD (`premium-rwo`) |
| NetworkPolicy | Calico | GKE Dataplane V2 |

```bash
make cloud-render    # manifests générés
make validate        # kubeconform sur k8s/ et overlays/cloud
```

## 1. Prérequis

- Projet Google Cloud avec facturation activée, `gcloud` authentifié (`gcloud auth login`).
- `kubectl`, `helm`, `openssl`.
- Images publiées en multi-architecture sur Docker Hub (CI sur `main`, ou `make images-push`).

## 2. Cluster

```bash
export PROJECT_ID=<projet>
export REGION=europe-west9                      # Paris
gcloud config set project "$PROJECT_ID"
gcloud services enable container.googleapis.com

# Régional (1 nœud par zone, soit 3), Dataplane V2 pour appliquer les NetworkPolicy
gcloud container clusters create billetterie \
  --region "$REGION" --num-nodes 1 --machine-type e2-standard-4 \
  --enable-dataplane-v2 --enable-shielded-nodes \
  --workload-pool "$PROJECT_ID.svc.id.goog" --release-channel regular

gcloud container clusters get-credentials billetterie --region "$REGION"
```

## 3. Istio, certificat et mots de passe

```bash
# Istio 1.32 par Helm avec le profil de plateforme GKE (chemins du plugin CNI)
ISTIO_PLATFORM=gke ./scripts/install-istio-helm.sh

./scripts/gen-tls.sh billetterie.example.com    # auto-signé, pour un premier test
./scripts/gen-secrets.sh                         # k8s/secrets/*.env, jamais commités
```

Avec un vrai nom de domaine, remplacer le certificat auto-signé par un certificat Let's Encrypt
géré par [cert-manager](https://cert-manager.io/docs/), écrit dans le même Secret
`istio-system/billetterie-tls` : la `Gateway` n'a pas à changer.

L'installation Helm reprend les mêmes noms que `infra/istio/install.yaml` (gateway
`istio-ingressgateway` dans `istio-system`, identité `istio-ingressgateway-service-account`) :
les AuthorizationPolicy et NetworkPolicy de `k8s/security` fonctionnent sans modification.

## 4. Application

```bash
kubectl apply -k overlays/cloud
kubectl -n billetterie rollout status statefulset/postgres
for d in catalog-service booking-service frontend; do kubectl -n billetterie rollout status deploy/$d; done

# IP publique du load balancer de la gateway
kubectl -n istio-system get svc istio-ingressgateway -o jsonpath='{.status.loadBalancer.ingress[0].ip}'
```

Faire pointer un enregistrement DNS `A` vers cette IP.

## 5. Vérifications

```bash
IP=$(kubectl -n istio-system get svc istio-ingressgateway -o jsonpath='{.status.loadBalancer.ingress[0].ip}')
curl -k "https://$IP/api/events" | head -c 300; echo
kubectl -n billetterie get hpa,pdb
kubectl -n billetterie get pods -o wide          # réplicas répartis sur plusieurs zones
./scripts/install-observability.sh               # Prometheus, Kiali, Grafana (facultatif)
```

## 6. Suppression (arrête la facturation)

```bash
gcloud container clusters delete billetterie --region "$REGION"
```

Vérifier ensuite dans *Compute Engine → Disques* qu'aucun disque persistant ne reste.

## Variante AKS (Azure)

Même démarche : `az aks create --network-plugin azure --network-policy calico …`, puis
`./scripts/install-istio-helm.sh` (sans `ISTIO_PLATFORM`), et StorageClass `managed-csi-premium`
au lieu de `premium-rwo` dans `overlays/cloud/kustomization.yaml`.

*Aïssa MEHENNI et Adil CHETOUANI*
