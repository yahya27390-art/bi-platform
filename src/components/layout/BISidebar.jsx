import React from 'react';
import { Link, useLocation } from 'react-router-dom';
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
    if (item.altPaths?.some((p) => location.pathname.startsWith(p))) return true;
    return location.pathname.startsWith(item.path);
  };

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

      {/* Icons-Only Nav Items */}
      <nav className="flex-1 w-full flex flex-col items-center space-y-2 overflow-y-auto px-2">
        {visibleNavItems.map((item) => {
          const active = isActive(item);
          const Component = item.isExternal ? 'a' : Link;
          const linkProps = item.isExternal
            ? { href: item.path, onClick: onCloseMobile }
            : { to: item.path, onClick: onCloseMobile };

          return (
            <React.Fragment key={item.path}>
              {item.dividerBefore && <div className="w-7 h-px bg-slate-800/90 my-1 shrink-0" />}
              <Component
                {...linkProps}
              className={cn(
                'w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200 group relative',
                active
                  ? item.isOwnerVault
                    ? 'bg-gradient-to-br from-amber-500 to-amber-700 text-slate-950 shadow-lg shadow-amber-500/35 ring-2 ring-amber-400/40 font-bold'
                    : 'bg-blue-600 text-white shadow-lg shadow-blue-600/35 ring-2 ring-blue-400/30 font-bold'
                  : item.isOwnerVault
                  ? 'text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 shadow-xs'
                  : item.highlight
                  ? 'text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30'
                  : 'text-slate-400 hover:bg-white/10 hover:text-white'
              )}
            >
              {/* Active inner edge bar indicator */}
              {active && (
                <span className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full ${item.isOwnerVault ? 'bg-amber-400 shadow-sm' : 'bg-blue-500 shadow-sm'}`} />
              )}

              <item.icon
                className={cn(
                  'w-5 h-5 transition-transform duration-200 group-hover:scale-110',
                  active
                    ? item.isOwnerVault ? 'text-slate-950' : 'text-white'
                    : item.isOwnerVault
                    ? 'text-amber-400'
                    : item.highlight
                    ? 'text-cyan-400'
                    : 'text-slate-400 group-hover:text-white'
                )}
              />

              {/* Floating Tooltip */}
              <div className="absolute right-full mr-3.5 px-3 py-1.5 bg-[#0F172A] text-white text-xs font-bold rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 shadow-2xl border border-slate-700/90 z-50">
                {item.label}
                {item.isOwnerVault && (
                  <span className="text-[10px] text-amber-300 mr-1 font-mono">(PIN)</span>
                )}
                {item.highlight && (
                  <span className="text-[10px] text-purple-300 mr-1 font-normal">(AI)</span>
                )}
                {/* Pointer arrow */}
                <span className="absolute left-full top-1/2 -translate-y-1/2 -ml-1 border-4 border-transparent border-l-[#0F172A]" />
              </div>
            </Component>
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar: Permanent Icons-Only Rail (72px) */}
      <aside
        className={cn(
          'hidden lg:flex fixed top-0 right-0 h-screen w-[72px] flex-col items-center',
          'bg-[#0B1528] border-l border-slate-800/90 z-30 shadow-2xl'
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer: Pure Icons-Only Rail with Backdrop */}
      <aside
        className={cn(
          'lg:hidden fixed top-0 right-0 h-screen w-[76px] flex flex-col items-center',
          'bg-[#0B1528] border-l border-slate-800/90 z-50 shadow-2xl',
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
