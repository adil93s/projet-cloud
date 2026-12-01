#!/usr/bin/env bash
# Préserve le crédit Azure for Students.
#   scripts/aks-down.sh          arrête le cluster (plus de VM facturées, on peut le relancer
#                                avec scripts/aks-up.sh ; l'IP publique peut changer)
#   scripts/aks-down.sh --delete supprime tout le groupe de ressources (irréversible)
set -euo pipefail
export PYTHONWARNINGS=ignore
RG=${RG:-rg-billetterie}
CLUSTER=${CLUSTER:-aks-billetterie}

if [[ "${1:-}" == "--delete" ]]; then
  read -r -p "Supprimer définitivement le groupe $RG et tout son contenu ? (oui/non) " answer
  [[ "$answer" == "oui" ]] || exit 1
  az group delete -n "$RG" --yes --no-wait
  echo "Suppression lancée (quelques minutes côté Azure)."
else
  az aks stop -g "$RG" -n "$CLUSTER"
  echo "Cluster arrêté. Relance : scripts/aks-up.sh"
fi
