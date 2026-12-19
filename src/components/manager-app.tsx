"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "@/components/icons";
import { HotelPulseOverview } from "@/components/hotel-overview";
import { NotificationsBell } from "@/components/notifications-popover";
import {
  properties,
  type ActivityItem,
  type HousekeepingTask,
  type NotificationItem,
  type PaymentRecord,
  type Reservation,
  type RoomItem,
} from "@/components/hotel-data";
import { apiRequest } from "@/lib/api-client";

type ManagerSection =
  | "Overview"
  | "Reservations"
  | "Rooms"
  | "Housekeeping"
  | "Activity";

const managerNavItems: { key: ManagerSection; label: string; icon: string }[] = [
  { key: "Overview", label: "Overview", icon: "grid" },
  { key: "Reservations", label: "Reservations", icon: "calendar" },
  { key: "Rooms", label: "Rooms & Suites", icon: "bed" },
  { key: "Housekeeping", label: "Housekeeping", icon: "sparkles" },
  { key: "Activity", label: "Activity Feed", icon: "chart" },
];

function StatusPill({ value }: { value: string }) {
  const mod = value.toLowerCase().replaceAll(" ", "-");
  return <span className={`status-pill status-${mod}`}>{value}</span>;
}

function fetchManagerData() {
  return Promise.all([
    apiRequest<Reservation[]>("/api/reservations"),
    apiRequest<RoomItem[]>("/api/rooms"),
    apiRequest<HousekeepingTask[]>("/api/housekeeping"),
    apiRequest<PaymentRecord[]>("/api/payments"),
    apiRequest<ActivityItem[]>("/api/activities"),
    apiRequest<NotificationItem[]>("/api/notifications"),
  ]);
}

type ManagerData = Awaited<ReturnType<typeof fetchManagerData>>;

