import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Download, ArrowUp, ArrowDown, Trash2, Sparkles, Eye, BookOpen, ChevronLeft, ChevronRight, Palette, Frame, Type } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { useI18n } from '../../i18n/index.jsx';
import {
  COUPLE_FULL_TITLE,
  ALBUM_SUBTITLE,
  ALBUM_TEMPLATES,
  ALBUM_PALETTES,
  PAGE_COLOURS,
  FRAME_STYLES,
  resolveAlbumConfig,
  resolveTextFields,
  planSmartSpreads,
  buildWeddingAlbumFile,
  buildWeddingFlipbookHtml,
} from '../../utils/albumPdf.js';
import { InfoTip } from '../ui/InfoTip.jsx';
import { haptic } from '../../utils/haptics.js';

function PeacockFeatherAccent({ className = '', style = {} }) {
  return (
    <svg viewBox="0 0 40 60" fill="none" className={className} style={style} aria-hidden="true">
      <path d="M20 58 C20 38, 22 24, 20 8" stroke="#E8C258" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="20" cy="20" rx="13" ry="18" fill="#0F766E" opacity="0.95" />
      <ellipse cx="20" cy="18" rx="9" ry="12.5" fill="#E8BE52" />
      <ellipse cx="20" cy="17" rx="5.5" ry="7.8" fill="#123A78" />
      <circle cx="18.2" cy="14.8" r="1.8" fill="#FFF3B8" />
      <path d="M9 12 L4 8 M31 12 L36 8 M7 24 L2 23 M33 24 L38 23 M10 34 L6 38 M30 34 L34 38" stroke="#E8BE52" strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

function Star4({ className = '', style = {} }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">
      <path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill="currentColor" />
    </svg>
  );
}

/** Authentic woven maroon-and-gold korvai + rekku temple border strip for Pattu Angavastram */
function KorvaiStrip({ horizontal = false, className = '', style = {} }) {
  const gradDir = horizontal ? '180deg' : '90deg';
  const teethBg = horizontal
    ? 'repeating-linear-gradient(90deg, #DCA730 0 5px, transparent 5px 10px)'
    : 'repeating-linear-gradient(180deg, #DCA730 0 5px, transparent 5px 10px)';
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        background: `linear-gradient(${gradDir}, #5C0E22 0%, #74142E 16%, #DCA730 20%, #74142E 26%, #74142E 47%, #E6B94E 50%, #74142E 53%, #74142E 75%, #DCA730 80%, #74142E 86%, #560C1F 100%)`,
        ...style,
      }}
    >
      <div
        className="absolute inset-0 opacity-75"
        style={{
          backgroundImage: teethBg,
          ...(horizontal ? { height: '16%', top: 0 } : { width: '16%', right: 0 }),
        }}
      />
    </div>
  );
}

function PhotoFrameSlot({ photo, tpl, idx, layout, mini = false }) {
  const mode = tpl.frameMode || 'gold';
  const isPol = mode === 'polaroid';
  const spanCls = layout === 'trio' && idx === 0 ? 'col-span-2' : '';
  const rotCls = isPol ? (idx % 2 === 0 ? '-rotate-[1.2deg]' : 'rotate-[1.2deg]') : '';

  const style =
    mode === 'none'
      ? { boxShadow: '0 4px 14px rgba(0,0,0,0.32)' }
      : mode === 'rounded'
      ? { borderRadius: mini ? '5px' : '10px', border: `${mini ? '1px' : '2px'} solid ${tpl.accent}`, boxShadow: '0 4px 12px rgba(0,0,0,0.24)' }
      : mode === 'mat'
      ? { backgroundColor: '#FAF5EC', padding: mini ? '2px' : '5px', border: `1px solid ${tpl.accent}`, boxShadow: '0 4px 12px rgba(0,0,0,0.22)' }
      : isPol
      ? { backgroundColor: '#FFFDF7', padding: mini ? '2px 2px 5px' : '5px 5px 12px', boxShadow: '0 6px 14px rgba(42,24,12,0.28)' }
      : { border: `${mini ? '1.2px' : '2px'} solid ${tpl.accent}`, boxShadow: '0 5px 14px rgba(0,0,0,0.28)' };

  return (
    <div className={`relative overflow-hidden min-h-0 ${rotCls} ${spanCls}`} style={style}>
      {isPol && !mini && (
        <span aria-hidden="true" className="absolute -top-[3px] left-1/2 -translate-x-1/2 w-8 h-[6px] bg-[#EBCC7A]/90 rounded-[1px] z-10" />
      )}
      <img src={photo.thumbUrl || photo.url} alt="" className="w-full h-full object-cover object-[50%_20%]" />
    </div>
  );
}

