import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Gift, ImageDown, Sparkles, RotateCcw } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { getThamboolamGifts } from './thamboolamItems.js';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';

/**
 * Instant, zero-lag pre-rendered UV-warped Kanjeevaram silk wraps!
 * ZERO runtime CSS `filter:` recalculation -> silky 60fps unwrap on mobile & desktop.
 */
const SILK_META = {
  boy: {
    emerald: { borderHex: '#DFB64C', pillBg: 'linear-gradient(135deg, #C89B2B 0%, #F2D378 50%, #B8861A 100%)', pillInk: '#0A2C2F', label: 'Wrapped in Royal Peacock-Emerald Silk' },
    gold:    { borderHex: '#F3D274', pillBg: 'linear-gradient(135deg, #C69322 0%, #FCE18D 50%, #A87612 100%)', pillInk: '#2D1B03', label: 'Wrapped in Temple-Gold Angavastram Silk' },
    indigo:  { borderHex: '#E8C663', pillBg: 'linear-gradient(135deg, #C89B2B 0%, #F5DA82 50%, #B0821A 100%)', pillInk: '#0D1C42', label: 'Wrapped in Mysore-Indigo Zari Silk' },
    rose:    { borderHex: '#ECC196', pillBg: 'linear-gradient(135deg, #C89268 0%, #F5D6B8 50%, #AD734A 100%)', pillInk: '#2C0D1D', label: 'Wrapped in Royal Plum-Zari Silk' },
    maroon:  { borderHex: '#E2BA52', pillBg: 'linear-gradient(135deg, #C89B2B 0%, #F4D880 50%, #B4831A 100%)', pillInk: '#2E0914', label: 'Wrapped in Burgundy-Zari Angavastram Silk' },
  },
  girl: {
    emerald: { borderHex: '#E8C563', pillBg: 'linear-gradient(135deg, #C89B2B 0%, #F6DC88 50%, #BA8A1C 100%)', pillInk: '#083236', label: 'Wrapped in Mayura Emerald Kanjeevaram' },
    gold:    { borderHex: '#FCE292', pillBg: 'linear-gradient(135deg, #D19B22 0%, #FFE89E 50%, #B07C12 100%)', pillInk: '#3A2204', label: 'Wrapped in Golden Tissue Kanjeevaram' },
    rose:    { borderHex: '#F3CBB2', pillBg: 'linear-gradient(135deg, #C9916B 0%, #F9DECB 50%, #B27650 100%)', pillInk: '#3F1126', label: 'Wrapped in Rani-Rose Lotus Kanjeevaram' },
    indigo:  { borderHex: '#F2D273', pillBg: 'linear-gradient(135deg, #C99A28 0%, #FCE28E 50%, #B08016 100%)', pillInk: '#0F1E42', label: 'Wrapped in Srirangam Indigo Kanjeevaram' },
    maroon:  { borderHex: '#E9C45A', pillBg: 'linear-gradient(135deg, #C89B2B 0%, #F5DA82 50%, #B8861A 100%)', pillInk: '#2E0914', label: 'Wrapped in Crimson Zari Kanjeevaram' },
  },
};

