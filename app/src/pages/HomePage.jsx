import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Images, MessageSquareHeart, Gift, Play, ExternalLink, RotateCcw, Sparkles } from 'lucide-react';
import { CONFIG, ENV, isWeddingDayActive } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { MandapamScene } from '../components/mandapam/MandapamScene.jsx';
import { SikkuKolam } from '../components/art/SikkuKolam.jsx';
import { ExtrasSection } from './ExtrasSection.jsx';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

function getCountdown() {
  const targetMs = new Date(CONFIG.countdownTargetISO).getTime();
  const diff = targetMs - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, mins: 0, secs: 0, arrived: true };
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return { days, hours, mins, secs, arrived: false };
}

export function HomePage({ onNavigate, onReplayOpening, guestName = '' }) {
  const { t, formattedDate } = useI18n();
  const [cd, setCd] = useState(() => getCountdown());
  const [petals, setPetals] = useState([]);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [eggTaps, setEggTaps] = useState(0);
  const [showEgg, setShowEgg] = useState(false);
  const weddingDay = isWeddingDayActive();

  useEffect(() => {
    const id = setInterval(() => setCd(getCountdown()), CONFIG.hasMuhurthamTime ? 1000 : 60000);
    return () => clearInterval(id);
  }, []);

  const triggerPetals = () => {
    haptic(15);
    sound.playPetals?.();
    const id = Date.now();
    setPetals((p) => [...p.slice(-2), id]);
    setTimeout(() => setPetals((p) => p.filter((x) => x !== id)), 2400);
  };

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

  const driveId = ENV.inviteVideoDriveId;
  const previewUrl = driveId ? `https://drive.google.com/file/d/${driveId}/preview` : '';
  const openDriveUrl = driveId ? `https://drive.google.com/file/d/${driveId}/view` : '';

  const startCards = [
    { id: 'rsvp', num: '1', icon: MapPin, title: t('startHere.card1Title'), desc: t('startHere.card1Desc'), accent: 'from-[#15595E] to-[#112A22]' },
    { id: 'album', num: '2', icon: Images, title: t('startHere.card2Title'), desc: t('startHere.card2Desc'), accent: 'from-[#7A1833] to-[#520E21]' },
    { id: 'wishes', num: '3', icon: MessageSquareHeart, title: t('startHere.card3Title'), desc: t('startHere.card3Desc'), accent: 'from-[#9E6B13] to-[#6B4408]' },
    { id: 'takehome', num: '4', icon: Gift, title: t('startHere.card4Title'), desc: t('startHere.card4Desc'), accent: 'from-[#4B2D59] to-[#2C1836]' },
  ];

  return (
    <div className="pb-24">
      {/* HERO: Layered Mandapam Dawn Scene */}
      <MandapamScene variant="home" scrimOpacity={0.28} className="min-h-[82vh] flex flex-col justify-between pt-4 pb-10 px-4">
        <div className="max-w-lg mx-auto w-full flex flex-col items-center text-center">
          {/* Welcome line — first thing on Home */}
          <p className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1C0B10]/65 border border-[#E6C76B]/45 text-[12px] font-medium text-[#FBE9B2] backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#E6C76B]" />
            <span>{t('hero.welcomeLine')}</span>
          </p>

          {/* Invitation Copy Order (strict hierarchy, one idea per line) */}
          <p className="mt-5 text-[11px] uppercase tracking-[0.26em] text-[#FCEBB9] drop-shadow">
            {t('hero.blessingsLine')}
          </p>
          <h1 className="mt-1.5 font-serif text-5xl sm:text-6xl font-bold text-[#FFF9EC] drop-shadow-[0_4px_22px_rgba(18,6,10,0.85)] leading-tight">
            {CONFIG.brideName} &amp; {CONFIG.groomName}
          </h1>
          <p className="mt-1 font-serif italic text-lg sm:text-xl text-[#FCE8B2] drop-shadow">
            {t('hero.inviteLine')}
          </p>
          <p className="mt-2 text-sm sm:text-base font-medium text-[#FFF6E5] tracking-wide drop-shadow">
            {formattedDate}
          </p>
          {CONFIG.city && (
            <div className="mt-1 flex items-center gap-2 text-xs sm:text-sm text-[#FBE9B2]/95 drop-shadow">
              <span>{CONFIG.city}</span>
              {CONFIG.venueMapsUrl && (
                <a
                  href={CONFIG.venueMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 underline underline-offset-4 text-[#FFE291]"
                >
                  <MapPin className="w-3 h-3" />
                  {t('hero.openInMaps')}
                </a>
              )}
            </div>
          )}

          {/* Optional venue line (hidden completely when empty!) */}
          {CONFIG.venueName && (
            <p className="mt-1 text-xs text-[#FFF6E5]/90 drop-shadow">{CONFIG.venueName}</p>
          )}

          {/* Live IST Countdown Pill */}
          <div className="mt-4 inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#1C0B10]/75 border border-[#E6C76B]/60 backdrop-blur-md shadow-[0_6px_22px_rgba(0,0,0,0.35)]">
            {weddingDay ? (
              <span className="font-serif text-base font-bold text-[#FFE393] tracking-wide">
                {t('hero.weddingDayBadge')}
              </span>
            ) : CONFIG.hasMuhurthamTime ? (
              <div className="flex items-center gap-3 text-[#FAF3E3] font-medium text-sm tabular-nums">
                <span><strong className="text-[#FFE393] text-base">{cd.days}</strong> {t('hero.days')}</span>
                <span className="opacity-40">•</span>
                <span><strong className="text-[#FFE393] text-base">{cd.hours}</strong> {t('hero.hours')}</span>
                <span className="opacity-40">•</span>
                <span><strong className="text-[#FFE393] text-base">{cd.mins}</strong> {t('hero.mins')}</span>
                <span className="opacity-40">•</span>
                <span><strong className="text-[#FFE393] text-base">{cd.secs}</strong> {t('hero.secs')}</span>
              </div>
            ) : (
              <span className="text-sm font-medium text-[#FAF3E3] tabular-nums">
                <strong className="text-[#FFE393] text-lg mr-1">{cd.days}</strong>
                {t('hero.days')} to go
              </span>
            )}
          </div>

          {/* Living Couple Hero Portrait (NO garland frame around photo!) */}
          <div className="relative mt-6 flex flex-col items-center">
            {/* Subtle zari Sikku Kolam halo behind couple */}
            <div className="pointer-events-none absolute -top-6 w-[280px] h-[280px] opacity-35 animate-[spin_65s_linear_infinite]">
              <SikkuKolam seed="PadhuVenkatHero" latticeType="diamond7" mode="zari" size={280} />
            </div>

            <motion.button
              type="button"
              onClick={triggerPetals}
              aria-label={t('hero.tapCoupleHint')}
              className="relative z-10 w-[235px] sm:w-[270px] aspect-[3/4] rounded-t-[135px] rounded-b-3xl overflow-hidden border-[3px] border-[#E6C76B]/85 shadow-[0_18px_50px_rgba(18,6,8,0.65)] bg-[#FAF4E8] focus:outline-none focus:ring-4 focus:ring-[#E6C76B]/50"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
              whileTap={{ scale: 0.97 }}
            >
              <img
                src={CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg'}
                onError={(e) => {
                  e.currentTarget.src = '/couple/couple-final.jpg';
                }}
                alt={`${CONFIG.brideName} and ${CONFIG.groomName} in traditional Tamil wedding attire`}
                className="w-full h-full object-cover object-top"
              />
            </motion.button>

            <span className="mt-2.5 text-[11px] font-medium text-[#FCEBB9]/90 tracking-wide drop-shadow">
              {t('hero.tapCoupleHint')}
            </span>

            {/* Tap Petal Bursts */}
            <AnimatePresence>
              {petals.map((burstId) => (
                <div key={burstId} className="pointer-events-none absolute inset-0 z-20 overflow-visible">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <motion.span
                      key={i}
                      className="absolute left-1/2 top-1/3 rounded-full"
                      style={{
                        width: i % 2 === 0 ? 8 : 6,
                        height: i % 2 === 0 ? 6 : 8,
                        background: i % 3 === 0 ? '#FFFDF6' : i % 3 === 1 ? '#F29EB5' : '#F4C95D',
                      }}
                      initial={{ x: 0, y: 0, opacity: 1, scale: 0.6 }}
                      animate={{
                        x: Math.cos((i / 12) * Math.PI * 2) * (90 + (i % 3) * 24),
                        y: Math.sin((i / 12) * Math.PI * 2) * 70 + 60,
                        rotate: 180 + i * 22,
                        opacity: 0,
                        scale: 1,
                      }}
                      transition={{ duration: 1.8, ease: 'easeOut' }}
                    />
                  ))}
                </div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </MandapamScene>

      {/* Delicate Continuous Single-Loop Sikku Kolam Divider */}
      <div className="bg-[#FAF4E8] pt-6 px-4">
        <div className="max-w-lg mx-auto opacity-85">
          <SikkuKolam seed="HomeDivider" variant="border" mode="zari" size={50} stroke="#C5982E" dotColor="#7A1833" glow={false} />
        </div>
      </div>

      {/* INLINE INVITATION VIDEO (Portrait-friendly carved arch) */}
      <section className="bg-[#FAF4E8] px-4 py-8">
        <div className="max-w-md mx-auto text-center">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E6B13] font-semibold">
            {t('invite.eyebrow')}
          </p>
          <h2 className="mt-1 font-serif text-3xl font-bold text-[#3D0D1A]">
            {t('invite.title')}
          </h2>
          <p className="mt-1 text-sm text-[#6B4A3A]">{t('invite.subtitle')}</p>

          <div className="mt-5 mx-auto w-full max-w-[300px] aspect-[9/16] rounded-t-[150px] rounded-b-3xl overflow-hidden border-[3px] border-[#D4AF37] bg-[#1F0E13] shadow-[0_18px_42px_rgba(61,13,26,0.22)] relative">
            {previewUrl && videoPlaying ? (
              <iframe
                src={previewUrl}
                title={t('invite.title')}
                allow="autoplay; fullscreen"
                className="w-full h-full border-0"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-[#2A1018] via-[#1B0A10] to-[#2C131B]">
                <SikkuKolam seed="InviteFilm" latticeType="diamond5" size={96} mode="zari" stroke="#E6C76B" dotColor="#FAF3E3" />
                {previewUrl ? (
                  <button
                    type="button"
                    onClick={() => {
                      haptic(15);
                      setVideoPlaying(true);
                    }}
                    className="mt-5 min-h-[54px] px-7 py-3 rounded-full bg-gradient-to-r from-[#C89B2B] via-[#E8C868] to-[#C89B2B] text-[#1E0C10] font-semibold text-base shadow-xl flex items-center gap-2 active:scale-95 transition"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    {t('invite.playBtn')}
                  </button>
                ) : (
                  <div className="mt-4">
                    <p className="font-serif text-lg text-[#FBE9B2]">{t('invite.unavailableTitle')}</p>
                    <p className="mt-1 text-xs text-[#FAF3E3]/75">{t('invite.unavailableDesc')}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {openDriveUrl && (
            <a
              href={openDriveUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#7A1833] underline underline-offset-4"
            >
              <span>{t('invite.openInDrive')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </section>

      {/* START HERE: 4 Large Numbered Cards */}
      <section className="bg-[#F4ECDC] px-4 py-10 border-y border-[#D4AF37]/25">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-6">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E6B13] font-semibold">
              {t('startHere.eyebrow')}
            </p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#3D0D1A]">
              {t('startHere.title')}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {startCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    haptic(12);
                    onNavigate(card.id);
                  }}
                  className={`group text-left rounded-3xl p-5 bg-gradient-to-br ${card.accent} text-[#FAF3E3] border border-[#E6C76B]/45 shadow-lg active:scale-[0.98] transition flex items-start gap-4 min-h-[104px]`}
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

      {/* TWO CITIES, ONE FAMILY Route Divider */}
      <section className="bg-[#FAF4E8] px-4 py-10">
        <div className="max-w-xl mx-auto rounded-3xl bg-[#1A332A] text-[#FAF3E3] p-6 border border-[#D4AF37]/45 text-center shadow-xl">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#E6C76B] font-semibold">
            {t('hero.tamilLine')}
          </p>
          <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#FFF9EC]">
            {t('hero.twoCitiesTitle')}
          </h2>
          <p className="mt-1 text-sm text-[#FAF3E3]/85">{t('hero.twoCitiesSub')}</p>

          <div className="mt-6 flex items-center justify-between gap-2 max-w-sm mx-auto">
            <div className="text-center">
              <span className="inline-block w-3 h-3 rounded-full bg-[#E6C76B] shadow-[0_0_12px_#E6C76B]" />
              <div className="mt-1 text-xs font-semibold tracking-wide">
                {CONFIG.familiesOrigin[0] || 'Trichy'}
              </div>
            </div>
            <div className="flex-1 h-[2px] bg-gradient-to-r from-[#E6C76B] via-[#FFF6D6] to-[#E6C76B] relative">
              <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-[#7A1833] border-2 border-[#E6C76B] flex items-center justify-center text-[10px]">
                ♥
              </span>
            </div>
            <div className="text-center">
              <span className="inline-block w-3 h-3 rounded-full bg-[#E6C76B] shadow-[0_0_12px_#E6C76B]" />
              <div className="mt-1 text-xs font-semibold tracking-wide">
                {CONFIG.familiesOrigin[1] || 'Bangalore'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Little Extras (strictly renders only non-empty real config items + post-wedding feedback) */}
      <ExtrasSection onNavigate={onNavigate} guestName={guestName} />

      {/* Quiet Footer with Replay Opening & 3-tap Builder Credit */}
      <footer className="bg-[#1A0C10] text-[#FAF3E3]/80 px-4 pt-8 pb-12 text-center border-t border-[#D4AF37]/25">
        <button
          type="button"
          onClick={() => {
            haptic(10);
            onReplayOpening?.();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E6C76B]/35 text-xs text-[#FBE9B2] hover:bg-white/10 transition min-h-[44px]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t('opening.replayOpening')}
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
