# Cortevas Hotel & Residence

Hotel operations dashboard built with Next.js and MySQL. Reservations, room inventory, guest profiles, payment records, housekeeping tasks, activity history, notifications, and staff authentication use the backend API and persist in MySQL.

## Local setup with Laragon

1. Start **MySQL** in Laragon. The default local connection is `127.0.0.1:3306`.
2. In HeidiSQL or phpMyAdmin, run `database/schema.sql`, then `database/seed.sql`. The seed script inserts sample hotel records without overwriting existing data.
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

After updating an existing installation, run `database/schema.sql` and then `database/seed.sql` again to create the guest, payment, activity, and notification tables and add their sample records. Both scripts are safe to rerun: existing records are not overwritten.

## API routes

- `POST /api/auth/login`, `GET /api/auth/session`, `POST /api/auth/logout`
- `GET|POST /api/reservations`, `PATCH /api/reservations/[id]`
- `GET|POST /api/rooms`, `PATCH /api/rooms/[number]`
- `GET|POST /api/housekeeping`, `PATCH /api/housekeeping/[id]`
- `GET|POST /api/guests`
- `GET|POST /api/payments`, `PATCH /api/payments/[id]`
- `GET|POST /api/activities`, `GET|POST|PATCH /api/notifications`

Operational endpoints require an authenticated staff session. Reservation status changes and their room/housekeeping effects are committed together in MySQL transactions. Keep MySQL running and back up the `cortevas_hotel` database to retain these records.
