import React, { useEffect, useState } from 'react';
import { Home, MapPin, Images, MessageSquareHeart, Gift, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '../../i18n/index.jsx';
import { getStored, setStored } from '../../utils/storage.js';
import { haptic } from '../../utils/haptics.js';

const ITEMS = [
  { id: 'home', icon: Home, labelKey: 'nav.home' },
  { id: 'rsvp', icon: MapPin, labelKey: 'nav.rsvp' },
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
            <div className="rounded-2xl bg-[#1F0E13] border border-[#E6C76B]/60 px-4 py-3 text-[#FAF3E3] shadow-2xl flex items-start gap-3">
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

      {/* Sticky 5-tab bar (48px+ tap targets) */}
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto w-full bg-[#190B10]/95 backdrop-blur-lg border-t border-[#D4AF37]/30 px-1.5 pt-1 pb-2"
      >
        <div className="max-w-lg mx-auto grid grid-cols-5 gap-0.5">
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
                className={`relative min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-0.5 transition active:scale-95 ${
                  isActive ? 'text-[#FBE9B2]' : 'text-[#FAF3E3]/65 hover:text-[#FAF3E3]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="bottom-nav-pill"
                    className="absolute inset-x-1.5 top-0.5 h-0.5 rounded-full bg-[#E6C76B]"
                  />
                )}
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.2 : 1.7} />
                <span className="text-[11px] font-medium leading-none tracking-tight truncate max-w-full px-0.5">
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
