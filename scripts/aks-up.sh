#!/usr/bin/env bash
# Déploie la billetterie sur Azure Kubernetes Service, avec une adresse publique
# en HTTPS (certificat Let's Encrypt). Prérequis : az login, kubectl, istioctl.
set -euo pipefail
cd "$(dirname "$0")/.."
export PYTHONWARNINGS=ignore # avertissements Python de la CLI Azure

RG=${RG:-rg-billetterie}
CLUSTER=${CLUSTER:-aks-billetterie}
LOCATION=${LOCATION:-denmarkeast} # régions autorisées par Azure for Students
NODE_SIZE=${NODE_SIZE:-Standard_B2als_v2}
CERT_MANAGER=v1.21.3
step() { printf '\n\033[1m▶ %s\033[0m\n' "$*"; }

step "Cluster AKS « $CLUSTER » ($LOCATION, 2 × $NODE_SIZE)"
az group show -n "$RG" -o none 2>/dev/null || az group create -n "$RG" -l "$LOCATION" -o none
if ! az aks show -g "$RG" -n "$CLUSTER" -o none 2>/dev/null; then
  # Calico applique les NetworkPolicy ; plan de contrôle gratuit (tier free)
  az aks create -g "$RG" -n "$CLUSTER" -l "$LOCATION" --tier free \
    --kubernetes-version 1.36 --node-count 2 --node-vm-size "$NODE_SIZE" --node-osdisk-size 30 \
    --network-plugin azure --network-plugin-mode overlay --network-policy calico \
    --no-ssh-key --enable-managed-identity -o none
fi
az aks start -g "$RG" -n "$CLUSTER" -o none 2>/dev/null || true # au cas où il serait arrêté
az aks get-credentials -g "$RG" -n "$CLUSTER" --overwrite-existing -o none

step "Istio"
istioctl install -f infra/istio/install.yaml -y

step "Adresse publique de la gateway"
IP=""
until [[ -n "$IP" ]]; do
  IP=$(kubectl -n istio-system get svc istio-ingressgateway -o jsonpath='{.status.loadBalancer.ingress[0].ip}')
  [[ -n "$IP" ]] || sleep 5
done
HOST="billetterie.${IP//./-}.sslip.io" # sslip.io résout ce nom vers l'IP
echo "$IP → $HOST"

step "cert-manager et certificat Let's Encrypt"
kubectl apply -f "https://github.com/cert-manager/cert-manager/releases/download/$CERT_MANAGER/cert-manager.yaml"
kubectl -n cert-manager rollout status deploy/cert-manager-webhook --timeout=300s
kubectl apply -f infra/aks/cluster-issuer.yaml
sed "s/\${HOST}/$HOST/" infra/aks/certificate.yaml | kubectl apply -f -

step "Application (images Docker Hub)"
./scripts/gen-secrets.sh
kubectl apply -k k8s
kubectl -n billetterie rollout status statefulset/postgres --timeout=300s
for d in catalog-service booking-service frontend; do
  kubectl -n billetterie rollout status "deploy/$d" --timeout=600s
done
kubectl -n istio-system wait certificate/billetterie-tls --for=condition=Ready --timeout=600s

step "En ligne"
echo "  https://$HOST"
