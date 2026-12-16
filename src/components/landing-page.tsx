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
  titleLead: string;
  titleAccent: string;
  description: string;
  perk1: string;
  perk1Icon: string;
  perk2: string;
  perk2Icon: string;
  rate: string;
  image: string;
  imageAlt: string;
  roomTitle: string;
  roomSubtitle: string;
  rating: number;
  roomNumber?: string;
};

const storyChapters: StoryChapter[] = [
  {
    index: "01",
    eyebrow: "THE ARRIVAL RITUAL",
    title: "Timeless calm, crafted in teak.",
    titleLead: "Timeless calm,",
    titleAccent: "crafted in teak.",
    description:
      "Step past Jakarta's skyline bustle into a vaulted sanctuary framed by hand-finished Nusantara timber, soft batik geometry, and chilled herbal jamu poured on arrival.",
    perk1: "Private Lobby",
    perk1Icon: "key",
    perk2: "24/7 Butler Concierge",
    perk2Icon: "clock",
    rate: "Welcome Ritual",
    image: "/cortevas_login_lobby_800x1072.jpeg",
    imageAlt: "Cortevas Hotel heritage lobby interior",
    roomTitle: "HERITAGE ATRIUM",
    roomSubtitle: "Arrival Sanctuary",
    rating: 5.0,
  },
  {
    index: "02",
    eyebrow: "GARDEN WING",
    title: "Morning light, quiet sanctuary.",
    titleLead: "Morning light,",
    titleAccent: "quiet sanctuary.",
    description:
      "Thoughtfully proportioned chambers with woven Indonesian textiles, courtyard garden vistas, rain showers, and custom-roasted artisan coffee each sunrise.",
    perk1: "King or Twin",
    perk1Icon: "bed",
    perk2: "Garden & Pool View",
    perk2Icon: "leaf",
    rate: "IDR 3.2M / night",
    image: "/cortevas_room_deluxe_960x540.jpeg",
    imageAlt: "Cortevas Deluxe Room interior",
    roomTitle: "DELUXE SANCTUARY",
    roomSubtitle: "Garden Wing · Suite 301",
    rating: 4.9,
    roomNumber: "301",
  },
  {
    index: "03",
    eyebrow: "SKYLINE LOUNGE",
    title: "Twilight views, above Sudirman.",
    titleLead: "Twilight views,",
    titleAccent: "above Sudirman.",
    description:
      "Corner glass walls frame twilight over Sudirman while marble soaking tubs, private lounge parlors, and evening canapés turn every stay into a restorative ritual.",
    perk1: "Executive Lounge",
    perk1Icon: "sparkles",
    perk2: "Deep Soaking Tub",
    perk2Icon: "coffee",
    rate: "IDR 5.5M / night",
    image: "/cortevas_room_executive_suite_960x540.jpeg",
    imageAlt: "Cortevas Executive Suite interior",
    roomTitle: "EXECUTIVE SUITE",
    roomSubtitle: "Corner Skyline · Suite 402",
    rating: 4.95,
    roomNumber: "402",
  },
  {
    index: "04",
    eyebrow: "THE PENTHOUSE",
    title: "Private residence, above the canopy.",
    titleLead: "Private residence,",
    titleAccent: "above the canopy.",
    description:
      "Two private king suites, a sunlit terrace dining salon, dedicated chauffeur transfers, and round-the-clock butler service tailored to your rhythm.",
    perk1: "Private Terrace",
    perk1Icon: "mapPin",
    perk2: "Chauffeur & Spa Credit",
    perk2Icon: "sparkles",
    rate: "IDR 14.0M / night",
    image: "/cortevas_room_presidential_suite_960x540.jpeg",
    imageAlt: "Cortevas Presidential Suite interior",
    roomTitle: "PRESIDENTIAL SUITE",
    roomSubtitle: "Penthouse Horizon · Suite 801",
    rating: 5.0,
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
  const [headerHidden, setHeaderHidden] = useState(false);
  const [previewSuite, setPreviewSuite] = useState<RoomItem | null>(null);

  const scrollProgressRef = useRef<HTMLDivElement>(null);
  const parallaxWrapperRef = useRef<HTMLDivElement>(null);
  const colUpRef = useRef<HTMLDivElement>(null);
  const colDownRef = useRef<HTMLDivElement>(null);
  const colUpFastRef = useRef<HTMLDivElement>(null);
  const heroFloatRef = useRef<HTMLDivElement>(null);
  const scrollySectionRef = useRef<HTMLElement>(null);
  const scrollyIntroRef = useRef<HTMLDivElement>(null);
  const scrollyWheelColRef = useRef<HTMLDivElement>(null);
  const scrollyControlsRef = useRef<HTMLDivElement>(null);
  const wheelStageRef = useRef<HTMLDivElement>(null);
  const wheelOrbitRef = useRef<HTMLDivElement>(null);
  const wheelApexRef = useRef<HTMLDivElement>(null);
  const wheelCardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const textLayerRefs = useRef<(HTMLElement | null)[]>([]);
  const activeChapterRef = useRef(0);

  useEffect(() => {
    let lastScrollY = Math.max(0, window.scrollY);
    const onScrollHeader = () => {
      const currentY = Math.max(0, window.scrollY);
      setScrolledHeader(currentY > 48);

      const delta = currentY - lastScrollY;
      if (currentY <= 96) {
        setHeaderHidden(false);
        lastScrollY = currentY;
      } else if (delta > 6) {
        setHeaderHidden(true);
        lastScrollY = currentY;
      } else if (delta < -6) {
        setHeaderHidden(false);
        lastScrollY = currentY;
      }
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
    let progressRafId = 0;
    let activeParallax = false;

    const updateScrollProgress = () => {
      progressRafId = 0;
      const bar = scrollProgressRef.current;
      if (!bar) return;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio =
        maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const scheduleProgress = () => {
      if (!progressRafId) {
        progressRafId = requestAnimationFrame(updateScrollProgress);
      }
    };

    updateScrollProgress();
    window.addEventListener("scroll", scheduleProgress, { passive: true });
    window.addEventListener("resize", scheduleProgress, { passive: true });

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
      window.removeEventListener("scroll", scheduleProgress);
      window.removeEventListener("resize", scheduleProgress);
      window.removeEventListener("scroll", scheduleParallax);
      observer?.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      if (progressRafId) cancelAnimationFrame(progressRafId);
    };
  }, []);

  useEffect(() => {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const totalChapters = storyChapters.length;
    const maxIndex = totalChapters - 1;
    const STEP_DEG = 48;
    const STEP_RAD = (STEP_DEG * Math.PI) / 180;
    const START_DWELL = 0.08;
    const END_DWELL = 0.06;

    const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
    const smoothstep = (t: number) => t * t * (3 - 2 * t);

    const computeScrollState = () => {
      const section = scrollySectionRef.current;
      if (!section) {
        return { progress: activeChapterRef.current, introT: 1 };
      }
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const scrollable = Math.max(1, rect.height - vh);
      const rawRatio = clamp01(-rect.top / scrollable);

      const enterStart = vh * 0.42;
      const enterEnd = -scrollable * START_DWELL;
      const introT = clamp01(
        (enterStart - rect.top) / Math.max(1, enterStart - enterEnd),
      );
      const activeSpan = Math.max(0.01, 1 - START_DWELL - END_DWELL);
      const mapped = clamp01((rawRatio - START_DWELL) / activeSpan);
      return {
        progress: mapped * maxIndex,
        introT,
      };
    };

    const applyWheelVisuals = (progress: number, introT: number) => {
      const stage = wheelStageRef.current;
      const stageW = stage?.clientWidth || 840;
      const stageH = stage?.clientHeight || 820;
      const isCompact = stageW < 460;
      const radius = isCompact
        ? Math.min(Math.max(200, stageH * 0.54), stageW * 0.72)
        : Math.max(380, stageH * 0.52);
      const hubX = stageW * (isCompact ? 0.44 : 0.42) + radius;
      const hubY = stageH * 0.5;
      const desiredCenterW = isCompact
        ? Math.min(stageW * 0.88, stageH * 0.72)
        : Math.min(stageW * 0.84, stageH * 0.5 * 1.6);

      const introReveal = reducedMotion
        ? 1
        : smoothstep(clamp01((introT - 0.35) / 0.62));

      if (scrollyIntroRef.current) {
        if (reducedMotion || introT >= 0.96) {
          scrollyIntroRef.current.style.opacity = "0";
          scrollyIntroRef.current.style.visibility = "hidden";
        } else {
          const moveRight = smoothstep(clamp01(introT / 0.55));
          const expand = smoothstep(clamp01((introT - 0.22) / 0.66));
          const fadeOut = smoothstep(clamp01((introT - 0.52) / 0.42));
          const stageRect = stage?.getBoundingClientRect();
          const vw = window.innerWidth || 1280;
          const targetCenterX = stageRect
            ? stageRect.left + Math.min(hubX, stageW * 0.82)
            : vw * 0.76;
          const deltaX = Math.max(0, targetCenterX - vw * 0.5);
          const logoWidth = scrollyIntroRef.current.offsetWidth || 260;
          const targetScale = Math.max(2.2, (radius * 2) / logoWidth);
          const currentScale = 1 + (targetScale - 1) * expand;
          const spinDeg = 28 * expand;

          scrollyIntroRef.current.style.visibility = "visible";
          scrollyIntroRef.current.style.opacity = (1 - fadeOut).toFixed(3);
          scrollyIntroRef.current.style.transform = `translate3d(-50%, -50%, 0) translate3d(${(deltaX * moveRight).toFixed(1)}px, 0, 0) scale(${currentScale.toFixed(3)}) rotate(${spinDeg.toFixed(2)}deg)`;
        }
      }

      if (scrollyWheelColRef.current) {
        const wheelScale = 0.9 + 0.1 * introReveal;
        scrollyWheelColRef.current.style.opacity = introReveal.toFixed(3);
        scrollyWheelColRef.current.style.transform = `scale(${wheelScale.toFixed(3)})`;
        scrollyWheelColRef.current.style.pointerEvents =
          introReveal > 0.4 ? "auto" : "none";
      }

      if (scrollyControlsRef.current) {
        scrollyControlsRef.current.style.opacity = introReveal.toFixed(3);
        scrollyControlsRef.current.style.transform = `translate3d(${(-36 * (1 - introReveal)).toFixed(1)}px, 0, 0)`;
        scrollyControlsRef.current.style.pointerEvents =
          introReveal > 0.4 ? "auto" : "none";
      }

      const animatedProgress = progress + (1 - introReveal) * 0.28;

      if (wheelOrbitRef.current) {
        const diameter = radius * 2;
        wheelOrbitRef.current.style.width = `${diameter.toFixed(1)}px`;
        wheelOrbitRef.current.style.height = `${diameter.toFixed(1)}px`;
        wheelOrbitRef.current.style.left = `${(hubX - radius).toFixed(1)}px`;
        wheelOrbitRef.current.style.top = `${(hubY - radius).toFixed(1)}px`;
        wheelOrbitRef.current.style.transform = `rotate(${(-animatedProgress * STEP_DEG).toFixed(2)}deg)`;
      }

      if (wheelApexRef.current) {
        wheelApexRef.current.style.left = `${(hubX - radius).toFixed(1)}px`;
        wheelApexRef.current.style.top = `${hubY.toFixed(1)}px`;
      }

      for (let i = 0; i < totalChapters; i += 1) {
        const card = wheelCardRefs.current[i];
        if (card) {
          const offset = i - animatedProgress;
          const theta = offset * STEP_RAD;
          const absOffset = Math.abs(offset);

          const focusEase = Math.max(0, 1 - Math.min(1, absOffset));
          const popCurve = Math.pow(focusEase, 2.35);
          const cx =
            hubX - radius * Math.cos(theta) + stageW * (isCompact ? 0.04 : 0.08) * popCurve;
          const cy = hubY + radius * Math.sin(theta);

          const baseCardW = card.offsetWidth || 560;
          const centerScale = desiredCenterW / baseCardW;
          const edgeScale = centerScale * 0.4;
          const scale = edgeScale + (centerScale - edgeScale) * popCurve;
          const visibleRatio = Math.max(
            0,
            1 - Math.max(0, absOffset - 1.18) / 0.52,
          );
          const opacity =
            (absOffset <= 1.18
              ? 0.76 + 0.24 * focusEase
              : 0.76 * visibleRatio) * introReveal;
          const brightness = 0.68 + 0.36 * popCurve;
          const leaveFade = smoothstep(clamp01((absOffset - 0.16) / 0.48));

          card.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate3d(-50%, -50%, 0) scale(${scale.toFixed(3)})`;
          card.style.opacity = opacity.toFixed(3);
          card.style.setProperty("--card-brightness", brightness.toFixed(3));
          card.style.setProperty("--leave-fade", leaveFade.toFixed(3));
          card.style.zIndex = String(Math.round(50 - absOffset * 28));
          card.style.pointerEvents =
            introReveal > 0.4 && visibleRatio > 0.15 ? "auto" : "none";
          card.setAttribute("data-centered", absOffset < 0.34 ? "true" : "false");
        }

        const textEl = textLayerRefs.current[i];
        if (textEl) {
          const dist = Math.abs(progress - i);
          if (dist >= 0.5 || introReveal <= 0.02) {
            textEl.style.opacity = "0";
            textEl.style.transform = "translate3d(-72px, 0, 0)";
            textEl.style.pointerEvents = "none";
          } else {
            const t = dist / 0.5;
            const eased = smoothstep(t);
            const combinedOpacity = (1 - eased) * introReveal;
            const combinedX = -72 * Math.max(eased, 1 - introReveal);
            textEl.style.opacity = combinedOpacity.toFixed(3);
            textEl.style.transform = `translate3d(${combinedX.toFixed(1)}px, 0, 0)`;
            textEl.style.pointerEvents =
              introReveal > 0.55 && dist < 0.34 ? "auto" : "none";
          }
        }
      }
    };

    if (reducedMotion) {
      applyWheelVisuals(activeChapterRef.current, 1);
      return;
    }

    const initialState = computeScrollState();
    applyWheelVisuals(initialState.progress, initialState.introT);

    let wheelRaf = 0;
    const onWheelUpdate = () => {
      wheelRaf = 0;
      const { progress, introT } = computeScrollState();
      applyWheelVisuals(progress, introT);
      const nearest = Math.min(maxIndex, Math.max(0, Math.round(progress)));
      if (nearest !== activeChapterRef.current) {
        activeChapterRef.current = nearest;
        setActiveChapter(nearest);
      }
    };

    const scheduleWheelUpdate = () => {
      if (!wheelRaf) {
        wheelRaf = requestAnimationFrame(onWheelUpdate);
      }
    };

    scheduleWheelUpdate();
    window.addEventListener("scroll", scheduleWheelUpdate, { passive: true });
    window.addEventListener("resize", scheduleWheelUpdate, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleWheelUpdate);
      window.removeEventListener("resize", scheduleWheelUpdate);
      if (wheelRaf) cancelAnimationFrame(wheelRaf);
    };
  }, []);

  const scrollToSection = (id: string) => {
    if (id === "scrollytelling-showcase") {
      scrollToChapter(0);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToChapter = (index: number) => {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const section = scrollySectionRef.current;
    if (!section || reducedMotion) {
      activeChapterRef.current = index;
      setActiveChapter(index);
      return;
    }

    const START_DWELL = 0.08;
    const END_DWELL = 0.06;
    const activeSpan = 1 - START_DWELL - END_DWELL;
    const targetProgress = index / (storyChapters.length - 1);
    const ratio = START_DWELL + targetProgress * activeSpan;
    const rect = section.getBoundingClientRect();
    const sectionTop = rect.top + window.scrollY;
    const scrollable = Math.max(0, rect.height - window.innerHeight);
    window.scrollTo({
      top: sectionTop + ratio * scrollable,
      behavior: "smooth",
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
      <div
        aria-hidden="true"
        className="landing-scroll-progress"
        ref={scrollProgressRef}
      />
      <header
        className={`landing-header ${scrolledHeader ? "is-scrolled" : ""} ${
          headerHidden ? "is-hidden" : ""
        }`}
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

      {/* 3. Half-Circle Wheel Scrollytelling */}
      <section
        className="scrolly-section"
        id="scrollytelling-showcase"
        ref={scrollySectionRef}
      >
        <div className="scrolly-sticky-viewport">
          <div aria-hidden="true" className="scrolly-batik-layer" />
          <div
            aria-hidden="true"
            className="scrolly-intro-logo"
            ref={scrollyIntroRef}
          >
            <Image
              alt=""
              className="scrolly-intro-logo-img"
              height={360}
              src="/logo-hotell.jpeg"
              width={360}
            />
          </div>

          <div className="section-container scrolly-layout">
            <div className="scrolly-editorial-col">
              <div className="scrolly-text-stage">
                {storyChapters.map((chapter, idx) => (
                  <article
                    aria-hidden={activeChapter !== idx}
                    className={`scrolly-text-item ${
                      activeChapter === idx ? "is-active" : ""
                    }`}
                    key={chapter.index}
                    ref={(el) => {
                      textLayerRefs.current[idx] = el;
                    }}
                  >
                    <span className="scrolly-chapter-eyebrow">
                      {chapter.eyebrow}
                    </span>
                    <h2>
                      {chapter.titleLead}{" "}
                      <span className="scrolly-title-accent">
                        {chapter.titleAccent}
                      </span>
                    </h2>
                    <p className="scrolly-chapter-desc">
                      {chapter.description}
                    </p>
                    <div className="scrolly-chapter-meta">
                      <span className="scrolly-perk-item">
                        <Icon name={chapter.perk1Icon} size={26} />
                        <span>{chapter.perk1}</span>
                      </span>
                      <span aria-hidden="true" className="scrolly-meta-divider" />
                      <span className="scrolly-perk-item">
                        <Icon name={chapter.perk2Icon} size={26} />
                        <span>{chapter.perk2}</span>
                      </span>
                      <span aria-hidden="true" className="scrolly-meta-divider" />
                      <strong className="scrolly-rate-value">
                        {chapter.rate}
                      </strong>
                    </div>
                    <div className="scrolly-chapter-actions">
                      <button
                        className="scrolly-cta-pill"
                        onClick={() => {
                          if (chapter.roomNumber) {
                            openRoomPreview(chapter.roomNumber);
                          } else {
                            goToBooking();
                          }
                        }}
                        type="button"
                      >
                        {chapter.roomNumber ? "Preview Suite" : "Reserve Suite"}
                        <Icon name="arrow" size={16} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <div className="scrolly-controls" ref={scrollyControlsRef}>
                <div
                  aria-label="Story chapters"
                  className="scrolly-chapter-dots"
                  role="tablist"
                >
                  {storyChapters.map((ch, idx) => (
                    <button
                      aria-label={`Jump to ${ch.eyebrow}`}
                      aria-selected={activeChapter === idx}
                      className={activeChapter === idx ? "is-active" : ""}
                      key={ch.index}
                      onClick={() => scrollToChapter(idx)}
                      role="tab"
                      type="button"
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="scrolly-wheel-col" ref={scrollyWheelColRef}>
              <div className="scrolly-wheel-stage" ref={wheelStageRef}>
                <div
                  aria-hidden="true"
                  className="scrolly-wheel-orbit"
                  ref={wheelOrbitRef}
                />
                <div
                  aria-hidden="true"
                  className="scrolly-wheel-apex"
                  ref={wheelApexRef}
                />
                <div aria-hidden="true" className="scrolly-right-fade" />

                {storyChapters.map((chapter, idx) => (
                  <button
                    aria-label={`${chapter.eyebrow}: ${chapter.title}`}
                    className={`scrolly-wheel-card ${
                      activeChapter === idx ? "is-active" : ""
                    }`}
                    data-centered={activeChapter === idx ? "true" : "false"}
                    key={chapter.index}
                    onClick={() => {
                      if (activeChapter === idx && chapter.roomNumber) {
                        openRoomPreview(chapter.roomNumber);
                      } else {
                        scrollToChapter(idx);
                      }
                    }}
                    ref={(el) => {
                      wheelCardRefs.current[idx] = el;
                    }}
                    type="button"
                  >
                    <span
                      aria-hidden="true"
                      className="scrolly-wheel-card-glass-shadow"
                    />
                    <span className="scrolly-wheel-card-media">
                      <Image
                        alt={chapter.imageAlt}
                        fill
                        sizes="(max-width: 960px) 80vw, 52vw"
                        src={chapter.image}
                      />
                      <span className="scrolly-wheel-card-scrim" />
                      <span
                        aria-hidden="true"
                        className="scrolly-wheel-card-fade"
                      />
                      <span
                        aria-label={`Rated ${chapter.rating} out of 5`}
                        className="scrolly-star-crown"
                      >
                        <span aria-hidden="true" className="scrolly-star-arc">
                          <span className="scrolly-star s1">★</span>
                          <span className="scrolly-star s2">★</span>
                          <span className="scrolly-star s3">★</span>
                          <span className="scrolly-star s4">★</span>
                          <span className="scrolly-star s5">★</span>
                        </span>
                        <span className="scrolly-star-number">
                          {chapter.rating.toFixed(1)}
                        </span>
                      </span>
                      <span className="scrolly-wheel-card-hud">
                        <span className="scrolly-cinema-sub">
                          {chapter.roomSubtitle}
                        </span>
                        <strong className="scrolly-cinema-title">
                          {chapter.roomTitle}
                        </strong>
                      </span>
                    </span>
                  </button>
                ))}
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
        <div className="section-container landing-footer-shell">
          <div className="landing-footer-grid">
            <div className="landing-footer-brand">
              <div className="landing-footer-logo">
                <Image
                  alt="Logo Cortevas Hotel & Residence"
                  className="brand-mark-image"
                  height={42}
                  src="/logo-hotell.jpeg"
                  width={42}
                />
                <div>
                  <strong>CORTEVAS</strong>
                  <small>HOTEL &amp; RESIDENCE</small>
                </div>
              </div>
              <p className="landing-footer-blurb">
                Thoughtful Indonesian architecture, serene private suites, and
                unhurried 24/7 hospitality in the heart of Jakarta&apos;s
                Sudirman CBD.
              </p>
              <span className="landing-footer-location">
                <Icon name="mapPin" size={14} />
                Jl. Jend. Sudirman Kav. 52 · Jakarta
              </span>
            </div>

            <div className="landing-footer-col">
              <h4>Explore</h4>
              <ul className="landing-footer-links">
                <li>
                  <button
                    onClick={() => scrollToSection("landing-top")}
                    type="button"
                  >
                    Overview
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollToSection("parallax-showcase")}
                    type="button"
                  >
                    Spatial Gallery
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollToSection("scrollytelling-showcase")}
                    type="button"
                  >
                    Chapter Stories
                  </button>
                </li>
                <li>
                  <button onClick={goToBooking} type="button">
                    Booking Portal
                  </button>
                </li>
                <li>
                  <button onClick={goToOperations} type="button">
                    {signedIn ? "Staff Dashboard" : "Staff Sign In"}
                  </button>
                </li>
              </ul>
            </div>

            <div className="landing-footer-col">
              <h4>Signature Suites</h4>
              <ul className="landing-footer-links">
                <li>
                  <button onClick={() => openRoomPreview("301")} type="button">
                    Deluxe Sanctuary · 301
                  </button>
                </li>
                <li>
                  <button onClick={() => openRoomPreview("402")} type="button">
                    Executive Suite · 402
                  </button>
                </li>
                <li>
                  <button onClick={() => openRoomPreview("605")} type="button">
                    Junior Suite · 605
                  </button>
                </li>
                <li>
                  <button onClick={() => openRoomPreview("801")} type="button">
                    Presidential Suite · 801
                  </button>
                </li>
              </ul>
            </div>

            <div className="landing-footer-col">
              <h4>Developed By</h4>
              <p className="landing-footer-dev-note">
                Crafted with care. Connect with the developers on Instagram:
              </p>
              <div className="landing-footer-devs">
                <a
                  className="landing-footer-dev-link"
                  href="https://www.instagram.com/19yrco_/"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <Icon name="instagram" size={16} />
                  <span>@19yrco_</span>
                  <Icon name="arrow" size={13} />
                </a>
                <a
                  className="landing-footer-dev-link"
                  href="https://www.instagram.com/_ikyyyfr/"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <Icon name="instagram" size={16} />
                  <span>@_ikyyyfr</span>
                  <Icon name="arrow" size={13} />
                </a>
              </div>
            </div>
          </div>

          <div className="landing-footer-inner">
            <span>
              © 2026 Cortevas Hotel &amp; Residence · Jakarta · Sudirman CBD
            </span>
            <span>Thoughtful Indonesian Architecture &amp; Hospitality</span>
          </div>
        </div>
      </footer>

      <DialogModal
        dialogClassName="hotel-dialog-suite"
        labelledBy="landing-suite-preview-title"
        onClose={() => setPreviewSuite(null)}
        open={Boolean(previewSuite)}
        wide
      >
        {previewSuite && (
          <div className="suite-modal-shell">
            <div className="suite-modal-media">
              <Image
                alt={previewSuite.name}
                fill
                sizes="(max-width: 820px) 100vw, 520px"
                src={previewSuite.photo}
              />
            </div>

            <div className="suite-modal-body">
              <button
                aria-label="Close suite preview"
                className="suite-modal-close"
                onClick={() => setPreviewSuite(null)}
                type="button"
              >
                <Icon name="close" size={16} />
              </button>

              <p className="suite-modal-eyebrow">
                SUITE {previewSuite.number} · {previewSuite.floor.toUpperCase()}
              </p>
              <div aria-hidden="true" className="suite-modal-rule" />

              <h1 className="suite-modal-title" id="landing-suite-preview-title">
                {previewSuite.name}
              </h1>

              <div className="suite-modal-specs">
                <div className="suite-modal-spec">
                  <Icon name="area" size={21} />
                  <span>{previewSuite.size}</span>
                </div>
                <div className="suite-modal-spec">
                  <Icon name="bed" size={21} />
                  <span>{previewSuite.bed}</span>
                </div>
                <div className="suite-modal-spec">
                  <Icon name="leaf" size={21} />
                  <span>{previewSuite.view}</span>
                </div>
                <div className="suite-modal-spec">
                  <Icon name="moon" size={21} />
                  <span>{previewSuite.rate}/night</span>
                </div>
              </div>

              <p className="suite-modal-desc">{previewSuite.description}</p>
            </div>
          </div>
        )}
      </DialogModal>
    </div>
  );
}
