import { randomInt } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import {
  formatIDRFull,
  formatIDRShort,
  type ActivityItem,
  type AdminUserAccount,
  type BookingStatus,
  type GuestProfile,
  type HousekeepingTask,
  type NotificationItem,
  type PaymentRecord,
  type Reservation,
  type RoomItem,
  type RoomStatus,
  type StaffRole,
} from "@/components/hotel-data";
import { ApiError } from "@/lib/http";
import { getDb } from "@/lib/db";

type RoomRow = RowDataPacket & {
  number: string;
  floor: string;
  name: string;
  rate_num: number | string;
  size: string;
  bed: string;
  view: string;
  max_guests: number;
  status: RoomStatus;
  photo: string;
  description: string;
  perks: string[] | string;
};

type ReservationRow = RowDataPacket & {
  id: string;
  guest_name: string;
  email: string;
  phone: string | null;
  room_number: string;
  room_type: string;
  check_in: string;
  check_out: string;
  guest_count: number;
  amount_num: number | string;
  status: BookingStatus;
  arrival: string;
  source: Reservation["source"];
  vip: number | boolean;
  notes: string | null;
};

type TaskRow = RowDataPacket & {
  id: string;
  room_number: string;
  room_name: string;
  task: string;
  assigned: string;
  due_time: string;
  priority: HousekeepingTask["priority"];
  done: number | boolean;
};

type GuestRow = RowDataPacket & {
  id: string;
  name: string;
  email: string;
  phone: string;
  last_reservation: string;
  stays: number;
  lifetime_value_num: number | string;
  last_visit: string | null;
  tier: GuestProfile["tier"];
  preferences: string;
};

type PaymentRow = RowDataPacket & {
  id: string;
  guest: string;
  description: string;
  amount_num: number | string;
  method: PaymentRecord["method"];
  status: PaymentRecord["status"];
  recorded_at: Date | string;
};

type ActivityRow = RowDataPacket & Omit<ActivityItem, "time"> & {
  created_at: Date | string;
};

type NotificationRow = RowDataPacket & Omit<NotificationItem, "time"> & {
  unread: number | boolean;
  created_at: Date | string;
};

function dateOnly(value: string | Date): string {
  return value instanceof Date ? value.toISOString().slice(0, 10) : value;
}

function formatDateLabel(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function formatTimestamp(value: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value instanceof Date ? value : new Date(value)).replace(" at ", " · ");
}

function relativeTime(value: Date | string): string {
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - new Date(value).getTime()) / 60_000),
  );
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function stayDetails(checkIn: string, checkOut: string) {
  const start = new Date(`${checkIn}T00:00:00Z`);
  const end = new Date(`${checkOut}T00:00:00Z`);
  const nights = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  const formatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  return {
    nights,
    stay: `${formatter.format(start)} – ${formatter.format(end)}, ${end.getUTCFullYear()}`,
  };
}

function mapRoom(row: RoomRow): RoomItem {
  const perks =
    typeof row.perks === "string" ? JSON.parse(row.perks) as string[] : row.perks;
  const rateNum = Number(row.rate_num);
  return {
    number: row.number,
    floor: row.floor,
    name: row.name,
    rateNum,
    rate: formatIDRShort(rateNum),
    size: row.size,
    bed: row.bed,
    view: row.view,
    maxGuests: row.max_guests,
    guests: `${row.max_guests} Guests`,
    status: row.status,
    photo: row.photo,
    description: row.description,
    perks,
  };
}

function mapReservation(row: ReservationRow): Reservation {
  const checkIn = dateOnly(row.check_in);
  const checkOut = dateOnly(row.check_out);
  const { stay, nights } = stayDetails(checkIn, checkOut);
  const amountNum = Number(row.amount_num);
  return {
    id: row.id,
    guest: row.guest_name,
    email: row.email,
    phone: row.phone ?? undefined,
    room: row.room_number,
    type: row.room_type,
    checkIn,
    checkOut,
    stay,
    nights,
    guests: row.guest_count,
    amountNum,
    amount: formatIDRShort(amountNum),
    status: row.status,
    arrival: row.arrival,
    source: row.source,
    vip: Boolean(row.vip),
    notes: row.notes ?? undefined,
  };
}

function mapTask(row: TaskRow): HousekeepingTask {
  return {
    id: row.id,
    room: row.room_number,
    name: row.room_name,
    task: row.task,
    assigned: row.assigned,
    time: row.due_time,
    priority: row.priority,
    done: Boolean(row.done),
  };
}

