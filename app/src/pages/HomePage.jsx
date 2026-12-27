import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Images, MessageSquareHeart, Gift, PlayCircle, RotateCcw, UploadCloud, ChevronLeft, ChevronRight } from 'lucide-react';
import { CONFIG } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { fetchPublicPhotos, IS_LIVE_BACKEND } from '../utils/api.js';
import { MandapamScene } from '../components/mandapam/MandapamScene.jsx';
import { SikkuKolam } from '../components/art/SikkuKolam.jsx';
import { OonjalSwayVignette } from '../components/rituals/RitualVignettes.jsx';
import { LiveCountdown } from '../components/ui/LiveCountdown.jsx';
import { AmbientPetalShower } from '../components/ui/AmbientPetalShower.jsx';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

const HERO_COUPLE_SLIDES = [
  { src: CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg', alt: `${CONFIG.brideName} and ${CONFIG.groomName} in traditional Tamil wedding attire`, pos: 'object-top', fit: 'object-cover' },
  { src: '/couple/story-8.webp', alt: `${CONFIG.brideName} and ${CONFIG.groomName} in teal silk saree and maroon kurta`, pos: 'object-top', fit: 'object-cover' },
  { src: '/couple/story-6.webp', alt: `${CONFIG.brideName} and ${CONFIG.groomName} in golden yellow silk saree and maroon kurta`, pos: 'object-top', fit: 'object-cover' },
  { src: '/couple/story-2.webp', alt: `${CONFIG.brideName} and ${CONFIG.groomName} with a sleeping orange cat`, pos: 'object-top', fit: 'object-cover' },
  { src: '/couple/story-1.webp', alt: `${CONFIG.brideName} and ${CONFIG.groomName} monochrome photobooth strip`, pos: 'object-center', fit: 'object-contain bg-[#FAF4E8]' },
  { src: '/couple/story-4.webp', alt: `${CONFIG.brideName} and ${CONFIG.groomName} playful elevator moment`, pos: 'object-top', fit: 'object-cover' },
  { src: '/couple/story-3.webp', alt: `${CONFIG.brideName} and ${CONFIG.groomName} cute cafe selfie`, pos: 'object-top', fit: 'object-cover' },
  { src: '/couple/story-7.webp', alt: `${CONFIG.brideName} and ${CONFIG.groomName} sunny cafe date`, pos: 'object-top', fit: 'object-cover' },
];

export function HomePage({ onNavigate, onReplayOpening, guestName = '' }) {
  const { t, formattedDate } = useI18n();
  const [eggTaps, setEggTaps] = useState(0);
  const [showEgg, setShowEgg] = useState(false);

  // Hero animated couple portrait slideshow
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  useEffect(() => {
    HERO_COUPLE_SLIDES.forEach((s) => {
      const img = new Image();
      img.src = s.src;
    });
  }, []);

  useEffect(() => {
    if (heroPaused) return;
    const id = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_COUPLE_SLIDES.length);
    }, 3400);
    return () => clearInterval(id);
  }, [heroPaused, heroIdx]);

  // Guest-uploaded photos slideshow (ONLY displays real photos people uploaded!)
  const [uploadedPhotos, setUploadedPhotos] = useState([]);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (!IS_LIVE_BACKEND) return;
    fetchPublicPhotos()
      .then((list) => {
        if (Array.isArray(list)) {
          const onlyImages = list.filter((p) => !(p.mimeType || '').startsWith('video/'));
          setUploadedPhotos(onlyImages);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (uploadedPhotos.length < 2) return;
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % uploadedPhotos.length);
    }, 4200);
    return () => clearInterval(id);
  }, [uploadedPhotos.length]);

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
    { id: 'rsvp', num: '1', icon: Users, title: 'Are You Coming?', desc: 'Confirm attendance & view our visual guest wall', bg: 'linear-gradient(135deg, #15595E 0%, #0E2F2C 100%)' },
    { id: 'album', num: '2', icon: Images, title: 'Share Photos', desc: 'Upload candid photos & videos to our album', bg: 'linear-gradient(135deg, #7A1833 0%, #4E0C1E 100%)' },
    { id: 'wishes', num: '3', icon: MessageSquareHeart, title: 'Wishes Board', desc: 'Pin a blessing note for Padhu & Venkat', bg: 'linear-gradient(135deg, #9E6B13 0%, #634007 100%)' },
    { id: 'takehome', num: '4', icon: Gift, title: 'Thamboolam', desc: 'Open our digital silk-wrapped thamboolam', bg: 'linear-gradient(135deg, #4B2D59 0%, #2A1634 100%)' },
    { id: 'video', num: '5', icon: PlayCircle, title: 'Invitation', desc: 'View our wedding invitation video for reference', bg: 'linear-gradient(135deg, #5D1E32 0%, #300D18 100%)' },
  ];

  const activePhoto = uploadedPhotos[slideIdx % Math.max(1, uploadedPhotos.length)];

  return (
    <div className="pb-24 bg-[#FAF4E8]">
      {/* HERO: Compact, well-aligned Mandapam Dawn Scene with ALWAYS-ON realistic petal shower */}
      <MandapamScene variant="home" scrimOpacity={0.38} className="relative flex flex-col justify-between pt-6 pb-8 px-4 overflow-hidden">
        <AmbientPetalShower count={26} />

        <div className="relative z-10 max-w-3xl mx-auto w-full flex flex-col items-center text-center">
          <h1
            className="font-serif text-3xl sm:text-5xl font-bold text-[#FFF9EC] leading-tight"
            style={{ textShadow: '0 3px 18px rgba(18, 5, 9, 0.92), 0 1px 4px rgba(18, 5, 9, 0.88)' }}
          >
            Welcome to {CONFIG.brideName} &amp; {CONFIG.groomName}&apos;s Wedding Portal
          </h1>

          <p
            className="mt-1.5 font-serif italic text-xl sm:text-2xl font-semibold text-[#FCE29B]"
            style={{ textShadow: '0 2px 12px rgba(18, 5, 9, 0.92)' }}
          >
            {CONFIG.brideName} &amp; {CONFIG.groomName} Kalyana Vaibhogam
          </p>

          <p
            className="mt-1 text-sm font-semibold text-[#FFF6E5] tracking-wide"
            style={{ textShadow: '0 2px 10px rgba(18, 5, 9, 0.92)' }}
          >
            {formattedDate}
          </p>

          {/* Aligned 4-Column Live Countdown */}
          <LiveCountdown className="mt-5 w-full max-w-md" />

          {/* Living Animated Couple Portrait Arch Slideshow */}
          <div
            className="relative mt-6 flex flex-col items-center"
            onMouseEnter={() => setHeroPaused(true)}
            onMouseLeave={() => setHeroPaused(false)}
          >
            <motion.div
              className="relative z-10 w-[216px] sm:w-[244px] aspect-[3/4] rounded-t-[130px] rounded-b-3xl overflow-hidden border-[3px] border-[#E6C76B]/95 shadow-[0_16px_44px_rgba(18,6,8,0.68)] bg-[#FAF4E8] cursor-pointer select-none"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
              onClick={() => {
                haptic(8);
                setHeroIdx((prev) => (prev + 1) % HERO_COUPLE_SLIDES.length);
              }}
              role="button"
              tabIndex={0}
              aria-label={`Next portrait (${heroIdx + 1} of ${HERO_COUPLE_SLIDES.length})`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setHeroIdx((prev) => (prev + 1) % HERO_COUPLE_SLIDES.length);
                }
              }}
            >
              <AnimatePresence mode="sync" initial={false}>
                <motion.img
                  key={HERO_COUPLE_SLIDES[heroIdx].src}
                  src={HERO_COUPLE_SLIDES[heroIdx].src}
                  onError={(e) => {
                    e.currentTarget.src = '/couple/couple-final.jpg';
                  }}
                  alt={HERO_COUPLE_SLIDES[heroIdx].alt}
                  initial={{ opacity: 0, scale: HERO_COUPLE_SLIDES[heroIdx].fit.includes('contain') ? 0.96 : 1.0, y: 0 }}
                  animate={{
                    opacity: 1,
                    scale: HERO_COUPLE_SLIDES[heroIdx].fit.includes('contain') ? 1.02 : 1.035,
                    y: HERO_COUPLE_SLIDES[heroIdx].fit.includes('contain') ? -3 : 0,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    opacity: { duration: 0.7, ease: 'easeInOut' },
                    scale: { duration: 4.0, ease: 'easeOut' },
                    y: { duration: 4.0, ease: 'easeInOut' },
                  }}
                  className={`absolute inset-0 w-full h-full ${HERO_COUPLE_SLIDES[heroIdx].fit} ${HERO_COUPLE_SLIDES[heroIdx].pos}`}
                />
              </AnimatePresence>
            </motion.div>

            {/* Subtle compact slideshow controls below the arch */}
            <div className="relative z-10 mt-3 flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous couple portrait"
                onClick={() => {
                  haptic(8);
                  setHeroIdx((prev) => (prev - 1 + HERO_COUPLE_SLIDES.length) % HERO_COUPLE_SLIDES.length);
                }}
                className="w-6 h-6 rounded-full flex items-center justify-center text-[#FCE29B] border border-[#E6C76B]/55 transition hover:bg-white/15 active:scale-95"
                style={{ backgroundColor: 'rgba(26, 8, 14, 0.58)' }}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#E6C76B]/35" style={{ backgroundColor: 'rgba(26, 8, 14, 0.48)' }}>
                {HERO_COUPLE_SLIDES.map((s, idx) => {
                  const active = idx === heroIdx;
                  return (
                    <button
                      key={s.src}
                      type="button"
                      aria-label={`Show portrait ${idx + 1}`}
                      onClick={() => {
                        haptic(6);
                        setHeroIdx(idx);
                      }}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        active ? 'w-4 bg-[#FCE29B]' : 'w-1.5 bg-[#FFF6E5]/45 hover:bg-[#FFF6E5]/80'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                aria-label="Next couple portrait"
                onClick={() => {
                  haptic(8);
                  setHeroIdx((prev) => (prev + 1) % HERO_COUPLE_SLIDES.length);
                }}
                className="w-6 h-6 rounded-full flex items-center justify-center text-[#FCE29B] border border-[#E6C76B]/55 transition hover:bg-white/15 active:scale-95"
                style={{ backgroundColor: 'rgba(26, 8, 14, 0.58)' }}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </MandapamScene>

      {/* Graceful Symmetrical Gold Kolam Divider */}
      <div className="bg-[#FAF4E8] pt-5 pb-1 px-4">
        <div className="max-w-md mx-auto">
          <SikkuKolam seed="HomeDivider" variant="border" mode="zari" size={56} stroke="#8A1E36" glow={false} />
        </div>
      </div>

      {/* EXPLORE OUR PORTAL — compact aligned 2-column grid so scrolling stays effortless */}
      <section className="px-4 py-6 max-w-3xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-5 text-center sm:text-left">
          <OonjalSwayVignette size="sm" />
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E6B13] font-semibold">
              Start Here
            </p>
            <h2 className="mt-0.5 font-serif text-3xl font-bold text-[#3D0D1A]">
              Explore Our Portal
            </h2>
            <p className="text-xs text-[#6B4A3A] mt-0.5">
              Everything simple, clear &amp; one tap away
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                className={`text-left rounded-2xl p-4 text-[#FAF3E3] border border-[#E6C76B]/50 shadow-md active:scale-[0.98] transition flex items-center gap-3.5 min-h-[82px] ${
                  i === 4 ? 'sm:col-span-2' : ''
                }`}
                style={{ background: card.bg }}
              >
                <div className="w-11 h-11 rounded-xl bg-white/12 border border-[#E6C76B]/45 flex flex-col items-center justify-center shrink-0">
                  <span className="text-[9px] font-bold text-[#FBE9B2] leading-none">{card.num}</span>
                  <Icon className="w-5 h-5 text-[#FFF8EB] mt-0.5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-serif text-lg font-bold leading-tight text-[#FFF8EB]">{card.title}</h3>
                  <p className="text-xs text-[#FBE9B2]/90 leading-snug mt-0.5">{card.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* GUEST-UPLOADED MEMORIES SLIDESHOW (ONLY images uploaded by guests!) */}
      <section className="px-4 py-4 max-w-3xl mx-auto">
        <div className="rounded-3xl bg-white border-2 border-[#D4AF37]/45 p-4 sm:p-5 shadow-md">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#9E6B13] font-semibold">Live Gallery</p>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#3D0D1A]">Guest Memories Slideshow</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('album')}
              className="shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
              style={{ backgroundColor: '#7A1833', color: '#FFF8EB' }}
            >
              <UploadCloud className="w-3.5 h-3.5" /> Upload
            </button>
          </div>

          {uploadedPhotos.length > 0 && activePhoto ? (
            <div className="relative rounded-2xl overflow-hidden bg-[#1D080E] aspect-[16/10] sm:aspect-[16/9]">
              <img
                src={activePhoto.thumbUrl || activePhoto.url}
                alt={activePhoto.caption || 'Guest uploaded wedding memory'}
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-x-0 bottom-0 p-3 flex items-end justify-between text-[#FFF8EB]"
                style={{ background: 'linear-gradient(180deg, transparent 0%, rgba(20,6,10,0.8) 100%)' }}
              >
                <div className="text-left">
                  <p className="text-xs font-semibold">{activePhoto.name || 'Guest'}</p>
                  {activePhoto.caption && <p className="text-[11px] opacity-90">{activePhoto.caption}</p>}
                </div>
                <span className="text-[10px] font-semibold opacity-85">
                  {slideIdx + 1} / {uploadedPhotos.length}
                </span>
              </div>
              {uploadedPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => setSlideIdx((prev) => (prev - 1 + uploadedPhotos.length) % uploadedPhotos.length)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#FFF8EB]"
                    style={{ backgroundColor: 'rgba(20,6,10,0.58)' }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % uploadedPhotos.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#FFF8EB]"
                    style={{ backgroundColor: 'rgba(20,6,10,0.58)' }}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('album')}
              className="w-full rounded-2xl border-2 border-dashed border-[#D4AF37]/60 bg-[#FAF4E8] p-5 text-center transition hover:border-[#7A1833]"
            >
              <UploadCloud className="w-7 h-7 mx-auto text-[#7A1833] mb-1.5" />
              <p className="font-serif text-lg font-bold text-[#3D0D1A]">No guest photos uploaded yet</p>
              <p className="text-xs text-[#6B4A3A] mt-0.5">
                Tap here to upload your photos — they&apos;ll automatically shine right here in this slideshow!
              </p>
            </button>
          )}
        </div>
      </section>

      {/* Compact Footer with Replay Welcome & Builder Credit */}
      <footer className="mt-4 text-center py-6 px-4 text-[#FAF3E3]" style={{ backgroundColor: '#1E080F' }}>
        <button
          type="button"
          onClick={() => {
            haptic(12);
            onReplayOpening?.();
          }}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#E6C76B]/55 text-xs font-semibold text-[#FBE9B2] hover:bg-white/10 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Replay welcome
        </button>

        <button
          type="button"
          onClick={handleBuilderTap}
          className="block mx-auto mt-3 text-[11px] text-[#FAF3E3]/70 hover:text-[#FBE9B2] transition"
        >
          {t('hero.craftedWithLove')}
        </button>
      </footer>

      <AnimatePresence>
        {showEgg && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-24 inset-x-4 z-50 max-w-sm mx-auto rounded-2xl bg-[#7A1833] text-[#FBE9B2] border border-[#E6C76B] px-5 py-3 text-center text-sm shadow-2xl"
          >
            {t('hero.builderEgg')}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
