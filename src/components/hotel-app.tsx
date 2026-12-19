"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { BookingShowcase } from "@/components/booking-showcase";
import { CursorLamp } from "@/components/cursor-lamp";
import { LandingPage } from "@/components/landing-page";
import { NotificationsBell } from "@/components/notifications-popover";
import {
  PageTransitionCurtain,
  WebOpeningIntro,
  usePageTransition,
} from "@/components/page-transition";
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
  collapsed,
  staffEmail,
  reservationCount,
  onNavigate,
  onToggleCollapse,
  onSignOut,
}: {
  activePage: PageKey;
  collapsed: boolean;
  staffEmail: string;
  reservationCount: number;
  onNavigate: (page: PageKey) => void;
  onToggleCollapse: () => void;
  onSignOut: () => void;
}) {
  return (
    <aside className={`sidebar ${collapsed ? "is-collapsed" : ""}`}>
      <a
        className="brand"
        href="#top"
        onClick={(event) => {
          event.preventDefault();
          onNavigate("Book a Stay");
        }}
        title="Cortevas Hotel & Residence"
      >
        <Image
          alt=""
          className="brand-mark-image"
          height={40}
          src="/logo-hotell.jpeg"
          width={40}
        />
        <span className="brand-copy">
          <strong>CORTEVAS</strong>
          <small>HOTEL &amp; RESIDENCE</small>
        </span>
      </a>

      <p className="nav-caption">GUEST EXPERIENCE</p>
      <nav className="primary-nav" aria-label="Main navigation">
        <button
          aria-current={activePage === "Landing" ? "page" : undefined}
          aria-label="Landing Page"
          className={`nav-link ${activePage === "Landing" ? "active" : ""}`}
          onClick={() => onNavigate("Landing")}
          title="Landing Page"
          type="button"
        >
          <Icon name="star" size={17} />
          <span className="nav-label">Landing Page</span>
        </button>

        <button
          aria-current={activePage === "Book a Stay" ? "page" : undefined}
          aria-label="Book a Stay"
          className={`nav-link featured-nav ${
            activePage === "Book a Stay" ? "active" : ""
          }`}
          onClick={() => onNavigate("Book a Stay")}
          title="Book a Stay"
          type="button"
        >
          <Icon name="compass" size={18} />
          <span className="nav-label">Book a Stay</span>
          <span className="nav-badge-gold">LIVE</span>
        </button>

        <p className="nav-caption nav-caption-spaced">HOTEL OPERATIONS</p>

        {opsNavigation.map((item) => (
          <button
            aria-current={activePage === item.label ? "page" : undefined}
            aria-label={item.label}
            className={`nav-link ${activePage === item.label ? "active" : ""}`}
            key={item.label}
            onClick={() => onNavigate(item.label)}
            title={item.label}
            type="button"
          >
            <Icon name={item.icon} />
            <span className="nav-label">{item.label}</span>
            {item.label === "Reservations" && (
              <span className="nav-count">{reservationCount}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <button
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Maximize sidebar" : "Minimize sidebar"}
          className="sidebar-collapse-btn"
          onClick={onToggleCollapse}
          title={collapsed ? "Maximize sidebar" : "Minimize sidebar"}
          type="button"
        >
          <Icon name="chevron" size={16} />
          <span className="nav-label">Minimize</span>
        </button>
        <button
          aria-label={`Sign out (${staffEmail})`}
          className="profile-button"
          onClick={onSignOut}
          title={`Sign out (${staffEmail})`}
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
  const activeProperty = properties[0];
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
  const [signedIn, setSignedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [staffEmail, setStaffEmail] = useState("");
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const { phase, label, runTransition, resetTransition } = usePageTransition();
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

  const activeReservationsCount = reservations.filter(
    (r) => r.status === "Confirmed" || r.status === "Checked in",
  ).length;

  const markOneNotificationRead = (id: string) => {
    const previous = notifications;
    setNotifications((items) =>
      items.map((item) => (item.id === id ? { ...item, unread: false } : item)),
    );
    void apiRequest("/api/notifications", {
      method: "PATCH",
      body: JSON.stringify({ id }),
    }).catch((error: unknown) => {
      setNotifications(previous);
      showToast(
        "Could not update notification",
        error instanceof Error ? error.message : "Please try again.",
      );
    });
  };

  const markAllNotifications = () => {
    const previous = notifications;
    setNotifications((items) =>
      items.map((notification) => ({ ...notification, unread: false })),
    );
    void apiRequest("/api/notifications", { method: "PATCH" }).catch(
      (error: unknown) => {
        setNotifications(previous);
        showToast(
          "Could not update notifications",
          error instanceof Error ? error.message : "Please try again.",
        );
      },
    );
  };

  const clearReadNotificationList = () => {
    const previous = notifications;
    setNotifications((items) => items.filter((item) => item.unread));
    void apiRequest("/api/notifications", { method: "DELETE" }).catch(
      (error: unknown) => {
        setNotifications(previous);
        showToast(
          "Could not clear notifications",
          error instanceof Error ? error.message : "Please try again.",
        );
      },
    );
  };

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
      runTransition("MANAGER SUITE", () => router.replace("/manager"));
      return;
    }
    if (session.role === "admin") {
      runTransition("ADMIN SUITE", () => router.replace("/admin"));
      return;
    }
    runTransition("BOOK A STAY", () => {
      setStaffEmail(session.email);
      setDataLoading(true);
      setDataError(null);
      setActivePage("Book a Stay");
      setSignedIn(true);
    });
  };

  const handleSignOut = async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
      resetTransition();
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

  const navigateToPage = (page: PageKey) => {
    if (page === activePage && signedIn && !showLogin) {
      return;
    }
    const isPortalTransition = activePage === "Landing" || page === "Landing";
    if (isPortalTransition) {
      runTransition(
        page === "Landing" ? "HOTEL & RESIDENCE" : page.toUpperCase(),
        () => {
          setActivePage(page);
        },
      );
      return;
    }
    setActivePage(page);
  };

  let viewContent: React.ReactNode;

  if (!authReady) {
    viewContent = (
      <main className="auth-loading" role="status">
        Checking staff session…
      </main>
    );
  } else if (!signedIn) {
    if (!showLogin) {
      viewContent = (
        <LandingPage
          activeProperty={activeProperty}
          onNavigate={(page) => {
            setActivePage(page);
            setShowLogin(true);
          }}
          onOpenLogin={() => setShowLogin(true)}
          onSignOut={() => setShowLogin(true)}
          signedIn={false}
        />
      );
    } else {
      viewContent = (
        <LoginPage
          initialError={dataError}
          onBackToLanding={() =>
            runTransition("CORTEVAS", () => setShowLogin(false))
          }
          onSignIn={handleSignIn}
        />
      );
    }
  } else if (dataLoading) {
    viewContent = (
      <main className="auth-loading" role="status">
        Loading hotel data…
      </main>
    );
  } else if (activePage === "Landing") {
    viewContent = (
      <>
        <LandingPage
          activeProperty={activeProperty}
          onNavigate={navigateToPage}
          onOpenLogin={() => void handleSignOut()}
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
  } else if (dataError) {
    viewContent = (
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
  } else {
    viewContent = (
      <div
        className={`app-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}
      >
        <Sidebar
          activePage={activePage}
          collapsed={sidebarCollapsed}
          staffEmail={staffEmail}
          onNavigate={navigateToPage}
          onSignOut={() => void handleSignOut()}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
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
                onClick={() => navigateToPage("Book a Stay")}
                type="button"
              >
                <Icon name="compass" size={14} />
                Book a Stay
              </button>
            )}

            <NotificationsBell
              notifications={notifications}
              onClearRead={clearReadNotificationList}
              onMarkAllRead={markAllNotifications}
              onMarkOneRead={markOneNotificationRead}
            />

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
              onNavigate={navigateToPage}
              onNewReservation={() => {
                setPrefillRoom(null);
                setPrefillGuest(null);
                setShowNewReservation(true);
              }}
              onOpenBooking={() => navigateToPage("Book a Stay")}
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

  return (
    <>
      {viewContent}
      {(!signedIn || activePage === "Landing") && <CursorLamp />}
      {!signedIn && !showLogin && <WebOpeningIntro />}
      <PageTransitionCurtain label={label} phase={phase} />
    </>
  );
}

const loginSubtitles = [
  "Sign in to your front-desk workspace.",
  "Manage suites, guests & reservations.",
];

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
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [typedText, setTypedText] = useState("");
  const [inputsUnlocked, setInputsUnlocked] = useState(false);

  useEffect(() => {
    const unlockTimer = window.setTimeout(() => {
      setInputsUnlocked(true);
    }, 120);
    return () => window.clearTimeout(unlockTimer);
  }, []);

  useEffect(() => {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let timerId = 0;
    if (reducedMotion) {
      timerId = window.setTimeout(() => {
        setTypedText(loginSubtitles[0]);
      }, 0);
      return () => window.clearTimeout(timerId);
    }

    let phraseIdx = 0;
    let charIdx = 0;
    let deleting = false;

    const tick = () => {
      const target = loginSubtitles[phraseIdx];
      if (!deleting) {
        charIdx += 1;
        setTypedText(target.slice(0, charIdx));
        if (charIdx >= target.length) {
          deleting = true;
          timerId = window.setTimeout(tick, 2800);
          return;
        }
        timerId = window.setTimeout(tick, 42);
      } else {
        charIdx -= 1;
        setTypedText(target.slice(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % loginSubtitles.length;
          timerId = window.setTimeout(tick, 340);
          return;
        }
        timerId = window.setTimeout(tick, 24);
      }
    };

    timerId = window.setTimeout(tick, 420);
    return () => window.clearTimeout(timerId);
  }, []);

  return (
    <main className="login-screen">
      <div className="login-backdrop" aria-hidden="true">
        <Image
          alt=""
          fill
          priority
          sizes="100vw"
          src="/cortevas_login_lobby_800x1072.jpeg"
        />
      </div>
      <div className="login-scrim" aria-hidden="true" />

      <div className="login-center">
        <button
          aria-label="Back to landing page"
          className="login-hero-brand"
          onClick={onBackToLanding}
          title="Back to Landing Page"
          type="button"
        >
          <span
            className="login-reveal"
            style={{ "--stagger": 0 } as React.CSSProperties}
          >
            <Image
              alt="Cortevas Hotel & Residence"
              className="login-hero-brand-logo"
              height={112}
              priority
              src="/logo-hotell.jpeg"
              width={112}
            />
          </span>
          <span
            className="login-reveal"
            style={{ "--stagger": 1 } as React.CSSProperties}
          >
            <strong>CORTEVAS</strong>
            <small>HOTEL &amp; RESIDENCE</small>
          </span>
        </button>

        <form
          className="login-form login-reveal"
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
          style={{ "--stagger": 2 } as React.CSSProperties}
        >
          <div
            className="login-reveal"
            style={{ "--stagger": 3 } as React.CSSProperties}
          >
            <h1>Welcome back</h1>
            <p className="login-subtitle" aria-live="polite">
              <span>{typedText}</span>
              <span className="login-typing-caret" aria-hidden="true" />
            </p>
          </div>

          <div
            className="login-field login-reveal"
            style={{ "--stagger": 4 } as React.CSSProperties}
          >
            <label className="sr-only" htmlFor="login-email">
              Email address
            </label>
            <div className="login-input-wrap">
              <span className="login-input-icon" aria-hidden="true">
                <Icon name="mail" size={17} />
              </span>
              <input
                autoComplete="username"
                id="login-email"
                onChange={(event) => setEmail(event.target.value)}
                onFocus={() => setInputsUnlocked(true)}
                onPointerDown={() => setInputsUnlocked(true)}
                placeholder="Email address"
                readOnly={!inputsUnlocked}
                required
                type="email"
                value={email}
              />
            </div>
          </div>

          <div
            className="login-field login-reveal"
            style={{ "--stagger": 5 } as React.CSSProperties}
          >
            <label className="sr-only" htmlFor="login-password">
              Password
            </label>
            <div className="login-input-wrap">
              <span className="login-input-icon" aria-hidden="true">
                <Icon name="lock" size={17} />
              </span>
              <input
                autoComplete="current-password"
                className="login-input-password"
                id="login-password"
                onChange={(event) => setPassword(event.target.value)}
                onFocus={() => setInputsUnlocked(true)}
                onPointerDown={() => setInputsUnlocked(true)}
                placeholder="Password"
                readOnly={!inputsUnlocked}
                required
                type={showPassword ? "text" : "password"}
                value={password}
              />
              <button
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="login-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                type="button"
              >
                <Icon name={showPassword ? "eyeOff" : "eye"} size={16} />
              </button>
            </div>
          </div>

          <div
            className="login-options login-reveal"
            style={{ "--stagger": 6 } as React.CSSProperties}
          >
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

          <div
            className="login-reveal"
            style={{ "--stagger": 7 } as React.CSSProperties}
          >
            <button
              className="button button-primary login-submit"
              disabled={submitting}
              type="submit"
            >
              {submitting ? "Signing in…" : "Sign in"}
              <Icon name="arrow" size={16} />
            </button>
          </div>

          <p
            className="login-note login-reveal"
            style={{ "--stagger": 8 } as React.CSSProperties}
          >
            Staff access is managed by your administrator.
          </p>
        </form>
      </div>

      <p
        className="login-legal login-reveal"
        style={{ "--stagger": 9 } as React.CSSProperties}
      >
        <span>© 2026 Cortevas Hotel &amp; Residence</span>
        <span>Privacy · Terms</span>
      </p>
    </main>
  );
}
