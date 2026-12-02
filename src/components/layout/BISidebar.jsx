import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { useBIAuth } from '@/auth/BIAuthContext';
import {
  LayoutDashboard, TrendingUp, ShoppingCart, MapPin, Package,
  DollarSign, Target, Upload, Building2, Sparkles, X, Crown, Lock, Boxes,
  Search, FileSpreadsheet, Scale, ClipboardList, Store, FileText, PackageCheck
} from 'lucide-react';
import doraLogo from '@/assets/dora_logo.png';

const NAV_ITEMS = [
  // Group 1: Executive Command (Consolidated BI Cockpit + C-Suite Vault)
  { label: 'نظرة عامة (الشاملة)', icon: LayoutDashboard, path: '/', exact: true, altPaths: ['/overview', '/financials', '/targets', '/branches', '/media', '/ecommerce'], group: 'exec' },
  {
    label: 'خزنة المالك التنفيذية (C-Suite)',
    icon: Crown,
    path: '/owner',
    isOwnerVault: true,
    group: 'exec'
  },

  // Group 2: Inventory, Suppliers & Orders
  { label: 'البحث وتوفر الفروع', icon: Search, path: '/inventory/search', isInventory: true, altPaths: ['/inventory', '/products'], group: 'ops', dividerBefore: true },
  { label: 'نواقص طلبات الفروع', icon: ClipboardList, path: '/inventory/branch-shortages', isInventory: true, group: 'ops' },
  { label: 'مقارنة أسعار الموردين', icon: Scale, path: '/inventory/supplier-comparison', isInventory: true, group: 'ops' },
  { label: 'مطابقة كشوف الموردين', icon: FileSpreadsheet, path: '/reconciliation/', isExternal: true, isInventory: true, group: 'ops' },
  { label: 'تقارير المخزون التخصصية', icon: FileSpreadsheet, path: '/inventory/reports', isInventory: true, group: 'ops' },
  { label: 'عروض أسعار الشركات B2B', icon: FileText, path: '/corporate-quotes', isInventory: true, altPaths: ['/quotes'], group: 'ops' },
  { label: 'إدارة طلبات العملاء الخاصة', icon: PackageCheck, path: '/customer-orders', isInventory: true, altPaths: ['/orders'], group: 'ops' },

  // Group 3: Import & AI Tools
  { label: 'استيراد البيانات', icon: Upload, path: '/import', group: 'tools', dividerBefore: true },
  {
    label: 'مختبر الحملات والذكاء الاصطناعي',
    icon: Sparkles,
    path: '/campaign-lab',
    privateOnly: true,
    highlight: true,
    group: 'tools'
  },
];

