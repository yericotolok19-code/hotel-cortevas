"use client";

import { Icon } from "@/components/icons";
import {
  formatIDRShort,
  type ActivityItem,
  type HousekeepingTask,
  type PaymentRecord,
  type Reservation,
  type RoomItem,
} from "@/components/hotel-data";

export type OverviewSectionKey =
  | "Reservations"
  | "Rooms"
  | "Guests"
  | "Housekeeping"
  | "Payments"
  | "Users";

function StatusPill({ value }: { value: string }) {
  const mod = value.toLowerCase().replaceAll(" ", "-");
  return <span className={`status-pill status-${mod}`}>{value}</span>;
}

export function HotelPulseOverview({
  eyebrow,
  title,
  subtitle,
  headerAction,
  reservations,
  rooms,
  tasks,
  payments,
  activities,
  onNavigateSection,
  footerSlot,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  headerAction?: React.ReactNode;
  reservations: Reservation[];
  rooms: RoomItem[];
  tasks: HousekeepingTask[];
  payments: PaymentRecord[];
  activities: ActivityItem[];
  onNavigateSection?: (section: OverviewSectionKey) => void;
  footerSlot?: React.ReactNode;
}) {
  const paidPayments = payments.filter((p) => p.status === "Paid");
  const pendingPayments = payments.length - paidPayments.length;
  const paidRevenue = paidPayments.reduce((sum, p) => sum + p.amountNum, 0);

  const occupiedCount = rooms.filter((r) => r.status === "Occupied").length;
  const reservedCount = rooms.filter((r) => r.status === "Reserved").length;
  const availableCount = rooms.filter((r) => r.status === "Available").length;
  const cleaningCount = rooms.filter((r) => r.status === "Cleaning").length;
  const maintenanceCount = rooms.filter((r) => r.status === "Maintenance").length;
  const barTotal = Math.max(1, rooms.length);
  const occupancyPercent = rooms.length
    ? Math.round(((occupiedCount + reservedCount) / rooms.length) * 100)
    : 0;

  const confirmedStays = reservations.filter((r) => r.status === "Confirmed");
  const inHouseStays = reservations.filter((r) => r.status === "Checked in");
  const activeStays = [...inHouseStays, ...confirmedStays];

  const pendingTasks = tasks.filter((t) => !t.done);
  const completedTasksCount = tasks.length - pendingTasks.length;
  const taskProgressPercent = tasks.length
    ? Math.round((completedTasksCount / tasks.length) * 100)
    : 100;
  const urgentTasksCount = pendingTasks.filter(
    (t) => t.priority === "High" || t.priority === "Attention",
  ).length;

  const sortedPendingTasks = [...pendingTasks].sort((a, b) => {
    const rank = (priority: HousekeepingTask["priority"]) =>
      priority === "High" ? 0 : priority === "Attention" ? 1 : 2;
    return rank(a.priority) - rank(b.priority);
  });

  return (
    <div className="animate-in">
      <header className="page-heading">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="heading-subtitle">{subtitle}</p>
        </div>
        {headerAction && <div className="heading-actions">{headerAction}</div>}
      </header>

      <section className="hotel-pulse-strip" aria-label="Live hotel pulse">
        <div className="pulse-chip">
          <span className="pulse-dot pulse-dot-green" />
          <div>
            <strong>{availableCount} suites ready</strong>
            <small>Available for immediate check-in</small>
          </div>
        </div>
        <div className="pulse-chip">
          <span className="pulse-dot pulse-dot-wine" />
          <div>
            <strong>{inHouseStays.length} guests in-house</strong>
            <small>Currently checked in</small>
          </div>
        </div>
        <div className="pulse-chip">
          <span className="pulse-dot pulse-dot-gold" />
          <div>
            <strong>{confirmedStays.length} arrivals expected</strong>
            <small>Confirmed upcoming stays</small>
          </div>
        </div>
        <div className="pulse-chip">
          <span className="pulse-dot pulse-dot-amber" />
          <div>
            <strong>{pendingTasks.length} rooms need care</strong>
            <small>
              {urgentTasksCount > 0
                ? `${urgentTasksCount} priority queued`
                : "All queues normal"}
            </small>
          </div>
        </div>
      </section>

      <section className="metric-grid" aria-label="Hotel key metrics">
        <article
          className={`metric-card metric-card-featured ${
            onNavigateSection ? "metric-clickable" : ""
          }`}
          onClick={() => onNavigateSection?.("Payments")}
        >
          <div className="metric-top">
            <span className="metric-label">Collected revenue</span>
            <span className="metric-icon">
              <Icon name="card" />
            </span>
          </div>
          <strong className="metric-value revenue-value">
            {formatIDRShort(paidRevenue)}
          </strong>
          <div className="metric-foot">
            <span>{paidPayments.length} paid</span>
            <span className="metric-mini">{pendingPayments} pending</span>
          </div>
          <div className="metric-bottom-note">
            From {payments.length} recorded transactions
          </div>
        </article>

        <article
          className={`metric-card ${onNavigateSection ? "metric-clickable" : ""}`}
          onClick={() => onNavigateSection?.("Rooms")}
        >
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
            <span>{occupiedCount + reservedCount} active</span>
            <span className="metric-mini">{availableCount} ready</span>
          </div>
          <div className="progress-track">
            <span style={{ width: `${occupancyPercent}%` }} />
          </div>
        </article>

        <article
          className={`metric-card ${onNavigateSection ? "metric-clickable" : ""}`}
          onClick={() => onNavigateSection?.("Reservations")}
        >
          <div className="metric-top">
            <span className="metric-label">Active stays</span>
            <span className="metric-icon">
              <Icon name="calendar" />
            </span>
          </div>
          <strong className="metric-value">{activeStays.length}</strong>
          <div className="metric-foot">
            <span>{inHouseStays.length} in house</span>
            <span className="metric-mini">{confirmedStays.length} arriving</span>
          </div>
          <div className="metric-bottom-note">
            {reservations.length} total bookings in system
          </div>
        </article>

        <article
          className={`metric-card ${onNavigateSection ? "metric-clickable" : ""}`}
          onClick={() => onNavigateSection?.("Housekeeping")}
        >
          <div className="metric-top">
            <span className="metric-label">Housekeeping done</span>
            <span className="metric-icon">
              <Icon name="sparkles" />
            </span>
          </div>
          <strong className="metric-value">
            {taskProgressPercent}
            <span>%</span>
          </strong>
          <div className="metric-foot">
            <span>{completedTasksCount} completed</span>
            <span className="metric-mini">{pendingTasks.length} remaining</span>
          </div>
          <div className="progress-track">
            <span style={{ width: `${taskProgressPercent}%` }} />
          </div>
        </article>
      </section>

      <section className="manager-dashboard-grid">
        <article className="panel manager-dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Room availability</h2>
              <p>
                {availableCount} of {rooms.length} suites ready for guests right now
              </p>
            </div>
            {onNavigateSection && (
              <button
                className="text-button"
                onClick={() => onNavigateSection("Rooms")}
                type="button"
              >
                Manage <Icon name="arrow" size={14} />
              </button>
            )}
          </div>

          <div
            aria-label="Room status distribution"
            className="occupancy-bar manager-occupancy-bar"
          >
            <span
              className="occupied"
              style={{
                width: `${((occupiedCount + reservedCount) / barTotal) * 100}%`,
              }}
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
            <span>
              <i className="legend-dot occupied-dot" />
              Occupied / Reserved <b>{occupiedCount + reservedCount}</b>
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
        </article>

        <article className="panel manager-dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Current &amp; upcoming stays</h2>
              <p>{activeStays.length} guests checked in or arriving soon</p>
            </div>
            {onNavigateSection && (
              <button
                className="text-button"
                onClick={() => onNavigateSection("Reservations")}
                type="button"
              >
                View all <Icon name="arrow" size={14} />
              </button>
            )}
          </div>

          <div className="overview-stay-list">
            {activeStays.slice(0, 4).map((stay) => (
              <div className="overview-stay-row" key={stay.id}>
                <div className="overview-stay-main">
                  <strong>
                    {stay.guest}
                    {stay.vip && <span className="vip-tag">VIP</span>}
                  </strong>
                  <small>
                    Suite {stay.room} · {stay.type} · {stay.stay}
                  </small>
                </div>
                <StatusPill value={stay.status} />
              </div>
            ))}
            {activeStays.length === 0 && (
              <p className="manager-empty-state">
                No active stays or upcoming arrivals right now.
              </p>
            )}
          </div>
        </article>

        <article className="panel manager-dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent hotel activity</h2>
              <p>Live updates from front desk, housekeeping &amp; bookings</p>
            </div>
          </div>

          <div className="activity-feed">
            {activities.slice(0, 5).map((activity) => (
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
                <span className="activity-label">{activity.tag}</span>
              </div>
            ))}
            {activities.length === 0 && (
              <p className="manager-empty-state">
                No recent hotel activity recorded yet.
              </p>
            )}
          </div>
        </article>

        <article className="panel manager-dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Housekeeping queue</h2>
              <p>
                {pendingTasks.length === 0
                  ? "Every suite has been serviced"
                  : `${pendingTasks.length} suites waiting for housekeeping`}
              </p>
            </div>
            {onNavigateSection && (
              <button
                className="text-button"
                onClick={() => onNavigateSection("Housekeeping")}
                type="button"
              >
                Manage <Icon name="arrow" size={14} />
              </button>
            )}
          </div>

          <div className="manager-task-list">
            {sortedPendingTasks.slice(0, 5).map((task) => (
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
                <StatusPill value={task.priority} />
              </div>
            ))}
            {sortedPendingTasks.length === 0 && (
              <p className="manager-empty-state">
                All housekeeping tasks are complete.
              </p>
            )}
          </div>
        </article>
      </section>

      {footerSlot}
    </div>
  );
}
