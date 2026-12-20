import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { SikkuKolam } from '../art/SikkuKolam.jsx';
import { haptic } from '../../utils/haptics.js';

/**
 * Friendly one-time Name Entry card shown after the Varmala opening.
 * Makes the guest's name visible immediately ("Hi, Lakshmi") and seeds
 * their personal Sikku Kolam, RSVP pin, wishes, and Thamboolam gifts.
 */
export function NameEntryModal({ initialName = '', onSave, onSkip }) {
  const { t } = useI18n();
  const [value, setValue] = useState(initialName);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = value.trim();
    if (!cleaned) return;
    haptic(15);
    onSave(cleaned);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#160A0D]/70 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="name-entry-heading"
    >
      <motion.form
        onSubmit={handleSubmit}
        initial={{ scale: 0.94, y: 18, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.94, y: 10, opacity: 0 }}
        className="relative w-full max-w-sm rounded-3xl bg-[#FAF4E8] border-2 border-[#D4AF37]/65 p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
      >
        <div className="mx-auto w-14 h-14 mb-3 rounded-full bg-[#7A1833]/8 flex items-center justify-center border border-[#D4AF37]/40">
          <SikkuKolam seed={value.trim() || 'Vanakkam'} size={38} variant="mini" mode="zari" stroke="#8A1E36" dotColor="#D4AF37" glow={false} />
        </div>

        <h2 id="name-entry-heading" className="font-serif text-2xl font-bold text-[#3D0D1A]">
          {t('identity.title')}
        </h2>
        <p className="mt-1.5 text-sm text-[#6B4A3A] leading-relaxed">
          {t('identity.subtitle')}
        </p>

        <div className="mt-5 text-left">
          <label htmlFor="guest-name-input" className="sr-only">
            {t('identity.inputLabel')}
          </label>
          <input
            id="guest-name-input"
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={t('identity.inputHint')}
            autoFocus
            className="w-full min-h-[52px] px-4 rounded-2xl bg-white border-2 border-[#D4AF37]/45 focus:border-[#7A1833] focus:outline-none text-lg text-[#2D1418] text-center font-medium"
          />
        </div>

        <button
          type="submit"
          disabled={!value.trim()}
          className="mt-4 w-full min-h-[52px] rounded-full bg-gradient-to-r from-[#7A1833] to-[#982141] text-[#FFF8EB] font-semibold text-base shadow-lg disabled:opacity-45 flex items-center justify-center gap-2 active:scale-[0.98] transition"
        >
          <span>{t('identity.cta')}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        {onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className="mt-3 text-xs font-medium text-[#7A5B4B] underline underline-offset-4 min-h-[36px] px-3"
          >
            {t('common.skip')}
          </button>
        )}
      </motion.form>
    </motion.div>
  );
}
