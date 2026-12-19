"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

type TransitionPhase = "idle" | "in" | "out";

export function usePageTransition() {
  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const [label, setLabel] = useState("HOTEL & RESIDENCE");
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const timer of timersRef.current) {
      window.clearTimeout(timer);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      setPhase("idle");
    };
  }, [clearTimers]);

  useEffect(() => {
    if (phase === "idle") return;
    const failsafe = window.setTimeout(() => {
      clearTimers();
      setPhase("idle");
    }, 5200);
    return () => window.clearTimeout(failsafe);
  }, [phase, clearTimers]);

  const runTransition = useCallback(
    (nextLabel: string, onSwap: () => void) => {
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reducedMotion) {
        onSwap();
        return;
      }

      clearTimers();
      setLabel(nextLabel);
      setPhase("in");

      const swapTimer = window.setTimeout(() => {
        onSwap();
        window.scrollTo({ top: 0, behavior: "instant" });
      }, 2100);

      const exitTimer = window.setTimeout(() => {
        setPhase("out");
      }, 3900);

      const idleTimer = window.setTimeout(() => {
        setPhase("idle");
      }, 5000);

      timersRef.current = [swapTimer, exitTimer, idleTimer];
    },
    [clearTimers],
  );

  const resetTransition = useCallback(() => {
    clearTimers();
    setPhase("idle");
  }, [clearTimers]);

  return { phase, label, runTransition, resetTransition };
}

export function WebOpeningIntro() {
  const [leaving, setLeaving] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const skipIntro =
      typeof window !== "undefined" &&
      window.sessionStorage.getItem("cortevas_skip_intro") === "1";

    if (reducedMotion || skipIntro) {
      const immediateTimer = window.setTimeout(() => {
        if (skipIntro) {
          window.sessionStorage.removeItem("cortevas_skip_intro");
        }
        setDismissed(true);
      }, 0);
      return () => window.clearTimeout(immediateTimer);
    }

    const leaveTimer = window.setTimeout(() => {
      setLeaving(true);
    }, 2150);

    const doneTimer = window.setTimeout(() => {
      setDismissed(true);
    }, 3150);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (dismissed) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`web-intro-curtain ${leaving ? "is-leaving" : "is-entering"}`}
    >
      <div className="web-intro-aura" />
      <div className="web-intro-inner">
        <Image
          alt=""
          className="web-intro-logo"
          height={168}
          priority
          src="/logo-hotell.jpeg"
          width={168}
        />
        <div className="web-intro-brand-row">
          <span className="web-intro-rule" />
          <span className="web-intro-brand">CORTEVAS</span>
          <span className="web-intro-rule" />
        </div>
        <span className="web-intro-tagline">
          ARCHITECTURE OF QUIET HOSPITALITY
        </span>
      </div>
    </div>
  );
}

export function PageTransitionCurtain({
  phase,
  label,
}: {
  phase: TransitionPhase;
  label: string;
}) {
  return (
    <div aria-hidden="true" className={`page-curtain is-${phase}`}>
      <div className="page-curtain-aura" />
      <div className="page-curtain-inner">
        <Image
          alt=""
          className="page-curtain-logo"
          height={132}
          priority
          src="/logo-hotell.jpeg"
          width={132}
        />
        <span className="page-curtain-brand">CORTEVAS</span>
        <span className="page-curtain-label">{label}</span>
      </div>
    </div>
  );
}
