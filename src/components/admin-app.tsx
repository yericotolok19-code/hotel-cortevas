"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { DialogModal } from "@/components/dialog-modal";
import { HotelPulseOverview } from "@/components/hotel-overview";
import { NotificationsBell } from "@/components/notifications-popover";
import {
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

const roomTypePresets: Record<
  string,
  {
    photo: string;
    rateNum: number;
    size: string;
    bed: string;
    view: string;
    maxGuests: number;
  }
> = {
  "Deluxe Room": {
    photo: "/cortevas_room_deluxe_960x540.jpeg",
    rateNum: 3200000,
    size: "42 m²",
    bed: "King Bed",
    view: "Garden Wing",
    maxGuests: 2,
  },
  "Grand Deluxe": {
    photo: "/cortevas_room_deluxe_960x540.jpeg",
    rateNum: 4200000,
    size: "48 m²",
    bed: "King Bed",
    view: "City Skyline",
    maxGuests: 2,
  },
  "Junior Suite": {
    photo: "/cortevas_room_junior_suite_960x540.jpeg",
    rateNum: 5500000,
    size: "54 m²",
    bed: "King Bed",
    view: "Twilight City View",
    maxGuests: 3,
  },
  "Executive Suite": {
    photo: "/cortevas_room_executive_suite_960x540.jpeg",
    rateNum: 6300000,
    size: "68 m²",
    bed: "King + Lounge Parlor",
    view: "Corner Skyline",
    maxGuests: 3,
  },
  "Presidential Suite": {
    photo: "/cortevas_room_presidential_suite_960x540.jpeg",
    rateNum: 14000000,
    size: "120 m²",
    bed: "2 King Suites",
    view: "Private Pool Terrace",
    maxGuests: 4,
  },
};

const roomPhotoOptions = [
  { label: "Deluxe", src: "/cortevas_room_deluxe_960x540.jpeg" },
  { label: "Junior Suite", src: "/cortevas_room_junior_suite_960x540.jpeg" },
  { label: "Executive", src: "/cortevas_room_executive_suite_960x540.jpeg" },
  {
    label: "Presidential",
    src: "/cortevas_room_presidential_suite_960x540.jpeg",
  },
];

function AdminDialogHeader({
  icon,
  eyebrow,
  title,
  subtitle,
  titleId,
  danger = false,
  onClose,
}: {
  icon: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  titleId: string;
  danger?: boolean;
  onClose: () => void;
}) {
  return (
    <div className="dialog-heading">
      <div className="dialog-heading-lead">
        <span className={`dialog-icon-badge ${danger ? "is-danger" : ""}`}>
          <Icon name={icon} size={18} />
        </span>
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1 id={titleId}>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>
      <button
        aria-label="Close"
        className="dialog-close-btn"
        onClick={onClose}
        type="button"
      >
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}

function fetchAdminData() {
  return Promise.all([
    apiRequest<Reservation[]>("/api/reservations"),
    apiRequest<RoomItem[]>("/api/rooms"),
    apiRequest<GuestProfile[]>("/api/guests"),
    apiRequest<HousekeepingTask[]>("/api/housekeeping"),
    apiRequest<PaymentRecord[]>("/api/payments"),
    apiRequest<AdminUserAccount[]>("/api/admin/users"),
    apiRequest<ActivityItem[]>("/api/activities"),
    apiRequest<NotificationItem[]>("/api/notifications"),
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState>(null);

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [guests, setGuests] = useState<GuestProfile[]>([]);
  const [tasks, setTasks] = useState<HousekeepingTask[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [users, setUsers] = useState<AdminUserAccount[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const searchInput = useRef<HTMLInputElement>(null);

  const [confirmDelete, setConfirmDelete] = useState<ConfirmDeleteState>(null);
  const [deleting, setDeleting] = useState(false);

  // Modal states for Create / Edit
  const [resModal, setResModal] = useState<{ open: boolean; item: Reservation | null }>({ open: false, item: null });
  const [roomModal, setRoomModal] = useState<{ open: boolean; item: RoomItem | null }>({ open: false, item: null });
  const [roomTypeDraft, setRoomTypeDraft] = useState("Deluxe Room");
  const [roomPhotoDraft, setRoomPhotoDraft] = useState(
    roomTypePresets["Deluxe Room"].photo,
  );
  const [roomRateDraft, setRoomRateDraft] = useState(
    roomTypePresets["Deluxe Room"].rateNum,
  );
  const [roomSizeDraft, setRoomSizeDraft] = useState(
    roomTypePresets["Deluxe Room"].size,
  );
  const [roomBedDraft, setRoomBedDraft] = useState(
    roomTypePresets["Deluxe Room"].bed,
  );
  const [roomViewDraft, setRoomViewDraft] = useState(
    roomTypePresets["Deluxe Room"].view,
  );
  const [roomGuestsDraft, setRoomGuestsDraft] = useState(
    roomTypePresets["Deluxe Room"].maxGuests,
  );
  const [guestModal, setGuestModal] = useState<{ open: boolean; item: GuestProfile | null }>({ open: false, item: null });
  const [taskModal, setTaskModal] = useState<{ open: boolean; item: HousekeepingTask | null }>({ open: false, item: null });
  const [paymentModal, setPaymentModal] = useState<{ open: boolean; item: PaymentRecord | null }>({ open: false, item: null });
  const [userModal, setUserModal] = useState<{ open: boolean; item: AdminUserAccount | null }>({ open: false, item: null });

  const openRoomModal = (item: RoomItem | null) => {
    const type = item?.name ?? "Deluxe Room";
    const preset = roomTypePresets[type] ?? roomTypePresets["Deluxe Room"];
    setRoomTypeDraft(type);
    setRoomPhotoDraft(item?.photo || preset.photo);
    setRoomRateDraft(item?.rateNum ?? preset.rateNum);
    setRoomSizeDraft(item?.size ?? preset.size);
    setRoomBedDraft(item?.bed ?? preset.bed);
    setRoomViewDraft(item?.view ?? preset.view);
    setRoomGuestsDraft(item?.maxGuests ?? preset.maxGuests);
    setRoomModal({ open: true, item });
  };

  const handleRoomTypeChange = (nextType: string) => {
    setRoomTypeDraft(nextType);
    const preset = roomTypePresets[nextType];
    if (preset) {
      setRoomPhotoDraft(preset.photo);
      if (!roomModal.item) {
        setRoomRateDraft(preset.rateNum);
        setRoomSizeDraft(preset.size);
        setRoomBedDraft(preset.bed);
        setRoomViewDraft(preset.view);
        setRoomGuestsDraft(preset.maxGuests);
      }
    }
  };

  const notify = (title: string, detail: string) => {
    setToast({ title, detail });
    setTimeout(() => setToast(null), 4200);
  };

  const applyData = useCallback(
    ([
      resData,
      roomData,
      guestData,
      taskData,
      payData,
      userData,
      activityData,
      notifData,
    ]: Awaited<ReturnType<typeof fetchAdminData>>) => {
      setReservations(resData);
      setRooms(roomData);
      setGuests(guestData);
      setTasks(taskData);
      setPayments(payData);
      setUsers(userData);
      setActivities(activityData);
      setNotifications(notifData);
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

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.current?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const markOneNotificationRead = (id: string) => {
    const previous = notifications;
    setNotifications((items) =>
      items.map((item) => (item.id === id ? { ...item, unread: false } : item)),
    );
    void apiRequest("/api/notifications", {
      method: "PATCH",
      body: JSON.stringify({ id }),
    }).catch((err: unknown) => {
      setNotifications(previous);
      notify(
        "Could not update notification",
        err instanceof Error ? err.message : "Please try again.",
      );
    });
  };

  const markAllNotifications = () => {
    const previous = notifications;
    setNotifications((items) =>
      items.map((item) => ({ ...item, unread: false })),
    );
    void apiRequest("/api/notifications", { method: "PATCH" }).catch(
      (err: unknown) => {
        setNotifications(previous);
        notify(
          "Could not update notifications",
          err instanceof Error ? err.message : "Please try again.",
        );
      },
    );
  };

  const clearReadNotificationList = () => {
    const previous = notifications;
    setNotifications((items) => items.filter((item) => item.unread));
    void apiRequest("/api/notifications", { method: "DELETE" }).catch(
      (err: unknown) => {
        setNotifications(previous);
        notify(
          "Could not clear notifications",
          err instanceof Error ? err.message : "Please try again.",
        );
      },
    );
  };

  const signOut = async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("cortevas_skip_intro", "1");
      }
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
    const payload = {
      number: String(form.get("number")).trim(),
      floor: String(form.get("floor")).trim(),
      name: roomTypeDraft,
      rateNum: Number(roomRateDraft),
      size: roomSizeDraft.trim(),
      bed: roomBedDraft.trim(),
      view: roomViewDraft.trim(),
      maxGuests: Number(roomGuestsDraft),
      status: String(form.get("status")) as RoomStatus,
      photo:
        roomPhotoDraft ||
        roomTypePresets[roomTypeDraft]?.photo ||
        "/cortevas_room_deluxe_960x540.jpeg",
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

  return (
    <div className={`app-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      <aside className={`sidebar ${sidebarCollapsed ? "is-collapsed" : ""}`}>
        <div className="brand" title="Cortevas Admin Control">
          <Image
            alt=""
            className="brand-mark-image"
            height={40}
            src="/logo-hotell.jpeg"
            width={40}
          />
          <span className="brand-copy">
            <strong>CORTEVAS</strong>
            <small>ADMIN CONTROL</small>
          </span>
        </div>

        <p className="nav-caption">FULL CRUD CONSOLE</p>
        <nav className="primary-nav" aria-label="Admin navigation">
          {navItems.map((item) => (
            <button
              aria-current={section === item.key ? "page" : undefined}
              aria-label={item.label}
              className={`nav-link ${section === item.key ? "active" : ""}`}
              key={item.key}
              onClick={() => setSection(item.key)}
              title={item.label}
              type="button"
            >
              <Icon name={item.icon} />
              <span className="nav-label">{item.label}</span>
              {item.key === "Users" && (
                <span className="nav-count">{users.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            aria-expanded={!sidebarCollapsed}
            aria-label={sidebarCollapsed ? "Maximize sidebar" : "Minimize sidebar"}
            className="sidebar-collapse-btn"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            title={sidebarCollapsed ? "Maximize sidebar" : "Minimize sidebar"}
            type="button"
          >
            <Icon name="chevron" size={16} />
            <span className="nav-label">Minimize</span>
          </button>
          <button
            aria-label={`Sign out (${email})`}
            className="profile-button"
            onClick={() => void signOut()}
            title={`Sign out (${email})`}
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
            <strong>
              {navItems.find((i) => i.key === section)?.label ?? section}
            </strong>
            <span className="topbar-mode-pill">Full CRUD</span>
          </div>
          <div className="topbar-actions">
            <label className="search-box">
              <Icon name="search" size={16} />
              <input
                aria-label="Filter admin records"
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search records..."
                ref={searchInput}
                value={search}
              />
              {search ? (
                <button
                  aria-label="Clear search"
                  className="search-clear"
                  onClick={() => setSearch("")}
                  type="button"
                >
                  <Icon name="close" size={11} />
                </button>
              ) : (
                <kbd>⌘ K</kbd>
              )}
            </label>

            <NotificationsBell
              notifications={notifications}
              onClearRead={clearReadNotificationList}
              onMarkAllRead={markAllNotifications}
              onMarkOneRead={markOneNotificationRead}
            />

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
                <HotelPulseOverview
                  activities={activities}
                  eyebrow="ADMINISTRATOR CONSOLE"
                  footerSlot={
                    <section className="task-stats">
                      <article
                        className="panel metric-clickable"
                        onClick={() => setSection("Guests")}
                      >
                        <span>GUEST DIRECTORY</span>
                        <strong>{guests.length}</strong>
                        <small>Registered guest profiles</small>
                      </article>
                      <article
                        className="panel metric-clickable"
                        onClick={() => setSection("Users")}
                      >
                        <span>STAFF ACCOUNTS</span>
                        <strong>{users.length}</strong>
                        <small>Admin, Manager &amp; Staff roles</small>
                      </article>
                      <article className="panel">
                        <span>ACCESS LEVEL</span>
                        <strong>FULL CRUD</strong>
                        <small>Create · Read · Update · Delete</small>
                      </article>
                    </section>
                  }
                  headerAction={
                    <>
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
                    </>
                  }
                  onNavigateSection={(target) => setSection(target)}
                  payments={payments}
                  reservations={reservations}
                  rooms={rooms}
                  subtitle="A clear snapshot of hotel operations, guest stays, and system activity."
                  tasks={tasks}
                  title="Hotel & System Overview"
                />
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
                      onClick={() => openRoomModal(null)}
                      type="button"
                    >
                      <Icon name="plus" size={16} />
                      Add Room
                    </button>
                  </header>

                  <section className="room-grid">
                    {filteredRooms.map((room) => (
                      <article className="room-card" key={room.number}>
                        <div className="room-image">
                          <Image
                            alt={`${room.name} interior`}
                            className="room-photo"
                            fill
                            sizes="(max-width: 900px) 100vw, 33vw"
                            src={room.photo}
                          />
                          <span className="room-number">
                            Suite {room.number}
                          </span>
                          <StatusBadge value={room.status} />
                        </div>
                        <div className="room-info">
                          <div className="room-title">
                            <h2>{room.name}</h2>
                            <strong>
                              {room.rate}
                              <small>/night</small>
                            </strong>
                          </div>
                          <div className="room-details">
                            <span>
                              <Icon name="bed" size={14} />
                              {room.bed}
                            </span>
                            <span>
                              <Icon name="compass" size={14} />
                              {room.view}
                            </span>
                            <span>
                              <Icon name="users" size={14} />
                              {room.guests}
                            </span>
                            <span>
                              <Icon name="grid" size={14} />
                              {room.size}
                            </span>
                          </div>
                        </div>
                        <div className="room-card-footer">
                          <span className="room-amenities">
                            <Icon name="wifi" size={15} />
                            <Icon name="coffee" size={15} />
                            <span>{room.floor}</span>
                          </span>
                          <div className="room-card-actions">
                            <button
                              aria-label={`Edit Suite ${room.number}`}
                              className="room-action-edit"
                              onClick={() => openRoomModal(room)}
                              type="button"
                            >
                              <Icon name="edit" size={13} />
                              <span>Edit</span>
                            </button>
                            <button
                              aria-label={`Delete Suite ${room.number}`}
                              className="room-action-delete"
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
                              title={`Delete Suite ${room.number}`}
                              type="button"
                            >
                              <Icon name="trash" size={14} />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </section>

                  {filteredRooms.length === 0 && (
                    <div className="panel" style={{ padding: 36, textAlign: "center" }}>
                      <p className="heading-subtitle">No rooms match your filter.</p>
                    </div>
                  )}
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
        <AdminDialogHeader
          eyebrow="ADMIN CRUD · RESERVATIONS"
          icon="calendar"
          onClose={() => setResModal({ open: false, item: null })}
          subtitle="Changes sync directly with MySQL room availability."
          title={
            resModal.item ? `Edit ${resModal.item.id}` : "Create Reservation"
          }
          titleId="admin-res-modal-title"
        />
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
                placeholder="e.g. Raka Pradipta"
                required
              />
            </label>
            <label>
              Email
              <input
                defaultValue={resModal.item?.email ?? ""}
                name="email"
                placeholder="guest@email.com"
                required
                type="email"
              />
            </label>
          </div>
          <div className="form-grid">
            <label>
              Phone
              <input
                defaultValue={resModal.item?.phone ?? ""}
                name="phone"
                placeholder="+62 812-0000-0000"
              />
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
          <label className="dialog-toggle-card">
            <input
              defaultChecked={resModal.item?.vip ?? false}
              name="vip"
              type="checkbox"
            />
            <span>
              <strong>Mark as VIP stay</strong>
              <small>Prioritize welcome amenities &amp; concierge setup</small>
            </span>
          </label>
          <label>
            Notes
            <textarea
              defaultValue={resModal.item?.notes ?? ""}
              name="notes"
              placeholder="Special requests, high floor, airport pickup..."
            />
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
              <Icon name="check" size={15} />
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
        wide
      >
        <AdminDialogHeader
          eyebrow="ADMIN CRUD · SUITES"
          icon="bed"
          onClose={() => setRoomModal({ open: false, item: null })}
          subtitle="Pick a room type to automatically match its suite photo, or customize details."
          title={
            roomModal.item
              ? `Edit Suite ${roomModal.item.number}`
              : "Create Suite"
          }
          titleId="admin-room-modal-title"
        />
        <form
          className="reservation-form"
          key={roomModal.item?.number ?? "new-room"}
          onSubmit={(e) => void saveRoom(e)}
        >
          <div className="room-modal-media-box">
            <div className="room-modal-preview">
              <Image
                alt={`${roomTypeDraft} preview`}
                fill
                sizes="720px"
                src={roomPhotoDraft}
              />
              <span className="room-modal-preview-badge">
                <Icon name="sparkles" size={13} />
                {roomTypeDraft} · Auto-matched photo
              </span>
            </div>

            <div className="room-photo-thumbs" role="group" aria-label="Select room photo">
              {roomPhotoOptions.map((opt) => (
                <button
                  aria-pressed={roomPhotoDraft === opt.src}
                  className={`room-photo-thumb ${
                    roomPhotoDraft === opt.src ? "is-selected" : ""
                  }`}
                  key={opt.src}
                  onClick={() => setRoomPhotoDraft(opt.src)}
                  type="button"
                >
                  <Image
                    alt={opt.label}
                    fill
                    sizes="120px"
                    src={opt.src}
                  />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-grid">
            <label>
              Room type
              <select
                name="name"
                onChange={(e) => handleRoomTypeChange(e.target.value)}
                value={roomTypeDraft}
              >
                <option value="Deluxe Room">Deluxe Room</option>
                <option value="Grand Deluxe">Grand Deluxe</option>
                <option value="Junior Suite">Junior Suite</option>
                <option value="Executive Suite">Executive Suite</option>
                <option value="Presidential Suite">Presidential Suite</option>
              </select>
            </label>
            <label>
              Room number
              <input
                autoFocus={!roomModal.item}
                defaultValue={roomModal.item?.number ?? ""}
                name="number"
                placeholder="e.g. 502"
                readOnly={Boolean(roomModal.item)}
                required
              />
            </label>
          </div>
          <div className="form-grid">
            <label>
              Floor
              <input
                defaultValue={roomModal.item?.floor ?? "Floor 5"}
                name="floor"
                required
              />
            </label>
            <label>
              Rate (IDR)
              <input
                min={100000}
                name="rateNum"
                onChange={(e) => setRoomRateDraft(Number(e.target.value))}
                required
                step={50000}
                type="number"
                value={roomRateDraft}
              />
            </label>
          </div>
          <div className="form-grid">
            <label>
              Size
              <input
                name="size"
                onChange={(e) => setRoomSizeDraft(e.target.value)}
                required
                value={roomSizeDraft}
              />
            </label>
            <label>
              Bed
              <input
                name="bed"
                onChange={(e) => setRoomBedDraft(e.target.value)}
                required
                value={roomBedDraft}
              />
            </label>
          </div>
          <div className="form-grid">
            <label>
              View
              <input
                name="view"
                onChange={(e) => setRoomViewDraft(e.target.value)}
                required
                value={roomViewDraft}
              />
            </label>
            <label>
              Max guests
              <input
                max={10}
                min={1}
                name="maxGuests"
                onChange={(e) => setRoomGuestsDraft(Number(e.target.value))}
                required
                type="number"
                value={roomGuestsDraft}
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
              placeholder="Describe the suite ambience, layout, and signature comforts..."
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
              <Icon name="check" size={15} />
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
        <AdminDialogHeader
          eyebrow="ADMIN CRUD · GUEST CRM"
          icon="users"
          onClose={() => setGuestModal({ open: false, item: null })}
          subtitle="Manage guest profile details and loyalty tier."
          title={guestModal.item ? `Edit ${guestModal.item.name}` : "Create Guest"}
          titleId="admin-guest-modal-title"
        />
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
              placeholder="Full name"
              required
            />
          </label>
          <div className="form-grid">
            <label>
              Email
              <input
                defaultValue={guestModal.item?.email ?? ""}
                name="email"
                placeholder="guest@email.com"
                required
                type="email"
              />
            </label>
            <label>
              Phone
              <input
                defaultValue={guestModal.item?.phone ?? ""}
                name="phone"
                placeholder="+62 812-0000-0000"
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
              placeholder="Pillow preference, dietary notes, welcome drink..."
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
              <Icon name="check" size={15} />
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
        <AdminDialogHeader
          eyebrow="ADMIN CRUD · HOUSEKEEPING"
          icon="sparkles"
          onClose={() => setTaskModal({ open: false, item: null })}
          subtitle="Assign or modify room housekeeping tasks."
          title={taskModal.item ? `Edit ${taskModal.item.id}` : "Create Task"}
          titleId="admin-task-modal-title"
        />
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
              placeholder="e.g. Deep clean & fresh linen turndown"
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
          <label className="dialog-toggle-card">
            <input
              defaultChecked={taskModal.item?.done ?? false}
              name="done"
              type="checkbox"
            />
            <span>
              <strong>Completed (mark room ready)</strong>
              <small>Room status updates automatically when marked done</small>
            </span>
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
              <Icon name="check" size={15} />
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
        <AdminDialogHeader
          eyebrow="ADMIN CRUD · PAYMENTS"
          icon="card"
          onClose={() => setPaymentModal({ open: false, item: null })}
          subtitle="Manage folio billing records."
          title={
            paymentModal.item ? `Edit ${paymentModal.item.id}` : "Create Payment"
          }
          titleId="admin-payment-modal-title"
        />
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
              placeholder="Guest full name"
              required
            />
          </label>
          <label>
            Description
            <input
              defaultValue={paymentModal.item?.description ?? ""}
              name="description"
              placeholder="e.g. 3-night Executive Suite folio"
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
              <Icon name="check" size={15} />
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
        <AdminDialogHeader
          eyebrow="ADMIN CRUD · ACCOUNTS"
          icon="shield"
          onClose={() => setUserModal({ open: false, item: null })}
          subtitle={
            userModal.item
              ? "Update role or set a new password (leave blank to keep current password)."
              : "Password must be at least 8 characters."
          }
          title={
            userModal.item
              ? `Edit ${userModal.item.email}`
              : "Create Staff / Admin Account"
          }
          titleId="admin-user-modal-title"
        />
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
              placeholder="staff@cortevas.com"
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
              <Icon name="check" size={15} />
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
            <AdminDialogHeader
              danger
              eyebrow="CONFIRM DELETION"
              icon="trash"
              onClose={() => setConfirmDelete(null)}
              subtitle="This action permanently removes the record from MySQL."
              title={confirmDelete.title}
              titleId="admin-confirm-delete-title"
            />
            <div className="dialog-danger-note">{confirmDelete.detail}</div>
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
                className="button button-danger"
                disabled={deleting}
                onClick={() => void runDelete()}
                type="button"
              >
                <Icon name="trash" size={15} />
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
