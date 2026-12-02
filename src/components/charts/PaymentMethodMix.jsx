"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { motion } from "motion/react";
import { formatSAR, formatNum } from "../../lib/kpiEngine";
import { CreditCard, Smartphone, FileCheck } from "lucide-react";
import { DORA_SALES_BY_PAYMENT_METHOD } from "../../data/doraSchema";
import { ARCHITECTURAL_EASE, useCockpitMotion } from "../../lib/motionTokens";

export default function PaymentMethodMix({
  payments,
  periodId = "p-2026-11",
  onInspectDocument,
}) {
  const { canAnimate, scrollRevealProps } = useCockpitMotion();
  const svgRef = useRef(null);
  const centerLabelRef = useRef(null);
  const centerValueRef = useRef(null);
  const [hoveredItem, setHoveredItem] = useState(null);

  const paymentList = useMemo(() => {
    if (payments) return payments;
    const filtered = DORA_SALES_BY_PAYMENT_METHOD.filter(
      (p) => p.periodId === periodId
    );
    return filtered.length > 0
      ? filtered
      : DORA_SALES_BY_PAYMENT_METHOD.filter((p) => p.periodId === "p-2026-11");
  }, [payments, periodId]);

  const totalAmount = paymentList.reduce((s, p) => s + (p.amount || 0), 0);
  const installmentTotal =
    (paymentList.find((p) => p.paymentMethodId === "tabby")?.amount || 0) +
    (paymentList.find((p) => p.paymentMethodId === "tamara")?.amount || 0);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || !paymentList.length) return;

    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();

    const size = 260;
    const outerRadius = 112;
    const innerRadius = 66;

    const g = svg
      .attr("viewBox", `0 0 ${size} ${size}`)
      .append("g")
      .attr("transform", `translate(${size / 2}, ${size / 2})`);

    const pie = d3
      .pie()
      .value((d) => Number(d.amount || 0))
      .sort(null)
      .padAngle(0.015);

    const arc = d3.arc().innerRadius(innerRadius).outerRadius(outerRadius).cornerRadius(0);
    const arcHover = d3
      .arc()
      .innerRadius(innerRadius - 2)
      .outerRadius(outerRadius + 6)
      .cornerRadius(0);

    const updateCenterReadout = (item) => {
      if (centerLabelRef.current) {
        centerLabelRef.current.textContent = item
          ? item.nameAr.split("(")[0].trim()
          : "إجمالي التحصيل";
      }
      if (centerValueRef.current) {
        centerValueRef.current.textContent = formatSAR(
          item ? item.amount : totalAmount,
          false
        );
      }
    };

    const arcs = g
      .selectAll("path.slice")
      .data(pie(paymentList))
      .join("path")
      .attr("class", "slice")
      .attr("fill", (d) => d.data.color)
      .attr("stroke", "#FFFFFF")
      .attr("stroke-width", 2)
      .style("cursor", "crosshair")
      .on("mouseenter", function (_e, d) {
        d3.select(this).transition().duration(140).attr("d", arcHover(d));
        setHoveredItem(d.data);
        updateCenterReadout(d.data);
      })
      .on("mouseleave", function (_e, d) {
        d3.select(this).transition().duration(140).attr("d", arc(d));
        setHoveredItem(null);
        updateCenterReadout(null);
      });

    if (canAnimate) {
      arcs
        .transition()
        .duration(520)
        .ease(d3.easeCubicOut)
        .attrTween("d", function (d) {
          const interp = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
          return (t) => arc(interp(t));
        });
    } else {
      arcs.attr("d", arc);
    }

    centerLabelRef.current = g
      .append("text")
      .attr("x", 0)
      .attr("y", -6)
      .attr("text-anchor", "middle")
      .attr("fill", "#64748B")
      .attr("font-size", "10px")
      .attr("font-weight", "700")
      .text("إجمالي التحصيل")
      .node();

    centerValueRef.current = g
      .append("text")
      .attr("x", 0)
      .attr("y", 14)
      .attr("text-anchor", "middle")
      .attr("fill", "#0F172A")
      .attr("font-size", "14px")
      .attr("font-weight", "900")
      .style("font-variant-numeric", "tabular-nums")
      .text(formatSAR(totalAmount, false))
      .node();
  }, [paymentList, totalAmount, canAnimate]);

  return (
    <motion.div
      {...scrollRevealProps(0.04)}
      className="border border-slate-300 bg-white p-5 sm:p-6 space-y-5"
      dir="rtl"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 border border-slate-900 bg-slate-900 flex items-center justify-center text-white">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-[#0F172A]">
              مزيج وهيكل وسائل الدفع والتحصيل (D3 Telemetry)
            </h3>
            <p className="text-xs text-slate-600 font-medium">
              توزيع المبيعات حسب آلية السداد (شبكة، كاش، تحويلات بنكية، وآجل)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 bg-amber-50 border border-amber-300 px-3.5 py-1.5 tabular-nums">
          <Smartphone className="w-4 h-4 text-amber-700" />
          <div className="text-right">
            <div className="text-[10px] text-amber-900 font-bold">مبيعات التقسيط (تابي / تمارا)</div>
            <div className="text-xs font-black text-amber-900">
              {formatSAR(installmentTotal, true)} (
              {totalAmount > 0 ? ((installmentTotal / totalAmount) * 100).toFixed(1) : "0.0"}%)
            </div>
          </div>
        </div>
      </div>

      {/* Grid: D3 Sharp Donut on Left + Breakdown List on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 relative flex flex-col items-center justify-center border border-slate-200 bg-slate-50 p-4">
          <svg
            ref={svgRef}
            dir="ltr"
            className="w-full max-w-[260px] h-[250px] overflow-visible"
          />
          <div
            className={`mt-2 w-full min-h-[34px] border px-3 py-1.5 text-xs flex items-center justify-between tabular-nums transition-opacity ${
              hoveredItem
                ? "border-slate-900 bg-[#0F172A] text-white opacity-100"
                : "border-transparent bg-transparent text-slate-400 opacity-70"
            }`}
          >
            {hoveredItem ? (
              <>
                <span className="font-bold">{hoveredItem.nameAr}</span>
                <span className="font-black text-emerald-300">
                  {hoveredItem.sharePct.toFixed(2)}%
                </span>
              </>
            ) : (
              <span className="w-full text-center text-[11px] font-medium">
                مرّر المؤشر على أي شريحة لعرض التفاصيل
              </span>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-2">
          {paymentList.map((p, idx) => (
            <motion.div
              key={p.paymentMethodId || idx}
              initial={canAnimate ? { opacity: 0, x: -6 } : false}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.22, delay: idx * 0.04, ease: ARCHITECTURAL_EASE }}
              onMouseEnter={() => setHoveredItem(p)}
              onMouseLeave={() => setHoveredItem(null)}
              className={`flex items-center justify-between p-3 border transition-colors tabular-nums ${
                hoveredItem?.paymentMethodId === p.paymentMethodId
                  ? "border-slate-900 bg-slate-100"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="w-3.5 h-3.5 shrink-0 border border-black/10" style={{ backgroundColor: p.color }} />
                <div>
                  <div className="text-xs font-bold text-[#0F172A] flex items-center gap-2">
                    {p.nameAr}
                    {p.documentId && (
                      <button
                        type="button"
                        onClick={() => onInspectDocument && onInspectDocument(p.documentId)}
                        className="text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-300 px-1.5 py-0.5 flex items-center gap-1 hover:bg-emerald-100 font-bold"
                      >
                        <FileCheck className="w-3 h-3 text-emerald-700" />
                        مستند معتمد
                      </button>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">
                    {formatNum(p.orderCount)} عملية سداد {p.notes ? `· ${p.notes}` : ""}
                  </div>
                </div>
              </div>

              <div className="text-left">
                <div className="text-sm font-black text-[#0F172A]">
                  {formatSAR(p.amount, false)}
                </div>
                <div className="text-xs font-bold text-slate-500" dir="ltr">
                  {p.sharePct.toFixed(2)}%
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
