import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Sparkles } from 'lucide-react';
import { SWEET_VARIETIES } from './thamboolamItems.js';
import { renderSweetBlessingCard } from '../../utils/thamboolamCards.js';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';

/**
 * Interactive Traditional South Indian Wedding Sweets (மங்கள பலகாரம்) gift
 * included in both Girl & Boy Thamboolam trays.
 */
export function SweetsExperience({ guestName = 'Dear Guest', formattedDate = '' }) {
  const [selectedId, setSelectedId] = useState(SWEET_VARIETIES[0].id);
  const [tasteCount, setTasteCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [cardPreview, setCardPreview] = useState('');

  const sweet = SWEET_VARIETIES.find((s) => s.id === selectedId) || SWEET_VARIETIES[0];

  const handleSelect = (item) => {
    setSelectedId(item.id);
    setTasteCount((c) => c + 1);
    sound.playChime?.(item.pitch || 1.08);
    haptic(14);
  };

  const handleSaveCard = async () => {
    setSaving(true);
    try {
      const url = await renderSweetBlessingCard({
        guestName,
        sweet,
        formattedDate,
      });
      setCardPreview(url);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Sweet-Blessing-${sweet.id}-${guestName.replace(/\s+/g, '-')}.png`;
      a.click();
      haptic(20);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 text-center">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#9E6B13] font-semibold">
          மங்கள பலகாரம் · Wedding Sweets
        </p>
        <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">Auspicious Sweets</h3>
        <p className="mt-1 font-serif italic text-[14.5px] text-[#7A1833] leading-snug max-w-xs mx-auto">
          No Thamboolam is complete without sharing something sweet — choose your favourite treat below.
        </p>
      </div>

      {/* Brass-rimmed studio photograph stage */}
      <div
        className="relative rounded-3xl p-3.5 overflow-hidden border-2 border-[#D4AF37]/75 shadow-xl"
        style={{
          background: 'radial-gradient(circle at 50% 24%, #FFF6E3 0%, #EFE0BC 58%, #DCC494 100%)',
        }}
      >
        <motion.button
          type="button"
          onClick={() => handleSelect(sweet)}
          whileTap={{ scale: 0.985 }}
          aria-label={`Savour ${sweet.name}`}
          className="relative block w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-[0_14px_34px_rgba(52,24,8,0.28)] cursor-pointer focus:outline-none border-2 border-[#D4AF37]"
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={sweet.id}
              src={sweet.img}
              alt={`${sweet.name} — traditional South Indian wedding sweet`}
              initial={{ opacity: 0.25, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.25 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              className="w-full h-full object-cover object-center"
            />
          </AnimatePresence>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
            style={{ background: 'linear-gradient(to top, rgba(24,8,10,0.72), transparent)' }}
          />
          <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-left">
            <div>
              <p className="font-serif text-base font-bold text-[#FFF9EC] leading-tight drop-shadow">
                {sweet.name}
              </p>
              <p className="text-[10.5px] font-tamil text-[#FCE69E] font-medium">
                {sweet.tamil}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#D4AF37] text-[#2B1206] text-[10px] font-bold inline-flex items-center gap-1 shadow whitespace-nowrap">
              <Sparkles className="w-3 h-3" /> Sweet Blessing
            </span>
          </div>
        </motion.button>

        {/* 4 Sweet selector pills with crisp thumbnails */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          {SWEET_VARIETIES.map((item) => {
            const active = item.id === sweet.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item)}
                className="flex items-center gap-2 p-2 rounded-2xl border-2 text-left transition active:scale-[0.97]"
                style={
                  active
                    ? {
                        backgroundColor: '#7A1833',
                        borderColor: '#E6C76B',
                        color: '#FFF9EC',
                        boxShadow: '0 6px 16px rgba(92,16,38,0.28)',
                      }
                    : {
                        backgroundColor: '#FFFDF7',
                        borderColor: 'rgba(212,175,55,0.45)',
                        color: '#3D0D1A',
                      }
                }
              >
                <img
                  src={item.img}
                  alt={item.name}
                  className="w-10 h-10 rounded-xl object-cover shrink-0 border border-[#D4AF37]/60"
                />
                <div className="min-w-0">
                  <span className="block text-[11.5px] font-bold leading-tight truncate">
                    {item.short}
                  </span>
                  <span
                    className="block text-[9.5px] font-tamil truncate"
                    style={{ color: active ? '#FCE69E' : '#9E6B13' }}
                  >
                    {item.tamil}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {tasteCount > 0 && (
          <p className="mt-2.5 text-[11px] font-semibold text-[#7A1833]">
            ✦ Shared {tasteCount} sweet {tasteCount === 1 ? 'blessing' : 'blessings'}
          </p>
        )}
      </div>

      {/* Sweetness blessing quote */}
      <div className="rounded-2xl bg-white border border-[#D4AF37]/45 p-3.5 text-left">
        <p className="text-xs font-bold text-[#7A1833]">{sweet.noteTitle}</p>
        <p className="mt-1 font-serif italic text-[14.5px] text-[#3D2620] leading-relaxed">
          &ldquo;{sweet.blessing}&rdquo;
        </p>
      </div>

      <div>
        {cardPreview && (
          <img
            src={cardPreview}
            alt="Personalized sweet blessing card"
            className="mx-auto mb-3 w-full max-w-[220px] rounded-xl shadow-lg border border-[#D4AF37]/50"
          />
        )}
        <button
          type="button"
          onClick={handleSaveCard}
          disabled={saving}
          className="min-h-[44px] px-6 rounded-full bg-[#7A1833] text-[#FFF8EB] text-xs font-bold inline-flex items-center gap-1.5 shadow disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5 text-[#FCE69E]" />
          {saving ? 'Preparing sweet card…' : 'Save Sweet Blessing Card'}
        </button>
      </div>
    </div>
  );
}
