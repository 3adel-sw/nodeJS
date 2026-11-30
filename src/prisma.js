const {PrismaClient} = require("@prisma/client");
const {PrismaMigriaDb} = require("@prisma/adapter-mariadb");

const prisma = new PrismaClient({
    adapter: new PrismaMigriaDb(process.env.DATABASE_URL),
    log: ["query", "info", "warn", "error"],
});

module.exports = prisma;