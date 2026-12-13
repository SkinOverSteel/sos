import { defineConfig } from "drizzle-kit";

// Generate:  npx drizzle-kit generate   (writes SQL into ./drizzle, committed)
// Apply:     npx drizzle-kit migrate    (needs DATABASE_URL; use Neon's direct, non-pooled URL)
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  schemaFilter: ["vault"],
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "" },
  strict: true,
});
