# Guide d'Installation

## Prérequis

### Système
- **OS**: Windows 10+, macOS 10.15+, ou Linux (Ubuntu 18.04+)
- **RAM**: Minimum 8GB, recommandé 16GB
- **Stockage**: Minimum 10GB d'espace libre

### Logiciels Requis
- **PHP**: 8.2 ou supérieur
- **Node.js**: 18.0 ou supérieur
- **MySQL**: 8.0 ou supérieur
- **Composer**: Dernière version
- **Git**: Dernière version

### Outils Recommandés
- **IDE**: VS Code, PhpStorm, ou WebStorm
- **API Client**: Postman ou Insomnia
- **Database Manager**: phpMyAdmin, MySQL Workbench, ou TablePlus
- **Terminal**: Git Bash, Windows Terminal, ou iTerm2

## Installation du Backend (Laravel)

### 1. Cloner le Projet
```bash
git clone <repository-url>
cd "gestion d'une école privée/backend"
```

### 2. Installer les Dépendances PHP
```bash
composer install
```

### 3. Configuration de l'Environnement
```bash
cp .env.example .env
php artisan key:generate
```

### 4. Configurer la Base de Données
Éditez le fichier `.env` et configurez les paramètres de la base de données:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ecole_privee
DB_USERNAME=votre_username
DB_PASSWORD=votre_password
```

### 5. Créer la Base de Données
```sql
CREATE DATABASE ecole_privee CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 6. Exécuter les Migrations
```bash
php artisan migrate
```

### 7. Insérer les Données de Base
```bash
php artisan db:seed
```

### 8. Lien Symbolique pour le Stockage
```bash
php artisan storage:link
```

### 9. Démarrer le Serveur de Développement
```bash
php artisan serve
```

Le backend sera accessible à `http://localhost:8000`

## Installation du Frontend (React)

### 1. Naviguer vers le Répertoire Frontend
```bash
cd ../frontend
```

### 2. Installer les Dépendances Node.js
```bash
npm install
```

### 3. Configuration de l'Environnement
Créez un fichier `.env` dans le répertoire `frontend/`:

```env
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_APP_NAME=École Privée
REACT_APP_VERSION=1.0.0
```

### 4. Démarrer le Serveur de Développement
```bash
npm start
```

Le frontend sera accessible à `http://localhost:3000`

## Configuration Additionnelle

### Configuration de Laravel Sanctum

#### 1. Publier les Fichiers de Configuration
```bash
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
```

#### 2. Exécuter les Migrations Sanctum
```bash
php artisan migrate
```

#### 3. Configurer CORS
Dans `config/cors.php`:

```php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_methods' => ['*'],
'allowed_origins' => ['http://localhost:3000'],
'allowed_headers' => ['*'],
'supports_credentials' => true,
```

### Configuration des Permissions

#### 1. Installer Spatie Laravel Permission
```bash
composer require spatie/laravel-permission
```

#### 2. Publier les Fichiers de Configuration
```bash
php artisan vendor:publish --provider="Spatie\Permission\PermissionServiceProvider"
```

#### 3. Exécuter les Migrations
```bash
php artisan migrate
```

### Configuration du Stockage

#### 1. Configurer le Disque de Stockage
Dans `config/filesystems.php`:

```php
'disks' => [
    'public' => [
        'driver' => 'local',
        'root' => storage_path('app/public'),
        'url' => env('APP_URL').'/storage',
        'visibility' => 'public',
    ],
],
```

#### 2. Permissions des Répertoires
```bash
chmod -R 775 storage bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache
```

## Configuration de la Base de Données

### Importation du Schéma Complet

#### 1. Via MySQL CLI
```bash
mysql -u username -p ecole_privee < ../database/schema.sql
```

#### 2. Via phpMyAdmin
1. Ouvrez phpMyAdmin
2. Sélectionnez la base de données `ecole_privee`
3. Cliquez sur "Importer"
4. Choisissez le fichier `database/schema.sql`
5. Cliquez sur "Exécuter"

### Configuration des Index et Contraintes

Le schéma SQL inclut déjà:
- Index optimisés pour les performances
- Contraintes de clés étrangères
- Triggers pour les timestamps
- Vues pour les requêtes complexes

