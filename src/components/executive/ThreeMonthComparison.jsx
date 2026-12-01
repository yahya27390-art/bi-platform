"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  CalendarRange,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Target,
  Megaphone,
  LineChart,
  Percent,
} from "lucide-react";
import { MOCK_PERIODS, MOCK_FINANCIALS } from "../../data/mockData";
import { CountUp, ARCHITECTURAL_EASE, useCockpitMotion } from "../../lib/motionTokens";
import { formatSAR } from "../../lib/kpiEngine";
import VizzuCanvas from "../charts/VizzuCanvas";
import { useBITheme } from "../../context/BIThemeContext";

const METRIC_MODES = [
  { id: "revenue", label: "الإيرادات والأرباح", icon: BarChart3 },
  { id: "target", label: "التارجت بالضريبة 15%", icon: Target },
  { id: "efficiency", label: "التسويق وكفاءة MER", icon: Megaphone },
];

const VIEW_MODES = [
  { id: "column", label: "أعمدة", icon: BarChart3 },
  { id: "line", label: "خطوط", icon: LineChart },
  { id: "share", label: "نسب", icon: Percent },
];

function shortMonthName(label = "") {
  const parts = String(label).split(" ");
  return parts.slice(0, 2).join(" ");
}

function calcDeltaPct(curr, prev) {
  if (!prev || prev === 0) return null;
  return Number((((curr - prev) / prev) * 100).toFixed(2));
}

