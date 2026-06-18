# FitLife 💪

Bienvenue sur le projet **FitLife** ! 

Application de suivi de nutrition, de génération de plans de repas et d'entraînement, développée avec amour.

## L'Équipe
- **Toi** (Lead & Product Owner)
- **Hugues**
- **Tristan**

---

## 🛠 Stack Technique
- **Frontend / Backend** : Next.js (App Router)
- **Base de données** : PostgreSQL
- **ORM** : Prisma
- **Styling** : Tailwind CSS + Shadcn UI
- **State Management** : Zustand
- **Infrastructure** : Docker & Docker Compose

---

## 🚀 Démarrage Rapide (Pour Hugues et Tristan)

Le projet est entièrement dockerisé pour éviter les problèmes d'environnement. Tout se lance avec une seule commande !

### Prérequis
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installé et lancé.

### Installation
1. Clone le dépôt :
   ```bash
   git clone <URL_DU_REPO>
   cd FitLife
   ```

2. Lance la stack complète (Base de données + Application) :
   ```bash
   docker compose up -d --build
   ```

3. **C'est prêt !** 
   L'application est disponible sur [http://localhost:3000](http://localhost:3000).

> 💡 **Magie Docker** : Au lancement, la base de données PostgreSQL démarre, Prisma applique les migrations automatiquement, et un script peuple la base avec 20 recettes, des ingrédients et 15 exercices sportifs avec des images !

### Commandes Utiles

- **Voir les logs de l'application :**
  ```bash
  docker compose logs -f app
  ```
- **Arrêter proprement le projet :**
  ```bash
  docker compose down
  ```
- **Réinitialiser la base de données (Danger) :**
  ```bash
  docker compose down -v
  docker compose up -d --build
  ```

---

## 📁 Architecture du projet

- `/src/app` : Les pages de l'application (Dashboard, Sport, Nutrition, Courses).
- `/src/components` : Les composants réutilisables et ceux de Shadcn UI (`/ui`).
- `/src/store` : La gestion d'état Zustand (ex: `useSportStore.ts`).
- `/prisma` : Le schéma de base de données (`schema.prisma`), les données initiales (`/data`) et le script de Seed (`seed.ts`).
- `/scripts` : Scripts utilitaires (comme `sync-exercises.ts` pour récupérer la base de données complète des exercices).

Bon code à tous ! 🚀