/** 9 distinct royal covers — Golden Gopuram uses full sunlit temple doorway + seamless multiply couple! */
function AlbumCoverPreview({ tpl, fields, format = 'square', compact = false }) {
  const coupleSrc = CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg';
  const isSquare = format !== 'a4';
  const aspectCls = isSquare ? 'aspect-square' : 'aspect-[1/1.414]';
  const cqStyle = { containerType: 'inline-size' };
  const { sub, date, curated } = fields;

  // ── 1. GOLDEN GOPURAM — Full-bleed sunlit temple doorway + seamless couple portrait! ──
  if (tpl.id === 'gopuram') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden select-none shadow-lg`}
        style={{ ...cqStyle, backgroundColor: '#5B3308' }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${tpl.coverImg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'sepia(0.16) saturate(1.22) brightness(1.03)',
          }}
        />
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[36%]" style={{ background: 'linear-gradient(180deg, rgba(66,24,6,0.82) 0%, rgba(66,24,6,0.18) 65%, transparent 100%)' }} />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[28%]" style={{ background: 'linear-gradient(0deg, rgba(42,18,2,0.86) 0%, rgba(42,18,2,0.22) 60%, transparent 100%)' }} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-[2.8%] rounded-[10px]" style={{ border: '2px solid #FCE392' }} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-[4.8%] rounded-[8px]" style={{ border: '1px solid rgba(255,244,196,0.55)' }} />

        {/* Couple standing directly inside the glowing sunlit temple archway — soft feathered edges, ZERO box! */}
        <img
          src={coupleSrc}
          alt={COUPLE_FULL_TITLE}
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 object-contain"
          style={{
            top: isSquare ? '24%' : '27%',
            height: isSquare ? '58%' : '52%',
            maxWidth: '72%',
            mixBlendMode: 'multiply',
            maskImage: 'radial-gradient(ellipse 72% 84% at 50% 54%, #000 62%, transparent 98%)',
            WebkitMaskImage: 'radial-gradient(ellipse 72% 84% at 50% 54%, #000 62%, transparent 98%)',
          }}
        />

        <div className="relative z-10 h-full flex flex-col justify-between items-center text-center" style={{ padding: '7.5% 6% 6%' }}>
          <div className="w-full leading-[1.1]">
            <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '5.5cqi', color: '#FFEFA8', textShadow: '0 2px 12px rgba(38,14,2,0.95)' }}>
              {COUPLE_FULL_TITLE}
            </div>
            {sub && (
              <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.5cqi]" style={{ fontSize: '3.6cqi', color: '#FFF8E2', textShadow: '0 2px 8px rgba(38,14,2,0.9)' }}>
                {sub}
              </div>
            )}
          </div>
          {(date || curated) && (
            <div className="w-full leading-[1.22]">
              {!compact && date && (
                <div className="uppercase tracking-[0.11em] font-semibold whitespace-nowrap" style={{ fontSize: '2.15cqi', color: '#FCE392', textShadow: '0 1px 6px rgba(30,12,2,0.9)' }}>
                  {date}
                </div>
              )}
              {curated && (
                <div className="font-serif italic font-semibold truncate" style={{ fontSize: compact ? '3.5cqi' : '3.4cqi', color: '#FFF8E2', textShadow: '0 1px 8px rgba(30,12,2,0.95)' }}>
                  {curated}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── 2. ROYAL PEACOCK ──
  if (tpl.id === 'peacock') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{
          ...cqStyle,
          backgroundImage: `url(${tpl.coverImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: `2px solid ${tpl.accent}`,
          padding: isSquare ? '14% 13%' : '16% 13%',
        }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(6,64,70,0.08) 0%, rgba(4,34,38,0.56) 100%)' }} />
        <PeacockFeatherAccent className="pointer-events-none absolute top-[6%] left-[5%] w-[15cqi] -rotate-[38deg] drop-shadow" />
        <PeacockFeatherAccent className="pointer-events-none absolute top-[6%] right-[5%] w-[15cqi] rotate-[38deg] drop-shadow" />
        <div className="relative z-10 w-full leading-[1.12]">
          <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '4.9cqi', color: '#FCE8A4', textShadow: '0 2px 10px rgba(0,0,0,0.85)' }}>{COUPLE_FULL_TITLE}</div>
          {sub && <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.4cqi]" style={{ fontSize: '3.5cqi', color: '#DFF7F2' }}>{sub}</div>}
        </div>
        <div className="relative z-10 shadow-2xl" style={{ width: isSquare ? '39cqi' : '48cqi', padding: '1.3cqi', background: `linear-gradient(155deg, #FCE8A4 0%, ${tpl.accent} 55%, #9E7316 100%)`, borderRadius: '999px 999px 5px 5px' }}>
          <div className="w-full overflow-hidden rounded-t-full rounded-b-[3px]" style={{ aspectRatio: isSquare ? '3 / 3.4' : '3 / 3.7' }}>
            <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
          </div>
        </div>
        <div className="relative z-10 w-full leading-[1.2]">
          {!compact && date && <div className="uppercase tracking-[0.12em] whitespace-nowrap" style={{ fontSize: '2.2cqi', color: '#CBECE6' }}>{date}</div>}
          {curated && <div className="font-serif italic truncate" style={{ fontSize: compact ? '3.3cqi' : '3.4cqi', color: '#FCE8A4' }}>{curated}</div>}
        </div>
      </div>
    );
  }

  // ── 3. SIKKU KOLAM ──
  if (tpl.id === 'kolam') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{
          ...cqStyle,
          background: 'radial-gradient(ellipse at 50% 46%, #8C2B20 0%, #58160F 100%)',
          border: '2px solid #F6E6CE',
          padding: isSquare ? '11% 9%' : '12% 9%',
        }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-[3%] rounded-[10px]" style={{ border: '1.5px dashed rgba(255,246,232,0.72)' }} />
        <img src="/opening/parts/kolam-round-white.webp" alt="" aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[78%] h-[78%] object-contain opacity-35" style={{ mixBlendMode: 'screen', filter: 'brightness(1.4)' }} />
        {['top-[4%] left-[4%]', 'top-[4%] right-[4%]', 'bottom-[4%] left-[4%]', 'bottom-[4%] right-[4%]'].map((pos) => (
          <img key={pos} src="/opening/parts/kolam-diamond-white.webp" alt="" aria-hidden="true" className={`pointer-events-none absolute ${pos} w-[16cqi] h-[16cqi] object-contain opacity-80`} style={{ mixBlendMode: 'screen', filter: 'brightness(1.6) contrast(1.4)' }} />
        ))}
        <div className="relative z-10 w-full leading-[1.12]">
          <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '5.3cqi', color: '#FFF8EB', textShadow: '0 2px 8px rgba(42,8,4,0.7)' }}>{COUPLE_FULL_TITLE}</div>
          {sub && <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.4cqi]" style={{ fontSize: '3.6cqi', color: '#FADAA0' }}>{sub}</div>}
        </div>
        <div className="relative z-10 rounded-full overflow-hidden shadow-2xl" style={{ width: isSquare ? '40cqi' : '48cqi', aspectRatio: '1 / 1', border: '2.5px solid #FFF8EB', boxShadow: '0 0 0 3px rgba(250,218,160,0.45)' }}>
          <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
        </div>
        <div className="relative z-10 w-full leading-[1.2]">
          {!compact && date && <div className="uppercase tracking-[0.12em] whitespace-nowrap" style={{ fontSize: '2.2cqi', color: '#FBE5BE' }}>{date}</div>}
          {curated && <div className="font-serif italic font-semibold truncate" style={{ fontSize: compact ? '3.3cqi' : '3.4cqi', color: '#FFF8EB' }}>{curated}</div>}
        </div>
      </div>
    );
  }

  // ── 4. MADURAI MALLIPOO ──
  if (tpl.id === 'mallipoo') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{
          ...cqStyle,
          background: 'radial-gradient(circle at 50% 45%, #DDEADF 0%, #B8CEBA 100%)',
          border: `2px solid ${tpl.accent}`,
          padding: '5.5% 5%',
        }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-[3%] rounded-[10px] border border-[#255B43]/45" />
        <div className="relative z-10 w-full leading-[1.12]">
          <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '5.4cqi', color: '#143E2D' }}>{COUPLE_FULL_TITLE}</div>
          {sub && <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.3cqi]" style={{ fontSize: '3.6cqi', color: '#255B43' }}>{sub}</div>}
        </div>
        <div className={`relative z-10 my-auto rounded-[4px] overflow-hidden shadow-[0_8px_22px_rgba(20,54,36,0.28)] border ${isSquare ? 'h-[69%] aspect-[3/4]' : 'w-[84%] aspect-[3/4]'}`} style={{ borderColor: tpl.accent }}>
          <img src={tpl.coverImg} alt="Madurai Mallipoo Garland" className="w-full h-full object-contain block" />
          <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="absolute object-cover object-top" style={{ left: '22.3%', top: '22%', width: '55.4%', height: '56.2%' }} />
        </div>
        <div className="relative z-10 w-full leading-[1.2]">
          {!compact && date && <div className="uppercase tracking-[0.11em] whitespace-nowrap" style={{ fontSize: '2.2cqi', color: '#2D5944' }}>{date}</div>}
          {curated && <div className="font-serif italic font-semibold truncate" style={{ fontSize: compact ? '3.3cqi' : '3.4cqi', color: '#143E2D' }}>{curated}</div>}
        </div>
      </div>
    );
  }

  // ── 5. KANJEEVARAM SILK ──
  if (tpl.id === 'heirloom') {
    const tint = tpl.paletteId && tpl.paletteId !== 'default' && tpl.paletteId !== 'maroon';
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{
          ...cqStyle,
          backgroundImage: `url(${tpl.coverImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: `2px solid ${tpl.accent}`,
          padding: isSquare ? '11.5% 12%' : '13% 12%',
        }}
      >
        {tint && <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundColor: tpl.tintHex, mixBlendMode: 'color', opacity: 0.7 }} />}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(10,10,10,0.04), rgba(14,6,8,0.5))' }} />
        <div className="relative z-10 w-full leading-[1.12]">
          <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '5.1cqi', color: '#FFE8A3', textShadow: '0 2px 10px rgba(0,0,0,0.85)' }}>{COUPLE_FULL_TITLE}</div>
          {sub && <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.4cqi]" style={{ fontSize: '3.6cqi', color: '#FCEFC8' }}>{sub}</div>}
        </div>
        <div className="relative z-10 shadow-2xl" style={{ width: isSquare ? '40cqi' : '48cqi', padding: '1.2cqi', background: `linear-gradient(155deg, #FBE498 0%, ${tpl.accent} 55%, #9A6810 100%)`, clipPath: 'polygon(13% 0%, 87% 0%, 100% 11%, 100% 89%, 87% 100%, 13% 100%, 0% 89%, 0% 11%)' }}>
          <div className="w-full overflow-hidden" style={{ aspectRatio: isSquare ? '3 / 3.4' : '3 / 3.7', clipPath: 'polygon(13% 0%, 87% 0%, 100% 11%, 100% 89%, 87% 100%, 13% 100%, 0% 89%, 0% 11%)' }}>
            <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
          </div>
        </div>
        <div className="relative z-10 w-full leading-[1.2]">
          {!compact && date && <div className="uppercase tracking-[0.12em] whitespace-nowrap" style={{ fontSize: '2.2cqi', color: '#FCEFC8' }}>{date}</div>}
          {curated && <div className="font-serif italic truncate" style={{ fontSize: compact ? '3.3cqi' : '3.4cqi', color: '#FFE8A3' }}>{curated}</div>}
        </div>
      </div>
    );
  }

  // ── 6. LOTUS ROSE SILK ──
  if (tpl.id === 'rose') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{
          ...cqStyle,
          backgroundImage: `url(${tpl.coverImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: `2px solid ${tpl.accent}`,
          padding: isSquare ? '16% 16%' : '18.5% 16%',
        }}
      >
        <div className="relative z-10 w-full leading-[1.12]">
          <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '4.6cqi', color: '#4E1528' }}>{COUPLE_FULL_TITLE}</div>
          {sub && <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.4cqi]" style={{ fontSize: '3.3cqi', color: '#8E3550' }}>{sub}</div>}
        </div>
        <div className="relative z-10 rounded-full p-[1.3cqi] shadow-xl" style={{ width: isSquare ? '38cqi' : '46cqi', aspectRatio: '3 / 3.85', background: 'linear-gradient(155deg, #F6DCC8 0%, #C98E63 55%, #9B6443 100%)' }}>
          <div className="w-full h-full rounded-full overflow-hidden border border-[#FFF8F6]">
            <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
          </div>
        </div>
        <div className="relative z-10 w-full leading-[1.2]">
          {!compact && date && <div className="uppercase tracking-[0.11em] whitespace-nowrap" style={{ fontSize: '2.1cqi', color: '#753B4E' }}>{date}</div>}
          {curated && <div className="font-serif italic font-semibold truncate" style={{ fontSize: compact ? '3.2cqi' : '3.3cqi', color: '#4E1528' }}>{curated}</div>}
        </div>
      </div>
    );
  }

  // ── 7. PATTU ANGAVASTRAM — Fixed spacing! Curated sits cleanly INSIDE sandalwood silk field! ──
  if (tpl.id === 'angavastram') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden select-none shadow-lg`}
        style={{
          ...cqStyle,
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(138,104,58,0.07) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgba(138,104,58,0.05) 0 1px, transparent 1px 5px), linear-gradient(135deg, #F2E4C4 0%, #E7D2A8 55%, #D8BC88 100%)',
          border: '2px solid #B58016',
        }}
      >
        <KorvaiStrip horizontal={false} className="absolute inset-y-0 left-0 w-[13%]" />
        <KorvaiStrip horizontal className="absolute inset-x-0 bottom-0 h-[13%]" />
        {/* Inner silk field strictly ABOVE bottom border & RIGHT of left border! */}
        <div
          className="relative z-10 flex flex-col items-center justify-between text-center"
          style={{
            position: 'absolute',
            left: '16.5%',
            top: '5%',
            right: '5%',
            bottom: '16.5%',
            border: '1px solid rgba(181,128,22,0.58)',
            padding: '5% 4%',
          }}
        >
          <div className="w-full leading-[1.12]">
            <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '4.6cqi', color: '#5D0E24' }}>{COUPLE_FULL_TITLE}</div>
            {sub && <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.3cqi]" style={{ fontSize: '3.15cqi', color: '#8F5B12' }}>{sub}</div>}
          </div>
          <img
            src={coupleSrc}
            alt={COUPLE_FULL_TITLE}
            className="w-auto object-contain min-h-0 flex-1 my-[2%]"
            style={{
              maxHeight: '64%',
              mixBlendMode: 'multiply',
              maskImage: 'radial-gradient(ellipse 72% 84% at 50% 54%, #000 62%, transparent 98%)',
              WebkitMaskImage: 'radial-gradient(ellipse 72% 84% at 50% 54%, #000 62%, transparent 98%)',
            }}
          />
          <div className="w-full leading-[1.18]">
            {!compact && date && <div className="uppercase tracking-[0.09em] whitespace-nowrap" style={{ fontSize: '1.95cqi', color: '#6E4B2B' }}>{date}</div>}
            {curated && <div className="font-serif italic font-semibold truncate" style={{ fontSize: compact ? '3cqi' : '3.1cqi', color: '#5D0E24' }}>{curated}</div>}
          </div>
        </div>
      </div>
    );
  }

  // ── 8. MIDNIGHT TANJORE ──
  if (tpl.id === 'indigo') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex items-center justify-between gap-[5%] select-none shadow-lg`}
        style={{
          ...cqStyle,
          background: 'radial-gradient(ellipse at 50% 40%, #1D3976 0%, #08132B 100%)',
          border: `2px solid ${tpl.accent}`,
          padding: '8.5%',
        }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-[3%] rounded-[10px]" style={{ border: `1px solid ${tpl.accent}88` }} />
        <Star4 className="pointer-events-none absolute top-[7%] left-[7%] w-[4.2cqi]" style={{ color: tpl.accent }} />
        <Star4 className="pointer-events-none absolute top-[10%] right-[8%] w-[3.2cqi]" style={{ color: tpl.accent }} />
        <Star4 className="pointer-events-none absolute bottom-[9%] right-[10%] w-[4cqi]" style={{ color: tpl.accent }} />
        <div className="relative z-10 w-[46%] shrink-0 overflow-hidden shadow-2xl" style={{ aspectRatio: '3 / 3.85', border: `2px solid ${tpl.accent}` }}>
          <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
        </div>
        <div className="relative z-10 flex-1 text-left min-w-0 leading-[1.12]">
          <div className="font-serif font-bold" style={{ fontSize: '4.9cqi', color: '#FCE8A4' }}>Padmini &amp;<br />Venkatramana</div>
          {sub && <div className="font-serif italic font-semibold mt-[0.8cqi]" style={{ fontSize: '3.2cqi', color: '#D7E2F7' }}>{sub}</div>}
          <div className="w-[44%] h-[1.5px] my-[2.2cqi]" style={{ backgroundColor: tpl.accent }} />
          {!compact && date && <div className="uppercase tracking-[0.06em] whitespace-nowrap" style={{ fontSize: '1.9cqi', color: '#D7E2F7' }}>{date}</div>}
          {curated && <div className="font-serif italic mt-[0.6cqi]" style={{ fontSize: compact ? '2.9cqi' : '3.1cqi', color: '#FCE8A4' }}>{curated}</div>}
        </div>
      </div>
    );
  }

  // ── 9. SUNLIT LINEN ──
  return (
    <div
      className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex items-center justify-between gap-[4%] select-none shadow-lg`}
      style={{
        ...cqStyle,
        backgroundImage: `url(${tpl.coverImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        border: '2px solid #B59268',
        padding: '8.5%',
      }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-[3%] rounded-[10px] border border-dashed border-[#784E2C]/60" />
      <div className="relative z-10 flex flex-col justify-between h-full w-[45%]">
        <div className="pt-[3%] leading-[1.08]">
          <div className="font-serif font-bold" style={{ fontSize: '5cqi', color: '#331C11' }}>Padmini &amp;<br />Venkatramana</div>
          {sub && <div className="font-serif italic font-semibold mt-[0.8cqi]" style={{ fontSize: '3.5cqi', color: '#784E2C' }}>{sub}</div>}
          <div className="w-[40%] h-[1.5px] mt-[1.8cqi]" style={{ backgroundColor: '#9C6D38' }} />
        </div>
        <div className="pb-[3%] leading-[1.2]">
          {!compact && date && <div className="uppercase tracking-[0.06em] whitespace-nowrap" style={{ fontSize: '1.95cqi', color: '#5F4130' }}>{date}</div>}
          {curated && <div className="font-serif italic font-semibold mt-[0.4cqi]" style={{ fontSize: compact ? '2.9cqi' : '3.2cqi', color: '#331C11' }}>{curated}</div>}
        </div>
      </div>
      <div className="relative z-10 flex items-center justify-center w-[51%]">
        <div className="relative bg-[#FFFDF8] shadow-xl -rotate-3 w-full" style={{ padding: '2cqi 2cqi 6cqi' }}>
          <span aria-hidden="true" className="absolute -top-[1.8cqi] left-[4%] w-[32%] h-[3.2cqi] bg-[#EBCC7A]/90 -rotate-12 rounded-[1px]" />
          <span aria-hidden="true" className="absolute -top-[1.8cqi] right-[4%] w-[32%] h-[3.2cqi] bg-[#EBCC7A]/90 rotate-12 rounded-[1px]" />
          <div className="aspect-[1/1.08] overflow-hidden bg-[#EFE6D8]">
            <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Rich FULL-PAGE interior spread — ZERO plain white-white backgrounds! */
function InnerSpreadFrame({ tpl, children, isSquare, pageNum, fields, mini = false }) {
  const aspectCls = mini ? (isSquare ? 'aspect-square w-full' : 'aspect-[1/1.414] w-full') : (isSquare ? 'aspect-square max-w-[310px]' : 'aspect-[1/1.414] max-w-[255px]');
  const isKolam = tpl.id === 'kolam';
  const isAngavastram = tpl.id === 'angavastram';
  const isGopuram = tpl.id === 'gopuram';
  const isPeacock = tpl.id === 'peacock';
  const isIndigo = tpl.id === 'indigo';
  const isMallipoo = tpl.id === 'mallipoo';
  const isRose = tpl.id === 'rose';
  const isHeirloom = tpl.id === 'heirloom';
  const isPolaroid = tpl.id === 'polaroid';
  const useWhiteKolam = isKolam && tpl.isDarkPage;

  const weaveOverlay = isAngavastram || isPolaroid
    ? 'repeating-linear-gradient(0deg, rgba(120,86,48,0.06) 0 1px, transparent 1px 5px), repeating-linear-gradient(90deg, rgba(120,86,48,0.04) 0 1px, transparent 1px 6px), '
    : '';

  const pPad = mini ? '7px' : '13px';
  const leftPad = isAngavastram ? (mini ? '18px' : '30px') : pPad;
  const botPad = isAngavastram ? (mini ? '18px' : '30px') : pPad;
  const headTxt = fields.sub ? `${COUPLE_FULL_TITLE} · ${fields.sub}` : COUPLE_FULL_TITLE;

  return (
    <motion.div
      key={`p-sp-${pageNum}-${tpl.id}-${tpl.pageBgId}-${tpl.frameMode}-${isSquare}-${mini}`}
      initial={mini ? false : { opacity: 0, rotateY: -10 }}
      animate={{ opacity: 1, rotateY: 0 }}
      exit={{ opacity: 0 }}
      className={`relative w-full ${aspectCls} ${mini ? 'rounded-xl' : 'rounded-2xl'} flex flex-col justify-between shadow-lg overflow-hidden`}
      style={{
        backgroundImage: `${weaveOverlay}radial-gradient(circle at 50% 42%, ${tpl.bg} 0%, ${tpl.bgEnd || tpl.bg} 100%)`,
        border: `${mini ? '1.5px' : '2.5px'} solid ${tpl.accent}`,
        paddingLeft: leftPad,
        paddingRight: pPad,
        paddingTop: pPad,
        paddingBottom: botPad,
      }}
    >
      {/* Full-page Sikku Kolam porch pattern */}
      {isKolam && (
        <>
          <img
            src={useWhiteKolam ? '/opening/parts/kolam-round-white.webp' : '/opening/parts/kolam-round-gold.webp'}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[74%] h-[74%] object-contain"
            style={{ opacity: useWhiteKolam ? 0.2 : 0.14, ...(useWhiteKolam ? { mixBlendMode: 'screen', filter: 'brightness(1.5)' } : {}) }}
          />
          {useWhiteKolam && ['top-[3%] left-[3%]', 'top-[3%] right-[3%]', 'bottom-[3%] left-[3%]', 'bottom-[3%] right-[3%]'].map((pos) => (
            <img key={pos} src="/opening/parts/kolam-diamond-white.webp" alt="" aria-hidden="true" className={`pointer-events-none absolute ${pos} ${mini ? 'w-4 h-4' : 'w-8 h-8'} object-contain opacity-75`} style={{ mixBlendMode: 'screen', filter: 'brightness(1.6) contrast(1.4)' }} />
          ))}
        </>
      )}

      {/* REAL full-page Angavastram woven maroon & gold korvai border across LEFT & BOTTOM edges! */}
      {isAngavastram && (
        <>
          <KorvaiStrip horizontal={false} className={`absolute inset-y-0 left-0 ${mini ? 'w-[12px]' : 'w-[22px]'}`} />
          <KorvaiStrip horizontal className={`absolute inset-x-0 bottom-0 ${mini ? 'h-[12px]' : 'h-[22px]'}`} />
        </>
      )}

      {/* Royal Peacock feather corner fans */}
      {isPeacock && (
        <>
          <PeacockFeatherAccent className={`pointer-events-none absolute top-1 left-1 ${mini ? 'w-3' : 'w-5'} -rotate-45 opacity-95`} />
          <PeacockFeatherAccent className={`pointer-events-none absolute top-1 right-1 ${mini ? 'w-3' : 'w-5'} rotate-45 opacity-95`} />
          <PeacockFeatherAccent className={`pointer-events-none absolute bottom-1 left-1 ${mini ? 'w-3' : 'w-5'} -rotate-[135deg] opacity-80`} />
          <PeacockFeatherAccent className={`pointer-events-none absolute bottom-1 right-1 ${mini ? 'w-3' : 'w-5'} rotate-[135deg] opacity-80`} />
        </>
      )}

      {/* Golden Gopuram temple mandala */}
      {isGopuram && (
        <img src="/opening/parts/kolam-round-gold.webp" alt="" aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[62%] h-[62%] object-contain opacity-[0.14]" />
      )}

      {/* Kanjeevaram woven gold rekku triangles */}
      {isHeirloom && (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-[6px] h-[4px] opacity-60" style={{ backgroundImage: `repeating-linear-gradient(90deg, ${tpl.accent} 0 4px, transparent 4px 10px)` }} />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 bottom-[6px] h-[4px] opacity-60" style={{ backgroundImage: `repeating-linear-gradient(90deg, ${tpl.accent} 0 4px, transparent 4px 10px)` }} />
        </>
      )}

      {/* Midnight Tanjore celestial stars */}
      {isIndigo && (
        <>
          <Star4 className={`pointer-events-none absolute top-1.5 left-1.5 ${mini ? 'w-2' : 'w-3'}`} style={{ color: tpl.accent }} />
          <Star4 className={`pointer-events-none absolute top-1.5 right-1.5 ${mini ? 'w-2' : 'w-3'}`} style={{ color: tpl.accent }} />
          <Star4 className={`pointer-events-none absolute bottom-1.5 left-1.5 ${mini ? 'w-2' : 'w-3'}`} style={{ color: tpl.accent }} />
          <Star4 className={`pointer-events-none absolute bottom-1.5 right-1.5 ${mini ? 'w-2' : 'w-3'}`} style={{ color: tpl.accent }} />
        </>
      )}

      {/* Mallipoo / Lotus Rose corner floral buds */}
      {(isMallipoo || isRose) && !mini &&
        ['top-1 left-1', 'top-1 right-1', 'bottom-1 left-1', 'bottom-1 right-1'].map((pos) => (
          <span key={pos} aria-hidden="true" className={`pointer-events-none absolute ${pos} w-3 h-3 rounded-full border flex items-center justify-center`} style={{ backgroundColor: isRose ? '#FBE6EB' : '#FFFDF8', borderColor: isRose ? '#8E355077' : '#255B4388' }}>
            <span className="w-1 h-1 rounded-full" style={{ backgroundColor: isRose ? '#8E3550' : '#E89AB0' }} />
          </span>
        ))}

      {/* Inner hairline border */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute rounded-[7px] ${isPolaroid || isKolam ? 'border border-dashed' : 'border'}`}
        style={{
          top: '5px',
          bottom: isAngavastram ? (mini ? '15px' : '26px') : '5px',
          left: isAngavastram ? (mini ? '15px' : '26px') : '5px',
          right: '5px',
          borderColor: `${tpl.accent}${isKolam ? 'AA' : '88'}`,
        }}
      />

      <div className={`relative z-10 text-center uppercase tracking-[0.14em] truncate ${mini ? 'text-[4.2px]' : 'text-[6px] font-semibold'}`} style={{ color: tpl.subInk }}>
        {headTxt}
      </div>
      <div className={`relative z-10 flex-1 min-h-0 flex flex-col justify-center ${mini ? 'my-1' : 'my-1.5'}`}>{children}</div>
      <div className={`relative z-10 text-center tracking-[0.18em] opacity-90 ${mini ? 'text-[4.2px]' : 'text-[6px]'}`} style={{ color: tpl.subInk }}>
        — {String(pageNum).padStart(2, '0')} —
      </div>
    </motion.div>
  );
}

