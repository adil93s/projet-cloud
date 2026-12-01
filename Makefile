# Billetterie : commandes du projet (macOS / Linux)
#   make help        liste des cibles
#   make all         build + tests + images + déploiement complet sur minikube

SHELL := /bin/bash
.DEFAULT_GOAL := help

CTX        ?= minikube
NS         := billetterie
REGISTRY   ?= docker.io/aissiuuuu
PLATFORMS  ?= linux/amd64,linux/arm64
KUBECONFORM_VERSION := v0.8.0
TRIVY_VERSION       := 0.76.2

# Versions lues dans pom.xml / package.json (source de vérité unique)
pom_version = $(shell awk -v a="<artifactId>$(1)</artifactId>" 'index($$0,a){getline; gsub(/.*<version>|<\/version>.*/,""); print; exit}' services/$(1)/pom.xml)
CATALOG_VERSION  := $(call pom_version,catalog-service)
BOOKING_VERSION  := $(call pom_version,booking-service)
FRONTEND_VERSION := $(shell node -p "require('./frontend/package.json').version" 2>/dev/null)

KUBECTL := kubectl --context $(CTX)

# JDK local : le build cible Java 17 (--release 17) et accepte un JDK 17 ou plus récent
JAVA_HOME ?= $(shell /usr/libexec/java_home -v 17+ 2>/dev/null)
export JAVA_HOME

.PHONY: help all build test images images-push cluster istio observability deploy demo \
        validate scan versions clean clean-cluster

help: ## Affiche cette aide
	@awk 'BEGIN{FS=":.*## "} /^[a-zA-Z_-]+:.*## /{printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

all: build test images cluster istio deploy ## Tout, de zéro : build, tests, images, cluster, Istio, déploiement

versions: ## Versions des images
	@echo "catalog-service  $(CATALOG_VERSION)"; echo "booking-service  $(BOOKING_VERSION)"; echo "frontend         $(FRONTEND_VERSION)"

# ------------------------------------------------------------------ Code
build: ## Compile les microservices (gRPC inclus) et le front
	cd services/catalog-service && ./mvnw -B -q package -DskipTests
	cd services/booking-service && ./mvnw -B -q package -DskipTests
	cd frontend && npm ci --no-audit --no-fund && npm run build

test: ## Tests unitaires et d'intégration, lint et typage du front
	cd services/catalog-service && ./mvnw -B verify
	cd services/booking-service && ./mvnw -B verify
	cd frontend && npm run lint && npm run typecheck

# ------------------------------------------------------------------ Images
images: ## Construit les images pour l'architecture locale et les charge dans minikube
	docker buildx build --load -f services/Dockerfile --build-arg SERVICE=catalog-service -t $(REGISTRY)/catalog-service:$(CATALOG_VERSION) .
	docker buildx build --load -f services/Dockerfile --build-arg SERVICE=booking-service -t $(REGISTRY)/booking-service:$(BOOKING_VERSION) .
	docker buildx build --load -t $(REGISTRY)/frontend:$(FRONTEND_VERSION) frontend
	minikube -p $(CTX) image load $(REGISTRY)/catalog-service:$(CATALOG_VERSION)
	minikube -p $(CTX) image load $(REGISTRY)/booking-service:$(BOOKING_VERSION)
	minikube -p $(CTX) image load $(REGISTRY)/frontend:$(FRONTEND_VERSION)

images-push: ## Construit et publie les images multi-architecture (nécessite docker login)
	docker buildx build --push --platform $(PLATFORMS) -f services/Dockerfile --build-arg SERVICE=catalog-service -t $(REGISTRY)/catalog-service:$(CATALOG_VERSION) .
	docker buildx build --push --platform $(PLATFORMS) -f services/Dockerfile --build-arg SERVICE=booking-service -t $(REGISTRY)/booking-service:$(BOOKING_VERSION) .
	docker buildx build --push --platform $(PLATFORMS) -t $(REGISTRY)/frontend:$(FRONTEND_VERSION) frontend

# ------------------------------------------------------------------ Cluster
cluster: ## Démarre minikube (driver docker, 6 CPU, 6 Go, CNI Calico pour les NetworkPolicy)
	minikube start -p $(CTX) --driver=docker --cpus=6 --memory=6144 --cni=calico

istio: ## Installe Istio 1.32 (Helm) avec Istio CNI
	./scripts/install-istio.sh $(CTX)

observability: ## Installe Prometheus, Kiali et Grafana
	./scripts/install-observability.sh $(CTX)

deploy: ## Secrets, certificat TLS et application (overlay dev)
	./scripts/create-secrets.sh $(CTX)
	./scripts/generate-tls.sh $(CTX)
	$(KUBECTL) apply -k k8s/overlays/dev
	$(KUBECTL) -n $(NS) rollout status statefulset/postgres --timeout=300s
	$(KUBECTL) -n $(NS) rollout status deployment/catalog-service --timeout=300s
	$(KUBECTL) -n $(NS) rollout status deployment/booking-service --timeout=300s
	$(KUBECTL) -n $(NS) rollout status deployment/frontend --timeout=300s
	@$(KUBECTL) -n $(NS) get pods

demo: ## Ouvre l'accès à la gateway sur https://localhost:8443 (Ctrl+C pour arrêter)
	@echo "Application : https://localhost:8443  (certificat auto-signé)"
	@echo "API        : curl -k https://localhost:8443/api/events"
	$(KUBECTL) -n istio-ingress port-forward svc/istio-ingressgateway 8443:443 8080:80

# ------------------------------------------------------------------ Qualité
validate: ## Valide les manifests (kubeconform, schémas Kubernetes + CRD Istio)
	@for t in base overlays/dev overlays/cloud; do \
	  echo "== k8s/$$t"; \
	  kubectl kustomize k8s/$$t | docker run --rm -i ghcr.io/yannh/kubeconform:$(KUBECONFORM_VERSION) \
	    -strict -summary -kubernetes-version 1.34.0 -schema-location default \
	    -schema-location 'https://raw.githubusercontent.com/datreeio/CRDs-catalog/main/{{.Group}}/{{.ResourceKind}}_{{.ResourceAPIVersion}}.json' - || exit 1; \
	done

scan: ## Recherche les vulnérabilités HIGH/CRITICAL dans les images (Trivy)
	@for img in catalog-service:$(CATALOG_VERSION) booking-service:$(BOOKING_VERSION) frontend:$(FRONTEND_VERSION); do \
	  echo "== $$img"; \
	  docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v $$HOME/.cache/trivy:/root/.cache/trivy \
	    aquasec/trivy:$(TRIVY_VERSION) image --quiet --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed \
	    --exit-code 1 $(REGISTRY)/$$img || exit 1; \
	done

# ------------------------------------------------------------------ Nettoyage
clean: ## Supprime les artefacts de build locaux (target/, .next/)
	rm -rf services/catalog-service/target services/booking-service/target frontend/.next

clean-cluster: ## ATTENTION : supprime l'application et ses données (namespace billetterie, volume PostgreSQL)
	@read -r -p "Supprimer le namespace $(NS) et ses données sur $(CTX) ? [o/N] " ok && [ "$$ok" = "o" ]
	$(KUBECTL) delete -k k8s/overlays/dev --ignore-not-found
