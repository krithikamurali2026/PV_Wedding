import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Gift, ImageDown, Sparkles, RotateCcw } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { getThamboolamGifts } from './thamboolamItems.js';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';

/**
 * Authentic, woven Kanjeevaram silk drape palettes mapped across EVERY
 * portal colour theme (`maroon`, `emerald`, `gold`, `rose`, `indigo`)
 * AND tailored gracefully for Girl vs Boy!
 */
function resolveSilkWrap(themeAccent = 'maroon', isBoy = false) {
  if (isBoy) {
    switch (themeAccent) {
      case 'emerald':
        return {
          img: '/album/cover-peacock.jpg',
          filter: 'saturate(1.08) brightness(0.92)',
          tint: 'rgba(6, 52, 56, 0.34)',
          borderHex: '#DFB64C',
          pillBg: 'linear-gradient(135deg, #C89B2B 0%, #F2D378 50%, #B8861A 100%)',
          pillInk: '#0A2C2F',
          label: 'Wrapped in Royal Peacock-Emerald Silk',
        };
      case 'gold':
        return {
          img: '/album/cover-kanjeevaram.jpg',
          filter: 'hue-rotate(28deg) saturate(1.22) brightness(0.98)',
          tint: 'rgba(72, 46, 6, 0.38)',
          borderHex: '#F3D274',
          pillBg: 'linear-gradient(135deg, #C69322 0%, #FCE18D 50%, #A87612 100%)',
          pillInk: '#2D1B03',
          label: 'Wrapped in Temple-Gold Angavastram Silk',
        };
      case 'indigo':
        return {
          img: '/album/cover-peacock.jpg',
          filter: 'hue-rotate(48deg) saturate(1.25) brightness(0.88)',
          tint: 'rgba(12, 26, 68, 0.42)',
          borderHex: '#E8C663',
          pillBg: 'linear-gradient(135deg, #C89B2B 0%, #F5DA82 50%, #B0821A 100%)',
          pillInk: '#0D1C42',
          label: 'Wrapped in Mysore-Indigo Zari Silk',
        };
      case 'rose':
        return {
          img: '/album/cover-kanjeevaram.jpg',
          filter: 'hue-rotate(-8deg) saturate(0.96) brightness(0.86)',
          tint: 'rgba(54, 14, 34, 0.42)',
          borderHex: '#ECC196',
          pillBg: 'linear-gradient(135deg, #C89268 0%, #F5D6B8 50%, #AD734A 100%)',
          pillInk: '#2C0D1D',
          label: 'Wrapped in Royal Plum-Zari Silk',
        };
      default:
        // Boy maroon -> dignified dark teal-bronze / burgundy angavastram silk
        return {
          img: '/album/cover-peacock.jpg',
          filter: 'saturate(1.06) brightness(0.9)',
          tint: 'rgba(8, 48, 52, 0.32)',
          borderHex: '#E2BA52',
          pillBg: 'linear-gradient(135deg, #C89B2B 0%, #F4D880 50%, #B4831A 100%)',
          pillInk: '#092B2E',
          label: 'Wrapped in Emerald-Zari Angavastram Silk',
        };
    }
  }

  // GIRL Kanjeevaram silk drapes tuned to each portal theme
  switch (themeAccent) {
    case 'emerald':
      return {
        img: '/album/cover-peacock.jpg',
        filter: 'saturate(1.18) brightness(0.98)',
        tint: 'rgba(6, 56, 58, 0.28)',
        borderHex: '#E8C563',
        pillBg: 'linear-gradient(135deg, #C89B2B 0%, #F6DC88 50%, #BA8A1C 100%)',
        pillInk: '#083236',
        label: 'Wrapped in Mayura Emerald Kanjeevaram',
      };
    case 'gold':
      return {
        img: '/album/cover-kanjeevaram.jpg',
        filter: 'hue-rotate(24deg) saturate(1.3) brightness(1.06)',
        tint: 'rgba(82, 50, 6, 0.3)',
        borderHex: '#FCE292',
        pillBg: 'linear-gradient(135deg, #D19B22 0%, #FFE89E 50%, #B07C12 100%)',
        pillInk: '#3A2204',
        label: 'Wrapped in Golden Tissue Kanjeevaram',
      };
    case 'rose':
      return {
        img: '/album/cover-kanjeevaram.jpg',
        filter: 'hue-rotate(-14deg) saturate(1.24) brightness(1.08)',
        tint: 'rgba(92, 22, 54, 0.3)',
        borderHex: '#F3CBB2',
        pillBg: 'linear-gradient(135deg, #C9916B 0%, #F9DECB 50%, #B27650 100%)',
        pillInk: '#3F1126',
        label: 'Wrapped in Rani-Rose Lotus Kanjeevaram',
      };
    case 'indigo':
      return {
        img: '/album/cover-peacock.jpg',
        filter: 'hue-rotate(56deg) saturate(1.28) brightness(0.94)',
        tint: 'rgba(18, 30, 82, 0.38)',
        borderHex: '#F2D273',
        pillBg: 'linear-gradient(135deg, #C99A28 0%, #FCE28E 50%, #B08016 100%)',
        pillInk: '#0F1E42',
        label: 'Wrapped in Srirangam Indigo Kanjeevaram',
      };
    default:
      return {
        img: '/album/cover-kanjeevaram.jpg',
        filter: 'saturate(1.12) brightness(0.98)',
        tint: 'rgba(62, 10, 24, 0.28)',
        borderHex: '#E9C45A',
        pillBg: 'linear-gradient(135deg, #C89B2B 0%, #F5DA82 50%, #B8861A 100%)',
        pillInk: '#2E0914',
        label: 'Wrapped in Crimson Zari Kanjeevaram',
      };
  }
}

