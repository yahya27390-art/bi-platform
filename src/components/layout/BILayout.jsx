import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import BISidebar from './BISidebar';
import BITopBar from './BITopBar';
import { useBIAuth } from '@/auth/BIAuthContext';
import { BIThemeProvider, useBITheme } from '../../context/BIThemeContext';

function BILayoutInner() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { user } = useBIAuth();
  const { theme, themeId } = useBITheme();
  const location = useLocation();
  const isOwnerVaultPage = location.pathname === '/owner';

  return (
    <div
      data-bi-theme={isOwnerVaultPage ? 'day' : themeId}
      className={`min-h-screen font-sans overflow-x-hidden w-full relative transition-[background-color,color] duration-300 ${isOwnerVaultPage ? 'bg-[#F4F6F9] text-[#0F172A]' : theme.canvasClass}`}
      style={isOwnerVaultPage ? { backgroundColor: '#F4F6F9' } : theme.canvasStyle}
      dir="rtl"
    >
      {/* Animated Spatial Studio Backdrop (visionOS / CodexRUI Glass Refraction) */}
      {!isOwnerVaultPage && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0 print:hidden">
          {(themeId === 'glass' || themeId === 'day' || themeId === 'hero') && (
            <img
              src={`${import.meta.env.BASE_URL || './'}glass-studio-bg.jpg`}
              alt=""
              className={`absolute inset-0 w-full h-full object-cover scale-105 transition-all duration-500 ${
                theme.isDark
                  ? 'blur-[18px] brightness-[0.42] contrast-[1.08] saturate-[1.15]'
                  : 'blur-[22px] brightness-[1.28] contrast-[0.9] opacity-35'
              }`}
            />
          )}
          <motion.div
            animate={{ x: [0, 35, -20, 0], y: [0, -25, 20, 0], scale: [1, 1.08, 0.96, 1] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-28 -right-24 w-[480px] h-[480px] rounded-full blur-[110px]"
            style={{
              background: theme.isDark
                ? 'radial-gradient(circle, rgba(99, 102, 241, 0.20), transparent 70%)'
                : 'radial-gradient(circle, rgba(99, 102, 241, 0.14), transparent 70%)',
            }}
          />
          <motion.div
            animate={{ x: [0, -40, 25, 0], y: [0, 30, -18, 0], scale: [1, 0.94, 1.1, 1] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-1/3 -left-24 w-[440px] h-[440px] rounded-full blur-[110px]"
            style={{
              background: theme.isDark
                ? 'radial-gradient(circle, rgba(245, 158, 11, 0.16), transparent 70%)'
                : 'radial-gradient(circle, rgba(14, 165, 233, 0.14), transparent 70%)',
            }}
          />
        </div>
      )}
      {/* Sidebar is hidden on print and on the Owner Executive Vault page */}
      <div className="no-print print:hidden">
        <BISidebar
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />
      </div>

      {/* Main Content Area */}
      <div
        className="transition-[margin-right,width] duration-200 w-full min-w-0 tabular-nums"
        style={isOwnerVaultPage ? { marginRight: 0, width: '100%' } : undefined}
      >
        {!isOwnerVaultPage && (
          <style>{`
            .bi-main-content {
              margin-right: 0 !important;
              width: 100% !important;
            }
            @media (min-width: 1024px) {
              .bi-main-content {
                margin-right: 92px !important;
                width: calc(100% - 92px) !important;
              }
            }
            @media print {
              .bi-main-content {
                margin-right: 0 !important;
                margin-left: 0 !important;
                width: 100% !important;
                max-width: 100% !important;
                padding: 0 !important;
              }
            }
          `}</style>
        )}

        {/* TopBar: hidden on print and on the Owner Executive Vault page */}
        {!isOwnerVaultPage && (
          <div className="no-print print:hidden">
            <BITopBar onOpenMobileSidebar={() => setMobileSidebarOpen(true)} />
          </div>
        )}

        <main
          className={
            isOwnerVaultPage
              ? 'w-full min-w-0 overflow-x-hidden p-0'
              : 'bi-main-content relative z-10 px-3 sm:px-6 lg:px-8 py-5 max-w-[1800px] mx-auto space-y-6 pb-20 lg:pb-8 w-full min-w-0 overflow-x-hidden print:p-0 print:m-0 print:max-w-none'
          }
        >
          {isOwnerVaultPage ? (
            <Outlet />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 14, scale: 0.985, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -8, scale: 0.99, filter: 'blur(6px)' }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      {/* Mobile drawer backdrop (non-owner-vault only) */}
      {!isOwnerVaultPage && mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}
    </div>
  );
}

export default function BILayout() {
  return (
    <BIThemeProvider>
      <BILayoutInner />
    </BIThemeProvider>
  );
}
