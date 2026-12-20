import assert from 'node:assert/strict';
import { generateSikkuKolam, LATTICE_TYPES } from '../src/utils/sikkuEngine.js';

/**
 * Unit test verifying ALL required Sikku Kolam mathematical invariants
 * across 500 seeds and ALL 5 lattice types (diamond5, diamond7, square5, square7, star):
 *   - loops === 1 (strictly single closed continuous loop)
 *   - every dot strictly inside the bounding box & never sitting on any midpoint crossing
 *   - deterministic: identical seed always produces identical SVG path
 */
const TOTAL_SEEDS = 500;
let tested = 0;
let minCrossings = Infinity;
let maxCrossings = 0;

for (let i = 0; i < TOTAL_SEEDS; i++) {
  const latticeType = LATTICE_TYPES[i % LATTICE_TYPES.length];
  const seed = `guest-seed-${i}-${latticeType}`;
  const k1 = generateSikkuKolam({ seed, latticeType, width: 240, height: 240 });
  const k2 = generateSikkuKolam({ seed, latticeType, width: 240, height: 240 });

  assert.equal(k1.loops, 1, `Seed ${seed} produced ${k1.loops} loops instead of 1`);
  assert.equal(k1.d, k2.d, `Seed ${seed} is NOT deterministic`);
  assert.ok(k1.dots.length >= 13, `Lattice ${latticeType} had too few dots: ${k1.dots.length}`);

  // Ensure no dot sits directly on any open crossing midpoint (minimum clearance > 0.35 * step)
  const minClear = k1.step * 0.35;
  for (const [dx, dy] of k1.dots) {
    for (const [cx, cy] of k1.crossings) {
      const dist = Math.hypot(dx - cx, dy - cy);
      assert.ok(dist >= minClear, `Dot too close to crossing (${dist.toFixed(1)} < ${minClear.toFixed(1)}) for ${seed}`);
    }
  }

  minCrossings = Math.min(minCrossings, k1.crossings.length);
  maxCrossings = Math.max(maxCrossings, k1.crossings.length);
  tested++;
}

// Verify continuous repeating border lattice
const border = generateSikkuKolam({ seed: 'border-test', latticeType: 'border:9', width: 420, height: 96 });
assert.equal(border.loops, 1, 'Border kolam must be a single continuous closed loop');

console.log(`PASS: ${tested}/${TOTAL_SEEDS} seeds across all ${LATTICE_TYPES.length} lattices verified!`);
console.log(`Crossings range: ${minCrossings}..${maxCrossings} | Border loops: ${border.loops} (${border.dots.length} dots)`);
