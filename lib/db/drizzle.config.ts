import { defineConfig } from "drizzle-kit";
import path from "path";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL, ensure the database is provisioned");
}

const dbUrl = process.env.DATABASE_URL;
const isSQLite = dbUrl.startsWith("sqlite://");

const config = isSQLite
  ? {
      schema: path.join(__dirname, "src", "schema"),
      dialect: "sqlite" as const,
      dbCredentials: {
        url: dbUrl.replace("sqlite://", ""),
      },
    }
  : {
      schema: path.join(__dirname, "src", "schema"),
      dialect: "postgresql" as const,
      dbCredentials: {
        url: dbUrl,
      },
    };

export default defineConfig(config);