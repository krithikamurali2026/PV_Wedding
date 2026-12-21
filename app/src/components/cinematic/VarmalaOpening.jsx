import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Flame } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { SikkuKolam } from '../art/SikkuKolam.jsx';
import { PVMonogramLogo, KuthuvilakkuSVG } from '../art/RoyalSVGs.jsx';
import { ThreeVarmalaStage } from './ThreeVarmalaStage.jsx';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';

/**
 * Full Cinematic Portal Opening:
 *   Stage 0: Royal Wax Seal (NO language chips here — languages live in TopBar filter!)
 *   Stage 1: Light the Brass Kuthuvilakku Lamp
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
    }, 850);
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
          className="absolute top-4 right-4 z-[150] px-4 py-2 min-h-[44px] rounded-full bg-black/45 hover:bg-black/68 text-[#FAF3E3] text-xs font-medium tracking-wider uppercase border border-[#E6C76B]/45 backdrop-blur-md transition"
        >
          Skip / தவிர்
        </button>
      )}

      {/* Preloaded Real 3D Three.js Varmala Stage */}
      <div className="absolute inset-0 z-0">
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

      {/* Twin Royal Maroon Silk Curtains (only rendered on stage 2 so Seal/Lamp stay pure & clean) */}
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

      {/* STAGE 0: ROYAL WAX SEAL (zero language chips on front first page!) */}
      <AnimatePresence>
        {stage === 0 && (
          <motion.div
            key="wax-seal-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.45 }}
            className="fixed inset-0 z-[130] flex flex-col items-center justify-center px-6 text-center bg-gradient-to-b from-[#2A0812] via-[#4A0D1E] to-[#1F050C]"
          >
            <p className="font-tamil text-3xl sm:text-4xl font-bold text-[#FBE9B2] tracking-wide drop-shadow">
              வணக்கம்
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.28em] text-[#EED9A4]/90">
              With the blessings of our elders
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#FFF7E4]">
              {CONFIG.brideName} &amp; {CONFIG.groomName}
            </h1>
            {thankYouMode && (
              <p className="mt-2 text-sm italic text-[#FCEBB9]">
                Thank you for being part of our story
              </p>
            )}

            {/* Interactive Royal Wax Seal Button with subtle halo behind seal only */}
            <div className="relative mt-9 flex items-center justify-center">
              <div className="pointer-events-none absolute w-[220px] h-[220px] opacity-20 animate-[spin_80s_linear_infinite]">
                <SikkuKolam seed="SealBackdrop" latticeType="diamond5" mode="zari" size={220} glow={false} />
              </div>
              <motion.button
                type="button"
                onClick={handleBreakSeal}
                aria-label="Tap to break the wax seal"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                className="relative w-36 h-36 rounded-full flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-[#E6C76B]/60"
              >
                <span className="absolute -inset-2 rounded-full border-2 border-[#E6C76B]/65 animate-ping" />
                <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,#B92A50,#6A1128_70%,#3B0816)] border-[3px] border-[#E6C76B] shadow-[0_14px_45px_rgba(0,0,0,0.65),0_0_32px_rgba(230,199,107,0.35)]" />
                <div className="relative z-10">
                  <PVMonogramLogo size={96} variant="seal" />
                </div>
              </motion.button>
            </div>

            <p className="mt-10 text-sm font-serif tracking-wide text-[#FBE9B2] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#E6C76B]" />
              Tap the seal to open our wedding portal
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 1: LIGHT THE BRASS LAMP (Kuthuvilakku) — solid royal burgundy backdrop */}
      <AnimatePresence>
        {stage === 1 && (
          <motion.div
            key="lamp-stage"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.45 }}
            className="fixed inset-0 z-[130] flex flex-col items-center justify-center px-6 text-center bg-gradient-to-b from-[#1B070C] via-[#2B0A13] to-[#160508]"
          >
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#EED9A4]/85 font-semibold">
              Auspicious Beginning
            </p>
            <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#FFF7E4]">
              {lampLit ? 'May light bless this union' : 'Light the lamp'}
            </h2>
            <p className="mt-1 text-xs text-[#FBE9B2]/80">
              {lampLit ? 'Parting the curtains…' : 'Tap the brass vilakku to part the curtains'}
            </p>

            <motion.button
              type="button"
              onClick={handleLightLamp}
              aria-label="Light the brass lamp"
              whileTap={{ scale: 0.96 }}
              className="relative mt-6 flex flex-col items-center justify-center focus:outline-none"
            >
              {lampLit && (
                <motion.span
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1.5, opacity: 0.6 }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  className="pointer-events-none absolute top-4 w-48 h-48 rounded-full bg-[radial-gradient(circle,rgba(255,220,120,0.85)_0%,rgba(230,159,31,0.35)_45%,transparent_75%)]"
                />
              )}
              <KuthuvilakkuSVG lit={lampLit} className="w-44 h-56 drop-shadow-[0_14px_30px_rgba(0,0,0,0.65)]" />
              <div className="mt-2 w-40 opacity-65">
                <SikkuKolam seed="LampBase" latticeType="diamond5" mode="powder" size={44} stroke="#FFF6DF" glow={false} />
              </div>
            </motion.button>

            {!lampLit && (
              <button
                type="button"
                onClick={handleLightLamp}
                className="mt-5 min-h-[50px] px-7 py-2.5 rounded-full bg-gradient-to-r from-[#C89B2B] via-[#E8C868] to-[#C89B2B] text-[#1E0C10] font-serif text-lg font-bold shadow-[0_8px_30px_rgba(212,175,55,0.42)] flex items-center gap-2 active:scale-95 transition"
              >
                <Flame className="w-5 h-5" />
                Light the lamp
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Final Portal Title Overlay (NO "invite", NO place names!) */}
      <AnimatePresence>
        {showTitleOverlay && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            className="pointer-events-none fixed top-[9%] sm:top-[11%] inset-x-4 z-[125] flex flex-col items-center text-center"
          >
            <div className="px-6 py-3 rounded-3xl bg-[#FFF8EB]/75 backdrop-blur-[3px] shadow-[0_10px_40px_rgba(255,244,220,0.45)] border border-[#D4AF37]/40">
              <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#6B242F] font-semibold">
                Welcome to {CONFIG.brideName} &amp; {CONFIG.groomName}&apos;s Wedding Portal
              </p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.22em] text-[#7A523C]">
                With the blessings of our elders
              </p>
              <h2 className="mt-1 font-serif text-4xl sm:text-5xl font-bold text-[#4A1020] leading-tight">
                {CONFIG.brideName} &amp; {CONFIG.groomName}
              </h2>
              <p className="mt-0.5 text-sm font-semibold text-[#5A2D28]">
                Wednesday, 20 January 2027
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
