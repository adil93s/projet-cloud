#!/usr/bin/env bash
# Installe Istio avec les charts Helm officiels, sans istioctl.
# Résultat équivalent à : istioctl install -f infra/istio/install.yaml
#   scripts/install-istio-helm.sh                    contexte kubectl courant (minikube)
#   ISTIO_PLATFORM=gke scripts/install-istio-helm.sh profil de plateforme GKE (chemins CNI)
set -euo pipefail
cd "$(dirname "$0")/.."

ISTIO_VERSION=${ISTIO_VERSION:-1.32.0}   # supporte Kubernetes 1.33 à 1.37
PLATFORM_ARGS=()
if [[ -n "${ISTIO_PLATFORM:-}" ]]; then
  PLATFORM_ARGS=(--set "global.platform=${ISTIO_PLATFORM}")
fi
step() { printf '\n\033[1m▶ %s\033[0m\n' "$*"; }

helm repo add istio https://blob.istio.io/istio-release/charts >/dev/null 2>&1 || true
helm repo update istio >/dev/null

step "CRD et ressources communes (istio/base ${ISTIO_VERSION})"
helm upgrade --install istio-base istio/base -n istio-system --create-namespace \
  --version "$ISTIO_VERSION" --set defaultRevision=default --wait

step "Plugin CNI (istio/cni)"
helm upgrade --install istio-cni istio/cni -n istio-system --version "$ISTIO_VERSION" \
  ${PLATFORM_ARGS[@]+"${PLATFORM_ARGS[@]}"} --wait

step "Plan de contrôle (istio/istiod)"
helm upgrade --install istiod istio/istiod -n istio-system --version "$ISTIO_VERSION" \
  ${PLATFORM_ARGS[@]+"${PLATFORM_ARGS[@]}"} -f infra/istio/helm-values-istiod.yaml --wait

step "Ingress gateway (istio/gateway)"
helm upgrade --install istio-ingressgateway istio/gateway -n istio-system --version "$ISTIO_VERSION" \
  -f infra/istio/helm-values-gateway.yaml --wait

kubectl -n istio-system get pods
