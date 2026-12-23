# Backend API - Système de Gestion des Ressources Universitaires

## 📋 Description

Backend API pour le système de gestion des ressources universitaires avec authentification, gestion des ressources (salles et équipements), et système de réservation.

## 🏗️ Architecture

```
backend/
├── server.js              # Point d'entrée principal
├── config/
│   └── database.js        # Configuration MongoDB
├── models/
│   ├── User.js            # Modèle utilisateur
│   ├── Ressource.js       # Modèle ressource (salles/équipements)
│   ├── Reservation.js     # Modèle réservation
│   └── index.js           # Export des modèles
├── controllers/
│   ├── authController.js      # Contrôleur authentification
│   ├── resourceController.js  # Contrôleur ressources
│   └── reservationController.js # Contrôleur réservations
├── middleware/
│   ├── auth.js            # Middleware authentification JWT
│   └── validation.js      # Middleware validation
├── routes/
│   ├── auth.js            # Routes authentification
│   ├── resources.js       # Routes ressources
│   ├── reservations.js    # Routes réservations
│   └── admin.js           # Routes administration
└── uploads/               # Dossier pour les fichiers uploadés
```

## 🚀 Installation et Démarrage

### Prérequis

- Node.js (v14 ou plus récent)
- MongoDB (local ou Atlas)
- npm ou yarn

### Installation des dépendances

```bash
cd backend
npm install
```

### Configuration

1. Copiez et modifiez le fichier `.env` :

```bash
cp .env.example .env
```

2. Configurez les variables d'environnement dans `.env` :

```env
MONGODB_URI=mongodb://localhost:27017/gestion_ressources
JWT_SECRET=votre_secret_jwt_tres_long_et_securise
JWT_EXPIRES_IN=7d
PORT=8080
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Base de données

Pour installer MongoDB localement :

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install mongodb

# macOS avec Homebrew
brew install mongodb-community
```

Ou utilisez MongoDB Atlas (cloud) et mettez à jour MONGODB_URI.

### Démarrage du serveur

```bash
# Mode développement (avec nodemon)
npm run dev

# Mode production
npm start
```

## 📚 API Endpoints

### Base URL

`http://localhost:8080/api`

### Authentification

- `POST /auth/register` - Inscription utilisateur
- `POST /auth/login` - Connexion utilisateur
- `GET /auth/me` - Profil utilisateur (authentifié)
- `PUT /auth/profile` - Mise à jour profil (authentifié)
- `PUT /auth/change-password` - Changement de mot de passe (authentifié)

### Ressources

- `GET /resources` - Liste des ressources (authentifié)
- `GET /resources/:id` - Détails d'une ressource (authentifié)
- `POST /resources` - Créer une ressource (admin)
- `PUT /resources/:id` - Modifier une ressource (admin)
- `DELETE /resources/:id` - Supprimer une ressource (admin)
- `GET /resources/available` - Ressources disponibles (authentifié)

### Réservations

- `GET /reservations` - Liste des réservations (authentifié)
- `GET /reservations/:id` - Détails d'une réservation (authentifié)
- `GET /reservations/my-reservations` - Mes réservations (authentifié)
- `POST /reservations` - Créer une réservation (authentifié)
- `PUT /reservations/:id` - Modifier une réservation (authentifié)
- `DELETE /reservations/:id` - Annuler une réservation (authentifié)

### Administration (Admin seulement)

- `GET /admin/users` - Liste des utilisateurs
- `GET /admin/users/:id` - Détails d'un utilisateur
- `PUT /admin/users/:id` - Modifier un utilisateur
- `DELETE /admin/users/:id` - Supprimer un utilisateur
- `GET /admin/stats` - Statistiques du tableau de bord

## 🔐 Authentification

L'API utilise JWT (JSON Web Tokens) pour l'authentification. Incluez le token dans l'en-tête Authorization :

```
Authorization: Bearer votre_jwt_token
```

