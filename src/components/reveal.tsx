"use client";

import { useLayoutEffect, useRef, useState } from "react";

/**
 * Soft fade-and-rise as a section scrolls into view.
 *
 * The server always sends the content visible, so it shows without JavaScript and to crawlers
 * and link previews. Only after hydration, and only for a section that is still below the fold
 * (so nobody sees it disappear), is it hidden and then faded in when it scrolls into view.
 */
export function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"shown" | "waiting" | "in">("shown");

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already on screen: leave it

    // hidden before the first paint, so it never flashes
    setPhase("waiting");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setPhase("in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -60px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={phase === "in" ? { transitionDelay: `${delay}s` } : undefined}
      className={
        phase === "waiting"
          ? "translate-y-3.5 opacity-0"
          : phase === "in"
            ? "translate-y-0 opacity-100 transition-[opacity,transform] duration-700 ease-out-soft"
            : undefined
      }
    >
      {children}
    </div>
  );
}
