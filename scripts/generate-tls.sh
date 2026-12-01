#!/usr/bin/env bash
# Génère un certificat auto-signé pour la gateway Istio et le stocke dans un Secret Kubernetes.
# Clé et certificat sont créés dans un dossier temporaire supprimé à la fin : rien dans git.
set -euo pipefail

CTX="${1:-minikube}"
HOST="${TLS_HOST:-billetterie.local}"
TMP="$(mktemp -d)"
trap 'rm -rf "${TMP}"' EXIT

openssl req -x509 -newkey rsa:2048 -sha256 -days 365 -nodes \
  -keyout "${TMP}/tls.key" -out "${TMP}/tls.crt" \
  -subj "/CN=${HOST}/O=Billetterie EFREI" \
  -addext "subjectAltName=DNS:${HOST},DNS:localhost,IP:127.0.0.1" 2>/dev/null

kubectl --context "${CTX}" create namespace istio-ingress --dry-run=client -o yaml | kubectl --context "${CTX}" apply -f -
kubectl --context "${CTX}" -n istio-ingress create secret tls billetterie-tls \
  --cert="${TMP}/tls.crt" --key="${TMP}/tls.key" --dry-run=client -o yaml \
  | kubectl --context "${CTX}" apply -f -
echo "Certificat auto-signé installé pour ${HOST} (+ localhost)"
