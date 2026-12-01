"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { motion } from "motion/react";
import { ARCHITECTURAL_EASE, useCockpitMotion } from "../../lib/motionTokens";

function formatAxisCompact(v) {
  const num = Number(v || 0);
  if (Math.abs(num) >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (Math.abs(num) >= 1_000) return `${(num / 1_000).toFixed(0)}K`;
  return String(Math.round(num));
}

/**
 * Interactive D3 Multi-Series Area/Line Chart with Crosshair & 0px sharp tooltip
 */
export function TrendAreaChart({ data = [], series = [], dataKey, height = 240, formatValue }) {
  const containerRef = useRef(null);
  const svgRef = useRef(null);
  const uid = useId().replace(/:/g, "");
  const [width, setWidth] = useState(640);
  const [hoverIdx, setHoverIdx] = useState(null);
  const { canAnimate } = useCockpitMotion();

  const resolvedSeries = useMemo(() => {
    if (series && series.length > 0) return series;
    if (dataKey) return [{ key: dataKey, color: "#0F172A", label: "القيمة" }];
    return [];
  }, [series, dataKey]);

  const xKey = useMemo(() => {
    if (!data?.length) return "month";
    return Object.keys(data[0]).find((k) => typeof data[0][k] === "string") || "month";
  }, [data]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 120) {
          setWidth(Math.round(entry.contentRect.width));
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || !data?.length || !resolvedSeries.length) return;

    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();

    const margin = { top: 18, right: 20, bottom: 28, left: 56 };
    const innerW = Math.max(120, width - margin.left - margin.right);
    const innerH = Math.max(80, height - margin.top - margin.bottom);

    const g = svg
      .attr("viewBox", `0 0 ${width} ${height}`)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const labels = data.map((d) => String(d[xKey] ?? ""));
    const xScale = d3.scalePoint().domain(labels).range([0, innerW]).padding(0.15);

    const maxVal =
      d3.max(data, (row) => d3.max(resolvedSeries, (s) => Number(row[s.key] || 0))) || 100;
    const yScale = d3.scaleLinear().domain([0, maxVal * 1.12]).nice().range([innerH, 0]);

    // Gridlines
    g.append("g")
      .selectAll("line")
      .data(yScale.ticks(5))
      .join("line")
      .attr("x1", 0)
      .attr("x2", innerW)
      .attr("y1", (t) => yScale(t))
      .attr("y2", (t) => yScale(t))
      .attr("stroke", "#E2E8F0")
      .attr("stroke-dasharray", "3,3");

    // Y Axis
    const yAxisGroup = g.append("g").call(
      d3.axisLeft(yScale).ticks(5).tickSize(0).tickFormat((d) => formatAxisCompact(d))
    );
    yAxisGroup.select(".domain").remove();
    yAxisGroup
      .selectAll("text")
      .attr("fill", "#475569")
      .attr("font-size", "11px")
      .attr("font-weight", "700")
      .style("font-variant-numeric", "tabular-nums");

    // X Axis
    const xAxisGroup = g
      .append("g")
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(xScale).tickSize(0));
    xAxisGroup.select(".domain").attr("stroke", "#CBD5E1");
    xAxisGroup
      .selectAll("text")
      .attr("dy", "14px")
      .attr("fill", "#0F172A")
      .attr("font-size", "11px")
      .attr("font-weight", "700");

    // Subtle crisp area & animated line per series
    const defs = svg.append("defs");

    resolvedSeries.forEach((s, idx) => {
      const gradId = `d3-area-${uid}-${idx}`;
      const grad = defs
        .append("linearGradient")
        .attr("id", gradId)
        .attr("x1", "0%")
        .attr("y1", "0%")
        .attr("x2", "0%")
        .attr("y2", "100%");
      grad.append("stop").attr("offset", "0%").attr("stop-color", s.color).attr("stop-opacity", 0.22);
      grad.append("stop").attr("offset", "100%").attr("stop-color", s.color).attr("stop-opacity", 0.02);

      const areaGen = d3
        .area()
        .x((d) => xScale(String(d[xKey] ?? "")))
        .y0(innerH)
        .y1((d) => yScale(Number(d[s.key] || 0)))
        .curve(d3.curveMonotoneX);

      g.append("path").datum(data).attr("fill", `url(#${gradId})`).attr("d", areaGen);

      const lineGen = d3
        .line()
        .x((d) => xScale(String(d[xKey] ?? "")))
        .y((d) => yScale(Number(d[s.key] || 0)))
        .curve(d3.curveMonotoneX);

      const path = g
        .append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", s.color)
        .attr("stroke-width", 2.5)
        .attr("d", lineGen);

      if (canAnimate) {
        const len = path.node()?.getTotalLength() || 0;
        path
          .attr("stroke-dasharray", `${len} ${len}`)
          .attr("stroke-dashoffset", len)
          .transition()
          .duration(650)
          .ease(d3.easeCubicOut)
          .attr("stroke-dashoffset", 0);
      }

      // Square 0px vertices
      g.selectAll(`.pt-${uid}-${idx}`)
        .data(data)
        .join("rect")
        .attr("x", (d) => xScale(String(d[xKey] ?? "")) - 3)
        .attr("y", (d) => yScale(Number(d[s.key] || 0)) - 3)
        .attr("width", 6)
        .attr("height", 6)
        .attr("fill", s.color)
        .attr("stroke", "#FFFFFF")
        .attr("stroke-width", 1);
    });

    // Crosshair line on active index
    if (hoverIdx !== null && data[hoverIdx]) {
      const cx = xScale(String(data[hoverIdx][xKey] ?? ""));
      g.append("line")
        .attr("x1", cx)
        .attr("x2", cx)
        .attr("y1", 0)
        .attr("y2", innerH)
        .attr("stroke", "#0F172A")
        .attr("stroke-width", 1)
        .attr("stroke-dasharray", "3,3");
    }

    // Hover overlay
    g.append("rect")
      .attr("width", innerW)
      .attr("height", innerH)
      .attr("fill", "transparent")
      .style("cursor", "crosshair")
      .on("mousemove", (event) => {
        const [mx] = d3.pointer(event);
        let bestIdx = 0;
        let minDiff = Infinity;
        labels.forEach((lbl, i) => {
          const dist = Math.abs((xScale(lbl) || 0) - mx);
          if (dist < minDiff) {
            minDiff = dist;
            bestIdx = i;
          }
        });
        setHoverIdx(bestIdx);
      })
      .on("mouseleave", () => setHoverIdx(null));
  }, [data, resolvedSeries, width, height, xKey, hoverIdx, uid, canAnimate]);

  if (!data?.length) {
    return (
      <div className="flex items-center justify-center h-40 border border-slate-200 text-slate-400 text-sm">
        لا توجد بيانات
      </div>
    );
  }

  const activeRow = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div ref={containerRef} dir="ltr" className="relative w-full border border-slate-200 bg-white p-3">
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 text-xs" dir="rtl">
        <div className="flex flex-wrap items-center gap-3">
          {resolvedSeries.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5 font-bold text-slate-700">
              <span className="inline-block h-2.5 w-2.5" style={{ backgroundColor: s.color }} />
              {s.label || s.key}
            </span>
          ))}
        </div>

        {activeRow && (
          <div className="inline-flex items-center gap-3 border border-slate-900 bg-[#0F172A] px-2.5 py-1 text-[11px] text-white tabular-nums">
            <span className="font-black text-emerald-300">{String(activeRow[xKey] ?? "")}</span>
            {resolvedSeries.map((s) => (
              <span key={s.key}>
                {s.label}:{" "}
                <strong>
                  {formatValue
                    ? formatValue(activeRow[s.key])
                    : Number(activeRow[s.key] || 0).toLocaleString("en-US")}
                </strong>
              </span>
            ))}
          </div>
        )}
      </div>

      <svg ref={svgRef} className="w-full overflow-visible" style={{ height }} />
    </div>
  );
}

