import { useTargets, useExecutiveKPIs, useAdMetrics, useEcommerceStats, useBranchesWithPerformance } from '../hooks/useBIData';
import { formatSAR, formatNum, formatMultiplier, calcTargetAchievement } from '../lib/kpiEngine';
import { MetricRing } from '../components/charts/Charts';
import { CardSkeleton, SectionHeader } from '../components/shared/SharedComponents';
import { BIRoleGuard } from '../components/shared/BIRoleGuard';
import { cn } from '@/lib/utils';
import { CheckCircle, AlertCircle, XCircle, Award } from 'lucide-react';
import { useCurrentPeriod } from '../context/BIPeriodContext';

function TargetRow({ label, actual, target, format = 'sar', color = '#059669', subtitle }) {
  const pct = calcTargetAchievement(actual, target);
  const StatusIcon = pct >= 95 ? CheckCircle : pct >= 75 ? AlertCircle : XCircle;
  const statusColor = pct >= 95 ? 'text-emerald-700' : pct >= 75 ? 'text-amber-700' : 'text-red-700';

  const displayActual = format === 'sar' ? formatSAR(actual, false)
    : format === 'multiplier' ? formatMultiplier(actual)
    : format === 'percent' ? `${(actual ?? 0).toFixed(2)}%`
    : formatNum(actual);

  const displayTarget = format === 'sar' ? formatSAR(target, false)
    : format === 'multiplier' ? formatMultiplier(target)
    : format === 'percent' ? `${(target ?? 0).toFixed(2)}%`
    : formatNum(target);

  return (
    <div className="flex items-center gap-4 py-3.5 border-b border-slate-100 last:border-0">
      <StatusIcon className={cn('w-4 h-4 shrink-0', statusColor)} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1.5 gap-2">
          <div className="flex flex-col min-w-0">
            <span className="text-sm text-slate-800 font-bold">{label}</span>
            {subtitle && <span className="text-[11px] text-slate-500 font-medium">{subtitle}</span>}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs text-slate-500 font-medium" dir="ltr">{displayActual} / {displayTarget}</span>
            <span className={cn('text-sm font-black', statusColor)}>{pct.toFixed(1)}%</span>
          </div>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-1000"
            style={{ width: `${Math.min(pct, 100)}%`, background: color }} />
        </div>
      </div>
    </div>
  );
}

