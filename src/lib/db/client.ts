import { Pool } from "pg";

/**
 * Held on globalThis: a dev hot reload re-evaluates this module, and a plain
 * module-scope pool would leave the previous one open on every reload until the
 * database refuses new connections.
 */
const globalForPool = globalThis as { __briefPool?: Pool };

export function getPool(): Pool {
  if (globalForPool.__briefPool) return globalForPool.__briefPool;

  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not configured. Copy .env.example to .env and set it (see README).",
    );
  }

  globalForPool.__briefPool = new Pool({ connectionString, max: 5 });
  return globalForPool.__briefPool;
}
