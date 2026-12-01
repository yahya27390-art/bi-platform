"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Centralized precision motion tokens for Dora Cars BI.
 * Strictly uses cubic-bezier(0.16, 1, 0.3, 1) with transform/opacity compositing and zero overshoot bounce.
 */
export const ARCHITECTURAL_EASE = [0.16, 1, 0.3, 1];

export const motionTokens = {
  duration: {
    instant: 0.12,
    fast: 0.2,
    normal: 0.28,
    slow: 0.42,
    counter: 0.65,
  },
  ease: {
    out: ARCHITECTURAL_EASE,
    inOut: ARCHITECTURAL_EASE,
  },
  scale: {
    press: 0.985,
    enterFrom: 1,
  },
  distance: {
    enterY: 12,
    panelSlideX: 10,
  },
  stagger: {
    tight: 0.03,
    normal: 0.045,
    relaxed: 0.06,
  },
};

export const springs = {
  snappy: { duration: motionTokens.duration.fast, ease: ARCHITECTURAL_EASE },
  gentle: { duration: motionTokens.duration.normal, ease: ARCHITECTURAL_EASE },
  bouncy: { duration: motionTokens.duration.normal, ease: ARCHITECTURAL_EASE },
  tabPill: { duration: motionTokens.duration.fast, ease: ARCHITECTURAL_EASE },
  instant: { duration: 0 },
};

/**
 * Helper hook that resolves animation configuration honoring prefers-reduced-motion.
 */
export function useCockpitMotion() {
  const prefersReduced = useReducedMotion();
  const isBrowser = typeof window !== "undefined";
  const canAnimate = isBrowser && !prefersReduced;

  return {
    canAnimate,
    prefersReduced: Boolean(prefersReduced),
    ease: ARCHITECTURAL_EASE,
    scrollRevealProps: (delay = 0) =>
      canAnimate
        ? {
            initial: { opacity: 0, y: motionTokens.distance.enterY },
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true, amount: 0.08 },
            transition: {
              duration: motionTokens.duration.normal,
              delay,
              ease: ARCHITECTURAL_EASE,
            },
          }
        : {},
    transition: (preset = "gentle") =>
      canAnimate ? springs[preset] || springs.gentle : springs.instant,
  };
}

export const bentoContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: motionTokens.stagger.normal,
      delayChildren: 0.02,
    },
  },
};

export const bentoItemVariants = {
  hidden: { opacity: 0, y: motionTokens.distance.enterY },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: motionTokens.duration.normal,
      ease: ARCHITECTURAL_EASE,
    },
  },
};

export const tabPanelVariants = {
  initial: {
    opacity: 0,
    clipPath: "inset(0 0 18px 0)",
    y: 8,
  },
  animate: {
    opacity: 1,
    clipPath: "inset(0 0 0px 0)",
    y: 0,
    transition: { duration: 0.34, ease: ARCHITECTURAL_EASE },
  },
  exit: {
    opacity: 0,
    clipPath: "inset(12px 0 0 0)",
    y: -6,
    transition: { duration: motionTokens.duration.instant, ease: ARCHITECTURAL_EASE },
  },
};

export const curtainWipeVariants = {
  hidden: {
    opacity: 0,
    clipPath: "inset(0 0 0 100%)",
  },
  visible: {
    opacity: 1,
    clipPath: "inset(0 0 0 0%)",
    transition: { duration: 0.42, ease: ARCHITECTURAL_EASE },
  },
};

/**
 * Tabular-nums counter using CSS-smooth cubic deceleration on transform-free numeric updates.
 */
export function CountUp({
  value = 0,
  decimals = 0,
  durationMs = 620,
  prefix = "",
  suffix = "",
  className = "",
}) {
  const prefersReduced = useReducedMotion();
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);

  useEffect(() => {
    if (typeof window === "undefined" || prefersReduced) {
      setDisplay(target);
      prevRef.current = target;
      return;
    }

    const startVal = prevRef.current;
    if (startVal === target) {
      setDisplay(target);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 4);
      const current = startVal + (target - startVal) * eased;
      setDisplay(current);

      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        prevRef.current = target;
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      prevRef.current = target;
    };
  }, [target, durationMs, prefersReduced]);

  const formatted = display.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return React.createElement(
    "span",
    { className: `tabular-nums ${className}` },
    prefix,
    formatted,
    suffix
  );
}
