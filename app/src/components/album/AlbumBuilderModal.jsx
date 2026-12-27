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

/**
 * Container-query fluid live cover preview — every single one of the 9 themes has its
 * own unmistakable silhouette, border craft, frame shape, and typography alignment!
 * Scales mathematically via `cqi` units so text NEVER clips, wraps awkwardly, or touches borders
 * at any viewport width (mobile card, 3x3 gallery, featured preview, or Step 3 Flipbook).
 */
function AlbumCoverPreview({ tpl, palette, guestName, formattedDate, format = 'square', compact = false }) {
  const coupleSrc = CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg';
  const isSquare = format !== 'a4';
  const keepGold = tpl.id === 'gopuram' && palette?.id === 'maroon';
  const keepEmerald = tpl.id === 'peacock' && palette?.id === 'maroon';
  const keepRose = tpl.id === 'rose' && palette?.id === 'maroon';

  const accent = keepGold ? '#FCE18A' : keepRose ? '#C98E63' : palette?.gold || tpl.accent;
  const primary = keepGold ? '#B8821D' : keepEmerald ? '#0F5C54' : keepRose ? '#9A3F5B' : palette?.primary || tpl.border;
  const ink = keepGold ? '#4D2B08' : keepEmerald ? '#0C3B36' : keepRose ? '#5E1E32' : palette?.ink || tpl.ink;
  const subInk = keepGold ? '#8C5B1A' : keepEmerald ? '#3D6A64' : keepRose ? '#8E5868' : palette?.sub || tpl.subInk;
  const dateText = formattedDate || 'Wednesday, 20 January 2027';
  const curatedText = `Curated for ${guestName || 'Guest'}`;
  const aspectCls = isSquare ? 'aspect-square' : 'aspect-[1/1.414]';
  const cqStyle = { containerType: 'inline-size' };

  // ── 1. RADIANT LIQUID-GOLD SRIRANGAM RAJAGOPURAM ──
  if (tpl.id === 'gopuram') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{ ...cqStyle, border: `2px solid ${accent}` }}
      >
        {/* Enhanced liquid-gold sunlit Rajagopuram backdrop */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${tpl.coverImg})`,
            backgroundSize: 'cover',
            backgroundPosition: isSquare ? 'center 42%' : 'center 48%',
            filter: 'brightness(1.08) saturate(1.28) sepia(0.16)',
          }}
        />
        {palette && palette.id !== 'maroon' && palette.id !== 'gold' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: palette.primary, mixBlendMode: 'color', opacity: 0.22 }}
          />
        )}
        {/* Warm champagne-gold sunrise wash — zero muddy dark brown! */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(92,48,8,0.58) 0%, rgba(222,166,46,0.16) 24%, rgba(255,226,128,0.12) 52%, rgba(138,82,14,0.34) 76%, rgba(72,36,4,0.82) 100%)',
          }}
        />
        {/* Double antique liquid-gold frame + corner diamond rosettes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3%] rounded-[10px]"
          style={{ border: '1.5px solid #FCE18A', boxShadow: 'inset 0 0 0 3px transparent, inset 0 0 0 4px rgba(255,238,174,0.55)' }}
        />
        {['top-[2.2%] left-[2.2%]', 'top-[2.2%] right-[2.2%]', 'bottom-[2.2%] left-[2.2%]', 'bottom-[2.2%] right-[2.2%]'].map((pos) => (
          <span
            key={pos}
            aria-hidden="true"
            className={`pointer-events-none absolute ${pos} w-[3.2cqi] h-[3.2cqi] rotate-45 bg-[#FCE18A] shadow-sm`}
          />
        ))}

        {/* Crowned luminous gold title */}
        <div className="relative z-10 w-full pt-[8.2%] px-[9%] leading-[1.12]">
          <div
            className="font-serif font-bold whitespace-nowrap"
            style={{ fontSize: '5.35cqi', color: '#FFF0B2', textShadow: '0 2px 10px rgba(46,20,2,0.9)' }}
          >
            {COUPLE_FULL_TITLE}
          </div>
          <div
            className="font-serif italic font-semibold whitespace-nowrap mt-[0.5cqi]"
            style={{ fontSize: '4.1cqi', color: '#FFF9DF', textShadow: '0 1px 8px rgba(46,20,2,0.88)' }}
          >
            {ALBUM_SUBTITLE}
          </div>
        </div>

        {/* Glowing golden sun-halo medallion resting cleanly on lower terrace */}
        <div className="relative z-10 flex flex-col items-center w-full pb-[6%] px-[6%] gap-[1cqi]">
          <div className="relative flex items-center justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[195%] h-[195%] rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(255,224,122,0.68) 0%, rgba(255,204,84,0) 68%)' }}
            />
            <img
              src="/opening/parts/kolam-round-gold.webp"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute w-[142%] h-[142%] max-w-none object-contain opacity-45"
            />
            <div
              className="relative rounded-full overflow-hidden shadow-2xl"
              style={{
                width: isSquare ? '25.5cqi' : '30.5cqi',
                height: isSquare ? '25.5cqi' : '30.5cqi',
                border: '2.5px solid #FCE18A',
                boxShadow: '0 0 0 2px rgba(255,249,223,0.75), 0 8px 20px rgba(56,28,4,0.58)',
              }}
            >
              <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
            </div>
          </div>
          {!compact && (
            <div className="uppercase tracking-[0.12em] whitespace-nowrap mt-[0.6cqi]" style={{ fontSize: '2.4cqi', color: '#FFE89B', textShadow: '0 1px 6px rgba(32,14,2,0.9)' }}>
              {dateText}
            </div>
          )}
          <div className="font-serif italic truncate max-w-[90%]" style={{ fontSize: compact ? '3.3cqi' : '3.4cqi', color: '#FFF9DF', textShadow: '0 1px 6px rgba(32,14,2,0.9)' }}>
            {curatedText}
          </div>
        </div>
      </div>
    );
  }

  // ── 2. KANJEEVARAM SILK (octagon) & MAYURA EMERALD (tall temple arch) ──
  if (tpl.id === 'heirloom' || tpl.id === 'peacock') {
    const isPeacock = tpl.id === 'peacock';
    const shouldTint =
      palette &&
      ((tpl.id === 'heirloom' && palette.id !== 'maroon') ||
        (isPeacock && palette.id !== 'maroon' && palette.id !== 'emerald'));
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{
          ...cqStyle,
          backgroundImage: `url(${tpl.coverImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: `2px solid ${accent}`,
          padding: isPeacock
            ? isSquare
              ? '14.5% 14%'
              : '16.5% 14%'
            : isSquare
            ? '11.5% 12%'
            : '13% 12%',
        }}
      >
        {shouldTint && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: palette.primary, mixBlendMode: 'color', opacity: 0.7 }}
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(10,10,10,0.04) 0%, rgba(14,6,8,0.48) 100%)' }}
        />

        <div className="relative z-10 w-full leading-[1.12]">
          <div
            className="font-serif font-bold whitespace-nowrap"
            style={{ fontSize: isPeacock ? '4.8cqi' : '5.1cqi', color: '#FFE8A3', textShadow: '0 2px 10px rgba(0,0,0,0.85)' }}
          >
            {COUPLE_FULL_TITLE}
          </div>
          <div
            className="font-serif italic font-semibold whitespace-nowrap mt-[0.4cqi]"
            style={{ fontSize: '3.7cqi', color: '#FCEFC8', textShadow: '0 1px 6px rgba(0,0,0,0.8)' }}
          >
            {ALBUM_SUBTITLE}
          </div>
        </div>

        {/* Distinct frame: Double-Gold Octagon (Heirloom) vs Tall Gilded Arch (Mayura Emerald) */}
        <div
          className="relative z-10 shadow-2xl"
          style={{
            width: isSquare ? '40cqi' : '49cqi',
            padding: '1.2cqi',
            background: `linear-gradient(155deg, #FBE498 0%, ${accent} 52%, #9A6810 100%)`,
            ...(isPeacock
              ? { borderRadius: '999px 999px 6px 6px' }
              : { clipPath: 'polygon(13% 0%, 87% 0%, 100% 11%, 100% 89%, 87% 100%, 13% 100%, 0% 89%, 0% 11%)' }),
          }}
        >
          <div
            className="w-full overflow-hidden bg-[#FFF9EE]"
            style={{
              aspectRatio: isSquare ? '3 / 3.4' : '3 / 3.7',
              ...(isPeacock
                ? { borderRadius: '999px 999px 4px 4px' }
                : { clipPath: 'polygon(13% 0%, 87% 0%, 100% 11%, 100% 89%, 87% 100%, 13% 100%, 0% 89%, 0% 11%)' }),
            }}
          >
            <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
          </div>
        </div>

        <div className="relative z-10 w-full leading-[1.2]">
          <div className="w-[38%] h-[1px] mx-auto mb-[1cqi]" style={{ backgroundColor: `${accent}AA` }} />
          {!compact && (
            <div className="uppercase tracking-[0.12em] whitespace-nowrap" style={{ fontSize: '2.3cqi', color: '#FCEFC8' }}>
              {dateText}
            </div>
          )}
          <div className="font-serif italic truncate" style={{ fontSize: compact ? '3.1cqi' : '3.3cqi', color: '#FFE8A3' }}>
            {curatedText}
          </div>
        </div>
      </div>
    );
  }

  // ── 3. LOTUS ROSE SILK — Blush Handmade Paper + Double Rose-Gold Oval Cameo ──
  if (tpl.id === 'rose') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{
          ...cqStyle,
          backgroundImage: `url(${tpl.coverImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: `2px solid ${accent}`,
          padding: isSquare ? '16% 16%' : '19% 16%',
        }}
      >
        <div className="relative z-10 w-full leading-[1.12]">
          <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '4.6cqi', color: ink }}>
            {COUPLE_FULL_TITLE}
          </div>
          <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.4cqi]" style={{ fontSize: '3.5cqi', color: primary }}>
            {ALBUM_SUBTITLE}
          </div>
        </div>

        <div
          className="relative z-10 rounded-full p-[1.3cqi] shadow-xl"
          style={{
            width: isSquare ? '38cqi' : '46cqi',
            aspectRatio: '3 / 3.85',
            background: `linear-gradient(155deg, #F6DCC8 0%, ${accent} 55%, #9B6443 100%)`,
          }}
        >
          <div className="w-full h-full rounded-full overflow-hidden border border-[#FFF8F6]">
            <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
          </div>
        </div>

        <div className="relative z-10 w-full leading-[1.2]">
          {!compact && (
            <div className="uppercase tracking-[0.11em] whitespace-nowrap" style={{ fontSize: '2.2cqi', color: subInk }}>
              {dateText}
            </div>
          )}
          <div className="font-serif italic font-semibold truncate" style={{ fontSize: compact ? '3.1cqi' : '3.3cqi', color: ink }}>
            {curatedText}
          </div>
        </div>
      </div>
    );
  }

  // ── 4. REAL INLAID FRAMES: ANGAVASTRAM ZARI & MADURAI MALLIPOO ──
  if (tpl.id === 'brocade' || tpl.id === 'mallipoo') {
    const isBrocade = tpl.id === 'brocade';
    const titleColor = palette?.id === 'maroon' ? (isBrocade ? '#0D4347' : '#174236') : ink;
    const win = isBrocade
      ? { left: '28.5%', top: '26.8%', width: '44.3%', height: '48%' }
      : { left: '22.3%', top: '22%', width: '55.4%', height: '56.2%' };
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{
          ...cqStyle,
          background: isBrocade
            ? 'radial-gradient(circle at 50% 50%, #F5F2EA 0%, #E5DFD0 100%)'
            : 'radial-gradient(circle at 50% 50%, #EFE9DC 0%, #E3DBC9 100%)',
          border: `2px solid ${accent}`,
          padding: '5.5% 5%',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3%] rounded-[10px] border"
          style={{ borderColor: `${accent}88` }}
        />

        <div className="relative z-10 w-full leading-[1.12]">
          <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '5.4cqi', color: titleColor }}>
            {COUPLE_FULL_TITLE}
          </div>
          <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.3cqi]" style={{ fontSize: '3.6cqi', color: primary }}>
            {ALBUM_SUBTITLE}
          </div>
        </div>

        <div className={`relative z-10 my-auto shadow-[0_4px_14px_rgba(72,58,38,0.16)] ${isSquare ? 'h-[70%] aspect-[3/4]' : 'w-[86%] aspect-[3/4]'}`}>
          <img src={tpl.coverImg} alt={tpl.label} className="w-full h-full object-contain block" />
          <img
            src={coupleSrc}
            alt={COUPLE_FULL_TITLE}
            className="absolute object-cover object-top"
            style={win}
          />
        </div>

        <div className="relative z-10 w-full leading-[1.2]">
          {!compact && (
            <div className="uppercase tracking-[0.11em] whitespace-nowrap" style={{ fontSize: '2.2cqi', color: subInk }}>
              {dateText}
            </div>
          )}
          <div className="font-serif italic truncate" style={{ fontSize: compact ? '3.1cqi' : '3.3cqi', color: titleColor }}>
            {curatedText}
          </div>
        </div>
      </div>
    );
  }

  // ── 5. PATTU KOLAM IVORY — Woven Champagne Silk + Chamfered Gold Frame ──
  if (tpl.id === 'kolam') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{
          ...cqStyle,
          backgroundImage: `url(${tpl.coverImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: `2px solid ${accent}`,
          padding: isSquare ? '11% 10%' : '12.5% 10%',
        }}
      >
        <div className="relative z-10 w-full leading-[1.12]">
          <div className="font-serif font-bold whitespace-nowrap" style={{ fontSize: '5.5cqi', color: ink }}>
            {COUPLE_FULL_TITLE}
          </div>
          <div className="font-serif italic font-semibold whitespace-nowrap mt-[0.4cqi]" style={{ fontSize: '3.6cqi', color: subInk }}>
            {ALBUM_SUBTITLE}
          </div>
        </div>

        <div
          className="relative z-10 shadow-xl"
          style={{
            width: isSquare ? '39cqi' : '48cqi',
            padding: '1.2cqi',
            background: 'linear-gradient(145deg, #F1D075 0%, #B8861A 55%, #E7C35E 100%)',
            clipPath: 'polygon(9% 0%, 91% 0%, 100% 9%, 100% 91%, 91% 100%, 9% 100%, 0% 91%, 0% 9%)',
          }}
        >
          <div
            className="w-full overflow-hidden bg-[#FFFDF8]"
            style={{
              aspectRatio: isSquare ? '3 / 3.35' : '3 / 3.65',
              clipPath: 'polygon(9% 0%, 91% 0%, 100% 9%, 100% 91%, 91% 100%, 9% 100%, 0% 91%, 0% 9%)',
            }}
          >
            <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
          </div>
        </div>

        <div className="relative z-10 w-full leading-[1.2]">
          {!compact && (
            <div className="uppercase tracking-[0.11em] whitespace-nowrap" style={{ fontSize: '2.2cqi', color: subInk }}>
              {dateText}
            </div>
          )}
          <div className="font-serif italic font-semibold truncate" style={{ fontSize: compact ? '3.1cqi' : '3.3cqi', color: ink }}>
            {curatedText}
          </div>
        </div>
      </div>
    );
  }

  // ── 6. ROYAL IVORY EDITORIAL — Museum Art-Book + Sharp Rectangular Mat ──
  if (tpl.id === 'editorial') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{
          ...cqStyle,
          backgroundImage: `url(${tpl.coverImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: `2px solid ${accent}`,
          padding: '11% 10.5%',
        }}
      >
        <div className="relative z-10 w-full leading-[1.15]">
          <div className="font-serif font-semibold whitespace-nowrap" style={{ fontSize: '5.2cqi', color: ink }}>
            {COUPLE_FULL_TITLE}
          </div>
          <div className="w-[32%] h-[1px] mx-auto my-[0.8cqi]" style={{ backgroundColor: accent }} />
          <div className="uppercase tracking-[0.22em] whitespace-nowrap" style={{ fontSize: '2.3cqi', color: subInk }}>
            {ALBUM_SUBTITLE}
          </div>
        </div>

        <div
          className="relative z-10 bg-white shadow-md"
          style={{
            width: isSquare ? '48cqi' : '58cqi',
            aspectRatio: isSquare ? '4 / 4.25' : '4 / 4.95',
            padding: '1.8cqi',
            border: `1px solid ${accent}BB`,
          }}
        >
          <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
        </div>

        <div className="relative z-10 w-full leading-[1.2]">
          {!compact && (
            <div className="uppercase tracking-[0.11em] whitespace-nowrap" style={{ fontSize: '2.1cqi', color: subInk }}>
              {dateText}
            </div>
          )}
          <div className="font-serif italic truncate" style={{ fontSize: compact ? '3.1cqi' : '3.3cqi', color: ink }}>
            {curatedText}
          </div>
        </div>
      </div>
    );
  }

  // ── 7. SUNLIT LINEN STORY — Left-Aligned Editorial + Tilted Washi-Taped Polaroid ──
  return (
    <div
      className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex items-center justify-between text-left select-none shadow-lg`}
      style={{
        ...cqStyle,
        backgroundImage: `url(${tpl.coverImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        border: `2px solid ${accent}`,
        padding: '8.5%',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[3%] rounded-[10px] border border-dashed"
        style={{ borderColor: `${primary}66` }}
      />

      <div className="relative z-10 flex flex-col justify-between h-full w-[45%]">
        <div className="pt-[3%] leading-[1.08]">
          <div className="font-serif font-bold" style={{ fontSize: '5cqi', color: ink }}>
            Padmini &amp;
            <br />
            Venkatramana
          </div>
          <div className="font-serif italic font-semibold mt-[0.8cqi]" style={{ fontSize: '3.5cqi', color: primary }}>
            {ALBUM_SUBTITLE}
          </div>
          <div className="w-[40%] h-[1.5px] mt-[1.8cqi]" style={{ backgroundColor: accent }} />
        </div>

        <div className="pb-[3%] leading-[1.2]">
          {!compact && (
            <div className="uppercase tracking-[0.06em] whitespace-nowrap" style={{ fontSize: '1.95cqi', color: subInk }}>
              {dateText}
            </div>
          )}
          <div className="font-serif italic font-semibold mt-[0.4cqi]" style={{ fontSize: compact ? '2.9cqi' : '3.2cqi', color: ink }}>
            {curatedText}
          </div>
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

/** Theme-specific inner spread frame matching all 9 distinct aesthetics */
function InnerSpreadFrame({ tpl, palette, children, isSquare, pageNum }) {
  const accent = tpl.id === 'gopuram' && palette?.id === 'maroon' ? '#E6B948' : palette?.gold || tpl.accent;
  const primary = tpl.id === 'gopuram' && palette?.id === 'maroon' ? '#B8821D' : palette?.primary || tpl.border;
  const subInk = tpl.id === 'gopuram' ? '#8C5B1A' : palette?.sub || tpl.subInk;
  const aspectCls = isSquare ? 'aspect-square max-w-[300px]' : 'aspect-[1/1.414] max-w-[250px]';
  const isPolaroid = tpl.id === 'polaroid';
  const isGopuram = tpl.id === 'gopuram';
  const isFloral = tpl.id === 'mallipoo' || tpl.id === 'rose';
  const isZari = tpl.id === 'heirloom' || tpl.id === 'peacock' || tpl.id === 'brocade' || tpl.id === 'kolam';

  return (
    <motion.div
      key={`p-sp-${pageNum}-${tpl.id}-${isSquare}`}
      initial={{ opacity: 0, rotateY: -10 }}
      animate={{ opacity: 1, rotateY: 0 }}
      exit={{ opacity: 0 }}
      className={`relative w-full ${aspectCls} rounded-xl flex flex-col justify-between shadow-lg overflow-hidden ${
        isGopuram ? 'px-3.5 pt-4 pb-3' : isPolaroid ? 'p-3.5' : 'p-3'
      }`}
      style={{
        backgroundColor: tpl.bg,
        border: isPolaroid ? `2px solid ${accent}88` : `2.5px solid ${accent}`,
        backgroundImage: isPolaroid
          ? 'repeating-linear-gradient(0deg, rgba(116,86,56,0.035) 0 1px, transparent 1px 10px), repeating-linear-gradient(90deg, rgba(116,86,56,0.035) 0 1px, transparent 1px 10px)'
          : isGopuram
          ? 'radial-gradient(circle at 50% 42%, #FFF9E6 0%, #F7E4B4 100%)'
          : undefined,
      }}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[6px] rounded-[7px] ${isPolaroid ? 'border border-dashed' : 'border'}`}
        style={{
          borderColor: isZari ? primary : isGopuram ? '#B8821D' : isFloral ? `${primary}55` : `${accent}AA`,
          borderWidth: isZari ? 1.8 : 1,
        }}
      />

      {isGopuram && (
        <>
          <img
            src="/opening/parts/kolam-round-gold.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[56%] h-[56%] object-contain opacity-[0.11]"
          />
          <div aria-hidden="true" className="pointer-events-none absolute top-[6px] left-1/2 -translate-x-1/2 w-9 h-2" style={{ backgroundColor: '#B8821D', clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)' }} />
          <div aria-hidden="true" className="pointer-events-none absolute bottom-[6px] left-1/2 -translate-x-1/2 w-9 h-2" style={{ backgroundColor: '#B8821D', clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)' }} />
        </>
      )}

      {tpl.id === 'kolam' && (
        <img
          src="/opening/parts/kolam-diamond-gold.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[54%] h-[54%] object-contain opacity-[0.09]"
        />
      )}

      {isFloral && (
        <>
          {['top-[4px] left-[4px]', 'top-[4px] right-[4px]', 'bottom-[4px] left-[4px]', 'bottom-[4px] right-[4px]'].map((pos) => (
            <span
              key={pos}
              aria-hidden="true"
              className={`pointer-events-none absolute ${pos} w-3 h-3 rounded-full border flex items-center justify-center`}
              style={{
                backgroundColor: tpl.id === 'rose' ? '#FBE2E8' : '#FFFDF8',
                borderColor: tpl.id === 'rose' ? '#9A3F5B66' : '#3B6E4A77',
              }}
            >
              <span className="w-1 h-1 rounded-full" style={{ backgroundColor: tpl.id === 'rose' ? '#9A3F5B' : '#E89AB0' }} />
            </span>
          ))}
        </>
      )}

      {isZari && (
        <>
          {['top-[3px] left-[3px]', 'top-[3px] right-[3px]', 'bottom-[3px] left-[3px]', 'bottom-[3px] right-[3px]'].map((pos) => (
            <span key={pos} aria-hidden="true" className={`pointer-events-none absolute ${pos} w-2.5 h-2.5 rotate-45`} style={{ backgroundColor: accent }} />
          ))}
        </>
      )}

      <div className="relative z-10 text-center text-[6.5px] uppercase tracking-[0.16em] pt-0.5" style={{ color: subInk }}>
        {COUPLE_FULL_TITLE} · {ALBUM_SUBTITLE}
      </div>

      <div className="relative z-10 flex-1 min-h-0 flex flex-col justify-center my-1.5">{children}</div>

      <div className="relative z-10 text-center text-[6.5px] tracking-[0.18em] opacity-85" style={{ color: subInk }}>
        — {String(pageNum).padStart(2, '0')} —
      </div>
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

  const autoPick = () => {
    const sorted = [...photos].sort((a, b) => (Number(b.hearts) || 0) - (Number(a.hearts) || 0));
    setSelected(sorted.slice(0, 24));
  };

  const move = (idx, dir) => {
    setSelected((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const saveBlob = (res) => {
    if (!res) return;
    const url = URL.createObjectURL(res.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = res.fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const handleBind = async (kind = 'pdf') => {
    setExportKind(kind);
    setStep(4);
    setBinding(true);
    setPct(8);
    try {
      if (kind === 'flipbook') {
        const built = await buildWeddingFlipbookHtml({
          photos: selected,
          templateId,
          paletteId,
          format,
          compiledBy: guestName || 'Guest',
          formattedDate,
          onProgress: setPct,
        });
        setFlipResult(built);
      } else {
        const built = await buildWeddingAlbumFile({
          photos: selected,
          templateId,
          paletteId,
          format,
          compiledBy: guestName || 'Guest',
          lang,
          formattedDate,
          dedicationText: t('album.builder.dedication'),
          onProgress: setPct,
        });
        setPdfResult(built);
      }
      haptic(22);
    } finally {
      setBinding(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[95] bg-black/72 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[93vh] rounded-3xl border-2 flex flex-col overflow-hidden shadow-2xl"
        style={{ backgroundColor: 'var(--theme-surface, #FAF4E8)', borderColor: 'var(--theme-gold-muted, #C9921D)' }}
      >
        {/* Header */}
        <div
          className="px-4 sm:px-6 py-3.5 text-[#FAF3E3] flex items-center justify-between gap-2"
          style={{ background: 'linear-gradient(135deg, var(--theme-header-start, #2A1018) 0%, var(--theme-header-mid, #5A1228) 100%)' }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#FFE8A3] whitespace-nowrap">
                Royal <span className="hidden sm:inline">Wedding </span>Album Studio
              </h2>
              <InfoTip
                tone="dark"
                size="xs"
                align="left"
                title="How to make your album"
                text="1. Pick your favourite photos. 2. Choose from 9 royal themes, colour & Square or A4 size. 3. Flip through your live preview. 4. Download as PDF or Flipbook!"
              />
            </div>
            <p className="text-[11px] truncate" style={{ color: '#FFF6E5' }}>
              {COUPLE_FULL_TITLE} · Curated for {guestName || 'Guest'}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label={t('common.close')} className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4-Step Progress Bar */}
        <div
          className="grid grid-cols-4 border-b text-[10.5px] sm:text-[11.5px] font-semibold"
          style={{ backgroundColor: 'var(--theme-surface-alt, #F2E7D2)', borderColor: 'var(--theme-border)' }}
        >
          {['1. Pick', '2. Style & Colour', '3. Flipbook', '4. Download'].map((lbl, i) => (
            <button
              key={lbl}
              type="button"
              disabled={i === 3}
              onClick={() => {
                if (i < 3) {
                  setStep(i + 1);
                  if (i === 2) setFlipIdx(0);
                }
              }}
              className="py-2.5 text-center transition truncate px-1"
              style={
                step === i + 1
                  ? { backgroundColor: 'var(--theme-primary, #7A1833)', color: '#FFF8EB' }
                  : { color: 'var(--theme-subink, #7A5B4B)' }
              }
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
          {step === 1 && (
            <div>
              <div className="flex flex-wrap items-center justify-between mb-3 gap-2">
                <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--theme-ink)' }}>
                  {selected.length} / 40 photos selected
                  <InfoTip
                    size="xs"
                    align="left"
                    title="Auto-arranged spreads"
                    text="Pick as many photos as you like! They automatically arrange into balanced 1, 2, 3, and 4-photo pages with zero captions under any picture."
                  />
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={autoPick}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 border"
                    style={{ backgroundColor: 'var(--theme-soft)', borderColor: 'var(--theme-border)', color: 'var(--theme-ink)' }}
                  >
                    <Sparkles className="w-3 h-3" /> Auto-pick
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelected([])}
                    className="px-3 py-1.5 rounded-full border text-xs font-medium"
                    style={{ borderColor: 'var(--theme-primary)', color: 'var(--theme-primary)' }}
                  >
                    Clear
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {photos.map((p) => {
                  const picked = selected.some((x) => x.id === p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePhoto(p)}
                      className="relative aspect-square rounded-xl overflow-hidden border-2 transition"
                      style={{ borderColor: picked ? 'var(--theme-primary)' : 'transparent' }}
                    >
                      <img src={p.thumbUrl || p.url} alt="" className="w-full h-full object-cover object-[50%_20%]" />
                      {picked && (
                        <span
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full text-white flex items-center justify-center shadow"
                          style={{ backgroundColor: 'var(--theme-primary)' }}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              {/* Featured Responsive Live Cover Preview */}
              <div className="rounded-3xl bg-white border p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-center gap-5" style={{ borderColor: 'var(--theme-border)' }}>
                <div className={`shrink-0 transition-all duration-300 ${isSquare ? 'w-[210px] sm:w-[238px]' : 'w-[180px] sm:w-[200px]'}`}>
                  <AlbumCoverPreview tpl={activeTpl} palette={activePal} guestName={guestName} formattedDate={formattedDate} format={format} />
                </div>
                <div className="text-center sm:text-left space-y-2.5 flex-1 min-w-0">
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                    style={{ backgroundColor: 'var(--theme-soft)', color: 'var(--theme-primary)' }}
                  >
                    <Eye className="w-3 h-3" /> Live {isSquare ? 'Square' : 'A4'} Preview · 9 Themes
                  </span>
                  <h3 className="font-serif text-2xl sm:text-[26px] font-bold leading-tight" style={{ color: 'var(--theme-ink)' }}>
                    {activeTpl.label}
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-subink)' }}>{activeTpl.desc}</p>

                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-ink)' }}>
                      Album Size (Frames Auto-Adjust)
                    </div>
                    <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                      {[
                        { id: 'square', label: 'Square Book (1:1)' },
                        { id: 'a4', label: 'A4 Print (Portrait)' },
                      ].map((fmt) => (
                        <button
                          key={fmt.id}
                          type="button"
                          onClick={() => {
                            haptic(6);
                            setFormat(fmt.id);
                          }}
                          className="px-3.5 py-1.5 rounded-full text-[11px] font-semibold border transition"
                          style={
                            format === fmt.id
                              ? { backgroundColor: 'var(--theme-primary)', color: '#FFF8EB', borderColor: 'var(--theme-primary)' }
                              : { backgroundColor: '#FFFFFF', color: 'var(--theme-ink)', borderColor: 'var(--theme-border)' }
                          }
                        >
                          {fmt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-0.5">
                    <div className="flex items-center justify-center sm:justify-start gap-1.5 text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-ink)' }}>
                      <Palette className="w-3 h-3" />
                      <span>Choose Album Colour</span>
                    </div>
                    <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                      {ALBUM_PALETTES.map((pal) => {
                        const active = paletteId === pal.id;
                        return (
                          <button
                            key={pal.id}
                            type="button"
                            title={pal.name}
                            onClick={() => {
                              haptic(6);
                              setPaletteId(pal.id);
                            }}
                            className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition ${
                              active ? 'scale-110 shadow-md' : 'opacity-80 hover:opacity-100'
                            }`}
                            style={{
                              background: `linear-gradient(135deg, ${pal.primary} 0%, ${pal.deep} 100%)`,
                              borderColor: active ? pal.gold : 'rgba(255,255,255,0.8)',
                            }}
                          >
                            {active && <Check className="w-3.5 h-3.5 text-[#FFE8A3] stroke-[3]" />}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[10px] mt-1" style={{ color: 'var(--theme-subink)' }}>{activePal.name}</p>
                  </div>
                </div>
              </div>

              {/* Symmetrical 3×3 Museum Cover Collection (2-col on narrow phones) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {ALBUM_TEMPLATES.map((tpl) => {
                  const active = templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        haptic(8);
                        setTemplateId(tpl.id);
                      }}
                      className={`p-2 rounded-2xl border-2 text-left transition flex flex-col ${
                        active ? 'bg-white shadow-md scale-[1.01]' : 'bg-white/80 hover:bg-white'
                      }`}
                      style={{ borderColor: active ? 'var(--theme-primary)' : 'var(--theme-border)' }}
                    >
                      <AlbumCoverPreview tpl={tpl} palette={activePal} guestName={guestName} formattedDate={formattedDate} format={format} compact />
                      <div className="mt-2 px-0.5 flex items-center justify-between gap-1">
                        <span className="font-serif text-[12px] sm:text-[13px] font-bold leading-tight truncate" style={{ color: 'var(--theme-ink)' }}>
                          {tpl.label}
                        </span>
                        {active && (
                          <span className="w-4 h-4 rounded-full text-white flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--theme-primary)' }}>
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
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
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setFormat(fmt)}
                        className="px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase"
                        style={
                          format === fmt
                            ? { backgroundColor: 'var(--theme-primary)', color: '#FFF8EB', borderColor: 'var(--theme-primary)' }
                            : { backgroundColor: '#FFF', color: 'var(--theme-ink)', borderColor: 'var(--theme-border)' }
                        }
                      >
                        {fmt === 'square' ? '1:1' : 'A4'}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={flipIdx === 0}
                      onClick={() => setFlipIdx((i) => Math.max(0, i - 1))}
                      className="w-8 h-8 rounded-full border flex items-center justify-center disabled:opacity-35"
                      style={{ borderColor: 'var(--theme-border)' }}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={flipIdx >= totalPreviewPages - 1}
                      onClick={() => setFlipIdx((i) => Math.min(totalPreviewPages - 1, i + 1))}
                      className="w-8 h-8 rounded-full border flex items-center justify-center disabled:opacity-35"
                      style={{ borderColor: 'var(--theme-border)' }}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="min-h-[300px] flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    {flipIdx === 0 ? (
                      <motion.div
                        key={`p-cover-${format}-${templateId}`}
                        initial={{ opacity: 0, rotateY: -12 }}
                        animate={{ opacity: 1, rotateY: 0 }}
                        exit={{ opacity: 0 }}
                        className={isSquare ? 'w-[265px]' : 'w-[222px]'}
                      >
                        <AlbumCoverPreview tpl={activeTpl} palette={activePal} guestName={guestName} formattedDate={formattedDate} format={format} />
                      </motion.div>
                    ) : flipIdx === 1 ? (
                      <InnerSpreadFrame tpl={activeTpl} palette={activePal} isSquare={isSquare} pageNum={2}>
                        <div className="flex flex-col items-center justify-center text-center px-3">
                          <img src="/opening/parts/kolam-diamond-gold.webp" alt="" className="w-16 h-16 object-contain mb-2" />
                          <div className="text-[8.5px] uppercase tracking-[0.2em] font-bold" style={{ color: activePal.gold }}>
                            Curated for {guestName || 'Guest'}
                          </div>
                          <p className="mt-1.5 font-serif italic text-[12px] leading-relaxed" style={{ color: activePal.ink }}>
                            Every photograph here holds a cherished moment from {COUPLE_FULL_TITLE}&apos;s {ALBUM_SUBTITLE}.
                          </p>
                        </div>
                      </InnerSpreadFrame>
                    ) : flipIdx === totalPreviewPages - 1 ? (
                      <motion.div
                        key={`p-end-${format}`}
                        initial={{ opacity: 0, rotateY: -12 }}
                        animate={{ opacity: 1, rotateY: 0 }}
                        exit={{ opacity: 0 }}
                        className={`w-full ${isSquare ? 'aspect-square max-w-[300px]' : 'aspect-[1/1.414] max-w-[250px]'} rounded-xl border-2 p-5 flex flex-col items-center justify-center text-center shadow-lg`}
                        style={{
                          backgroundColor: activeTpl.isDarkCover ? activeTpl.coverColor : activeTpl.bg,
                          borderColor: activePal.gold,
                          color: activeTpl.isDarkCover ? '#FFE8A3' : activePal.ink,
                        }}
                      >
                        <img src="/opening/parts/kolam-round-gold.webp" alt="" className="w-16 h-16 object-contain mb-2 opacity-90" />
                        <div className="font-tamil text-2xl font-bold">வாழ்க வளமுடன்</div>
                        <div className="font-serif text-base font-semibold mt-1">{COUPLE_FULL_TITLE}</div>
                        <div className="font-serif italic text-xs opacity-90 mt-0.5">{ALBUM_SUBTITLE}</div>
                      </motion.div>
                    ) : (
                      (() => {
                        const sp = spreads[flipIdx - 2];
                        const isPolaroid = activeTpl.id === 'polaroid';
                        const isPairA4 = sp.layout === 'pair' && !isSquare;
                        return (
                          <InnerSpreadFrame tpl={activeTpl} palette={activePal} isSquare={isSquare} pageNum={flipIdx + 1}>
                            <div
                              className={`flex-1 grid gap-2 min-h-0 px-1 ${
                                sp.layout === 'single' || isPairA4 ? 'grid-cols-1' : 'grid-cols-2'
                              } ${isPairA4 ? 'grid-rows-2' : ''}`}
                            >
                              {sp.items.map((p, idx) => (
                                <div
                                  key={p.id || idx}
                                  className={`relative bg-white overflow-hidden min-h-0 shadow-sm ${
                                    isPolaroid ? 'p-1 pb-2.5' : 'p-1'
                                  } ${isPolaroid ? (idx % 2 === 0 ? '-rotate-[0.8deg]' : 'rotate-[0.8deg]') : ''} ${
                                    sp.layout === 'trio' && idx === 0 ? 'col-span-2' : ''
                                  }`}
                                  style={{
                                    border: `1.5px solid ${activeTpl.id === 'gopuram' ? '#E6B948' : activePal.gold}`,
                                  }}
                                >
                                  {isPolaroid && (
                                    <span
                                      aria-hidden="true"
                                      className="absolute -top-[3px] left-1/2 -translate-x-1/2 w-8 h-[6px] bg-[#EBCC7A]/90 rounded-[1px]"
                                    />
                                  )}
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
                  <p className="font-serif text-2xl font-bold" style={{ color: 'var(--theme-ink)' }}>
                    {exportKind === 'flipbook' ? 'Binding your Royal Flipbook…' : `Crafting your Royal PDF (${pct}%)`}
                  </p>
                  <div className="max-w-xs mx-auto h-3 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--theme-soft)' }}>
                    <div className="h-full transition-all" style={{ width: `${pct}%`, backgroundColor: 'var(--theme-primary)' }} />
                  </div>
                </>
              ) : (
                <>
                  <p className="font-serif text-2xl font-bold" style={{ color: 'var(--theme-primary)' }}>
                    Your Personalized Wedding Album is Ready!
                  </p>
                  <p className="text-xs max-w-sm mx-auto" style={{ color: 'var(--theme-subink)' }}>
                    Curated for {guestName || 'Guest'} in <strong>{activeTpl.label}</strong> ({activePal.name} · {isSquare ? 'Square' : 'A4'}).
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    {pdfResult && (
                      <button
                        type="button"
                        onClick={() => saveBlob(pdfResult)}
                        className="min-h-[50px] px-6 rounded-full text-white font-semibold shadow-lg inline-flex items-center gap-2"
                        style={{ background: 'linear-gradient(135deg, var(--theme-primary) 0%, var(--theme-primary-mid) 100%)' }}
                      >
                        <Download className="w-4 h-4" /> Download PDF
                      </button>
                    )}
                    {flipResult && (
                      <button
                        type="button"
                        onClick={() => saveBlob(flipResult)}
                        className="min-h-[50px] px-6 rounded-full font-semibold shadow-lg inline-flex items-center gap-2 border-2"
                        style={{ backgroundColor: '#FFFDF8', borderColor: 'var(--theme-primary)', color: 'var(--theme-primary)' }}
                      >
                        <BookOpen className="w-4 h-4" /> Download Flipbook (.html)
                      </button>
                    )}
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => handleBind(exportKind === 'pdf' ? 'flipbook' : 'pdf')}
                      className="text-xs font-semibold underline underline-offset-4"
                      style={{ color: 'var(--theme-primary)' }}
                    >
                      Also generate {exportKind === 'pdf' ? 'Interactive Flipbook (.html)' : 'Printable PDF (.pdf)'}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer Controls */}
        {step < 4 && (
          <div
            className="px-4 sm:px-6 py-3 border-t flex items-center justify-between gap-2"
            style={{ backgroundColor: 'var(--theme-surface-alt)', borderColor: 'var(--theme-border)' }}
          >
            <button
              type="button"
              onClick={() => (step === 1 ? onClose() : setStep((s) => s - 1))}
              className="min-h-[44px] px-4 rounded-full text-sm font-medium"
              style={{ color: 'var(--theme-ink)' }}
            >
              {step === 1 ? t('common.cancel') : t('common.back')}
            </button>

            {step === 3 ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!selected.length}
                  onClick={() => handleBind('flipbook')}
                  className="min-h-[44px] px-4 rounded-full border-2 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-45"
                  style={{ borderColor: 'var(--theme-primary)', color: 'var(--theme-primary)', backgroundColor: '#FFFDF8' }}
                >
                  <BookOpen className="w-3.5 h-3.5" /> Flipbook
                </button>
                <button
                  type="button"
                  disabled={!selected.length}
                  onClick={() => handleBind('pdf')}
                  className="min-h-[44px] px-5 rounded-full text-[#FFF8EB] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-45 shadow"
                  style={{ backgroundColor: 'var(--theme-primary)' }}
                >
                  <Download className="w-3.5 h-3.5" /> Make PDF
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={!selected.length}
                onClick={() => {
                  if (step === 2) setFlipIdx(0);
                  setStep((s) => s + 1);
                }}
                className="min-h-[46px] px-6 rounded-full text-[#FFF8EB] text-sm font-semibold disabled:opacity-45 shadow"
                style={{ backgroundColor: 'var(--theme-primary)' }}
              >
                {t('common.next')}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
