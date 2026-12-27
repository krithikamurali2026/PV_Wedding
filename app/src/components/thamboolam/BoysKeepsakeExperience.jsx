import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Sparkles } from 'lucide-react';
import { VELLI_MOTTOES } from './thamboolamItems.js';
import { renderVelliKasuCard } from '../../utils/thamboolamCards.js';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';

/**
 * Creative, culturally authentic Boy's Thamboolam centerpiece:
 * Interactive engraved Silver Blessing Coin (Velli Kasu) with metallic chime,
 * blessing motto selection, and downloadable personalized keepsake card PNG.
 */
export function BoysKeepsakeExperience({ guestName = 'Dear Guest', formattedDate = '' }) {
  const [mottoId, setMottoId] = useState('prosperity');
  const [flipCount, setFlipCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [cardPreview, setCardPreview] = useState('');

  const motto = VELLI_MOTTOES.find((m) => m.id === mottoId) || VELLI_MOTTOES[0];

  const handleRingCoin = (nextMotto) => {
    if (nextMotto) setMottoId(nextMotto.id);
    sound.playCoinChime?.();
    haptic(16);
    setFlipCount((c) => c + 1);
  };

  const handleSaveCard = async () => {
    setSaving(true);
    try {
      const url = await renderVelliKasuCard({
        guestName,
        motto,
        formattedDate,
      });
      setCardPreview(url);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Velli-Kasu-Blessing-${guestName.replace(/\s+/g, '-')}.png`;
      a.click();
      haptic(20);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 text-center">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#15595E] font-semibold">
          வெள்ளி காசு · Auspicious Silver Coin
        </p>
        <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">Velli Kasu</h3>
        <p className="mt-1 font-serif italic text-[15px] text-[#15595E] leading-snug max-w-xs mx-auto">
          &ldquo;May steady fortune, quiet strength, and honored goodwill stay with you always.&rdquo;
        </p>
      </div>

      {/* Royal Emerald Velvet Tray with Interactive Silver Lotus Coin */}
      <div
        className="relative rounded-3xl p-6 overflow-hidden border-2 border-[#D4AF37]/70 shadow-inner flex flex-col items-center"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, #1A676D 0%, #0E3C40 65%, #072124 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.1]"
          style={{
            backgroundImage: "url('/opening/parts/kolam-diamond-gold.webp')",
            backgroundSize: '210px 210px',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        />

        <motion.button
          type="button"
          onClick={() => handleRingCoin()}
          aria-label="Tap to ring the silver blessing coin"
          animate={{ rotateY: flipCount * 360 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          whileTap={{ scale: 0.94 }}
          className="relative z-10 w-36 h-36 rounded-full flex items-center justify-center cursor-pointer shadow-[0_14px_34px_rgba(0,0,0,0.48)] focus:outline-none"
          style={{
            background:
              'conic-gradient(from 130deg, #F9FAFC 0%, #C8CFD8 22%, #FFFFFF 42%, #8F99A8 62%, #ECEFF4 80%, #B8C0CC 100%)',
            border: '4px solid #E8EDF3',
            boxShadow:
              '0 0 0 2px #9AA3B2, inset 0 0 18px rgba(70,80,96,0.35), 0 14px 32px rgba(0,0,0,0.45)',
          }}
        >
          <div
            className="w-[116px] h-[116px] rounded-full flex flex-col items-center justify-center px-2"
            style={{
              background:
                'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #DCE2EA 48%, #AAB3C0 100%)',
              border: '1.5px dashed rgba(90,100,114,0.65)',
            }}
          >
            <img
              src="/opening/parts/kolam-round-gold.webp"
              alt=""
              className="w-10 h-10 object-contain opacity-85"
              style={{ filter: 'grayscale(1) brightness(0.75) contrast(1.2)' }}
            />
            <span className="mt-1 font-tamil text-sm font-bold text-[#2B3744] leading-tight">
              {motto.tamil}
            </span>
            <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#4E5A68]">
              {motto.title}
            </span>
          </div>
        </motion.button>

        <button
          type="button"
          onClick={() => handleRingCoin()}
          className="relative z-10 mt-4 px-5 py-2 rounded-full bg-gradient-to-r from-[#C89B2B] via-[#F2D273] to-[#C89B2B] text-[#1E080F] text-xs font-bold shadow-lg inline-flex items-center gap-1.5 active:scale-95 transition"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Tap Coin to Ring Blessing
        </button>

        {flipCount > 0 && (
          <p className="relative z-10 mt-2 text-[11px] font-medium text-[#FCE69E]">
            ✨ Silver blessing chimed {flipCount} {flipCount === 1 ? 'time' : 'times'}
          </p>
        )}
      </div>

      {/* Motto selector */}
      <div className="grid grid-cols-2 gap-1.5">
        {VELLI_MOTTOES.map((m) => {
          const active = m.id === motto.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => handleRingCoin(m)}
              className="py-2 px-3 rounded-xl border text-left transition"
              style={
                active
                  ? { backgroundColor: '#15595E', color: '#FFF8EB', borderColor: '#E6C76B' }
                  : { backgroundColor: '#FFFFFF', color: '#3D0D1A', borderColor: 'rgba(212,175,55,0.4)' }
              }
            >
              <span className="block text-xs font-bold leading-tight">{m.title}</span>
              <span className="block text-[10px] opacity-80 font-tamil">{m.tamil}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl bg-white border border-[#D4AF37]/45 p-3.5 text-left">
        <p className="text-xs font-semibold text-[#15595E]">{motto.title} Blessing</p>
        <p className="mt-1 text-xs text-[#5A392C] leading-relaxed">{motto.line}</p>
      </div>

      <div>
        {cardPreview && (
          <img
            src={cardPreview}
            alt="Personalized Velli Kasu silver coin blessing card"
            className="mx-auto mb-3 w-full max-w-[210px] rounded-xl shadow-lg border border-[#D4AF37]/50"
          />
        )}
        <button
          type="button"
          onClick={handleSaveCard}
          disabled={saving}
          className="min-h-[44px] px-6 rounded-full bg-[#15595E] text-[#FFF8EB] text-xs font-bold inline-flex items-center gap-1.5 shadow disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5" />
          {saving ? 'Preparing keepsake…' : 'Save Velli Kasu Blessing Card'}
        </button>
      </div>
    </div>
  );
}
