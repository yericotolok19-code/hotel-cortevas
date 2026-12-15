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
    return () => clearTimers();
  }, [clearTimers]);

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

  return { phase, label, runTransition };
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