function GiftGlyph({ gift }) {
  if (gift.id === 'bangles') {
    return (
      <span className="inline-flex items-center -space-x-2" aria-hidden="true">
        <span className="w-5 h-5 rounded-full border-[2.5px] border-[#0E7A56] bg-white/80" />
        <span className="w-5 h-5 rounded-full border-[2.5px] border-[#A81734] bg-white/70" />
        <span className="w-5 h-5 rounded-full border-[2.5px] border-[#C7921C] bg-white/70" />
      </span>
    );
  }
  if (gift.id === 'vellikaasu') {
    return (
      <span
        className="w-7 h-7 rounded-full inline-flex items-center justify-center border-2 border-[#9AA3B2] shadow-inner text-[11px] font-bold text-[#2B3744]"
        style={{ background: 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #DCE2EA 58%, #A2ACB9 100%)' }}
        aria-hidden="true"
      >
        ✦
      </span>
    );
  }
  if (gift.id === 'angavastram') {
    return (
      <span
        className="w-7 h-7 rounded-lg inline-flex items-center justify-center border-2 border-[#D4AF37] shadow-sm"
        style={{ background: 'linear-gradient(135deg, #15595E 0%, #0E3B3F 100%)' }}
        aria-hidden="true"
      >
        <span className="w-3.5 h-3.5 rounded-[2px] border border-[#FCE69E]/90" />
      </span>
    );
  }
  return (
    <span className="text-2xl leading-none block" aria-hidden="true">
      {gift.icon}
    </span>
  );
}

export function ThamboolamTray({
  guestName = 'Dear Guest',
  gender = 'girl',
  onChangeGender,
  dateLabel = '',
  openedIds = [],
  onOpenGift,
  onResetToday,
  onDownloadAll,
  downloadingAll = false,
}) {
  const { t } = useI18n();
  const isBoy = gender === 'boy';
  const gifts = getThamboolamGifts(isBoy ? 'boy' : 'girl');
  const activeOpenedCount = gifts.filter((g) => openedIds.includes(g.id)).length;
  const [unwrapped, setUnwrapped] = useState(activeOpenedCount > 0);
  const [portalTheme, setPortalTheme] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.dataset.portalTheme || 'maroon' : 'maroon'
  );

  // React immediately whenever the user switches the portal colour theme!
  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return undefined;
    const sync = () => setPortalTheme(document.documentElement.dataset.portalTheme || 'maroon');
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-portal-theme'] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    setUnwrapped(activeOpenedCount > 0);
  }, [dateLabel]);

  const silk = resolveSilkWrap(portalTheme, isBoy);

  const handleUnwrap = () => {
    haptic(22);
    sound.playSilk?.();
    setTimeout(() => sound.playBell?.(), 180);
    setUnwrapped(true);
  };

  return (
    <div className="space-y-5">
      {/* Girl / Boy Thamboolam selector chip */}
      {onChangeGender && (
        <div className="flex flex-col items-center gap-1.5">
          <div className="inline-flex items-center p-1 rounded-full bg-[#EDE1CA] border border-[#D4AF37]/55 shadow-sm">
            {[
              { id: 'girl', label: 'Girl · Bangles & Mallipoo' },
              { id: 'boy', label: 'Boy · Velli Kasu & Silk' },
            ].map((opt) => {
              const active = (isBoy ? 'boy' : 'girl') === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    haptic(10);
                    sound.playChime?.(opt.id === 'boy' ? 0.96 : 1.12);
                    onChangeGender(opt.id);
                  }}
                  className="px-3.5 py-1.5 rounded-full text-[11px] font-bold transition"
                  style={
                    active
                      ? {
                          backgroundColor: opt.id === 'boy' ? '#15595E' : '#7A1833',
                          color: '#FFF8EB',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                        }
                      : { color: '#5A392C' }
                  }
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[#7A5B4B]">
            {isBoy
              ? 'Curated with Chandanam, Velli Kasu & Angavastram Silk Frame'
              : 'Curated with Manjal-Kumkum, Mallipoo & Glass Bangles'}
          </p>
        </div>
      )}

      {/* Distinct Real Studio Photo: Boy (Velli Kasu on Emerald Silk) vs Girl (Brass Thattu & Bangles) */}
      <div
        className="relative rounded-3xl overflow-hidden border-2 shadow-2xl bg-[#EFE4D0]"
        style={{ borderColor: silk.borderHex }}
      >
        <div className="relative w-full aspect-[4/3] overflow-hidden">
          <img
            src={isBoy ? '/thamboolam/velli-kasu.jpg' : '/thamboolam/thattu.jpg'}
            alt={
              isBoy
                ? 'Engraved silver Velli Kasu coin resting on deep emerald Kanjeevaram zari silk with turmeric, kumkum, and fresh jasmine buds'
                : 'Traditional engraved brass Thamboolam thattu lined with fresh banana leaf, coconut, betel leaves, bananas, turmeric, kumkum, jasmine, glass bangles, and sealed letter'
            }
            className="w-full h-full object-cover object-center transition-all duration-500"
          />

          {/* Subtle warm brass inner hairline vignette once unwrapped */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ boxShadow: 'inset 0 0 42px rgba(20,10,6,0.28)' }}
          />

          {/* Subtle corner plate badge so Boy vs Girl presentation feels curated */}
          {unwrapped && (
            <div className="pointer-events-none absolute bottom-3 inset-x-0 flex justify-center px-3">
              <span
                className="px-3 py-1 rounded-full text-[10.5px] font-semibold tracking-wide text-[#FFF9EC] backdrop-blur-md border border-[#FCE69E]/60 shadow-lg"
                style={{ backgroundColor: 'rgba(22,12,10,0.62)' }}
              >
                {isBoy ? '✦ Velli Kasu · Chandanam & Zari Silk' : '✦ Brass Thattu · Mallipoo & Glass Bangles'}
              </span>
            </div>
          )}
        </div>

        {/* Aesthetic Dual-Curtain REAL Woven Kanjeevaram Silk Wrap! */}
        <AnimatePresence>
          {!unwrapped && (
            <motion.button
              type="button"
              onClick={handleUnwrap}
              aria-label={t('takeHome.tapToUnwrap')}
              className="absolute inset-0 w-full h-full text-center overflow-hidden cursor-pointer focus:outline-none"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.35, delay: 0.62 } }}
            >
              {/* LEFT silk pallu fold parting gracefully left */}
              <motion.div
                aria-hidden="true"
                initial={{ x: '0%', scaleX: 1 }}
                exit={{
                  x: '-104%',
                  scaleX: 0.9,
                  transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
                }}
                className="absolute inset-y-0 left-0 w-1/2 overflow-hidden shadow-[6px_0_24px_rgba(0,0,0,0.48)]"
                style={{ transformOrigin: 'left center' }}
              >
                <div
                  className="absolute inset-y-0 left-0 w-[200%]"
                  style={{
                    backgroundImage: `url(${silk.img})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center center',
                    filter: silk.filter,
                  }}
                />
                <div className="absolute inset-0" style={{ backgroundColor: silk.tint }} />
                {/* Soft fold sheen running toward center seam */}
                <div
                  className="absolute inset-y-0 right-0 w-10"
                  style={{
                    background: 'linear-gradient(90deg, transparent 0%, rgba(255,240,200,0.12) 55%, rgba(0,0,0,0.34) 100%)',
                  }}
                />
              </motion.div>

              {/* RIGHT silk pallu fold parting gracefully right */}
              <motion.div
                aria-hidden="true"
                initial={{ x: '0%', scaleX: 1 }}
                exit={{
                  x: '104%',
                  scaleX: 0.9,
                  transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
                }}
                className="absolute inset-y-0 right-0 w-1/2 overflow-hidden shadow-[-6px_0_24px_rgba(0,0,0,0.48)]"
                style={{ transformOrigin: 'right center' }}
              >
                <div
                  className="absolute inset-y-0 -left-full w-[200%]"
                  style={{
                    backgroundImage: `url(${silk.img})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center center',
                    filter: silk.filter,
                  }}
                />
                <div className="absolute inset-0" style={{ backgroundColor: silk.tint }} />
                <div
                  className="absolute inset-y-0 left-0 w-10"
                  style={{
                    background: 'linear-gradient(270deg, transparent 0%, rgba(255,240,200,0.12) 55%, rgba(0,0,0,0.34) 100%)',
                  }}
                />
              </motion.div>

              {/* Delicate horizontal silk sash ribbon + center clasp medallion */}
              <motion.div
                initial={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.08, transition: { duration: 0.32, ease: 'easeOut' } }}
                className="relative z-10 h-full w-full flex flex-col items-center justify-center px-6 py-8"
              >
                {/* Horizontal antique-gold silk ribbon line behind medallion */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] opacity-55"
                  style={{ background: `linear-gradient(90deg, transparent, ${silk.borderHex}, transparent)` }}
                />

                {/* Soft dark silk plaque so typography is crystal-clear over woven gold zari */}
                <div
                  className="relative rounded-2xl px-6 py-5 sm:px-8 sm:py-6 flex flex-col items-center border shadow-[0_14px_38px_rgba(0,0,0,0.52)] backdrop-blur-[3px]"
                  style={{
                    backgroundColor: 'rgba(20, 8, 12, 0.56)',
                    borderColor: `${silk.borderHex}99`,
                    maxWidth: '88%',
                  }}
                >
                  <span
                    className="inline-flex items-center gap-1.5 text-[10.5px] sm:text-[11px] uppercase tracking-[0.24em] font-semibold"
                    style={{ color: silk.borderHex }}
                  >
                    <Sparkles className="w-3 h-3" />
                    வாழ்க வளமுடன்
                    <Sparkles className="w-3 h-3" />
                  </span>
                  <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#FFF9EC] leading-tight drop-shadow">
                    {guestName || 'Dear Guest'}
                  </h2>
                  <p className="mt-1.5 text-[11.5px] sm:text-xs font-medium leading-snug" style={{ color: '#FBECC4' }}>
                    {silk.label}
                  </p>
                  <div
                    className="mt-4 px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm whitespace-nowrap shadow-xl inline-flex items-center gap-2 border border-[#FFF5CC]/80 transition-transform hover:scale-[1.03]"
                    style={{ background: silk.pillBg, color: silk.pillInk }}
                  >
                    <Gift className="w-4 h-4 shrink-0" />
                    Tap to Unwrap
                  </div>
                </div>
              </motion.div>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Progress Counter + Fresh Daily Event Indicator */}
      <div className="flex items-center justify-between px-1 gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#7A1833]">
          {t('takeHome.progress', { count: activeOpenedCount })}
        </span>
        {dateLabel && (
          <span className="text-[11px] font-medium text-[#5A392C] px-2.5 py-0.5 rounded-full bg-white border border-[#D4AF37]/40">
            {dateLabel}
          </span>
        )}
      </div>
      {activeOpenedCount === gifts.length && onResetToday && (
        <div className="flex items-center justify-between px-3 py-2 rounded-2xl bg-[#15595E]/10 border border-[#15595E]/30">
          <span className="text-xs font-bold text-[#15595E]">{t('takeHome.completeTitle')}</span>
          <button
            type="button"
            onClick={() => {
              setUnwrapped(false);
              onResetToday();
            }}
            className="text-xs font-semibold text-[#7A1833] inline-flex items-center gap-1 underline"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Wrap fresh again
          </button>
        </div>
      )}

      {/* 6 Interactive Gifts Grid */}
      <div className="grid grid-cols-2 gap-3">
        {gifts.map((gift) => {
          const isOpen = openedIds.includes(gift.id);
          return (
            <button
              key={gift.id}
              type="button"
              onClick={() => {
                if (!unwrapped) handleUnwrap();
                haptic(12);
                if (gift.id === 'bangles') sound.playBangleChime?.('emerald');
                else if (gift.id === 'vellikaasu') sound.playCoinChime?.();
                else sound.playChime?.(isOpen ? 1.0 : 1.15);
                onOpenGift?.(gift.id);
              }}
              className={`relative rounded-2xl p-3.5 text-left border-2 transition active:scale-[0.97] flex flex-col justify-between min-h-[146px] ${
                isOpen
                  ? 'bg-white border-[#D4AF37] shadow-md'
                  : 'bg-[#FFFBF2] border-[#D4AF37]/42 hover:border-[#7A1833]/65 shadow-sm'
              }`}
            >
              {isOpen && (
                <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[#D4AF37] text-[#1A0D10] flex items-center justify-center shadow-sm">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
              )}
              <div>
                <div className="h-7 flex items-center pr-6">
                  <GiftGlyph gift={gift} />
                </div>
                <div className="mt-2 font-serif text-[16px] font-bold text-[#3D0D1A] leading-tight">
                  {gift.title}
                </div>
                <div className="text-[11px] font-tamil text-[#9E6B13] font-semibold mt-0.5">
                  {gift.tamilLabel}
                </div>
                <p className="mt-1.5 text-[11px] font-medium text-[#15595E] leading-snug">
                  {gift.meaning}
                </p>
              </div>
              <div className="mt-2 text-[10.5px] font-semibold text-[#7A1833]">
                {gift.sub}
              </div>
            </button>
          );
        })}
      </div>

      {/* Save Full Thamboolam Collage */}
      {onDownloadAll && (
        <div className="pt-1">
          <button
            type="button"
            onClick={onDownloadAll}
            disabled={downloadingAll}
            className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#5D0B22] via-[#7A1833] to-[#5D0B22] text-[#FCE69E] font-serif text-base font-bold shadow-lg border border-[#D4AF37]/70 inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <ImageDown className="w-4 h-4" />
            {downloadingAll ? 'Preparing your thamboolam…' : t('takeHome.downloadAll')}
          </button>
        </div>
      )}
    </div>
  );
}
