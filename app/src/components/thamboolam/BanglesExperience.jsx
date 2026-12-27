import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Sparkles, Music } from 'lucide-react';
import { BANGLE_COLORS } from './thamboolamItems.js';
import { renderBangleBlessingCard } from '../../utils/thamboolamCards.js';
import { sound } from '../../utils/sound.js';
import { haptic } from '../../utils/haptics.js';

/**
 * Compute a realistic 3D curved bangle ribbon path wrapping vertically around
 * the horizontal velvet jeweller's roll (front visible arc or subtle rear peek).
 */
function frontArcPath(cx, topY, botY, halfW, bow = 18) {
  const midY = (topY + botY) / 2;
  const xL = cx - halfW;
  const xR = cx + halfW;
  const bulgeL = xL + bow * 0.58;
  const bulgeR = xR + bow * 0.58;
  const cap = Math.min(4.5, halfW * 0.42);
  return `M ${xL},${topY + cap} Q ${cx},${topY - cap * 0.9} ${xR},${topY + cap} Q ${bulgeR},${midY} ${xR},${botY - cap} Q ${cx},${botY + cap * 0.9} ${xL},${botY - cap} Q ${bulgeL},${midY} ${xL},${topY + cap} Z`;
}

function centerCurvePath(cx, topY, botY, bow = 18) {
  const midY = (topY + botY) / 2;
  return `M ${cx},${topY} Q ${cx + bow * 0.58},${midY} ${cx},${botY}`;
}

/**
 * Photorealistic interactive South Indian Glass Bangles (Valayal) experience.
 * Tap any curved glass bangle directly on the velvet stand — each colour plays its own
 * silky crystal chime and reveals a fresh heartfelt wish with every chime!
 */
