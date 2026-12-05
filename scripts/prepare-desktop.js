// `npm run build` dan keyin ishlaydi: .next/standalone ni app-build/ ichiga yig'adi.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const standalone = path.join(root, ".next", "standalone");
const out = path.join(root, "app-build");
const server = path.join(out, "server");

if (!fs.existsSync(path.join(standalone, "server.js"))) {
  throw new Error('Файл .next/standalone/server.js не найден. Проверьте, что в next.config.ts указано output: "standalone".');
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

// 1) Next standalone server
fs.cpSync(standalone, server, { recursive: true });

// 2) Statik fayllar va public (standalone ularni o'zi nusxalamaydi)
fs.cpSync(path.join(root, ".next", "static"), path.join(server, ".next", "static"), { recursive: true });
if (fs.existsSync(path.join(root, "public"))) {
  fs.cpSync(path.join(root, "public"), path.join(server, "public"), { recursive: true });
}

// 3) Shaxsiy ma'lumotlar o'rnatuvchiga tushib qolmasin
for (const f of ["dev.db", "dev.db-journal", ".env", ".env.local"]) {
  fs.rmSync(path.join(server, f), { force: true });
}

// 4) Migratsiyalar va baza yaratuvchi skript
fs.cpSync(path.join(root, "prisma", "migrations"), path.join(server, "migrations"), { recursive: true });
fs.copyFileSync(path.join(__dirname, "init-db.js"), path.join(server, "init-db.js"));

// 5) better-sqlite3 native fayli bo'lishi shart
const nativeRel = path.join("node_modules", "better-sqlite3", "build", "Release", "better_sqlite3.node");
const nativeInServer = path.join(server, nativeRel);
if (!fs.existsSync(nativeInServer)) {
  const nativeInRoot = path.join(root, nativeRel);
  if (!fs.existsSync(nativeInRoot)) {
    throw new Error("Файл better_sqlite3.node не найден. Выполните `npm install` ещё раз.");
  }
  fs.mkdirSync(path.dirname(nativeInServer), { recursive: true });
  fs.copyFileSync(nativeInRoot, nativeInServer);
}

// 6) electron-builder extraResources ichiga "node_modules" papkalarini nusxalamaydi
//    (shuning uchun o'rnatilgan ilovada better-sqlite3 topilmay qolgan edi).
//    Ularni (va .next ni) vaqtincha boshqa nomga o'zgartiramiz, ilova ishga tushganda
//    electron/main.js ularni restore-names.json bo'yicha qaytaradi.
const RENAMES = { node_modules: "_nm", ".next": "_dotnext" };

function findDirs(dir, names, found = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    findDirs(full, names, found); // ichkaridagilar oldin topiladi
    if (names.includes(entry.name)) found.push(full);
  }
  return found;
}

for (const full of findDirs(server, Object.keys(RENAMES))) {
  fs.renameSync(full, path.join(path.dirname(full), RENAMES[path.basename(full)]));
}

const restoreList = findDirs(server, Object.values(RENAMES))
  .map((p) => path.relative(server, p).split(path.sep).join("/"))
  .sort((a, b) => a.split("/").length - b.split("/").length); // ota-papkalar oldin
fs.writeFileSync(path.join(server, "restore-names.json"), JSON.stringify(restoreList));

// 7) Aynan shu Node (better-sqlite3 shu versiyaga mos o'rnatilgan) — ilova bilan birga ketadi
fs.copyFileSync(process.execPath, path.join(out, "node.exe"));

console.log("app-build готов:", out, "| Node", process.version);