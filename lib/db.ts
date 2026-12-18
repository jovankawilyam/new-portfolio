import "server-only";

import postgres from "postgres";

const connectionString = process.env.DATABASE_URL;

const globalForPostgres = globalThis as typeof globalThis & {
  __portfolioSql?: ReturnType<typeof postgres>;
};

export const sql =
  globalForPostgres.__portfolioSql ??
  postgres(connectionString || "postgres://localhost:5432/portfolio", {
    max: 1,
    prepare: false,
    ssl: connectionString?.includes("localhost") ? false : "require",
  });

if (process.env.NODE_ENV !== "production") {
  globalForPostgres.__portfolioSql = sql;
}
