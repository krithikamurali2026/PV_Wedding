import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Sparkles, Music, Play } from 'lucide-react';
import { BANGLE_COLORS } from './thamboolamItems.js';
import { renderBangleBlessingCard } from '../../utils/thamboolamCards.js';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';

/**
 * 3D curved bangle ribbon path wrapping vertically over the velvet jeweller's roll.
 */
function frontArcPath(cx, topY, botY, halfW, bow = 18) {
  const midY = (topY + botY) / 2;
  const xL = cx - halfW;
  const xR = cx + halfW;
  const bL = xL + bow * 0.56;
  const bR = xR + bow * 0.56;
  const cap = Math.min(4.8, halfW * 0.42);
  return `M ${xL},${topY + cap} Q ${cx},${topY - cap * 0.85} ${xR},${topY + cap} Q ${bR},${midY} ${xR},${botY - cap} Q ${cx},${botY + cap * 0.85} ${xL},${botY - cap} Q ${bL},${midY} ${xL},${topY + cap} Z`;
}

function centerCurvePath(cx, topY, botY, bow = 18) {
  const midY = (topY + botY) / 2;
  return `M ${cx},${topY} Q ${cx + bow * 0.56},${midY} ${cx},${botY}`;
}

/**
 * Luxury South Indian Glass Bangles (Valayal) Musical Chime Stand.
 * Restores the beloved musical-instrument row of 7 clickable upright bangles,
 * upgraded with a realistic carved rosewood & antique-brass T-bar display stand,
 * micro-textured crushed velvet roll, optical translucent glass lighting, caustic
 * reflections, "Play All 7" arpeggio ripple, distinct Carnatic crystal chimes,
 * colour significance, and 21 unique rotating wishes!
 */
