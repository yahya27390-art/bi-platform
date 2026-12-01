import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBIAuth } from '../auth/BIAuthContext';
import { getUserAvailableSystems } from '../lib/systemsRegistry';
import { getUserAssignedBranch, getUserBranchStaffTitle } from '../lib/customerOrdersStore';
import {
  Building2,
  LogOut,
  ChevronLeft,
  ShieldCheck,
  Compass,
  Search,
  Sparkles,
  Clock,
  Layers,
  X
} from 'lucide-react';
import doraLogo from '../assets/dora_logo.png';
import {
  AntigravityCanvas,
  SpotlightCard,
  ShinyText,
  MagnetButton
} from '../components/animations';

export default function SystemsPortal() {
  const { user, logout } = useBIAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const availableSystems = getUserAvailableSystems(user);
  const assignedBranch = getUserAssignedBranch(user);
  const staffTitle = getUserBranchStaffTitle(user);

  const filteredSystems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return availableSystems;
    return availableSystems.filter((sys) => {
      const inTitle = (sys.title || '').toLowerCase().includes(q);
      const inShort = (sys.shortTitle || '').toLowerCase().includes(q);
      const inDesc = (sys.description || '').toLowerCase().includes(q);
      const inFeatures = (sys.features || []).some((f) => f.toLowerCase().includes(q));
      return inTitle || inShort || inDesc || inFeatures;
    });
  }, [availableSystems, searchQuery]);

  const handleLaunchSystem = (path, isExternalOrSubApp) => {
    if (isExternalOrSubApp || path.startsWith('/reconciliation') || path.startsWith('http')) {
      window.location.href = path;
      return;
    }
    navigate(path);
  };

  const formattedDate = now.toLocaleDateString('ar-SA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
  const formattedTime = now.toLocaleTimeString('ar-SA', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div
      className="min-h-screen bg-[#F1F5F9] text-slate-900 font-sans selection:bg-emerald-600 selection:text-white relative overflow-x-hidden flex flex-col"
      dir="rtl"
    >
      {/* ── Executive Midnight Hero Band ── */}
      <div className="relative bg-gradient-to-br from-[#06101E] via-[#0B1E36] to-[#0F2B46] text-white pb-20 sm:pb-24 pt-5 sm:pt-7 px-4 sm:px-6 md:px-10 overflow-hidden shadow-xl">
        {/* Interactive Particle Canvas inside Hero */}
        <AntigravityCanvas
          particleCount={28}
          speedFactor={0.45}
          gravity={-0.02}
          colors={['#10B981', '#38BDF8', '#6366F1', '#34D399', '#94A3B8']}
          shape="mixed"
          interactionRadius={150}
          className="opacity-55"
        />

        {/* Subtle Architectural Grid & Radial Glows */}
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(rgba(56,189,248,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.18) 1px, transparent 1px)',
            backgroundSize: '48px 48px'
          }}
        />
        <div className="absolute -top-24 right-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute -bottom-24 left-1/4 w-96 h-96 bg-sky-500/20 rounded-full blur-[130px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10 space-y-8">
          {/* ── Top Glass Command Bar ── */}
          <header className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl p-3.5 sm:p-4 shadow-2xl flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white p-2 flex items-center justify-center shadow-lg ring-2 ring-white/20">
                <img src={doraLogo} alt="درة السيارة" className="w-full h-full object-contain" />
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-base sm:text-lg font-black text-white tracking-tight">
                    بوابة أنظمة شركة درة السيارة
                  </h1>
                  <span className="text-[11px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>متصل الآن</span>
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  منظومة ذكاء الأعمال والعمليات التشغيلية المركزية
                </p>
              </div>
            </div>

            {/* Right Cluster: Clock + User Profile + Logout */}
            <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
              <div className="hidden md:flex items-center gap-2 bg-slate-950/40 border border-white/10 px-3.5 py-2 rounded-2xl text-xs text-slate-200 font-medium">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span>{formattedDate}</span>
                <span className="text-slate-500">•</span>
                <span className="font-mono font-bold text-white">{formattedTime}</span>
              </div>

              <div className="bg-white/10 border border-white/15 px-3.5 py-2 rounded-2xl flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 text-slate-950 font-black text-sm flex items-center justify-center shadow-md">
                  {user?.name?.[0] || 'م'}
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-white">{user?.name}</div>
                  <div className="text-[11px] text-emerald-300 font-bold flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-emerald-400" />
                    <span>{assignedBranch || staffTitle || 'الإدارة العامة'}</span>
                  </div>
                </div>
              </div>

              <MagnetButton
                onClick={() => logout()}
                magnetStrength={0.25}
                className="p-2.5 sm:px-3.5 sm:py-2.5 rounded-2xl bg-rose-500/15 hover:bg-rose-500 border border-rose-400/30 text-rose-200 hover:text-white transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
                title="تسجيل الخروج"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">خروج</span>
              </MagnetButton>
            </div>
          </header>

          {/* ── Hero Title & Integrated Search ── */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-2">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-sky-200">
                <Compass className="w-3.5 h-3.5 text-emerald-400" />
                <span>مركز القيادة الموحد • {availableSystems.length} {availableSystems.length === 1 ? 'نظام متاح' : 'أنظمة معتمدة'}</span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-snug">
                مرحباً بك يا {user?.name?.trim().split(/\s+/).slice(0, 2).join(' ') || 'زميلنا'}،{' '}
                <ShinyText
                  text="أين تود البدء اليوم؟"
                  speed={3.5}
                  shimmerColor="#34D399"
                  className="text-emerald-400 font-black"
                />
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {availableSystems.length === 1
                  ? 'تم تخصيص لوحة القيادة التنفيذية والخزنة المالية حصرياً وفقاً لصلاحيات الإدارة العليا والمالك.'
                  : 'اختر النظام المطلوب لبدء العمل مباشرة، ويمكنك العودة لهذه البوابة في أي وقت من الشريط العلوي.'}
              </p>
            </div>

            {/* Quick Filter Search Bar (shown when multiple systems exist) */}
            {availableSystems.length > 2 && (
              <div className="w-full lg:w-80 shrink-0">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-300 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث عن نظام أو أداة..."
                    className="w-full bg-white/10 hover:bg-white/15 focus:bg-white/20 border border-white/20 focus:border-emerald-400 rounded-2xl py-3 pr-11 pl-10 text-sm text-white placeholder:text-slate-300 outline-none transition-all backdrop-blur-md shadow-inner"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white p-1"
                      title="مسح البحث"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Main Elevated Systems Grid ── */}
      <main className="flex-1 px-4 sm:px-6 md:px-10 -mt-12 relative z-20 pb-12">
        <div className="max-w-7xl mx-auto">
          {filteredSystems.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-lg max-w-lg mx-auto space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                <Layers className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-900">لا توجد أنظمة مطابقة لبحثك</h3>
                <p className="text-xs text-slate-500">جرّب البحث بكلمة أخرى أو اعرض كافة الأنظمة المتاحة لحسابك.</p>
              </div>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                عرض جميع الأنظمة
              </button>
            </div>
          ) : (
            <div
              className={
                filteredSystems.length === 1
                  ? 'flex justify-center items-center'
                  : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6'
              }
            >
              {filteredSystems.map((sys, idx) => {
                const Icon = sys.icon;

                return (
                  <SpotlightCard
                    key={sys.id}
                    spotlightColor="rgba(16, 185, 129, 0.10)"
                    borderColor="rgba(16, 185, 129, 0.45)"
                    onClick={() => handleLaunchSystem(sys.path, sys.isExternalOrSubApp)}
                    className={`cursor-pointer group relative overflow-hidden flex flex-col justify-between rounded-3xl bg-white border border-slate-200/90 shadow-md hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 animate-slide-in-bottom ${
                      filteredSystems.length === 1 ? 'w-full max-w-xl' : ''
                    } ${sys.cardBorder || ''}`}
                    style={{ animationDelay: `${idx * 70}ms` }}
                  >
                    {/* Top Gradient Accent Bar */}
                    <div className={`h-1.5 w-full bg-gradient-to-r ${sys.accentGradient}`} />

                    <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-6">
                      <div className="space-y-4">
                        {/* Icon & Tag */}
                        <div className="flex items-start justify-between gap-3">
                          <div
                            className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${sys.accentGradient} text-white flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}
                          >
                            <Icon className="w-7 h-7" />
                          </div>

                          <div
                            className={`px-3 py-1 rounded-full text-[11px] font-bold border flex items-center gap-1.5 ${sys.badgeClass}`}
                          >
                            <span className={`w-2 h-2 rounded-full ${sys.dotClass}`} />
                            <span>{sys.tag}</span>
                          </div>
                        </div>

                        {/* Title & Description */}
                        <div>
                          <h3 className="text-lg font-black text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug">
                            {sys.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                            {sys.description}
                          </p>
                        </div>

                        {/* Feature Chips */}
                        {sys.features && sys.features.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {sys.features.map((feat, i) => (
                              <span
                                key={i}
                                className="text-[11px] font-bold bg-slate-100/90 border border-slate-200/80 text-slate-700 px-2.5 py-1 rounded-lg transition-colors group-hover:bg-emerald-50 group-hover:text-emerald-800 group-hover:border-emerald-200"
                              >
                                {feat}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Action Footer */}
                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-emerald-700 transition-colors flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                          <span>دخول النظام الآن</span>
                        </span>
                        <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-emerald-600 text-slate-700 group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-xs group-hover:-translate-x-1">
                          <ChevronLeft className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="mt-auto py-6 px-4 border-t border-slate-200/80 bg-white/60 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>نظام محمي ومشفر بالكامل • شركة درة السيارة لقطع غيار السيارات الكورية</span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono">
            Dorat Cars Unified Operations • Session Secured
          </p>
        </div>
      </footer>
    </div>
  );
}
