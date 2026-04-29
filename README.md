# 🏫 Plateforme de Gestion Scolaire Moderne

Une solution complète et premium pour la gestion des établissements privés, conçue avec une esthétique "state-of-the-art" pour 2026. Cette plateforme allie puissance administrative et expérience utilisateur fluide.

---

## ✨ Points Forts du Design

- **Esthétique Premium** : Design haute fidélité avec des palettes de couleurs harmonieuses (HSL), des modes sombres profonds et des effets de glassmorphism.
- **Interface Vivante** : Micro-animations fluides via Framer Motion et transitions d'état réactives.
- **Navigation Intuitive** : Tableaux de bord spécialisés par rôle (Admin, Directeur, Enseignant, Parent, Élève).
- **Consistance Visuelle** : Système de composants unifié utilisant Tailwind CSS et Heroicons.

---

## 🚀 Technologies

### Frontend
- **React 18** : Interface utilisateur moderne et modulaire.
- **Tailwind CSS** : Système de design utilitaire pour une flexibilité maximale.
- **TanStack Query** : Gestion d'état serveur asynchrone et mise en cache intelligente.
- **Context API** : Gestion d'état global pour l'authentification et les thèmes.

### Backend
- **Laravel 11** : Architecture robuste et sécurisée.
- **Sanctum** : Authentification API via jetons sécurisés.
- **Spatie Permission** : Système granulaire de rôles et permissions (RBAC).
- **MySQL** : Base de données relationnelle performante.

---

## 🛠️ Modules Fonctionnels

- **Tableau de Bord** : Statistiques en temps réel et indicateurs clés (KPI).
- **Gestion Pédagogique** : Classes, Matières, Emplois du temps et Évaluations.
- **Annuaire Complet** : Gestion détaillée des élèves, enseignants et parents.
- **Suivi des Notes** : Saisie rapide et visualisation des performances académiques.
- **Finance & Facturation** : Gestion des factures, paiements et rapports financiers.
- **Logistique Transport** : Suivi des bus, itinéraires et inscriptions.

---

## ⚙️ Guide d'Installation

### 📋 Prérequis
- **PHP 8.2+** & **Composer**
- **Node.js 18+** & **npm**
- **MySQL** ou **MariaDB**

### 🖥️ Configuration du Backend (Laravel)
1.  **Naviguer** vers le dossier backend :
    ```bash
    cd backend
    ```
2.  **Installer** les dépendances PHP :
    ```bash
    composer install
    ```
3.  **Configurer** l'environnement :
    ```bash
    cp env.example .env
    # Modifiez ensuite le fichier .env avec vos accès BDD
    ```
4.  **Initialiser** l'application :
    ```bash
    php artisan key:generate
    php artisan migrate --seed
    ```
5.  **Lancer** le serveur :
    ```bash
    php artisan serve
    ```
    *Le backend sera accessible sur `http://localhost:8000`*

### 💻 Configuration du Frontend (React)
1.  **Naviguer** vers le dossier frontend :
    ```bash
    cd frontend
    ```
2.  **Installer** les dépendances Node :
    ```bash
    npm install
    ```
3.  **Lancer** le projet :
    ```bash
    npm run dev
    ```
    *L'application sera accessible sur `http://localhost:3000`*

---

## 🔑 Comptes de Démonstration

Une fois la base de données semée (`--seed`), vous pouvez utiliser les comptes suivants pour tester les différents accès :

| Rôle | Email | Mot de passe |
| :--- | :--- | :--- |
| **Administrateur** | `admin@ecole.com` | `admin123` |
| **Directeur** | `director@ecole.com` | `director123` |
| **Enseignant** | `teacher@ecole.com` | `teacher123` |
| **Parent** | `parent@ecole.com` | `parent123` |
| **Comptable** | `accountant@ecole.com` | `accountant123` |

---

## 🔒 Sécurité & Permissions

Le système utilise un système de garde API strict. Chaque utilisateur est rattaché à un rôle prédéfini :
- **Admin** : Accès total au système et configuration.
- **Directeur** : Gestion administrative et pédagogique globale.
- **Enseignant** : Gestion des classes assignées et saisie des notes.
- **Comptable** : Accès exclusif aux modules financiers.

---

## 📈 État du Projet

- [x] Refonte complète de l'interface utilisateur (UI/UX 2026).
- [x] Standardisation du système de design (StatCards, Filtres, Tables).
- [x] Correction des flux d'authentification et de permissions.
- [x] Optimisation des performances frontend (Zero warnings build).
- [ ] Finalisation des exports PDF pour les factures.
- [ ] Intégration du tracking GPS temps réel pour le transport.

---

*Développé avec passion pour l'excellence éducative.*
