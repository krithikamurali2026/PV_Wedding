import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Sparkles, Volume2 } from 'lucide-react';
import { BANGLE_COLORS } from './thamboolamItems.js';
import { renderBangleBlessingCard } from '../../utils/thamboolamCards.js';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';

/**
 * Creative, interactive South Indian Glass Bangles (Valayal) experience.
 * Replaces the old couple wallpaper posters with a meaningful tactile keepsake!
 */
export function BanglesExperience({ guestName = 'Dear Guest', formattedDate = '' }) {
  const [selectedId, setSelectedId] = useState('emerald');
  const [chimeCount, setChimeCount] = useState(0);
  const [bounceTick, setBounceTick] = useState(0);
  const [sparks, setSparks] = useState([]);
  const [saving, setSaving] = useState(false);
  const [cardPreview, setCardPreview] = useState('');

  const selected = BANGLE_COLORS.find((b) => b.id === selectedId) || BANGLE_COLORS[0];

  const triggerChime = (colorObj, idx = 0) => {
    if (colorObj) setSelectedId(colorObj.id);
    const pitch = 0.94 + idx * 0.05;
    sound.playBangleChime?.(pitch);
    haptic(14);
    setChimeCount((c) => c + 1);
    setBounceTick((t) => t + 1);
    const id = Date.now() + Math.random();
    const newSparks = [0, 1, 2, 3, 4].map((i) => ({
      id: `${id}-${i}`,
      x: 20 + Math.random() * 60,
      y: 25 + Math.random() * 45,
      color: (colorObj || selected).highlight,
      delay: i * 0.04,
    }));
    setSparks(newSparks);
    setTimeout(() => setSparks([]), 900);
  };

  const handleSaveCard = async () => {
    setSaving(true);
    try {
      const url = await renderBangleBlessingCard({
        guestName,
        colorInfo: selected,
        formattedDate,
      });
      setCardPreview(url);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Glass-Bangles-Blessing-${guestName.replace(/\s+/g, '-')}.png`;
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
          கண்ணாடி வளையல் · Valayal
        </p>
        <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">Glass Bangles</h3>
        <p className="mt-1 font-serif italic text-[15px] text-[#7A1833] leading-snug max-w-xs mx-auto">
          &ldquo;With every chime of your bangles, may happiness find its way to you.&rdquo;
        </p>
      </div>

      {/* Interactive Stacked Glass Bangles Cushion */}
      <div
        className="relative rounded-3xl p-5 pt-6 pb-5 overflow-hidden border-2 border-[#D4AF37]/65 shadow-inner select-none"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, #6A1731 0%, #3E0B1B 68%, #24060F 100%)',
        }}
      >
        {/* Subtle gold kolam glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.1]"
          style={{
            backgroundImage: "url('/opening/parts/kolam-round-gold.webp')",
            backgroundSize: '200px 200px',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        />

        {/* Sparkle bursts when chimed */}
        <AnimatePresence>
          {sparks.map((s) => (
            <motion.span
              key={s.id}
              initial={{ opacity: 0, scale: 0.2, y: 0 }}
              animate={{ opacity: [0, 1, 0], scale: [0.3, 1.35, 0.2], y: -28 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.72, delay: s.delay, ease: 'easeOut' }}
              className="pointer-events-none absolute w-2.5 h-2.5 rounded-full"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                backgroundColor: s.color,
                boxShadow: `0 0 10px 3px ${s.color}`,
              }}
            />
          ))}
        </AnimatePresence>

        {/* Photorealistic studio macro Glass Bangles hero image */}
        <div className="relative z-10 flex flex-col items-center justify-center py-1">
          <motion.button
            type="button"
            onClick={() => triggerChime(selected, BANGLE_COLORS.findIndex((b) => b.id === selected.id))}
            animate={bounceTick > 0 ? { scale: [1, 1.035, 0.99, 1], rotate: [0, -1.5, 1.5, 0] } : {}}
            transition={{ duration: 0.45 }}
            whileTap={{ scale: 0.97 }}
            className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full p-1.5 shadow-[0_18px_42px_rgba(0,0,0,0.5)] cursor-pointer focus:outline-none"
            style={{
              background: 'linear-gradient(135deg, #FCE7A2 0%, #C68E1E 50%, #FCE7A2 100%)',
            }}
            aria-label="Tap to chime the glass bangles"
          >
            <img
              src="/thamboolam/glass-bangles.jpg"
              alt="Stack of sunlit crimson, emerald, and gold Tamil wedding glass bangles on ivory Kanjeevaram silk"
              className="w-full h-full object-cover rounded-full"
            />
          </motion.button>

          <button
            type="button"
            onClick={() => triggerChime(selected, BANGLE_COLORS.findIndex((b) => b.id === selected.id))}
            className="mt-4 px-5 py-2 rounded-full bg-gradient-to-r from-[#C89B2B] via-[#F2D273] to-[#C89B2B] text-[#1E080F] text-xs font-bold shadow-lg inline-flex items-center gap-1.5 active:scale-95 transition"
          >
            <Volume2 className="w-3.5 h-3.5" />
            Tap to Chime the Bangles
          </button>

          {chimeCount > 0 && (
            <p className="mt-2 text-[11px] font-medium text-[#FCE69E]">
              ✨ {chimeCount} joyful {chimeCount === 1 ? 'chime' : 'chimes'} sent for you
            </p>
          )}
        </div>
      </div>

      {/* Selected Bangle Color Meaning Card */}
      <div className="rounded-2xl bg-white border border-[#D4AF37]/50 p-3.5 text-left shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="w-4 h-4 rounded-full border border-[#D4AF37] shrink-0"
              style={{ background: `linear-gradient(135deg, ${selected.highlight}, ${selected.fill})` }}
            />
            <span className="font-serif text-base font-bold text-[#3D0D1A]">
              {selected.name}
            </span>
          </div>
          <span className="text-[11px] font-tamil font-semibold text-[#9E6B13]">
            {selected.tamil}
          </span>
        </div>
        <p className="mt-1 text-xs font-semibold text-[#15595E]">{selected.meaning}</p>
        <p className="mt-1 text-xs text-[#5A392C] leading-relaxed">{selected.blessing}</p>
      </div>

      {/* Quick Color Selector Pills */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {BANGLE_COLORS.map((b, idx) => {
          const active = b.id === selected.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => triggerChime(b, idx)}
              className="px-2.5 py-1.5 rounded-full text-[11px] font-semibold border transition inline-flex items-center gap-1.5"
              style={
                active
                  ? { backgroundColor: b.fill, color: '#FFF8EB', borderColor: '#E6C76B' }
                  : { backgroundColor: '#FFFFFF', color: '#3D0D1A', borderColor: 'rgba(212,175,55,0.45)' }
              }
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: active ? '#FCE29B' : b.fill }}
              />
              {b.short || b.name.split(' ')[0]}
            </button>
          );
        })}
      </div>

      {/* Keepsake Card Preview & Download */}
      <div className="pt-1">
        {cardPreview && (
          <img
            src={cardPreview}
            alt="Personalized glass bangles blessing thamboolam card"
            className="mx-auto mb-3 w-full max-w-[210px] rounded-xl shadow-lg border border-[#D4AF37]/50"
          />
        )}
        <button
          type="button"
          onClick={handleSaveCard}
          disabled={saving}
          className="min-h-[44px] px-6 rounded-full bg-[#7A1833] text-[#FFF8EB] text-xs font-bold inline-flex items-center gap-1.5 shadow disabled:opacity-50"
        >
          {saving ? <Sparkles className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
          {saving ? 'Preparing thamboolam…' : 'Save Bangle Blessing Card'}
        </button>
      </div>
    </div>
  );
}
