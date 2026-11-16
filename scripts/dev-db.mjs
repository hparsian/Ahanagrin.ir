/**
 * پایگاه دادهٔ توسعهٔ محلی (فقط برای محیط توسعه/پیش‌نمایش).
 * در محیط تولید از PostgreSQL نصب‌شده روی VPS استفاده کنید.
 *
 * اجرا: node scripts/dev-db.mjs
 */
import EmbeddedPostgres from "embedded-postgres";

const pg = new EmbeddedPostgres({
  databaseDir: process.env.DEV_PG_DIR || "/tmp/ahanagrin-pg",
  user: "postgres",
  password: "postgres",
  port: Number(process.env.DEV_PG_PORT || 55432),
  persistent: true,
  autoRehydrateSymlinks: true,
});

await pg.initialise();
await pg.start();
await pg.createDatabase("ahanagrin").catch(() => undefined);
console.log("DEV_DB_READY");

// نگه‌داشتن فرآیند تا زمان خاتمه
const timer = setInterval(() => {}, 60_000);
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, async () => {
    clearInterval(timer);
    await pg.stop();
    process.exit(0);
  });
}
