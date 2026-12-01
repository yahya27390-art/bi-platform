import React, { useState } from 'react';
import { useCurrentPeriod } from '../../context/BIPeriodContext';
import { MOCK_BRANCH_PERIOD_STATS, MOCK_ECOMMERCE_STATS } from '../../data/mockData';

// ── October 2026 Official Audited Accounting Reports (26011, 26012, 26013) ────
// Dora Cars Rule: Target is calculated on sales inclusive of 15% VAT
const BRANCHES_OCT = [
  {
    id: 'main',
    name: 'الفرع الرئيسي',
    subtitle: 'بريدة — طريق الملك عبد العزيز (26011)',
    emoji: '🏪',
    gradient: 'from-[#0A192F] to-[#0F2744]',
    accentColor: '#0284C7',
    grossSales: 305520.03,
    returns: 30541.57,
    sales: 274978.46,
    salesWithVat: 316225.23,
    target: 350000,
    achievementPct: 90.35,
    tag: 'الرئيسي',
    tagColor: '#0A192F',
    city: 'بريدة',
    products: 'قطع غيار شاملة',
  },
  {
    id: 'hyundai',
    name: 'فرع الرواف',
    subtitle: 'هيونداي — حي الرواف (26012)',
    emoji: '🏬',
    gradient: 'from-[#0369A1] to-[#0284C7]',
    accentColor: '#38BDF8',
    grossSales: 218526.97,
    returns: 27352.17,
    sales: 191174.79,
    salesWithVat: 219851.01,
    target: 250000,
    achievementPct: 87.94,
    tag: 'هيونداي',
    tagColor: '#0369A1',
    city: 'بريدة',
    products: 'قطع هيونداي معتمدة',
  },
  {
    id: 'kia',
    name: 'فرع كيا المعتمد',
    subtitle: 'كيا — طريق الملك فهد (26013)',
    emoji: '🏪',
    gradient: 'from-[#C2410C] to-[#EA580C]',
    accentColor: '#FB923C',
    grossSales: 214917.81,
    returns: 35929.13,
    sales: 178988.68,
    salesWithVat: 205836.98,
    target: 200000,
    achievementPct: 102.92,
    tag: 'كيا',
    tagColor: '#C2410C',
    city: 'بريدة',
    products: 'قطع كيا أصلية (تجاوز التارجت!)',
  },
  {
    id: 'online',
    name: 'متجر سلة أونلاين',
    subtitle: 'doracars.com — سلة',
    emoji: '🛒',
    gradient: 'from-[#065F46] to-[#047857]',
    accentColor: '#34D399',
    grossSales: 28070.00,
    returns: 0.00,
    sales: 26713.62,
    salesWithVat: 30720.66,
    target: 35000,
    achievementPct: 87.77,
    tag: 'أونلاين',
    tagColor: '#065F46',
    city: 'المملكة كاملة',
    products: 'منتجات متجر سلة',
  },
];

