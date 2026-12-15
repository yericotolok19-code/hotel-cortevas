"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Icon } from "@/components/icons";
import { DialogModal } from "@/components/dialog-modal";
import {
  initialRooms,
  type PageKey,
  type PropertyInfo,
  type RoomItem,
} from "@/components/hotel-data";

type StoryChapter = {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  highlight: string;
  rate: string;
  image: string;
  imageAlt: string;
  roomNumber?: string;
};

const storyChapters: StoryChapter[] = [
  {
    index: "01",
    eyebrow: "THE ARRIVAL RITUAL",
    title: "Carved teak, warm brass, and unhurried silence.",
    description:
      "Step past Jakarta's skyline bustle into a vaulted sanctuary framed by hand-finished Nusantara timber, soft batik geometry, and chilled herbal jamu poured on arrival.",
    highlight: "Private Lobby Check-in · 24/7 Butler Concierge",
    rate: "Welcome Ritual",
    image: "/cortevas_login_lobby_800x1072.jpeg",
    imageAlt: "Cortevas Hotel heritage lobby interior",
  },
  {
    index: "02",
    eyebrow: "GARDEN WING",
    title: "Deluxe & Grand Sanctuaries bathed in morning light.",
    description:
      "Thoughtfully proportioned chambers with woven Indonesian textiles, courtyard garden vistas, rain showers, and custom-roasted artisan coffee each sunrise.",
    highlight: "King or Twin · Courtyard Garden & Pool View",
    rate: "From IDR 3.2M / night",
    image: "/cortevas_room_deluxe_960x540.jpeg",
    imageAlt: "Cortevas Deluxe Room interior",
    roomNumber: "301",
  },
  {
    index: "03",
    eyebrow: "SKYLINE LOUNGE",
    title: "Junior & Executive Suites crafted for lingering evenings.",
    description:
      "Corner glass walls frame twilight over Sudirman while marble soaking tubs, private lounge parlors, and evening canapés turn every stay into a restorative ritual.",
    highlight: "Executive Lounge Access · Deep Soaking Tub",
    rate: "From IDR 5.5M / night",
    image: "/cortevas_room_executive_suite_960x540.jpeg",
    imageAlt: "Cortevas Executive Suite interior",
    roomNumber: "402",
  },
  {
    index: "04",
    eyebrow: "THE PENTHOUSE",
    title: "Presidential Residence above the canopy.",
    description:
      "Two private king suites, a sunlit terrace dining salon, dedicated chauffeur transfers, and round-the-clock butler service tailored to your rhythm.",
    highlight: "Private Terrace · Chauffeur & Spa Credit",
    rate: "IDR 14.0M / night",
    image: "/cortevas_room_presidential_suite_960x540.jpeg",
    imageAlt: "Cortevas Presidential Suite interior",
    roomNumber: "801",
  },
];

