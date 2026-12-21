import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Images, MessageSquareHeart, Gift, PlayCircle, RotateCcw } from 'lucide-react';
import { CONFIG } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { MandapamScene } from '../components/mandapam/MandapamScene.jsx';
import { SikkuKolam } from '../components/art/SikkuKolam.jsx';
import { LiveCountdown } from '../components/ui/LiveCountdown.jsx';
import { AmbientPetalShower } from '../components/ui/AmbientPetalShower.jsx';
import { ExtrasSection } from './ExtrasSection.jsx';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

export function HomePage({ onNavigate, onReplayOpening, guestName = '' }) {
  const { t, formattedDate } = useI18n();
  const [eggTaps, setEggTaps] = useState(0);
  const [showEgg, setShowEgg] = useState(false);

  const handleBuilderTap = () => {
    const next = eggTaps + 1;
    if (next >= 3) {
      setEggTaps(0);
      setShowEgg(true);
      sound.playChime?.(1.1);
      setTimeout(() => setShowEgg(false), 3800);
    } else {
      setEggTaps(next);
    }
  };

  const startCards = [
    { id: 'rsvp', num: '1', icon: Users, title: 'Guest Tracker', desc: 'Confirm attendance & view our visual celebration wall', accent: 'from-[#15595E] to-[#112A22]' },
    { id: 'album', num: '2', icon: Images, title: t('startHere.card2Title'), desc: t('startHere.card2Desc'), accent: 'from-[#7A1833] to-[#520E21]' },
    { id: 'wishes', num: '3', icon: MessageSquareHeart, title: t('startHere.card3Title'), desc: t('startHere.card3Desc'), accent: 'from-[#9E6B13] to-[#6B4408]' },
    { id: 'takehome', num: '4', icon: Gift, title: t('startHere.card4Title'), desc: t('startHere.card4Desc'), accent: 'from-[#4B2D59] to-[#2C1836]' },
    { id: 'video', num: '5', icon: PlayCircle, title: 'Invitation', desc: 'View our wedding invitation video for reference', accent: 'from-[#5D1E32] to-[#300D18]' },
  ];

  return (
    <div className="pb-24">
      {/* HERO: Layered Mandapam Dawn Scene with ALWAYS-ON realistic petal shower */}
      <MandapamScene variant="home" scrimOpacity={0.34} className="relative min-h-[82vh] flex flex-col justify-between pt-8 pb-12 px-4 overflow-hidden">
        <AmbientPetalShower count={30} />

        <div className="relative z-10 max-w-2xl mx-auto w-full flex flex-col items-center text-center">
          {/* BIG Welcome Headline (NO "elders"!) */}
          <h1
            className="font-serif text-3xl sm:text-5xl font-bold text-[#FFF9EC] leading-tight"
            style={{ textShadow: '0 3px 18px rgba(18, 5, 9, 0.9), 0 1px 4px rgba(18, 5, 9, 0.85)' }}
          >
            Welcome to {CONFIG.brideName} &amp; {CONFIG.groomName}&apos;s Wedding Portal
          </h1>

          {/* Auspicious Kalyana Vaibhogam subtitle */}
          <p
            className="mt-2 font-serif italic text-xl sm:text-2xl font-semibold text-[#FCE29B]"
            style={{ textShadow: '0 2px 12px rgba(18, 5, 9, 0.9)' }}
          >
            {CONFIG.brideName} &amp; {CONFIG.groomName} Kalyana Vaibhogam
          </p>

          <p
            className="mt-2 text-sm sm:text-base font-semibold text-[#FFF6E5] tracking-wide"
            style={{ textShadow: '0 2px 10px rgba(18, 5, 9, 0.9)' }}
          >
            {formattedDate}
          </p>

          {/* Aligned 4-Column Live Countdown */}
          <LiveCountdown className="mt-6 w-full max-w-md" />

          {/* Living Couple Hero Portrait */}
          <div className="relative mt-8 flex flex-col items-center">
            <motion.div
              className="relative z-10 w-[235px] sm:w-[275px] aspect-[3/4] rounded-t-[140px] rounded-b-3xl overflow-hidden border-[3px] border-[#E6C76B]/90 shadow-[0_18px_50px_rgba(18,6,8,0.68)] bg-[#FAF4E8]"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <img
                src={CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg'}
                onError={(e) => {
                  e.currentTarget.src = '/couple/couple-final.jpg';
                }}
                alt={`${CONFIG.brideName} and ${CONFIG.groomName} in traditional Tamil wedding attire`}
                className="w-full h-full object-cover object-top"
              />
            </motion.div>
          </div>
        </div>
      </MandapamScene>

      {/* Delicate Continuous Single-Loop Sikku Kolam Divider */}
      <div className="bg-[#FAF4E8] pt-6 px-4">
        <div className="max-w-lg mx-auto opacity-85">
          <SikkuKolam seed="HomeDivider" variant="border" mode="zari" size={50} stroke="#C5982E" dotColor="#7A1833" glow={false} />
        </div>
      </div>

      {/* EXPLORE: Clean navigation cards including optional Invitation video page */}
      <section className="bg-[#F4ECDC] px-4 py-10 mt-6 border-y border-[#D4AF37]/25">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-6">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E6B13] font-semibold">
              {t('startHere.eyebrow')}
            </p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#3D0D1A]">
              Explore Our Portal
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {startCards.map((card, i) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    haptic(12);
                    onNavigate(card.id);
                  }}
                  className={`group text-left rounded-3xl p-5 bg-gradient-to-br ${card.accent} text-[#FAF3E3] border border-[#E6C76B]/45 shadow-lg active:scale-[0.98] transition flex items-start gap-4 min-h-[104px] ${
                    i === 4 ? 'sm:col-span-2' : ''
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-white/12 border border-[#E6C76B]/40 flex flex-col items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-[#FBE9B2] leading-none">{card.num}</span>
                    <Icon className="w-5 h-5 text-[#FFF8EB] mt-0.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif text-xl font-bold leading-tight text-[#FFF9EC]">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#FAF3E3]/80 leading-snug">{card.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <ExtrasSection onNavigate={onNavigate} guestName={guestName} />

      <footer className="bg-[#1A0C10] text-[#FAF3E3]/85 px-4 pt-8 pb-12 text-center border-t border-[#D4AF37]/25">
        <button
          type="button"
          onClick={() => {
            haptic(10);
            onReplayOpening?.();
          }}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#E6C76B]/40 text-xs font-semibold text-[#FBE9B2] hover:bg-white/10 transition min-h-[44px]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Replay welcome
        </button>

        <div className="mt-5">
          <button
            type="button"
            onClick={handleBuilderTap}
            className="text-xs text-[#FAF3E3]/70 hover:text-[#FBE9B2] transition"
          >
            {t('hero.craftedWithLove')}
          </button>
          <AnimatePresence>
            {showEgg && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-2 text-xs text-[#FFE393] font-medium"
              >
                {t('hero.builderEgg')}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </footer>
    </div>
  );
}
