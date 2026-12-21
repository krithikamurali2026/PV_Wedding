import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { CONFIG, isWeddingDayActive } from '../../config.js';
import { useI18n } from '../../i18n/index.jsx';

function computeTimeLeft() {
  const targetMs = new Date(CONFIG.countdownTargetISO).getTime();
  const diff = Math.max(0, targetMs - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return { days, hours, mins, secs, arrived: diff <= 0 };
}

function RingDigit({ value, max, label, accent = '#E8C868' }) {
  const r = 27;
  const c = 2 * Math.PI * r;
  const ratio = max > 0 ? Math.max(0.02, Math.min(1, value / max)) : 0;
  const offset = c * (1 - ratio);
  const padded = String(value).padStart(label === 'days' ? 1 : 2, '0');

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[68px] h-[68px] sm:w-[76px] sm:h-[76px] flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="w-full h-full -rotate-90 drop-shadow-[0_0_12px_rgba(232,200,104,0.35)]">
          <circle cx="32" cy="32" r={r} stroke="rgba(230,199,107,0.22)" strokeWidth="3.2" fill="rgba(26,10,16,0.62)" />
          <motion.circle
            cx="32"
            cy="32"
            r={r}
            stroke={accent}
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={c}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>

        <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
          <span className="font-serif text-xl sm:text-2xl font-bold text-[#FFF6DA] tabular-nums leading-none transition-transform duration-200">
            {padded}
          </span>
        </div>
      </div>
      <span className="mt-1.5 text-[10px] uppercase tracking-[0.22em] text-[#FCEBB9]/90 font-semibold">
        {label}
      </span>
    </div>
  );
}

/**
 * Always-live second-by-second countdown with animated zari progress rings
 * and spring digit transitions (ticks even when muhurtham time is unset).
 */
export function LiveCountdown({ className = '' }) {
  const { t } = useI18n();
  const [left, setLeft] = useState(() => computeTimeLeft());
  const weddingDay = isWeddingDayActive();

  useEffect(() => {
    const id = setInterval(() => setLeft(computeTimeLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  if (weddingDay || left.arrived) {
    return (
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#7A1833]/90 via-[#9C2344]/90 to-[#7A1833]/90 border border-[#F3D77D] shadow-[0_8px_28px_rgba(232,200,104,0.35)] ${className}`}
      >
        <Sparkles className="w-4 h-4 text-[#FFE393]" />
        <span className="font-serif text-lg font-bold text-[#FFF6DA] tracking-wide">
          {t('hero.weddingDayBadge')}
        </span>
        <Sparkles className="w-4 h-4 text-[#FFE393]" />
      </motion.div>
    );
  }

  return (
    <div
      className={`relative px-4 sm:px-6 py-3.5 rounded-3xl bg-[#1A0A10]/75 border border-[#E6C76B]/55 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.42)] overflow-hidden ${className}`}
      role="timer"
      aria-live="off"
      aria-label={`${left.days} days, ${left.hours} hours, ${left.mins} minutes, ${left.secs} seconds remaining`}
    >
      {/* Subtle animated gold shimmer sweep */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#F8E39A]/12 to-transparent skew-x-[-18deg]"
        animate={{ x: ['-120%', '420%'] }}
        transition={{ duration: 5.5, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
      />

      <div className="relative flex items-center justify-center gap-2 sm:gap-4">
        <RingDigit value={left.days} max={365} label="days" accent="#F2D06B" />
        <span className="text-[#E6C76B]/60 font-serif text-xl -mt-5">:</span>
        <RingDigit value={left.hours} max={24} label={t('hero.hours') || 'hrs'} accent="#E8C054" />
        <span className="text-[#E6C76B]/60 font-serif text-xl -mt-5">:</span>
        <RingDigit value={left.mins} max={60} label={t('hero.mins') || 'min'} accent="#F4A8B8" />
        <span className="text-[#E6C76B]/60 font-serif text-xl -mt-5">:</span>
        <RingDigit value={left.secs} max={60} label={t('hero.secs') || 'sec'} accent="#7AD2C6" />
      </div>

      <p className="mt-2 flex items-center justify-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-[#FCEBB9]/80">
        <span className="w-1.5 h-1.5 rounded-full bg-[#7AD2C6] animate-pulse" />
        Counting every moment live
      </p>
    </div>
  );
}