function resolveSilkWrap(themeAccent = 'maroon', isBoy = false) {
  const safeTheme = ['maroon', 'emerald', 'gold', 'rose', 'indigo'].includes(themeAccent)
    ? themeAccent
    : 'maroon';
  const group = isBoy ? 'boy' : 'girl';
  return {
    img: `/thamboolam/silk-wraps/${group}-${safeTheme}.jpg`,
    ...SILK_META[group][safeTheme],
  };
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
  const [unwrapping, setUnwrapping] = useState(false);
  const [portalTheme, setPortalTheme] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.dataset.portalTheme || 'maroon' : 'maroon'
  );

  // Sync live with portal colour theme selector
  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return undefined;
    const sync = () => setPortalTheme(document.documentElement.dataset.portalTheme || 'maroon');
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-portal-theme'] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    setUnwrapping(false);
    setUnwrapped(activeOpenedCount > 0);
  }, [dateLabel]);

  const silk = resolveSilkWrap(portalTheme, isBoy);
  const plateSrc = isBoy ? '/thamboolam/thattu-boy.jpg' : '/thamboolam/thattu-girl.jpg';

  const handleUnwrap = () => {
    if (unwrapped || unwrapping) return;
    haptic(18);
    // Instant silky rustle & chime (zero lag!)
    sound.playSilk?.();
    setTimeout(() => sound.playChime?.(isBoy ? 1.0 : 1.12), 80);
    setUnwrapping(true);
    setTimeout(() => {
      setUnwrapped(true);
      setUnwrapping(false);
    }, 390);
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
              ? 'Complete plate: Chandanam, Velli Kasu, Angavastram & Sweets'
              : 'Complete plate: Manjal-Kumkum, Mallipoo, Bangles & Sweets'}
          </p>
        </div>
      )}

      {/* Preload both plates & active silk wrap so switching & unwrapping feel instant */}
      <div className="hidden" aria-hidden="true">
        <img src="/thamboolam/thattu-girl.jpg" alt="" />
        <img src="/thamboolam/thattu-boy.jpg" alt="" />
        <img src={silk.img} alt="" />
      </div>

      {/* Complete Filled Brass Thamboolam Plate + Fast 0.42s Draped Silk Unwrap */}
      <div
        className="relative rounded-3xl overflow-hidden border-2 shadow-2xl bg-[#EFE4D0]"
        style={{ borderColor: silk.borderHex, perspective: '1100px' }}
      >
        <div className="relative w-full aspect-[4/3] overflow-hidden">
          <img
            src={plateSrc}
            alt={
              isBoy
                ? 'Complete Boy brass Thamboolam plate lined with banana leaf, coconut, bananas, betel leaves, Chandanam and Kumkum cups, folded emerald zari Angavastram, engraved silver Velli Kasu coin, brass sweet katori with laddu, Mysore Pak and kaju katli, and sealed letter'
                : 'Complete Girl brass Thamboolam plate lined with banana leaf, coconut, bananas, betel leaves, Manjal and Kumkum cups, fresh mallipoo jasmine garland, glass bangles, brass sweet katori with laddu, Mysore Pak and kaju katli, and sealed letter'
            }
            className="w-full h-full object-cover object-center transition-opacity duration-200"
          />

          {/* Subtle golden gleam reveal on unwrap */}
          <AnimatePresence>
            {unwrapped && (
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0.72, scale: 0.85 }}
                animate={{ opacity: 0, scale: 1.2 }}
                transition={{ duration: 0.48, ease: 'easeOut' }}
                className="pointer-events-none absolute inset-0"
                style={{
                  background: 'radial-gradient(circle at 50% 50%, rgba(255,238,176,0.65) 0%, transparent 65%)',
                }}
              />
            )}
          </AnimatePresence>

          {/* Subtle inner vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ boxShadow: 'inset 0 0 38px rgba(20,10,6,0.22)' }}
          />

          {/* Bottom plate contents badge once unwrapped */}
          {unwrapped && (
            <div className="pointer-events-none absolute bottom-2.5 inset-x-0 flex justify-center px-3">
              <span
                className="px-3 py-1 rounded-full text-[10.5px] font-semibold tracking-wide text-[#FFF9EC] backdrop-blur-md border border-[#FCE69E]/65 shadow-lg"
                style={{ backgroundColor: 'rgba(22,12,10,0.68)' }}
              >
                {isBoy
                  ? '✦ Velli Kasu · Angavastram · Chandanam & Sweets'
                  : '✦ Brass Thattu · Mallipoo · Bangles & Sweets'}
              </span>
            </div>
          )}
        </div>

        {/* ULTRA-FAST, 60fps PURE GPU-TRANSFORM DRAPED KANJEEVARAM SILK UNWRAP (360ms)! */}
        {!unwrapped && (
          <button
            type="button"
            onClick={handleUnwrap}
            aria-label="Tap to unwrap your silk-wrapped Thamboolam"
            className="absolute inset-0 w-full h-full text-center overflow-hidden cursor-pointer focus:outline-none"
            style={{ perspective: '1000px' }}
          >
            {/* LEFT pleated silk drape sweeps open immediately (GPU translate3d only!) */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1/2 overflow-hidden shadow-[8px_0_24px_rgba(0,0,0,0.45)]"
              style={{
                transformOrigin: 'left center',
                transform: unwrapping
                  ? 'translate3d(-106%, 0, 0) rotateY(-16deg)'
                  : 'translate3d(0, 0, 0) rotateY(0deg)',
                transition: 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1)',
                willChange: 'transform',
              }}
            >
              <div
                className="absolute inset-y-0 left-0 w-[200%]"
                style={{
                  backgroundImage: `url(${silk.img})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center center',
                }}
              />
              <div
                className="absolute inset-y-0 right-0 w-6"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(0,0,0,0.34))' }}
              />
            </div>

            {/* RIGHT pleated silk drape sweeps open immediately (GPU translate3d only!) */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-1/2 overflow-hidden shadow-[-8px_0_24px_rgba(0,0,0,0.45)]"
              style={{
                transformOrigin: 'right center',
                transform: unwrapping
                  ? 'translate3d(106%, 0, 0) rotateY(16deg)'
                  : 'translate3d(0, 0, 0) rotateY(0deg)',
                transition: 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1)',
                willChange: 'transform',
              }}
            >
              <div
                className="absolute inset-y-0 -left-full w-[200%]"
                style={{
                  backgroundImage: `url(${silk.img})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center center',
                }}
              />
              <div
                className="absolute inset-y-0 left-0 w-6"
                style={{ background: 'linear-gradient(270deg, transparent, rgba(0,0,0,0.34))' }}
              />
            </div>

            {/* Delicate tied gold zari ribbon + compact clasp (fades instantaneously in 160ms!) */}
            <div
              className="relative z-10 h-full w-full flex flex-col items-center justify-center px-5 py-6"
              style={{
                opacity: unwrapping ? 0 : 1,
                transform: unwrapping ? 'scale(1.06)' : 'scale(1)',
                transition: 'opacity 150ms ease-out, transform 180ms ease-out',
                willChange: 'opacity, transform',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[3px] shadow-md"
                style={{
                  background: `linear-gradient(90deg, rgba(168,124,28,0.25) 0%, ${silk.borderHex} 35%, #FFF2BC 50%, ${silk.borderHex} 65%, rgba(168,124,28,0.25) 100%)`,
                }}
              />

              <div
                className="relative rounded-2xl px-5 py-4 sm:px-7 sm:py-5 flex flex-col items-center border shadow-[0_12px_32px_rgba(0,0,0,0.48)]"
                style={{
                  backgroundColor: 'rgba(18, 7, 10, 0.64)',
                  borderColor: `${silk.borderHex}C8`,
                  maxWidth: '84%',
                }}
              >
                <span
                  className="inline-flex items-center gap-1.5 text-[10px] sm:text-[10.5px] uppercase tracking-[0.22em] font-semibold"
                  style={{ color: silk.borderHex }}
                >
                  <Sparkles className="w-3 h-3" />
                  வாழ்க வளமுடன்
                  <Sparkles className="w-3 h-3" />
                </span>
                <h2 className="mt-1 font-serif text-2xl sm:text-[28px] font-bold text-[#FFF9EC] leading-tight drop-shadow">
                  {guestName || 'Dear Guest'}
                </h2>
                <p className="mt-1 text-[11px] sm:text-xs font-medium leading-snug" style={{ color: '#FBECC4' }}>
                  {silk.label}
                </p>
                <div
                  className="mt-3.5 px-5 py-2 rounded-full font-bold text-xs sm:text-sm whitespace-nowrap shadow-xl inline-flex items-center gap-2 border border-[#FFF5CC]/85 transition-transform hover:scale-[1.03] active:scale-[0.97]"
                  style={{ background: silk.pillBg, color: silk.pillInk }}
                >
                  <Gift className="w-4 h-4 shrink-0" />
                  Tap to Unwrap
                </div>
              </div>
            </div>
          </button>
        )}
      </div>

      {/* Progress Counter + Wrap Again toggle */}
      <div className="flex items-center justify-between px-1 gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#7A1833]">
          {activeOpenedCount} of {gifts.length} opened
        </span>
        <div className="flex items-center gap-2">
          {unwrapped && (
            <button
              type="button"
              onClick={() => {
                haptic(10);
                setUnwrapped(false);
              }}
              className="text-[11px] font-semibold text-[#7A1833] inline-flex items-center gap-1 underline"
            >
              <RotateCcw className="w-3 h-3" /> Re-wrap
            </button>
          )}
          {dateLabel && (
            <span className="text-[11px] font-medium text-[#5A392C] px-2.5 py-0.5 rounded-full bg-white border border-[#D4AF37]/40">
              {dateLabel}
            </span>
          )}
        </div>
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

      {/* 7 Interactive Gifts Grid (6 cards in 2×3 + Full-Width Featured Traditional Sweets Banner!) */}
      <div className="grid grid-cols-2 gap-3">
        {gifts.map((gift) => {
          const isOpen = openedIds.includes(gift.id);

          if (gift.featured) {
            return (
              <button
                key={gift.id}
                type="button"
                onClick={() => {
                  if (!unwrapped) handleUnwrap();
                  haptic(12);
                  sound.playChime?.(1.18);
                  onOpenGift?.(gift.id);
                }}
                className={`col-span-2 relative rounded-2xl p-3 text-left border-2 transition active:scale-[0.985] flex items-center gap-3.5 ${
                  isOpen
                    ? 'bg-white border-[#D4AF37] shadow-md'
                    : 'bg-gradient-to-r from-[#FFFBF2] via-[#FFF4DC] to-[#FFFBF2] border-[#D4AF37]/60 hover:border-[#7A1833]/70 shadow-sm'
                }`}
              >
                <img
                  src="/thamboolam/sweet-mysorepak.jpg"
                  alt="Ghee Mysore Pak, Laddu and festive Indian wedding sweets"
                  className="w-20 h-20 rounded-xl object-cover shrink-0 border-2 border-[#D4AF37]/75 shadow"
                />
                <div className="min-w-0 flex-1 pr-6">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9E6B13]">
                      Included in Every Plate
                    </span>
                  </div>
                  <div className="mt-0.5 font-serif text-[18px] font-bold text-[#3D0D1A] leading-tight">
                    {gift.title}
                  </div>
                  <div className="text-[11px] font-tamil text-[#9E6B13] font-semibold">
                    {gift.tamilLabel}
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-[#15595E] leading-snug">
                    {gift.meaning}
                  </p>
                  <div className="mt-1 text-[10.5px] font-semibold text-[#7A1833]">
                    {gift.sub} →
                  </div>
                </div>
                {isOpen && (
                  <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[#D4AF37] text-[#1A0D10] flex items-center justify-center shadow-sm">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          }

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
            {downloadingAll ? 'Preparing your thamboolam…' : 'Save Full Thamboolam Card'}
          </button>
        </div>
      )}
    </div>
  );
}
