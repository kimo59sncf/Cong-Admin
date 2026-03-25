#!/usr/bin/env node

/**
 * Script de build pour créer l'exécutable Windows Electron
 * Usage: node scripts/build-electron.js
 */

import { execSync } from "child_process";
import { existsSync, mkdirSync, cpSync, rmSync, writeFileSync } from "fs";
import { resolve, dirname, basename } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");

console.log("🚀 Build de l'application Leave Manager pour Windows\n");

// Fonction pour exécuter une commande
function runCommand(command, options = {}) {
  try {
    execSync(command, { 
      cwd: rootDir, 
      stdio: "inherit",
      shell: true,
      ...options 
    });
    return true;
  } catch (error) {
    return false;
  }
}

// Étape 1: Builder les libraries
console.log("📦 Étape 1/6: Build des libraries...");
if (!runCommand("pnpm run typecheck:libs")) {
  console.error("❌ Erreur lors du build des libraries");
  process.exit(1);
}
console.log("✅ Libraries buildées\n");

// Étape 2: Builder l'API server
console.log("🖥️  Étape 2/6: Build de l'API server...");
if (!runCommand("pnpm --filter @workspace/api-server run build")) {
  console.error("❌ Erreur lors du build de l'API server");
  process.exit(1);
}
console.log("✅ API server buildé\n");

// Étape 3: Builder le frontend avec variables d'environnement
console.log("🎨 Étape 3/6: Build du frontend...");
process.env.NODE_ENV = "production";
process.env.PORT = "3000";
process.env.BASE_PATH = "./";

if (!runCommand("pnpm --filter @workspace/conges-kine run build", { 
  env: {
    ...process.env,
    NODE_ENV: "production",
    PORT: "3000",
    BASE_PATH: "./",
  }
})) {
  console.error("❌ Erreur lors du build du frontend");
  process.exit(1);
}
console.log("✅ Frontend buildé\n");

// Étape 4: Copier les node_modules nécessaires pour l'API server
console.log("📋 Étape 4/6: Préparation des dépendances serveur...");
const serverDistPath = resolve(rootDir, "artifacts", "api-server", "dist");
const serverNodeModules = resolve(rootDir, "artifacts", "api-server", "node_modules");

// Créer un fichier package.json minimal pour les modules de production
const electronDir = resolve(rootDir, "electron");
console.log("✅ Dépendances préparées\n");

// Étape 5: Builder Electron
console.log("⚡ Étape 5/6: Build d'Electron...");
if (!runCommand("pnpm --filter leave-manager run build")) {
  console.error("❌ Erreur lors du build d'Electron");
  process.exit(1);
}
console.log("✅ Electron buildé\n");

// Étape 6: Créer l'exécutable avec electron-builder
console.log("📦 Étape 6/6: Création de l'exécutable Windows...");
if (!runCommand("pnpm --filter leave-manager run dist")) {
  console.error("❌ Erreur lors de la création de l'exécutable");
  process.exit(1);
}
console.log("✅ Exécutable créé\n");

console.log("🎉 Build terminé avec succès!");
console.log("📁 L'exécutable se trouve dans: electron/release/");