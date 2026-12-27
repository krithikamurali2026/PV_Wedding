import React, { useEffect, useState } from 'react';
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
  const r = 29;
  const c = 2 * Math.PI * r;
  const ratio = max > 0 ? Math.max(0.03, Math.min(1, value / max)) : 0;
  const offset = c * (1 - ratio);
  const padded = String(value).padStart(label === 'DAYS' ? 1 : 2, '0');

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-[56px] h-[56px] sm:w-[64px] sm:h-[64px] shrink-0">
        <svg viewBox="0 0 68 68" className="block w-full h-full -rotate-90">
          <circle
            cx="34"
            cy="34"
            r={r}
            fill="rgba(58, 10, 24, 0.72)"
            stroke="rgba(240, 202, 94, 0.3)"
            strokeWidth="3.5"
          />
          <circle
            cx="34"
            cy="34"
            r={r}
            fill="none"
            stroke={accent}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 550ms cubic-bezier(0.22, 1, 0.36, 1)' }}
          />
        </svg>
        <span
          className="font-serif font-bold text-[#FFF7E2] tabular-nums"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.22rem',
            lineHeight: 1,
          }}
        >
          {padded}
        </span>
      </div>
      <span className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#FCEBB9]">
        {label}
      </span>
    </div>
  );
}

/**
 * Perfectly aligned 4-column grid live countdown with SVG zari rings.
 * Explicitly dark translucent background so digits ALWAYS have razor-sharp contrast.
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
      <div
        className={`inline-flex items-center gap-2 px-6 py-3 rounded-full border shadow-xl ${className}`}
        style={{
          backgroundColor: 'rgba(110, 22, 46, 0.94)',
          borderColor: '#F3D77D',
        }}
      >
        <Sparkles className="w-4 h-4 text-[#FFE393]" />
        <span className="font-serif text-lg font-bold text-[#FFF6DA] tracking-wide">
          {t('hero.weddingDayBadge')}
        </span>
        <Sparkles className="w-4 h-4 text-[#FFE393]" />
      </div>
    );
  }

  return (
    <div
      className={`rounded-3xl border-[1.5px] px-4 sm:px-5 py-2.5 shadow-[0_14px_40px_rgba(68,10,26,0.38)] ${className}`}
      style={{
        background: 'linear-gradient(135deg, rgba(82, 14, 34, 0.82) 0%, rgba(56, 9, 23, 0.86) 100%)',
        borderColor: 'rgba(240, 202, 94, 0.72)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
      role="timer"
      aria-live="off"
      aria-label={`${left.days} days, ${left.hours} hours, ${left.mins} minutes, ${left.secs} seconds to the big day`}
    >
      <div className="grid grid-cols-4 gap-2 sm:gap-4 items-center justify-items-center">
        <RingDigit value={left.days} max={365} label="DAYS" accent="#F2D06B" />
        <RingDigit value={left.hours} max={24} label="HRS" accent="#E8B94A" />
        <RingDigit value={left.mins} max={60} label="MIN" accent="#F09CB2" />
        <RingDigit value={left.secs} max={60} label="SEC" accent="#6CD1C4" />
      </div>
      <p className="mt-1.5 text-center text-[10px] font-medium uppercase tracking-[0.22em] text-[#FBE9B2]">
        Time left for the big day
      </p>
    </div>
  );
}
