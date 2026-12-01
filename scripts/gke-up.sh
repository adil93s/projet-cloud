#!/usr/bin/env bash
# Variante Google Cloud de scripts/aks-up.sh : même application, mêmes manifests.
# Prérequis : gcloud auth login (+ composant gke-gcloud-auth-plugin), un projet avec la
# facturation activée, kubectl, helm.   PROJECT=<id> scripts/gke-up.sh
# Pas encore exécuté sur un vrai projet : voir docs/CLOUD.md.
set -euo pipefail
cd "$(dirname "$0")/.."

PROJECT=${PROJECT:?"indiquer le projet Google Cloud : PROJECT=<id> scripts/gke-up.sh"}
ZONE=${ZONE:-europe-west9-a}   # Paris
CLUSTER=${CLUSTER:-billetterie}
MACHINE=${MACHINE:-e2-medium}  # 2 vCPU partagés, 4 Go : même gabarit que les nœuds AKS
step() { printf '\n\033[1m▶ %s\033[0m\n' "$*"; }

step "Cluster GKE « $CLUSTER » ($ZONE, 2 × $MACHINE)"
gcloud config set project "$PROJECT" >/dev/null
gcloud services enable container.googleapis.com
if ! gcloud container clusters describe "$CLUSTER" --zone "$ZONE" >/dev/null 2>&1; then
  # Zonal : les frais du plan de contrôle sont couverts par le crédit gratuit GKE.
  # Dataplane V2 applique les NetworkPolicy (rôle de Calico sur AKS et minikube).
  gcloud container clusters create "$CLUSTER" --zone "$ZONE" \
    --num-nodes 2 --machine-type "$MACHINE" --disk-size 30 \
    --enable-dataplane-v2 --release-channel regular --workload-pool "$PROJECT.svc.id.goog"
else
  # Relance après scripts/gke-down.sh (nœuds ramenés à 0)
  gcloud container clusters resize "$CLUSTER" --zone "$ZONE" --num-nodes 2 --quiet
fi
gcloud container clusters get-credentials "$CLUSTER" --zone "$ZONE"

step "Istio (Helm, profil de plateforme GKE pour le plugin CNI)"
ISTIO_PLATFORM=gke ./scripts/install-istio-helm.sh

./scripts/cloud-deploy.sh
