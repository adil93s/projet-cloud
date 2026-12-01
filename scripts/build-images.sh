#!/usr/bin/env bash
# Construit les trois images. Usage : scripts/build-images.sh [tag] [--push]
#   --push : construit pour linux/amd64 et linux/arm64 et publie sur Docker Hub
set -euo pipefail
cd "$(dirname "$0")/.."

TAG=${1:-0.1.0}
REPO=${DOCKER_REPO:-adil93s}
PUSH=${2:-}

build() { # nom, Dockerfile, contexte
  local image="$REPO/billetterie-$1:$TAG"
  if [[ "$PUSH" == "--push" ]]; then
    docker buildx build --platform linux/amd64,linux/arm64 -f "$2" -t "$image" -t "$REPO/billetterie-$1:latest" --push "$3"
  else
    docker build -f "$2" -t "$image" "$3"
  fi
  echo "✔ $image"
}

build catalog services/catalog-service/Dockerfile .
build booking services/booking-service/Dockerfile .
build frontend frontend/Dockerfile frontend