function mapGuest(row: GuestRow): GuestProfile {
  const lastVisit = row.last_visit ? formatDateLabel(dateOnly(row.last_visit)) : "New";
  const lifetimeValue = Number(row.lifetime_value_num);
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    lastReservation: row.last_reservation,
    stays: row.stays,
    lifetimeValue: lifetimeValue === 0 ? "IDR 0" : formatIDRShort(lifetimeValue),
    lastVisit,
    tier: row.tier,
    preferences: row.preferences,
  };
}

export async function listGuests(): Promise<GuestProfile[]> {
  const [rows] = await getDb().execute<GuestRow[]>(
    "SELECT * FROM guests ORDER BY created_at DESC, name ASC",
  );
  return rows.map(mapGuest);
}

export async function createGuest(
  input: Pick<GuestProfile, "name" | "email" | "phone" | "tier" | "preferences">,
): Promise<GuestProfile> {
  const id = `G-${randomInt(100000, 1000000)}`;
  const lastVisit = new Date().toISOString().slice(0, 10);
  await getDb().execute(
    `INSERT INTO guests
     (id, name, email, phone, last_reservation, stays, lifetime_value_num, last_visit, tier, preferences)
     VALUES (?, ?, ?, ?, 'New', 0, 0, ?, ?, ?)`,
    [id, input.name, input.email, input.phone, lastVisit, input.tier, input.preferences],
  );
  return {
    ...input,
    id,
    lastReservation: "New",
    stays: 0,
    lifetimeValue: "IDR 0",
    lastVisit: formatDateLabel(lastVisit),
  };
}

function mapPayment(row: PaymentRow): PaymentRecord {
  const amountNum = Number(row.amount_num);
  return {
    id: row.id,
    guest: row.guest,
    description: row.description,
    amountNum,
    amount: formatIDRFull(amountNum),
    method: row.method,
    status: row.status,
    timestamp: formatTimestamp(row.recorded_at),
  };
}

export async function listPayments(): Promise<PaymentRecord[]> {
  const [rows] = await getDb().execute<PaymentRow[]>(
    "SELECT * FROM payments ORDER BY recorded_at DESC, created_at DESC",
  );
  return rows.map(mapPayment);
}

export async function createPayment(
  input: Pick<PaymentRecord, "guest" | "description" | "amountNum" | "method" | "status">,
): Promise<PaymentRecord> {
  const id = `TX-${randomInt(100000, 1000000)}`;
  const [result] = await getDb().execute<ResultSetHeader>(
    `INSERT INTO payments (id, guest, description, amount_num, method, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, input.guest, input.description, input.amountNum, input.method, input.status],
  );
  const [rows] = await getDb().execute<PaymentRow[]>(
    "SELECT * FROM payments WHERE id = ?",
    [id],
  );
  if (result.affectedRows !== 1 || !rows[0]) {
    throw new Error("PAYMENT_CREATE_FAILED");
  }
  return mapPayment(rows[0]);
}

export async function updatePaymentStatus(
  id: string,
  status: PaymentRecord["status"],
): Promise<void> {
  const [result] = await getDb().execute<ResultSetHeader>(
    "UPDATE payments SET status = ? WHERE id = ?",
    [status, id],
  );
  if (result.affectedRows === 0) {
    const [rows] = await getDb().execute<RowDataPacket[]>(
      "SELECT id FROM payments WHERE id = ?",
      [id],
    );
    if (rows.length === 0) throw new ApiError("Payment not found.", 404);
  }
}

function mapActivity(row: ActivityRow): ActivityItem {
  return {
    id: row.id,
    initials: row.initials,
    tone: row.tone,
    actor: row.actor,
    action: row.action,
    time: relativeTime(row.created_at),
    tag: row.tag,
  };
}

export async function listActivities(): Promise<ActivityItem[]> {
  const [rows] = await getDb().execute<ActivityRow[]>(
    "SELECT * FROM activity_events ORDER BY created_at DESC LIMIT 100",
  );
  return rows.map(mapActivity);
}

export async function createActivity(
  input: Omit<ActivityItem, "id" | "time">,
): Promise<ActivityItem> {
  const id = `ACT-${randomInt(100000, 1000000)}`;
  await getDb().execute(
    `INSERT INTO activity_events (id, initials, tone, actor, action, tag)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, input.initials, input.tone, input.actor, input.action, input.tag],
  );
  const [rows] = await getDb().execute<ActivityRow[]>(
    "SELECT * FROM activity_events WHERE id = ?",
    [id],
  );
  const activity = rows[0];
  if (!activity) throw new Error("ACTIVITY_CREATE_FAILED");
  return mapActivity(activity);
}

