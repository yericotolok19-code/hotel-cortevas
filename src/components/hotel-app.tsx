"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { BookingShowcase } from "@/components/booking-showcase";
import { LandingPage } from "@/components/landing-page";
import {
  Dashboard,
  HotelSection,
  NewReservationDialog,
} from "@/components/hotel-pages";
import {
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
import { apiRequest } from "@/lib/api-client";

const opsNavigation: {
  label: Exclude<PageKey, "Book a Stay" | "Landing">;
  icon: string;
}[] = [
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

function loadOperationalData() {
  return Promise.all([
    apiRequest<Reservation[]>("/api/reservations"),
    apiRequest<RoomItem[]>("/api/rooms"),
    apiRequest<HousekeepingTask[]>("/api/housekeeping"),
    apiRequest<GuestProfile[]>("/api/guests"),
    apiRequest<PaymentRecord[]>("/api/payments"),
    apiRequest<ActivityItem[]>("/api/activities"),
    apiRequest<NotificationItem[]>("/api/notifications"),
  ]);
}

function Sidebar({
  activePage,
  activeProperty,
  staffEmail,
  reservationCount,
  onSelectProperty,
  onNavigate,
  onSignOut,
}: {
  activePage: PageKey;
  activeProperty: PropertyInfo;
  staffEmail: string;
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
          aria-current={activePage === "Landing" ? "page" : undefined}
          className={`nav-link ${activePage === "Landing" ? "active" : ""}`}
          onClick={() => onNavigate("Landing")}
          type="button"
        >
          <Icon name="star" size={17} />
          <span>Landing Page</span>
        </button>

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
            <strong>{staffEmail}</strong>
            <small>Authenticated staff</small>
          </span>
          <Icon name="logout" size={16} />
        </button>
      </div>
    </aside>
  );
}

export default function HotelApp() {
  const router = useRouter();
  const [activePage, setActivePage] = useState<PageKey>("Book a Stay");
  const [activeProperty, setActiveProperty] = useState<PropertyInfo>(
    properties[0],
  );
  const [search, setSearch] = useState("");
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [guests, setGuests] = useState<GuestProfile[]>([]);
  const [tasks, setTasks] = useState<HousekeepingTask[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [showNewReservation, setShowNewReservation] = useState(false);
  const [prefillRoom, setPrefillRoom] = useState<RoomItem | null>(null);
  const [prefillGuest, setPrefillGuest] = useState<GuestProfile | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [staffEmail, setStaffEmail] = useState("");
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState>(null);

  const searchInput = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refreshHotelData = useCallback(async () => {
    try {
      const [
        nextReservations,
        nextRooms,
        nextTasks,
        nextGuests,
        nextPayments,
        nextActivities,
        nextNotifications,
      ] =
        await loadOperationalData();
      setReservations(nextReservations);
      setRooms(nextRooms);
      setTasks(nextTasks);
      setGuests(nextGuests);
      setPayments(nextPayments);
      setActivities(nextActivities);
      setNotifications(nextNotifications);
      setDataError(null);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not load hotel data.";
      setDataError(message);
      throw error;
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{
      authenticated: boolean;
      email: string | null;
      role: "staff" | "manager" | "admin" | null;
    }>(
      "/api/auth/session",
    )
      .then((session) => {
        if (!active) return;
        if (session.role === "manager") {
          router.replace("/manager");
          return;
        }
        if (session.role === "admin") {
          router.replace("/admin");
          return;
        }
        setStaffEmail(session.email ?? "");
        setSignedIn(session.authenticated);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setDataError(
          error instanceof Error ? error.message : "Could not check the staff session.",
        );
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    loadOperationalData()
      .then(([
        nextReservations,
        nextRooms,
        nextTasks,
        nextGuests,
        nextPayments,
        nextActivities,
        nextNotifications,
      ]) => {
        if (!active) return;
        setReservations(nextReservations);
        setRooms(nextRooms);
        setTasks(nextTasks);
        setGuests(nextGuests);
        setPayments(nextPayments);
        setActivities(nextActivities);
        setNotifications(nextNotifications);
        setDataError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setDataError(
          error instanceof Error ? error.message : "Could not load hotel data.",
        );
      })
      .finally(() => {
        if (active) setDataLoading(false);
      });
    return () => {
      active = false;
    };
  }, [signedIn]);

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
    void apiRequest<ActivityItem>("/api/activities", {
      method: "POST",
      body: JSON.stringify({ initials, tone, actor, action, tag }),
    })
      .then((activity) =>
        setActivities((items) => [activity, ...items].slice(0, 100)),
      )
      .catch((error: unknown) =>
        showToast(
          "Activity could not be saved",
          error instanceof Error ? error.message : "Please try again.",
        ),
      );
  };

  const pushNotification = (title: string, detail: string) => {
    void apiRequest<NotificationItem>("/api/notifications", {
      method: "POST",
      body: JSON.stringify({ title, detail }),
    })
      .then((notification) =>
        setNotifications((items) => [notification, ...items].slice(0, 100)),
      )
      .catch((error: unknown) =>
        showToast(
          "Notification could not be saved",
          error instanceof Error ? error.message : "Please try again.",
        ),
      );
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

  const createReservation = async (reservation: Reservation) => {
    try {
      const created = await apiRequest<Reservation>("/api/reservations", {
        method: "POST",
        body: JSON.stringify(reservation),
      });
      await refreshHotelData();
      pushActivity(
        "RA",
        "wine",
        "Hotel Staff",
        `created reservation ${created.id} for ${created.guest} (Room ${created.room})`,
        "BOOKING",
      );
      pushNotification(
        "New reservation created",
        `${created.guest} · Room ${created.room} (${created.stay})`,
      );
      setShowNewReservation(false);
      setPrefillRoom(null);
      setPrefillGuest(null);
      showToast(
        `Reservation ${created.id} confirmed`,
        `${created.guest} assigned to Room ${created.room}.`,
        "View list",
        () => setActivePage("Reservations"),
      );
    } catch (error) {
      showToast(
        "Could not create reservation",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  const handleConfirmDirectBooking = async (payload: {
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
    try {
      const created = await apiRequest<Reservation>("/api/reservations", {
        method: "POST",
        body: JSON.stringify({
          guest: payload.guest,
          email: payload.email,
          phone: payload.phone,
          room: payload.roomNumber,
          checkIn: payload.checkIn,
          checkOut: payload.checkOut,
          guests: payload.guests,
          amountNum: payload.amountNum,
          arrival: "02:00 PM",
          source: "Direct booking",
          notes: payload.notes,
        }),
      });
      try {
        await apiRequest<PaymentRecord>("/api/payments", {
          method: "POST",
          body: JSON.stringify({
            guest: payload.guest,
            description: `Room ${payload.roomNumber} · ${created.nights} nights (Direct)`,
            amountNum: payload.amountNum,
            method: payload.paymentMethod,
            status: "Paid",
          }),
        });
      } catch (error) {
        await refreshHotelData();
        showToast(
          "Booking confirmed; payment record failed",
          error instanceof Error ? error.message : "The payment could not be saved.",
        );
        return;
      }
      await refreshHotelData();
      pushActivity(
        payload.guest
          .split(" ")
          .slice(0, 2)
          .map((p) => p[0])
          .join("")
          .toUpperCase(),
        "gold",
        payload.guest,
        `booked ${payload.roomType} (${payload.roomNumber}) via Direct Web`,
        "WEB BOOKING",
      );
      pushNotification(
        "New Direct Website Booking",
        `${payload.guest} booked Room ${payload.roomNumber} (${created.amount}).`,
      );
      showToast(
        `Booking ${created.id} Confirmed!`,
        `${payload.roomType} reserved for ${payload.guest}.`,
        "Open Reservations",
        () => setActivePage("Reservations"),
      );
    } catch (error) {
      showToast(
        "Could not confirm booking",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  const updateReservation = async (
    id: string,
    status: Reservation["status"],
  ) => {
    const target = reservations.find((reservation) => reservation.id === id);
    if (!target) return;
    try {
      await apiRequest(`/api/reservations/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await refreshHotelData();
      const messages: Record<Reservation["status"], [string, string]> = {
        Confirmed: [`Reservation ${id} confirmed`, "The reservation is active."],
        "Checked in": [
          `${target.guest} checked in`,
          `Room ${target.room} is now marked Occupied.`,
        ],
        "Checked out": [
          `${target.guest} checked out`,
          `Room ${target.room} queued for housekeeping.`,
        ],
        Cancelled: [
          `Reservation ${id} cancelled`,
          `Room ${target.room} availability was updated.`,
        ],
      };
      showToast(...messages[status]);
    } catch (error) {
      showToast(
        "Could not update reservation",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  const checkIn = (id: string) => updateReservation(id, "Checked in");
  const checkOut = (id: string) => updateReservation(id, "Checked out");
  const cancelReservation = (id: string) => updateReservation(id, "Cancelled");

  const cycleRoomStatus = async (number: string) => {
    const room = rooms.find((item) => item.number === number);
    if (!room) return;
    const nextStatus: Record<RoomItem["status"], RoomItem["status"]> = {
      Available: "Reserved",
      Reserved: "Occupied",
      Occupied: "Cleaning",
      Cleaning: "Available",
      Maintenance: "Available",
    };
    const status = nextStatus[room.status];
    try {
      await apiRequest(`/api/rooms/${encodeURIComponent(number)}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await refreshHotelData();
      pushActivity(
        "RA",
        "gold",
        "Hotel Staff",
        `updated Room ${number} status to ${status}`,
        "ROOM STATUS",
      );
      showToast(`Room ${number} updated`, `Status changed to ${status}.`);
    } catch (error) {
      showToast(
        "Could not update room",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  const toggleTask = async (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    const nextDone = !target.done;
    try {
      await apiRequest(`/api/housekeeping/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ done: nextDone }),
      });
      await refreshHotelData();
      if (nextDone) {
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
    } catch (error) {
      showToast(
        "Could not update housekeeping task",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  const unreadNotifs = notifications.filter((n) => n.unread).length;
  const activeReservationsCount = reservations.filter(
    (r) => r.status === "Confirmed" || r.status === "Checked in",
  ).length;

  const handleSignIn = async (email: string, password: string) => {
    const session = await apiRequest<{
      authenticated: boolean;
      email: string;
      role: "staff" | "manager" | "admin";
    }>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
    );
    if (session.role === "manager") {
      router.replace("/manager");
      return;
    }
    if (session.role === "admin") {
      router.replace("/admin");
      return;
    }
    setStaffEmail(session.email);
    setDataLoading(true);
    setDataError(null);
    setActivePage("Book a Stay");
    setSignedIn(true);
  };

  const handleSignOut = async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
      setSignedIn(false);
      setShowLogin(true);
      setStaffEmail("");
      setDataLoading(false);
      setDataError(null);
    } catch (error) {
      setDataError(
        error instanceof Error ? error.message : "Could not sign out.",
      );
    }
  };

  if (!authReady) {
    return (
      <main className="auth-loading" role="status">
        Checking staff session…
      </main>
    );
  }

  if (!signedIn) {
    if (!showLogin) {
      return (
        <LandingPage
          activeProperty={activeProperty}
          onNavigate={(page) => {
            setActivePage(page);
            setShowLogin(true);
          }}
          onOpenLogin={() => setShowLogin(true)}
          onSelectProperty={(property) => setActiveProperty(property)}
          onSignOut={() => setShowLogin(true)}
          signedIn={false}
        />
      );
    }

    return (
      <LoginPage
        initialError={dataError}
        onBackToLanding={() => setShowLogin(false)}
        onSignIn={handleSignIn}
      />
    );
  }

  if (dataLoading) {
    return (
      <main className="auth-loading" role="status">
        Loading hotel data…
      </main>
    );
  }

  if (activePage === "Landing") {
    return (
      <>
        <LandingPage
          activeProperty={activeProperty}
          onNavigate={setActivePage}
          onOpenLogin={() => void handleSignOut()}
          onSelectProperty={(property) => {
            setActiveProperty(property);
            showToast("Property switched", `Now viewing ${property.name}.`);
          }}
          onSignOut={() => void handleSignOut()}
          signedIn={true}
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
          </div>
        )}
      </>
    );
  }

  if (dataError) {
    return (
      <main className="auth-loading" role="alert">
        <section className="panel" style={{ maxWidth: 480, padding: 28 }}>
          <h1>Could not load hotel data</h1>
          <p>{dataError}</p>
          <div className="dialog-actions">
            <button
              className="button button-secondary"
              onClick={() => void handleSignOut()}
              type="button"
            >
              Sign out
            </button>
            <button
              className="button button-primary"
              onClick={() => {
                setDataLoading(true);
                refreshHotelData()
                  .catch(() => undefined)
                  .finally(() => setDataLoading(false));
              }}
              type="button"
            >
              Retry
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        activeProperty={activeProperty}
        staffEmail={staffEmail}
        onNavigate={(page) => {
          setActivePage(page);
          setNotifOpen(false);
        }}
        onSelectProperty={(prop) => {
          setActiveProperty(prop);
          showToast("Property switched", `Now viewing ${prop.name}.`);
        }}
        onSignOut={() => void handleSignOut()}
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
                        onClick={() => {
                          void apiRequest("/api/notifications", { method: "PATCH" })
                            .then(() =>
                              setNotifications((items) =>
                                items.map((notification) => ({
                                  ...notification,
                                  unread: false,
                                })),
                              ),
                            )
                            .catch((error: unknown) =>
                              showToast(
                                "Could not update notifications",
                                error instanceof Error
                                  ? error.message
                                  : "Please try again.",
                              ),
                            );
                        }}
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
              onAddGuest={async (guest) => {
                try {
                  const created = await apiRequest<GuestProfile>("/api/guests", {
                    method: "POST",
                    body: JSON.stringify(guest),
                  });
                  await refreshHotelData();
                  pushActivity(
                    "RA",
                    "gold",
                    "Rania Adinata",
                    `registered guest profile for ${created.name}`,
                    "GUEST CRM",
                  );
                  showToast("Guest added", `${created.name} saved to directory.`);
                } catch (error) {
                  showToast(
                    "Could not add guest",
                    error instanceof Error ? error.message : "Please try again.",
                  );
                  throw error;
                }
              }}
              onAddPayment={async (payment) => {
                try {
                  const created = await apiRequest<PaymentRecord>("/api/payments", {
                    method: "POST",
                    body: JSON.stringify(payment),
                  });
                  await refreshHotelData();
                  pushActivity(
                    "RA",
                    "green",
                    "Rania Adinata",
                    `recorded ${created.amount} from ${created.guest}`,
                    "PAYMENT",
                  );
                  showToast("Payment recorded", `${created.id} saved.`);
                } catch (error) {
                  showToast(
                    "Could not record payment",
                    error instanceof Error ? error.message : "Please try again.",
                  );
                  throw error;
                }
              }}
              onAddRoom={async (room) => {
                try {
                  await apiRequest<RoomItem>("/api/rooms", {
                    method: "POST",
                    body: JSON.stringify(room),
                  });
                  await refreshHotelData();
                  showToast(
                    `Suite ${room.number} added`,
                    `${room.name} is now available for booking.`,
                  );
                } catch (error) {
                  showToast(
                    "Could not add room",
                    error instanceof Error ? error.message : "Please try again.",
                  );
                }
              }}
              onAddTask={async (task) => {
                try {
                  const created = await apiRequest<HousekeepingTask>("/api/housekeeping", {
                    method: "POST",
                    body: JSON.stringify({
                      ...task,
                      id: undefined,
                    }),
                  });
                  await refreshHotelData();
                  showToast(
                    "Task dispatched",
                    `Room ${created.room} assigned to ${created.assigned}.`,
                  );
                } catch (error) {
                  showToast(
                    "Could not dispatch task",
                    error instanceof Error ? error.message : "Please try again.",
                  );
                }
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
              onMarkPaid={async (id) => {
                try {
                  await apiRequest(`/api/payments/${encodeURIComponent(id)}`, {
                    method: "PATCH",
                    body: JSON.stringify({ status: "Paid" }),
                  });
                  await refreshHotelData();
                  showToast("Payment settled", `${id} marked as Paid.`);
                } catch (error) {
                  showToast(
                    "Could not update payment",
                    error instanceof Error ? error.message : "Please try again.",
                  );
                }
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

function LoginPage({
  initialError,
  onBackToLanding,
  onSignIn,
}: {
  initialError: string | null;
  onBackToLanding: () => void;
  onSignIn: (email: string, password: string) => Promise<void>;
}) {
  const [showHelp, setShowHelp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
            setLoginError(null);
            setSubmitting(true);
            onSignIn(email, password)
              .catch((error: unknown) => {
                setLoginError(
                  error instanceof Error ? error.message : "Sign-in failed.",
                );
              })
              .finally(() => setSubmitting(false));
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
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@cortevas.com"
              required
              type="email"
              value={email}
            />
          </label>
          <label>
            Password
            <input
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
              type="password"
              value={password}
            />
          </label>
          <div className="login-options">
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
              Contact your system administrator to reset your staff password.
            </div>
          )}
          {(loginError ?? initialError) && (
            <p className="login-error" role="alert">
              {loginError ?? initialError}
            </p>
          )}
          <button
            className="button button-primary login-submit"
            disabled={submitting}
            type="submit"
          >
            {submitting ? "Signing in…" : "Sign in"} <Icon name="arrow" size={16} />
          </button>
          <p className="login-note">
            Staff access is managed through your local server configuration.
          </p>
          <button
            className="text-button"
            onClick={onBackToLanding}
            style={{ margin: "14px auto 0", display: "flex" }}
            type="button"
          >
            ← Back to Landing Page
          </button>
        </form>
        <p className="login-legal">
          <span>© 2026 Cortevas Hotel &amp; Residence</span>
          <span>Privacy · Terms</span>
        </p>
      </section>
    </main>
  );
}
