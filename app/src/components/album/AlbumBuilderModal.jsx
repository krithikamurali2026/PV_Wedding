import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Download, ArrowUp, ArrowDown, Trash2, Sparkles, Eye, BookOpen, ChevronLeft, ChevronRight, Palette } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { useI18n } from '../../i18n/index.jsx';
import {
  COUPLE_FULL_TITLE,
  ALBUM_SUBTITLE,
  ALBUM_TEMPLATES,
  ALBUM_PALETTES,
  planSmartSpreads,
  buildWeddingAlbumFile,
  buildWeddingFlipbookHtml,
} from '../../utils/albumPdf.js';
import { InfoTip } from '../ui/InfoTip.jsx';
import { haptic } from '../../utils/haptics.js';

/** Delicate iridescent peacock feather SVG accent for the Royal Peacock theme */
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

/** 4-point celestial gold star for Midnight Tanjore */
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
    ? 'repeating-linear-gradient(90deg, #D9A732 0 5px, transparent 5px 10px)'
    : 'repeating-linear-gradient(180deg, #D9A732 0 5px, transparent 5px 10px)';
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        background: `linear-gradient(${gradDir}, #6B1129 0%, #7F1934 18%, #D9A732 22%, #6E132B 28%, #6E132B 48%, #E3B64B 50%, #6E132B 52%, #6E132B 74%, #D9A732 78%, #7F1934 84%, #5E0F24 100%)`,
        ...style,
      }}
    >
      <div
        className="absolute inset-0 opacity-65"
        style={{
          backgroundImage: teethBg,
          ...(horizontal ? { height: '14%', top: 0 } : { width: '14%', right: 0 }),
        }}
      />
    </div>
  );
}

/**
 * 9 RADICALLY DISTINCT royal album covers — zero shared template,
 * fluid `cqi` text scaling, zero "Welcome", exact title hierarchy:
 *   Padmini & Venkatramana
 *   Kalyana Vaibhogam
 *   Date + Curated for {Guest}
 */
