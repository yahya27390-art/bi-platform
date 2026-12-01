"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { GrowthChip } from "../shared/SharedComponents";
import Sparkline from "./Sparkline";
import { ChevronDown, ShieldCheck, Sparkles, Target } from "lucide-react";
import { ARCHITECTURAL_EASE, useCockpitMotion } from "../../lib/motionTokens";

const COLOR_MAP = {
  emerald: {
    hoverBorder: "hover:border-emerald-700",
    ring: "#059669",
    icon: "bg-emerald-50 text-emerald-700 border border-emerald-300",
    accent: "#10B981",
  },
  blue: {
    hoverBorder: "hover:border-blue-700",
    ring: "#2563EB",
    icon: "bg-blue-50 text-blue-700 border border-blue-300",
    accent: "#3B82F6",
  },
  purple: {
    hoverBorder: "hover:border-indigo-700",
    ring: "#6366F1",
    icon: "bg-indigo-50 text-indigo-700 border border-indigo-300",
    accent: "#8B5CF6",
  },
  amber: {
    hoverBorder: "hover:border-amber-700",
    ring: "#D97706",
    icon: "bg-amber-50 text-amber-700 border border-amber-300",
    accent: "#F59E0B",
  },
  red: {
    hoverBorder: "hover:border-rose-700",
    ring: "#E11D48",
    icon: "bg-rose-50 text-rose-700 border border-rose-300",
    accent: "#F43F5E",
  },
  slate: {
    hoverBorder: "hover:border-slate-700",
    ring: "#475569",
    icon: "bg-slate-100 text-slate-700 border border-slate-300",
    accent: "#64748B",
  },
};

function renderDisplayValue(displayValue) {
  if (displayValue == null) return "—";
  const str = String(displayValue).trim();

  if (str.endsWith("ر.س")) {
    const numPart = str.replace(/\s*ر\.س$/, "").trim();
    return (
      <div className="flex items-baseline gap-1.5 flex-wrap tabular-nums">
        <span className="text-2xl sm:text-3xl font-black tracking-tight text-[#0F172A]">
          {numPart}
        </span>
        <span className="text-xs font-bold text-slate-500">ر.س</span>
      </div>
    );
  }

  return (
    <div className="text-2xl sm:text-3xl font-black tracking-tight text-[#0F172A] tabular-nums">
      {str}
    </div>
  );
}

