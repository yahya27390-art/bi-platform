import React, { useState } from 'react';
import { formatSAR } from '../../lib/kpiEngine';
import {
  ShieldCheck, AlertTriangle, CheckCircle2, ArrowRightLeft,
  FileText, Calendar, Store, RotateCcw, Building2, CreditCard, ChevronDown, Info
} from 'lucide-react';
import { DORA_RECONCILIATION_LOGS, DORA_PERIODS } from '../../data/doraSchema';
import { useCurrentPeriod } from '../../context/BIPeriodContext';
import { useBITheme } from '../../context/BIThemeContext';

function getLogMeta(log) {
  switch (log.id) {
    case 'rec-nov-01':
      return {
        shortTitle: 'مبيعات الفروع الإجمالية (Gross)',
        heroAmount: 780680.47,
        icon: <Store className="w-4 h-4 text-blue-600" />,
        documentId: 'doc-nov-01',
      };
    case 'rec-nov-02':
      return {
        shortTitle: 'مردودات مبيعات الفروع (Returns)',
        heroAmount: 93619.83,
        icon: <RotateCcw className="w-4 h-4 text-rose-600" />,
        documentId: 'doc-nov-01',
      };
    case 'rec-nov-03':
      return {
        shortTitle: 'هامش الربح الرسمي المعتمد (30.18%)',
        heroAmount: 687060.64,
        icon: <ShieldCheck className="w-4 h-4 text-emerald-600" />,
        documentId: 'doc-nov-01',
      };
    case 'rec-nov-04':
      return {
        shortTitle: 'تارجت الفروع بالضريبة (98.76%)',
        heroAmount: 790119.74,
        icon: <Store className="w-4 h-4 text-indigo-600" />,
        documentId: 'doc-nov-01',
      };
    case 'rec-nov-05':
      return {
        shortTitle: 'مصروفات الحملات الإعلانية (MER 75x)',
        heroAmount: 9151.83,
        icon: <Building2 className="w-4 h-4 text-amber-600" />,
        documentId: 'doc-nov-02',
      };
    case 'rec-nov-06':
      return {
        shortTitle: 'مبيعات متجر سلة المعتمد (43 طلب)',
        heroAmount: 29697.95,
        icon: <CreditCard className="w-4 h-4 text-cyan-600" />,
        documentId: 'doc-nov-05',
      };
    case 'rec-aug-01':
      return {
        shortTitle: 'مبيعات الفروع الإجمالية (Gross)',
        heroAmount: 1104900.66,
        icon: <Store className="w-4 h-4 text-blue-600" />,
        documentId: 'doc-aug-07',
      };
    case 'rec-aug-02':
      return {
        shortTitle: 'مردودات مبيعات الفروع (Returns)',
        heroAmount: 115378.50,
        icon: <RotateCcw className="w-4 h-4 text-rose-600" />,
        documentId: 'doc-aug-08',
      };
    case 'rec-aug-03':
      return {
        shortTitle: 'التحويلات البنكية المباشرة',
        heroAmount: 130931.08,
        icon: <Building2 className="w-4 h-4 text-indigo-600" />,
        documentId: 'doc-aug-09',
      };
    case 'rec-aug-04':
      return {
        shortTitle: 'أقساط تابي وتمارا',
        heroAmount: 93627.00,
        icon: <CreditCard className="w-4 h-4 text-amber-600" />,
        documentId: 'doc-aug-10',
      };
    case 'rec-aug-05':
      return {
        shortTitle: 'صافي مبيعات الشركة والربح',
        heroAmount: 989522.16,
        icon: <ShieldCheck className="w-4 h-4 text-emerald-600" />,
        documentId: 'doc-aug-07',
      };
    case 'rec-oct-01':
      return {
        shortTitle: 'مبيعات الفروع الإجمالية (Gross)',
        heroAmount: 738964.81,
        icon: <Store className="w-4 h-4 text-blue-600" />,
        documentId: 'doc-oct-01',
      };
    case 'rec-oct-02':
      return {
        shortTitle: 'مردودات مبيعات الفروع (Returns)',
        heroAmount: 93822.87,
        icon: <RotateCcw className="w-4 h-4 text-rose-600" />,
        documentId: 'doc-oct-02',
      };
    case 'rec-oct-03':
      return {
        shortTitle: 'صافي مبيعات الفروع الميدانية',
        heroAmount: 645141.93,
        icon: <Store className="w-4 h-4 text-emerald-600" />,
        documentId: 'doc-oct-01',
      };
    case 'rec-oct-04':
      return {
        shortTitle: 'مبيعات متجر سلة (شاملة الضريبة 15%)',
        heroAmount: 26713.62,
        icon: <CreditCard className="w-4 h-4 text-cyan-600" />,
        documentId: 'doc-oct-03',
      };
    case 'rec-oct-05':
      return {
        shortTitle: 'صافي المبيعات الشامل وتحقيق التارجت',
        heroAmount: 768626.84,
        icon: <ShieldCheck className="w-4 h-4 text-emerald-600" />,
        documentId: 'doc-oct-01',
      };
    case 'rec-oct-06':
      return {
        shortTitle: 'مصروفات الحملات الإعلانية',
        heroAmount: 9070.00,
        icon: <Building2 className="w-4 h-4 text-amber-600" />,
        documentId: 'doc-oct-04',
      };
    case 'rec-sep-01':
      return {
        shortTitle: 'صافي مبيعات الفروع ووسائل الدفع',
        heroAmount: 800000.00,
        icon: <Store className="w-4 h-4 text-blue-600" />,
        documentId: 'doc-sep-01',
      };
    case 'rec-sep-02':
      return {
        shortTitle: 'التحويلات وكشف الحساب البنكي',
        heroAmount: 120000.00,
        icon: <Building2 className="w-4 h-4 text-indigo-600" />,
        documentId: 'doc-sep-04',
      };
    default:
      return {
        shortTitle: log.title,
        heroAmount: log.sourceAAmount,
        icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" />,
        documentId: null,
      };
  }
}