## 👥 Rôles Utilisateur

- `admin` - Accès complet au système
- `enseignant` - Peut créer et gérer ses réservations
- `etudiant` - Peut créer et gérer ses réservations

## 📝 Modèles de Données

### Utilisateur

```javascript
{
  nom: String,
  prenom: String,
  email: String (unique),
  password: String (hashé),
  role: ['admin', 'enseignant', 'etudiant'],
  numeroEtudiant: String (optionnel),
  departement: String,
  telephone: String,
  isActive: Boolean
}
```

### Ressource

```javascript
{
  nom: String,
  type: ['Salle', 'Equipement'],
  description: String,
  // Pour les salles
  capacite: Number,
  localisation: String,
  equipements: [String],
  // Pour les équipements
  etat: ['Bon', 'Moyen', 'Mauvais', 'En maintenance'],
  marque: String,
  modele: String,
  numeroSerie: String,
  // Commun
  statut: ['Disponible', 'Occupé', 'Maintenance', 'Hors service'],
  isActive: Boolean
}
```

### Réservation

```javascript
{
  ressource: ObjectId,
  utilisateur: ObjectId,
  dateDebut: Date,
  dateFin: Date,
  heureDebut: String, // Format HH:MM
  heureFin: String,   // Format HH:MM
  motif: String,
  participants: Number,
  statut: ['En attente', 'Confirmée', 'Annulée', 'Terminée'],
  commentaires: String,
  approuvePar: ObjectId
}
```

## 🧪 Tests de l'API

### Test de santé

```bash
curl http://localhost:8080/api/health
```

### Inscription d'un utilisateur

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "Doe",
    "prenom": "John",
    "email": "john.doe@university.com",
    "password": "password123",
    "role": "etudiant",
    "numeroEtudiant": "20240001",
    "departement": "Informatique"
  }'
```

### Connexion

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@university.com",
    "password": "password123"
  }'
```

### Créer une ressource (avec token admin)

```bash
curl -X POST http://localhost:8080/api/resources \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "nom": "Salle A101",
    "type": "Salle",
    "description": "Salle de cours avec projecteur",
    "capacite": 30,
    "localisation": "Bâtiment A, 1er étage",
    "equipements": ["Projecteur", "Tableau blanc", "Ordinateur"]
  }'
```

## 🔧 Dépannage

### Erreur de connexion à la base de données

- Vérifiez que MongoDB est démarré
- Vérifiez l'URL de connexion dans `.env`
- Pour MongoDB local : `sudo systemctl start mongodb`

### Erreur de port déjà utilisé

```bash
# Trouver le processus utilisant le port 8080
lsof -ti:8080
# Tuer le processus
kill $(lsof -ti:8080)
```

### Erreur JWT

- Vérifiez que JWT_SECRET est défini dans `.env`
- Assurez-vous que le token est inclus dans l'en-tête Authorization

## 🔄 Intégration avec le Frontend

Le frontend doit faire des requêtes AJAX/Fetch vers cette API. Exemple :

```javascript
// Connexion
const response = await fetch("http://localhost:8080/api/auth/login", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ email, password }),
});

const data = await response.json();
if (data.success) {
  localStorage.setItem("token", data.token);
}

// Utilisation avec token
const resourcesResponse = await fetch("http://localhost:8080/api/resources", {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});
```

## 📈 Prochaines Étapes

1. **Tests Unitaires** - Ajouter des tests avec Jest
2. **Documentation API** - Intégrer Swagger/OpenAPI
3. **Upload de fichiers** - Système d'upload d'images pour les ressources
4. **Notifications** - Système de notifications par email
5. **Logs** - Système de logging avancé
6. **Cache** - Mise en cache avec Redis
7. **Monitoring** - Monitoring de performance

## 🤝 Contribution

1. Fork le projet
2. Créez une branche pour votre fonctionnalité
3. Committez vos changements
4. Poussez vers la branche
5. Ouvrez une Pull Request
