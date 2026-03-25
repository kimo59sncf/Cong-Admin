// Build portable Windows executable without code signing
import { execSync } from 'child_process';
import { copyFileSync, mkdirSync, existsSync, writeFileSync, readdirSync, statSync, cpSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');
const electronDir = join(rootDir, 'electron');
const releaseDir = join(electronDir, 'release');
const winUnpackedDir = join(releaseDir, 'win-unpacked');

console.log('=== Building Leave Manager Portable ===\n');

// Step 1: Build Electron TypeScript
console.log('1. Compiling Electron TypeScript...');
execSync('npx tsc', { cwd: electronDir, stdio: 'inherit' });

// Step 2: Build API server
console.log('\n2. Building API server...');
execSync('pnpm --filter @workspace/api-server run build', { cwd: rootDir, stdio: 'inherit' });

// Step 3: Build frontend
console.log('\n3. Building frontend...');
execSync('pnpm --filter @workspace/conges-kine run build', { 
  cwd: rootDir, 
  stdio: 'inherit',
  env: { ...process.env, NODE_ENV: 'production', PORT: '3000', BASE_PATH: './' }
});

// Step 4: Create release directory structure
console.log('\n4. Creating release directory...');
if (!existsSync(winUnpackedDir)) {
  mkdirSync(winUnpackedDir, { recursive: true });
}

// Step 5: Download and extract Electron
console.log('\n5. Setting up Electron...');
const electronCache = join(process.env.LOCALAPPDATA || '', 'electron-builder', 'Cache');
const electronVersion = '33.4.11';
const electronDistPath = join(electronCache, 'electron', electronVersion, 'win32-x64');

// Check if electron is already downloaded
if (!existsSync(electronDistPath)) {
  console.log('Downloading Electron...');
  execSync(`npx electron-builder install-app-deps`, { cwd: electronDir, stdio: 'inherit' });
}

// Copy Electron files
console.log('Copying Electron runtime...');
const electronModulePath = join(rootDir, 'node_modules', 'electron', 'dist');
if (existsSync(electronModulePath)) {
  cpSync(electronModulePath, winUnpackedDir, { recursive: true });
}

// Step 6: Copy application files
console.log('\n6. Copying application files...');

// Copy electron dist
const electronDistDir = join(winUnpackedDir, 'resources', 'app');
mkdirSync(electronDistDir, { recursive: true });
cpSync(join(electronDir, 'dist'), join(electronDistDir, 'dist'), { recursive: true });

// Copy server to resources
const resourcesDir = join(winUnpackedDir, 'resources');
mkdirSync(join(resourcesDir, 'server'), { recursive: true });
cpSync(join(rootDir, 'artifacts', 'api-server', 'dist'), join(resourcesDir, 'server'), { recursive: true });

// Copy node_modules for server
console.log('Copying server dependencies...');
cpSync(join(rootDir, 'artifacts', 'api-server', 'node_modules'), join(resourcesDir, 'server', 'node_modules'), { recursive: true });

// Copy frontend to resources/app
console.log('Copying frontend...');
mkdirSync(join(resourcesDir, 'app'), { recursive: true });
cpSync(join(rootDir, 'artifacts', 'conges-kine', 'dist', 'public'), join(resourcesDir, 'app'), { recursive: true });

// Copy database
console.log('Copying database...');
const dbPath = join(rootDir, 'artifacts', 'api-server', 'data.db');
if (existsSync(dbPath)) {
  copyFileSync(dbPath, join(resourcesDir, 'data.db'));
}

// Step 7: Create launcher script
console.log('\n7. Creating launcher...');
const launcherContent = `
@echo off
cd "%~dp0"
start "" "%~dp0win-unpacked\\Leave Manager.exe"
`;
writeFileSync(join(releaseDir, 'Launch Leave Manager.bat'), launcherContent);

console.log('\n=== Build Complete! ===');
console.log(`\nExecutable location: ${winUnpackedDir}`);
console.log(`Run: "${join(winUnpackedDir, 'Leave Manager.exe')}"`);
console.log(`Or use: "${join(releaseDir, 'Launch Leave Manager.bat')}"`);