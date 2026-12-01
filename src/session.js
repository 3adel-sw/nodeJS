const session = require('express-session');
const { PrismaSessionStore } = require('@quixo3/prisma-session-store');
const crypto = require('crypto');
const prisma = require('./prisma');

const sessionStore = new PrismaSessionStore(prisma, {
    checkPeriod: 10 * 60 * 1000, //ms
    dbRecordIdIsSessionId: true,
    // dbRecordIdFunction: undefined,
});

if (!process.env.SESSION_SECRET && process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET is required in production.');
}

const sessionSecret = process.env.SESSION_SECRET ||
    crypto.randomBytes(32).toString('hex');

module.exports = session({
    secret: sessionSecret,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    },
});