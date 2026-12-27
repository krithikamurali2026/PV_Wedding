import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, CheckCircle2, Clock, Users, X, ArrowDown } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { AvatarRenderer } from '../art/AvatarRenderer.jsx';
import { haptic } from '../../utils/haptics.js';

const STATUS_META = {
  reached: { label: 'Reached', short: 'Reached', stroke: '#4AE3B5', ring: '#17684A', badge: 'bg-[#17684A] text-[#E6FFF5]', icon: CheckCircle2 },
  yes: { label: 'Joining', short: 'Joining', stroke: '#5FD8E5', ring: '#15636E', badge: 'bg-[#15636E] text-[#E5FAFD]', icon: Sparkles },
  maybe: { label: 'Checking plans', short: 'Maybe', stroke: '#F4CE62', ring: '#9E6B13', badge: 'bg-[#9E6B13] text-[#FFF8E6]', icon: Clock },
  blessings: { label: 'Sending blessings', short: 'Blessings', stroke: '#F495B0', ring: '#8B1433', badge: 'bg-[#8B1433] text-[#FFEBF1]', icon: Heart },
};

function getStatusKey(g) {
  if (String(g.checkedIn) === 'true' || g.checkedIn === true) return 'reached';
  return g.attending || 'yes';
}

/**
 * Scalable Royal Celebration Constellation (NO real map!).
 * - <= 18 guests: crisp individual guest avatar nodes orbiting Team Padmini & Team Venkat.
 * - 19..10,000+ guests: sleek glowing Status Cluster Medallions with exact family & guest headcounts
 *   so 500 or 1,000+ guests stay gorgeous, readable & never overlap!
 */
