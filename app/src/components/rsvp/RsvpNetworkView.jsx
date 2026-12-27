import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, CheckCircle2, Clock, Users, Share2, X } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { AvatarRenderer } from '../art/AvatarRenderer.jsx';
import { haptic } from '../../utils/haptics.js';

const NODE_STATUS = {
  reached: { label: 'Reached', stroke: '#4AE3B5', ring: '#17684A', badge: 'bg-[#17684A] text-[#E6FFF5]', icon: CheckCircle2 },
  yes: { label: 'Joining', stroke: '#5FD8E5', ring: '#15636E', badge: 'bg-[#15636E] text-[#E5FAFD]', icon: Sparkles },
  maybe: { label: 'Checking plans', stroke: '#F4CE62', ring: '#9E6B13', badge: 'bg-[#9E6B13] text-[#FFF8E6]', icon: Clock },
  blessings: { label: 'Sending blessings', stroke: '#F495B0', ring: '#8B1433', badge: 'bg-[#8B1433] text-[#FFEBF1]', icon: Heart },
};

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : true
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  return isMobile;
}

/**
 * Responsive linked wedding constellation layout:
 * - Mobile (<640px): vertical royal tree so ZERO nodes/labels ever overlap!
 *     Top center: P & V medallion
 *     Mid row: Team Padmini hub | Team Venkat hub
 *     Lower staggered columns: bride guests (left) | groom guests (right)
 * - Desktop (>=640px): wide symmetrical horizontal constellation.
 */
function buildLayout(guests = [], isMobile = false) {
  const brideGuests = guests.filter((g) => g.team !== 'groom').slice(0, 16);
  const groomGuests = guests.filter((g) => g.team === 'groom').slice(0, 16);

  if (isMobile) {
    const vw = 360;
    const center = { x: 180, y: 54 };
    const brideHub = { x: 88, y: 146 };
    const groomHub = { x: 272, y: 146 };
    const maxPerSide = Math.max(brideGuests.length, groomGuests.length, 2);
    const useTwoCols = maxPerSide > 5;
    const rowStep = 76;
    const rows = useTwoCols ? Math.ceil(maxPerSide / 2) : maxPerSide;
    const startY = 236;
    const vh = Math.max(365, startY + (rows - 1) * rowStep + 56);

    const placeVertical = (list, hub, isLeft) =>
      list.map((g, i) => {
        let x;
        let y;
        if (useTwoCols) {
          const row = Math.floor(i / 2);
          const col = i % 2;
          const base = isLeft ? [48, 122] : [238, 312];
          x = base[col];
          y = startY + row * rowStep;
        } else {
          // Gentle zig-zag organic constellation spacing with generous clearance
          const offsets = isLeft ? [64, 114, 72, 110, 66] : [296, 246, 288, 250, 294];
          x = offsets[i % offsets.length];
          y = startY + i * rowStep;
        }
        return { ...g, x, y, hub, side: isLeft ? 'bride' : 'groom' };
      });

    return {
      vw,
      vh,
      center,
      brideHub,
      groomHub,
      brideNodes: placeVertical(brideGuests, brideHub, true),
      groomNodes: placeVertical(groomGuests, groomHub, false),
    };
  }

  // Desktop wide horizontal constellation (generous vertical clearance so zero pills overlap!)
  const vw = 640;
  const vh = 470;
  const center = { x: 320, y: 235 };
  const brideHub = { x: 198, y: 235 };
  const groomHub = { x: 442, y: 235 };

  const placeArc = (list, hub, isLeft) => {
    if (!list.length) return [];
    return list.map((g, i) => {
      const ring = i < 5 ? 0 : 1;
      const ringItems = ring === 0 ? Math.min(list.length, 5) : Math.max(1, list.length - 5);
      const idxInRing = ring === 0 ? i : i - 5;
      const radius = ring === 0 ? 132 : 176;
      const spread = Math.min(Math.PI * 0.88, Math.max(Math.PI * 0.62, ringItems * 0.42));
      const baseAngle = isLeft ? Math.PI : 0;
      const offset = ringItems === 1 ? 0 : (idxInRing / (ringItems - 1) - 0.5) * spread;
      const angle = baseAngle + offset;
      const x = Math.max(54, Math.min(vw - 54, hub.x + Math.cos(angle) * radius));
      const y = Math.max(58, Math.min(vh - 64, hub.y + Math.sin(angle) * radius * 1.12));
      return { ...g, x, y, hub, side: isLeft ? 'bride' : 'groom' };
    });
  };

  return {
    vw,
    vh,
    center,
    brideHub,
    groomHub,
    brideNodes: placeArc(brideGuests, brideHub, true),
    groomNodes: placeArc(groomGuests, groomHub, false),
  };
}

