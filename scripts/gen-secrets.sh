#!/usr/bin/env bash
# Génère des mots de passe aléatoires pour PostgreSQL et les deux services.
# Ne remplace jamais des fichiers existants (sinon les services ne pourraient
# plus se connecter à une base déjà initialisée).
set -euo pipefail
cd "$(dirname "$0")/../k8s/secrets"

if [[ -f postgres.env ]]; then
  echo "k8s/secrets/*.env existent déjà, rien à faire."
  exit 0
fi

rand() { openssl rand -base64 32 | tr -dc 'A-Za-z0-9' | head -c 24; }
admin=$(rand); catalog=$(rand); booking=$(rand)

umask 077
printf 'POSTGRES_PASSWORD=%s\nCATALOG_DB_PASSWORD=%s\nBOOKING_DB_PASSWORD=%s\n' "$admin" "$catalog" "$booking" > postgres.env
printf 'DB_PASSWORD=%s\n' "$catalog" > catalog.env
printf 'DB_PASSWORD=%s\n' "$booking" > booking.env
echo "Mots de passe générés dans k8s/secrets/ (non versionnés)."
