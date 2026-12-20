import React, { useMemo, useId } from 'react';
import { motion } from 'framer-motion';
import { generateSikkuKolam } from '../../utils/sikkuEngine.js';

/**
 * Reusable Procedural Mirror-Curve Sikku Kolam Component
 * ---------------------------------------------------------
 * Props:
 *   seed       : string  (deterministic — guest name yields a unique kolam!)
 *   size       : number  (px width/height for square variants, height for border)
 *   variant    : "mandala" | "border" | "corner" | "mini"
 *   mode       : "zari" | "powder"
 *   animate    : boolean (draws the continuous closed loop with stroke-dashoffset!)
 *   latticeType: optional override ('diamond5' | 'diamond7' | 'square5' | 'square7' | 'star')
 *   dotColor   : optional pulli color
 *   underColor : background color used for weave-gap at X crossings
 */
export function SikkuKolam({
  seed = 'PadhuVenkat',
  size = 220,
  variant = 'mandala',
  mode = 'zari',
  animate = false,
  latticeType,
  stroke,
  dotColor,
  underColor,
  className = '',
  strokeWidth,
  glow = true,
  drawDuration = 2.6,
}) {
  const uid = useId().replace(/:/g, '');
  const filterId = `kolam-fx-${uid}`;

  const isBorder = variant === 'border';
  const vbW = isBorder ? 560 : 240;
  const vbH = isBorder ? 120 : 240;

  const kolam = useMemo(() => {
    const resolvedType = isBorder
      ? latticeType || 'border:9'
      : variant === 'mini'
      ? latticeType || 'diamond5'
      : latticeType;
    return generateSikkuKolam({
      seed,
      latticeType: resolvedType,
      width: vbW,
      height: vbH,
      pad: isBorder ? 0.12 : variant === 'mini' ? 0.16 : 0.12,
    });
  }, [seed, isBorder, variant, latticeType, vbW, vbH]);

  const isPowder = mode === 'powder';
  const mainStroke = stroke || (isPowder ? '#FAF4E8' : '#D4AF37');
  const innerStroke = isPowder ? '#FFFFFF' : '#F8E39A';
  const resolvedDot = dotColor || (isPowder ? '#FFF8EB' : '#FAF3E3');
  const weaveBg = underColor || (isPowder ? '#5E2E22' : 'transparent');

  const sw = strokeWidth ?? (variant === 'mini' ? 5.2 : isBorder ? 3.8 : isPowder ? 4.4 : 3.8);
  const dotR = variant === 'mini' ? 3.8 : isBorder ? 3.0 : isPowder ? 3.4 : 3.2;

  const renderWidth = isBorder ? '100%' : size;
  const renderHeight = isBorder ? size : size;

  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      width={renderWidth}
      height={renderHeight}
      className={className}
      fill="none"
      aria-hidden="true"
      preserveAspectRatio={isBorder ? 'xMidYMid meet' : 'xMidYMid meet'}
    >
      <defs>
        {isPowder ? (
          <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" seed="11" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.65" xChannelSelector="R" yChannelSelector="G" result="rough" />
            <feDropShadow dx="0" dy="1.4" stdDeviation="1.1" floodColor="#200D08" floodOpacity="0.48" />
          </filter>
        ) : glow ? (
          <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.0" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        ) : null}
      </defs>

      <g filter={isPowder || glow ? `url(#${filterId})` : undefined}>
        {/* Soft flour/zari outer cushion */}
        {!isPowder && (
          <path
            d={kolam.d}
            stroke="rgba(212, 175, 55, 0.24)"
            strokeWidth={sw + 3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Single continuous closed loop path */}
        {animate ? (
          <motion.path
            d={kolam.d}
            stroke={mainStroke}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0.35 }}
            animate={{ pathLength: 1, opacity: 0.98 }}
            transition={{ duration: drawDuration, ease: [0.32, 0.08, 0.24, 1] }}
          />
        ) : (
          <path
            d={kolam.d}
            stroke={mainStroke}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Weave gaps at X crossings when background color is provided */}
        {weaveBg !== 'transparent' &&
          kolam.crossings.map(([cx, cy], idx) => (
            <circle
              key={`w-${idx}`}
              cx={cx}
              cy={cy}
              r={sw * 0.52}
              fill={weaveBg}
              opacity="0.28"
            />
          ))}

        {/* Zari highlight core OR rice-flour speckle sheen */}
        {!animate && (
          <path
            d={kolam.d}
            stroke={innerStroke}
            strokeWidth={Math.max(0.9, sw * 0.28)}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={isPowder ? 0.55 : 0.72}
            strokeDasharray={isPowder ? '1.2 2.4' : undefined}
          />
        )}

        {/* Rice-flour speckle dots near crossings (powder mode) */}
        {isPowder &&
          kolam.crossings.map(([cx, cy], idx) => (
            <circle
              key={`sp-${idx}`}
              cx={cx + ((idx % 3) - 1) * 1.4}
              cy={cy + ((idx % 2) ? 1.1 : -1.1)}
              r={0.8}
              fill="#FFF8EB"
              opacity="0.6"
            />
          ))}

        {/* Pulli dots safely nestled inside every loop */}
        {kolam.dots.map(([x, y], i) => (
          <circle
            key={`d-${i}`}
            cx={x}
            cy={y}
            r={dotR}
            fill={resolvedDot}
            opacity={animate ? 0.96 : 0.95}
          />
        ))}
      </g>
    </svg>
  );
}
