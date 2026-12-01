Les mots de passe ne sont jamais commités. `scripts/gen-secrets.sh` crée ici
`postgres.env`, `catalog.env` et `booking.env` (ignorés par git) ; kustomize en
fait des Secrets Kubernetes (`secretGenerator` dans `k8s/kustomization.yaml`).
