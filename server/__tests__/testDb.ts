import { PostgreSqlContainer } from "@testcontainers/postgresql";
import pg from "pg";

let container: PostgreSqlContainer | undefined;
let adminPool: pg.Pool | undefined;

export async function startTestDb() {
  container = await new PostgreSqlContainer("postgres:16-alpine")
    .withDatabase("identity_reconciliation_test")
    .withUsername("postgres")
    .withPassword("postgres")
    .start();

  const databaseUrl = container.getConnectionUri();
  process.env.DATABASE_URL = databaseUrl;

  adminPool = new pg.Pool({ connectionString: databaseUrl });
  await createContactsTable();

  return { databaseUrl };
}

export async function stopTestDb() {
  if (adminPool) {
    await adminPool.end();
    adminPool = undefined;
  }
  if (container) {
    await container.stop();
    container = undefined;
  }
}

export async function resetContacts() {
  if (!adminPool) throw new Error("Test DB not started");
  await adminPool.query("TRUNCATE TABLE contacts RESTART IDENTITY;");
}

async function createContactsTable() {
  if (!adminPool) throw new Error("Test DB not started");

  // Minimal schema matching `shared/schema.ts`
  await adminPool.query(`
    CREATE TABLE IF NOT EXISTS contacts (
      id SERIAL PRIMARY KEY,
      phone_number TEXT,
      email TEXT,
      linked_id INTEGER,
      link_precedence TEXT NOT NULL DEFAULT 'primary',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      deleted_at TIMESTAMPTZ
    );
  `);
}

