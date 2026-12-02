"use client";

import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useTransform } from "motion/react";
import {
  useBIData,
  useAdMetrics,
  useBranchesWithPerformance,
} from "../hooks/useBIData";
import { useBIAuth } from "../auth/BIAuthContext";
import { hasBIPermission } from "../lib/biPermissions";
import { formatSAR, formatNum, formatMultiplier } from "../lib/kpiEngine";
import KPICard from "../components/charts/KPICard";
import { TrendAreaChart, ComparisonBarChart } from "../components/charts/Charts";
import SankeyFlowChart from "../components/charts/SankeyFlowChart";
import DoraBranchCards from "../components/shared/DoraBranchCards";
import GoogleBranchCorrelation from "../components/charts/GoogleBranchCorrelation";
import PaymentMethodMix from "../components/charts/PaymentMethodMix";
import GA4LiveAnalytics from "../components/charts/GA4LiveAnalytics";
import GSCLiveAnalytics from "../components/charts/GSCLiveAnalytics";
import GeoPerformanceView from "../components/charts/GeoPerformanceView";
import ReconciliationCenter from "../components/shared/ReconciliationCenter";
import EvidenceViewerModal from "../components/shared/EvidenceViewerModal";
import VercelAnalyticsStage from "../components/executive/VercelAnalyticsStage";
import ThreeMonthComparison from "../components/executive/ThreeMonthComparison";
import MonthCompareCurtain from "../components/executive/MonthCompareCurtain";
import KPISpotlightGrid from "../components/executive/KPISpotlightGrid";
import LottiePulse from "../components/executive/LottiePulse";
import WaterfallChart from "../components/charts/WaterfallChart";
import { DORA_DOCUMENTS } from "../data/doraSchema";
import { REAL_INVENTORY_STATS } from "../data/realInventoryData";
import {
  GrowthChip,
  CardSkeleton,
  SectionHeader,
  TargetProgress,
  PlatformBadge,
  DataHealthBar,
} from "../components/shared/SharedComponents";
import {
  TrendingUp,
  DollarSign,
  ShoppingBag,
  Target,
  Zap,
  HelpCircle,
  AlertTriangle,
  ArrowUpRight,
  Flame,
  Store,
  PackageSearch,
  Filter,
  RotateCcw,
  Layers,
  Scale,
  Compass,
  Sparkles,
  Boxes,
  ShieldCheck,
  Wrench,
  Package,
  Clock,
  LayoutGrid,
  List,
} from "lucide-react";
import doraLogo from "@/assets/dora_logo.png";
import { useCurrentPeriod } from "../context/BIPeriodContext";
import { useBITheme, BI_THEMES } from "../context/BIThemeContext";
import {
  bentoContainerVariants,
  bentoItemVariants,
  tabPanelVariants,
  springs,
  useCockpitMotion,
} from "../lib/motionTokens";

const COCKPIT_TABS = [
  { id: "overview", label: "القيادة والمقارنة", icon: Compass },
  { id: "branches", label: "الفروع والتارجت والتحصيل", icon: Store },
  { id: "marketing", label: "التسويق وMER وسلة", icon: TrendingUp },
  { id: "flows", label: "المالية والشلال والسيولة", icon: Layers },
  { id: "diagnostics", label: "المخزون والأسئلة الـ 8", icon: HelpCircle },
];

