"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import { Icon } from "@/components/icons";
import { DialogModal } from "@/components/dialog-modal";
import {
  formatIDRFull,
  formatIDRShort,
  formatStayRange,
  nextCode,
  type ActivityItem,
  type GuestProfile,
  type HousekeepingTask,
  type PageKey,
  type PaymentRecord,
  type PropertyInfo,
  type Reservation,
  type RoomItem,
  type RoomStatus,
} from "@/components/hotel-data";

function Status({ value }: { value: string }) {
  const modifier = value.toLowerCase().replaceAll(" ", "-");
  return <span className={`status-pill status-${modifier}`}>{value}</span>;
}

function PanelHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="panel-heading">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  action: React.ReactNode;
}) {
  return (
    <header className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="heading-subtitle">{subtitle}</p>
      </div>
      <div className="heading-actions">{action}</div>
    </header>
  );
}

export function ManagerDashboard({
  property,
  reservations,
  rooms,
  tasks,
  payments,
  activities,
}: {
  property: PropertyInfo;
  reservations: Reservation[];
  rooms: RoomItem[];
  tasks: HousekeepingTask[];
  payments: PaymentRecord[];
  activities: ActivityItem[];
}) {
  const paidRevenue = payments
    .filter((payment) => payment.status === "Paid")
    .reduce((total, payment) => total + payment.amountNum, 0);
  const occupiedCount = rooms.filter((room) => room.status === "Occupied").length;
  const reservedCount = rooms.filter((room) => room.status === "Reserved").length;
  const availableCount = rooms.filter((room) => room.status === "Available").length;
  const cleaningCount = rooms.filter((room) => room.status === "Cleaning").length;
  const maintenanceCount = rooms.filter(
    (room) => room.status === "Maintenance",
  ).length;
  const occupancyPercent = rooms.length
    ? Math.round((occupiedCount / rooms.length) * 100)
    : 0;
  const activeReservations = reservations.filter(
    (reservation) =>
      reservation.status === "Confirmed" || reservation.status === "Checked in",
  );
  const pendingTasks = tasks.filter((task) => !task.done);
  const barTotal = Math.max(1, rooms.length);

  return (
    <div className="animate-in manager-dashboard">
      <PageHeader
        action={
          <span className="manager-readonly-pill">
            <Icon name="eye" size={15} />
            Read-only overview
          </span>
        }
        eyebrow={`${property.name} · MANAGEMENT`}
        subtitle="A live snapshot of hotel performance and operations."
        title="Manager dashboard"
      />

      <section className="metric-grid" aria-label="Manager hotel summary">
        <article className="metric-card metric-card-featured">
          <div className="metric-top">
            <span className="metric-label">Paid revenue</span>
            <span className="metric-icon">
              <Icon name="card" />
            </span>
          </div>
          <strong className="metric-value revenue-value">
            {formatIDRShort(paidRevenue)}
          </strong>
          <div className="metric-foot">
            <span>{payments.filter((payment) => payment.status === "Paid").length} paid records</span>
          </div>
          <div className="metric-bottom-note">Total successfully recorded payments</div>
        </article>

        <article className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Room occupancy</span>
            <span className="metric-icon">
              <Icon name="bed" />
            </span>
          </div>
          <strong className="metric-value">
            {occupancyPercent}
            <span>%</span>
          </strong>
          <div className="metric-foot">
            <span>{occupiedCount} occupied</span>
            <span className="metric-mini">{rooms.length} tracked rooms</span>
          </div>
          <div className="progress-track">
            <span style={{ width: `${occupancyPercent}%` }} />
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Active reservations</span>
            <span className="metric-icon">
              <Icon name="calendar" />
            </span>
          </div>
          <strong className="metric-value">{activeReservations.length}</strong>
          <div className="metric-foot">
            <span>
              {activeReservations.filter((reservation) => reservation.status === "Confirmed").length} confirmed
            </span>
            <span className="metric-mini">
              {activeReservations.filter((reservation) => reservation.status === "Checked in").length} in house
            </span>
          </div>
          <div className="metric-bottom-note">Confirmed and checked-in stays</div>
        </article>

        <article className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Open housekeeping</span>
            <span className="metric-icon">
              <Icon name="sparkles" />
            </span>
          </div>
          <strong className="metric-value">{pendingTasks.length}</strong>
          <div className="metric-foot">
            <span>
              {pendingTasks.filter((task) => task.priority === "High").length} high priority
            </span>
            <span className="metric-mini">{tasks.length} total tasks</span>
          </div>
          <div className="metric-bottom-note">Tasks awaiting completion</div>
        </article>
      </section>

      <section className="manager-dashboard-grid">
        <article className="panel manager-dashboard-panel">
          <PanelHeading
            title="Reservations"
            subtitle={`${activeReservations.length} active stays`}
          />
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>GUEST</th>
                  <th>ROOM</th>
                  <th>CHECK-IN</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {activeReservations.slice(0, 5).map((reservation) => (
                  <tr key={reservation.id}>
                    <td>
                      <span className="guest-name">{reservation.guest}</span>
                      <small>{reservation.id}</small>
                    </td>
                    <td>
                      {reservation.room}
                      <small>{reservation.type}</small>
                    </td>
                    <td>{reservation.checkIn}</td>
                    <td><Status value={reservation.status} /></td>
                  </tr>
                ))}
                {activeReservations.length === 0 && (
                  <tr>
                    <td className="no-results" colSpan={4}>No active reservations.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </article>

        <article className="panel manager-dashboard-panel">
          <PanelHeading
            title="Room status"
            subtitle={`${rooms.length} rooms in the current inventory`}
          />
          <div
            aria-label="Room status distribution"
            className="occupancy-bar manager-occupancy-bar"
          >
            <span
              className="occupied"
              style={{ width: `${((occupiedCount + reservedCount) / barTotal) * 100}%` }}
              title={`Occupied or reserved: ${occupiedCount + reservedCount}`}
            />
            <span
              className="available"
              style={{ width: `${(availableCount / barTotal) * 100}%` }}
              title={`Available: ${availableCount}`}
            />
            <span
              className="cleaning"
              style={{ width: `${(cleaningCount / barTotal) * 100}%` }}
              title={`Cleaning: ${cleaningCount}`}
            />
            <span
              className="maintenance"
              style={{ width: `${(maintenanceCount / barTotal) * 100}%` }}
              title={`Maintenance: ${maintenanceCount}`}
            />
          </div>
          <div className="legend-grid">
            <span><i className="legend-dot occupied-dot" />Occupied / reserved <b>{occupiedCount + reservedCount}</b></span>
            <span><i className="legend-dot available-dot" />Available <b>{availableCount}</b></span>
            <span><i className="legend-dot cleaning-dot" />Cleaning <b>{cleaningCount}</b></span>
            <span><i className="legend-dot maintenance-dot" />Maintenance <b>{maintenanceCount}</b></span>
          </div>
        </article>

        <article className="panel manager-dashboard-panel">
          <PanelHeading
            title="Housekeeping"
            subtitle={`${pendingTasks.length} tasks need attention`}
          />
          <div className="manager-task-list">
            {pendingTasks.slice(0, 5).map((task) => (
              <div className="manager-task-row" key={task.id}>
                <span className={`manager-priority-dot priority-${task.priority.toLowerCase()}`} />
                <span className="manager-task-copy">
                  <strong>Room {task.room} · {task.name}</strong>
                  <small>{task.task} · {task.assigned} · {task.time}</small>
                </span>
                <Status value={task.priority} />
              </div>
            ))}
            {pendingTasks.length === 0 && (
              <p className="manager-empty-state">All housekeeping tasks are complete.</p>
            )}
          </div>
        </article>

        <article className="panel manager-dashboard-panel">
          <PanelHeading
            title="Recent activity"
            subtitle="Latest updates across hotel operations"
          />
          <div className="activity-feed">
            {activities.slice(0, 5).map((activity) => (
              <div className="activity-list" key={activity.id}>
                <span className={`activity-avatar activity-avatar-${activity.tone}`}>
                  {activity.initials}
                </span>
                <p>
                  <strong>{activity.actor}</strong> {activity.action}{" "}
                  <small>{activity.time}</small>
                </p>
                <span className="activity-label">{activity.tag}</span>
              </div>
            ))}
            {activities.length === 0 && (
              <p className="manager-empty-state">No recent activity has been recorded.</p>
            )}
          </div>
        </article>
      </section>
    </div>
  );
}

export function Dashboard({
  property,
  reservations,
  rooms,
  tasks,
  payments,
  activities,
  onNewReservation,
  onOpenBooking,
  onCheckIn,
  onNavigate,
}: {
  property: PropertyInfo;
  reservations: Reservation[];
  rooms: RoomItem[];
  tasks: HousekeepingTask[];
  payments: PaymentRecord[];
  activities: ActivityItem[];
  onNewReservation: () => void;
  onOpenBooking: () => void;
  onCheckIn: (id: string) => void;
  onNavigate: (page: PageKey) => void;
}) {
  const [selectedRes, setSelectedRes] = useState<Reservation | null>(null);
  const arrivals = reservations
    .filter((item) => item.status === "Confirmed")
    .slice(0, 4);

  const occupiedCount = rooms.filter((r) => r.status === "Occupied").length;
  const availableCount = rooms.filter((r) => r.status === "Available").length;
  const cleaningCount = rooms.filter((r) => r.status === "Cleaning").length;
  const maintenanceCount = rooms.filter((r) => r.status === "Maintenance").length;
  const reservedCount = rooms.filter((r) => r.status === "Reserved").length;

  const baseOccupied = 28 + occupiedCount + reservedCount;
  const occupancyPct = Math.min(
    98,
    Math.round((baseOccupied / property.totalRooms) * 100),
  );
  const totalPaid = payments
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + p.amountNum, 0);
  const checkedInCount = reservations.filter(
    (r) => r.status === "Checked in",
  ).length;
  const confirmedCount = reservations.filter(
    (r) => r.status === "Confirmed",
  ).length;
  const checkedOutCount = reservations.filter(
    (r) => r.status === "Checked out",
  ).length;
  const pendingTasks = tasks.filter((t) => !t.done).length;

  const barTotal = Math.max(1, rooms.length);

  return (
    <div className="animate-in">
      <header className="page-heading">
        <div>
          <p className="eyebrow">
            {property.name.toUpperCase()} · THURSDAY, 3 DECEMBER 2026
          </p>
          <h1>
            Good morning, Rania{" "}
            <span>
              <Icon name="sparkles" size={20} />
            </span>
          </h1>
          <p className="heading-subtitle">{property.tagline}</p>
        </div>
        <div className="heading-actions">
          <button
            className="button button-secondary"
            onClick={onOpenBooking}
            type="button"
          >
            <Icon name="compass" size={16} />
            Guest booking view
          </button>
          <button
            className="button button-primary"
            onClick={onNewReservation}
            type="button"
          >
            <Icon name="plus" size={17} />
            New reservation
          </button>
        </div>
      </header>

      <section className="metric-grid" aria-label="Today's hotel summary">
        <article className="metric-card metric-card-featured">
          <div className="metric-top">
            <span className="metric-label">Live Occupancy</span>
            <span className="metric-icon">
              <Icon name="bed" />
            </span>
          </div>
          <strong className="metric-value">
            {occupancyPct}
            <span>%</span>
          </strong>
          <div className="metric-foot">
            <span className="metric-trend">↑ 8.4%</span>
            <span>from last week</span>
            <span className="metric-mini">
              {baseOccupied} / {property.totalRooms} rooms
            </span>
          </div>
          <div className="progress-track">
            <span style={{ width: `${occupancyPct}%` }} />
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Arrivals today</span>
            <span className="metric-icon">
              <Icon name="arrow" />
            </span>
          </div>
          <strong className="metric-value">
            {String(confirmedCount + checkedInCount).padStart(2, "0")}
          </strong>
          <div className="metric-foot">
            <span>{checkedInCount} checked in</span>
            <span className="metric-mini">{confirmedCount} expected</span>
          </div>
          <div className="metric-bottom-note">
            {arrivals[0]
              ? `Next arrival: ${arrivals[0].guest} at ${arrivals[0].arrival}`
              : "All scheduled arrivals checked in"}
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Departures</span>
            <span className="metric-icon">
              <Icon name="calendar" />
            </span>
          </div>
          <strong className="metric-value">
            {String(checkedOutCount + 5).padStart(2, "0")}
          </strong>
          <div className="metric-foot">
            <span>{checkedOutCount} checked out</span>
            <span className="metric-mini">5 remaining</span>
          </div>
          <div className="metric-bottom-note">
            {pendingTasks} housekeeping tasks active
          </div>
        </article>

        <article className="metric-card revenue-card">
          <div className="metric-top">
            <span className="metric-label">Collected revenue</span>
            <span className="metric-icon">
              <Icon name="card" />
            </span>
          </div>
          <strong className="metric-value revenue-value">
            {formatIDRShort(totalPaid)}
          </strong>
          <div className="metric-foot">
            <span className="metric-trend">↑ 12.6%</span>
            <span>vs. yesterday</span>
          </div>
          <div className="metric-bottom-note">
            From {payments.length} folio transactions
          </div>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="panel arrival-panel">
          <PanelHeading
            title="Today's arrivals"
            subtitle="Guests expected to check in today"
            action={
              <button
                className="text-button"
                onClick={() => onNavigate("Reservations")}
                type="button"
              >
                View all <Icon name="arrow" size={15} />
              </button>
            }
          />
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>GUEST</th>
                  <th>ROOM</th>
                  <th>ARRIVAL</th>
                  <th>STATUS</th>
                  <th>
                    <span className="sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {arrivals.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="guest-name">
                        {item.guest}
                        {item.vip && <span className="vip-tag">VIP</span>}
                      </span>
                      <small>
                        {item.id} · {item.guests} guests
                      </small>
                    </td>
                    <td>
                      {item.room}
                      <small>{item.type}</small>
                    </td>
                    <td>{item.arrival}</td>
                    <td>
                      <Status value={item.status} />
                    </td>
                    <td>
                      <div className="row-actions-group">
                        <button
                          aria-label={`View details for ${item.guest}`}
                          className="row-action row-action-icon row-action-ghost"
                          onClick={() => setSelectedRes(item)}
                          title="View details"
                          type="button"
                        >
                          <Icon name="eye" size={15} />
                        </button>
                        <button
                          aria-label={`Check in ${item.guest}`}
                          className="row-action row-action-icon solid-action"
                          title="Check in"
                          onClick={() => onCheckIn(item.id)}
                          type="button"
                        >
                          <Icon name="check" size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {arrivals.length === 0 && (
                  <tr>
                    <td className="no-results" colSpan={5}>
                      All arrivals for today have been checked in.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </article>

        <article className="panel occupancy-panel">
          <PanelHeading
            title="Room inventory"
            subtitle={`Live status · ${rooms.length} tracked suites`}
            action={
              <button
                className="text-button"
                onClick={() => onNavigate("Rooms")}
                type="button"
              >
                Manage <Icon name="arrow" size={15} />
              </button>
            }
          />
          <div className="occupancy-total">
            <strong>
              {rooms.length - availableCount}{" "}
              <span>/ {rooms.length} active</span>
            </strong>
            <span className="metric-trend">{availableCount} ready to book</span>
          </div>
          <div
            className="occupancy-bar"
            aria-label="Room status distribution bar"
          >
            <span
              className="occupied"
              style={{
                width: `${((occupiedCount + reservedCount) / barTotal) * 100}%`,
              }}
              title={`Occupied / Reserved: ${occupiedCount + reservedCount}`}
            />
            <span
              className="available"
              style={{ width: `${(availableCount / barTotal) * 100}%` }}
              title={`Available: ${availableCount}`}
            />
            <span
              className="cleaning"
              style={{ width: `${(cleaningCount / barTotal) * 100}%` }}
              title={`Cleaning: ${cleaningCount}`}
            />
            <span
              className="maintenance"
              style={{ width: `${(maintenanceCount / barTotal) * 100}%` }}
              title={`Maintenance: ${maintenanceCount}`}
            />
          </div>
          <div className="legend-grid">
            <span>
              <i className="legend-dot occupied-dot" />
              Occupied / Res. <b>{occupiedCount + reservedCount}</b>
            </span>
            <span>
              <i className="legend-dot available-dot" />
              Available <b>{availableCount}</b>
            </span>
            <span>
              <i className="legend-dot cleaning-dot" />
              Cleaning <b>{cleaningCount}</b>
            </span>
            <span>
              <i className="legend-dot maintenance-dot" />
              Maintenance <b>{maintenanceCount}</b>
            </span>
          </div>
          <div className="occupancy-divider" />
          <button
            className="room-focus"
            onClick={() => onNavigate("Housekeeping")}
            type="button"
          >
            <span className="room-focus-icon">
              <Icon name="sparkles" size={17} />
            </span>
            <span>
              <strong>
                {pendingTasks} {pendingTasks === 1 ? "room needs" : "rooms need"}{" "}
                attention
              </strong>
              <small>Open Housekeeping queue to assign or mark ready</small>
            </span>
            <Icon name="chevron" size={16} />
          </button>
        </article>
      </section>

      <section className="panel activity-panel">
        <PanelHeading
          title="Live activity feed"
          subtitle="Real-time updates from front desk, housekeeping, and guest bookings"
        />
        <div className="activity-feed">
          {activities.slice(0, 5).map((act) => (
            <div className="activity-list" key={act.id}>
              <span className={`activity-avatar activity-avatar-${act.tone}`}>
                {act.initials}
              </span>
              <p>
                <strong>{act.actor}</strong> {act.action}{" "}
                <small>{act.time}</small>
              </p>
              <span className="activity-label">{act.tag}</span>
            </div>
          ))}
        </div>
      </section>

      <DialogModal
        labelledBy="dash-res-detail-title"
        onClose={() => setSelectedRes(null)}
        open={Boolean(selectedRes)}
      >
        {selectedRes && (
          <>
            <div className="dialog-heading">
              <div>
                <p className="eyebrow">RESERVATION FOLIO · {selectedRes.id}</p>
                <h1 id="dash-res-detail-title">{selectedRes.guest}</h1>
                <p>
                  {selectedRes.email} · {selectedRes.phone ?? "+62 812-0000-0000"}
                </p>
              </div>
              <button
                aria-label="Close dialog"
                className="icon-button"
                onClick={() => setSelectedRes(null)}
                type="button"
              >
                <Icon name="close" />
              </button>
            </div>
            <div className="detail-meta-grid">
              <div className="detail-meta-card">
                <small>Suite Assigned</small>
                <strong>
                  Room {selectedRes.room} · {selectedRes.type}
                </strong>
              </div>
              <div className="detail-meta-card">
                <small>Stay Dates</small>
                <strong>
                  {selectedRes.stay} ({selectedRes.nights} nights)
                </strong>
              </div>
              <div className="detail-meta-card">
                <small>Arrival &amp; Source</small>
                <strong>
                  {selectedRes.arrival} · {selectedRes.source}
                </strong>
              </div>
              <div className="detail-meta-card">
                <small>Total Amount</small>
                <strong>{selectedRes.amount}</strong>
              </div>
            </div>
            {selectedRes.notes && (
              <div className="price-summary-box" style={{ marginBottom: 14 }}>
                <div className="price-row">
                  <span>Guest Preferences / Notes</span>
                </div>
                <strong style={{ fontSize: 13 }}>{selectedRes.notes}</strong>
              </div>
            )}
            <div className="dialog-actions">
              <button
                className="button button-quiet"
                onClick={() => setSelectedRes(null)}
                type="button"
              >
                Close
              </button>
              <button
                className="button button-primary"
                onClick={() => {
                  onCheckIn(selectedRes.id);
                  setSelectedRes(null);
                }}
                type="button"
              >
                <Icon name="check" size={16} />
                Check in guest
              </button>
            </div>
          </>
        )}
      </DialogModal>
    </div>
  );
}

function ReservationsPage({
  property,
  reservations,
  search,
  onNewReservation,
  onCheckIn,
  onCheckOut,
  onCancelReservation,
  onNotify,
}: {
  property: PropertyInfo;
  reservations: Reservation[];
  search: string;
  onNewReservation: () => void;
  onCheckIn: (id: string) => void;
  onCheckOut: (id: string) => void;
  onCancelReservation: (id: string) => void;
  onNotify: (title: string, detail: string) => void;
}) {
  const [filter, setFilter] = useState("All reservations");
  const [selected, setSelected] = useState<Reservation | null>(null);
  const filters = [
    "All reservations",
    "Confirmed",
    "Checked in",
    "Checked out",
    "Cancelled",
  ];

  const visible = reservations.filter((item) => {
    const matchesSearch =
      `${item.guest} ${item.email} ${item.id} ${item.room} ${item.type}`
        .toLowerCase()
        .includes(search.toLowerCase());
    return (
      matchesSearch && (filter === "All reservations" || item.status === filter)
    );
  });

  const exportCsv = () => {
    const headers = [
      "ID",
      "Guest",
      "Email",
      "Room",
      "Suite Type",
      "Stay Dates",
      "Guests",
      "Amount",
      "Status",
      "Source",
    ];
    const rows = visible.map((r) => [
      r.id,
      r.guest,
      r.email,
      r.room,
      r.type,
      r.stay,
      String(r.guests),
      r.amount,
      r.status,
      r.source,
    ]);
    const csv = [headers, ...rows]
      .map((line) =>
        line.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","),
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "cortevas-reservations.csv";
    link.click();
    URL.revokeObjectURL(url);
    onNotify(
      "Reservations exported",
      `${visible.length} stay records downloaded as CSV.`,
    );
  };

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow={`${property.name.toUpperCase()} · RESERVATION LEDGER`}
        title="Reservations"
        subtitle="Keep every stay running smoothly from booking to departure."
        action={
          <>
            <button
              className="button button-secondary"
              onClick={exportCsv}
              type="button"
            >
              <Icon name="download" size={16} />
              Export CSV
            </button>
            <button
              className="button button-primary"
              onClick={onNewReservation}
              type="button"
            >
              <Icon name="plus" size={16} />
              New reservation
            </button>
          </>
        }
      />

      <section className="panel list-panel">
        <div className="list-toolbar">
          <div
            className="filter-tabs"
            role="group"
            aria-label="Filter reservations"
          >
            {filters.map((item) => {
              const count =
                item === "All reservations"
                  ? reservations.length
                  : reservations.filter((r) => r.status === item).length;
              return (
                <button
                  aria-pressed={filter === item}
                  className={
                    filter === item ? "filter-tab selected" : "filter-tab"
                  }
                  key={item}
                  onClick={() => setFilter(item)}
                  type="button"
                >
                  {item}
                  <span className="tab-count">{count}</span>
                </button>
              );
            })}
          </div>
          <span className="list-count">{visible.length} stays shown</span>
        </div>

        <div className="table-scroll">
          <table className="data-table full-table">
            <thead>
              <tr>
                <th>GUEST</th>
                <th>ROOM</th>
                <th>STAY DATES</th>
                <th>SOURCE</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
                <th>
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.id}>
                  <td>
                    <span className="guest-name">
                      {item.guest}
                      {item.vip && <span className="vip-tag">VIP</span>}
                    </span>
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
                    <small>
                      {item.nights} nights · {item.guests} guests
                    </small>
                  </td>
                  <td>{item.source}</td>
                  <td>
                    <strong>{item.amount}</strong>
                  </td>
                  <td>
                    <Status value={item.status} />
                  </td>
                  <td>
                    <div className="row-actions-group">
                      {item.status === "Confirmed" && (
                        <button
                          aria-label={`Check in ${item.guest}`}
                          className="row-action row-action-icon solid-action"
                          onClick={() => onCheckIn(item.id)}
                          title="Check in"
                          type="button"
                        >
                          <Icon name="check" size={15} />
                        </button>
                      )}
                      {item.status === "Checked in" && (
                        <button
                          aria-label={`Check out ${item.guest}`}
                          className="row-action row-action-icon"
                          title="Check out"
                          onClick={() => onCheckOut(item.id)}
                          type="button"
                        >
                          <Icon name="exit" size={15} />
                        </button>
                      )}
                      <button
                        aria-label={`Open folio for ${item.guest}`}
                        className="row-action row-action-icon row-action-ghost"
                        onClick={() => setSelected(item)}
                        title="Open folio"
                        type="button"
                      >
                        <Icon name="card" size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td className="no-results" colSpan={7}>
                    No reservations match your current filter or search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <span>
            Showing {visible.length} of {reservations.length} reservations
          </span>
          <button className="text-button" onClick={exportCsv} type="button">
            Download CSV <Icon name="download" size={14} />
          </button>
        </div>
      </section>

      <DialogModal
        labelledBy="res-folio-title"
        onClose={() => setSelected(null)}
        open={Boolean(selected)}
      >
        {selected && (
          <>
            <div className="dialog-heading">
              <div>
                <p className="eyebrow">STAY FOLIO · {selected.id}</p>
                <h1 id="res-folio-title">{selected.guest}</h1>
                <p>
                  {selected.email} · {selected.phone ?? "+62 812-0000-0000"}
                </p>
              </div>
              <button
                aria-label="Close dialog"
                className="icon-button"
                onClick={() => setSelected(null)}
                type="button"
              >
                <Icon name="close" />
              </button>
            </div>
            <div className="detail-meta-grid">
              <div className="detail-meta-card">
                <small>Suite</small>
                <strong>
                  Room {selected.room} · {selected.type}
                </strong>
              </div>
              <div className="detail-meta-card">
                <small>Stay Window</small>
                <strong>{selected.stay}</strong>
              </div>
              <div className="detail-meta-card">
                <small>Status</small>
                <strong>{selected.status}</strong>
              </div>
              <div className="detail-meta-card">
                <small>Total Folio</small>
                <strong>{formatIDRFull(selected.amountNum)}</strong>
              </div>
            </div>
            {selected.notes && (
              <div className="price-summary-box" style={{ marginBottom: 14 }}>
                <div className="price-row">
                  <span>Notes &amp; Preferences</span>
                </div>
                <strong style={{ fontSize: 13 }}>{selected.notes}</strong>
              </div>
            )}
            <div className="dialog-actions">
              {selected.status === "Confirmed" && (
                <>
                  <button
                    className="button button-quiet"
                    onClick={() => {
                      onCancelReservation(selected.id);
                      setSelected(null);
                    }}
                    type="button"
                  >
                    Cancel stay
                  </button>
                  <button
                    className="button button-primary"
                    onClick={() => {
                      onCheckIn(selected.id);
                      setSelected(null);
                    }}
                    type="button"
                  >
                    <Icon name="check" size={16} />
                    Check in now
                  </button>
                </>
              )}
              {selected.status === "Checked in" && (
                <button
                  className="button button-primary"
                  onClick={() => {
                    onCheckOut(selected.id);
                    setSelected(null);
                  }}
                  type="button"
                >
                  Complete check-out
                </button>
              )}
              {(selected.status === "Checked out" ||
                selected.status === "Cancelled") && (
                <button
                  className="button button-primary"
                  onClick={() => setSelected(null)}
                  type="button"
                >
                  Done
                </button>
              )}
            </div>
          </>
        )}
      </DialogModal>
    </div>
  );
}

function RoomsPage({
  property,
  rooms,
  search,
  onCycleRoomStatus,
  onAddRoom,
  onAssignGuestToRoom,
}: {
  property: PropertyInfo;
  rooms: RoomItem[];
  search: string;
  onCycleRoomStatus: (number: string) => void;
  onAddRoom: (room: RoomItem) => void;
  onAssignGuestToRoom: (room: RoomItem) => void;
}) {
  const [floorFilter, setFloorFilter] = useState("All floors");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [inspectRoom, setInspectRoom] = useState<RoomItem | null>(null);
  const [showAddRoom, setShowAddRoom] = useState(false);

  const floors = ["All floors", ...Array.from(new Set(rooms.map((r) => r.floor))).sort()];

  const counts = {
    Occupied: rooms.filter((r) => r.status === "Occupied").length,
    Available: rooms.filter((r) => r.status === "Available").length,
    Reserved: rooms.filter((r) => r.status === "Reserved").length,
    Cleaning: rooms.filter((r) => r.status === "Cleaning").length,
    Maintenance: rooms.filter((r) => r.status === "Maintenance").length,
  };

  const visible = rooms.filter((room) => {
    const matchesSearch =
      `${room.number} ${room.name} ${room.floor} ${room.status} ${room.view}`
        .toLowerCase()
        .includes(search.toLowerCase());
    const matchesFloor =
      floorFilter === "All floors" || room.floor === floorFilter;
    const matchesStatus =
      statusFilter === "All" || room.status === statusFilter;
    return matchesSearch && matchesFloor && matchesStatus;
  });

  const actionFor = (status: RoomStatus) =>
    ({
      Available: "Book / Assign",
      Reserved: "Check in",
      Occupied: "Check out",
      Cleaning: "Mark ready",
      Maintenance: "Mark ready",
    })[status] ?? "Update";

  const handleCreateRoom = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const rateNum = Number(form.get("rateNum")) || 4_200_000;
    const suiteName = String(form.get("name"));
    const maxGuests = Number(form.get("maxGuests")) || 2;
    const photoMap: Record<string, string> = {
      "Deluxe Room": "/cortevas_room_deluxe_960x540.jpeg",
      "Grand Deluxe": "/cortevas_room_deluxe_960x540.jpeg",
      "Junior Suite": "/cortevas_room_junior_suite_960x540.jpeg",
      "Executive Suite": "/cortevas_room_executive_suite_960x540.jpeg",
      "Presidential Suite": "/cortevas_room_presidential_suite_960x540.jpeg",
    };

    onAddRoom({
      number: String(form.get("number")).trim(),
      floor: String(form.get("floor")),
      name: suiteName,
      rateNum,
      rate: formatIDRShort(rateNum),
      size: `${form.get("size")} m²`,
      bed: String(form.get("bed")),
      view: String(form.get("view")),
      maxGuests,
      guests: `${maxGuests} Guests`,
      status: "Available",
      photo: photoMap[suiteName] ?? "/cortevas_room_deluxe_960x540.jpeg",
      description: String(form.get("description")).trim(),
      perks: ["Breakfast for 2", "High-Speed Wi-Fi", "Artisan Bath", "Pool Access"],
    });
    setShowAddRoom(false);
  };

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow={`${property.name.toUpperCase()} · SUITE INVENTORY`}
        title="Rooms & Suites"
        subtitle="Inspect live room readiness, rates, and floor availability."
        action={
          <button
            className="button button-primary"
            onClick={() => setShowAddRoom(true)}
            type="button"
          >
            <Icon name="plus" size={16} />
            Add room
          </button>
        }
      />

      <section className="room-summary" aria-label="Filter rooms by status">
        <button
          className={`room-summary-chip ${statusFilter === "All" ? "active" : ""}`}
          onClick={() => setStatusFilter("All")}
          type="button"
        >
          <b>{rooms.length}</b> All Suites
        </button>
        <button
          className={`room-summary-chip ${statusFilter === "Occupied" ? "active" : ""}`}
          onClick={() => setStatusFilter("Occupied")}
          type="button"
        >
          <i className="legend-dot occupied-dot" />
          <b>{counts.Occupied}</b> Occupied
        </button>
        <button
          className={`room-summary-chip ${statusFilter === "Available" ? "active" : ""}`}
          onClick={() => setStatusFilter("Available")}
          type="button"
        >
          <i className="legend-dot available-dot" />
          <b>{counts.Available}</b> Available
        </button>
        <button
          className={`room-summary-chip ${statusFilter === "Reserved" ? "active" : ""}`}
          onClick={() => setStatusFilter("Reserved")}
          type="button"
        >
          <i className="legend-dot cleaning-dot" />
          <b>{counts.Reserved}</b> Reserved
        </button>
        <button
          className={`room-summary-chip ${statusFilter === "Cleaning" ? "active" : ""}`}
          onClick={() => setStatusFilter("Cleaning")}
          type="button"
        >
          <i className="legend-dot cleaning-dot" />
          <b>{counts.Cleaning}</b> Cleaning
        </button>
        <button
          className={`room-summary-chip ${statusFilter === "Maintenance" ? "active" : ""}`}
          onClick={() => setStatusFilter("Maintenance")}
          type="button"
        >
          <i className="legend-dot maintenance-dot" />
          <b>{counts.Maintenance}</b> Maintenance
        </button>

        <select
          aria-label="Filter by floor"
          className="filter-select"
          onChange={(event) => setFloorFilter(event.target.value)}
          value={floorFilter}
        >
          {floors.map((floor) => (
            <option key={floor} value={floor}>
              {floor}
            </option>
          ))}
        </select>
      </section>

      <section className="room-grid" aria-label="Hotel room list">
        {visible.map((room) => (
          <article className="room-card" key={room.number}>
            <div className="room-image">
              <Image
                alt={`${room.name} interior`}
                className="room-photo"
                fill
                sizes="(max-width: 650px) 100vw, (max-width: 1150px) 50vw, 33vw"
                src={room.photo}
              />
              <span className="room-number">
                {room.number} · {room.floor}
              </span>
              <Status value={room.status} />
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
                  <Icon name="grid" size={14} />
                  {room.size}
                </span>
                <span>
                  <Icon name="bed" size={14} />
                  {room.bed}
                </span>
                <span>
                  <Icon name="sparkles" size={14} />
                  {room.view}
                </span>
                <span>
                  <Icon name="users" size={14} />
                  {room.guests}
                </span>
              </div>
            </div>
            <div className="room-card-footer">
              <span className="room-amenities" aria-label="Included amenities">
                <Icon name="wifi" size={15} />
                <Icon name="coffee" size={15} />
                <Icon name="leaf" size={15} />
              </span>
              <div className="row-actions-group">
                <button
                  className="row-action row-action-ghost"
                  onClick={() => setInspectRoom(room)}
                  type="button"
                >
                  Inspect
                </button>
                <button
                  className={
                    room.status === "Available" || room.status === "Reserved"
                      ? "row-action solid-action"
                      : "row-action"
                  }
                  onClick={() =>
                    room.status === "Available"
                      ? onAssignGuestToRoom(room)
                      : onCycleRoomStatus(room.number)
                  }
                  type="button"
                >
                  {actionFor(room.status)}
                </button>
              </div>
            </div>
          </article>
        ))}
        {visible.length === 0 && (
          <p className="no-results">No rooms match your filter or search.</p>
        )}
      </section>

      <DialogModal
        labelledBy="inspect-room-title"
        onClose={() => setInspectRoom(null)}
        open={Boolean(inspectRoom)}
        wide
      >
        {inspectRoom && (
          <>
            <div className="dialog-heading">
              <div>
                <p className="eyebrow">
                  SUITE {inspectRoom.number} · {inspectRoom.floor.toUpperCase()}
                </p>
                <h1 id="inspect-room-title">{inspectRoom.name}</h1>
                <p>
                  {inspectRoom.size} · {inspectRoom.bed} · {inspectRoom.view}
                </p>
              </div>
              <button
                aria-label="Close dialog"
                className="icon-button"
                onClick={() => setInspectRoom(null)}
                type="button"
              >
                <Icon name="close" />
              </button>
            </div>
            <div className="detail-banner">
              <Image
                alt={inspectRoom.name}
                fill
                sizes="780px"
                src={inspectRoom.photo}
              />
            </div>
            <p className="showcase-desc">{inspectRoom.description}</p>
            <div className="showcase-perks">
              {inspectRoom.perks.map((perk) => (
                <span className="perk-chip" key={perk}>
                  <Icon name="check" size={12} />
                  {perk}
                </span>
              ))}
            </div>
            <div className="dialog-actions">
              <button
                className="button button-quiet"
                onClick={() => {
                  onCycleRoomStatus(inspectRoom.number);
                  setInspectRoom(null);
                }}
                type="button"
              >
                Cycle status ({inspectRoom.status})
              </button>
              <button
                className="button button-primary"
                onClick={() => {
                  const target = inspectRoom;
                  setInspectRoom(null);
                  onAssignGuestToRoom(target);
                }}
                type="button"
              >
                <Icon name="plus" size={16} />
                Book this suite ({inspectRoom.rate}/night)
              </button>
            </div>
          </>
        )}
      </DialogModal>

      <DialogModal
        labelledBy="add-room-title"
        onClose={() => setShowAddRoom(false)}
        open={showAddRoom}
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">INVENTORY MANAGEMENT</p>
            <h1 id="add-room-title">Add new suite</h1>
            <p>Register a room into live property availability.</p>
          </div>
          <button
            aria-label="Close dialog"
            className="icon-button"
            onClick={() => setShowAddRoom(false)}
            type="button"
          >
            <Icon name="close" />
          </button>
        </div>
        <form className="reservation-form" onSubmit={handleCreateRoom}>
          <div className="form-grid">
            <label>
              Room number
              <input autoFocus name="number" placeholder="e.g. 704" required />
            </label>
            <label>
              Floor
              <select name="floor">
                <option>Floor 3</option>
                <option>Floor 4</option>
                <option>Floor 5</option>
                <option>Floor 6</option>
                <option>Floor 7</option>
                <option>Floor 8</option>
              </select>
            </label>
          </div>
          <div className="form-grid">
            <label>
              Suite category
              <select name="name">
                <option>Deluxe Room</option>
                <option>Grand Deluxe</option>
                <option>Junior Suite</option>
                <option>Executive Suite</option>
                <option>Presidential Suite</option>
              </select>
            </label>
            <label>
              Nightly rate (IDR)
              <input
                defaultValue="5500000"
                min="1000000"
                name="rateNum"
                required
                step="100000"
                type="number"
              />
            </label>
          </div>
          <div className="form-grid">
            <label>
              Size (m²)
              <input defaultValue="54" name="size" required type="number" />
            </label>
            <label>
              Max guests
              <select defaultValue="2" name="maxGuests">
                <option value="2">2 Guests</option>
                <option value="3">3 Guests</option>
                <option value="4">4 Guests</option>
              </select>
            </label>
          </div>
          <div className="form-grid">
            <label>
              Bed setup
              <input defaultValue="King Bed" name="bed" required />
            </label>
            <label>
              View
              <input defaultValue="City Skyline" name="view" required />
            </label>
          </div>
          <label>
            Highlights
            <textarea
              defaultValue="Warm Javanese timber interior with expansive floor-to-ceiling windows."
              name="description"
              required
            />
          </label>
          <div className="dialog-actions">
            <button
              className="button button-quiet"
              onClick={() => setShowAddRoom(false)}
              type="button"
            >
              Cancel
            </button>
            <button className="button button-primary" type="submit">
              Save suite
            </button>
          </div>
        </form>
      </DialogModal>
    </div>
  );
}

