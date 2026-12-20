import React, { useState } from 'react';
import { Heart, Download } from 'lucide-react';
import { heartPhoto, IS_LIVE_BACKEND } from '../../utils/api.js';
import { useI18n } from '../../i18n/index.jsx';
import { haptic } from '../../utils/haptics.js';

/**
 * Polaroid Chain Presentation
 * Clean polaroids clipped to a delicate brass/string line — NO garlands around photos!
 * Caps initial visible count at 12 with "Load more".
 */
export function PolaroidChain({ photos = [], onSelect }) {
  const { t } = useI18n();
  const [visibleCount, setVisibleCount] = useState(12);
  const [flippedId, setFlippedId] = useState(null);
  const [liked, setLiked] = useState({});

  const shown = photos.slice(0, visibleCount);

  const toggleHeart = async (e, p) => {
    e.stopPropagation();
    haptic(10);
    setLiked((prev) => ({ ...prev, [p.id]: true }));
    if (IS_LIVE_BACKEND) {
      try {
        await heartPhoto(p.id);
      } catch {
        // silent
      }
    }
  };

  return (
    <div>
      {/* Subtle hanging string line */}
      <div className="relative h-4 mb-2 border-b-2 border-[#C89B2B]/55 rounded-b-[100%]" aria-hidden="true" />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
        {shown.map((p, idx) => {
          const rot = idx % 3 === 0 ? -2 : idx % 3 === 1 ? 1.8 : -0.8;
          const isFlipped = flippedId === p.id;
          return (
            <button
              key={p.id || p.fileId || idx}
              type="button"
              onClick={() => setFlippedId(isFlipped ? null : p.id)}
              className="relative group text-left transition-transform duration-300 focus:outline-none"
              style={{ transform: `rotate(${isFlipped ? 0 : rot}deg)` }}
            >
              {/* Tiny wooden clip */}
              <span
                className="absolute -top-3 left-1/2 -translate-x-1/2 w-3.5 h-6 rounded-sm bg-[#B88446] border border-[#6E4920] z-10 shadow-sm"
                aria-hidden="true"
              />
              <div className="bg-white p-2 pb-4 rounded-sm shadow-[0_10px_24px_rgba(45,20,16,0.16)] border border-[#E5DAC8]">
                {!isFlipped ? (
                  <>
                    <div className="aspect-[4/5] w-full overflow-hidden bg-[#EFE6D8]">
                      <img
                        src={p.thumbUrl || p.url}
                        alt={p.caption || `Shared by ${p.name || 'guest'}`}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="mt-2 font-handwriting text-base text-[#3B2820] truncate text-center leading-tight">
                      {p.caption || p.name || ''}
                    </p>
                  </>
                ) : (
                  <div className="aspect-[4/5] flex flex-col items-center justify-between p-3 text-center bg-[#FAF4E8]">
                    <span className="text-[10px] uppercase tracking-widest text-[#9E6B13] font-semibold">
                      {p.eventTag || 'moment'}
                    </span>
                    <div>
                      <p className="font-handwriting text-lg text-[#3D0D1A] leading-snug">
                        {p.caption || 'A cherished wedding moment'}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#6B4A3A]">— {p.name || 'Guest'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => toggleHeart(e, p)}
                        onKeyDown={(e) => e.key === 'Enter' && toggleHeart(e, p)}
                        className="px-3 py-1.5 rounded-full bg-white border border-[#D4AF37]/40 text-xs flex items-center gap-1"
                      >
                        <Heart className={`w-3.5 h-3.5 ${liked[p.id] ? 'fill-[#A12649] text-[#A12649]' : 'text-[#7A1833]'}`} />
                        {(Number(p.hearts) || 0) + (liked[p.id] ? 1 : 0)}
                      </span>
                      {p.url && (
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="p-1.5 rounded-full bg-white border border-[#D4AF37]/40 text-[#3D0D1A]"
                          aria-label={t('common.download')}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {visibleCount < photos.length && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 12)}
            className="min-h-[48px] px-7 rounded-full bg-[#7A1833] text-[#FFF8EB] text-sm font-semibold shadow"
          >
            {t('album.loadMore')}
          </button>
        </div>
      )}
    </div>
  );
}
