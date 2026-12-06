const { app, BrowserWindow, dialog, shell } = require("electron");
const path = require("path");
const fs = require("fs");
const { autoUpdater } = require("electron-updater");

// Vercel'dagi sayt manzili. Deploydan keyin shu yerga o'zingiznikini yozing.
// Sinash uchun: RHYTHM_URL=http://localhost:3000 npm run desktop:dev
const APP_URL = process.env.RHYTHM_URL || "https://rhythm-is-a-habit.vercel.app";
const APP_ORIGIN = new URL(APP_URL).origin;

// Ilova nomi Ritm -> Rhythm bo'ldi: eski o'rnatishdagi ma'lumotlar (%APPDATA%/Ritm) yo'qolmasin.
{
  const legacyDir = path.join(app.getPath("appData"), "Ritm");
  if (fs.existsSync(legacyDir)) app.setPath("userData", legacyDir);
}

let mainWindow = null;
let retryTimer = null;
let offline = false;

const offlineFile = path.join(__dirname, "offline.html");

function load() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.loadURL(APP_URL);
}

function showOffline() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  offline = true;
  mainWindow.loadFile(offlineFile);
  scheduleRetry();
}

// Internet qaytganini bilish uchun har 5 soniyada saytni tekshiramiz
function scheduleRetry() {
  clearTimeout(retryTimer);
  retryTimer = setTimeout(async () => {
    try {
      const res = await fetch(APP_URL, { method: "HEAD", cache: "no-store" });
      if (res.status < 500) {
        offline = false;
        return load();
      }
    } catch {
      // hali ham internet yo'q
    }
    if (offline) scheduleRetry();
  }, 5000);
}

function createWindow() {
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

  // Tashqi havolalar brauzerda ochiladi; o'z saytimiz oynada qoladi
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  mainWindow.webContents.on("will-navigate", (e, url) => {
    if (url.startsWith("file:")) return;
    if (new URL(url).origin !== APP_ORIGIN) {
      e.preventDefault();
      if (/^https?:/i.test(url)) shell.openExternal(url);
    }
  });

  // Asosiy sahifa yuklanmasa (internet yo'q, server o'chiq) — oflayn oynasi
  mainWindow.webContents.on("did-fail-load", (_e, code, _desc, _url, isMainFrame) => {
    if (isMainFrame && code !== -3 /* ERR_ABORTED */ && !offline) showOffline();
  });

  load();
}

// Avtomatik yangilanish: yangi versiya chiqsa, o'zi yuklab oladi va qayta ishga tushirishni taklif qiladi.
function setupAutoUpdate() {
  if (!app.isPackaged) return; // dev rejimda yangilanish tekshirilmaydi

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on("update-downloaded", async (info) => {
    const { response } = await dialog.showMessageBox(mainWindow, {
      type: "info",
      buttons: ["Перезапустить сейчас", "Позже"],
      defaultId: 0,
      cancelId: 1,
      title: "Обновление",
      message: `Версия Rhythm ${info.version} готова к установке.`,
      detail: "После перезапуска обновление будет установлено. Ваши данные сохранятся.",
    });
    if (response === 0) autoUpdater.quitAndInstall();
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

  app.whenReady().then(() => {
    createWindow();
    setupAutoUpdate();
  });
}

app.on("window-all-closed", () => app.quit());
app.on("before-quit", () => clearTimeout(retryTimer));