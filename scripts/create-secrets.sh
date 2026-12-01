#!/usr/bin/env bash
# Crée les secrets Kubernetes avec des mots de passe aléatoires.
# Rien n'est écrit sur disque ni dans git ; idempotent (ne remplace pas un secret existant,
# sinon les mots de passe ne correspondraient plus à ceux de la base déjà initialisée).
set -euo pipefail

CTX="${1:-minikube}"
NS="billetterie"
K="kubectl --context ${CTX}"

$K get namespace "${NS}" >/dev/null 2>&1 || $K create namespace "${NS}"

if $K -n "${NS}" get secret postgres-credentials >/dev/null 2>&1; then
  echo "secret/postgres-credentials existe déjà (conservé)"
else
  $K -n "${NS}" create secret generic postgres-credentials \
    --from-literal=postgres-password="$(openssl rand -base64 24 | tr -d '/+=')" \
    --from-literal=catalog-password="$(openssl rand -base64 24 | tr -d '/+=')" \
    --from-literal=booking-password="$(openssl rand -base64 24 | tr -d '/+=')"
fi
