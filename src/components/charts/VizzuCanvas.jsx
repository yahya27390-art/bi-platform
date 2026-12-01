"use client";

import React, { useEffect, useRef, useState } from "react";
import Vizzu from "vizzu";
import { useBITheme } from "../../context/BIThemeContext";

let wasmConfigured = false;

function ensureVizzuWasm() {
  if (wasmConfigured || typeof window === "undefined") return;
  try {
    const base = import.meta?.env?.BASE_URL || "./";
    const normalizedBase = base.endsWith("/") ? base : `${base}/`;
    Vizzu.options({ wasmUrl: `${normalizedBase}vizzu/cvizzu.wasm` });
    wasmConfigured = true;
  } catch {
    // Fallback to Vizzu default loader if options already applied
  }
}

/**
 * Persistent Vizzu Canvas wrapper supporting continuous morphing transitions
 * via chart.animate() on data, config, or style changes without remounting.
 * Handles React 18 StrictMode double-mount cleanly by removing orphan canvases.
 */
export default function VizzuCanvas({
  data,
  config,
  style,
  height = 300,
  duration = 0.48,
  className = "",
}) {
  const hostRef = useRef(null);
  const chartRef = useRef(null);
  const readyRef = useRef(false);
  const animChainRef = useRef(Promise.resolve());
  const latestPayloadRef = useRef({ data, config, style, duration });
  const [loadError, setLoadError] = useState(null);
  const { theme } = useBITheme();

  latestPayloadRef.current = { data, config, style, duration };

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof window === "undefined") return;

    let cancelled = false;
    ensureVizzuWasm();

    // Clear any leftover StrictMode canvas before creating a fresh instance
    el.innerHTML = "";
    const canvas = document.createElement("canvas");
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    el.appendChild(canvas);

    let instance = null;
    try {
      instance = new Vizzu(canvas, {
        data: latestPayloadRef.current.data,
      });
      chartRef.current = instance;

      animChainRef.current = instance.initializing
        .then((chart) => {
          if (cancelled) return chart;
          readyRef.current = true;
          try {
            chart.feature("tooltip", true);
          } catch {
            // Optional tooltip activation
          }
          const current = latestPayloadRef.current;
          return chart.animate(
            {
              data: current.data,
              config: current.config,
              style: current.style,
            },
            {
              duration: current.duration || 0.45,
              easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            }
          );
        })
        .then(() => {
          if (!cancelled) setLoadError(null);
        })
        .catch((err) => {
          if (!cancelled) {
            setLoadError(err?.message || "تعذر تهيئة محرك Vizzu");
          }
        });
    } catch (err) {
      setLoadError(err?.message || "تعذر تهيئة محرك Vizzu");
    }

    return () => {
      cancelled = true;
      readyRef.current = false;
      const inst = chartRef.current;
      chartRef.current = null;
      if (inst) {
        inst.initializing
          .then((c) => {
            try {
              c.detach();
            } catch {
              // Safe teardown
            }
          })
          .catch(() => undefined);
      }
      if (el) {
        el.innerHTML = "";
      }
    };
  }, []);

  useEffect(() => {
    const inst = chartRef.current;
    if (!inst || !readyRef.current) return;

    animChainRef.current = animChainRef.current
      .catch(() => undefined)
      .then(() => {
        if (!chartRef.current || !readyRef.current) return;
        return inst.animate(
          {
            data,
            config,
            style,
          },
          {
            duration,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          }
        );
      })
      .then(() => {
        setLoadError(null);
      })
      .catch((err) => {
        setLoadError(err?.message || "تعذر تحديث رسم Vizzu");
      });
  }, [data, config, style, duration]);

  if (loadError) {
    return (
      <div
        className={`flex items-center justify-center border text-xs font-bold tabular-nums ${theme.subSurfaceClass} ${theme.mutedText} ${className}`}
        style={{ height }}
      >
        {loadError}
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      dir="ltr"
      className={`w-full overflow-hidden border ${theme.dividerClass} ${className}`}
      style={{ height, borderRadius: "0px" }}
    />
  );
}
