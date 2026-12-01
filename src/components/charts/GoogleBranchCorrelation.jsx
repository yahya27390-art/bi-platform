import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { formatSAR, formatNum } from '../../lib/kpiEngine';
import {
  Compass, TrendingUp, Info, Store, Target, CheckCircle, Award,
  Smartphone, Network, Key, Search, ExternalLink, Image, X, ChevronRight
} from 'lucide-react';
import { useCurrentPeriod } from '../../context/BIPeriodContext';

const GOOGLE_EVIDENCE_CARDS = [
  { id: 'timeline', title: 'السلسلة الزمنية ونظرة عامة', file: 'السلسلة_الزمنية(2026.08.01-2026.08.31).png', desc: 'بطاقة النظرة العامة: إنفاق 4.66K ر.س، 2.16K إحالة ناجحة، CPA 2.16 ر.س، CTR 5.11%' },
  { id: 'campaigns', title: 'أداء الحملات التفصيلي', file: 'الحملات(2026.08.01-2026.08.31).png', desc: 'حملات البحث وخرائط Google لكيا وهيونداي والفرع الرئيسي' },
  { id: 'devices', title: 'أداء الأجهزة (Devices)', file: 'الأجهزة(2026.08.01-2026.08.31).png', desc: 'الهواتف الجوالة تقود 95.8% من التكلفة و 97.4% من النقرات' },
  { id: 'networks', title: 'توزيع الشبكات (Networks)', file: 'الشبكات(2026.08.01-2026.08.31).png', desc: 'الشبكة المتقاطعة والخرائط تمثل 62.9% من الإنفاق وشبكة البحث 37.1%' },
  { id: 'keywords', title: 'الكلمات الرئيسية (Keywords)', file: 'كلمات_البحث_الرئيسية(2026.08.01-2026.08.31).png', desc: 'قطع غيار هيونداي (1,307 نقرة)، كيا (701 نقرة)، سوناتا (209 نقرات)' },
  { id: 'queries', title: 'عمليات البحث الفعلية', file: 'عمليات_البحث(2026.08.01-2026.08.31).png', desc: 'الكلمات التي كتبها العملاء: قطع غيار هيونداي، قطع غيار كيا اصلي، دره السياره' },
  { id: 'changes', title: 'أكبر التغييرات (Biggest Changes)', file: 'أكبر_التغييرات(2026.08.01-2026.08.31).png', desc: 'نمو إنفاق خرائط Google Maps بنسبة +76.5% لدعم الفروع' },
];