/**
 * Interactive D3 Grouped Comparison Bar Chart (0px sharp bars + Crosshair & Sharp Tooltip)
 */
export function ComparisonBarChart({ data = [], series = [], height = 220, formatValue }) {
  const containerRef = useRef(null);
  const svgRef = useRef(null);
  const [width, setWidth] = useState(640);
  const [hoverIdx, setHoverIdx] = useState(null);
  const { canAnimate } = useCockpitMotion();

  const xKey = useMemo(() => {
    if (!data?.length) return "month";
    return Object.keys(data[0]).find((k) => typeof data[0][k] === "string") || "month";
  }, [data]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 120) {
          setWidth(Math.round(entry.contentRect.width));
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || !data?.length || !series.length) return;

    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();

    const margin = { top: 18, right: 16, bottom: 28, left: 56 };
    const innerW = Math.max(120, width - margin.left - margin.right);
    const innerH = Math.max(80, height - margin.top - margin.bottom);

    const g = svg
      .attr("viewBox", `0 0 ${width} ${height}`)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const groups = data.map((d) => String(d[xKey] ?? ""));
    const x0 = d3.scaleBand().domain(groups).range([0, innerW]).paddingInner(0.24).paddingOuter(0.1);
    const x1 = d3
      .scaleBand()
      .domain(series.map((s) => s.key))
      .range([0, x0.bandwidth()])
      .padding(0.12);

    const maxVal = d3.max(data, (row) => d3.max(series, (s) => Number(row[s.key] || 0))) || 100;
    const y = d3.scaleLinear().domain([0, maxVal * 1.12]).nice().range([innerH, 0]);

    // Horizontal rules
    g.append("g")
      .selectAll("line")
      .data(y.ticks(5))
      .join("line")
      .attr("x1", 0)
      .attr("x2", innerW)
      .attr("y1", (t) => y(t))
      .attr("y2", (t) => y(t))
      .attr("stroke", "#E2E8F0")
      .attr("stroke-dasharray", "3,3");

    const yAxisGroup = g.append("g").call(
      d3.axisLeft(y).ticks(5).tickSize(0).tickFormat((d) => formatAxisCompact(d))
    );
    yAxisGroup.select(".domain").remove();
    yAxisGroup
      .selectAll("text")
      .attr("fill", "#475569")
      .attr("font-size", "11px")
      .attr("font-weight", "700");

    const xAxisGroup = g
      .append("g")
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(x0).tickSize(0));
    xAxisGroup.select(".domain").attr("stroke", "#CBD5E1");
    xAxisGroup
      .selectAll("text")
      .attr("dy", "14px")
      .attr("fill", "#0F172A")
      .attr("font-size", "11px")
      .attr("font-weight", "700");

    // Crosshair highlight band when hovered
    if (hoverIdx !== null && groups[hoverIdx]) {
      const gx = x0(groups[hoverIdx]);
      g.append("rect")
        .attr("x", gx - 4)
        .attr("y", 0)
        .attr("width", x0.bandwidth() + 8)
        .attr("height", innerH)
        .attr("fill", "#F1F5F9")
        .attr("stroke", "#94A3B8")
        .attr("stroke-width", 1);

      g.append("line")
        .attr("x1", gx + x0.bandwidth() / 2)
        .attr("x2", gx + x0.bandwidth() / 2)
        .attr("y1", 0)
        .attr("y2", innerH)
        .attr("stroke", "#0F172A")
        .attr("stroke-dasharray", "3,3");
    }

    // Bars (sharp 0px)
    const groupContainers = g
      .selectAll("g.bar-group")
      .data(data)
      .join("g")
      .attr("class", "bar-group")
      .attr("transform", (d) => `translate(${x0(String(d[xKey] ?? ""))},0)`);

    series.forEach((s) => {
      const bars = groupContainers
        .append("rect")
        .attr("x", () => x1(s.key))
        .attr("width", x1.bandwidth())
        .attr("fill", s.color)
        .attr("y", (d) => (canAnimate ? innerH : y(Number(d[s.key] || 0))))
        .attr("height", (d) => (canAnimate ? 0 : innerH - y(Number(d[s.key] || 0))));

      if (canAnimate) {
        bars
          .transition()
          .duration(520)
          .ease(d3.easeCubicOut)
          .attr("y", (d) => y(Number(d[s.key] || 0)))
          .attr("height", (d) => Math.max(0, innerH - y(Number(d[s.key] || 0))));
      }
    });

    // Interaction overlay
    g.selectAll("rect.hover-slot")
      .data(data)
      .join("rect")
      .attr("class", "hover-slot")
      .attr("x", (d) => x0(String(d[xKey] ?? "")) - 6)
      .attr("y", 0)
      .attr("width", x0.bandwidth() + 12)
      .attr("height", innerH)
      .attr("fill", "transparent")
      .style("cursor", "crosshair")
      .on("mousemove", (_e, d) => {
        const idx = data.indexOf(d);
        setHoverIdx(idx >= 0 ? idx : null);
      })
      .on("mouseleave", () => setHoverIdx(null));
  }, [data, series, width, height, xKey, hoverIdx, canAnimate]);

  if (!data?.length) {
    return (
      <div className="flex items-center justify-center h-40 border border-slate-200 text-slate-400 text-sm">
        لا توجد بيانات
      </div>
    );
  }

  const activeRow = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div ref={containerRef} dir="ltr" className="relative w-full border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 text-xs" dir="rtl">
        <div className="flex flex-wrap items-center gap-3">
          {series.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5 font-bold text-slate-700">
              <span className="inline-block h-2.5 w-2.5" style={{ backgroundColor: s.color }} />
              {s.label || s.key}
            </span>
          ))}
        </div>

        {activeRow && (
          <div className="inline-flex flex-wrap items-center gap-3 border border-slate-900 bg-[#0F172A] px-2.5 py-1 text-[11px] text-white tabular-nums">
            <span className="font-black text-emerald-300">{String(activeRow[xKey] ?? "")}</span>
            {series.map((s) => (
              <span key={s.key}>
                {s.label}:{" "}
                <strong>
                  {formatValue
                    ? formatValue(activeRow[s.key])
                    : Number(activeRow[s.key] || 0).toLocaleString("en-US")}
                </strong>
              </span>
            ))}
          </div>
        )}
      </div>

      <svg ref={svgRef} className="w-full overflow-visible" style={{ height }} />
    </div>
  );
}

