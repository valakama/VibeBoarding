import { defineConfig } from "drizzle-kit";

// On utilise `drizzle-kit push` (pas de fichiers de migration) : voir AGENTS.md.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/index.ts",
  dbCredentials: {
    url:
      process.env.DATABASE_URL ??
      "postgres://vibeboarding:vibeboarding@localhost:5432/vibeboarding",
  },
  casing: "snake_case",
  strict: false,
  verbose: true,
});