export default function GoogleBranchCorrelation({ data, periodId: propPeriodId }) {
  const { periodId: globalPeriodId } = useCurrentPeriod();
  const activePeriod = propPeriodId || globalPeriodId;
  const [activeEvidence, setActiveEvidence] = useState(null);

  const isNov = activePeriod === 'p-2026-11';
  const isOct = activePeriod === 'p-2026-10';
  const isSep = activePeriod === 'p-2026-09';

  const correlationDataNov = {
    periodLabel: 'نوفمبر 2026',
    monthNum: 11,
    googleSpend: 4342.97,
    googleImpressions: 109533,
    googleInteractions: 8564,
    googleClicks: 8564,
    googleConversions: 1593,
    googleCpa: 2.73,
    googleCtr: 7.82,
    googleSearchCtr: 7.82,
    googleAvgCpc: 0.51,
    mobileShare: 97.2,
    crossNetworkShare: 56.9,
    searchShare: 43.1,
    campaignsText: 'حملة DEC Search (1,869.98 ر.س) • خرائط الرئيسي (1,058.09 ر.س) • خرائط كيا (826.68 ر.س) • خرائط هيونداي الرواف (588.21 ر.س).',
    insightText: 'حقق حساب Google Ads لشهر نوفمبر 2026 إنفاقاً قدره 4,342.97 ر.س أثمر عن 109,533 ظهور و8,564 نقرة و1,593 تحويلة/اتصال مباشر للفروع، مما ساند تحقيق مبيعات فروع شاملة الضريبة بقيمة 790,119.74 ر.س (98.76% من التارجت) وتجاوز فرعي الرئيسي وكيا التارجت المعتمد.',
    physicalBranchesGrossSales: 780680.47,
    physicalBranchesReturns: 93619.83,
    physicalBranchesNetSales: 687060.64,
    physicalBranchesSalesWithVat: 790119.74,
    physicalBranchesTarget: 800000,
    weeklyCategories: [
      'الأسبوع 1 (1 - 7 نوفمبر)',
      'الأسبوع 2 (8 - 14 نوفمبر)',
      'الأسبوع 3 (15 - 21 نوفمبر)',
      'الأسبوع 4 (22 - 30 نوفمبر)'
    ],
    weeklySales: [176000, 179000, 168000, 164060.64],
    weeklySpend: [1085, 1120, 1065, 1072.97],
    branchBreakdown: [
      {
        nameAr: 'الفرع الرئيسي',
        grossSales: 344765.15,
        returns: 36383.46,
        netSales: 308381.69,
        salesWithVat: 354629.20,
        target: 350000,
        achievement: 101.32,
        surplus: 4629.20,
        color: '#2563EB'
      },
      {
        nameAr: 'فرع الرواف',
        grossSales: 232802.23,
        returns: 32553.04,
        netSales: 200249.19,
        salesWithVat: 230286.50,
        target: 250000,
        achievement: 92.11,
        surplus: -19713.50,
        color: '#059669'
      },
      {
        nameAr: 'فرع كيا',
        grossSales: 203113.09,
        returns: 24674.78,
        netSales: 178438.31,
        salesWithVat: 205204.04,
        target: 200000,
        achievement: 102.60,
        surplus: 5204.04,
        color: '#0F172A'
      },
    ],
  };

  const correlationDataOct = {
    periodLabel: 'أكتوبر 2026',
    monthNum: 10,
    googleSpend: 5105.97,
    googleImpressions: 135797,
    googleInteractions: 40619,
    googleClicks: 9662,
    googleConversions: 40619,
    googleCpa: 0.13,
    googleCtr: 29.91,
    googleSearchCtr: 16.76,
    googleAvgCpc: 0.13,
    mobileShare: 97.0,
    crossNetworkShare: 60.9,
    searchShare: 39.1,
    campaignsText: 'حملة DEC Search (1,996.19 ر.س و5,250 نقرة) • خرائط Google كيا (1,180.87 ر.س و30,153 تفاعل) • خرائط Google الرئيسي (1,028.00 ر.س و3,993 تفاعل) • خرائط Google هيونداي الرواف (900.91 ر.س و1,223 تفاعل).',
    insightText: 'أكد التقرير المعتمد لـ Google Ads لشهر أكتوبر 2026 إنفاق 5,105.97 ر.س مسجلاً 40,619 تفاعل وزيارة محلية بمعدل تفاعل قياسي 29.91% ونسبة نقر 16.76% على شبكة البحث (5,250 نقرة على حملة DEC Search لمتجر سلة). واستحوذت الهواتف المحمولة على 97.0% من الإنفاق، وركزت ميزانية الخرائط (60.9%) على توجيه العملاء مباشرة إلى فروع صناعية السليم، الرواف، وفرع كيا لدعم مبيعات الفروع الميدانية البالغة 645,141.93 ر.س صافي (741,913.22 ر.س شامل الضريبة بمعدل إنجاز 92.74%).',
    physicalBranchesGrossSales: 738964.80,
    physicalBranchesReturns: 93822.87,
    physicalBranchesNetSales: 645141.93,
    physicalBranchesSalesWithVat: 741913.22,
    physicalBranchesTarget: 800000,
    weeklyCategories: [
      'الأسبوع 1 (1 - 7 أكتوبر)',
      'الأسبوع 2 (8 - 14 أكتوبر)',
      'الأسبوع 3 (15 - 21 أكتوبر)',
      'الأسبوع 4 (22 - 31 أكتوبر)'
    ],
    weeklySales: [155000, 162000, 178000, 150142],
    weeklySpend: [1180, 1150, 1320, 1455.97],
    branchBreakdown: [
      {
        nameAr: 'الفرع الرئيسي',
        grossSales: 305520.03,
        returns: 30541.57,
        netSales: 274978.46,
        salesWithVat: 316225.23,
        target: 350000,
        achievement: 90.35,
        surplus: -33774.77,
        color: '#2563EB'
      },
      {
        nameAr: 'فرع الرواف',
        grossSales: 218526.97,
        returns: 27352.17,
        netSales: 191174.79,
        salesWithVat: 219851.01,
        target: 250000,
        achievement: 87.94,
        surplus: -30148.99,
        color: '#10B981'
      },
      {
        nameAr: 'فرع كيا',
        grossSales: 214917.81,
        returns: 35929.13,
        netSales: 178988.68,
        salesWithVat: 205836.98,
        target: 200000,
        achievement: 102.92,
        surplus: 5836.98,
        color: '#8B5CF6'
      }
    ]
  };

  const correlationDataAug = {
    periodLabel: 'أغسطس 2026',
    monthNum: 8,
    googleSpend: 4660.27,
    googleImpressions: 234672,
    googleInteractions: 89820,
    googleConversions: 2160,
    googleCpa: 2.16,
    googleCtr: 5.11,
    googleSearchCtr: 13.71,
    googleAvgCpc: 0.05,
    mobileShare: 95.8,
    crossNetworkShare: 62.9,
    searchShare: 37.1,
    campaignsText: 'DEC Search (1,730.97 ر.س)، Google Maps العامة (1,146.32 ر.س)، Google Maps Hyundai (807.52 ر.س)، Google Maps KIA (590.56 ر.س).',
    insightText: 'تؤكد بطاقة السلسلة الزمنية الرسمية لـ Google Ads أن شهر أغسطس حقق 2,160 إحالة ناجحة بتكلفة متدنية جداً 2.16 ر.س للإحالة ومعدل نقر 5.11% (و 13.71% على شبكة البحث)، بإنفاق إجمالي بلغ 4,660.27 ر.س. كما تثبت بطاقة الأجهزة أن 95.8% من حركة الإنفاق و 97.4% من النقرات تمت عبر الهواتف الذكية، وبطاقة الشبكات تثبت أن 62.9% من التكلفة وجهت لخرائط الفروع (Performance Max & Local Maps)، مما وجه آلاف السائقين لزيارة وشراء قطع الغيار من الفروع الثلاثة مباشرة (الرئيسي 428.9K ر.س، الرواف 291.4K ر.س، كيا 269.3K ر.س) لتحقيق إجمالي مبيعات 989,522.16 ر.س وفائض +189,522.16 ر.س عن التارجت.',
    physicalBranchesGrossSales: 1104900.66,
    physicalBranchesReturns: 115378.50,
    physicalBranchesNetSales: 989522.16,
    physicalBranchesTarget: 800000,
    weeklyCategories: [
      'الأسبوع 1 (1 - 7 أغسطس)',
      'الأسبوع 2 (8 - 14 أغسطس)',
      'الأسبوع 3 (15 - 21 أغسطس)',
      'الأسبوع 4 (22 - 31 أغسطس)'
    ],
    weeklySales: [225000, 240000, 278522, 246000],
    weeklySpend: [1050, 1150, 1380, 1080.27],
    branchBreakdown: [
      {
        nameAr: 'الفرع الرئيسي',
        grossSales: 471748.99,
        returns: 42863.50,
        netSales: 428885.49,
        target: 350000,
        achievement: 122.54,
        surplus: 78885.49,
        color: '#2563EB'
      },
      {
        nameAr: 'فرع الرواف',
        grossSales: 328996.67,
        returns: 37625.00,
        netSales: 291371.67,
        target: 250000,
        achievement: 116.55,
        surplus: 41371.67,
        color: '#059669'
      },
      {
        nameAr: 'فرع كيا',
        grossSales: 304155.00,
        returns: 34890.00,
        netSales: 269265.00,
        target: 200000,
        achievement: 134.63,
        surplus: 69265.00,
        color: '#0F172A'
      },
    ],
  };

  const correlationDataSep = {
    periodLabel: 'سبتمبر 2026',
    monthNum: 9,
    googleSpend: 4480.11,
    googleImpressions: 99703,
    googleInteractions: 9521,
    googleConversions: 2503,
    googleCpa: 1.79,
    googleCtr: 9.55,
    googleSearchCtr: 14.20,
    googleAvgCpc: 0.47,
    mobileShare: 96.2,
    crossNetworkShare: 58.4,
    searchShare: 41.6,
    campaignsText: 'حملات البحث والخرائط الموحدة لشهر 9 (4,480.11 ر.س): 2,503 إحالة ومكالمة وزيارة للموقع والفروع بتكلفة قياسية 1.79 ر.س للإحالة.',
    insightText: 'سجلت إعلانات Google Ads لشهر سبتمبر 2026 قفزة قياسية في كفاءة التحويلات بواقع 2,503 إحالة ومكالمة وزيارة فروع (مقابل 2,160 في أغسطس) مع انخفاض تكلفة الإحالة إلى 1.79 ر.س فقط (تحسن بنسبة 17%). هذا التدفق القوي قاد الفروع الميدانية لتحقيق 852,001.64 ر.س بصافي مبيعات متجاوزاً مستهدف الفروع (800,000 ر.س) بنسبة إنجاز 106.5% وفائض قدره +52,001.64 ر.س، بتصدر فرع الرواف (116.9%) وفرع كيا (121.0%).',
    physicalBranchesGrossSales: 999581.64,
    physicalBranchesReturns: 147580.00,
    physicalBranchesNetSales: 852001.64,
    physicalBranchesTarget: 800000,
    weeklyCategories: [
      'الأسبوع 1 (1 - 7 سبتمبر)',
      'الأسبوع 2 (8 - 14 سبتمبر)',
      'الأسبوع 3 (15 - 21 سبتمبر)',
      'الأسبوع 4 (22 - 30 سبتمبر)'
    ],
    weeklySales: [205000, 215000, 222000, 210001.64],
    weeklySpend: [1020, 1110, 1180, 1170.11],
    branchBreakdown: [
      {
        nameAr: 'الفرع الرئيسي',
        grossSales: 358779.51,
        returns: 40963.00,
        netSales: 317816.51,
        target: 350000,
        achievement: 90.80,
        surplus: -32183.49,
        color: '#2563EB'
      },
      {
        nameAr: 'فرع الرواف',
        grossSales: 361365.13,
        returns: 69077.00,
        netSales: 292288.13,
        target: 250000,
        achievement: 116.92,
        surplus: 42288.13,
        color: '#059669'
      },
      {
        nameAr: 'فرع كيا',
        grossSales: 279437.00,
        returns: 37540.00,
        netSales: 241897.00,
        target: 200000,
        achievement: 120.95,
        surplus: 41897.00,
        color: '#0F172A'
      },
    ],
  };

  const correlationData = data || (isNov ? correlationDataNov : isOct ? correlationDataOct : isSep ? correlationDataSep : correlationDataAug);
  const salesForTarget = correlationData.physicalBranchesSalesWithVat || (correlationData.physicalBranchesNetSales * 1.15);
  const totalAch = ((salesForTarget / correlationData.physicalBranchesTarget) * 100).toFixed(1);
  const diffSurplus = salesForTarget - correlationData.physicalBranchesTarget;

  // Timeline correlation series: Weekly breakdown
  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#0F172A',
      borderColor: '#334155',
      textStyle: { color: '#F8FAFC', fontFamily: 'Cairo', fontSize: 12 },
      formatter: (params) => {
        let res = `<div dir="rtl" style="text-align:right"><strong>${params[0].axisValue}</strong><br/>`;
        params.forEach(p => {
          const color = p.color;
          const val = Number(p.value).toLocaleString('ar-SA');
          res += `<span style="color:${color};font-weight:bold">● ${p.seriesName}: ${val} ر.س</span><br/>`;
        });
        res += '</div>';
        return res;
      },
    },
    legend: {
      data: ['مبيعات الفروع الميدانية', 'إنفاق إعلانات Google Ads'],
      textStyle: { color: '#334155', fontFamily: 'Cairo', fontSize: 11, fontWeight: 'bold' },
      bottom: '0%',
      icon: 'roundRect',
    },
    grid: {
      top: '12%',
      left: '3%',
      right: '4%',
      bottom: '14%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: correlationData.weeklyCategories,
      axisLine: { lineStyle: { color: '#CBD5E1' } },
      axisLabel: { color: '#475569', fontFamily: 'Cairo', fontWeight: 'bold', fontSize: 11 },
    },
    yAxis: [
      {
        type: 'value',
        name: 'مبيعات الفروع (ر.س)',
        nameTextStyle: { color: '#059669', fontFamily: 'Cairo', fontSize: 11, fontWeight: 'bold' },
        axisLine: { show: false },
        splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } },
        axisLabel: {
          color: '#475569',
          fontFamily: 'Cairo',
          fontWeight: 'bold',
          formatter: (v) => `${(v / 1000).toFixed(0)}K`,
        },
      },
      {
        type: 'value',
        name: 'إنفاق Google (ر.س)',
        nameTextStyle: { color: '#2563EB', fontFamily: 'Cairo', fontSize: 11, fontWeight: 'bold' },
        axisLine: { show: false },
        splitLine: { show: false },
        axisLabel: {
          color: '#2563EB',
          fontFamily: 'Cairo',
          fontWeight: 'bold',
          formatter: (v) => `${v.toLocaleString('ar-SA')}`,
        },
      },
    ],
    series: [
      {
        name: 'مبيعات الفروع الميدانية',
        type: 'bar',
        barWidth: '34%',
        data: correlationData.weeklySales,
        itemStyle: {
          color: '#059669',
          borderRadius: [6, 6, 0, 0],
        },
      },
      {
        name: 'إنفاق إعلانات Google Ads',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: correlationData.weeklySpend,
        itemStyle: { color: '#2563EB' },
        lineStyle: { width: 3, color: '#2563EB' },
      },
    ],
  };

  const getEvidenceUrl = (fileName) => {
    const base = import.meta.env.BASE_URL ? import.meta.env.BASE_URL.replace(/\/$/, '') : '';
    return `${base}/evidence/google_cards/${fileName}`;
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 shadow-xs">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-black text-[#0F172A]">
              تحليل الارتباط الميداني: إعلانات Google Ads مقابل مبيعات الفروع الثلاثة
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              الربط الدقيق من واقع شيت وبطاقات نظرة عامة Google Ads لشهر {correlationData.monthNum} (إنفاق {formatSAR(correlationData.googleSpend)} و {formatNum(correlationData.googleConversions)} إحالة) بصافي مبيعات الفروع ({formatSAR(correlationData.physicalBranchesNetSales)})
            </p>
          </div>
        </div>
        <span className="text-xs font-bold text-blue-900 bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full shadow-xs flex items-center gap-1.5">
          <Award className="w-3.5 h-3.5 text-blue-600" />
          تقرير وسكرين شوت بطاقات Google المعتمدة
        </span>
      </div>

      {/* 2-Column Metrics Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Right: Google Ads Real Performance */}
        <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-4 space-y-4">
          <div className="text-xs font-black text-blue-950 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              أداء إعلانات Google Ads الفعلي (من واقع بطاقات نظرة عامة الرسمية)
            </span>
            <span className="text-[11px] font-bold text-blue-800 bg-blue-100/80 px-2 py-0.5 rounded">
              بطاقة السلسلة الزمنية
            </span>
          </div>

          {/* 4 Core Google KPIs from Overview Card */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="bg-white border border-blue-100 rounded-xl p-2.5 shadow-xs">
              <div className="text-[11px] text-slate-500 font-medium">التكلفة (Cost)</div>
              <div className="text-base font-black text-[#0F172A]" dir="rtl">
                {formatSAR(correlationData.googleSpend)}
              </div>
              <div className="text-[10px] text-blue-600 font-bold mt-0.5">{(correlationData.googleSpend / 1000).toFixed(2)} ألف ريال</div>
            </div>

            <div className="bg-white border border-blue-100 rounded-xl p-2.5 shadow-xs">
              <div className="text-[11px] text-slate-500 font-medium">الإحالات الناجحة</div>
              <div className="text-base font-black text-emerald-700">
                {formatNum(correlationData.googleConversions)}
              </div>
              <div className="text-[10px] text-emerald-600 font-bold mt-0.5">{(correlationData.googleConversions / 1000).toFixed(2)} ألف إحالة</div>
            </div>

            <div className="bg-white border border-blue-100 rounded-xl p-2.5 shadow-xs">
              <div className="text-[11px] text-slate-500 font-medium">تكلفة الإحالة (CPA)</div>
              <div className="text-base font-black text-blue-700" dir="rtl">
                {correlationData.googleCpa.toFixed(2)} ر.س
              </div>
              <div className="text-[10px] text-blue-600 font-bold mt-0.5">كفاءة استثنائية</div>
            </div>

            <div className="bg-white border border-blue-100 rounded-xl p-2.5 shadow-xs">
              <div className="text-[11px] text-slate-500 font-medium">نسبة النقر (CTR)</div>
              <div className="text-base font-black text-indigo-700">
                {correlationData.googleCtr}%
              </div>
              <div className="text-[10px] text-indigo-600 font-bold mt-0.5">{correlationData.googleSearchCtr}% بالبحث</div>
            </div>
          </div>

          {/* Deep-dive Badges from Google Cards */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-white border border-blue-100 rounded-xl p-2.5 flex items-center gap-2.5 shadow-xs">
              <Smartphone className="w-4 h-4 text-blue-600 shrink-0" />
              <div>
                <div className="text-[11px] text-slate-500">حركة الأجهزة (الجوال)</div>
                <div className="font-bold text-slate-900">{correlationData.mobileShare}% حركة جوال</div>
              </div>
            </div>
            <div className="bg-white border border-blue-100 rounded-xl p-2.5 flex items-center gap-2.5 shadow-xs">
              <Network className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <div className="text-[11px] text-slate-500">الشبكات (Networks)</div>
                <div className="font-bold text-slate-900">{correlationData.crossNetworkShare}% خرائط · {correlationData.searchShare}% بحث</div>
              </div>
            </div>
          </div>

          {/* Campaign summary strip */}
          <div className="text-[11px] text-slate-600 bg-white/90 p-2.5 rounded-xl border border-blue-100 leading-relaxed font-medium">
            <Info className="w-3.5 h-3.5 text-blue-600 inline ml-1.5" />
            أبرز الحملات: <strong>{correlationData.campaignsText}</strong>
          </div>
        </div>

        {/* Left: Physical Branch Actual Net Sales vs Targets */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-4">
          <div className="text-xs font-black text-emerald-950 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              صافي مبيعات الفروع الميدانية الفعلي (مقابل المستهدف)
            </span>
            <span className="text-[11px] font-bold text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded">
              صافي المحقق: {formatSAR(correlationData.physicalBranchesNetSales, true)}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            {correlationData.branchBreakdown.map((b, i) => (
              <div key={i} className="bg-white border border-emerald-100 rounded-xl p-2.5 shadow-xs">
                <div className="text-[11px] text-slate-700 font-bold truncate">{b.nameAr}</div>
                <div className="text-sm font-black text-[#0F172A] mt-0.5" dir="rtl">
                  {formatSAR(b.netSales, true)}
                </div>
                <div className={`text-[10px] font-black mt-0.5 ${b.achievement >= 100 ? 'text-emerald-700' : 'text-amber-700'}`}>
                  تحقيق {b.achievement.toFixed(1)}%
                </div>
                <div className="text-[9px] text-slate-500 mt-0.5">
                  تارجت: {formatSAR(b.target, true)}
                </div>
              </div>
            ))}
          </div>

          <div className="text-[11px] text-slate-700 flex items-center justify-between bg-white/90 p-2.5 rounded-xl border border-emerald-100 font-medium">
            <div className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>المستهدف الكلي (+15% ضريبة): <strong>{formatSAR(correlationData.physicalBranchesTarget)}</strong> · نسبة الإنجاز: <strong>{totalAch}%</strong></span>
            </div>
            <span className={`font-bold text-xs ${diffSurplus >= 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
              {diffSurplus >= 0 ? `+${formatSAR(diffSurplus)} فائض` : `-${formatSAR(Math.abs(diffSurplus))} فجوة`}
            </span>
          </div>

          <div className="text-[11px] text-slate-600 bg-white/90 p-2.5 rounded-xl border border-emerald-100 leading-relaxed font-medium">
            <Store className="w-3.5 h-3.5 text-emerald-600 inline ml-1.5" />
            حقيقة الإيراد الميداني ({correlationData.periodLabel}): {correlationData.branchBreakdown.map(b => `${b.nameAr} (${formatSAR(b.netSales, true)} - ${b.achievement.toFixed(1)}%)`).join('، ')}.
          </div>
        </div>
      </div>

      {/* Correlation Chart */}
      <div className="pt-2">
        <div className="flex items-center justify-between mb-2">
          <div className="text-xs font-bold text-slate-800">
            المسار الأسبوعي الفعلي لشهر {correlationData.periodLabel}: إنفاق Google Ads ({formatSAR(correlationData.googleSpend)}) مقابل مبيعات الفروع ({formatSAR(correlationData.physicalBranchesNetSales)})
          </div>
          <div className="text-[11px] text-slate-500 font-medium">
            توزيع أسبوعي متزامن
          </div>
        </div>
        <ReactECharts option={option} style={{ height: 270, width: '100%' }} opts={{ renderer: 'canvas' }} />
      </div>

      {/* Interactive Evidence Gallery: Official Google Ads Screenshot Cards */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image className="w-4 h-4 text-blue-700" />
            <span className="text-xs font-black text-slate-900">
              معاينة بطاقات وسكرين شوت إعلانات Google الرسمية:
            </span>
          </div>
          <span className="text-[10px] text-slate-500 font-medium">اضغط للمعاينة الفورية</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {GOOGLE_EVIDENCE_CARDS.map(card => (
            <button
              key={card.id}
              onClick={() => setActiveEvidence(card)}
              className="bg-white border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 rounded-xl p-2 text-right transition-all group shadow-xs"
            >
              <div className="text-[11px] font-bold text-slate-900 group-hover:text-blue-700 truncate">{card.title}</div>
              <div className="text-[9px] text-slate-500 mt-0.5 line-clamp-1">معاينة الصورة ↗</div>
            </button>
          ))}
        </div>
      </div>

      {/* Evidence Modal */}
      {activeEvidence && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-3xl rounded-3xl border border-slate-200 bg-white shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h4 className="text-sm font-black text-slate-900">{activeEvidence.title}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{activeEvidence.desc}</p>
              </div>
              <button
                onClick={() => setActiveEvidence(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2 flex items-center justify-center max-h-[70vh] overflow-auto">
              <img
                src={getEvidenceUrl(activeEvidence.file)}
                alt={activeEvidence.title}
                className="max-h-[65vh] w-auto object-contain rounded-xl shadow-sm"
              />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
              <span>المصدر: ملفات تقارير الحملات · بطاقات__نظرة_عامة__png</span>
              <button
                onClick={() => setActiveEvidence(null)}
                className="px-4 py-1.5 rounded-xl bg-[#0F172A] text-white font-bold text-xs"
              >
                إغلاق المعاينة
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Evidence-backed Analytical Insight */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
        <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
          <span className="text-blue-700">💡 خلاصة التحليل الاستراتيجي من واقع بطاقات Google Ads:</span>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed font-medium">
          {correlationData.insightText}
        </p>
      </div>
    </div>
  );
}