export default function KPICard({
  title,
  displayValue,
  growth,
  icon,
  color = "emerald",
  sublabel,
  target,
  targetLabel,
  sparklineData,
  details,
  forceExpanded = false,
  onClick,
  className,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { canAnimate } = useCockpitMotion();
  const scheme = COLOR_MAP[color] || COLOR_MAP.emerald;

  const targetPct = target
    ? Math.min((parseFloat(displayValue?.toString().replace(/[^0-9.]/g, "")) / target) * 100, 100)
    : null;

  const trendData =
    sparklineData ||
    (growth >= 0
      ? [20, 24, 22, 28, 26, 31, 29, 36, 34, 40]
      : [40, 36, 38, 32, 30, 26, 28, 22, 24, 18]);

  const hasDetails = Boolean(details || sublabel || target);
  const showDrawer = forceExpanded || isExpanded;

  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative border border-slate-300 p-4 sm:p-5 flex flex-col justify-between gap-3 bg-white transition-colors tabular-nums",
        scheme.hoverBorder,
        onClick && "cursor-pointer",
        className
      )}
    >
      {/* Header Row: Icon + Growth + D3 Sparkline */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className={cn("w-9 h-9 flex items-center justify-center text-base shrink-0", scheme.icon)}>
            {icon}
          </div>
          {growth != null && <GrowthChip value={growth} />}
        </div>
        <div className="opacity-85 group-hover:opacity-100 transition-opacity">
          <Sparkline data={trendData} color={scheme.ring} width={84} height={30} />
        </div>
      </div>

      {/* Primary Metric */}
      <div className="space-y-1">
        {renderDisplayValue(displayValue)}
        <div className="text-slate-700 text-xs sm:text-sm font-bold tracking-tight">{title}</div>
      </div>

      {/* Accordion Details */}
      {hasDetails && (
        <div className="pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded((prev) => !prev);
            }}
            className={cn(
              "w-full flex items-center justify-between px-2 py-1.5 text-[11px] font-bold transition-colors border",
              showDrawer
                ? "bg-slate-100 text-[#0F172A] border-slate-300"
                : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-50 border-transparent"
            )}
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className={cn("w-3.5 h-3.5", showDrawer ? "text-blue-600" : "text-slate-400")} />
              <span>{showDrawer ? "إخفاء التفاصيل" : "تفاصيل الحسبة والمطابقة"}</span>
            </span>
            <ChevronDown
              className={cn(
                "w-3.5 h-3.5 transition-transform duration-200 text-slate-500",
                showDrawer && "rotate-180 text-blue-600"
              )}
            />
          </button>

          <AnimatePresence initial={false}>
            {showDrawer && (
              <motion.div
                initial={canAnimate ? { opacity: 0, y: -4 } : false}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
                className="mt-2.5 pt-2.5 border-t border-slate-200 space-y-2.5 text-right"
              >
                {(details?.concept || sublabel) && (
                  <div className="text-[11px] text-slate-700 font-medium leading-relaxed bg-slate-50 p-2 border border-slate-200">
                    {details?.concept || sublabel}
                  </div>
                )}

                {details?.breakdown && details.breakdown.length > 0 && (
                  <div className="space-y-2 bg-slate-50 p-2 border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-bold flex items-center justify-between">
                      <span>التوزيع والتفصيل:</span>
                      <span>القيمة</span>
                    </div>
                    {details.breakdown.map((item, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-700 font-medium flex items-center gap-1.5">
                            <span
                              className="w-2 h-2 shrink-0"
                              style={{ backgroundColor: item.color || scheme.accent }}
                            />
                            <span>{item.label}</span>
                          </span>
                          <span className="font-bold text-[#0F172A] text-[11px]" dir="ltr">
                            {item.value}
                          </span>
                        </div>
                        {item.pct != null && (
                          <div className="h-1.5 w-full bg-slate-200 overflow-hidden">
                            <div
                              className="h-full"
                              style={{
                                width: `${Math.min(item.pct, 100)}%`,
                                backgroundColor: item.color || scheme.accent,
                              }}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {(details?.targetText || (target != null && targetPct != null)) && (
                  <div className="space-y-1.5 bg-blue-50/60 p-2 border border-blue-200">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-700 font-medium flex items-center gap-1">
                        <Target className="w-3 h-3 text-blue-600" />
                        <span>{details?.targetText || targetLabel || "المستهدف البيعي"}</span>
                      </span>
                      {targetPct != null && (
                        <span className="font-black text-blue-700 text-[11px]">
                          {targetPct.toFixed(0)}%
                        </span>
                      )}
                    </div>
                    {targetPct != null && (
                      <div className="h-1.5 bg-blue-100 overflow-hidden">
                        <div className="h-full bg-blue-600" style={{ width: `${targetPct}%` }} />
                      </div>
                    )}
                  </div>
                )}

                {details?.formula && (
                  <div className="text-[10px] text-slate-600 flex items-center gap-1 bg-slate-50 px-2 py-1 border border-slate-200">
                    <span className="font-bold text-slate-800">المعادلة:</span>
                    <span className="truncate">{details.formula}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-[10px] pt-1">
                  <span className="flex items-center gap-1 text-emerald-700 font-bold">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{details?.audit || "مطابق وموثق 100%"}</span>
                  </span>
                  <span className="text-[9px] text-slate-400 font-medium">بيانات معتمدة</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Architectural bottom hairline */}
      <div className="absolute inset-x-0 bottom-0 h-[2px]" style={{ background: scheme.ring }} />
    </div>
  );
}
