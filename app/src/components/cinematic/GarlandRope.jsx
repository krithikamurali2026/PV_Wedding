import React, { useEffect, useRef } from 'react';

/**
 * 14-point Verlet Rope Physics Flower Garland (Mallipoo + Kumkum Rose)
 * -------------------------------------------------------------------
 * Renders a living, gravity-driven garland hanging between two moving anchor
 * points `(leftAnchor, rightAnchor)`. Zero opacity pops — arcs smoothly over
 * heads, drapes across shoulders, and sways naturally with gentle breeze.
 */
const NODES = 14;
const ITERATIONS = 6;

export function GarlandRope({
  leftAnchor,
  rightAnchor,
  ropeLength = 128,
  swayStrength = 0.08,
  flowerScale = 1,
  className = '',
  visible = true,
}) {
  const pathRef = useRef(null);
  const beadsRef = useRef([]);
  const stateRef = useRef(null);

  useEffect(() => {
    if (!visible) return;

    const initNodes = () => {
      const pts = [];
      for (let i = 0; i < NODES; i++) {
        const t = i / (NODES - 1);
        const x = leftAnchor.x + (rightAnchor.x - leftAnchor.x) * t;
        const sag = Math.sin(t * Math.PI) * (ropeLength * 0.42);
        const y = leftAnchor.y + (rightAnchor.y - leftAnchor.y) * t + sag;
        pts.push({ x, y, ox: x, oy: y });
      }
      return pts;
    };

    if (!stateRef.current) {
      stateRef.current = { pts: initNodes(), t: 0 };
    }

    let rafId = 0;
    const segLen = ropeLength / (NODES - 1);

    const step = () => {
      const st = stateRef.current;
      st.t += 0.032;
      const pts = st.pts;

      // Pin endpoints strictly to live moving hand/shoulder anchors
      pts[0].x = leftAnchor.x;
      pts[0].y = leftAnchor.y;
      pts[NODES - 1].x = rightAnchor.x;
      pts[NODES - 1].y = rightAnchor.y;

      // Verlet integration
      const breeze = Math.sin(st.t * 1.45) * swayStrength;
      for (let i = 1; i < NODES - 1; i++) {
        const p = pts[i];
        const vx = (p.x - p.ox) * 0.88;
        const vy = (p.y - p.oy) * 0.88;
        p.ox = p.x;
        p.oy = p.y;
        p.x += vx + breeze;
        p.y += vy + 0.56; // soft gravity
      }

      // Distance constraints
      for (let it = 0; it < ITERATIONS; it++) {
        pts[0].x = leftAnchor.x;
        pts[0].y = leftAnchor.y;
        pts[NODES - 1].x = rightAnchor.x;
        pts[NODES - 1].y = rightAnchor.y;

        for (let i = 0; i < NODES - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const diff = (segLen - dist) / dist;
          if (i === 0) {
            b.x += dx * diff;
            b.y += dy * diff;
          } else if (i + 1 === NODES - 1) {
            a.x -= dx * diff;
            a.y -= dy * diff;
          } else {
            a.x -= dx * diff * 0.5;
            a.y -= dy * diff * 0.5;
            b.x += dx * diff * 0.5;
            b.y += dy * diff * 0.5;
          }
        }
      }

      // Update SVG garland string & flower beads directly (60fps, zero React re-renders)
      if (pathRef.current) {
        let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
        for (let i = 1; i < NODES - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) * 0.5;
          const my = (pts[i].y + pts[i + 1].y) * 0.5;
          d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
        }
        d += ` L ${pts[NODES - 1].x.toFixed(1)} ${pts[NODES - 1].y.toFixed(1)}`;
        pathRef.current.setAttribute('d', d);
      }

      for (let i = 0; i < NODES; i++) {
        const el = beadsRef.current[i];
        if (!el) continue;
        el.setAttribute('transform', `translate(${pts[i].x.toFixed(1)}, ${pts[i].y.toFixed(1)})`);
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [leftAnchor.x, leftAnchor.y, rightAnchor.x, rightAnchor.y, ropeLength, swayStrength, visible]);

  if (!visible) return null;

  return (
    <g className={className} aria-hidden="true">
      {/* Inner woven thread + mallipoo jasmine base */}
      <path
        ref={pathRef}
        fill="none"
        stroke="#FFF8EA"
        strokeWidth={11 * flowerScale}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ filter: 'drop-shadow(0 2px 3px rgba(45,18,12,0.38))' }}
      />
      {/* Alternate mallipoo jasmine tufts & kumkum-pink rose clusters */}
      {Array.from({ length: NODES }).map((_, i) => {
        const isRose = i === 3 || i === 6 || i === 7 || i === 10;
        const isCenter = i === Math.floor(NODES / 2);
        return (
          <g
            key={i}
            ref={(el) => {
              beadsRef.current[i] = el;
            }}
          >
            {isRose ? (
              <>
                <circle r={(isCenter ? 8.2 : 6.4) * flowerScale} fill="#C83E62" />
                <circle r={(isCenter ? 5.2 : 3.8) * flowerScale} fill="#E77B96" />
                <circle cx={-1.2} cy={-1.2} r={2 * flowerScale} fill="#FFD2DF" />
              </>
            ) : (
              <>
                <circle r={5.4 * flowerScale} fill="#FFFDF6" />
                <circle cx={2.2 * flowerScale} cy={1.8 * flowerScale} r={2.8 * flowerScale} fill="#F2EAD8" />
                <circle cx={-2.2 * flowerScale} cy={-1.5 * flowerScale} r={2.6 * flowerScale} fill="#FFFFFF" />
              </>
            )}
            {isCenter && (
              <g transform={`translate(0, ${10 * flowerScale})`}>
                <line x1={0} y1={-4} x2={0} y2={10 * flowerScale} stroke="#2E6B40" strokeWidth={1.6} />
                <circle cy={12 * flowerScale} r={4.6 * flowerScale} fill="#C83E62" />
                <circle cy={12 * flowerScale} r={2.3 * flowerScale} fill="#F4A0B6" />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}
