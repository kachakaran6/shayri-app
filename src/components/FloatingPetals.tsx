"use client";

import { motion, useReducedMotion } from "framer-motion";

const PETALS = [
  { id: 1, left: "8%", size: 7, duration: 16, delay: 0, drift: 18 },
  { id: 2, left: "22%", size: 5, duration: 20, delay: 3, drift: -14 },
  { id: 3, left: "38%", size: 6, duration: 18, delay: 6, drift: 22 },
  { id: 4, left: "58%", size: 5, duration: 22, delay: 2, drift: -18 },
  { id: 5, left: "74%", size: 7, duration: 17, delay: 5, drift: 14 },
  { id: 6, left: "89%", size: 6, duration: 21, delay: 1, drift: -16 },
];

export function FloatingPetals({ enabled }: { enabled: boolean }) {
  const prefersReducedMotion = useReducedMotion();

  if (!enabled || prefersReducedMotion) {
    return null;
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {PETALS.map((petal) => (
        <motion.span
          key={petal.id}
          initial={{ y: "-5vh", x: 0, opacity: 0, rotate: 0 }}
          animate={{
            y: "105vh",
            x: [0, petal.drift, -petal.drift / 2, petal.drift / 2],
            opacity: [0, 0.32, 0.25, 0],
            rotate: [0, 120, 240, 360],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            left: petal.left,
            width: petal.size,
            height: petal.size * 1.45,
          }}
          className="absolute top-0 rounded-full bg-[var(--accent)]/35 blur-[0.3px]"
        />
      ))}
    </div>
  );
}
