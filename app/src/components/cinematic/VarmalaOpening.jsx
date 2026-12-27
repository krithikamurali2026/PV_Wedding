import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Flame } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { PVMonogramLogo, KuthuvilakkuSVG } from '../art/RoyalSVGs.jsx';
import { ThreeVarmalaStage } from './ThreeVarmalaStage.jsx';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';

/** Subtle tiled golden Sikku Kolam pattern overlay so maroon backdrops feel woven & ornate */
const SILK_KOLAM_PATTERN_STYLE = {
  backgroundImage: "url('/opening/parts/kolam-round-gold.webp')",
  backgroundSize: '190px 190px',
  backgroundRepeat: 'repeat',
};

/**
 * Full Cinematic Portal Opening:
 *   Stage 0: Royal Wax Seal on patterned Sikku Kolam burgundy silk (NO language chips here!)
 *   Stage 1: Completely separate Lamp Lighting Sanctuary screen (centered authentic round kolam underneath)
 *   Stage 2: Twin Kanjeevaram Silk Curtains part → Real 3D Three.js Varmala Scene (S1–S5)
 *
 * Supports exact debug scrubber: /?debug=varmala&t=SECONDS (jumps straight to Stage 2).
 */
export function VarmalaOpening({ onComplete, thankYouMode = false, debugTime = null }) {
  const isDebug = debugTime !== null;
  // 0 = seal, 1 = lamp, 2 = curtains parting + 3D varmala playing
  const [stage, setStage] = useState(isDebug ? 2 : 0);
  const [lampLit, setLampLit] = useState(isDebug);
  const [curtainsOpen, setCurtainsOpen] = useState(isDebug);
  const [showTitleOverlay, setShowTitleOverlay] = useState(isDebug && Number(debugTime) >= 9.6);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (stage !== 2 || isDebug) return;
    const titleTimer = setTimeout(() => setShowTitleOverlay(true), 9900);
    return () => clearTimeout(titleTimer);
  }, [stage, isDebug]);

  const handleBreakSeal = () => {
    haptic(20);
    sound.unlock();
    sound.playChime?.(1.0);
    setStage(1);
  };

  const handleLightLamp = () => {
    if (lampLit) return;
    haptic(28);
    sound.unlock();
    sound.playFlame?.();
    sound.playBell?.();
    sound.startNadaswaram?.();
    setLampLit(true);
    setTimeout(() => {
      setStage(2);
      setTimeout(() => setCurtainsOpen(true), 120);
    }, 900);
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
      {/* Always-visible Skip button (hidden during screenshot debug mode) */}
      {!isDebug && (
        <button
          type="button"
          onClick={handleSkip}
          className="fixed top-4 right-4 z-[160] px-4 py-2 min-h-[44px] rounded-full text-[#FAF3E3] text-xs font-semibold tracking-wider uppercase border border-[#E6C76B]/55 backdrop-blur-md transition active:scale-95"
          style={{ backgroundColor: 'rgba(20, 6, 11, 0.78)' }}
        >
          Skip / தவிர்
        </button>
      )}

      {/* Preloaded Real 3D Three.js Varmala Stage — strictly hidden behind solid Stage 0/1 screens */}
      <div
        className={`absolute inset-0 z-0 transition-opacity duration-300 ${
          stage === 2 || isDebug ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={stage !== 2 && !isDebug}
      >
        <ThreeVarmalaStage
          started={stage === 2 && curtainsOpen}
          debugTime={debugTime}
          reducedMotion={reducedMotion && !isDebug}
          onFinished={() => {
            setShowTitleOverlay(true);
            setTimeout(() => onComplete?.(), 1400);
          }}
        />
      </div>

      {/* Twin Royal Maroon Silk Curtains (only rendered on stage 2 so Seal/Lamp stay 100% separate) */}
      {!isDebug && stage === 2 && (
        <>
          <motion.div
            aria-hidden="true"
            initial={{ x: '0%' }}
            animate={{ x: curtainsOpen ? '-102%' : '0%' }}
            transition={{ duration: 1.35, ease: [0.65, 0, 0.35, 1] }}
            className="pointer-events-none fixed inset-y-0 left-0 w-1/2 z-[110] bg-gradient-to-r from-[#2D0712] via-[#5C0E24] to-[#7A1833] border-r-[5px] border-[#D4AF37] shadow-[18px_0_50px_rgba(0,0,0,0.65)]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 14px, rgba(255,215,120,0.04) 28px, rgba(0,0,0,0.05) 44px)',
            }}
          />
          <motion.div
            aria-hidden="true"
            initial={{ x: '0%' }}
            animate={{ x: curtainsOpen ? '102%' : '0%' }}
            transition={{ duration: 1.35, ease: [0.65, 0, 0.35, 1] }}
            className="pointer-events-none fixed inset-y-0 right-0 w-1/2 z-[110] bg-gradient-to-l from-[#2D0712] via-[#5C0E24] to-[#7A1833] border-l-[5px] border-[#D4AF37] shadow-[-18px_0_50px_rgba(0,0,0,0.65)]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 14px, rgba(255,215,120,0.04) 28px, rgba(0,0,0,0.05) 44px)',
            }}
          />
        </>
      )}

      {/* STAGE 0: ROYAL WAX SEAL — ornate patterned Sikku Kolam backdrop + rotating round kolam behind seal */}
      <AnimatePresence>
        {stage === 0 && (
          <motion.div
            key="wax-seal-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.45 }}
            className="fixed inset-0 z-[130] flex flex-col items-center justify-center px-6 text-center overflow-hidden"
            style={{
              background:
                'radial-gradient(circle at 50% 52%, #5A1228 0%, #3A0A18 52%, #1D040B 100%)',
            }}
          >
            {/* Subtle woven golden Sikku Kolam background pattern (not plain maroon!) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.11]"
              style={SILK_KOLAM_PATTERN_STYLE}
            />
            {/* Soft dark outer vignette + warm golden center halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 54%, rgba(232,190,92,0.12) 0%, rgba(22,4,10,0.28) 54%, rgba(16,2,7,0.82) 100%)',
              }}
            />

            {/* Delicate gold filigree border frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 sm:inset-5 rounded-[28px] border border-[#E6C76B]/30"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[18px] sm:inset-7 rounded-[22px] border border-[#E6C76B]/15"
            />

            {/* Welcome copy (NO "elders", NO language chips!) */}
            <div className="relative z-10 max-w-4xl px-2">
              <p
                className="font-tamil text-2xl sm:text-3xl font-bold tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
                style={{ color: '#FBE9B2' }}
              >
                வணக்கம்
              </p>
              <p
                className="mt-2 font-serif text-lg sm:text-2xl font-medium tracking-[0.06em] drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]"
                style={{ color: '#FFF8E8' }}
              >
                Welcome to the Wedding Portal
              </p>
              <h1
                className="mt-1.5 font-serif text-3xl sm:text-[44px] font-bold leading-[1.12] drop-shadow-[0_4px_20px_rgba(0,0,0,0.72)]"
                style={{ color: '#FFE8A3' }}
              >
                {CONFIG.brideName} &amp; {CONFIG.groomName} Kalyana Vaibhogam
              </h1>
              {thankYouMode && (
                <p className="mt-2 text-sm italic" style={{ color: '#FCEBB9' }}>
                  Thank you for being part of our story
                </p>
              )}
            </div>

            {/* Interactive Royal Wax Seal centered squarely on an authentic rotating round Sikku Kolam */}
            <div className="relative z-10 mt-10 sm:mt-12 w-[270px] h-[270px] sm:w-[310px] sm:h-[310px] flex items-center justify-center">
              {/* Soft outer ambient gold glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(242,204,104,0.22) 0%, rgba(242,204,104,0.06) 52%, transparent 72%)',
                }}
              />
              {/* Rotating authentic Tamil Sikku Kolam behind seal */}
              <img
                src="/opening/parts/kolam-round-gold.webp"
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none absolute inset-0 w-full h-full object-contain opacity-65 drop-shadow-[0_0_14px_rgba(242,204,104,0.28)] animate-[spin_65s_linear_infinite]"
              />

              {/* Sculpted Royal Wax Seal button */}
              <motion.button
                type="button"
                onClick={handleBreakSeal}
                aria-label="Tap to break the wax seal"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-[#E6C76B]/60"
              >
                {/* Slow golden pulse ring */}
                <span className="absolute -inset-2.5 rounded-full border border-[#F2D37E]/60 animate-ping" style={{ animationDuration: '2.6s' }} />
                {/* Outer irregular sculpted crimson wax lip */}
                <span
                  className="absolute -inset-1.5 rounded-full shadow-[0_18px_48px_rgba(0,0,0,0.75),0_0_32px_rgba(230,199,107,0.38)]"
                  style={{
                    background:
                      'radial-gradient(circle at 32% 28%, #C83258 0%, #8E1A39 48%, #4F0B1E 82%, #2F0511 100%)',
                    boxShadow:
                      'inset 0 3px 8px rgba(255,210,220,0.32), inset 0 -6px 12px rgba(20,0,8,0.65), 0 18px 46px rgba(0,0,0,0.72), 0 0 36px rgba(235,196,98,0.36)',
                  }}
                />
                {/* Crisp embossed gold bezel */}
                <span className="absolute inset-0 rounded-full border-[2.5px] border-[#F2D37E]/90 shadow-[inset_0_0_12px_rgba(0,0,0,0.5)]" />
                <div className="relative z-10 flex items-center justify-center">
                  <PVMonogramLogo size={96} variant="seal" />
                </div>
              </motion.button>
            </div>

            <p className="relative z-10 mt-9 text-sm sm:text-base font-serif tracking-wide text-[#FBE9B2] flex items-center gap-2 drop-shadow">
              <Sparkles className="w-4 h-4 text-[#F2D37E]" />
              Tap the seal to enter our wedding portal
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 1: COMPLETELY SEPARATE LAMP LIGHTING SANCTUARY SCREEN */}
      <AnimatePresence>
        {stage === 1 && (
          <motion.div
            key="lamp-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="fixed inset-0 z-[140] flex flex-col items-center justify-center px-6 text-center overflow-hidden"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, #340B16 0%, #1C050B 60%, #100206 100%)',
            }}
          >
            {/* Subtle woven kolam sanctuary wallpaper */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.07]"
              style={SILK_KOLAM_PATTERN_STYLE}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 sm:inset-5 rounded-[28px] border border-[#E6C76B]/25"
            />

            <div className="relative z-10 flex flex-col items-center">
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#F2D37E] font-semibold">
                {CONFIG.brideName} &amp; {CONFIG.groomName} Kalyana Vaibhogam
              </p>
              <h2 className="mt-1.5 font-serif text-3xl sm:text-5xl font-bold text-[#FFF7E4] drop-shadow">
                {lampLit ? 'May light bless this union' : 'Light the lamp'}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#FBE9B2]/85">
                {lampLit ? 'Parting the curtains…' : 'Tap the brass vilakku to part the curtains'}
              </p>

              {/* Perfectly centered brass lamp standing directly over a perspective round Sikku Kolam */}
              <motion.button
                type="button"
                onClick={handleLightLamp}
                aria-label="Light the brass lamp"
                whileTap={{ scale: 0.96 }}
                className="relative mt-8 flex flex-col items-center justify-center w-[280px] h-[290px] focus:outline-none"
              >
                {/* Warm lamp illumination bloom */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full transition-all duration-700 ${
                    lampLit ? 'opacity-90 scale-125' : 'opacity-25 scale-90'
                  }`}
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255,222,126,0.85) 0%, rgba(230,159,31,0.34) 44%, transparent 72%)',
                  }}
                />

                {/* Authentic white rice-flour round Sikku Kolam centered squarely underneath lamp base */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[-16px] left-1/2 w-[250px] h-[250px] flex items-center justify-center"
                  style={{
                    transform: 'translateX(-50%) perspective(420px) rotateX(68deg)',
                  }}
                >
                  <img
                    src="/opening/parts/kolam-diamond-white.webp"
                    alt=""
                    draggable={false}
                    className={`w-full h-full object-contain transition-opacity duration-700 ${
                      lampLit ? 'opacity-95 drop-shadow-[0_0_16px_rgba(255,220,130,0.45)]' : 'opacity-78'
                    }`}
                  />
                </div>

                {/* Brass Kuthuvilakku centered on the exact kolam midpoint */}
                <div className="relative z-10 mb-14 flex items-center justify-center">
                  <KuthuvilakkuSVG
                    lit={lampLit}
                    className="w-40 h-52 sm:w-44 sm:h-56 drop-shadow-[0_14px_26px_rgba(0,0,0,0.72)]"
                  />
                </div>
              </motion.button>

              {!lampLit && (
                <button
                  type="button"
                  onClick={handleLightLamp}
                  className="mt-4 min-h-[50px] px-8 py-2.5 rounded-full bg-gradient-to-r from-[#C89B2B] via-[#E8C868] to-[#C89B2B] text-[#1E0C10] font-serif text-lg font-bold shadow-[0_8px_30px_rgba(212,175,55,0.42)] flex items-center gap-2 active:scale-95 transition"
                >
                  <Flame className="w-5 h-5" />
                  Light the lamp
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Final Portal Title Banner — sleek royal golden ribbon docked at top so BOTH heads stay 100% clear! */}
      <AnimatePresence>
        {showTitleOverlay && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85 }}
            className="pointer-events-none fixed top-2.5 sm:top-3.5 inset-x-3 z-[125] flex flex-col items-center text-center"
          >
            <div
              className="px-5 py-2 sm:px-7 sm:py-2.5 rounded-full border border-[#F2D37E]/75 shadow-[0_8px_28px_rgba(0,0,0,0.45)] max-w-2xl"
              style={{
                background: 'linear-gradient(90deg, rgba(58,12,26,0.86) 0%, rgba(96,22,42,0.9) 50%, rgba(58,12,26,0.86) 100%)',
                backdropFilter: 'blur(6px)',
              }}
            >
              <p
                className="text-[10px] sm:text-xs tracking-[0.1em] font-medium"
                style={{ color: '#FFF6E5' }}
              >
                Welcome to the Wedding Portal
              </p>
              <h2 className="font-serif text-lg sm:text-2xl font-bold leading-snug" style={{ color: '#FFE7A3' }}>
                {CONFIG.brideName} &amp; {CONFIG.groomName} Kalyana Vaibhogam
              </h2>
              <p
                className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] font-semibold"
                style={{ color: 'rgba(255, 246, 229, 0.88)' }}
              >
                Wednesday, 20 January 2027
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