/**
 * Architectural Funnel visualization — 0px sharp horizontal bars with drop-off %
 */
export function FunnelViz({ data = [], height = 280 }) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-40 border border-slate-200 text-slate-400 text-sm">
        لا توجد بيانات
      </div>
    );
  }

  const maxVal = data[0]?.value || 1;

  return (
    <div className="space-y-2.5 tabular-nums" style={{ minHeight: height }}>
      {data.map((step, i) => {
        const pct = Math.max(0, Math.min(100, (step.value / maxVal) * 100));
        const dropOff = i > 0 ? (((data[i - 1].value - step.value) / data[i - 1].value) * 100).toFixed(1) : 0;
        return (
          <div key={i} className="flex items-center gap-3">
            <div className="w-32 text-xs text-slate-600 font-bold text-left shrink-0 truncate">
              {step.stage || step.stageEn}
            </div>
            <div className="flex-1 h-7 bg-slate-100 overflow-hidden relative border border-slate-300">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: pct / 100 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, ease: ARCHITECTURAL_EASE }}
                style={{ transformOrigin: "right center", background: step.color }}
                className="h-full w-full flex items-center px-3"
              >
                <span className="text-white text-xs font-black whitespace-nowrap">
                  {step.value >= 1_000_000
                    ? `${(step.value / 1_000_000).toFixed(1)}M`
                    : step.value >= 1_000
                      ? `${(step.value / 1_000).toFixed(0)}K`
                      : step.value.toLocaleString("en-US")}
                </span>
              </motion.div>
            </div>
            <div className="w-16 text-right shrink-0">
              {i > 0 && <span className="text-xs text-rose-600 font-bold">-{dropOff}%</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Architectural Metric Ring — sharp 0px cap stroke ring
 */
export function MetricRing({ value, target, color = "#10B981", size = 90, label }) {
  const pct = target > 0 ? Math.min((value / target) * 100, 100) : 0;
  const r = size / 2 - 8;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - pct / 100);

  return (
    <div className="flex flex-col items-center gap-2 tabular-nums">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E2E8F0" strokeWidth={6} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={6}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="butt"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-black text-[#0F172A]" dir="ltr">
            {Math.round(pct)}%
          </span>
        </div>
      </div>
      {label && <div className="text-xs text-slate-600 font-bold text-center">{label}</div>}
    </div>
  );
}
