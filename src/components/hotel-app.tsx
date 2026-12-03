"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Icon } from "@/components/icons";
import {
  Dashboard,
  HotelSection,
  initialReservations,
  NewReservationDialog,
  type Reservation,
} from "@/components/hotel-pages";

type PageKey =
  | "Dashboard"
  | "Reservations"
  | "Rooms"
  | "Guests"
  | "Housekeeping"
  | "Payments"
  | "Reports";

const navigation: { label: PageKey; icon: string }[] = [
  { label: "Dashboard", icon: "grid" },
  { label: "Reservations", icon: "calendar" },
  { label: "Rooms", icon: "bed" },
  { label: "Guests", icon: "users" },
  { label: "Housekeeping", icon: "sparkles" },
  { label: "Payments", icon: "card" },
  { label: "Reports", icon: "chart" },
];

function Sidebar({
  activePage,
  onNavigate,
  onSignOut,
}: {
  activePage: PageKey;
  onNavigate: (page: PageKey) => void;
  onSignOut: () => void;
}) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#" onClick={() => onNavigate("Dashboard")}>
        <span className="brand-mark">C</span>
        <span>
          <strong>CORTEVAS</strong>
          <small>HOTEL &amp; RESIDENCE</small>
        </span>
      </a>

      <div className="property-switch">
        <span className="property-dot" />
        <span>
          <small>PROPERTY</small>
          <strong>Cortevas Jakarta</strong>
        </span>
        <Icon name="chevron" size={15} />
      </div>

      <p className="nav-caption">HOTEL MANAGEMENT</p>
      <nav className="primary-nav" aria-label="Main navigation">
        {navigation.map((item) => (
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
              <span className="nav-count">8</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="shift-card">
          <span className="shift-indicator" />
          <span>
            <small>YOUR SHIFT</small>
            <strong>Front Desk · Shift A</strong>
          </span>
        </div>
        <button className="profile-button" onClick={onSignOut} type="button">
          <Image
            alt=""
            className="avatar"
            height={34}
            src="/cortevas_avatar_receptionist_256x256.jpeg"
            width={34}
          />
          <span className="profile-copy">
            <strong>Rania Adinata</strong>
            <small>Receptionist</small>
          </span>
          <Icon name="chevron" size={15} />
        </button>
      </div>
    </aside>
  );
}

export default function HotelApp() {
  const [activePage, setActivePage] = useState<PageKey>("Dashboard");
  const [search, setSearch] = useState("");
  const [reservations, setReservations] = useState<Reservation[]>(initialReservations);
  const [showNewReservation, setShowNewReservation] = useState(false);
  const [signedIn, setSignedIn] = useState(true);
  const searchInput = useRef<HTMLInputElement>(null);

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
    setShowNewReservation(false);
    setActivePage("Reservations");
  };

  const checkIn = (id: string) => {
    setReservations((items) =>
      items.map((item) =>
        item.id === id ? { ...item, status: "Checked in" } : item,
      ),
    );
  };

  if (!signedIn) {
    return (
      <LoginPage
        onSignIn={() => {
          setActivePage("Dashboard");
          setSignedIn(true);
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        onSignOut={() => {
          setActivePage("Dashboard");
          setSignedIn(false);
        }}
      />
      <main className="main-content">
        <div className="topbar">
          <div className="breadcrumbs"><span>Hotel</span><Icon name="chevron" size={14} /><strong>{activePage}</strong></div>
          <div className="topbar-actions">
            <label className="search-box">
              <Icon name="search" size={17} />
              <input
                aria-label="Search"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search anything..."
                ref={searchInput}
                value={search}
              />
              <kbd>⌘ K</kbd>
            </label>
            <button className="icon-button notification-button" disabled type="button" aria-label="Notifications">
              <Icon name="bell" size={18} /><i />
            </button>
            <span className="topbar-divider" />
            <span className="topbar-date">THU, DEC 03</span>
          </div>
        </div>
        <div className="page-content">
          {activePage === "Dashboard" ? (
            <Dashboard
              onCheckIn={checkIn}
              onNewReservation={() => setShowNewReservation(true)}
              onViewReservations={() => setActivePage("Reservations")}
              reservations={reservations}
            />
          ) : (
            <HotelSection
              onCheckIn={checkIn}
              onNewReservation={() => setShowNewReservation(true)}
              page={activePage}
              reservations={reservations}
              search={search}
            />
          )}
          <footer className="page-footer">
            <span>© 2026 Cortevas Hotel &amp; Residence</span>
            <span>Made for thoughtful hospitality</span>
          </footer>
        </div>
      </main>
      {showNewReservation && (
        <NewReservationDialog
          onClose={() => setShowNewReservation(false)}
          onCreate={createReservation}
        />
      )}
    </div>
  );
}

function LoginPage({ onSignIn }: { onSignIn: () => void }) {
  return (
    <main className="login-screen">
      <section className="login-visual">
        <a className="brand login-brand" href="#">
          <span className="brand-mark">C</span>
          <span><strong>CORTEVAS</strong><small>HOTEL &amp; RESIDENCE</small></span>
        </a>
        <div className="login-copy">
          <p className="eyebrow">A PLACE TO BELONG</p>
          <h1>Hospitality,<br />with heart.</h1>
          <p>Every thoughtful detail begins with a thoughtful welcome.</p>
        </div>
        <div className="login-location"><span>JAKARTA, INDONESIA</span><span>6° 12&apos; S · 106° 49&apos; E</span></div>
      </section>
      <section className="login-form-side">
        <form className="login-form" onSubmit={(event) => { event.preventDefault(); onSignIn(); }}>
          <p className="eyebrow">WELCOME BACK</p>
          <h2>Good to see you.</h2>
          <p className="login-subtitle">Sign in to your Cortevas workspace.</p>
          <label>Email address<input autoComplete="username" placeholder="you@cortevas.com" required type="email" /></label>
          <label>Password<input autoComplete="current-password" placeholder="Enter your password" required type="password" /></label>
          <div className="login-options"><label className="remember-option"><input type="checkbox" />Remember me</label><a href="#forgot-password">Forgot password?</a></div>
          <button className="button button-primary login-submit" type="submit">Sign in <Icon name="arrow" size={16} /></button>
          <p className="login-note">Prototype access · enter any email and password</p>
        </form>
        <p className="login-legal">© 2026 Cortevas Hotel &amp; Residence <span>Privacy · Terms</span></p>
      </section>
    </main>
  );
}
