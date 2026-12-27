import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

/**
 * Authentic Tamil Sikku Kolam Component
 * ---------------------------------------------------------
 * Uses high-resolution pre-rendered symmetrical Sikku/Pulli Kolam art assets
 * from `/opening/parts/` (eliminating blobby procedural dot-row artifacts).
 *
 * Props:
 *   seed       : string  (deterministically picks round vs diamond motif)
 *   size       : number  (px width/height for square variants, medallion height for border)
 *   variant    : "mandala" | "border" | "corner" | "mini"
 *   mode       : "zari" | "powder"
 *   animate    : boolean (graceful fade + gentle scale-in reveal)
 *   stroke     : optional color hint (deepens gold slightly when dark stroke is passed on ivory)
 */
export function SikkuKolam({
  seed = 'PadhuVenkat',
  size = 220,
  variant = 'mandala',
  mode = 'zari',
  animate = false,
  stroke,
  className = '',
  glow = true,
  drawDuration = 1.4,
}) {
  const isPowder = mode === 'powder';
  const isBorder = variant === 'border';

  const pickDiamond = useMemo(() => {
    const s = String(seed || '');
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return variant === 'mini' || variant === 'corner' ? true : h % 2 === 0;
  }, [seed, variant]);

  const assetSrc = isPowder
    ? pickDiamond
      ? '/opening/parts/kolam-diamond-white.webp'
      : '/opening/parts/kolam-round-white.webp'
    : pickDiamond
    ? '/opening/parts/kolam-diamond-gold.webp'
    : '/opening/parts/kolam-round-gold.webp';

  // Detect dark stroke hints (used on light ivory cards) to give gold richer contrast
  const needsRichGold = useMemo(() => {
    if (isPowder || !stroke) return false;
    const hex = stroke.replace('#', '').trim();
    if (hex.length !== 6) return false;
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) < 150;
  }, [isPowder, stroke]);

  const imgFilter = isPowder
    ? glow
      ? 'drop-shadow(0 1px 6px rgba(255,248,235,0.45))'
      : 'none'
    : needsRichGold
    ? 'brightness(0.72) saturate(1.38) contrast(1.08)'
    : glow
    ? 'drop-shadow(0 2px 10px rgba(212,175,55,0.34))'
    : 'none';

  if (isBorder) {
    const lineColor = isPowder ? 'rgba(250,244,232,0.68)' : 'rgba(197,152,46,0.72)';
    const accentDot = isPowder ? '#FFF8EB' : '#7A1833';
    const emblemSize = Math.max(36, Math.min(82, size));
    return (
      <div
        className={`w-full flex items-center justify-center gap-2.5 sm:gap-3.5 select-none ${className}`}
        aria-hidden="true"
      >
        <div className="flex-1 flex items-center">
          <div
            className="h-[1px] flex-1"
            style={{ background: `linear-gradient(90deg, transparent 0%, ${lineColor} 100%)` }}
          />
          <span
            className="w-1.5 h-1.5 rotate-45 ml-1.5 shrink-0"
            style={{ backgroundColor: lineColor }}
          />
        </div>

        <span
          className="w-1.5 h-1.5 rounded-full shrink-0 opacity-80"
          style={{ backgroundColor: accentDot }}
        />

        <motion.img
          src={isPowder ? '/opening/parts/kolam-diamond-white.webp' : '/opening/parts/kolam-diamond-gold.webp'}
          alt=""
          draggable={false}
          initial={animate ? { opacity: 0, scale: 0.84, rotate: -8 } : false}
          animate={animate ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
          transition={{ duration: drawDuration, ease: [0.22, 1, 0.36, 1] }}
          className="shrink-0 object-contain"
          style={{ width: emblemSize, height: emblemSize, filter: imgFilter }}
        />

        <span
          className="w-1.5 h-1.5 rounded-full shrink-0 opacity-80"
          style={{ backgroundColor: accentDot }}
        />

        <div className="flex-1 flex items-center">
          <span
            className="w-1.5 h-1.5 rotate-45 mr-1.5 shrink-0"
            style={{ backgroundColor: lineColor }}
          />
          <div
            className="h-[1px] flex-1"
            style={{ background: `linear-gradient(90deg, ${lineColor} 0%, transparent 100%)` }}
          />
        </div>
      </div>
    );
  }

  return (
    <motion.img
      src={assetSrc}
      alt=""
      aria-hidden="true"
      draggable={false}
      width={size}
      height={size}
      initial={animate ? { opacity: 0, scale: 0.88, rotate: -6 } : false}
      animate={animate ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
      transition={{ duration: drawDuration, ease: [0.22, 1, 0.36, 1] }}
      className={`object-contain select-none ${className}`}
      style={{
        width: size,
        height: size,
        filter: imgFilter,
      }}
    />
  );
}
