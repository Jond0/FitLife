# Infrastructure Kubernetes (K8s)

Ce dossier contient les manifests Kubernetes pour le déploiement de **FitLife**.

**Règles de contribution (Spécial Tristan) :**
- Utilise une branche du type `feature/k8s-manifests`.
- 🔴 **CRITIQUE** : Ne push jamais de secrets (Tokens, mots de passe DB) en clair ici.
- Les configs doivent pointer vers l'image Docker de `fitlife-app`.
