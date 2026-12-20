import React from 'react';
import { motion } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { haptic } from '../../utils/haptics.js';

export function LanguagePicker({ onClose }) {
  const { lang, setLanguage, languages, t } = useI18n();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t('common.language')}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.94, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl bg-[#FAF4E8] border-2 border-[#D4AF37]/60 p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl font-bold text-[#3D0D1A]">{t('common.language')}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#5A392C] hover:bg-black/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {languages.map((item) => {
            const active = lang === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  haptic(10);
                  setLanguage(item.code);
                  onClose();
                }}
                className={`min-h-[54px] px-3 py-2 rounded-2xl border-2 flex items-center justify-between transition ${
                  active
                    ? 'bg-[#7A1833] text-[#FAF3E3] border-[#D4AF37]'
                    : 'bg-white text-[#2D1418] border-[#D4AF37]/30 hover:border-[#7A1833]/50'
                }`}
              >
                <div className="text-left">
                  <div className="text-base font-semibold leading-tight">{item.native}</div>
                  <div className={`text-[10px] ${active ? 'text-[#FBE9B2]' : 'text-[#7A5B4B]'}`}>{item.label}</div>
                </div>
                {active && <Check className="w-4 h-4 text-[#FBE9B2] shrink-0" />}
              </button>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
