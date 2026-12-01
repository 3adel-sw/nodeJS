require("dotenv/config");
const {defineConfig} = require("prisma/config");

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required. Copy .env.example to .env and configure it.");
}

module.exports = defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {path: "prisma/migrations"},
  datasources: {
    url: databaseUrl,
  },
});