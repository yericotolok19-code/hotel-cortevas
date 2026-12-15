# Cortevas Hotel & Residence

Hotel operations dashboard built with Next.js and MySQL. Reservations, room inventory, guest profiles, payment records, housekeeping tasks, activity history, notifications, and staff authentication use the backend API and persist in MySQL.

## Local setup with Laragon

1. Start **MySQL** in Laragon. The default local connection is `127.0.0.1:3306`.
2. In HeidiSQL or phpMyAdmin, run `database/schema.sql`, then `database/seed.sql`. The seed script inserts sample hotel records without overwriting existing data.
3. Copy `.env.example` to `.env.local`, then set the database values to match Laragon:

   ```text
   Copy-Item .env.example .env.local
   ```

   Generate `SESSION_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Change the database values if your Laragon MySQL uses different settings. Keep `.env.local` private; it is excluded from Git.
4. To keep the existing environment-configured operational staff login, create its password hash:

   ```powershell
   npm run auth:hash
   ```

   Copy the printed `STAFF_PASSWORD_HASH=...` line into `.env.local` as-is. Its escaped dollar signs are required by Next.js environment parsing. Also set `STAFF_EMAIL`. This legacy login is optional when using the Manager account.
5. Create the Manager or Admin login:

   ```powershell
   npm run manager:setup -- manager@cortevas.com
   npm run admin:setup -- admin@cortevas.com
   ```

   Use the preferred email. The generated password is printed once; save it securely. (For `admin:setup`, you can optionally pass a custom password as the second argument.)
6. Start the app:

   ```powershell
   npm run dev
   ```

   Open `http://localhost:3000` and sign in with the staff email and password configured above.

Keep `.env.local` private; it is excluded from Git. The staff session is stored in an HTTP-only, signed cookie and expires after eight hours.

## Railway environment variables

Do not upload `.env.local` to Railway. In the Railway project, open the application service's **Variables** and add `SESSION_SECRET`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` using the values for your Railway MySQL service. `SESSION_SECRET` must be a private random value with at least 32 characters; generate it locally and paste it into Railway's Variables. Leave the optional `STAFF_*` and `ADMIN_*` variables unset when using database-backed staff accounts. Redeploy after changing variables.

## Manager dashboard

The Manager role has a read-only dashboard with revenue, occupancy, reservation, housekeeping, and activity summaries. The setup command creates the `staff_users` table if needed, stores only a scrypt password hash, and prints a randomly generated initial password once. The existing environment-configured staff account keeps its operational access.

The Manager account is read-only and cannot create or change operational records.

Run `database/schema.sql` on existing installations to include the `staff_users` table. `npm run manager:setup` also creates that table automatically.

After updating an existing installation, run `database/schema.sql` and then `database/seed.sql` again to create the guest, payment, activity, and notification tables and add their sample records. Both scripts are safe to rerun: existing records are not overwritten.

## API routes

- `POST /api/auth/login`, `GET /api/auth/session`, `POST /api/auth/logout`
- `GET|POST /api/reservations`, `PATCH|DELETE /api/reservations/[id]`
- `GET|POST /api/rooms`, `PATCH|DELETE /api/rooms/[number]`
- `GET|POST /api/housekeeping`, `PATCH|DELETE /api/housekeeping/[id]`
- `GET|POST /api/guests`, `PATCH|DELETE /api/guests/[id]`
- `GET|POST /api/payments`, `PATCH|DELETE /api/payments/[id]`
- `GET|POST /api/admin/users`, `PATCH|DELETE /api/admin/users/[email]` (Admin only)
- `GET|POST /api/activities`, `GET|POST|PATCH /api/notifications`

Operational endpoints require an authenticated staff session. Reservation status changes and their room/housekeeping effects are committed together in MySQL transactions. Keep MySQL running and back up the `cortevas_hotel` database to retain these records.
