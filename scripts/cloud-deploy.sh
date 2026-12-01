#!/usr/bin/env bash
# Partie commune à AKS et GKE, sur le contexte kubectl courant (Istio déjà installé) :
# IP publique de la gateway, certificat Let's Encrypt (cert-manager), puis l'application
# avec l'overlay cloud (autoscaling, PodDisruptionBudget, répartition sur les nœuds).
# Appelé par scripts/aks-up.sh et scripts/gke-up.sh.
set -euo pipefail
cd "$(dirname "$0")/.."

CERT_MANAGER=v1.21.3
step() { printf '\n\033[1m▶ %s\033[0m\n' "$*"; }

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
kubectl apply -f infra/cloud/cluster-issuer.yaml
sed "s/\${HOST}/$HOST/" infra/cloud/certificate.yaml | kubectl apply -f -

step "Application (overlays/cloud, images Docker Hub)"
./scripts/gen-secrets.sh
kubectl apply -k overlays/cloud
kubectl -n billetterie rollout status statefulset/postgres --timeout=300s
for d in catalog-service booking-service frontend; do
  kubectl -n billetterie rollout status "deploy/$d" --timeout=600s
done
kubectl -n istio-system wait certificate/billetterie-tls --for=condition=Ready --timeout=600s

step "En ligne"
echo "  https://$HOST"