/** Graceful curved quadratic bezier path between two points */
function curvedPath(a, b, bend = 0.16) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const cx = mx - dy * bend;
  const cy = my + dx * bend;
  return `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`;
}

export function RsvpNetworkView({ rsvps = [], stats }) {
  const isMobile = useIsMobile();
  const [selectedId, setSelectedId] = useState(null);
  const [focusedSide, setFocusedSide] = useState(null); // null | 'bride' | 'groom'

  const layout = useMemo(() => buildLayout(rsvps, isMobile), [rsvps, isMobile]);
  const allNodes = useMemo(() => [...layout.brideNodes, ...layout.groomNodes], [layout]);

  const selectedNode = useMemo(
    () => allNodes.find((n) => (n.rsvpId || n.id || n.name) === selectedId) || null,
    [allNodes, selectedId]
  );

  const isEmpty = rsvps.length === 0;

  const previewNodes = useMemo(() => {
    if (!isEmpty) return [];
    if (isMobile) {
      return [
        { x: 64, y: 238, label: 'Family', color: '#E6A0B4', side: 'bride' },
        { x: 112, y: 312, label: 'You?', color: '#F4D473', side: 'bride' },
        { x: 296, y: 238, label: 'Friends', color: '#7EDBE6', side: 'groom' },
        { x: 248, y: 312, label: 'You?', color: '#F4D473', side: 'groom' },
      ];
    }
    return [
      { x: 74, y: 116, label: 'Family', color: '#E6A0B4', side: 'bride' },
      { x: 56, y: 215, label: 'You?', color: '#F4D473', side: 'bride' },
      { x: 80, y: 318, label: 'Friends', color: '#E6A0B4', side: 'bride' },
      { x: 566, y: 116, label: 'Friends', color: '#7EDBE6', side: 'groom' },
      { x: 584, y: 215, label: 'You?', color: '#F4D473', side: 'groom' },
      { x: 560, y: 318, label: 'Family', color: '#7EDBE6', side: 'groom' },
    ];
  }, [isEmpty, isMobile]);

  const { vw, vh } = layout;

  return (
    <div className="space-y-3">
      {/* Interactive Constellation / Linked Network Stage (overflow-clip prevents focus auto-scroll clipping!) */}
      <div
        className="relative rounded-3xl overflow-clip border-2 border-[#E6C76B]/65 shadow-[0_18px_46px_rgba(44,8,18,0.42)]"
        style={{
          background:
            'radial-gradient(ellipse 80% 72% at 50% 35%, #5D0F27 0%, #340816 54%, #132C30 100%)',
        }}
      >
        {/* Subtle rotating golden Sikku Kolam mandala aura behind couple hub */}
        <motion.img
          src="/opening/parts/kolam-round-gold.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute left-1/2 top-[28%] sm:top-1/2 -translate-x-1/2 -translate-y-1/2 w-[260px] sm:w-[390px] opacity-[0.13]"
          animate={{ rotate: 360 }}
          transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
        />

        {/* Top micro legend */}
        <div className="relative z-10 flex items-center justify-between px-4 pt-3 pb-1 text-[10px] font-semibold tracking-wider uppercase text-[#FCEBB9]/85">
          <span className="inline-flex items-center gap-1.5">
            <Share2 className="w-3 h-3 text-[#F4D473]" />
            Linked Guest Network
          </span>
          <span className="text-[#FCEBB9]/70 text-[9px] sm:text-[10px]">Tap node to trace</span>
        </div>

        {/* Scalable SVG + interactive overlay */}
        <div className="relative w-full" style={{ aspectRatio: `${vw} / ${vh}` }}>
          <svg
            viewBox={`0 0 ${vw} ${vh}`}
            className="w-full h-full block"
            role="img"
            aria-label="Interactive wedding guest RSVP network linking guests to Padmini and Venkat"
          >
            <defs>
              <linearGradient id="linkBride" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F5A7BD" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#F4D473" stopOpacity="0.96" />
              </linearGradient>
              <linearGradient id="linkGroom" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F4D473" stopOpacity="0.96" />
                <stop offset="100%" stopColor="#72DFEB" stopOpacity="0.92" />
              </linearGradient>
              <filter id="nodeGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Primary glowing threads: Couple Hub <-> Team Padhu & Team Venkat */}
            <path
              d={curvedPath(layout.brideHub, layout.center, isMobile ? -0.18 : -0.06)}
              fill="none"
              stroke="url(#linkBride)"
              strokeWidth={selectedNode?.side === 'bride' || focusedSide === 'bride' ? 3.8 : 2.6}
              strokeDasharray="6 5"
              opacity={selectedNode && selectedNode.side !== 'bride' ? 0.25 : 0.94}
              style={{ transition: 'all 260ms ease' }}
            >
              <animate attributeName="stroke-dashoffset" from="22" to="0" dur="2.8s" repeatCount="indefinite" />
            </path>
            <path
              d={curvedPath(layout.center, layout.groomHub, isMobile ? -0.18 : -0.06)}
              fill="none"
              stroke="url(#linkGroom)"
              strokeWidth={selectedNode?.side === 'groom' || focusedSide === 'groom' ? 3.8 : 2.6}
              strokeDasharray="6 5"
              opacity={selectedNode && selectedNode.side !== 'groom' ? 0.25 : 0.94}
              style={{ transition: 'all 260ms ease' }}
            >
              <animate attributeName="stroke-dashoffset" from="22" to="0" dur="2.8s" repeatCount="indefinite" />
            </path>

            {/* Subtle family divider thread on mobile vertical tree */}
            {isMobile && (
              <line
                x1={180}
                y1={120}
                x2={180}
                y2={vh - 20}
                stroke="rgba(244,212,115,0.16)"
                strokeWidth="1"
                strokeDasharray="3 7"
              />
            )}

            {/* Ghost invitation links when no real RSVPs exist yet */}
            {previewNodes.map((p, i) => {
              const hub = p.side === 'bride' ? layout.brideHub : layout.groomHub;
              return (
                <g key={i}>
                  <path
                    d={curvedPath(hub, p, i % 2 === 0 ? 0.14 : -0.14)}
                    fill="none"
                    stroke={p.color}
                    strokeWidth="1.5"
                    strokeDasharray="4 6"
                    opacity="0.45"
                  />
                  <circle cx={p.x} cy={p.y} r={isMobile ? 21 : 22} fill="rgba(255,248,232,0.08)" stroke={p.color} strokeWidth="1.5" strokeDasharray="3 3" />
                  <text x={p.x} y={p.y + 4} textAnchor="middle" fill="#FFF8E8" fontSize="11" fontWeight="600" opacity="0.85">
                    {p.label}
                  </text>
                </g>
              );
            })}

            {/* Live Guest Links (curved status-colored threads from each guest node to their team hub) */}
            {allNodes.map((n, i) => {
              const nid = n.rsvpId || n.id || n.name;
              const isSelected = selectedId === nid;
              const isReached = String(n.checkedIn) === 'true' || n.checkedIn === true;
              const statusKey = isReached ? 'reached' : n.attending || 'yes';
              const meta = NODE_STATUS[statusKey] || NODE_STATUS.yes;
              const dimmed = (selectedId && !isSelected) || (focusedSide && n.side !== focusedSide);
              return (
                <path
                  key={`link_${nid}_${i}`}
                  d={curvedPath(n.hub, n, n.side === 'bride' ? (i % 2 === 0 ? 0.16 : -0.12) : i % 2 === 0 ? -0.16 : 0.12)}
                  fill="none"
                  stroke={isSelected ? '#FFE596' : meta.stroke}
                  strokeWidth={isSelected ? 3.5 : 1.9}
                  strokeDasharray={isSelected ? 'none' : '4 4'}
                  opacity={dimmed ? 0.16 : isSelected ? 1 : 0.78}
                  filter={isSelected ? 'url(#nodeGlow)' : undefined}
                  style={{ transition: 'all 260ms ease' }}
                />
              );
            })}
          </svg>

          {/* HTML Interactive Nodes Layer */}
          <div className="absolute inset-0">
            {/* Team Padhu Hub */}
            <button
              type="button"
              onClick={() => {
                haptic(8);
                setSelectedId(null);
                setFocusedSide((s) => (s === 'bride' ? null : 'bride'));
              }}
              style={{ left: `${(layout.brideHub.x / vw) * 100}%`, top: `${(layout.brideHub.y / vh) * 100}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-[60px] h-[60px] sm:w-[74px] sm:h-[74px] rounded-full border-2 flex flex-col items-center justify-center text-center shadow-xl transition active:scale-95 ${
                focusedSide === 'bride' ? 'border-[#FFE596] scale-105' : 'border-[#F5A7BD]/85'
              }`}
              title={`Filter ${CONFIG.brideName}'s side`}
            >
              <span
                className="w-full h-full rounded-full flex flex-col items-center justify-center px-1"
                style={{ background: 'linear-gradient(135deg, #981538 0%, #560B21 100%)' }}
              >
                <span className="font-serif text-[10.5px] sm:text-xs font-bold text-[#FFF8EB] leading-tight">
                  {CONFIG.brideName}
                </span>
                <span className="text-[9.5px] text-[#FCEBB9] font-semibold mt-0.5 tabular-nums">
                  {stats?.brideCount ?? 0}
                </span>
              </span>
            </button>

            {/* Center Couple Medallion Hub */}
            <button
              type="button"
              onClick={() => {
                haptic(8);
                setSelectedId(null);
                setFocusedSide(null);
              }}
              style={{ left: `${(layout.center.x / vw) * 100}%`, top: `${(layout.center.y / vh) * 100}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-[72px] h-[72px] sm:w-[96px] sm:h-[96px] rounded-full p-[3px] shadow-[0_0_28px_rgba(244,212,115,0.55)] transition hover:scale-105 active:scale-95"
              title="Reset network view"
            >
              <span
                className="w-full h-full rounded-full flex flex-col items-center justify-center text-center border border-[#FFF4CE]/60"
                style={{
                  background: 'linear-gradient(145deg, #F6DC84 0%, #B87F16 48%, #73112B 100%)',
                }}
              >
                <Heart className="w-3 h-3 sm:w-4 sm:h-4 text-[#FFFDF5] fill-[#FFFDF5] mb-0.5" />
                <span className="font-serif text-[10px] sm:text-xs font-bold text-[#FFFDF5] leading-none">
                  P &amp; V
                </span>
                <span className="text-[8px] sm:text-[9px] text-[#FFF4CE] font-semibold mt-0.5 tabular-nums">
                  {stats?.totalGuests ?? rsvps.length} guests
                </span>
              </span>
            </button>

            {/* Team Venkat Hub */}
            <button
              type="button"
              onClick={() => {
                haptic(8);
                setSelectedId(null);
                setFocusedSide((s) => (s === 'groom' ? null : 'groom'));
              }}
              style={{ left: `${(layout.groomHub.x / vw) * 100}%`, top: `${(layout.groomHub.y / vh) * 100}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-[60px] h-[60px] sm:w-[74px] sm:h-[74px] rounded-full border-2 flex flex-col items-center justify-center text-center shadow-xl transition active:scale-95 ${
                focusedSide === 'groom' ? 'border-[#FFE596] scale-105' : 'border-[#72DFEB]/85'
              }`}
              title={`Filter ${CONFIG.groomName}'s side`}
            >
              <span
                className="w-full h-full rounded-full flex flex-col items-center justify-center px-1"
                style={{ background: 'linear-gradient(135deg, #136B74 0%, #093C42 100%)' }}
              >
                <span className="font-serif text-[10.5px] sm:text-xs font-bold text-[#FFF8EB] leading-tight">
                  {CONFIG.groomName}
                </span>
                <span className="text-[9.5px] text-[#D2F6FA] font-semibold mt-0.5 tabular-nums">
                  {stats?.groomCount ?? 0}
                </span>
              </span>
            </button>

            {/* Live Guest Nodes */}
            {allNodes.map((n, idx) => {
              const nid = n.rsvpId || n.id || n.name;
              const isSelected = selectedId === nid;
              const isReached = String(n.checkedIn) === 'true' || n.checkedIn === true;
              const statusKey = isReached ? 'reached' : n.attending || 'yes';
              const meta = NODE_STATUS[statusKey] || NODE_STATUS.yes;
              const dimmed = (selectedId && !isSelected) || (focusedSide && n.side !== focusedSide);

              return (
                <button
                  key={`node_${nid}_${idx}`}
                  type="button"
                  onClick={() => {
                    haptic(10);
                    setFocusedSide(null);
                    setSelectedId((prev) => (prev === nid ? null : nid));
                  }}
                  style={{
                    left: `${(n.x / vw) * 100}%`,
                    top: `${(n.y / vh) * 100}%`,
                    opacity: dimmed ? 0.28 : 1,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center transition duration-200 ${
                    isSelected ? 'z-20 scale-110' : 'z-10 hover:scale-105'
                  }`}
                  aria-label={`${n.name}, ${meta.label}`}
                >
                  <span
                    className={`w-[42px] h-[42px] sm:w-12 sm:h-12 rounded-full overflow-hidden border-[2.5px] shadow-lg flex items-center justify-center ${
                      isReached ? 'ring-2 ring-[#4AE3B5]/50' : ''
                    } ${isSelected ? 'ring-2 ring-[#FFE596]/80' : ''}`}
                    style={{
                      borderColor: isSelected ? '#FFE596' : meta.stroke,
                      backgroundColor: n.side === 'groom' ? '#0F4F56' : '#6A122B',
                    }}
                  >
                    {n.selfieData || n.avatarUrl ? (
                      <img src={n.selfieData || n.avatarUrl} alt={n.name} className="w-full h-full object-cover object-top" />
                    ) : n.avatar ? (
                      <AvatarRenderer config={n.avatar} size={42} />
                    ) : (
                      <span className="font-serif text-sm font-bold text-[#FFF8EB]">
                        {(n.name || '?').trim().charAt(0).toUpperCase()}
                      </span>
                    )}
                  </span>
                  <span className="mt-1 px-2 py-[1px] rounded-full text-[9px] font-semibold text-[#FFF8E8] bg-[#240710]/90 border border-[#F4D473]/25 whitespace-nowrap max-w-[78px] truncate shadow">
                    {n.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Docked Selected Guest Detail Card right inside the network frame (visible immediately without scrolling!) */}
        <AnimatePresence mode="wait">
          {selectedNode && (
            <motion.div
              key={selectedNode.rsvpId || selectedNode.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="relative z-20 mx-3 mb-2.5 rounded-2xl bg-[#FFF9EE] border-2 border-[#E6C76B] p-3 shadow-xl flex items-center gap-3"
            >
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close guest details"
                className="absolute top-2 right-2 w-7 h-7 rounded-full hover:bg-[#7A1833]/10 flex items-center justify-center text-[#5A392C]"
              >
                <X className="w-4 h-4" />
              </button>
              <div
                className="w-12 h-12 rounded-full overflow-hidden border-[2.5px] shrink-0 flex items-center justify-center"
                style={{
                  borderColor: selectedNode.side === 'groom' ? '#15636E' : '#8B1433',
                  backgroundColor: selectedNode.side === 'groom' ? '#15636E' : '#8B1433',
                }}
              >
                {selectedNode.selfieData || selectedNode.avatarUrl ? (
                  <img src={selectedNode.selfieData || selectedNode.avatarUrl} alt={selectedNode.name} className="w-full h-full object-cover object-top" />
                ) : (
                  <span className="font-serif text-lg font-bold text-[#FFF8EB]">
                    {(selectedNode.name || '?').trim().charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="min-w-0 pr-6">
                <div className="font-serif text-base font-bold text-[#3D0D1A] leading-tight truncate">
                  {selectedNode.name}
                </div>
                <div className="text-[11px] font-medium text-[#6B4A3A] mt-0.5 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3 h-3 text-[#9E6B13]" />
                    {selectedNode.side === 'groom' ? `Team ${CONFIG.groomName}` : `Team ${CONFIG.brideName}`} · {selectedNode.guests || 1} guest{(selectedNode.guests || 1) > 1 ? 's' : ''}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  {(() => {
                    const isR = String(selectedNode.checkedIn) === 'true' || selectedNode.checkedIn === true;
                    const sk = isR ? 'reached' : selectedNode.attending || 'yes';
                    const meta = NODE_STATUS[sk] || NODE_STATUS.yes;
                    const Icon = meta.icon;
                    return (
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-semibold ${meta.badge}`}>
                        <Icon className="w-2.5 h-2.5" /> {meta.label}
                      </span>
                    );
                  })()}
                  {selectedNode.foodNote && (
                    <span className="text-[10.5px] text-[#5A392C] italic truncate max-w-[165px]">
                      “{selectedNode.foodNote}”
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Status dot legend bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-3 py-2.5 border-t border-[#F4D473]/25 bg-black/30 text-[9.5px] text-[#FCEBB9]">
          {Object.entries(NODE_STATUS).map(([k, v]) => (
            <span key={k} className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: v.stroke }} />
              {v.label}
            </span>
          ))}
        </div>
      </div>

      {!selectedNode && (
        isEmpty ? (
          <div className="rounded-2xl bg-[#FFF9EE] border border-dashed border-[#D4AF37]/60 p-3 text-center text-xs text-[#6B4A3A]">
            Confirm above to place your portrait right inside <strong className="text-[#3D0D1A]">{CONFIG.brideName} &amp; {CONFIG.groomName}&apos;s</strong> linked family network!
          </div>
        ) : (
          <div className="rounded-2xl bg-[#FFF9EE] border border-[#D4AF37]/35 px-3 py-2 text-center text-[11px] text-[#6B4A3A]">
            Tap any guest portrait or team hub above to highlight their connection path.
          </div>
        )
      )}
    </div>
  );
}
