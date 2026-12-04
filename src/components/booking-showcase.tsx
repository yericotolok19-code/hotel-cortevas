"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import { Icon } from "@/components/icons";
import { DialogModal } from "@/components/dialog-modal";
import {
  formatIDRFull,
  formatIDRShort,
  formatStayRange,
  type PropertyInfo,
  type RoomItem,
} from "@/components/hotel-data";

export function BookingShowcase({
  property,
  rooms,
  search,
  onConfirmBooking,
}: {
  property: PropertyInfo;
  rooms: RoomItem[];
  search: string;
  onConfirmBooking: (payload: {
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
  }) => void;
}) {
  const [checkIn, setCheckIn] = useState("2026-12-03");
  const [checkOut, setCheckOut] = useState("2026-12-06");
  const [guestCount, setGuestCount] = useState(2);
  const [category, setCategory] = useState("All Suites");
  const [selectedRoom, setSelectedRoom] = useState<RoomItem | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<
    "Card · Visa" | "Bank transfer" | "QRIS"
  >("Card · Visa");

  const { stay, nights } = formatStayRange(checkIn, checkOut);

  const categories = [
    "All Suites",
    "Deluxe Room",
    "Grand Deluxe",
    "Junior Suite",
    "Executive Suite",
    "Presidential Suite",
  ];

  const matchingRooms = rooms.filter((room) => {
    const matchesSearch =
      `${room.name} ${room.view} ${room.description} ${room.number}`
        .toLowerCase()
        .includes(search.toLowerCase());
    const matchesCategory =
      category === "All Suites" || room.name === category;
    const matchesGuests = room.maxGuests >= guestCount;
    return (
      matchesSearch &&
      matchesCategory &&
      matchesGuests &&
      room.status === "Available"
    );
  });

  const handleBookSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedRoom) return;
    const form = new FormData(event.currentTarget);
    const subtotal = selectedRoom.rateNum * nights;
    const totalWithTax = Math.round(subtotal * 1.11);

    onConfirmBooking({
      guest: String(form.get("guest")).trim(),
      email: String(form.get("email")).trim(),
      phone: String(form.get("phone")).trim(),
      roomNumber: selectedRoom.number,
      roomType: selectedRoom.name,
      checkIn,
      checkOut,
      guests: guestCount,
      amountNum: totalWithTax,
      notes: String(form.get("notes") ?? "").trim(),
      paymentMethod,
    });
    setSelectedRoom(null);
  };

  return (
    <div className="animate-in">
      <section className="booking-hero">
        <div className="booking-hero-bg">
          <Image
            alt={`${property.name} grand lobby`}
            fill
            priority
            sizes="100vw"
            src="/cortevas_login_lobby_800x1072.jpeg"
          />
        </div>
        <div className="booking-hero-scrim" />
        <div className="booking-hero-inner">
          <span className="booking-hero-badge">
            <Icon name="star" size={13} />
            {property.name} · Direct Booking
          </span>
          <h1>
            A sanctuary of <em>quiet Indonesian</em> luxury.
          </h1>
          <p className="booking-hero-sub">
            {property.tagline} Reserve directly for complimentary artisan
            breakfast, flexible check-in, and preferred suite selection.
          </p>

          <div className="booking-search-bar" role="search" aria-label="Check suite availability">
            <div className="booking-field">
              <label htmlFor="book-checkin">Check-in</label>
              <input
                id="book-checkin"
                min="2026-12-01"
                onChange={(event) => setCheckIn(event.target.value)}
                type="date"
                value={checkIn}
              />
            </div>
            <div className="booking-field">
              <label htmlFor="book-checkout">Check-out</label>
              <input
                id="book-checkout"
                min={checkIn}
                onChange={(event) => setCheckOut(event.target.value)}
                type="date"
                value={checkOut}
              />
            </div>
            <div className="booking-field">
              <label htmlFor="book-guests">Guests</label>
              <select
                id="book-guests"
                onChange={(event) => setGuestCount(Number(event.target.value))}
                value={guestCount}
              >
                <option value={1}>1 Guest</option>
                <option value={2}>2 Guests</option>
                <option value={3}>3 Guests</option>
                <option value={4}>4 Guests</option>
              </select>
            </div>
            <div className="booking-field">
              <label htmlFor="book-category">Suite Collection</label>
              <select
                id="book-category"
                onChange={(event) => setCategory(event.target.value)}
                value={category}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="booking-nights-chip" aria-live="polite">
              <Icon name="calendar" size={15} />
              <span>
                {nights} {nights === 1 ? "night" : "nights"} · {stay}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="panel-heading" style={{ marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 19 }}>Available Suites &amp; Residences</h2>
          <p>
            Showing {matchingRooms.length} curated{" "}
            {matchingRooms.length === 1 ? "suite" : "suites"} for {guestCount}{" "}
            {guestCount === 1 ? "guest" : "guests"} · {nights}{" "}
            {nights === 1 ? "night" : "nights"}
          </p>
        </div>
      </div>

      <section className="showcase-grid" aria-label="Available suites for booking">
        {matchingRooms.map((room) => {
          const isReady = room.status === "Available";
          const stayTotal = room.rateNum * nights;
          return (
            <article className="showcase-card" key={room.number}>
              <div className="showcase-media">
                <Image
                  alt={`${room.name} interior`}
                  fill
                  sizes="(max-width: 900px) 100vw, 50vw"
                  src={room.photo}
                />
                <div className="showcase-media-overlay">
                  <span className="showcase-tag">
                    Suite {room.number} · {room.view}
                  </span>
                  <span
                    className={`status-pill status-${room.status
                      .toLowerCase()
                      .replaceAll(" ", "-")}`}
                  >
                    {isReady ? "Instant Confirm" : room.status}
                  </span>
                </div>
              </div>

              <div className="showcase-body">
                <div className="showcase-top">
                  <div>
                    <h2>{room.name}</h2>
                    <span className="showcase-floor">
                      {room.floor} · {room.size} · {room.bed} · Up to{" "}
                      {room.maxGuests} guests
                    </span>
                  </div>
                  <div className="showcase-price">
                    <strong>{room.rate}</strong>
                    <small>per night</small>
                  </div>
                </div>

                <p className="showcase-desc">{room.description}</p>

                <div className="showcase-perks">
                  {room.perks.map((perk) => (
                    <span className="perk-chip" key={perk}>
                      <Icon name="check" size={12} />
                      {perk}
                    </span>
                  ))}
                </div>

                <div className="showcase-footer">
                  <div className="showcase-total">
                    <span>
                      Est. {nights} {nights === 1 ? "night" : "nights"} total
                    </span>
                    <strong>{formatIDRShort(stayTotal)} excl. tax</strong>
                  </div>
                  <button
                    className={`button ${
                      isReady ? "button-primary" : "button-secondary"
                    }`}
                    onClick={() => setSelectedRoom(room)}
                    type="button"
                  >
                    <Icon name="key" size={15} />
                    {isReady ? "Reserve Now" : "Request Stay"}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {matchingRooms.length === 0 && (
        <div className="panel" style={{ padding: 36, textAlign: "center", marginBottom: 24 }}>
          <p className="heading-subtitle">
            No suites match those filters. Try reducing guest count or selecting
            &ldquo;All Suites&rdquo;.
          </p>
        </div>
      )}

      <section className="experience-strip" aria-label="Cortevas guest privileges">
        <article className="experience-card">
          <span className="experience-icon">
            <Icon name="coffee" size={18} />
          </span>
          <div>
            <h3>Soraia Dining</h3>
            <p>Artisanal Nusantara &amp; seasonal breakfast served daily.</p>
          </div>
        </article>
        <article className="experience-card">
          <span className="experience-icon">
            <Icon name="leaf" size={18} />
          </span>
          <div>
            <h3>Tirta Wellness Spa</h3>
            <p>Complimentary herbal steam &amp; traditional Javanese rituals.</p>
          </div>
        </article>
        <article className="experience-card">
          <span className="experience-icon">
            <Icon name="sparkles" size={18} />
          </span>
          <div>
            <h3>24/7 Butler Concierge</h3>
            <p>Seamless airport transfers, dining, and bespoke itineraries.</p>
          </div>
        </article>
        <article className="experience-card">
          <span className="experience-icon">
            <Icon name="shield" size={18} />
          </span>
          <div>
            <h3>Best Rate Promise</h3>
            <p>Flexible rescheduling &amp; complimentary late check-out.</p>
          </div>
        </article>
      </section>

      <DialogModal
        labelledBy="book-suite-dialog-title"
        onClose={() => setSelectedRoom(null)}
        open={Boolean(selectedRoom)}
        wide
      >
        {selectedRoom && (
          <>
            <div className="dialog-heading">
              <div>
                <p className="eyebrow">DIRECT SUITE RESERVATION</p>
                <h1 id="book-suite-dialog-title">
                  {selectedRoom.name} · Suite {selectedRoom.number}
                </h1>
                <p>
                  {property.name} · {stay} ({nights}{" "}
                  {nights === 1 ? "night" : "nights"})
                </p>
              </div>
              <button
                aria-label="Close booking dialog"
                className="icon-button"
                onClick={() => setSelectedRoom(null)}
                type="button"
              >
                <Icon name="close" />
              </button>
            </div>

            <div className="detail-banner">
              <Image
                alt={selectedRoom.name}
                fill
                sizes="780px"
                src={selectedRoom.photo}
              />
            </div>

            <form className="reservation-form" onSubmit={handleBookSubmit}>
              <div className="form-grid">
                <label>
                  Guest full name
                  <input
                    autoFocus
                    name="guest"
                    placeholder="e.g. Raka Pradipta"
                    required
                  />
                </label>
                <label>
                  Email address
                  <input
                    name="email"
                    placeholder="guest@email.com"
                    required
                    type="email"
                  />
                </label>
              </div>

              <div className="form-grid">
                <label>
                  Phone / WhatsApp
                  <input
                    name="phone"
                    placeholder="+62 812-0000-0000"
                    required
                    type="tel"
                  />
                </label>
                <label>
                  Payment preference
                  <select
                    onChange={(event) =>
                      setPaymentMethod(
                        event.target.value as
                          | "Card · Visa"
                          | "Bank transfer"
                          | "QRIS",
                      )
                    }
                    value={paymentMethod}
                  >
                    <option value="Card · Visa">Card · Visa / Mastercard</option>
                    <option value="Bank transfer">Bank Transfer (VA)</option>
                    <option value="QRIS">QRIS Instant</option>
                  </select>
                </label>
              </div>

              <label>
                Special requests (optional)
                <textarea
                  name="notes"
                  placeholder="Airport pickup, high floor, pillow preference, celebration setup..."
                />
              </label>

              <div className="price-summary-box">
                <div className="price-row">
                  <span>
                    {formatIDRFull(selectedRoom.rateNum)} × {nights}{" "}
                    {nights === 1 ? "night" : "nights"}
                  </span>
                  <span>{formatIDRFull(selectedRoom.rateNum * nights)}</span>
                </div>
                <div className="price-row">
                  <span>11% Government Tax &amp; Hospitality Service</span>
                  <span>
                    {formatIDRFull(
                      Math.round(selectedRoom.rateNum * nights * 0.11),
                    )}
                  </span>
                </div>
                <div className="price-row total">
                  <span>Total Stay</span>
                  <strong>
                    {formatIDRFull(
                      Math.round(selectedRoom.rateNum * nights * 1.11),
                    )}
                  </strong>
                </div>
              </div>

              <div className="dialog-actions">
                <button
                  className="button button-quiet"
                  onClick={() => setSelectedRoom(null)}
                  type="button"
                >
                  Cancel
                </button>
                <button className="button button-primary" type="submit">
                  <Icon name="check" size={16} />
                  Confirm Booking
                </button>
              </div>
            </form>
          </>
        )}
      </DialogModal>
    </div>
  );
}
