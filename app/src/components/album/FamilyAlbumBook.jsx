import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { useI18n } from '../../i18n/index.jsx';
import { SikkuKolam } from '../art/SikkuKolam.jsx';

export function FamilyAlbumBook({ photos = [] }) {
  const { t, formattedDate } = useI18n();
  const [pageIdx, setPageIdx] = useState(0); // 0 = embossed cover, 1+ = photo spreads
  const totalPages = Math.max(1, Math.ceil(photos.length / 2) + 1);
  const spreadPhotos = pageIdx > 0 ? photos.slice((pageIdx - 1) * 2, (pageIdx - 1) * 2 + 2) : [];

  return (
    <div className="max-w-md mx-auto">
      <div className="rounded-3xl overflow-hidden border-2 border-[#D4AF37] shadow-2xl min-h-[380px] flex flex-col justify-between bg-[#FAF3E3]">
        {pageIdx === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#5B1126] via-[#7A1833] to-[#3B0A18] text-[#FBE9B2]">
            <SikkuKolam seed="AlbumCover" latticeType="diamond5" size={120} mode="zari" stroke="#E6C76B" dotColor="#FFF8EB" />
            <h3 className="mt-4 font-serif text-3xl font-bold text-[#FFF9EC]">
              {CONFIG.brideName} &amp; {CONFIG.groomName}
            </h3>
            <p className="mt-1 text-sm font-tamil text-[#FBE9B2]">வாழ்க வளமுடன்</p>
            <p className="mt-3 text-xs tracking-wider uppercase text-[#E6C76B]/90">
              {formattedDate}
            </p>
          </div>
        ) : (
          <div className="flex-1 p-4 grid grid-cols-1 gap-3 bg-[#FAF3E3]">
            {spreadPhotos.map((p, idx) => (
              <div key={p.id || idx} className="bg-white p-2 rounded-lg border border-[#D4AF37]/45 shadow-sm">
                <div className="aspect-[16/10] overflow-hidden rounded bg-[#EFE6D8]">
                  <img src={p.thumbUrl || p.url} alt={p.caption || ''} loading="lazy" className="w-full h-full object-cover" />
                </div>
                <p className="mt-1.5 text-center font-handwriting text-base text-[#3D0D1A]">
                  {p.caption || p.name || ''}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="px-4 py-3 bg-[#F2E7D2] border-t border-[#D4AF37]/30 flex items-center justify-between">
          <button
            type="button"
            disabled={pageIdx === 0}
            onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
            className="min-h-[42px] px-3 rounded-full text-xs font-semibold text-[#3D0D1A] disabled:opacity-35 flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            {t('album.prevPage')}
          </button>
          <span className="text-xs font-medium text-[#7A5B4B]">
            {pageIdx + 1} / {totalPages}
          </span>
          <button
            type="button"
            disabled={pageIdx >= totalPages - 1}
            onClick={() => setPageIdx((i) => Math.min(totalPages - 1, i + 1))}
            className="min-h-[42px] px-3 rounded-full text-xs font-semibold text-[#3D0D1A] disabled:opacity-35 flex items-center gap-1"
          >
            {t('album.nextPage')}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