// ── September 2026 Official Audited Accounting Reports ─────────────────────────
const BRANCHES_SEP = [
  {
    id: 'main',
    name: 'الفرع الرئيسي',
    subtitle: 'بريدة — طريق الملك عبد العزيز',
    emoji: '🏪',
    gradient: 'from-[#0A192F] to-[#0F2744]',
    accentColor: '#0284C7',
    grossSales: 358779.51,
    returns: 40963.00,
    sales: 317816.51,
    salesWithVat: 365488.99,
    target: 350000,
    achievementPct: 104.43,
    tag: 'الرئيسي',
    tagColor: '#0A192F',
    city: 'بريدة',
    products: 'قطع غيار شاملة',
  },
  {
    id: 'hyundai',
    name: 'فرع الرواف',
    subtitle: 'هيونداي — حي الرواف',
    emoji: '🏬',
    gradient: 'from-[#0369A1] to-[#0284C7]',
    accentColor: '#38BDF8',
    grossSales: 361365.13,
    returns: 69077.00,
    sales: 292288.13,
    salesWithVat: 336131.35,
    target: 250000,
    achievementPct: 134.45,
    tag: 'هيونداي',
    tagColor: '#0369A1',
    city: 'بريدة',
    products: 'قطع هيونداي معتمدة',
  },
  {
    id: 'kia',
    name: 'فرع كيا المعتمد',
    subtitle: 'كيا — طريق الملك فهد',
    emoji: '🏪',
    gradient: 'from-[#C2410C] to-[#EA580C]',
    accentColor: '#FB923C',
    grossSales: 279437.00,
    returns: 37540.00,
    sales: 241897.00,
    salesWithVat: 278181.55,
    target: 200000,
    achievementPct: 139.09,
    tag: 'كيا',
    tagColor: '#C2410C',
    city: 'بريدة',
    products: 'قطع كيا أصلية',
  },
  {
    id: 'online',
    name: 'متجر سلة أونلاين',
    subtitle: 'doracars.com — سلة',
    emoji: '🛒',
    gradient: 'from-[#065F46] to-[#047857]',
    accentColor: '#34D399',
    grossSales: 39888.00,
    returns: 2162.92,
    sales: 37725.08,
    salesWithVat: 43383.84,
    target: 35000,
    achievementPct: 123.95,
    tag: 'أونلاين',
    tagColor: '#065F46',
    city: 'المملكة كاملة',
    products: 'منتجات متجر سلة',
  },
];

// ── August 2026 Official Audited Accounting Reports ───────────────────────────
const BRANCHES_AUG = [
  {
    id: 'main',
    name: 'الفرع الرئيسي',
    subtitle: 'بريدة — طريق الملك عبد العزيز',
    emoji: '🏪',
    gradient: 'from-[#0A192F] to-[#0F2744]',
    accentColor: '#0284C7',
    grossSales: 471748.99,
    returns: 42863.50,
    sales: 428885.49,
    salesWithVat: 493218.31,
    target: 350000,
    achievementPct: 140.92,
    tag: 'الرئيسي',
    tagColor: '#0A192F',
    city: 'بريدة',
    products: 'قطع غيار شاملة',
  },
  {
    id: 'hyundai',
    name: 'فرع الرواف',
    subtitle: 'هيونداي — حي الرواف',
    emoji: '🏬',
    gradient: 'from-[#0369A1] to-[#0284C7]',
    accentColor: '#38BDF8',
    grossSales: 328996.67,
    returns: 37625.00,
    sales: 291371.67,
    salesWithVat: 335077.42,
    target: 250000,
    achievementPct: 134.03,
    tag: 'هيونداي',
    tagColor: '#0369A1',
    city: 'بريدة',
    products: 'قطع هيونداي معتمدة',
  },
  {
    id: 'kia',
    name: 'فرع كيا المعتمد',
    subtitle: 'كيا — طريق الملك فهد',
    emoji: '🏪',
    gradient: 'from-[#C2410C] to-[#EA580C]',
    accentColor: '#FB923C',
    grossSales: 304155.00,
    returns: 34890.00,
    sales: 269265.00,
    salesWithVat: 309654.75,
    target: 200000,
    achievementPct: 154.83,
    tag: 'كيا',
    tagColor: '#C2410C',
    city: 'بريدة',
    products: 'قطع كيا أصلية',
  },
  {
    id: 'online',
    name: 'متجر سلة أونلاين',
    subtitle: 'doracars.com — سلة',
    emoji: '🛒',
    gradient: 'from-[#065F46] to-[#047857]',
    accentColor: '#34D399',
    grossSales: 41783.00,
    returns: 225.00,
    sales: 41558.00,
    salesWithVat: 47791.70,
    target: 35000,
    achievementPct: 136.55,
    tag: 'أونلاين',
    tagColor: '#065F46',
    city: 'المملكة كاملة',
    products: 'منتجات متجر سلة',
  },
];

