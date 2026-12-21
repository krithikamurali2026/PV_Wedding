import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Hand } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { CONFIG } from '../../config.js';
import { SikkuKolam } from '../art/SikkuKolam.jsx';
import { PixiVarmalaStage } from './PixiVarmalaStage.jsx';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';

/**
 * Real Painterly PixiJS v8 Varmala (Maalai Maatral) Opening
 * ----------------------------------------------------------
 * Zero SVG human figures or tube arms. Renders real layered painterly WebP
 * character parts + 2-bone hierarchical Sprite FK arms + 16-point Verlet flower garlands
 * + perspective rice-flour Sikku Kolam over the dawn mandapam courtyard.
 *
 * Supports exact debug scrubber: /?debug=varmala&t=SECONDS
 */
export function VarmalaOpening({ onComplete, thankYouMode = false, debugTime = null }) {
  const { lang, setLanguage, languages, t, formattedDate } = useI18n();
  const isDebug = debugTime !== null;
  const [stage, setStage] = useState(isDebug ? 1 : 0); // 0 = title card, 1 = Pixi varmala stage
  const [showHandCue, setShowHandCue] = useState(false);
  const [showTitleOverlay, setShowTitleOverlay] = useState(isDebug && Number(debugTime) >= 9.0);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (stage !== 0 || isDebug) return;
    const timer = setTimeout(() => setShowHandCue(true), 3000);
    return () => clearTimeout(timer);
  }, [stage, isDebug]);

  useEffect(() => {
    if (stage !== 1 || isDebug) return;
    const titleTimer = setTimeout(() => setShowTitleOverlay(true), 8800);
    return () => clearTimeout(titleTimer);
  }, [stage, isDebug]);

  const handleBegin = () => {
    haptic(25);
    sound.unlock();
    sound.playFlame?.();
    sound.playBell?.();
    sound.startNadaswaram?.();
    setShowHandCue(false);
    setStage(1);
  };

  const handleSkip = () => {
    haptic(10);
    sound.unlock();
    onComplete?.();
  };

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#160A0D] select-none"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    >
      {/* Always-visible Skip button (hidden in screenshot debug mode) */}
      {!isDebug && (
        <button
          type="button"
          onClick={handleSkip}
          className="absolute top-4 right-4 z-[120] px-4 py-2.5 min-h-[48px] rounded-full bg-black/45 hover:bg-black/65 text-[#FAF3E3] text-xs font-medium tracking-wider uppercase border border-[#E6C76B]/45 backdrop-blur-md transition"
        >
          {t('opening.skipLabel')}
        </button>
      )}

      {/* Preloaded PixiJS v8 Varmala Stage */}
      <div className="absolute inset-0">
        <PixiVarmalaStage
          started={stage === 1}
          debugTime={debugTime}
          reducedMotion={reducedMotion && !isDebug}
          onFinished={() => {
            setShowTitleOverlay(true);
            setTimeout(() => onComplete?.(), 950);
          }}
        />
      </div>

      {/* Subtle dark veil behind Stage 0 title card only */}
      <AnimatePresence>
        {stage === 0 && (
          <motion.div
            key="title-veil"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 z-10 bg-gradient-to-b from-[#1A0A0F]/82 via-[#2A0F18]/70 to-[#14080B]/88 backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      {/* STAGE 0: வணக்கம் Title Card + 6 Language Chips + Single Huge CTA */}
      <AnimatePresence>
        {stage === 0 && (
          <motion.div
            key="title-card"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.6 }}
            className="relative z-20 flex flex-col items-center text-center px-6 max-w-md w-full"
          >
            <motion.div
              className="mb-4 w-16 h-16 rounded-full flex items-center justify-center border border-[#E6C76B]/55 bg-[#2A1017]/65 shadow-[0_0_40px_rgba(230,199,107,0.35)]"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <SikkuKolam seed="PadhuVenkat" size={44} variant="mini" mode="zari" />
            </motion.div>

            <h1 className="font-tamil text-5xl sm:text-6xl font-bold text-[#FBE9B2] drop-shadow-[0_4px_20px_rgba(212,175,55,0.45)] tracking-wide">
              {t('opening.vanakkamTamil')}
            </h1>
            <p className="mt-1.5 text-sm tracking-[0.22em] uppercase text-[#EED9A4]/90">
              {t('opening.vanakkamTranslit')}
            </p>

            {thankYouMode && (
              <p className="mt-3 text-base font-serif italic text-[#FAF3E3]">
                {t('opening.thankYouTitle')}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Choose language">
              {languages.map((item) => {
                const active = lang === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      haptic(8);
                      setLanguage(item.code);
                    }}
                    className={`min-h-[42px] px-3.5 py-1.5 rounded-full text-sm font-medium border transition ${
                      active
                        ? 'bg-[#D4AF37] text-[#1A0D10] border-[#F8E39A] shadow-[0_0_16px_rgba(212,175,55,0.5)]'
                        : 'bg-black/35 text-[#FAF3E3]/90 border-[#E6C76B]/35 hover:border-[#E6C76B]/80'
                    }`}
                  >
                    {item.native}
                  </button>
                );
              })}
            </div>

            <div className="relative mt-9">
              <span
                className="pointer-events-none absolute -inset-2 rounded-full border-2 border-[#E6C76B]/70 animate-ping"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={handleBegin}
                className="relative min-h-[58px] px-10 py-4 rounded-full bg-gradient-to-r from-[#C89B2B] via-[#E8C868] to-[#C89B2B] text-[#1E0C10] font-serif text-xl font-bold tracking-wide shadow-[0_10px_35px_rgba(212,175,55,0.48)] active:scale-95 transition flex items-center gap-2.5"
              >
                <Sparkles className="w-5 h-5" />
                {t('opening.tapToBegin')}
              </button>

              <AnimatePresence>
                {showHandCue && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: [0, -8, 0] }}
                    exit={{ opacity: 0 }}
                    transition={{ y: { repeat: Infinity, duration: 1.2 }, opacity: { duration: 0.3 } }}
                    className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 text-[#FBE9B2] flex items-center gap-1.5 text-xs font-medium whitespace-nowrap"
                  >
                    <Hand className="w-4 h-4 rotate-[-15deg]" />
                    <span>Tap here</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Title Shimmer (ZERO place names!) */}
      <AnimatePresence>
        {showTitleOverlay && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            className="pointer-events-none absolute top-[10%] sm:top-[12%] inset-x-4 z-30 flex flex-col items-center text-center"
          >
            <div className="px-5 py-2.5 rounded-3xl bg-[#FFF8EB]/55 backdrop-blur-[2px] shadow-[0_6px_30px_rgba(255,246,225,0.4)]">
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#4E1A22] font-semibold">
                {t('hero.blessingsLine')}
              </p>
              <h2 className="mt-1 font-serif text-4xl sm:text-5xl font-bold text-[#4A1020] drop-shadow-[0_2px_12px_rgba(255,248,235,0.95)]">
                {CONFIG.brideName} &amp; {CONFIG.groomName}
              </h2>
              <p className="mt-0.5 text-sm font-semibold text-[#5A2D28] drop-shadow-[0_1px_8px_rgba(255,248,235,0.95)]">
                {formattedDate}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
