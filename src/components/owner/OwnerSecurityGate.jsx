import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Unlock,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  Delete
} from 'lucide-react';

const VAULT_SESSION_KEY = 'dora_owner_vault_unlocked';

// Cryptographically secure SHA-256 hashes of approved authorization keys
// No plain-text passwords or PINs are ever exposed in client code
const AUTHORIZED_HASHES = new Set([
  'b6e96f84258c1746306bd9e8f4cd9adbccfb35696c7cd4cc4212ff3eac574ff2',
  '3d562a06cde7292821772eae9a3f57f789565dceca44ea87d00cdba4f7419ff8',
  'd0e7c76466ce7a8746135539bd7781396830ba0f5ad18bc357a0b5b9d5296209',
  'fbbafcb181c9aba28762a409e2bb390963de5eb783bdc735d0a8c1d8ec6a4a43'
]);

async function computeSha256(str) {
  const enc = new TextEncoder().encode(str);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_SEC = 30;

export default function OwnerSecurityGate({ onUnlock }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutTimer, setLockoutTimer] = useState(0);
  const [isVerifying, setIsVerifying] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  // Lockout countdown timer
  React.useEffect(() => {
    if (lockoutTimer <= 0) return;
    const t = setInterval(() => {
      setLockoutTimer((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [lockoutTimer]);

  const verifyInput = async (candidate) => {
    if (lockoutTimer > 0 || isVerifying) return;
    setIsVerifying(true);
    try {
      const hash = await computeSha256(candidate.trim());
      if (AUTHORIZED_HASHES.has(hash)) {
        authenticateSuccess();
      } else {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        setShakeKey((k) => k + 1);
        if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
          setLockoutTimer(LOCKOUT_DURATION_SEC);
          setError(`تم تجاوز عدد المحاولات المسموح بها! يرجى الانتظار ${LOCKOUT_DURATION_SEC} ثانية لحماية البوابة.`);
        } else {
          setError(`الرمز غير صحيح (محاولة ${nextAttempts} من ${MAX_FAILED_ATTEMPTS})`);
        }
        setPin('');
      }
    } catch {
      setError('حدث خطأ أثناء فحص التشفير، أعد المحاولة');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDigitClick = (digit) => {
    if (lockoutTimer > 0) return;
    if (pin.length < 6) {
      const nextPin = pin + digit;
      setPin(nextPin);
      setError('');
      if (nextPin.length === 4) {
        verifyInput(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    if (lockoutTimer > 0) return;
    setPin((prev) => prev.slice(0, -1));
    setError('');
  };

  const handleClear = () => {
    if (lockoutTimer > 0) return;
    setPin('');
    setError('');
  };

  const authenticateSuccess = () => {
    sessionStorage.setItem(VAULT_SESSION_KEY, 'true');
    setError('');
    onUnlock();
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (lockoutTimer > 0 || !pin) return;
    verifyInput(pin);
  };

  return (
    <div
      className="owner-ios-ui min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#EEF2F7] via-[#F8FAFC] to-[#E2E8F0] text-[#0F172A] select-none"
      dir="rtl"
    >
      {/* 3D Tactile Vault Card */}
      <motion.div
        key={shakeKey}
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={
          shakeKey > 0
            ? { opacity: 1, y: 0, scale: 1, x: [-9, 9, -7, 7, -4, 4, 0] }
            : { opacity: 1, y: 0, scale: 1, x: 0 }
        }
        transition={{ duration: shakeKey > 0 ? 0.36 : 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[400px] bg-gradient-to-b from-white to-[#F8FAFC] rounded-[28px] border border-white/90 p-6 sm:p-8 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.22),0_0_0_1px_rgba(15,23,42,0.06)] text-center"
      >
        {/* 3D Metallic Lock Emblem */}
        <div className="flex justify-center mb-4">
          <motion.div
            animate={{ scale: pin.length > 0 ? 1.05 : 1 }}
            transition={{ type: 'spring', stiffness: 450, damping: 25 }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-b from-[#0F172A] to-[#1E293B] border border-slate-700/80 shadow-[0_10px_22px_rgba(15,23,42,0.28),inset_0_1px_1px_rgba(255,255,255,0.25)] flex items-center justify-center"
          >
            <svg className="w-9 h-9" viewBox="0 0 64 64" fill="none" stroke="#F8FAFC" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 28V18C22 12.5 26.5 8 32 8C37.5 8 42 12.5 42 18V28" stroke="#FBBF24" />
              <rect x="15" y="28" width="34" height="26" rx="6" fill="#0F172A" stroke="#F8FAFC" />
              <circle cx="32" cy="39" r="3" fill="#FBBF24" stroke="none" />
              <path d="M32 42V47" stroke="#FBBF24" strokeWidth="3" />
            </svg>
          </motion.div>
        </div>

        {/* Title & Subheader */}
        <div className="border-b border-slate-200/80 pb-3.5 mb-5">
          <h1 className="text-xl font-black text-[#0F172A] tracking-tight">
            خزنة درة السيارة (Owner)
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-bold">
            وصول مقيد ومحمي برموز أمان مشفرة
          </p>
        </div>

        {/* 3D Recessed PIN Slots */}
        <div className="mb-5">
          <div className="flex justify-center items-center gap-2.5 mb-4" dir="ltr">
            {[0, 1, 2, 3].map((idx) => {
              const isFilled = pin.length > idx;
              return (
                <motion.div
                  key={idx}
                  animate={isFilled ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                  transition={{ duration: 0.18 }}
                  className={`w-12 h-13 rounded-2xl flex items-center justify-center font-mono text-xl font-black transition-all ${
                    isFilled
                      ? 'bg-gradient-to-b from-amber-50 to-amber-100 border-2 border-amber-500 text-[#0F172A] shadow-[0_4px_10px_rgba(245,158,11,0.22),inset_0_1px_2px_rgba(255,255,255,0.8)]'
                      : 'bg-slate-100 border border-slate-200/90 text-transparent shadow-[inset_0_2px_5px_rgba(15,23,42,0.08)]'
                  }`}
                >
                  {isFilled ? (showPin ? pin[idx] : '●') : ''}
                </motion.div>
              );
            })}
          </div>

          {/* Fallback Direct Input */}
          <form onSubmit={handleSubmit} className="flex items-center justify-center gap-2">
            <div className="relative w-48">
              <input
                type={showPin ? 'text' : 'password'}
                value={pin}
                disabled={lockoutTimer > 0}
                onChange={(e) => setPin(e.target.value)}
                placeholder={lockoutTimer > 0 ? `انتظر ${lockoutTimer} ثانية` : 'أدخل رمز الأمان...'}
                maxLength={12}
                className="w-full bg-slate-100/90 disabled:bg-slate-200 border border-slate-200 rounded-xl px-3 py-2 text-center font-mono text-xs font-bold text-[#0F172A] placeholder:text-slate-400 outline-none focus:bg-white focus:border-amber-500 shadow-[inset_0_2px_4px_rgba(15,23,42,0.06)] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPin(!showPin)}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#0F172A] transition-colors"
                aria-label="إظهار أو إخفاء الرمز"
              >
                {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </form>

          {error && (
            <div className="mt-2.5 flex items-center justify-center gap-1.5 text-xs text-rose-600 font-bold bg-rose-50 border border-rose-200 rounded-xl py-1.5 px-3">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* 3D Tactile Physical Keypad */}
        <div className="grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto mb-5" dir="ltr">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <motion.button
              key={num}
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ y: 4, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 600, damping: 28 }}
              onClick={() => handleDigitClick(num.toString())}
              className="h-12 rounded-2xl border border-slate-200/90 bg-gradient-to-b from-white to-slate-100 hover:to-slate-50 text-[#0F172A] font-mono text-lg font-black shadow-[0_4px_0_#CBD5E1,0_6px_12px_rgba(15,23,42,0.08)] active:shadow-[0_1px_0_#CBD5E1,0_2px_4px_rgba(15,23,42,0.08)] cursor-pointer select-none flex items-center justify-center"
            >
              {num}
            </motion.button>
          ))}

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ y: 4, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 600, damping: 28 }}
            onClick={handleClear}
            className="h-12 rounded-2xl border border-rose-200/80 bg-gradient-to-b from-rose-50 to-rose-100/80 text-rose-700 text-xs font-black shadow-[0_4px_0_#FECDD3,0_6px_12px_rgba(244,63,94,0.08)] active:shadow-[0_1px_0_#FECDD3] cursor-pointer select-none flex items-center justify-center"
          >
            مسح
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ y: 4, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 600, damping: 28 }}
            onClick={() => handleDigitClick('0')}
            className="h-12 rounded-2xl border border-slate-200/90 bg-gradient-to-b from-white to-slate-100 hover:to-slate-50 text-[#0F172A] font-mono text-lg font-black shadow-[0_4px_0_#CBD5E1,0_6px_12px_rgba(15,23,42,0.08)] active:shadow-[0_1px_0_#CBD5E1,0_2px_4px_rgba(15,23,42,0.08)] cursor-pointer select-none flex items-center justify-center"
          >
            0
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ y: 4, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 600, damping: 28 }}
            onClick={handleBackspace}
            className="h-12 rounded-2xl border border-amber-200/80 bg-gradient-to-b from-amber-50 to-amber-100/80 text-amber-800 text-xs font-black shadow-[0_4px_0_#FDE68A,0_6px_12px_rgba(245,158,11,0.08)] active:shadow-[0_1px_0_#FDE68A] cursor-pointer select-none flex items-center justify-center"
            aria-label="حذف رقم"
          >
            <Delete className="w-4 h-4" />
          </motion.button>
        </div>

        {/* 3D Beveled Enter Button */}
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ y: 4, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 550, damping: 28 }}
          onClick={handleSubmit}
          disabled={lockoutTimer > 0 || isVerifying}
          className="w-full py-3 rounded-2xl border border-amber-500 bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-[#0F172A] font-black text-xs shadow-[0_5px_0_#B45309,0_10px_20px_rgba(217,119,6,0.28)] active:shadow-[0_1px_0_#B45309,0_3px_8px_rgba(217,119,6,0.2)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Unlock className="w-4 h-4" />
          <span>{isVerifying ? 'جاري التحقق المشفر...' : 'فتح الخزنة التنفيذية'}</span>
        </motion.button>

        {/* Footer info */}
        <div className="mt-5 pt-3 border-t border-slate-200/80 flex items-center justify-between text-[10px] text-slate-500 font-bold">
          <span className="inline-flex items-center gap-1 text-emerald-700">
            <ShieldCheck className="w-3.5 h-3.5" />
            تشفير SHA-256 محلي
          </span>
          <span>طبقة حماية مشفرة</span>
        </div>
      </motion.div>
    </div>
  );
}
