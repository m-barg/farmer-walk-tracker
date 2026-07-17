# 🏋️ Farmer Walk Tracker

Application web de suivi de séances de Farmer Walk avec backend Node.js et base de données SQLite.

## Stack

- **Backend** : Node.js + Express
- **Base de données** : SQLite (via `better-sqlite3`)
- **Frontend** : HTML/CSS/JS vanilla (zero dépendance côté client)

## Installation & lancement

```bash
# 1. Cloner le repo
git clone https://github.com/m-barg/farmer-walk-tracker.git
cd farmer-walk-tracker

# 2. Installer les dépendances
npm install

# 3. Lancer le serveur
npm start
# → http://localhost:3000
```

## API REST

| Méthode | Route | Description |
|---------|-------|-------------|
| `GET` | `/api/sessions` | Lister toutes les séances |
| `GET` | `/api/sessions/:id` | Récupérer une séance |
| `POST` | `/api/sessions` | Créer une séance |
| `PUT` | `/api/sessions/:id` | Modifier une séance |
| `DELETE` | `/api/sessions/:id` | Supprimer une séance |
| `GET` | `/api/export.csv` | Exporter toutes les séances en CSV |

### Format JSON d'une séance

```json
{
  "id": "SW-001",
  "date": "2025-07-10",
  "poids": 24,
  "series": ["1min14", "1min04", "52s", ""],
  "notes": "",
  "statut": "Terminée"
}
```

## Structure du projet

```
farmer-walk-tracker/
├── server.js       # Serveur Express + routes API
├── db.js           # Initialisation SQLite + seed
├── package.json
├── public/
│   └── index.html  # Frontend complet (single-page)
└── README.md
```

## Déploiement

Compatible avec tout hébergeur Node.js : Railway, Render, Fly.io, VPS...

Définir la variable d'environnement `PORT` si besoin (défaut : 3000).
