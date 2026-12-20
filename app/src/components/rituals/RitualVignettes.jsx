import React from 'react';
import { motion } from 'framer-motion';

/**
 * Ambient Tamil Wedding Ritual Vignettes
 * ---------------------------------------
 * Rituals live as delicate motion woven throughout the site (never as a
 * separate tab or carousel):
 *  - OonjalSwayVignette   : gentle swing motif on the RSVP header
 *  - LampLightVignette    : flickering kuthuvilakku when a wish is pinned
 *  - SaptapadiLoader      : seven gentle sacred footsteps as a loader
 *  - ArundhatiTwinkle     : twin golden stars twinkling on the Thank-You screen
 */

export function OonjalSwayVignette({ className = '' }) {
  return (
    <motion.div
      className={`inline-flex flex-col items-center pointer-events-none select-none ${className}`}
      animate={{ rotate: [-3.5, 3.5, -3.5] }}
      transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '50% 0%' }}
      aria-hidden="true"
    >
      <svg width="78" height="46" viewBox="0 0 78 46" fill="none">
        <line x1="16" y1="0" x2="16" y2="34" stroke="#E6C76B" strokeWidth="1.6" />
        <line x1="62" y1="0" x2="62" y2="34" stroke="#E6C76B" strokeWidth="1.6" />
        {/* Tiny jasmine studs along chains */}
        {[8, 16, 24].map((y) => (
          <React.Fragment key={y}>
            <circle cx="16" cy={y} r="2.2" fill="#FFFDF6" />
            <circle cx="62" cy={y} r="2.2" fill="#FFFDF6" />
          </React.Fragment>
        ))}
        {/* Carved wooden oonjal plank */}
        <rect x="8" y="32" width="62" height="7" rx="3.5" fill="#D4AF37" stroke="#6B4A10" strokeWidth="1.2" />
        <path d="M 22 39 Q 39 44 56 39" stroke="#C83E62" strokeWidth="1.5" opacity="0.7" />
      </svg>
    </motion.div>
  );
}

export function LampLightVignette({ size = 42, active = true }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      {active && (
        <motion.circle
          cx="24"
          cy="14"
          r="12"
          fill="rgba(255,212,102,0.38)"
          animate={{ r: [10, 14, 10], opacity: [0.55, 0.9, 0.55] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      {active && (
        <motion.path
          d="M 24 6 Q 29 14 24 19 Q 19 14 24 6 Z"
          fill="#FFBE3B"
          animate={{ scaleY: [1, 1.12, 0.94, 1], scaleX: [1, 0.94, 1.06, 1] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '24px 18px' }}
        />
      )}
      <path d="M 12 22 L 36 22 Q 33 29 24 29 Q 15 29 12 22 Z" fill="#C9962B" stroke="#78540D" strokeWidth="1.2" />
      <rect x="21.5" y="29" width="5" height="9" rx="1.5" fill="#B5821E" />
      <ellipse cx="24" cy="40" rx="10" ry="3" fill="#9E6E16" />
    </svg>
  );
}

export function SaptapadiLoader({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 gap-3" role="status" aria-live="polite">
      <div className="flex items-center gap-2" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <motion.span
            key={i}
            className="w-2.5 h-3.5 rounded-full bg-[#D4AF37]"
            style={{ transform: `translateY(${i % 2 === 0 ? -3 : 3}px)` }}
            animate={{ opacity: [0.22, 1, 0.22], scale: [0.85, 1.15, 0.85] }}
            transition={{ duration: 1.4, delay: i * 0.16, repeat: Infinity }}
          />
        ))}
      </div>
      <span className="text-xs tracking-wider uppercase text-[#7A5B4B] font-medium">{label}</span>
    </div>
  );
}

export function ArundhatiTwinkle({ className = '' }) {
  return (
    <svg width="88" height="44" viewBox="0 0 88 44" fill="none" className={className} aria-hidden="true">
      <motion.circle
        cx="32"
        cy="20"
        r="4"
        fill="#FFF8DF"
        animate={{ opacity: [0.5, 1, 0.5], r: [3.2, 4.8, 3.2] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.path
        d="M 32 8 L 32 32 M 20 20 L 44 20"
        stroke="#F6D87B"
        strokeWidth="1.2"
        animate={{ opacity: [0.35, 0.9, 0.35] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.circle
        cx="58"
        cy="26"
        r="3"
        fill="#FFF8DF"
        animate={{ opacity: [0.4, 1, 0.4], r: [2.4, 3.8, 2.4] }}
        transition={{ duration: 2.6, delay: 0.8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.path
        d="M 58 17 L 58 35 M 49 26 L 67 26"
        stroke="#F6D87B"
        strokeWidth="1"
        animate={{ opacity: [0.3, 0.85, 0.3] }}
        transition={{ duration: 2.6, delay: 0.8, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}
