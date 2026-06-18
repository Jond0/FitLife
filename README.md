# FitLife 💪

Bienvenue sur le projet **FitLife** ! 

Application de suivi de nutrition, de génération de plans de repas et d'entraînement, développée avec amour.

## L'Équipe
- **Toi** (Lead & Product Owner)
- **Hugues** (Backend / Fullstack)
- **Tristan** (Infrastructure & DevOps)

---

## 🛠 Stack Technique
- **Frontend / Backend** : Next.js (App Router)
- **Base de données** : PostgreSQL
- **ORM** : Prisma
- **Styling** : Tailwind CSS + Shadcn UI
- **State Management** : Zustand
- **Infrastructure** : Docker & Docker Compose (et bientôt Kubernetes !)

---

## 🚀 Démarrage Rapide (Pour Hugues et Tristan)

Le projet est entièrement dockerisé pour éviter les problèmes d'environnement. Tout se lance avec une seule commande !

### Prérequis
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installé et lancé.

### Installation
1. Clone le dépôt :
   ```bash
   git clone https://github.com/Jond0/FitLife.git
   cd FitLife
   ```

2. Prépare les variables d'environnement :
   ```bash
   cp .env.example .env
   # édite .env si besoin avec tes tokens
   ```

3. Lance la stack complète (App + DB + Mealie) :
   ```bash
   docker compose up -d --build
   ```

4. **C'est prêt !** 
   - **App** → [http://localhost:3000](http://localhost:3000)
   - **Mealie (Nutrition)** → [http://localhost:9000](http://localhost:9000)

> 💡 **Magie Docker** : Au lancement, la base de données PostgreSQL démarre, Prisma applique les migrations automatiquement, et un script peuple la base avec 20 recettes, des ingrédients et 15 exercices sportifs !

---

## 🚢 Pour Tristan (Kubernetes)

Si tu souhaites contribuer sur la partie infra/K8s, voici le bon workflow :
1. Crée tes branches sous le format : `feature/k8s-manifests`
2. Place tes manifests dans le dossier `/k8s` à la racine du projet.
3. 🔴 **CRITIQUE** : Ne jamais pusher de secrets K8s dans le repo (utilise SealedSecrets, SOPS ou un gestionnaire externe).

---

## 📁 Architecture du projet

- `/src/app` : Les pages de l'application.
- `/src/components` : Les composants réutilisables et ceux de Shadcn UI (`/ui`).
- `/src/store` : La gestion d'état Zustand.
- `/prisma` : Le schéma de base de données (`schema.prisma`), les données initiales (`/data`) et le script de Seed (`seed.ts`).
- `/k8s` : Les manifests Kubernetes (Gérés par Tristan).
- `/scripts` : Scripts utilitaires (comme `sync-exercises.ts`).

Bon code à tous ! 🚀
