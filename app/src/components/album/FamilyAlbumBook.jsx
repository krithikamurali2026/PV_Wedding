import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { useI18n } from '../../i18n/index.jsx';
import { InfoTip } from '../ui/InfoTip.jsx';

const COUPLE_FULL = 'Padmini & Venkatramana';

export function FamilyAlbumBook({ photos = [] }) {
  const { t, formattedDate } = useI18n();
  const [pageIdx, setPageIdx] = useState(0); // 0 = royal embossed cover, 1+ = photo spreads
  const [direction, setDirection] = useState(1);

  const coupleSrc = CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg';

  // Smart alternating spreads (1 hero, 2 paired, 3 collage)
  const spreads = useMemo(() => {
    const out = [];
    for (let i = 0; i < photos.length; ) {
      const rem = photos.length - i;
      const take = rem >= 4 && out.length % 3 === 2 ? 3 : rem >= 2 && out.length % 2 === 1 ? 2 : 1;
      out.push(photos.slice(i, i + take));
      i += take;
    }
    return out;
  }, [photos]);

  const totalPages = Math.max(1, spreads.length + 2);
  const isCover = pageIdx === 0;
  const isClosing = pageIdx === totalPages - 1 && spreads.length > 0;
  const activeSpread = !isCover && !isClosing ? spreads[pageIdx - 1] || [] : [];

  const goPage = (next) => {
    const clamped = Math.max(0, Math.min(totalPages - 1, next));
    if (clamped === pageIdx) return;
    setDirection(clamped > pageIdx ? 1 : -1);
    setPageIdx(clamped);
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="flex items-center justify-center gap-1.5 mb-2.5 text-xs font-medium" style={{ color: 'var(--theme-subink)' }}>
        <span>Interactive Album Book</span>
        <InfoTip
          title="How to read this Album Book"
          text="Tap Next or Back below to flip pages through Padmini & Venkatramana's wedding book. Photos are automatically arranged into balanced spreads!"
          size="xs"
        />
      </div>

      <div
        className="book-spread rounded-3xl overflow-hidden border-2 shadow-2xl min-h-[500px] flex flex-col justify-between"
        style={{
          borderColor: 'var(--theme-gold-muted, #C9921D)',
          backgroundColor: 'var(--theme-surface, #FFFBF2)',
        }}
      >
        <div className="flex-1 relative overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            {isCover ? (
              <motion.div
                key="cover"
                initial={{ opacity: 0, rotateY: direction > 0 ? -16 : 16, scale: 0.98 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, rotateY: direction > 0 ? 16 : -16, scale: 0.98 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full h-full min-h-[446px] flex flex-col items-center justify-between py-12 px-10 text-center"
                style={{
                  backgroundImage: 'url(/album/cover-kanjeevaram.jpg)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 44%, rgba(30,6,14,0.12) 0%, rgba(26,4,10,0.48) 100%)',
                  }}
                />

                <img
                  src="/opening/parts/kolam-diamond-gold.webp"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 object-contain opacity-[0.12]"
                />

                {/* Proper Album Cover Title at TOP */}
                <div className="relative z-10 w-full">
                  <h3
                    className="font-serif text-[22px] sm:text-[24px] font-bold leading-tight whitespace-nowrap"
                    style={{ color: '#FFE8A3', textShadow: '0 2px 14px rgba(0,0,0,0.78)' }}
                  >
                    {COUPLE_FULL}
                  </h3>
                  <p
                    className="font-serif italic text-[16px] font-semibold mt-0.5 leading-tight"
                    style={{ color: '#FCEFC8', textShadow: '0 1px 10px rgba(0,0,0,0.75)' }}
                  >
                    Kalyana Vaibhogam
                  </p>
                </div>

                {/* Couple Portrait inside regal double-gold octagonal frame */}
                <div className="relative z-10 my-3">
                  <div
                    className="p-[5px] shadow-[0_18px_40px_rgba(0,0,0,0.58)]"
                    style={{
                      background: 'linear-gradient(155deg, #F8DF8A 0%, #B88016 45%, #FCE69C 75%, #8A5B0B 100%)',
                      clipPath: 'polygon(14% 0%, 86% 0%, 100% 10%, 100% 90%, 86% 100%, 14% 100%, 0% 90%, 0% 10%)',
                    }}
                  >
                    <div
                      className="w-[156px] aspect-[3/4] overflow-hidden bg-[#FFF9EE]"
                      style={{
                        clipPath: 'polygon(13% 0%, 87% 0%, 100% 9.5%, 100% 90.5%, 87% 100%, 13% 100%, 0% 90.5%, 0% 9.5%)',
                      }}
                    >
                      <img
                        src={coupleSrc}
                        alt={COUPLE_FULL}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  </div>
                </div>

                {/* Clean date footer */}
                <div className="relative z-10">
                  <div className="w-20 h-[1px] bg-[#EED06E]/70 mx-auto mb-2" />
                  <p className="text-[10px] tracking-[0.2em] uppercase font-semibold" style={{ color: '#FCEFC8' }}>
                    {formattedDate || 'Wednesday, 20 January 2027'}
                  </p>
                </div>
              </motion.div>
            ) : isClosing ? (
              <motion.div
                key="closing"
                initial={{ opacity: 0, rotateY: direction > 0 ? -16 : 16 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{ opacity: 0, rotateY: direction > 0 ? 16 : -16 }}
                transition={{ duration: 0.36 }}
                className="relative w-full h-full min-h-[446px] flex flex-col items-center justify-center p-10 text-center"
                style={{
                  backgroundImage: 'url(/album/cover-kanjeevaram.jpg)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: 'rgba(26, 4, 10, 0.56)' }} />
                <img
                  src="/opening/parts/kolam-round-gold.webp"
                  alt=""
                  aria-hidden="true"
                  className="relative z-10 w-28 h-28 object-contain opacity-92 drop-shadow-[0_4px_18px_rgba(240,202,94,0.45)]"
                />
                <h3 className="relative z-10 mt-4 font-tamil text-3xl font-bold" style={{ color: '#FFE8A3' }}>
                  வாழ்க வளமுடன்
                </h3>
                <p className="relative z-10 mt-2 font-serif text-lg font-semibold" style={{ color: '#FFF8EB' }}>
                  {COUPLE_FULL}
                </p>
                <p className="relative z-10 mt-0.5 font-serif italic text-sm" style={{ color: '#F6DA84' }}>
                  Kalyana Vaibhogam
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={`spread-${pageIdx}`}
                initial={{ opacity: 0, rotateY: direction > 0 ? -14 : 14 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{ opacity: 0, rotateY: direction > 0 ? 14 : -14 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full h-full min-h-[446px] p-4 flex flex-col justify-between"
                style={{ background: 'linear-gradient(160deg, #FFFDF7 0%, var(--theme-surface, #FAF3E3) 100%)' }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 rounded-2xl border"
                  style={{ borderColor: 'var(--theme-border, rgba(198,151,46,0.45))' }}
                />

                <div className="relative z-10 flex items-center justify-between px-1 mb-2">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--theme-subink)' }}>
                    {COUPLE_FULL}
                  </span>
                  <span className="text-[9px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--theme-gold-muted)' }}>
                    {String(pageIdx + 1).padStart(2, '0')}
                  </span>
                </div>

                {/* Pure Photo Spreads — ZERO captions / filenames underneath! */}
                <div
                  className={`relative z-10 flex-1 grid gap-2.5 ${
                    activeSpread.length === 1
                      ? 'grid-cols-1 items-center'
                      : activeSpread.length === 2
                      ? 'grid-cols-1'
                      : 'grid-cols-2'
                  }`}
                >
                  {activeSpread.map((p, idx) => {
                    const isHeroOfThree = activeSpread.length === 3 && idx === 0;
                    return (
                      <div
                        key={p.id || idx}
                        className={`bg-white p-2 rounded-lg border shadow-md overflow-hidden ${isHeroOfThree ? 'col-span-2' : ''}`}
                        style={{ borderColor: 'var(--theme-border, rgba(198,151,46,0.45))' }}
                      >
                        <div className={`overflow-hidden rounded bg-[#EFE6D8] w-full h-full ${activeSpread.length === 1 ? 'aspect-[4/3]' : isHeroOfThree ? 'aspect-[16/9]' : 'aspect-[4/3]'}`}>
                          <img src={p.thumbUrl || p.url} alt="" loading="lazy" className="w-full h-full object-cover object-[50%_20%]" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="relative z-10 mt-2 text-center">
                  <span className="inline-flex items-center gap-1 text-[9px] tracking-[0.2em] uppercase" style={{ color: 'var(--theme-subink)' }}>
                    <Sparkles className="w-2.5 h-2.5" style={{ color: 'var(--theme-gold-muted)' }} />
                    Kalyana Vaibhogam
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div
          className="px-4 py-2.5 border-t flex items-center justify-between"
          style={{
            backgroundColor: 'var(--theme-surface-alt, #F2E7D2)',
            borderColor: 'var(--theme-border, rgba(198,151,46,0.35))',
          }}
        >
          <button
            type="button"
            disabled={pageIdx === 0}
            onClick={() => goPage(pageIdx - 1)}
            className="min-h-[42px] px-3 rounded-full text-xs font-semibold disabled:opacity-35 flex items-center gap-1 transition active:scale-95"
            style={{ color: 'var(--theme-ink)' }}
          >
            <ChevronLeft className="w-4 h-4" />
            {t('album.prevPage')}
          </button>
          <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--theme-subink)' }}>
            {pageIdx + 1} / {totalPages}
          </span>
          <button
            type="button"
            disabled={pageIdx >= totalPages - 1}
            onClick={() => goPage(pageIdx + 1)}
            className="min-h-[42px] px-3 rounded-full text-xs font-semibold disabled:opacity-35 flex items-center gap-1 transition active:scale-95"
            style={{ color: 'var(--theme-ink)' }}
          >
            {t('album.nextPage')}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
