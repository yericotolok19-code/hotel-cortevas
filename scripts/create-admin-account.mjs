import { randomBytes, scryptSync } from "node:crypto";
import process from "node:process";
import nextEnv from "@next/env";
import mysql from "mysql2/promise";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const email = (process.argv[2] ?? "admin@cortevas.com").trim().toLowerCase();
const customPassword = process.argv[3];

if (
  email.length > 190 ||
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
) {
  console.error("Provide a valid admin email address (maximum 190 characters).");
  process.exit(1);
}

if (customPassword && (customPassword.length < 8 || customPassword.length > 256)) {
  console.error("Optional custom password must be between 8 and 256 characters.");
  process.exit(1);
}

if (!process.env.DB_NAME || !process.env.DB_USER || !process.env.DB_HOST) {
  console.error("Database settings are incomplete. Check your .env.local file.");
  process.exit(1);
}

const port = Number(process.env.DB_PORT ?? "3306");
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error("DB_PORT must be a whole number between 1 and 65535.");
  process.exit(1);
}

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 1,
});

try {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS staff_users (
      email VARCHAR(190) NOT NULL,
      password_hash VARCHAR(200) NOT NULL,
      role ENUM('admin', 'manager', 'staff') NOT NULL DEFAULT 'manager',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (email)
    ) ENGINE=InnoDB
  `);

  await pool.execute(`
    ALTER TABLE staff_users
    MODIFY COLUMN role ENUM('admin', 'manager', 'staff') NOT NULL DEFAULT 'manager'
  `);

  const password = customPassword || randomBytes(24).toString("base64url");
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");

  await pool.execute(
    "INSERT INTO staff_users (email, password_hash, role) VALUES (?, ?, 'admin')",
    [email, `scrypt$${salt}$${hash}`],
  );

  console.log("Admin account created. Save these credentials securely.");
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);
} catch (error) {
  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    error.code === "ER_DUP_ENTRY"
  ) {
    console.error(`An account already exists for ${email}. No changes were made.`);
  } else {
    console.error("Could not create the admin account.", error);
  }
  process.exitCode = 1;
} finally {
  await pool.end();
}
