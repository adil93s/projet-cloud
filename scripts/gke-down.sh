#!/usr/bin/env bash
# Coupe la facture GKE.
#   PROJECT=<id> scripts/gke-down.sh            nœuds ramenés à 0 (restent : load balancer,
#                                               disques ; relance avec scripts/gke-up.sh)
#   PROJECT=<id> scripts/gke-down.sh --delete   supprime le cluster (irréversible)
set -euo pipefail
PROJECT=${PROJECT:?"indiquer le projet Google Cloud : PROJECT=<id> scripts/gke-down.sh"}
ZONE=${ZONE:-europe-west9-a}
CLUSTER=${CLUSTER:-billetterie}
gcloud config set project "$PROJECT" >/dev/null

if [[ "${1:-}" == "--delete" ]]; then
  read -r -p "Supprimer définitivement le cluster $CLUSTER ? (oui/non) " answer
  [[ "$answer" == "oui" ]] || exit 1
  gcloud container clusters delete "$CLUSTER" --zone "$ZONE" --quiet
else
  gcloud container clusters resize "$CLUSTER" --zone "$ZONE" --num-nodes 0 --quiet
  echo "Nœuds arrêtés. Relance : PROJECT=$PROJECT scripts/gke-up.sh"
fi