export function RsvpNetworkView({ rsvps = [], stats, onSelectCluster }) {
  const [selectedNode, setSelectedNode] = useState(null);

  const brideList = useMemo(() => rsvps.filter((g) => g.team !== 'groom'), [rsvps]);
  const groomList = useMemo(() => rsvps.filter((g) => g.team === 'groom'), [rsvps]);

  const useClusterMode = rsvps.length > 18;

  const summarizeClusters = (list) => {
    const keys = ['reached', 'yes', 'maybe', 'blessings'];
    return keys.map((k) => {
      const items = list.filter((g) => getStatusKey(g) === k);
      const heads = items.reduce((s, r) => s + (Number(r.guests) || 1), 0);
      return { key: k, meta: STATUS_META[k], count: items.length, heads, samples: items.slice(0, 3) };
    });
  };

  const brideClusters = useMemo(() => summarizeClusters(brideList), [brideList]);
  const groomClusters = useMemo(() => summarizeClusters(groomList), [groomList]);

  const brideHeads = useMemo(() => brideList.reduce((s, r) => s + (Number(r.guests) || 1), 0), [brideList]);
  const groomHeads = useMemo(() => groomList.reduce((s, r) => s + (Number(r.guests) || 1), 0), [groomList]);

  return (
    <div className="space-y-3">
      <div
        className="relative rounded-3xl overflow-clip border-2 border-[#E6C76B]/65 shadow-[0_18px_46px_rgba(32,10,18,0.34)] p-4 sm:p-5 text-[#FFF8EB]"
        style={{
          background:
            'radial-gradient(ellipse 85% 75% at 50% 28%, var(--theme-primary, #6E1630) 0%, var(--theme-header-start, #340816) 62%, #14191F 100%)',
        }}
      >
        {/* Subtle rotating high-res real Sikku Kolam gold aura */}
        <motion.img
          src="/opening/parts/kolam-round-gold.webp"
          alt=""
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] object-contain opacity-[0.08]"
        />

        {/* Top Couple Centerpiece Medallion */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <div
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full p-[3px] shadow-[0_0_28px_rgba(240,202,94,0.45)]"
            style={{ background: 'linear-gradient(145deg, #FCE79E, #C9921D, #FCE79E)' }}
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-[#FFF8EB]">
              <img
                src={CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg'}
                alt={`${CONFIG.brideName} & ${CONFIG.groomName}`}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
          <div className="mt-2 font-serif text-lg sm:text-xl font-bold text-[#FFE8A3]">
            {CONFIG.brideName} &amp; {CONFIG.groomName}
          </div>
          <div className="text-[10px] uppercase tracking-[0.22em] text-[#FCEFC8]/85">
            {stats?.totalGuests || 0} Guest{(stats?.totalGuests || 0) === 1 ? '' : 's'} · {rsvps.length} Response{rsvps.length === 1 ? '' : 's'}
          </div>

          {/* Decorative gold connector trunk */}
          <div className="w-[1.5px] h-4 bg-gradient-to-b from-[#F0CA5E]/80 to-[#F0CA5E]/25 mt-2" />
          <div className="w-[54%] sm:w-[58%] h-[1.5px] bg-gradient-to-r from-[#E6A0B4]/65 via-[#F0CA5E]/90 to-[#7EDBE6]/65 rounded-full" />
        </div>

        {/* Two Balanced Wings: Team Padmini | Team Venkat */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-3">
          {[
            {
              key: 'bride',
              title: `Team ${CONFIG.brideName}`,
              ring: '#E6A0B4',
              bg: 'rgba(122, 24, 51, 0.28)',
              border: 'rgba(230, 160, 180, 0.45)',
              list: brideList,
              heads: brideHeads,
              clusters: brideClusters,
            },
            {
              key: 'groom',
              title: `Team ${CONFIG.groomName}`,
              ring: '#7EDBE6',
              bg: 'rgba(15, 97, 105, 0.28)',
              border: 'rgba(126, 219, 230, 0.45)',
              list: groomList,
              heads: groomHeads,
              clusters: groomClusters,
            },
          ].map((wing) => (
            <div
              key={wing.key}
              className="rounded-2xl p-3.5 border backdrop-blur-sm flex flex-col gap-3"
              style={{ backgroundColor: wing.bg, borderColor: wing.border }}
            >
              {/* Wing Header Hub */}
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/15">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: wing.ring, boxShadow: `0 0 10px ${wing.ring}` }}
                  />
                  <span className="font-serif text-[16px] font-bold text-[#FFF8EB] truncate">
                    {wing.title}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/30 text-[#FFE8A3] tabular-nums shrink-0">
                  {wing.heads} guest{wing.heads === 1 ? '' : 's'}
                </span>
              </div>

              {/* Empty state preview */}
              {wing.list.length === 0 ? (
                <div className="py-5 text-center text-xs text-[#FFF6E5]/75 italic">
                  Waiting for the first reply on {wing.title} — tap above to join!
                </div>
              ) : useClusterMode ? (
                /* 50–1,000+ GUEST SCALABLE CLUSTER VIEW */
                <div className="grid grid-cols-2 gap-2">
                  {wing.clusters.map((cl) => {
                    const Icon = cl.meta.icon;
                    return (
                      <button
                        key={cl.key}
                        type="button"
                        onClick={() => {
                          haptic(8);
                          onSelectCluster?.(wing.key, cl.key);
                        }}
                        className="rounded-xl p-2.5 border text-left transition hover:bg-white/15 active:scale-[0.98]"
                        style={{
                          backgroundColor: 'rgba(0,0,0,0.22)',
                          borderColor: cl.count > 0 ? `${cl.meta.stroke}88` : 'rgba(255,255,255,0.12)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider truncate" style={{ color: cl.meta.stroke }}>
                            <Icon className="w-3 h-3 shrink-0" />
                            <span className="truncate">{cl.meta.short}</span>
                          </span>
                          <span className="font-serif text-[17px] font-bold text-white tabular-nums leading-none shrink-0">
                            {cl.heads}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center justify-between">
                          <div className="flex -space-x-2">
                            {cl.samples.map((s, idx) => (
                              <span
                                key={s.rsvpId || idx}
                                className="w-6 h-6 rounded-full overflow-hidden border border-[#FFF8EB]/80 bg-black/40 flex items-center justify-center text-[9px] font-bold text-white"
                              >
                                {s.selfieData || s.avatarUrl ? (
                                  <img src={s.selfieData || s.avatarUrl} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  (s.name || '?').trim().charAt(0).toUpperCase()
                                )}
                              </span>
                            ))}
                          </div>
                          <span className="text-[9.5px] text-[#FFF6E5]/75 tabular-nums">
                            {cl.count} fam{cl.count === 1 ? '' : 's'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                /* INTIMATE VIEW (<= 18 guests): Clean crisp linked guest portraits */
                <div className="grid grid-cols-3 gap-2">
                  {wing.list.map((g, idx) => {
                    const sk = getStatusKey(g);
                    const meta = STATUS_META[sk] || STATUS_META.yes;
                    const active = selectedNode && (selectedNode.rsvpId || selectedNode.name) === (g.rsvpId || g.name);
                    return (
                      <button
                        key={g.rsvpId || idx}
                        type="button"
                        onClick={() => {
                          haptic(8);
                          setSelectedNode(active ? null : g);
                        }}
                        className={`rounded-xl p-2 flex flex-col items-center text-center transition border ${
                          active ? 'bg-white/20 border-[#FFE8A3]' : 'bg-black/20 border-white/10 hover:bg-white/12'
                        }`}
                      >
                        <div
                          className="w-11 h-11 rounded-full overflow-hidden border-2 flex items-center justify-center shadow"
                          style={{ borderColor: meta.stroke, backgroundColor: meta.ring }}
                        >
                          {g.selfieData || g.avatarUrl ? (
                            <img src={g.selfieData || g.avatarUrl} alt={g.name} className="w-full h-full object-cover object-top" />
                          ) : g.avatar ? (
                            <AvatarRenderer config={g.avatar} size={40} />
                          ) : (
                            <span className="font-serif text-base font-bold text-[#FFF8EB]">
                              {(g.name || '?').trim().charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <span className="mt-1 text-[10.5px] font-semibold text-[#FFF8EB] line-clamp-1 w-full">
                          {g.name}
                        </span>
                        <span className="text-[9px] tabular-nums" style={{ color: meta.stroke }}>
                          {g.guests || 1} · {meta.short}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Helpful jump pill when many guests exist */}
        {useClusterMode && (
          <div className="relative z-10 mt-3.5 text-center">
            <button
              type="button"
              onClick={() => onSelectCluster?.('all', 'all')}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/15 hover:bg-white/22 border border-[#F0CA5E]/60 text-[11px] font-semibold text-[#FFE8A3] transition"
            >
              <ArrowDown className="w-3 h-3" />
              Tap any cluster above or browse full searchable directory ({rsvps.length} guests)
            </button>
          </div>
        )}
      </div>

      {/* Selected Guest Docked Detail Card */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="rounded-2xl bg-white border-2 p-3.5 shadow-lg flex items-start gap-3"
            style={{ borderColor: 'var(--theme-gold-muted, #C9921D)' }}
          >
            {(() => {
              const sk = getStatusKey(selectedNode);
              const meta = STATUS_META[sk] || STATUS_META.yes;
              const Icon = meta.icon;
              return (
                <>
                  <div
                    className="w-12 h-12 rounded-full overflow-hidden border-2 shrink-0 flex items-center justify-center"
                    style={{ borderColor: meta.stroke, backgroundColor: meta.ring }}
                  >
                    {selectedNode.selfieData || selectedNode.avatarUrl ? (
                      <img src={selectedNode.selfieData || selectedNode.avatarUrl} alt="" className="w-full h-full object-cover object-top" />
                    ) : (
                      <span className="font-serif text-lg font-bold text-[#FFF8EB]">
                        {(selectedNode.name || '?').trim().charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-lg font-bold truncate" style={{ color: 'var(--theme-ink)' }}>
                        {selectedNode.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedNode(null)}
                        aria-label="Close details"
                        className="p-1 rounded-full hover:bg-black/5"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${meta.badge}`}>
                        <Icon className="w-3 h-3" /> {meta.label}
                      </span>
                      <span className="text-[11px]" style={{ color: 'var(--theme-subink)' }}>
                        {selectedNode.team === 'groom' ? `Team ${CONFIG.groomName}` : `Team ${CONFIG.brideName}`} · {selectedNode.guests || 1} guest{(selectedNode.guests || 1) > 1 ? 's' : ''}
                      </span>
                    </div>
                    {selectedNode.foodNote && (
                      <p className="mt-1.5 text-xs italic" style={{ color: 'var(--theme-subink)' }}>
                        “{selectedNode.foodNote}”
                      </p>
                    )}
                  </div>
                </>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
