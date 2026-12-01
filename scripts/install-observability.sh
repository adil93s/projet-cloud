#!/usr/bin/env bash
# Observabilité du mesh : Prometheus (métriques Envoy), Kiali (graphe du mesh), Grafana (tableaux de bord).
# Manifests officiels des "samples/addons" d'Istio, figés sur la version installée.
set -euo pipefail

ISTIO_VERSION="1.32.0"
CTX="${1:-minikube}"
BASE="https://raw.githubusercontent.com/istio/istio/${ISTIO_VERSION}/samples/addons"

for addon in prometheus kiali grafana; do
  kubectl --context "${CTX}" apply -f "${BASE}/${addon}.yaml"
done

kubectl --context "${CTX}" -n istio-system rollout status deploy/prometheus --timeout=300s
kubectl --context "${CTX}" -n istio-system rollout status deploy/kiali --timeout=300s
kubectl --context "${CTX}" -n istio-system rollout status deploy/grafana --timeout=300s

echo
echo "Kiali   : kubectl --context ${CTX} -n istio-system port-forward svc/kiali 20001:20001   -> http://localhost:20001"
echo "Grafana : kubectl --context ${CTX} -n istio-system port-forward svc/grafana 3000:3000   -> http://localhost:3000"
