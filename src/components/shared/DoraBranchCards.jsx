import React from 'react';
import { motion } from 'motion/react';
import { formatSAR } from '../../lib/kpiEngine';
import { cn } from '@/lib/utils';
import {
  Target,
  FileText,
  ShieldCheck,
  MapPin,
  Store,
  ExternalLink,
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
  let currentSales = branchSales.filter((s) => s.periodId === periodId);
  if (!currentSales.length) {
    currentSales = branchSales.filter((s) => s.periodId === 'p-2026-11');
  }

  const totalGross = currentSales.reduce((s, b) => s + (b.grossSales || 0), 0);
  const totalReturns = currentSales.reduce((s, b) => s + (b.returnsAmount || 0), 0);
  const totalNet = currentSales.reduce((s, b) => s + (b.netSales || 0), 0);
  const totalWithVat = currentSales.reduce((s, b) => s + (b.salesWithVat || ((b.netSales || 0) * 1.15)), 0);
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
    },
    'al-rawaf': {
      code: 'BR-02',
      address: 'حي الرواف، بريدة',
      type: 'معرض وصالة مبيعات الرواف',
      badgeColor: '#3B82F6',
    },
    kia: {
      code: 'BR-03',
      address: 'طريق الملك فهد، بريدة',
      type: 'معرض ومركز مبيعات كيا المعتمد',
      badgeColor: '#8B5CF6',
    },
  };

  return (
    <div className="space-y-6 font-sans text-right" dir="rtl">
      {/* 1. Header & Consolidated Three Branches Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 flex items-center justify-center shrink-0 border border-slate-200 bg-white p-1">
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
                <span className="text-[11px] font-bold px-2.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-300">
                  3 فروع نشطة
                </span>
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 bg-blue-50 text-blue-800 border border-blue-300">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                فواتير Z-Reports معتمدة 100%
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1 font-medium">
              أداء المبيعات الميدانية الفعلي ومطابقة الإيرادات المحققة مع مستهدفات الفروع المعتمدة
            </p>
          </div>
        </div>

        {/* Consolidated Total Strip */}
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-300 px-4 py-3 self-start lg:self-center tabular-nums">
          <div>
            <div className="text-[11px] text-slate-600 font-bold">
              إجمالي مبيعات الفروع الميدانية (POS)
            </div>
            <div className="text-base sm:text-lg font-black text-[#0F172A] flex items-center gap-1.5" dir="ltr">
              <span>{formatSAR(totalWithVat, false)}</span>
              <span className="text-xs text-slate-500 font-normal">/ المستهدف: {formatSAR(totalTarget, false)}</span>
            </div>
            <div className="text-[10px] text-slate-500 font-medium">صافي الفواتير (بدون ضريبة): {formatSAR(totalNet, false)}</div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className={cn(
              "text-xs font-black px-3 py-1 border",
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
          };
          const isAboveTarget = branch.variance >= 0;
          const fillRatio = Math.min(1, Math.max(0, branch.achievementPct / 100));

          return (
            <motion.div
              key={branch.branchId}
              {...scrollRevealProps(idx * 0.05)}
              className="border border-slate-300 bg-white overflow-hidden flex flex-col justify-between group tabular-nums hover:border-slate-900 transition-colors"
            >
              {/* TOP: Architectural Dark Header Bar */}
              <div className="relative bg-[#0B1528] text-white p-4 sm:p-5 border-b border-slate-800">
                <div className="absolute top-0 inset-x-0 h-[2px] bg-emerald-500" />

                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={doraLogo}
                      alt="لوجو درة السيارة"
                      className="w-11 h-11 object-contain shrink-0"
                    />

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-base font-black text-white tracking-wide">
                          درة السيارة
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-400/40">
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

                  <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-1 bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">
                    <span className="w-1.5 h-1.5 bg-emerald-400" />
                    معرض نشط
                  </span>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400 font-medium">
                  <span className="flex items-center gap-1 text-slate-300">
                    <Store className="w-3 h-3 text-sky-400" />
                    <span>{meta.type}</span>
                  </span>
                  <span className="text-emerald-400 font-bold">مبيعات ميدانية موثقة</span>
                </div>
              </div>

              {/* MIDDLE: Verified Sales Breakdown */}
              <div className="p-4 sm:p-5 space-y-4 flex-1">
                <div className="p-4 bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-bold">
                    <span>صافي الفواتير (بدون ضريبة):</span>
                    <span
                      className={cn(
                        "px-2 py-0.5 font-bold border",
                        branch.growthVsLastMonth >= 0
                          ? "text-emerald-700 bg-emerald-50 border-emerald-300"
                          : "text-rose-700 bg-rose-50 border-rose-300"
                      )}
                    >
                      {branch.growthVsLastMonth >= 0 ? `+${branch.growthVsLastMonth}%` : `${branch.growthVsLastMonth}%`} نمو
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight" dir="ltr">
                    {formatSAR(branch.netSales, false)}
                  </div>
                  <div className="text-[11px] text-blue-900 font-semibold pt-1 border-t border-slate-200 flex items-center justify-between">
                    <span>المبيعات للتارجت (+15% ضريبة):</span>
                    <span className="font-black">
                      {formatSAR(branch.salesWithVat || (branch.netSales * 1.15), false)}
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
                  <div className="bg-slate-50 p-2.5 border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-medium">إجمالي المبيعات (Gross)</div>
                    <div className="text-xs sm:text-sm font-black text-[#0F172A] mt-1" dir="ltr">
                      {formatSAR(branch.grossSales, false)}
                    </div>
                  </div>
                  <div className="bg-rose-50/70 p-2.5 border border-rose-300">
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
                      className={`font-black text-xs px-2 py-0.5 border ${
                        branch.achievementPct >= 100
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : 'bg-amber-50 text-amber-800 border-amber-300'
                      }`}
                    >
                      {branch.achievementPct.toFixed(2)}% {branch.achievementPct >= 100 ? '✓ تم تحقيقه' : ''}
                    </span>
                  </div>

                  <div className="h-2 bg-slate-100 overflow-hidden border border-slate-300">
                    <motion.div
                      initial={canAnimate ? { scaleX: 0 } : { scaleX: fillRatio }}
                      whileInView={{ scaleX: fillRatio }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.45, ease: ARCHITECTURAL_EASE }}
                      style={{ transformOrigin: 'right center' }}
                      className={`h-full w-full ${branch.achievementPct >= 100 ? 'bg-emerald-600' : 'bg-amber-500'}`}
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
                    onClick={() => onInspectDocument && onInspectDocument(branch.documentId)}
                    className="w-full mt-3 py-2 px-3 bg-slate-50 hover:bg-blue-50 border border-slate-300 hover:border-blue-600 text-slate-700 hover:text-blue-800 transition-colors flex items-center justify-center gap-2 text-xs font-bold"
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
    </div>
  );
}
