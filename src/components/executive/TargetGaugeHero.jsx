"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { motion } from "motion/react";
import {
  Target,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Store,
  Sparkles,
  SlidersHorizontal,
  RotateCcw,
  ShoppingCart,
} from "lucide-react";
import { ARCHITECTURAL_EASE, CountUp, useCockpitMotion } from "../../lib/motionTokens";
import { formatSAR } from "../../lib/kpiEngine";
import { MOCK_BRANCH_DAILY_SALES, MOCK_ECOMMERCE_STATS } from "../../data/mockData";
import Sparkline from "../charts/Sparkline";

const BRANCH_ORDER = ["main", "kia", "al-rawaf"];

export default function TargetGaugeHero({
  kpis,
  branches = [],
  periodId = "p-2026-11",
  periodLabel = "",
  onSelectBranch,
}) {
  const { canAnimate, scrollRevealProps } = useCockpitMotion();
  const gaugeRef = useRef(null);
  const [tooltip, setTooltip] = useState(null);

  // Live What-If Executive Simulator States
  const [simOpen, setSimOpen] = useState(false);
  const [returnCutPct, setReturnCutPct] = useState(0); // 0..50% reduction in returns
  const [extraSallaOrders, setExtraSallaOrders] = useState(0); // 0..40 extra Salla orders

  const ecm = MOCK_ECOMMERCE_STATS[periodId];
  const baseAchieved = Number(kpis?.branchRevenueWithVat ?? 0);
  const target = Number(kpis?.targetRevenue ?? 800000);
  const totalReturns = Number(kpis?.returns ?? 93619.83);
  const aov = Number(ecm?.avgOrderValue || 738.35);

  const simulatedReturnGain = totalReturns * (returnCutPct / 100) * 1.15;
  const simulatedSallaGain = extraSallaOrders * aov;
  const isSimulating = returnCutPct > 0 || extraSallaOrders > 0;

  const achieved = baseAchieved + simulatedReturnGain + simulatedSallaGain;
  const pct = target > 0 ? (achieved / target) * 100 : 0;
  const delta = achieved - target;
  const isExceeded = delta >= 0;
  const isNear = !isExceeded && pct >= 95;
  const gaugeColor = isExceeded ? "#10B981" : isNear ? "#F59E0B" : "#38BDF8";

  const grossMarginRatio = Number(kpis?.grossMarginPct ?? 30.18) / 100;
  const simExtraProfit = (totalReturns * (returnCutPct / 100) + simulatedSallaGain / 1.15) * grossMarginRatio;

  const orderedBranches = useMemo(() => {
    const map = new Map(branches.map((b) => [b.id, b]));
    const sorted = BRANCH_ORDER.map((id) => map.get(id)).filter(Boolean);
    return sorted.length === branches.length ? sorted : branches;
  }, [branches]);

  useEffect(() => {
    const svgEl = gaugeRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();

    const width = 340;
    const height = 200;
    const outerRadius = 122;
    const innerRadius = 98;
    const startAngle = -Math.PI * 0.62;
    const endAngle = Math.PI * 0.62;

    const scale = d3.scaleLinear().domain([0, 115]).range([startAngle, endAngle]).clamp(true);

    const g = svg
      .attr("viewBox", `0 0 ${width} ${height}`)
      .append("g")
      .attr("transform", `translate(${width / 2}, ${height - 32})`);

    const bgArc = d3
      .arc()
      .innerRadius(innerRadius)
      .outerRadius(outerRadius)
      .startAngle(startAngle)
      .endAngle(endAngle)
      .cornerRadius(0);

    g.append("path").attr("d", bgArc()).attr("fill", "#1E293B");

    const progressArc = d3
      .arc()
      .innerRadius(innerRadius)
      .outerRadius(outerRadius)
      .startAngle(startAngle)
      .cornerRadius(0);

    const targetAngle = scale(pct);
    const activePath = g
      .append("path")
      .datum({ endAngle: canAnimate ? startAngle : targetAngle })
      .attr("fill", gaugeColor)
      .attr("d", (d) => progressArc.endAngle(d.endAngle)())
      .style("cursor", "crosshair");

    if (canAnimate) {
      activePath
        .transition()
        .duration(480)
        .ease(d3.easeCubicOut)
        .attrTween("d", function (d) {
          const interpolate = d3.interpolate(startAngle, targetAngle);
          return function (t) {
            d.endAngle = interpolate(t);
            return progressArc.endAngle(d.endAngle)();
          };
        });
    }

    const ticks = [0, 25, 50, 75, 100, 115];
    ticks.forEach((tickVal) => {
      const a = scale(tickVal) - Math.PI / 2;
      const r1 = tickVal === 100 ? innerRadius - 8 : innerRadius - 2;
      const r2 = tickVal === 100 ? outerRadius + 8 : outerRadius + 3;
      g.append("line")
        .attr("x1", Math.cos(a) * r1)
        .attr("y1", Math.sin(a) * r1)
        .attr("x2", Math.cos(a) * r2)
        .attr("y2", Math.sin(a) * r2)
        .attr("stroke", tickVal === 100 ? "#FFFFFF" : "#475569")
        .attr("stroke-width", tickVal === 100 ? 2 : 1);

      if (tickVal === 0 || tickVal === 50 || tickVal === 100) {
        const labelRadius = outerRadius + 24;
        const lx = Math.cos(a) * labelRadius;
        const ly = Math.sin(a) * labelRadius;
        g.append("text")
          .attr("x", lx + (tickVal === 100 ? 6 : tickVal === 0 ? -4 : 0))
          .attr("y", ly)
          .attr("text-anchor", tickVal === 100 ? "start" : tickVal === 0 ? "end" : "middle")
          .attr("dominant-baseline", "middle")
          .attr("fill", tickVal === 100 ? "#FFFFFF" : "#94A3B8")
          .attr("font-size", "11px")
          .attr("font-weight", "700")
          .text(`${tickVal}%`);
      }
    });

    g.append("text")
      .attr("x", 0)
      .attr("y", -28)
      .attr("text-anchor", "middle")
      .attr("fill", "#FFFFFF")
      .attr("font-size", "34px")
      .attr("font-weight", "900")
      .style("font-variant-numeric", "tabular-nums")
      .text(`${pct.toFixed(2)}%`);

    g.append("text")
      .attr("x", 0)
      .attr("y", -4)
      .attr("text-anchor", "middle")
      .attr("fill", "#94A3B8")
      .attr("font-size", "11px")
      .attr("font-weight", "700")
      .text(isSimulating ? "نتيجة المحاكاة التفاعلية" : "إنجاز تارجت الفروع (شامل 15% ضريبة)");

    const overlay = g
      .append("rect")
      .attr("x", -width / 2)
      .attr("y", -(height - 32))
      .attr("width", width)
      .attr("height", height)
      .attr("fill", "transparent")
      .style("cursor", "crosshair");

    overlay
      .on("mousemove", (event) => {
        const bounds = svgEl.getBoundingClientRect();
        setTooltip({
          x: event.clientX - bounds.left,
          y: event.clientY - bounds.top,
          pct: pct.toFixed(2),
          achieved,
          target,
        });
      })
      .on("mouseleave", () => setTooltip(null));
  }, [pct, gaugeColor, achieved, target, isSimulating, canAnimate]);

  return (
    <motion.section
      {...scrollRevealProps(0.02)}
      dir="rtl"
      className="border border-slate-800 bg-[#0B1528] p-4 sm:p-6 text-white"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Right/Start 5 Columns: D3 Target Speedometer + Live What-If Simulator */}
        <div className="lg:col-span-5 flex flex-col justify-between border border-slate-700/90 bg-[#0F172A] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center border border-emerald-500/40 bg-emerald-500/10 text-emerald-300">
                <Target className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-black text-white">عداد التارجت + محاكي الإغلاق</h2>
                <p className="text-[11px] text-slate-400 font-medium">{periodLabel}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSimOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                simOpen || isSimulating
                  ? "border-blue-400 bg-blue-600 text-white"
                  : "border-slate-600 bg-slate-800 text-slate-200 hover:border-slate-400"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{simOpen ? "إخفاء المحاكي" : "محاكي التارجت (What-If)"}</span>
            </button>
          </div>

          <div className="relative w-full py-1 flex items-center justify-center">
            <svg ref={gaugeRef} className="w-full max-w-[340px] h-[200px] overflow-visible" />

            {tooltip && (
              <div
                className="pointer-events-none absolute z-30 border border-slate-500 bg-[#050A14] px-3 py-2 text-[11px] text-white tabular-nums whitespace-nowrap"
                style={{
                  left: Math.max(8, Math.min(tooltip.x - 60, 210)),
                  top: Math.max(4, tooltip.y - 68),
                }}
              >
                <div className="font-black text-emerald-300">التحقق: {tooltip.pct}%</div>
                <div className="text-slate-300">المحقق بالضريبة: {formatSAR(tooltip.achieved, false)}</div>
                <div className="text-slate-400">المستهدف: {formatSAR(tooltip.target, false)}</div>
              </div>
            )}
          </div>

          {/* Interactive What-If Simulator Controls */}
          {simOpen && (
            <div className="border border-blue-500/40 bg-[#0B1528] p-3.5 space-y-3 text-xs tabular-nums">
              <div className="flex items-center justify-between">
                <span className="font-black text-sky-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  اختبر سيناريوهات الوصول إلى 100%+
                </span>
                {isSimulating && (
                  <button
                    type="button"
                    onClick={() => {
                      setReturnCutPct(0);
                      setExtraSallaOrders(0);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-white border border-slate-600 px-2 py-0.5"
                  >
                    <RotateCcw className="w-3 h-3" />
                    إعادة ضبط
                  </button>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-300">خفض المرتجعات في الفروع:</span>
                  <span className="font-black text-emerald-300">{returnCutPct}% (+{formatSAR(simulatedReturnGain, false)})</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={35}
                  step={1}
                  value={returnCutPct}
                  onChange={(e) => setReturnCutPct(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-300">طلبات إضافية بمتجر سلة (AOV {Math.round(aov)}):</span>
                  <span className="font-black text-sky-300">+{extraSallaOrders} طلب (+{formatSAR(simulatedSallaGain, false)})</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  step={1}
                  value={extraSallaOrders}
                  onChange={(e) => setExtraSallaOrders(Number(e.target.value))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>

              {isSimulating && (
                <div className="border-t border-slate-700 pt-2 flex items-center justify-between text-[11px] text-emerald-300 font-bold">
                  <span>الأثر المتوقع على مجمل الربح:</span>
                  <span>+{formatSAR(simExtraProfit, false)}</span>
                </div>
              )}
            </div>
          )}

          {/* Target Numeric Strip */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center tabular-nums">
            <div className="border border-slate-800 bg-[#0B1528] px-2 py-2">
              <div className="text-[11px] text-slate-400 font-medium">المحقق بالضريبة</div>
              <div className="text-xs sm:text-sm font-black text-white mt-0.5">
                <CountUp value={achieved} decimals={2} />
              </div>
            </div>
            <div className="border border-slate-800 bg-[#0B1528] px-2 py-2">
              <div className="text-[11px] text-slate-400 font-medium">المستهدف الشهري</div>
              <div className="text-xs sm:text-sm font-black text-slate-200 mt-0.5">
                {formatSAR(target, false)}
              </div>
            </div>
            <div
              className={`border px-2 py-2 ${
                isExceeded ? "border-emerald-500/40 bg-emerald-500/10" : "border-amber-500/40 bg-amber-500/10"
              }`}
            >
              <div className="text-[11px] text-slate-300 font-medium">
                {isExceeded ? "فائض فوق التارجت" : "المتبقي للإغلاق"}
              </div>
              <div className={`text-xs sm:text-sm font-black mt-0.5 ${isExceeded ? "text-emerald-300" : "text-amber-300"}`}>
                <CountUp value={Math.abs(delta)} decimals={2} prefix={isExceeded ? "+" : "-"} />
              </div>
            </div>
          </div>
        </div>

        {/* Left/End 7 Columns: 3-Branch Sparkline Cards + Salla Verified Pulse + Profit Strip */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <span>فروع درة السيارة ومتجر سلة</span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 border border-slate-700 bg-slate-800 text-slate-200">
                  شامل ضريبة 15%
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                كل فرع مع منحنى الأداء اليومي الفعلي ومؤشر إنجازه أمام المستهدف
              </p>
            </div>

            <span
              className={`inline-flex items-center gap-1 border px-2.5 py-1 text-xs font-bold ${
                isExceeded
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/40"
                  : isNear
                    ? "bg-amber-500/15 text-amber-300 border-amber-400/40"
                    : "bg-sky-500/15 text-sky-300 border-sky-400/40"
              }`}
            >
              {isExceeded ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              {isExceeded ? "تجاوز التارجت" : "قريب جداً من 100%"}
            </span>
          </div>

          {/* 3 Branches + Salla 2x2 Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {orderedBranches.map((branch, idx) => {
              const bAch = Number(branch.targetAchievement || 0);
              const bTarget = Number(branch.targetRevenue || 0);
              const bWithVat = Number(branch.revenueWithVat || 0);
              const bDelta = bWithVat - bTarget;
              const hit = bAch >= 100;
              const fillRatio = Math.min(1, Math.max(0, bAch / 100));
              const rawDaily = (MOCK_BRANCH_DAILY_SALES[branch.id]?.[periodId] || [])
                .slice(-14)
                .map((d) => d.revenue);

              return (
                <motion.button
                  key={branch.id}
                  type="button"
                  onClick={() => onSelectBranch && onSelectBranch(branch.id)}
                  initial={canAnimate ? { opacity: 0, y: 8 } : false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.25, delay: idx * 0.04, ease: ARCHITECTURAL_EASE }}
                  className="text-right border border-slate-700/90 bg-[#0F172A] hover:border-slate-400 p-3.5 transition-colors tabular-nums flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex h-8 w-8 items-center justify-center border ${
                          hit ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300" : "bg-sky-500/15 border-sky-400/40 text-sky-300"
                        }`}
                      >
                        <Store className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-black text-white">{branch.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {Number(branch.orders || 0).toLocaleString("en-US")} فاتورة · صافي {formatSAR(branch.revenue || 0, false)}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`border px-2 py-0.5 text-[11px] font-black shrink-0 ${
                        hit ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/40" : "bg-amber-500/20 text-amber-300 border-amber-400/40"
                      }`}
                    >
                      {bAch.toFixed(2)}%
                    </span>
                  </div>

                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <div className="text-base font-black text-white">
                        <CountUp value={bWithVat} decimals={2} suffix=" ر.س" />
                      </div>
                      <div className={`text-[11px] font-bold ${hit ? "text-emerald-300" : "text-amber-300"}`}>
                        {hit ? `فائض +${formatSAR(bDelta, false)}` : `متبقي ${formatSAR(Math.abs(bDelta), false)}`}
                      </div>
                    </div>
                    {rawDaily.length >= 2 && (
                      <Sparkline data={rawDaily} color={hit ? "#34D399" : "#FBBF24"} width={84} height={28} />
                    )}
                  </div>

                  <div className="h-1.5 w-full overflow-hidden bg-slate-800 border border-slate-700">
                    <motion.div
                      initial={canAnimate ? { scaleX: 0 } : { scaleX: fillRatio }}
                      whileInView={{ scaleX: fillRatio }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.42, delay: idx * 0.05, ease: ARCHITECTURAL_EASE }}
                      style={{ transformOrigin: "right center" }}
                      className={`h-full w-full ${hit ? "bg-emerald-400" : "bg-amber-400"}`}
                    />
                  </div>
                </motion.button>
              );
            })}

            {/* 4th Card: Official Salla Store Summary */}
            <div className="border border-cyan-500/40 bg-[#0F172A] p-3.5 tabular-nums flex flex-col justify-between gap-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
                    <ShoppingCart className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-black text-white">متجر سلة (doracars.com)</div>
                    <div className="text-[11px] text-slate-400">
                      {ecm?.totalOrders || 43} طلباً · {Number(ecm?.sessions || 11926).toLocaleString("en-US")} زيارة
                    </div>
                  </div>
                </div>
                <span className="border border-emerald-400/40 bg-emerald-500/20 text-emerald-300 px-2 py-0.5 text-[11px] font-black">
                  +{Number(ecm?.totalRevenueGrowth ?? 11.17).toFixed(2)}%
                </span>
              </div>

              <div className="flex items-end justify-between gap-2">
                <div>
                  <div className="text-base font-black text-white">
                    {formatSAR(ecm?.totalRevenue ?? kpis?.ecommerceRevenue ?? 0, false)}
                  </div>
                  <div className="text-[11px] text-cyan-300 font-bold">
                    متوسط السلة {formatSAR(ecm?.avgOrderValue || 738.35, false)} · تكرار {ecm?.returningCustomerRate || 7.5}%
                  </div>
                </div>
                <Sparkline
                  data={ecm?.ordersTimeline?.slice(-12).map((o) => o.orders) || [1, 2, 1, 3, 2, 2, 3, 2]}
                  color="#22D3EE"
                  width={84}
                  height={28}
                />
              </div>

              <div className="h-1.5 w-full bg-slate-800 border border-slate-700">
                <div className="h-full bg-cyan-400" style={{ width: "100%" }} />
              </div>
            </div>
          </div>

          {/* Executive Profitability Quick Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums">
            <div className="border border-slate-700/80 bg-[#0F172A] px-3 py-2.5">
              <div className="text-[11px] font-bold text-slate-400">هامش الربح الرسمي</div>
              <div className="text-base font-black text-emerald-300 mt-0.5 flex items-center gap-1">
                <CountUp value={kpis?.grossMarginPct ?? 0} decimals={2} suffix="%" />
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              </div>
            </div>
            <div className="border border-slate-700/80 bg-[#0F172A] px-3 py-2.5">
              <div className="text-[11px] font-bold text-slate-400">مجمل الربح</div>
              <div className="text-base font-black text-white mt-0.5">
                <CountUp value={(kpis?.grossProfit ?? 0) + simExtraProfit} decimals={0} suffix=" ر.س" />
              </div>
            </div>
            <div className="border border-slate-700/80 bg-[#0F172A] px-3 py-2.5">
              <div className="text-[11px] font-bold text-slate-400">صافي الربح بعد المصاريف</div>
              <div className="text-base font-black text-sky-300 mt-0.5">
                <CountUp value={(kpis?.netProfit ?? 0) + simExtraProfit} decimals={0} suffix=" ر.س" />
              </div>
            </div>
            <div className="border border-slate-700/80 bg-[#0F172A] px-3 py-2.5">
              <div className="text-[11px] font-bold text-slate-400">كفاءة التسويق MER</div>
              <div className="text-base font-black text-amber-300 mt-0.5">
                <CountUp value={kpis?.blendedMER ?? 0} decimals={2} suffix="x" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
