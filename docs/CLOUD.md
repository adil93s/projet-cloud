# Déploiement cloud

Le palier 20/20 est rempli sur **Azure Kubernetes Service** (abonnement Azure for Students).
Les manifests de `k8s/` sont repris tels quels ; l'overlay Kustomize `overlays/cloud` ajoute
seulement ce qui a du sens dans le cloud. Le même overlay sert à la variante **Google Cloud
(GKE)**, prête mais pas encore exécutée.

| | `k8s/` (minikube) | `overlays/cloud` (AKS ou GKE) |
|---|---|---|
| Réplicas | 2 | 2 à 6 (HorizontalPodAutoscaler sur la CPU) |
| Maintenance des nœuds | — | PodDisruptionBudget (au moins 1 pod disponible) |
| Placement | — | réplicas d'un même service sur des nœuds différents |
| Images | `IfNotPresent` (chargées dans minikube) | `Always`, tirées de Docker Hub (`adil93r/billetterie-*`) |
| HTTPS | certificat auto-signé (`scripts/gen-tls.sh`) | Let's Encrypt via cert-manager (`infra/cloud/`) |
| NetworkPolicy | Calico | Calico (AKS) ou Dataplane V2 (GKE) |

```bash
make cloud-render    # manifests générés
make validate        # kubeconform sur k8s/ et overlays/cloud
```

L'adresse publique est `billetterie.<ip>.sslip.io` : sslip.io résout ce nom vers l'IP de la
gateway Istio, ce qui permet un vrai certificat Let's Encrypt sans acheter de nom de domaine.
Le challenge HTTP-01 de Let's Encrypt est servi par la gateway Istio elle-même.

## Azure (AKS) — déployé

```bash
az login
make aks-up      # ou ./scripts/aks-up.sh : crée ou relance le cluster, affiche l'adresse
make aks-down    # arrête le cluster (relance : make aks-up)
```

| Paramètre | Valeur |
|---|---|
| Région | `denmarkeast` |
| Nœuds | 2 × `Standard_B2als_v2` (2 vCPU, 4 Go) |
| Réseau | Azure CNI overlay + Calico |
| Plan de contrôle | tier gratuit |

Azure for Students limite les régions (Italie du Nord, Espagne centrale, Suisse du Nord,
Danemark de l'Est, Autriche de l'Est) et les tailles de VM accessibles à AKS : le Danemark de
l'Est est la seule de ces régions qui propose de petites VM avec du quota.

## Google Cloud (GKE) — variante prête

```bash
gcloud auth login
gcloud components install gke-gcloud-auth-plugin
PROJECT=<id-du-projet> make gke-up     # crée ou relance le cluster, affiche l'adresse
PROJECT=<id-du-projet> make gke-down   # nœuds ramenés à 0
```

`scripts/gke-up.sh` crée un cluster **zonal** à Paris (`europe-west9-a`, 2 × `e2-medium`,
Dataplane V2), installe Istio avec Helm et le profil de plateforme GKE
(`ISTIO_PLATFORM=gke scripts/install-istio-helm.sh`), puis lance la même suite que sur AKS
(`scripts/cloud-deploy.sh`). Un cluster zonal évite les frais du plan de contrôle (crédit
gratuit GKE) ; un cluster régional à 3 nœuds coûterait environ trois fois plus.

Google Cloud facture la carte du compte : il n'y a pas d'offre étudiant sans carte, hors
coupons distribués par un enseignant. Prévoir une alerte de budget sur le projet.

## Coûts et marche/arrêt

Un cluster est facturé à l'heure, qu'il serve des visiteurs ou non. Ordres de grandeur pour
2 petits nœuds allumés en continu :

| | Par mois | Arrêté |
|---|---|---|
| AKS (2 × B2als_v2, load balancer, IP, disques) | environ 80 à 90 € | quelques euros (disques, IP) |
| GKE (2 × e2-medium, load balancer, IP, disques) | environ 80 à 100 $ | load balancer, IP et disques restent facturés |

Le crédit Azure for Students (100 $) ne suffit donc pas pour un cluster allumé plusieurs mois :
on l'arrête entre les démos (`make aks-down`) et on le relance avant (`make aks-up`, une
dizaine de minutes). L'IP publique peut changer à la relance : l'adresse s'affiche à la fin du
script et un nouveau certificat est demandé automatiquement.

## Vérifications

```bash
H=billetterie.<ip>.sslip.io
curl -sI http://$H/ | head -1                              # 301 vers HTTPS
curl -s https://$H/api/events | head -c 200; echo          # certificat valide, sans -k
curl -s -o /dev/null -w "%{http_code}\n" -X POST https://$H/api/events   # 403 (Istio)
kubectl -n billetterie get hpa,pdb
kubectl -n billetterie get pods -o wide                    # réplicas répartis sur les 2 nœuds
```

## Supprimer

```bash
./scripts/aks-down.sh --delete                  # tout le groupe de ressources Azure
PROJECT=<id> ./scripts/gke-down.sh --delete     # le cluster GKE
```
