"use client";

import React, { useEffect, useRef } from "react";
import * as d3 from "d3";
import { ARCHITECTURAL_EASE } from "../../lib/motionTokens";
import { motion } from "motion/react";

function D3SemiGauge({ label, value, color = "#0284C7", sublabel }) {
  const svgRef = useRef(null);
  const percentage = Math.min(Math.max(parseFloat(value) || 0, 0), 100);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();

    const width = 120;
    const height = 72;
    const outerRadius = 48;
    const innerRadius = 36;
    const startAngle = -Math.PI / 2;
    const endAngle = Math.PI / 2;

    const g = svg
      .attr("viewBox", `0 0 ${width} ${height}`)
      .append("g")
      .attr("transform", `translate(${width / 2}, ${height - 10})`);

    const bgArc = d3
      .arc()
      .innerRadius(innerRadius)
      .outerRadius(outerRadius)
      .startAngle(startAngle)
      .endAngle(endAngle)
      .cornerRadius(0);

    g.append("path").attr("d", bgArc()).attr("fill", "#E2E8F0");

    const fgArc = d3
      .arc()
      .innerRadius(innerRadius)
      .outerRadius(outerRadius)
      .startAngle(startAngle)
      .cornerRadius(0);

    const targetAngle = startAngle + (percentage / 100) * Math.PI;
    g.append("path")
      .attr("fill", color)
      .transition()
      .duration(520)
      .ease(d3.easeCubicOut)
      .attrTween("d", () => {
        const interp = d3.interpolate(startAngle, targetAngle);
        return (t) => fgArc.endAngle(interp(t))();
      });

    g.append("text")
      .attr("y", -8)
      .attr("text-anchor", "middle")
      .attr("font-weight", "900")
      .attr("font-size", "14px")
      .attr("fill", "#0F2744")
      .style("font-variant-numeric", "tabular-nums")
      .text(`${value}%`);
  }, [percentage, value, color]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.25, ease: ARCHITECTURAL_EASE }}
      className="flex flex-col items-center justify-center p-3.5 bg-slate-50 border border-slate-300 text-center tabular-nums"
    >
      <svg ref={svgRef} className="w-full max-w-[130px] h-[72px]" />
      <div className="text-xs font-black text-[#0F2744] mt-1 truncate max-w-full">{label}</div>
      {sublabel && <div className="text-[10px] text-slate-500 font-medium truncate max-w-full">{sublabel}</div>}
    </motion.div>
  );
}

export default function ExecutiveProfitabilityGauges() {
  return (
    <div className="bg-white border border-slate-300 p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-200 pb-3">
        <div>
          <h3 className="text-sm font-black text-[#0F2744]">مؤشرات ونسب الربحية (D3 Operational Gauges)</h3>
          <p className="text-[11px] text-slate-500 font-medium">معدلات الربحية والتغطية التشغيلية المعتمدة</p>
        </div>
        <span className="text-[11px] font-bold text-slate-700 self-start sm:self-auto bg-slate-100 px-2.5 py-0.5 border border-slate-300 tabular-nums">
          4 Operational Gauges
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <D3SemiGauge label="هامش مجمل الربح" value="30.18" color="#0F2744" sublabel="Gross Margin (207.3K)" />
        <D3SemiGauge label="هامش الأرباح التشغيلية" value="15.75" color="#0284C7" sublabel="EBITDA Margin (108.2K)" />
        <D3SemiGauge label="نسبة المصاريف (OPEX)" value="14.43" color="#D97706" sublabel="OPEX to Sales (99.2K)" />
        <D3SemiGauge label="هامش صافي الربح" value="15.75" color="#10B981" sublabel="Net Margin (108.2K)" />
      </div>
    </div>
  );
}
