import { app, BrowserWindow, shell } from "electron";
import * as path from "path";
import { spawn, ChildProcess } from "child_process";

let mainWindow: BrowserWindow | null = null;
let serverProcess: ChildProcess | null = null;

const isDev = !app.isPackaged;

// Port pour le serveur API
const API_PORT = 8080;

async function startServer(): Promise<void> {
  return new Promise((resolve, reject) => {
    const appPath = app.getAppPath();
    
    if (isDev) {
      // En développement, utiliser le chemin relatif
      const serverPath = path.join(appPath, "..", "artifacts", "api-server", "dist", "index.mjs");
      const serverDir = path.join(appPath, "..", "artifacts", "api-server");
      
      console.log("Starting server from:", serverPath);
      
      serverProcess = spawn("node", [serverPath], {
        cwd: serverDir,
        env: {
          ...process.env,
          PORT: String(API_PORT),
          NODE_ENV: "production",
        },
        stdio: ["pipe", "pipe", "pipe"],
      });
    } else {
      // En production, les fichiers sont dans resources/
      // extraResources place les fichiers dans resources/ à côté de l'exe
      const resourcesPath = process.resourcesPath;
      const serverPath = path.join(resourcesPath, "server", "index.mjs");
      const serverDir = path.join(resourcesPath, "server");
      
      console.log("Starting server from:", serverPath);
      console.log("Resources path:", resourcesPath);
      
      serverProcess = spawn("node", [serverPath], {
        cwd: serverDir,
        env: {
          ...process.env,
          PORT: String(API_PORT),
          NODE_ENV: "production",
        },
        stdio: ["pipe", "pipe", "pipe"],
      });
    }

    serverProcess.stdout?.on("data", (data: Buffer) => {
      console.log(`Server stdout: ${data}`);
      if (data.toString().includes("Server listening")) {
        resolve();
      }
    });

    serverProcess.stderr?.on("data", (data: Buffer) => {
      console.error(`Server stderr: ${data}`);
    });

    serverProcess.on("error", (err: Error) => {
      console.error("Failed to start server:", err);
      reject(err);
    });

    // Timeout de sécurité
    setTimeout(() => resolve(), 5000);
  });
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
    title: "Leave Manager",
    show: false,
    icon: path.join(__dirname, "assets", "icon.ico"),
  });

  // Charger l'application frontend
  if (isDev) {
    // En développement, charger depuis les fichiers dist
    const frontendPath = path.join(app.getAppPath(), "..", "artifacts", "conges-kine", "dist", "public", "index.html");
    console.log("Loading frontend from:", frontendPath);
    mainWindow.loadFile(frontendPath);
  } else {
    // En production, les fichiers sont dans resources/app/
    const resourcesPath = process.resourcesPath;
    const frontendPath = path.join(resourcesPath, "app", "index.html");
    console.log("Loading frontend from:", frontendPath);
    mainWindow.loadFile(frontendPath);
  }

  // Afficher la fenêtre quand elle est prête
  mainWindow.once("ready-to-show", () => {
    mainWindow?.show();
  });

  // Ouvrir les liens externes dans le navigateur par défaut
  mainWindow.webContents.setWindowOpenHandler(({ url }: { url: string }) => {
    if (url.startsWith("http:") || url.startsWith("https:")) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// Quitter quand toutes les fenêtres sont fermées
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// Nettoyer le processus serveur avant de quitter
app.on("before-quit", () => {
  if (serverProcess) {
    serverProcess.kill();
  }
});

// Démarrer l'application
app.whenReady().then(async () => {
  try {
    console.log("Starting API server...");
    await startServer();
    console.log("API server started");
    createWindow();
  } catch (error) {
    console.error("Failed to start application:", error);
    app.quit();
  }
});