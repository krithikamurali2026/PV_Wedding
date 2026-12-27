import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Images, MessageSquareHeart, Gift, PlayCircle, RotateCcw, UploadCloud, ChevronLeft, ChevronRight } from 'lucide-react';
import { CONFIG } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { fetchPublicPhotos, IS_LIVE_BACKEND } from '../utils/api.js';
import { MandapamScene } from '../components/mandapam/MandapamScene.jsx';
import { KuthuvilakkuSVG } from '../components/art/RoyalSVGs.jsx';
import { OonjalSwayVignette } from '../components/rituals/RitualVignettes.jsx';
import { LiveCountdown } from '../components/ui/LiveCountdown.jsx';
import { AmbientPetalShower } from '../components/ui/AmbientPetalShower.jsx';
import { InfoTip } from '../components/ui/InfoTip.jsx';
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
  const touchStartXRef = useRef(null);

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
    { id: 'rsvp', num: '1', icon: Users, title: 'Are You Coming?', desc: 'Confirm attendance & view our visual guest wall', bg: 'linear-gradient(135deg, #0F6A73 0%, #0A3E44 100%)' },
    { id: 'album', num: '2', icon: Images, title: 'Share Photos', desc: 'Upload candid photos & videos to our album', bg: 'linear-gradient(135deg, #981538 0%, #5D0B22 100%)' },
    { id: 'wishes', num: '3', icon: MessageSquareHeart, title: 'Wishes Board', desc: 'Share a text, voice, or video blessing', bg: 'linear-gradient(135deg, #B97D14 0%, #744B07 100%)' },
    { id: 'takehome', num: '4', icon: Gift, title: 'Special Surprise', desc: 'Unwrap your wedding surprise waiting inside', bg: 'linear-gradient(135deg, #62266D 0%, #3A1342 100%)' },
    { id: 'video', num: '5', icon: PlayCircle, title: 'Invitation', desc: 'View our wedding invitation video for reference', bg: 'linear-gradient(135deg, #7C1E38 0%, #440E1E 100%)' },
  ];

  const activePhoto = uploadedPhotos[slideIdx % Math.max(1, uploadedPhotos.length)];

  return (
    <div className="pb-24 bg-transparent silk-bg-pattern">
      {/* HERO: Full sunlit traditional Tamil temple Mandapam with silk canopy, mango leaves, brass bells, banana trees & kalasams */}
      <MandapamScene variant="home" scrimOpacity={0.32} className="relative flex flex-col justify-between pt-2.5 sm:pt-2.5 pb-5 sm:pb-4 px-4 overflow-hidden min-h-[590px] sm:min-h-[600px]">
        <AmbientPetalShower count={26} />

        <div className="relative z-10 max-w-4xl mx-auto w-full flex flex-col items-center text-center pt-0.5">
          {/* Auspicious Tamil wedding blessing badge */}
          <span
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[10.5px] sm:text-[11px] font-semibold tracking-[0.14em] border mb-1 shadow-lg"
            style={{
              backgroundColor: 'rgba(82, 12, 32, 0.78)',
              borderColor: 'rgba(245, 215, 127, 0.78)',
              color: '#FCE8A6',
              backdropFilter: 'blur(6px)',
            }}
          >
            <span aria-hidden="true">✦</span>
            சுப முகூர்த்தம் · {CONFIG.brideName} &amp; {CONFIG.groomName}
            <span aria-hidden="true">✦</span>
          </span>

          <p
            className="font-serif text-[16px] sm:text-[20px] font-medium text-[#FFF8E8]/95 tracking-[0.06em] leading-tight"
            style={{ textShadow: '0 2px 14px rgba(48, 6, 18, 0.94), 0 1px 4px rgba(48, 6, 18, 0.92)' }}
          >
            Welcome to the Wedding Portal
          </p>

          {/* Prominent Padmini & Venkat Kalyana Vaibhogam ornamental lockup */}
          <div className="mt-1 flex items-center justify-center gap-2.5 sm:gap-3.5 max-w-4xl">
            <span className="hidden sm:block h-[1px] w-8 md:w-14 bg-gradient-to-r from-transparent to-[#FFE596]/85" aria-hidden="true" />
            <h1
              className="font-serif text-[23px] sm:text-[31px] md:text-[35px] font-bold tracking-[0.02em] text-[#FFE8A3] leading-[1.08]"
              style={{ textShadow: '0 3px 18px rgba(48, 6, 18, 0.96), 0 0 24px rgba(255, 212, 102, 0.35)' }}
            >
              {CONFIG.brideName} &amp; {CONFIG.groomName} Kalyana Vaibhogam
            </h1>
            <span className="hidden sm:block h-[1px] w-8 md:w-14 bg-gradient-to-l from-transparent to-[#FFE596]/85" aria-hidden="true" />
          </div>

          <p
            className="mt-0.5 text-[11.5px] sm:text-[13px] font-sans font-semibold text-[#FFF8E8]/95 tracking-[0.12em] uppercase"
            style={{ textShadow: '0 2px 12px rgba(48, 6, 18, 0.92)' }}
          >
            {formattedDate}
          </p>

          {/* Center Mandapam Stage: Grand Sculpted Couple Portrait Arch flanked by glowing brass Kuthuvilakku lamps */}
          <div
            className="relative mt-2 sm:mt-2 flex flex-col items-center w-full"
            onMouseEnter={() => setHeroPaused(true)}
            onMouseLeave={() => setHeroPaused(false)}
          >
            <div className="relative flex items-end justify-center gap-4 sm:gap-9 md:gap-12">
              {/* Left glowing brass Kuthuvilakku lamp (desktop/tablet) */}
              <div className="hidden sm:flex flex-col items-center mb-2 pointer-events-none select-none drop-shadow-[0_10px_24px_rgba(255,198,82,0.55)]">
                <KuthuvilakkuSVG lit className="w-[74px] md:w-[88px] h-auto" />
              </div>

              {/* Layered Royal Gold Temple Arch Portrait Slideshow */}
              <div className="relative">
                {/* Soft sunlit golden aura behind the arch */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-4 rounded-t-[178px] rounded-b-[40px] opacity-75 blur-2xl"
                  style={{ background: 'radial-gradient(circle, rgba(255,216,112,0.7) 0%, rgba(255,196,86,0.22) 48%, transparent 74%)' }}
                />

                {/* Outer metallic zari gold temple frame + inner kumkum silk bevel */}
                <motion.div
                  className="relative z-10 p-[5px] rounded-t-[164px] rounded-b-[30px] shadow-[0_22px_54px_rgba(44,8,18,0.68)] cursor-pointer select-none"
                  style={{
                    background: 'linear-gradient(155deg, #F8DF8A 0%, #C68D1A 35%, #FCE69C 56%, #9E6810 82%, #F4D473 100%)',
                  }}
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                  onTouchStart={(e) => {
                    touchStartXRef.current = e.touches[0]?.clientX ?? null;
                  }}
                  onTouchEnd={(e) => {
                    if (touchStartXRef.current === null) return;
                    const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartXRef.current;
                    touchStartXRef.current = null;
                    if (Math.abs(dx) > 40) {
                      haptic(8);
                      setHeroIdx((prev) =>
                        dx < 0
                          ? (prev + 1) % HERO_COUPLE_SLIDES.length
                          : (prev - 1 + HERO_COUPLE_SLIDES.length) % HERO_COUPLE_SLIDES.length
                      );
                    }
                  }}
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
                  <div className="p-[2.5px] rounded-t-[158px] rounded-b-[25px] bg-[#6C0F29]">
                    <div className="relative w-[256px] sm:w-[244px] md:w-[248px] aspect-[3/4] rounded-t-[154px] rounded-b-[22px] overflow-hidden bg-[#FFF9EE]">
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
                            scale: HERO_COUPLE_SLIDES[heroIdx].fit.includes('contain') ? 1.02 : 1.04,
                            y: HERO_COUPLE_SLIDES[heroIdx].fit.includes('contain') ? -3 : 0,
                          }}
                          exit={{ opacity: 0 }}
                          transition={{
                            opacity: { duration: 0.72, ease: 'easeInOut' },
                            scale: { duration: 4.0, ease: 'easeOut' },
                            y: { duration: 4.0, ease: 'easeInOut' },
                          }}
                          className={`absolute inset-0 w-full h-full ${HERO_COUPLE_SLIDES[heroIdx].fit} ${HERO_COUPLE_SLIDES[heroIdx].pos}`}
                        />
                      </AnimatePresence>

                      {/* Delicate inner gold top-edge vignette sheen */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-t-[154px] rounded-b-[22px]"
                        style={{ boxShadow: 'inset 0 0 0 1px rgba(240,202,94,0.45), inset 0 -18px 26px -18px rgba(82,12,32,0.28)' }}
                      />
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Right glowing brass Kuthuvilakku lamp (desktop/tablet) */}
              <div className="hidden sm:flex flex-col items-center mb-2 pointer-events-none select-none drop-shadow-[0_10px_24px_rgba(255,198,82,0.55)]">
                <KuthuvilakkuSVG lit className="w-[74px] md:w-[88px] h-auto" />
              </div>
            </div>

            {/* Sleek slideshow controls with subtle counter */}
            <div className="relative z-10 mt-2.5 sm:mt-2 flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous couple portrait"
                onClick={() => {
                  haptic(8);
                  setHeroIdx((prev) => (prev - 1 + HERO_COUPLE_SLIDES.length) % HERO_COUPLE_SLIDES.length);
                }}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#FFE596] border border-[#F0CA5E]/75 transition hover:bg-white/15 active:scale-95"
                style={{ backgroundColor: 'rgba(72, 11, 28, 0.8)' }}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#F0CA5E]/60 shadow" style={{ backgroundColor: 'rgba(72, 11, 28, 0.76)' }}>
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
                        active ? 'w-4 bg-[#FFE596]' : 'w-1.5 bg-[#FFF6E5]/50 hover:bg-[#FFF6E5]/85'
                      }`}
                    />
                  );
                })}
                <span className="ml-1 pl-1.5 border-l border-[#F0CA5E]/35 text-[9.5px] font-semibold tabular-nums text-[#FCEBB9] leading-none">
                  {heroIdx + 1}/{HERO_COUPLE_SLIDES.length}
                </span>
              </div>

              <button
                type="button"
                aria-label="Next couple portrait"
                onClick={() => {
                  haptic(8);
                  setHeroIdx((prev) => (prev + 1) % HERO_COUPLE_SLIDES.length);
                }}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#FFE596] border border-[#F0CA5E]/75 transition hover:bg-white/15 active:scale-95"
                style={{ backgroundColor: 'rgba(72, 11, 28, 0.8)' }}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Compact Kanjeevaram zari countdown plaque nestled cleanly at the base of the mandapam */}
            <LiveCountdown className="relative z-10 mt-2.5 sm:mt-2" />
          </div>
        </div>
      </MandapamScene>

      {/* Rich Woven Kanjeevaram Zari Temple Border Transition */}
      <div className="kanjeevaram-divider w-full" aria-hidden="true" />

      {/* Graceful Symmetrical Real Gold Kolam Divider */}
      <div className="pt-4 pb-1 px-4">
        <div className="max-w-md mx-auto flex items-center justify-center gap-3">
          <span className="h-[1px] flex-1" style={{ background: 'linear-gradient(90deg, transparent, var(--theme-gold-muted))' }} />
          <img src="/opening/parts/kolam-round-gold.webp" alt="" aria-hidden="true" className="w-11 h-11 object-contain opacity-90" />
          <span className="h-[1px] flex-1" style={{ background: 'linear-gradient(90deg, var(--theme-gold-muted), transparent)' }} />
        </div>
      </div>

      {/* EXPLORE OUR PORTAL — compact aligned 2-column grid so scrolling stays effortless */}
      <section className="px-4 py-6 max-w-3xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-5 text-center sm:text-left">
          <OonjalSwayVignette size="sm" />
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] font-semibold" style={{ color: 'var(--theme-gold-muted)' }}>
              Start Here
            </p>
            <div className="mt-0.5 flex items-center justify-center sm:justify-start gap-2">
              <h2 className="font-serif text-3xl font-bold" style={{ color: 'var(--theme-ink)' }}>
                Explore Our Portal
              </h2>
              <InfoTip
                title="How to use this portal"
                text="Tap any card below to confirm attendance, upload wedding photos, leave a blessing, or unwrap your special Thamboolam gift. You can change the site colour anytime using the palette button at the top."
              />
            </div>
            <p className="text-xs mt-0.5" style={{ color: 'var(--theme-subink)' }}>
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
              <p className="text-[10px] uppercase tracking-[0.22em] font-semibold" style={{ color: 'var(--theme-gold-muted)' }}>Live Gallery</p>
              <div className="flex items-center gap-1.5">
                <h2 className="font-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--theme-ink)' }}>Guest Memories Slideshow</h2>
                <InfoTip
                  size="xs"
                  title="Live Slideshow"
                  text="Photos uploaded by family and friends appear here automatically. Tap Upload to add your favourite wedding clicks!"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('album')}
              className="shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shadow"
              style={{ backgroundColor: 'var(--theme-primary)', color: '#FFF8EB' }}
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
      <footer
        className="mt-4 text-center py-6 px-4 text-[#FAF3E3] border-t-2 border-[#E6C76B]/45"
        style={{ background: 'linear-gradient(180deg, #5A0C22 0%, #3D0716 100%)' }}
      >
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