export function BanglesExperience({ guestName = 'Dear Guest', formattedDate = '' }) {
  const [selectedId, setSelectedId] = useState('emerald');
  const [wishIdxMap, setWishIdxMap] = useState({});
  const [chimeCount, setChimeCount] = useState(0);
  const [pulseId, setPulseId] = useState(null);
  const [pulseTick, setPulseTick] = useState(0);
  const [playingScale, setPlayingScale] = useState(false);
  const [sparks, setSparks] = useState([]);
  const [saving, setSaving] = useState(false);
  const [cardPreview, setCardPreview] = useState('');
  const timersRef = useRef([]);

  useEffect(() => () => {
    timersRef.current.forEach((id) => clearTimeout(id));
  }, []);

  const selected = BANGLE_COLORS.find((b) => b.id === selectedId) || BANGLE_COLORS[0];
  const wishesList = selected.wishes?.length ? selected.wishes : [selected.blessing];
  const activeWishIdx = (wishIdxMap[selected.id] || 0) % wishesList.length;
  const activeWish = wishesList[activeWishIdx];

  const triggerChime = (colorObj, fromScale = false) => {
    const target = colorObj || selected;
    const isSame = target.id === selectedId && !fromScale;
    setSelectedId(target.id);
    if (isSame) {
      setWishIdxMap((prev) => ({
        ...prev,
        [target.id]: ((prev[target.id] || 0) + 1) % (target.wishes?.length || 1),
      }));
    }
    sound.playBangleChime?.(target.id);
    if (!fromScale) haptic(14);
    setChimeCount((c) => c + 1);
    setPulseId(target.id);
    setPulseTick((t) => t + 1);

    const idx = Math.max(0, BANGLE_COLORS.findIndex((b) => b.id === target.id));
    const basePct = 18 + (idx / Math.max(1, BANGLE_COLORS.length - 1)) * 64;
    const id = Date.now() + Math.random();
    const newSparks = [0, 1, 2, 3, 4].map((i) => ({
      id: `${id}-${i}`,
      x: basePct + (Math.random() - 0.5) * 14,
      y: 22 + Math.random() * 44,
      color: i % 2 === 0 ? target.highlight : '#FFF6CC',
      delay: i * 0.035,
      size: 4.5 + Math.random() * 5,
      note: i === 0,
    }));
    setSparks((prev) => [...prev.slice(-14), ...newSparks]);
    const tid = setTimeout(() => {
      setSparks((prev) => prev.filter((s) => !s.id.startsWith(`${id}-`)));
    }, 920);
    timersRef.current.push(tid);
  };

  // Play all 7 glass bangles in a graceful ascending musical ripple!
  const handlePlayScale = () => {
    if (playingScale) return;
    setPlayingScale(true);
    haptic(16);
    BANGLE_COLORS.forEach((b, idx) => {
      const tid = setTimeout(() => {
        triggerChime(b, true);
        if (idx === BANGLE_COLORS.length - 1) {
          setTimeout(() => setPlayingScale(false), 320);
        }
      }, idx * 240);
      timersRef.current.push(tid);
    });
  };

  const handleSaveCard = async () => {
    setSaving(true);
    try {
      const url = await renderBangleBlessingCard({
        guestName,
        colorInfo: { ...selected, blessing: activeWish },
        formattedDate,
      });
      setCardPreview(url);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Glass-Bangles-Blessing-${selected.short}-${guestName.replace(/\s+/g, '-')}.png`;
      a.click();
      haptic(20);
    } finally {
      setSaving(false);
    }
  };

  // Geometry for the antique brass & rosewood T-bar velvet bangle stand
  const rollTop = 68;
  const rollBot = 158;
  const startX = 82;
  const stepX = 36;
  // Slim 22k gold thanga valayal spacer bangles separating groups organically
  const goldSpacerXs = [startX - 18, startX + stepX * 2 + 18, startX + stepX * 4 + 18, startX + stepX * 6 + 18];

  return (
    <div className="space-y-4 text-center">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#9E6B13] font-semibold">
          கண்ணாடி வளையல் · Valayal
        </p>
        <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">Glass Bangles</h3>
        <p className="mt-1 font-serif italic text-[14px] text-[#7A1833] leading-snug max-w-xs mx-auto">
          Tap any bangle on the stand like an instrument — each colour rings its own crystal chime &amp; shares its significance.
        </p>
      </div>

      {/* Realistic Luxury Bridal Showroom Velvet & Rosewood Bangle Stand */}
      <div
        className="relative rounded-3xl pt-4 pb-4 px-2 sm:px-3 overflow-hidden border-2 border-[#D4AF37]/80 shadow-xl select-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 18%, #FFF9EC 0%, #F2E2BE 54%, #DCC18E 100%)',
        }}
      >
        {/* Subtle warm woven silk background texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(168,120,24,0.22) 0 1px, transparent 1px 5px), radial-gradient(circle at 50% 50%, transparent 40%, rgba(92,16,38,0.24) 100%)',
          }}
        />

        {/* Delicate floating jasmine accent & sparkle bursts */}
        <AnimatePresence>
          {sparks.map((s) =>
            s.note ? (
              <motion.span
                key={s.id}
                initial={{ opacity: 0, y: 0, scale: 0.6 }}
                animate={{ opacity: [0, 1, 0], y: -38, scale: [0.8, 1.2, 0.9] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                className="pointer-events-none absolute z-20 font-bold text-sm"
                style={{ left: `${s.x}%`, top: `${s.y}%`, color: s.color, textShadow: '0 0 8px rgba(0,0,0,0.35)' }}
              >
                ♪
              </motion.span>
            ) : (
              <motion.span
                key={s.id}
                initial={{ opacity: 0, scale: 0.25, y: 0 }}
                animate={{ opacity: [0, 1, 0], scale: [0.3, 1.3, 0.2], y: -30 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.72, delay: s.delay, ease: 'easeOut' }}
                className="pointer-events-none absolute z-20 rounded-full"
                style={{
                  left: `${s.x}%`,
                  top: `${s.y}%`,
                  width: `${s.size}px`,
                  height: `${s.size}px`,
                  backgroundColor: s.color,
                  boxShadow: `0 0 10px 2px ${s.color}`,
                }}
              />
            )
          )}
        </AnimatePresence>

        {/* Interactive Musical Stand SVG */}
        <div className="relative z-10 w-full max-w-[390px] mx-auto">
          <svg
            viewBox="0 0 380 248"
            className="w-full h-auto block drop-shadow-[0_14px_24px_rgba(52,22,8,0.28)]"
            role="group"
            aria-label="Interactive musical stand of 7 coloured glass bangles"
          >
            <defs>
              {/* Subtle crushed-velvet micro-grain filter */}
              <filter id="velvetNoise" x="0%" y="0%" width="100%" height="100%">
                <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="3" seed="7" result="n" />
                <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.14 0" in="n" result="a" />
                <feComposite operator="in" in="a" in2="SourceGraphic" result="m" />
                <feBlend mode="multiply" in="SourceGraphic" in2="m" />
              </filter>

              {/* Plush deep burgundy velvet cylinder */}
              <linearGradient id="velvetRollRich" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A63050" />
                <stop offset="16%" stopColor="#7A1833" />
                <stop offset="48%" stopColor="#4F0C1E" />
                <stop offset="84%" stopColor="#2E0511" />
                <stop offset="100%" stopColor="#1B0209" />
              </linearGradient>

              <radialGradient id="velvetEndCap" cx="42%" cy="34%" r="68%">
                <stop offset="0%" stopColor="#922241" />
                <stop offset="68%" stopColor="#410919" />
                <stop offset="100%" stopColor="#1E030B" />
              </radialGradient>

              {/* Polished antique brass */}
              <linearGradient id="brassMetal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#785008" />
                <stop offset="18%" stopColor="#E9C152" />
                <stop offset="34%" stopColor="#FFF5C4" />
                <stop offset="56%" stopColor="#C99320" />
                <stop offset="84%" stopColor="#7E5409" />
                <stop offset="100%" stopColor="#492F03" />
              </linearGradient>
              <linearGradient id="brassVert" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#5C3B06" />
                <stop offset="28%" stopColor="#F5D77A" />
                <stop offset="48%" stopColor="#FFF6CE" />
                <stop offset="76%" stopColor="#B88318" />
                <stop offset="100%" stopColor="#4D3104" />
              </linearGradient>

              {/* Carved dark rosewood pedestal */}
              <linearGradient id="rosewood" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6D3422" />
                <stop offset="38%" stopColor="#4A2013" />
                <stop offset="84%" stopColor="#2F120A" />
                <stop offset="100%" stopColor="#1D0A05" />
              </linearGradient>

              <linearGradient id="tableCastShadow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(42,18,6,0.38)" />
                <stop offset="100%" stopColor="rgba(42,18,6,0)" />
              </linearGradient>

              {/* Optical glass reflection band */}
              <linearGradient id="glassWindowSpec" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                <stop offset="14%" stopColor="rgba(255,255,255,0.92)" />
                <stop offset="26%" stopColor="rgba(255,255,255,0.28)" />
                <stop offset="46%" stopColor="rgba(255,255,255,0.06)" />
                <stop offset="76%" stopColor="rgba(255,255,255,0.08)" />
                <stop offset="90%" stopColor="rgba(255,255,255,0.42)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>

              {/* Individual multi-stop translucent glass gradients */}
              {BANGLE_COLORS.map((b) => (
                <linearGradient key={`g-${b.id}`} id={`gband-${b.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={b.rim} />
                  <stop offset="10%" stopColor={b.fill} />
                  <stop offset="23%" stopColor={b.highlight} />
                  <stop offset="36%" stopColor={b.mid} />
                  <stop offset="68%" stopColor={b.fill} />
                  <stop offset="88%" stopColor={b.rim} />
                  <stop offset="100%" stopColor="#120509" stopOpacity="0.95" />
                </linearGradient>
              ))}
              {BANGLE_COLORS.map((b) => (
                <linearGradient key={`s-${b.id}`} id={`gside-${b.id}`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={b.rim} stopOpacity="0.96" />
                  <stop offset="38%" stopColor={b.highlight} stopOpacity="0.88" />
                  <stop offset="100%" stopColor={b.fill} stopOpacity="0.96" />
                </linearGradient>
              ))}
              <filter id="bangleGlow" x="-50%" y="-40%" width="200%" height="180%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Warm ambient cast shadow beneath the entire stand */}
            <ellipse cx="190" cy="224" rx="142" ry="15" fill="url(#tableCastShadow)" />

            {/* Real carved rosewood & antique-brass T-bar pedestal base */}
            <g>
              {/* Pedestal stem rising behind the velvet roll */}
              <rect x="179" y="156" width="22" height="52" rx="4" fill="url(#brassVert)" />
              <rect x="171" y="160" width="38" height="7" rx="3.5" fill="url(#brassMetal)" />
              <rect x="173" y="198" width="34" height="8" rx="4" fill="url(#brassMetal)" />
              {/* Decorative curved brass collar brace */}
              <path d="M 150,158 Q 190,176 230,158" fill="none" stroke="url(#brassMetal)" strokeWidth="5.5" strokeLinecap="round" />
              {/* Rosewood stepped plinth base */}
              <ellipse cx="190" cy="214" rx="108" ry="13" fill="url(#rosewood)" />
              <ellipse cx="190" cy="209" rx="104" ry="11" fill="#5D2919" stroke="#C89B2B" strokeWidth="1.2" />
              <ellipse cx="190" cy="206" rx="76" ry="7.5" fill="url(#rosewood)" stroke="#E6C25A" strokeWidth="1" />
            </g>

            {/* Subtle top glass arc peeking behind the velvet roll */}
            {BANGLE_COLORS.map((b, i) => {
              const cx = startX + i * stepX;
              return (
                <path
                  key={`back-${b.id}`}
                  d={`M ${cx - 11.5},${rollTop + 3} Q ${cx - 1},${rollTop - 19} ${cx + 10.5},${rollTop + 3}`}
                  fill="none"
                  stroke={b.rim}
                  strokeWidth="6.5"
                  opacity="0.62"
                />
              );
            })}

            {/* Velvet Jeweller's Roll with crushed-velvet micro-grain */}
            <g>
              {/* Left brass finial & collar */}
              <path d={`M 36,${rollTop + 26} Q 18,${rollTop + 45} 36,${rollBot - 26}`} fill="url(#brassMetal)" />
              <circle cx="24" cy={(rollTop + rollBot) / 2} r="7.5" fill="url(#brassMetal)" />
              <circle cx="22" cy={(rollTop + rollBot) / 2 - 2.5} r="2.2" fill="#FFF8DC" opacity="0.85" />

              {/* Main velvet cylinder body */}
              <rect
                x="40"
                y={rollTop}
                width="300"
                height={rollBot - rollTop}
                fill="url(#velvetRollRich)"
                filter="url(#velvetNoise)"
              />
              {/* Soft upper plush velvet sheen strip */}
              <rect x="40" y={rollTop + 9} width="300" height="16" fill="#FFFFFF" opacity="0.09" />
              {/* Lower velvet shading */}
              <rect x="40" y={rollBot - 22} width="300" height="22" fill="#000000" opacity="0.28" />

              {/* Left & right antique brass trim collars */}
              <rect x="37" y={rollTop - 2.5} width="10" height={rollBot - rollTop + 5} rx="3" fill="url(#brassMetal)" />
              <rect x="333" y={rollTop - 2.5} width="10" height={rollBot - rollTop + 5} rx="3" fill="url(#brassMetal)" />

              {/* Right curved velvet end-cap + finial */}
              <ellipse cx="342" cy={(rollTop + rollBot) / 2} rx="14" ry={(rollBot - rollTop) / 2} fill="url(#velvetEndCap)" />
              <ellipse cx="342" cy={(rollTop + rollBot) / 2} rx="12" ry={(rollBot - rollTop) / 2 - 2} fill="none" stroke="#E5C05A" strokeWidth="1.2" opacity="0.55" />
              <circle cx="356" cy={(rollTop + rollBot) / 2} r="7.5" fill="url(#brassMetal)" />
              <circle cx="354" cy={(rollTop + rollBot) / 2 - 2.5} r="2.2" fill="#FFF8DC" opacity="0.85" />
            </g>

            {/* Thin 22k gold thanga valayal spacer bangles nestled between glass sets */}
            {goldSpacerXs.map((gx) => (
              <g key={`spacer-${gx}`} pointerEvents="none">
                <path d={frontArcPath(gx + 3, rollTop - 1, rollBot + 2, 2.8, 17)} fill="rgba(16,4,8,0.4)" />
                <path d={frontArcPath(gx, rollTop - 2, rollBot + 1, 2.7, 17)} fill="url(#brassMetal)" />
              </g>
            ))}

            {/* 7 CLICKABLE TRANSLUCENT GLASS BANGLES (arranged like a playable musical instrument!) */}
            {BANGLE_COLORS.map((b, i) => {
              const cx = startX + i * stepX;
              const isSelected = b.id === selected.id;
              const isPulsing = pulseId === b.id;
              const halfW = isSelected ? 12.6 : 11.4;
              const topY = isSelected ? rollTop - 13 : rollTop - 7;
              const botY = isSelected ? rollBot + 11 : rollBot + 7;

              return (
                <motion.g
                  key={b.id}
                  onClick={() => triggerChime(b)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Play ${b.name} glass bangle (${b.meaning})`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      triggerChime(b);
                    }
                  }}
                  style={{ cursor: 'pointer', outline: 'none', transformOrigin: `${cx}px ${(rollTop + rollBot) / 2}px` }}
                  className="focus:outline-none"
                  animate={
                    isPulsing
                      ? { y: [0, -8, 1.5, -2.5, 0], scale: [1, 1.07, 0.99, 1.02, 1] }
                      : { y: isSelected ? -3 : 0, scale: isSelected ? 1.035 : 1 }
                  }
                  transition={{ key: pulseTick, duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -5 }}
                >
                  {/* Soft caustic colour glow cast onto velvet beneath each glass bangle */}
                  <path
                    d={frontArcPath(cx + 4.5, rollTop + 1, rollBot + 4, halfW + 1.5, 19)}
                    fill={b.mid}
                    opacity={isSelected ? '0.42' : '0.2'}
                    pointerEvents="none"
                  />
                  {/* Deep contact shadow */}
                  <path
                    d={frontArcPath(cx + 3.5, topY + 3, botY + 3, halfW, 19)}
                    fill="rgba(14,2,6,0.5)"
                    pointerEvents="none"
                  />

                  {/* Subtle luminous halo when selected / freshly rung */}
                  {isSelected && (
                    <path
                      d={frontArcPath(cx, topY, botY, halfW + 2.2, 19)}
                      fill="none"
                      stroke={b.highlight}
                      strokeWidth="3.5"
                      opacity="0.72"
                      filter="url(#bangleGlow)"
                      pointerEvents="none"
                    />
                  )}

                  {/* Solid outer rim thickness for real 3D glass depth */}
                  <path
                    d={frontArcPath(cx - 2, topY, botY, halfW, 19)}
                    fill={`url(#gside-${b.id})`}
                  />

                  {/* Primary curved translucent glass body */}
                  <path
                    d={frontArcPath(cx, topY, botY, halfW, 19)}
                    fill={`url(#gband-${b.id})`}
                    stroke={isSelected ? '#FFF4C8' : b.rim}
                    strokeWidth={isSelected ? '1.3' : '0.75'}
                  />

                  {/* Crisp studio window specular glass reflection */}
                  <path
                    d={frontArcPath(cx - 0.6, topY + 1, botY - 1, halfW * 0.78, 19)}
                    fill="url(#glassWindowSpec)"
                    pointerEvents="none"
                  />

                  {/* Delicate hand-painted 22k gold & pearl kundan dotwork */}
                  <path
                    d={centerCurvePath(cx - 1.5, topY + 14, botY - 14, 19)}
                    fill="none"
                    stroke={b.dot}
                    strokeWidth="0.9"
                    opacity="0.58"
                    pointerEvents="none"
                  />
                  {[0.18, 0.34, 0.5, 0.66, 0.82].map((t) => {
                    const y = topY + (botY - topY) * t;
                    const curveOffset = Math.sin(t * Math.PI) * 19 * 0.56 * 0.55;
                    return (
                      <g key={t} pointerEvents="none">
                        <circle cx={cx + curveOffset - 1.5} cy={y} r={isSelected ? 2.45 : 2.05} fill={b.dot} />
                        <circle cx={cx + curveOffset - 2.1} cy={y - 0.6} r="0.82" fill="#FFFFFF" opacity="0.96" />
                      </g>
                    );
                  })}
                </motion.g>
              );
            })}
          </svg>
        </div>

        {/* Musical controls row: Play All 7 ripple + Chime Again */}
        <div className="relative z-10 mt-1 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={handlePlayScale}
            disabled={playingScale}
            className="px-3.5 py-2 rounded-full bg-white border border-[#D4AF37]/80 text-[#7A1833] text-[11.5px] font-bold shadow-sm inline-flex items-center gap-1.5 whitespace-nowrap active:scale-95 transition disabled:opacity-60"
          >
            <Play className="w-3 h-3 fill-current shrink-0" />
            {playingScale ? 'Playing…' : 'Play All 7'}
          </button>
          <button
            type="button"
            onClick={() => triggerChime(selected)}
            className="px-3.5 py-2 rounded-full bg-gradient-to-r from-[#7A1833] via-[#9E2446] to-[#7A1833] text-[#FFF6DC] text-[11.5px] font-bold shadow-md inline-flex items-center gap-1.5 whitespace-nowrap border border-[#E6C76B]/70 active:scale-95 transition"
          >
            <Music className="w-3 h-3 text-[#FCE392] shrink-0" />
            Chime · New Wish
          </button>
        </div>

        {/* Compact single-row glossy chime keys matching the 7 bangles */}
        <div className="relative z-10 mt-3 flex items-center justify-center gap-1.5 sm:gap-2">
          {BANGLE_COLORS.map((b) => {
            const active = b.id === selected.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => triggerChime(b)}
                title={`${b.name} — ${b.meaning}`}
                aria-label={`${b.name} bangle key`}
                className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-full p-[3px] transition-transform active:scale-90 focus:outline-none"
                style={{
                  background: `conic-gradient(from 135deg, ${b.rim}, ${b.mid}, ${b.highlight}, #FFF4CC, ${b.mid}, ${b.fill}, ${b.rim})`,
                  boxShadow: active
                    ? `0 0 0 2.5px #FFF9EC, 0 0 14px 2px ${b.glow}`
                    : '0 2px 6px rgba(48,22,8,0.28)',
                  transform: active ? 'scale(1.16) translateY(-2px)' : 'scale(1)',
                }}
              >
                <span
                  className="block w-full h-full rounded-full"
                  style={{ background: 'radial-gradient(circle at 35% 30%, #FFF9EC, #E6D5B8)' }}
                />
              </button>
            );
          })}
        </div>

        <p className="relative z-10 mt-2 text-[11px] font-medium text-[#6B3E1E]">
          ♪ {selected.chimeLabel} · Wish {activeWishIdx + 1} of {wishesList.length}
          {chimeCount > 0 ? ` · ${chimeCount} ${chimeCount === 1 ? 'chime' : 'chimes'}` : ''}
        </p>
      </div>

      {/* Selected Bangle Colour Significance + Unique Rotating Wish Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${selected.id}-${activeWishIdx}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.22 }}
          className="rounded-2xl bg-white border-2 p-4 text-left shadow-sm"
          style={{ borderColor: `${selected.mid}70` }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="w-5 h-5 rounded-full border border-[#D4AF37] shrink-0 shadow-sm"
                style={{ background: `radial-gradient(circle at 30% 30%, ${selected.highlight}, ${selected.fill})` }}
              />
              <span className="font-serif text-lg font-bold text-[#3D0D1A]">{selected.name}</span>
            </div>
            <span
              className="text-[11px] font-tamil font-semibold px-2.5 py-0.5 rounded-full shrink-0"
              style={{ backgroundColor: `${selected.fill}14`, color: selected.fill }}
            >
              {selected.tamil}
            </span>
          </div>

          <div
            className="mt-2.5 rounded-xl px-3 py-2 border"
            style={{ backgroundColor: `${selected.fill}0D`, borderColor: `${selected.fill}30` }}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: selected.fill }}>
              Colour Significance
            </p>
            <p className="mt-0.5 text-xs font-bold text-[#3D0D1A]">{selected.meaning}</p>
            {selected.significance && (
              <p className="mt-0.5 text-[11.5px] text-[#5A392C] leading-snug">
                {selected.significance}
              </p>
            )}
          </div>

          <p className="mt-2.5 font-serif italic text-[15px] text-[#3D2219] leading-relaxed">
            &ldquo;{activeWish}&rdquo;
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Personalized Blessing Card Preview & Download */}
      <div className="pt-1">
        {cardPreview && (
          <img
            src={cardPreview}
            alt="Personalized glass bangles blessing thamboolam card"
            className="mx-auto mb-3 w-full max-w-[210px] rounded-xl shadow-lg border border-[#D4AF37]/50"
          />
        )}
        <button
          type="button"
          onClick={handleSaveCard}
          disabled={saving}
          className="min-h-[44px] px-6 rounded-full bg-[#7A1833] text-[#FFF8EB] text-xs font-bold inline-flex items-center gap-1.5 shadow disabled:opacity-50"
        >
          {saving ? <Sparkles className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
          {saving ? 'Preparing thamboolam…' : 'Save Bangle Blessing Card'}
        </button>
      </div>
    </div>
  );
}