function TargetProgressBar({ sales, target, accentColor }) {
  const pct = Math.min((sales / target) * 100, 150);
  const achieved = pct >= 100;
  const displayPct = pct.toFixed(1);
  
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500 font-medium">تحقيق التارجت</span>
        <span
          className="font-black text-sm"
          style={{ color: achieved ? '#15803D' : '#DC2626' }}
        >
          {displayPct}%
        </span>
      </div>
      <div className="relative h-3 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="absolute top-0 right-0 h-3 rounded-full transition-all duration-1000"
          style={{
            width: `${Math.min(pct, 100)}%`,
            backgroundColor: achieved ? '#22C55E' : accentColor,
          }}
        />
        {/* Target marker at 100% */}
        <div className="absolute top-0 left-0 h-3 w-px bg-slate-400 opacity-50" style={{ right: '0%' }} />
      </div>
      <div className="flex items-center justify-between text-[10px] text-slate-400">
        <span>التارجت: {target.toLocaleString('ar-SA')} ر.س</span>
        <span className={achieved ? 'text-green-600 font-bold' : 'text-red-500 font-bold'}>
          {achieved ? `▲ فائض ${(sales - target).toLocaleString('ar-SA', { maximumFractionDigits: 0 })} ر.س` : `▼ فجوة ${(target - sales).toLocaleString('ar-SA', { maximumFractionDigits: 0 })} ر.س`}
        </span>
      </div>
    </div>
  );
}

