// Ishlatilishi: node init-db.js <db-fayl-yo'li> <migrations-papkasi>
// Prisma CLI'siz bazani yaratadi: prisma/migrations/*/migration.sql fayllarini tartib bilan bajaradi.
const Database = require("better-sqlite3");
const fs = require("fs");
const path = require("path");

const [dbPath, migDir] = process.argv.slice(2);
if (!dbPath || !migDir) {
  console.error("Usage: node init-db.js <dbPath> <migrationsDir>");
  process.exit(1);
}

const db = new Database(dbPath);
try {
  db.exec("CREATE TABLE IF NOT EXISTS _app_migrations (name TEXT PRIMARY KEY)");
  const done = new Set(db.prepare("SELECT name FROM _app_migrations").all().map((r) => r.name));

  const dirs = fs
    .readdirSync(migDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  // Agar baza allaqachon Prisma orqali yaratilgan bo'lsa (masalan, dev.db nusxasi),
  // migratsiyalarni qayta bajarmasdan "bajarilgan" deb belgilaymiz.
  const hasUserTable = db
    .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='User'")
    .get();
  if (hasUserTable && done.size === 0) {
    const mark = db.prepare("INSERT INTO _app_migrations (name) VALUES (?)");
    for (const d of dirs) mark.run(d);
    process.exit(0);
  }

  for (const d of dirs) {
    if (done.has(d)) continue;
    const sqlFile = path.join(migDir, d, "migration.sql");
    if (!fs.existsSync(sqlFile)) continue;
    const sql = fs.readFileSync(sqlFile, "utf8");
    db.exec("BEGIN");
    try {
      db.exec(sql);
      db.prepare("INSERT INTO _app_migrations (name) VALUES (?)").run(d);
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }
} catch (err) {
  console.error(err && err.stack ? err.stack : String(err));
  process.exit(1);
} finally {
  db.close();
}