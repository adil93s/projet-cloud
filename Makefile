# Billetterie : raccourcis vers les scripts du projet.  `make help` pour la liste.
# Les scripts restent la référence (scripts/*.sh) ; ce Makefile ne fait que les enchaîner.

SHELL := /bin/bash
.DEFAULT_GOAL := help

# Profil minikube (identique à scripts/minikube-up.sh) et version des images adil93r/billetterie-*
PROFILE ?= billetterie
TAG     ?= 0.1.0
NS      := billetterie
KUBECONFORM_VERSION := v0.8.0

.PHONY: help up compose test images images-push cluster istio istioctl deploy observability \
        demo kiali validate cloud-render aks-up aks-down gke-up gke-down clean

help: ## Affiche cette aide
	@awk 'BEGIN{FS=":.*## "} /^[a-zA-Z_-]+:.*## /{printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

# ------------------------------------------------------------------ Tout-en-un
up: ## Déploiement complet sur minikube en une commande (scripts/minikube-up.sh, istioctl)
	./scripts/minikube-up.sh

compose: ## Lancement local sans Kubernetes (docker compose, http://localhost:8000)
	docker compose up --build

# ------------------------------------------------------------------ Code et images
test: clean ## Tests des deux services, lint et typage du front
	cd services/catalog-service && ./mvnw -B clean verify
	cd services/booking-service && ./mvnw -B clean verify
	cd frontend && npm ci --no-audit --no-fund && npm run lint && npm run typecheck

images: ## Construit les 3 images et les charge dans minikube
	./scripts/build-images.sh $(TAG)
	for image in catalog booking frontend; do minikube -p $(PROFILE) image load adil93r/billetterie-$$image:$(TAG); done

images-push: ## Publie les images multi-arch sur Docker Hub (compte adil93r, docker login requis)
	./scripts/build-images.sh $(TAG) --push

# ------------------------------------------------------------------ Étape par étape (sans istioctl)
cluster: ## Crée le cluster minikube (Calico, mêmes paramètres que minikube-up.sh)
	minikube -p $(PROFILE) status >/dev/null 2>&1 || minikube start -p $(PROFILE) --driver=docker \
	  --kubernetes-version=v1.36.4 --cni=calico --cpus=4 --memory=6144
	kubectl config use-context $(PROFILE)

istio: ## Installe Istio 1.32 avec Helm (istiod, CNI, gateway) : pas besoin d'istioctl
	./scripts/install-istio-helm.sh

istioctl: ## Variante : installe Istio avec istioctl (infra/istio/install.yaml)
	istioctl install -f infra/istio/install.yaml -y

deploy: ## Certificat, mots de passe et application (kubectl apply -k k8s)
	./scripts/gen-tls.sh
	./scripts/gen-secrets.sh
	kubectl apply -k k8s
	kubectl -n $(NS) rollout status statefulset/postgres --timeout=300s
	for d in catalog-service booking-service frontend; do kubectl -n $(NS) rollout status deploy/$$d --timeout=600s; done

observability: ## Prometheus, Kiali et Grafana (collecte autorisée par k8s/security)
	./scripts/install-observability.sh

# ------------------------------------------------------------------ Démo
demo: ## Expose la gateway sur https://localhost:8443 (Ctrl+C pour arrêter)
	@echo "Application : https://localhost:8443 (certificat auto-signé)  |  HTTP : http://localhost:8088"
	kubectl -n istio-system port-forward svc/istio-ingressgateway 8443:443 8088:80

kiali: ## Ouvre Kiali sur http://localhost:20001
	kubectl -n istio-system port-forward svc/kiali 20001:20001

# ------------------------------------------------------------------ Cloud
aks-up: ## Déploie (ou relance) sur Azure AKS, adresse publique HTTPS (scripts/aks-up.sh)
	./scripts/aks-up.sh

aks-down: ## Arrête le cluster AKS pour préserver le crédit (scripts/aks-down.sh)
	./scripts/aks-down.sh

gke-up: ## Variante Google Cloud : PROJECT=<id> make gke-up (scripts/gke-up.sh)
	./scripts/gke-up.sh

gke-down: ## Ramène les nœuds GKE à 0 : PROJECT=<id> make gke-down
	./scripts/gke-down.sh

# ------------------------------------------------------------------ Validation
cloud-render: ## Affiche les manifests de l'overlay cloud (AKS ou GKE)
	kubectl kustomize overlays/cloud

validate: ## Valide k8s/ et l'overlay cloud (kubeconform : schémas Kubernetes + CRD Istio)
	@test -f k8s/secrets/postgres.env || ./scripts/gen-secrets.sh
	@for target in k8s overlays/cloud; do \
	  echo "== $$target"; \
	  kubectl kustomize $$target | docker run --rm -i ghcr.io/yannh/kubeconform:$(KUBECONFORM_VERSION) \
	    -strict -summary -kubernetes-version 1.34.0 -schema-location default \
	    -schema-location 'https://raw.githubusercontent.com/datreeio/CRDs-catalog/main/{{.Group}}/{{.ResourceKind}}_{{.ResourceAPIVersion}}.json' - || exit 1; \
	done

clean: ## Supprime les artefacts de build locaux (target/, .next/)
	rm -rf services/catalog-service/target services/booking-service/target frontend/.next
