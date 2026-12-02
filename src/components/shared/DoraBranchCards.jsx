import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { formatSAR } from '../../lib/kpiEngine';
import { cn } from '@/lib/utils';
import {
  Target,
  FileText,
  ShieldCheck,
  MapPin,
  Store,
  ExternalLink,
  X,
  TrendingUp,
  TrendingDown,
  Receipt,
  ArrowUpLeft,
  RotateCcw,
} from 'lucide-react';
import { DORA_BRANCH_SALES } from '../../data/doraSchema';
import doraLogo from '../../assets/dora_logo.png';
import { ARCHITECTURAL_EASE, useCockpitMotion } from '../../lib/motionTokens';

export default function DoraBranchCards({
  branchSales = DORA_BRANCH_SALES,
  periodId = 'p-2026-11',
  onInspectDocument,
}) {
  const { canAnimate, scrollRevealProps } = useCockpitMotion();
  const [selectedBranch, setSelectedBranch] = useState(null);

  let currentSales = branchSales.filter((s) => s.periodId === periodId);
  if (!currentSales.length) {
    currentSales = branchSales.filter((s) => s.periodId === 'p-2026-11');
  }

  useEffect(() => {
    if (!selectedBranch) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedBranch(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedBranch]);

  const totalNet = currentSales.reduce((s, b) => s + (b.netSales || 0), 0);
  const totalWithVat = currentSales.reduce(
    (s, b) => s + (b.salesWithVat || Math.round((b.netSales || 0) * 1.15)),
    0
  );
  const totalTarget = currentSales.reduce((s, b) => s + (b.target || 0), 0);
  const totalAchievement = totalTarget ? (totalWithVat / totalTarget) * 100 : 0;
  const totalSurplus = totalWithVat - totalTarget;

  // Branch Address & Metadata Map
  const branchMetaMap = {
    main: {
      code: 'BR-01',
      address: 'طريق الملك عبد العزيز، بريدة',
      type: 'المركز الرئيسي ومعرض السيارات المعتمد',
      badgeColor: '#10B981',
      accentClass: 'from-emerald-500 via-teal-400 to-emerald-500',
      ringHoverClass: 'hover:border-emerald-500/80 hover:shadow-emerald-500/15',
    },
    'al-rawaf': {
      code: 'BR-02',
      address: 'حي الرواف، بريدة',
      type: 'معرض وصالة مبيعات الرواف',
      badgeColor: '#3B82F6',
      accentClass: 'from-blue-500 via-sky-400 to-blue-500',
      ringHoverClass: 'hover:border-blue-500/80 hover:shadow-blue-500/15',
    },
    kia: {
      code: 'BR-03',
      address: 'طريق الملك فهد، بريدة',
      type: 'معرض ومركز مبيعات كيا المعتمد',
      badgeColor: '#8B5CF6',
      accentClass: 'from-violet-500 via-purple-400 to-violet-500',
      ringHoverClass: 'hover:border-violet-500/80 hover:shadow-violet-500/15',
    },
  };

  return (
    <div className="space-y-6 font-sans text-right" dir="rtl">
      {/* 1. Header & Consolidated Three Branches Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 flex items-center justify-center shrink-0 border border-slate-200 bg-white p-1 rounded-xl shadow-xs">
            <img
              src={doraLogo}
              alt="درة السيارة"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg sm:text-xl font-black text-[#0F172A] tracking-tight flex items-center gap-2">
                <span>فروع درة السيارة الميدانية (Physical Showroom Branches)</span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300">
                  3 فروع نشطة
                </span>
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-300">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                فواتير Z-Reports معتمدة 100%
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1 font-medium">
              صافي المبيعات الميدانية شاملة الضريبة بعد خصم المرتجعات — اضغط على أي فرع لعرض التفاصيل المحاسبية الكاملة
            </p>
          </div>
        </div>

        {/* Consolidated Total Strip */}
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-300 rounded-2xl px-4 py-3 self-start lg:self-center tabular-nums shadow-xs">
          <div>
            <div className="text-[11px] text-slate-600 font-bold">
              إجمالي مبيعات الفروع (شامل الضريبة بعد المردود)
            </div>
            <div className="text-base sm:text-lg font-black text-[#0F172A] flex items-center gap-1.5" dir="ltr">
              <span>{formatSAR(totalWithVat, false)}</span>
              <span className="text-xs text-slate-500 font-normal">/ المستهدف: {formatSAR(totalTarget, false)}</span>
            </div>
            <div className="text-[10px] text-slate-500 font-medium">صافي الفواتير (بدون ضريبة): {formatSAR(totalNet, false)}</div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className={cn(
              "text-xs font-black px-3 py-1 rounded-full border",
              totalAchievement >= 100
                ? "text-emerald-800 bg-emerald-50 border-emerald-300"
                : "text-blue-800 bg-blue-50 border-blue-300"
            )}>
              {totalAchievement.toFixed(2)}% تحقيق
            </span>
            <span className={cn("text-[10px] font-bold", totalSurplus >= 0 ? "text-emerald-700" : "text-amber-700")}>
              {totalSurplus >= 0 ? `+${formatSAR(totalSurplus, true)} فائض` : `-${formatSAR(Math.abs(totalSurplus), true)} فجوة`}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Three Storefront Physical Branch Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        {currentSales.map((branch, idx) => {
          const meta = branchMetaMap[branch.branchId] || {
            code: 'BR-00',
            address: 'بريدة، القصيم',
            type: 'معرض سيارات',
            badgeColor: '#2563EB',
            accentClass: 'from-blue-500 via-sky-400 to-blue-500',
            ringHoverClass: 'hover:border-blue-500/80 hover:shadow-blue-500/15',
          };
          const salesWithVat = branch.salesWithVat || Math.round((branch.netSales || 0) * 1.15);
          const vatAmount = salesWithVat - (branch.netSales || 0);
          const isAboveTarget = branch.variance >= 0;
          const fillRatio = Math.min(1, Math.max(0, branch.achievementPct / 100));

          return (
            <motion.div
              key={branch.branchId}
              {...scrollRevealProps(idx * 0.06)}
              whileHover={canAnimate ? { y: -5, transition: { duration: 0.22, ease: ARCHITECTURAL_EASE } } : undefined}
              whileTap={canAnimate ? { scale: 0.99 } : undefined}
              onClick={() => setSelectedBranch({ branch, meta, salesWithVat, vatAmount })}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedBranch({ branch, meta, salesWithVat, vatAmount });
                }
              }}
              className={cn(
                "rounded-2xl border border-slate-300 bg-white overflow-hidden flex flex-col justify-between group tabular-nums cursor-pointer shadow-sm hover:shadow-2xl transition-all duration-300 relative",
                meta.ringHoverClass
              )}
            >
              {/* TOP: Architectural Dark Header Bar */}
              <div className="relative bg-[#0B1528] text-white p-4 sm:p-5 border-b border-slate-800 overflow-hidden">
                <div className={cn("absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r transition-all duration-300 group-hover:h-[4px]", meta.accentClass)} />

                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={doraLogo}
                      alt="لوجو درة السيارة"
                      className="w-11 h-11 object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
                    />

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-base font-black text-white tracking-wide">
                          درة السيارة
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/40">
                          {meta.code}
                        </span>
                      </div>

                      <div className="text-sm font-black text-emerald-300 mt-0.5">
                        <span>{branch.branchNameAr}</span>
                      </div>

                      <div className="text-[11px] text-slate-300 flex items-center gap-1 mt-1 font-medium">
                        <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span className="truncate">{meta.address}</span>
                      </div>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    معرض نشط
                  </span>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400 font-medium">
                  <span className="flex items-center gap-1 text-slate-300">
                    <Store className="w-3 h-3 text-sky-400" />
                    <span>{meta.type}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-bold group-hover:text-emerald-300 transition-colors">
                    <span>عرض التفاصيل</span>
                    <ArrowUpLeft className="w-3 h-3 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>

              {/* MIDDLE: Verified Sales Breakdown (HERO = Sales Incl. VAT minus Returns) */}
              <div className="p-4 sm:p-5 space-y-4 flex-1">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 transition-colors duration-200 group-hover:border-slate-300">
                  <div className="flex items-center justify-between text-[11px] text-slate-600 font-bold gap-2">
                    <span>صافي المبيعات (شامل الضريبة - بعد المردود):</span>
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-full font-bold border shrink-0",
                        branch.growthVsLastMonth >= 0
                          ? "text-emerald-700 bg-emerald-50 border-emerald-300"
                          : "text-rose-700 bg-rose-50 border-rose-300"
                      )}
                    >
                      {branch.growthVsLastMonth >= 0 ? `+${branch.growthVsLastMonth}%` : `${branch.growthVsLastMonth}%`} نمو
                    </span>
                  </div>

                  {/* HERO NUMBER */}
                  <div className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight" dir="ltr">
                    {formatSAR(salesWithVat, false)}
                  </div>

                  <div className="text-[11px] text-slate-600 font-semibold pt-2 border-t border-slate-200 flex items-center justify-between">
                    <span>صافي الفواتير (بدون ضريبة):</span>
                    <span className="font-bold text-[#0F172A]">
                      {formatSAR(branch.netSales, false)}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium flex items-center justify-between">
                    <span>ضريبة القيمة المضافة (15%):</span>
                    <span className="font-bold text-blue-700">
                      +{formatSAR(vatAmount, false)}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium flex items-center justify-between">
                    <span>المستهدف الشهري:</span>
                    <span className="font-bold text-[#0F172A]">
                      {formatSAR(branch.target, false)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-medium">إجمالي المبيعات (Gross)</div>
                    <div className="text-xs sm:text-sm font-black text-[#0F172A] mt-1" dir="ltr">
                      {formatSAR(branch.grossSales, false)}
                    </div>
                  </div>
                  <div className="bg-rose-50/70 p-2.5 rounded-xl border border-rose-300">
                    <div className="text-[10px] text-rose-700 font-medium flex items-center justify-between">
                      <span>المرتجعات (Returns)</span>
                      <span className="text-[10px] font-bold">{branch.returnRate}%</span>
                    </div>
                    <div className="text-xs sm:text-sm font-black text-rose-700 mt-1" dir="ltr">
                      -{formatSAR(branch.returnsAmount, false)}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 flex items-center gap-1 font-bold text-[11px]">
                      <Target className="w-3.5 h-3.5 text-blue-600" />
                      <span>نسبة تحقيق المستهدف</span>
                    </span>
                    <span
                      className={`font-black text-xs px-2.5 py-0.5 rounded-full border ${
                        branch.achievementPct >= 100
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : 'bg-amber-50 text-amber-800 border-amber-300'
                      }`}
                    >
                      {branch.achievementPct.toFixed(2)}% {branch.achievementPct >= 100 ? '✓ تم تحقيقه' : ''}
                    </span>
                  </div>

                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden border border-slate-300">
                    <motion.div
                      initial={canAnimate ? { scaleX: 0 } : { scaleX: fillRatio }}
                      whileInView={{ scaleX: fillRatio }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.55, ease: ARCHITECTURAL_EASE }}
                      style={{ transformOrigin: 'right center' }}
                      className={`h-full w-full rounded-full ${branch.achievementPct >= 100 ? 'bg-emerald-600' : 'bg-amber-500'}`}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <span className="text-slate-500 font-medium">الفارق عن التارجت:</span>
                    <span
                      className={`font-black text-[11px] ${
                        isAboveTarget ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                      dir="ltr"
                    >
                      {branch.variance >= 0
                        ? `+${formatSAR(branch.variance, false)} فائض`
                        : `${formatSAR(branch.variance, false)} عجز`}
                    </span>
                  </div>
                </div>
              </div>

              {/* BOTTOM */}
              <div className="p-4 pt-0 border-t border-slate-200 bg-white">
                {branch.documentId && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspectDocument && onInspectDocument(branch.documentId);
                    }}
                    className="w-full mt-3 py-2 px-3 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-300 hover:border-blue-600 text-slate-700 hover:text-blue-800 transition-colors flex items-center justify-center gap-2 text-xs font-bold cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-blue-600" />
                    <span>معاينة مستند المبيعات المعتمد</span>
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* 3. Branch Details Modal (Portal) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedBranch && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setSelectedBranch(null)}
                className="fixed inset-0 z-[100] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
                dir="rtl"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 8 }}
                  transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-xl rounded-3xl border border-slate-700/80 bg-[#0B1528] text-white shadow-2xl overflow-hidden tabular-nums"
                >
                  {/* Modal Header */}
                  <div className="relative p-5 border-b border-slate-800 flex items-start justify-between gap-4">
                    <div
                      className={cn(
                        'absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r',
                        selectedBranch.meta.accentClass
                      )}
                    />
                    <div className="flex items-center gap-3.5">
                      <img
                        src={doraLogo}
                        alt="درة السيارة"
                        className="w-12 h-12 object-contain shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-lg font-black text-white">
                            {selectedBranch.branch.branchNameAr}
                          </h4>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/40">
                            {selectedBranch.meta.code}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{selectedBranch.meta.address}</span>
                          <span className="text-slate-500">•</span>
                          <span>{selectedBranch.meta.type}</span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedBranch(null)}
                      className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                      aria-label="إغلاق"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="p-5 space-y-4">
                    {/* Hero Card inside Modal */}
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800/80 border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="text-xs text-emerald-300 font-bold">
                          صافي المبيعات المعتمدة (شاملة الضريبة 15% بعد خصم المردود)
                        </div>
                        <div className="text-3xl font-black text-white mt-1" dir="ltr">
                          {formatSAR(selectedBranch.salesWithVat, true)}
                        </div>
                      </div>
                      <div className="flex flex-col sm:items-end gap-1">
                        <span
                          className={cn(
                            'text-xs font-black px-3 py-1 rounded-full border inline-flex items-center gap-1',
                            selectedBranch.branch.achievementPct >= 100
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                              : 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                          )}
                        >
                          <Target className="w-3.5 h-3.5" />
                          {selectedBranch.branch.achievementPct.toFixed(2)}% من المستهدف
                        </span>
                        <span
                          className={cn(
                            'text-xs font-bold inline-flex items-center gap-1',
                            selectedBranch.branch.growthVsLastMonth >= 0
                              ? 'text-emerald-400'
                              : 'text-rose-400'
                          )}
                        >
                          {selectedBranch.branch.growthVsLastMonth >= 0 ? (
                            <TrendingUp className="w-3.5 h-3.5" />
                          ) : (
                            <TrendingDown className="w-3.5 h-3.5" />
                          )}
                          {selectedBranch.branch.growthVsLastMonth >= 0
                            ? `+${selectedBranch.branch.growthVsLastMonth}% نمو عن الشهر السابق`
                            : `${selectedBranch.branch.growthVsLastMonth}% عن الشهر السابق`}
                        </span>
                      </div>
                    </div>

                    {/* Accounting Waterfall Breakdown */}
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 divide-y divide-slate-800 text-xs">
                      <div className="p-3 flex items-center justify-between">
                        <span className="text-slate-300 flex items-center gap-2">
                          <Receipt className="w-4 h-4 text-sky-400" />
                          إجمالي المبيعات قبل المردود والضريبة (Gross)
                        </span>
                        <span className="font-bold text-white" dir="ltr">
                          {formatSAR(selectedBranch.branch.grossSales, true)}
                        </span>
                      </div>
                      <div className="p-3 flex items-center justify-between">
                        <span className="text-rose-300 flex items-center gap-2">
                          <RotateCcw className="w-4 h-4 text-rose-400" />
                          المرتجعات والمردودات ({selectedBranch.branch.returnRate}%)
                        </span>
                        <span className="font-bold text-rose-400" dir="ltr">
                          -{formatSAR(selectedBranch.branch.returnsAmount, true)}
                        </span>
                      </div>
                      <div className="p-3 flex items-center justify-between">
                        <span className="text-slate-300">صافي الفواتير (بدون ضريبة)</span>
                        <span className="font-bold text-white" dir="ltr">
                          {formatSAR(selectedBranch.branch.netSales, true)}
                        </span>
                      </div>
                      <div className="p-3 flex items-center justify-between">
                        <span className="text-blue-300">ضريبة القيمة المضافة (15% VAT)</span>
                        <span className="font-bold text-blue-300" dir="ltr">
                          +{formatSAR(selectedBranch.vatAmount, true)}
                        </span>
                      </div>
                      <div className="p-3 flex items-center justify-between bg-slate-800/50">
                        <span className="text-slate-200 font-bold">المستهدف الشهري للفرع</span>
                        <span className="font-black text-white" dir="ltr">
                          {formatSAR(selectedBranch.branch.target, true)}
                        </span>
                      </div>
                      <div className="p-3 flex items-center justify-between">
                        <span className="text-slate-300">الفارق عن المستهدف</span>
                        <span
                          className={cn(
                            'font-black',
                            selectedBranch.branch.variance >= 0
                              ? 'text-emerald-400'
                              : 'text-rose-400'
                          )}
                          dir="ltr"
                        >
                          {selectedBranch.branch.variance >= 0
                            ? `+${formatSAR(selectedBranch.branch.variance, true)} فائض`
                            : `${formatSAR(selectedBranch.branch.variance, true)} عجز`}
                        </span>
                      </div>
                    </div>

                    {/* Modal Footer Actions */}
                    <div className="flex items-center justify-end gap-3 pt-1">
                      {selectedBranch.branch.documentId && (
                        <button
                          type="button"
                          onClick={() => {
                            const docId = selectedBranch.branch.documentId;
                            setSelectedBranch(null);
                            onInspectDocument && onInspectDocument(docId);
                          }}
                          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <FileText className="w-4 h-4" />
                          <span>معاينة مستند المبيعات المعتمد (Z-Report)</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedBranch(null)}
                        className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                      >
                        إغلاق
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
