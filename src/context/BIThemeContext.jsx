"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

const THEME_STORAGE_KEY = "dora_bi_atmosphere_mode";

export const BI_THEMES = {
  day: {
    id: "day",
    label: "نهاري",
    isDark: false,
    canvasClass: "bg-[#F4F6F9] text-[#0F172A]",
    canvasStyle: { backgroundColor: "#F4F6F9" },
    surfaceClass: "bg-white border-slate-200 text-[#0F172A]",
    subSurfaceClass: "bg-[#F8FAFC] border-slate-200 text-[#0F172A]",
    hoverSurfaceClass: "hover:bg-slate-50 hover:border-slate-400",
    mutedText: "text-slate-600",
    faintText: "text-slate-500",
    dividerClass: "border-slate-200 divide-slate-200",
    activeTabBg: "bg-[#0F172A] text-white",
    inactiveTabText: "text-slate-600 hover:text-[#0F172A]",
    chartBg: "#FFFFFF",
    chartGrid: "#E2E8F0",
    chartAxisText: "#64748B",
    chartGhostLine: "#94A3B8",
    crosshairV: "#0F172A",
    crosshairH: "#CBD5E1",
    tooltipClass: "bg-white/95 border-slate-900 text-[#0F172A]",
    topBarClass: "bg-white/90 border-slate-200 text-[#0F172A] backdrop-blur-md",
  },
  night: {
    id: "night",
    label: "ليلي",
    isDark: true,
    canvasClass: "bg-[#050505] text-[#EDEDED]",
    canvasStyle: { backgroundColor: "#050505" },
    surfaceClass: "bg-[#0B0B0D] border-[#242428] text-[#EDEDED]",
    subSurfaceClass: "bg-[#111114] border-[#26262B] text-[#EDEDED]",
    hoverSurfaceClass: "hover:bg-[#141418] hover:border-[#3F3F46]",
    mutedText: "text-[#A1A1AA]",
    faintText: "text-[#71717A]",
    dividerClass: "border-[#242428] divide-[#242428]",
    activeTabBg: "bg-[#EDEDED] text-[#050505]",
    inactiveTabText: "text-[#A1A1AA] hover:text-white",
    chartBg: "#0B0B0D",
    chartGrid: "#222226",
    chartAxisText: "#71717A",
    chartGhostLine: "#52525B",
    crosshairV: "#E4E4E7",
    crosshairH: "#3F3F46",
    tooltipClass: "bg-[#09090B]/95 border-[#3F3F46] text-white",
    topBarClass: "bg-[#0A0A0C]/90 border-[#242428] text-[#EDEDED] backdrop-blur-md",
  },
  hero: {
    id: "hero",
    label: "هيرو",
    isDark: true,
    canvasClass: "bg-[#040914] text-[#F8FAFC]",
    canvasStyle: {
      backgroundColor: "#040914",
      backgroundImage:
        "radial-gradient(ellipse 75% 45% at 80% 0%, rgba(0, 112, 243, 0.16), transparent 70%), radial-gradient(ellipse 65% 40% at 15% 15%, rgba(16, 185, 129, 0.14), transparent 70%)",
    },
    surfaceClass: "bg-[#0A1324]/88 border-[#1E3252] text-[#F8FAFC]",
    subSurfaceClass: "bg-[#0F1B33]/85 border-[#243B61] text-[#F8FAFC]",
    hoverSurfaceClass: "hover:bg-[#132240] hover:border-[#38BDF8]/60",
    mutedText: "text-slate-300",
    faintText: "text-slate-400",
    dividerClass: "border-[#1E3252] divide-[#1E3252]",
    activeTabBg: "bg-[#0070F3] text-white",
    inactiveTabText: "text-slate-300 hover:text-white",
    chartBg: "transparent",
    chartGrid: "#1E3252",
    chartAxisText: "#94A3B8",
    chartGhostLine: "#475569",
    crosshairV: "#38BDF8",
    crosshairH: "#1E3A5F",
    tooltipClass: "bg-[#060D1A]/95 border-[#38BDF8]/50 text-white",
    topBarClass: "bg-[#070E1C]/85 border-[#1E3252] text-white backdrop-blur-md",
  },
  glass: {
    id: "glass",
    label: "زجاجي",
    isDark: true,
    canvasClass: "bg-[#060913] text-white",
    canvasStyle: {
      backgroundColor: "#060913",
      backgroundImage:
        "radial-gradient(circle at 85% 10%, rgba(14, 165, 233, 0.24), transparent 45%), radial-gradient(circle at 12% 28%, rgba(16, 185, 129, 0.2), transparent 48%), radial-gradient(circle at 50% 85%, rgba(99, 102, 241, 0.16), transparent 50%)",
    },
    surfaceClass: "bg-white/[0.06] backdrop-blur-xl border-white/[0.14] text-white",
    subSurfaceClass: "bg-white/[0.04] backdrop-blur-md border-white/[0.12] text-white",
    hoverSurfaceClass: "hover:bg-white/[0.1] hover:border-white/[0.28]",
    mutedText: "text-slate-200",
    faintText: "text-slate-300/80",
    dividerClass: "border-white/[0.12] divide-white/[0.12]",
    activeTabBg: "bg-white/20 text-white border border-white/30",
    inactiveTabText: "text-slate-300 hover:text-white",
    chartBg: "transparent",
    chartGrid: "rgba(255,255,255,0.12)",
    chartAxisText: "#CBD5E1",
    chartGhostLine: "rgba(255,255,255,0.35)",
    crosshairV: "#FFFFFF",
    crosshairH: "rgba(255,255,255,0.28)",
    tooltipClass: "bg-[#0B1220]/85 backdrop-blur-xl border-white/25 text-white",
    topBarClass: "bg-white/[0.05] backdrop-blur-xl border-white/[0.12] text-white",
  },
};

const BIThemeContext = createContext({
  themeId: "hero",
  theme: BI_THEMES.hero,
  setThemeId: () => {},
});

export function BIThemeProvider({ children }) {
  const [themeId, setThemeIdState] = useState(() => {
    if (typeof window === "undefined") return "hero";
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      return saved && BI_THEMES[saved] ? saved : "hero";
    } catch {
      return "hero";
    }
  });

  const setThemeId = (next) => {
    if (!BI_THEMES[next]) return;
    setThemeIdState(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Safe fallback
    }
  };

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.biTheme = themeId;
  }, [themeId]);

  const value = {
    themeId,
    theme: BI_THEMES[themeId] || BI_THEMES.hero,
    setThemeId,
  };

  return <BIThemeContext.Provider value={value}>{children}</BIThemeContext.Provider>;
}

export function useBITheme() {
  return useContext(BIThemeContext);
}