function mapNotification(row: NotificationRow): NotificationItem {
  return {
    id: row.id,
    title: row.title,
    detail: row.detail,
    time: relativeTime(row.created_at),
    unread: Boolean(row.unread),
  };
}

export async function listNotifications(): Promise<NotificationItem[]> {
  const [rows] = await getDb().execute<NotificationRow[]>(
    "SELECT * FROM notifications ORDER BY created_at DESC LIMIT 100",
  );
  return rows.map(mapNotification);
}

export async function createNotification(
  input: Pick<NotificationItem, "title" | "detail">,
): Promise<NotificationItem> {
  const id = `N-${randomInt(100000, 1000000)}`;
  await getDb().execute(
    "INSERT INTO notifications (id, title, detail, unread) VALUES (?, ?, ?, TRUE)",
    [id, input.title, input.detail],
  );
  const [rows] = await getDb().execute<NotificationRow[]>(
    "SELECT * FROM notifications WHERE id = ?",
    [id],
  );
  const notification = rows[0];
  if (!notification) throw new Error("NOTIFICATION_CREATE_FAILED");
  return mapNotification(notification);
}

export async function markAllNotificationsRead(): Promise<void> {
  await getDb().execute("UPDATE notifications SET unread = FALSE WHERE unread = TRUE");
}

export async function markNotificationRead(id: string): Promise<boolean> {
  const [result] = await getDb().execute<ResultSetHeader>(
    "UPDATE notifications SET unread = FALSE WHERE id = ?",
    [id],
  );
  return result.affectedRows > 0;
}

export async function clearReadNotifications(): Promise<void> {
  await getDb().execute("DELETE FROM notifications WHERE unread = FALSE");
}

export async function listRooms(): Promise<RoomItem[]> {
  const [rows] = await getDb().execute<RoomRow[]>(
    "SELECT * FROM rooms ORDER BY CAST(number AS UNSIGNED), number",
  );
  return rows.map(mapRoom);
}

