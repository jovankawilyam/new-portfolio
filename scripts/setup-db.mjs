import fs from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL belum diisi di .env.");
}

const schema = await fs.readFile(path.join(process.cwd(), "db/schema.sql"), "utf8");
const sql = postgres(connectionString, { prepare: false });

try {
  await sql.unsafe(schema);
  const tables = await sql`
    select table_name
    from information_schema.tables
    where table_schema = 'public'
      and table_name in ('orders', 'entitlements', 'payment_events')
    order by table_name
  `;
  const expected = ["entitlements", "orders", "payment_events"];
  const actual = tables.map((table) => table.table_name);
  if (actual.join(",") !== expected.join(",")) {
    throw new Error(`Schema tidak lengkap. Tabel ditemukan: ${actual.join(", ") || "tidak ada"}.`);
  }
  console.log("Neon schema siap: orders, entitlements, payment_events.");
} finally {
  await sql.end({ timeout: 5 });
}
