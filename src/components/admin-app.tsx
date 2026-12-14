"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { DialogModal } from "@/components/dialog-modal";
import {
  formatIDRShort,
  type AdminUserAccount,
  type BookingStatus,
  type GuestProfile,
  type HousekeepingTask,
  type PaymentRecord,
  type Reservation,
  type RoomItem,
  type RoomStatus,
  type StaffRole,
} from "@/components/hotel-data";
import { apiRequest } from "@/lib/api-client";

type AdminSection =
  | "Overview"
  | "Reservations"
  | "Rooms"
  | "Guests"
  | "Housekeeping"
  | "Payments"
  | "Users";

type ConfirmDeleteState = {
  title: string;
  detail: string;
  onConfirm: () => Promise<void>;
} | null;

type ToastState = { title: string; detail: string } | null;

const navItems: { key: AdminSection; label: string; icon: string }[] = [
  { key: "Overview", label: "Overview", icon: "grid" },
  { key: "Reservations", label: "Reservations", icon: "calendar" },
  { key: "Rooms", label: "Rooms & Suites", icon: "bed" },
  { key: "Guests", label: "Guests", icon: "users" },
  { key: "Housekeeping", label: "Housekeeping", icon: "sparkles" },
  { key: "Payments", label: "Payments", icon: "card" },
  { key: "Users", label: "Users & Roles", icon: "shield" },
];

const roomPhotos: Record<string, string> = {
  "Deluxe Room": "/cortevas_room_deluxe_960x540.jpeg",
  "Grand Deluxe": "/cortevas_room_deluxe_960x540.jpeg",
  "Junior Suite": "/cortevas_room_junior_suite_960x540.jpeg",
  "Executive Suite": "/cortevas_room_executive_suite_960x540.jpeg",
  "Presidential Suite": "/cortevas_room_presidential_suite_960x540.jpeg",
};

function fetchAdminData() {
  return Promise.all([
    apiRequest<Reservation[]>("/api/reservations"),
    apiRequest<RoomItem[]>("/api/rooms"),
    apiRequest<GuestProfile[]>("/api/guests"),
    apiRequest<HousekeepingTask[]>("/api/housekeeping"),
    apiRequest<PaymentRecord[]>("/api/payments"),
    apiRequest<AdminUserAccount[]>("/api/admin/users"),
  ]);
}

function StatusBadge({ value }: { value: string }) {
  const mod = value.toLowerCase().replaceAll(" ", "-");
  return <span className={`status-pill status-${mod}`}>{value}</span>;
}

