import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Sparkles, Music } from 'lucide-react';
import { BANGLE_COLORS } from './thamboolamItems.js';
import { renderBangleBlessingCard } from '../../utils/thamboolamCards.js';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';

/**
 * Photorealistic color-grading presets applied via feathered elliptical mask
 * strictly over the real glass bangles in `/thamboolam/glass-bangles.jpg`
 * (keeping the white jasmine garland and ivory silk cloth pure & natural!).
 */
const BANGLE_TINT_STYLES = {
  emerald: { tint: '#0A8F62', opacity: 0.72, sat: 1.32, bright: 1.02 },
  kumkum:  { tint: '#C21436', opacity: 0.52, sat: 1.28, bright: 1.02 },
  gold:    { tint: '#E2A41A', opacity: 0.68, sat: 1.35, bright: 1.06 },
  peacock: { tint: '#0C889B', opacity: 0.76, sat: 1.32, bright: 1.03 },
  saffron: { tint: '#EE7B14', opacity: 0.66, sat: 1.36, bright: 1.05 },
  lotus:   { tint: '#D8407E', opacity: 0.66, sat: 1.28, bright: 1.05 },
  indigo:  { tint: '#2840B8', opacity: 0.78, sat: 1.28, bright: 1.01 },
};

/**
 * Photorealistic interactive South Indian Glass Bangles (Valayal) experience.
 * Uses the real studio macro photograph with feathered gemstone glass tinting,
 * 7 clickable jewel bangle rings, distinct silky crystal chimes, and 3 unique
 * wishes per colour (21 wishes total!).
 */
