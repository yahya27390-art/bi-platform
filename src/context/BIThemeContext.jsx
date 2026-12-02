"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

const THEME_STORAGE_KEY = "dora_bi_atmosphere_mode";

export const BI_THEMES = {
  day: {
    id: "day",
    label: "نهاري زجاجي",
    isDark: false,
    canvasClass: "bg-[#EEF2F7] text-[#0F172A]",
    canvasStyle: {
      backgroundColor: "#EEF2F7",
      backgroundImage:
        "radial-gradient(ellipse 70% 50% at 85% 5%, rgba(99, 102, 241, 0.14), transparent 65%), radial-gradient(ellipse 60% 45% at 10% 20%, rgba(14, 165, 233, 0.12), transparent 65%), radial-gradient(ellipse 55% 40% at 50% 95%, rgba(245, 158, 11, 0.10), transparent 65%)",
    },
    surfaceClass:
      "bg-white/60 backdrop-blur-2xl border-white/80 text-[#0F172A] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_18px_40px_-14px_rgba(15,23,42,0.12)]",
    subSurfaceClass:
      "bg-white/45 backdrop-blur-md border-slate-200/70 text-[#0F172A]",
    hoverSurfaceClass: "hover:bg-white/90 hover:border-indigo-300/80",
    mutedText: "text-slate-600",
    faintText: "text-slate-500",
    dividerClass: "border-slate-200/75 divide-slate-200/75",
    activeTabBg: "bg-[#4F46E5] text-white shadow-[0_4px_14px_rgba(79,70,229,0.32)]",
    inactiveTabText: "text-slate-600 hover:text-[#0F172A]",
    chartBg: "transparent",
    chartGrid: "rgba(148, 163, 184, 0.25)",
    chartAxisText: "#64748B",
    chartGhostLine: "#94A3B8",
    crosshairV: "#4F46E5",
    crosshairH: "#CBD5E1",
    tooltipClass: "bg-white/90 backdrop-blur-xl border-indigo-200 text-[#0F172A] shadow-xl",
    topBarClass: "bg-white/70 backdrop-blur-2xl border-white/80 text-[#0F172A] shadow-[0_8px_28px_-10px_rgba(15,23,42,0.08)]",
  },
  glass: {
    id: "glass",
    label: "ليلي زجاجي",
    isDark: true,
    canvasClass: "bg-[#090A0F] text-[#F8FAFC]",
    canvasStyle: {
      backgroundColor: "#090A0F",
      backgroundImage:
        "radial-gradient(ellipse 65% 50% at 88% 8%, rgba(217, 119, 6, 0.16), transparent 62%), radial-gradient(ellipse 60% 45% at 12% 18%, rgba(99, 102, 241, 0.22), transparent 62%), radial-gradient(ellipse 55% 45% at 52% 92%, rgba(16, 185, 129, 0.10), transparent 65%)",
    },
    surfaceClass:
      "bg-[#161412]/58 backdrop-blur-2xl border-white/[0.14] text-[#F8FAFC] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_24px_60px_-18px_rgba(0,0,0,0.68)]",
    subSurfaceClass:
      "bg-white/[0.06] backdrop-blur-md border-white/[0.11] text-[#F8FAFC]",
    hoverSurfaceClass: "hover:bg-white/[0.11] hover:border-amber-400/45",
    mutedText: "text-slate-300",
    faintText: "text-slate-400",
    dividerClass: "border-white/[0.09] divide-white/[0.09]",
    activeTabBg: "bg-[#6366F1] text-white shadow-[0_4px_16px_rgba(99,102,241,0.42)]",
    inactiveTabText: "text-slate-300 hover:text-white",
    chartBg: "transparent",
    chartGrid: "rgba(255, 255, 255, 0.08)",
    chartAxisText: "#94A3B8",
    chartGhostLine: "rgba(255, 255, 255, 0.35)",
    crosshairV: "#818CF8",
    crosshairH: "rgba(255, 255, 255, 0.22)",
    tooltipClass: "bg-[#0D0E14]/90 backdrop-blur-2xl border-indigo-400/35 text-white shadow-2xl",
    topBarClass: "bg-[#12131A]/70 backdrop-blur-2xl border-white/[0.10] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]",
  },
  night: {
    id: "night",
    label: "ليلي عميق",
    isDark: true,
    canvasClass: "bg-[#050507] text-[#EDEDED]",
    canvasStyle: { backgroundColor: "#050507" },
    surfaceClass:
      "bg-[#0C0D12]/90 backdrop-blur-xl border-[#24252E] text-[#EDEDED] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
    subSurfaceClass: "bg-[#13141B] border-[#272833] text-[#EDEDED]",
    hoverSurfaceClass: "hover:bg-[#181922] hover:border-[#3F4152]",
    mutedText: "text-[#A1A1AA]",
    faintText: "text-[#71717A]",
    dividerClass: "border-[#24252E] divide-[#24252E]",
    activeTabBg: "bg-[#EDEDED] text-[#050505]",
    inactiveTabText: "text-[#A1A1AA] hover:text-white",
    chartBg: "#0C0D12",
    chartGrid: "#22232B",
    chartAxisText: "#71717A",
    chartGhostLine: "#52525B",
    crosshairV: "#E4E4E7",
    crosshairH: "#3F3F46",
    tooltipClass: "bg-[#09090B]/95 border-[#3F3F46] text-white",
    topBarClass: "bg-[#0B0C10]/88 border-[#24252E] text-[#EDEDED] backdrop-blur-xl",
  },
  hero: {
    id: "hero",
    label: "هيرو دافئ",
    isDark: true,
    canvasClass: "bg-[#070913] text-[#F8FAFC]",
    canvasStyle: {
      backgroundColor: "#070913",
      backgroundImage:
        "radial-gradient(ellipse 70% 45% at 82% 2%, rgba(245, 158, 11, 0.16), transparent 65%), radial-gradient(ellipse 65% 45% at 15% 15%, rgba(79, 70, 229, 0.24), transparent 65%)",
    },
    surfaceClass:
      "bg-[#0E1322]/80 backdrop-blur-2xl border-white/[0.12] text-[#F8FAFC] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_20px_50px_-18px_rgba(0,0,0,0.55)]",
    subSurfaceClass: "bg-white/[0.045] border-white/[0.10] text-[#F8FAFC]",
    hoverSurfaceClass: "hover:bg-white/[0.08] hover:border-amber-400/45",
    mutedText: "text-slate-300",
    faintText: "text-slate-400",
    dividerClass: "border-white/[0.10] divide-white/[0.10]",
    activeTabBg: "bg-gradient-to-l from-indigo-600 to-violet-600 text-white shadow-[0_4px_16px_rgba(99,102,241,0.38)]",
    inactiveTabText: "text-slate-300 hover:text-white",
    chartBg: "transparent",
    chartGrid: "rgba(255,255,255,0.08)",
    chartAxisText: "#94A3B8",
    chartGhostLine: "#475569",
    crosshairV: "#FBBF24",
    crosshairH: "rgba(255,255,255,0.2)",
    tooltipClass: "bg-[#0B0F1D]/95 border-amber-400/40 text-white shadow-2xl",
    topBarClass: "bg-[#0B0F1D]/75 border-white/[0.10] text-white backdrop-blur-2xl",
  },
};

const BIThemeContext = createContext({
  themeId: "glass",
  theme: BI_THEMES.glass,
  setThemeId: () => {},
});

export function BIThemeProvider({ children }) {
  const [themeId, setThemeIdState] = useState(() => {
    if (typeof window === "undefined") return "glass";
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      return saved && BI_THEMES[saved] ? saved : "glass";
    } catch {
      return "glass";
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
    theme: BI_THEMES[themeId] || BI_THEMES.glass,
    setThemeId,
  };

  return <BIThemeContext.Provider value={value}>{children}</BIThemeContext.Provider>;
}

export function useBITheme() {
  return useContext(BIThemeContext);
}
