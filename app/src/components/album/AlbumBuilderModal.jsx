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
 * 5 genuinely UNIQUE live wedding album covers — zero shared arch template,
 * zero "Welcome" text, exact title hierarchy:
 *   Padmini & Venkatramana
 *   Kalyana Vaibhogam
 *   Date + Curated for {Guest}
 * Automatically adapts framing, padding & aspect ratio for Square (1:1) vs A4 (1:1.414)!
 */
function AlbumCoverPreview({ tpl, palette, guestName, formattedDate, format = 'square', compact = false }) {
  const coupleSrc = CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg';
  const isSquare = format !== 'a4';
  const accent = tpl.id === 'gopuram' && palette?.id === 'maroon' ? '#E2B44A' : palette?.gold || tpl.accent;
  const primary = tpl.id === 'gopuram' && palette?.id === 'maroon' ? '#9C621C' : palette?.primary || tpl.border;
  const ink = palette?.ink || tpl.ink;
  const subInk = palette?.sub || tpl.subInk;
  const dateText = formattedDate || 'Wednesday, 20 January 2027';
  const curatedText = `Curated for ${guestName || 'Guest'}`;
  const aspectCls = isSquare ? 'aspect-square' : 'aspect-[1/1.414]';

  // ── 1. KANJEEVARAM HEIRLOOM — Silk Zari + Double-Gold Octagonal Medallion ──
  if (tpl.id === 'heirloom') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg ${
          compact ? (isSquare ? 'p-[12%]' : 'py-[13%] px-[11%]') : isSquare ? 'py-[12%] px-[12%]' : 'py-[13%] px-[12%]'
        }`}
        style={{
          backgroundImage: `url(${tpl.coverImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: `2px solid ${accent}`,
        }}
      >
        {palette && palette.id !== 'maroon' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: palette.primary, mixBlendMode: 'color', opacity: 0.72 }}
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(20,4,10,0.06) 0%, rgba(22,4,10,0.52) 100%)' }}
        />
        <img
          src="/opening/parts/kolam-diamond-gold.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[58%] h-[58%] object-contain opacity-[0.13]"
        />

        <div className="relative z-10 w-full leading-tight">
          <div
            className={`font-serif font-bold whitespace-nowrap ${compact ? 'text-[7.8px]' : isSquare ? 'text-[12px]' : 'text-[12.5px]'}`}
            style={{ color: '#FFE8A3', textShadow: '0 2px 10px rgba(0,0,0,0.85)' }}
          >
            {COUPLE_FULL_TITLE}
          </div>
          <div
            className={`font-serif italic font-semibold whitespace-nowrap ${compact ? 'text-[5.5px]' : 'text-[8.5px]'}`}
            style={{ color: '#FCEFC8', textShadow: '0 1px 6px rgba(0,0,0,0.8)' }}
          >
            {ALBUM_SUBTITLE}
          </div>
        </div>

        {/* Double-Gold Octagonal Medallion */}
        <div
          className={`relative z-10 p-[2.5px] shadow-2xl ${isSquare ? 'w-[42%]' : 'w-[50%]'}`}
          style={{
            background: `linear-gradient(155deg, #F8DF8A 0%, ${accent} 50%, #9E6C12 100%)`,
            clipPath: 'polygon(13% 0%, 87% 0%, 100% 11%, 100% 89%, 87% 100%, 13% 100%, 0% 89%, 0% 11%)',
          }}
        >
          <div
            className={`w-full overflow-hidden bg-[#FFF9EE] ${isSquare ? 'aspect-[3/3.45]' : 'aspect-[3/3.7]'}`}
            style={{
              clipPath: 'polygon(13% 0%, 87% 0%, 100% 11%, 100% 89%, 87% 100%, 13% 100%, 0% 89%, 0% 11%)',
            }}
          >
            <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
          </div>
        </div>

        <div className="relative z-10 w-full">
          <div className="w-[40%] h-[1px] mx-auto mb-1" style={{ backgroundColor: `${accent}AA` }} />
          {!compact ? (
            <>
              <div className="text-[5.5px] uppercase tracking-[0.12em] whitespace-nowrap" style={{ color: '#FCEFC8' }}>
                {dateText}
              </div>
              <div className="font-serif italic text-[6.8px] truncate" style={{ color: '#FFE8A3' }}>
                {curatedText}
              </div>
            </>
          ) : (
            <div className="font-serif italic text-[4.8px] truncate" style={{ color: '#FFE8A3' }}>
              {curatedText}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── 2. SRIRANGAM GOLDEN GOPURAM — REAL Rajagopuram + Circular Sun-Halo Medallion ──
  if (tpl.id === 'gopuram') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg`}
        style={{
          backgroundImage: `url(${tpl.coverImg})`,
          backgroundSize: 'cover',
          backgroundPosition: isSquare ? 'center 44%' : 'center 48%',
          border: `2px solid ${accent}`,
        }}
      >
        {palette && palette.id !== 'maroon' && palette.id !== 'gold' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: palette.primary, mixBlendMode: 'color', opacity: 0.25 }}
          />
        )}
        {/* Top canopy shadow & bottom plinth shadow — golden Rajagopuram shines 100% clear in center! */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(38,14,4,0.8) 0%, rgba(38,14,4,0.34) 24%, rgba(0,0,0,0) 36%, rgba(0,0,0,0) 62%, rgba(42,18,6,0.56) 78%, rgba(28,10,2,0.9) 100%)',
          }}
        />
        {/* Crisp outer golden hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[4px] rounded-[11px] border"
          style={{ borderColor: 'rgba(242, 206, 108, 0.7)' }}
        />

        {/* Crowned golden title across top crimson silk canopy */}
        <div className={`relative z-10 w-full leading-tight ${compact ? 'pt-[6%] px-2' : 'pt-[7%] px-3'}`}>
          <div
            className={`font-serif font-bold whitespace-nowrap ${compact ? 'text-[7.8px]' : 'text-[12.5px]'}`}
            style={{ color: '#FFE9A6', textShadow: '0 2px 10px rgba(0,0,0,0.95)' }}
          >
            {COUPLE_FULL_TITLE}
          </div>
          <div
            className={`font-serif italic font-semibold whitespace-nowrap ${compact ? 'text-[5.5px]' : 'text-[8.5px]'}`}
            style={{ color: '#FFF5D8', textShadow: '0 1px 8px rgba(0,0,0,0.9)' }}
          >
            {ALBUM_SUBTITLE}
          </div>
        </div>

        {/* Lower circular sun-halo medallion resting cleanly on the calm terracotta terrace */}
        <div className={`relative z-10 flex flex-col items-center w-full ${compact ? 'pb-[5%] gap-0.5' : 'pb-[6%] gap-1'}`}>
          <div className="relative flex items-center justify-center">
            <img
              src="/opening/parts/kolam-round-gold.webp"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute w-[138%] h-[138%] max-w-none object-contain opacity-30"
            />
            <div
              className={`relative rounded-full overflow-hidden shadow-2xl ${
                isSquare
                  ? compact
                    ? 'w-[28px] h-[28px]'
                    : 'w-[54px] h-[54px]'
                  : compact
                  ? 'w-[34px] h-[34px]'
                  : 'w-[66px] h-[66px]'
              }`}
              style={{ border: `${compact ? 2 : 3}px solid #F3CC64` }}
            >
              <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
            </div>
          </div>
          {!compact ? (
            <>
              <div className="text-[5.4px] uppercase tracking-[0.12em] whitespace-nowrap mt-0.5" style={{ color: '#F9DE96', textShadow: '0 1px 6px rgba(0,0,0,0.9)' }}>
                {dateText}
              </div>
              <div className="font-serif italic text-[6.8px] truncate max-w-[90%]" style={{ color: '#FFF6E5', textShadow: '0 1px 6px rgba(0,0,0,0.9)' }}>
                {curatedText}
              </div>
            </>
          ) : (
            <div className="font-serif italic text-[4.8px] truncate max-w-[90%]" style={{ color: '#FFF6E5' }}>
              {curatedText}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── 3. MADURAI MALLIPOO — Handmade Cotton Rag + Un-cropped Real Jasmine Garland Window ──
  if (tpl.id === 'mallipoo') {
    const titleColor = palette?.id === 'maroon' ? '#174236' : ink;
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg ${
          compact ? 'py-[5%] px-[5%]' : 'py-[5.5%] px-[5%]'
        }`}
        style={{ background: 'radial-gradient(circle at 50% 50%, #EFE9DC 0%, #E4DCCB 100%)', border: `2px solid ${accent}` }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[4px] rounded-[11px] border"
          style={{ borderColor: `${accent}77` }}
        />

        {/* Deep emerald serif title in top cotton band */}
        <div className="relative z-10 w-full leading-tight">
          <div
            className={`font-serif font-bold whitespace-nowrap ${compact ? 'text-[7.8px]' : 'text-[12px]'}`}
            style={{ color: titleColor }}
          >
            {COUPLE_FULL_TITLE}
          </div>
          <div
            className={`font-serif italic font-semibold whitespace-nowrap ${compact ? 'text-[5.2px]' : 'text-[8px]'}`}
            style={{ color: primary }}
          >
            {ALBUM_SUBTITLE}
          </div>
        </div>

        {/* Exact un-cropped 3:4 fresh jasmine garland with portrait inlaid flush inside its gold inner rule */}
        <div className={`relative z-10 my-auto shadow-[0_3px_12px_rgba(92,72,48,0.14)] ${isSquare ? 'h-[71%] aspect-[3/4]' : 'w-[86%] aspect-[3/4]'}`}>
          <img
            src={tpl.coverImg}
            alt="Madurai Mallipoo Garland"
            className="w-full h-full object-contain block"
          />
          <img
            src={coupleSrc}
            alt={COUPLE_FULL_TITLE}
            className="absolute object-cover object-top"
            style={{ left: '22.3%', top: '22%', width: '55.4%', height: '56.2%' }}
          />
        </div>

        <div className="relative z-10 w-full leading-tight">
          {!compact ? (
            <>
              <div className="text-[5.2px] uppercase tracking-[0.11em] whitespace-nowrap" style={{ color: subInk }}>
                {dateText}
              </div>
              <div className="font-serif italic text-[6.8px] truncate" style={{ color: titleColor }}>
                {curatedText}
              </div>
            </>
          ) : (
            <div className="font-serif italic text-[4.8px] truncate" style={{ color: titleColor }}>
              {curatedText}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── 4. ROYAL IVORY EDITORIAL — Museum Art-Book + Sharp Rectangular Alabaster Mat ──
  if (tpl.id === 'editorial') {
    return (
      <div
        className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg ${
          compact ? 'py-[11%] px-[11%]' : 'py-[11.5%] px-[11%]'
        }`}
        style={{
          backgroundImage: `url(${tpl.coverImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: `2px solid ${accent}`,
        }}
      >
        <div className="relative z-10 w-full">
          <div
            className={`font-serif font-semibold whitespace-nowrap ${compact ? 'text-[7.5px]' : 'text-[11.5px]'}`}
            style={{ color: ink }}
          >
            {COUPLE_FULL_TITLE}
          </div>
          <div className="w-[34%] h-[1px] mx-auto my-[2px]" style={{ backgroundColor: accent }} />
          <div
            className={`uppercase tracking-[0.2em] whitespace-nowrap ${compact ? 'text-[3.8px]' : 'text-[5.5px]'}`}
            style={{ color: subInk }}
          >
            {ALBUM_SUBTITLE}
          </div>
        </div>

        {/* Sharp museum rectangular portrait (NO arch, NO octagon, NO tilt!) */}
        <div
          className={`relative z-10 bg-white shadow-md ${compact ? 'p-[3px] w-[52%]' : 'p-[5px]'} ${
            isSquare ? (compact ? 'w-[50%] aspect-[4/4.3]' : 'w-[52%] aspect-[4/4.3]') : 'w-[60%] aspect-[4/5]'
          }`}
          style={{ border: `1px solid ${accent}BB` }}
        >
          <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
        </div>

        <div className="relative z-10 w-full leading-tight">
          {!compact ? (
            <>
              <div className="text-[4.8px] uppercase tracking-[0.11em] whitespace-nowrap" style={{ color: subInk }}>
                {dateText}
              </div>
              <div className="font-serif italic text-[6.8px] truncate" style={{ color: ink }}>
                {curatedText}
              </div>
            </>
          ) : (
            <div className="font-serif italic text-[4.8px] truncate" style={{ color: subInk }}>
              {curatedText}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── 5. SUNLIT LINEN STORY — Warm Left-Aligned Editorial + Tilted Washi-Taped Polaroid ──
  return (
    <div
      className={`relative w-full ${aspectCls} rounded-2xl overflow-hidden flex items-center justify-between text-left select-none shadow-lg ${
        compact ? 'p-[8%]' : 'p-[8.5%]'
      }`}
      style={{
        backgroundImage: `url(${tpl.coverImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        border: `2px solid ${accent}`,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[5px] rounded-[10px] border border-dashed"
        style={{ borderColor: `${primary}66` }}
      />

      {/* Left-aligned warm typography tucked into morning sunlight */}
      <div className={`relative z-10 flex flex-col justify-between h-full ${isSquare ? 'w-[45%]' : 'w-[46%]'}`}>
        <div className="pt-1 leading-[1.1]">
          <div className={`font-serif font-bold ${compact ? 'text-[7.2px]' : 'text-[11px]'}`} style={{ color: ink }}>
            Padmini &amp;
            <br />
            Venkatramana
          </div>
          <div className={`font-serif italic font-semibold mt-0.5 ${compact ? 'text-[5px]' : 'text-[7.8px]'}`} style={{ color: primary }}>
            {ALBUM_SUBTITLE}
          </div>
          <div className="w-[38%] h-[1.5px] mt-1.5" style={{ backgroundColor: accent }} />
        </div>

        <div className="pb-1">
          {!compact && (
            <div className="text-[4.2px] uppercase tracking-[0.06em] leading-tight whitespace-nowrap" style={{ color: subInk }}>
              {dateText}
            </div>
          )}
          <div className={`font-serif italic font-semibold mt-0.5 leading-tight ${compact ? 'text-[4.8px]' : 'text-[6.8px]'}`} style={{ color: ink }}>
            {curatedText}
          </div>
        </div>
      </div>

      {/* Tilted instant Polaroid pinned with dual translucent gold washi tapes */}
      <div className={`relative z-10 flex items-center justify-center ${isSquare ? 'w-[51%]' : 'w-[51%]'}`}>
        <div className={`relative bg-[#FFFDF8] shadow-xl -rotate-3 w-full ${compact ? 'p-[3px] pb-[9px]' : 'p-[5px] pb-[14px]'}`}>
          <span
            aria-hidden="true"
            className="absolute -top-[4px] left-[4px] w-[30%] h-[7px] bg-[#EBCC7A]/90 -rotate-12 rounded-[1px]"
          />
          <span
            aria-hidden="true"
            className="absolute -top-[4px] right-[4px] w-[30%] h-[7px] bg-[#EBCC7A]/90 rotate-12 rounded-[1px]"
          />
          <div className="aspect-[1/1.08] overflow-hidden bg-[#EFE6D8]">
            <img src={coupleSrc} alt={COUPLE_FULL_TITLE} className="w-full h-full object-cover object-top" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Theme-specific inner page frame ornament for the Step 3 live Flipbook preview */
function InnerSpreadFrame({ tpl, palette, children, isSquare, pageNum }) {
  const accent = tpl.id === 'gopuram' && palette?.id === 'maroon' ? '#E2B44A' : palette?.gold || tpl.accent;
  const primary = tpl.id === 'gopuram' && palette?.id === 'maroon' ? '#9C621C' : palette?.primary || tpl.border;
  const subInk = tpl.id === 'gopuram' ? '#8A5424' : palette?.sub || tpl.subInk;
  const aspectCls = isSquare ? 'aspect-square max-w-[295px]' : 'aspect-[1/1.414] max-w-[248px]';
  const isPolaroid = tpl.id === 'polaroid';
  const isGopuram = tpl.id === 'gopuram';
  const isMallipoo = tpl.id === 'mallipoo';
  const isHeirloom = tpl.id === 'heirloom';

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
          : undefined,
      }}
    >
      {/* Inner theme-specific border layer */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[6px] rounded-[7px] ${isPolaroid ? 'border border-dashed' : 'border'}`}
        style={{
          borderColor: isHeirloom ? primary : isGopuram ? '#9C621C' : isMallipoo ? `${primary}55` : `${accent}AA`,
          borderWidth: isHeirloom ? 2 : 1,
        }}
      />

      {isGopuram && (
        <>
          <img
            src="/opening/parts/kolam-round-gold.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[56%] h-[56%] object-contain opacity-[0.08]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[6px] left-1/2 -translate-x-1/2 w-9 h-2"
            style={{ backgroundColor: '#9C621C', clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)' }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[6px] left-1/2 -translate-x-1/2 w-9 h-2"
            style={{ backgroundColor: '#9C621C', clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)' }}
          />
        </>
      )}

      {isMallipoo && (
        <>
          {['top-[4px] left-[4px]', 'top-[4px] right-[4px]', 'bottom-[4px] left-[4px]', 'bottom-[4px] right-[4px]'].map((pos) => (
            <span
              key={pos}
              aria-hidden="true"
              className={`pointer-events-none absolute ${pos} w-3 h-3 rounded-full bg-[#FFFDF8] border border-[#3B6E4A]/45 flex items-center justify-center`}
            >
              <span className="w-1 h-1 rounded-full bg-[#E89AB0]" />
            </span>
          ))}
        </>
      )}

      {isHeirloom && (
        <>
          {['top-[3px] left-[3px]', 'top-[3px] right-[3px]', 'bottom-[3px] left-[3px]', 'bottom-[3px] right-[3px]'].map((pos) => (
            <span
              key={pos}
              aria-hidden="true"
              className={`pointer-events-none absolute ${pos} w-2.5 h-2.5 rotate-45`}
              style={{ backgroundColor: accent }}
            />
          ))}
        </>
      )}

      <div className="relative z-10 text-center text-[6.5px] uppercase tracking-[0.16em] pt-0.5" style={{ color: subInk }}>
        {COUPLE_FULL_TITLE} · {ALBUM_SUBTITLE}
      </div>

      <div className="relative z-10 flex-1 min-h-0 flex flex-col justify-center my-1.5">{children}</div>

      <div className="relative z-10 text-center text-[6.5px] tracking-[0.18em] opacity-80" style={{ color: subInk }}>
        — {String(pageNum).padStart(2, '0')} —
      </div>
    </motion.div>
  );
}

export function AlbumBuilderModal({ photos = [], guestName = '', onClose }) {
  const { t, lang, formattedDate } = useI18n();
  const [step, setStep] = useState(1); // 1=Pick, 2=Style & Colour, 3=Flipbook Preview & Order, 4=Export
  const [selected, setSelected] = useState(() => photos.slice(0, 12));
  const [templateId, setTemplateId] = useState('heirloom');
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
  const totalPreviewPages = spreads.length + 3; // Cover + Dedication + Spreads + Closing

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
        className="w-full max-w-2xl max-h-[92vh] rounded-3xl border-2 flex flex-col overflow-hidden shadow-2xl"
        style={{ backgroundColor: 'var(--theme-surface, #FAF4E8)', borderColor: 'var(--theme-gold-muted, #C9921D)' }}
      >
        {/* Header */}
        <div
          className="px-5 py-3.5 text-[#FAF3E3] flex items-center justify-between"
          style={{ background: 'linear-gradient(135deg, var(--theme-header-start, #2A1018) 0%, var(--theme-header-mid, #5A1228) 100%)' }}
        >
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-xl font-bold text-[#FFE8A3]">Royal Wedding Album Studio</h2>
              <InfoTip
                tone="dark"
                size="xs"
                align="left"
                title="How to make your album"
                text="1. Pick your favourite photos. 2. Choose one of 5 unique cover styles, colour, and Square or A4 size. 3. Flip through your live preview. 4. Download as PDF or interactive Flipbook!"
              />
            </div>
            <p className="text-[11px]" style={{ color: '#FFF6E5' }}>
              {COUPLE_FULL_TITLE} · Curated for {guestName || 'Guest'}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label={t('common.close')} className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4-Step Progress Bar */}
        <div
          className="grid grid-cols-4 border-b text-[11px] font-semibold"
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
              className="py-2.5 text-center transition"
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

        <div className="flex-1 overflow-y-auto p-4">
          {step === 1 && (
            <div>
              <div className="flex items-center justify-between mb-3 gap-2">
                <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--theme-ink)' }}>
                  {selected.length} / 40 photos selected
                  <InfoTip
                    size="xs"
                    align="left"
                    title="Auto-arranged spreads"
                    text="Pick as many photos as you like! They automatically arrange into balanced 1, 2, 3, and 4-photo pages with no text clutter under any picture."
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
                      <img src={p.thumbUrl || p.url} alt="" className="w-full h-full object-cover" />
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
              {/* Featured Live Cover Preview (dynamically resizes Square vs A4!) */}
              <div className="rounded-3xl bg-white border p-4 shadow-sm flex flex-col sm:flex-row items-center gap-4" style={{ borderColor: 'var(--theme-border)' }}>
                <div className={`shrink-0 transition-all duration-300 ${isSquare ? 'w-[228px]' : 'w-[196px]'}`}>
                  <AlbumCoverPreview tpl={activeTpl} palette={activePal} guestName={guestName} formattedDate={formattedDate} format={format} />
                </div>
                <div className="text-center sm:text-left space-y-2.5 flex-1">
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                    style={{ backgroundColor: 'var(--theme-soft)', color: 'var(--theme-primary)' }}
                  >
                    <Eye className="w-3 h-3" /> Live {isSquare ? 'Square' : 'A4'} Cover Preview
                  </span>
                  <h3 className="font-serif text-2xl font-bold leading-tight" style={{ color: 'var(--theme-ink)' }}>
                    {activeTpl.label}
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-subink)' }}>{activeTpl.desc}</p>

                  {/* Page Size Toggle right next to preview so user sees frames adjust live! */}
                  <div className="pt-0.5">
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

                  {/* Custom Colour Palette Picker */}
                  <div className="pt-1">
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

              {/* All 5 Genuinely Unique Album Cover Themes */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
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
                        active ? 'bg-white shadow-md scale-[1.01]' : 'bg-white/75 hover:bg-white'
                      }`}
                      style={{ borderColor: active ? 'var(--theme-primary)' : 'var(--theme-border)' }}
                    >
                      <AlbumCoverPreview tpl={tpl} palette={activePal} guestName={guestName} formattedDate={formattedDate} format={format} compact />
                      <div className="mt-2 px-0.5 flex items-center justify-between gap-1">
                        <span className="font-serif text-[12.5px] font-bold leading-tight truncate" style={{ color: 'var(--theme-ink)' }}>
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
              {/* Interactive Flipbook Live Spread Preview */}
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
                        key={`p-cover-${format}`}
                        initial={{ opacity: 0, rotateY: -12 }}
                        animate={{ opacity: 1, rotateY: 0 }}
                        exit={{ opacity: 0 }}
                        className={isSquare ? 'w-[260px]' : 'w-[218px]'}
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
                        className={`w-full ${isSquare ? 'aspect-square max-w-[295px]' : 'aspect-[1/1.414] max-w-[248px]'} rounded-xl border-2 p-5 flex flex-col items-center justify-center text-center shadow-lg`}
                        style={{
                          backgroundColor: activeTpl.id === 'heirloom' || activeTpl.id === 'gopuram' ? activePal.deep : activeTpl.bg,
                          borderColor: activePal.gold,
                          color: activeTpl.id === 'heirloom' || activeTpl.id === 'gopuram' ? '#FFE8A3' : activePal.ink,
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
                                    border: `1.5px solid ${activeTpl.id === 'gopuram' ? '#D8A438' : activePal.gold}`,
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

              {/* Quick photo order editor */}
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
            className="px-5 py-3 border-t flex items-center justify-between gap-2"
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
