# Gather — Event Registration

Gather is a server-rendered event registration app. Organizers create events with a fixed capacity, share a public registration link, and view the attendee list. Guests register with their name and email address.

## Features

- Account signup and login with bcrypt password hashing.
- Persistent sessions stored in MySQL/MariaDB through Prisma.
- Organizer-only event creation with a positive capacity.
- Random public event links that do not expose sequential event IDs.
- Public registration forms for attendee names and email addresses.
- Duplicate attendee emails are prevented per event.
- Capacity is enforced atomically, including when registrations arrive concurrently.
- Organizer attendee dashboard shows the public link, attendee count, names, and email addresses.
- Responsive server-rendered UI styled with Tailwind CSS.
- `scripts/race.js` sends 20 simultaneous registrations to a local event to exercise the capacity limit.

## Technology stack

The project uses Node.js with CommonJS, Express, EJS, Tailwind CSS, and a MySQL/MariaDB database.

### Runtime dependencies

```powershell

```

- `@prisma/adapter-mariadb` — `^7.10.1`
- `@prisma/client` — `^7.10.1`
- `@quixo3/prisma-session-store` — `^3.1.21`
- `bcrypt` — `^6.0.0`
- `dotenv` — `^18.0.10`
- `ejs` — `^7.0.2`
- `express` — `^5.3.0`
- `express-mysql-session` — `^3.0.3`
- `express-rate-limit` — `^8.7.5`
- `express-session` — `^1.19.0`
- `helmet` — `^8.3.0`
- `mysql2` — `^3.26.0`
- `zod` — `^4.6.7`

`express-mysql-session` and `express-rate-limit` are listed dependencies but are not currently wired into the app; sessions use `@quixo3/prisma-session-store`.

### Development dependencies

- `@prisma/prisma7` — `^7.10.1`
- `@tailwindcss/cli` — `^4.3.5`
- `nodemon` — `^3.1.14`
- `tailwindcss` — `^4.3.5`

## Course context

No course title, code, institution, instructor, or term information has been provided for this repository. The project demonstrates practical concepts in Node.js and Express, server-rendered forms, relational data modeling, password hashing, persistent sessions, input validation, and concurrency-safe capacity enforcement.

## Requirements

- Node.js and npm versions compatible with the installed dependencies.
- A running MySQL or MariaDB server.

## Setup

1. Install dependencies:

```powershell
npm install

```

2. Copy the example environment file and edit the values:

```powershell
Copy-Item .env.example .env

```

3. Create the database configured in `DATABASE_URL` if it does not already exist. For the example configuration, the database is named `c-node`:

```sql
CREATE DATABASE `c-node` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

```

4. Make sure `DATABASE_URL` in `.env` points to that database and uses credentials that can connect to it. Set `SESSION_SECRET` to a strong secret for production. A temporary random secret is generated automatically in development.

5. Apply migrations and generate Prisma Client:

```powershell
npx prisma migrate deploy
npx prisma generate

```

6. Start the development server:

```powershell
npm run dev

```

The server uses port `3000` by default; set `PORT` in `.env` to use another port. `npm run dev` compiles Tailwind CSS before starting the server.

## Using the app

1. Open `http://localhost:3000/signup` and create an account, or log in at `/login`.
2. While signed in, open `/events/new`, enter an event title and capacity, and create the event.
3. The organizer dashboard displays the public registration link and attendee list.
4. Share the public link. Guests can register with their name and email until the event reaches capacity.

### Main routes

- `GET /signup` and `POST /signup` — create an organizer account.
- `GET /login` and `POST /login` — sign in.
- `GET /logout` — end the current session.
- `GET /events/new` and `POST /events` — create an event (organizer only).
- `GET /events/:publicId` — public event registration page.
- `POST /events/:publicId/register` — register a guest.
- `GET /organizer/events/:eventId/attendees` — view an event's attendees (owning organizer only).

## Database model

- `User` stores organizer accounts and bcrypt password hashes.
- `Session` stores Express sessions.
- `Event` stores the title, capacity, current attendee count, organizer, and random public ID.
- `EventAttendee` stores attendee names and emails. A unique constraint prevents the same email from registering twice for one event.

The attendee count is reserved with an atomic conditional database update inside a transaction before inserting an attendee. This keeps simultaneous registrations from exceeding event capacity.

## Tailwind CSS

Tailwind source styles are in `src/styles.css`; the CLI scans the views and writes the generated stylesheet to `public/styles.css`.

```powershell
npm run build:css

```

The development command runs this build automatically.

## Concurrent registration check

Create a local event and pass its public link to the race script:

```powershell
node scripts/race.js http://localhost:3000/events/PASTE_PUBLIC_ID_HERE

```

Replace `PASTE_PUBLIC_ID_HERE` with the ID from the organizer dashboard. The script sends 20 distinct registrations concurrently and reports accepted and rejected requests. It only permits `localhost`, `127.0.0.1`, or `::1` targets. Use a disposable event: the registrations are saved in the database and consume its capacity.

## Project structure

- `src/app.js` — Express application, middleware, and route mounting.
- `src/index.js` — HTTP server entry point.
- `src/controllers/` — authentication and event request handlers.
- `src/models/` — Prisma data access and event registration logic.
- `src/routes/` — authentication and event routes.
- `src/views/` — EJS pages.
- `src/styles.css` — Tailwind CSS entry point.
- `public/styles.css` — generated Tailwind stylesheet.
- `prisma/schema.prisma` and `prisma/migrations/` — database schema and migrations.
- `scripts/race.js` — local concurrent registration script.

## Useful commands

```powershell
npm run dev
npm run build:css
npx prisma validate
npx prisma migrate status
npx prisma migrate deploy
npx prisma generate

```
