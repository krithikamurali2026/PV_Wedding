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
      objectPosition: '50% 6%',
      scale: 1.0,
      filter: 'saturate(1.16) brightness(1.03) contrast(1.03)',
      scrim: `linear-gradient(180deg, rgba(64,10,24,${Math.min(scrimOpacity, 0.56)}) 0%, rgba(72,12,28,0.16) 24%, rgba(255,232,176,0.0) 48%, rgba(64,10,24,0.18) 76%, rgba(64,10,24,0.72) 100%)`,
    },
    rsvp: {
      objectPosition: '50% 38%',
      scale: 1.18,
      filter: 'saturate(1.14) brightness(0.84)',
      scrim: 'linear-gradient(180deg, rgba(12,72,76,0.82) 0%, rgba(15,97,105,0.68) 60%, rgba(9,54,58,0.88) 100%)',
    },
    album: {
      objectPosition: '50% 24%',
      scale: 1.16,
      filter: 'saturate(1.1) brightness(0.82) blur(0.6px)',
      scrim: 'linear-gradient(180deg, rgba(94,14,38,0.84) 0%, rgba(128,18,48,0.74) 65%, rgba(66,10,26,0.9) 100%)',
    },
    wishes: {
      objectPosition: '50% 14%',
      scale: 1.18,
      filter: 'saturate(1.12) brightness(0.82) blur(0.6px)',
      scrim: 'linear-gradient(180deg, rgba(102,22,26,0.82) 0%, rgba(124,38,18,0.72) 65%, rgba(72,14,22,0.88) 100%)',
    },
    takehome: {
      objectPosition: '50% 52%',
      scale: 1.1,
      filter: 'saturate(1.06) brightness(1.0) blur(1.5px)',
      scrim: 'linear-gradient(180deg, rgba(255,248,232,0.78) 0%, rgba(252,238,210,0.86) 60%, rgba(255,249,238,0.96) 100%)',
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
        <picture>
          <source media="(min-width: 768px)" srcSet="/mandapam/mandapam-srirangam-wide.jpg" />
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
        </picture>

        {/* Atmospheric Dawn-to-Gold Light Shafts + Floor Kolam on Home Mandapam */}
        {variant === 'home' && (
          <>
            <div
              className="absolute inset-0 opacity-50 mix-blend-screen"
              style={{
                background:
                  'radial-gradient(ellipse 68% 46% at 50% 42%, rgba(255,228,154,0.68) 0%, rgba(255,198,104,0.22) 45%, transparent 74%)',
              }}
            />
            {/* Authentic white rice-flour floor kolam resting on the mandapam terracotta floor */}
            <img
              src="/opening/parts/kolam-diamond-white.webp"
              alt=""
              className="absolute left-1/2 -bottom-24 sm:-bottom-28 w-[340px] sm:w-[460px] max-w-none opacity-[0.26] pointer-events-none select-none"
              style={{
                transform: 'translateX(-50%) perspective(520px) rotateX(68deg)',
              }}
            />
          </>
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
