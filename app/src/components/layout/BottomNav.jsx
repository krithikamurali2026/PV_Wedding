import React, { useEffect, useState } from 'react';
import { Home, Users, Images, MessageSquareHeart, Gift, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '../../i18n/index.jsx';
import { getStored, setStored } from '../../utils/storage.js';
import { haptic } from '../../utils/haptics.js';

const ITEMS = [
  { id: 'home', icon: Home, labelKey: 'nav.home' },
  { id: 'rsvp', icon: Users, labelKey: 'nav.rsvp' },
  { id: 'album', icon: Images, labelKey: 'nav.album' },
  { id: 'wishes', icon: MessageSquareHeart, labelKey: 'nav.wishes' },
  { id: 'takehome', icon: Gift, labelKey: 'nav.thamboolam' },
];

export function BottomNav({ active, onChange, showCoach = false }) {
  const { t } = useI18n();
  const [coachOpen, setCoachOpen] = useState(false);

  useEffect(() => {
    if (!showCoach) return;
    const seen = getStored('wedding_nav_coach_seen', false);
    if (!seen) {
      const id = setTimeout(() => setCoachOpen(true), 1100);
      return () => clearTimeout(id);
    }
  }, [showCoach]);

  const dismissCoach = () => {
    setCoachOpen(false);
    setStored('wedding_nav_coach_seen', true);
  };

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 pointer-events-none safe-bottom">
      {/* One-time friendly coach mark */}
      <AnimatePresence>
        {coachOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="pointer-events-auto max-w-sm mx-auto mb-2 px-3"
          >
            <div
              className="rounded-2xl border px-4 py-3 text-[#FAF3E3] shadow-2xl flex items-start gap-3"
              style={{ backgroundColor: '#1F0B11', borderColor: 'rgba(230,199,107,0.6)' }}
            >
              <div className="flex-1 text-left">
                <p className="text-xs font-semibold text-[#F6D87B]">{t('nav.coachTitle')}</p>
                <p className="text-xs text-[#FAF3E3]/85 mt-0.5 leading-snug">{t('nav.coachBody')}</p>
              </div>
              <button
                type="button"
                onClick={dismissCoach}
                aria-label={t('common.close')}
                className="p-1 text-[#F6D87B] hover:text-white min-w-[32px] min-h-[32px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Solid high-contrast royal Kanjeevaram crimson bottom navigation bar */}
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto w-full border-t-2 px-1.5 pt-1.5 pb-2 shadow-[0_-8px_28px_rgba(68,10,26,0.38)]"
        style={{
          background: 'linear-gradient(180deg, var(--theme-nav-top, #681028) 0%, var(--theme-nav-bottom, #48091A) 100%)',
          borderColor: 'rgba(240, 202, 94, 0.65)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        }}
      >
        <div className="max-w-lg mx-auto grid grid-cols-5 gap-1">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  haptic(10);
                  if (coachOpen) dismissCoach();
                  onChange(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className="relative min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-0.5 transition active:scale-95"
                style={{
                  color: isActive ? '#FCE49A' : 'rgba(255, 245, 224, 0.72)',
                  backgroundColor: isActive ? 'rgba(223, 182, 69, 0.14)' : 'transparent',
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="bottom-nav-pill"
                    className="absolute inset-x-2 top-0.5 h-[2.5px] rounded-full"
                    style={{ backgroundColor: '#E6C76B' }}
                  />
                )}
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.2 : 1.8} />
                <span className="text-[11px] font-semibold leading-none tracking-tight truncate max-w-full px-0.5">
                  {t(item.labelKey)}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