## Configuration des Services Externes

### Configuration Email

#### 1. Configuration SMTP
Dans `.env`:

```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=votre_email@gmail.com
MAIL_PASSWORD=votre_app_password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@ecole-privee.com
MAIL_FROM_NAME="${APP_NAME}"
```

#### 2. Configuration pour Gmail
1. Activez l'authentification à deux facteurs
2. Générez un mot de passe d'application
3. Utilisez ce mot de passe dans `MAIL_PASSWORD`

### Configuration SMS (Optionnel)

#### 1. Configuration Nexmo/Vonage
Dans `.env`:

```env
NEXMO_KEY=votre_api_key
NEXMO_SECRET=votre_api_secret
NEXMO_SMS_FROM=ECOLE
```

### Configuration Google Maps (Transport)

#### 1. Obtenir une Clé API
1. Allez sur [Google Cloud Console](https://console.cloud.google.com/)
2. Créez un nouveau projet
3. Activez l'API Maps JavaScript
4. Créez une clé API
5. Restreignez la clé à votre domaine

#### 2. Configuration
Dans `.env`:

```env
GOOGLE_MAPS_API_KEY=votre_clé_api_google_maps
```

## Tests

### Backend Tests

#### 1. Exécuter les Tests Unitaires
```bash
php artisan test
```

#### 2. Tests de Couverture
```bash
php artisan test --coverage
```

#### 3. Tests Spécifiques
```bash
php artisan test --filter UserTest
```

### Frontend Tests

#### 1. Exécuter les Tests
```bash
npm test
```

#### 2. Tests de Couverture
```bash
npm test -- --coverage
```

#### 3. Tests E2E
```bash
npm run test:e2e
```

## Déploiement

### Déploiement en Production

#### 1. Configuration de l'Environnement
```bash
cp .env.example .env
php artisan key:generate --force
```

#### 2. Optimisation
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan optimize
```

#### 3. Permissions
```bash
chmod -R 755 storage bootstrap/cache
```

#### 4. Tâches Planifiées
Ajoutez au crontab:
```bash
* * * * * cd /path-to-project && php artisan schedule:run >> /dev/null 2>&1
```

### Build du Frontend

#### 1. Build de Production
```bash
npm run build
```

#### 2. Configuration du Serveur Web
Configurez votre serveur (Apache/Nginx) pour servir les fichiers statiques du répertoire `build/`.

## Dépannage

### Problèmes Communs

#### 1. Erreur de Connexion à la Base de Données
- Vérifiez les identifiants dans `.env`
- Assurez-vous que MySQL est en cours d'exécution
- Vérifiez que la base de données existe

#### 2. Erreur de Permissions
```bash
sudo chown -R $USER:$USER .
chmod -R 755 storage bootstrap/cache
```

#### 3. Erreur de Port Déjà Utilisé
```bash
# Backend
php artisan serve --port=8001

# Frontend
npm start -- --port=3001
```

#### 4. Problèmes de CORS
- Vérifiez la configuration dans `config/cors.php`
- Assurez-vous que l'URL du frontend est dans `allowed_origins`

#### 5. Problèmes de Cache
```bash
php artisan config:clear
php artisan route:clear
php artisan view:clear
php artisan cache:clear
```

### Logs et Debugging

#### 1. Logs Laravel
```bash
tail -f storage/logs/laravel.log
```

#### 2. Logs de Développement
```bash
php artisan log:clear
php artisan tinker
```

#### 3. Debug Mode
Dans `.env`:
```env
APP_DEBUG=true
APP_LOG_LEVEL=debug
```

## Ressources Additionnelles

### Documentation
- [Laravel Documentation](https://laravel.com/docs)
- [React Documentation](https://reactjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

### Outils de Développement
- [Laravel Telescope](https://laravel.com/docs/telescope)
- [React Developer Tools](https://chrome.google.com/webstore/detail/react-developer-tools/)
- [Laravel Debugbar](https://github.com/barryvdh/laravel-debugbar)

### Communautés
- [Laravel Community](https://laravel.com/docs/contributions)
- [React Community](https://reactjs.org/community)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/laravel+react)

---

Pour toute question ou problème d'installation, n'hésitez pas à consulter la documentation officielle ou à contacter l'équipe de développement.