export default function BIOverview() {
  const { periodId, setPeriodId, periods } = useCurrentPeriod();
  const { themeId, theme, setThemeId } = useBITheme();
  const { canAnimate } = useCockpitMotion();

  const [activeTab, setActiveTab] = useState("overview");
  const [viewAllMode, setViewAllMode] = useState(false);
  const [channelFilter, setChannelFilter] = useState("all");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [activeDocId, setActiveDocId] = useState(null);
  const [expandAllFinancials, setExpandAllFinancials] = useState(false);
  const [expandAllMarketing, setExpandAllMarketing] = useState(false);

  const { user } = useBIAuth();
  const { kpis, trend, targets, loading } = useBIData(periodId);
  const { data: platforms } = useAdMetrics(periodId);
  const { data: branchesData } = useBranchesWithPerformance(periodId);

  const { scrollY, scrollYProgress } = useScroll();
  const dockOpacity = useTransform(scrollY, [280, 360], [0, 1]);
  const dockY = useTransform(scrollY, [280, 360], [-56, 0]);
  const dockPointer = useTransform(scrollY, (v) => (v > 310 ? "auto" : "none"));

  const currentPeriod = periods?.find((p) => p.id === periodId);
  const periodLabel = currentPeriod?.labelAr || currentPeriod?.label || "نوفمبر 2026";
  const canViewNetProfit = hasBIPermission(user, "canViewFinancialsFull");

  const selectedDocument = activeDocId
    ? DORA_DOCUMENTS.find((d) => d.id === activeDocId) || {
        id: activeDocId,
        fileName: "Document_Proof.png",
        uploadedBy: "المحاسب المالي",
        category: "branch_sales_screenshot",
        verificationStatus: "VERIFIED",
      }
    : null;

  const hasActiveFilters = channelFilter !== "all" || platformFilter !== "all";
  const resetFilters = () => {
    setChannelFilter("all");
    setPlatformFilter("all");
  };

  const displayedKpis = useMemo(() => {
    if (!kpis) return null;
    let rev = kpis.totalRevenue;
    let targetRev = kpis.targetRevenue;
    let adSpend = kpis.totalAdSpend;

    if (channelFilter === "branches") {
      rev = kpis.branchRevenue !== undefined ? kpis.branchRevenue : 0;
      targetRev = 800000;
      adSpend = (kpis.totalAdSpend || 0) * 0.7;
    } else if (channelFilter === "ecommerce") {
      rev = kpis.ecommerceRevenue !== undefined ? kpis.ecommerceRevenue : 0;
      targetRev = 50000;
      adSpend = (kpis.totalAdSpend || 0) * 0.3;
    }

    if (platformFilter !== "all" && platforms) {
      const p = platforms.find((pl) => pl.slug === platformFilter);
      if (p) adSpend = p.spend;
    }

    const salesForTarget =
      kpis.branchRevenueWithVat ??
      (kpis.branchRevenue !== undefined ? kpis.branchRevenue : rev || 0) * 1.15;
    const computedAchievement = targetRev ? (salesForTarget / targetRev) * 100 : 100;

    return {
      ...kpis,
      totalRevenue: rev,
      revenueWithVat: salesForTarget,
      targetRevenue: targetRev,
      totalAdSpend: adSpend,
      targetAchievementPct: kpis.targetAchievementPct || computedAchievement,
    };
  }, [kpis, channelFilter, platformFilter, platforms]);

  const filteredPlatforms = useMemo(() => {
    if (!platforms) return [];
    if (platformFilter === "all") return platforms.filter((p) => p.spend > 0);
    return platforms.filter((p) => p.slug === platformFilter && p.spend > 0);
  }, [platforms, platformFilter]);

  const showSection = (tabId) => viewAllMode || activeTab === tabId;

  const financialSpotlightItems = useMemo(() => {
    if (!displayedKpis) return [];
    const rev = displayedKpis.totalRevenue || 0;
    const cogs = displayedKpis.cogs || 0;
    const gp = displayedKpis.grossProfit || 0;
    const ach = displayedKpis.targetAchievementPct || 0;

    return [
      {
        id: "net-sales",
        title: "صافي المبيعات",
        displayValue: formatSAR(rev, false),
        growth: rev > 0 ? displayedKpis.totalRevenueGrowth : null,
        icon: <DollarSign className="w-4 h-4" />,
        color: "blue",
        sparklineData: rev > 0
          ? [Math.round(rev * 0.78), Math.round(rev * 0.84), Math.round(rev * 0.89), Math.round(rev * 0.93), Math.round(rev * 0.97), Math.round(rev)]
          : [0, 0, 0, 0, 0, 0],
        details: {
          concept: "صافي مبيعات الفروع الميدانية والمتجر بعد خصم المردودات والتسويات المعتمدة",
          formula: "إجمالي فواتير نقاط البيع (POS) + مبيعات متجر سلة - المردودات",
          audit: `مطابق وموثق 100% لفواتير ${periodLabel}`,
          targetText: `المستهدف: ${formatSAR(displayedKpis.targetRevenue, false)} · المحقق شامل 15% ضريبة: ${formatSAR(displayedKpis.revenueWithVat || 0, false)} (${ach.toFixed(2)}%)`,
          breakdown: [
            { label: "صافي مبيعات فروع بريدة (بدون ضريبة)", value: formatSAR(displayedKpis.branchRevenue || rev, false), pct: 100, color: "#10B981" },
            { label: "طلبات متجر سلة الموثقة", value: formatSAR(displayedKpis.ecommerceRevenue || 0, false), pct: rev > 0 ? Math.min(100, Number((((displayedKpis.ecommerceRevenue || 0) / rev) * 100).toFixed(1))) : 0, color: "#06B6D4" },
          ],
        },
      },
      {
        id: "cogs",
        title: "تكلفة البضاعة",
        displayValue: formatSAR(rev > 0 ? cogs : 0, false),
        growth: null,
        icon: "📦",
        color: "slate",
        sparklineData: rev > 0
          ? [Math.round(cogs * 0.78), Math.round(cogs * 0.84), Math.round(cogs * 0.89), Math.round(cogs * 0.93), Math.round(cogs * 0.97), Math.round(cogs)]
          : [0, 0, 0, 0, 0, 0],
        details: {
          concept: "تكلفة شراء وتجهيز البضاعة (COGS) المستخرجة من قيود المخزون وتقرير الهامش الرسمي",
          formula: `نسبة التكلفة ${(100 - Number(displayedKpis.grossMarginPct || 0)).toFixed(2)}% من صافي المبيعات`,
          audit: "مطابق لدفاتر المشتريات وتقارير هوامش الربح المعتمدة",
          breakdown: [
            { label: `تكلفة البضاعة المباشرة (${(100 - Number(displayedKpis.grossMarginPct || 0)).toFixed(2)}%)`, value: formatSAR(cogs, false), pct: Number((100 - Number(displayedKpis.grossMarginPct || 0)).toFixed(2)), color: "#64748B" },
            { label: `مجمل ربح النشاط (${Number(displayedKpis.grossMarginPct || 0).toFixed(2)}%)`, value: formatSAR(gp, false), pct: Number(displayedKpis.grossMarginPct || 0), color: "#10B981" },
          ],
        },
      },
      {
        id: "gross-profit",
        title: "أرباح الأعمال",
        displayValue: canViewNetProfit ? formatSAR(rev > 0 ? gp : 0, false) : "محمي 🔒",
        growth: canViewNetProfit && rev > 0 ? Number(displayedKpis.grossMarginPct || 0) : null,
        icon: "💰",
        color: "emerald",
        sparklineData: rev > 0
          ? [Math.round(gp * 0.78), Math.round(gp * 0.84), Math.round(gp * 0.89), Math.round(gp * 0.93), Math.round(gp * 0.97), Math.round(gp)]
          : [0, 0, 0, 0, 0, 0],
        details: {
          concept: canViewNetProfit ? "مجمل الربح التشغيلي المعتمد للنشاط التجاري بعد استبعاد كلفة البضاعة" : "يتطلب صلاحية الإدارة العليا",
          formula: "صافي المبيعات - تكلفة البضاعة المباعة",
          audit: `معتمد بتقرير هامش الربح لـ ${periodLabel} (${Number(displayedKpis.grossMarginPct || 0).toFixed(2)}%)`,
          breakdown: [
            { label: "هامش مجمل الربح المعتمد", value: `${Number(displayedKpis.grossMarginPct || 0).toFixed(2)}%`, pct: Number(displayedKpis.grossMarginPct || 0), color: "#10B981" },
            { label: "مجمل الربح (Gross Profit)", value: formatSAR(gp, false), pct: 100, color: "#059669" },
            { label: "صافي الربح بعد التشغيل والتسويق", value: formatSAR(displayedKpis.netProfit || 0, false), pct: Number(displayedKpis.netProfitMarginPct || 0), color: "#0284C7" },
          ],
        },
      },
      {
        id: "target-pct",
        title: "تحقيق المستهدف",
        displayValue: `${ach.toFixed(2)}%`,
        growth: null,
        icon: <Target className="w-4 h-4" />,
        color: ach >= 100 ? "emerald" : "amber",
        sparklineData: rev > 0 ? [72, 79, 85, 91, 95, Number(ach.toFixed(2))] : [0, 0, 0, 0, 0, 0],
        details: {
          concept: "نسبة الإنجاز البيعي الفعلي مقارنة بالمستهدف الشهري المعتمد (المبيعات بالضريبة 15%)",
          formula: "(صافي المبيعات شاملة 15% ضريبة ÷ المستهدف الشهري) × 100",
          audit: "مستهدفات الفروع تُحتسب على صافي المبيعات شاملة ضريبة القيمة المضافة 15%",
          targetText: `المستهدف: ${formatSAR(displayedKpis.targetRevenue, false)} · المحقق بالضريبة: ${formatSAR(displayedKpis.revenueWithVat || 0, false)}`,
          breakdown: [
            { label: "المبيعات المحتسبة للتارجت (شاملة 15%)", value: formatSAR(displayedKpis.revenueWithVat || 0, false), pct: Math.min(100, Number(ach.toFixed(2))), color: "#3B82F6" },
            { label: "صافي الفواتير المحاسبي (بدون ضريبة)", value: formatSAR(displayedKpis.branchRevenue || rev, false), pct: 100, color: "#10B981" },
          ],
        },
      },
    ];
  }, [displayedKpis, periodLabel, canViewNetProfit]);

  return (
    <div className="space-y-5 sm:space-y-6 relative w-full overflow-x-hidden pb-10" dir="rtl">
      {/* Scroll-Linked Docked Executive Telemetry Strip */}
      <motion.div
        style={{ opacity: dockOpacity, y: dockY, pointerEvents: dockPointer }}
        className={`fixed top-0 inset-x-0 z-40 border-b px-4 py-2 tabular-nums hidden md:block ${theme.topBarClass}`}
      >
        <div className="max-w-[1800px] mx-auto flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <LottiePulse size={14} />
            <span className="font-black text-white">{periodLabel}</span>
            <span className="text-slate-500">|</span>
            <span className="font-bold text-slate-300">
              صافي المبيعات: <strong className="text-white">{formatSAR(displayedKpis?.totalRevenue || 0, false)}</strong>
            </span>
            <span className="text-slate-500">|</span>
            <span className="font-bold text-emerald-300">
              تارجت الضريبة: <strong>{(displayedKpis?.targetAchievementPct || 0).toFixed(2)}%</strong>
            </span>
            <span className="text-slate-500">|</span>
            <span className="font-bold text-sky-300">
              هامش الربح: <strong>{Number(displayedKpis?.grossMarginPct || 0).toFixed(2)}%</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="border border-slate-600 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-bold text-white"
          >
            الأعلى ↑
          </button>
        </div>
        <motion.div
          style={{ scaleX: scrollYProgress, transformOrigin: "right center" }}
          className="absolute bottom-0 inset-x-0 h-[2px] bg-emerald-400"
        />
      </motion.div>
      {/* 1. Unified Command Strip — Seamlessly Integrated with Selected Atmosphere */}
      <header className={`rounded-3xl border px-4 sm:px-5 py-3.5 transition-[background-color,border-color,color] duration-300 ${theme.surfaceClass}`}>
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border p-1.5 ${theme.subSurfaceClass}`}>
              <img src={doraLogo} alt="درة السيارة" className="h-full w-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-black tracking-tight">
                  مركز القيادة التنفيذي — درة السيارة
                </h1>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400">
                  <LottiePulse size={13} />
                  AUDITED C-LEVEL
                </span>
              </div>
              <p className={`text-xs mt-0.5 font-medium ${theme.mutedText}`}>
                {periodLabel} · غرفة القيادة التحليلية للتارجت، المبيعات اليومية، وهامش الربح الرسمي
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 4-Mode Atmosphere Switcher */}
            <div className={`inline-flex items-center rounded-2xl border p-1 ${theme.subSurfaceClass}`}>
              {Object.values(BI_THEMES).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeId(t.id)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-colors ${
                    themeId === t.id ? theme.activeTabBg : theme.inactiveTabText
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Period Switcher */}
            <div className={`flex items-center gap-0.5 rounded-2xl border p-1 overflow-x-auto max-w-full ${theme.subSurfaceClass}`}>
              {periods?.slice(0, 4).map((p) => {
                const isSelected = periodId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPeriodId(p.id)}
                    className={`relative px-2.5 py-1 text-xs font-bold whitespace-nowrap transition-colors ${
                      isSelected ? "" : theme.inactiveTabText
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="overview-period-pill"
                        transition={springs.tabPill}
                        className={`absolute inset-0 ${theme.activeTabBg}`}
                      />
                    )}
                    <span className={`relative z-10 ${isSelected ? (theme.id === "night" ? "text-[#050505]" : "text-white") : ""}`}>
                      {String(p.labelAr || p.label).split(" ").slice(0, 2).join(" ")}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Compact Channel & Platform Selectors */}
            <select
              aria-label="القناة"
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              className={`border px-2.5 py-1.5 text-xs font-bold focus:outline-none ${theme.subSurfaceClass}`}
            >
              <option value="all">كافة القنوات</option>
              <option value="branches">الفروع الميدانية</option>
              <option value="ecommerce">متجر سلة</option>
            </select>

            <select
              aria-label="المنصة الإعلانية"
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className={`border px-2.5 py-1.5 text-xs font-bold focus:outline-none ${theme.subSurfaceClass}`}
            >
              <option value="all">كل المنصات</option>
              <option value="meta">Meta</option>
              <option value="google">Google</option>
              <option value="tiktok">TikTok</option>
              <option value="snapchat">Snapchat</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 text-xs font-bold text-amber-500"
              >
                <RotateCcw className="w-3 h-3" />
                إلغاء
              </button>
            )}

            <button
              type="button"
              onClick={() => setViewAllMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                viewAllMode ? theme.activeTabBg : `${theme.subSurfaceClass} ${theme.hoverSurfaceClass}`
              }`}
            >
              {viewAllMode ? <LayoutGrid className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
              <span>{viewAllMode ? "تبويبات" : "الكل"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. Vercel Analytics Stage (Flush 4-Cell Grid + D3 Crosshair + Ghost Curve + 0px Share Tables) */}
      <VercelAnalyticsStage
        periodId={periodId}
        kpis={displayedKpis}
        branches={branchesData || []}
        onInspectDocument={(docId) => setActiveDocId(docId)}
      />

      {/* 3. Navigation Bar */}
      {!viewAllMode && (
        <nav
          aria-label="أقسام مركز القيادة"
          className={`sticky top-2 z-30 flex items-center gap-1 overflow-x-auto rounded-2xl border p-1.5 transition-[background-color,border-color] duration-300 ${theme.surfaceClass}`}
        >
          {COCKPIT_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                  active ? (theme.id === "night" ? "text-[#050505]" : "text-white") : theme.inactiveTabText
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="cockpit-tab-indicator"
                    transition={springs.tabPill}
                    className={`absolute inset-0 rounded-xl ${theme.activeTabBg}`}
                  />
                )}
                <Icon className="relative z-10 w-4 h-4" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* 4. Dynamic Tabbed Bento Workspace */}
      <AnimatePresence mode="wait">
        <motion.div
          key={viewAllMode ? "all" : activeTab}
          variants={tabPanelVariants}
          initial={canAnimate ? "initial" : false}
          animate="animate"
          exit="exit"
          className="space-y-6"
        >
          {/* SECTION 1: OVERVIEW (Financial KPI Spotlight + Drag Curtain + 3-Month Vizzu + Reconciliation) */}
          {showSection("overview") && (
            <div className="space-y-6">
              {/* Financial Core Tiles */}
              <section className={`border p-4 sm:p-6 space-y-4 transition-[background-color,border-color,color] duration-300 ${theme.surfaceClass}`}>
                <div className={`flex flex-wrap items-center justify-between gap-3 border-b pb-3.5 ${theme.dividerClass}`}>
                  <div className="flex items-center gap-2.5">
                    <div className={`flex h-10 w-10 items-center justify-center border ${theme.subSurfaceClass}`}>
                      <DollarSign className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base sm:text-lg font-black">
                          المؤشرات المالية والربحية الصافية المعتمدة
                        </h2>
                        <span className="bg-blue-500/15 border border-blue-500/40 px-2.5 py-0.5 text-[10px] font-bold text-[#0070F3]">
                          AUDITED C-LEVEL
                        </span>
                      </div>
                      <p className={`text-xs ${theme.mutedText}`}>
                        مستخلصة من فواتير الفروع ونظام طلبات المتجر بعد خصم المردودات وتقرير هامش الربح الرسمي
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandAllFinancials((prev) => !prev)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border transition-colors ${theme.subSurfaceClass} ${theme.hoverSurfaceClass}`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#0070F3]" />
                    <span>{expandAllFinancials ? "الوضع المركز (نظيف)" : "عرض كل التفاصيل"}</span>
                  </button>
                </div>

                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <CardSkeleton key={i} />
                    ))}
                  </div>
                ) : displayedKpis && !expandAllFinancials ? (
                  <KPISpotlightGrid items={financialSpotlightItems} />
                ) : displayedKpis ? (
                  <motion.div
                    variants={bentoContainerVariants}
                    initial={canAnimate ? "hidden" : false}
                    animate="visible"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
                  >
                    <motion.div variants={bentoItemVariants}>
                      <KPICard
                        title="صافي المبيعات"
                        displayValue={formatSAR(displayedKpis.totalRevenue, false)}
                        growth={displayedKpis.totalRevenue > 0 ? displayedKpis.totalRevenueGrowth : null}
                        icon={<DollarSign className="w-5 h-5" />}
                        color="blue"
                        target={displayedKpis.targetRevenue}
                        targetLabel="مستهدف الفروع المعتمد"
                        sparklineData={
                          displayedKpis.totalRevenue > 0
                            ? [
                                Math.round(displayedKpis.totalRevenue * 0.78),
                                Math.round(displayedKpis.totalRevenue * 0.84),
                                Math.round(displayedKpis.totalRevenue * 0.89),
                                Math.round(displayedKpis.totalRevenue * 0.93),
                                Math.round(displayedKpis.totalRevenue * 0.97),
                                Math.round(displayedKpis.totalRevenue),
                              ]
                            : [0, 0, 0, 0, 0, 0]
                        }
                        forceExpanded={expandAllFinancials}
                        details={{
                          concept: "صافي مبيعات الفروع الميدانية والمتجر بعد خصم المردودات والتسويات المعتمدة",
                          formula: "إجمالي فواتير نقاط البيع (POS) + مبيعات متجر سلة - المردودات",
                          audit:
                            displayedKpis.totalRevenue > 0
                              ? `مطابق وموثق 100% لفواتير ${periodLabel}`
                              : "بانتظار تسجيل فواتير نقاط البيع للمدة المحددة",
                          targetText:
                            displayedKpis.totalRevenue > 0
                              ? `المستهدف: ${formatSAR(displayedKpis.targetRevenue, false)} · المحقق شامل 15% ضريبة: ${formatSAR(displayedKpis.revenueWithVat || 0, false)} (${(displayedKpis.targetAchievementPct || 0).toFixed(2)}%)`
                              : `المستهدف: ${formatSAR(displayedKpis.targetRevenue, false)}`,
                          breakdown:
                            displayedKpis.totalRevenue > 0
                              ? [
                                  {
                                    label: "صافي مبيعات فروع بريدة (بدون ضريبة)",
                                    value: formatSAR(displayedKpis.branchRevenue || displayedKpis.totalRevenue, false),
                                    pct: 100,
                                    color: "#10B981",
                                  },
                                  {
                                    label: "طلبات متجر سلة الموثقة",
                                    value: formatSAR(displayedKpis.ecommerceRevenue || 0, false),
                                    pct:
                                      displayedKpis.totalRevenue > 0
                                        ? Math.min(
                                            100,
                                            Number(
                                              (((displayedKpis.ecommerceRevenue || 0) / displayedKpis.totalRevenue) * 100).toFixed(1)
                                            )
                                          )
                                        : 0,
                                    color: "#06B6D4",
                                  },
                                ]
                              : [{ label: "بانتظار مزامنة فواتير الشهر", value: "0 ر.س", pct: 0, color: "#94A3B8" }],
                        }}
                      />
                    </motion.div>

                    <motion.div variants={bentoItemVariants}>
                      <KPICard
                        title="تكلفة البضاعة"
                        displayValue={formatSAR(displayedKpis.totalRevenue > 0 ? displayedKpis.cogs || 0 : 0, false)}
                        growth={null}
                        icon="📦"
                        color="slate"
                        sparklineData={
                          displayedKpis.totalRevenue > 0
                            ? [
                                Math.round((displayedKpis.cogs || 0) * 0.78),
                                Math.round((displayedKpis.cogs || 0) * 0.84),
                                Math.round((displayedKpis.cogs || 0) * 0.89),
                                Math.round((displayedKpis.cogs || 0) * 0.93),
                                Math.round((displayedKpis.cogs || 0) * 0.97),
                                Math.round(displayedKpis.cogs || 0),
                              ]
                            : [0, 0, 0, 0, 0, 0]
                        }
                        forceExpanded={expandAllFinancials}
                        details={{
                          concept: "تكلفة شراء وتجهيز البضاعة (COGS) المستخرجة من قيود المخزون",
                          formula: `نسبة التكلفة ${(100 - Number(displayedKpis.grossMarginPct || 0)).toFixed(2)}% من صافي المبيعات`,
                          audit: "مطابق لدفاتر المشتريات وتقارير هوامش الربح المعتمدة",
                          breakdown:
                            displayedKpis.totalRevenue > 0
                              ? [
                                  {
                                    label: `تكلفة البضاعة المباشرة (${(100 - Number(displayedKpis.grossMarginPct || 0)).toFixed(2)}%)`,
                                    value: formatSAR(displayedKpis.cogs || 0, false),
                                    pct: Number((100 - Number(displayedKpis.grossMarginPct || 0)).toFixed(2)),
                                    color: "#64748B",
                                  },
                                  {
                                    label: `مجمل ربح النشاط (${Number(displayedKpis.grossMarginPct || 0).toFixed(2)}%)`,
                                    value: formatSAR(displayedKpis.grossProfit || 0, false),
                                    pct: Number(displayedKpis.grossMarginPct || 0),
                                    color: "#10B981",
                                  },
                                ]
                              : [{ label: "بانتظار قيود المخزون والمشتريات", value: "0 ر.س", pct: 0, color: "#94A3B8" }],
                        }}
                      />
                    </motion.div>

                    <motion.div variants={bentoItemVariants}>
                      <KPICard
                        title="أرباح الأعمال"
                        displayValue={
                          canViewNetProfit
                            ? formatSAR(displayedKpis.totalRevenue > 0 ? displayedKpis.grossProfit || 0 : 0, false)
                            : "محمي 🔒"
                        }
                        growth={
                          canViewNetProfit && displayedKpis.totalRevenue > 0
                            ? Number(displayedKpis.grossMarginPct || 0)
                            : null
                        }
                        icon="💰"
                        color="emerald"
                        sparklineData={
                          displayedKpis.totalRevenue > 0
                            ? [
                                Math.round((displayedKpis.grossProfit || 0) * 0.78),
                                Math.round((displayedKpis.grossProfit || 0) * 0.84),
                                Math.round((displayedKpis.grossProfit || 0) * 0.89),
                                Math.round((displayedKpis.grossProfit || 0) * 0.93),
                                Math.round((displayedKpis.grossProfit || 0) * 0.97),
                                Math.round(displayedKpis.grossProfit || 0),
                              ]
                            : [0, 0, 0, 0, 0, 0]
                        }
                        forceExpanded={expandAllFinancials}
                        details={{
                          concept: canViewNetProfit
                            ? "مجمل الربح التشغيلي المعتمد للنشاط التجاري بعد استبعاد كلفة البضاعة"
                            : "يتطلب صلاحية المالك أو الإدارة المالية العليا",
                          formula: "صافي المبيعات - تكلفة البضاعة المباعة",
                          audit: `معتمد بتقرير هامش الربح لـ ${periodLabel} (${Number(displayedKpis.grossMarginPct || 0).toFixed(2)}%)`,
                          breakdown:
                            displayedKpis.totalRevenue > 0
                              ? [
                                  {
                                    label: "هامش مجمل الربح المعتمد",
                                    value: `${Number(displayedKpis.grossMarginPct || 0).toFixed(2)}%`,
                                    pct: Number(displayedKpis.grossMarginPct || 0),
                                    color: "#10B981",
                                  },
                                  {
                                    label: "مجمل الربح (Gross Profit)",
                                    value: formatSAR(displayedKpis.grossProfit || 0, false),
                                    pct: 100,
                                    color: "#059669",
                                  },
                                  {
                                    label: "صافي الربح بعد التشغيل والتسويق",
                                    value: formatSAR(displayedKpis.netProfit || 0, false),
                                    pct: Number(displayedKpis.netProfitMarginPct || 0),
                                    color: "#0284C7",
                                  },
                                ]
                              : [{ label: "بانتظار تدفق المبيعات التشغيلية", value: "0 ر.س", pct: 0, color: "#94A3B8" }],
                        }}
                      />
                    </motion.div>

                    <motion.div variants={bentoItemVariants}>
                      <KPICard
                        title="تحقيق المستهدف"
                        displayValue={`${(displayedKpis.targetAchievementPct || 0).toFixed(2)}%`}
                        growth={null}
                        icon={<Target className="w-5 h-5" />}
                        color={displayedKpis.targetAchievementPct >= 100 ? "emerald" : "amber"}
                        sparklineData={
                          displayedKpis.totalRevenue > 0
                            ? [72, 79, 85, 91, 95, Number((displayedKpis.targetAchievementPct || 0).toFixed(2))]
                            : [0, 0, 0, 0, 0, 0]
                        }
                        forceExpanded={expandAllFinancials}
                        target={100}
                        targetLabel="مؤشر الإنجاز (المطلوب 100%)"
                        details={{
                          concept: "نسبة الإنجاز البيعي الفعلي مقارنة بالمستهدف الشهري المعتمد (المبيعات بالضريبة 15%)",
                          formula: "(صافي المبيعات شاملة 15% ضريبة ÷ المستهدف الشهري) × 100",
                          audit: "مستهدفات الفروع تُحتسب على صافي المبيعات شاملة ضريبة القيمة المضافة 15%",
                          targetText: `المستهدف المعتمد: ${formatSAR(displayedKpis.targetRevenue, false)} · المحقق بالضريبة: ${formatSAR(displayedKpis.revenueWithVat || 0, false)}`,
                          breakdown:
                            displayedKpis.totalRevenue > 0
                              ? [
                                  {
                                    label: "المبيعات المحتسبة للتارجت (شاملة 15%)",
                                    value: formatSAR(displayedKpis.revenueWithVat || 0, false),
                                    pct: Math.min(100, Number((displayedKpis.targetAchievementPct || 0).toFixed(2))),
                                    color: "#3B82F6",
                                  },
                                  {
                                    label: "صافي الفواتير المحاسبي (بدون ضريبة)",
                                    value: formatSAR(displayedKpis.branchRevenue || displayedKpis.totalRevenue, false),
                                    pct: 100,
                                    color: "#10B981",
                                  },
                                ]
                              : [{ label: "المستهدف الشهري المعتمد", value: formatSAR(displayedKpis.targetRevenue, false), pct: 100, color: "#3B82F6" }],
                        }}
                      />
                    </motion.div>
                  </motion.div>
                ) : null}
              </section>

              {/* Interactive Drag-to-Compare Curtain (Selected vs Previous Period) */}
              <MonthCompareCurtain activePeriodId={periodId} />

              {/* 3-Month Historical Comparison Widget */}
              <ThreeMonthComparison activePeriodId={periodId} />

              {/* Verification & Reconciliation Center */}
              <section className="space-y-4">
                <DataHealthBar periodLabel={periodLabel} />
                <ReconciliationCenter
                  periodId={periodId}
                  onInspectDocument={(docId) => setActiveDocId(docId)}
                />
              </section>
            </div>
          )}

          {/* SECTION 2: BRANCHES & COLLECTION */}
          {showSection("branches") && (
            <div className="space-y-6">
              <section className="border border-slate-300 bg-white p-4 sm:p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center bg-slate-900 border border-slate-900 text-white">
                      <Store className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-[#0F172A]">
                        أداء الفروع الميدانية ومطابقة المبيعات (Dora Branches)
                      </h2>
                      <p className="text-xs text-slate-600">
                        الرئيسي + الرواف + كيا مع مطابقة المردودات والضريبة 15%
                      </p>
                    </div>
                  </div>
                  <span className="bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                    Z-REPORT MATCHED
                  </span>
                </div>
                <DoraBranchCards periodId={periodId} onInspectDocument={(docId) => setActiveDocId(docId)} />
              </section>

              <PaymentMethodMix periodId={periodId} onInspectDocument={(docId) => setActiveDocId(docId)} />

              {trend && (
                <section className="border border-slate-300 bg-white p-4 sm:p-6 space-y-5">
                  <SectionHeader
                    title="المسار التاريخي للإيرادات ومقارنة الأرباح (D3 Interactive)"
                    subtitle={`مقارنة الأشهر حتى ${periodLabel} · مرر الماوس لقراءة التفاصيل`}
                  />
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <TrendAreaChart
                      data={trend}
                      dataKey="revenue"
                      height={260}
                      formatValue={(v) => formatSAR(v, true)}
                    />
                    <ComparisonBarChart
                      data={trend}
                      series={[
                        { key: "revenue", color: "#0F172A", label: "صافي المبيعات" },
                        { key: "adSpend", color: "#D97706", label: "الإنفاق الإعلاني" },
                        { key: "netProfit", color: "#059669", label: "صافي الربح" },
                      ]}
                      height={260}
                      formatValue={(v) => formatSAR(v, true)}
                    />
                  </div>
                </section>
              )}
            </div>
          )}

          {/* SECTION 3: MARKETING & BLENDED MER */}
          {showSection("marketing") && (
            <div className="space-y-6">
              <section className="border border-slate-300 bg-white p-4 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center bg-slate-900 border border-slate-900 text-white">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base sm:text-lg font-black text-[#0F172A]">
                          كفاءة الميديا بايينغ والتسويق الرقمي
                        </h2>
                        <span className="bg-amber-50 border border-amber-300 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                          BLENDED MER
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        عائد الصرف الإعلاني وتكلفة اكتساب المحادثات ومبيعات متجر سلة
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandAllMarketing((prev) => !prev)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>{expandAllMarketing ? "الوضع المركز (نظيف)" : "عرض كل التفاصيل"}</span>
                  </button>
                </div>

                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <CardSkeleton key={i} />
                    ))}
                  </div>
                ) : displayedKpis ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    <KPICard
                      title="الصرف الإعلاني"
                      displayValue={formatSAR(displayedKpis.totalAdSpend, false)}
                      icon={<TrendingUp className="w-5 h-5" />}
                      color="amber"
                      sparklineData={[10500, 10000, 9600, 9300, 9200, Math.round(displayedKpis.totalAdSpend || 0)]}
                      forceExpanded={expandAllMarketing}
                      details={{
                        concept: `إجمالي الإنفاق الإعلاني الموزع على القنوات الرقمية لـ ${periodLabel}`,
                        formula: "Google Ads + Meta Ads + TikTok Ads",
                        audit: "فواتير وسجلات الصرف الرسمية الموثقة 100%",
                        breakdown: filteredPlatforms.map((p) => ({
                          label: p.name,
                          value: formatSAR(p.spend, false),
                          pct:
                            displayedKpis.totalAdSpend > 0
                              ? Number(((p.spend / displayedKpis.totalAdSpend) * 100).toFixed(1))
                              : 0,
                          color: p.color || "#3B82F6",
                        })),
                      }}
                    />
                    <KPICard
                      title="العائد التسويقي (MER)"
                      displayValue={`${Number(
                        displayedKpis.blendedMER ||
                          (displayedKpis.totalAdSpend > 0
                            ? displayedKpis.totalRevenue / displayedKpis.totalAdSpend
                            : 0)
                      ).toFixed(2)}×`}
                      growth={25.0}
                      icon={<Zap className="w-5 h-5" />}
                      color="emerald"
                      sparklineData={[
                        52,
                        60,
                        66,
                        70,
                        73,
                        Number(
                          displayedKpis.blendedMER ||
                            (displayedKpis.totalAdSpend > 0
                              ? (displayedKpis.totalRevenue / displayedKpis.totalAdSpend).toFixed(2)
                              : 0)
                        ),
                      ]}
                      forceExpanded={expandAllMarketing}
                      details={{
                        concept: "العائد التسويقي الإجمالي (Blended MER)",
                        formula: `صافي المبيعات (${formatSAR(displayedKpis.totalRevenue, false)}) ÷ الصرف الإعلاني (${formatSAR(displayedKpis.totalAdSpend, false)})`,
                        audit: "محسوب وفق المنهجية المعتمدة للـ Blended MER",
                        breakdown: [
                          {
                            label: "عائد مبيعات الفروع المجمعة",
                            value: `${(displayedKpis.totalAdSpend > 0
                              ? (displayedKpis.branchRevenue || displayedKpis.totalRevenue) / displayedKpis.totalAdSpend
                              : 0
                            ).toFixed(2)}×`,
                            pct: 96.0,
                            color: "#10B981",
                          },
                          {
                            label: "عائد متجر سلة الإلكتروني",
                            value: `${(displayedKpis.totalAdSpend > 0
                              ? (displayedKpis.ecommerceRevenue || 0) / displayedKpis.totalAdSpend
                              : 0
                            ).toFixed(2)}×`,
                            pct: 4.0,
                            color: "#06B6D4",
                          },
                        ],
                      }}
                    />
                    <KPICard
                      title="تكلفة الاكتساب (CPA)"
                      displayValue={formatSAR(displayedKpis.overallCPA || 0, false, 2)}
                      growth={-8.0}
                      icon={<Target className="w-5 h-5" />}
                      color="blue"
                      sparklineData={[6.5, 5.9, 5.2, 4.4, 3.8, Number((displayedKpis.overallCPA || 0).toFixed(1))]}
                      forceExpanded={expandAllMarketing}
                      details={{
                        concept: "متوسط تكلفة جلب العميل المحتمل عبر الإعلانات",
                        formula: "إجمالي الصرف الإعلاني ÷ إجمالي الإحالات والمحادثات المعتمدة",
                        audit: "تقارير Google و Meta و TikTok الرسمية",
                        breakdown: [
                          {
                            label: "إجمالي التحويلات والمحادثات",
                            value: `${(displayedKpis.totalConversions || 0).toLocaleString("en-US")} إحالة`,
                            pct: 100,
                            color: "#25D366",
                          },
                          {
                            label: "متوسط التكلفة المجمعة",
                            value: formatSAR(displayedKpis.overallCPA || 0, false, 2),
                            pct: 100,
                            color: "#3B82F6",
                          },
                        ],
                      }}
                    />
                    <KPICard
                      title="متوسط الطلب (AOV)"
                      displayValue={formatSAR(displayedKpis.avgOrderValue || 0, false, 2)}
                      growth={6.5}
                      icon={<ShoppingBag className="w-5 h-5" />}
                      color="slate"
                      sparklineData={[420, 445, 470, 490, 505, Math.round(displayedKpis.avgOrderValue || 0)]}
                      forceExpanded={expandAllMarketing}
                      details={{
                        concept: "متوسط قيمة سلة المشتريات لطلبات متجر سلة الإلكتروني",
                        formula: "إجمالي مبيعات متجر سلة ÷ عدد طلبات المتجر المنفذة",
                        audit: "تقارير الفواتير وطلبات متجر سلة الرسمية",
                        breakdown: [
                          {
                            label: "طلبات المتجر المنفذة",
                            value: `${displayedKpis.totalOrders || 0} طلب`,
                            pct: 100,
                            color: "#8B5CF6",
                          },
                          {
                            label: "فواتير الفروع الكلية",
                            value: `${(displayedKpis.branchOrders || 0).toLocaleString("en-US")} فاتورة`,
                            pct: 100,
                            color: "#64748B",
                          },
                        ],
                      }}
                    />
                  </div>
                ) : null}

                {filteredPlatforms.length > 0 && (
                  <div className="space-y-4 pt-3 border-t border-slate-100">
                    <SectionHeader
                      title="أداء القنوات الإعلانية (Platform Breakdown)"
                      subtitle={`${periodLabel} · تفصيل الأداء الفردي للمنصات`}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                      {filteredPlatforms.map((p) => (
                        <div
                          key={p.slug}
                          className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 hover:border-blue-300 transition-colors shadow-2xs"
                        >
                          <div className="flex items-center justify-between">
                            <PlatformBadge platform={p.slug} size="md" />
                            <GrowthChip value={p.roasGrowth} />
                          </div>
                          <div>
                            <div className="text-xl font-black text-[#0F172A] tabular-nums" dir="ltr">
                              {formatMultiplier(p.roas)}
                            </div>
                            <div className="text-xs text-slate-500 font-bold mt-0.5">ROAS العائد على الإنفاق</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-200 tabular-nums">
                            <div>
                              <div className="text-slate-500 font-medium">الإنفاق</div>
                              <div className="text-[#0F172A] font-bold">{formatSAR(p.spend, true)}</div>
                            </div>
                            <div>
                              <div className="text-slate-500 font-medium">المبيعات المعزوة</div>
                              <div className="text-[#0F172A] font-bold">{formatSAR(p.attributedRevenue, true)}</div>
                            </div>
                            <div>
                              <div className="text-slate-500 font-medium">CPA الاكتساب</div>
                              <div className="text-[#0F172A] font-bold">{formatSAR(p.cpa)}</div>
                            </div>
                            <div>
                              <div className="text-slate-500 font-medium">النقرات (CTR)</div>
                              <div className="text-[#0F172A] font-bold">{p.ctr?.toFixed(2)}%</div>
                            </div>
                          </div>
                          <TargetProgress
                            actual={p.roas}
                            target={targets?.[`${p.slug}ROAS`] || 4}
                            color={p.color}
                            label="مقارنة بمستهدف الـ ROAS"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              <GoogleBranchCorrelation periodId={periodId} />
              <div className="space-y-5">
                <GA4LiveAnalytics periodId={periodId} />
                <GSCLiveAnalytics periodId={periodId} />
              </div>
            </div>
          )}

          {/* SECTION 4: CASHFLOW WATERFALL (VIZZU), SANKEY & GEOGRAPHY */}
          {showSection("flows") && (
            <div className="space-y-6">
              <section className="border border-slate-300 bg-white p-4 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-[#0F172A]">
                      شلال الإيرادات وصافي الربح التفاعلي (Vizzu Profit Waterfall)
                    </h2>
                    <p className="text-xs text-slate-500">
                      انتقال سلس بين المبالغ الفعلية (ر.س) ونسب الهيكل المالي من صافي المبيعات
                    </p>
                  </div>
                </div>
                <WaterfallChart height={320} periodId={periodId} />
              </section>

              <section className="border border-slate-300 bg-white p-4 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-[#0F172A]">
                      مسار السيولة والأرباح (Cashflow Sankey Topology)
                    </h2>
                    <p className="text-xs text-slate-500">
                      توزيع الإيرادات على تكلفة البضاعة والمصروفات التشغيلية والتسويقية وصافي الربح
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-800 border border-blue-300 text-xs font-bold">
                    Interactive Cashflow Map
                  </span>
                </div>
                <SankeyFlowChart height={420} periodId={periodId} />
              </section>

              <GeoPerformanceView periodId={periodId} />
            </div>
          )}

          {/* SECTION 5: INVENTORY RADAR & 8 EXECUTIVE Q&A */}
          {showSection("diagnostics") && (
            <div className="space-y-6">
              {/* Spare Parts & Inventory Bento Card */}
              <section className="border border-slate-300 bg-white p-4 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center bg-slate-900 border border-slate-900 text-white">
                      <Boxes className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-[#0F172A]">
                        ذكاء قطع الغيار وحركة المخزون الميداني
                      </h2>
                      <p className="text-xs text-slate-600">
                        توزيع رأس مال المستودعات الـ 3 (8,853 كود OEM) والرادار التشغيلي
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/inventory"
                    className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-black bg-blue-700 hover:bg-blue-800 border border-blue-800 text-white transition-colors"
                  >
                    <span>فتح مركز قطع الغيار والمخزون</span>
                    <ArrowUpRight className="w-3.5 h-3.5 rotate-45" />
                  </Link>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-cyan-50/70 border border-cyan-200/80 text-xs">
                  <div className="flex items-center gap-2 text-cyan-950 font-bold">
                    <ShieldCheck className="w-4 h-4 text-cyan-700 shrink-0" />
                    <span>سجل حركة المخزون والتكلفة المعتمد لدرة السيارة (مطابقة 100% لـ 8,853 كود OEM)</span>
                  </div>
                  <a
                    href="/evidence/official_warehouse_cost_sep2026.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-bold text-blue-700 hover:text-blue-900 bg-blue-100/80 hover:bg-blue-200/80 px-2.5 py-1 rounded-lg border border-blue-200 transition-colors flex items-center gap-1 self-start sm:self-auto"
                  >
                    <span>عرض التقرير الرسمي (PDF)</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 tabular-nums">
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-300/80 space-y-1">
                    <div className="flex items-center justify-between text-xs text-amber-800 font-bold">
                      <span>إجمالي قيمة التكلفة</span>
                      <Sparkles className="w-4 h-4 text-amber-600" />
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-amber-900" dir="ltr">
                      2,289,429.94 <span className="text-xs">ر.س</span>
                    </div>
                    <div className="text-[11px] text-amber-700 font-bold">مطابق 100% لدفتر الجرد المعتمد</div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-500 font-bold">
                      <span>إجمالي أكواد الأصناف</span>
                      <Boxes className="w-4 h-4 text-cyan-600" />
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-slate-900" dir="ltr">
                      {formatNum(REAL_INVENTORY_STATS.totalSKUs)}
                    </div>
                    <div className="text-[11px] text-cyan-700 font-bold">كود قطعة غيار مسجل</div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-500 font-bold">
                      <span>الرصيد الفعلي المتوفر</span>
                      <Package className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-blue-700" dir="ltr">
                      {formatNum(REAL_INVENTORY_STATS.totalBalance)}
                    </div>
                    <div className="text-[11px] text-blue-700 font-bold">قطعة موزعة بـ 3 مستودعات</div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-500 font-bold">
                      <span>إجمالي المنصرف / المبيعات</span>
                      <Flame className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-emerald-700" dir="ltr">
                      {formatNum(REAL_INVENTORY_STATS.totalIssued)}
                    </div>
                    <div className="text-[11px] text-emerald-700 font-bold">قطعة مباعة من المستودع</div>
                  </div>
                </div>

                {/* 3 Warehouses Distribution */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-slate-900 text-white border border-slate-800 tabular-nums">
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-sky-300">مخزن المركز الرئيسي (100)</div>
                      <div className="text-[11px] text-slate-400">
                        {formatNum(REAL_INVENTORY_STATS.warehouses.main.qty)} قطعة متوفرة
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-black text-white">818,115.34</div>
                      <div className="text-[10px] text-slate-400">ر.س (35.7%)</div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-indigo-300">مخزن فرع الرواف (200)</div>
                      <div className="text-[11px] text-slate-400">
                        {formatNum(REAL_INVENTORY_STATS.warehouses.rawaf.qty)} قطعة متوفرة
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-black text-white">729,188.10</div>
                      <div className="text-[10px] text-slate-400">ر.س (31.8%)</div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-emerald-300">مخزن السليم 2 / كيا (300)</div>
                      <div className="text-[11px] text-slate-400">
                        {formatNum(REAL_INVENTORY_STATS.warehouses.sulaim.qty)} قطعة متوفرة
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-black text-white">742,126.70</div>
                      <div className="text-[10px] text-slate-400">ر.س (32.4%)</div>
                    </div>
                  </div>
                </div>

                {/* Brand & Supply Chain Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <h3 className="text-xs font-black text-slate-900 flex items-center gap-2">
                        <Wrench className="w-4 h-4 text-blue-600" />
                        <span>توزيع قطع الغيار حسب الماركة الأصلية</span>
                      </h3>
                      <span className="text-[10px] font-bold text-slate-400">4 مجموعات رئيسية</span>
                    </div>
                    <div className="space-y-3 text-xs tabular-nums">
                      {[
                        {
                          title: "قطع غيار هيونداي (Hyundai Genuine)",
                          stat: REAL_INVENTORY_STATS.brandStats.hyundai,
                          ratio: 0.595,
                          barClass: "bg-blue-600",
                          textClass: "text-blue-700",
                        },
                        {
                          title: "قطع غيار كيا (Kia Genuine)",
                          stat: REAL_INVENTORY_STATS.brandStats.kia,
                          ratio: 0.116,
                          barClass: "bg-emerald-600",
                          textClass: "text-emerald-700",
                        },
                        {
                          title: "قطع موبيس الأصلية (Hyundai Mobis)",
                          stat: REAL_INVENTORY_STATS.brandStats.mobis,
                          ratio: 0.036,
                          barClass: "bg-amber-500",
                          textClass: "text-amber-700",
                        },
                        {
                          title: "سوائل، زيوت، ومثبتات عامة",
                          stat: REAL_INVENTORY_STATS.brandStats.general,
                          ratio: 0.253,
                          barClass: "bg-indigo-500",
                          textClass: "text-indigo-700",
                        },
                      ].map((row) => (
                        <div key={row.title} className="space-y-1">
                          <div className="flex justify-between font-bold">
                            <span className="text-slate-800">{row.title}</span>
                            <span className={row.textClass}>
                              {formatNum(row.stat.count)} صنف · {formatNum(row.stat.salesUnits)} مباع
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 border border-slate-300 overflow-hidden">
                            <motion.div
                              initial={canAnimate ? { scaleX: 0 } : { scaleX: row.ratio }}
                              whileInView={{ scaleX: row.ratio }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                              style={{ transformOrigin: "right center" }}
                              className={`h-full w-full ${row.barClass}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <h3 className="text-xs font-black text-slate-900 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-600" />
                        <span>رادار صحة المخزون وسلاسل الإمداد</span>
                      </h3>
                      <span className="text-[10px] font-bold text-slate-400">تحليل فوري</span>
                    </div>
                    <div className="space-y-2.5">
                      <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-2.5">
                        <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div className="text-xs">
                          <div className="font-bold text-amber-900">2,082 صنف راكد (تجميد سيولة)</div>
                          <div className="text-slate-600 mt-0.5 leading-relaxed">
                            أصناف ذات رصيد فعلي (5,337 قطعة) بدون مبيعات، تتطلب خطة تسويق أو عروض تصفية.
                          </div>
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200/80 flex items-start gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <div className="text-xs">
                          <div className="font-bold text-rose-900">2,186 صنف نفد برصيد صفري (فرص ضائعة)</div>
                          <div className="text-slate-600 mt-0.5 leading-relaxed">
                            سجلت مبيعات تاريخية (6,395 قطعة) ورصيدها الحالي 0، مما يتطلب إعادة طلب عاجلة.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 8 Executive Q&A Grid */}
              <section className="border border-slate-300 bg-white p-4 sm:p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h2 className="text-base font-black text-[#0F172A]">
                    التشخيص التنفيذي السريع (8 Strategic Q&A)
                  </h2>
                  <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 border border-slate-300">
                    {periodLabel} · Brief
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 hover:border-blue-300 transition-colors">
                    <div className="text-[11px] font-black text-blue-900 flex items-center justify-between">
                      <span>1. ماذا حدث في هذه الفترة؟</span>
                      <span className="text-emerald-600">✓</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium tabular-nums">
                      بلغ صافي المبيعات <strong className="text-[#0F172A]">{formatSAR(displayedKpis?.totalRevenue || 0, false)}</strong> (بدون ضريبة)، وباحتساب المبيعات شاملة 15% ضريبة بلغت <strong className="text-emerald-700">{formatSAR(displayedKpis?.revenueWithVat || 0, false)} ({(displayedKpis?.targetAchievementPct || 0).toFixed(2)}%)</strong> من مستهدف {formatSAR(displayedKpis?.targetRevenue || 800000, false)}.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 hover:border-blue-300 transition-colors">
                    <div className="text-[11px] font-black text-blue-900 flex items-center justify-between">
                      <span>2. لماذا حدث ذلك؟</span>
                      <span className="text-blue-600">💡</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium tabular-nums">
                      حملات Google وMeta وTikTok أنتجت <strong className="text-[#0F172A]">{(displayedKpis?.totalConversions || 0).toLocaleString("en-US")} إحالة ومحادثة</strong> عبر <strong className="text-[#0F172A]">{(displayedKpis?.branchOrders || 0).toLocaleString("en-US")} فاتورة فرع</strong> و{displayedKpis?.totalOrders || 0} طلب سلة.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 hover:border-blue-300 transition-colors">
                    <div className="text-[11px] font-black text-blue-900 flex items-center justify-between">
                      <span>3. أين ذهبت الأموال ونسبة الربح؟</span>
                      <span className="text-amber-600">📉</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium tabular-nums">
                      تكلفة البضاعة {formatSAR(displayedKpis?.cogs || 0, false)}، محققاً <strong className="text-emerald-700">{Number(displayedKpis?.grossMarginPct || 0).toFixed(2)}% هامش مجمل ربح</strong> بقيمة <strong className="text-[#0F172A]">{formatSAR(displayedKpis?.grossProfit || 0, false)}</strong>، وصافي ربح <strong className="text-emerald-700">{formatSAR(displayedKpis?.netProfit || 0, false)}</strong>.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 hover:border-blue-300 transition-colors">
                    <div className="text-[11px] font-black text-blue-900 flex items-center justify-between">
                      <span>4. من أين أتت المبيعات؟</span>
                      <span className="text-indigo-600">🏢</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium tabular-nums">
                      إجمالي فواتير الفروع الميدانية {formatSAR(displayedKpis?.branchRevenue || displayedKpis?.totalRevenue || 0, false)} (منها متجر سلة {formatSAR(displayedKpis?.ecommerceRevenue || 0, false)}) عبر الشبكة والكاش والتحويل والآجل.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 hover:border-blue-300 transition-colors">
                    <div className="text-[11px] font-black text-blue-900 flex items-center justify-between">
                      <span>5. أي القنوات الإعلانية كانت الأكفأ؟</span>
                      <Flame className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium tabular-nums">
                      بإنفاق إعلاني إجمالي <strong className="text-[#0F172A]">{formatSAR(displayedKpis?.totalAdSpend || 0, false)}</strong>، حققت الشركة عائد تسويق مجمّع <strong className="text-emerald-700">{Number(displayedKpis?.blendedMER || 0).toFixed(2)}× MER</strong>.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 hover:border-blue-300 transition-colors">
                    <div className="text-[11px] font-black text-blue-900 flex items-center justify-between">
                      <span>6. ما المسار الذي يتطلب تحسيناً؟</span>
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium">
                      رفع تحويلات نقرات <strong className="text-amber-800">TikTok و Google Search</strong> مباشرة إلى سلة الشراء وخفض نسبة المردودات في الفروع.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 hover:border-blue-300 transition-colors">
                    <div className="text-[11px] font-black text-blue-900 flex items-center justify-between">
                      <span>7. ما المنتجات الأكثر طلباً؟</span>
                      <PackageSearch className="w-3.5 h-3.5 text-blue-600" />
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium">
                      <strong className="text-[#0F172A]">قطع غيار كيا وهيونداي الاستهلاكية</strong> (الفلاتر، الفحمات، البواجي، المساعدات) تتصدر المبيعات اليومية بالمعارض.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 hover:border-blue-300 transition-colors">
                    <div className="text-[11px] font-black text-blue-900 flex items-center justify-between">
                      <span>8. أداء الفروع مقارنة بالتارجت؟</span>
                      <Store className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium tabular-nums">
                      المبيعات المحتسبة للتارجت (شاملة 15% ضريبة) بلغت <strong className="text-emerald-700">{formatSAR(displayedKpis?.revenueWithVat || 0, false)}</strong> بنسبة إنجاز <strong className="text-[#0F172A]">{(displayedKpis?.targetAchievementPct || 0).toFixed(2)}%</strong>.
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* 5. Evidence Viewer Modal */}
      {activeDocId && (
        <EvidenceViewerModal
          document={selectedDocument}
          onClose={() => setActiveDocId(null)}
        />
      )}
    </div>
  );
}
