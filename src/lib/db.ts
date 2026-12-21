import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
import { createClient } from "@libsql/client";
import { validateEnv } from "./env.server";

// Validate strict backend secrets instantly
validateEnv();

function resolveDatabaseUrl() {
  const tursoUrl = process.env.TURSO_DATABASE_URL;
  const databaseUrl = process.env.DATABASE_URL;

  if (tursoUrl && (tursoUrl.startsWith("libsql://") || tursoUrl.startsWith("https://"))) {
    return tursoUrl;
  }

  if (databaseUrl && (databaseUrl.startsWith("libsql://") || databaseUrl.startsWith("https://"))) {
    return databaseUrl;
  }

  return databaseUrl || tursoUrl || "file:./dev.db";
}

function createPrismaClient() {
  const url = resolveDatabaseUrl();

  // If using Turso cloud database (libsql:// or https://)
  if (url.startsWith("libsql://") || url.startsWith("https://")) {
    if (!process.env.TURSO_AUTH_TOKEN) {
      console.warn("⚠️ Warning: TURSO_AUTH_TOKEN is not set for remote libSQL connection:", url);
    }
    const libsql = createClient({
      url,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    const adapter = new PrismaLibSQL(libsql);
    return new PrismaClient({ adapter });
  }

  // Fallback to local SQLite file
  return new PrismaClient();
}

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
