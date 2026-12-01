#!/usr/bin/env bash
# Observabilité du mesh : Prometheus (métriques Envoy), Kiali (graphe du mesh, mTLS),
# Grafana (tableaux de bord Istio). Manifests officiels "samples/addons" d'Istio, figés.
#   scripts/install-observability.sh   (après le déploiement de l'application)
set -euo pipefail
cd "$(dirname "$0")/.."

ISTIO_VERSION=${ISTIO_VERSION:-1.32.0}
BASE="https://raw.githubusercontent.com/istio/istio/${ISTIO_VERSION}/samples/addons"

for addon in prometheus kiali grafana; do
  kubectl apply -f "${BASE}/${addon}.yaml"
done
for deploy in prometheus kiali grafana; do
  kubectl -n istio-system rollout status "deploy/${deploy}" --timeout=300s
done

# Ouverture de la collecte des métriques à travers les NetworkPolicy de l'application
if kubectl get namespace billetterie >/dev/null 2>&1; then
  kubectl apply -f infra/observability/allow-prometheus-scrape.yaml
fi

cat <<MSG

  Kiali   : kubectl -n istio-system port-forward svc/kiali 20001:20001   -> http://localhost:20001
  Grafana : kubectl -n istio-system port-forward svc/grafana 3000:3000   -> http://localhost:3000
MSG
