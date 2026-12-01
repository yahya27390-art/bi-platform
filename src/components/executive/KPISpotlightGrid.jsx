"use client";

import React, { useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { Maximize2, Minimize2, ShieldCheck, Target } from "lucide-react";
import { GrowthChip } from "../shared/SharedComponents";
import Sparkline from "../charts/Sparkline";
import { ARCHITECTURAL_EASE, useCockpitMotion } from "../../lib/motionTokens";
import { useBITheme } from "../../context/BIThemeContext";

const ACCENTS = {
  blue: "#2563EB",
  slate: "#475569",
  emerald: "#059669",
  amber: "#D97706",
};

/**
 * Shared LayoutGroup KPI Showcase:
 * Clicking any KPI card physically morphs it (via layoutId) into a full-width
 * Executive Spotlight Deck while dimming & docking the 3 sibling cards cleanly.
 */
export default function KPISpotlightGrid({ items = [] }) {
  const [focusedId, setFocusedId] = useState(null);
  const { canAnimate } = useCockpitMotion();
  const { theme } = useBITheme();

  const focusedItem = items.find((item) => item.id === focusedId) || null;
  const siblingItems = focusedItem
    ? items.filter((item) => item.id !== focusedItem.id)
    : items;

  return (
    <LayoutGroup id="executive-kpi-spotlight">
      {focusedItem ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch tabular-nums">
          {/* Active Spotlight Morph Card (8 columns) */}
          <motion.div
            layoutId={`kpi-shell-${focusedItem.id}`}
            transition={{ duration: 0.34, ease: ARCHITECTURAL_EASE }}
            className={`lg:col-span-8 border p-5 sm:p-6 flex flex-col justify-between gap-4 relative ${theme.surfaceClass}`}
          >
            <div
              className="absolute inset-x-0 top-0 h-[3px]"
              style={{ background: ACCENTS[focusedItem.color] || "#0070F3" }}
            />

            <div className={`flex flex-wrap items-start justify-between gap-3 border-b pb-4 ${theme.dividerClass}`}>
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center border ${theme.subSurfaceClass}`}>
                  {focusedItem.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-black">
                      {focusedItem.title}
                    </h3>
                    {focusedItem.growth != null && <GrowthChip value={focusedItem.growth} />}
                  </div>
                  <p className={`text-xs mt-0.5 ${theme.mutedText}`}>
                    {focusedItem.details?.concept}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setFocusedId(null)}
                className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold transition-colors ${theme.subSurfaceClass} ${theme.hoverSurfaceClass}`}
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>العودة للشبكة</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
              <div className="space-y-2">
                <div className="text-3xl sm:text-4xl font-black tracking-tight">
                  {focusedItem.displayValue}
                </div>
                {focusedItem.details?.formula && (
                  <div className={`border p-2.5 text-xs ${theme.subSurfaceClass} ${theme.mutedText}`}>
                    <span className="font-bold">المعادلة المحاسبية: </span>
                    <span>{focusedItem.details.formula}</span>
                  </div>
                )}
                {focusedItem.details?.targetText && (
                  <div className="border border-blue-500/40 bg-blue-500/10 p-2.5 text-xs text-blue-400 flex items-center gap-1.5 font-bold">
                    <Target className="w-3.5 h-3.5 shrink-0" />
                    <span>{focusedItem.details.targetText}</span>
                  </div>
                )}
              </div>

              {/* Large interactive D3 Sparkline Telemetry */}
              <div className={`border p-4 flex flex-col items-center justify-center ${theme.subSurfaceClass}`}>
                <div className={`w-full text-[11px] font-bold mb-2 flex items-center justify-between ${theme.faintText}`}>
                  <span>المسار التصاعدي للمؤشر (مرر المؤشر للقراءة)</span>
                  <span className="text-emerald-500">D3 Vector Curve</span>
                </div>
                <Sparkline
                  data={focusedItem.sparklineData}
                  color={ACCENTS[focusedItem.color] || "#0070F3"}
                  width={260}
                  height={78}
                />
              </div>
            </div>

            {/* Breakdown Bars */}
            {focusedItem.details?.breakdown?.length > 0 && (
              <div className={`border-t pt-3 space-y-2.5 ${theme.dividerClass}`}>
                {focusedItem.details.breakdown.map((b, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className={theme.mutedText}>{b.label}</span>
                      <span dir="ltr">{b.value}</span>
                    </div>
                    {b.pct != null && (
                      <div className={`h-2 w-full border overflow-hidden ${theme.subSurfaceClass}`}>
                        <motion.div
                          initial={canAnimate ? { scaleX: 0 } : { scaleX: Math.min(1, b.pct / 100) }}
                          animate={{ scaleX: Math.min(1, b.pct / 100) }}
                          transition={{ duration: 0.42, ease: ARCHITECTURAL_EASE }}
                          style={{
                            transformOrigin: "right center",
                            backgroundColor: b.color || "#0070F3",
                          }}
                          className="h-full w-full"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className={`flex items-center justify-between text-[11px] pt-2 border-t text-emerald-500 font-bold ${theme.dividerClass}`}>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                {focusedItem.details?.audit || "مطابق وموثق 100%"}
              </span>
              <span className={theme.faintText}>اضغط على أي مؤشر جانبي للتبديل المباشر</span>
            </div>
          </motion.div>

          {/* Peripheral De-emphasized Switcher Column (4 columns) */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            {siblingItems.map((item) => (
              <motion.button
                key={item.id}
                type="button"
                layoutId={`kpi-shell-${item.id}`}
                onClick={() => setFocusedId(item.id)}
                transition={{ duration: 0.34, ease: ARCHITECTURAL_EASE }}
                className={`w-full text-right border opacity-75 hover:opacity-100 p-4 transition-[opacity,background-color,border-color] flex items-center justify-between gap-3 ${theme.subSurfaceClass} ${theme.hoverSurfaceClass}`}
              >
                <div className="space-y-1 min-w-0">
                  <div className={`text-xs font-bold truncate ${theme.mutedText}`}>{item.title}</div>
                  <div className="text-lg font-black truncate">{item.displayValue}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.growth != null && <GrowthChip value={item.growth} />}
                  <span className={`flex h-8 w-8 items-center justify-center border ${theme.surfaceClass}`}>
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 tabular-nums">
          {items.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              layoutId={`kpi-shell-${item.id}`}
              onClick={() => setFocusedId(item.id)}
              initial={canAnimate ? { opacity: 0, y: 12 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.04, ease: ARCHITECTURAL_EASE }}
              className={`group relative text-right border p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors ${theme.subSurfaceClass} ${theme.hoverSurfaceClass}`}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <div className="flex items-center gap-2">
                  <div className={`w-9 h-9 border flex items-center justify-center shrink-0 ${theme.surfaceClass}`}>
                    {item.icon}
                  </div>
                  {item.growth != null && <GrowthChip value={item.growth} />}
                </div>
                <Sparkline
                  data={item.sparklineData}
                  color={ACCENTS[item.color] || "#0070F3"}
                  width={80}
                  height={28}
                />
              </div>

              <div className="space-y-1 w-full">
                <div className="text-2xl font-black tracking-tight">
                  {item.displayValue}
                </div>
                <div className={`text-xs sm:text-sm font-bold flex items-center justify-between gap-2 ${theme.mutedText}`}>
                  <span>{item.title}</span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0070F3] opacity-75 group-hover:opacity-100">
                    <Maximize2 className="w-3 h-3" />
                    تشريح
                  </span>
                </div>
              </div>

              <div
                className="absolute inset-x-0 bottom-0 h-[2px]"
                style={{ backgroundColor: ACCENTS[item.color] || "#0070F3" }}
              />
            </motion.button>
          ))}
        </div>
      )}
    </LayoutGroup>
  );
}
