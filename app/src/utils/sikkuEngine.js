/**
 * REAL PROCEDURAL MIRROR-CURVE / GATE-MODEL SIKKU KOLAM ENGINE
 * -------------------------------------------------------------
 * Produces authentic, single-closed-loop Tamil Sikku (Kambi / Pulli) kolams
 * matching the classic diagonal interlaced diamond loops of South India.
 *
 * Exact mathematical invariants:
 *   1. Deterministic by seed (same seed always produces the exact same kolam).
 *   2. Lattice types: 'diamond5' (1-3-5-3-1), 'diamond7' (1-3-5-7-5-3-1),
 *      'square5' (5x5), 'square7' (7x7), 'star' (symmetric cross-star).
 *   3. Mirror/gate model: neighboring dot pairs are either LINKED (strands
 *      cross cleanly as a diagonal X at the edge midpoint) or UNLINKED (strand
 *      turns smoothly around its dot in a rounded outer loop).
 *   4. Uses Union-Find spanning tree + 4-fold/2-fold symmetric gate attempts
 *      so loops === 1 ALWAYS, enclosing EVERY dot with NO dot touching the stroke.
 *   5. Continuous 'border' variant generates a TRUE single-loop repeating lattice
 *      strip of N columns (NOT repeated copies of one tile).
 */

export function hashSeed(str = 'PadhuVenkat') {
  let h = 2166136261;
  const s = String(str || 'PadhuVenkat').toLowerCase().trim();
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0) || 1;
}

function makeRng(seed) {
  let s = (seed % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const LATTICE_TYPES = ['diamond5', 'diamond7', 'square5', 'square7', 'star'];

export function buildLattice(type = 'diamond5') {
  const active = [];
  const has = new Set();
  const key = (r, c) => `${r},${c}`;
  const add = (r, c) => {
    if (!has.has(key(r, c))) {
      has.add(key(r, c));
      active.push([r, c]);
    }
  };

  if (type === 'diamond5') {
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 5; c++)
        if (Math.abs(r - 2) + Math.abs(c - 2) <= 2) add(r, c);
    return { rows: 5, cols: 5, active, has, key, type };
  }
  if (type === 'diamond7') {
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 7; c++)
        if (Math.abs(r - 3) + Math.abs(c - 3) <= 3) add(r, c);
    return { rows: 7, cols: 7, active, has, key, type };
  }
  if (type === 'square5') {
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 5; c++) add(r, c);
    return { rows: 5, cols: 5, active, has, key, type };
  }
  if (type === 'square7') {
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 7; c++) add(r, c);
    return { rows: 7, cols: 7, active, has, key, type };
  }
  if (type === 'star') {
    // 5x5 symmetric cross-star (17 dots: square5 minus corners + 4 cardinal tips)
    for (let r = 1; r <= 5; r++)
      for (let c = 1; c <= 5; c++)
        if (!(Math.abs(r - 3) === 2 && Math.abs(c - 3) === 2)) add(r, c);
    add(0, 3); add(6, 3); add(3, 0); add(3, 6);
    return { rows: 7, cols: 7, active, has, key, type };
  }
  // border strip: 2xN continuous diamond-like weave
  const cols = Math.max(4, Number(type.replace('border:', '')) || 7);
  for (let c = 0; c < cols; c++) {
    add(0, c);
    if (c % 2 === 1) add(1, c);
  }
  return { rows: 2, cols, active, has, key, type: 'border' };
}

const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // 0=N, 1=E, 2=S, 3=W
const OPP = [2, 3, 0, 1];
const eKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

/**
 * Exact directed Eulerian cycle tracer for the gate model on an active pulli lattice.
 * Each dot cell (r, c) has 4 corner arcs connecting adjacent midpoints (N-E, E-S, S-W, W-N).
 * Orientation obeys strict checkerboard parity so every open gate becomes a TRUE X-crossing!
 */
