"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import { Icon } from "@/components/icons";

export type BookingStatus = "Confirmed" | "Checked in" | "Checked out" | "Cancelled";

export type Reservation = {
  id: string;
  guest: string;
  email: string;
  room: string;
  type: string;
  stay: string;
  guests: number;
  amount: string;
  status: BookingStatus;
  arrival: string;
};

export const initialReservations: Reservation[] = [
  { id: "CV-2841", guest: "Nadia Putri", email: "nadia.putri@email.com", room: "402", type: "Executive Suite", stay: "Dec 3 – Dec 6, 2026", guests: 2, amount: "IDR 18.9M", status: "Confirmed", arrival: "10:30 AM" },
  { id: "CV-2839", guest: "Michael Tan", email: "michael.tan@email.com", room: "305", type: "Grand Deluxe", stay: "Dec 3 – Dec 5, 2026", guests: 1, amount: "IDR 8.4M", status: "Confirmed", arrival: "11:00 AM" },
  { id: "CV-2837", guest: "Siti Rahmawati", email: "siti.r@email.com", room: "218", type: "Deluxe Room", stay: "Dec 3 – Dec 7, 2026", guests: 2, amount: "IDR 12.8M", status: "Confirmed", arrival: "12:15 PM" },
  { id: "CV-2833", guest: "Daniel Wijaya", email: "daniel.w@email.com", room: "801", type: "Presidential Suite", stay: "Dec 3 – Dec 8, 2026", guests: 3, amount: "IDR 70.0M", status: "Confirmed", arrival: "02:00 PM" },
  { id: "CV-2828", guest: "Grace Lim", email: "grace.lim@email.com", room: "605", type: "Junior Suite", stay: "Dec 2 – Dec 4, 2026", guests: 2, amount: "IDR 11.0M", status: "Checked in", arrival: "Yesterday" },
  { id: "CV-2825", guest: "Arif Setiawan", email: "arif.s@email.com", room: "406", type: "Grand Deluxe", stay: "Dec 1 – Dec 3, 2026", guests: 2, amount: "IDR 8.4M", status: "Checked out", arrival: "Yesterday" },
];

const rooms = [
  { number: "301", floor: "Floor 3", name: "Deluxe Room", rate: "IDR 3.2M", size: "42 m²", bed: "King Bed", view: "Garden View", guests: "2 Guests", status: "Available", action: "Assign guest", photo: "/cortevas_room_deluxe_960x540.jpeg" },
  { number: "402", floor: "Floor 4", name: "Executive Suite", rate: "IDR 6.3M", size: "68 m²", bed: "King + Lounge", view: "City Skyline", guests: "3 Guests", status: "Occupied", action: "View stay", photo: "/cortevas_room_executive_suite_960x540.jpeg" },
  { number: "801", floor: "Floor 8", name: "Presidential Suite", rate: "IDR 14.0M", size: "120 m²", bed: "2 King Suites", view: "Pool Terrace", guests: "4 Guests", status: "Reserved", action: "Check in", photo: "/cortevas_room_presidential_suite_960x540.jpeg" },
  { number: "305", floor: "Floor 3", name: "Grand Deluxe", rate: "IDR 4.2M", size: "48 m²", bed: "King / Twin", view: "Pool View", guests: "2 Guests", status: "Cleaning", action: "Mark ready", photo: "/cortevas_room_deluxe_960x540.jpeg" },
  { number: "605", floor: "Floor 6", name: "Junior Suite", rate: "IDR 5.5M", size: "54 m²", bed: "King Bed", view: "City View", guests: "2 Guests", status: "Occupied", action: "Check out", photo: "/cortevas_room_junior_suite_960x540.jpeg" },
  { number: "406", floor: "Floor 4", name: "Grand Deluxe", rate: "IDR 4.2M", size: "48 m²", bed: "King Bed", view: "Garden View", guests: "2 Guests", status: "Maintenance", action: "Update status", photo: "/cortevas_room_deluxe_960x540.jpeg" },
];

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