function GuestsPage({
  property,
  guests,
  search,
  onAddGuest,
  onBookForGuest,
}: {
  property: PropertyInfo;
  guests: GuestProfile[];
  search: string;
  onAddGuest: (
    guest: Pick<GuestProfile, "name" | "email" | "phone" | "tier" | "preferences">,
  ) => Promise<void>;
  onBookForGuest: (guest: GuestProfile) => void;
}) {
  const [selectedGuest, setSelectedGuest] = useState<GuestProfile | null>(null);
  const [showAddGuest, setShowAddGuest] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const visible = guests.filter((guest) =>
    `${guest.name} ${guest.email} ${guest.lastReservation} ${guest.tier}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const handleAddGuest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaveError(null);
    try {
      await onAddGuest({
        name: String(form.get("name")).trim(),
        email: String(form.get("email")).trim(),
        phone: String(form.get("phone")).trim(),
        tier: form.get("tier") as GuestProfile["tier"],
        preferences: String(form.get("preferences")).trim(),
      });
      setShowAddGuest(false);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save guest.");
    }
  };

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow={`${property.name.toUpperCase()} · GUEST CRM`}
        title="Guests"
        subtitle="Remember personal preferences so every return feels effortless."
        action={
          <button
            className="button button-primary"
            onClick={() => setShowAddGuest(true)}
            type="button"
          >
            <Icon name="plus" size={16} />
            Add guest
          </button>
        }
      />
      <section className="panel list-panel">
        <div className="list-toolbar">
          <div>
            <h2 className="inline-panel-title">Guest directory</h2>
            <p className="toolbar-subtitle">
              Loyalty tiers, stay history, and concierge notes.
            </p>
          </div>
          <span className="list-count">{visible.length} guests</span>
        </div>
        <div className="table-scroll">
          <table className="data-table full-table">
            <thead>
              <tr>
                <th>GUEST</th>
                <th>TIER</th>
                <th>LAST RESERVATION</th>
                <th>STAYS</th>
                <th>LIFETIME VALUE</th>
                <th>
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((guest) => (
                <tr key={guest.id}>
                  <td>
                    <span className="guest-cell">
                      <span className="avatar">
                        {guest.name
                          .split(" ")
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join("")}
                      </span>
                      <span>
                        <span className="guest-name">{guest.name}</span>
                        <small>{guest.email}</small>
                      </span>
                    </span>
                  </td>
                  <td>
                    <Status
                      value={guest.tier === "Platinum" ? "VIP" : guest.tier}
                    />
                  </td>
                  <td>
                    {guest.lastReservation}
                    <small>{guest.lastVisit}</small>
                  </td>
                  <td>{guest.stays} stays</td>
                  <td>
                    <strong>{guest.lifetimeValue}</strong>
                  </td>
                  <td>
                    <button
                      className="row-action"
                      onClick={() => setSelectedGuest(guest)}
                      type="button"
                    >
                      View profile
                    </button>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td className="no-results" colSpan={6}>
                    No guests match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <DialogModal
        labelledBy="guest-profile-title"
        onClose={() => setSelectedGuest(null)}
        open={Boolean(selectedGuest)}
      >
        {selectedGuest && (
          <>
            <div className="dialog-heading">
              <div>
                <p className="eyebrow">GUEST PROFILE · {selectedGuest.tier.toUpperCase()}</p>
                <h1 id="guest-profile-title">{selectedGuest.name}</h1>
                <p>
                  {selectedGuest.email} · {selectedGuest.phone}
                </p>
              </div>
              <button
                aria-label="Close dialog"
                className="icon-button"
                onClick={() => setSelectedGuest(null)}
                type="button"
              >
                <Icon name="close" />
              </button>
            </div>
            <div className="detail-meta-grid">
              <div className="detail-meta-card">
                <small>Completed Stays</small>
                <strong>{selectedGuest.stays} visits</strong>
              </div>
              <div className="detail-meta-card">
                <small>Lifetime Spend</small>
                <strong>{selectedGuest.lifetimeValue}</strong>
              </div>
            </div>
            <div className="price-summary-box" style={{ marginBottom: 14 }}>
              <div className="price-row">
                <span>Hospitality Preferences</span>
              </div>
              <strong style={{ fontSize: 13 }}>
                {selectedGuest.preferences || "No special preferences recorded."}
              </strong>
            </div>
            <div className="dialog-actions">
              <button
                className="button button-quiet"
                onClick={() => setSelectedGuest(null)}
                type="button"
              >
                Close
              </button>
              <button
                className="button button-primary"
                onClick={() => {
                  const g = selectedGuest;
                  setSelectedGuest(null);
                  onBookForGuest(g);
                }}
                type="button"
              >
                <Icon name="plus" size={16} />
                New reservation for guest
              </button>
            </div>
          </>
        )}
      </DialogModal>

      <DialogModal
        labelledBy="add-guest-title"
        onClose={() => setShowAddGuest(false)}
        open={showAddGuest}
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">GUEST DIRECTORY</p>
            <h1 id="add-guest-title">Register new guest</h1>
            <p>Create a personal profile for faster future check-ins.</p>
          </div>
          <button
            aria-label="Close dialog"
            className="icon-button"
            onClick={() => setShowAddGuest(false)}
            type="button"
          >
            <Icon name="close" />
          </button>
        </div>
        <form className="reservation-form" onSubmit={handleAddGuest}>
          {saveError && (
            <p role="alert" style={{ color: "var(--wine)" }}>{saveError}</p>
          )}
          <label>
            Full name
            <input autoFocus name="name" placeholder="e.g. Clara Gunawan" required />
          </label>
          <div className="form-grid">
            <label>
              Email
              <input name="email" placeholder="clara@email.com" required type="email" />
            </label>
            <label>
              Phone / WhatsApp
              <input name="phone" placeholder="+62 812-0000-0000" required type="tel" />
            </label>
          </div>
          <label>
            Membership tier
            <select defaultValue="Member" name="tier">
              <option value="Member">Member</option>
              <option value="Gold">Gold</option>
              <option value="Platinum">Platinum VIP</option>
            </select>
          </label>
          <label>
            Preferences
            <textarea
              name="preferences"
              placeholder="Pillow type, dietary notes, favorite room view..."
            />
          </label>
          <div className="dialog-actions">
            <button
              className="button button-quiet"
              onClick={() => setShowAddGuest(false)}
              type="button"
            >
              Cancel
            </button>
            <button className="button button-primary" type="submit">
              Save guest profile
            </button>
          </div>
        </form>
      </DialogModal>
    </div>
  );
}

function HousekeepingPage({
  property,
  tasks,
  search,
  onToggleTask,
  onAddTask,
}: {
  property: PropertyInfo;
  tasks: HousekeepingTask[];
  search: string;
  onToggleTask: (id: string) => void;
  onAddTask: (task: HousekeepingTask) => void;
}) {
  const [filter, setFilter] = useState("All tasks");
  const [showAssign, setShowAssign] = useState(false);

  const visible = tasks.filter((t) => {
    const matchesSearch =
      `${t.room} ${t.name} ${t.task} ${t.assigned}`
        .toLowerCase()
        .includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === "Pending") return !t.done;
    if (filter === "Ready") return t.done;
    if (filter === "High priority") return t.priority !== "Normal";
    return true;
  });

  const pendingCount = tasks.filter((t) => !t.done).length;
  const readyCount = tasks.filter((t) => t.done).length;

  const handleAssignSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onAddTask({
      id: nextCode("HK", 10),
      room: String(form.get("room")).trim(),
      name: String(form.get("name")),
      task: String(form.get("task")).trim(),
      assigned: String(form.get("assigned")).trim(),
      time: String(form.get("time")).trim(),
      priority: form.get("priority") as HousekeepingTask["priority"],
      done: false,
    });
    setShowAssign(false);
  };

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow={`${property.name.toUpperCase()} · HOUSEKEEPING`}
        title="Housekeeping"
        subtitle="The thoughtful touches that make every suite feel freshly prepared."
        action={
          <button
            className="button button-primary"
            onClick={() => setShowAssign(true)}
            type="button"
          >
            <Icon name="plus" size={16} />
            Assign task
          </button>
        }
      />

      <section className="task-stats">
        <article className="panel">
          <span>TO CLEAN</span>
          <strong>{String(pendingCount).padStart(2, "0")}</strong>
          <small>Active room turnovers</small>
        </article>
        <article className="panel">
          <span>HIGH PRIORITY</span>
          <strong>
            {String(
              tasks.filter((t) => !t.done && t.priority !== "Normal").length,
            ).padStart(2, "0")}
          </strong>
          <small>VIP &amp; arriving soon</small>
        </article>
        <article className="panel">
          <span>GUEST-READY</span>
          <strong>{String(17 + readyCount).padStart(2, "0")}</strong>
          <small>{readyCount} completed this shift</small>
        </article>
      </section>

      <section className="panel list-panel">
        <PanelHeading
          title="Today's room tasks"
          subtitle="Thursday · 3 December 2026"
          action={
            <select
              aria-label="Filter tasks"
              className="filter-select"
              onChange={(event) => setFilter(event.target.value)}
              value={filter}
            >
              <option value="All tasks">All tasks</option>
              <option value="Pending">Pending</option>
              <option value="High priority">High priority</option>
              <option value="Ready">Completed</option>
            </select>
          }
        />
        <div className="task-list">
          {visible.map((task) => (
            <article className="task-row" key={task.id}>
              <span className="task-room">{task.room}</span>
              <span className="task-description">
                <strong>{task.task}</strong>
                <small>
                  {task.name} · Attendant: {task.assigned}
                </small>
              </span>
              <span
                className={`priority priority-${task.priority.toLowerCase()}`}
              >
                {task.priority}
              </span>
              <span className="task-time">
                <Icon name="clock" size={14} />
                {task.time}
              </span>
              <button
                className={
                  task.done ? "row-action task-done" : "row-action solid-action"
                }
                onClick={() => onToggleTask(task.id)}
                type="button"
              >
                {task.done ? "Ready ✓" : "Mark ready"}
              </button>
            </article>
          ))}
          {visible.length === 0 && (
            <p className="no-results">No housekeeping tasks match this view.</p>
          )}
        </div>
      </section>

      <DialogModal
        labelledBy="assign-task-title"
        onClose={() => setShowAssign(false)}
        open={showAssign}
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">HOUSEKEEPING DISPATCH</p>
            <h1 id="assign-task-title">Assign room task</h1>
            <p>Schedule a cleaning, turndown, or maintenance check.</p>
          </div>
          <button
            aria-label="Close dialog"
            className="icon-button"
            onClick={() => setShowAssign(false)}
            type="button"
          >
            <Icon name="close" />
          </button>
        </div>
        <form className="reservation-form" onSubmit={handleAssignSubmit}>
          <div className="form-grid">
            <label>
              Room number
              <input autoFocus name="room" placeholder="e.g. 502" required />
            </label>
            <label>
              Suite category
              <select name="name">
                <option>Deluxe Room</option>
                <option>Grand Deluxe</option>
                <option>Junior Suite</option>
                <option>Executive Suite</option>
                <option>Presidential Suite</option>
              </select>
            </label>
          </div>
          <label>
            Task description
            <input
              name="task"
              placeholder="e.g. Express arrival refresh & welcome tea"
              required
            />
          </label>
          <div className="form-grid">
            <label>
              Attendant
              <input defaultValue="Maya S." name="assigned" required />
            </label>
            <label>
              Due time
              <input defaultValue="Due 02:30 PM" name="time" required />
            </label>
          </div>
          <label>
            Priority
            <select defaultValue="High" name="priority">
              <option value="High">High</option>
              <option value="Normal">Normal</option>
              <option value="Attention">Attention</option>
            </select>
          </label>
          <div className="dialog-actions">
            <button
              className="button button-quiet"
              onClick={() => setShowAssign(false)}
              type="button"
            >
              Cancel
            </button>
            <button className="button button-primary" type="submit">
              Dispatch task
            </button>
          </div>
        </form>
      </DialogModal>
    </div>
  );
}

function PaymentsPage({
  property,
  payments,
  search,
  onAddPayment,
  onMarkPaid,
}: {
  property: PropertyInfo;
  payments: PaymentRecord[];
  search: string;
  onAddPayment: (
    payment: Pick<PaymentRecord, "guest" | "description" | "amountNum" | "method" | "status">,
  ) => Promise<void>;
  onMarkPaid: (id: string) => Promise<void>;
}) {
  const [methodFilter, setMethodFilter] = useState("All methods");
  const [showRecord, setShowRecord] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const visible = payments.filter((p) => {
    const matchesSearch =
      `${p.id} ${p.guest} ${p.description} ${p.method} ${p.status}`
        .toLowerCase()
        .includes(search.toLowerCase());
    const matchesMethod =
      methodFilter === "All methods" ||
      p.method.toLowerCase().includes(methodFilter.toLowerCase());
    return matchesSearch && matchesMethod;
  });

  const collected = payments
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + p.amountNum, 0);
  const outstanding = payments
    .filter((p) => p.status === "Pending")
    .reduce((sum, p) => sum + p.amountNum, 0);

  const handleRecord = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const amountNum = Number(form.get("amountNum")) || 5_500_000;
    setSaveError(null);
    try {
      await onAddPayment({
        guest: String(form.get("guest")).trim(),
        description: String(form.get("description")).trim(),
        amountNum,
        method: form.get("method") as PaymentRecord["method"],
        status: form.get("status") as PaymentRecord["status"],
      });
      setShowRecord(false);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save payment.");
    }
  };

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow={`${property.name.toUpperCase()} · FOLIO & BILLING`}
        title="Payments"
        subtitle="Track settlements, deposits, and pending guest folios."
        action={
          <button
            className="button button-primary"
            onClick={() => setShowRecord(true)}
            type="button"
          >
            <Icon name="plus" size={16} />
            Record payment
          </button>
        }
      />

      <section className="payment-metrics">
        <article className="panel">
          <span>COLLECTED</span>
          <strong>{formatIDRShort(collected)}</strong>
          <small className="positive">↑ 12.6% vs. yesterday</small>
        </article>
        <article className="panel">
          <span>OUTSTANDING</span>
          <strong>{formatIDRShort(outstanding)}</strong>
          <small>
            Across {payments.filter((p) => p.status === "Pending").length}{" "}
            pending folios
          </small>
        </article>
        <article className="panel">
          <span>TRANSACTIONS</span>
          <strong>{payments.length}</strong>
          <small>Cards, VA Transfer, QRIS &amp; Cash</small>
        </article>
      </section>

      <section className="panel list-panel">
        <div className="list-toolbar">
          <div>
            <h2 className="inline-panel-title">Recent transactions</h2>
            <p className="toolbar-subtitle">
              Payments received at {property.name}.
            </p>
          </div>
          <select
            aria-label="Filter by payment method"
            className="filter-select"
            onChange={(event) => setMethodFilter(event.target.value)}
            value={methodFilter}
          >
            <option value="All methods">All methods</option>
            <option value="Card">Card (Visa / Mastercard)</option>
            <option value="Bank transfer">Bank transfer</option>
            <option value="QRIS">QRIS</option>
            <option value="Cash">Cash</option>
          </select>
        </div>

        <div className="table-scroll">
          <table className="data-table full-table">
            <thead>
              <tr>
                <th>TRANSACTION</th>
                <th>GUEST</th>
                <th>DESCRIPTION</th>
                <th>AMOUNT</th>
                <th>METHOD</th>
                <th>STATUS</th>
                <th>
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((payment) => (
                <tr key={payment.id}>
                  <td>
                    {payment.id}
                    <small>{payment.timestamp}</small>
                  </td>
                  <td>
                    <span className="guest-name">{payment.guest}</span>
                  </td>
                  <td>{payment.description}</td>
                  <td>
                    <strong>{payment.amount}</strong>
                  </td>
                  <td>{payment.method}</td>
                  <td>
                    <Status value={payment.status} />
                  </td>
                  <td>
                    {payment.status === "Pending" ? (
                      <button
                        className="row-action solid-action"
                        onClick={() => onMarkPaid(payment.id)}
                        type="button"
                      >
                        Mark paid
                      </button>
                    ) : (
                      <span style={{ color: "var(--muted)", fontSize: 12 }}>
                        Settled
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td className="no-results" colSpan={7}>
                    No payments match your search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <DialogModal
        labelledBy="record-payment-title"
        onClose={() => setShowRecord(false)}
        open={showRecord}
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">FOLIO SETTLEMENT</p>
            <h1 id="record-payment-title">Record payment</h1>
            <p>Log a guest deposit or final stay settlement.</p>
          </div>
          <button
            aria-label="Close dialog"
            className="icon-button"
            onClick={() => setShowRecord(false)}
            type="button"
          >
            <Icon name="close" />
          </button>
        </div>
        <form className="reservation-form" onSubmit={handleRecord}>
          {saveError && (
            <p role="alert" style={{ color: "var(--wine)" }}>{saveError}</p>
          )}
          <label>
            Guest name
            <input autoFocus name="guest" placeholder="e.g. Nadia Putri" required />
          </label>
          <label>
            Description
            <input
              name="description"
              placeholder="e.g. Room 402 · Spa & Dining Folio"
              required
            />
          </label>
          <div className="form-grid">
            <label>
              Amount (IDR)
              <input
                defaultValue="4200000"
                min="100000"
                name="amountNum"
                required
                step="50000"
                type="number"
              />
            </label>
            <label>
              Method
              <select defaultValue="QRIS" name="method">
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
            <select defaultValue="Paid" name="status">
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>
          </label>
          <div className="dialog-actions">
            <button
              className="button button-quiet"
              onClick={() => setShowRecord(false)}
              type="button"
            >
              Cancel
            </button>
            <button className="button button-primary" type="submit">
              Save transaction
            </button>
          </div>
        </form>
      </DialogModal>
    </div>
  );
}

function ReportsPage({ property }: { property: PropertyInfo }) {
  const [period, setPeriod] = useState<"30d" | "90d" | "year">("year");
  const [activeMonth, setActiveMonth] = useState<number>(9);

  const datasets = {
    "30d": {
      gross: "IDR 248.6M",
      occupancy: "82.4%",
      adr: "IDR 5.1M",
      bars: [58, 66, 61, 74, 79, 86, 82, 88, 76, 94, 85, 91],
      labels: ["D3", "D6", "D9", "D12", "D15", "D18", "D21", "D24", "D27", "D28", "D29", "D30"],
      sources: [
        { name: "Direct booking", pct: 46, cls: "direct" },
        { name: "Booking.com", pct: 26, cls: "booking" },
        { name: "Agoda", pct: 16, cls: "agoda" },
        { name: "Corporate & Concierge", pct: 12, cls: "other" },
      ],
    },
    "90d": {
      gross: "IDR 684.2M",
      occupancy: "78.4%",
      adr: "IDR 4.8M",
      bars: [48, 62, 54, 71, 65, 84, 72, 78, 68, 90, 74, 86],
      labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10", "W11", "W12"],
      sources: [
        { name: "Direct booking", pct: 42, cls: "direct" },
        { name: "Booking.com", pct: 28, cls: "booking" },
        { name: "Agoda", pct: 18, cls: "agoda" },
        { name: "Corporate & Concierge", pct: 12, cls: "other" },
      ],
    },
    year: {
      gross: "IDR 2.84B",
      occupancy: "79.8%",
      adr: "IDR 4.9M",
      bars: [42, 62, 48, 77, 55, 88, 67, 73, 51, 95, 68, 84],
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      sources: [
        { name: "Direct booking", pct: 44, cls: "direct" },
        { name: "Booking.com", pct: 27, cls: "booking" },
        { name: "Agoda", pct: 17, cls: "agoda" },
        { name: "Corporate & Concierge", pct: 12, cls: "other" },
      ],
    },
  }[period];

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow={`${property.name.toUpperCase()} · PERFORMANCE ANALYTICS`}
        title="Reports"
        subtitle="Revenue momentum, occupancy trends, and booking channels."
        action={
          <select
            aria-label="Select reporting period"
            className="filter-select"
            onChange={(event) =>
              setPeriod(event.target.value as "30d" | "90d" | "year")
            }
            value={period}
          >
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="year">Full Year 2026</option>
          </select>
        }
      />

      <section className="report-metrics">
        <article className="panel">
          <span>GROSS REVENUE</span>
          <strong>{datasets.gross}</strong>
          <small className="positive">↑ 14.8% vs. previous period</small>
        </article>
        <article className="panel">
          <span>AVERAGE OCCUPANCY</span>
          <strong>{datasets.occupancy}</strong>
          <small className="positive">↑ 6.2% vs. previous period</small>
        </article>
        <article className="panel">
          <span>AVERAGE DAILY RATE</span>
          <strong>{datasets.adr}</strong>
          <small className="positive">↑ 3.1% vs. previous period</small>
        </article>
      </section>

      <section className="report-grid">
        <article className="panel report-panel">
          <PanelHeading
            title="Revenue overview"
            subtitle={`Selected: ${datasets.labels[activeMonth]} · IDR ${datasets.bars[activeMonth]}M`}
            action={
              <span className="chart-legend">
                <i /> Hover or click bar
              </span>
            }
          />
          <div
            className="bar-chart"
            role="img"
            aria-label="Interactive revenue bar chart"
          >
            <div className="chart-axis">
              <span>100M</span>
              <span>75M</span>
              <span>50M</span>
              <span>25M</span>
            </div>
            <div className="chart-columns">
              {datasets.bars.map((height, index) => (
                <div className="chart-column" key={datasets.labels[index]}>
                  <button
                    aria-label={`${datasets.labels[index]}: IDR ${height}M`}
                    className={`chart-bar ${
                      activeMonth === index ? "active" : ""
                    }`}
                    onClick={() => setActiveMonth(index)}
                    onMouseEnter={() => setActiveMonth(index)}
                    style={{ height: `${height}%` }}
                    type="button"
                  >
                    <span className="chart-tooltip">IDR {height}M</span>
                  </button>
                  <small>{datasets.labels[index]}</small>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="panel report-panel">
          <PanelHeading
            title="Booking sources"
            subtitle="Channel mix across active reservations"
          />
          <div className="source-list">
            {datasets.sources.map((src) => (
              <div key={src.name}>
                <span className={`source-dot ${src.cls}`} />
                {src.name} <b>{src.pct}%</b>
                <i>
                  <span style={{ width: `${src.pct}%` }} />
                </i>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}

export function HotelSection({
  page,
  property,
  search,
  reservations,
  rooms,
  guests,
  tasks,
  payments,
  onNewReservation,
  onCheckIn,
  onCheckOut,
  onCancelReservation,
  onCycleRoomStatus,
  onAddRoom,
  onAssignGuestToRoom,
  onAddGuest,
  onBookForGuest,
  onToggleTask,
  onAddTask,
  onAddPayment,
  onMarkPaid,
  onNotify,
}: {
  page:
    | "Reservations"
    | "Rooms"
    | "Guests"
    | "Housekeeping"
    | "Payments"
    | "Reports";
  property: PropertyInfo;
  search: string;
  reservations: Reservation[];
  rooms: RoomItem[];
  guests: GuestProfile[];
  tasks: HousekeepingTask[];
  payments: PaymentRecord[];
  onNewReservation: () => void;
  onCheckIn: (id: string) => void;
  onCheckOut: (id: string) => void;
  onCancelReservation: (id: string) => void;
  onCycleRoomStatus: (number: string) => void;
  onAddRoom: (room: RoomItem) => void;
  onAssignGuestToRoom: (room: RoomItem) => void;
  onAddGuest: (
    guest: Pick<GuestProfile, "name" | "email" | "phone" | "tier" | "preferences">,
  ) => Promise<void>;
  onBookForGuest: (guest: GuestProfile) => void;
  onToggleTask: (id: string) => void;
  onAddTask: (task: HousekeepingTask) => void;
  onAddPayment: (
    payment: Pick<PaymentRecord, "guest" | "description" | "amountNum" | "method" | "status">,
  ) => Promise<void>;
  onMarkPaid: (id: string) => Promise<void>;
  onNotify: (title: string, detail: string) => void;
}) {
  switch (page) {
    case "Reservations":
      return (
        <ReservationsPage
          onCancelReservation={onCancelReservation}
          onCheckIn={onCheckIn}
          onCheckOut={onCheckOut}
          onNewReservation={onNewReservation}
          onNotify={onNotify}
          property={property}
          reservations={reservations}
          search={search}
        />
      );
    case "Rooms":
      return (
        <RoomsPage
          onAddRoom={onAddRoom}
          onAssignGuestToRoom={onAssignGuestToRoom}
          onCycleRoomStatus={onCycleRoomStatus}
          property={property}
          rooms={rooms}
          search={search}
        />
      );
    case "Guests":
      return (
        <GuestsPage
          guests={guests}
          onAddGuest={onAddGuest}
          onBookForGuest={onBookForGuest}
          property={property}
          search={search}
        />
      );
    case "Housekeeping":
      return (
        <HousekeepingPage
          onAddTask={onAddTask}
          onToggleTask={onToggleTask}
          property={property}
          search={search}
          tasks={tasks}
        />
      );
    case "Payments":
      return (
        <PaymentsPage
          onAddPayment={onAddPayment}
          onMarkPaid={onMarkPaid}
          payments={payments}
          property={property}
          search={search}
        />
      );
    case "Reports":
      return <ReportsPage property={property} />;
    default:
      return null;
  }
}

export function NewReservationDialog({
  open,
  rooms,
  prefillRoom,
  prefillGuest,
  onClose,
  onCreate,
}: {
  open: boolean;
  rooms: RoomItem[];
  prefillRoom?: RoomItem | null;
  prefillGuest?: GuestProfile | null;
  onClose: () => void;
  onCreate: (reservation: Reservation) => void;
}) {
  const defaultRoom = prefillRoom ?? rooms[0];
  const [selectedRoomNum, setSelectedRoomNum] = useState(defaultRoom.number);
  const [checkIn, setCheckIn] = useState("2026-12-03");
  const [checkOut, setCheckOut] = useState("2026-12-06");

  const activeRoom =
    rooms.find((r) => r.number === selectedRoomNum) ?? defaultRoom;
  const { stay, nights } = formatStayRange(checkIn, checkOut);
  const estimatedTotal = Math.round(activeRoom.rateNum * nights * 1.11);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onCreate({
      id: nextCode("CV", 2900),
      guest: String(form.get("guest")).trim(),
      email: String(form.get("email")).trim(),
      phone: String(form.get("phone") ?? "").trim() || "+62 812-0000-0000",
      room: activeRoom.number,
      type: activeRoom.name,
      checkIn,
      checkOut,
      stay,
      nights,
      guests: Number(form.get("guests")),
      amountNum: estimatedTotal,
      amount: formatIDRShort(estimatedTotal),
      status: "Confirmed",
      arrival: String(form.get("arrival")) || "02:00 PM",
      source: form.get("source") as Reservation["source"],
      notes: String(form.get("notes") ?? "").trim(),
    });
  };

  return (
    <DialogModal
      labelledBy="reservation-dialog-title"
      onClose={onClose}
      open={open}
    >
      <div className="dialog-heading">
        <div>
          <p className="eyebrow">A NEW CHAPTER</p>
          <h1 id="reservation-dialog-title">New reservation</h1>
          <p>Instant rate calculation and live room assignment.</p>
        </div>
        <button
          aria-label="Close dialog"
          className="icon-button"
          onClick={onClose}
          type="button"
        >
          <Icon name="close" />
        </button>
      </div>
      <form className="reservation-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            Guest name
            <input
              autoFocus
              defaultValue={prefillGuest?.name ?? ""}
              name="guest"
              placeholder="e.g. Maya Pratama"
              required
            />
          </label>
          <label>
            Email address
            <input
              defaultValue={prefillGuest?.email ?? ""}
              name="email"
              placeholder="guest@email.com"
              required
              type="email"
            />
          </label>
        </div>

        <div className="form-grid">
          <label>
            Select Suite
            <select
              name="room"
              onChange={(event) => setSelectedRoomNum(event.target.value)}
              value={selectedRoomNum}
            >
              {rooms.map((room) => (
                <option key={room.number} value={room.number}>
                  {room.number} · {room.name} ({room.rate}/night)
                </option>
              ))}
            </select>
          </label>
          <label>
            Booking Source
            <select defaultValue="Direct booking" name="source">
              <option value="Direct booking">Direct booking</option>
              <option value="Booking.com">Booking.com</option>
              <option value="Agoda">Agoda</option>
              <option value="Corporate">Corporate</option>
            </select>
          </label>
        </div>

        <div className="form-grid">
          <label>
            Check-in date
            <input
              min="2026-12-01"
              name="checkIn"
              onChange={(event) => setCheckIn(event.target.value)}
              required
              type="date"
              value={checkIn}
            />
          </label>
          <label>
            Check-out date
            <input
              min={checkIn}
              name="checkOut"
              onChange={(event) => setCheckOut(event.target.value)}
              required
              type="date"
              value={checkOut}
            />
          </label>
        </div>

        <div className="form-grid">
          <label>
            Guests
            <select defaultValue="2" name="guests">
              <option value="1">1 guest</option>
              <option value="2">2 guests</option>
              <option value="3">3 guests</option>
              <option value="4">4 guests</option>
            </select>
          </label>
          <label>
            Estimated arrival
            <select defaultValue="02:00 PM" name="arrival">
              <option value="11:00 AM">11:00 AM</option>
              <option value="02:00 PM">02:00 PM</option>
              <option value="04:00 PM">04:00 PM</option>
              <option value="07:00 PM">07:00 PM</option>
            </select>
          </label>
        </div>

        <label>
          Notes (optional)
          <input
            defaultValue={prefillGuest?.preferences ?? ""}
            name="notes"
            placeholder="Special requests, airport transfer, celebration..."
          />
        </label>

        <div className="price-summary-box">
          <div className="price-row">
            <span>
              {activeRoom.name} ({formatIDRFull(activeRoom.rateNum)} × {nights}{" "}
              nights)
            </span>
            <span>{formatIDRFull(activeRoom.rateNum * nights)}</span>
          </div>
          <div className="price-row total">
            <span>Estimated Total (incl. 11% tax)</span>
            <strong>{formatIDRFull(estimatedTotal)}</strong>
          </div>
        </div>

        <div className="dialog-actions">
          <button
            className="button button-quiet"
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button className="button button-primary" type="submit">
            Create reservation
          </button>
        </div>
      </form>
    </DialogModal>
  );
}
