#!/usr/bin/env bash
# Déploie la billetterie sur Azure Kubernetes Service, avec une adresse publique
# en HTTPS (certificat Let's Encrypt). Prérequis : az login, kubectl, istioctl.
# Relance aussi un cluster arrêté par scripts/aks-down.sh. Variante Google : scripts/gke-up.sh
set -euo pipefail
cd "$(dirname "$0")/.."
export PYTHONWARNINGS=ignore # avertissements Python de la CLI Azure

RG=${RG:-rg-billetterie}
CLUSTER=${CLUSTER:-aks-billetterie}
LOCATION=${LOCATION:-denmarkeast} # régions autorisées par Azure for Students
NODE_SIZE=${NODE_SIZE:-Standard_B2als_v2}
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

./scripts/cloud-deploy.sh
