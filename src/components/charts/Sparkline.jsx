"use client";

import React, { useId, useMemo, useState } from "react";
import * as d3 from "d3";
import { motion } from "motion/react";
import { ARCHITECTURAL_EASE } from "../../lib/motionTokens";

export default function Sparkline({
  data = [10, 15, 13, 18, 16, 22, 20, 26, 24, 29, 32],
  color = "#10B981",
  height = 36,
  width = 96,
  className = "",
}) {
  const gradientId = useId().replace(/:/g, "");
  const [hoverIdx, setHoverIdx] = useState(null);

  const { linePath, areaPath, coords } = useMemo(() => {
    if (!data || data.length < 2) return { linePath: "", areaPath: "", coords: [] };

    const xScale = d3.scaleLinear().domain([0, data.length - 1]).range([2, width - 2]);
    const min = Math.min(...data);
    const max = Math.max(...data);
    const yScale = d3
      .scaleLinear()
      .domain([min === max ? min - 1 : min, min === max ? max + 1 : max])
      .range([height - 4, 4]);

    const lineGen = d3
      .line()
      .x((_d, i) => xScale(i))
      .y((d) => yScale(Number(d || 0)))
      .curve(d3.curveMonotoneX);

    const areaGen = d3
      .area()
      .x((_d, i) => xScale(i))
      .y0(height)
      .y1((d) => yScale(Number(d || 0)))
      .curve(d3.curveMonotoneX);

    const computedCoords = data.map((val, i) => ({
      x: xScale(i),
      y: yScale(Number(val || 0)),
      val: Number(val || 0),
    }));

    return {
      linePath: lineGen(data) || "",
      areaPath: areaGen(data) || "",
      coords: computedCoords,
    };
  }, [data, width, height]);

  if (!data || data.length < 2) return null;

  const activePt = hoverIdx !== null ? coords[hoverIdx] : coords[coords.length - 1];

  return (
    <div
      className={`relative inline-block overflow-visible ${className}`}
      style={{ width, height }}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const relX = e.clientX - rect.left;
        const step = width / (data.length - 1);
        const idx = Math.max(0, Math.min(data.length - 1, Math.round(relX / step)));
        setHoverIdx(idx);
      }}
      onMouseLeave={() => setHoverIdx(null)}
    >
      <svg width={width} height={height} className="overflow-visible cursor-crosshair">
        <defs>
          <linearGradient id={`spark-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill={`url(#spark-${gradientId})`} />
        <motion.path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="butt"
          strokeLinejoin="miter"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, ease: ARCHITECTURAL_EASE }}
        />
        {hoverIdx !== null && activePt && (
          <line
            x1={activePt.x}
            x2={activePt.x}
            y1={0}
            y2={height}
            stroke="#0F172A"
            strokeWidth="1"
            strokeDasharray="2,2"
          />
        )}
        {activePt && (
          <rect
            x={activePt.x - 2.5}
            y={activePt.y - 2.5}
            width="5"
            height="5"
            fill={color}
            stroke="#FFFFFF"
            strokeWidth="1"
          />
        )}
      </svg>

      {hoverIdx !== null && activePt && (
        <div
          className="pointer-events-none absolute -top-6 z-20 border border-slate-900 bg-[#0F172A] px-1.5 py-0.5 text-[9px] font-black text-white tabular-nums whitespace-nowrap"
          style={{ left: Math.max(0, Math.min(activePt.x - 16, width - 40)) }}
        >
          {activePt.val.toLocaleString("en-US")}
        </div>
      )}
    </div>
  );
}
