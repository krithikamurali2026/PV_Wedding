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

function CompactUnit({ value, label, accent = '#FFE596' }) {
  const padded = String(value).padStart(label === 'DAYS' ? 1 : 2, '0');
  return (
    <div className="flex flex-col items-center justify-center px-2.5 sm:px-3.5 min-w-[52px] sm:min-w-[60px]">
      <span
        className="font-serif font-bold text-[19px] sm:text-[22px] leading-none tabular-nums"
        style={{ color: accent, textShadow: '0 1px 6px rgba(32,4,12,0.7)' }}
      >
        {padded}
      </span>
      <span className="mt-1 text-[8.5px] sm:text-[9px] font-semibold uppercase tracking-[0.2em] text-[#FCEBB9]/90 leading-none">
        {label}
      </span>
    </div>
  );
}

/**
 * Slim, jewel-like Kanjeevaram zari countdown strip designed to sit gracefully
 * beneath the Mandapam couple arch without crowding the garlands or portraits.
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
        className={`inline-flex items-center gap-2 px-5 py-2 rounded-full border shadow-xl ${className}`}
        style={{
          backgroundColor: 'rgba(110, 22, 46, 0.92)',
          borderColor: '#F3D77D',
        }}
      >
        <Sparkles className="w-3.5 h-3.5 text-[#FFE393]" />
        <span className="font-serif text-base font-bold text-[#FFF6DA] tracking-wide">
          {t('hero.weddingDayBadge')}
        </span>
        <Sparkles className="w-3.5 h-3.5 text-[#FFE393]" />
      </div>
    );
  }

  return (
    <div
      className={`inline-flex flex-col items-center rounded-2xl border px-3 sm:px-4 py-2 shadow-[0_10px_28px_rgba(40,6,16,0.48)] ${className}`}
      style={{
        background: 'linear-gradient(135deg, rgba(78, 12, 32, 0.84) 0%, rgba(50, 8, 21, 0.88) 100%)',
        borderColor: 'rgba(244, 212, 115, 0.72)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
      role="timer"
      aria-live="off"
      aria-label={`${left.days} days, ${left.hours} hours, ${left.mins} minutes, ${left.secs} seconds to the big day`}
    >
      <div className="flex items-center divide-x divide-[#F0CA5E]/30">
        <CompactUnit value={left.days} label="DAYS" accent="#FFF6DB" />
        <CompactUnit value={left.hours} label="HRS" accent="#FFE38A" />
        <CompactUnit value={left.mins} label="MIN" accent="#F9B8C9" />
        <CompactUnit value={left.secs} label="SEC" accent="#84E3D6" />
      </div>
      <p className="mt-1.5 text-[8.5px] font-semibold uppercase tracking-[0.24em] text-[#F4D473]/90 leading-none">
        ✦ Until Muhurtham ✦
      </p>
    </div>
  );
}
