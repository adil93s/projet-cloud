#!/usr/bin/env bash
# Déploie toute la billetterie sur un minikube local, de zéro, en une commande.
#   scripts/minikube-up.sh            construit les images en local
#   PULL=1 scripts/minikube-up.sh     utilise les images publiées sur Docker Hub
set -euo pipefail
cd "$(dirname "$0")/.."

PROFILE=${MINIKUBE_PROFILE:-billetterie}
TAG=${TAG:-0.1.0}
step() { printf '\n\033[1m▶ %s\033[0m\n' "$*"; }

step "Cluster minikube « $PROFILE » (Calico pour appliquer les NetworkPolicy)"
if ! minikube -p "$PROFILE" status >/dev/null 2>&1; then
  minikube start -p "$PROFILE" --driver=docker --kubernetes-version=v1.36.4 \
    --cni=calico --cpus=4 --memory=6144
fi
kubectl config use-context "$PROFILE" >/dev/null
# Les pods Calico n'existent pas encore juste après la création du cluster
until kubectl -n kube-system get pod -l k8s-app=calico-node -o name | grep -q .; do sleep 2; done
kubectl wait -n kube-system --for=condition=Ready pod -l k8s-app=calico-node --timeout=300s

step "Istio (istiod, ingress gateway, plugin CNI)"
istioctl install -f infra/istio/install.yaml -y

step "Certificat HTTPS et mots de passe"
./scripts/gen-tls.sh
./scripts/gen-secrets.sh

step "Images"
if [[ "${PULL:-0}" == "1" ]]; then
  echo "Images tirées de Docker Hub au démarrage des pods"
else
  ./scripts/build-images.sh "$TAG"
  for image in catalog booking frontend; do
    minikube -p "$PROFILE" image load "adil93s/billetterie-$image:$TAG"
  done
fi

step "Déploiement (kubectl apply -k k8s)"
kubectl apply -k k8s
kubectl -n billetterie rollout status statefulset/postgres --timeout=300s
for d in catalog-service booking-service frontend; do
  kubectl -n billetterie rollout status "deploy/$d" --timeout=600s
done

step "Prêt"
cat <<MSG
  kubectl -n istio-system port-forward svc/istio-ingressgateway 8443:443
  puis ouvrir https://localhost:8443 (certificat auto-signé à accepter)
MSG