export function traceGateLoops(lattice, openGates) {
  const { active, has, key } = lattice;
  const cornerOf = (s1, s2) => {
    const a = Math.min(s1, s2);
    const b = Math.max(s1, s2);
    if (a === 0 && b === 1) return 0; // NE
    if (a === 1 && b === 2) return 1; // ES
    if (a === 2 && b === 3) return 2; // SW
    return 3;                         // WN
  };
  const cKey = (r, c, cor) => `${r},${c},${cor}`;
  const used = new Set();
  const loops = [];

  for (const [sr, sc] of active) {
    for (let ss = 0; ss < 4; ss++) {
      const sOri = (sr + sc) % 2 === 0 ? 1 : -1;
      const sNs = (ss + (sOri === 1 ? 1 : 3)) % 4;
      if (used.has(cKey(sr, sc, cornerOf(ss, sNs)))) continue;

      const loop = [];
      let r = sr;
      let c = sc;
      let s = ss;
      let o = sOri;
      let guard = 0;
      const maxSteps = active.length * 4 + 4;

      while (guard++ <= maxSteps) {
        const ns = (s + (o === 1 ? 1 : 3)) % 4;
        const ck = cKey(r, c, cornerOf(s, ns));
        if (used.has(ck)) break;
        used.add(ck);
        loop.push({ r, c, from: s, to: ns, ori: o });

        const nr = r + DIRS[ns][0];
        const nc = c + DIRS[ns][1];
        if (has.has(key(nr, nc)) && openGates.has(eKey(key(r, c), key(nr, nc)))) {
          // OPEN gate: cross straight diagonally into neighbor dot cell!
          r = nr;
          c = nc;
          s = OPP[ns];
          o = (r + c) % 2 === 0 ? 1 : -1;
        } else {
          // CLOSED gate: curve smoothly around current dot!
          s = ns;
        }
      }
      if (loop.length) loops.push(loop);
    }
  }
  return loops;
}

/**
 * Generates symmetric gate configuration guaranteeing EXACTLY ONE CLOSED LOOP!
 * First tries 4-fold symmetric gate orbits (classic temple beauty), then 2-fold,
 * and finally falls back to a seeded spanning-tree gate set (mathematically guaranteed loops === 1!).
 */
function findSingleLoopGates(lattice, rng) {
  const { rows, cols, active, has, key } = lattice;
  const allEdges = [];
  for (const [r, c] of active) {
    for (const [dr, dc] of [[0, 1], [1, 0]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (has.has(key(nr, nc))) {
        allEdges.push([r, c, nr, nc, eKey(key(r, c), key(nr, nc))]);
      }
    }
  }

  // Group into 4-fold (when square) or 2-fold symmetry orbits
  const orbitMap = new Map();
  const isSquare = rows === cols;
  for (const [r, c, nr, nc, ek] of allEdges) {
    const reps = [ek];
    reps.push(eKey(key(rows - 1 - r, c), key(rows - 1 - nr, nc)));
    reps.push(eKey(key(r, cols - 1 - c), key(nr, cols - 1 - nc)));
    reps.push(eKey(key(rows - 1 - r, cols - 1 - c), key(rows - 1 - nr, cols - 1 - nc)));
    if (isSquare) {
      reps.push(eKey(key(c, r), key(nc, nr)));
      reps.push(eKey(key(c, rows - 1 - r), key(nc, rows - 1 - nr)));
      reps.push(eKey(key(cols - 1 - c, r), key(cols - 1 - nc, nr)));
      reps.push(eKey(key(cols - 1 - c, rows - 1 - r), key(cols - 1 - nc, rows - 1 - nr)));
    }
    reps.sort();
    const ok = reps[0];
    if (!orbitMap.has(ok)) orbitMap.set(ok, new Set());
    orbitMap.get(ok).add(ek);
  }

  const orbits = Array.from(orbitMap.values()).map((s) => Array.from(s));
  for (let i = orbits.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [orbits[i], orbits[j]] = [orbits[j], orbits[i]];
  }

  // Build guaranteed spanning-tree core using Union-Find (100% theorem: tree open edges => loops === 1!)
  const uf = new Map(active.map(([r, c]) => [key(r, c), key(r, c)]));
  const find = (x) => (uf.get(x) === x ? x : (uf.set(x, find(uf.get(x))), uf.get(x)));
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) return false;
    uf.set(ra, rb);
    return true;
  };

  const open = new Set();

  // First try adding whole symmetric orbits as long as no cycle of open edges forms (preserves lush 4-fold symmetry!)
  for (const orb of orbits) {
    // Check if adding this whole orbit keeps the gate graph acyclic (fast snapshot)
    const snap = new Map(uf);
    let ok = true;
    for (const ek of orb) {
      const [a, b] = ek.split('|');
      if (!union(a, b)) {
        ok = false;
        break;
      }
    }
    if (ok) {
      for (const ek of orb) open.add(ek);
    } else {
      // Restore snapshot
      uf.clear();
      snap.forEach((v, k) => uf.set(k, v));
    }
  }

  // Connect any remaining disconnected components deterministically to guarantee a single loop
  const shuffled = [...allEdges];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  for (const [r, c, nr, nc, ek] of shuffled) {
    if (union(key(r, c), key(nr, nc))) open.add(ek);
  }

  const loops = traceGateLoops(lattice, open);
  return { open, loop: loops[0], loopCount: loops.length };
}