export function AdminApp({ email }: { email: string }) {
  const router = useRouter();
  const [section, setSection] = useState<AdminSection>("Overview");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState>(null);

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [guests, setGuests] = useState<GuestProfile[]>([]);
  const [tasks, setTasks] = useState<HousekeepingTask[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [users, setUsers] = useState<AdminUserAccount[]>([]);

  const [confirmDelete, setConfirmDelete] = useState<ConfirmDeleteState>(null);
  const [deleting, setDeleting] = useState(false);

  // Modal states for Create / Edit
  const [resModal, setResModal] = useState<{ open: boolean; item: Reservation | null }>({ open: false, item: null });
  const [roomModal, setRoomModal] = useState<{ open: boolean; item: RoomItem | null }>({ open: false, item: null });
  const [guestModal, setGuestModal] = useState<{ open: boolean; item: GuestProfile | null }>({ open: false, item: null });
  const [taskModal, setTaskModal] = useState<{ open: boolean; item: HousekeepingTask | null }>({ open: false, item: null });
  const [paymentModal, setPaymentModal] = useState<{ open: boolean; item: PaymentRecord | null }>({ open: false, item: null });
  const [userModal, setUserModal] = useState<{ open: boolean; item: AdminUserAccount | null }>({ open: false, item: null });

  const notify = (title: string, detail: string) => {
    setToast({ title, detail });
    setTimeout(() => setToast(null), 4200);
  };

  const applyData = useCallback(
    ([resData, roomData, guestData, taskData, payData, userData]: Awaited<
      ReturnType<typeof fetchAdminData>
    >) => {
      setReservations(resData);
      setRooms(roomData);
      setGuests(guestData);
      setTasks(taskData);
      setPayments(payData);
      setUsers(userData);
      setError(null);
    },
    [],
  );

  const loadAll = useCallback(async () => {
    try {
      applyData(await fetchAdminData());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load Admin workspace.",
      );
    } finally {
      setLoading(false);
    }
  }, [applyData]);

  useEffect(() => {
    let active = true;
    fetchAdminData()
      .then((data) => {
        if (!active) return;
        applyData(data);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load Admin workspace.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyData]);

  const signOut = async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
      router.replace("/");
      router.refresh();
    } catch (err) {
      notify(
        "Sign out failed",
        err instanceof Error ? err.message : "Please try again.",
      );
    }
  };

  const runDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await confirmDelete.onConfirm();
      setConfirmDelete(null);
    } catch (err) {
      notify(
        "Delete failed",
        err instanceof Error ? err.message : "Could not delete record.",
      );
    } finally {
      setDeleting(false);
    }
  };

  // --- CRUD Handlers ---
  const saveReservation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      guest: String(form.get("guest")).trim(),
      email: String(form.get("email")).trim(),
      phone: String(form.get("phone")).trim() || null,
      room: String(form.get("room")),
      checkIn: String(form.get("checkIn")),
      checkOut: String(form.get("checkOut")),
      guests: Number(form.get("guests")),
      arrival: String(form.get("arrival")),
      source: String(form.get("source")) as Reservation["source"],
      vip: form.get("vip") === "on",
      notes: String(form.get("notes")).trim() || null,
      status: String(form.get("status")) as BookingStatus,
    };

    try {
      if (resModal.item) {
        await apiRequest(`/api/reservations/${encodeURIComponent(resModal.item.id)}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify("Reservation updated", `${resModal.item.id} saved.`);
      } else {
        await apiRequest("/api/reservations", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify("Reservation created", `${payload.guest} added.`);
      }
      setResModal({ open: false, item: null });
      await loadAll();
    } catch (err) {
      notify(
        "Could not save reservation",
        err instanceof Error ? err.message : "Please check inputs.",
      );
    }
  };

  const saveRoom = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name"));
    const payload = {
      number: String(form.get("number")).trim(),
      floor: String(form.get("floor")).trim(),
      name,
      rateNum: Number(form.get("rateNum")),
      size: String(form.get("size")).trim(),
      bed: String(form.get("bed")).trim(),
      view: String(form.get("view")).trim(),
      maxGuests: Number(form.get("maxGuests")),
      status: String(form.get("status")) as RoomStatus,
      photo: roomPhotos[name] ?? "/cortevas_room_deluxe_960x540.jpeg",
      description: String(form.get("description")).trim(),
      perks: String(form.get("perks"))
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean),
    };

    try {
      if (roomModal.item) {
        await apiRequest(`/api/rooms/${encodeURIComponent(roomModal.item.number)}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify("Suite updated", `Room ${roomModal.item.number} saved.`);
      } else {
        await apiRequest("/api/rooms", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify("Suite created", `Room ${payload.number} added.`);
      }
      setRoomModal({ open: false, item: null });
      await loadAll();
    } catch (err) {
      notify(
        "Could not save room",
        err instanceof Error ? err.message : "Please check inputs.",
      );
    }
  };

  const saveGuest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name")).trim(),
      email: String(form.get("email")).trim(),
      phone: String(form.get("phone")).trim(),
      tier: String(form.get("tier")) as GuestProfile["tier"],
      preferences: String(form.get("preferences")).trim(),
    };

    try {
      if (guestModal.item) {
        await apiRequest(`/api/guests/${encodeURIComponent(guestModal.item.id)}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify("Guest updated", `${payload.name} saved.`);
      } else {
        await apiRequest("/api/guests", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify("Guest created", `${payload.name} added.`);
      }
      setGuestModal({ open: false, item: null });
      await loadAll();
    } catch (err) {
      notify(
        "Could not save guest",
        err instanceof Error ? err.message : "Please check inputs.",
      );
    }
  };

  const saveTask = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      room: String(form.get("room")),
      name: String(form.get("name")).trim(),
      task: String(form.get("task")).trim(),
      assigned: String(form.get("assigned")).trim(),
      time: String(form.get("time")).trim(),
      priority: String(form.get("priority")) as HousekeepingTask["priority"],
      done: form.get("done") === "on",
    };

    try {
      if (taskModal.item) {
        await apiRequest(`/api/housekeeping/${encodeURIComponent(taskModal.item.id)}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify("Task updated", `${taskModal.item.id} saved.`);
      } else {
        await apiRequest("/api/housekeeping", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify("Task created", `Room ${payload.room} queued.`);
      }
      setTaskModal({ open: false, item: null });
      await loadAll();
    } catch (err) {
      notify(
        "Could not save task",
        err instanceof Error ? err.message : "Please check inputs.",
      );
    }
  };

  const savePayment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      guest: String(form.get("guest")).trim(),
      description: String(form.get("description")).trim(),
      amountNum: Number(form.get("amountNum")),
      method: String(form.get("method")) as PaymentRecord["method"],
      status: String(form.get("status")) as PaymentRecord["status"],
    };

    try {
      if (paymentModal.item) {
        await apiRequest(`/api/payments/${encodeURIComponent(paymentModal.item.id)}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify("Payment updated", `${paymentModal.item.id} saved.`);
      } else {
        await apiRequest("/api/payments", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify("Payment created", `${payload.guest} transaction recorded.`);
      }
      setPaymentModal({ open: false, item: null });
      await loadAll();
    } catch (err) {
      notify(
        "Could not save payment",
        err instanceof Error ? err.message : "Please check inputs.",
      );
    }
  };

  const saveUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const targetEmail = String(form.get("email")).trim().toLowerCase();
    const role = String(form.get("role")) as StaffRole;
    const password = String(form.get("password") ?? "");

    try {
      if (userModal.item) {
        await apiRequest(
          `/api/admin/users/${encodeURIComponent(userModal.item.email)}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              role,
              ...(password ? { password } : {}),
            }),
          },
        );
        notify("User updated", `${userModal.item.email} role/credentials saved.`);
      } else {
        await apiRequest("/api/admin/users", {
          method: "POST",
          body: JSON.stringify({ email: targetEmail, password, role }),
        });
        notify("User created", `${targetEmail} (${role}) created.`);
      }
      setUserModal({ open: false, item: null });
      await loadAll();
    } catch (err) {
      notify(
        "Could not save user",
        err instanceof Error ? err.message : "Please check inputs.",
      );
    }
  };

  const q = search.toLowerCase();
  const filteredReservations = reservations.filter((r) =>
    `${r.id} ${r.guest} ${r.email} ${r.room} ${r.type} ${r.status}`.toLowerCase().includes(q),
  );
  const filteredRooms = rooms.filter((r) =>
    `${r.number} ${r.floor} ${r.name} ${r.status} ${r.view}`.toLowerCase().includes(q),
  );
  const filteredGuests = guests.filter((g) =>
    `${g.id} ${g.name} ${g.email} ${g.phone} ${g.tier}`.toLowerCase().includes(q),
  );
  const filteredTasks = tasks.filter((t) =>
    `${t.id} ${t.room} ${t.name} ${t.task} ${t.assigned}`.toLowerCase().includes(q),
  );
  const filteredPayments = payments.filter((p) =>
    `${p.id} ${p.guest} ${p.description} ${p.method} ${p.status}`.toLowerCase().includes(q),
  );
  const filteredUsers = users.filter((u) =>
    `${u.email} ${u.role}`.toLowerCase().includes(q),
  );

  const totalCollected = payments
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + p.amountNum, 0);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">C</span>
          <span>
            <strong>CORTEVAS</strong>
            <small>ADMIN CONTROL</small>
          </span>
        </div>

        <p className="nav-caption">FULL CRUD CONSOLE</p>
        <nav className="primary-nav" aria-label="Admin navigation">
          {navItems.map((item) => (
            <button
              aria-current={section === item.key ? "page" : undefined}
              className={`nav-link ${section === item.key ? "active" : ""}`}
              key={item.key}
              onClick={() => setSection(item.key)}
              type="button"
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {item.key === "Users" && (
                <span className="nav-count">{users.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="shift-card">
            <span className="shift-indicator" />
            <span>
              <small>ROLE ACCESS</small>
              <strong>Administrator · Full CRUD</strong>
            </span>
          </div>
          <button
            className="profile-button"
            onClick={() => void signOut()}
            title="Sign out"
            type="button"
          >
            <span className="avatar">AD</span>
            <span className="profile-copy">
              <strong>{email}</strong>
              <small>Admin account</small>
            </span>
            <Icon name="logout" size={16} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <div className="breadcrumbs">
            <span>Admin</span>
            <Icon name="chevron" size={14} />
            <strong>{section}</strong>
            <span className="topbar-mode-pill">Full CRUD</span>
          </div>
          <div className="topbar-actions">
            <label className="search-box">
              <Icon name="search" size={16} />
              <input
                aria-label="Filter admin records"
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search records..."
                value={search}
              />
              {search && (
                <button
                  aria-label="Clear search"
                  className="search-clear"
                  onClick={() => setSearch("")}
                  type="button"
                >
                  <Icon name="close" size={11} />
                </button>
              )}
            </label>
            <button
              className="button button-secondary"
              onClick={() => void loadAll()}
              type="button"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="page-content">
          {loading ? (
            <div className="auth-loading" role="status">
              Loading Admin workspace…
            </div>
          ) : error ? (
            <section className="panel" style={{ padding: 28 }} role="alert">
              <h1>Could not load Admin workspace</h1>
              <p>{error}</p>
              <button
                className="button button-primary"
                onClick={() => {
                  setLoading(true);
                  void loadAll();
                }}
                type="button"
              >
                Retry
              </button>
            </section>
          ) : (
            <>
              {section === "Overview" && (
                <div className="animate-in">
                  <header className="page-heading">
                    <div>
                      <p className="eyebrow">ADMINISTRATOR CONSOLE</p>
                      <h1>System &amp; Data Management</h1>
                      <p className="heading-subtitle">
                        Create, inspect, edit, and delete hotel records and staff
                        accounts in MySQL.
                      </p>
                    </div>
                    <div className="heading-actions">
                      <button
                        className="button button-secondary"
                        onClick={() => setSection("Users")}
                        type="button"
                      >
                        <Icon name="shield" size={16} />
                        Manage Roles
                      </button>
                      <button
                        className="button button-primary"
                        onClick={() => setResModal({ open: true, item: null })}
                        type="button"
                      >
                        <Icon name="plus" size={16} />
                        New Reservation
                      </button>
                    </div>
                  </header>

                  <section className="metric-grid">
                    <article
                      className="metric-card metric-card-featured"
                      onClick={() => setSection("Reservations")}
                      style={{ cursor: "pointer" }}
                    >
                      <div className="metric-top">
                        <span className="metric-label">Reservations</span>
                        <span className="metric-icon">
                          <Icon name="calendar" />
                        </span>
                      </div>
                      <strong className="metric-value">
                        {reservations.length}
                      </strong>
                      <div className="metric-foot">
                        <span>Click to manage CRUD</span>
                      </div>
                    </article>

                    <article
                      className="metric-card"
                      onClick={() => setSection("Rooms")}
                      style={{ cursor: "pointer" }}
                    >
                      <div className="metric-top">
                        <span className="metric-label">Suites &amp; Rooms</span>
                        <span className="metric-icon">
                          <Icon name="bed" />
                        </span>
                      </div>
                      <strong className="metric-value">{rooms.length}</strong>
                      <div className="metric-foot">
                        <span>
                          {rooms.filter((r) => r.status === "Available").length}{" "}
                          available
                        </span>
                      </div>
                    </article>

                    <article
                      className="metric-card"
                      onClick={() => setSection("Guests")}
                      style={{ cursor: "pointer" }}
                    >
                      <div className="metric-top">
                        <span className="metric-label">Guests</span>
                        <span className="metric-icon">
                          <Icon name="users" />
                        </span>
                      </div>
                      <strong className="metric-value">{guests.length}</strong>
                      <div className="metric-foot">
                        <span>Registered profiles</span>
                      </div>
                    </article>

                    <article
                      className="metric-card"
                      onClick={() => setSection("Payments")}
                      style={{ cursor: "pointer" }}
                    >
                      <div className="metric-top">
                        <span className="metric-label">Collected</span>
                        <span className="metric-icon">
                          <Icon name="card" />
                        </span>
                      </div>
                      <strong className="metric-value revenue-value">
                        {formatIDRShort(totalCollected)}
                      </strong>
                      <div className="metric-foot">
                        <span>{payments.length} transactions</span>
                      </div>
                    </article>
                  </section>

                  <section className="task-stats">
                    <article
                      className="panel"
                      onClick={() => setSection("Housekeeping")}
                      style={{ cursor: "pointer" }}
                    >
                      <span>HOUSEKEEPING TASKS</span>
                      <strong>{tasks.length}</strong>
                      <small>
                        {tasks.filter((t) => !t.done).length} pending tasks
                      </small>
                    </article>
                    <article
                      className="panel"
                      onClick={() => setSection("Users")}
                      style={{ cursor: "pointer" }}
                    >
                      <span>DATABASE ACCOUNTS</span>
                      <strong>{users.length}</strong>
                      <small>Admin, Manager &amp; Staff roles</small>
                    </article>
                    <article className="panel">
                      <span>ROLE PERMISSIONS</span>
                      <strong>FULL CRUD</strong>
                      <small>Create · Read · Update · Delete</small>
                    </article>
                  </section>
                </div>
              )}

              {section === "Reservations" && (
                <div className="animate-in">
                  <header className="page-heading">
                    <div>
                      <p className="eyebrow">ADMIN CRUD · RESERVATIONS</p>
                      <h1>Reservations</h1>
                      <p className="heading-subtitle">
                        Create, edit, or delete guest stays.
                      </p>
                    </div>
                    <button
                      className="button button-primary"
                      onClick={() => setResModal({ open: true, item: null })}
                      type="button"
                    >
                      <Icon name="plus" size={16} />
                      Add Reservation
                    </button>
                  </header>

                  <section className="panel list-panel">
                    <div className="table-scroll">
                      <table className="data-table full-table">
                        <thead>
                          <tr>
                            <th>ID &amp; GUEST</th>
                            <th>ROOM</th>
                            <th>DATES</th>
                            <th>AMOUNT</th>
                            <th>STATUS</th>
                            <th>ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredReservations.map((item) => (
                            <tr key={item.id}>
                              <td>
                                <span className="guest-name">{item.guest}</span>
                                <small>
                                  {item.id} · {item.email}
                                </small>
                              </td>
                              <td>
                                {item.room}
                                <small>{item.type}</small>
                              </td>
                              <td>
                                {item.stay}
                                <small>{item.nights} nights</small>
                              </td>
                              <td>
                                <strong>{item.amount}</strong>
                              </td>
                              <td>
                                <StatusBadge value={item.status} />
                              </td>
                              <td>
                                <div className="row-actions-group">
                                  <button
                                    className="row-action"
                                    onClick={() =>
                                      setResModal({ open: true, item })
                                    }
                                    type="button"
                                  >
                                    <Icon name="edit" size={13} /> Edit
                                  </button>
                                  <button
                                    className="row-action row-action-ghost"
                                    onClick={() =>
                                      setConfirmDelete({
                                        title: `Delete reservation ${item.id}?`,
                                        detail: `This will permanently remove ${item.guest}'s stay and update Room ${item.room}.`,
                                        onConfirm: async () => {
                                          await apiRequest(
                                            `/api/reservations/${encodeURIComponent(item.id)}`,
                                            { method: "DELETE" },
                                          );
                                          notify(
                                            "Reservation deleted",
                                            `${item.id} removed.`,
                                          );
                                          await loadAll();
                                        },
                                      })
                                    }
                                    type="button"
                                  >
                                    <Icon name="trash" size={13} /> Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {filteredReservations.length === 0 && (
                            <tr>
                              <td className="no-results" colSpan={6}>
                                No reservations found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>
              )}

              {section === "Rooms" && (
                <div className="animate-in">
                  <header className="page-heading">
                    <div>
                      <p className="eyebrow">ADMIN CRUD · INVENTORY</p>
                      <h1>Rooms &amp; Suites</h1>
                      <p className="heading-subtitle">
                        Add, modify rates/details, or remove rooms.
                      </p>
                    </div>
                    <button
                      className="button button-primary"
                      onClick={() => setRoomModal({ open: true, item: null })}
                      type="button"
                    >
                      <Icon name="plus" size={16} />
                      Add Room
                    </button>
                  </header>

                  <section className="panel list-panel">
                    <div className="table-scroll">
                      <table className="data-table full-table">
                        <thead>
                          <tr>
                            <th>ROOM</th>
                            <th>CATEGORY</th>
                            <th>SPECS</th>
                            <th>RATE / NIGHT</th>
                            <th>STATUS</th>
                            <th>ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredRooms.map((room) => (
                            <tr key={room.number}>
                              <td>
                                <span className="guest-name">
                                  Suite {room.number}
                                </span>
                                <small>{room.floor}</small>
                              </td>
                              <td>
                                {room.name}
                                <small>{room.view}</small>
                              </td>
                              <td>
                                {room.size} · {room.bed}
                                <small>{room.guests}</small>
                              </td>
                              <td>
                                <strong>{room.rate}</strong>
                              </td>
                              <td>
                                <StatusBadge value={room.status} />
                              </td>
                              <td>
                                <div className="row-actions-group">
                                  <button
                                    className="row-action"
                                    onClick={() =>
                                      setRoomModal({ open: true, item: room })
                                    }
                                    type="button"
                                  >
                                    <Icon name="edit" size={13} /> Edit
                                  </button>
                                  <button
                                    className="row-action row-action-ghost"
                                    onClick={() =>
                                      setConfirmDelete({
                                        title: `Delete Suite ${room.number}?`,
                                        detail:
                                          "Rooms referenced by existing reservations or tasks cannot be deleted until those records are removed.",
                                        onConfirm: async () => {
                                          await apiRequest(
                                            `/api/rooms/${encodeURIComponent(room.number)}`,
                                            { method: "DELETE" },
                                          );
                                          notify(
                                            "Suite deleted",
                                            `Room ${room.number} removed.`,
                                          );
                                          await loadAll();
                                        },
                                      })
                                    }
                                    type="button"
                                  >
                                    <Icon name="trash" size={13} /> Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {filteredRooms.length === 0 && (
                            <tr>
                              <td className="no-results" colSpan={6}>
                                No rooms found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>
              )}

              {section === "Guests" && (
                <div className="animate-in">
                  <header className="page-heading">
                    <div>
                      <p className="eyebrow">ADMIN CRUD · GUEST CRM</p>
                      <h1>Guests</h1>
                      <p className="heading-subtitle">
                        Create, edit, or delete guest directory profiles.
                      </p>
                    </div>
                    <button
                      className="button button-primary"
                      onClick={() => setGuestModal({ open: true, item: null })}
                      type="button"
                    >
                      <Icon name="plus" size={16} />
                      Add Guest
                    </button>
                  </header>

                  <section className="panel list-panel">
                    <div className="table-scroll">
                      <table className="data-table full-table">
                        <thead>
                          <tr>
                            <th>GUEST</th>
                            <th>PHONE</th>
                            <th>TIER</th>
                            <th>STAYS</th>
                            <th>ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredGuests.map((guest) => (
                            <tr key={guest.id}>
                              <td>
                                <span className="guest-name">{guest.name}</span>
                                <small>{guest.email}</small>
                              </td>
                              <td>{guest.phone}</td>
                              <td>
                                <StatusBadge
                                  value={
                                    guest.tier === "Platinum"
                                      ? "VIP"
                                      : guest.tier
                                  }
                                />
                              </td>
                              <td>
                                {guest.stays} stays
                                <small>{guest.lifetimeValue}</small>
                              </td>
                              <td>
                                <div className="row-actions-group">
                                  <button
                                    className="row-action"
                                    onClick={() =>
                                      setGuestModal({ open: true, item: guest })
                                    }
                                    type="button"
                                  >
                                    <Icon name="edit" size={13} /> Edit
                                  </button>
                                  <button
                                    className="row-action row-action-ghost"
                                    onClick={() =>
                                      setConfirmDelete({
                                        title: `Delete guest ${guest.name}?`,
                                        detail:
                                          "This permanently removes their CRM profile.",
                                        onConfirm: async () => {
                                          await apiRequest(
                                            `/api/guests/${encodeURIComponent(guest.id)}`,
                                            { method: "DELETE" },
                                          );
                                          notify(
                                            "Guest deleted",
                                            `${guest.name} removed.`,
                                          );
                                          await loadAll();
                                        },
                                      })
                                    }
                                    type="button"
                                  >
                                    <Icon name="trash" size={13} /> Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {filteredGuests.length === 0 && (
                            <tr>
                              <td className="no-results" colSpan={5}>
                                No guests found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>
              )}

              {section === "Housekeeping" && (
                <div className="animate-in">
                  <header className="page-heading">
                    <div>
                      <p className="eyebrow">ADMIN CRUD · HOUSEKEEPING</p>
                      <h1>Housekeeping Tasks</h1>
                      <p className="heading-subtitle">
                        Create, edit, or delete room turnover tasks.
                      </p>
                    </div>
                    <button
                      className="button button-primary"
                      onClick={() => setTaskModal({ open: true, item: null })}
                      type="button"
                    >
                      <Icon name="plus" size={16} />
                      Add Task
                    </button>
                  </header>

                  <section className="panel list-panel">
                    <div className="table-scroll">
                      <table className="data-table full-table">
                        <thead>
                          <tr>
                            <th>ROOM</th>
                            <th>TASK</th>
                            <th>ASSIGNED</th>
                            <th>PRIORITY</th>
                            <th>STATE</th>
                            <th>ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredTasks.map((task) => (
                            <tr key={task.id}>
                              <td>
                                <span className="guest-name">
                                  Room {task.room}
                                </span>
                                <small>{task.name}</small>
                              </td>
                              <td>
                                {task.task}
                                <small>{task.time}</small>
                              </td>
                              <td>{task.assigned}</td>
                              <td>
                                <span
                                  className={`priority priority-${task.priority.toLowerCase()}`}
                                >
                                  {task.priority}
                                </span>
                              </td>
                              <td>
                                <StatusBadge
                                  value={task.done ? "Available" : "Cleaning"}
                                />
                              </td>
                              <td>
                                <div className="row-actions-group">
                                  <button
                                    className="row-action"
                                    onClick={() =>
                                      setTaskModal({ open: true, item: task })
                                    }
                                    type="button"
                                  >
                                    <Icon name="edit" size={13} /> Edit
                                  </button>
                                  <button
                                    className="row-action row-action-ghost"
                                    onClick={() =>
                                      setConfirmDelete({
                                        title: `Delete task ${task.id}?`,
                                        detail: `Removes "${task.task}" for Room ${task.room}.`,
                                        onConfirm: async () => {
                                          await apiRequest(
                                            `/api/housekeeping/${encodeURIComponent(task.id)}`,
                                            { method: "DELETE" },
                                          );
                                          notify(
                                            "Task deleted",
                                            `${task.id} removed.`,
                                          );
                                          await loadAll();
                                        },
                                      })
                                    }
                                    type="button"
                                  >
                                    <Icon name="trash" size={13} /> Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {filteredTasks.length === 0 && (
                            <tr>
                              <td className="no-results" colSpan={6}>
                                No housekeeping tasks found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>
              )}

              {section === "Payments" && (
                <div className="animate-in">
                  <header className="page-heading">
                    <div>
                      <p className="eyebrow">ADMIN CRUD · FOLIOS</p>
                      <h1>Payments</h1>
                      <p className="heading-subtitle">
                        Create, edit, or delete transaction records.
                      </p>
                    </div>
                    <button
                      className="button button-primary"
                      onClick={() =>
                        setPaymentModal({ open: true, item: null })
                      }
                      type="button"
                    >
                      <Icon name="plus" size={16} />
                      Add Payment
                    </button>
                  </header>

                  <section className="panel list-panel">
                    <div className="table-scroll">
                      <table className="data-table full-table">
                        <thead>
                          <tr>
                            <th>TX ID</th>
                            <th>GUEST</th>
                            <th>DESCRIPTION</th>
                            <th>AMOUNT</th>
                            <th>METHOD</th>
                            <th>STATUS</th>
                            <th>ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredPayments.map((payment) => (
                            <tr key={payment.id}>
                              <td>
                                {payment.id}
                                <small>{payment.timestamp}</small>
                              </td>
                              <td>
                                <span className="guest-name">
                                  {payment.guest}
                                </span>
                              </td>
                              <td>{payment.description}</td>
                              <td>
                                <strong>{payment.amount}</strong>
                              </td>
                              <td>{payment.method}</td>
                              <td>
                                <StatusBadge value={payment.status} />
                              </td>
                              <td>
                                <div className="row-actions-group">
                                  <button
                                    className="row-action"
                                    onClick={() =>
                                      setPaymentModal({
                                        open: true,
                                        item: payment,
                                      })
                                    }
                                    type="button"
                                  >
                                    <Icon name="edit" size={13} /> Edit
                                  </button>
                                  <button
                                    className="row-action row-action-ghost"
                                    onClick={() =>
                                      setConfirmDelete({
                                        title: `Delete payment ${payment.id}?`,
                                        detail: `Removes ${payment.amount} record for ${payment.guest}.`,
                                        onConfirm: async () => {
                                          await apiRequest(
                                            `/api/payments/${encodeURIComponent(payment.id)}`,
                                            { method: "DELETE" },
                                          );
                                          notify(
                                            "Payment deleted",
                                            `${payment.id} removed.`,
                                          );
                                          await loadAll();
                                        },
                                      })
                                    }
                                    type="button"
                                  >
                                    <Icon name="trash" size={13} /> Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {filteredPayments.length === 0 && (
                            <tr>
                              <td className="no-results" colSpan={7}>
                                No payments found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>
              )}

              {section === "Users" && (
                <div className="animate-in">
                  <header className="page-heading">
                    <div>
                      <p className="eyebrow">ADMIN CRUD · ACCESS CONTROL</p>
                      <h1>Users &amp; Roles</h1>
                      <p className="heading-subtitle">
                        Create, update roles/passwords, or delete accounts in
                        MySQL `staff_users`.
                      </p>
                    </div>
                    <button
                      className="button button-primary"
                      onClick={() => setUserModal({ open: true, item: null })}
                      type="button"
                    >
                      <Icon name="plus" size={16} />
                      Add Account
                    </button>
                  </header>

                  <section className="panel list-panel">
                    <div className="table-scroll">
                      <table className="data-table full-table">
                        <thead>
                          <tr>
                            <th>EMAIL</th>
                            <th>ROLE</th>
                            <th>PERMISSIONS</th>
                            <th>CREATED</th>
                            <th>ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredUsers.map((account) => (
                            <tr key={account.email}>
                              <td>
                                <span className="guest-name">
                                  {account.email}
                                  {account.email.toLowerCase() ===
                                    email.toLowerCase() && (
                                    <span className="vip-tag">YOU</span>
                                  )}
                                </span>
                              </td>
                              <td>
                                <StatusBadge
                                  value={
                                    account.role === "admin"
                                      ? "VIP"
                                      : account.role === "manager"
                                        ? "Reserved"
                                        : "Confirmed"
                                  }
                                />
                                <small style={{ textTransform: "uppercase" }}>
                                  {account.role}
                                </small>
                              </td>
                              <td>
                                {account.role === "admin"
                                  ? "Full CRUD + User Management"
                                  : account.role === "manager"
                                    ? "Manager Read-Only Dashboard"
                                    : "Front-Desk Operations"}
                              </td>
                              <td>{account.createdAt}</td>
                              <td>
                                <div className="row-actions-group">
                                  <button
                                    className="row-action"
                                    onClick={() =>
                                      setUserModal({
                                        open: true,
                                        item: account,
                                      })
                                    }
                                    type="button"
                                  >
                                    <Icon name="edit" size={13} /> Edit
                                  </button>
                                  <button
                                    className="row-action row-action-ghost"
                                    disabled={
                                      account.email.toLowerCase() ===
                                      email.toLowerCase()
                                    }
                                    onClick={() =>
                                      setConfirmDelete({
                                        title: `Delete account ${account.email}?`,
                                        detail:
                                          "This user will immediately lose sign-in access.",
                                        onConfirm: async () => {
                                          await apiRequest(
                                            `/api/admin/users/${encodeURIComponent(account.email)}`,
                                            { method: "DELETE" },
                                          );
                                          notify(
                                            "Account deleted",
                                            `${account.email} removed.`,
                                          );
                                          await loadAll();
                                        },
                                      })
                                    }
                                    type="button"
                                  >
                                    <Icon name="trash" size={13} /> Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {filteredUsers.length === 0 && (
                            <tr>
                              <td className="no-results" colSpan={5}>
                                No accounts found in `staff_users`.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Reservation Create/Edit Dialog */}
      <DialogModal
        labelledBy="admin-res-modal-title"
        onClose={() => setResModal({ open: false, item: null })}
        open={resModal.open}
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">ADMIN CRUD</p>
            <h1 id="admin-res-modal-title">
              {resModal.item ? `Edit ${resModal.item.id}` : "Create Reservation"}
            </h1>
            <p>Changes sync directly with MySQL room availability.</p>
          </div>
          <button
            aria-label="Close"
            className="icon-button"
            onClick={() => setResModal({ open: false, item: null })}
            type="button"
          >
            <Icon name="close" />
          </button>
        </div>
        <form
          className="reservation-form"
          key={resModal.item?.id ?? "new-res"}
          onSubmit={(e) => void saveReservation(e)}
        >
          <div className="form-grid">
            <label>
              Guest name
              <input
                autoFocus
                defaultValue={resModal.item?.guest ?? ""}
                name="guest"
                required
              />
            </label>
            <label>
              Email
              <input
                defaultValue={resModal.item?.email ?? ""}
                name="email"
                required
                type="email"
              />
            </label>
          </div>
          <div className="form-grid">
            <label>
              Phone
              <input defaultValue={resModal.item?.phone ?? ""} name="phone" />
            </label>
            <label>
              Suite
              <select
                defaultValue={resModal.item?.room ?? rooms[0]?.number ?? "301"}
                name="room"
              >
                {rooms.map((r) => (
                  <option key={r.number} value={r.number}>
                    {r.number} · {r.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-grid">
            <label>
              Check-in
              <input
                defaultValue={resModal.item?.checkIn ?? "2026-12-03"}
                name="checkIn"
                required
                type="date"
              />
            </label>
            <label>
              Check-out
              <input
                defaultValue={resModal.item?.checkOut ?? "2026-12-06"}
                name="checkOut"
                required
                type="date"
              />
            </label>
          </div>
          <div className="form-grid">
            <label>
              Guests
              <input
                defaultValue={resModal.item?.guests ?? 2}
                max={20}
                min={1}
                name="guests"
                required
                type="number"
              />
            </label>
            <label>
              Status
              <select
                defaultValue={resModal.item?.status ?? "Confirmed"}
                name="status"
              >
                <option value="Confirmed">Confirmed</option>
                <option value="Checked in">Checked in</option>
                <option value="Checked out">Checked out</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </label>
          </div>
          <div className="form-grid">
            <label>
              Arrival time
              <input
                defaultValue={resModal.item?.arrival ?? "02:00 PM"}
                name="arrival"
              />
            </label>
            <label>
              Source
              <select
                defaultValue={resModal.item?.source ?? "Direct booking"}
                name="source"
              >
                <option value="Direct booking">Direct booking</option>
                <option value="Booking.com">Booking.com</option>
                <option value="Agoda">Agoda</option>
                <option value="Corporate">Corporate</option>
              </select>
            </label>
          </div>
          <label className="remember-option">
            <input
              defaultChecked={resModal.item?.vip ?? false}
              name="vip"
              type="checkbox"
            />
            Mark as VIP stay
          </label>
          <label>
            Notes
            <textarea defaultValue={resModal.item?.notes ?? ""} name="notes" />
          </label>
          <div className="dialog-actions">
            <button
              className="button button-quiet"
              onClick={() => setResModal({ open: false, item: null })}
              type="button"
            >
              Cancel
            </button>
            <button className="button button-primary" type="submit">
              Save Reservation
            </button>
          </div>
        </form>
      </DialogModal>

      {/* Room Create/Edit Dialog */}
      <DialogModal
        labelledBy="admin-room-modal-title"
        onClose={() => setRoomModal({ open: false, item: null })}
        open={roomModal.open}
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">ADMIN CRUD</p>
            <h1 id="admin-room-modal-title">
              {roomModal.item
                ? `Edit Suite ${roomModal.item.number}`
                : "Create Suite"}
            </h1>
            <p>Configure suite attributes, pricing, and status.</p>
          </div>
          <button
            aria-label="Close"
            className="icon-button"
            onClick={() => setRoomModal({ open: false, item: null })}
            type="button"
          >
            <Icon name="close" />
          </button>
        </div>
        <form
          className="reservation-form"
          key={roomModal.item?.number ?? "new-room"}
          onSubmit={(e) => void saveRoom(e)}
        >
          <div className="form-grid">
            <label>
              Room number
              <input
                autoFocus
                defaultValue={roomModal.item?.number ?? ""}
                name="number"
                readOnly={Boolean(roomModal.item)}
                required
              />
            </label>
            <label>
              Floor
              <input
                defaultValue={roomModal.item?.floor ?? "Floor 5"}
                name="floor"
                required
              />
            </label>
          </div>
          <div className="form-grid">
            <label>
              Suite name
              <select
                defaultValue={roomModal.item?.name ?? "Deluxe Room"}
                name="name"
              >
                <option value="Deluxe Room">Deluxe Room</option>
                <option value="Grand Deluxe">Grand Deluxe</option>
                <option value="Junior Suite">Junior Suite</option>
                <option value="Executive Suite">Executive Suite</option>
                <option value="Presidential Suite">Presidential Suite</option>
              </select>
            </label>
            <label>
              Rate (IDR)
              <input
                defaultValue={roomModal.item?.rateNum ?? 4200000}
                min={100000}
                name="rateNum"
                required
                step={50000}
                type="number"
              />
            </label>
          </div>
          <div className="form-grid">
            <label>
              Size
              <input
                defaultValue={roomModal.item?.size ?? "48 m²"}
                name="size"
                required
              />
            </label>
            <label>
              Bed
              <input
                defaultValue={roomModal.item?.bed ?? "King Bed"}
                name="bed"
                required
              />
            </label>
          </div>
          <div className="form-grid">
            <label>
              View
              <input
                defaultValue={roomModal.item?.view ?? "City Skyline"}
                name="view"
                required
              />
            </label>
            <label>
              Max guests
              <input
                defaultValue={roomModal.item?.maxGuests ?? 2}
                max={10}
                min={1}
                name="maxGuests"
                required
                type="number"
              />
            </label>
          </div>
          <label>
            Status
            <select
              defaultValue={roomModal.item?.status ?? "Available"}
              name="status"
            >
              <option value="Available">Available</option>
              <option value="Occupied">Occupied</option>
              <option value="Reserved">Reserved</option>
              <option value="Cleaning">Cleaning</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </label>
          <label>
            Perks (comma separated)
            <input
              defaultValue={
                roomModal.item?.perks.join(", ") ??
                "Breakfast for 2, High-Speed Wi-Fi, Rain Shower"
              }
              name="perks"
            />
          </label>
          <label>
            Description
            <textarea
              defaultValue={roomModal.item?.description ?? ""}
              name="description"
              required
            />
          </label>
          <div className="dialog-actions">
            <button
              className="button button-quiet"
              onClick={() => setRoomModal({ open: false, item: null })}
              type="button"
            >
              Cancel
            </button>
            <button className="button button-primary" type="submit">
              Save Suite
            </button>
          </div>
        </form>
      </DialogModal>

      {/* Guest Create/Edit Dialog */}
      <DialogModal
        labelledBy="admin-guest-modal-title"
        onClose={() => setGuestModal({ open: false, item: null })}
        open={guestModal.open}
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">ADMIN CRUD</p>
            <h1 id="admin-guest-modal-title">
              {guestModal.item ? `Edit ${guestModal.item.name}` : "Create Guest"}
            </h1>
            <p>Manage guest profile details and tier.</p>
          </div>
          <button
            aria-label="Close"
            className="icon-button"
            onClick={() => setGuestModal({ open: false, item: null })}
            type="button"
          >
            <Icon name="close" />
          </button>
        </div>
        <form
          className="reservation-form"
          key={guestModal.item?.id ?? "new-guest"}
          onSubmit={(e) => void saveGuest(e)}
        >
          <label>
            Name
            <input
              autoFocus
              defaultValue={guestModal.item?.name ?? ""}
              name="name"
              required
            />
          </label>
          <div className="form-grid">
            <label>
              Email
              <input
                defaultValue={guestModal.item?.email ?? ""}
                name="email"
                required
                type="email"
              />
            </label>
            <label>
              Phone
              <input
                defaultValue={guestModal.item?.phone ?? ""}
                name="phone"
                required
              />
            </label>
          </div>
          <label>
            Tier
            <select defaultValue={guestModal.item?.tier ?? "Member"} name="tier">
              <option value="Member">Member</option>
              <option value="Gold">Gold</option>
              <option value="Platinum">Platinum</option>
            </select>
          </label>
          <label>
            Preferences
            <textarea
              defaultValue={guestModal.item?.preferences ?? ""}
              name="preferences"
            />
          </label>
          <div className="dialog-actions">
            <button
              className="button button-quiet"
              onClick={() => setGuestModal({ open: false, item: null })}
              type="button"
            >
              Cancel
            </button>
            <button className="button button-primary" type="submit">
              Save Guest
            </button>
          </div>
        </form>
      </DialogModal>

      {/* Housekeeping Create/Edit Dialog */}
      <DialogModal
        labelledBy="admin-task-modal-title"
        onClose={() => setTaskModal({ open: false, item: null })}
        open={taskModal.open}
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">ADMIN CRUD</p>
            <h1 id="admin-task-modal-title">
              {taskModal.item ? `Edit ${taskModal.item.id}` : "Create Task"}
            </h1>
            <p>Assign or modify room housekeeping tasks.</p>
          </div>
          <button
            aria-label="Close"
            className="icon-button"
            onClick={() => setTaskModal({ open: false, item: null })}
            type="button"
          >
            <Icon name="close" />
          </button>
        </div>
        <form
          className="reservation-form"
          key={taskModal.item?.id ?? "new-task"}
          onSubmit={(e) => void saveTask(e)}
        >
          <div className="form-grid">
            <label>
              Room
              <select
                defaultValue={taskModal.item?.room ?? rooms[0]?.number ?? "301"}
                name="room"
              >
                {rooms.map((r) => (
                  <option key={r.number} value={r.number}>
                    {r.number} · {r.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Suite Category
              <input
                defaultValue={taskModal.item?.name ?? "Deluxe Room"}
                name="name"
                required
              />
            </label>
          </div>
          <label>
            Task description
            <input
              autoFocus
              defaultValue={taskModal.item?.task ?? ""}
              name="task"
              required
            />
          </label>
          <div className="form-grid">
            <label>
              Assigned attendant
              <input
                defaultValue={taskModal.item?.assigned ?? "Maya S."}
                name="assigned"
                required
              />
            </label>
            <label>
              Due time
              <input
                defaultValue={taskModal.item?.time ?? "Due 02:00 PM"}
                name="time"
                required
              />
            </label>
          </div>
          <label>
            Priority
            <select
              defaultValue={taskModal.item?.priority ?? "Normal"}
              name="priority"
            >
              <option value="High">High</option>
              <option value="Normal">Normal</option>
              <option value="Attention">Attention</option>
            </select>
          </label>
          <label className="remember-option">
            <input
              defaultChecked={taskModal.item?.done ?? false}
              name="done"
              type="checkbox"
            />
            Completed (mark room ready)
          </label>
          <div className="dialog-actions">
            <button
              className="button button-quiet"
              onClick={() => setTaskModal({ open: false, item: null })}
              type="button"
            >
              Cancel
            </button>
            <button className="button button-primary" type="submit">
              Save Task
            </button>
          </div>
        </form>
      </DialogModal>

      {/* Payment Create/Edit Dialog */}
      <DialogModal
        labelledBy="admin-payment-modal-title"
        onClose={() => setPaymentModal({ open: false, item: null })}
        open={paymentModal.open}
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">ADMIN CRUD</p>
            <h1 id="admin-payment-modal-title">
              {paymentModal.item
                ? `Edit ${paymentModal.item.id}`
                : "Create Payment"}
            </h1>
            <p>Manage folio billing records.</p>
          </div>
          <button
            aria-label="Close"
            className="icon-button"
            onClick={() => setPaymentModal({ open: false, item: null })}
            type="button"
          >
            <Icon name="close" />
          </button>
        </div>
        <form
          className="reservation-form"
          key={paymentModal.item?.id ?? "new-payment"}
          onSubmit={(e) => void savePayment(e)}
        >
          <label>
            Guest name
            <input
              autoFocus
              defaultValue={paymentModal.item?.guest ?? ""}
              name="guest"
              required
            />
          </label>
          <label>
            Description
            <input
              defaultValue={paymentModal.item?.description ?? ""}
              name="description"
              required
            />
          </label>
          <div className="form-grid">
            <label>
              Amount (IDR)
              <input
                defaultValue={paymentModal.item?.amountNum ?? 3200000}
                min={10000}
                name="amountNum"
                required
                step={50000}
                type="number"
              />
            </label>
            <label>
              Method
              <select
                defaultValue={paymentModal.item?.method ?? "Card · Visa"}
                name="method"
              >
                <option value="Card · Visa">Card · Visa</option>
                <option value="Card · Mastercard">Card · Mastercard</option>
                <option value="Bank transfer">Bank transfer</option>
                <option value="QRIS">QRIS</option>
                <option value="Cash">Cash</option>
              </select>
            </label>
          </div>
          <label>
            Status
            <select
              defaultValue={paymentModal.item?.status ?? "Paid"}
              name="status"
            >
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>
          </label>
          <div className="dialog-actions">
            <button
              className="button button-quiet"
              onClick={() => setPaymentModal({ open: false, item: null })}
              type="button"
            >
              Cancel
            </button>
            <button className="button button-primary" type="submit">
              Save Payment
            </button>
          </div>
        </form>
      </DialogModal>

      {/* User Create/Edit Dialog */}
      <DialogModal
        labelledBy="admin-user-modal-title"
        onClose={() => setUserModal({ open: false, item: null })}
        open={userModal.open}
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">ADMIN CRUD · ACCOUNTS</p>
            <h1 id="admin-user-modal-title">
              {userModal.item
                ? `Edit ${userModal.item.email}`
                : "Create Staff / Admin Account"}
            </h1>
            <p>
              {userModal.item
                ? "Update role or set a new password (leave blank to keep current password)."
                : "Password must be at least 8 characters."}
            </p>
          </div>
          <button
            aria-label="Close"
            className="icon-button"
            onClick={() => setUserModal({ open: false, item: null })}
            type="button"
          >
            <Icon name="close" />
          </button>
        </div>
        <form
          className="reservation-form"
          key={userModal.item?.email ?? "new-user"}
          onSubmit={(e) => void saveUser(e)}
        >
          <label>
            Email address
            <input
              autoFocus
              defaultValue={userModal.item?.email ?? ""}
              name="email"
              readOnly={Boolean(userModal.item)}
              required
              type="email"
            />
          </label>
          <div className="form-grid">
            <label>
              Role
              <select
                defaultValue={userModal.item?.role ?? "staff"}
                name="role"
              >
                <option value="admin">Admin (Full CRUD)</option>
                <option value="manager">Manager (Read-Only)</option>
                <option value="staff">Staff (Front Desk)</option>
              </select>
            </label>
            <label>
              {userModal.item ? "New password (optional)" : "Password"}
              <input
                minLength={userModal.item ? undefined : 8}
                name="password"
                placeholder={userModal.item ? "Leave blank to keep" : "Min. 8 chars"}
                required={!userModal.item}
                type="password"
              />
            </label>
          </div>
          <div className="dialog-actions">
            <button
              className="button button-quiet"
              onClick={() => setUserModal({ open: false, item: null })}
              type="button"
            >
              Cancel
            </button>
            <button className="button button-primary" type="submit">
              Save Account
            </button>
          </div>
        </form>
      </DialogModal>

      {/* Delete Confirmation Dialog */}
      <DialogModal
        labelledBy="admin-confirm-delete-title"
        onClose={() => setConfirmDelete(null)}
        open={Boolean(confirmDelete)}
      >
        {confirmDelete && (
          <>
            <div className="dialog-heading">
              <div>
                <p className="eyebrow">CONFIRM DELETION</p>
                <h1 id="admin-confirm-delete-title">{confirmDelete.title}</h1>
                <p>{confirmDelete.detail}</p>
              </div>
              <button
                aria-label="Close"
                className="icon-button"
                onClick={() => setConfirmDelete(null)}
                type="button"
              >
                <Icon name="close" />
              </button>
            </div>
            <div className="dialog-actions">
              <button
                autoFocus
                className="button button-quiet"
                onClick={() => setConfirmDelete(null)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="button button-primary"
                disabled={deleting}
                onClick={() => void runDelete()}
                type="button"
              >
                {deleting ? "Deleting…" : "Confirm Delete"}
              </button>
            </div>
          </>
        )}
      </DialogModal>

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          <span className="toast-icon">
            <Icon name="check" size={16} />
          </span>
          <div className="toast-copy">
            <strong>{toast.title}</strong>
            <span>{toast.detail}</span>
          </div>
        </div>
      )}
    </div>
  );
}
