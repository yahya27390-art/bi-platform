import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Package,
  Clock,
  Flame,
  AlertTriangle,
  Search,
  Layers,
  ChevronDown,
  Copy,
  Check,
  TrendingDown,
  TrendingUp,
  ShieldAlert,
  Boxes,
  Sparkles,
  FileText,
  ArrowLeftRight
} from 'lucide-react';
import { REAL_ALL_PARTS, REAL_INVENTORY_STATS } from '../../data/realInventoryData';
import { formatNum } from '../../lib/kpiEngine';

const BRAND_FILTERS = [
  { key: 'all', label: 'الكل' },
  { key: 'hyundai', label: 'هيونداي' },
  { key: 'kia', label: 'كيا' },
  { key: 'mobis', label: 'موبيس' },
  { key: 'general', label: 'عامة' },
];

export default function OwnerInventoryTab({ viewMode = 'mobile' }) {
  const [activeSheet, setActiveSheet] = useState('summary'); // 'summary' | 'warehouses' | 'stagnant'
  const [activeSubView, setActiveSubView] = useState('stagnant'); // 'stagnant' | 'categories' | 'top_moving'
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(15);
  const [copiedSku, setCopiedSku] = useState(null);

  const handleCopySku = (sku) => {
    navigator.clipboard.writeText(sku);
    setCopiedSku(sku);
    setTimeout(() => setCopiedSku(null), 1800);
  };

  // 1. All Stagnant Parts (balance > 0 & issued === 0)
  const stagnantParts = useMemo(() => {
    return REAL_ALL_PARTS
      .filter((p) => p.balance > 0 && p.issued === 0)
      .sort((a, b) => b.balance - a.balance);
  }, []);

  // Total balance locked in stagnant stock
  const totalStagnantUnits = useMemo(() => {
    return stagnantParts.reduce((acc, p) => acc + p.balance, 0);
  }, [stagnantParts]);

  // 2. Filtered Stagnant Items
  const filteredStagnant = useMemo(() => {
    let list = stagnantParts;
    if (brandFilter !== 'all') {
      list = list.filter((p) => p.brand === brandFilter);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) => (p.name && p.name.toLowerCase().includes(q)) || (p.sku && p.sku.toLowerCase().includes(q))
      );
    }
    return list;
  }, [stagnantParts, brandFilter, search]);

  // 3. Top Moving Parts
  const topMovingParts = useMemo(() => {
    return [...REAL_ALL_PARTS]
      .sort((a, b) => b.issued - a.issued)
      .slice(0, 30);
  }, []);

  // 4. Category Analytics
  const categoryAnalytics = useMemo(() => {
    const map = {};
    REAL_ALL_PARTS.forEach((p) => {
      const cat = p.category || 'قطع غيار عامة واستقرام';
      if (!map[cat]) {
        map[cat] = {
          name: cat,
          totalItems: 0,
          issued: 0,
          balance: 0,
          stagnantCount: 0,
        };
      }
      map[cat].totalItems += 1;
      map[cat].issued += p.issued;
      map[cat].balance += p.balance;
      if (p.balance > 0 && p.issued === 0) {
        map[cat].stagnantCount += 1;
      }
    });
    return Object.values(map).sort((a, b) => b.issued - a.issued);
  }, []);

  const displayedStagnant = filteredStagnant.slice(0, visibleCount);

  return (
    <div className="space-y-4 pb-2" dir="rtl">

      {/* ── Interactive Paper Ledger Flip-Cards (دفتر الجرد الورقي التفاعلي) ── */}
      <div className="relative pb-2">
        {/* Stacked paper depth layers underneath */}
        <div className="pointer-events-none absolute bottom-0.5 inset-x-4 h-3 rounded-b-3xl bg-white/75 border border-slate-200/80 shadow-xs" />
        <div className="pointer-events-none absolute -bottom-0.5 inset-x-7 h-2 rounded-b-3xl bg-slate-100/90 border border-slate-200/60" />

        <div className="relative bg-[#FFFEFA] border border-slate-200/90 rounded-3xl shadow-[0_14px_34px_-12px_rgba(15,23,42,0.16)] overflow-hidden">
          {/* Top Ledger Binding Strip */}
          <div className="h-1.5 bg-gradient-to-l from-[#0A192F] via-[#1E3A5F] to-amber-500" />

          <div className="p-4 sm:p-5 space-y-3.5">
            {/* Ledger Header: Title + Official Stamp */}
            <div className="flex items-start justify-between gap-2 border-b border-dashed border-slate-200 pb-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-[#0A192F] text-amber-400 flex items-center justify-center shrink-0 shadow-xs">
                  <Package className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-black text-sm sm:text-base text-[#0F172A] leading-snug">
                    دفتر الجرد وتقييم المخزون
                  </h2>
                  <p className="text-[11px] text-slate-500 font-bold truncate">
                    {formatNum(REAL_INVENTORY_STATS.totalSKUs)} صنف · جرد معتمد حتى 21/09/2026
                  </p>
                </div>
              </div>

              <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-800 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                معتمد ✓
              </span>
            </div>

            {/* Paper Sheet Selector Pills */}
            <div className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-2xl border border-slate-200/70">
              {[
                { id: 'summary', label: '1. الملخص العام' },
                { id: 'warehouses', label: '2. المستودعات (3)' },
                { id: 'stagnant', label: '3. الراكد والـ PDF' },
              ].map((sheet) => {
                const isSelected = activeSheet === sheet.id;
                return (
                  <button
                    key={sheet.id}
                    type="button"
                    onClick={() => setActiveSheet(sheet.id)}
                    className={`relative flex-1 py-1.5 px-2 rounded-xl text-[11px] font-black transition-colors ${
                      isSelected ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="owner-ledger-sheet-pill"
                        transition={{ type: 'spring', stiffness: 480, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-[#0A192F] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{sheet.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Flipping Paper Sheet Body */}
            <div style={{ perspective: 900 }}>
              <AnimatePresence mode="wait">
                {activeSheet === 'summary' && (
                  <motion.div
                    key="summary"
                    initial={{ opacity: 0, rotateX: -8, y: 10 }}
                    animate={{ opacity: 1, rotateX: 0, y: 0 }}
                    exit={{ opacity: 0, rotateX: 8, y: -10 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-3"
                  >
                    <div className="bg-slate-50/90 border border-slate-200/80 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-bold text-slate-500">إجمالي رأس مال المخزون (التكلفة)</div>
                        <div className="text-xl sm:text-2xl font-black text-[#0F172A] font-mono mt-0.5">
                          {formatNum(Math.round(REAL_INVENTORY_STATS.totalValuation))}{' '}
                          <span className="text-xs font-bold text-slate-500">ر.س</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSheet('warehouses')}
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-[10px] font-black text-slate-700 hover:bg-slate-100 shadow-2xs"
                      >
                        <span>تفاصيل الفروع</span>
                        <ArrowLeftRight className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="bg-emerald-50/60 border border-emerald-200/70 rounded-2xl p-3">
                        <div className="text-[10px] font-bold text-emerald-800">الرصيد الكلي المتوفر</div>
                        <div className="text-base sm:text-lg font-black text-emerald-950 font-mono mt-0.5">
                          {formatNum(REAL_INVENTORY_STATS.totalBalance)} <span className="text-[10px]">قطعة</span>
                        </div>
                      </div>
                      <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-3">
                        <div className="text-[10px] font-bold text-amber-800">الأصناف الراكدة المقيدة</div>
                        <div className="text-base sm:text-lg font-black text-amber-950 font-mono mt-0.5">
                          {formatNum(stagnantParts.length)} <span className="text-[10px]">صنف</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeSheet === 'warehouses' && (
                  <motion.div
                    key="warehouses"
                    initial={{ opacity: 0, rotateX: -8, y: 10 }}
                    animate={{ opacity: 1, rotateX: 0, y: 0 }}
                    exit={{ opacity: 0, rotateX: 8, y: -10 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-2"
                  >
                    {[
                      {
                        name: 'المركز الرئيسي (100)',
                        qty: REAL_INVENTORY_STATS.warehouses.main.qty,
                        val: REAL_INVENTORY_STATS.warehouses.main.valuation,
                        bar: 'bg-sky-600',
                        badge: 'text-sky-800 bg-sky-50 border-sky-200',
                      },
                      {
                        name: 'فرع الرواف (200)',
                        qty: REAL_INVENTORY_STATS.warehouses.rawaf.qty,
                        val: REAL_INVENTORY_STATS.warehouses.rawaf.valuation,
                        bar: 'bg-indigo-600',
                        badge: 'text-indigo-800 bg-indigo-50 border-indigo-200',
                      },
                      {
                        name: 'السليم 2 / كيا (300)',
                        qty: REAL_INVENTORY_STATS.warehouses.sulaim.qty,
                        val: REAL_INVENTORY_STATS.warehouses.sulaim.valuation,
                        bar: 'bg-emerald-600',
                        badge: 'text-emerald-800 bg-emerald-50 border-emerald-200',
                      },
                    ].map((wh) => {
                      const pct = Math.round((wh.val / (REAL_INVENTORY_STATS.totalValuation || 1)) * 100);
                      return (
                        <div key={wh.name} className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-2.5 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-xs font-black text-[#0F172A] truncate">{wh.name}</span>
                              <span className={`px-1.5 py-0.5 rounded-lg border text-[10px] font-bold ${wh.badge}`}>
                                {pct}%
                              </span>
                            </div>
                            <span className="font-mono font-black text-xs text-[#0F172A] shrink-0">
                              {formatNum(Math.round(wh.val))} ر.س
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${pct}%` }}
                                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                                className={`h-full rounded-full ${wh.bar}`}
                              />
                            </div>
                            <span className="text-[10px] font-bold text-slate-500 shrink-0">
                              {formatNum(wh.qty)} قطعة
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>
                )}

                {activeSheet === 'stagnant' && (
                  <motion.div
                    key="stagnant"
                    initial={{ opacity: 0, rotateX: -8, y: 10 }}
                    animate={{ opacity: 1, rotateX: 0, y: 0 }}
                    exit={{ opacity: 0, rotateX: 8, y: -10 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-3"
                  >
                    <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-bold text-amber-900">إجمالي القطع الراكدة المقيدة</div>
                        <div className="text-xl font-black text-amber-950 font-mono mt-0.5">
                          {formatNum(totalStagnantUnits)} <span className="text-xs">قطعة</span>
                        </div>
                        <div className="text-[10px] text-amber-800 mt-0.5">
                          موزعة على {formatNum(stagnantParts.length)} صنفاً بدون حركة
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-xl bg-white border border-amber-200 text-[11px] font-black text-amber-900 shrink-0">
                        {Math.round((stagnantParts.length / (REAL_INVENTORY_STATS.totalSKUs || 1)) * 100)}% من الأصناف
                      </span>
                    </div>

                    <a
                      href="/evidence/official_warehouse_cost_sep2026.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 rounded-2xl bg-[#0A192F] hover:bg-slate-800 text-amber-300 text-xs font-black flex items-center justify-center gap-2 transition-all shadow-sm"
                    >
                      <FileText className="w-4 h-4" />
                      <span>فتح دفتر الجرد الرسمي المعتمد (277 صفحة PDF)</span>
                      <span className="text-[10px] opacity-80">↗</span>
                    </a>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Compact Ledger Footer */}
            <div className="pt-2 border-t border-dashed border-slate-200 flex items-center justify-between text-[10px] font-bold text-slate-500">
              <span>ورقة {activeSheet === 'summary' ? '1' : activeSheet === 'warehouses' ? '2' : '3'} من 3</span>
              <a
                href="/evidence/official_warehouse_cost_sep2026.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#0A192F] hover:underline"
              >
                <FileText className="w-3 h-3" />
                <span>دفتر الجرد PDF (277 ص) ↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ── Sub-view Selector Tabs (Designed for Mobile Thumb Taps) ── */}
      <div className="flex gap-1.5 p-1 bg-slate-200/70 rounded-2xl">
        <button
          type="button"
          onClick={() => {
            setActiveSubView('stagnant');
            setVisibleCount(15);
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeSubView === 'stagnant'
              ? 'bg-amber-500 text-slate-950 shadow-md font-black'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>الراكد (2,082)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubView('categories')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeSubView === 'categories'
              ? 'bg-indigo-600 text-white shadow-md font-black'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>الفئات (9)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubView('top_moving')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeSubView === 'top_moving'
              ? 'bg-emerald-600 text-white shadow-md font-black'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>الأكثر مبيعاً</span>
        </button>
      </div>

      {/* ── 1. STAGNANT ITEMS SUB-VIEW (الأصناف الراكدة) ── */}
      {activeSubView === 'stagnant' && (
        <div className="space-y-3">
          {/* Executive Alert Banner */}
          <div className="bg-gradient-to-l from-amber-50 to-orange-50 border border-amber-200/90 rounded-2xl p-3.5 shadow-xs">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0 text-base">
                ⚠️
              </div>
              <div className="flex-1">
                <div className="text-xs font-black text-amber-900 mb-0.5">
                  تنبيه تجميد السيولة في الأصناف الراكدة
                </div>
                <div className="text-[11px] text-amber-800 leading-relaxed">
                  يوجد <strong className="font-mono">{stagnantParts.length.toLocaleString('ar-SA')}</strong> صنفاً بالمستودع بإجمالي <strong className="font-mono">{totalStagnantUnits.toLocaleString('ar-SA')}</strong> قطعة متراكمة بدون أي مبيعات. يُوصى بإنشاء حملات تصفية أو خصومات مركّزة لتحرير السيولة المجمدة.
                </div>
              </div>
            </div>
          </div>

          {/* Quick Search & Brand Filter */}
          <div className="space-y-2">
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleCount(15);
                }}
                placeholder="ابحث بالاسم أو رقم الصنف (SKU)..."
                className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 pr-9 text-xs text-slate-800 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all shadow-xs"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Brand Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {BRAND_FILTERS.map((b) => (
                <button
                  key={b.key}
                  type="button"
                  onClick={() => {
                    setBrandFilter(b.key);
                    setVisibleCount(15);
                  }}
                  className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-all whitespace-nowrap border ${
                    brandFilter === b.key
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {b.label}
                </button>
              ))}
              <span className="text-[10px] text-slate-400 mr-auto font-mono">
                {filteredStagnant.length} صنف
              </span>
            </div>
          </div>

          {/* Stagnant Items Card List */}
          <div className={`space-y-2.5 ${viewMode === 'desktop' ? 'grid grid-cols-1 md:grid-cols-2 gap-3 space-y-0' : ''}`}>
            {displayedStagnant.map((item, idx) => (
              <div
                key={item.sku || idx}
                className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-xs hover:shadow-md transition-all space-y-2.5"
              >
                {/* Header: Title + Tag */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-black text-slate-900 leading-snug">
                      {item.name}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      {/* SKU with Copy button */}
                      <button
                        type="button"
                        onClick={() => handleCopySku(item.sku)}
                        className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded-lg border border-slate-200 transition-all"
                        title="نسخ رقم الصنف"
                      >
                        <span>{item.sku}</span>
                        {copiedSku === item.sku ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3 text-slate-400" />
                        )}
                      </button>

                      {/* Brand Pill */}
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                        {item.brand === 'hyundai' ? 'هيونداي' : item.brand === 'kia' ? 'كيا' : item.brand === 'mobis' ? 'موبيس' : 'عامة'}
                      </span>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
                    راكد ⏳
                  </span>
                </div>

                {/* Stock vs Sales Grid */}
                <div className="grid grid-cols-3 gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-100 text-center">
                  <div>
                    <div className="text-[9px] text-slate-400">الرصيد المجمد</div>
                    <div className="text-xs font-black text-amber-700 font-mono">
                      {item.balance} <span className="text-[9px] font-normal">قطعة</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] text-slate-400">سعر التكلفة للقطعة</div>
                    <div className="text-xs font-black text-slate-700 font-mono">
                      {item.unitCost ? `${Number(item.unitCost).toFixed(2)} ر.س` : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] text-slate-400">قيمة السيولة المعطلة</div>
                    <div className="text-xs font-black text-rose-600 font-mono">
                      {item.totalCost ? `${Number(item.totalCost).toLocaleString('ar-SA', { minimumFractionDigits: 2 })} ر.س` : '—'}
                    </div>
                  </div>
                </div>

                {/* Warehouse Distribution */}
                {(item.qtyMain > 0 || item.qtyRawaf > 0 || item.qtySulaim > 0) && (
                  <div className="flex items-center justify-between text-[10px] px-2.5 py-1 bg-slate-100/70 rounded-lg text-slate-600 border border-slate-200/50">
                    <span>الرئيسي 100: <strong className="font-mono text-sky-700">{item.qtyMain || 0}</strong></span>
                    <span>الرواف 200: <strong className="font-mono text-indigo-700">{item.qtyRawaf || 0}</strong></span>
                    <span>السليم/كيا 300: <strong className="font-mono text-emerald-700">{item.qtySulaim || 0}</strong></span>
                  </div>
                )}

                {/* Category & Status Footer */}
                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5 border-t border-slate-100">
                  <span className="truncate">{item.category}</span>
                  <span className="text-amber-700 font-bold">توصية: حزم تصفية</span>
                </div>
              </div>
            ))}
          </div>

          {/* Load More Button */}
          {visibleCount < filteredStagnant.length && (
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 20)}
              className="w-full py-3 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all"
            >
              <ChevronDown className="w-4 h-4 text-amber-600" />
              <span>عرض المزيد من الأصناف الراكدة ({filteredStagnant.length - visibleCount} صنف متبقي)</span>
            </button>
          )}
        </div>
      )}

      {/* ── 2. CATEGORY ANALYTICS SUB-VIEW (تقرير الفئات) ── */}
      {activeSubView === 'categories' && (
        <div className="space-y-2.5">
          <div className="text-xs font-bold text-slate-500 px-1">تحليل حركة ومخزون الفئات التسع (أغسطس/سبتمبر 2026)</div>
          <div className={`space-y-2.5 ${viewMode === 'desktop' ? 'grid grid-cols-1 md:grid-cols-2 gap-3 space-y-0' : ''}`}>
            {categoryAnalytics.map((cat, idx) => {
              const totalMovement = cat.issued + cat.balance;
              const turnoverPct = totalMovement > 0 ? ((cat.issued / totalMovement) * 100).toFixed(1) : '0';
              const stagnantPct = cat.totalItems > 0 ? ((cat.stagnantCount / cat.totalItems) * 100).toFixed(1) : '0';

              return (
                <div
                  key={cat.name || idx}
                  className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-base">🗂️</span>
                      <h4 className="text-xs font-black text-slate-900">{cat.name}</h4>
                    </div>
                    <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                      {cat.totalItems} صنف
                    </span>
                  </div>

                  {/* Metrics Row */}
                  <div className="grid grid-cols-3 gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-100 text-center">
                    <div>
                      <div className="text-[9px] text-slate-400">المنصرف والمبيعات</div>
                      <div className="text-xs font-black text-blue-700 font-mono">
                        {cat.issued.toLocaleString('ar-SA')}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-400">الرصيد الحالي</div>
                      <div className="text-xs font-black text-slate-800 font-mono">
                        {cat.balance.toLocaleString('ar-SA')}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-400">أصناف راكدة</div>
                      <div className="text-xs font-black text-amber-600 font-mono">
                        {cat.stagnantCount}
                      </div>
                    </div>
                  </div>

                  {/* Turnover progress bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-400">معدل تصريف المخزون:</span>
                      <span className="font-mono font-bold text-slate-700">{turnoverPct}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
                        style={{ width: `${Math.min(parseFloat(turnoverPct), 100)}%` }}
                      />
                    </div>
                    <div className="text-[9px] text-amber-700 text-left pt-0.5 font-bold">
                      نسبة الركود في الفئة: {stagnantPct}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── 3. TOP MOVING ITEMS SUB-VIEW (الأكثر مبيعاً وحركة) ── */}
      {activeSubView === 'top_moving' && (
        <div className="space-y-2.5">
          <div className="text-xs font-bold text-slate-500 px-1">أعلى الأصناف طلباً وحركة في المستودع</div>
          <div className={`space-y-2 ${viewMode === 'desktop' ? 'grid grid-cols-1 md:grid-cols-2 gap-3 space-y-0' : ''}`}>
            {topMovingParts.map((item, idx) => {
              const medals = ['🥇', '🥈', '🥉'];
              return (
                <div
                  key={item.sku || idx}
                  className="bg-white rounded-2xl p-3 border border-slate-100 shadow-xs flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-base shrink-0">{medals[idx] || `${idx + 1}.`}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate leading-snug">
                        {item.name}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-[9px] text-slate-400 truncate">
                          {item.sku}
                        </span>
                        <span className="text-[9px] px-1 py-0.2 rounded bg-slate-100 text-slate-600 font-mono">
                          {item.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-left shrink-0">
                    <div className="font-black text-xs text-emerald-700 font-mono">
                      {item.issued.toLocaleString('ar-SA')} مباع
                    </div>
                    <div className="text-[9px] text-slate-400 font-mono">
                      رصيد: {item.balance}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
