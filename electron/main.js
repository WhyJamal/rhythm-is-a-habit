const { app, BrowserWindow, dialog, shell } = require("electron");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");
const net = require("net");
const http = require("http");
const crypto = require("crypto");
const { autoUpdater } = require("electron-updater");

// Ilova nomi Ritm -> Rhythm bo'ldi: eski o'rnatishdagi ma'lumotlar (%APPDATA%/Ritm) yo'qolmasin.
{
  const legacyDir = path.join(app.getPath("appData"), "Ritm");
  if (fs.existsSync(legacyDir)) app.setPath("userData", legacyDir);
}

// Doimiy port: localStorage (masalan, tema) har ishga tushganda saqlanib qolishi uchun.
// Band bo'lsa, tasodifiy bo'sh port olinadi.
const PREFERRED_PORT = 41737;

// Paketlanganda: <o'rnatilgan papka>/resources, dev rejimda: ./app-build
const resRoot = app.isPackaged ? process.resourcesPath : path.join(__dirname, "..", "app-build");
const serverDir = path.join(resRoot, "server");
const nodeExe = path.join(resRoot, "node.exe");

let serverProcess = null;
let mainWindow = null;
let quitting = false;

function isPortFree(port) {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once("error", () => resolve(false));
    s.once("listening", () => s.close(() => resolve(true)));
    s.listen(port, "127.0.0.1");
  });
}

function randomPort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once("error", reject);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
}

async function pickPort() {
  return (await isPortFree(PREFERRED_PORT)) ? PREFERRED_PORT : randomPort();
}

// NextAuth uchun maxfiy kalit: birinchi ishga tushganda yaratiladi va saqlanadi.
function getSecret(dir) {
  const file = path.join(dir, "secret.key");
  if (fs.existsSync(file)) return fs.readFileSync(file, "utf8").trim();
  const secret = crypto.randomBytes(32).toString("base64");
  fs.writeFileSync(file, secret);
  return secret;
}

function runNode(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(nodeExe, args, { cwd: serverDir, windowsHide: true });
    let stderr = "";
    child.stderr.on("data", (d) => (stderr += d));
    child.on("error", reject);
    child.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(stderr || `node exit code ${code}`))
    );
  });
}

function waitForServer(url, timeoutMs = 40000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const req = http.get(url, (res) => {
        res.resume();
        resolve();
      });
      req.on("error", () => {
        if (Date.now() - started > timeoutMs) reject(new Error("Server ishga tushmadi (timeout)"));
        else setTimeout(attempt, 300);
      });
    };
    attempt();
  });
}

// prepare-desktop.js "node_modules" va ".next" papkalarini vaqtincha _nm / _dotnext deb nomlagan edi
// (electron-builder ularni tashlab yuborgani uchun). Bu yerda asl nomlariga qaytaramiz.
const RESTORE = { _nm: "node_modules", _dotnext: ".next" };

function restoreNames() {
  const listFile = path.join(serverDir, "restore-names.json");
  if (!fs.existsSync(listFile)) return;
  const list = JSON.parse(fs.readFileSync(listFile, "utf8"));
  for (const rel of list) {
    const segs = rel.split("/");
    const last = segs.pop();
    const parent = path.join(serverDir, ...segs.map((s) => RESTORE[s] || s));
    const src = path.join(parent, last);
    const dst = path.join(parent, RESTORE[last]);
    if (!fs.existsSync(src)) continue; // allaqachon qaytarilgan
    if (fs.existsSync(dst)) fs.rmSync(dst, { recursive: true, force: true }); // yangilanishdan qolgan eskisi
    fs.renameSync(src, dst);
  }
}

async function startServer() {
  restoreNames();
  const dataDir = app.getPath("userData");
  fs.mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, "rhythm.db");
  const oldDbPath = path.join(dataDir, "ritm.db");
  if (!fs.existsSync(dbPath) && fs.existsSync(oldDbPath)) fs.renameSync(oldDbPath, dbPath);

  // Baza jadvallarini yaratish / yangilash (prisma migrations papkasidan)
  await runNode([path.join(serverDir, "init-db.js"), dbPath, path.join(serverDir, "migrations")]);

  const port = await pickPort();
  const url = `http://127.0.0.1:${port}`;

  serverProcess = spawn(nodeExe, [path.join(serverDir, "server.js")], {
    cwd: serverDir,
    windowsHide: true,
    env: {
      ...process.env,
      NODE_ENV: "production",
      PORT: String(port),
      HOSTNAME: "127.0.0.1", // Windowsda HOSTNAME = kompyuter nomi, shuning uchun majburan o'zgartiramiz
      DATABASE_URL: "file:" + dbPath.replace(/\\/g, "/"),
      NEXTAUTH_URL: url,
      NEXTAUTH_SECRET: getSecret(dataDir),
    },
  });

  serverProcess.on("exit", (code) => {
    if (!quitting && code !== 0) {
      dialog.showErrorBox("Rhythm", `Ichki server to'xtab qoldi (kod: ${code}).`);
      app.quit();
    }
  });

  await waitForServer(url);
  return url;
}

function createWindow(url) {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 900,
    minHeight: 600,
    autoHideMenuBar: true,
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false },
  });
  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.webContents.setWindowOpenHandler(({ url: target }) => {
    if (/^https?:/i.test(target)) shell.openExternal(target);
    return { action: "deny" };
  });
  mainWindow.loadURL(url);
}

// Avtomatik yangilanish: yangi versiya chiqsa, o'zi yuklab oladi va qayta ishga tushirishni taklif qiladi.
function setupAutoUpdate() {
  if (!app.isPackaged) return; // dev rejimda yangilanish tekshirilmaydi

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on("update-downloaded", async (info) => {
    const { response } = await dialog.showMessageBox(mainWindow, {
      type: "info",
      buttons: ["Hozir qayta ishga tushirish", "Keyinroq"],
      defaultId: 0,
      cancelId: 1,
      title: "Yangilanish",
      message: `Rhythm ${info.version} versiyasi tayyor.`,
      detail: "Qayta ishga tushirsangiz, yangilanish o'rnatiladi. Ma'lumotlaringiz saqlanib qoladi.",
    });
    if (response === 0) {
      quitting = true;
      if (serverProcess) serverProcess.kill();
      autoUpdater.quitAndInstall();
    }
  });

  autoUpdater.on("error", (err) => console.error("Update error:", err));

  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  check();
  setInterval(check, 4 * 60 * 60 * 1000); // har 4 soatda
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    try {
      createWindow(await startServer());
      setupAutoUpdate();
    } catch (err) {
      dialog.showErrorBox("Rhythm ishga tushmadi", String((err && err.message) || err));
      app.quit();
    }
  });
}

app.on("window-all-closed", () => app.quit());
app.on("before-quit", () => {
  quitting = true;
  if (serverProcess) serverProcess.kill();
});