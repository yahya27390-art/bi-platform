import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Menu, ChevronDown, RefreshCw, LogOut, ShieldCheck,
  Upload, Compass, Search, Sun, Moon, Sparkles, X
} from 'lucide-react';
import { useBIAuth } from '@/auth/BIAuthContext';
import { usePeriods } from '../../hooks/useBIData';
import { useCurrentPeriod } from '../../context/BIPeriodContext';
import { useBITheme, BI_THEMES } from '../../context/BIThemeContext';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import doraLogo from '@/assets/dora_logo.png';

const QUICK_ROUTES = [
  { label: 'نظرة عامة (القيادة التنفيذية)', path: '/', tag: 'الرئيسية' },
  { label: 'خزنة المالك التنفيذية (C-Suite)', path: '/owner', tag: 'PIN' },
  { label: 'البحث الذكي وتوفر الفروع', path: '/inventory/search', tag: 'المخزون' },
  { label: 'نواقص طلبات الفروع', path: '/inventory/branch-shortages', tag: 'المشتريات' },
  { label: 'مقارنة أسعار الموردين', path: '/inventory/supplier-comparison', tag: 'الموردين' },
  { label: 'تقارير المخزون التخصصية', path: '/inventory/reports', tag: 'تقارير' },
  { label: 'عروض أسعار الشركات B2B', path: '/corporate-quotes', tag: 'B2B' },
  { label: 'إدارة طلبات العملاء الخاصة', path: '/customer-orders', tag: 'الطلبات' },
  { label: 'استيراد البيانات', path: '/import', tag: 'الأدوات' },
];

