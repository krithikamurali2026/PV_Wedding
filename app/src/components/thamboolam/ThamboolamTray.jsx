import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Gift, ImageDown, Sparkles, RotateCcw } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { getThamboolamGifts } from './thamboolamItems.js';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';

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

  useEffect(() => {
    setUnwrapped(activeOpenedCount > 0);
  }, [dateLabel]);

  const handleUnwrap = () => {
    haptic(20);
    sound.playSilk?.();
    sound.playBell?.();
    setUnwrapped(true);
  };

  return (
    <div className="space-y-5">
      {/* Subtle Girl / Boy Thamboolam selector chip */}
      {onChangeGender && (
        <div className="flex flex-col items-center gap-1.5">
          <div className="inline-flex items-center p-1 rounded-full bg-[#EDE1CA] border border-[#D4AF37]/50 shadow-sm">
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

      {/* Traditional Engraved Brass Thattu wrapped in Kanjeevaram Silk Cloth */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-[#D4AF37]/80 shadow-2xl bg-[#EFE4D0]">
        <img
          src="/thamboolam/thattu.jpg"
          alt={
            isBoy
              ? 'Traditional engraved brass Thamboolam thattu lined with banana leaf, coconut, betel leaves, chandanam, kumkum, silver coin blessing, silk frame, and sealed letter'
              : 'Traditional engraved brass Thamboolam thattu lined with fresh banana leaf, coconut, betel leaves, bananas, turmeric, kumkum, jasmine, bangles, and sealed letter'
          }
          className="w-full aspect-[4/3] object-cover"
        />

        {/* Folded Kanjeevaram Silk Cloth Wrap Overlay */}
        <AnimatePresence>
          {!unwrapped && (
            <motion.button
              type="button"
              onClick={handleUnwrap}
              initial={{ opacity: 1, y: 0 }}
              exit={{
                y: '-112%',
                opacity: 0,
                rotateX: 18,
                transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
              }}
              className="absolute inset-0 w-full h-full flex flex-col items-center justify-center p-6 text-center overflow-hidden"
              style={{
                background: isBoy
                  ? 'radial-gradient(circle at 50% 45%, #175C61 0%, #0E3B3F 58%, #071F21 100%)'
                  : 'radial-gradient(circle at 50% 45%, #841838 0%, #590E25 58%, #340715 100%)',
              }}
            >
              {/* Woven golden kolam pattern on silk cloth */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.16]"
                style={{
                  backgroundImage: "url('/opening/parts/kolam-diamond-gold.webp')",
                  backgroundSize: '140px 140px',
                  backgroundRepeat: 'repeat',
                }}
              />
              {/* Wide horizontal woven Kanjeevaram gold zari temple borders (top & bottom) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-5"
                style={{
                  background:
                    'repeating-linear-gradient(90deg, #C69529 0px, #F4DA84 12px, #8E6210 24px)',
                  boxShadow: '0 3px 10px rgba(0,0,0,0.45)',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 inset-x-0 h-5"
                style={{
                  background:
                    'repeating-linear-gradient(90deg, #C69529 0px, #F4DA84 12px, #8E6210 24px)',
                  boxShadow: '0 -3px 10px rgba(0,0,0,0.45)',
                }}
              />
              {/* Crossed silk ribbon fold lines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-[#E6C76B]/35"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[3px] bg-[#E6C76B]/35"
              />

              <div className="relative z-10 flex flex-col items-center">
                <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.26em] text-[#FCE69E] font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  வாழ்க வளமுடன்
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
                <h2 className="mt-2 font-serif text-3xl font-bold text-[#FFF9EC] drop-shadow">
                  {guestName || 'Dear Guest'}
                </h2>
                <p className="mt-1 text-xs text-[#FBE9B2]/90 max-w-xs">
                  {isBoy
                    ? 'Wrapped in royal emerald silk cloth with your auspicious thamboolam'
                    : 'Wrapped in traditional Kanjeevaram silk cloth for you'}
                </p>
                <div className="mt-5 px-6 py-3 rounded-full bg-gradient-to-r from-[#C89B2B] via-[#F0D175] to-[#C89B2B] text-[#1E0C10] font-bold text-sm shadow-xl flex items-center gap-2 border border-[#FFF3C4]">
                  <Gift className="w-4 h-4" />
                  {t('takeHome.tapToUnwrap')}
                </div>
              </div>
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

      {/* 6 Interactive Gifts Grid — now showing BOTH what it is AND its auspicious meaning! */}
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
                <h3 className="mt-2 font-serif text-[16px] font-bold text-[#3D0D1A] leading-tight">
                  {gift.title}
                </h3>
                <p className="text-[10px] font-tamil font-semibold text-[#9E6B13] mt-0.5 leading-snug">
                  {gift.tamilLabel}
                </p>
                <p className="text-[11px] text-[#6B4A3A] mt-0.5 leading-snug">
                  {gift.sub}
                </p>
              </div>

              <p
                className="mt-2 pt-1.5 border-t text-[10px] font-semibold leading-snug"
                style={{
                  borderColor: 'rgba(212, 175, 55, 0.28)',
                  color: isBoy ? '#15595E' : '#7A1833',
                }}
              >
                {gift.meaning}
              </p>
            </button>
          );
        })}
      </div>

      {/* Complete Celebration & Single Keepsake Collage Image Download (NO .zip!) */}
      <button
        type="button"
        onClick={onDownloadAll}
        disabled={downloadingAll}
        className="w-full min-h-[54px] rounded-full bg-gradient-to-r from-[#15595E] to-[#112A22] text-[#FAF3E3] font-semibold text-sm border border-[#E6C76B]/55 shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
      >
        <ImageDown className="w-4 h-4 text-[#E6C76B]" />
        {downloadingAll ? 'Creating your thamboolam card…' : 'Save Full Thamboolam Card (Image)'}
      </button>
    </div>
  );
}
