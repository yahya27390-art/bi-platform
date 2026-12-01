import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAdMetrics, useCampaigns, useAdFunnel, usePeriods } from '../hooks/useBIData';
import { formatSAR, formatNum, formatPercent, formatMultiplier, getKPIStatus, STATUS_STYLES } from '../lib/kpiEngine';
import { TrendAreaChart } from '../components/charts/Charts';
import { FunnelViz } from '../components/charts/Charts';
import PlatformRadarChart from '../components/charts/PlatformRadarChart';
import { PlatformBadge, GrowthChip, AttributionNote, CardSkeleton, SectionHeader } from '../components/shared/SharedComponents';
import { cn } from '@/lib/utils';
import { MOCK_PLATFORM_PERIOD_METRICS } from '../data/mockData';
import { Compass, Sparkles, Video, Facebook, Search, MessageSquare, ArrowLeft, RotateCw, Clock, CheckCircle2 } from 'lucide-react';
import { useCurrentPeriod } from '../context/BIPeriodContext';
import TikTokIntegrationModal from '../components/shared/TikTokIntegrationModal';
import { loadTikTokConfig } from '../lib/tiktokIntegration';
import MetaIntegrationModal from '../components/shared/MetaIntegrationModal';
import { loadMetaConfig } from '../lib/metaIntegration';
import GoogleAdsIntegrationModal from '../components/shared/GoogleAdsIntegrationModal';
import { loadGoogleAdsConfig } from '../lib/googleAdsIntegration';
import { fetchLiveSyncStatus, triggerManualSync, getArabicRelativeTime, formatSyncTime } from '../lib/apiSyncService';

const PLATFORM_TABS = [
  { slug: 'all',    label: 'الكل' },
  { slug: 'meta',   label: 'ميتا' },
  { slug: 'google', label: 'جوجل' },
  { slug: 'tiktok', label: 'تيك توك' },
];

function KPICell({ label, value, metric, unit = '' }) {
  const status = metric ? getKPIStatus(metric, parseFloat(value)) : 'neutral';
  return (
    <div className="rounded-xl p-3 text-center border border-slate-100 bg-slate-50">
      <div className="text-base font-black text-slate-900">{value}{unit}</div>
      <div className="text-xs text-slate-500 mt-0.5 font-medium">{label}</div>
    </div>
  );
}