export function BanglesExperience({ guestName = 'Dear Guest', formattedDate = '' }) {
  const [selectedId, setSelectedId] = useState('emerald');
  const [wishIdxMap, setWishIdxMap] = useState({});
  const [chimeCount, setChimeCount] = useState(0);
  const [pulseId, setPulseId] = useState(null);
  const [pulseTick, setPulseTick] = useState(0);
  const [sparks, setSparks] = useState([]);
  const [saving, setSaving] = useState(false);
  const [cardPreview, setCardPreview] = useState('');

  const selected = BANGLE_COLORS.find((b) => b.id === selectedId) || BANGLE_COLORS[0];
  const wishesList = selected.wishes?.length ? selected.wishes : [selected.blessing];
  const activeWishIdx = (wishIdxMap[selected.id] || 0) % wishesList.length;
  const activeWish = wishesList[activeWishIdx];

  const triggerChime = (colorObj) => {
    const target = colorObj || selected;
    const isSame = target.id === selectedId;
    setSelectedId(target.id);
    // Advance wish index cleanly on repeat taps so every chime reveals a new wish!
    if (isSame) {
      setWishIdxMap((prev) => ({
        ...prev,
        [target.id]: ((prev[target.id] || 0) + 1) % (target.wishes?.length || 1),
      }));
    }
    sound.playBangleChime?.(target.id);
    haptic(14);
    setChimeCount((c) => c + 1);
    setPulseId(target.id);
    setPulseTick((t) => t + 1);

    const idx = Math.max(0, BANGLE_COLORS.findIndex((b) => b.id === target.id));
    const basePct = 20 + (idx / Math.max(1, BANGLE_COLORS.length - 1)) * 60;
    const id = Date.now() + Math.random();
    const newSparks = [0, 1, 2, 3, 4, 5].map((i) => ({
      id: `${id}-${i}`,
      x: basePct + (Math.random() - 0.5) * 16,
      y: 26 + Math.random() * 44,
      color: i % 2 === 0 ? target.highlight : '#FFF6CC',
      delay: i * 0.04,
      size: 5 + Math.random() * 5,
    }));
    setSparks(newSparks);
    setTimeout(() => setSparks([]), 900);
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

  // Stack geometry along the plush velvet roll
  const rollTop = 76;
  const rollBot = 166;
  const startX = 84;
  const stepX = 35;

  // Delicate slim gold thanga valayal spacer bangles nestled between glass bands
  const goldSpacerXs = [startX - 18, startX + stepX * 2 + 17.5, startX + stepX * 5 + 17.5, startX + stepX * 6 + 18];

  return (
    <div className="space-y-4 text-center">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#9E6B13] font-semibold">
          கண்ணாடி வளையல் · Valayal
        </p>
        <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">Glass Bangles</h3>
        <p className="mt-1 font-serif italic text-[14.5px] text-[#7A1833] leading-snug max-w-xs mx-auto">
          Tap any bangle on the stand — each colour plays its own crystal chime &amp; blesses you with a fresh wish.
        </p>
      </div>

      {/* Realistic Velvet Jeweller's Stand with 7 Interactive 3D Translucent Glass Bangles */}
      <div
        className="relative rounded-3xl pt-5 pb-4 px-2 sm:px-4 overflow-hidden border-2 border-[#D4AF37]/70 shadow-lg select-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 24%, #FFF6E3 0%, #F0E0BC 56%, #DEC594 100%)',
        }}
      >
        {/* Subtle Kanjeevaram zari silk shimmer behind the stand */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(168,120,24,0.18) 0 1px, transparent 1px 6px), radial-gradient(circle at 50% 50%, transparent 35%, rgba(122,24,51,0.22) 100%)',
          }}
        />

        {/* Delicate floating jasmine blooms echoing real South Indian wedding silk */}
        <span aria-hidden="true" className="pointer-events-none absolute top-3 left-4 text-sm opacity-80">✿</span>
        <span aria-hidden="true" className="pointer-events-none absolute top-4 right-5 text-xs opacity-70 text-[#A87314]">✦</span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-12 left-5 text-xs opacity-65 text-[#A87314]">✦</span>

        {/* Sparkle bursts radiating off the chimed bangle */}
        <AnimatePresence>
          {sparks.map((s) => (
            <motion.span
              key={s.id}
              initial={{ opacity: 0, scale: 0.2, y: 0 }}
              animate={{ opacity: [0, 1, 0], scale: [0.3, 1.35, 0.2], y: -32 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.78, delay: s.delay, ease: 'easeOut' }}
              className="pointer-events-none absolute z-20 rounded-full"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: `${s.size}px`,
                height: `${s.size}px`,
                backgroundColor: s.color,
                boxShadow: `0 0 12px 3px ${s.color}`,
              }}
            />
          ))}
        </AnimatePresence>

        {/* Interactive 3D SVG Glass Bangles Stand */}
        <div className="relative z-10 w-full max-w-[380px] mx-auto">
          <svg
            viewBox="0 0 380 230"
            className="w-full h-auto block drop-shadow-[0_12px_20px_rgba(68,36,12,0.22)]"
            role="group"
            aria-label="Interactive stack of 7 glass bangles"
          >
            <defs>
              {/* Deep plush crimson-velvet cushion roll */}
              <linearGradient id="velvetRoll" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9E2B4B" />
                <stop offset="18%" stopColor="#7A1833" />
                <stop offset="52%" stopColor="#520E21" />
                <stop offset="86%" stopColor="#320613" />
                <stop offset="100%" stopColor="#21030B" />
              </linearGradient>
              <radialGradient id="velvetCap" cx="42%" cy="38%" r="65%">
                <stop offset="0%" stopColor="#8F2240" />
                <stop offset="70%" stopColor="#460B1C" />
                <stop offset="100%" stopColor="#24040E" />
              </radialGradient>
              <linearGradient id="goldBand" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7D5408" />
                <stop offset="18%" stopColor="#E6B948" />
                <stop offset="34%" stopColor="#FFF5C4" />
                <stop offset="56%" stopColor="#D49B20" />
                <stop offset="84%" stopColor="#8E600B" />
                <stop offset="100%" stopColor="#563804" />
              </linearGradient>
              <linearGradient id="tableShadow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(54,28,8,0.34)" />
                <stop offset="100%" stopColor="rgba(54,28,8,0)" />
              </linearGradient>
              <linearGradient id="glassSpec" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                <stop offset="16%" stopColor="rgba(255,255,255,0.88)" />
                <stop offset="30%" stopColor="rgba(255,255,255,0.22)" />
                <stop offset="72%" stopColor="rgba(255,255,255,0.06)" />
                <stop offset="88%" stopColor="rgba(255,255,255,0.38)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>

              {/* Individual multi-stop translucent glass gradients per colour */}
              {BANGLE_COLORS.map((b) => (
                <linearGradient key={`g-${b.id}`} id={`glass-${b.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={b.rim} />
                  <stop offset="11%" stopColor={b.fill} />
                  <stop offset="25%" stopColor={b.highlight} />
                  <stop offset="38%" stopColor={b.mid} />
                  <stop offset="68%" stopColor={b.fill} />
                  <stop offset="88%" stopColor={b.rim} />
                  <stop offset="100%" stopColor="#14060A" stopOpacity="0.92" />
                </linearGradient>
              ))}
              {BANGLE_COLORS.map((b) => (
                <linearGradient key={`s-${b.id}`} id={`side-${b.id}`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={b.rim} stopOpacity="0.95" />
                  <stop offset="40%" stopColor={b.highlight} stopOpacity="0.82" />
                  <stop offset="100%" stopColor={b.fill} stopOpacity="0.95" />
                </linearGradient>
              ))}
              <filter id="glowSoft" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Warm ambient shadow beneath the velvet bangle roll */}
            <ellipse cx="192" cy="186" rx="164" ry="18" fill="url(#tableShadow)" />

            {/* Subtle top glass arc peeking slightly behind the velvet cushion */}
            {BANGLE_COLORS.map((b, i) => {
              const cx = startX + i * stepX;
              return (
                <path
                  key={`back-${b.id}`}
                  d={`M ${cx - 11},${rollTop + 3} Q ${cx - 2},${rollTop - 16} ${cx + 10},${rollTop + 3}`}
                  fill="none"
                  stroke={b.rim}
                  strokeWidth="6"
                  opacity="0.58"
                />
              );
            })}

            {/* Velvet cushion cylinder body */}
            <rect x="34" y={rollTop} width="312" height={rollBot - rollTop} rx="2" fill="url(#velvetRoll)" />
            {/* Velvet soft nap highlight */}
            <rect x="38" y={rollTop + 10} width="304" height="16" rx="8" fill="rgba(255,190,210,0.13)" />
            {/* Left round end-cap with gold piping */}
            <ellipse cx="34" cy={(rollTop + rollBot) / 2} rx="13" ry={(rollBot - rollTop) / 2} fill="url(#velvetCap)" stroke="url(#goldBand)" strokeWidth="2.5" />
            {/* Right round end-cap with gold piping */}
            <ellipse cx="346" cy={(rollTop + rollBot) / 2} rx="13" ry={(rollBot - rollTop) / 2} fill="url(#velvetCap)" stroke="url(#goldBand)" strokeWidth="2.5" />
            {/* Subtle antique-gold end rings */}
            <path d={`M 45,${rollTop} Q 54,${(rollTop + rollBot) / 2} 45,${rollBot}`} fill="none" stroke="rgba(232,190,82,0.5)" strokeWidth="1.5" />
            <path d={`M 335,${rollTop} Q 344,${(rollTop + rollBot) / 2} 335,${rollBot}`} fill="none" stroke="rgba(232,190,82,0.5)" strokeWidth="1.5" />

            {/* Soft colored caustic glow cast by each glass bangle onto the velvet */}
            {BANGLE_COLORS.map((b, i) => {
              const cx = startX + i * stepX;
              return (
                <ellipse
                  key={`caustic-${b.id}`}
                  cx={cx + 5}
                  cy={rollBot + 2}
                  rx="13"
                  ry="7"
                  fill={b.glow}
                  opacity={selected.id === b.id ? 0.85 : 0.42}
                />
              );
            })}

            {/* Thin sculpted golden thanga valayal spacer bangles */}
            {goldSpacerXs.map((gx, gi) => (
              <g key={`spacer-${gi}`} opacity="0.96">
                <path
                  d={frontArcPath(gx, rollTop - 6, rollBot + 6, 3.3, 18)}
                  fill="url(#goldBand)"
                  stroke="#5E3D04"
                  strokeWidth="0.6"
                />
              </g>
            ))}

            {/* 7 Individual Clickable 3D Translucent Glass Bangles */}
            {BANGLE_COLORS.map((b, i) => {
              const cx = startX + i * stepX;
              const isSelected = b.id === selected.id;
              const isPulsing = pulseId === b.id;
              const topY = rollTop - 12;
              const botY = rollBot + 12;

              return (
                <motion.g
                  key={b.id}
                  onClick={() => triggerChime(b)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${b.name} glass bangle — tap to chime`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      triggerChime(b);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                  initial={false}
                  animate={{
                    y: isSelected ? -8 : 0,
                    x: isPulsing ? [0, i % 2 === 0 ? 3 : -3, 0] : 0,
                  }}
                  transition={{
                    y: { type: 'spring', stiffness: 320, damping: 20 },
                    x: { duration: 0.34 },
                  }}
                >
                  {/* Contact drop shadow on velvet to right of bangle */}
                  <path
                    d={frontArcPath(cx + 4, topY + 2, botY - 1, 10.5, 19)}
                    fill="rgba(22,4,10,0.42)"
                  />

                  {/* Expanding musical shimmer ring when selected/chimed */}
                  {isPulsing && (
                    <motion.circle
                      key={`rip-${pulseTick}`}
                      cx={cx + 5}
                      cy={(topY + botY) / 2}
                      r="10"
                      fill="none"
                      stroke={b.highlight}
                      strokeWidth="2"
                      initial={{ r: 8, opacity: 0.9 }}
                      animate={{ r: 42, opacity: 0 }}
                      transition={{ duration: 0.72, ease: 'easeOut' }}
                      pointerEvents="none"
                    />
                  )}

                  {/* Luminous halo when active */}
                  {isSelected && (
                    <path
                      d={frontArcPath(cx, topY, botY, 12.2, 19)}
                      fill={b.highlight}
                      opacity="0.34"
                      filter="url(#glowSoft)"
                    />
                  )}

                  {/* Left beveled glass rim giving real blown-glass thickness */}
                  <path
                    d={frontArcPath(cx - 1.5, topY, botY, 10.8, 19)}
                    fill={`url(#side-${b.id})`}
                    opacity="0.88"
                  />

                  {/* Main translucent 3D curved glass bangle body */}
                  <path
                    d={frontArcPath(cx, topY, botY, 10.4, 19)}
                    fill={`url(#glass-${b.id})`}
                    stroke={isSelected ? '#FFF4C4' : b.rim}
                    strokeWidth={isSelected ? 1.5 : 0.75}
                  />

                  {/* Glossy window reflection streak along curved glass surface */}
                  <path
                    d={frontArcPath(cx - 2.6, topY + 4, botY - 4, 3.2, 18.5)}
                    fill="url(#glassSpec)"
                    opacity="0.72"
                    pointerEvents="none"
                  />

                  {/* Delicate glittering zari gold thread hugging inner curve */}
                  <path
                    d={centerCurvePath(cx + 3.4, topY + 5, botY - 5, 19)}
                    fill="none"
                    stroke="url(#goldBand)"
                    strokeWidth="1.6"
                    strokeDasharray="2 3.5"
                    opacity="0.88"
                    pointerEvents="none"
                  />

                  {/* Tiny kundan stone studs catching the light */}
                  {[0.2, 0.4, 0.6, 0.8].map((t) => {
                    const y = topY + (botY - topY) * t;
                    const curveOffset = 19 * 0.58 * (1 - Math.pow((t - 0.5) * 2, 2)) * 0.65;
                    return (
                      <g key={t} pointerEvents="none">
                        <circle cx={cx + curveOffset - 1.5} cy={y} r={isSelected ? 2.4 : 2.0} fill={b.dot} />
                        <circle cx={cx + curveOffset - 2.1} cy={y - 0.6} r="0.8" fill="#FFFFFF" opacity="0.95" />
                      </g>
                    );
                  })}
                </motion.g>
              );
            })}
          </svg>
        </div>

        {/* Chime caption chip */}
        <div className="relative z-10 mt-1 flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={() => triggerChime(selected)}
            className="px-5 py-2 rounded-full bg-gradient-to-r from-[#7A1833] via-[#9E2446] to-[#7A1833] text-[#FFF6DC] text-xs font-bold shadow-md inline-flex items-center gap-1.5 whitespace-nowrap border border-[#E6C76B]/70 active:scale-95 transition"
          >
            <Music className="w-3.5 h-3.5 text-[#FCE392] shrink-0" />
            Chime Again · New Wish
          </button>
          <p className="text-[11px] font-medium text-[#6B3E1E]">
            ♪ {selected.chimeLabel} · Wish {activeWishIdx + 1} of {wishesList.length}
            {chimeCount > 0 ? ` · ${chimeCount} ${chimeCount === 1 ? 'chime' : 'chimes'}` : ''}
          </p>
        </div>
      </div>

      {/* Selected Bangle Colour + Unique Animated Wish Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${selected.id}-${activeWishIdx}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.28 }}
          className="rounded-2xl bg-white border-2 p-4 text-left shadow-sm"
          style={{ borderColor: `${selected.mid}66` }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="w-5 h-5 rounded-full border border-[#D4AF37] shrink-0 shadow-sm"
                style={{ background: `radial-gradient(circle at 30% 30%, ${selected.highlight}, ${selected.fill})` }}
              />
              <span className="font-serif text-lg font-bold text-[#3D0D1A]">{selected.name}</span>
            </div>
            <span className="text-[11px] font-tamil font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${selected.fill}14`, color: selected.fill }}>
              {selected.tamil}
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold" style={{ color: selected.fill }}>{selected.meaning}</p>
          <p className="mt-1.5 font-serif italic text-[15px] text-[#3D2219] leading-relaxed">
            &ldquo;{activeWish}&rdquo;
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Quick Colour Selector Pills */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {BANGLE_COLORS.map((b) => {
          const active = b.id === selected.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => triggerChime(b)}
              className="px-2.5 py-1.5 rounded-full text-[11px] font-semibold border transition inline-flex items-center gap-1.5 shadow-sm"
              style={
                active
                  ? { backgroundColor: b.fill, color: '#FFF8EB', borderColor: '#E6C76B' }
                  : { backgroundColor: '#FFFFFF', color: '#3D0D1A', borderColor: 'rgba(212,175,55,0.45)' }
              }
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ background: active ? '#FCE29B' : `radial-gradient(circle at 30% 30%, ${b.highlight}, ${b.fill})` }}
              />
              {b.short}
            </button>
          );
        })}
      </div>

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
