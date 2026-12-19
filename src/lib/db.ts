import { createPool, type Pool } from "mysql2/promise";

declare global {
  var cortevasMysqlPool: Pool | undefined;
}

export function getDb(): Pool {
  if (!process.env.DB_NAME || !process.env.DB_USER || !process.env.DB_HOST) {
    throw new Error("DATABASE_CONFIG_MISSING");
  }

  if (!global.cortevasMysqlPool) {
    const port = Number(process.env.DB_PORT ?? "3306");
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error("DATABASE_PORT_INVALID");
    }

    const sslEnabled = process.env.DB_SSL === "true";
    const sslCa = process.env.DB_SSL_CA?.replace(/\\n/g, "\n").trim();

    global.cortevasMysqlPool = createPool({
      host: process.env.DB_HOST,
      port,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD ?? "",
      database: process.env.DB_NAME,
      ssl: sslEnabled
        ? {
            rejectUnauthorized: true,
            ...(sslCa ? { ca: sslCa } : {}),
          }
        : undefined,
      waitForConnections: true,
      connectionLimit: process.env.VERCEL ? 5 : 10,
      queueLimit: 0,
      dateStrings: ["DATE"],
    });
  }

  return global.cortevasMysqlPool;
}
