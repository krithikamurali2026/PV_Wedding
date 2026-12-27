import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { useI18n } from '../../i18n/index.jsx';
import { InfoTip } from '../ui/InfoTip.jsx';

export function FamilyAlbumBook({ photos = [] }) {
  const { t, formattedDate } = useI18n();
  const [pageIdx, setPageIdx] = useState(0); // 0 = royal embossed cover, 1+ = photo spreads
  const [direction, setDirection] = useState(1);

  const coupleSrc = CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg';

  // Build smart alternating editorial spreads (1 hero, 2 paired, 3 collage) so books with many photos feel curated!
  const spreads = React.useMemo(() => {
    const out = [];
    for (let i = 0; i < photos.length; ) {
      const rem = photos.length - i;
      const take = rem >= 4 && out.length % 3 === 2 ? 3 : rem >= 2 && out.length % 2 === 1 ? 2 : 1;
      out.push(photos.slice(i, i + take));
      i += take;
    }
    return out;
  }, [photos]);

  const totalPages = Math.max(1, spreads.length + 2); // Cover + Spreads + Closing Blessing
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
          text="Tap Next or Back below to flip pages through Padmini & Venkat's wedding book. Photos are automatically arranged into balanced spreads!"
          size="xs"
        />
      </div>

      <div
        className="book-spread rounded-3xl overflow-hidden border-2 shadow-2xl min-h-[470px] flex flex-col justify-between"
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
                className="relative w-full h-full min-h-[416px] flex flex-col items-center justify-between p-6 text-center text-[#FFE8A3]"
                style={{
                  backgroundImage: 'url(/album/cover-kanjeevaram.jpg)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {/* Soft subtle dark vignette for crisp legible gold lettering */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 44%, rgba(30,6,14,0.12) 0%, rgba(28,4,10,0.48) 100%)',
                  }}
                />

                {/* Real high-res gold Sikku Kolam watermark (replaces flat cartoon diamond5!) */}
                <img
                  src="/opening/parts/kolam-diamond-gold.webp"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 object-contain opacity-[0.12]"
                />

                <div className="relative z-10 mt-2">
                  <p className="font-serif text-[11px] tracking-[0.14em] uppercase" style={{ color: '#FFF6E5' }}>
                    Welcome to the Wedding Portal
                  </p>
                  <p className="text-[10px] tracking-[0.22em] uppercase mt-0.5 font-semibold" style={{ color: '#F6DA84' }}>
                    Royal Family Album
                  </p>
                </div>

                {/* Couple Portrait inside regal gold temple arch frame */}
                <div className="relative z-10 my-2">
                  <div
                    className="p-1.5 rounded-t-[110px] rounded-b-xl shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
                    style={{
                      background: 'linear-gradient(155deg, #F8DF8A 0%, #B88016 45%, #FCE69C 75%, #8A5B0B 100%)',
                    }}
                  >
                    <div className="w-[152px] aspect-[3/4] rounded-t-[104px] rounded-b-lg overflow-hidden bg-[#FFF9EE]">
                      <img
                        src={coupleSrc}
                        alt={`${CONFIG.brideName} and ${CONFIG.groomName}`}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mb-1">
                  <h3
                    className="font-serif text-[23px] font-bold leading-tight"
                    style={{ color: '#FFE8A3', textShadow: '0 2px 14px rgba(0,0,0,0.75)' }}
                  >
                    {CONFIG.brideName} &amp; {CONFIG.groomName}
                  </h3>
                  <p
                    className="font-serif italic text-[15px] font-semibold leading-tight"
                    style={{ color: '#FCEFC8', textShadow: '0 1px 10px rgba(0,0,0,0.7)' }}
                  >
                    Kalyana Vaibhogam
                  </p>
                  <p className="mt-1.5 text-[10px] tracking-[0.2em] uppercase" style={{ color: '#EED06E' }}>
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
                className="relative w-full h-full min-h-[416px] flex flex-col items-center justify-center p-8 text-center"
                style={{
                  backgroundImage: 'url(/album/cover-kanjeevaram.jpg)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{ background: 'rgba(28, 4, 10, 0.56)' }}
                />
                <img
                  src="/opening/parts/kolam-round-gold.webp"
                  alt=""
                  aria-hidden="true"
                  className="relative z-10 w-28 h-28 object-contain opacity-90 drop-shadow-[0_4px_18px_rgba(240,202,94,0.45)]"
                />
                <h3 className="relative z-10 mt-4 font-tamil text-3xl font-bold" style={{ color: '#FFE8A3' }}>
                  வாழ்க வளமுடன்
                </h3>
                <p className="relative z-10 mt-2 font-serif text-xl font-semibold" style={{ color: '#FFF8EB' }}>
                  {CONFIG.brideName} &amp; {CONFIG.groomName}
                </p>
                <p className="relative z-10 mt-2 text-xs italic max-w-[230px]" style={{ color: '#FCEFC8' }}>
                  Thank you for adding to the beautiful memories made during our wedding.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={`spread-${pageIdx}`}
                initial={{ opacity: 0, rotateY: direction > 0 ? -14 : 14 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{ opacity: 0, rotateY: direction > 0 ? 14 : -14 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full h-full min-h-[416px] p-4 flex flex-col justify-between"
                style={{
                  background: 'linear-gradient(160deg, #FFFDF7 0%, var(--theme-surface, #FAF3E3) 100%)',
                }}
              >
                {/* Delicate double inner hairline frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 rounded-2xl border"
                  style={{ borderColor: 'var(--theme-border, rgba(198,151,46,0.45))' }}
                />

                <div className="relative z-10 flex items-center justify-between px-1 mb-2">
                  <span className="text-[9.5px] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--theme-subink)' }}>
                    {CONFIG.brideName} &amp; {CONFIG.groomName}
                  </span>
                  <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--theme-gold-muted)' }}>
                    Page {pageIdx + 1}
                  </span>
                </div>

                {/* Smart Auto-Layout: 1 hero, 2 stacked, or 3 magazine collage! */}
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
                        className={`bg-white p-2 rounded-lg border shadow-md flex flex-col ${
                          isHeroOfThree ? 'col-span-2' : ''
                        }`}
                        style={{ borderColor: 'var(--theme-border, rgba(198,151,46,0.45))' }}
                      >
                        <div
                          className={`overflow-hidden rounded bg-[#EFE6D8] ${
                            activeSpread.length === 1
                              ? 'aspect-[4/3]'
                              : isHeroOfThree
                              ? 'aspect-[16/9]'
                              : 'aspect-[4/3]'
                          }`}
                        >
                          <img
                            src={p.thumbUrl || p.url}
                            alt={p.caption || ''}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {(p.caption || p.name) && (
                          <p
                            className="mt-1.5 text-center font-handwriting text-[15px] leading-tight truncate"
                            style={{ color: 'var(--theme-ink)' }}
                          >
                            {p.caption || p.name}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="relative z-10 mt-2 text-center">
                  <span className="inline-flex items-center gap-1 text-[9.5px] tracking-[0.2em] uppercase" style={{ color: 'var(--theme-subink)' }}>
                    <Sparkles className="w-2.5 h-2.5" style={{ color: 'var(--theme-gold-muted)' }} />
                    Kalyana Vaibhogam
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Controls */}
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
