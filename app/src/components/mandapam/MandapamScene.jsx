import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Layered South Indian Mandapam Scene Kit
 * ----------------------------------------
 * Composes distinct portrait-first crops of our real architectural mandapam
 * scene kit (`/mandapam/mandapam-dawn.jpg`), paired with warm atmospheric depth,
 * floating golden light rays, gentle scroll/tilt parallax, and zero full-bleed
 * og-cover reuse.
 *
 * Variants:
 *  - 'home'     : wide mandapam framed with pillars, vazhai maram, Kaveri & gopuram
 *  - 'rsvp'     : tighter Kaveri river & Raja Gopuram dawn horizon
 *  - 'album'    : warm sandstone pillar framing with soft ivory veil
 *  - 'wishes'   : upper silk pandhal canopy & mango-leaf toranam glow
 *  - 'takehome' : sunlit cream-sandalwood silk atmosphere
 */
export function MandapamScene({
  variant = 'home',
  className = '',
  showMotes = true,
  children,
  scrimOpacity = 0.28,
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const onScroll = () => setScrollY(Math.min(window.scrollY || 0, 900));
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      const nx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      const ny = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
      setTilt({ x: nx * 5, y: ny * 4 });
    };
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      window.addEventListener('pointermove', onMove, { passive: true });
      return () => window.removeEventListener('pointermove', onMove);
    }
  }, []);

  const cropStyles = {
    home: {
      objectPosition: '50% 48%',
      scale: 1.04,
      filter: 'saturate(1.06) brightness(0.96)',
      scrim: `linear-gradient(180deg, rgba(24,10,14,${scrimOpacity}) 0%, rgba(24,10,14,0.08) 38%, rgba(24,10,14,0.18) 68%, rgba(24,10,14,0.72) 100%)`,
    },
    rsvp: {
      objectPosition: '50% 42%',
      scale: 1.38,
      filter: 'saturate(1.08) brightness(0.9)',
      scrim: 'linear-gradient(180deg, rgba(16,42,34,0.68) 0%, rgba(16,42,34,0.48) 50%, rgba(250,244,232,0.92) 100%)',
    },
    album: {
      objectPosition: '50% 28%',
      scale: 1.18,
      filter: 'saturate(0.88) brightness(0.92) blur(1.5px)',
      scrim: 'linear-gradient(180deg, rgba(44,16,24,0.72) 0%, rgba(250,244,232,0.94) 36%, rgba(250,244,232,0.97) 100%)',
    },
    wishes: {
      objectPosition: '50% 10%',
      scale: 1.32,
      filter: 'saturate(1.02) brightness(0.86) blur(1px)',
      scrim: 'linear-gradient(180deg, rgba(44,22,12,0.62) 0%, rgba(245,235,214,0.88) 40%, rgba(235,218,186,0.95) 100%)',
    },
    takehome: {
      objectPosition: '50% 56%',
      scale: 1.12,
      filter: 'saturate(0.94) brightness(0.98) blur(2px)',
      scrim: 'linear-gradient(180deg, rgba(250,244,232,0.82) 0%, rgba(246,235,212,0.92) 55%, rgba(250,244,232,0.96) 100%)',
    },
  };

  const cfg = cropStyles[variant] || cropStyles.home;
  const parY = Math.min(scrollY * 0.08, 36);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Far/Mid Mandapam Photographic-Editorial Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <img
          src="/mandapam/mandapam-dawn.jpg"
          alt=""
          className="w-full h-full object-cover transition-transform duration-300 ease-out will-change-transform"
          style={{
            objectPosition: cfg.objectPosition,
            filter: cfg.filter,
            transform: `scale(${cfg.scale}) translate3d(${tilt.x * -0.6}px, ${tilt.y * -0.6 - parY * 0.4}px, 0)`,
          }}
        />

        {/* Atmospheric Dawn-to-Gold Light Shafts */}
        {variant === 'home' && (
          <div
            className="absolute inset-0 opacity-45 mix-blend-screen"
            style={{
              background:
                'radial-gradient(ellipse 65% 42% at 62% 38%, rgba(255,222,148,0.65) 0%, rgba(255,196,108,0.18) 45%, transparent 72%)',
            }}
          />
        )}

        {/* Scrim for guaranteed WCAG text legibility */}
        <div className="absolute inset-0" style={{ background: cfg.scrim }} />

        {/* Subtle warm film grain on home hero */}
        {variant === 'home' && (
          <div
            className="absolute inset-0 opacity-[0.06] mix-blend-overlay"
            style={{
              backgroundImage:
                'radial-gradient(rgba(255,255,255,0.6) 0.5px, transparent 0.5px)',
              backgroundSize: '3px 3px',
            }}
          />
        )}

        {/* Floating golden dust motes */}
        {showMotes && (
          <div className="absolute inset-0">
            {[
              { left: '14%', top: '26%', d: 5.5, s: 3 },
              { left: '34%', top: '18%', d: 7.2, s: 2.5 },
              { left: '68%', top: '28%', d: 6.1, s: 3.5 },
              { left: '82%', top: '42%', d: 8.0, s: 2.5 },
              { left: '22%', top: '52%', d: 6.8, s: 2.2 },
              { left: '54%', top: '34%', d: 5.9, s: 3 },
            ].map((m, i) => (
              <motion.span
                key={i}
                className="absolute rounded-full bg-[#FFE49C]"
                style={{
                  left: m.left,
                  top: m.top,
                  width: m.s,
                  height: m.s,
                  boxShadow: '0 0 8px 2px rgba(255,220,120,0.65)',
                }}
                animate={{
                  y: [0, -18, 0],
                  opacity: [0.25, 0.85, 0.25],
                }}
                transition={{
                  duration: m.d,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: i * 0.7,
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Foreground Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
