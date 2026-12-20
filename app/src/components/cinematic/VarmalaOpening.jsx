import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Hand } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { CONFIG } from '../../config.js';
import { SikkuKolam } from '../art/SikkuKolam.jsx';
import { BrideRig, GroomRig } from './CoupleRig.jsx';
import { GarlandRope } from './GarlandRope.jsx';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';

/**
 * Real Cinematic Varmala (Maalai Maatral) Opening
 * ------------------------------------------------
 * Stage 0: Title card — வணக்கம் + 6 language chips + ONE huge "Tap to begin" button
 *          (with pulsing gold ring & 3s idle hand cue). Always-visible Skip / தவிர்.
 * Stage 1: Dawn mandapam wide shot, nadaswaram fades in, powder Sikku Kolam draws
 *          itself on the terracotta floor.
 * Stage 2: Bride enters LEFT, Groom enters RIGHT (real gait, bob, shadows), each
 *          holding a live 14-point Verlet flower garland.
 * Stage 3: Maalai Maatral (slow-mo timeScale ~0.6, zoom-in & soft DoF blur):
 *          Bride raises garland -> Groom bows -> garland drapes onto shoulders (bell!).
 *          Groom raises garland -> Bride bows -> garland drapes onto shoulders (bell!).
 * Stage 4: Straighten, akshadhai petal shower, title shimmer, settle into Home hero.
 */