export default function ThreeMonthComparison({ activePeriodId = "p-2026-11" }) {
  const [metricMode, setMetricMode] = useState("revenue");
  const [viewMode, setViewMode] = useState("column");
  const { scrollRevealProps } = useCockpitMotion();
  const { theme } = useBITheme();

  const windowPeriods = useMemo(() => {
    const valid = MOCK_PERIODS.filter((p) => Boolean(MOCK_FINANCIALS[p.id]));
    const idx = valid.findIndex((p) => p.id === activePeriodId);
    const startIdx = idx >= 0 ? idx : 0;

    let slice = valid.slice(startIdx, startIdx + 3);
    if (slice.length < 3 && valid.length >= 3) {
      slice = valid.slice(valid.length - 3);
    }

    return [...slice].reverse().map((p) => {
      const fin = MOCK_FINANCIALS[p.id] || {};
      const vatSales =
        fin.branchRevenueWithVat ??
        Number(((fin.branchRevenue || fin.totalRevenue || 0) * 1.15).toFixed(2));
      const adSpend = Number(fin.operatingExpenses?.marketing || 0);
      const mer =
        fin.blendedMER ??
        (adSpend > 0 ? Number(((fin.totalRevenue || 0) / adSpend).toFixed(2)) : 0);

      return {
        id: p.id,
        label: shortMonthName(p.label),
        isSelected: p.id === activePeriodId,
        totalRevenue: Number(fin.totalRevenue || 0),
        vatSales,
        target: Number(fin.monthlyTarget || 800000),
        targetPct: Number(fin.targetAchievementPct || 0),
        grossProfit: Number(fin.grossProfit || 0),
        grossMarginPct: Number(fin.grossMarginPct || 0),
        netProfit: Number(fin.netProfit || 0),
        netMarginPct: Number(fin.netProfitMarginPct || 0),
        adSpend,
        blendedMER: Number(mer),
      };
    });
  }, [activePeriodId]);

  const latest = windowPeriods[windowPeriods.length - 1];
  const prev = windowPeriods[windowPeriods.length - 2];

  const vizzuSpec = useMemo(() => {
    const records = [];
    windowPeriods.forEach((w) => {
      if (metricMode === "revenue") {
        records.push([w.label, "صافي المبيعات", w.totalRevenue]);
        records.push([w.label, "مجمل الربح", w.grossProfit]);
        records.push([w.label, "صافي الربح", w.netProfit]);
      } else if (metricMode === "target") {
        records.push([w.label, "مبيعات بالضريبة 15%", w.vatSales]);
        records.push([w.label, "المستهدف الشهري", w.target]);
      } else {
        records.push([w.label, "الإنفاق الإعلاني (ر.س)", w.adSpend]);
        records.push([w.label, "عائد التسويق MER×100", Math.round(w.blendedMER * 100)]);
      }
    });

    const titleMap = {
      revenue: "مقارنة الإيرادات والأرباح — 3 شهور",
      target: "مقارنة مبيعات الضريبة مقابل التارجت — 3 شهور",
      efficiency: "مقارنة الإنفاق الإعلاني وكفاءة MER — 3 شهور",
    };

    const isLine = viewMode === "line";
    const isShare = viewMode === "share";

    const palette =
      metricMode === "revenue"
        ? theme.isDark
          ? "#3B82F6 #10B981 #38BDF8"
          : "#0F172A #10B981 #2563EB"
        : metricMode === "target"
          ? theme.isDark
            ? "#38BDF8 #64748B"
            : "#0284C7 #94A3B8"
          : "#F59E0B #10B981";

    return {
      data: {
        series: [
          { name: "الشهر", type: "dimension" },
          { name: "المؤشر", type: "dimension" },
          { name: "القيمة", type: "measure" },
        ],
        records,
      },
      config: {
        title: titleMap[metricMode],
        channels: {
          x: isLine ? { set: ["الشهر"] } : isShare ? { set: ["الشهر"] } : { set: ["الشهر", "المؤشر"] },
          y: isLine
            ? { set: ["القيمة"] }
            : isShare
              ? { set: ["المؤشر", "القيمة"], align: "stretch" }
              : { set: ["القيمة"], align: "none" },
          color: { set: ["المؤشر"] },
          label: isLine ? { set: null } : { set: ["القيمة"] },
        },
        geometry: isLine ? "line" : "rectangle",
        legend: "color",
      },
      style: {
        backgroundColor: theme.isDark ? "#0A0D14" : "#FFFFFF",
        fontFamily: "Cairo, sans-serif",
        plot: {
          marker: {
            colorPalette: palette,
            ...(isLine ? { lineMinWidth: 0.006, lineMaxWidth: 0.012 } : { rectangleSpacing: 0.22 }),
            label: {
              fontSize: 10,
              fontWeight: "bold",
              color: theme.isDark ? "#EDEDED" : "#0F172A",
            },
          },
          xAxis: {
            label: { color: theme.isDark ? "#CBD5E1" : "#0F172A", fontSize: 11, fontWeight: "bold" },
          },
          yAxis: {
            label: { color: theme.isDark ? "#94A3B8" : "#475569", fontSize: 10 },
            interlacing: { color: theme.isDark ? "#0F1522" : "#F8FAFC" },
            guides: { color: theme.isDark ? "#1E293B" : "#E2E8F0" },
          },
        },
        legend: {
          maxWidth: "32%",
          label: { color: theme.isDark ? "#E2E8F0" : "#334155", fontSize: 11 },
        },
        title: {
          color: theme.isDark ? "#FFFFFF" : "#0F172A",
          fontSize: 13,
          fontWeight: "bold",
        },
      },
    };
  }, [windowPeriods, metricMode, viewMode, theme.isDark]);

  const revDelta = prev ? calcDeltaPct(latest?.totalRevenue, prev.totalRevenue) : null;
  const netDelta = prev ? calcDeltaPct(latest?.netProfit, prev.netProfit) : null;

  return (
    <motion.section
      {...scrollRevealProps(0.04)}
      dir="rtl"
      className={`border p-4 sm:p-6 transition-[background-color,border-color,color] duration-300 ${theme.surfaceClass}`}
    >
      {/* Architectural Header */}
      <div className={`flex flex-col xl:flex-row xl:items-center justify-between gap-3 border-b pb-4 ${theme.dividerClass}`}>
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center border ${theme.subSurfaceClass}`}>
            <CalendarRange className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black">
                مقارنة الأداء لآخر 3 شهور (Vizzu Live Morphing)
              </h3>
              {revDelta !== null && (
                <span
                  className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                    revDelta >= 0
                      ? "bg-emerald-500/15 text-emerald-500 border-emerald-500/40"
                      : "bg-rose-500/15 text-rose-500 border-rose-500/40"
                  }`}
                >
                  {revDelta >= 0 ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  مبيعات: {revDelta >= 0 ? `+${revDelta}%` : `${revDelta}%`}
                </span>
              )}
              {netDelta !== null && (
                <span className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[11px] font-bold tabular-nums ${theme.subSurfaceClass}`}>
                  صافي الربح: {netDelta >= 0 ? `+${netDelta}%` : `${netDelta}%`}
                </span>
              )}
            </div>
            <p className={`text-xs mt-0.5 ${theme.mutedText}`}>
              تحول بصري لحظي بين الأعمدة والخطوط والنسب المئوية على نفس البيانات دون إعادة تحميل
            </p>
          </div>
        </div>

        {/* Controls: Metric Selector + Geometry Morph Selector */}
        <div className="flex flex-wrap items-center gap-2 self-start xl:self-auto">
          <div className={`inline-flex border p-0.5 ${theme.subSurfaceClass}`}>
            {METRIC_MODES.map((m) => {
              const Icon = m.icon;
              const active = metricMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMetricMode(m.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition-colors ${
                    active ? theme.activeTabBg : theme.inactiveTabText
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          <div className={`inline-flex border p-0.5 ${theme.subSurfaceClass}`}>
            {VIEW_MODES.map((v) => {
              const Icon = v.icon;
              const active = viewMode === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewMode(v.id)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold transition-colors ${
                    active ? "bg-[#0070F3] text-white" : theme.inactiveTabText
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{v.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Split: 3-Month Tabular Tiles + Persistent Vizzu Morphing Canvas */}
      <div className="mt-5 grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 gap-3">
          {windowPeriods.map((w, i) => {
            const prevW = i > 0 ? windowPeriods[i - 1] : null;
            const delta = prevW ? calcDeltaPct(w.totalRevenue, prevW.totalRevenue) : null;

            return (
              <motion.div
                key={w.id}
                initial={{ opacity: 0, x: -8 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.24, delay: i * 0.05, ease: ARCHITECTURAL_EASE }}
                className={`border p-3.5 ${
                  w.isSelected
                    ? "border-[#0070F3] bg-[#0070F3]/10"
                    : theme.subSurfaceClass
                }`}
              >
                <div className={`flex items-center justify-between gap-2 mb-2 border-b pb-2 ${theme.dividerClass}`}>
                  <span className="text-xs font-black">{w.label}</span>
                  <div className="flex items-center gap-1.5">
                    {w.isSelected && (
                      <span className="border border-emerald-500/40 bg-emerald-500/15 text-emerald-500 px-2 py-0.5 text-[10px] font-bold">
                        الفترة المختارة
                      </span>
                    )}
                    {delta !== null && (
                      <span
                        className={`border px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                          delta >= 0
                            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-500"
                            : "border-rose-500/40 bg-rose-500/15 text-rose-500"
                        }`}
                      >
                        {delta >= 0 ? `+${delta}%` : `${delta}%`}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-right tabular-nums">
                  <div>
                    <div className={`text-[10px] ${theme.faintText}`}>
                      صافي المبيعات
                    </div>
                    <div className="text-xs sm:text-sm font-black mt-0.5">
                      <CountUp value={w.totalRevenue} decimals={0} />
                    </div>
                  </div>
                  <div>
                    <div className={`text-[10px] ${theme.faintText}`}>
                      الهامش / صافي الربح
                    </div>
                    <div className="text-xs sm:text-sm font-black mt-0.5 text-emerald-500">
                      {w.grossMarginPct.toFixed(2)}% · {formatSAR(w.netProfit, false).replace(" ر.س", "")}
                    </div>
                  </div>
                  <div>
                    <div className={`text-[10px] ${theme.faintText}`}>
                      التارجت / MER
                    </div>
                    <div className="text-xs sm:text-sm font-black mt-0.5">
                      {w.targetPct.toFixed(2)}% · {w.blendedMER.toFixed(1)}x
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="xl:col-span-7">
          <VizzuCanvas
            data={vizzuSpec.data}
            config={vizzuSpec.config}
            style={vizzuSpec.style}
            height={305}
            duration={0.45}
          />
        </div>
      </div>
    </motion.section>
  );
}
