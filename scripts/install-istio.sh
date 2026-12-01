#!/usr/bin/env bash
# Installe Istio (mode sidecar) via les charts Helm officiels, sans istioctl.
# Usage : [ISTIO_PLATFORM=gke] ./scripts/install-istio.sh [contexte-kubectl]
set -euo pipefail

ISTIO_VERSION="1.32.0"          # supporte Kubernetes 1.33 à 1.37
CTX="${1:-minikube}"
H="helm --kube-context ${CTX}"
# Plateforme Istio : vide pour minikube, "gke" pour Google Kubernetes Engine (profil platform-gke)
PLATFORM_ARGS=()
if [[ -n "${ISTIO_PLATFORM:-}" ]]; then
  PLATFORM_ARGS=(--set "global.platform=${ISTIO_PLATFORM}")
fi

helm repo add istio https://blob.istio.io/istio-release/charts >/dev/null 2>&1 || true
helm repo update istio >/dev/null

# CRD et ressources communes
$H upgrade --install istio-base istio/base -n istio-system --create-namespace \
  --version "${ISTIO_VERSION}" --set defaultRevision=default --wait

# Istio CNI : configure la redirection du trafic au niveau du nœud. Les pods n'ont plus besoin du
# conteneur d'init privilégié istio-init (NET_ADMIN/NET_RAW) et respectent les Pod Security Standards.
$H upgrade --install istio-cni istio/cni -n istio-system --version "${ISTIO_VERSION}" ${PLATFORM_ARGS[@]+"${PLATFORM_ARGS[@]}"} \
  --set cni.resources.requests.cpu=20m \
  --set cni.resources.requests.memory=64Mi \
  --wait

# Plan de contrôle : ressources réduites pour tenir dans un minikube de 6 Go
$H upgrade --install istiod istio/istiod -n istio-system --version "${ISTIO_VERSION}" ${PLATFORM_ARGS[@]+"${PLATFORM_ARGS[@]}"} \
  --set pilot.resources.requests.cpu=100m \
  --set pilot.resources.requests.memory=256Mi \
  --set pilot.autoscaleEnabled=false \
  --set global.proxy.resources.requests.cpu=20m \
  --set global.proxy.resources.requests.memory=64Mi \
  --set global.proxy.resources.limits.cpu=500m \
  --set global.proxy.resources.limits.memory=256Mi \
  --set meshConfig.accessLogFile=/dev/stdout \
  --set pilot.cni.enabled=true \
  --wait

# Passerelle d'entrée dans son propre namespace (bonne pratique : séparée du plan de contrôle)
kubectl --context "${CTX}" create namespace istio-ingress --dry-run=client -o yaml | kubectl --context "${CTX}" apply -f -
$H upgrade --install istio-ingressgateway istio/gateway -n istio-ingress --version "${ISTIO_VERSION}" \
  --set resources.requests.cpu=50m \
  --set resources.requests.memory=128Mi \
  --set autoscaling.enabled=false \
  --wait

kubectl --context "${CTX}" -n istio-system get pods
kubectl --context "${CTX}" -n istio-ingress get pods,svc
