"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Icon } from "@/components/icons";
import { BookingShowcase } from "@/components/booking-showcase";
import {
  Dashboard,
  HotelSection,
  NewReservationDialog,
} from "@/components/hotel-pages";
import {
  formatIDRFull,
  formatIDRShort,
  formatStayRange,
  initialActivities,
  initialGuests,
  initialNotifications,
  initialPayments,
  initialReservations,
  initialRooms,
  initialTasks,
  nextCode,
  properties,
  type ActivityItem,
  type GuestProfile,
  type HousekeepingTask,
  type NotificationItem,
  type PageKey,
  type PaymentRecord,
  type PropertyInfo,
  type Reservation,
  type RoomItem,
} from "@/components/hotel-data";

const opsNavigation: { label: Exclude<PageKey, "Book a Stay">; icon: string }[] = [
  { label: "Dashboard", icon: "grid" },
  { label: "Reservations", icon: "calendar" },
  { label: "Rooms", icon: "bed" },
  { label: "Guests", icon: "users" },
  { label: "Housekeeping", icon: "sparkles" },
  { label: "Payments", icon: "card" },
  { label: "Reports", icon: "chart" },
];

type ToastState = {
  title: string;
  detail: string;
  actionLabel?: string;
  onAction?: () => void;
} | null;