export default function Targets() {
  const { periodId, setPeriodId, periods } = useCurrentPeriod();
  const { data: targets }       = useTargets(periodId);
  const { data: kpis, loading } = useExecutiveKPIs(periodId);
  const { data: adMetrics }     = useAdMetrics(periodId);
  const { data: ecomStats }     = useEcommerceStats(periodId);
  const { data: branchesPerf }  = useBranchesWithPerformance(periodId);
  const currentPeriod           = periods?.find(p => p.id === periodId);

  const getBranch = (id) => branchesPerf?.find(b => b.id === id) || {};
  const mainB = getBranch('main');
  const rawafB = getBranch('al-rawaf');
  const kiaB = getBranch('kia');

  // Dora Cars Business Rule: Branch targets are evaluated on net sales inclusive of 15% VAT
  const mainRaw = mainB.revenue || 0;
  const rawafRaw = rawafB.revenue || 0;
  const kiaRaw = kiaB.revenue || 0;
  const mainBranchRev = mainB.revenueWithVat || (mainRaw * 1.15);
  const rawafBranchRev = rawafB.revenueWithVat || (rawafRaw * 1.15);
  const kiaBranchRev = kiaB.revenueWithVat || (kiaRaw * 1.15);
  const totalBranchRaw = mainRaw + rawafRaw + kiaRaw;
  const totalBranchRev = mainBranchRev + rawafBranchRev + kiaBranchRev;
  const totalBranchTarget = (mainB.targetRevenue || 350000) + (rawafB.targetRevenue || 250000) + (kiaB.targetRevenue || 200000);
  const overallBranchPct = calcTargetAchievement(totalBranchRev, totalBranchTarget);

  const achievedBranches = [
    { name: 'الرئيسي', pct: calcTargetAchievement(mainBranchRev, mainB.targetRevenue || 350000) },
    { name: 'الرواف', pct: calcTargetAchievement(rawafBranchRev, rawafB.targetRevenue || 250000) },
    { name: 'كيا', pct: calcTargetAchievement(kiaBranchRev, kiaB.targetRevenue || 200000) },
  ].filter(b => b.pct >= 100);

  const googleMetrics = adMetrics?.find(p => p.slug === 'google');
  const metaMetrics   = adMetrics?.find(p => p.slug === 'meta');
  const tiktokMetrics = adMetrics?.find(p => p.slug === 'tiktok');
  const omnichannelSpend = (metaMetrics?.spend || 0) + (tiktokMetrics?.spend || 0);
  const omnichannelRev = (metaMetrics?.attributedRevenue || 0) + (tiktokMetrics?.attributedRevenue || 0);
  const omnichannelROAS = omnichannelSpend > 0 ? omnichannelRev / omnichannelSpend : (targets?.omnichannelROAS || 0);
  const blendedMER = kpis?.totalAdSpend > 0 ? (kpis.totalRevenue / kpis.totalAdSpend) : (targets?.blendedMER || 0);

  return (
    <BIRoleGuard permission="canViewTargets">
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900">المستهدفات البيعية ونسب الإنجاز (Targets & Performance)</h1>
            <p className="text-slate-500 text-sm mt-1">{currentPeriod?.labelAr || currentPeriod?.label} · متابعة دقيقة لمستهدفات الفروع والمبيعات والتسويق</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-2xl p-1 shadow-inner">
            {periods?.slice(0, 4).map(p => (
              <button key={p.id} onClick={() => setPeriodId(p.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${periodId === p.id ? 'bg-[#0F172A] text-white shadow-md' : 'text-slate-600 hover:text-slate-900'}`}>
                {p.labelAr || p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Executive Banner (100% Period-Dynamic) */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black shadow">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="text-emerald-950 font-black text-base">
                {`${currentPeriod?.labelAr || currentPeriod?.label}: تحقيق ${overallBranchPct.toFixed(1)}% من تارجت الفروع`}
                {achievedBranches.length > 0
                  ? ` — تجاوز التارجت: ${achievedBranches.map(b => `${b.name} (${b.pct.toFixed(1)}%)`).join(' · ')}`
                  : ''}
              </div>
              <div className="text-emerald-800 text-xs mt-0.5 font-medium">
                {`قاعدة التارجت المعتمدة: تحتسب المستهدفات على صافي المبيعات شاملة 15% ضريبة (${formatSAR(totalBranchRev, false)} محقق مقابل ${formatSAR(totalBranchTarget, false)} مستهدف · صافي الفواتير بدون ضريبة: ${formatSAR(totalBranchRaw, false)})`}
              </div>
            </div>
          </div>
        </div>

        {loading || !kpis ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : (
          <>
            {/* Rings Overview */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <SectionHeader title="نظرة سريعة على المستهدفات الكلية للشركة" className="mb-8" />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 justify-items-center">
                <MetricRing value={totalBranchRev} target={totalBranchTarget} color="#059669" size={100} label="المبيعات للتارجت (+15%)" />
                <MetricRing value={kpis.branchOrders || kpis.totalOrders} target={targets?.orders || 3000} color="#2563EB" size={100} label="فواتير الفروع" />
                <MetricRing value={kpis.newCustomers} target={targets?.newCustomers || 1200} color="#0F172A" size={100} label="عملاء ومحادثات" />
                <MetricRing value={kpis.overallROAS} target={targets?.roas || 12} color="#D97706" size={100} label="ROAS المجمّع" />
                <MetricRing value={kpis.totalAdSpend} target={targets?.adSpend || kpis.totalAdSpend} color="#EA580C" size={100} label="الإنفاق الإعلاني" />
                <MetricRing value={blendedMER} target={targets?.blendedMER || 75} color="#7C3AED" size={100} label="Blended MER ×" />
              </div>
            </div>

            {/* Detailed Targets */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Branch targets */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <SectionHeader title="مستهدفات الفروع الميدانية (Branch Targets)" />
                  <span className="text-[10px] font-bold text-blue-800 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                    صافي المبيعات شامل 15% ضريبة
                  </span>
                </div>
                <div>
                  <TargetRow
                    label="إجمالي مبيعات الفروع المجمعة"
                    subtitle={`شامل 15% ضريبة: ${formatSAR(totalBranchRev, false)} · صافي بدون ضريبة: ${formatSAR(totalBranchRaw, false)}`}
                    actual={totalBranchRev}
                    target={totalBranchTarget}
                    format="sar"
                    color="#059669"
                  />
                  <TargetRow
                    label="الفرع الرئيسي (Main Branch)"
                    subtitle={`شامل 15% ضريبة: ${formatSAR(mainBranchRev, false)} · صافي بدون ضريبة: ${formatSAR(mainRaw, false)}${mainBranchRev >= (mainB.targetRevenue || 350000) ? ' — تجاوز التارجت ✅' : ''}`}
                    actual={mainBranchRev}
                    target={mainB.targetRevenue || 350000}
                    format="sar"
                    color="#2563EB"
                  />
                  <TargetRow
                    label="فرع الرواف (Al Rawaf Branch)"
                    subtitle={`شامل 15% ضريبة: ${formatSAR(rawafBranchRev, false)} · صافي بدون ضريبة: ${formatSAR(rawafRaw, false)}${rawafBranchRev >= (rawafB.targetRevenue || 250000) ? ' — تجاوز التارجت ✅' : ''}`}
                    actual={rawafBranchRev}
                    target={rawafB.targetRevenue || 250000}
                    format="sar"
                    color="#059669"
                  />
                  <TargetRow
                    label="فرع كيا (Kia Branch)"
                    subtitle={`شامل 15% ضريبة: ${formatSAR(kiaBranchRev, false)} · صافي بدون ضريبة: ${formatSAR(kiaRaw, false)}${kiaBranchRev >= (kiaB.targetRevenue || 200000) ? ' — تجاوز التارجت ✅' : ''}`}
                    actual={kiaBranchRev}
                    target={kiaB.targetRevenue || 200000}
                    format="sar"
                    color="#0F172A"
                  />
                </div>
              </div>

              {/* Financial & Business targets */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <SectionHeader title="مستهدفات الربحية والأعمال (Financial OKRs)" className="mb-4" />
                <div>
                  <TargetRow
                    label="صافي مبيعات الشركة (بدون ضريبة)"
                    subtitle="الأساس المحاسبي لقائمة الدخل والأرباح بعد خصم المردودات"
                    actual={kpis.totalRevenue}
                    target={targets?.revenue || 800000}
                    format="sar"
                    color="#059669"
                  />
                  <BIRoleGuard permission="canViewFinancialsFull" fallback={null}>
                    <TargetRow
                      label={`صافي الربح الفعلي (هامش ${Number(kpis.netProfitMarginPct || 0).toFixed(2)}%)`}
                      subtitle={`مجمل الربح ${formatSAR(kpis.grossProfit, false)} مطروحاً منه مصاريف التشغيل والإعلان`}
                      actual={kpis.netProfit}
                      target={targets?.netProfit || kpis.netProfit}
                      format="sar"
                      color="#1E3A8A"
                    />
                  </BIRoleGuard>
                  <TargetRow
                    label="إجمالي فواتير الفروع المعتمدة"
                    actual={kpis.branchOrders || kpis.totalOrders}
                    target={targets?.orders || 3000}
                    format="number"
                    color="#2563EB"
                  />
                  <TargetRow
                    label="محادثات واتساب والعملاء المستقطبون"
                    actual={kpis.newCustomers}
                    target={targets?.newCustomers || 1200}
                    format="number"
                    color="#0F172A"
                  />
                </div>
              </div>

              {/* Ad targets with Full Omnichannel Attribution */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <SectionHeader title="مستهدفات الحملات الإعلانية ونموذج الإسناد البيعي" />
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg w-fit">
                    إسناد متكامل (Omnichannel)
                  </span>
                </div>
                <div>
                  <TargetRow
                    label="مضاعف كفاءة التسويق الشامل (Blended MER)"
                    subtitle={`صافي مبيعات الشركة (${formatSAR(kpis.totalRevenue, false)}) ÷ الإنفاق الإعلاني (${formatSAR(kpis.totalAdSpend, false)})`}
                    actual={blendedMER}
                    target={targets?.blendedMER || 75}
                    format="multiplier"
                    color="#D97706"
                  />
                  <TargetRow
                    label="ميزانية الإنفاق الإعلاني المعتمدة"
                    subtitle={`جوجل (${formatSAR(googleMetrics?.spend || 0, false)}) + ميتا (${formatSAR(metaMetrics?.spend || 0, false)}) + تيك توك (${formatSAR(tiktokMetrics?.spend || 0, false)})`}
                    actual={kpis.totalAdSpend}
                    target={targets?.adSpend || kpis.totalAdSpend}
                    format="sar"
                    color="#EA580C"
                  />
                  <TargetRow
                    label="المبيعات المسندة لقنوات التواصل (ميتا + تيك توك)"
                    subtitle="مبيعات المحادثات والحوالات البنكية والتقسيط المسندة للحملات"
                    actual={omnichannelRev}
                    target={targets?.omnichannelRevenue || omnichannelRev || 100000}
                    format="sar"
                    color="#8B5CF6"
                  />
                  <TargetRow
                    label="العائد الإعلاني لميتا وتيك توك (Messaging ROAS)"
                    subtitle={`المبيعات المسندة (${formatSAR(omnichannelRev, false)}) ÷ إنفاق القناتين (${formatSAR(omnichannelSpend, false)})`}
                    actual={omnichannelROAS}
                    target={targets?.omnichannelROAS || 25}
                    format="multiplier"
                    color="#2563EB"
                  />
                  <TargetRow
                    label="ROAS إعلانات جوجل (المتجر)"
                    subtitle={`إنفاق جوجل: ${formatSAR(googleMetrics?.spend || 0, false)}`}
                    actual={googleMetrics?.roas || targets?.googleROAS || 0}
                    target={targets?.googleROAS || 5}
                    format="multiplier"
                    color="#059669"
                  />
                  <TargetRow
                    label="تحويلات وإحالات جوجل (خرائط الفروع والمتجر)"
                    subtitle={`متوسط تكلفة الإحالة: ${formatSAR(googleMetrics?.cpa || googleMetrics?.costPerConversion || 0, false)}`}
                    actual={googleMetrics?.conversions || 0}
                    target={targets?.googleConversions || googleMetrics?.conversions || 1500}
                    format="number"
                    color="#059669"
                  />
                </div>
              </div>

              {/* Ecommerce target */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <SectionHeader title="مستهدفات متجر سلة الإلكتروني" className="mb-4" />
                <div>
                  <TargetRow
                    label="مبيعات متجر سلة الموثقة"
                    actual={ecomStats?.totalRevenue ?? kpis.ecommerceRevenue ?? 0}
                    target={targets?.ecommerceRevenue || ecomStats?.totalRevenue || 25000}
                    format="sar"
                    color="#2563EB"
                  />
                  <TargetRow
                    label="عدد طلبات المتجر"
                    actual={ecomStats?.totalOrders ?? kpis.totalOrders ?? 0}
                    target={ecomStats?.totalOrders || 40}
                    format="number"
                    color="#059669"
                  />
                  <TargetRow
                    label="معدل التحويل (Conversion Rate)"
                    actual={ecomStats?.conversionRate ?? kpis.conversionRate ?? 0}
                    target={1.0}
                    format="percent"
                    color="#0F172A"
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </BIRoleGuard>
  );
}