export async function createRoom(room: Omit<RoomItem, "rate" | "guests">): Promise<RoomItem> {
  await getDb().execute(
    `INSERT INTO rooms
      (number, floor, name, rate_num, size, bed, view, max_guests, status, photo, description, perks)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      room.number,
      room.floor,
      room.name,
      room.rateNum,
      room.size,
      room.bed,
      room.view,
      room.maxGuests,
      room.status,
      room.photo,
      room.description,
      JSON.stringify(room.perks),
    ],
  );
  return {
    ...room,
    rate: formatIDRShort(room.rateNum),
    guests: `${room.maxGuests} Guests`,
  };
}

export async function updateRoomStatus(
  number: string,
  status: RoomStatus,
): Promise<void> {
  const [result] = await getDb().execute<ResultSetHeader>(
    "UPDATE rooms SET status = ? WHERE number = ?",
    [status, number],
  );
  if (result.affectedRows === 0) {
    const [rows] = await getDb().execute<RowDataPacket[]>(
      "SELECT number FROM rooms WHERE number = ?",
      [number],
    );
    if (rows.length === 0) throw new ApiError("Room not found.", 404);
  }
}

export async function listReservations(): Promise<Reservation[]> {
  const [rows] = await getDb().execute<ReservationRow[]>(
    `SELECT * FROM reservations
     ORDER BY check_in DESC, created_at DESC`,
  );
  return rows.map(mapReservation);
}

export type NewReservation = {
  guest: string;
  email: string;
  phone: string | null;
  room: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  arrival: string;
  source: Reservation["source"];
  vip: boolean;
  notes: string | null;
};

export async function createReservation(
  input: NewReservation,
): Promise<Reservation> {
  const db = getDb();
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [roomRows] = await connection.execute<RoomRow[]>(
      "SELECT * FROM rooms WHERE number = ? FOR UPDATE",
      [input.room],
    );
    const room = roomRows[0];
    if (!room) throw new ApiError("Room not found.", 404);
    if (room.status === "Maintenance") {
      throw new ApiError("This room is under maintenance.", 409);
    }
    if (input.guests > room.max_guests) {
      throw new ApiError("This room does not have capacity for that many guests.", 409);
    }

    const nights =
      (Date.parse(`${input.checkOut}T00:00:00Z`) -
        Date.parse(`${input.checkIn}T00:00:00Z`)) /
      86_400_000;
    if (!Number.isInteger(nights) || nights < 1) {
      throw new ApiError("Check-out must be after check-in.");
    }
    const amountNum = Math.round(Number(room.rate_num) * nights * 1.11);

    const [conflicts] = await connection.execute<RowDataPacket[]>(
      `SELECT id FROM reservations
       WHERE room_number = ?
         AND status IN ('Confirmed', 'Checked in')
         AND check_in < ? AND check_out > ?
       LIMIT 1`,
      [input.room, input.checkOut, input.checkIn],
    );
    if (conflicts.length > 0) {
      throw new ApiError("This room already has a reservation for those dates.", 409);
    }

    const id = `CV-${randomInt(100000, 1000000)}`;
    await connection.execute(
      `INSERT INTO reservations
       (id, guest_name, email, phone, room_number, room_type, check_in, check_out,
        guest_count, amount_num, status, arrival, source, vip, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', ?, ?, ?, ?)`,
      [
        id,
        input.guest,
        input.email,
        input.phone,
        input.room,
        room.name,
        input.checkIn,
        input.checkOut,
        input.guests,
        amountNum,
        input.arrival,
        input.source,
        input.vip,
        input.notes,
      ],
    );
    if (room.status === "Available") {
      await connection.execute(
        "UPDATE rooms SET status = 'Reserved' WHERE number = ?",
        [input.room],
      );
    }
    await connection.commit();
    return mapReservation({
      ...room,
      id,
      guest_name: input.guest,
      email: input.email,
      phone: input.phone,
      room_number: input.room,
      room_type: room.name,
      check_in: input.checkIn,
      check_out: input.checkOut,
      guest_count: input.guests,
      amount_num: amountNum,
      status: "Confirmed",
      arrival: input.arrival,
      source: input.source,
      vip: input.vip,
      notes: input.notes,
    } as ReservationRow);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateReservationStatus(
  id: string,
  status: BookingStatus,
): Promise<void> {
  const db = getDb();
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute<ReservationRow[]>(
      "SELECT * FROM reservations WHERE id = ? FOR UPDATE",
      [id],
    );
    const reservation = rows[0];
    if (!reservation) throw new ApiError("Reservation not found.", 404);

    const allowed: Record<BookingStatus, BookingStatus[]> = {
      Confirmed: ["Checked in", "Cancelled"],
      "Checked in": ["Checked out"],
      "Checked out": [],
      Cancelled: [],
    };
    if (!allowed[reservation.status].includes(status)) {
      throw new ApiError(
        `Cannot change reservation from ${reservation.status} to ${status}.`,
        409,
      );
    }

    await connection.execute(
      "UPDATE reservations SET status = ? WHERE id = ?",
      [status, id],
    );

    if (status === "Checked in") {
      await connection.execute(
        "UPDATE rooms SET status = 'Occupied' WHERE number = ?",
        [reservation.room_number],
      );
    } else if (status === "Checked out") {
      await connection.execute(
        "UPDATE rooms SET status = 'Cleaning' WHERE number = ?",
        [reservation.room_number],
      );
      const taskId = `HK-${randomInt(100000, 1000000)}`;
      await connection.execute(
        `INSERT INTO housekeeping_tasks
         (id, room_number, room_name, task, assigned, due_time, priority, done)
         VALUES (?, ?, ?, ?, 'Unassigned', 'Due now', 'High', FALSE)`,
        [
          taskId,
          reservation.room_number,
          reservation.room_type,
          "Guest check-out room turnover & sanitization",
        ],
      );
    } else if (status === "Cancelled") {
      const [active] = await connection.execute<RowDataPacket[]>(
        `SELECT id FROM reservations
         WHERE room_number = ? AND status IN ('Confirmed', 'Checked in')
         LIMIT 1`,
        [reservation.room_number],
      );
      if (active.length === 0) {
        await connection.execute(
          `UPDATE rooms SET status = 'Available'
           WHERE number = ? AND status IN ('Reserved', 'Occupied')`,
          [reservation.room_number],
        );
      }
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function listHousekeepingTasks(): Promise<HousekeepingTask[]> {
  const [rows] = await getDb().execute<TaskRow[]>(
    `SELECT * FROM housekeeping_tasks
     ORDER BY done ASC, FIELD(priority, 'High', 'Attention', 'Normal'), created_at DESC`,
  );
  return rows.map(mapTask);
}

export async function createHousekeepingTask(
  task: Omit<HousekeepingTask, "id">,
): Promise<HousekeepingTask> {
  const id = `HK-${randomInt(100000, 1000000)}`;
  await getDb().execute(
    `INSERT INTO housekeeping_tasks
     (id, room_number, room_name, task, assigned, due_time, priority, done)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      task.room,
      task.name,
      task.task,
      task.assigned,
      task.time,
      task.priority,
      task.done,
    ],
  );
  return { ...task, id };
}

export async function updateHousekeepingTask(
  id: string,
  done: boolean,
): Promise<void> {
  const db = getDb();
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute<TaskRow[]>(
      "SELECT * FROM housekeeping_tasks WHERE id = ? FOR UPDATE",
      [id],
    );
    const task = rows[0];
    if (!task) throw new ApiError("Housekeeping task not found.", 404);

    await connection.execute(
      "UPDATE housekeeping_tasks SET done = ? WHERE id = ?",
      [done, id],
    );
    if (done) {
      const [pending] = await connection.execute<RowDataPacket[]>(
        "SELECT id FROM housekeeping_tasks WHERE room_number = ? AND done = FALSE LIMIT 1",
        [task.room_number],
      );
      if (pending.length > 0) {
        await connection.commit();
        return;
      }
      await connection.execute(
        `UPDATE rooms SET status = 'Available'
         WHERE number = ? AND status IN ('Cleaning', 'Maintenance')`,
        [task.room_number],
      );
    } else {
      await connection.execute(
        `UPDATE rooms SET status = 'Cleaning'
         WHERE number = ? AND status = 'Available'`,
        [task.room_number],
      );
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export function reservationAmountLabel(amount: number): string {
  return formatIDRFull(amount);
}


/* ---------------- Full CRUD Helpers (Admin & Staff) ---------------- */

export async function updateGuest(
  id: string,
  input: Pick<GuestProfile, "name" | "email" | "phone" | "tier" | "preferences">,
): Promise<GuestProfile> {
  const [result] = await getDb().execute<ResultSetHeader>(
    `UPDATE guests
     SET name = ?, email = ?, phone = ?, tier = ?, preferences = ?
     WHERE id = ?`,
    [input.name, input.email, input.phone, input.tier, input.preferences, id],
  );
  if (result.affectedRows === 0) {
    const [existing] = await getDb().execute<GuestRow[]>(
      "SELECT * FROM guests WHERE id = ?",
      [id],
    );
    if (!existing[0]) throw new ApiError("Guest not found.", 404);
    return mapGuest(existing[0]);
  }
  const [rows] = await getDb().execute<GuestRow[]>(
    "SELECT * FROM guests WHERE id = ?",
    [id],
  );
  if (!rows[0]) throw new ApiError("Guest not found.", 404);
  return mapGuest(rows[0]);
}

export async function deleteGuest(id: string): Promise<void> {
  const [result] = await getDb().execute<ResultSetHeader>(
    "DELETE FROM guests WHERE id = ?",
    [id],
  );
  if (result.affectedRows === 0) {
    throw new ApiError("Guest not found.", 404);
  }
}

export async function updatePaymentDetails(
  id: string,
  input: Partial<
    Pick<PaymentRecord, "guest" | "description" | "amountNum" | "method" | "status">
  >,
): Promise<PaymentRecord> {
  const [existingRows] = await getDb().execute<PaymentRow[]>(
    "SELECT * FROM payments WHERE id = ?",
    [id],
  );
  const current = existingRows[0];
  if (!current) throw new ApiError("Payment not found.", 404);

  const guest = input.guest ?? current.guest;
  const description = input.description ?? current.description;
  const amountNum = input.amountNum ?? Number(current.amount_num);
  const method = input.method ?? current.method;
  const status = input.status ?? current.status;

  await getDb().execute(
    `UPDATE payments
     SET guest = ?, description = ?, amount_num = ?, method = ?, status = ?
     WHERE id = ?`,
    [guest, description, amountNum, method, status, id],
  );
  const [rows] = await getDb().execute<PaymentRow[]>(
    "SELECT * FROM payments WHERE id = ?",
    [id],
  );
  if (!rows[0]) throw new ApiError("Payment not found.", 404);
  return mapPayment(rows[0]);
}

export async function deletePayment(id: string): Promise<void> {
  const [result] = await getDb().execute<ResultSetHeader>(
    "DELETE FROM payments WHERE id = ?",
    [id],
  );
  if (result.affectedRows === 0) {
    throw new ApiError("Payment not found.", 404);
  }
}

export async function updateRoomDetails(
  number: string,
  input: Partial<Omit<RoomItem, "number" | "rate" | "guests">>,
): Promise<RoomItem> {
  const [existingRows] = await getDb().execute<RoomRow[]>(
    "SELECT * FROM rooms WHERE number = ?",
    [number],
  );
  const current = existingRows[0];
  if (!current) throw new ApiError("Room not found.", 404);

  const existingPerks =
    typeof current.perks === "string"
      ? (JSON.parse(current.perks) as string[])
      : current.perks;

  const floor = input.floor ?? current.floor;
  const name = input.name ?? current.name;
  const rateNum = input.rateNum ?? Number(current.rate_num);
  const size = input.size ?? current.size;
  const bed = input.bed ?? current.bed;
  const view = input.view ?? current.view;
  const maxGuests = input.maxGuests ?? current.max_guests;
  const status = input.status ?? current.status;
  const photo = input.photo ?? current.photo;
  const description = input.description ?? current.description;
  const perks = input.perks ?? existingPerks;

  await getDb().execute(
    `UPDATE rooms
     SET floor = ?, name = ?, rate_num = ?, size = ?, bed = ?, view = ?,
         max_guests = ?, status = ?, photo = ?, description = ?, perks = ?
     WHERE number = ?`,
    [
      floor,
      name,
      rateNum,
      size,
      bed,
      view,
      maxGuests,
      status,
      photo,
      description,
      JSON.stringify(perks),
      number,
    ],
  );
  const [rows] = await getDb().execute<RoomRow[]>(
    "SELECT * FROM rooms WHERE number = ?",
    [number],
  );
  if (!rows[0]) throw new ApiError("Room not found.", 404);
  return mapRoom(rows[0]);
}

export async function deleteRoom(number: string): Promise<void> {
  const [resRows] = await getDb().execute<RowDataPacket[]>(
    "SELECT id FROM reservations WHERE room_number = ? LIMIT 1",
    [number],
  );
  if (resRows.length > 0) {
    throw new ApiError(
      "Cannot delete this room while reservations still reference it.",
      409,
    );
  }
  const [taskRows] = await getDb().execute<RowDataPacket[]>(
    "SELECT id FROM housekeeping_tasks WHERE room_number = ? LIMIT 1",
    [number],
  );
  if (taskRows.length > 0) {
    throw new ApiError(
      "Cannot delete this room while housekeeping tasks still reference it.",
      409,
    );
  }

  const [result] = await getDb().execute<ResultSetHeader>(
    "DELETE FROM rooms WHERE number = ?",
    [number],
  );
  if (result.affectedRows === 0) {
    throw new ApiError("Room not found.", 404);
  }
}

export async function updateReservationDetails(
  id: string,
  input: Partial<{
    guest: string;
    email: string;
    phone: string | null;
    room: string;
    checkIn: string;
    checkOut: string;
    guests: number;
    status: BookingStatus;
    arrival: string;
    source: Reservation["source"];
    vip: boolean;
    notes: string | null;
  }>,
): Promise<Reservation> {
  const db = getDb();
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [existingRows] = await connection.execute<ReservationRow[]>(
      "SELECT * FROM reservations WHERE id = ? FOR UPDATE",
      [id],
    );
    const current = existingRows[0];
    if (!current) throw new ApiError("Reservation not found.", 404);

    const roomNumber = input.room ?? current.room_number;
    const [roomRows] = await connection.execute<RoomRow[]>(
      "SELECT * FROM rooms WHERE number = ? FOR UPDATE",
      [roomNumber],
    );
    const room = roomRows[0];
    if (!room) throw new ApiError("Selected room not found.", 404);

    const checkIn = input.checkIn ?? dateOnly(current.check_in);
    const checkOut = input.checkOut ?? dateOnly(current.check_out);
    const guests = input.guests ?? current.guest_count;

    if (guests > room.max_guests) {
      throw new ApiError(
        "This room does not have capacity for that many guests.",
        409,
      );
    }

    const nights =
      (Date.parse(`${checkOut}T00:00:00Z`) -
        Date.parse(`${checkIn}T00:00:00Z`)) /
      86_400_000;
    if (!Number.isInteger(nights) || nights < 1) {
      throw new ApiError("Check-out must be after check-in.");
    }

    const nextStatus = input.status ?? current.status;
    if (nextStatus === "Confirmed" || nextStatus === "Checked in") {
      const [conflicts] = await connection.execute<RowDataPacket[]>(
        `SELECT id FROM reservations
         WHERE room_number = ?
           AND id <> ?
           AND status IN ('Confirmed', 'Checked in')
           AND check_in < ? AND check_out > ?
         LIMIT 1`,
        [roomNumber, id, checkOut, checkIn],
      );
      if (conflicts.length > 0) {
        throw new ApiError(
          "This room already has another reservation for those dates.",
          409,
        );
      }
    }

    const amountNum = Math.round(Number(room.rate_num) * nights * 1.11);
    await connection.execute(
      `UPDATE reservations
       SET guest_name = ?, email = ?, phone = ?, room_number = ?, room_type = ?,
           check_in = ?, check_out = ?, guest_count = ?, amount_num = ?,
           status = ?, arrival = ?, source = ?, vip = ?, notes = ?
       WHERE id = ?`,
      [
        input.guest ?? current.guest_name,
        input.email ?? current.email,
        input.phone !== undefined ? input.phone : current.phone,
        roomNumber,
        room.name,
        checkIn,
        checkOut,
        guests,
        amountNum,
        nextStatus,
        input.arrival ?? current.arrival,
        input.source ?? current.source,
        input.vip !== undefined ? input.vip : Boolean(current.vip),
        input.notes !== undefined ? input.notes : current.notes,
        id,
      ],
    );

    if (nextStatus === "Checked in") {
      await connection.execute(
        "UPDATE rooms SET status = 'Occupied' WHERE number = ?",
        [roomNumber],
      );
    } else if (nextStatus === "Confirmed" && room.status === "Available") {
      await connection.execute(
        "UPDATE rooms SET status = 'Reserved' WHERE number = ?",
        [roomNumber],
      );
    }

    const [updatedRows] = await connection.execute<ReservationRow[]>(
      "SELECT * FROM reservations WHERE id = ?",
      [id],
    );
    await connection.commit();
    if (!updatedRows[0]) throw new ApiError("Reservation not found.", 404);
    return mapReservation(updatedRows[0]);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function deleteReservation(id: string): Promise<void> {
  const db = getDb();
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute<ReservationRow[]>(
      "SELECT * FROM reservations WHERE id = ? FOR UPDATE",
      [id],
    );
    const reservation = rows[0];
    if (!reservation) throw new ApiError("Reservation not found.", 404);

    await connection.execute("DELETE FROM reservations WHERE id = ?", [id]);

    const [active] = await connection.execute<RowDataPacket[]>(
      `SELECT id FROM reservations
       WHERE room_number = ? AND status IN ('Confirmed', 'Checked in')
       LIMIT 1`,
      [reservation.room_number],
    );
    if (active.length === 0) {
      await connection.execute(
        `UPDATE rooms SET status = 'Available'
         WHERE number = ? AND status IN ('Reserved', 'Occupied')`,
        [reservation.room_number],
      );
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateHousekeepingTaskDetails(
  id: string,
  input: Partial<Omit<HousekeepingTask, "id">>,
): Promise<HousekeepingTask> {
  const db = getDb();
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute<TaskRow[]>(
      "SELECT * FROM housekeeping_tasks WHERE id = ? FOR UPDATE",
      [id],
    );
    const current = rows[0];
    if (!current) throw new ApiError("Housekeeping task not found.", 404);

    const room = input.room ?? current.room_number;
    const name = input.name ?? current.room_name;
    const task = input.task ?? current.task;
    const assigned = input.assigned ?? current.assigned;
    const time = input.time ?? current.due_time;
    const priority = input.priority ?? current.priority;
    const done = input.done ?? Boolean(current.done);

    await connection.execute(
      `UPDATE housekeeping_tasks
       SET room_number = ?, room_name = ?, task = ?, assigned = ?,
           due_time = ?, priority = ?, done = ?
       WHERE id = ?`,
      [room, name, task, assigned, time, priority, done, id],
    );

    if (done) {
      const [pending] = await connection.execute<RowDataPacket[]>(
        "SELECT id FROM housekeeping_tasks WHERE room_number = ? AND done = FALSE LIMIT 1",
        [room],
      );
      if (pending.length === 0) {
        await connection.execute(
          `UPDATE rooms SET status = 'Available'
           WHERE number = ? AND status IN ('Cleaning', 'Maintenance')`,
          [room],
        );
      }
    }

    const [updatedRows] = await connection.execute<TaskRow[]>(
      "SELECT * FROM housekeeping_tasks WHERE id = ?",
      [id],
    );
    await connection.commit();
    if (!updatedRows[0]) throw new ApiError("Housekeeping task not found.", 404);
    return mapTask(updatedRows[0]);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function deleteHousekeepingTask(id: string): Promise<void> {
  const [result] = await getDb().execute<ResultSetHeader>(
    "DELETE FROM housekeeping_tasks WHERE id = ?",
    [id],
  );
  if (result.affectedRows === 0) {
    throw new ApiError("Housekeeping task not found.", 404);
  }
}

type StaffUserListRow = RowDataPacket & {
  email: string;
  role: StaffRole;
  created_at: Date | string;
};

async function ensureStaffUsersSchema() {
  await getDb().execute(`
    CREATE TABLE IF NOT EXISTS staff_users (
      email VARCHAR(190) NOT NULL,
      password_hash VARCHAR(200) NOT NULL,
      role ENUM('admin', 'manager', 'staff') NOT NULL DEFAULT 'manager',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (email)
    ) ENGINE=InnoDB
  `);
}

export async function listStaffUsers(): Promise<AdminUserAccount[]> {
  await ensureStaffUsersSchema();
  const [rows] = await getDb().execute<StaffUserListRow[]>(
    "SELECT email, role, created_at FROM staff_users ORDER BY FIELD(role, 'admin', 'manager', 'staff'), created_at DESC",
  );
  return rows.map((row) => ({
    email: row.email,
    role: row.role,
    createdAt: formatTimestamp(row.created_at),
  }));
}

export async function createStaffUser(
  email: string,
  passwordHash: string,
  role: StaffRole,
): Promise<AdminUserAccount> {
  await ensureStaffUsersSchema();
  await getDb().execute(
    `ALTER TABLE staff_users
     MODIFY COLUMN role ENUM('admin', 'manager', 'staff') NOT NULL DEFAULT 'manager'`,
  );
  await getDb().execute(
    "INSERT INTO staff_users (email, password_hash, role) VALUES (?, ?, ?)",
    [email, passwordHash, role],
  );
  const [rows] = await getDb().execute<StaffUserListRow[]>(
    "SELECT email, role, created_at FROM staff_users WHERE email = ?",
    [email],
  );
  if (!rows[0]) throw new Error("STAFF_USER_CREATE_FAILED");
  return {
    email: rows[0].email,
    role: rows[0].role,
    createdAt: formatTimestamp(rows[0].created_at),
  };
}

export async function updateStaffUser(
  email: string,
  updates: { role?: StaffRole; passwordHash?: string },
): Promise<AdminUserAccount> {
  await ensureStaffUsersSchema();
  await getDb().execute(
    `ALTER TABLE staff_users
     MODIFY COLUMN role ENUM('admin', 'manager', 'staff') NOT NULL DEFAULT 'manager'`,
  );
  const [existing] = await getDb().execute<StaffUserListRow[]>(
    "SELECT email, role, created_at FROM staff_users WHERE email = ?",
    [email],
  );
  if (!existing[0]) throw new ApiError("User account not found.", 404);

  if (updates.role && updates.passwordHash) {
    await getDb().execute(
      "UPDATE staff_users SET role = ?, password_hash = ? WHERE email = ?",
      [updates.role, updates.passwordHash, email],
    );
  } else if (updates.role) {
    await getDb().execute(
      "UPDATE staff_users SET role = ? WHERE email = ?",
      [updates.role, email],
    );
  } else if (updates.passwordHash) {
    await getDb().execute(
      "UPDATE staff_users SET password_hash = ? WHERE email = ?",
      [updates.passwordHash, email],
    );
  }

  const [rows] = await getDb().execute<StaffUserListRow[]>(
    "SELECT email, role, created_at FROM staff_users WHERE email = ?",
    [email],
  );
  if (!rows[0]) throw new ApiError("User account not found.", 404);
  return {
    email: rows[0].email,
    role: rows[0].role,
    createdAt: formatTimestamp(rows[0].created_at),
  };
}

export async function deleteStaffUser(email: string): Promise<void> {
  const [result] = await getDb().execute<ResultSetHeader>(
    "DELETE FROM staff_users WHERE email = ?",
    [email],
  );
  if (result.affectedRows === 0) {
    throw new ApiError("User account not found.", 404);
  }
}