function Sidebar({
  activePage,
  activeProperty,
  reservationCount,
  onSelectProperty,
  onNavigate,
  onSignOut,
}: {
  activePage: PageKey;
  activeProperty: PropertyInfo;
  reservationCount: number;
  onSelectProperty: (property: PropertyInfo) => void;
  onNavigate: (page: PageKey) => void;
  onSignOut: () => void;
}) {
  const [propertyMenuOpen, setPropertyMenuOpen] = useState(false);

  return (
    <aside className="sidebar">
      <a
        className="brand"
        href="#top"
        onClick={(event) => {
          event.preventDefault();
          onNavigate("Book a Stay");
        }}
      >
        <span className="brand-mark">C</span>
        <span>
          <strong>CORTEVAS</strong>
          <small>HOTEL &amp; RESIDENCE</small>
        </span>
      </a>

      <div className="property-picker">
        <button
          aria-expanded={propertyMenuOpen}
          aria-haspopup="listbox"
          className="property-switch"
          onClick={() => setPropertyMenuOpen((open) => !open)}
          type="button"
        >
          <span className="property-dot" />
          <span>
            <small>PROPERTY</small>
            <strong>{activeProperty.name}</strong>
          </span>
          <Icon name="chevron" size={15} />
        </button>

        {propertyMenuOpen && (
          <div className="dropdown-menu" role="listbox" aria-label="Select property">
            {properties.map((prop) => (
              <button
                aria-selected={prop.id === activeProperty.id}
                className={`dropdown-item ${
                  prop.id === activeProperty.id ? "selected" : ""
                }`}
                key={prop.id}
                onClick={() => {
                  onSelectProperty(prop);
                  setPropertyMenuOpen(false);
                }}
                role="option"
                type="button"
              >
                <span>
                  <strong>{prop.name}</strong>
                  <small>{prop.location}</small>
                </span>
                {prop.id === activeProperty.id && <Icon name="check" size={15} />}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="nav-caption">GUEST EXPERIENCE</p>
      <nav className="primary-nav" aria-label="Main navigation">
        <button
          aria-current={activePage === "Book a Stay" ? "page" : undefined}
          className={`nav-link featured-nav ${
            activePage === "Book a Stay" ? "active" : ""
          }`}
          onClick={() => onNavigate("Book a Stay")}
          type="button"
        >
          <Icon name="compass" size={18} />
          <span>Book a Stay</span>
          <span className="nav-badge-gold">LIVE</span>
        </button>

        <p className="nav-caption nav-caption-spaced">HOTEL OPERATIONS</p>

        {opsNavigation.map((item) => (
          <button
            aria-current={activePage === item.label ? "page" : undefined}
            className={`nav-link ${activePage === item.label ? "active" : ""}`}
            key={item.label}
            onClick={() => onNavigate(item.label)}
            type="button"
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
            {item.label === "Reservations" && (
              <span className="nav-count">{reservationCount}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="shift-card">
          <span className="shift-indicator" />
          <span>
            <small>YOUR SHIFT · LIVE</small>
            <strong>Front Desk · Shift A</strong>
          </span>
        </div>
        <button
          className="profile-button"
          onClick={onSignOut}
          title="Sign out"
          type="button"
        >
          <Image
            alt="Rania Adinata"
            className="avatar"
            height={36}
            src="/cortevas_avatar_receptionist_256x256.jpeg"
            width={36}
          />
          <span className="profile-copy">
            <strong>Rania Adinata</strong>
            <small>Front Desk Lead</small>
          </span>
          <Icon name="logout" size={16} />
        </button>
      </div>
    </aside>
  );
}

export default function HotelApp() {
  const [activePage, setActivePage] = useState<PageKey>("Book a Stay");
  const [activeProperty, setActiveProperty] = useState<PropertyInfo>(
    properties[0],
  );
  const [search, setSearch] = useState("");
  const [reservations, setReservations] =
    useState<Reservation[]>(initialReservations);
  const [rooms, setRooms] = useState<RoomItem[]>(initialRooms);
  const [guests, setGuests] = useState<GuestProfile[]>(initialGuests);
  const [tasks, setTasks] = useState<HousekeepingTask[]>(initialTasks);
  const [payments, setPayments] = useState<PaymentRecord[]>(initialPayments);
  const [activities, setActivities] =
    useState<ActivityItem[]>(initialActivities);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);

  const [showNewReservation, setShowNewReservation] = useState(false);
  const [prefillRoom, setPrefillRoom] = useState<RoomItem | null>(null);
  const [prefillGuest, setPrefillGuest] = useState<GuestProfile | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(true);
  const [toast, setToast] = useState<ToastState>(null);

  const searchInput = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (
    title: string,
    detail: string,
    actionLabel?: string,
    onAction?: () => void,
  ) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ title, detail, actionLabel, onAction });
    toastTimer.current = setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  const pushActivity = (
    initials: string,
    tone: ActivityItem["tone"],
    actor: string,
    action: string,
    tag: string,
  ) => {
    setActivities((items) => [
      {
        id: nextCode("ACT", 10),
        initials,
        tone,
        actor,
        action,
        time: "Just now",
        tag,
      },
      ...items,
    ]);
  };

  const pushNotification = (title: string, detail: string) => {
    setNotifications((items) => [
      {
        id: nextCode("N", 10),
        title,
        detail,
        time: "Just now",
        unread: true,
      },
      ...items,
    ]);
  };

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

  const createReservation = (reservation: Reservation) => {
    setReservations((items) => [reservation, ...items]);
    setRooms((items) =>
      items.map((room) =>
        room.number === reservation.room
          ? { ...room, status: "Reserved" }
          : room,
      ),
    );
    pushActivity(
      "RA",
      "wine",
      "Rania Adinata",
      `created reservation ${reservation.id} for ${reservation.guest} (Room ${reservation.room})`,
      "BOOKING",
    );
    pushNotification(
      "New reservation created",
      `${reservation.guest} · Room ${reservation.room} (${reservation.stay})`,
    );
    setShowNewReservation(false);
    setPrefillRoom(null);
    setPrefillGuest(null);
    showToast(
      `Reservation ${reservation.id} confirmed`,
      `${reservation.guest} assigned to Room ${reservation.room}.`,
      "View list",
      () => setActivePage("Reservations"),
    );
  };

  const handleConfirmDirectBooking = (payload: {
    guest: string;
    email: string;
    phone: string;
    roomNumber: string;
    roomType: string;
    checkIn: string;
    checkOut: string;
    guests: number;
    amountNum: number;
    notes: string;
    paymentMethod: "Card · Visa" | "Bank transfer" | "QRIS";
  }) => {
    const id = nextCode("CV", 2900);
    const { stay, nights } = formatStayRange(payload.checkIn, payload.checkOut);
    const newRes: Reservation = {
      id,
      guest: payload.guest,
      email: payload.email,
      phone: payload.phone,
      room: payload.roomNumber,
      type: payload.roomType,
      checkIn: payload.checkIn,
      checkOut: payload.checkOut,
      stay,
      nights,
      guests: payload.guests,
      amountNum: payload.amountNum,
      amount: formatIDRShort(payload.amountNum),
      status: "Confirmed",
      arrival: "02:00 PM",
      source: "Direct booking",
      notes: payload.notes,
    };

    setReservations((items) => [newRes, ...items]);
    setRooms((items) =>
      items.map((room) =>
        room.number === payload.roomNumber
          ? { ...room, status: "Reserved" }
          : room,
      ),
    );
    setPayments((items) => [
      {
        id: nextCode("TX", 9200),
        guest: payload.guest,
        description: `Room ${payload.roomNumber} · ${nights} nights (Direct)`,
        amountNum: payload.amountNum,
        amount: formatIDRFull(payload.amountNum),
        method: payload.paymentMethod,
        status: "Paid",
        timestamp: "Dec 3, 2026 · Just now",
      },
      ...items,
    ]);
    pushActivity(
      payload.guest
        .split(" ")
        .slice(0, 2)
        .map((p) => p[0])
        .join("")
        .toUpperCase(),
      "gold",
      payload.guest,
      `booked ${payload.roomType} (${payload.roomNumber}) for ${nights} nights via Direct Web`,
      "WEB BOOKING",
    );
    pushNotification(
      "New Direct Website Booking",
      `${payload.guest} booked Room ${payload.roomNumber} (${formatIDRShort(payload.amountNum)}).`,
    );
    showToast(
      `Booking ${id} Confirmed!`,
      `${payload.roomType} reserved for ${payload.guest}.`,
      "Open Reservations",
      () => setActivePage("Reservations"),
    );
  };

  const checkIn = (id: string) => {
    const target = reservations.find((r) => r.id === id);
    if (!target) return;
    setReservations((items) =>
      items.map((item) =>
        item.id === id ? { ...item, status: "Checked in" } : item,
      ),
    );
    setRooms((items) =>
      items.map((room) =>
        room.number === target.room ? { ...room, status: "Occupied" } : room,
      ),
    );
    pushActivity(
      "RA",
      "wine",
      "Rania Adinata",
      `checked in ${target.guest} to Room ${target.room}`,
      "CHECK-IN",
    );
    showToast(
      `${target.guest} checked in`,
      `Room ${target.room} is now marked Occupied.`,
    );
  };

  const checkOut = (id: string) => {
    const target = reservations.find((r) => r.id === id);
    if (!target) return;
    setReservations((items) =>
      items.map((item) =>
        item.id === id ? { ...item, status: "Checked out" } : item,
      ),
    );
    setRooms((items) =>
      items.map((room) =>
        room.number === target.room ? { ...room, status: "Cleaning" } : room,
      ),
    );
    pushActivity(
      "RA",
      "green",
      "Rania Adinata",
      `completed check-out for ${target.guest} from Room ${target.room}`,
      "CHECK-OUT",
    );
    showToast(
      `${target.guest} checked out`,
      `Room ${target.room} queued for housekeeping.`,
    );
  };

  const cancelReservation = (id: string) => {
    const target = reservations.find((r) => r.id === id);
    if (!target) return;
    setReservations((items) =>
      items.map((item) =>
        item.id === id ? { ...item, status: "Cancelled" } : item,
      ),
    );
    setRooms((items) =>
      items.map((room) =>
        room.number === target.room ? { ...room, status: "Available" } : room,
      ),
    );
    pushActivity(
      "RA",
      "gold",
      "Rania Adinata",
      `cancelled reservation ${target.id} for ${target.guest}`,
      "CANCELLED",
    );
    showToast(
      `Reservation ${target.id} cancelled`,
      `Room ${target.room} is now Available again.`,
    );
  };

  const cycleRoomStatus = (number: string) => {
    let nextLabel = "";
    setRooms((items) =>
      items.map((room) => {
        if (room.number !== number) return room;
        const nextStatus: Record<string, RoomItem["status"]> = {
          Available: "Reserved",
          Reserved: "Occupied",
          Occupied: "Cleaning",
          Cleaning: "Available",
          Maintenance: "Available",
        };
        nextLabel = nextStatus[room.status] ?? room.status;
        return { ...room, status: nextLabel as RoomItem["status"] };
      }),
    );
    pushActivity(
      "RA",
      "gold",
      "Rania Adinata",
      `updated Room ${number} status to ${nextLabel}`,
      "ROOM STATUS",
    );
    showToast(`Room ${number} updated`, `Status changed to ${nextLabel}.`);
  };

  const toggleTask = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    const nextDone = !target.done;
    setTasks((items) =>
      items.map((task) => (task.id === id ? { ...task, done: nextDone } : task)),
    );
    if (nextDone) {
      setRooms((items) =>
        items.map((room) =>
          room.number === target.room &&
          (room.status === "Cleaning" || room.status === "Maintenance")
            ? { ...room, status: "Available" }
            : room,
        ),
      );
      pushActivity(
        "HK",
        "green",
        target.assigned,
        `marked Room ${target.room} guest-ready`,
        "HOUSEKEEPING",
      );
      showToast(
        `Room ${target.room} ready`,
        `Task completed by ${target.assigned}.`,
      );
    }
  };

  const unreadNotifs = notifications.filter((n) => n.unread).length;
  const activeReservationsCount = reservations.filter(
    (r) => r.status === "Confirmed" || r.status === "Checked in",
  ).length;

  if (!signedIn) {
    return (
      <LoginPage
        onSignIn={() => {
          setActivePage("Book a Stay");
          setSignedIn(true);
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        activeProperty={activeProperty}
        onNavigate={(page) => {
          setActivePage(page);
          setNotifOpen(false);
        }}
        onSelectProperty={(prop) => {
          setActiveProperty(prop);
          showToast("Property switched", `Now viewing ${prop.name}.`);
        }}
        onSignOut={() => {
          setSignedIn(false);
        }}
        reservationCount={activeReservationsCount}
      />

      <main className="main-content">
        <div className="topbar">
          <div className="breadcrumbs">
            <span>{activeProperty.name}</span>
            <Icon name="chevron" size={14} />
            <strong>{activePage}</strong>
            <span className="topbar-mode-pill">
              {activePage === "Book a Stay" ? "Guest Portal" : "Operations"}
            </span>
          </div>

          <div className="topbar-actions">
            <label className="search-box">
              <Icon name="search" size={16} />
              <input
                aria-label="Search reservations, rooms, guests"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search suites, guests..."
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

            {activePage !== "Book a Stay" && (
              <button
                className="topbar-quick-book"
                onClick={() => setActivePage("Book a Stay")}
                type="button"
              >
                <Icon name="compass" size={14} />
                Book a Stay
              </button>
            )}

            <div className="notification-wrapper">
              <button
                aria-expanded={notifOpen}
                aria-label="Notifications"
                className="icon-button"
                onClick={() => setNotifOpen((open) => !open)}
                type="button"
              >
                <Icon name="bell" size={18} />
                {unreadNotifs > 0 && (
                  <span className="notification-badge">{unreadNotifs}</span>
                )}
              </button>

              {notifOpen && (
                <div className="notifications-popover" role="region" aria-label="Notifications">
                  <div className="notifications-header">
                    <strong>Notifications</strong>
                    <button
                      className="text-button"
                      onClick={() =>
                        setNotifications((items) =>
                          items.map((n) => ({ ...n, unread: false })),
                        )
                      }
                      type="button"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="notifications-list">
                    {notifications.map((n) => (
                      <div
                        className={`notification-item ${n.unread ? "unread" : ""}`}
                        key={n.id}
                      >
                        <span className="notification-dot" />
                        <div>
                          <p>
                            <strong>{n.title}</strong> — {n.detail}
                          </p>
                          <small>{n.time}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <span className="topbar-divider" />
            <span className="topbar-date">THU, DEC 03</span>
          </div>
        </div>

        <div className="page-content">
          {activePage === "Book a Stay" ? (
            <BookingShowcase
              onConfirmBooking={handleConfirmDirectBooking}
              property={activeProperty}
              rooms={rooms}
              search={search}
            />
          ) : activePage === "Dashboard" ? (
            <Dashboard
              activities={activities}
              onCheckIn={checkIn}
              onNavigate={setActivePage}
              onNewReservation={() => {
                setPrefillRoom(null);
                setPrefillGuest(null);
                setShowNewReservation(true);
              }}
              onOpenBooking={() => setActivePage("Book a Stay")}
              payments={payments}
              property={activeProperty}
              reservations={reservations}
              rooms={rooms}
              tasks={tasks}
            />
          ) : (
            <HotelSection
              guests={guests}
              onAddGuest={(guest) => {
                setGuests((items) => [guest, ...items]);
                pushActivity(
                  "RA",
                  "gold",
                  "Rania Adinata",
                  `registered guest profile for ${guest.name}`,
                  "GUEST CRM",
                );
                showToast("Guest added", `${guest.name} saved to directory.`);
              }}
              onAddPayment={(payment) => {
                setPayments((items) => [payment, ...items]);
                pushActivity(
                  "RA",
                  "green",
                  "Rania Adinata",
                  `recorded ${payment.amount} from ${payment.guest}`,
                  "PAYMENT",
                );
                showToast("Payment recorded", `${payment.id} saved.`);
              }}
              onAddRoom={(room) => {
                setRooms((items) => [room, ...items]);
                showToast(
                  `Suite ${room.number} added`,
                  `${room.name} is now available for booking.`,
                );
              }}
              onAddTask={(task) => {
                setTasks((items) => [task, ...items]);
                showToast(
                  `Task dispatched`,
                  `Room ${task.room} assigned to ${task.assigned}.`,
                );
              }}
              onAssignGuestToRoom={(room) => {
                setPrefillRoom(room);
                setPrefillGuest(null);
                setShowNewReservation(true);
              }}
              onBookForGuest={(guest) => {
                setPrefillGuest(guest);
                setPrefillRoom(null);
                setShowNewReservation(true);
              }}
              onCancelReservation={cancelReservation}
              onCheckIn={checkIn}
              onCheckOut={checkOut}
              onCycleRoomStatus={cycleRoomStatus}
              onMarkPaid={(id) => {
                setPayments((items) =>
                  items.map((p) =>
                    p.id === id ? { ...p, status: "Paid" } : p,
                  ),
                );
                showToast("Payment settled", `${id} marked as Paid.`);
              }}
              onNewReservation={() => {
                setPrefillRoom(null);
                setPrefillGuest(null);
                setShowNewReservation(true);
              }}
              onNotify={(title, detail) => showToast(title, detail)}
              onToggleTask={toggleTask}
              page={activePage}
              payments={payments}
              property={activeProperty}
              reservations={reservations}
              rooms={rooms}
              search={search}
              tasks={tasks}
            />
          )}

          <footer className="page-footer">
            <span>© 2026 Cortevas Hotel &amp; Residence · {activeProperty.name}</span>
            <span>Thoughtful Indonesian Hospitality</span>
          </footer>
        </div>
      </main>

      <NewReservationDialog
        key={`${prefillRoom?.number ?? "none"}-${prefillGuest?.id ?? "none"}-${showNewReservation}`}
        onClose={() => {
          setShowNewReservation(false);
          setPrefillRoom(null);
          setPrefillGuest(null);
        }}
        onCreate={createReservation}
        open={showNewReservation}
        prefillGuest={prefillGuest}
        prefillRoom={prefillRoom}
        rooms={rooms}
      />

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          <span className="toast-icon">
            <Icon name="check" size={16} />
          </span>
          <div className="toast-copy">
            <strong>{toast.title}</strong>
            <span>{toast.detail}</span>
          </div>
          {toast.actionLabel && toast.onAction && (
            <button
              className="toast-action"
              onClick={() => {
                toast.onAction?.();
                setToast(null);
              }}
              type="button"
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function LoginPage({ onSignIn }: { onSignIn: () => void }) {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <main className="login-screen">
      <section className="login-visual">
        <a className="brand login-brand" href="#top" onClick={(e) => e.preventDefault()}>
          <span className="brand-mark">C</span>
          <span>
            <strong>CORTEVAS</strong>
            <small>HOTEL &amp; RESIDENCE</small>
          </span>
        </a>
        <div className="login-copy">
          <p className="eyebrow">A PLACE TO BELONG</p>
          <h1>
            Hospitality,
            <br />
            with heart.
          </h1>
          <p>
            Every memorable stay begins with a warm, unhurried welcome and
            thoughtful attention to detail.
          </p>
        </div>
        <div className="login-location">
          <span>JAKARTA · UBUD · SEMINYAK</span>
          <span>6° 12&apos; S · 106° 49&apos; E</span>
        </div>
      </section>

      <section className="login-form-side">
        <form
          className="login-form"
          onSubmit={(event) => {
            event.preventDefault();
            onSignIn();
          }}
        >
          <p className="eyebrow">WELCOME BACK</p>
          <h2>Good to see you.</h2>
          <p className="login-subtitle">
            Sign in to your Cortevas booking &amp; front-desk workspace.
          </p>
          <label>
            Email address
            <input
              autoComplete="username"
              defaultValue="rania.adinata@cortevas.com"
              placeholder="you@cortevas.com"
              required
              type="email"
            />
          </label>
          <label>
            Password
            <input
              autoComplete="current-password"
              defaultValue="cortevas2026"
              placeholder="Enter your password"
              required
              type="password"
            />
          </label>
          <div className="login-options">
            <label className="remember-option">
              <input defaultChecked type="checkbox" />
              Remember me
            </label>
            <button
              className="login-help-btn"
              onClick={() => setShowHelp((prev) => !prev)}
              type="button"
            >
              Forgot password?
            </button>
          </div>
          {showHelp && (
            <div className="login-help-banner">
              Demo workspace is unlocked — click <strong>Sign in</strong> below
              with the pre-filled staff credentials.
            </div>
          )}
          <button className="button button-primary login-submit" type="submit">
            Sign in <Icon name="arrow" size={16} />
          </button>
          <p className="login-note">
            Prototype access · enter any email and password
          </p>
        </form>
        <p className="login-legal">
          <span>© 2026 Cortevas Hotel &amp; Residence</span>
          <span>Privacy · Terms</span>
        </p>
      </section>
    </main>
  );
}
