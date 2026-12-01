"use client";

import React, { useEffect, useRef } from "react";
import lottie from "lottie-web";

/**
 * Minimal architectural square telemetry pulse rendered locally via lottie-web (zero external fetch).
 */
function buildSquarePulseAnimation(colorRgb = [16, 185, 129]) {
  const [r, g, b] = colorRgb.map((c) => Number((c / 255).toFixed(3)));
  return {
    v: "5.7.4",
    fr: 30,
    ip: 0,
    op: 60,
    w: 24,
    h: 24,
    nm: "TelemetrySquarePulse",
    ddd: 0,
    assets: [],
    layers: [
      {
        ddd: 0,
        ind: 1,
        ty: 4,
        nm: "OuterRing",
        sr: 1,
        ks: {
          o: {
            a: 1,
            k: [
              { t: 0, s: [90], e: [0] },
              { t: 45, s: [0] },
              { t: 60, s: [0] },
            ],
          },
          r: { a: 0, k: 0 },
          p: { a: 0, k: [12, 12, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: {
            a: 1,
            k: [
              { t: 0, s: [40, 40, 100], e: [100, 100, 100] },
              { t: 45, s: [100, 100, 100] },
            ],
          },
        },
        shapes: [
          {
            ty: "rc",
            d: 1,
            s: { a: 0, k: [18, 18] },
            p: { a: 0, k: [0, 0] },
            r: { a: 0, k: 0 },
          },
          {
            ty: "st",
            c: { a: 0, k: [r, g, b, 1] },
            o: { a: 0, k: 100 },
            w: { a: 0, k: 2 },
          },
        ],
        ip: 0,
        op: 60,
        st: 0,
      },
      {
        ddd: 0,
        ind: 2,
        ty: 4,
        nm: "CoreSquare",
        sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: { a: 0, k: 0 },
          p: { a: 0, k: [12, 12, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: { a: 0, k: [100, 100, 100] },
        },
        shapes: [
          {
            ty: "rc",
            d: 1,
            s: { a: 0, k: [7, 7] },
            p: { a: 0, k: [0, 0] },
            r: { a: 0, k: 0 },
          },
          {
            ty: "fl",
            c: { a: 0, k: [r, g, b, 1] },
            o: { a: 0, k: 100 },
          },
        ],
        ip: 0,
        op: 60,
        st: 0,
      },
    ],
  };
}

export default function LottiePulse({ colorRgb = [16, 185, 129], size = 16 }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === "undefined") return;

    const anim = lottie.loadAnimation({
      container: el,
      renderer: "svg",
      loop: true,
      autoplay: true,
      animationData: buildSquarePulseAnimation(colorRgb),
    });

    return () => {
      try {
        anim.destroy();
      } catch {
        // Safe cleanup
      }
    };
  }, [colorRgb]);

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className="inline-block shrink-0"
      style={{ width: size, height: size }}
    />
  );
}