export default function BISidebar({ mobileOpen, onCloseMobile }) {
  const location = useLocation();
  const { permissions, user } = useBIAuth();
  const isInventoryViewer = user?.role === 'INVENTORY_VIEWER';
  const isPurchasingManager = user?.role === 'PURCHASING_MANAGER';

  // Dedicated full-screen layout for the Owner Executive Vault page – no sidebar needed
  if (location.pathname === '/owner') return null;

  const isItemVisible = (item) => {
    // If user is OWNER: allow the Owner Vault and inventory/orders/quotes items
    if (user?.role === 'OWNER') {
      return item.isOwnerVault === true || item.isInventory === true;
    }
    // If user is INVENTORY_VIEWER or PURCHASING_MANAGER, ONLY allow inventory items
    if (isInventoryViewer || isPurchasingManager) {
      return item.isInventory === true;
    }
    // 1. The AI Agent (/campaign-lab): EXCLUSIVE TO ADMIN (يحيي محمد باشا), strictly hidden from OWNER
    if (item.path === '/campaign-lab' || item.privateOnly) {
      return user?.role === 'ADMIN' && !!permissions?.canViewPrivateCampaignLab;
    }
    // 2. Owner Executive Vault: Visible to ADMIN only (owner bypasses sidebar entirely)
    if (item.isOwnerVault) {
      return user?.role === 'ADMIN';
    }
    return true;
  };

  const visibleNavItems = NAV_ITEMS.filter(isItemVisible);

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path;
    if (item.altPaths?.some((p) => location.pathname === p)) return true;
    return location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
  };

  function SidebarNavButton({ item, active }) {
    const [ripples, setRipples] = useState([]);
    const [hovered, setHovered] = useState(false);

    const handlePointerDown = (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 650);
    };

    const isLocalHost =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    const externalHref =
      item.isExternal && isLocalHost && item.path.startsWith('/')
        ? `https://bi.doracar.com${item.path}`
        : item.path;

    const Component = item.isExternal ? 'a' : Link;
    const linkProps = item.isExternal
      ? { href: externalHref, target: '_blank', rel: 'noopener noreferrer', onClick: onCloseMobile }
      : { to: item.path, onClick: onCloseMobile };

    return (
      <div
        className="relative flex items-center justify-center w-full"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <motion.div
          whileHover={{ scale: 1.12, x: -2 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 520, damping: 24 }}
          className="relative"
        >
          <Component
            {...linkProps}
            onPointerDown={handlePointerDown}
            className={cn(
              'w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200 relative overflow-hidden',
              active
                ? item.isOwnerVault
                  ? 'bg-gradient-to-br from-amber-300 to-amber-500 text-amber-950 shadow-[0_8px_22px_rgba(251,191,36,0.45)] font-bold'
                  : 'bi-sidebar-active-pill bg-white text-[#3730A3] shadow-[0_8px_24px_rgba(255,255,255,0.5)] font-bold'
                : item.isOwnerVault
                  ? 'text-amber-300 bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30'
                  : item.highlight
                    ? 'text-cyan-300 bg-cyan-400/15 hover:bg-cyan-400/25 border border-cyan-400/30'
                    : 'text-indigo-100/80 hover:bg-white/15 hover:text-white'
            )}
          >

            {/* Hover radial sheen */}
            <motion.span
              animate={{ opacity: hovered && !active ? 1 : 0, scale: hovered ? 1 : 0.6 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-none absolute inset-0 rounded-2xl"
              style={{
                background: 'radial-gradient(circle at center, rgba(255,255,255,0.22), transparent 72%)',
              }}
            />

            {/* Concentric Water-Drop Ripples on Click */}
            {ripples.map((rp) => (
              <React.Fragment key={rp.id}>
                <motion.span
                  initial={{ scale: 0, opacity: 0.85 }}
                  animate={{ scale: 3.4, opacity: 0 }}
                  transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
                  className="bi-ripple-circle pointer-events-none absolute w-7 h-7 border-2 border-white/90 bg-sky-300/30"
                  style={{ left: rp.x - 14, top: rp.y - 14 }}
                />
                <motion.span
                  initial={{ scale: 0, opacity: 0.65 }}
                  animate={{ scale: 2.5, opacity: 0 }}
                  transition={{ duration: 0.48, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="bi-ripple-circle pointer-events-none absolute w-7 h-7 border border-indigo-200/80"
                  style={{ left: rp.x - 14, top: rp.y - 14 }}
                />
              </React.Fragment>
            ))}

            <item.icon
              className={cn(
                'w-5 h-5 relative z-10 transition-transform duration-200',
                hovered && 'scale-110',
                active
                  ? item.isOwnerVault
                    ? 'text-amber-950'
                    : 'text-[#3730A3]'
                  : item.isOwnerVault
                    ? 'text-amber-300'
                    : item.highlight
                      ? 'text-cyan-300'
                      : 'text-indigo-100/85'
              )}
            />
          </Component>
        </motion.div>

        {/* Animated Floating Glass Tooltip on Hover */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, x: 8, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 6, scale: 0.96 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="hidden lg:flex items-center gap-1.5 absolute right-full mr-3.5 px-3 py-1.5 rounded-xl bg-[#131422]/95 backdrop-blur-xl text-white text-xs font-bold whitespace-nowrap pointer-events-none border border-white/20 shadow-xl z-50"
            >
              <span>{item.label}</span>
              {item.isOwnerVault && (
                <span className="text-[10px] text-amber-300 font-mono">(PIN)</span>
              )}
              {item.highlight && (
                <span className="text-[10px] text-cyan-300 font-normal">(AI)</span>
              )}
              <span className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-[#131422]/95" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full items-center py-4">
      {/* Brand Icon: Official Dora Logo */}
      <Link
        to={user?.role === 'OWNER' ? "/portal" : isPurchasingManager ? "/inventory/branch-shortages" : isInventoryViewer ? "/inventory/search" : "/"}
        className="w-12 h-12 flex items-center justify-center shrink-0 hover:scale-110 transition-transform mb-4"
        title="درة للسيارات — BI Platform"
      >
        <img
          src={doraLogo}
          alt="درة السيارة"
          className="w-11 h-11 object-contain drop-shadow-md"
        />
      </Link>

      <div className="w-8 h-px bg-slate-800/80 mb-3" />

      {/* Interactive Icons-Only Nav Items */}
      <nav className="flex-1 w-full flex flex-col items-center space-y-1.5 overflow-y-auto lg:overflow-visible px-2">
        {visibleNavItems.map((item) => {
          const active = isActive(item);
          return (
            <React.Fragment key={item.path}>
              {item.dividerBefore && <div className="w-7 h-px bg-slate-800/90 my-1 shrink-0" />}
              <SidebarNavButton item={item} active={active} />
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar: Floating Indigo-Violet Frosted Glass Dock (CodexRUI style) */}
      <aside
        className={cn(
          'hidden lg:flex fixed top-3 bottom-3 right-3 w-[72px] rounded-3xl flex-col items-center',
          'bg-gradient-to-b from-[#4F46E5]/85 via-[#312E81]/88 to-[#1E1B4B]/92 backdrop-blur-2xl',
          'border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_24px_60px_-15px_rgba(30,27,75,0.55)] z-30'
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer: Frosted Indigo Glass Rail */}
      <aside
        className={cn(
          'lg:hidden fixed top-0 right-0 h-screen w-[78px] flex flex-col items-center',
          'bg-gradient-to-b from-[#4338CA]/95 via-[#312E81]/95 to-[#1E1B4B]/98 backdrop-blur-2xl border-l border-white/20 z-50 shadow-2xl',
          'transition-transform duration-300',
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="py-3">
          <button
            onClick={onCloseMobile}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10"
            title="إغلاق القائمة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 w-full">
          <SidebarContent />
        </div>
      </aside>
    </>
  );
}
