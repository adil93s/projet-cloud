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

# La collecte à travers les NetworkPolicy de l'application est autorisée par
# k8s/security/network-policies.yaml (règle allow-prometheus-scrape).

cat <<MSG

  Kiali   : kubectl -n istio-system port-forward svc/kiali 20001:20001   -> http://localhost:20001
  Grafana : kubectl -n istio-system port-forward svc/grafana 3030:3000   -> http://localhost:3030
MSG
