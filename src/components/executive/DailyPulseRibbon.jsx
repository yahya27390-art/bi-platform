"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { motion } from "motion/react";
import { Activity, BarChart2, Layers, ShoppingBag, Flame } from "lucide-react";
import { MOCK_BRANCH_DAILY_SALES } from "../../data/mockData";
import { ARCHITECTURAL_EASE, useCockpitMotion } from "../../lib/motionTokens";
import { formatSAR } from "../../lib/kpiEngine";

const MODES = [
  { id: "total", label: "المبيعات اليومية", icon: BarChart2 },
  { id: "stacked", label: "توزيع الفروع الـ 3", icon: Layers },
  { id: "orders", label: "حركة الفواتير", icon: ShoppingBag },
];

export default function DailyPulseRibbon({ periodId = "p-2026-11", periodLabel = "" }) {
  const containerRef = useRef(null);
  const svgRef = useRef(null);
  const [width, setWidth] = useState(760);
  const [mode, setMode] = useState("total");
  const [hoverDay, setHoverDay] = useState(null);
  const { canAnimate, scrollRevealProps } = useCockpitMotion();

  const dailyData = useMemo(() => {
    const mainDays = MOCK_BRANCH_DAILY_SALES.main?.[periodId] || [];
    const rawafDays = MOCK_BRANCH_DAILY_SALES["al-rawaf"]?.[periodId] || [];
    const kiaDays = MOCK_BRANCH_DAILY_SALES.kia?.[periodId] || [];

    const maxLen = Math.max(mainDays.length, rawafDays.length, kiaDays.length);
    if (maxLen === 0) return [];

    return Array.from({ length: maxLen }, (_, idx) => {
      const m = mainDays[idx] || {};
      const r = rawafDays[idx] || {};
      const k = kiaDays[idx] || {};
      const mainRev = Number(m.revenue || 0);
      const rawafRev = Number(r.revenue || 0);
      const kiaRev = Number(k.revenue || 0);
      const totalRev = mainRev + rawafRev + kiaRev;
      const totalOrders = Number(m.orders || 0) + Number(r.orders || 0) + Number(k.orders || 0);
      const totalProfit = Number(m.grossProfit || 0) + Number(r.grossProfit || 0) + Number(k.grossProfit || 0);

      return {
        day: Number(m.day || r.day || k.day || idx + 1),
        mainRev,
        rawafRev,
        kiaRev,
        totalRev,
        totalOrders,
        totalProfit,
      };
    });
  }, [periodId]);

  const peakDay = useMemo(() => {
    if (!dailyData.length) return null;
    return dailyData.reduce((best, d) => (d.totalRev > best.totalRev ? d : best), dailyData[0]);
  }, [dailyData]);

  const avgDailyRev = useMemo(() => {
    if (!dailyData.length) return 0;
    return dailyData.reduce((s, d) => s + d.totalRev, 0) / dailyData.length;
  }, [dailyData]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 160) {
          setWidth(Math.round(entry.contentRect.width));
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || !dailyData.length) return;

    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();

    const height = 225;
    const margin = { top: 20, right: 18, bottom: 26, left: 54 };
    const innerW = Math.max(200, width - margin.left - margin.right);
    const innerH = Math.max(90, height - margin.top - margin.bottom);

    const g = svg
      .attr("viewBox", `0 0 ${width} ${height}`)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const xScale = d3
      .scaleBand()
      .domain(dailyData.map((d) => String(d.day)))
      .range([0, innerW])
      .padding(0.22);

    const maxVal =
      mode === "orders"
        ? d3.max(dailyData, (d) => d.totalOrders) || 100
        : d3.max(dailyData, (d) => d.totalRev) || 10000;

    const yScale = d3.scaleLinear().domain([0, maxVal * 1.14]).nice().range([innerH, 0]);

    // Horizontal gridlines
    g.append("g")
      .selectAll("line")
      .data(yScale.ticks(4))
      .join("line")
      .attr("x1", 0)
      .attr("x2", innerW)
      .attr("y1", (t) => yScale(t))
      .attr("y2", (t) => yScale(t))
      .attr("stroke", "#E2E8F0")
      .attr("stroke-dasharray", "3,3");

    const yAxis = g.append("g").call(
      d3.axisLeft(yScale).ticks(4).tickSize(0).tickFormat((v) =>
        mode === "orders" ? String(Math.round(v)) : `${(v / 1000).toFixed(0)}K`
      )
    );
    yAxis.select(".domain").remove();
    yAxis.selectAll("text").attr("fill", "#475569").attr("font-size", "11px").attr("font-weight", "700");

    const xAxis = g
      .append("g")
      .attr("transform", `translate(0,${innerH})`)
      .call(
        d3
          .axisBottom(xScale)
          .tickSize(0)
          .tickValues(dailyData.filter((d) => d.day === 1 || d.day % 5 === 0 || d.day === dailyData.length).map((d) => String(d.day)))
      );
    xAxis.select(".domain").attr("stroke", "#CBD5E1");
    xAxis.selectAll("text").attr("dy", "12px").attr("fill", "#0F172A").attr("font-size", "11px").attr("font-weight", "700");

    // Average daily reference line (when showing revenue)
    if (mode !== "orders" && avgDailyRev > 0) {
      const avgY = yScale(avgDailyRev);
      g.append("line")
        .attr("x1", 0)
        .attr("x2", innerW)
        .attr("y1", avgY)
        .attr("y2", avgY)
        .attr("stroke", "#D97706")
        .attr("stroke-width", 1.2)
        .attr("stroke-dasharray", "4,4");
    }

    if (mode === "stacked") {
      const stack = d3.stack().keys(["mainRev", "rawafRev", "kiaRev"]);
      const series = stack(dailyData);
      const colors = { mainRev: "#0F172A", rawafRev: "#2563EB", kiaRev: "#10B981" };

      series.forEach((layer) => {
        const rects = g
          .selectAll(`rect.layer-${layer.key}`)
          .data(layer)
          .join("rect")
          .attr("class", `layer-${layer.key}`)
          .attr("x", (d) => xScale(String(d.data.day)))
          .attr("width", xScale.bandwidth())
          .attr("fill", colors[layer.key])
          .attr("y", (d) => (canAnimate ? innerH : yScale(d[1])))
          .attr("height", (d) => (canAnimate ? 0 : Math.max(0, yScale(d[0]) - yScale(d[1]))));

        if (canAnimate) {
          rects
            .transition()
            .duration(480)
            .ease(d3.easeCubicOut)
            .attr("y", (d) => yScale(d[1]))
            .attr("height", (d) => Math.max(0, yScale(d[0]) - yScale(d[1])));
        }
      });
    } else {
      const valueKey = mode === "orders" ? "totalOrders" : "totalRev";
      const bars = g
        .selectAll("rect.day-bar")
        .data(dailyData)
        .join("rect")
        .attr("class", "day-bar")
        .attr("x", (d) => xScale(String(d.day)))
        .attr("width", xScale.bandwidth())
        .attr("fill", (d) => {
          if (hoverDay?.day === d.day) return "#2563EB";
          if (peakDay && d.day === peakDay.day && mode === "total") return "#10B981";
          return mode === "orders" ? "#0284C7" : "#0F172A";
        })
        .attr("y", (d) => (canAnimate ? innerH : yScale(d[valueKey])))
        .attr("height", (d) => (canAnimate ? 0 : Math.max(0, innerH - yScale(d[valueKey]))));

      if (canAnimate) {
        bars
          .transition()
          .duration(460)
          .ease(d3.easeCubicOut)
          .attr("y", (d) => yScale(d[valueKey]))
          .attr("height", (d) => Math.max(0, innerH - yScale(d[valueKey])));
      }

      // Gross Profit crisp overlay line in total mode
      if (mode === "total") {
        const lineGen = d3
          .line()
          .x((d) => (xScale(String(d.day)) || 0) + xScale.bandwidth() / 2)
          .y((d) => yScale(d.totalProfit))
          .curve(d3.curveMonotoneX);

        g.append("path")
          .datum(dailyData)
          .attr("fill", "none")
          .attr("stroke", "#10B981")
          .attr("stroke-width", 2)
          .attr("d", lineGen);
      }
    }

    // Active crosshair
    if (hoverDay) {
      const cx = (xScale(String(hoverDay.day)) || 0) + xScale.bandwidth() / 2;
      g.append("line")
        .attr("x1", cx)
        .attr("x2", cx)
        .attr("y1", 0)
        .attr("y2", innerH)
        .attr("stroke", "#2563EB")
        .attr("stroke-width", 1.2)
        .attr("stroke-dasharray", "3,3");
    }

    // Interactive day hover slots
    g.selectAll("rect.day-hit")
      .data(dailyData)
      .join("rect")
      .attr("class", "day-hit")
      .attr("x", (d) => xScale(String(d.day)) - 2)
      .attr("y", 0)
      .attr("width", xScale.bandwidth() + 4)
      .attr("height", innerH)
      .attr("fill", "transparent")
      .style("cursor", "crosshair")
      .on("mouseenter", (_e, d) => setHoverDay(d))
      .on("mouseleave", () => setHoverDay(null));
  }, [dailyData, width, mode, hoverDay, peakDay, avgDailyRev, canAnimate]);

  if (!dailyData.length) return null;

  const active = hoverDay || peakDay;

  return (
    <motion.section
      {...scrollRevealProps(0.03)}
      dir="rtl"
      className="border border-slate-300 bg-white p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-200 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center border border-slate-900 bg-slate-900 text-white">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black text-[#0F172A]">
                نبض المبيعات اليومية (1 — {dailyData.length} {periodLabel.split(" ")[0]})
              </h3>
              {peakDay && (
                <span className="inline-flex items-center gap-1 border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800 tabular-nums">
                  <Flame className="w-3.5 h-3.5 text-emerald-600" />
                  ذروة الشهر: يوم {peakDay.day} ({formatSAR(peakDay.totalRev, false)})
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              حركة الفواتير اليومية الفعلية عبر الفروع الثلاثة · مرر الماوس على أي يوم لقراءة التفصيل الفوري
            </p>
          </div>
        </div>

        <div className="inline-flex border border-slate-300 bg-slate-50 p-0.5 self-start lg:self-auto">
          {MODES.map((m) => {
            const Icon = m.icon;
            const isSel = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition-colors ${
                  isSel ? "bg-[#0F172A] text-white" : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Day Telemetry Inspector Strip */}
      {active && (
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 border border-slate-900 bg-[#0B1528] text-white p-3 text-xs tabular-nums">
          <div>
            <div className="text-[11px] text-slate-400">اليوم المحدد</div>
            <div className="font-black text-emerald-300 text-sm">
              يوم {active.day} {hoverDay ? "(مباشر)" : "(الذروة)"}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">إجمالي اليوم</div>
            <div className="font-black text-white text-sm">{formatSAR(active.totalRev, false)}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">الرئيسي</div>
            <div className="font-bold text-slate-200">{formatSAR(active.mainRev, false)}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">الرواف</div>
            <div className="font-bold text-sky-300">{formatSAR(active.rawafRev, false)}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">كيا</div>
            <div className="font-bold text-emerald-300">{formatSAR(active.kiaRev, false)}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">الفواتير / مجمل الربح</div>
            <div className="font-bold text-amber-300">
              {active.totalOrders} فاتورة · {formatSAR(active.totalProfit, false)}
            </div>
          </div>
        </div>
      )}

      <div ref={containerRef} dir="ltr" className="w-full border border-slate-200 bg-white p-2">
        <svg ref={svgRef} className="w-full h-[225px] overflow-visible" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-600 font-bold tabular-nums">
        <div className="flex flex-wrap items-center gap-4">
          {mode === "stacked" ? (
            <>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-[#0F172A] inline-block" /> الفرع الرئيسي</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-[#2563EB] inline-block" /> فرع الرواف</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-[#10B981] inline-block" /> فرع كيا</span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-[#0F172A] inline-block" /> {mode === "orders" ? "فواتير اليوم" : "صافي مبيعات اليوم"}</span>
              {mode === "total" && (
                <>
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-[#10B981] inline-block" /> خط مجمل الربح اليومي</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-4 h-[2px] bg-[#D97706] inline-block" /> المتوسط اليومي ({formatSAR(avgDailyRev, false)})</span>
                </>
              )}
            </>
          )}
        </div>
        <span className="text-slate-500">البيانات مستخلصة يومياً من فواتير الفروع المعتمدة</span>
      </div>
    </motion.section>
  );
}