export function BanglesExperience({ guestName = 'Dear Guest', formattedDate = '' }) {
  const [selectedId, setSelectedId] = useState('emerald');
  const [wishIdxMap, setWishIdxMap] = useState({});
  const [chimeCount, setChimeCount] = useState(0);
  const [pulseTick, setPulseTick] = useState(0);
  const [sparks, setSparks] = useState([]);
  const [saving, setSaving] = useState(false);
  const [cardPreview, setCardPreview] = useState('');

  const selected = BANGLE_COLORS.find((b) => b.id === selectedId) || BANGLE_COLORS[0];
  const tintCfg = BANGLE_TINT_STYLES[selected.id] || BANGLE_TINT_STYLES.emerald;
  const wishesList = selected.wishes?.length ? selected.wishes : [selected.blessing];
  const activeWishIdx = (wishIdxMap[selected.id] || 0) % wishesList.length;
  const activeWish = wishesList[activeWishIdx];

  const triggerChime = (colorObj) => {
    const target = colorObj || selected;
    const isSame = target.id === selectedId;
    setSelectedId(target.id);
    if (isSame) {
      setWishIdxMap((prev) => ({
        ...prev,
        [target.id]: ((prev[target.id] || 0) + 1) % (target.wishes?.length || 1),
      }));
    }
    sound.playBangleChime?.(target.id);
    haptic(14);
    setChimeCount((c) => c + 1);
    setPulseTick((t) => t + 1);

    const id = Date.now() + Math.random();
    const newSparks = [0, 1, 2, 3, 4, 5, 6].map((i) => ({
      id: `${id}-${i}`,
      x: 24 + Math.random() * 52,
      y: 22 + Math.random() * 50,
      color: i % 2 === 0 ? target.highlight : '#FFF6CC',
      delay: i * 0.045,
      size: 5 + Math.random() * 6,
    }));
    setSparks(newSparks);
    setTimeout(() => setSparks([]), 950);
  };

  const handleSaveCard = async () => {
    setSaving(true);
    try {
      const url = await renderBangleBlessingCard({
        guestName,
        colorInfo: { ...selected, blessing: activeWish },
        formattedDate,
      });
      setCardPreview(url);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Glass-Bangles-Blessing-${selected.short}-${guestName.replace(/\s+/g, '-')}.png`;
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
        <p className="mt-1 font-serif italic text-[14.5px] text-[#7A1833] leading-snug max-w-xs mx-auto">
          Tap the bangles or choose a colour — each plays its own crystal chime &amp; blesses you with a fresh wish.
        </p>
      </div>

      {/* Photorealistic Studio Macro Stage with Live Gemstone Glass Tinting */}
      <div
        className="relative rounded-3xl p-3.5 sm:p-4 overflow-hidden border-2 border-[#D4AF37]/75 shadow-xl select-none"
        style={{
          background:
            'radial-gradient(circle at 50% 24%, #FFF6E3 0%, #EFE0BC 58%, #DCC494 100%)',
        }}
      >
        {/* Interactive Macro Photo Frame */}
        <motion.button
          type="button"
          onClick={() => triggerChime(selected)}
          animate={pulseTick > 0 ? { scale: [1, 1.022, 0.994, 1] } : {}}
          transition={{ duration: 0.48 }}
          whileTap={{ scale: 0.985 }}
          aria-label={`Tap to chime ${selected.name} glass bangles`}
          className="relative block w-full aspect-[4/3.1] rounded-2xl overflow-hidden shadow-[0_14px_34px_rgba(52,24,8,0.28)] cursor-pointer focus:outline-none border-2"
          style={{ borderColor: `${selected.mid}AA` }}
        >
          {/* Real studio macro photograph of glass bangles on ivory Kanjeevaram silk */}
          <img
            src="/thamboolam/glass-bangles.jpg"
            alt={`Sunlit ${selected.name} South Indian glass bangles on ivory Kanjeevaram silk with jasmine`}
            className="absolute inset-0 w-full h-full object-cover object-center transition-[filter] duration-500"
            style={{ filter: `saturate(${tintCfg.sat}) brightness(${tintCfg.bright})` }}
          />

          {/* Feathered diagonal colour-glaze mask strictly over the glass bangles stack */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-all duration-500"
            style={{
              background: tintCfg.tint,
              mixBlendMode: 'color',
              opacity: tintCfg.opacity,
              maskImage: 'radial-gradient(ellipse 26% 42% at 54% 50%, #000 58%, transparent 95%)',
              WebkitMaskImage: 'radial-gradient(ellipse 26% 42% at 54% 50%, #000 58%, transparent 95%)',
              transform: 'rotate(-36deg) scale(1.22)',
            }}
          />

          {/* Soft matching luminous caustic sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-all duration-500"
            style={{
              background: `radial-gradient(ellipse 46% 36% at 50% 54%, ${selected.glow} 0%, transparent 72%)`,
              mixBlendMode: 'screen',
              opacity: 0.45,
            }}
          />

          {/* Animated liquid-light shimmer sweep on chime */}
          <AnimatePresence>
            {pulseTick > 0 && (
              <motion.div
                key={`sweep-${pulseTick}`}
                initial={{ x: '-120%', opacity: 0.7 }}
                animate={{ x: '160%', opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12"
                style={{
                  background: `linear-gradient(90deg, transparent, ${selected.highlight}88, #FFFFFFCC, transparent)`,
                }}
              />
            )}
          </AnimatePresence>

          {/* Floating glass chime sparkles */}
          <AnimatePresence>
            {sparks.map((s) => (
              <motion.span
                key={s.id}
                initial={{ opacity: 0, scale: 0.2, y: 0 }}
                animate={{ opacity: [0, 1, 0], scale: [0.3, 1.35, 0.2], y: -26 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.82, delay: s.delay, ease: 'easeOut' }}
                className="pointer-events-none absolute rounded-full"
                style={{
                  left: `${s.x}%`,
                  top: `${s.y}%`,
                  width: `${s.size}px`,
                  height: `${s.size}px`,
                  backgroundColor: s.color,
                  boxShadow: `0 0 12px 3px ${s.color}`,
                }}
              />
            ))}
          </AnimatePresence>

          {/* Subtle gemstone colour chip tucked cleanly at bottom-left */}
          <span
            className="pointer-events-none absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10.5px] font-semibold backdrop-blur-md text-[#FFF9EC] border border-[#FCE69E]/60 inline-flex items-center gap-1.5 shadow"
            style={{ backgroundColor: 'rgba(26,10,14,0.62)' }}
          >
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: `radial-gradient(circle at 30% 30%, ${selected.highlight}, ${selected.fill})` }} />
            {selected.name} · {selected.tamil}
          </span>
        </motion.button>

        {/* Row of 7 Realistic Gemstone Bangle Rings — single clean balanced row! */}
        <div className="mt-3.5 flex items-center justify-center gap-1.5 sm:gap-2" role="radiogroup" aria-label="Select glass bangle colour">
          {BANGLE_COLORS.map((b) => {
            const active = b.id === selected.id;
            return (
              <motion.button
                key={b.id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={`${b.name} glass bangle — tap to chime`}
                whileTap={{ scale: 0.9 }}
                animate={active ? { y: -3, scale: 1.08 } : { y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                onClick={() => triggerChime(b)}
                className="relative w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full p-[3px] flex items-center justify-center focus:outline-none cursor-pointer"
                style={{
                  background: `conic-gradient(from 210deg, ${b.rim}, ${b.highlight}, ${b.mid}, ${b.fill}, ${b.rim}, ${b.highlight}, ${b.rim})`,
                  boxShadow: active
                    ? `0 0 0 2.5px #FFF9EC, 0 0 0 4.5px ${b.fill}, 0 8px 18px ${b.glow}`
                    : '0 4px 10px rgba(42,20,8,0.28), inset 0 1px 2px rgba(255,255,255,0.65)',
                }}
              >
                {/* Hollow blown-glass bangle center revealing soft silk */}
                <span
                  className="w-full h-full rounded-full flex items-center justify-center"
                  style={{
                    background: 'radial-gradient(circle at 40% 35%, #FFF8EB 0%, #EBD9B7 100%)',
                    boxShadow: 'inset 0 2px 5px rgba(26,10,8,0.34)',
                  }}
                >
                  {/* Tiny inner gold zari glint */}
                  <span
                    className="w-full h-full rounded-full border"
                    style={{ borderColor: active ? `${b.dot}EE` : 'rgba(220,178,72,0.55)' }}
                  />
                </span>
                {/* Real curved glass specular dot */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[4px] left-[9px] w-2.5 h-1 rounded-full bg-white/85 -rotate-25 blur-[0.4px]"
                />
              </motion.button>
            );
          })}
        </div>

        {/* Chime Again Pill & Caption */}
        <div className="mt-3.5 flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={() => triggerChime(selected)}
            className="px-5 py-2 rounded-full bg-gradient-to-r from-[#7A1833] via-[#9E2446] to-[#7A1833] text-[#FFF6DC] text-xs font-bold shadow-md inline-flex items-center gap-1.5 whitespace-nowrap border border-[#E6C76B]/70 active:scale-95 transition"
          >
            <Music className="w-3.5 h-3.5 text-[#FCE392] shrink-0" />
            Chime Again · New Wish
          </button>
          <p className="text-[11px] font-medium text-[#6B3E1E]">
            ♪ {selected.chimeLabel} · Wish {activeWishIdx + 1} of {wishesList.length}
            {chimeCount > 0 ? ` · ${chimeCount} ${chimeCount === 1 ? 'chime' : 'chimes'}` : ''}
          </p>
        </div>
      </div>

      {/* Selected Bangle Colour + Unique Animated Wish Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${selected.id}-${activeWishIdx}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.28 }}
          className="rounded-2xl bg-white border-2 p-4 text-left shadow-sm"
          style={{ borderColor: `${selected.mid}66` }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="w-5 h-5 rounded-full border border-[#D4AF37] shrink-0 shadow-sm"
                style={{ background: `radial-gradient(circle at 30% 30%, ${selected.highlight}, ${selected.fill})` }}
              />
              <span className="font-serif text-lg font-bold text-[#3D0D1A]">{selected.name}</span>
            </div>
            <span className="text-[11px] font-tamil font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${selected.fill}14`, color: selected.fill }}>
              {selected.tamil}
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold" style={{ color: selected.fill }}>{selected.meaning}</p>
          <p className="mt-1.5 font-serif italic text-[15px] text-[#3D2219] leading-relaxed">
            &ldquo;{activeWish}&rdquo;
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Personalized Blessing Card Preview & Download */}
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