export function ManagerApp({ email }: { email: string }) {
  const router = useRouter();
  const [section, setSection] = useState<ManagerSection>("Overview");
  const [search, setSearch] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [tasks, setTasks] = useState<HousekeepingTask[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const searchInput = useRef<HTMLInputElement>(null);

  const receiveData = useCallback((data: ManagerData) => {
    const [
      nextReservations,
      nextRooms,
      nextTasks,
      nextPayments,
      nextActivities,
      nextNotifications,
    ] = data;
    setReservations(nextReservations);
    setRooms(nextRooms);
    setTasks(nextTasks);
    setPayments(nextPayments);
    setActivities(nextActivities);
    setNotifications(nextNotifications);
  }, []);

  const loadData = useCallback(async () => {
    try {
      receiveData(await fetchManagerData());
      setError(null);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load the Manager dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }, [receiveData]);

  useEffect(() => {
    let active = true;
    fetchManagerData()
      .then((data) => {
        if (!active) return;
        receiveData(data);
        setError(null);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load the Manager dashboard.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [receiveData]);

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

  const signOut = async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("cortevas_skip_intro", "1");
      }
      router.replace("/");
      router.refresh();
    } catch (signOutError) {
      setError(
        signOutError instanceof Error
          ? signOutError.message
          : "Could not sign out.",
      );
    }
  };

  const retryLoad = () => {
    setLoading(true);
    setError(null);
    void loadData();
  };

  const q = search.toLowerCase();
  const filteredReservations = reservations.filter((r) =>
    `${r.id} ${r.guest} ${r.room} ${r.type} ${r.status}`
      .toLowerCase()
      .includes(q),
  );
  const filteredRooms = rooms.filter((r) =>
    `${r.number} ${r.floor} ${r.name} ${r.status} ${r.view}`
      .toLowerCase()
      .includes(q),
  );
  const filteredTasks = tasks.filter((t) =>
    `${t.room} ${t.name} ${t.task} ${t.assigned} ${t.priority}`
      .toLowerCase()
      .includes(q),
  );
  const filteredActivities = activities.filter((a) =>
    `${a.actor} ${a.action} ${a.tag}`.toLowerCase().includes(q),
  );

  const activeReservationsCount = reservations.filter(
    (r) => r.status === "Confirmed" || r.status === "Checked in",
  ).length;

  return (
    <div className={`app-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      <aside className={`sidebar ${sidebarCollapsed ? "is-collapsed" : ""}`}>
        <Link className="brand" href="/" title="Cortevas Home">
          <Image
            alt=""
            className="brand-mark-image"
            height={40}
            src="/logo-hotell.jpeg"
            width={40}
          />
          <span className="brand-copy">
            <strong>CORTEVAS</strong>
            <small>MANAGEMENT</small>
          </span>
        </Link>

        <p className="nav-caption">EXECUTIVE VIEW</p>
        <nav className="primary-nav" aria-label="Manager navigation">
          {managerNavItems.map((item) => (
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
              {item.key === "Reservations" && (
                <span className="nav-count">{activeReservationsCount}</span>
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
            <span className="avatar manager-avatar" aria-hidden="true">
              M
            </span>
            <span className="profile-copy">
              <strong>{email}</strong>
              <small>Manager · Read-only</small>
            </span>
            <Icon name="logout" size={16} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <div className="breadcrumbs">
            <span>Management</span>
            <Icon name="chevron" size={14} />
            <strong>
              {managerNavItems.find((i) => i.key === section)?.label ?? section}
            </strong>
            <span className="topbar-mode-pill">Read-only</span>
          </div>

          <div className="topbar-actions">
            <label className="search-box">
              <Icon name="search" size={16} />
              <input
                aria-label="Search hotel snapshot"
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search stays, suites..."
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

            <NotificationsBell notifications={notifications} readOnly />

            <button
              className="button button-secondary"
              onClick={retryLoad}
              type="button"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="page-content">
          {loading ? (
            <div className="auth-loading" role="status">
              Loading Manager dashboard…
            </div>
          ) : error ? (
            <section className="panel manager-route-error" role="alert">
              <h1>Could not load Manager dashboard</h1>
              <p>{error}</p>
              <div className="dialog-actions">
                <button
                  className="button button-secondary"
                  onClick={() => void signOut()}
                  type="button"
                >
                  Sign out
                </button>
                <button
                  className="button button-primary"
                  onClick={retryLoad}
                  type="button"
                >
                  Try again
                </button>
              </div>
            </section>
          ) : (
            <>
              {section === "Overview" && (
                <HotelPulseOverview
                  activities={activities}
                  eyebrow={`${properties[0].name.toUpperCase()} · MANAGEMENT`}
                  headerAction={
                    <span className="manager-readonly-pill">
                      <Icon name="eye" size={15} />
                      Read-only overview
                    </span>
                  }
                  onNavigateSection={(target) => {
                    if (
                      target === "Reservations" ||
                      target === "Rooms" ||
                      target === "Housekeeping"
                    ) {
                      setSection(target);
                    }
                  }}
                  payments={payments}
                  reservations={reservations}
                  rooms={rooms}
                  subtitle="A live snapshot of suites, guest stays, and hotel activity."
                  tasks={tasks}
                  title="Manager dashboard"
                />
              )}

              {section === "Reservations" && (
                <div className="animate-in">
                  <header className="page-heading">
                    <div>
                      <p className="eyebrow">MANAGEMENT · READ-ONLY</p>
                      <h1>Reservations</h1>
                      <p className="heading-subtitle">
                        {filteredReservations.length} recorded guest stays.
                      </p>
                    </div>
                  </header>
                  <section className="panel list-panel">
                    <div className="table-scroll">
                      <table className="data-table full-table">
                        <thead>
                          <tr>
                            <th>GUEST</th>
                            <th>ROOM</th>
                            <th>DATES</th>
                            <th>AMOUNT</th>
                            <th>STATUS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredReservations.map((item) => (
                            <tr key={item.id}>
                              <td>
                                <span className="guest-name">
                                  {item.guest}
                                  {item.vip && (
                                    <span className="vip-tag">VIP</span>
                                  )}
                                </span>
                                <small>{item.id}</small>
                              </td>
                              <td>
                                Suite {item.room}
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
                                <StatusPill value={item.status} />
                              </td>
                            </tr>
                          ))}
                          {filteredReservations.length === 0 && (
                            <tr>
                              <td className="no-results" colSpan={5}>
                                No reservations match your search.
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
                      <p className="eyebrow">MANAGEMENT · INVENTORY</p>
                      <h1>Rooms &amp; Suites</h1>
                      <p className="heading-subtitle">
                        Live availability and room readiness across{" "}
                        {rooms.length} suites.
                      </p>
                    </div>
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
                          <StatusPill value={room.status} />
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
                          <StatusPill value={room.status} />
                        </div>
                      </article>
                    ))}
                  </section>
                </div>
              )}

              {section === "Housekeeping" && (
                <div className="animate-in">
                  <header className="page-heading">
                    <div>
                      <p className="eyebrow">MANAGEMENT · HOUSEKEEPING</p>
                      <h1>Housekeeping Queue</h1>
                      <p className="heading-subtitle">
                        {tasks.filter((t) => !t.done).length} pending ·{" "}
                        {tasks.filter((t) => t.done).length} completed
                      </p>
                    </div>
                  </header>
                  <section className="panel manager-dashboard-panel">
                    <div className="manager-task-list">
                      {filteredTasks.map((task) => (
                        <div className="manager-task-row" key={task.id}>
                          <span
                            className={`manager-priority-dot priority-${task.priority.toLowerCase()}`}
                          />
                          <span className="manager-task-copy">
                            <strong>
                              Room {task.room} · {task.name}
                            </strong>
                            <small>
                              {task.task} · {task.assigned} · {task.time}
                            </small>
                          </span>
                          <StatusPill value={task.done ? "Done" : task.priority} />
                        </div>
                      ))}
                      {filteredTasks.length === 0 && (
                        <p className="manager-empty-state">
                          No housekeeping tasks match your search.
                        </p>
                      )}
                    </div>
                  </section>
                </div>
              )}

              {section === "Activity" && (
                <div className="animate-in">
                  <header className="page-heading">
                    <div>
                      <p className="eyebrow">MANAGEMENT · LIVE PULSE</p>
                      <h1>Activity Feed</h1>
                      <p className="heading-subtitle">
                        Chronological updates across bookings, check-ins &amp;
                        payments.
                      </p>
                    </div>
                  </header>
                  <section className="panel activity-panel">
                    <div className="activity-feed">
                      {filteredActivities.map((activity) => (
                        <div className="activity-list" key={activity.id}>
                          <span
                            className={`activity-avatar activity-avatar-${activity.tone}`}
                          >
                            {activity.initials}
                          </span>
                          <p>
                            <strong>{activity.actor}</strong> {activity.action}{" "}
                            <small>{activity.time}</small>
                          </p>
                          <span className="activity-label">
                            {activity.tag}
                          </span>
                        </div>
                      ))}
                      {filteredActivities.length === 0 && (
                        <p className="manager-empty-state">
                          No matching activity events found.
                        </p>
                      )}
                    </div>
                  </section>
                </div>
              )}

              <footer className="page-footer">
                <span>
                  © 2026 Cortevas Hotel &amp; Residence · {properties[0].name}
                </span>
                <span>Executive Read-Only View</span>
              </footer>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
