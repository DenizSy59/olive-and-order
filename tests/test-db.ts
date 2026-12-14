import pg from "pg";
import { migrate, seed } from "../scripts/db.mjs";

export const testUrl = process.env.TEST_DATABASE_URL ?? "postgres://postgres:postgres@127.0.0.1:5434/olive_test";

/** Creates the separate test database if needed, so tests never touch demo data. */
export async function prepareTestDatabase() {
  const url = new URL(testUrl);
  const name = url.pathname.slice(1);
  if (!/^\w+_test$/.test(name)) throw new Error("The test database name must end in _test");
  url.pathname = "/postgres";
  const client = new pg.Client({ connectionString: url.toString() });
  await client.connect();
  const exists = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [name]);
  if (exists.rowCount === 0) await client.query(`CREATE DATABASE ${name}`);
  await client.end();
  await migrate(testUrl);
  await seed(testUrl);
}
