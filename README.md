# Cortevas Hotel & Residence

Hotel operations dashboard built with Next.js and MySQL. Reservations, room inventory, housekeeping tasks, and staff authentication use the backend API. Guest directory, payments, notifications, and activity history are still demo data.

## Local setup with Laragon

1. Start **MySQL** in Laragon. The default local connection is `127.0.0.1:3306`.
2. In HeidiSQL or phpMyAdmin, run `database/schema.sql`, then `database/seed.sql`. The seed script inserts the current demo rooms, reservations, and housekeeping tasks without overwriting existing records.
3. Copy `.env.example` to `.env.local`. Set the database values to match your Laragon MySQL configuration.
4. Create a staff password hash:

   ```powershell
   npm run auth:hash
   ```

   Copy the printed `STAFF_PASSWORD_HASH=...` value into `.env.local`, then set `STAFF_EMAIL` to the email used to sign in.
5. Generate a session secret and put it in `.env.local`:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

6. Start the app:

   ```powershell
   npm run dev
   ```

   Open `http://localhost:3000` and sign in with the staff email and password configured above.

Keep `.env.local` private; it is excluded from Git. The staff session is stored in an HTTP-only, signed cookie and expires after eight hours.

## API routes

- `POST /api/auth/login`, `GET /api/auth/session`, `POST /api/auth/logout`
- `GET|POST /api/reservations`, `PATCH /api/reservations/[id]`
- `GET|POST /api/rooms`, `PATCH /api/rooms/[number]`
- `GET|POST /api/housekeeping`, `PATCH /api/housekeeping/[id]`

Operational endpoints require an authenticated staff session. Reservation status changes and their room/housekeeping effects are committed together in MySQL transactions.