function AlbumCoverPreview({ tpl, palette, guestName, formattedDate, format = 'square', compact = false }) {
  const coupleSrc = CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg';
  const isSquare = format !== 'a4';
  const dateText = formattedDate || 'Wednesday, 20 January 2027';
  const curatedText = `Curated for ${guestName || 'Guest'}`;
  const aspectCls = isSquare ? 'aspect-square' : 'aspect-[1/1.414]';
  const cqStyle = { containerType: 'inline-size' };

  // ── 1. GOLDEN GOPURAM — Full Liquid-Gold Frame + Clear Tower Vista + Grounded Gold Plinth! ──
  if (tpl.id === 'gopuram') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden select-none shadow-lg`}
        style={{
          ...cqStyle,
          background: 'linear-gradient(155deg, #FCE392 0%, #D49A21 50%, #9E680C 100%)',
          padding: '4.5%',
        }}
      >
        <div className="relative w-full h-full flex flex-col overflow-hidden rounded-[9px]" style={{ border: '1.5px solid #8A5404' }}>
          {/* Upper 65%: Clear, radiant liquid-gold Srirangam Rajagopuram vista */}
          <div className="relative w-full flex-[66] overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                backgroundImage: `url(${tpl.coverImg})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center 42%',
                filter: 'brightness(1.08) saturate(1.3) sepia(0.18)',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[44%]"
              style={{ background: 'linear-gradient(180deg, rgba(84,42,4,0.78) 0%, rgba(168,108,16,0.22) 65%, transparent 100%)' }}
            />
            <div className="relative z-10 text-center pt-[5%] px-[6%] leading-[1.1]">
              <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '5.5cqi', color: '#FFF4C4', textShadow: '0 2px 10px rgba(42,18,2,0.92)' }}>
                {COUPLE_FULL_TITLE}
              </div>
              <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.4cqi]" style={{ fontSize: '3.6cqi', color: '#FFFBEB', textShadow: '0 1px 8px rgba(42,18,2,0.88)' }}>
                {ALBUM_SUBTITLE}
              </div>
            </div>
          </div>

          {/* Lower 34%: Solid brushed champagne-gold plinth with anchored arch portrait + balanced text! */}
          <div
            className="relative flex-[34] flex items-center justify-between px-[6%] gap-[4%]"
            style={{
              background: 'linear-gradient(135deg, #FFF3CC 0%, #F4D273 52%, #E1B246 100%)',
              borderTop: '2px solid #9A630A',
            }}
          >
            <div
              className="relative shrink-0 rounded-t-full rounded-b-[3px] overflow-hidden shadow-lg"
              style={{
                width: isSquare ? '24cqi' : '29cqi',
                aspectRatio: '3 / 3.55',
                border: '2px solid #8A5404',
                backgroundColor: '#FFF9EE',
              }}
            >
              <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
            </div>

            <div className="flex-1 text-left leading-[1.2] min-w-0">
              {!compact && (
                <div className="uppercase tracking-[0.09em] font-bold" style={{ fontSize: '2.2cqi', color: '#6E3E04' }}>
                  {dateText}
                </div>
              )}
              <div className="w-[38%] h-[1.5px] my-[1.2cqi]" style={{ backgroundColor: '#9A630A' }} />
              <div className="font-serif italic font-bold leading-tight" style={{ fontSize: compact ? '4cqi' : '3.8cqi', color: '#4A2504' }}>
                {curatedText}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── 2. ROYAL PEACOCK — Deep Sapphire-Teal Silk + Peacock Feather Fans + Tall Gilded Arch ──
  if (tpl.id === 'peacock') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{
          ...cqStyle,
          backgroundImage: `url(${tpl.coverImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: '2px solid #DFB64C',
          padding: isSquare ? '14% 13%' : '16% 13%',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(6,64,70,0.08) 0%, rgba(4,34,38,0.56) 100%)' }}
        />
        <PeacockFeatherAccent className="pointer-events-none absolute top-[6%] left-[5%] w-[15cqi] -rotate-[38deg] drop-shadow" />
        <PeacockFeatherAccent className="pointer-events-none absolute top-[6%] right-[5%] w-[15cqi] rotate-[38deg] drop-shadow" />

        <div className="relative z-10 w-full leading-[1.12]">
          <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '4.9cqi', color: '#FCE8A4', textShadow: '0 2px 10px rgba(0,0,0,0.85)' }}>
            {COUPLE_FULL_TITLE}
          </div>
          <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.4cqi]" style={{ fontSize: '3.5cqi', color: '#DFF7F2' }}>
            {ALBUM_SUBTITLE}
          </div>
        </div>

        <div
          className="relative z-10 shadow-2xl"
          style={{
            width: isSquare ? '39cqi' : '48cqi',
            padding: '1.3cqi',
            background: 'linear-gradient(155deg, #FCE8A4 0%, #DFB64C 50%, #9E7316 100%)',
            borderRadius: '999px 999px 5px 5px',
          }}
        >
          <div className="w-full overflow-hidden rounded-t-full rounded-b-[3px]" style={{ aspectRatio: isSquare ? '3 / 3.4' : '3 / 3.7' }}>
            <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
          </div>
        </div>

        <div className="relative z-10 w-full leading-[1.2]">
          {!compact && <div className="uppercase tracking-[0.12em] whitespace-nowrap" style={{ fontSize: '2.2cqi', color: '#CBECE6' }}>{dateText}</div>}
          <div className="font-serif italic truncate" style={{ fontSize: compact ? '3.3cqi' : '3.4cqi', color: '#FCE8A4' }}>{curatedText}</div>
        </div>
      </div>
    );
  }

  // ── 3. SIKKU KOLAM — Authentic Tamil Semman Terracotta Red + REAL Rice-Flour Sikku Kolams! ──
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
        {/* Dashed chalk-white pulli border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3%] rounded-[10px]"
          style={{ border: '1.5px dashed rgba(255,246,232,0.72)' }}
        />
        {/* Real white rice-flour Sikku Kolams */}
        <img
          src="/opening/parts/kolam-round-white.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[78%] h-[78%] object-contain opacity-35"
          style={{ mixBlendMode: 'screen' }}
        />
        {['top-[4%] left-[4%]', 'top-[4%] right-[4%]', 'bottom-[4%] left-[4%]', 'bottom-[4%] right-[4%]'].map((pos) => (
          <img
            key={pos}
            src="/opening/parts/kolam-diamond-white.webp"
            alt=""
            aria-hidden="true"
            className={`pointer-events-none absolute ${pos} w-[16cqi] h-[16cqi] object-contain opacity-75`}
            style={{ mixBlendMode: 'screen' }}
          />
        ))}

        <div className="relative z-10 w-full leading-[1.12]">
          <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '5.3cqi', color: '#FFF8EB', textShadow: '0 2px 8px rgba(42,8,4,0.7)' }}>
            {COUPLE_FULL_TITLE}
          </div>
          <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.4cqi]" style={{ fontSize: '3.6cqi', color: '#FADAA0' }}>
            {ALBUM_SUBTITLE}
          </div>
        </div>

        {/* Circular portrait glowing in the heart of the Sikku Kolam */}
        <div
          className="relative z-10 rounded-full overflow-hidden shadow-2xl"
          style={{
            width: isSquare ? '40cqi' : '48cqi',
            aspectRatio: '1 / 1',
            border: '2.5px solid #FFF8EB',
            boxShadow: '0 0 0 3px rgba(250,218,160,0.45)',
          }}
        >
          <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
        </div>

        <div className="relative z-10 w-full leading-[1.2]">
          {!compact && <div className="uppercase tracking-[0.12em] whitespace-nowrap" style={{ fontSize: '2.2cqi', color: '#FBE5BE' }}>{dateText}</div>}
          <div className="font-serif italic font-semibold truncate" style={{ fontSize: compact ? '3.3cqi' : '3.4cqi', color: '#FFF8EB' }}>{curatedText}</div>
        </div>
      </div>
    );
  }

  // ── 4. MADURAI MALLIPOO — Fresh Jasmine Garland on Soft Botanical Sage Cotton Paper ──
  if (tpl.id === 'mallipoo') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{
          ...cqStyle,
          background: 'radial-gradient(circle at 50% 50%, #F1F6EE 0%, #DCE8D9 100%)',
          border: '2px solid #C4A03E',
          padding: '5.5% 5%',
        }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-[3%] rounded-[10px] border border-[#2B684E]/40" />
        <div className="relative z-10 w-full leading-[1.12]">
          <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '5.4cqi', color: '#174A36' }}>{COUPLE_FULL_TITLE}</div>
          <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.3cqi]" style={{ fontSize: '3.6cqi', color: '#2B684E' }}>{ALBUM_SUBTITLE}</div>
        </div>
        <div className={`relative z-10 my-auto shadow-[0_4px_14px_rgba(32,68,48,0.16)] ${isSquare ? 'h-[70%] aspect-[3/4]' : 'w-[86%] aspect-[3/4]'}`}>
          <img src={tpl.coverImg} alt="Madurai Mallipoo Garland" className="w-full h-full object-contain block" />
          <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="absolute object-cover object-top" style={{ left: '22.3%', top: '22%', width: '55.4%', height: '56.2%' }} />
        </div>
        <div className="relative z-10 w-full leading-[1.2]">
          {!compact && <div className="uppercase tracking-[0.11em] whitespace-nowrap" style={{ fontSize: '2.2cqi', color: '#4B6F5C' }}>{dateText}</div>}
          <div className="font-serif italic font-semibold truncate" style={{ fontSize: compact ? '3.3cqi' : '3.4cqi', color: '#174A36' }}>{curatedText}</div>
        </div>
      </div>
    );
  }

  // ── 5. KANJEEVARAM SILK — Crimson Raw Silk Zari + Double-Gold Octagonal Medallion ──
  if (tpl.id === 'heirloom') {
    const tint = palette && palette.id !== 'maroon';
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{
          ...cqStyle,
          backgroundImage: `url(${tpl.coverImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: `2px solid ${palette?.gold || '#D4AF37'}`,
          padding: isSquare ? '11.5% 12%' : '13% 12%',
        }}
      >
        {tint && <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundColor: palette.primary, mixBlendMode: 'color', opacity: 0.72 }} />}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(10,10,10,0.04), rgba(14,6,8,0.48))' }} />
        <div className="relative z-10 w-full leading-[1.12]">
          <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '5.1cqi', color: '#FFE8A3', textShadow: '0 2px 10px rgba(0,0,0,0.85)' }}>{COUPLE_FULL_TITLE}</div>
          <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.4cqi]" style={{ fontSize: '3.6cqi', color: '#FCEFC8' }}>{ALBUM_SUBTITLE}</div>
        </div>
        <div
          className="relative z-10 shadow-2xl"
          style={{
            width: isSquare ? '40cqi' : '48cqi',
            padding: '1.2cqi',
            background: 'linear-gradient(155deg, #FBE498 0%, #D4AF37 52%, #9A6810 100%)',
            clipPath: 'polygon(13% 0%, 87% 0%, 100% 11%, 100% 89%, 87% 100%, 13% 100%, 0% 89%, 0% 11%)',
          }}
        >
          <div className="w-full overflow-hidden" style={{ aspectRatio: isSquare ? '3 / 3.4' : '3 / 3.7', clipPath: 'polygon(13% 0%, 87% 0%, 100% 11%, 100% 89%, 87% 100%, 13% 100%, 0% 89%, 0% 11%)' }}>
            <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
          </div>
        </div>
        <div className="relative z-10 w-full leading-[1.2]">
          {!compact && <div className="uppercase tracking-[0.12em] whitespace-nowrap" style={{ fontSize: '2.2cqi', color: '#FCEFC8' }}>{dateText}</div>}
          <div className="font-serif italic truncate" style={{ fontSize: compact ? '3.3cqi' : '3.4cqi', color: '#FFE8A3' }}>{curatedText}</div>
        </div>
      </div>
    );
  }

  // ── 6. LOTUS ROSE SILK — Dusty Blush-Rose Embossed Book + Double Rose-Gold Oval Cameo ──
  if (tpl.id === 'rose') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{
          ...cqStyle,
          backgroundImage: `url(${tpl.coverImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: '2px solid #C98E63',
          padding: isSquare ? '16% 16%' : '18.5% 16%',
        }}
      >
        <div className="relative z-10 w-full leading-[1.12]">
          <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '4.6cqi', color: '#5E1E32' }}>{COUPLE_FULL_TITLE}</div>
          <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.4cqi]" style={{ fontSize: '3.3cqi', color: '#9A3F5B' }}>{ALBUM_SUBTITLE}</div>
        </div>
        <div
          className="relative z-10 rounded-full p-[1.3cqi] shadow-xl"
          style={{ width: isSquare ? '38cqi' : '46cqi', aspectRatio: '3 / 3.85', background: 'linear-gradient(155deg, #F6DCC8 0%, #C98E63 55%, #9B6443 100%)' }}
        >
          <div className="w-full h-full rounded-full overflow-hidden border border-[#FFF8F6]">
            <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
          </div>
        </div>
        <div className="relative z-10 w-full leading-[1.2]">
          {!compact && <div className="uppercase tracking-[0.11em] whitespace-nowrap" style={{ fontSize: '2.1cqi', color: '#8E5868' }}>{dateText}</div>}
          <div className="font-serif italic font-semibold truncate" style={{ fontSize: compact ? '3.2cqi' : '3.3cqi', color: '#5E1E32' }}>{curatedText}</div>
        </div>
      </div>
    );
  }

  // ── 7. PATTU ANGAVASTRAM — Realistic Handloom Cream Kora Silk + Broad Maroon/Gold Korvai Border! ──
  if (tpl.id === 'angavastram') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden select-none shadow-lg`}
        style={{
          ...cqStyle,
          background: 'linear-gradient(135deg, #FDF8EC 0%, #F5EBCE 52%, #EDE0BC 100%)',
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(168,136,88,0.06) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgba(168,136,88,0.05) 0 1px, transparent 1px 6px), linear-gradient(135deg, #FDF8EC 0%, #F5EBCE 52%, #EDE0BC 100%)',
          border: '2px solid #C8941F',
        }}
      >
        {/* Authentic broad left & bottom woven maroon-and-gold korvai temple borders */}
        <KorvaiStrip horizontal={false} className="absolute inset-y-0 left-0 w-[13%]" />
        <KorvaiStrip horizontal className="absolute inset-x-0 bottom-0 h-[13%]" />

        {/* Gold zari tissue hairline inside cream silk field */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{ left: '16.5%', top: '5%', right: '5%', bottom: '16.5%', border: '1px solid rgba(200,148,31,0.5)' }}
        />

        {/* Centered composition inside the open ivory silk field */}
        <div
          className="relative z-10 flex flex-col items-center justify-between text-center"
          style={{ position: 'absolute', left: '17%', top: '7%', right: '5.5%', bottom: '17.5%' }}
        >
          <div className="w-full leading-[1.12]">
            <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '4.9cqi', color: '#6E132C' }}>{COUPLE_FULL_TITLE}</div>
            <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.3cqi]" style={{ fontSize: '3.3cqi', color: '#9C6B14' }}>{ALBUM_SUBTITLE}</div>
          </div>

          <div
            className="bg-white shadow-lg overflow-hidden"
            style={{ width: isSquare ? '44cqi' : '50cqi', aspectRatio: isSquare ? '4 / 4.2' : '4 / 4.9', padding: '1.6cqi', border: '1.5px solid #C8941F' }}
          >
            <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
          </div>
          <span className="h-[1px]" aria-hidden="true" />
        </div>

        {/* Date & Curated for woven crisply across bottom maroon pallu border */}
        <div className="absolute inset-x-0 bottom-0 h-[13%] flex flex-col items-center justify-center text-center z-20 leading-tight px-[6%]">
          {!compact && <div className="uppercase tracking-[0.12em] whitespace-nowrap" style={{ fontSize: '2cqi', color: '#FCEBC2' }}>{dateText}</div>}
          <div className="font-serif italic font-semibold truncate" style={{ fontSize: compact ? '3.1cqi' : '3.2cqi', color: '#FFFFFF' }}>{curatedText}</div>
        </div>
      </div>
    );
  }

  // ── 8. MIDNIGHT TANJORE — Dramatic Asymmetric Split (Portrait LEFT, Right-Aligned Gold Title RIGHT!) ──
  if (tpl.id === 'indigo') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex items-center justify-between select-none shadow-lg`}
        style={{
          ...cqStyle,
          background: 'radial-gradient(ellipse at 26% 36%, #1D3976 0%, #08132B 100%)',
          border: '2px solid #E8C563',
          padding: '8%',
          gap: '5%',
        }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-[3%] rounded-[10px] border border-[#E8C563]/65" />
        <Star4 className="pointer-events-none absolute top-[7%] left-[7%] w-[4.5cqi] text-[#F5D67B]" />
        <Star4 className="pointer-events-none absolute top-[8%] right-[8%] w-[5cqi] text-[#F5D67B]" />
        <Star4 className="pointer-events-none absolute bottom-[8%] right-[10%] w-[4cqi] text-[#F5D67B]/85" />
        <Star4 className="pointer-events-none absolute bottom-[9%] left-[9%] w-[3.8cqi] text-[#F5D67B]/80" />

        {/* Portrait LEFT */}
        <div
          className="relative z-10 shrink-0 shadow-2xl overflow-hidden"
          style={{ width: '43%', aspectRatio: isSquare ? '3 / 4' : '3 / 4.3', padding: '1cqi', background: 'linear-gradient(155deg, #FCE8A4, #C89A2C)' }}
        >
          <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
        </div>

        {/* Right-aligned title RIGHT */}
        <div className="relative z-10 flex-1 text-right leading-[1.12] min-w-0">
          <div className="font-serif font-bold" style={{ fontSize: '4.9cqi', color: '#F5D67B' }}>
            Padmini &amp;
            <br />
            Venkatramana
          </div>
          <div className="font-serif italic mt-[0.8cqi]" style={{ fontSize: '3.4cqi', color: '#DCE6F8' }}>
            {ALBUM_SUBTITLE}
          </div>
          <div className="w-[44%] h-[1.5px] ml-auto my-[1.8cqi]" style={{ backgroundColor: '#E8C563' }} />
          {!compact && <div className="uppercase tracking-[0.07em]" style={{ fontSize: '1.9cqi', color: '#FCEAB4' }}>{dateText}</div>}
          <div className="font-serif italic font-semibold mt-[0.5cqi]" style={{ fontSize: compact ? '3cqi' : '3.2cqi', color: '#FFFFFF' }}>{curatedText}</div>
        </div>
      </div>
    );
  }

  // ── 9. SUNLIT LINEN — Left-Aligned Typography + Tilted Instant Polaroid & Washi Tape ──
  return (
    <div
      className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex items-center justify-between text-left select-none shadow-lg`}
      style={{
        ...cqStyle,
        backgroundImage: `url(${tpl.coverImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        border: '2px solid #C9953B',
        padding: '8.5%',
      }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-[3%] rounded-[10px] border border-dashed border-[#8E6240]/55" />
      <div className="relative z-10 flex flex-col justify-between h-full w-[45%]">
        <div className="pt-[3%] leading-[1.08]">
          <div className="font-serif font-bold" style={{ fontSize: '5cqi', color: '#3B2318' }}>
            Padmini &amp;
            <br />
            Venkatramana
          </div>
          <div className="font-serif italic font-semibold mt-[0.8cqi]" style={{ fontSize: '3.5cqi', color: '#8E6240' }}>{ALBUM_SUBTITLE}</div>
          <div className="w-[40%] h-[1.5px] mt-[1.8cqi]" style={{ backgroundColor: '#C9953B' }} />
        </div>
        <div className="pb-[3%] leading-[1.2]">
          {!compact && <div className="uppercase tracking-[0.06em] whitespace-nowrap" style={{ fontSize: '1.95cqi', color: '#7A5640' }}>{dateText}</div>}
          <div className="font-serif italic font-semibold mt-[0.4cqi]" style={{ fontSize: compact ? '2.9cqi' : '3.2cqi', color: '#3B2318' }}>{curatedText}</div>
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

/** Unique matching inner spread page for every single one of the 9 themes! */
function InnerSpreadFrame({ tpl, children, isSquare, pageNum }) {
  const aspectCls = isSquare ? 'aspect-square max-w-[300px]' : 'aspect-[1/1.414] max-w-[250px]';
  const isKolam = tpl.id === 'kolam';
  const isAngavastram = tpl.id === 'angavastram';
  const isGopuram = tpl.id === 'gopuram';
  const isPeacock = tpl.id === 'peacock';
  const isIndigo = tpl.id === 'indigo';
  const isMallipoo = tpl.id === 'mallipoo';
  const isRose = tpl.id === 'rose';
  const isPolaroid = tpl.id === 'polaroid';

  return (
    <motion.div
      key={`p-sp-${pageNum}-${tpl.id}-${isSquare}`}
      initial={{ opacity: 0, rotateY: -10 }}
      animate={{ opacity: 1, rotateY: 0 }}
      exit={{ opacity: 0 }}
      className={`relative w-full ${aspectCls} rounded-xl flex flex-col justify-between shadow-lg overflow-hidden`}
      style={{
        backgroundColor: tpl.bg,
        border: isPolaroid ? '2px solid #C9953B88' : `2.5px solid ${isKolam ? '#6F1F16' : tpl.accent}`,
        paddingLeft: isAngavastram ? '24px' : '12px',
        paddingRight: '12px',
        paddingTop: isKolam ? '28px' : isGopuram ? '14px' : '12px',
        paddingBottom: isKolam ? '28px' : '12px',
        backgroundImage: isPolaroid
          ? 'repeating-linear-gradient(0deg, rgba(116,86,56,0.035) 0 1px, transparent 1px 10px), repeating-linear-gradient(90deg, rgba(116,86,56,0.035) 0 1px, transparent 1px 10px)'
          : isGopuram
          ? 'radial-gradient(circle at 50% 42%, #FFF9E6 0%, #F1D48A 100%)'
          : isAngavastram
          ? 'repeating-linear-gradient(0deg, rgba(168,136,88,0.045) 0 1px, transparent 1px 5px)'
          : undefined,
      }}
    >
      {/* Sikku Kolam terracotta semman top & bottom bands with REAL white Sikku Kolams */}
      {isKolam && (
        <>
          {['top-0 border-b', 'bottom-0 border-t'].map((posCls) => (
            <div
              key={posCls}
              aria-hidden="true"
              className={`absolute inset-x-0 ${posCls} h-[24px] bg-[#6F1F16] border-dashed border-[#FFF6E8]/60 flex items-center justify-between px-3`}
              style={{ isolation: 'isolate' }}
            >
              <img src="/opening/parts/kolam-diamond-white.webp" alt="" className="w-[18px] h-[18px] object-contain" style={{ mixBlendMode: 'screen', filter: 'brightness(1.85) contrast(1.6)' }} />
              <span className="w-1 h-1 rounded-full bg-[#FFF6E8]/75" />
              <img src="/opening/parts/kolam-round-white.webp" alt="" className="w-[18px] h-[18px] object-contain" style={{ mixBlendMode: 'screen', filter: 'brightness(1.85) contrast(1.6)' }} />
              <span className="w-1 h-1 rounded-full bg-[#FFF6E8]/75" />
              <img src="/opening/parts/kolam-diamond-white.webp" alt="" className="w-[18px] h-[18px] object-contain" style={{ mixBlendMode: 'screen', filter: 'brightness(1.85) contrast(1.6)' }} />
            </div>
          ))}
          <img
            src="/opening/parts/kolam-round-gold.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[62%] h-[62%] object-contain opacity-[0.11]"
          />
        </>
      )}

      {/* Pattu Angavastram authentic woven maroon-gold korvai selvedge band down left edge */}
      {isAngavastram && <KorvaiStrip horizontal={false} className="absolute inset-y-0 left-0 w-[16px]" />}

      {/* Royal Peacock feather corner fans */}
      {isPeacock && (
        <>
          <PeacockFeatherAccent className="pointer-events-none absolute top-1 left-1 w-5 -rotate-45 opacity-90" />
          <PeacockFeatherAccent className="pointer-events-none absolute top-1 right-1 w-5 rotate-45 opacity-90" />
        </>
      )}

      {/* Golden Gopuram round mandala watermark */}
      {isGopuram && (
        <img
          src="/opening/parts/kolam-round-gold.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[58%] h-[58%] object-contain opacity-[0.12]"
        />
      )}

      {/* Midnight Tanjore corner gold stars */}
      {isIndigo && (
        <>
          <Star4 className="pointer-events-none absolute top-1.5 left-1.5 w-3 text-[#C89A2C]" />
          <Star4 className="pointer-events-none absolute top-1.5 right-1.5 w-3 text-[#C89A2C]" />
          <Star4 className="pointer-events-none absolute bottom-1.5 left-1.5 w-3 text-[#C89A2C]" />
          <Star4 className="pointer-events-none absolute bottom-1.5 right-1.5 w-3 text-[#C89A2C]" />
        </>
      )}

      {/* Floral buds for Madurai Mallipoo & Lotus Rose Silk */}
      {(isMallipoo || isRose) &&
        ['top-1 left-1', 'top-1 right-1', 'bottom-1 left-1', 'bottom-1 right-1'].map((pos) => (
          <span
            key={pos}
            aria-hidden="true"
            className={`pointer-events-none absolute ${pos} w-3 h-3 rounded-full border flex items-center justify-center`}
            style={{
              backgroundColor: isRose ? '#FBE2E8' : '#FFFDF8',
              borderColor: isRose ? '#9A3F5B66' : '#2B684E77',
            }}
          >
            <span className="w-1 h-1 rounded-full" style={{ backgroundColor: isRose ? '#9A3F5B' : '#E89AB0' }} />
          </span>
        ))}

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute rounded-[7px] ${isPolaroid ? 'border border-dashed' : 'border'}`}
        style={{
          top: isKolam ? '27px' : '6px',
          bottom: isKolam ? '27px' : '6px',
          left: isAngavastram ? '20px' : '6px',
          right: '6px',
          borderColor: isKolam ? '#6F1F1666' : isIndigo ? '#1B356B' : tpl.accent,
        }}
      />

      <div className="relative z-10 text-center text-[6px] uppercase tracking-[0.16em]" style={{ color: tpl.subInk }}>
        {COUPLE_FULL_TITLE} · {ALBUM_SUBTITLE}
      </div>

      <div className="relative z-10 flex-1 min-h-0 flex flex-col justify-center my-1.5">{children}</div>

      <div className="relative z-10 text-center text-[6px] tracking-[0.18em] opacity-85" style={{ color: tpl.subInk }}>
        — {String(pageNum).padStart(2, '0')} —
      </div>
    </motion.div>
  );
}

/** Matching final BACK COVER for every single one of the 9 themes! */
function ClosingCoverPreview({ tpl, isSquare }) {
  const aspectCls = isSquare ? 'aspect-square max-w-[300px]' : 'aspect-[1/1.414] max-w-[250px]';
  const isKolam = tpl.id === 'kolam';
  const isGopuram = tpl.id === 'gopuram';
  const isAngavastram = tpl.id === 'angavastram';
  const isIndigo = tpl.id === 'indigo';
  const isPeacock = tpl.id === 'peacock';
  const isHeirloom = tpl.id === 'heirloom';

  const bgStyle = isGopuram
    ? { background: 'linear-gradient(155deg, #FCE392 0%, #D49A21 50%, #9E680C 100%)', color: '#4A2504' }
    : isKolam
    ? { background: 'radial-gradient(ellipse, #8C2B20 0%, #58160F 100%)', color: '#FFF8EB' }
    : isIndigo
    ? { background: 'radial-gradient(ellipse, #1D3976 0%, #08132B 100%)', color: '#F5D67B' }
    : isPeacock
    ? { backgroundImage: `url(${tpl.coverImg})`, backgroundSize: 'cover', color: '#FCE8A4' }
    : isHeirloom
    ? { backgroundImage: `url(${tpl.coverImg})`, backgroundSize: 'cover', color: '#FFE8A3' }
    : isAngavastram
    ? { background: 'linear-gradient(135deg, #FDF8EC 0%, #F2E6C8 100%)', color: '#6E132C' }
    : { backgroundColor: tpl.bg, color: tpl.ink };

  return (
    <motion.div
      key={`p-end-${tpl.id}-${isSquare}`}
      initial={{ opacity: 0, rotateY: -12 }}
      animate={{ opacity: 1, rotateY: 0 }}
      exit={{ opacity: 0 }}
      className={`relative w-full ${aspectCls} rounded-xl border-2 p-5 flex flex-col items-center justify-center text-center shadow-lg overflow-hidden`}
      style={{ ...bgStyle, borderColor: isKolam ? '#FFF6E8' : tpl.accent }}
    >
      {(isPeacock || isHeirloom) && (
        <div aria-hidden="true" className="absolute inset-0" style={{ backgroundColor: isPeacock ? 'rgba(4,36,40,0.62)' : 'rgba(38,6,14,0.58)' }} />
      )}
      {isGopuram && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-[3.5%] rounded-lg border border-[#7A4B06]/60" />
      )}
      {isKolam && (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-[3.5%] rounded-lg border border-dashed border-[#FFF6E8]/65" />
          <img
            src="/opening/parts/kolam-round-white.webp"
            alt=""
            className="pointer-events-none absolute w-[76%] h-[76%] object-contain opacity-[0.22]"
            style={{ mixBlendMode: 'screen', filter: 'brightness(1.4)' }}
          />
          {['top-[5%] left-[5%]', 'top-[5%] right-[5%]', 'bottom-[5%] left-[5%]', 'bottom-[5%] right-[5%]'].map((pos) => (
            <img
              key={pos}
              src="/opening/parts/kolam-diamond-white.webp"
              alt=""
              className={`pointer-events-none absolute ${pos} w-9 h-9 object-contain opacity-80`}
              style={{ mixBlendMode: 'screen', filter: 'brightness(1.6) contrast(1.4)' }}
            />
          ))}
        </>
      )}
      {isAngavastram && (
        <>
          <KorvaiStrip horizontal={false} className="absolute inset-y-0 left-0 w-[10%]" />
          <KorvaiStrip horizontal className="absolute inset-x-0 bottom-0 h-[10%]" />
        </>
      )}
      {isIndigo && (
        <>
          <Star4 className="absolute top-3 left-3 w-4 text-[#F5D67B]" />
          <Star4 className="absolute top-3 right-3 w-4 text-[#F5D67B]" />
          <Star4 className="absolute bottom-3 left-3 w-4 text-[#F5D67B]" />
          <Star4 className="absolute bottom-3 right-3 w-4 text-[#F5D67B]" />
        </>
      )}
      <img
        src={isKolam ? '/opening/parts/kolam-round-white.webp' : '/opening/parts/kolam-round-gold.webp'}
        alt=""
        className={`relative z-10 object-contain ${isKolam ? 'w-12 h-12 mb-3' : 'w-16 h-16 mb-2'}`}
        style={isKolam ? { mixBlendMode: 'screen', filter: 'brightness(1.6) contrast(1.3)' } : undefined}
      />
      <div
        className="relative z-10 font-tamil text-2xl font-bold"
        style={isKolam ? { textShadow: '0 2px 10px rgba(42,8,4,0.85)' } : undefined}
      >
        வாழ்க வளமுடன்
      </div>
      <div
        className="relative z-10 font-serif text-base font-semibold mt-1"
        style={isKolam ? { textShadow: '0 1px 6px rgba(42,8,4,0.8)' } : undefined}
      >
        {COUPLE_FULL_TITLE}
      </div>
      <div className="relative z-10 font-serif italic text-xs opacity-90 mt-0.5">{ALBUM_SUBTITLE}</div>
    </motion.div>
  );
}

export function AlbumBuilderModal({ photos = [], guestName = '', onClose }) {
  const { t, lang, formattedDate } = useI18n();
  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState(() => photos.slice(0, 12));
  const [templateId, setTemplateId] = useState('gopuram');
  const [paletteId, setPaletteId] = useState('maroon');
  const [format, setFormat] = useState('square');
  const [flipIdx, setFlipIdx] = useState(0);
  const [binding, setBinding] = useState(false);
  const [pct, setPct] = useState(0);
  const [pdfResult, setPdfResult] = useState(null);
  const [flipResult, setFlipResult] = useState(null);
  const [exportKind, setExportKind] = useState('pdf');

  const activeTpl = ALBUM_TEMPLATES.find((x) => x.id === templateId) || ALBUM_TEMPLATES[0];
  const activePal = ALBUM_PALETTES.find((x) => x.id === paletteId) || ALBUM_PALETTES[0];
  const isSquare = format !== 'a4';
  const spreads = useMemo(() => planSmartSpreads(selected), [selected]);
  const totalPreviewPages = spreads.length + 3;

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
      const args = { photos: selected, templateId, paletteId, format, compiledBy: guestName || 'Guest', formattedDate, onProgress: setPct };
      if (kind === 'flipbook') setFlipResult(await buildWeddingFlipbookHtml(args));
      else setPdfResult(await buildWeddingAlbumFile({ ...args, lang, dedicationText: t('album.builder.dedication') }));
      haptic(22);
    } finally { setBinding(false); }
  };

  return (
    <div className="fixed inset-0 z-[95] bg-black/72 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[93vh] rounded-3xl border-2 flex flex-col overflow-hidden shadow-2xl"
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
              <InfoTip tone="dark" size="xs" align="left" title="How to make your album" text="1. Pick your photos. 2. Choose from 9 unique themes, colour & Square or A4 size. 3. Flip through cover, matching inner pages & closing back cover. 4. Download!" />
            </div>
            <p className="text-[11px] truncate" style={{ color: '#FFF6E5' }}>{COUPLE_FULL_TITLE} · Curated for {guestName || 'Guest'}</p>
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
              <div className="rounded-3xl bg-white border p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-center gap-5" style={{ borderColor: 'var(--theme-border)' }}>
                <div className={`shrink-0 transition-all duration-300 ${isSquare ? 'w-[206px] sm:w-[232px]' : 'w-[176px] sm:w-[196px]'}`}>
                  <AlbumCoverPreview tpl={activeTpl} palette={activePal} guestName={guestName} formattedDate={formattedDate} format={format} />
                </div>
                <div className="text-center sm:text-left space-y-2.5 flex-1 min-w-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider" style={{ backgroundColor: 'var(--theme-soft)', color: 'var(--theme-primary)' }}>
                    <Eye className="w-3 h-3" /> Live {isSquare ? 'Square' : 'A4'} Preview · 9 Unique Themes
                  </span>
                  <h3 className="font-serif text-2xl sm:text-[26px] font-bold leading-tight" style={{ color: 'var(--theme-ink)' }}>{activeTpl.label}</h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-subink)' }}>{activeTpl.desc}</p>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-ink)' }}>Album Size (Frames Auto-Adjust)</div>
                    <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                      {[{ id: 'square', label: 'Square Book (1:1)' }, { id: 'a4', label: 'A4 Print (Portrait)' }].map((fmt) => (
                        <button key={fmt.id} type="button" onClick={() => { haptic(6); setFormat(fmt.id); }} className="px-3.5 py-1.5 rounded-full text-[11px] font-semibold border transition" style={format === fmt.id ? { backgroundColor: 'var(--theme-primary)', color: '#FFF8EB', borderColor: 'var(--theme-primary)' } : { backgroundColor: '#FFFFFF', color: 'var(--theme-ink)', borderColor: 'var(--theme-border)' }}>
                          {fmt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="pt-0.5">
                    <div className="flex items-center justify-center sm:justify-start gap-1.5 text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-ink)' }}><Palette className="w-3 h-3" /><span>Accent Colour</span></div>
                    <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                      {ALBUM_PALETTES.map((pal) => {
                        const active = paletteId === pal.id;
                        return (
                          <button key={pal.id} type="button" title={pal.name} onClick={() => { haptic(6); setPaletteId(pal.id); }} className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition ${active ? 'scale-110 shadow-md' : 'opacity-80 hover:opacity-100'}`} style={{ background: `linear-gradient(135deg, ${pal.primary} 0%, ${pal.deep} 100%)`, borderColor: active ? pal.gold : 'rgba(255,255,255,0.8)' }}>
                            {active && <Check className="w-3.5 h-3.5 text-[#FFE8A3] stroke-[3]" />}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[10px] mt-1" style={{ color: 'var(--theme-subink)' }}>{activePal.name}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {ALBUM_TEMPLATES.map((tpl) => {
                  const active = templateId === tpl.id;
                  return (
                    <button key={tpl.id} type="button" onClick={() => { haptic(8); setTemplateId(tpl.id); }} className={`p-2 rounded-2xl border-2 text-left transition flex flex-col ${active ? 'bg-white shadow-md scale-[1.01]' : 'bg-white/80 hover:bg-white'}`} style={{ borderColor: active ? 'var(--theme-primary)' : 'var(--theme-border)' }}>
                      <AlbumCoverPreview tpl={tpl} palette={activePal} guestName={guestName} formattedDate={formattedDate} format={format} compact />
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

                <div className="min-h-[300px] flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    {flipIdx === 0 ? (
                      <motion.div key={`p-cover-${format}-${templateId}`} initial={{ opacity: 0, rotateY: -12 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0 }} className={isSquare ? 'w-[265px]' : 'w-[222px]'}>
                        <AlbumCoverPreview tpl={activeTpl} palette={activePal} guestName={guestName} formattedDate={formattedDate} format={format} />
                      </motion.div>
                    ) : flipIdx === 1 ? (
                      <InnerSpreadFrame tpl={activeTpl} isSquare={isSquare} pageNum={2}>
                        <div className="flex flex-col items-center justify-center text-center px-3">
                          <img src="/opening/parts/kolam-diamond-gold.webp" alt="" className="w-16 h-16 object-contain mb-2" />
                          <div className="text-[8.5px] uppercase tracking-[0.2em] font-bold" style={{ color: activeTpl.border }}>Curated for {guestName || 'Guest'}</div>
                          <p className="mt-1.5 font-serif italic text-[12px] leading-relaxed" style={{ color: activeTpl.ink }}>
                            Every photograph here holds a cherished moment from {COUPLE_FULL_TITLE}&apos;s {ALBUM_SUBTITLE}.
                          </p>
                        </div>
                      </InnerSpreadFrame>
                    ) : flipIdx === totalPreviewPages - 1 ? (
                      <ClosingCoverPreview tpl={activeTpl} isSquare={isSquare} />
                    ) : (
                      (() => {
                        const sp = spreads[flipIdx - 2];
                        const isPolaroid = activeTpl.id === 'polaroid';
                        const isPairA4 = sp.layout === 'pair' && !isSquare;
                        return (
                          <InnerSpreadFrame tpl={activeTpl} isSquare={isSquare} pageNum={flipIdx + 1}>
                            <div className={`flex-1 grid gap-2 min-h-0 px-1 ${sp.layout === 'single' || isPairA4 ? 'grid-cols-1' : 'grid-cols-2'} ${isPairA4 ? 'grid-rows-2' : ''}`}>
                              {sp.items.map((p, idx) => (
                                <div
                                  key={p.id || idx}
                                  className={`relative bg-white overflow-hidden min-h-0 shadow-sm ${isPolaroid ? 'p-1 pb-2.5' : 'p-1'} ${isPolaroid ? (idx % 2 === 0 ? '-rotate-[0.8deg]' : 'rotate-[0.8deg]') : ''} ${sp.layout === 'trio' && idx === 0 ? 'col-span-2' : ''}`}
                                  style={{ border: `1.5px solid ${activeTpl.id === 'kolam' ? '#8F463B' : activeTpl.accent}` }}
                                >
                                  {isPolaroid && <span aria-hidden="true" className="absolute -top-[3px] left-1/2 -translate-x-1/2 w-8 h-[6px] bg-[#EBCC7A]/90 rounded-[1px]" />}
                                  <img src={p.thumbUrl || p.url} alt="" className="w-full h-full object-cover object-[50%_20%]" />
                                </div>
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
                  <p className="font-serif text-2xl font-bold" style={{ color: 'var(--theme-primary)' }}>Your Personalized Wedding Album is Ready!</p>
                  <p className="text-xs max-w-sm mx-auto" style={{ color: 'var(--theme-subink)' }}>Curated for {guestName || 'Guest'} in <strong>{activeTpl.label}</strong> ({isSquare ? 'Square' : 'A4'}).</p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    {pdfResult && <button type="button" onClick={() => saveBlob(pdfResult)} className="min-h-[50px] px-6 rounded-full text-white font-semibold shadow-lg inline-flex items-center gap-2" style={{ background: 'linear-gradient(135deg, var(--theme-primary) 0%, var(--theme-primary-mid) 100%)' }}><Download className="w-4 h-4" /> Download PDF</button>}
                    {flipResult && <button type="button" onClick={() => saveBlob(flipResult)} className="min-h-[50px] px-6 rounded-full font-semibold shadow-lg inline-flex items-center gap-2 border-2" style={{ backgroundColor: '#FFFDF8', borderColor: 'var(--theme-primary)', color: 'var(--theme-primary)' }}><BookOpen className="w-4 h-4" /> Download Flipbook (.html)</button>}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {step < 4 && (
          <div className="px-4 sm:px-6 py-3 border-t flex items-center justify-between gap-2" style={{ backgroundColor: 'var(--theme-surface-alt)', borderColor: 'var(--theme-border)' }}>
            <button type="button" onClick={() => (step === 1 ? onClose() : setStep((s) => s - 1))} className="min-h-[44px] px-4 rounded-full text-sm font-medium" style={{ color: 'var(--theme-ink)' }}>
              {step === 1 ? t('common.cancel') : t('common.back')}
            </button>
            {step === 3 ? (
              <div className="flex items-center gap-2">
                <button type="button" disabled={!selected.length} onClick={() => handleBind('flipbook')} className="min-h-[44px] px-4 rounded-full border-2 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-45" style={{ borderColor: 'var(--theme-primary)', color: 'var(--theme-primary)', backgroundColor: '#FFFDF8' }}><BookOpen className="w-3.5 h-3.5" /> Flipbook</button>
                <button type="button" disabled={!selected.length} onClick={() => handleBind('pdf')} className="min-h-[44px] px-5 rounded-full text-[#FFF8EB] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-45 shadow" style={{ backgroundColor: 'var(--theme-primary)' }}><Download className="w-3.5 h-3.5" /> Make PDF</button>
              </div>
            ) : (
              <button type="button" disabled={!selected.length} onClick={() => { if (step === 2) setFlipIdx(0); setStep((s) => s + 1); }} className="min-h-[46px] px-6 rounded-full text-[#FFF8EB] text-sm font-semibold disabled:opacity-45 shadow" style={{ backgroundColor: 'var(--theme-primary)' }}>
                {t('common.next')}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
