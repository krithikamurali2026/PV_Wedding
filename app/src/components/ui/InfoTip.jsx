import React, { useEffect, useRef, useState } from 'react';
import { Info } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Simple, friendly "(i)" guide button.
 * Opens on hover (desktop) AND tap/click (mobile) with plain easy words.
 */
export function InfoTip({
  title,
  text,
  tone = 'light', // 'light' | 'dark'
  align = 'center', // 'left' | 'center' | 'right'
  size = 'sm', // 'xs' | 'sm'
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const posCls =
    align === 'right'
      ? 'right-0'
      : align === 'left'
      ? 'left-0'
      : 'left-1/2 -translate-x-1/2';

  const btnSize = size === 'xs' ? 'w-5 h-5' : 'w-6 h-6';
  const iconSize = size === 'xs' ? 'w-3 h-3' : 'w-3.5 h-3.5';

  const btnStyle =
    tone === 'dark'
      ? {
          backgroundColor: 'rgba(255, 248, 230, 0.16)',
          borderColor: 'rgba(240, 202, 94, 0.65)',
          color: '#FFE8A3',
        }
      : {
          backgroundColor: 'var(--theme-soft, rgba(139, 20, 51, 0.08))',
          borderColor: 'var(--theme-border, rgba(198, 151, 46, 0.45))',
          color: 'var(--theme-primary, #7A1833)',
        };

  return (
    <span
      ref={wrapRef}
      className={`relative inline-flex items-center align-middle ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={title ? `Help: ${title}` : 'Quick tip'}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={`${btnSize} rounded-full border inline-flex items-center justify-center transition active:scale-95 hover:scale-105 shrink-0`}
        style={btnStyle}
      >
        <Info className={iconSize} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="tooltip"
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className={`absolute bottom-full mb-2 ${posCls} z-[140] w-60 sm:w-64 rounded-2xl p-3 text-left shadow-2xl border pointer-events-auto`}
            style={{
              backgroundColor: '#FFFDF8',
              borderColor: 'var(--theme-gold-muted, #D4AF37)',
              color: 'var(--theme-ink, #2A1610)',
            }}
          >
            {title && (
              <div
                className="font-serif text-[13.5px] font-bold leading-snug mb-0.5"
                style={{ color: 'var(--theme-primary, #7A1833)' }}
              >
                {title}
              </div>
            )}
            <p className="font-sans text-[11.5px] leading-relaxed font-normal" style={{ color: '#4A3128' }}>
              {text}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}