function BranchCard({ branch, isSelected, onSelect, periodLabel = 'الفترة الحالية' }) {
  const salesForTarget = branch.salesWithVat || (branch.sales * 1.15);
  const achievementPct = branch.achievementPct != null ? Number(branch.achievementPct).toFixed(1) : ((salesForTarget / branch.target) * 100).toFixed(1);
  const isAchieved = salesForTarget >= branch.target;

  return (
    <div
      className={`rounded-2xl overflow-hidden shadow-md transition-all duration-300 cursor-pointer ${
        isSelected ? 'ring-2 ring-offset-2 scale-[1.02]' : 'hover:shadow-lg'
      }`}
      style={isSelected ? { ringColor: branch.accentColor } : {}}
      onClick={() => onSelect(branch.id)}
    >
      {/* Shop Header */}
      <div className={`bg-gradient-to-l ${branch.gradient} p-4`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="text-3xl">{branch.emoji}</div>
            <div>
              <div className="font-black text-white text-sm">{branch.name}</div>
              <div className="text-white/60 text-[10px]">{branch.subtitle}</div>
              <div className="text-white/50 text-[9px] mt-0.5">📍 {branch.city}</div>
            </div>
          </div>
          <div className="text-left">
            <span
              className="text-[9px] font-bold px-2 py-0.5 rounded-full text-white"
              style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
            >
              {branch.tag}
            </span>
            <div className="mt-1.5 text-right">
              <div className={`text-xs font-bold ${isAchieved ? 'text-green-300' : 'text-amber-300'}`}>
                {isAchieved ? '✅' : '🎯'} {achievementPct}%
              </div>
            </div>
          </div>
        </div>

        {/* Sales Figure */}
        <div className="mt-3 pt-3 border-t border-white/15">
          <div className="text-white/60 text-[10px]">صافي الفواتير — {periodLabel} (بدون ضريبة)</div>
          <div className="text-white font-black text-xl mt-0.5">
            {branch.sales.toLocaleString('ar-SA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-sm font-bold text-white/70">ر.س</span>
          </div>
          <div className="text-cyan-300 text-[11px] font-bold mt-1">
            المحتسب للتارجت (+15% ضريبة): {salesForTarget.toLocaleString('ar-SA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ر.س
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="bg-white p-3 grid grid-cols-3 gap-2 text-center">
        <div>
          <div className="text-[10px] text-slate-400">إجمالي المبيعات</div>
          <div className="text-xs font-black text-slate-900">{(branch.grossSales / 1000).toFixed(1)}K</div>
        </div>
        <div>
          <div className="text-[10px] text-slate-400">المرتجعات</div>
          <div className="text-xs font-black text-red-600">{branch.returns.toLocaleString('ar-SA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ر.س</div>
        </div>
        <div>
          <div className="text-[10px] text-slate-400">التارجت</div>
          <div className="text-xs font-black text-slate-900">{(branch.target / 1000).toFixed(0)}K</div>
        </div>
      </div>

      {/* Target Progress (always visible) */}
      <div className="bg-slate-50 px-3 pb-3">
        <TargetProgressBar sales={salesForTarget} target={branch.target} accentColor={branch.accentColor} />
      </div>
    </div>
  );
}

export default function OwnerBranchesTab({ viewMode = 'mobile', periodId: propPeriodId }) {
  const [selectedId, setSelectedId] = useState(null);
  const { periodId: ctxPeriodId, activePeriodObj } = useCurrentPeriod();
  const currentPeriodId = propPeriodId || ctxPeriodId || 'p-2026-11';
  const periodLabel = activePeriodObj?.labelAr || activePeriodObj?.label || 'نوفمبر 2026';

  const getDynamicBranches = (pid) => {
    const m = MOCK_BRANCH_PERIOD_STATS['main']?.[pid];
    const r = MOCK_BRANCH_PERIOD_STATS['al-rawaf']?.[pid];
    const k = MOCK_BRANCH_PERIOD_STATS['kia']?.[pid];
    const ecom = MOCK_ECOMMERCE_STATS[pid];
    if (!m || !r || !k) {
      return pid === 'p-2026-10' ? BRANCHES_OCT : pid === 'p-2026-08' ? BRANCHES_AUG : BRANCHES_SEP;
    }
    const buildBranch = (base, stats, ecomFlag = false) => {
      const sales = Number(stats.revenue || 0);
      const salesWithVat = ecomFlag ? sales : Number((stats.revenueWithVat ?? sales * 1.15).toFixed(2));
      const target = Number(stats.targetRevenue || base.target || 200000);
      return {
        ...base,
        grossSales: Number(stats.grossSales || sales),
        returns: Number(stats.returns || 0),
        sales,
        salesWithVat,
        target,
        achievementPct: target > 0 ? Number(((salesWithVat / target) * 100).toFixed(2)) : 0,
      };
    };
    const list = [
      buildBranch(BRANCHES_OCT[0], m),
      buildBranch(BRANCHES_OCT[1], r),
      buildBranch(BRANCHES_OCT[2], k),
    ];
    if (ecom) {
      list.push(buildBranch(BRANCHES_OCT[3], { grossSales: ecom.grossSales, returns: ecom.returns, revenue: ecom.totalRevenue, targetRevenue: 35000 }, true));
    }
    return list;
  };

  const branches = getDynamicBranches(currentPeriodId);

  const totalGross = branches.reduce((s, b) => s + b.grossSales, 0);
  const totalSales = branches.reduce((s, b) => s + b.sales, 0); // صافي المبيعات
  const totalSalesWithVat = branches.reduce((s, b) => s + (b.salesWithVat || (b.sales * 1.15)), 0);
  const totalReturns = branches.reduce((s, b) => s + b.returns, 0);
  const totalTarget = branches.reduce((s, b) => s + b.target, 0) || activePeriodObj?.target || 800000;
  const totalPct = totalTarget > 0 ? ((totalSalesWithVat / totalTarget) * 100).toFixed(1) : '0.0';
  const isOverallAchieved = parseFloat(totalPct) >= 100;

  return (
    <div className="space-y-4 pb-2" dir="rtl">

      {/* ── Summary Header ── */}
      <div className="bg-gradient-to-l from-slate-800 to-slate-900 rounded-2xl p-4 text-white">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center text-xl">🏪</div>
          <div>
            <h2 className="font-black text-base">الفروع والتارجت</h2>
            <p className="text-slate-300 text-xs">
              {periodLabel} — {activePeriodObj?.isAudited ? '4 فروع معتمدة ومطابقة محاسبياً' : 'ربط ومتابعة المبيعات الحية'}
            </p>
          </div>
        </div>

        {/* Aggregate */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-white/10 rounded-xl p-2.5 text-center">
            <div className="text-[10px] text-slate-300">صافي المبيعات</div>
            <div className="font-black text-sm">{(totalSales / 1000).toFixed(1)}K</div>
            <div className="text-[9px] text-slate-400 mt-0.5">الإجمالي {(totalGross / 1000).toFixed(1)}K</div>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5 text-center">
            <div className="text-[10px] text-slate-300">التارجت الكلي</div>
            <div className="font-black text-sm">{(totalTarget / 1000).toFixed(0)}K</div>
            <div className="text-[9px] text-slate-400 mt-0.5">مستهدف الفروع</div>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5 text-center">
            <div className="text-[10px] text-slate-300">إنجاز التارجت</div>
            <div className={`font-black text-sm ${isOverallAchieved ? 'text-green-300' : 'text-amber-300'}`}>{totalPct}%</div>
            <div className={`text-[9px] mt-0.5 ${isOverallAchieved ? 'text-green-400/80' : 'text-amber-300/80'}`}>
              {isOverallAchieved ? 'فائض مستهدف' : 'متبقي للإغلاق'}
            </div>
          </div>
        </div>

        {/* Overall progress bar */}
        <div className="mt-3">
          <div className="h-2 bg-white/15 rounded-full overflow-hidden">
            <div
              className={`h-2 rounded-full transition-all duration-1000 ${isOverallAchieved ? 'bg-green-400' : 'bg-amber-400'}`}
              style={{ width: `${Math.min(parseFloat(totalPct), 100)}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-slate-300 mt-1.5 font-medium">
            <span>إجمالي المرتجعات المعتمدة:</span>
            <span className="font-bold text-red-300 bg-red-950/40 px-2 py-0.5 rounded-full border border-red-800/30">
              {totalReturns.toLocaleString('ar-SA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ر.س
            </span>
          </div>
        </div>
      </div>

      {/* ── Branch Cards ── */}
      <div className={viewMode === 'desktop' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-3'}>
        {branches.map(branch => (
          <BranchCard
            key={branch.id}
            branch={branch}
            periodLabel={periodLabel}
            isSelected={selectedId === branch.id}
            onSelect={(id) => setSelectedId(id === selectedId ? null : id)}
          />
        ))}
      </div>

      {/* ── Branch Ranking ── */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs font-bold text-slate-500">🏆 ترتيب الفروع حسب الإنجاز</div>
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
            المبيعات شاملة 15% ضريبة
          </span>
        </div>
        {[...branches]
          .map(b => {
            const salesForTarget = b.salesWithVat != null ? b.salesWithVat : (b.sales * 1.15);
            const rawPct = b.achievementPct != null ? Number(b.achievementPct) : ((salesForTarget / b.target) * 100);
            return {
              ...b,
              salesForTarget,
              pctNum: rawPct,
              pctStr: rawPct.toFixed(1)
            };
          })
          .sort((a, b) => b.pctNum - a.pctNum)
          .map((b, i) => {
            const medals = ['🥇', '🥈', '🥉', '4️⃣'];
            const isTargetAchieved = b.pctNum >= 100;
            return (
              <div key={b.id} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
                <span className="text-lg">{medals[i] || `${i + 1}`}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-slate-800">{b.name}</span>
                    {isTargetAchieved && (
                      <span className="text-[9px] font-black bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-md">
                        تجاوز التارجت!
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    المحتسب للتارجت: {b.salesForTarget.toLocaleString('ar-SA', { maximumFractionDigits: 0 })} ر.س من {b.target.toLocaleString('ar-SA')} ر.س
                  </div>
                </div>
                <span className={`text-sm font-black ${isTargetAchieved ? 'text-emerald-600' : 'text-slate-700'}`}>
                  {b.pctStr}%
                </span>
              </div>
            );
          })}
      </div>
    </div>
  );
}
