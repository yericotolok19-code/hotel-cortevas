"use client";

import { useEffect, useRef } from "react";

export function CursorLamp() {
  const lampRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = lampRef.current;
    if (!node) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const coarsePointer = window.matchMedia("(hover: none)").matches;
    if (reducedMotion || coarsePointer) return;

    let rafId = 0;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const x = event.clientX;
      const y = event.clientY;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        node.style.setProperty("--gx", `${x.toFixed(1)}px`);
        node.style.setProperty("--gy", `${y.toFixed(1)}px`);
        node.classList.add("is-active");
      });
    };

    const hideLamp = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      node.classList.remove("is-active");
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", hideLamp);
    window.addEventListener("blur", hideLamp);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", hideLamp);
      window.removeEventListener("blur", hideLamp);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div aria-hidden="true" className="global-cursor-lamp" ref={lampRef}>
      <span className="global-cursor-lamp-core" />
      <span className="global-cursor-lamp-soft" />
    </div>
  );
}