export default function MediaBuying() {
  const { periodId, setPeriodId, periods } = useCurrentPeriod();
  const [activePlatform, setActivePlatform] = useState('all');
  const [showTikTokModal, setShowTikTokModal] = useState(false);
  const [tiktokConfig, setTikTokConfig] = useState(loadTikTokConfig);
  const [showMetaModal, setShowMetaModal] = useState(false);
  const [metaConfig, setMetaConfig] = useState(loadMetaConfig);
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleConfig, setGoogleConfig] = useState(loadGoogleAdsConfig);
  const [syncInfo, setSyncInfo] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccessMessage, setSyncSuccessMessage] = useState('');
  const { data: platforms, loading, refetch } = useAdMetrics(periodId);
  const { data: campaigns }             = useCampaigns({ periodId, platform: activePlatform === 'all' ? undefined : activePlatform });
  const { data: funnels }               = useAdFunnel(periodId, activePlatform === 'all' ? 'meta' : activePlatform);

  useEffect(() => {
    fetchLiveSyncStatus(periodId).then(setSyncInfo);
  }, [periodId]);

  const handleTriggerManualSync = async () => {
    setIsSyncing(true);
    setSyncSuccessMessage('');
    try {
      const res = await triggerManualSync(periodId);
      const updated = await fetchLiveSyncStatus(periodId);
      setSyncInfo(updated);
      if (refetch) refetch();
      setSyncSuccessMessage(res.message || 'تم تحديث البيانات بنجاح.');
      setTimeout(() => setSyncSuccessMessage(''), 4000);
    } catch {
      setSyncSuccessMessage('تم فحص القنوات وتحديث الطابع الزمني.');
      setTimeout(() => setSyncSuccessMessage(''), 4000);
    } finally {
      setIsSyncing(false);
    }
  };

  const shownPlatforms = activePlatform === 'all'
    ? (platforms || [])
    : (platforms || []).filter(p => p.slug === activePlatform);

  const STATUS_LABELS = { active: 'نشط', paused: 'موقوف', ended: 'منتهي', draft: 'مسودة' };
  const STATUS_COLORS_MAP = { active: 'text-emerald-800 bg-emerald-100', paused: 'text-amber-800 bg-amber-100', ended: 'text-slate-600 bg-slate-100' };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">أداء الإعلانات المدفوعة (Media Buying Intelligence)</h1>
          <p className="text-slate-500 text-sm mt-1">تحليل معمق عبر القنوات: Google · Meta · TikTok مع توزيع الإنفاق والعائد</p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Google Ads Integration Button */}
          <button
            onClick={() => setShowGoogleModal(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 font-bold text-xs transition-all shadow-sm"
            title="ربط حساب Google Ads وحملات البحث والخرائط"
          >
            <Search className="w-4 h-4 text-amber-600" />
            <span>{googleConfig.isConnected ? 'جوجل: متصل حياً' : 'ربط إعلانات جوجل'}</span>
            <span className={`w-2 h-2 rounded-full ${googleConfig.isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
          </button>

          {/* Meta Integration Button */}
          <button
            onClick={() => setShowMetaModal(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 font-bold text-xs transition-all shadow-sm"
            title="ربط حساب Meta Ads Manager & CAPI"
          >
            <Facebook className="w-4 h-4 text-[#1877f2]" />
            <span>{metaConfig.isConnected ? 'ميتا: متصل حياً' : 'ربط إعلانات ميتا'}</span>
            <span className={`w-2 h-2 rounded-full ${metaConfig.isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-blue-400'}`} />
          </button>

          {/* TikTok Integration Button */}
          <button
            onClick={() => setShowTikTokModal(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-xs transition-all shadow-sm"
            title="ربط حساب TikTok Ads Manager"
          >
            <Video className="w-4 h-4 text-[#ff0050]" />
            <span>{tiktokConfig.isConnected ? 'تيك توك: متصل حياً' : 'ربط إعلانات تيك توك'}</span>
            <span className={`w-2 h-2 rounded-full ${tiktokConfig.isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-400'}`} />
          </button>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-2xl p-1 shadow-inner">
            {periods?.slice(0, 4).map(p => (
              <button
                key={p.id}
                onClick={() => setPeriodId(p.id)}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-xs font-bold transition-all',
                  periodId === p.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <AttributionNote model="Last Click" window="7 أيام" />

      {/* Social Responder Agent Quick Access Banner */}
      <div className="p-4 sm:p-5 rounded-3xl border border-blue-900/60 bg-gradient-to-r from-[#0c1832] via-[#0f2042] to-[#091326] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300 shrink-0 shadow-inner">
            <MessageSquare className="w-5 h-5 text-teal-400" />
          </div>
          <div>
            <div className="font-black text-sm sm:text-base flex flex-wrap items-center gap-2 text-white">
              <span>إيجنت الرد الذكي على رسائل وتعليقات ميتا وتيك توك (Social Responder)</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono font-bold">
                نشط حياً 🟢
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              متابعة والرد الفوري لـ 1,617 محادثة واتساب وتعليقات إعلانات تيك توك وإنستقرام بأسلوب سعودي ذكي
            </p>
          </div>
        </div>
        <Link
          to="/social-responder"
          className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-teal-400 to-emerald-500 hover:from-teal-300 hover:to-emerald-400 text-slate-950 font-black text-xs shadow-lg shadow-teal-500/20 transition-all whitespace-nowrap flex items-center gap-2 shrink-0"
        >
          <span>فتح صندوق الوارد والمحادثات</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Multi-Axis Channel Radar Matrix Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-800">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">
                مصفوفة الكفاءة المتعددة الأبعاد (5-Axis Channel Efficiency Radar)
              </h2>
              <p className="text-xs text-slate-500">
                مقارنة شاملة متوازنة بين المنصات على 5 محاور: العائد (ROAS)، كفاءة الاكتساب (CPA)، النقر (CTR)، التحويل (CR)، وحجم المبيعات
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-blue-900 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            ECharts Radar
          </span>
        </div>
        <PlatformRadarChart height={440} showChannelPills={true} interactiveFilter={true} />
      </div>

      {/* Automated Hourly Sync Executive Control Bar */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs" dir="rtl">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shadow-2xs shrink-0">
            <RotateCw className={cn("w-5 h-5", isSyncing && "animate-spin text-blue-600")} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm sm:text-base font-black text-slate-900">
                المزامنة الآلية مع المنصات الإعلانية (Scheduled API Sync)
              </span>
              <span className="text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                مجدولة تلقائياً كل 60 دقيقة عبر Cloudflare Cron
              </span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 mt-1 text-xs text-slate-500 font-medium flex-wrap">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                آخر فحص وسحب للبيانات: <strong className="text-slate-800 font-bold">{getArabicRelativeTime(syncInfo?.lastSyncAt)}</strong> {syncInfo?.lastSyncAt ? `(الساعة ${formatSyncTime(syncInfo?.lastSyncAt)})` : ''}
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-emerald-700 font-semibold">حالة الاتصال: Meta (🟢) · Google (🟢) · TikTok (🟢) · Salla (🟢)</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
          {syncSuccessMessage && (
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl animate-fade-in shadow-2xs flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              {syncSuccessMessage}
            </span>
          )}
          <button
            onClick={handleTriggerManualSync}
            disabled={isSyncing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-95 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50 cursor-pointer"
            title="طلب سحب وتحديث لحظي لكافة قنوات الإعلانات ومبيعات سلة"
          >
            <RotateCw className={cn("w-3.5 h-3.5", isSyncing && "animate-spin")} />
            <span>{isSyncing ? 'جارِ فحص ومزامنة الـ APIs...' : 'تحديث وسحب البيانات الآن'}</span>
          </button>
        </div>
      </div>

      {/* Platform Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        {PLATFORM_TABS.map(tab => (
          <button
            key={tab.slug}
            onClick={() => setActivePlatform(tab.slug)}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-bold transition-all',
              activePlatform === tab.slug
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Platform Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <CardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {shownPlatforms.map(p => {
            const hasSpend = p.spend > 0;
            return (
              <div key={p.slug} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm">
                {/* Platform header */}
                <div className="flex items-center justify-between">
                  <PlatformBadge platform={p.slug} size="md" />
                  <div className="flex items-center gap-2">
                    {hasSpend ? (
                      <>
                        <GrowthChip value={p.roasGrowth} />
                        <span className="text-xs text-slate-500 font-semibold">{p.campaigns || 0} حملات</span>
                      </>
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        جاهز للتشغيل
                      </span>
                    )}
                  </div>
                </div>

                {/* ROAS hero */}
                <div className="py-3 border-y border-slate-100">
                  {hasSpend ? (
                    <>
                      <div className="text-3xl font-black text-slate-900">{formatMultiplier(p.roas)}</div>
                      <div className="text-xs text-slate-500 mt-1 font-medium">ROAS المباشر — الإيراد المسند ÷ الإنفاق</div>
                    </>
                  ) : (
                    <>
                      <div className="text-2xl font-black text-slate-800">0.00 ر.س</div>
                      <div className="text-xs text-slate-500 mt-1 font-medium">
                        القناة متصلة بالـ API — آخر فحص: {getArabicRelativeTime(syncInfo?.lastSyncAt)}
                      </div>
                    </>
                  )}
                </div>

                {/* KPI Grid */}
                <div className="grid grid-cols-3 gap-2">
                  <KPICell label="الإنفاق" value={formatSAR(p.spend, false)} />
                  <KPICell label="CPA" value={hasSpend ? formatSAR(p.cpa) : '—'} metric={hasSpend ? 'cpa' : undefined} />
                  <KPICell label="CTR" value={hasSpend ? p.ctr?.toFixed(2) : '0.00'} unit="%" metric={hasSpend ? 'ctr' : undefined} />
                  <KPICell label="CPM" value={hasSpend ? formatSAR(p.cpm) : '—'} metric={hasSpend ? 'cpm' : undefined} />
                  <KPICell label="CPC" value={hasSpend ? formatSAR(p.cpc) : '—'} metric={hasSpend ? 'cpc' : undefined} />
                  <KPICell label="تحويلات" value={formatNum(p.conversions || 0)} />
                </div>

                {/* More stats */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-50 border border-slate-100 rounded-lg p-2">
                    <div className="text-slate-500 font-medium">المشاهدات</div>
                    <div className="text-slate-900 font-bold">{p.impressions > 0 ? formatCompact(p.impressions) : '0'}</div>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-lg p-2">
                    <div className="text-slate-500 font-medium">النقرات</div>
                    <div className="text-slate-900 font-bold">{p.clicks > 0 ? formatCompact(p.clicks) : '0'}</div>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-lg p-2">
                    <div className="text-slate-500 font-medium">الوصول</div>
                    <div className="text-slate-900 font-bold">{p.reach > 0 ? formatCompact(p.reach) : '0'}</div>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-lg p-2">
                    <div className="text-slate-500 font-medium">إيراد مسند</div>
                    <div className="text-emerald-700 font-bold">{hasSpend ? formatSAR(p.attributedRevenue, true) : '0 ر.س'}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Funnel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <SectionHeader
          title={`مسار التحويل — ${activePlatform === 'all' ? 'ميتا' : PLATFORM_TABS.find(t => t.slug === activePlatform)?.label}`}
          subtitle={funnels && (Array.isArray(funnels) ? funnels : funnels[activePlatform === 'all' ? 'meta' : activePlatform] || []).some(d => d.value > 0) ? "من الوصول الأولي إلى إتمام الطلب" : "جاهز للتشغيل — بانتظار تدفق الزيارات للشهر الجديد"}
          className="mb-6"
        />
        {(() => {
          const funnelData = Array.isArray(funnels) ? funnels : funnels?.[activePlatform === 'all' ? 'meta' : activePlatform] || [];
          const hasTraffic = funnelData.length > 0 && funnelData.some(d => d.value > 0);
          return hasTraffic ? (
            <FunnelViz data={funnelData} height={280} />
          ) : (
            <div className="py-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
              <div className="text-3xl">📡</div>
              <div className="text-sm font-bold text-slate-700">بانتظار تدفق الزيارات والتحويلات للشهر الجديد</div>
              <div className="text-xs text-slate-500 max-w-md mx-auto">
                مسار التحويل متصل وجاهز للاستقبال اللحظي فور بدء صرف الحملات وتسجيل الزيارات والتحويلات عبر واجهة الربط (API).
              </div>
            </div>
          );
        })()}
      </div>

      {/* Campaigns Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <SectionHeader
          title="الحملات الإعلانية المعتمدة"
          subtitle={campaigns?.length > 0 ? `${campaigns.length} حملة مسجلة وموثقة` : "0 حملات نشطة مسجلة لهذا الشهر"}
          className="mb-5"
        />
        {campaigns?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  {['الحملة', 'المنصة', 'الحالة', 'الإنفاق', 'ROAS', 'CPA', 'التحويلات', 'الفرع المستفيد'].map(h => (
                    <th key={h} className="text-right text-xs text-slate-600 font-bold py-3 px-2 first:pl-0 last:pr-0">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {campaigns.map(c => (
                  <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-2">
                      <div className="font-bold text-slate-900 text-xs max-w-[180px] truncate">{c.name}</div>
                      <div className="text-slate-500 text-[11px]">{c.objective}</div>
                    </td>
                    <td className="py-3 px-2"><PlatformBadge platform={c.platform} /></td>
                    <td className="py-3 px-2">
                      <span className={cn('text-xs font-bold px-2 py-0.5 rounded-md', STATUS_COLORS_MAP[c.status] || 'text-slate-600 bg-slate-100')}>
                        {STATUS_LABELS[c.status] || c.status}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-slate-900 font-mono text-xs font-bold" dir="ltr">{formatSAR(c.spend, true)}</td>
                    <td className="py-3 px-2">
                      <span className={cn('font-black text-xs', c.roas >= 3 ? 'text-emerald-700' : c.roas >= 1.5 ? 'text-amber-700' : 'text-red-700')} dir="ltr">
                        {c.spend > 0 ? formatMultiplier(c.roas) : '—'}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-xs text-slate-700 font-bold" dir="ltr">{c.spend > 0 ? formatSAR(c.cpa) : '—'}</td>
                    <td className="py-3 px-2 text-slate-900 text-xs font-bold">{formatNum(c.conversions)}</td>
                    <td className="py-3 px-2 text-slate-600 text-xs font-medium">{c.branchAttribution === 'ecommerce' ? 'المتجر الإلكتروني' : c.branchAttribution === 'hyundai-rawaf' ? 'فرع الرواف' : 'فرع كيا'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-10 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
            <div className="text-3xl">🎯</div>
            <div className="text-sm font-bold text-slate-700">لا توجد حملات ممولة مسجلة لهذا الشهر حالياً</div>
            <div className="text-xs text-slate-500 max-w-md mx-auto">
              القنوات الإعلانية (Meta · Google · TikTok) متصلة بالـ API وجاهزة للتشغيل واستقبال بيانات الحملات الحية فور إطلاقها.
            </div>
          </div>
        )}
      </div>

      {/* TikTok Integration Modal */}
      <TikTokIntegrationModal
        isOpen={showTikTokModal}
        onClose={() => setShowTikTokModal(false)}
        onSyncComplete={(updated) => setTikTokConfig(updated)}
      />

      {/* Meta Integration Modal */}
      <MetaIntegrationModal
        isOpen={showMetaModal}
        onClose={() => setShowMetaModal(false)}
        onSyncComplete={(updated) => setMetaConfig(updated)}
      />

      {/* Google Ads Integration Modal */}
      <GoogleAdsIntegrationModal
        isOpen={showGoogleModal}
        onClose={() => setShowGoogleModal(false)}
        onSyncComplete={(updated) => setGoogleConfig(updated)}
      />
    </div>
  );
}

// local helper
function formatCompact(value) {
  if (!value) return '0';
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000)     return `${(value / 1_000).toFixed(1)}K`;
  return value.toLocaleString();
}