export function Dashboard({
  reservations,
  onNewReservation,
  onCheckIn,
  onViewReservations,
}: {
  reservations: Reservation[];
  onNewReservation: () => void;
  onCheckIn: (id: string) => void;
  onViewReservations: () => void;
}) {
  const arrivals = reservations.filter((item) => item.status === "Confirmed").slice(0, 4);

  return (
    <>
      <header className="page-heading">
        <div>
          <p className="eyebrow">THURSDAY, 3 DECEMBER 2026</p>
          <h1>Good morning, Rania <span><Icon name="sparkles" size={15} /></span></h1>
          <p className="heading-subtitle">
            Here&apos;s what&apos;s happening at Cortevas today.
          </p>
        </div>
        <button className="button button-primary" onClick={onNewReservation} type="button">
          <Icon name="plus" size={17} />
          New reservation
        </button>
      </header>

      <section className="metric-grid" aria-label="Today's hotel summary">
        <article className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Occupancy</span>
            <span className="metric-icon"><Icon name="bed" /></span>
          </div>
          <strong className="metric-value">82<span>%</span></strong>
          <div className="metric-foot">
            <span className="metric-trend">↑ 8.4%</span>
            <span>from last week</span>
            <span className="metric-mini">41 / 50 rooms</span>
          </div>
          <div className="progress-track"><span style={{ width: "82%" }} /></div>
        </article>
        <article className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Arrivals today</span>
            <span className="metric-icon"><Icon name="arrow" /></span>
          </div>
          <strong className="metric-value">12</strong>
          <div className="metric-foot">
            <span>4 checked in</span>
            <span className="metric-mini">8 expected</span>
          </div>
          <div className="metric-bottom-note">Your next arrival is at 10:30 AM</div>
        </article>
        <article className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Departures</span>
            <span className="metric-icon"><Icon name="calendar" /></span>
          </div>
          <strong className="metric-value">08</strong>
          <div className="metric-foot">
            <span>3 checked out</span>
            <span className="metric-mini">5 remaining</span>
          </div>
          <div className="metric-bottom-note">3 rooms need housekeeping</div>
        </article>
        <article className="metric-card revenue-card">
          <div className="metric-top">
            <span className="metric-label">Revenue today</span>
            <span className="metric-icon"><Icon name="card" /></span>
          </div>
          <strong className="metric-value revenue-value">IDR 24.8<span>M</span></strong>
          <div className="metric-foot">
            <span className="metric-trend">↑ 12.6%</span>
            <span>vs. yesterday</span>
          </div>
          <div className="metric-bottom-note">From 32 completed transactions</div>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="panel arrival-panel">
          <PanelHeading
            title="Today's arrivals"
            subtitle="Guests expected to check in today"
            action={<button className="text-button" onClick={onViewReservations} type="button">View all <Icon name="arrow" size={15} /></button>}
          />
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>GUEST</th><th>ROOM</th><th>ARRIVAL</th><th>STATUS</th><th><span className="sr-only">Action</span></th></tr></thead>
              <tbody>
                {arrivals.map((item) => (
                  <tr key={item.id}>
                    <td><span className="guest-name">{item.guest}</span><small>{item.id} · {item.guests} guests</small></td>
                    <td>{item.room}<small>{item.type}</small></td>
                    <td>{item.arrival}</td>
                    <td><Status value={item.status} /></td>
                    <td><button className="row-action" onClick={() => onCheckIn(item.id)} type="button">Check in</button></td>
                  </tr>
                ))}
                {arrivals.length === 0 && <tr><td colSpan={5}>No upcoming arrivals found.</td></tr>}
              </tbody>
            </table>
          </div>
        </article>

        <article className="panel occupancy-panel">
          <PanelHeading title="Room status" subtitle="Live overview · 50 total rooms" action={<button className="icon-button" disabled type="button" aria-label="Room status options">···</button>} />
          <div className="occupancy-total"><strong>41 <span>/ 50</span></strong><span className="metric-trend">82% occupied</span></div>
          <div className="occupancy-bar" aria-label="82 percent of rooms occupied"><span className="occupied" /><span className="available" /><span className="cleaning" /><span className="maintenance" /></div>
          <div className="legend-grid">
            <span><i className="legend-dot occupied-dot" />Occupied <b>31</b></span>
            <span><i className="legend-dot available-dot" />Available <b>6</b></span>
            <span><i className="legend-dot cleaning-dot" />Cleaning <b>3</b></span>
            <span><i className="legend-dot maintenance-dot" />Maintenance <b>2</b></span>
          </div>
          <div className="occupancy-divider" />
          <div className="room-focus">
            <span className="room-focus-icon"><Icon name="sparkles" size={16} /></span>
            <span><strong>3 rooms need attention</strong><small>Housekeeping is ready to assign</small></span>
            <Icon name="chevron" size={15} />
          </div>
        </article>
      </section>

      <section className="panel activity-panel">
        <PanelHeading title="Recent activity" subtitle="Updates from across your property" />
        <div className="activity-list">
          <span className="activity-avatar activity-avatar-wine">RA</span>
          <p><strong>Rania Adinata</strong> checked in <strong>Nadia Putri</strong> to room 402 <small>12 minutes ago</small></p>
          <span className="activity-label">CHECK-IN</span>
        </div>
      </section>
    </>
  );
}

