# Leave Manager - Application Windows

Application de gestion des congés pour Windows, construite avec Electron.

## Prérequis

- Node.js 18+ 
- pnpm (`npm install -g pnpm`)

## Installation

```bash
# Installer les dépendances
pnpm install

# Approuver les builds electron (si demandé)
pnpm approve-builds electron
```

## Développement

```bash
# Builder le projet
pnpm run build

# Lancer l'application en mode développement
cd electron
pnpm start
```

## Build de l'exécutable Windows

### Option 1: Script complet (recommandé)

```bash
pnpm run build:win
```

Ce script va:
1. Builder les libraries
2. Builder l'API server
3. Builder le frontend React
4. Builder Electron
5. Créer l'exécutable Windows

### Option 2: Build manuel étape par étape

```bash
# 1. Builder les libraries
pnpm run typecheck:libs

# 2. Builder l'API server
pnpm --filter @workspace/api-server run build

# 3. Builder le frontend
$env:NODE_ENV="production"; $env:PORT="3000"; $env:BASE_PATH="./"; pnpm --filter @workspace/conges-kine run build

# 4. Builder Electron
pnpm --filter leave-manager run build

# 5. Créer l'exécutable
pnpm --filter leave-manager run dist
```

## Résultat

Après le build, vous trouverez dans `electron/release/`:
- `Leave Manager Setup X.X.X.exe` - Installateur Windows
- `Leave-Manager-Portable.exe` - Version portable (sans installation)

## Architecture

L'application est composée de:
- **Frontend**: React + Vite + Tailwind CSS (`artifacts/conges-kine`)
- **Backend**: Express.js + SQLite (`artifacts/api-server`)
- **Desktop**: Electron (`electron`)

## Dépannage

### Erreur "Cannot find module"
Assurez-vous d'avoir exécuté `pnpm install` à la racine du projet.

### Erreur lors du build du frontend
Vérifiez que les variables d'environnement sont correctement définies:
- `NODE_ENV=production`
- `PORT=3000`
- `BASE_PATH=./`

### L'application ne démarre pas
Vérifiez que le port 8080 n'est pas utilisé par une autre application.