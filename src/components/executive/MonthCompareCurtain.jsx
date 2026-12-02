"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import * as d3 from "d3";
import { Columns2, TrendingUp, TrendingDown } from "lucide-react";
import {
  MOCK_PERIODS,
  MOCK_FINANCIALS,
  MOCK_ECOMMERCE_STATS,
} from "../../data/mockData";
import { ARCHITECTURAL_EASE, useCockpitMotion, GlassSpotlightCard, CountUp } from "../../lib/motionTokens";
import { formatSAR } from "../../lib/kpiEngine";
import { useBITheme } from "../../context/BIThemeContext";

function extractPeriodSnapshot(periodObj) {
  if (!periodObj) return null;
  const fin = MOCK_FINANCIALS[periodObj.id];
  if (!fin) return null;
  const ecm = MOCK_ECOMMERCE_STATS[periodObj.id];
  const vatSales =
    fin.branchRevenueWithVat ??
    Number(((fin.branchRevenue || fin.totalRevenue || 0) * 1.15).toFixed(2));

  return {
    id: periodObj.id,
    shortLabel: String(periodObj.label || "").split(" ").slice(0, 2).join(" "),
    netRevenue: Number(fin.totalRevenue || 0),
    vatSales,
    targetPct: Number(fin.targetAchievementPct || 0),
    grossProfit: Number(fin.grossProfit || 0),
    grossMarginPct: Number(fin.grossMarginPct || 0),
    netProfit: Number(fin.netProfit || 0),
    sallaRevenue: Number(ecm?.totalRevenue ?? fin.ecommerceRevenue ?? 0),
    sallaOrders: Number(ecm?.totalOrders ?? 0),
  };
}