function ReservationsPage({
  reservations,
  search,
  onNewReservation,
  onCheckIn,
}: {
  reservations: Reservation[];
  search: string;
  onNewReservation: () => void;
  onCheckIn: (id: string) => void;
}) {
  const [filter, setFilter] = useState("All reservations");
  const filters = ["All reservations", "Confirmed", "Checked in", "Checked out"];
  const visible = reservations.filter((item) => {
    const matchesSearch = `${item.guest} ${item.email} ${item.id} ${item.room}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (filter === "All reservations" || item.status === filter);
  });

  return (
    <>
      <PageHeader title="Reservations" subtitle="Keep every stay running smoothly." action={<button className="button button-primary" onClick={onNewReservation} type="button"><Icon name="plus" size={16} />New reservation</button>} />
      <section className="panel list-panel">
        <div className="list-toolbar">
          <div className="filter-tabs" role="group" aria-label="Filter reservations">
            {filters.map((item) => <button aria-pressed={filter === item} className={filter === item ? "filter-tab selected" : "filter-tab"} key={item} onClick={() => setFilter(item)} type="button">{item}</button>)}
          </div>
          <span className="list-count">{visible.length} stays</span>
        </div>
        <div className="table-scroll">
          <table className="data-table full-table">
            <thead><tr><th>GUEST</th><th>ROOM</th><th>STAY DATES</th><th>GUESTS</th><th>AMOUNT</th><th>STATUS</th><th><span className="sr-only">Action</span></th></tr></thead>
            <tbody>{visible.map((item) => (
              <tr key={item.id}>
                <td><span className="guest-name">{item.guest}</span><small>{item.id} · {item.email}</small></td>
                <td>{item.room}<small>{item.type}</small></td>
                <td>{item.stay}</td>
                <td>{item.guests} guests</td>
                <td>{item.amount}</td>
                <td><Status value={item.status} /></td>
                <td>{item.status === "Confirmed" ? <button className="row-action" onClick={() => onCheckIn(item.id)} type="button">Check in</button> : <button className="icon-button" aria-label={`More options for ${item.guest}`} type="button">···</button>}</td>
              </tr>
            ))}{visible.length === 0 && <tr><td className="no-results" colSpan={7}>No reservations match your search.</td></tr>}</tbody>
          </table>
        </div>
        <div className="table-footer"><span>Showing {visible.length} of {reservations.length} reservations</span><button className="text-button" disabled type="button">Export list <Icon name="arrow" size={15} /></button></div>
      </section>
    </>
  );
}

function RoomsPage({ search }: { search: string }) {
  const [roomStates, setRoomStates] = useState(rooms);
  const visible = roomStates.filter((room) => `${room.number} ${room.name} ${room.floor} ${room.status}`.toLowerCase().includes(search.toLowerCase()));
  const setNextState = (number: string) => setRoomStates((items) => items.map((room) => {
    if (room.number !== number) return room;
    const nextStatus: Record<string, string> = {
      Available: "Reserved",
      Reserved: "Occupied",
      Occupied: "Cleaning",
      Cleaning: "Available",
      Maintenance: "Available",
    };
    return { ...room, status: nextStatus[room.status] ?? room.status };
  }));
  const actionFor = (status: string) => ({
    Available: "Assign guest",
    Reserved: "Check in",
    Occupied: "Check out",
    Cleaning: "Mark ready",
    Maintenance: "Update status",
  })[status] ?? "Update status";

  return (
    <>
      <PageHeader title="Rooms" subtitle="A clear view of every room in your property." action={<button className="button button-primary" disabled type="button"><Icon name="plus" size={16} />Add room</button>} />
      <section className="room-summary">
        <span><i className="legend-dot occupied-dot" /><b>31</b> Occupied</span>
        <span><i className="legend-dot available-dot" /><b>6</b> Available</span>
        <span><i className="legend-dot cleaning-dot" /><b>3</b> Cleaning</span>
        <span><i className="legend-dot maintenance-dot" /><b>2</b> Maintenance</span>
        <button className="filter-select" disabled type="button">All floors <Icon name="chevron" size={14} /></button>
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
              <span className="room-number">{room.number} · {room.floor}</span>
              <Status value={room.status} />
            </div>
            <div className="room-info">
              <div className="room-title"><h2>{room.name}</h2><strong>{room.rate}<small>/night</small></strong></div>
              <div className="room-details"><span><Icon name="grid" size={13} />{room.size}</span><span><Icon name="bed" size={13} />{room.bed}</span><span><Icon name="sparkles" size={13} />{room.view}</span><span><Icon name="users" size={13} />{room.guests}</span></div>
            </div>
            <div className="room-card-footer">
              <span className="room-amenities"><Icon name="wifi" size={14} /><Icon name="coffee" size={14} /><Icon name="leaf" size={14} /></span>
              <button className={room.status === "Available" || room.status === "Reserved" ? "row-action solid-action" : "row-action"} onClick={() => setNextState(room.number)} type="button">{actionFor(room.status)}</button>
            </div>
          </article>
        ))}
        {visible.length === 0 && <p className="no-results">No rooms match your search.</p>}
      </section>
    </>
  );
}

function GuestsPage({ search }: { search: string }) {
  const guests = [
    ["Nadia Putri", "nadia.putri@email.com", "CV-2841", "3 stays", "IDR 32.4M", "Dec 3, 2026"],
    ["Michael Tan", "michael.tan@email.com", "CV-2839", "1 stay", "IDR 8.4M", "Dec 3, 2026"],
    ["Siti Rahmawati", "siti.r@email.com", "CV-2837", "5 stays", "IDR 46.2M", "Dec 3, 2026"],
    ["Daniel Wijaya", "daniel.w@email.com", "CV-2833", "2 stays", "IDR 70.0M", "Dec 3, 2026"],
    ["Grace Lim", "grace.lim@email.com", "CV-2828", "7 stays", "IDR 58.2M", "Dec 2, 2026"],
  ];
  const visible = guests.filter((guest) => guest.join(" ").toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <PageHeader title="Guests" subtitle="Get to know the people who make every stay special." action={<button className="button button-primary" disabled type="button"><Icon name="plus" size={16} />Add guest</button>} />
      <section className="panel list-panel">
        <div className="list-toolbar"><div><h2 className="inline-panel-title">Guest directory</h2><p className="toolbar-subtitle">A little more personal, every visit.</p></div><span className="list-count">{visible.length} guests</span></div>
        <div className="table-scroll"><table className="data-table full-table"><thead><tr><th>GUEST</th><th>LAST RESERVATION</th><th>STAYS</th><th>LIFETIME VALUE</th><th>LAST VISIT</th><th><span className="sr-only">Action</span></th></tr></thead>
          <tbody>{visible.map((guest) => <tr key={guest[2]}><td><span className="guest-cell"><span className="avatar">{guest[0].split(" ").map((part) => part[0]).join("")}</span><span><span className="guest-name">{guest[0]}</span><small>{guest[1]}</small></span></span></td><td>{guest[2]}</td><td>{guest[3]}</td><td>{guest[4]}</td><td>{guest[5]}</td><td><button className="row-action" disabled type="button">View profile</button></td></tr>)}{visible.length === 0 && <tr><td className="no-results" colSpan={6}>No guests match your search.</td></tr>}</tbody>
        </table></div>
      </section>
    </>
  );
}

function HousekeepingPage() {
  const [ready, setReady] = useState<string[]>([]);
  const tasks = [
    { room: "305", name: "Grand Deluxe", task: "Full room cleaning", assigned: "Maya S.", time: "Due 10:45 AM", priority: "High" },
    { room: "218", name: "Deluxe Room", task: "Turn-down service", assigned: "Lina P.", time: "Due 11:15 AM", priority: "Normal" },
    { room: "406", name: "Grand Deluxe", task: "Maintenance check", assigned: "Budi K.", time: "Due 12:00 PM", priority: "Attention" },
    { room: "512", name: "Deluxe Room", task: "Full room cleaning", assigned: "Unassigned", time: "Due 01:30 PM", priority: "Normal" },
  ];
  return (
    <>
      <PageHeader title="Housekeeping" subtitle="The little details that make a stay feel like home." action={<button className="button button-primary" disabled type="button"><Icon name="plus" size={16} />Assign task</button>} />
      <section className="task-stats"><article className="panel"><span>TO CLEAN</span><strong>03</strong><small>Ready for assignment</small></article><article className="panel"><span>IN PROGRESS</span><strong>06</strong><small>Across 4 floors</small></article><article className="panel"><span>READY</span><strong>18</strong><small>Rooms guest-ready</small></article></section>
      <section className="panel list-panel"><PanelHeading title="Today's room tasks" subtitle="Thursday · 3 December" action={<button className="filter-select" disabled type="button">All tasks <Icon name="chevron" size={14} /></button>} />
        <div className="task-list">{tasks.map((task) => <article className="task-row" key={task.room}>
          <span className="task-room">{task.room}</span><span className="task-description"><strong>{task.task}</strong><small>{task.name} · {task.assigned}</small></span><span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span><span className="task-time"><Icon name="clock" size={14} />{task.time}</span><button className={ready.includes(task.room) ? "row-action task-done" : "row-action"} onClick={() => setReady((items) => items.includes(task.room) ? items.filter((room) => room !== task.room) : [...items, task.room])} type="button">{ready.includes(task.room) ? "Ready" : "Mark ready"}</button>
        </article>)}</div>
      </section>
    </>
  );
}

function PaymentsPage({ search }: { search: string }) {
  const payments = [
    ["TX-9134", "Nadia Putri", "Room 402 · 3 nights", "IDR 18,900,000", "Card · Visa", "Paid"],
    ["TX-9132", "Michael Tan", "Room 305 · 2 nights", "IDR 8,400,000", "Bank transfer", "Paid"],
    ["TX-9128", "Daniel Wijaya", "Room 801 · 5 nights", "IDR 70,000,000", "Card · Mastercard", "Pending"],
    ["TX-9123", "Grace Lim", "Room 605 · 2 nights", "IDR 11,000,000", "Cash", "Paid"],
  ];
  const visible = payments.filter((payment) => payment.join(" ").toLowerCase().includes(search.toLowerCase()));
  return (
    <>
      <PageHeader title="Payments" subtitle="A clear picture of every transaction." action={<button className="button button-primary" disabled type="button"><Icon name="plus" size={16} />Record payment</button>} />
      <section className="payment-metrics"><article className="panel"><span>COLLECTED TODAY</span><strong>IDR 24.8M</strong><small className="positive">↑ 12.6% from yesterday</small></article><article className="panel"><span>OUTSTANDING</span><strong>IDR 8.2M</strong><small>Across 5 reservations</small></article><article className="panel"><span>TRANSACTIONS</span><strong>32</strong><small>3 payment methods</small></article></section>
      <section className="panel list-panel"><div className="list-toolbar"><div><h2 className="inline-panel-title">Recent transactions</h2><p className="toolbar-subtitle">Payments received at Cortevas Jakarta.</p></div><button className="filter-select" disabled type="button">All methods <Icon name="chevron" size={14} /></button></div>
        <div className="table-scroll"><table className="data-table full-table"><thead><tr><th>TRANSACTION</th><th>GUEST</th><th>DESCRIPTION</th><th>AMOUNT</th><th>METHOD</th><th>STATUS</th></tr></thead><tbody>{visible.map((payment) => <tr key={payment[0]}><td>{payment[0]}<small>Dec 3, 2026 · 09:42 AM</small></td><td><span className="guest-name">{payment[1]}</span></td><td>{payment[2]}</td><td>{payment[3]}</td><td>{payment[4]}</td><td><Status value={payment[5]} /></td></tr>)}{visible.length === 0 && <tr><td className="no-results" colSpan={6}>No payments match your search.</td></tr>}</tbody></table></div>
      </section>
    </>
  );
}

function ReportsPage() {
  const bars = [40, 62, 48, 77, 55, 88, 67, 73, 51, 92, 63, 81];
  return (
    <>
      <PageHeader title="Reports" subtitle="Small insights, better stays." action={<button className="filter-select" disabled type="button">Last 30 days <Icon name="chevron" size={14} /></button>} />
      <section className="report-metrics"><article className="panel"><span>GROSS REVENUE</span><strong>IDR 684.2M</strong><small className="positive">↑ 14.8% vs. previous period</small></article><article className="panel"><span>AVERAGE OCCUPANCY</span><strong>78.4%</strong><small className="positive">↑ 6.2% vs. previous period</small></article><article className="panel"><span>AVERAGE DAILY RATE</span><strong>IDR 4.8M</strong><small className="positive">↑ 3.1% vs. previous period</small></article></section>
      <section className="report-grid">
        <article className="panel report-panel"><PanelHeading title="Revenue overview" subtitle="Monthly revenue · IDR millions" action={<span className="chart-legend"><i /> This year</span>} />
          <div className="bar-chart" role="img" aria-label="Monthly revenue chart showing a generally upward trend">
            <div className="chart-axis"><span>80M</span><span>60M</span><span>40M</span><span>20M</span></div>
            <div className="chart-columns">{bars.map((height, index) => <div className="chart-column" key={index}><span style={{ height: `${height}%` }} /><small>{["J","F","M","A","M","J","J","A","S","O","N","D"][index]}</small></div>)}</div>
          </div>
        </article>
        <article className="panel report-panel"><PanelHeading title="Booking sources" subtitle="Where your guests find you" />
          <div className="source-list"><div><span className="source-dot direct" />Direct booking <b>42%</b><i><span style={{ width: "42%" }} /></i></div><div><span className="source-dot booking" />Booking.com <b>28%</b><i><span style={{ width: "28%" }} /></i></div><div><span className="source-dot agoda" />Agoda <b>18%</b><i><span style={{ width: "18%" }} /></i></div><div><span className="source-dot other" />Other channels <b>12%</b><i><span style={{ width: "12%" }} /></i></div></div>
        </article>
      </section>
    </>
  );
}

function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action: React.ReactNode }) {
  return <header className="page-heading"><div><p className="eyebrow">CORTEVAS JAKARTA · THURSDAY, 3 DECEMBER 2026</p><h1>{title}</h1><p className="heading-subtitle">{subtitle}</p></div>{action}</header>;
}

export function HotelSection({
  page,
  search,
  reservations,
  onNewReservation,
  onCheckIn,
}: {
  page: "Reservations" | "Rooms" | "Guests" | "Housekeeping" | "Payments" | "Reports";
  search: string;
  reservations: Reservation[];
  onNewReservation: () => void;
  onCheckIn: (id: string) => void;
}) {
  switch (page) {
    case "Reservations":
      return <ReservationsPage reservations={reservations} search={search} onNewReservation={onNewReservation} onCheckIn={onCheckIn} />;
    case "Rooms":
      return <RoomsPage search={search} />;
    case "Guests":
      return <GuestsPage search={search} />;
    case "Housekeeping":
      return <HousekeepingPage />;
    case "Payments":
      return <PaymentsPage search={search} />;
    case "Reports":
      return <ReportsPage />;
    default:
      return null;
  }
}

export function NewReservationDialog({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (reservation: Reservation) => void;
}) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onCreate({
      id: `CV-${Math.floor(2900 + Math.random() * 100)}`,
      guest: String(form.get("guest")),
      email: String(form.get("email")),
      room: String(form.get("room")),
      type: String(form.get("type")),
      stay: String(form.get("stay")),
      guests: Number(form.get("guests")),
      amount: "IDR 4.2M",
      status: "Confirmed",
      arrival: "03:00 PM",
    });
  };

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section aria-labelledby="reservation-dialog-title" aria-modal="true" className="reservation-dialog" role="dialog">
        <div className="dialog-heading"><div><p className="eyebrow">A NEW CHAPTER</p><h2 id="reservation-dialog-title">New reservation</h2><p>Make room for another wonderful stay.</p></div><button aria-label="Close dialog" className="icon-button" onClick={onClose} type="button"><Icon name="close" /></button></div>
        <form className="reservation-form" onSubmit={submit}>
          <label>Guest name<input autoFocus name="guest" placeholder="e.g. Maya Pratama" required /></label>
          <label>Email address<input name="email" placeholder="guest@email.com" required type="email" /></label>
          <div className="form-grid"><label>Room<select name="room"><option>301</option><option>402</option><option>305</option><option>801</option></select></label><label>Room type<select name="type"><option>Deluxe Room</option><option>Executive Suite</option><option>Grand Deluxe</option><option>Presidential Suite</option></select></label></div>
          <div className="form-grid"><label>Stay dates<input name="stay" type="text" defaultValue="Dec 3 – Dec 6, 2026" required /></label><label>Guests<select name="guests"><option value="1">1 guest</option><option value="2">2 guests</option><option value="3">3 guests</option><option value="4">4 guests</option></select></label></div>
          <div className="dialog-actions"><button className="button button-quiet" onClick={onClose} type="button">Cancel</button><button className="button button-primary" type="submit">Create reservation</button></div>
        </form>
      </section>
    </div>
  );
}
