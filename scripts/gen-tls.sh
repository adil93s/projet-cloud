#!/usr/bin/env bash
# Certificat TLS auto-signé pour la gateway Istio (HTTPS en local).
# En production : cert-manager + Let's Encrypt à la place.
set -euo pipefail
HOST=${1:-billetterie.local}
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT

# Config minimale fournie : certaines installations d'OpenSSL n'ont pas d'openssl.cnf
printf '[req]\ndistinguished_name = dn\n[dn]\n' > "$dir/openssl.cnf"
openssl req -quiet -config "$dir/openssl.cnf" -x509 -nodes -newkey rsa:2048 -days 365 \
  -keyout "$dir/tls.key" -out "$dir/tls.crt" \
  -subj "/CN=$HOST/O=Billetterie EFREI" \
  -addext "subjectAltName=DNS:$HOST,DNS:localhost,IP:127.0.0.1"

# Le secret doit être dans le namespace de l'ingress gateway
kubectl -n istio-system create secret tls billetterie-tls \
  --cert="$dir/tls.crt" --key="$dir/tls.key" --dry-run=client -o yaml | kubectl apply -f -
echo "Secret istio-system/billetterie-tls prêt pour $HOST"