export default function BITopBar({ onOpenMobileSidebar, periodId: propPeriodId, onPeriodChange }) {
  const { user, roleLabel, logout, loginAs } = useBIAuth();
  const { periodId: globalPeriodId, setPeriodId: setGlobalPeriodId } = useCurrentPeriod();
  const { themeId, theme, setThemeId } = useBITheme();
  const effectivePeriodId = propPeriodId || globalPeriodId;
  const { data: periods } = usePeriods();
  const [open, setOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentPeriod =
    periods?.find((p) => p.id === effectivePeriodId) ||
    periods?.find((p) => p.id === 'p-2026-11') ||
    periods?.[0];

  const filteredRoutes = QUICK_ROUTES.filter(
    (r) => !cmdQuery.trim() || r.label.includes(cmdQuery.trim()) || r.tag.includes(cmdQuery.trim())
  );

  return (
    <>
      <div className="sticky top-2.5 z-40 px-3 sm:px-6 lg:px-8 lg:mr-[92px] lg:w-[calc(100%-92px)]">
        <header
          className={`rounded-2xl border px-3 sm:px-5 h-14 flex items-center justify-between gap-2 sm:gap-3 transition-[background-color,border-color,color] duration-300 ${theme.topBarClass}`}
        >
          {/* Right: Mobile Menu + Brand + Period */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              className={`lg:hidden p-1.5 rounded-xl ${theme.subSurfaceClass}`}
              onClick={onOpenMobileSidebar}
              aria-label="فتح القائمة"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <img src={doraLogo} alt="درة السيارة" className="h-8 w-auto object-contain" />
              <span className="text-sm font-black tracking-tight hidden sm:inline">
                درة السيارة
              </span>
            </div>

            {/* Period Selector */}
            {periods?.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setOpen((o) => !o)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${theme.subSurfaceClass} ${theme.hoverSurfaceClass}`}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="max-w-[120px] sm:max-w-none truncate">{currentPeriod?.label || 'اختر الفترة'}</span>
                  <ChevronDown className={cn('w-3.5 h-3.5 transition-transform', open && 'rotate-180')} />
                </button>

                {open && (
                  <div
                    className={`bi-sidebar-active-pill absolute top-full mt-2 right-0 w-56 rounded-2xl border shadow-2xl overflow-hidden z-50 p-1.5 backdrop-blur-2xl ${
                      theme.isDark
                        ? 'bg-[#11131C]/95 border-white/15 text-white'
                        : 'bg-white/95 border-slate-200 text-[#0F172A]'
                    }`}
                  >
                    {periods.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          if (onPeriodChange) onPeriodChange(p.id);
                          else setGlobalPeriodId(p.id);
                          setOpen(false);
                        }}
                        className={cn(
                          'w-full text-right px-3 py-2 text-xs rounded-xl transition-all flex items-center justify-between',
                          p.id === currentPeriod?.id
                            ? theme.activeTabBg
                            : `${theme.inactiveTabText} hover:bg-white/10`
                        )}
                      >
                        <span className="font-bold">{p.label}</span>
                        {p.isCurrent && (
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded-lg font-bold">
                            الحالي
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Center: ⌘K Quick Command Search Pill (CodexRUI style) */}
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className={`hidden md:flex items-center justify-between gap-4 px-3.5 py-1.5 rounded-xl border text-xs w-64 lg:w-80 transition-all cursor-pointer ${theme.subSurfaceClass} ${theme.hoverSurfaceClass}`}
          >
            <span className={`flex items-center gap-2 ${theme.faintText}`}>
              <Search className="w-3.5 h-3.5" />
              <span>انتقال سريع أو بحث في المنصة...</span>
            </span>
            <kbd className={`px-1.5 py-0.5 rounded-md border text-[10px] font-mono ${theme.dividerClass} ${theme.mutedText}`}>
              ⌘K
            </kbd>
          </button>

          {/* Left: Light/Dark Glass Switcher + Portal + User */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Light Glass / Dark Glass Segmented Switcher */}
            <div className={`hidden sm:inline-flex items-center rounded-xl border p-0.5 ${theme.subSurfaceClass}`}>
              {[
                { id: 'day', label: 'نهاري', icon: Sun },
                { id: 'glass', label: 'زجاجي', icon: Sparkles },
                { id: 'night', label: 'داكن', icon: Moon },
              ].map((m) => {
                const active = themeId === m.id || (m.id === 'glass' && themeId === 'hero');
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setThemeId(m.id)}
                    className={`relative px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors ${
                      active ? 'text-white' : theme.inactiveTabText
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="topbar-atmosphere-pill"
                        transition={{ type: 'spring', stiffness: 480, damping: 30 }}
                        className="absolute inset-0 rounded-lg bg-[#6366F1] shadow-[0_2px_10px_rgba(99,102,241,0.45)]"
                      />
                    )}
                    <Icon className="relative z-10 w-3 h-3" />
                    <span className="relative z-10">{m.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Z-Report Badge */}
            <div className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold">
              <RefreshCw className="w-3 h-3" />
              <span>مطابق Z-Report</span>
            </div>

            {/* Portal Launcher */}
            <button
              onClick={() => navigate('/portal')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${theme.subSurfaceClass} ${theme.hoverSurfaceClass}`}
              title="بوابة الأنظمة"
            >
              <Compass className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden xl:inline">بوابة الأنظمة</span>
            </button>

            {user?.role === 'ADMIN' && (
              <button
                onClick={() => navigate('/import')}
                className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all ${theme.subSurfaceClass} ${theme.hoverSurfaceClass}`}
                title="استيراد البيانات"
              >
                <Upload className="w-3.5 h-3.5 text-sky-400" />
              </button>
            )}

            {/* User Profile Pill */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((u) => !u)}
                className={`flex items-center gap-2 p-1 pr-2 rounded-xl border transition-all text-right ${theme.subSurfaceClass} ${theme.hoverSurfaceClass}`}
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-black text-white shadow">
                  {user?.name?.[0] || 'م'}
                </div>
                <div className="hidden xl:block">
                  <div className="text-[11px] font-bold leading-tight">{user?.name || 'المالك'}</div>
                  <div className={`text-[9px] font-semibold ${theme.faintText}`}>{roleLabel}</div>
                </div>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>

              {userMenuOpen && (
                <div
                  className={`bi-sidebar-active-pill absolute top-full mt-2 left-0 w-72 rounded-2xl border shadow-2xl p-3 space-y-2 z-50 text-right backdrop-blur-2xl ${
                    theme.isDark
                      ? 'bg-[#11131C]/95 border-white/15 text-white'
                      : 'bg-white/95 border-slate-200 text-[#0F172A]'
                  }`}
                >
                  <div className={`px-2 pt-1 border-b pb-2 ${theme.dividerClass}`}>
                    <div className="text-sm font-bold">{user?.name}</div>
                    <div className={`text-xs ${theme.faintText}`}>{user?.email}</div>
                    <div className="inline-flex items-center gap-1 text-[10px] bg-emerald-500/15 text-emerald-400 font-bold px-2 py-0.5 rounded-full mt-1.5 border border-emerald-500/30">
                      <ShieldCheck className="w-3 h-3" /> {roleLabel} (جلسة معتمدة)
                    </div>
                  </div>

                  {(user?.role === 'ADMIN' || user?.role === 'OWNER') && loginAs && (
                    <div className={`py-1 border-b space-y-1 ${theme.dividerClass}`}>
                      <div className={`text-[10px] font-bold px-2 ${theme.faintText}`}>تبديل الحساب السريع:</div>
                      {user?.role !== 'OWNER' ? (
                        <button
                          onClick={() => {
                            loginAs('user-owner');
                            setUserMenuOpen(false);
                            navigate('/owner', { replace: true });
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-bold border border-amber-500/30 transition-all cursor-pointer"
                        >
                          <span>👑 حساب المالك (فهد الجوعي)</span>
                          <span className="text-[10px] font-mono opacity-80">iOS</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            loginAs('user-admin');
                            setUserMenuOpen(false);
                            navigate('/', { replace: true });
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 font-bold border border-indigo-500/30 transition-all cursor-pointer"
                        >
                          <span>ي حسابي (يحيي محمد باشا)</span>
                          <span className="text-[10px] font-mono opacity-80">ADMIN</span>
                        </button>
                      )}
                    </div>
                  )}

                  <button
                    onClick={() => { logout(); navigate('/login'); }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs text-rose-400 hover:bg-rose-500/15 transition-all font-bold cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>تسجيل الخروج الآمن</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
      </div>

      {/* ⌘K Command Palette Modal */}
      <AnimatePresence>
        {cmdOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCmdOpen(false)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-24 p-4"
            dir="rtl"
          >
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-lg rounded-2xl border overflow-hidden ${theme.surfaceClass}`}
            >
              <div className={`flex items-center gap-2 px-4 py-3 border-b ${theme.dividerClass}`}>
                <Search className="w-4 h-4 text-indigo-400 shrink-0" />
                <input
                  autoFocus
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  placeholder="اكتب اسم الصفحة أو القسم للانتقال السريع..."
                  className="flex-1 bg-transparent outline-none text-sm font-bold"
                />
                <button
                  type="button"
                  onClick={() => setCmdOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-2 max-h-72 overflow-y-auto space-y-1">
                {filteredRoutes.map((r) => (
                  <button
                    key={r.path}
                    type="button"
                    onClick={() => {
                      navigate(r.path);
                      setCmdOpen(false);
                      setCmdQuery('');
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-colors ${theme.hoverSurfaceClass} hover:bg-indigo-500/15`}
                  >
                    <span>{r.label}</span>
                    <span className="px-2 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-400 text-[10px] font-mono">
                      {r.tag}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
