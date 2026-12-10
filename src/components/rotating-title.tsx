"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;
const INTERVAL = 2800;

/** Cycles through a list of titles, fading each one out and the next one in. */
export function RotatingTitle({ titles }: { titles: readonly string[] }) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (titles.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % titles.length), INTERVAL);
    return () => clearInterval(id);
  }, [titles.length]);

  return (
    // fixed height so the header never jumps while titles swap. No aria-live: a screen reader
    // would otherwise announce a new title every few seconds, forever. The old and new title
    // cross-fade (both are absolutely placed), so the line is never empty.
    <p className="relative h-5 overflow-hidden text-sm text-muted">
      <AnimatePresence initial={false}>
        <motion.span
          key={titles[index]}
          className="absolute inset-x-0 top-0 truncate"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, filter: "blur(2px)" }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          {titles[index]}
        </motion.span>
      </AnimatePresence>
    </p>
  );
}
