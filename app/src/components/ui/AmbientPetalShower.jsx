import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

/**
 * Continuous, soft, realistic ambient petal shower around the Home portal hero ONLY.
 * Uses delicate curved SVG rose, jasmine (mallipoo), and marigold petals drifting from
 * top to bottom of the hero container — zero emoji, zero tap required.
 */
export function AmbientPetalShower({ count = 30 }) {
  const petals = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      // Distribute generously across full width with slightly denser framing along edges
      const base = (i * 37.3 + 4.5) % 94;
      const type = i % 3 === 0 ? 'rose' : i % 3 === 1 ? 'jasmine' : 'marigold';
      return {
        id: i,
        left: `${(base + 2).toFixed(1)}%`,
        delay: -((i * 0.95) % 10.5),
        duration: 7.5 + (i % 5) * 1.45,
        sway: (i % 2 === 0 ? 1 : -1) * (22 + (i % 4) * 15),
        rotStart: (i * 41) % 360,
        rotEnd: (i * 41) % 360 + (i % 2 === 0 ? 1 : -1) * (170 + (i % 4) * 45),
        scale: 0.85 + (i % 4) * 0.18,
        type,
      };
    });
  }, [count]);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-[8]"
      aria-hidden="true"
    >
      {petals.map((p) => {
        const roseId = `roseP-${p.id}`;
        const mariId = `mariP-${p.id}`;
        return (
          <motion.div
            key={p.id}
            className="absolute"
            style={{
              left: p.left,
              filter: 'drop-shadow(0 2px 4px rgba(32, 8, 12, 0.35))',
            }}
            initial={{ top: '-6%', x: 0, rotate: p.rotStart, opacity: 0 }}
            animate={{
              top: ['-6%', '108%'],
              x: [0, p.sway, -p.sway * 0.55, p.sway * 0.3],
              rotate: [p.rotStart, (p.rotStart + p.rotEnd) / 2, p.rotEnd],
              opacity: [0, 0.95, 0.9, 0.8, 0],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            {p.type === 'rose' && (
              <svg width={18 * p.scale} height={22 * p.scale} viewBox="0 0 18 22" fill="none">
                <defs>
                  <linearGradient id={roseId} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FCD0DB" />
                    <stop offset="55%" stopColor="#E46B8E" />
                    <stop offset="100%" stopColor="#B03258" />
                  </linearGradient>
                </defs>
                <path
                  d="M9 1.5 C15.2 5, 17 13, 9.8 20.8 C2.8 16, 1 7, 9 1.5 Z"
                  fill={`url(#${roseId})`}
                />
                <path
                  d="M9 4 C10.4 9.5, 10 14, 9.5 18.5"
                  stroke="#FFE6EE"
                  strokeWidth="0.6"
                  strokeOpacity="0.45"
                  strokeLinecap="round"
                />
              </svg>
            )}
            {p.type === 'jasmine' && (
              <svg width={14 * p.scale} height={17 * p.scale} viewBox="0 0 14 16" fill="none">
                <path
                  d="M7 1 C11.4 4.2, 13 10.2, 7 15 C1 10.2, 2.6 4.2, 7 1 Z"
                  fill="#FFFDF5"
                  stroke="#E8DCC2"
                  strokeWidth="0.7"
                />
              </svg>
            )}
            {p.type === 'marigold' && (
              <svg width={16 * p.scale} height={19 * p.scale} viewBox="0 0 16 18" fill="none">
                <defs>
                  <linearGradient id={mariId} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFE68C" />
                    <stop offset="60%" stopColor="#F4B02B" />
                    <stop offset="100%" stopColor="#C97412" />
                  </linearGradient>
                </defs>
                <path
                  d="M8 1.2 C13.2 4.8, 14.2 12, 8 17.2 C1.8 12, 2.8 4.8, 8 1.2 Z"
                  fill={`url(#${mariId})`}
                />
              </svg>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