/** Matching final BACK COVER for every single theme! */
function ClosingCoverPreview({ tpl, fields, isSquare, mini = false }) {
  const aspectCls = mini ? (isSquare ? 'aspect-square w-full' : 'aspect-[1/1.414] w-full') : (isSquare ? 'aspect-square max-w-[310px]' : 'aspect-[1/1.414] max-w-[255px]');
  const isKolam = tpl.id === 'kolam';
  const isGopuram = tpl.id === 'gopuram';
  const isAngavastram = tpl.id === 'angavastram';
  const isIndigo = tpl.id === 'indigo';
  const isPeacock = tpl.id === 'peacock';
  const isHeirloom = tpl.id === 'heirloom';
  const useWhiteKolam = isKolam && tpl.isDarkPage;

  const bgStyle = isGopuram
    ? { backgroundImage: `url(${tpl.coverImg})`, backgroundSize: 'cover', backgroundPosition: 'center', color: '#FFF2BE' }
    : isPeacock || isHeirloom
    ? { backgroundImage: `url(${tpl.coverImg})`, backgroundSize: 'cover', backgroundPosition: 'center', color: '#FFEFA8' }
    : { backgroundImage: `radial-gradient(circle at 50% 42%, ${tpl.bg} 0%, ${tpl.bgEnd || tpl.bg} 100%)`, color: tpl.ink };

  return (
    <motion.div
      key={`p-end-${tpl.id}-${tpl.pageBgId}-${isSquare}-${mini}`}
      initial={mini ? false : { opacity: 0, rotateY: -12 }}
      animate={{ opacity: 1, rotateY: 0 }}
      exit={{ opacity: 0 }}
      className={`relative w-full ${aspectCls} ${mini ? 'rounded-xl p-2' : 'rounded-2xl p-5'} border-2 flex flex-col items-center justify-center text-center shadow-lg overflow-hidden`}
      style={{
        ...bgStyle,
        borderColor: isGopuram ? '#FCE392' : tpl.accent,
        paddingLeft: isAngavastram ? (mini ? '14px' : '28px') : undefined,
        paddingBottom: isAngavastram ? (mini ? '14px' : '28px') : undefined,
      }}
    >
      {(isGopuram || isPeacock || isHeirloom) && (
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: isGopuram
              ? 'radial-gradient(circle, rgba(138,88,12,0.58) 0%, rgba(54,28,4,0.84) 100%)'
              : isPeacock
              ? 'rgba(4,36,40,0.68)'
              : 'rgba(38,6,14,0.66)',
          }}
        />
      )}
      {isGopuram && <div aria-hidden="true" className="pointer-events-none absolute inset-[3.5%] rounded-lg border border-[#FCE392]/60" />}
      {isKolam && (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-[3.5%] rounded-lg border border-dashed border-[#FFF6E8]/65" />
          <img
            src={useWhiteKolam ? '/opening/parts/kolam-round-white.webp' : '/opening/parts/kolam-round-gold.webp'}
            alt=""
            className="pointer-events-none absolute w-[76%] h-[76%] object-contain opacity-[0.22]"
            style={useWhiteKolam ? { mixBlendMode: 'screen', filter: 'brightness(1.4)' } : undefined}
          />
          {useWhiteKolam && !mini && ['top-[5%] left-[5%]', 'top-[5%] right-[5%]', 'bottom-[5%] left-[5%]', 'bottom-[5%] right-[5%]'].map((pos) => (
            <img key={pos} src="/opening/parts/kolam-diamond-white.webp" alt="" className={`pointer-events-none absolute ${pos} w-8 h-8 object-contain opacity-80`} style={{ mixBlendMode: 'screen', filter: 'brightness(1.6) contrast(1.4)' }} />
          ))}
        </>
      )}
      {isAngavastram && (
        <>
          <KorvaiStrip horizontal={false} className={`absolute inset-y-0 left-0 ${mini ? 'w-[10%]' : 'w-[10%]'}`} />
          <KorvaiStrip horizontal className={`absolute inset-x-0 bottom-0 ${mini ? 'h-[10%]' : 'h-[10%]'}`} />
        </>
      )}
      {isIndigo && (
        <>
          <Star4 className={`absolute top-2.5 left-2.5 ${mini ? 'w-2.5' : 'w-4'}`} style={{ color: tpl.accent }} />
          <Star4 className={`absolute top-2.5 right-2.5 ${mini ? 'w-2.5' : 'w-4'}`} style={{ color: tpl.accent }} />
          <Star4 className={`absolute bottom-2.5 left-2.5 ${mini ? 'w-2.5' : 'w-4'}`} style={{ color: tpl.accent }} />
          <Star4 className={`absolute bottom-2.5 right-2.5 ${mini ? 'w-2.5' : 'w-4'}`} style={{ color: tpl.accent }} />
        </>
      )}
      <img
        src={useWhiteKolam ? '/opening/parts/kolam-round-white.webp' : '/opening/parts/kolam-round-gold.webp'}
        alt=""
        className={`relative z-10 object-contain ${mini ? 'w-7 h-7 mb-1' : 'w-14 h-14 mb-2.5'}`}
        style={useWhiteKolam ? { mixBlendMode: 'screen', filter: 'brightness(1.6) contrast(1.3)' } : undefined}
      />
      <div className={`relative z-10 font-tamil font-bold ${mini ? 'text-[9px]' : 'text-2xl'}`} style={tpl.isDarkPage || isGopuram ? { textShadow: '0 2px 10px rgba(20,8,4,0.85)' } : undefined}>
        வாழ்க வளமுடன்
      </div>
      <div className={`relative z-10 font-serif font-semibold ${mini ? 'text-[6px] mt-0.5' : 'text-base mt-1'}`}>{COUPLE_FULL_TITLE}</div>
      {fields.sub && <div className={`relative z-10 font-serif italic opacity-90 ${mini ? 'text-[5px]' : 'text-xs mt-0.5'}`}>{fields.sub}</div>}
    </motion.div>
  );
}