export function VarmalaOpening({ onComplete, thankYouMode = false }) {
  const { lang, setLanguage, languages, t, formattedDate } = useI18n();
  const [stage, setStage] = useState(0); // 0 = title card, 1..4 = animated cinema
  const [showHandCue, setShowHandCue] = useState(false);

  // Live animation values updated at 60fps via rAF
  const [anim, setAnim] = useState({
    brideX: 40,
    groomX: 350,
    brideFacing: 1,
    groomFacing: -1,
    brideWalk: false,
    groomWalk: false,
    stepPhase: 0,
    brideArm: 0,
    groomArm: 0,
    brideBow: 0,
    groomBow: 0,
    brideHasGarland: false,
    groomHasGarland: false,
    garlandPhase: 'held', // 'held' | 'bridePlaces' | 'groomPlaces' | 'worn'
    zoom: 1,
    dofBlur: 0,
    showPetals: false,
    showTitle: false,
    breath: 0,
    blink: false,
    kolamActive: false,
  });

  const rafRef = useRef(0);
  const doneRef = useRef(false);

  // Show helpful animated hand cue if guest hasn't tapped for 3 seconds
  useEffect(() => {
    if (stage !== 0) return;
    const timer = setTimeout(() => setShowHandCue(true), 3000);
    return () => clearTimeout(timer);
  }, [stage]);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    cancelAnimationFrame(rafRef.current);
    onComplete?.();
  };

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
    finish();
  };

  // Run the authentic timed choreography (0s -> 11.5s) once guest taps Begin
  useEffect(() => {
    if (stage !== 1) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setAnim((prev) => ({
        ...prev,
        brideX: 162,
        groomX: 228,
        garlandPhase: 'worn',
        brideHasGarland: true,
        groomHasGarland: true,
        showTitle: true,
        kolamActive: true,
      }));
      const id = setTimeout(finish, 2600);
      return () => clearTimeout(id);
    }

    const startTime = performance.now();
    let bell1 = false;
    let bell2 = false;
    let shower = false;

    const easeOut = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
    const easeInOut = (t) => {
      const c = Math.max(0, Math.min(1, t));
      return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
    };

    const tick = (now) => {
      const elapsed = (now - startTime) / 1000; // seconds

      // Timeline beats (seconds):
      // 0.0 -> 2.1 : Kolam draws itself on terracotta floor
      // 1.3 -> 4.3 : Bride walks in from LEFT, Groom walks in from RIGHT
      // 4.5 -> 6.3 : SLOW-MO Bride raises garland, Groom bows, drapes over Groom! (bell1)
      // 6.4 -> 8.2 : SLOW-MO Groom raises garland, Bride bows, drapes over Bride! (bell2)
      // 8.3 -> 11.8: Straighten, akshadhai petal shower, zoom pulls back, title shimmers!
      // 12.2       : Smoothly settle into Home hero

      const walkP = easeOut((elapsed - 1.3) / 3.0);
      const brideX = 28 + (156 - 28) * walkP;
      const groomX = 362 - (362 - 234) * walkP;
      const isWalking = elapsed >= 1.3 && elapsed < 4.3;

      // Maalai Maatral Beat 1: Bride garlands Groom (4.5 -> 6.3)
      let brideArm = 0;
      let groomBow = 0;
      if (elapsed >= 4.5 && elapsed < 6.3) {
        const p = (elapsed - 4.5) / 1.8;
        brideArm = p < 0.45 ? easeInOut(p / 0.45) : easeInOut(1 - (p - 0.45) / 0.55);
        groomBow = p > 0.25 && p < 0.78 ? Math.sin(((p - 0.25) / 0.53) * Math.PI) * 14 : 0;
      }

      // Maalai Maatral Beat 2: Groom garlands Bride (6.4 -> 8.2)
      let groomArm = 0;
      let brideBow = 0;
      if (elapsed >= 6.4 && elapsed < 8.2) {
        const p = (elapsed - 6.4) / 1.8;
        groomArm = p < 0.45 ? easeInOut(p / 0.45) : easeInOut(1 - (p - 0.45) / 0.55);
        brideBow = p > 0.25 && p < 0.78 ? Math.sin(((p - 0.25) / 0.53) * Math.PI) * 14 : 0;
      }

      const groomHasGarland = elapsed >= 5.55;
      const brideHasGarland = elapsed >= 7.45;

      if (groomHasGarland && !bell1) {
        bell1 = true;
        sound.playBell?.();
        haptic(18);
      }
      if (brideHasGarland && !bell2) {
        bell2 = true;
        sound.playBell?.();
        haptic(18);
      }
      if (elapsed >= 8.25 && !shower) {
        shower = true;
        sound.playPetals?.();
      }

      // Subtle cinematic camera push-in & DoF during slow-mo exchange
      let zoom = 1;
      let dofBlur = 0;
      if (elapsed >= 4.3 && elapsed < 8.3) {
        const p = Math.min(1, (elapsed - 4.3) / 0.9);
        zoom = 1 + 0.1 * easeInOut(p);
        dofBlur = 1.6 * easeInOut(p);
      } else if (elapsed >= 8.3) {
        const p = Math.min(1, (elapsed - 8.3) / 1.2);
        zoom = 1.1 - 0.1 * easeInOut(p);
        dofBlur = 1.6 * (1 - easeInOut(p));
      }

      const garlandPhase =
        elapsed >= 8.2
          ? 'worn'
          : elapsed >= 6.4
          ? 'groomPlaces'
          : elapsed >= 4.5
          ? 'bridePlaces'
          : 'held';

      const breath = Math.sin(elapsed * 2.1);
      const blink = Math.floor(elapsed * 0.6) !== Math.floor((elapsed - 0.08) * 0.6) && elapsed > 2;

      setAnim({
        brideX,
        groomX,
        brideFacing: 1,
        groomFacing: -1,
        brideWalk: isWalking,
        groomWalk: isWalking,
        stepPhase: elapsed * 8.6,
        brideArm,
        groomArm,
        brideBow,
        groomBow,
        brideHasGarland,
        groomHasGarland,
        garlandPhase,
        zoom,
        dofBlur,
        showPetals: elapsed >= 8.2,
        showTitle: elapsed >= 8.5,
        breath,
        blink,
        kolamActive: elapsed >= 0.05,
      });

      if (elapsed < 12.2) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        finish();
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [stage]);

  // Compute live anchor points for the two Verlet garlands
  const stageY = 392;
  const brideLiftOffset = anim.brideArm * 66;
  const groomLiftOffset = anim.groomArm * 68;

  // Garland 1 (destined for Groom): starts in Bride's hands, arcs overhead, settles on Groom's shoulders!
  const g1Left = anim.groomHasGarland
    ? { x: anim.groomX - 17, y: stageY - 122 }
    : { x: anim.brideX + 18 + anim.brideArm * 26, y: stageY - 90 - brideLiftOffset };
  const g1Right = anim.groomHasGarland
    ? { x: anim.groomX + 17, y: stageY - 122 }
    : { x: anim.brideX + 38 + anim.brideArm * 42, y: stageY - 88 - brideLiftOffset * 0.92 };

  // Garland 2 (destined for Bride): starts in Groom's hands, arcs overhead, settles on Bride's shoulders!
  const g2Left = anim.brideHasGarland
    ? { x: anim.brideX - 15, y: stageY - 110 }
    : { x: anim.groomX - 38 - anim.groomArm * 42, y: stageY - 96 - groomLiftOffset * 0.92 };
  const g2Right = anim.brideHasGarland
    ? { x: anim.brideX + 15, y: stageY - 110 }
    : { x: anim.groomX - 18 - anim.groomArm * 26, y: stageY - 98 - groomLiftOffset };

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#160A0D] select-none"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    >
      {/* Always-visible Skip button */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute top-4 right-4 z-[120] px-4 py-2.5 min-h-[48px] rounded-full bg-black/45 hover:bg-black/65 text-[#FAF3E3] text-xs font-medium tracking-wider uppercase border border-[#E6C76B]/45 backdrop-blur-md transition"
      >
        {t('opening.skipLabel')}
      </button>

      {/* Background Dawn Mandapam Image with subtle DoF blur during Maalai Maatral */}
      <div
        className="absolute inset-0 overflow-hidden transition-transform duration-700 ease-out"
        style={{
          transform: `scale(${stage === 0 ? 1.05 : anim.zoom * 1.04})`,
          filter: stage === 0 ? 'brightness(0.42) blur(2px)' : `blur(${anim.dofBlur.toFixed(1)}px) brightness(0.92)`,
        }}
      >
        <img
          src="/mandapam/mandapam-dawn.jpg"
          alt=""
          className="w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              stage === 0
                ? 'radial-gradient(circle at 50% 42%, rgba(122,24,51,0.45) 0%, rgba(16,8,10,0.86) 72%)'
                : 'linear-gradient(180deg, rgba(28,14,18,0.22) 0%, rgba(28,14,18,0.04) 48%, rgba(36,16,12,0.52) 100%)',
          }}
        />
      </div>

      {/* STAGE 0: Title Card — வணக்கம் + 6 Language Chips + ONE Huge Primary Button */}
      <AnimatePresence>
        {stage === 0 && (
          <motion.div
            key="title-card"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.65 }}
            className="relative z-20 flex flex-col items-center text-center px-6 max-w-md w-full"
          >
            {/* Glowing brass kuthuvilakku crest */}
            <motion.div
              className="mb-4 w-16 h-16 rounded-full flex items-center justify-center border border-[#E6C76B]/55 bg-[#2A1017]/65 shadow-[0_0_40px_rgba(230,199,107,0.35)]"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <SikkuKolam seed="PadhuVenkat" size={44} variant="mini" mode="zari" />
            </motion.div>

            {/* Primary Greeting in Large Tamil */}
            <h1 className="font-tamil text-5xl sm:text-6xl font-bold text-[#FBE9B2] drop-shadow-[0_4px_20px_rgba(212,175,55,0.45)] tracking-wide">
              {t('opening.vanakkamTamil')}
            </h1>
            <p className="mt-1.5 text-sm tracking-[0.22em] uppercase text-[#EED9A4]/90">
              {t('opening.vanakkamTranslit')}
            </p>

            {/* Thank-you lead if post-wedding */}
            {thankYouMode && (
              <p className="mt-3 text-base font-serif italic text-[#FAF3E3]">
                {t('opening.thankYouTitle')}
              </p>
            )}

            {/* Visible Row of 6 Language Chips */}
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

            {/* ONE Huge, Obvious Primary CTA with Pulsing Gold Ring + 3s Idle Hand Cue */}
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

      {/* STAGES 1–4: The Real Cinematic Varmala Stage */}
      {stage >= 1 && (
        <div
          className="relative z-10 w-full h-full flex flex-col items-center justify-end overflow-hidden"
          style={{
            transform: `scale(${anim.zoom.toFixed(3)})`,
            transition: 'transform 160ms linear',
          }}
        >
          {/* Perspective Powder Sikku Kolam drawing itself on the terracotta floor */}
          <div
            className="pointer-events-none absolute bottom-[12%] left-1/2 -translate-x-1/2 w-[310px] sm:w-[390px] opacity-95"
            style={{ transform: 'translateX(-50%) perspective(520px) rotateX(62deg)' }}
          >
            {anim.kolamActive && (
              <SikkuKolam
                seed="PadhuVenkatStage"
                latticeType="diamond5"
                mode="powder"
                size={310}
                animate
                drawDuration={2.2}
                stroke="#FFF7EA"
                dotColor="#FFF7EA"
                underColor="#6C3426"
              />
            )}
          </div>

          {/* Articulated SVG Varmala Stage (viewBox 0 0 390 480) */}
          <svg
            viewBox="0 0 390 480"
            className="w-full max-w-[460px] h-auto mb-[10%] overflow-visible"
            aria-label={`${CONFIG.brideName} and ${CONFIG.groomName} exchanging garlands`}
          >
            {/* Dynamic ground contact shadows scaling with steps */}
            <ellipse
              cx={anim.brideX}
              cy={stageY + 2}
              rx={anim.brideWalk ? 29 + Math.sin(anim.stepPhase) * 4 : 31}
              ry={7}
              fill="rgba(22,8,6,0.46)"
            />
            <ellipse
              cx={anim.groomX}
              cy={stageY + 2}
              rx={anim.groomWalk ? 31 - Math.sin(anim.stepPhase) * 4 : 34}
              ry={7.5}
              fill="rgba(22,8,6,0.46)"
            />

            {/* Bride (Padhu) entering LEFT */}
            <BrideRig
              x={anim.brideX}
              y={stageY}
              scale={0.86}
              facing={anim.brideFacing}
              stepPhase={anim.stepPhase}
              isWalking={anim.brideWalk}
              armLift={anim.brideArm}
              headBow={anim.brideBow}
              blink={anim.blink}
              breath={anim.breath}
            />

            {/* Groom (Venkat) entering RIGHT — authentic veshti & angavastram */}
            <GroomRig
              x={anim.groomX}
              y={stageY}
              scale={0.88}
              facing={anim.groomFacing}
              stepPhase={anim.stepPhase}
              isWalking={anim.groomWalk}
              armLift={anim.groomArm}
              headBow={anim.groomBow}
              blink={anim.blink}
              breath={anim.breath}
            />

            {/* Live Verlet Physics Flower Garlands */}
            <GarlandRope
              leftAnchor={g1Left}
              rightAnchor={g1Right}
              ropeLength={anim.groomHasGarland ? 112 : 96}
              flowerScale={0.78}
              swayStrength={anim.groomHasGarland ? 0.06 : 0.14}
            />
            <GarlandRope
              leftAnchor={g2Left}
              rightAnchor={g2Right}
              ropeLength={anim.brideHasGarland ? 104 : 92}
              flowerScale={0.76}
              swayStrength={anim.brideHasGarland ? 0.06 : 0.14}
            />
          </svg>

          {/* Akshadhai & Jasmine Petal Shower */}
          {anim.showPetals && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              {Array.from({ length: 24 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    left: `${(i * 4.3 + 5) % 95}%`,
                    top: '-24px',
                    width: i % 3 === 0 ? 10 : 7,
                    height: i % 3 === 0 ? 6 : 9,
                    background: i % 3 === 0 ? '#FFFDF6' : i % 3 === 1 ? '#F6A8BE' : '#F2C14E',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                  }}
                  initial={{ y: -20, rotate: 0, opacity: 0 }}
                  animate={{
                    y: '110vh',
                    x: (i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 8),
                    rotate: 220 + i * 25,
                    opacity: [0, 1, 0.9, 0],
                  }}
                  transition={{
                    duration: 3.4 + (i % 4) * 0.45,
                    delay: (i % 6) * 0.12,
                    ease: 'easeIn',
                  }}
                />
              ))}
            </div>
          )}

          {/* Shimmering Title Card Overlay on Completion */}
          <AnimatePresence>
            {anim.showTitle && (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9 }}
                className="pointer-events-none absolute top-[14%] inset-x-4 text-center"
              >
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#F9E4A6]">
                  {t('hero.blessingsLine')}
                </p>
                <h2 className="mt-1 font-serif text-4xl sm:text-5xl font-bold text-[#FFF9EC] drop-shadow-[0_4px_20px_rgba(24,8,12,0.85)]">
                  {CONFIG.brideName} &amp; {CONFIG.groomName}
                </h2>
                <p className="mt-1 text-sm text-[#FBE9B2] drop-shadow">
                  {t('opening.inviteLine')}
                </p>
                <p className="mt-1 text-xs font-medium tracking-wider text-[#FAF3E3]/90 drop-shadow">
                  {formattedDate} • {CONFIG.city}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
