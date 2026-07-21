import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

import pg from "pg";

const MIGRATIONS_DIR = join(process.cwd(), "src/lib/db/migrations");

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env.local first.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

try {
  const files = (await readdir(MIGRATIONS_DIR)).filter((f) => f.endsWith(".sql")).sort();

  for (const file of files) {
    process.stdout.write(`applying ${file}… `);
    await client.query(await readFile(join(MIGRATIONS_DIR, file), "utf8"));
    console.log("ok");
  }

  console.log(`${files.length} migration(s) applied.`);
} finally {
  await client.end();
}