export function AlbumBuilderModal({ photos = [], guestName = '', onClose }) {
  const { t, lang, formattedDate } = useI18n();
  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState(() => photos.slice(0, 12));
  const [templateId, setTemplateId] = useState('gopuram');
  const [paletteId, setPaletteId] = useState('default');
  const [pageBgId, setPageBgId] = useState('default');
  const [frameStyle, setFrameStyle] = useState('default');
  const [format, setFormat] = useState('square');
  const [customSubtitle, setCustomSubtitle] = useState(ALBUM_SUBTITLE);
  const [customDate, setCustomDate] = useState(() => formattedDate || 'Wednesday, 20 January 2027');
  const [customCurated, setCustomCurated] = useState(() => guestName || '');
  const [flipIdx, setFlipIdx] = useState(0);
  const [binding, setBinding] = useState(false);
  const [pct, setPct] = useState(0);
  const [pdfResult, setPdfResult] = useState(null);
  const [flipResult, setFlipResult] = useState(null);
  const [exportKind, setExportKind] = useState('pdf');

  const activeCfg = useMemo(
    () => resolveAlbumConfig(templateId, paletteId, pageBgId, frameStyle),
    [templateId, paletteId, pageBgId, frameStyle]
  );
  const fields = useMemo(
    () => resolveTextFields({ subtitle: customSubtitle, dateText: customDate, curatedFor: customCurated }),
    [customSubtitle, customDate, customCurated]
  );
  const activePageColour = PAGE_COLOURS.find((c) => c.id === pageBgId) || PAGE_COLOURS[0];
  const activePal = ALBUM_PALETTES.find((p) => p.id === paletteId) || ALBUM_PALETTES[0];
  const isSquare = format !== 'a4';
  const spreads = useMemo(() => planSmartSpreads(selected), [selected]);
  const totalPreviewPages = spreads.length + 3;
  const samplePhotos = selected.length ? selected.slice(0, 3) : photos.slice(0, 3);

  const togglePhoto = (p) => {
    setSelected((prev) => {
      const exists = prev.some((x) => x.id === p.id);
      if (exists) return prev.filter((x) => x.id !== p.id);
      if (prev.length >= 40) return prev;
      return [...prev, p];
    });
  };
  const autoPick = () => setSelected([...photos].sort((a, b) => (Number(b.hearts) || 0) - (Number(a.hearts) || 0)).slice(0, 24));
  const move = (idx, dir) => {
    setSelected((prev) => {
      const next = [...prev], target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };
  const saveBlob = (res) => {
    if (!res) return;
    const url = URL.createObjectURL(res.blob), a = document.createElement('a');
    a.href = url; a.download = res.fileName; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
  const handleBind = async (kind = 'pdf') => {
    setExportKind(kind); setStep(4); setBinding(true); setPct(8);
    try {
      const args = {
        photos: selected,
        templateId,
        paletteId,
        pageBgId,
        frameStyle,
        format,
        compiledBy: customCurated || guestName || 'Guest',
        subtitle: customSubtitle,
        dateText: customDate,
        curatedFor: customCurated,
        formattedDate,
        onProgress: setPct,
      };
      if (kind === 'flipbook') setFlipResult(await buildWeddingFlipbookHtml(args));
      else setPdfResult(await buildWeddingAlbumFile({ ...args, lang, dedicationText: t('album.builder.dedication') }));
      haptic(22);
    } finally { setBinding(false); }
  };

  return (
    <div className="fixed inset-0 z-[95] bg-black/72 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[93vh] rounded-3xl border-2 flex flex-col overflow-hidden shadow-2xl"
        style={{ backgroundColor: 'var(--theme-surface, #FAF4E8)', borderColor: 'var(--theme-gold-muted, #C9921D)' }}
      >
        <div
          className="px-4 sm:px-6 py-3.5 text-[#FAF3E3] flex items-center justify-between gap-2"
          style={{ background: 'linear-gradient(135deg, var(--theme-header-start, #2A1018) 0%, var(--theme-header-mid, #5A1228) 100%)' }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#FFE8A3] whitespace-nowrap">
                Royal <span className="hidden sm:inline">Wedding </span>Album Studio
              </h2>
              <InfoTip tone="dark" size="xs" align="left" title="How to make your album" text="1. Pick your photos. 2. Choose from 9 unique themes, customize page colour, foil, frames, subtitle & date (leave blank anytime!). 3. Preview every page & back cover. 4. Download PDF or interactive HTML flipbook!" />
            </div>
            <p className="text-[11px] truncate" style={{ color: '#FFF6E5' }}>
              {COUPLE_FULL_TITLE}{fields.curated ? ` · ${fields.curated}` : ''}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label={t('common.close')} className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-4 border-b text-[10.5px] sm:text-[11.5px] font-semibold" style={{ backgroundColor: 'var(--theme-surface-alt, #F2E7D2)', borderColor: 'var(--theme-border)' }}>
          {['1. Pick', '2. Style & Colour', '3. Flipbook', '4. Download'].map((lbl, i) => (
            <button
              key={lbl}
              type="button"
              disabled={i === 3}
              onClick={() => { if (i < 3) { setStep(i + 1); if (i === 2) setFlipIdx(0); } }}
              className="py-2.5 text-center transition truncate px-1"
              style={step === i + 1 ? { backgroundColor: 'var(--theme-primary, #7A1833)', color: '#FFF8EB' } : { color: 'var(--theme-subink, #7A5B4B)' }}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
          {step === 1 && (
            <div>
              <div className="flex flex-wrap items-center justify-between mb-3 gap-2">
                <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--theme-ink)' }}>{selected.length} / 40 photos selected</span>
                <div className="flex gap-2">
                  <button type="button" onClick={autoPick} className="px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 border" style={{ backgroundColor: 'var(--theme-soft)', borderColor: 'var(--theme-border)', color: 'var(--theme-ink)' }}><Sparkles className="w-3 h-3" /> Auto-pick</button>
                  <button type="button" onClick={() => setSelected([])} className="px-3 py-1.5 rounded-full border text-xs font-medium" style={{ borderColor: 'var(--theme-primary)', color: 'var(--theme-primary)' }}>Clear</button>
                </div>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {photos.map((p) => {
                  const picked = selected.some((x) => x.id === p.id);
                  return (
                    <button key={p.id} type="button" onClick={() => togglePhoto(p)} className="relative aspect-square rounded-xl overflow-hidden border-2 transition" style={{ borderColor: picked ? 'var(--theme-primary)' : 'transparent' }}>
                      <img src={p.thumbUrl || p.url} alt="" className="w-full h-full object-cover object-[50%_20%]" />
                      {picked && <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full text-white flex items-center justify-center shadow" style={{ backgroundColor: 'var(--theme-primary)' }}><Check className="w-3.5 h-3.5" /></span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              {/* Live Cover + Inner Spread + Back Cover Preview Card + Full Customization Studio */}
              <div className="rounded-3xl bg-white border p-4 sm:p-5 shadow-sm space-y-4" style={{ borderColor: 'var(--theme-border)' }}>
                <div className="flex flex-col md:flex-row items-center md:items-start gap-5">
                  <div className="flex flex-col items-center gap-2.5 shrink-0 w-full md:w-[258px]">
                    <div className={`transition-all duration-300 ${isSquare ? 'w-[224px] sm:w-[248px]' : 'w-[184px] sm:w-[200px]'}`}>
                      <AlbumCoverPreview tpl={activeCfg} fields={fields} format={format} />
                    </div>
                    {/* Live mini preview strip of INNER PAGE + BACK COVER so user sees full book instantly! */}
                    <div className="grid grid-cols-2 gap-2.5 w-full max-w-[248px]">
                      <div className="flex flex-col items-center gap-1">
                        <InnerSpreadFrame tpl={activeCfg} isSquare={isSquare} pageNum={3} fields={fields} mini>
                          <div className={`flex-1 grid gap-1 min-h-0 ${samplePhotos.length >= 3 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                            {samplePhotos.map((p, idx) => (
                              <PhotoFrameSlot key={p.id || idx} photo={p} tpl={activeCfg} idx={idx} layout={samplePhotos.length >= 3 ? 'trio' : 'single'} mini />
                            ))}
                          </div>
                        </InnerSpreadFrame>
                        <span className="text-[9.5px] font-semibold uppercase tracking-wider" style={{ color: 'var(--theme-subink)' }}>Inner Page</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <ClosingCoverPreview tpl={activeCfg} fields={fields} isSquare={isSquare} mini />
                        <span className="text-[9.5px] font-semibold uppercase tracking-wider" style={{ color: 'var(--theme-subink)' }}>Back Cover</span>
                      </div>
                    </div>
                  </div>

                  <div className="w-full flex-1 min-w-0 space-y-3.5 text-center md:text-left">
                    <div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider" style={{ backgroundColor: 'var(--theme-soft)', color: 'var(--theme-primary)' }}>
                        <Eye className="w-3 h-3" /> Live {isSquare ? 'Square' : 'A4'} Preview · 9 Themes
                      </span>
                      <h3 className="font-serif text-2xl sm:text-[26px] font-bold leading-tight mt-1" style={{ color: 'var(--theme-ink)' }}>{activeCfg.label}</h3>
                      <p className="text-xs leading-relaxed mt-0.5" style={{ color: 'var(--theme-subink)' }}>{activeCfg.desc}</p>
                    </div>

                    {/* Size */}
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-ink)' }}>Album Size</div>
                      <div className="flex flex-wrap justify-center md:justify-start gap-2">
                        {[{ id: 'square', label: 'Square Book (1:1)' }, { id: 'a4', label: 'A4 Print (Portrait)' }].map((fmt) => (
                          <button key={fmt.id} type="button" onClick={() => { haptic(6); setFormat(fmt.id); }} className="px-3.5 py-1.5 rounded-full text-[11px] font-semibold border transition" style={format === fmt.id ? { backgroundColor: 'var(--theme-primary)', color: '#FFF8EB', borderColor: 'var(--theme-primary)' } : { backgroundColor: '#FFFFFF', color: 'var(--theme-ink)', borderColor: 'var(--theme-border)' }}>
                            {fmt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Page Colour (NEW!) */}
                    <div>
                      <div className="flex items-center justify-center md:justify-start gap-1.5 text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-ink)' }}>
                        <Palette className="w-3 h-3" />
                        <span>Page Colour: <span className="font-semibold normal-case" style={{ color: 'var(--theme-subink)' }}>{activePageColour.name}</span></span>
                      </div>
                      <div className="flex flex-wrap justify-center md:justify-start gap-1.5">
                        {PAGE_COLOURS.map((c) => {
                          const active = pageBgId === c.id;
                          const previewSwatch = c.isDefault ? activeCfg.bg : c.swatch;
                          const isDarkSw = c.isDefault ? activeCfg.isDarkPage : c.dark;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              title={c.name}
                              aria-label={`Page colour ${c.name}`}
                              onClick={() => { haptic(6); setPageBgId(c.id); }}
                              className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition ${active ? 'scale-110 shadow-md ring-2 ring-[#C9921D]/40' : 'opacity-90 hover:opacity-100'}`}
                              style={{ backgroundColor: previewSwatch, borderColor: active ? '#7A1833' : 'rgba(60,40,20,0.22)' }}
                            >
                              {active && <Check className="w-3.5 h-3.5 stroke-[3]" style={{ color: isDarkSw ? '#FFE8A3' : '#3B1E03' }} />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Foil / Accent Colour */}
                    <div>
                      <div className="flex items-center justify-center md:justify-start gap-1.5 text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-ink)' }}>
                        <Sparkles className="w-3 h-3" />
                        <span>Foil / Border Accent: <span className="font-semibold normal-case" style={{ color: 'var(--theme-subink)' }}>{activePal.name}</span></span>
                      </div>
                      <div className="flex flex-wrap justify-center md:justify-start gap-1.5">
                        {ALBUM_PALETTES.map((pal) => {
                          const active = paletteId === pal.id;
                          return (
                            <button
                              key={pal.id}
                              type="button"
                              title={pal.name}
                              aria-label={`Foil accent ${pal.name}`}
                              onClick={() => { haptic(6); setPaletteId(pal.id); }}
                              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${active ? 'scale-110 shadow-md' : 'opacity-85 hover:opacity-100'}`}
                              style={{ background: `linear-gradient(135deg, ${pal.gold} 0%, ${pal.primary} 100%)`, borderColor: active ? '#3B0C19' : 'rgba(255,255,255,0.8)' }}
                            >
                              {active && <Check className="w-3 h-3 text-[#FFF8EB] stroke-[3]" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Photo Frame Style */}
                    <div>
                      <div className="flex items-center justify-center md:justify-start gap-1.5 text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-ink)' }}>
                        <Frame className="w-3 h-3" /><span>Photo Frame Style</span>
                      </div>
                      <div className="flex flex-wrap justify-center md:justify-start gap-1.5">
                        {FRAME_STYLES.map((fs) => (
                          <button
                            key={fs.id}
                            type="button"
                            onClick={() => { haptic(6); setFrameStyle(fs.id); }}
                            className="px-2.5 py-1 rounded-full text-[10.5px] font-semibold border transition"
                            style={frameStyle === fs.id ? { backgroundColor: 'var(--theme-primary)', color: '#FFF8EB', borderColor: 'var(--theme-primary)' } : { backgroundColor: '#FAF5EC', color: 'var(--theme-ink)', borderColor: 'var(--theme-border)' }}
                          >
                            {fs.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Editable Subtitle, Date & Curated For (clear any field to leave it blank!) */}
                    <div className="pt-1 border-t border-dashed" style={{ borderColor: 'var(--theme-border)' }}>
                      <div className="flex items-center justify-center md:justify-start gap-1.5 text-[10px] font-bold uppercase tracking-wider mb-2 mt-2" style={{ color: 'var(--theme-ink)' }}>
                        <Type className="w-3 h-3" /><span>Cover Text (Edit or leave blank)</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                        <label className="block">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-[10px] font-semibold" style={{ color: 'var(--theme-subink)' }}>Subtitle</span>
                            {customSubtitle && <button type="button" onClick={() => setCustomSubtitle('')} className="text-[9.5px] underline" style={{ color: 'var(--theme-primary)' }}>Leave blank</button>}
                          </div>
                          <input
                            type="text"
                            value={customSubtitle}
                            onChange={(e) => setCustomSubtitle(e.target.value)}
                            placeholder="Leave blank for none"
                            maxLength={42}
                            className="w-full px-2.5 py-1.5 rounded-lg border text-xs bg-[#FFFCF6] outline-none focus:ring-2 focus:ring-[#C9921D]/40"
                            style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-ink)' }}
                          />
                        </label>
                        <label className="block">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-[10px] font-semibold" style={{ color: 'var(--theme-subink)' }}>Date</span>
                            {customDate && <button type="button" onClick={() => setCustomDate('')} className="text-[9.5px] underline" style={{ color: 'var(--theme-primary)' }}>Leave blank</button>}
                          </div>
                          <input
                            type="text"
                            value={customDate}
                            onChange={(e) => setCustomDate(e.target.value)}
                            placeholder="e.g. 20 January 2027"
                            maxLength={42}
                            className="w-full px-2.5 py-1.5 rounded-lg border text-xs bg-[#FFFCF6] outline-none focus:ring-2 focus:ring-[#C9921D]/40"
                            style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-ink)' }}
                          />
                        </label>
                        <label className="block sm:col-span-2">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-[10px] font-semibold" style={{ color: 'var(--theme-subink)' }}>Curated For</span>
                            {customCurated && <button type="button" onClick={() => setCustomCurated('')} className="text-[9.5px] underline" style={{ color: 'var(--theme-primary)' }}>Leave blank</button>}
                          </div>
                          <input
                            type="text"
                            value={customCurated}
                            onChange={(e) => setCustomCurated(e.target.value)}
                            placeholder="Guest or family name (blank to hide)"
                            maxLength={40}
                            className="w-full px-2.5 py-1.5 rounded-lg border text-xs bg-[#FFFCF6] outline-none focus:ring-2 focus:ring-[#C9921D]/40"
                            style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-ink)' }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 9 Themes Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {ALBUM_TEMPLATES.map((tpl) => {
                  const active = templateId === tpl.id;
                  const cardCfg = resolveAlbumConfig(tpl.id, paletteId, pageBgId, frameStyle);
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        haptic(8);
                        setTemplateId(tpl.id);
                        setPageBgId('default');
                        setPaletteId('default');
                        setFrameStyle('default');
                      }}
                      className={`p-2 rounded-2xl border-2 text-left transition flex flex-col ${active ? 'bg-white shadow-md scale-[1.01]' : 'bg-white/85 hover:bg-white'}`}
                      style={{ borderColor: active ? 'var(--theme-primary)' : 'var(--theme-border)' }}
                    >
                      <AlbumCoverPreview tpl={cardCfg} fields={fields} format={format} compact />
                      <div className="mt-2 px-0.5 flex items-center justify-between gap-1">
                        <span className="font-serif text-[12px] sm:text-[13px] font-bold leading-tight truncate" style={{ color: 'var(--theme-ink)' }}>{tpl.label}</span>
                        {active && <span className="w-4 h-4 rounded-full text-white flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--theme-primary)' }}><Check className="w-2.5 h-2.5 stroke-[3]" /></span>}
                      </div>
                      <span className="px-0.5 text-[9.5px] leading-snug" style={{ color: 'var(--theme-subink)' }}>{tpl.badge}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-3xl bg-white border p-4 shadow-sm" style={{ borderColor: 'var(--theme-border)' }}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--theme-ink)' }}>
                    <BookOpen className="w-4 h-4" style={{ color: 'var(--theme-primary)' }} />
                    Live {isSquare ? 'Square' : 'A4'} Flipbook ({flipIdx + 1} / {totalPreviewPages})
                  </span>
                  <div className="flex items-center gap-1.5">
                    {['square', 'a4'].map((fmt) => (
                      <button key={fmt} type="button" onClick={() => setFormat(fmt)} className="px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase" style={format === fmt ? { backgroundColor: 'var(--theme-primary)', color: '#FFF8EB', borderColor: 'var(--theme-primary)' } : { backgroundColor: '#FFF', color: 'var(--theme-ink)', borderColor: 'var(--theme-border)' }}>
                        {fmt === 'square' ? '1:1' : 'A4'}
                      </button>
                    ))}
                    <button type="button" disabled={flipIdx === 0} onClick={() => setFlipIdx((i) => Math.max(0, i - 1))} className="w-8 h-8 rounded-full border flex items-center justify-center disabled:opacity-35" style={{ borderColor: 'var(--theme-border)' }}><ChevronLeft className="w-4 h-4" /></button>
                    <button type="button" disabled={flipIdx >= totalPreviewPages - 1} onClick={() => setFlipIdx((i) => Math.min(totalPreviewPages - 1, i + 1))} className="w-8 h-8 rounded-full border flex items-center justify-center disabled:opacity-35" style={{ borderColor: 'var(--theme-border)' }}><ChevronRight className="w-4 h-4" /></button>
                  </div>
                </div>

                <div className="min-h-[310px] flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    {flipIdx === 0 ? (
                      <motion.div key={`p-cover-${format}-${templateId}`} initial={{ opacity: 0, rotateY: -12 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0 }} className={isSquare ? 'w-[275px]' : 'w-[228px]'}>
                        <AlbumCoverPreview tpl={activeCfg} fields={fields} format={format} />
                      </motion.div>
                    ) : flipIdx === 1 ? (
                      <InnerSpreadFrame tpl={activeCfg} isSquare={isSquare} pageNum={2} fields={fields}>
                        <div className="flex flex-col items-center justify-center text-center px-3">
                          <img
                            src={activeCfg.id === 'kolam' && activeCfg.isDarkPage ? '/opening/parts/kolam-diamond-white.webp' : '/opening/parts/kolam-diamond-gold.webp'}
                            alt=""
                            className="w-16 h-16 object-contain mb-2"
                            style={activeCfg.id === 'kolam' && activeCfg.isDarkPage ? { mixBlendMode: 'screen', filter: 'brightness(1.6)' } : undefined}
                          />
                          {fields.curated && <div className="text-[8.5px] uppercase tracking-[0.2em] font-bold" style={{ color: activeCfg.accent }}>{fields.curated}</div>}
                          <p className="mt-1.5 font-serif italic text-[12px] leading-relaxed" style={{ color: activeCfg.ink }}>
                            Every photograph here holds a cherished moment from {COUPLE_FULL_TITLE}&apos;s {fields.sub || 'celebration'}.
                          </p>
                        </div>
                      </InnerSpreadFrame>
                    ) : flipIdx === totalPreviewPages - 1 ? (
                      <ClosingCoverPreview tpl={activeCfg} fields={fields} isSquare={isSquare} />
                    ) : (
                      (() => {
                        const sp = spreads[flipIdx - 2];
                        const isPairA4 = sp.layout === 'pair' && !isSquare;
                        return (
                          <InnerSpreadFrame tpl={activeCfg} isSquare={isSquare} pageNum={flipIdx + 1} fields={fields}>
                            <div className={`flex-1 grid gap-2 min-h-0 px-0.5 ${sp.layout === 'single' || isPairA4 ? 'grid-cols-1' : 'grid-cols-2'} ${isPairA4 ? 'grid-rows-2' : ''}`}>
                              {sp.items.map((p, idx) => (
                                <PhotoFrameSlot key={p.id || idx} photo={p} tpl={activeCfg} idx={idx} layout={sp.layout} />
                              ))}
                            </div>
                          </InnerSpreadFrame>
                        );
                      })()
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {selected.map((p, i) => (
                  <div key={p.id} className="flex items-center gap-2.5 p-2 rounded-xl bg-white border" style={{ borderColor: 'var(--theme-border)' }}>
                    <img src={p.thumbUrl || p.url} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" />
                    <div className="flex-1 min-w-0 text-xs">
                      <div className="font-medium truncate" style={{ color: 'var(--theme-ink)' }}>Photo #{i + 1}</div>
                      <div className="text-[10px]" style={{ color: 'var(--theme-subink)' }}>Reorder for your spreads</div>
                    </div>
                    <button type="button" onClick={() => move(i, -1)} className="p-1.5" aria-label="Move up"><ArrowUp className="w-4 h-4" /></button>
                    <button type="button" onClick={() => move(i, 1)} className="p-1.5" aria-label="Move down"><ArrowDown className="w-4 h-4" /></button>
                    <button type="button" onClick={() => togglePhoto(p)} className="p-1.5 text-[#A0162D]" aria-label="Remove"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="py-10 text-center space-y-4">
              {binding ? (
                <>
                  <p className="font-serif text-2xl font-bold" style={{ color: 'var(--theme-ink)' }}>{exportKind === 'flipbook' ? 'Binding your Royal Flipbook…' : `Crafting your Royal PDF (${pct}%)`}</p>
                  <div className="max-w-xs mx-auto h-3 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--theme-soft)' }}><div className="h-full transition-all" style={{ width: `${pct}%`, backgroundColor: 'var(--theme-primary)' }} /></div>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center bg-[#ECF7F0] text-[#0E5A3E]"><Check className="w-8 h-8" /></div>
                  <h3 className="font-serif text-2xl font-bold" style={{ color: 'var(--theme-ink)' }}>{exportKind === 'flipbook' ? 'Your Interactive Flipbook is Ready!' : 'Your Royal Album PDF is Ready!'}</h3>
                  <p className="text-xs max-w-sm mx-auto" style={{ color: 'var(--theme-subink)' }}>
                    {activeCfg.label} · {activePageColour.name} · {isSquare ? 'Square (1:1)' : 'A4 Portrait'}
                  </p>
                  <div className="flex flex-wrap justify-center gap-2.5">
                    {exportKind === 'flipbook'
                      ? <button type="button" onClick={() => saveBlob(flipResult)} className="px-6 py-3 rounded-full text-sm font-semibold inline-flex items-center gap-2 shadow-lg text-[#FFF8EB]" style={{ backgroundColor: 'var(--theme-primary)' }}><Download className="w-4 h-4" /> Save HTML Flipbook</button>
                      : <button type="button" onClick={() => saveBlob(pdfResult)} className="px-6 py-3 rounded-full text-sm font-semibold inline-flex items-center gap-2 shadow-lg text-[#FFF8EB]" style={{ backgroundColor: 'var(--theme-primary)' }}><Download className="w-4 h-4" /> Save PDF Album</button>}
                    <button type="button" onClick={() => handleBind(exportKind === 'flipbook' ? 'pdf' : 'flipbook')} className="px-5 py-3 rounded-full border-2 text-sm font-semibold inline-flex items-center gap-2" style={{ borderColor: 'var(--theme-primary)', color: 'var(--theme-primary)' }}>
                      {exportKind === 'flipbook' ? <Download className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />} Also Export {exportKind === 'flipbook' ? 'PDF' : 'HTML Flipbook'}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {step < 4 && (
          <div className="px-4 sm:px-6 py-3 border-t flex items-center justify-between gap-2" style={{ backgroundColor: 'var(--theme-surface-alt, #F2E7D2)', borderColor: 'var(--theme-border)' }}>
            <button type="button" onClick={() => (step === 1 ? onClose() : setStep(step - 1))} className="px-4 py-2 rounded-full text-sm font-medium" style={{ color: 'var(--theme-ink)' }}>
              {step === 1 ? 'Cancel' : 'Back'}
            </button>
            {step === 3 ? (
              <div className="flex gap-2">
                <button type="button" disabled={selected.length === 0} onClick={() => handleBind('flipbook')} className="px-4 py-2.5 rounded-full border-2 text-xs sm:text-sm font-semibold disabled:opacity-40 inline-flex items-center gap-1.5" style={{ borderColor: 'var(--theme-primary)', color: 'var(--theme-primary)', backgroundColor: '#FFF' }}>
                  <BookOpen className="w-4 h-4" /> Flipbook
                </button>
                <button type="button" disabled={selected.length === 0} onClick={() => handleBind('pdf')} className="px-5 py-2.5 rounded-full text-[#FFF8EB] text-xs sm:text-sm font-semibold disabled:opacity-40 inline-flex items-center gap-1.5" style={{ backgroundColor: 'var(--theme-primary)' }}>
                  <Download className="w-4 h-4" /> Make PDF
                </button>
              </div>
            ) : (
              <button type="button" disabled={step === 1 && selected.length === 0} onClick={() => { const nx = step + 1; setStep(nx); if (nx === 3) setFlipIdx(0); }} className="px-6 py-2.5 rounded-full text-[#FFF8EB] text-sm font-semibold disabled:opacity-40" style={{ backgroundColor: 'var(--theme-primary)' }}>
                Next
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
