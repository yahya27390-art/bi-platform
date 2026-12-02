"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowUpRight, ArrowDownRight, GitCompare, SlidersHorizontal, RotateCcw } from "lucide-react";
import {
  MOCK_BRANCH_DAILY_SALES,
  MOCK_ECOMMERCE_STATS,
  MOCK_FINANCIALS,
  MOCK_PERIODS,
  MOCK_PLATFORM_PERIOD_METRICS,
} from "../../data/mockData";
import { ARCHITECTURAL_EASE, CountUp } from "../../lib/motionTokens";
import { formatSAR } from "../../lib/kpiEngine";
import { useBITheme } from "../../context/BIThemeContext";

const METRIC_TABS = [
  { id: "revenue", label: "صافي المبيعات اليومية", accent: "#0070F3", unit: "ر.س" },
  { id: "target", label: "مسار التارجت (+15% ضريبة)", accent: "#10B981", unit: "ر.س" },
  { id: "profit", label: "مجمل الربح اليومي (30.18%)", accent: "#0EA5E9", unit: "ر.س" },
  { id: "orders", label: "حركة الفواتير اليومية", accent: "#F59E0B", unit: "فاتورة" },
];

export default function VercelAnalyticsStage({
  periodId = "p-2026-11",
  kpis,
  branches = [],
  onInspectDocument,
}) {
  const { theme } = useBITheme();
  const containerRef = useRef(null);
  const svgRef = useRef(null);
  const lastIdxRef = useRef(-1);
  const uid = useId().replace(/:/g, "");

  const [width, setWidth] = useState(920);
  const [activeMetric, setActiveMetric] = useState("revenue");
  const [showGhostCompare, setShowGhostCompare] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [simOpen, setSimOpen] = useState(false);
  const [returnCutPct, setReturnCutPct] = useState(0);
  const [extraSallaOrders, setExtraSallaOrders] = useState(0);

  // Silky-smooth GPU spring tracking for crosshair & tooltip (zero discrete snapping jumps)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 520, damping: 44, mass: 0.25 });
  const smoothY = useSpring(rawY, { stiffness: 520, damping: 44, mass: 0.25 });

  const tooltipX = useTransform(smoothX, (x) =>
    x > width * 0.62 ? Math.max(12, x - 236) : Math.min(width - 230, x + 16)
  );
  const tooltipY = useTransform(smoothY, (y) => Math.max(10, y - 78));

  const validPeriods = useMemo(
    () => MOCK_PERIODS.filter((p) => Boolean(MOCK_FINANCIALS[p.id])),
    []
  );
  const prevPeriodId = useMemo(() => {
    const idx = validPeriods.findIndex((p) => p.id === periodId);
    if (idx >= 0 && idx + 1 < validPeriods.length) return validPeriods[idx + 1].id;
    return null;
  }, [validPeriods, periodId]);

  const ecm = MOCK_ECOMMERCE_STATS[periodId];
  const platforms = MOCK_PLATFORM_PERIOD_METRICS[periodId] || [];
  const baseFin = MOCK_FINANCIALS[periodId] || {};
  const prevFin = prevPeriodId ? MOCK_FINANCIALS[prevPeriodId] : null;

  const { series, prevSeries } = useMemo(() => {
    const buildSeries = (pid) => {
      if (!pid) return [];
      const mDays = MOCK_BRANCH_DAILY_SALES.main?.[pid] || [];
      const rDays = MOCK_BRANCH_DAILY_SALES["al-rawaf"]?.[pid] || [];
      const kDays = MOCK_BRANCH_DAILY_SALES.kia?.[pid] || [];
      const len = Math.max(mDays.length, rDays.length, kDays.length);
      return Array.from({ length: len }, (_, i) => {
        const m = mDays[i] || {};
        const r = rDays[i] || {};
        const k = kDays[i] || {};
        const mainRev = Number(m.revenue || 0);
        const rawafRev = Number(r.revenue || 0);
        const kiaRev = Number(k.revenue || 0);
        const revenue = mainRev + rawafRev + kiaRev;
        const target = Number((revenue * 1.15).toFixed(2));
        const profit = Number(m.grossProfit || 0) + Number(r.grossProfit || 0) + Number(k.grossProfit || 0);
        const orders = Number(m.orders || 0) + Number(r.orders || 0) + Number(k.orders || 0);
        return {
          day: Number(m.day || r.day || k.day || i + 1),
          label: `يوم ${i + 1}`,
          mainRev,
          rawafRev,
          kiaRev,
          revenue,
          target,
          profit,
          orders,
        };
      });
    };
    return {
      series: buildSeries(periodId),
      prevSeries: buildSeries(prevPeriodId),
    };
  }, [periodId, prevPeriodId]);

  const baseVatSales = Number(kpis?.branchRevenueWithVat ?? baseFin.branchRevenueWithVat ?? 0);
  const targetGoal = Number(kpis?.targetRevenue ?? baseFin.monthlyTarget ?? 800000);
  const totalReturns = Number(kpis?.returns ?? baseFin.returns ?? 93619.83);
  const aov = Number(ecm?.avgOrderValue || 738.35);
  const simGain = totalReturns * (returnCutPct / 100) * 1.15 + extraSallaOrders * aov;
  const isSimulating = returnCutPct > 0 || extraSallaOrders > 0;
  const effectiveVatSales = baseVatSales + simGain;
  const effectiveTargetPct = targetGoal > 0 ? (effectiveVatSales / targetGoal) * 100 : 0;

  const activeTabMeta = METRIC_TABS.find((t) => t.id === activeMetric) || METRIC_TABS[0];

  const kpiCells = useMemo(() => {
    const netRev = Number(kpis?.totalRevenue ?? baseFin.totalRevenue ?? 0);
    const revGrowth = Number(kpis?.totalRevenueGrowth ?? baseFin.totalRevenueGrowth ?? 0);
    const grossProfit = Number(kpis?.grossProfit ?? baseFin.grossProfit ?? 0);
    const grossMargin = Number(kpis?.grossMarginPct ?? baseFin.grossMarginPct ?? 0);
    const ordersTotal = Number(kpis?.branchOrders ?? 3267);
    const prevOrders = prevFin ? 3073 : null;
    const ordersGrowth = prevOrders ? Number((((ordersTotal - prevOrders) / prevOrders) * 100).toFixed(2)) : null;

    return [
      {
        id: "revenue",
        label: "صافي المبيعات (بدون ضريبة)",
        numValue: Math.round(netRev),
        decimals: 0,
        suffix: " ر.س",
        delta: revGrowth,
        sub: `سلة: ${formatSAR(ecm?.totalRevenue ?? 0, false)} (${ecm?.totalOrders || 43} طلب)`,
      },
      {
        id: "target",
        label: "تارجت الفروع (+15% ضريبة)",
        numValue: effectiveTargetPct,
        decimals: 2,
        suffix: "%",
        ringPct: Math.min(100, effectiveTargetPct),
        delta: prevFin ? Number((effectiveTargetPct - Number(prevFin.targetAchievementPct || 0)).toFixed(2)) : null,
        sub: `${formatSAR(effectiveVatSales, false)} / ${formatSAR(targetGoal, false)}`,
      },
      {
        id: "profit",
        label: "مجمل الربح الرسمي",
        numValue: Math.round(grossProfit),
        decimals: 0,
        suffix: " ر.س",
        delta: grossMargin,
        deltaLabel: "% هامش",
        sub: `صافي الربح: ${formatSAR(kpis?.netProfit ?? baseFin.netProfit ?? 0, false)}`,
      },
      {
        id: "orders",
        label: "إجمالي الفواتير الميدانية",
        numValue: ordersTotal,
        decimals: 0,
        suffix: "",
        delta: ordersGrowth,
        sub: `متوسط الفاتورة: ${formatSAR(ordersTotal > 0 ? netRev / ordersTotal : 0, false)}`,
      },
    ];
  }, [kpis, baseFin, prevFin, ecm, effectiveVatSales, effectiveTargetPct, targetGoal]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 200) {
          setWidth(Math.round(entry.contentRect.width));
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const chartMargin = { top: 20, right: 16, bottom: 30, left: 56 };
  const chartHeight = 290;
  const innerW = Math.max(240, width - chartMargin.left - chartMargin.right);
  const innerH = Math.max(120, chartHeight - chartMargin.top - chartMargin.bottom);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || !series.length) return;

    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();

    const g = svg
      .attr("viewBox", `0 0 ${width} ${chartHeight}`)
      .append("g")
      .attr("transform", `translate(${chartMargin.left},${chartMargin.top})`);

    const xScale = d3.scaleLinear().domain([1, series.length]).range([0, innerW]);

    const maxCurr = d3.max(series, (d) => Number(d[activeMetric] || 0)) || 100;
    const maxPrev =
      showGhostCompare && prevSeries.length
        ? d3.max(prevSeries, (d) => Number(d[activeMetric] || 0)) || 0
        : 0;
    const yMax = Math.max(maxCurr, maxPrev) * 1.15;

    const yScale = d3.scaleLinear().domain([0, yMax]).nice().range([innerH, 0]);

    // Gridlines
    g.append("g")
      .selectAll("line")
      .data(yScale.ticks(4))
      .join("line")
      .attr("x1", 0)
      .attr("x2", innerW)
      .attr("y1", (t) => yScale(t))
      .attr("y2", (t) => yScale(t))
      .attr("stroke", theme.chartGrid)
      .attr("stroke-width", 1);

    const yAxis = g.append("g").call(
      d3.axisLeft(yScale).ticks(4).tickSize(0).tickFormat((v) =>
        activeMetric === "orders"
          ? String(Math.round(v))
          : v >= 1000
            ? `${(v / 1000).toFixed(0)}K`
            : String(Math.round(v))
      )
    );
    yAxis.select(".domain").remove();
    yAxis.selectAll("text").attr("fill", theme.chartAxisText).attr("font-size", "11px").attr("font-weight", "600");

    const xTicks = series
      .filter((d) => d.day === 1 || d.day % 5 === 0 || d.day === series.length)
      .map((d) => d.day);

    const xAxis = g
      .append("g")
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(xScale).tickValues(xTicks).tickSize(0).tickFormat((d) => `يوم ${d}`));
    xAxis.select(".domain").attr("stroke", theme.chartGrid);
    xAxis.selectAll("text").attr("dy", "14px").attr("fill", theme.chartAxisText).attr("font-size", "11px").attr("font-weight", "600");

    const defs = svg.append("defs");
    const gradId = `vercel-grad-${uid}-${activeMetric}`;
    const grad = defs
      .append("linearGradient")
      .attr("id", gradId)
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "0%")
      .attr("y2", "100%");
    grad.append("stop").attr("offset", "0%").attr("stop-color", activeTabMeta.accent).attr("stop-opacity", 0.24);
    grad.append("stop").attr("offset", "100%").attr("stop-color", activeTabMeta.accent).attr("stop-opacity", 0.0);

    if (showGhostCompare && prevSeries.length) {
      const ghostLine = d3
        .line()
        .x((d) => xScale(Math.min(d.day, series.length)))
        .y((d) => yScale(Number(d[activeMetric] || 0)))
        .curve(d3.curveMonotoneX);

      g.append("path")
        .datum(prevSeries.slice(0, series.length))
        .attr("fill", "none")
        .attr("stroke", theme.chartGhostLine)
        .attr("stroke-width", 1.25)
        .attr("stroke-dasharray", "4,4")
        .attr("d", ghostLine);
    }

    const areaGen = d3
      .area()
      .x((d) => xScale(d.day))
      .y0(innerH)
      .y1((d) => yScale(Number(d[activeMetric] || 0)))
      .curve(d3.curveMonotoneX);

    g.append("path").datum(series).attr("fill", `url(#${gradId})`).attr("d", areaGen);

    const lineGen = d3
      .line()
      .x((d) => xScale(d.day))
      .y((d) => yScale(Number(d[activeMetric] || 0)))
      .curve(d3.curveMonotoneX);

    const mainPath = g
      .append("path")
      .datum(series)
      .attr("fill", "none")
      .attr("stroke", activeTabMeta.accent)
      .attr("stroke-width", 2.4)
      .style("filter", `drop-shadow(0 0 8px ${activeTabMeta.accent}88)`)
      .attr("d", lineGen);

    const totalLength = mainPath.node()?.getTotalLength() || 0;
    mainPath
      .attr("stroke-dasharray", `${totalLength} ${totalLength}`)
      .attr("stroke-dashoffset", totalLength)
      .transition()
      .duration(340)
      .ease(d3.easeCubicOut)
      .attr("stroke-dashoffset", 0);

    // Continuous smooth pointer overlay (moves spring crosshair pixel-by-pixel, zero jumps)
    g.append("rect")
      .attr("width", innerW)
      .attr("height", innerH)
      .attr("fill", "transparent")
      .style("cursor", "crosshair")
      .on("pointerenter", () => setIsHovering(true))
      .on("pointermove", (event) => {
        const [mx] = d3.pointer(event);
        const clampedMx = Math.max(0, Math.min(innerW, mx));
        const dayFloat = Math.max(1, Math.min(series.length, xScale.invert(clampedMx)));
        const idxLow = Math.max(0, Math.min(series.length - 1, Math.floor(dayFloat) - 1));
        const idxHigh = Math.max(0, Math.min(series.length - 1, Math.ceil(dayFloat) - 1));
        const frac = dayFloat - Math.floor(dayFloat);

        const vLow = Number(series[idxLow]?.[activeMetric] || 0);
        const vHigh = Number(series[idxHigh]?.[activeMetric] || 0);
        const interpVal = vLow + (vHigh - vLow) * frac;

        rawX.set(clampedMx + chartMargin.left);
        rawY.set(yScale(interpVal) + chartMargin.top);

        const nearestIdx = Math.max(0, Math.min(series.length - 1, Math.round(dayFloat) - 1));
        if (lastIdxRef.current !== nearestIdx) {
          lastIdxRef.current = nearestIdx;
          setHoveredIdx(nearestIdx);
        }
      })
      .on("pointerleave", () => {
        setIsHovering(false);
        lastIdxRef.current = -1;
        setHoveredIdx(null);
      });
  }, [series, prevSeries, width, innerW, innerH, activeMetric, activeTabMeta.accent, showGhostCompare, uid, theme, rawX, rawY]);

  const branchRows = useMemo(() => {
    const maxVat = Math.max(
      ...branches.map((b) => Number(b.revenueWithVat || 0)),
      Number(ecm?.totalRevenue || 0),
      1
    );
    const list = branches.map((b) => ({
      id: b.id,
      name: b.name,
      sub: `${Number(b.orders || 0).toLocaleString("en-US")} فاتورة · إنجاز ${Number(b.targetAchievement || 0).toFixed(2)}%`,
      amount: Number(b.revenueWithVat || 0),
      pct: Math.min(100, (Number(b.revenueWithVat || 0) / maxVat) * 100),
      badge: `${Number(b.targetAchievement || 0).toFixed(2)}%`,
      hit: Number(b.targetAchievement || 0) >= 100,
    }));
    if (ecm) {
      list.push({
        id: "salla",
        name: "متجر سلة (doracars.com)",
        sub: `${ecm.totalOrders} طلب · ${Number(ecm.sessions || 0).toLocaleString("en-US")} زيارة`,
        amount: Number(ecm.totalRevenue || 0),
        pct: Math.min(100, (Number(ecm.totalRevenue || 0) / maxVat) * 100),
        badge: `+${Number(ecm.totalRevenueGrowth || 0).toFixed(2)}%`,
        hit: true,
      });
    }
    return list;
  }, [branches, ecm]);

  const trafficRows = useMemo(() => {
    const sources = ecm?.trafficSources || [];
    const maxV = Math.max(...sources.map((s) => Number(s.visits || 0)), 1);
    return sources.map((s) => ({
      name: s.source,
      visits: Number(s.visits || 0),
      share: Number(s.sharePct || 0),
      barPct: (Number(s.visits || 0) / maxV) * 100,
      color: s.color || "#0070F3",
    }));
  }, [ecm]);

  const hoveredPt = hoveredIdx !== null ? series[hoveredIdx] : null;
  const hoveredPrevPt = hoveredIdx !== null ? prevSeries[hoveredIdx] : null;

  return (
    <section
      dir="rtl"
      className={`rounded-3xl border overflow-hidden transition-[background-color,border-color,color] duration-300 tabular-nums ${theme.surfaceClass}`}
    >
      {/* 1. Top Telemetry Bar */}
      <div className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 ${theme.dividerClass}`}>
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 bg-[#0070F3]" />
          <span className="text-xs font-bold tracking-wide">
            VERCEL TELEMETRY · المراقبة اللحظية للأداء اليومي والتارجت
          </span>
          {isSimulating && (
            <span className="border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-500">
              وضع المحاكاة نشط
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowGhostCompare((v) => !v)}
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-bold transition-colors ${
              showGhostCompare ? theme.activeTabBg : `${theme.subSurfaceClass} ${theme.mutedText}`
            }`}
          >
            <GitCompare className="w-3.5 h-3.5 text-[#0070F3]" />
            <span>مقارنة بالشهر السابق</span>
          </button>

          <button
            type="button"
            onClick={() => setSimOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-bold transition-colors ${
              simOpen || isSimulating
                ? "border-[#0070F3] bg-[#0070F3] text-white"
                : `${theme.subSurfaceClass} ${theme.hoverSurfaceClass}`
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>محاكي إغلاق التارجت</span>
          </button>
        </div>
      </div>

      {/* 2. Flush 4-Cell Metric Selector Grid */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-b divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse ${theme.dividerClass}`}>
        {kpiCells.map((cell) => {
          const isActive = activeMetric === cell.id;
          const isPositive = cell.delta == null || cell.delta >= 0;

          return (
            <button
              key={cell.id}
              type="button"
              onClick={() => setActiveMetric(cell.id)}
              className={`relative text-right p-4 sm:p-5 transition-colors focus:outline-none ${
                isActive ? theme.subSurfaceClass : theme.hoverSurfaceClass
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="vercel-active-metric-line"
                  transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
                  className="absolute inset-x-0 top-0 h-[2px]"
                  style={{ backgroundColor: activeTabMeta.accent }}
                />
              )}

              <div className={`flex items-center justify-between gap-2 text-xs font-medium ${theme.mutedText}`}>
                <span>{cell.label}</span>
                {cell.delta != null && (
                  <span
                    className={`inline-flex items-center gap-0.5 text-[11px] font-bold ${
                      isPositive ? "text-emerald-500" : "text-rose-500"
                    }`}
                  >
                    {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {cell.delta >= 0 ? `+${cell.delta}` : cell.delta}
                    {cell.deltaLabel || "%"}
                  </span>
                )}
              </div>

              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="text-2xl sm:text-[28px] font-black tracking-tight">
                  <CountUp value={cell.numValue} decimals={cell.decimals} suffix={cell.suffix} durationMs={700} />
                </div>
                {cell.ringPct !== undefined && (
                  <svg className="w-10 h-10 shrink-0 -rotate-90" viewBox="0 0 36 36">
                    <circle
                      cx="18"
                      cy="18"
                      r="14"
                      fill="none"
                      stroke={theme.isDark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.12)"}
                      strokeWidth="3.2"
                    />
                    <motion.circle
                      cx="18"
                      cy="18"
                      r="14"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 14}
                      initial={{ strokeDashoffset: 2 * Math.PI * 14 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 14 * (1 - cell.ringPct / 100) }}
                      transition={{ duration: 0.9, ease: ARCHITECTURAL_EASE }}
                    />
                  </svg>
                )}
              </div>

              <div className={`mt-1 text-[11px] font-medium truncate ${theme.faintText}`}>
                {cell.sub}
              </div>
            </button>
          );
        })}
      </div>

      {/* Simulator Drawer */}
      {simOpen && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: ARCHITECTURAL_EASE }}
          className={`border-b px-4 py-3.5 grid grid-cols-1 md:grid-cols-3 gap-4 items-center text-xs ${theme.subSurfaceClass} ${theme.dividerClass}`}
        >
          <div className="space-y-1">
            <div className={`flex justify-between ${theme.mutedText}`}>
              <span>خفض المرتجعات في الفروع:</span>
              <span className="font-bold text-emerald-500">{returnCutPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={35}
              value={returnCutPct}
              onChange={(e) => setReturnCutPct(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className={`flex justify-between ${theme.mutedText}`}>
              <span>طلبات إضافية بمتجر سلة:</span>
              <span className="font-bold text-[#0070F3]">+{extraSallaOrders} طلب</span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              value={extraSallaOrders}
              onChange={(e) => setExtraSallaOrders(Number(e.target.value))}
              className="w-full accent-[#0070F3] cursor-pointer"
            />
          </div>

          <div className={`flex items-center justify-between gap-2 border px-3 py-2 ${theme.surfaceClass}`}>
            <div>
              <div className={`text-[11px] ${theme.faintText}`}>الأثر على التارجت</div>
              <div className="text-sm font-black">
                {effectiveTargetPct.toFixed(2)}% ({formatSAR(effectiveVatSales - targetGoal, false)})
              </div>
            </div>
            {isSimulating && (
              <button
                type="button"
                onClick={() => {
                  setReturnCutPct(0);
                  setExtraSallaOrders(0);
                }}
                className={`inline-flex items-center gap-1 border px-2 py-1 text-[11px] font-bold ${theme.subSurfaceClass}`}
              >
                <RotateCcw className="w-3 h-3" />
                تصفير
              </button>
            )}
          </div>
        </motion.div>
      )}

      {/* 3. Full-Width D3 Telemetry Stage with Silky Spring Crosshair & Floating Tooltip */}
      <div dir="ltr" className={`relative p-4 sm:p-5 border-b overflow-hidden ${theme.dividerClass}`}>
        <div ref={containerRef} className="relative w-full h-[290px]">
          <svg ref={svgRef} className="w-full h-[290px] block overflow-visible" />

          {/* Smooth Spring-Damped Vertical & Horizontal Crosshair Guides */}
          {isHovering && (
            <>
              <motion.div
                style={{
                  left: smoothX,
                  top: chartMargin.top,
                  height: innerH,
                  borderColor: theme.crosshairV,
                }}
                className="pointer-events-none absolute w-0 border-l border-dashed opacity-75"
              />
              <motion.div
                style={{
                  top: smoothY,
                  left: chartMargin.left,
                  width: innerW,
                  borderColor: theme.crosshairH,
                }}
                className="pointer-events-none absolute h-0 border-t border-dashed opacity-75"
              />
              <motion.div
                style={{
                  left: smoothX,
                  top: smoothY,
                  backgroundColor: activeTabMeta.accent,
                }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-white shadow-[0_0_10px_rgba(255,255,255,0.65)]"
              />
            </>
          )}

          {/* Spring-Interpolated Floating Tooltip (Zero Jumps, Pixel-Exact!) */}
          {isHovering && hoveredPt && (
            <motion.div
              dir="rtl"
              style={{ left: tooltipX, top: tooltipY }}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.14, ease: ARCHITECTURAL_EASE }}
              className={`pointer-events-none absolute z-30 rounded-2xl border px-3.5 py-2.5 text-xs min-w-[215px] ${theme.tooltipClass}`}
            >
            <div className={`flex items-center justify-between gap-4 border-b pb-1.5 mb-1.5 ${theme.dividerClass}`}>
              <span className="font-black">{hoveredPt.label}</span>
              <span className="text-[11px] font-bold" style={{ color: activeTabMeta.accent }}>
                {activeMetric === "orders"
                  ? `${hoveredPt.orders} فاتورة`
                  : formatSAR(hoveredPt[activeMetric], false)}
              </span>
            </div>

            {activeMetric !== "orders" && (
              <div className={`space-y-1 text-[11px] ${theme.mutedText}`}>
                <div className="flex justify-between">
                  <span>الرئيسي:</span>
                  <span className="font-bold">{formatSAR(hoveredPt.mainRev, false)}</span>
                </div>
                <div className="flex justify-between">
                  <span>الرواف:</span>
                  <span className="font-bold">{formatSAR(hoveredPt.rawafRev, false)}</span>
                </div>
                <div className="flex justify-between">
                  <span>كيا:</span>
                  <span className="font-bold">{formatSAR(hoveredPt.kiaRev, false)}</span>
                </div>
              </div>
            )}

            {showGhostCompare && hoveredPrevPt && (
              <div className={`mt-1.5 pt-1.5 border-t flex justify-between text-[11px] ${theme.dividerClass} ${theme.faintText}`}>
                <span>الشهر السابق:</span>
                <span className="font-bold">
                  {activeMetric === "orders"
                    ? `${hoveredPrevPt.orders} فاتورة`
                    : formatSAR(hoveredPrevPt[activeMetric], false)}
                </span>
              </div>
            )}
          </motion.div>
        )}
        </div>
      </div>

      {/* 4. Dual Breakdown Tables with Smooth Translucent Share Bars */}
      <div className={`grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse ${theme.dividerClass}`}>
        <div className="p-4 sm:p-5 space-y-3">
          <div className={`flex items-center justify-between text-xs border-b pb-2 ${theme.dividerClass}`}>
            <span className="font-bold">توزيع الفروع والقنوات (+15% ضريبة)</span>
            <span className={theme.faintText}>المحقق / الإنجاز</span>
          </div>

          <div className="space-y-1.5">
            {branchRows.map((row) => (
              <div
                key={row.id}
                onClick={() => onInspectDocument && row.id !== "salla" && onInspectDocument("doc-nov-01")}
                className={`relative overflow-hidden border px-3 py-2 flex items-center justify-between gap-3 cursor-pointer transition-colors ${theme.subSurfaceClass} ${theme.hoverSurfaceClass}`}
              >
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: row.pct / 100 }}
                  transition={{ duration: 0.3, ease: ARCHITECTURAL_EASE }}
                  style={{ transformOrigin: "right center" }}
                  className="pointer-events-none absolute inset-y-0 right-0 w-full bg-[#0070F3]/15"
                />
                <div className="relative z-10 min-w-0">
                  <div className="text-xs font-bold truncate">{row.name}</div>
                  <div className={`text-[11px] truncate ${theme.faintText}`}>{row.sub}</div>
                </div>
                <div className="relative z-10 text-left shrink-0">
                  <div className="text-xs font-black">{formatSAR(row.amount, false)}</div>
                  <div className={`text-[11px] font-bold ${row.hit ? "text-emerald-500" : "text-amber-500"}`}>
                    {row.badge}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-3">
          <div className={`flex items-center justify-between text-xs border-b pb-2 ${theme.dividerClass}`}>
            <span className="font-bold">مصادر زيارات متجر سلة والإنفاق الإعلاني</span>
            <span className={theme.faintText}>الزيارات / الحصة</span>
          </div>

          <div className="space-y-1.5">
            {trafficRows.map((row) => (
              <div
                key={row.name}
                className={`relative overflow-hidden border px-3 py-2 flex items-center justify-between gap-3 ${theme.subSurfaceClass}`}
              >
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: row.barPct / 100 }}
                  transition={{ duration: 0.3, ease: ARCHITECTURAL_EASE }}
                  style={{ transformOrigin: "right center" }}
                  className="pointer-events-none absolute inset-y-0 right-0 w-full bg-emerald-500/15"
                />
                <div className="relative z-10 flex items-center gap-2 min-w-0">
                  <span className="h-2 w-2 shrink-0" style={{ backgroundColor: row.color }} />
                  <span className="text-xs font-bold truncate">{row.name}</span>
                </div>
                <div className="relative z-10 flex items-center gap-3 shrink-0 text-xs">
                  <span className="font-black">{row.visits.toLocaleString("en-US")}</span>
                  <span className={`text-[11px] font-bold w-12 text-left ${theme.faintText}`}>
                    {row.share.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}

            {platforms.length > 0 && (
              <div className={`mt-2 pt-2 border-t flex flex-wrap items-center justify-between gap-2 text-[11px] ${theme.dividerClass} ${theme.mutedText}`}>
                <span>إجمالي الصرف الإعلاني: <strong>{formatSAR(kpis?.totalAdSpend || 0, false)}</strong></span>
                <span>MER المجمّع: <strong className="text-emerald-500">{Number(kpis?.blendedMER || 0).toFixed(2)}x</strong></span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
