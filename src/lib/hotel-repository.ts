import { randomInt } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import {
  formatIDRFull,
  formatIDRShort,
  type BookingStatus,
  type HousekeepingTask,
  type Reservation,
  type RoomItem,
  type RoomStatus,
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

function dateOnly(value: string | Date): string {
  return value instanceof Date ? value.toISOString().slice(0, 10) : value;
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