export default function ReconciliationCenter({
  logs = DORA_RECONCILIATION_LOGS,
  periodId: propPeriodId,
  onInspectDocument,
}) {
  const { periodId: globalPeriodId, setPeriodId: setGlobalPeriodId } = useCurrentPeriod();
  const { theme } = useBITheme();
  const activePeriod = propPeriodId || globalPeriodId;

  const currentLogs = logs.filter((l) => l.periodId === activePeriod);
  const allMatched = currentLogs.length > 0 && currentLogs.every((l) => !l.hasDiscrepancy);

  // Hover and click expansion states
  const [hoveredId, setHoveredId] = useState(null);
  const [lockedId, setLockedId] = useState(null);

  const toggleLock = (id) => {
    setLockedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className={`rounded-3xl border p-4 sm:p-6 space-y-4 tabular-nums transition-colors duration-300 ${theme.surfaceClass}`} dir="rtl">
      {/* Clean Executive Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3.5 ${theme.dividerClass}`}>
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className={`w-10 h-10 border flex items-center justify-center ${
            theme.isDark ? 'bg-white/10 border-white/15 text-white' : 'bg-slate-900 border-slate-900 text-white'
          }`}>
            <ArrowRightLeft className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className={`text-base sm:text-lg font-black ${theme.isDark ? 'text-white' : 'text-[#0F172A]'}`}>
                مركز المطابقة وتدقيق الفروقات
              </h3>
              {currentLogs.length === 0 ? (
                <span className={`text-[11px] font-bold border px-2.5 py-0.5 flex items-center gap-1 ${
                  theme.isDark ? 'bg-white/5 text-slate-300 border-white/15' : 'bg-slate-100 text-slate-700 border-slate-300'
                }`}>
                  <Info className={`w-3.5 h-3.5 ${theme.mutedText}`} />
                  بانتظار إغلاق دفاتر الشهر
                </span>
              ) : allMatched ? (
                <span className={`text-[11px] font-bold border px-2.5 py-0.5 flex items-center gap-1 ${
                  theme.isDark ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                }`}>
                  <CheckCircle2 className={`w-3.5 h-3.5 ${theme.isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
                  تطابق تام بنسبة 100%
                </span>
              ) : (
                <span className={`text-[11px] font-bold border px-2.5 py-0.5 flex items-center gap-1 ${
                  theme.isDark ? 'bg-amber-500/15 text-amber-300 border-amber-500/30' : 'bg-amber-50 text-amber-800 border-amber-300'
                }`}>
                  <AlertTriangle className={`w-3.5 h-3.5 ${theme.isDark ? 'text-amber-400' : 'text-amber-600'}`} />
                  يوجد فروقات تتطلب مراجعة
                </span>
              )}
            </div>
            <span className={`text-[11px] font-medium ${theme.mutedText}`}>
              مرر الماوس فوق أي بطاقة لعرض تفاصيل ومصادر التطابق
            </span>
          </div>
        </div>

        {/* Period Switcher */}
        <div className={`flex flex-wrap items-center gap-1 p-0.5 border self-start sm:self-auto ${theme.subSurfaceClass}`}>
          <Calendar className={`w-3.5 h-3.5 mr-1.5 ml-1 ${theme.mutedText}`} />
          {DORA_PERIODS.slice(0, 4).map((p) => (
            <button
              key={p.id}
              onClick={() => setGlobalPeriodId(p.id)}
              className={`px-3 py-1 text-xs font-bold transition-colors ${
                activePeriod === p.id
                  ? theme.activeTabBg
                  : theme.inactiveTabText
              }`}
            >
              {p.labelAr}
            </button>
          ))}
        </div>
      </div>

      {/* Clean Cards Grid or Empty State */}
      {currentLogs.length === 0 ? (
        <div className={`p-8 text-center border border-dashed ${theme.subSurfaceClass}`}>
          <p className={`text-sm font-bold ${theme.isDark ? 'text-slate-200' : 'text-slate-700'}`}>لا توجد سجلات مطابقة مسجلة لهذا الشهر حالياً</p>
          <p className={`text-xs mt-1 ${theme.mutedText}`}>تتم المطابقة وتدقيق الفروقات آلياً فور إغلاق دفاتر الصندوق ورفع المستندات الرسمية.</p>
        </div>
      ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5 items-start">
        {currentLogs.map((log) => {
          const meta = getLogMeta(log);
          const isExpanded = hoveredId === log.id || lockedId === log.id;

          return (
            <div
              key={log.id}
              onMouseEnter={() => setHoveredId(log.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => toggleLock(log.id)}
              className={`group relative rounded-2xl border transition-colors p-4 cursor-pointer select-none ${
                isExpanded
                  ? `${theme.surfaceClass} ${theme.isDark ? 'border-white/50' : 'border-slate-900'} z-20`
                  : `${theme.subSurfaceClass} ${theme.hoverSurfaceClass}`
              }`}
            >
              {/* Card Top: Icon & Match Tag */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className={`w-7 h-7 border flex items-center justify-center shrink-0 ${
                    theme.isDark ? 'bg-white/[0.04] border-white/15' : 'bg-white border-slate-300'
                  }`}>
                    {meta.icon}
                  </div>
                  <h4 className={`text-xs font-black truncate ${theme.isDark ? 'text-slate-100' : 'text-[#0F172A]'}`} title={meta.shortTitle}>
                    {meta.shortTitle}
                  </h4>
                </div>

                <span className={`text-[10px] font-bold px-2 py-0.5 shrink-0 border ${
                  theme.isDark
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                }`}>
                  {log.hasDiscrepancy ? 'قيد المراجعة' : '✓ 100%'}
                </span>
              </div>

              {/* Big Hero Number Only */}
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <div className={`text-lg sm:text-xl font-black tracking-tight tabular-nums ${theme.isDark ? 'text-white' : 'text-[#0F172A]'}`}>
                  {formatSAR(meta.heroAmount, false)}
                </div>

                <div
                  className={`flex items-center gap-0.5 text-[11px] font-bold transition-transform duration-200 ${
                    isExpanded
                      ? `${theme.isDark ? 'text-emerald-400' : 'text-blue-700'} rotate-180`
                      : `${theme.faintText} ${theme.isDark ? 'group-hover:text-white' : 'group-hover:text-slate-700'}`
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>

              {/* Smooth Dropdown Details Reveal (تظهر بصورة منسدلة عند الوقف) */}
              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  isExpanded ? `grid-rows-[1fr] opacity-100 mt-3 pt-3 border-t ${theme.dividerClass}` : 'grid-rows-[0fr] opacity-0 mt-0 pt-0 border-t-0'
                }`}
              >
                <div className="overflow-hidden space-y-2.5 text-xs text-right">
                  {/* Full Title */}
                  <div className={`text-[11px] font-bold leading-snug ${theme.isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                    {log.title}
                  </div>

                  {/* Match Degree & Discrepancy */}
                  <div className={`flex items-center justify-between border px-2.5 py-1.5 text-[11px] ${
                    theme.isDark
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200'
                      : 'bg-emerald-50/80 border-emerald-200/80 text-emerald-900'
                  }`}>
                    <span className="font-bold">مدى التطابق:</span>
                    <span className={`font-black ${theme.isDark ? 'text-emerald-300' : 'text-emerald-800'}`}>
                      {log.discrepancy === 0 ? 'تطابق قطعي (فارق 0.00 ر.س)' : formatSAR(log.discrepancy, false)}
                    </span>
                  </div>

                  {/* Source Breakdown Comparison */}
                  <div className={`space-y-1 p-2.5 border ${theme.subSurfaceClass}`}>
                    <div className={`flex items-center justify-between text-[10px] ${theme.mutedText}`}>
                      <span className="truncate ml-1 font-medium">{log.sourceALabel}:</span>
                      <span className={`font-black shrink-0 ${theme.isDark ? 'text-white' : 'text-[#0F172A]'}`}>
                        {formatSAR(log.sourceAAmount, false)}
                      </span>
                    </div>
                    <div className={`flex items-center justify-between text-[10px] border-t pt-1 ${theme.dividerClass} ${theme.mutedText}`}>
                      <span className="truncate ml-1 font-medium">{log.sourceBLabel}:</span>
                      <span className={`font-black shrink-0 ${theme.isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                        {formatSAR(log.sourceBAmount, false)}
                      </span>
                    </div>
                  </div>

                  {/* Description / Notes */}
                  <div className={`text-[11px] leading-relaxed font-medium p-2 border ${theme.subSurfaceClass} ${theme.mutedText}`}>
                    {log.notes}
                  </div>

                  {/* Evidence Viewer Link if document exists */}
                  {meta.documentId && onInspectDocument && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspectDocument(meta.documentId);
                      }}
                      className={`w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 border text-[11px] font-bold transition-colors ${
                        theme.isDark
                          ? 'bg-white/10 hover:bg-white/15 text-white border-white/20'
                          : 'bg-blue-50 hover:bg-blue-100 text-blue-800 border-blue-200'
                      }`}
                    >
                      <FileText className={`w-3.5 h-3.5 ${theme.isDark ? 'text-emerald-400' : 'text-blue-600'}`} />
                      <span>معاينة المستند المعتمد</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
}