export default function MonthCompareCurtain({ activePeriodId = "p-2026-11" }) {
  const { scrollRevealProps } = useCockpitMotion();
  const { theme } = useBITheme();
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const { curr, prev } = useMemo(() => {
    const valid = MOCK_PERIODS.filter((p) => Boolean(MOCK_FINANCIALS[p.id]));
    const idx = valid.findIndex((p) => p.id === activePeriodId);
    const currIdx = idx >= 0 ? idx : 0;
    const prevIdx = currIdx + 1 < valid.length ? currIdx + 1 : Math.max(0, currIdx - 1);
    return {
      curr: extractPeriodSnapshot(valid[currIdx]),
      prev: extractPeriodSnapshot(valid[prevIdx]),
    };
  }, [activePeriodId]);

  const columns = useMemo(() => {
    if (!curr || !prev) return [];

    const raw = [
      {
        label: "صافي المبيعات",
        currVal: curr.netRevenue,
        prevVal: prev.netRevenue,
        currMain: formatSAR(curr.netRevenue, false),
        currSub: "بدون ضريبة",
        prevMain: formatSAR(prev.netRevenue, false),
        prevSub: "بدون ضريبة",
        diffText: `${curr.netRevenue - prev.netRevenue >= 0 ? "+" : ""}${formatSAR(
          curr.netRevenue - prev.netRevenue,
          false
        )}`,
        delta: prev.netRevenue
          ? (((curr.netRevenue - prev.netRevenue) / prev.netRevenue) * 100).toFixed(2)
          : "0.00",
        suffix: "%",
      },
      {
        label: "تارجت الفروع (+15%)",
        currVal: curr.vatSales,
        prevVal: prev.vatSales,
        currMain: formatSAR(curr.vatSales, false),
        currSub: `إنجاز ${curr.targetPct.toFixed(2)}%`,
        prevMain: formatSAR(prev.vatSales, false),
        prevSub: `إنجاز ${prev.targetPct.toFixed(2)}%`,
        diffText: `${curr.vatSales - prev.vatSales >= 0 ? "+" : ""}${formatSAR(
          curr.vatSales - prev.vatSales,
          false
        )}`,
        delta: (curr.targetPct - prev.targetPct).toFixed(2),
        suffix: " نقطة",
      },
      {
        label: "مجمل الربح",
        currVal: curr.grossProfit,
        prevVal: prev.grossProfit,
        currMain: formatSAR(curr.grossProfit, false),
        currSub: `هامش ${curr.grossMarginPct.toFixed(2)}%`,
        prevMain: formatSAR(prev.grossProfit, false),
        prevSub: `هامش ${prev.grossMarginPct.toFixed(2)}%`,
        diffText: `${curr.grossProfit - prev.grossProfit >= 0 ? "+" : ""}${formatSAR(
          curr.grossProfit - prev.grossProfit,
          false
        )}`,
        delta: prev.grossProfit
          ? (((curr.grossProfit - prev.grossProfit) / prev.grossProfit) * 100).toFixed(2)
          : "0.00",
        suffix: "%",
      },
      {
        label: "صافي الربح",
        currVal: curr.netProfit,
        prevVal: prev.netProfit,
        currMain: formatSAR(curr.netProfit, false),
        currSub: "بعد التشغيل والتسويق",
        prevMain: formatSAR(prev.netProfit, false),
        prevSub: "بعد التشغيل والتسويق",
        diffText: `${curr.netProfit - prev.netProfit >= 0 ? "+" : ""}${formatSAR(
          curr.netProfit - prev.netProfit,
          false
        )}`,
        delta: prev.netProfit
          ? (((curr.netProfit - prev.netProfit) / prev.netProfit) * 100).toFixed(2)
          : "0.00",
        suffix: "%",
      },
      {
        label: "متجر سلة",
        currVal: curr.sallaRevenue,
        prevVal: prev.sallaRevenue,
        currMain: formatSAR(curr.sallaRevenue, false),
        currSub: `${curr.sallaOrders} طلباً`,
        prevMain: formatSAR(prev.sallaRevenue, false),
        prevSub: `${prev.sallaOrders} طلباً`,
        diffText: `${curr.sallaRevenue - prev.sallaRevenue >= 0 ? "+" : ""}${formatSAR(
          curr.sallaRevenue - prev.sallaRevenue,
          false
        )}`,
        delta: prev.sallaRevenue
          ? (((curr.sallaRevenue - prev.sallaRevenue) / prev.sallaRevenue) * 100).toFixed(2)
          : "0.00",
        suffix: "%",
      },
    ];

    return raw.map((item) => {
      const maxVal = Math.max(item.currVal, item.prevVal, 1);
      const scale = d3.scaleLinear().domain([0, maxVal]).range([0, 100]);
      return {
        ...item,
        currPct: Math.max(8, Math.round(scale(item.currVal))),
        prevPct: Math.max(8, Math.round(scale(item.prevVal))),
      };
    });
  }, [curr, prev]);

  if (!curr || !prev) return null;

  return (
    <motion.section
      {...scrollRevealProps(0.03)}
      dir="rtl"
      className={`rounded-3xl border p-4 sm:p-6 space-y-4 transition-[background-color,border-color,color] duration-300 ${theme.surfaceClass}`}
    >
      {/* Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3.5 ${theme.dividerClass}`}>
        <div className="flex items-center gap-2.5">
          <div className={`flex h-10 w-10 items-center justify-center border ${theme.subSurfaceClass}`}>
            <Columns2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black">
                مصفوفة المقارنة المتقابلة ({curr.shortLabel} 🆚 {prev.shortLabel})
              </h3>
              <span className="border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-500">
                D3 SPLIT DELTA MATRIX
              </span>
            </div>
            <p className={`text-xs mt-0.5 ${theme.mutedText}`}>
              مقارنة فورية متوازنة بين الشهر الحالي والسابق مع أشرطة قياس D3 التفاضلية وصافي الفارق بالريال
            </p>
          </div>
        </div>

        {/* Period Legend */}
        <div className={`flex items-center gap-4 border px-3 py-1.5 text-[11px] font-bold self-start sm:self-auto ${theme.subSurfaceClass}`}>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 bg-emerald-500" />
            <span>{curr.shortLabel} (الحالي)</span>
          </span>
          <span className={`inline-flex items-center gap-1.5 ${theme.mutedText}`}>
            <span className={`h-2.5 w-2.5 ${theme.isDark ? "bg-slate-500" : "bg-slate-400"}`} />
            <span>{prev.shortLabel} (السابق)</span>
          </span>
        </div>
      </div>

      {/* 5-Column Split Delta Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 tabular-nums">
        {columns.map((col, idx) => {
          const dNum = Number(col.delta);
          const isPositive = dNum >= 0;
          const isHovered = hoveredIdx === idx;

          return (
            <GlassSpotlightCard
              key={col.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              glowColor={isPositive ? "rgba(16, 185, 129, 0.16)" : "rgba(244, 63, 94, 0.14)"}
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors duration-200 ${
                isHovered
                  ? `${theme.surfaceClass} ${theme.isDark ? "border-indigo-400/60" : "border-indigo-400"}`
                  : `${theme.subSurfaceClass} ${theme.hoverSurfaceClass}`
              }`}
            >
              {/* Top Row: Label + Animated Radial Ring + Delta Badge */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <svg className="w-7 h-7 shrink-0 -rotate-90" viewBox="0 0 28 28">
                    <circle
                      cx="14"
                      cy="14"
                      r="11"
                      fill="none"
                      stroke={theme.isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)"}
                      strokeWidth="2.8"
                    />
                    <motion.circle
                      cx="14"
                      cy="14"
                      r="11"
                      fill="none"
                      stroke={isPositive ? "#10B981" : "#F43F5E"}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 11}
                      initial={{ strokeDashoffset: 2 * Math.PI * 11 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 11 * (1 - col.currPct / 100) }}
                      transition={{ duration: 0.8, delay: idx * 0.06, ease: ARCHITECTURAL_EASE }}
                    />
                  </svg>
                  <span className={`text-xs font-black truncate ${theme.isDark ? "text-slate-100" : "text-slate-800"}`}>
                    {col.label}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg border text-[10px] font-black shrink-0 ${
                    isPositive
                      ? theme.isDark
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/35"
                        : "bg-emerald-50 text-emerald-800 border-emerald-300"
                      : theme.isDark
                        ? "bg-rose-500/15 text-rose-300 border-rose-500/35"
                        : "bg-rose-50 text-rose-800 border-rose-300"
                  }`}
                >
                  {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {isPositive ? `+${col.delta}` : col.delta}
                  {col.suffix}
                </span>
              </div>

              {/* Current Month Block */}
              <div>
                <div className={`text-[10px] font-bold ${theme.faintText}`}>{curr.shortLabel}</div>
                <div className={`text-lg sm:text-xl font-black tracking-tight mt-0.5 ${theme.isDark ? "text-white" : "text-[#0F172A]"}`}>
                  <CountUp value={Math.round(col.currVal)} suffix=" ر.س" durationMs={650} />
                </div>
                <div className={`text-[10px] font-bold mt-0.5 ${isPositive ? "text-emerald-500" : "text-amber-500"}`}>
                  {col.currSub}
                </div>
              </div>

              {/* D3 Proportional Dual Bars */}
              <div className="space-y-1.5 py-1">
                {/* Current Bar */}
                <div className={`h-2 w-full overflow-hidden ${theme.isDark ? "bg-white/[0.06]" : "bg-slate-200/80"}`}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${col.currPct}%` }}
                    transition={{ duration: 0.45, ease: ARCHITECTURAL_EASE }}
                    className={`h-full ${isPositive ? "bg-emerald-500" : "bg-rose-500"}`}
                  />
                </div>
                {/* Previous Bar */}
                <div className={`h-1.5 w-full overflow-hidden ${theme.isDark ? "bg-white/[0.05]" : "bg-slate-200/60"}`}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${col.prevPct}%` }}
                    transition={{ duration: 0.45, delay: 0.06, ease: ARCHITECTURAL_EASE }}
                    className={`h-full ${theme.isDark ? "bg-slate-500" : "bg-slate-400"}`}
                  />
                </div>
              </div>

              {/* Previous Month + Exact SAR Variance Footer */}
              <div className={`border-t pt-2.5 space-y-1 text-[11px] ${theme.dividerClass}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className={theme.faintText}>{prev.shortLabel}:</span>
                  <span className={`font-bold ${theme.mutedText}`}>{col.prevMain}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className={theme.faintText}>صافي الفارق:</span>
                  <span className={`font-black ${isPositive ? "text-emerald-500" : "text-rose-500"}`}>
                    {col.diffText}
                  </span>
                </div>
              </div>
            </GlassSpotlightCard>
          );
        })}
      </div>
    </motion.section>
  );
}
