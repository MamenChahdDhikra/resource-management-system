# 🎓 Gestion des Ressources Universitaires

> Application web full-stack de gestion des ressources universitaires (salles, équipements) avec système de réservation, maintenance et gestion des utilisateurs.

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.x-blue.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-green.svg)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## ✨ Fonctionnalités

- **🔐 Authentification JWT** — inscription, connexion, rôles (admin, enseignant, étudiant)
- **🏢 Gestion des ressources** — salles et équipements avec photos, état, disponibilités
- **📅 Système de réservation** — réservation avec vérification des conflits horaires
- **🔧 Suivi de maintenance** — signalement et suivi des interventions
- **👥 Gestion des utilisateurs** — tableau de bord administrateur avec statistiques
- **📊 Tableau de bord** — indicateurs d'utilisation en temps réel

## 🛠️ Stack technique

| Couche | Technologies |
|---|---|
| **Backend** | Node.js, Express 5, Mongoose, JWT, Helmet, Multer |
| **Base de données** | MongoDB |
| **Frontend** | HTML5, CSS3, JavaScript vanilla |
| **Sécurité** | bcryptjs, express-validator, CORS configuré |

## 📁 Structure du projet

```
gestion-ressource-communs/
├── backend/          # API REST (Express + MongoDB)
│   ├── config/       # Configuration (database)
│   ├── controllers/  # Logique métier
│   ├── middleware/   # Auth, validation
│   ├── models/       # Schémas Mongoose
│   ├── routes/       # Routes API
│   └── uploads/      # Fichiers uploadés
├── front/            # Interface utilisateur (pages statiques)
│   ├── debug/        # Pages de test/débogage (hors prod)
│   └── images/
├── docs/             # Documentation & rapports
├── tests/manual/     # Scripts de test manuels
├── START_WINDOWS.bat # Lanceur tout-en-un (Windows)
└── package.json
```

## 🚀 Démarrage rapide

### Prérequis

- [Node.js](https://nodejs.org/) 18+
- [MongoDB](https://www.mongodb.com/) (local ou Atlas)
- [Python](https://www.python.org/) (pour servir le frontend)

### Installation

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env   # puis éditez les valeurs

# 2. Frontend (racine)
cd ..
npm install
```

### Lancement

**Option A — Windows (recommandé)** : double-cliquez sur `START_WINDOWS.bat`

**Option B — Manuel** :

```bash
# Terminal 1 : MongoDB (si pas de service)
"C:\Program Files\MongoDB\Server\6.0\bin\mongod.exe" --dbpath ./backend/mongodb-data --port 27017

# Terminal 2 : Backend
cd backend && npm start        # → http://localhost:8080

# Terminal 3 : Frontend
cd front && python -m http.server 3002   # → http://localhost:3002/login.html
```

### Initialiser la base de données

```bash
cd backend
node seed-data.js    # crée utilisateurs + ressources de test
```

## 🔑 Comptes de test

| Rôle | Email | Mot de passe |
|---|---|---|
| 👨‍💼 Admin | `admin@university.ma` | `admin123` |
| 👨‍🏫 Enseignant | `prof@university.ma` | `prof123` |
| 👨‍🎓 Étudiant | `student@university.ma` | `student123` |

## 🔌 API — endpoints principaux

Base : `http://localhost:8080/api`

| Méthode | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/login` | Connexion |
| `POST` | `/auth/register` | Inscription |
| `GET` | `/resources` | Liste des ressources (auth) |
| `GET` | `/resources/public` | Ressources publiques |
| `POST` | `/reservations` | Créer une réservation |
| `GET` | `/reservations/my-reservations` | Mes réservations |
| `GET` | `/admin/stats` | Statistiques (admin) |
| `GET` | `/health` | Health check |

Documentation interactive : `GET /api`

## ⚙️ Variables d'environnement

Voir `backend/.env.example` :

```env
MONGODB_URI=mongodb://localhost:27017/gestion_ressources
JWT_SECRET=change-me-in-production
JWT_EXPIRES_IN=7d
PORT=8080
NODE_ENV=development
FRONTEND_URL=http://localhost:3002
```

## 📄 Licence

[MIT](LICENSE) — © 2026 MamenChahdDhikra
