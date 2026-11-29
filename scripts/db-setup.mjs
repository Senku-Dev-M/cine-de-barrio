import { createHmac, createHash, pbkdf2Sync, randomBytes } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { Client } from "pg";

const { DATABASE_ADMIN_URL, DATABASE_APP_PASSWORD } = process.env;

if (!DATABASE_ADMIN_URL || !DATABASE_APP_PASSWORD) {
  throw new Error("Define DATABASE_ADMIN_URL and DATABASE_APP_PASSWORD before running db:setup.");
}

function makeScramVerifier(password) {
  const salt = randomBytes(16);
  const iterations = 4096;
  const saltedPassword = pbkdf2Sync(password, salt, iterations, 32, "sha256");
  const clientKey = createHmac("sha256", saltedPassword).update("Client Key").digest();
  const storedKey = createHash("sha256").update(clientKey).digest("base64");
  const serverKey = createHmac("sha256", saltedPassword).update("Server Key").digest("base64");
  return `SCRAM-SHA-256$${iterations}:${salt.toString("base64")}$${storedKey}:${serverKey}`;
}

const migrations = new URL("../supabase/migrations/", import.meta.url);
const client = new Client({ connectionString: DATABASE_ADMIN_URL, connectionTimeoutMillis: 5000 });

await client.connect();
try {
  await client.query("begin");
  const { rows: [existing] } = await client.query("select to_regclass('cine.movies') is not null as initialized");
  if (!existing.initialized) {
    const files = (await readdir(migrations)).filter((file) => file.endsWith(".sql")).sort();
    for (const file of files) {
      await client.query(await readFile(new URL(file, migrations), "utf8"));
    }
  }
  const { rows: [role] } = await client.query(
    "select format('alter role cine_app login password %L', $1::text) as statement",
    [makeScramVerifier(DATABASE_APP_PASSWORD)],
  );
  await client.query(role.statement);
  if (!process.argv.includes("--schema-only")) {
    await client.query(await readFile(new URL("../supabase/seed.sql", import.meta.url), "utf8"));
  }
  await client.query("commit");
  console.log("Cine de Barrio database initialized.");
} catch (error) {
  await client.query("rollback");
  throw error;
} finally {
  await client.end();
}
