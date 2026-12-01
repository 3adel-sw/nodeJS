require("dotenv/config");

const {PrismaClient} = require("@prisma/client");
const {PrismaMariaDb} = require("@prisma/adapter-mariadb");

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
    throw new Error("DATABASE_URL is required. Copy .env.example to .env and configure it.");
}

const prisma = new PrismaClient({
    adapter: new PrismaMariaDb(databaseUrl),
    log: ["query", "info", "warn", "error"],
});

module.exports = prisma;