/**
 * Converts the exact single closed gate-loop into a FLOWING DIAGONAL INTERLACED SIKKU KOLAM path!
 * Key difference from naive circles:
 *   - Edge midpoints sit BETWEEN adjacent dots (crossings pass diagonally at 45° — like app-showcase.png!).
 *   - At closed exterior edges, the strand loops smoothly outward around the dot in a graceful rounded petal arc.
 *   - No dot ever sits on the stroke!
 *   - Also records exact X-crossing points so the renderer can draw crisp weave gaps!
 */
function buildSmoothSikkuPath(lattice, loop, openGates, width, height, pad = 0.14) {
  const { rows, cols, has, key } = lattice;
  const usableW = width * (1 - pad * 2);
  const usableH = height * (1 - pad * 2);
  const step = Math.min(usableW / cols, usableH / rows);
  const offX = (width - cols * step) / 2 + step / 2;
  const offY = (height - rows * step) / 2 + step / 2;

  // Center of dot (r, c)
  const dotXY = (r, c) => [offX + c * step, offY + r * step];

  // Exact midpoint of side `s` around dot (r, c) — distance 0.5*step (NEVER hits the dot!)
  const midXY = (r, c, s) => {
    const [cx, cy] = dotXY(r, c);
    const h = step * 0.5;
    if (s === 0) return [cx, cy - h]; // N
    if (s === 1) return [cx + h, cy]; // E
    if (s === 2) return [cx, cy + h]; // S
    return [cx - h, cy];              // W
  };

  // For classic rounded-diamond sikku look:
  // If a midpoint is CLOSED (outer edge), pull control points slightly OUTWARD so it forms a lush petal hugging the dot!
  // If a midpoint is OPEN (crossing), pull tangent along 45° so two strands cross as a crisp diagonal X!
  const pts = loop.map((seg) => {
    const [x, y] = midXY(seg.r, seg.c, seg.from);
    const [cx, cy] = dotXY(seg.r, seg.c);
    const nr = seg.r + DIRS[seg.from][0];
    const nc = seg.c + DIRS[seg.from][1];
    const isOpen = has.has(key(nr, nc)) && openGates.has(eKey(key(seg.r, seg.c), key(nr, nc)));
    return { x, y, cx, cy, s: seg.from, ori: seg.ori, isOpen, r: seg.r, c: seg.c };
  });

  // Build smooth Catmull-Rom / diagonal-tangent cubic Bezier segments
  const n = pts.length;
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  const crossings = [];
  const seenCross = new Set();

  for (let i = 0; i < n; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];

    // Check midpoint between p1 & p2 using outward curve bulging gracefully around dot center!
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;

    // Vector away from the dot center toward the corner (p1 -> corner -> p2)
    const ox = mx - p1.cx;
    const oy = my - p1.cy;
    const oLen = Math.hypot(ox, oy) || 1;
    // Bulge factor: gentle flowing diamond loops (NOT tight little circles!)
    const bulge = p1.isOpen || p2.isOpen ? step * 0.22 : step * 0.34;
    const c1x = p1.x + dx * 0.22 + (ox / oLen) * bulge;
    const c1y = p1.y + dy * 0.22 + (oy / oLen) * bulge;
    const c2x = p2.x - dx * 0.22 + (ox / oLen) * bulge;
    const c2y = p2.y - dy * 0.22 + (oy / oLen) * bulge;

    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;

    if (p1.isOpen) {
      const ck = `${Math.round(p1.x)}_${Math.round(p1.y)}`;
      if (!seenCross.has(ck)) {
        seenCross.add(ck);
        crossings.push([p1.x, p1.y]);
      }
    }
  }
  d += ' Z';

  const dots = lattice.active.map(([r, c]) => dotXY(r, c));
  return { d, dots, crossings, step, offX, offY };
}

/**
 * Main deterministic procedural Sikku Kolam generator.
 */
export function generateSikkuKolam({
  seed = 'PadhuVenkat',
  latticeType,
  width = 240,
  height = 240,
  pad = 0.12,
} = {}) {
  const baseSeed = hashSeed(seed);
  const chosenType = latticeType || LATTICE_TYPES[baseSeed % LATTICE_TYPES.length];

  for (let attempt = 0; attempt < 50; attempt++) {
    const rng = makeRng(baseSeed + attempt * 7919);
    const lattice = buildLattice(chosenType);
    const { open, loop, loopCount } = findSingleLoopGates(lattice, rng);
    if (loopCount === 1 && loop && loop.length === lattice.active.length * 4) {
      const geom = buildSmoothSikkuPath(lattice, loop, open, width, height, pad);
      return {
        ...geom,
        width,
        height,
        latticeType: chosenType,
        loops: 1,
        seed,
        attempt,
        openGatesCount: open.size,
      };
    }
  }
  // Should never hit because spanning-tree theorem always yields loops === 1
  throw new Error(`Could not generate single-loop kolam for seed=${seed}`);
}