export function LandingPage({
  activeProperty,
  signedIn,
  onNavigate,
  onOpenLogin,
  onSignOut,
}: {
  activeProperty: PropertyInfo;
  signedIn: boolean;
  onNavigate: (page: PageKey) => void;
  onOpenLogin: () => void;
  onSignOut: () => void;
}) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [scrolledHeader, setScrolledHeader] = useState(false);
  const [previewSuite, setPreviewSuite] = useState<RoomItem | null>(null);

  const parallaxWrapperRef = useRef<HTMLDivElement>(null);
  const colUpRef = useRef<HTMLDivElement>(null);
  const colDownRef = useRef<HTMLDivElement>(null);
  const colUpFastRef = useRef<HTMLDivElement>(null);
  const heroFloatRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const onScrollHeader = () => {
      setScrolledHeader(window.scrollY > 48);
    };
    onScrollHeader();
    window.addEventListener("scroll", onScrollHeader, { passive: true });

    const supportsViewTimeline =
      typeof window !== "undefined" &&
      window.CSS?.supports?.(
        "(animation-timeline: view()) and (animation-range: entry)",
      );
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let activeParallax = false;

    const updateParallax = () => {
      rafId = 0;
      const wrapper = parallaxWrapperRef.current;
      if (!wrapper) return;

      const rect = wrapper.getBoundingClientRect();
      const windowHeight = window.innerHeight || 800;
      const totalTravel = rect.height + windowHeight;
      const progress = Math.min(
        1,
        Math.max(0, (windowHeight - rect.top) / totalTravel),
      );
      const delta = (progress - 0.5) * 2;

      if (colUpRef.current) {
        colUpRef.current.style.transform = `translate3d(0, ${(-delta * 72).toFixed(1)}px, 0)`;
      }
      if (colDownRef.current) {
        colDownRef.current.style.transform = `translate3d(0, ${(delta * 86).toFixed(1)}px, 0)`;
      }
      if (colUpFastRef.current) {
        colUpFastRef.current.style.transform = `translate3d(0, ${(-delta * 108).toFixed(1)}px, 0)`;
      }
      if (heroFloatRef.current) {
        const heroShift = Math.min(80, window.scrollY * 0.14);
        heroFloatRef.current.style.transform = `translate3d(0, ${(-heroShift).toFixed(1)}px, 0)`;
      }
    };

    const scheduleParallax = () => {
      if (!rafId && activeParallax) {
        rafId = requestAnimationFrame(updateParallax);
      }
    };

    let observer: IntersectionObserver | null = null;
    if (!supportsViewTimeline && !reducedMotion && parallaxWrapperRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          activeParallax = entries.some((entry) => entry.isIntersecting);
          if (activeParallax) scheduleParallax();
        },
        { threshold: 0 },
      );
      observer.observe(parallaxWrapperRef.current);
      window.addEventListener("scroll", scheduleParallax, { passive: true });
      updateParallax();
    }

    return () => {
      window.removeEventListener("scroll", onScrollHeader);
      window.removeEventListener("scroll", scheduleParallax);
      observer?.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const nodes = chapterRefs.current.filter(Boolean) as HTMLElement[];
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-chapter-index"));
            if (!Number.isNaN(idx)) {
              setActiveChapter(idx);
            }
          }
        }
      },
      {
        rootMargin: "-35% 0px -40% 0px",
        threshold: 0.1,
      },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToChapter = (index: number) => {
    chapterRefs.current[index]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const openRoomPreview = (roomNumber: string) => {
    const match = initialRooms.find((r) => r.number === roomNumber);
    if (match) setPreviewSuite(match);
  };

  const handleCardKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    action: () => void,
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      action();
    }
  };

  const goToBooking = () => {
    if (signedIn) {
      onNavigate("Book a Stay");
    } else {
      onOpenLogin();
    }
  };

  const goToOperations = () => {
    if (signedIn) {
      onNavigate("Dashboard");
    } else {
      onOpenLogin();
    }
  };

  return (
    <div className="landing-page" id="landing-top">
      <header
        className={`landing-header ${scrolledHeader ? "is-scrolled" : ""}`}
      >
        <div className="landing-header-inner">
          <a
            className="landing-brand"
            href="#landing-top"
            onClick={(event) => {
              event.preventDefault();
              scrollToSection("landing-top");
            }}
          >
            <Image
              alt=""
              className="brand-mark-image"
              height={40}
              src="/logo-hotell.jpeg"
              width={40}
            />
            <span>
              <strong>CORTEVAS</strong>
              <small>HOTEL &amp; RESIDENCE</small>
            </span>
          </a>

          <nav className="landing-nav" aria-label="Landing sections">
            <button
              onClick={() => scrollToSection("parallax-showcase")}
              type="button"
            >
              Architecture
            </button>
            <button
              onClick={() => scrollToSection("scrollytelling-showcase")}
              type="button"
            >
              Suites Story
            </button>
            <button onClick={goToBooking} type="button">
              Book a Stay
            </button>
            <button onClick={goToOperations} type="button">
              {signedIn ? "Operations" : "Staff Portal"}
            </button>
          </nav>

          <div className="landing-header-actions">
            <button
              className="button button-primary"
              onClick={goToBooking}
              type="button"
            >
              {signedIn ? "Reserve Now" : "Staff Sign In"}
            </button>
          </div>
        </div>
      </header>

      {/* 1. Full-Bleed Architectural Hero */}
      <section className="landing-hero">
        <div className="landing-hero-backdrop">
          <Image
            alt="Cortevas Hotel & Residence grand architectural lobby"
            fill
            priority
            sizes="100vw"
            src="/cortevas_login_lobby_800x1072.jpeg"
          />
        </div>
        <div className="landing-hero-scrim" />

        <div className="landing-hero-grid">
          <div className="landing-hero-copy">
            <span className="landing-pill">
              <Icon name="mapPin" size={16} />
              Jakarta · Sudirman CBD
            </span>
            <h1>
              Architecture of <em>Quiet</em> Hospitality.
            </h1>
            <p className="landing-hero-lead">
              {activeProperty.tagline} Warm timber facades, woven Nusantara
              craft, and serene private suites designed for unhurried stays.
            </p>

            <div className="landing-hero-cta">
              <button
                className="button button-gold"
                onClick={goToBooking}
                type="button"
              >
                <Icon name="key" size={16} />
                {signedIn ? "Book Your Suite" : "Enter Booking Suite"}
              </button>
              <button
                className="landing-scroll-btn"
                onClick={() => scrollToSection("parallax-showcase")}
                type="button"
              >
                Explore Gallery
                <Icon name="arrow" size={15} />
              </button>
            </div>

            <div className="landing-hero-stats">
              <div>
                <strong>{activeProperty.totalRooms}</strong>
                <span>Curated Suites</span>
              </div>
              <div>
                <strong>4.96 ★</strong>
                <span>Guest Rating</span>
              </div>
              <div>
                <strong>24 / 7</strong>
                <span>Butler Concierge</span>
              </div>
            </div>
          </div>

          <div
            className="landing-hero-float"
            ref={heroFloatRef}
          >
            <Image
              alt="Logo Cortevas Hotel & Residence"
              className="landing-hero-logo"
              height={512}
              priority
              sizes="(max-width: 960px) 85vw, 480px"
              src="/logo-hotell.jpeg"
              width={512}
            />
          </div>
        </div>

        <button
          aria-label="Scroll down to parallax gallery"
          className="scroll-cue"
          onClick={() => scrollToSection("parallax-showcase")}
          type="button"
        >
          <span>SCROLL TO DISCOVER</span>
          <i />
        </button>
      </section>

      {/* 2. Opposing Vertical Parallax Gallery */}
      <section className="parallax-section" id="parallax-showcase">
        <div className="section-container">
          <div className="section-intro">
            <p className="eyebrow">SPATIAL RHYTHM · SCROLL GALLERY</p>
            <h2>
              Crafted spaces that <em>shift with your perspective.</em>
            </h2>
            <p>
              Saat halaman digulir, setiap kolom ruang dan suite Cortevas
              bergerak naik dan turun berlawanan arah menciptakan kedalaman
              arsitektural yang hidup.
            </p>
          </div>

          <div className="parallax-stage" ref={parallaxWrapperRef}>
            <div className="parallax-col parallax-col-up" ref={colUpRef}>
              <article
                className="parallax-card"
                onClick={() => openRoomPreview("301")}
                onKeyDown={(event) =>
                  handleCardKeyDown(event, () => openRoomPreview("301"))
                }
                role="button"
                tabIndex={0}
              >
                <div className="parallax-media">
                  <Image
                    alt="Deluxe Sanctuary"
                    fill
                    sizes="(max-width: 900px) 100vw, 33vw"
                    src="/cortevas_room_deluxe_960x540.jpeg"
                  />
                  <div className="parallax-media-scrim" />
                  <div className="parallax-media-hud">
                    <span className="parallax-glass-badge">Suite 301</span>
                    <span className="parallax-glass-action">
                      Preview <Icon name="arrow" size={12} />
                    </span>
                  </div>
                </div>
                <div className="parallax-meta">
                  <span>01 · GARDEN WING</span>
                  <h3>Deluxe Sanctuary</h3>
                  <p className="parallax-meta-facts">
                    <span><Icon name="bed" size={14} />King Bed</span>
                    <strong><Icon name="tag" size={14} />IDR 3.2M/night</strong>
                  </p>
                </div>
              </article>

              <article
                className="parallax-card"
                onClick={() => openRoomPreview("402")}
                onKeyDown={(event) =>
                  handleCardKeyDown(event, () => openRoomPreview("402"))
                }
                role="button"
                tabIndex={0}
              >
                <div className="parallax-media">
                  <Image
                    alt="Executive Suite"
                    fill
                    sizes="(max-width: 900px) 100vw, 33vw"
                    src="/cortevas_room_executive_suite_960x540.jpeg"
                  />
                  <div className="parallax-media-scrim" />
                  <div className="parallax-media-hud">
                    <span className="parallax-glass-badge">Suite 402</span>
                    <span className="parallax-glass-action">
                      Preview <Icon name="arrow" size={12} />
                    </span>
                  </div>
                </div>
                <div className="parallax-meta">
                  <span>02 · CORNER SKYLINE</span>
                  <h3>Executive Suite</h3>
                  <p className="parallax-meta-facts">
                    <span><Icon name="sparkles" size={14} />Lounge Parlor</span>
                    <strong><Icon name="tag" size={14} />IDR 6.3M/night</strong>
                  </p>
                </div>
              </article>
            </div>

            <div className="parallax-col parallax-col-down" ref={colDownRef}>
              <article
                className="parallax-card parallax-card-tall"
                onClick={() => scrollToSection("scrollytelling-showcase")}
                onKeyDown={(event) =>
                  handleCardKeyDown(event, () =>
                    scrollToSection("scrollytelling-showcase"),
                  )
                }
                role="button"
                tabIndex={0}
              >
                <div className="parallax-media parallax-media-tall">
                  <Image
                    alt="Cortevas Grand Heritage Atrium"
                    fill
                    sizes="(max-width: 900px) 100vw, 33vw"
                    src="/cortevas_login_lobby_800x1072.jpeg"
                  />
                  <div className="parallax-media-scrim" />
                  <div className="parallax-media-hud">
                    <span className="parallax-glass-badge">Atrium Lobby</span>
                    <span className="parallax-glass-action">
                      Story <Icon name="arrow" size={12} />
                    </span>
                  </div>
                </div>
                <div className="parallax-meta">
                  <span>03 · ARCHITECTURAL HEART</span>
                  <h3>The Heritage Atrium</h3>
                  <p>Hand-carved teak timber &amp; warm ambient lanterns</p>
                </div>
              </article>

              <div className="parallax-quote-card">
                <Image
                  alt="Rania Adinata"
                  className="avatar"
                  height={48}
                  src="/cortevas_avatar_receptionist_256x256.jpeg"
                  width={48}
                />
                <blockquote>
                  &ldquo;Every detail — from evening batik turndown to warm
                  ginger tea — is orchestrated before you ask.&rdquo;
                </blockquote>
                <small>Rania Adinata · Front Desk Lead</small>
              </div>
            </div>

            <div
              className="parallax-col parallax-col-up-fast"
              ref={colUpFastRef}
            >
              <article
                className="parallax-card"
                onClick={() => openRoomPreview("605")}
                onKeyDown={(event) =>
                  handleCardKeyDown(event, () => openRoomPreview("605"))
                }
                role="button"
                tabIndex={0}
              >
                <div className="parallax-media">
                  <Image
                    alt="Junior Suite"
                    fill
                    sizes="(max-width: 900px) 100vw, 33vw"
                    src="/cortevas_room_junior_suite_960x540.jpeg"
                  />
                  <div className="parallax-media-scrim" />
                  <div className="parallax-media-hud">
                    <span className="parallax-glass-badge">Suite 605</span>
                    <span className="parallax-glass-action">
                      Preview <Icon name="arrow" size={12} />
                    </span>
                  </div>
                </div>
                <div className="parallax-meta">
                  <span>04 · TWILIGHT FLOOR</span>
                  <h3>Junior Suite</h3>
                  <p className="parallax-meta-facts">
                    <span><Icon name="compass" size={14} />City View</span>
                    <strong><Icon name="tag" size={14} />IDR 5.5M/night</strong>
                  </p>
                </div>
              </article>

              <article
                className="parallax-card"
                onClick={() => openRoomPreview("801")}
                onKeyDown={(event) =>
                  handleCardKeyDown(event, () => openRoomPreview("801"))
                }
                role="button"
                tabIndex={0}
              >
                <div className="parallax-media">
                  <Image
                    alt="Presidential Suite"
                    fill
                    sizes="(max-width: 900px) 100vw, 33vw"
                    src="/cortevas_room_presidential_suite_960x540.jpeg"
                  />
                  <div className="parallax-media-scrim" />
                  <div className="parallax-media-hud">
                    <span className="parallax-glass-badge">Suite 801</span>
                    <span className="parallax-glass-action">
                      Preview <Icon name="arrow" size={12} />
                    </span>
                  </div>
                </div>
                <div className="parallax-meta">
                  <span>05 · PENTHOUSE RESIDENCE</span>
                  <h3>Presidential Suite</h3>
                  <p className="parallax-meta-facts">
                    <span><Icon name="mapPin" size={14} />Pool Terrace</span>
                    <strong><Icon name="tag" size={14} />IDR 14.0M/night</strong>
                  </p>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Sticky Scrollytelling */}
      <section className="scrolly-section" id="scrollytelling-showcase">
        <div className="section-container">
          <div className="scrolly-layout">
            <div className="scrolly-chapters">
              <div className="scrolly-header">
                <p className="eyebrow">SCROLL STORY · CHAPTER BY CHAPTER</p>
                <h2>
                  From first welcome to <em>penthouse horizon.</em>
                </h2>
              </div>

              {storyChapters.map((chapter, idx) => (
                <article
                  className={`scrolly-chapter ${
                    activeChapter === idx ? "is-active" : ""
                  }`}
                  data-chapter-index={idx}
                  key={chapter.index}
                  onClick={() => scrollToChapter(idx)}
                  onKeyDown={(event) =>
                    handleCardKeyDown(event, () => scrollToChapter(idx))
                  }
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <span className="chapter-num">{chapter.index}</span>
                  <div>
                    <p className="eyebrow">{chapter.eyebrow}</p>
                    <h3>{chapter.title}</h3>
                    <p>{chapter.description}</p>
                    <div className="chapter-footer">
                      <span>{chapter.highlight}</span>
                      <strong>{chapter.rate}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="scrolly-sticky-col">
              <div className="scrolly-frame">
                <div className="scrolly-image-stack">
                  {storyChapters.map((chapter, idx) => {
                    const stateClass =
                      idx === activeChapter
                        ? "is-current"
                        : idx < activeChapter
                          ? "is-past"
                          : "is-upcoming";
                    return (
                      <div
                        className={`scrolly-slide ${stateClass}`}
                        key={chapter.index}
                      >
                        <Image
                          alt={chapter.imageAlt}
                          fill
                          sizes="(max-width: 900px) 100vw, 560px"
                          src={chapter.image}
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="scrolly-frame-overlay">
                  <div
                    className="scrolly-progress-dots"
                    role="tablist"
                    aria-label="Story chapters"
                  >
                    {storyChapters.map((ch, idx) => (
                      <button
                        aria-label={`Jump to chapter ${ch.index}: ${ch.eyebrow}`}
                        aria-selected={activeChapter === idx}
                        className={activeChapter === idx ? "active" : ""}
                        key={ch.index}
                        onClick={() => scrollToChapter(idx)}
                        role="tab"
                        type="button"
                      />
                    ))}
                  </div>
                  <div className="scrolly-caption">
                    <span>
                      {storyChapters[activeChapter].index} / 04 ·{" "}
                      {storyChapters[activeChapter].eyebrow}
                    </span>
                    <button
                      className="button button-gold"
                      onClick={() => {
                        const roomNum =
                          storyChapters[activeChapter].roomNumber;
                        if (roomNum) {
                          openRoomPreview(roomNum);
                        } else {
                          goToBooking();
                        }
                      }}
                      type="button"
                    >
                      {storyChapters[activeChapter].roomNumber
                        ? "Preview Suite"
                        : "Reserve Suite"}
                      <Icon name="arrow" size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Final Editorial CTA Band */}
      <section className="landing-cta-band">
        <div className="section-container">
          <div className="landing-cta-box">
            <div>
              <p className="eyebrow">DIRECT RESERVATIONS &amp; OPERATIONS</p>
              <h2>
                Ready to experience{" "}
                <em>
                  Cortevas {activeProperty.name.replace("Cortevas ", "")}
                </em>
                ?
              </h2>
              <p>
                Pilih kamar dan tanggal menginap secara langsung, atau kelola
                reservasi, kamar, tamu, dan housekeeping dari Front-Desk
                Workspace.
              </p>
            </div>
            <div className="landing-cta-buttons">
              <button
                className="button button-gold"
                onClick={goToBooking}
                type="button"
              >
                <Icon name="compass" size={16} />
                Open Booking Portal
              </button>
              <button
                className="button button-secondary"
                onClick={goToOperations}
                type="button"
              >
                <Icon name="grid" size={16} />
                {signedIn ? "Staff Dashboard" : "Staff Sign In"}
              </button>
              {signedIn && (
                <button
                  className="button button-quiet-light"
                  onClick={onSignOut}
                  type="button"
                >
                  Sign Out
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="section-container landing-footer-inner">
          <span>
            © 2026 Cortevas Hotel &amp; Residence · Jakarta · Sudirman CBD
          </span>
          <span>Thoughtful Indonesian Architecture &amp; Hospitality</span>
        </div>
      </footer>

      <DialogModal
        labelledBy="landing-suite-preview-title"
        onClose={() => setPreviewSuite(null)}
        open={Boolean(previewSuite)}
        wide
      >
        {previewSuite && (
          <>
            <div className="dialog-heading">
              <div>
                <p className="eyebrow">
                  SUITE {previewSuite.number} ·{" "}
                  {previewSuite.floor.toUpperCase()}
                </p>
                <h1 id="landing-suite-preview-title">{previewSuite.name}</h1>
                <p>
                  {previewSuite.size} · {previewSuite.bed} · {previewSuite.view}{" "}
                  · {previewSuite.rate}/night
                </p>
              </div>
              <button
                aria-label="Close suite preview"
                className="icon-button"
                onClick={() => setPreviewSuite(null)}
                type="button"
              >
                <Icon name="close" />
              </button>
            </div>

            <div className="detail-banner">
              <Image
                alt={previewSuite.name}
                fill
                sizes="780px"
                src={previewSuite.photo}
              />
            </div>

            <p className="showcase-desc">{previewSuite.description}</p>

            <div className="showcase-perks">
              {previewSuite.perks.map((perk) => (
                <span className="perk-chip" key={perk}>
                  <Icon name="check" size={12} />
                  {perk}
                </span>
              ))}
            </div>

            <div className="dialog-actions">
              <button
                className="button button-quiet"
                onClick={() => setPreviewSuite(null)}
                type="button"
              >
                Close
              </button>
              <button
                className="button button-primary"
                onClick={() => {
                  setPreviewSuite(null);
                  goToBooking();
                }}
                type="button"
              >
                <Icon name="key" size={15} />
                {signedIn ? "Book This Suite" : "Sign In to Reserve"}
              </button>
            </div>
          </>
        )}
      </DialogModal>
    </div>
  );
}
