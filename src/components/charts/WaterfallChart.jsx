"use client";

import React, { useMemo, useState } from "react";
import { useCurrentPeriod } from "../../context/BIPeriodContext";
import { useBITheme } from "../../context/BIThemeContext";
import { MOCK_FINANCIALS } from "../../data/mockData";
import VizzuCanvas from "./VizzuCanvas";

export default function WaterfallChart({ height = 330, periodId: propPeriodId }) {
  const { periodId: ctxPeriodId } = useCurrentPeriod();
  const { theme } = useBITheme();
  const currentPeriodId = propPeriodId || ctxPeriodId || "p-2026-11";
  const fin = MOCK_FINANCIALS[currentPeriodId] || MOCK_FINANCIALS["p-2026-11"];
  const [viewMode, setViewMode] = useState("amounts"); // 'amounts' | 'share'

  const netRev = Math.round(fin.totalRevenue || 0);
  const cogs = Math.round(fin.cogs || 0);
  const gross = Math.round(fin.grossProfit || 0);
  const opex = Math.round(fin.totalOpex || 0);
  const netProfit = Math.round(fin.netProfit || 0);

  const cogsPct = netRev > 0 ? Number(((cogs / netRev) * 100).toFixed(2)) : 0;
  const grossPct = Number(fin.grossMarginPct || 0);
  const opexPct = netRev > 0 ? Number(((opex / netRev) * 100).toFixed(2)) : 0;
  const netPct = Number(fin.netProfitMarginPct || 0);

  const vizzuSpec = useMemo(() => {
    const records =
      viewMode === "amounts"
        ? [
            ["صافي المبيعات", "مبلغ (ر.س)", netRev],
            ["تكلفة البضاعة", "مبلغ (ر.س)", cogs],
            ["مجمل الربح", "مبلغ (ر.س)", gross],
            ["المصاريف التشغيلية", "مبلغ (ر.س)", opex],
            ["صافي الربح", "مبلغ (ر.س)", netProfit],
          ]
        : [
            ["تكلفة البضاعة", "نسبة %", cogsPct],
            ["المصاريف التشغيلية", "نسبة %", opexPct],
            ["صافي الربح", "نسبة %", netPct],
          ];

    return {
      data: {
        series: [
          { name: "البند", type: "dimension" },
          { name: "المقياس", type: "dimension" },
          { name: "القيمة", type: "measure" },
        ],
        records,
      },
      config: {
        title:
          viewMode === "amounts"
            ? "تحليل شلال الإيرادات والأرباح (ر.س)"
            : `توزيع هيكل الصافي (تكلفة ${cogsPct}% · تشغيل ${opexPct}% · ربح ${netPct}%)`,
        channels:
          viewMode === "amounts"
            ? {
                x: { set: ["البند"] },
                y: { set: ["القيمة"] },
                color: { set: ["البند"] },
                label: { set: ["القيمة"] },
              }
            : {
                x: { set: ["القيمة"], align: "stretch" },
                y: { set: ["المقياس"] },
                color: { set: ["البند"] },
                label: { set: ["القيمة"] },
              },
        geometry: "rectangle",
        legend: "color",
      },
      style: {
        backgroundColor: theme.isDark ? "#0A0D14" : "#FFFFFF",
        fontFamily: "Cairo, sans-serif",
        plot: {
          marker: {
            colorPalette:
              viewMode === "amounts"
                ? theme.isDark
                  ? "#3B82F6 #EF4444 #38BDF8 #F59E0B #10B981"
                  : "#0F172A #DC2626 #0284C7 #D97706 #10B981"
                : "#EF4444 #F59E0B #10B981",
            rectangleSpacing: 0.22,
            label: {
              fontSize: 11,
              fontWeight: "bold",
              color: theme.isDark ? "#EDEDED" : "#0F172A",
            },
          },
          xAxis: { label: { color: theme.isDark ? "#CBD5E1" : "#0F172A", fontSize: 11, fontWeight: "bold" } },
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
        title: { color: theme.isDark ? "#FFFFFF" : "#0F172A", fontSize: 13, fontWeight: "bold" },
      },
    };
  }, [viewMode, netRev, cogs, gross, opex, netProfit, cogsPct, opexPct, netPct, theme.isDark]);

  return (
    <div className="space-y-3" dir="rtl">
      <div className={`flex flex-wrap items-center justify-between gap-2 border-b pb-2.5 ${theme.dividerClass}`}>
        <div className={`flex items-center gap-3 text-xs font-bold tabular-nums ${theme.mutedText}`}>
          <span>صافي: {netRev.toLocaleString("en-US")} ر.س</span>
          <span className={theme.faintText}>|</span>
          <span className="text-emerald-500">مجمل الربح: {grossPct.toFixed(2)}%</span>
          <span className={theme.faintText}>|</span>
          <span className="text-sky-500">صافي الربح: {netPct.toFixed(2)}%</span>
        </div>

        <div className={`inline-flex border p-0.5 ${theme.subSurfaceClass}`}>
          <button
            type="button"
            onClick={() => setViewMode("amounts")}
            className={`px-2.5 py-1 text-xs font-bold transition-colors ${
              viewMode === "amounts" ? theme.activeTabBg : theme.inactiveTabText
            }`}
          >
            القيم (ر.س)
          </button>
          <button
            type="button"
            onClick={() => setViewMode("share")}
            className={`px-2.5 py-1 text-xs font-bold transition-colors ${
              viewMode === "share" ? theme.activeTabBg : theme.inactiveTabText
            }`}
          >
            نسب الصافي (%)
          </button>
        </div>
      </div>

      <VizzuCanvas
        data={vizzuSpec.data}
        config={vizzuSpec.config}
        style={vizzuSpec.style}
        height={height}
        duration={0.45}
      />
    </div>
  );
}
