import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CONFIG } from '../../config.js';
import { sound } from '../../utils/sound.js';

const TOTAL_DURATION = 11.6;
const ROPE_PTS = 18;

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
const easeInOutCubic = (x) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

/** Deterministic PRNG for stone grain & ambient motes */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smoothly reveals the authentic round Sikku Kolam from center outward onto an offscreen canvas */
function paintRoundKolamReveal(ctx, img, size, progress) {
  ctx.clearRect(0, 0, size, size);
  const p = clamp01(progress);
  if (p <= 0.005 || !img) return;

  // Subtle drop shadow + radial clip bloom
  ctx.save();
  if (p < 0.995) {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, (size * 0.52) * easeOutCubic(p), 0, Math.PI * 2);
    ctx.clip();
  }
  ctx.globalAlpha = 0.28;
  ctx.shadowColor = 'rgba(28, 10, 6, 0.72)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 3;
  ctx.drawImage(img, 0, 0, size, size);
  ctx.shadowColor = 'transparent';
  ctx.globalAlpha = 0.96;
  ctx.drawImage(img, 0, 0, size, size);
  ctx.restore();
}

/** Warm polished terracotta red-oxide temple floor matching mandapam-dawn.jpg */
function buildSandstoneFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 290);
  grad.addColorStop(0, '#B86E4E');
  grad.addColorStop(0.48, '#8E4B32');
  grad.addColorStop(0.84, '#632F1E');
  grad.addColorStop(1, 'rgba(92, 40, 24, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle polished stone grain & faint warm golden sheen
  const rng = mulberry32(919);
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,216,162,0.06)' : 'rgba(42,14,8,0.06)';
    ctx.fillRect(rng() * 512, rng() * 512, 2 + rng() * 8, 1 + rng() * 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Build a soft radial glow sprite texture (for lamp bloom & golden dust) */
function buildGlowTexture(inner = 'rgba(255,236,165,0.95)', mid = 'rgba(240,168,62,0.32)') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, inner);
  g.addColorStop(0.38, mid);
  g.addColorStop(1, 'rgba(240,168,62,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Build soft contact shadow texture */
function buildShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 58);
  g.addColorStop(0, 'rgba(32,12,6,0.52)');
  g.addColorStop(0.55, 'rgba(32,12,6,0.2)');
  g.addColorStop(1, 'rgba(32,12,6,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/** Builds a smooth 3D tubular flower garland mesh updated each frame from 18 3D points */
function create3DGarland(texture, tasselTex) {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.08,
    side: THREE.DoubleSide,
  });

  // Back half & front half ribbons allow real over-the-head occlusion!
  const makeHalf = (count) => {
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 2 * 3);
    const uvs = new Float32Array(count * 2 * 2);
    const indices = [];
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      uvs[i * 4] = u;
      uvs[i * 4 + 1] = 0;
      uvs[i * 4 + 2] = u;
      uvs[i * 4 + 3] = 1;
      if (i < count - 1) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.frustumCulled = false;
    return mesh;
  };

  const ribbon = makeHalf(ROPE_PTS);
  ribbon.renderOrder = 4;
  group.add(ribbon);

  const tasselMat = new THREE.MeshBasicMaterial({
    map: tasselTex,
    transparent: true,
    alphaTest: 0.05,
    side: THREE.DoubleSide,
  });
  const tassel = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.19), tasselMat);
  tassel.renderOrder = 4;
  group.add(tassel);

  const update = (pts3, halfWidth = 0.044, sway = 0) => {
    const pos = ribbon.geometry.attributes.position.array;
    for (let i = 0; i < ROPE_PTS; i++) {
      const curr = pts3[i];
      const prev = pts3[Math.max(0, i - 1)];
      const next = pts3[Math.min(ROPE_PTS - 1, i + 1)];
      const tx = next.x - prev.x;
      const ty = next.y - prev.y;
      const len = Math.hypot(tx, ty) || 1;
      const nx = -ty / len;
      const ny = tx / len;
      const base = i * 6;
      pos[base] = curr.x + nx * halfWidth;
      pos[base + 1] = curr.y + ny * halfWidth;
      pos[base + 2] = curr.z;
      pos[base + 3] = curr.x - nx * halfWidth;
      pos[base + 4] = curr.y - ny * halfWidth;
      pos[base + 5] = curr.z;
    }
    ribbon.geometry.attributes.position.needsUpdate = true;
    const mid = pts3[Math.floor(ROPE_PTS / 2)];
    tassel.position.set(mid.x, mid.y - 0.1, mid.z + 0.008);
    tassel.rotation.z = sway;
  };

  return { group, update };
}

/** Generate 3D catenary curve between two 3D anchors (or hovering horizontal ellipse!) */
function sampleGarlandCurve(pL, pR, sagY, openEllipse = 0, frontBiasZ = 0.14, outPts, breeze = 0) {
  for (let i = 0; i < ROPE_PTS; i++) {
    const t = i / (ROPE_PTS - 1);
    const sinT = Math.sin(t * Math.PI);
    const cx = lerp(pL.x, pR.x, t) + Math.sin(t * Math.PI * 2) * 0.008 * breeze;
    const cy = lerp(pL.y, pR.y, t) - sinT * sagY;
    // Open oval spreads smoothly forward/back in Z when lifting over bowed head!
    const cz = lerp(pL.z, pR.z, t) + (openEllipse > 0.01 ? sinT * openEllipse * 0.18 : sinT * frontBiasZ);
    outPts[i].set(cx, cy, cz);
  }
}

export function ThreeVarmalaStage({
  started = false,
  debugTime = null,
  reducedMotion = false,
  onFinished,
  onReady,
}) {
  const hostRef = useRef(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let destroyed = false;
    let rafId = 0;
    let renderer = null;

    async function boot() {
      const container = hostRef.current;
      if (!container) return;

      const manifestRes = await fetch('/opening/3q/manifest-3q.json');
      if (!manifestRes.ok) throw new Error('3/4 opening manifest missing');
      const m3q = await manifestRes.json();

      const w = container.clientWidth || 390;
      const h = container.clientHeight || 844;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x281012);
      scene.fog = new THREE.FogExp2(0xbd7f5c, 0.045);

      const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 40);
      camera.position.set(0, 1.32, 4.7);
      camera.lookAt(0, 1.0, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;

      container.innerHTML = '';
      container.appendChild(renderer.domElement);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';

      const loader = new THREE.TextureLoader();
      const loadTex = (url) =>
        new Promise((resolve, reject) => {
          loader.load(
            url,
            (tex) => {
              tex.colorSpace = THREE.SRGBColorSpace;
              tex.anisotropy = 4;
              resolve(tex);
            },
            undefined,
            reject
          );
        });

      const loadImg = (url) =>
        new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = url;
        });

      const [
        sceneTex,
        garlandTex,
        tasselTex,
        bHoldTex,
        bLiftTex,
        bBowTex,
        bFrontTex,
        gHoldTex,
        gLiftTex,
        gBowTex,
        gFrontTex,
        kolamImg,
      ] = await Promise.all([
        loadTex('/mandapam/mandapam-dawn.jpg'),
        loadTex('/opening/parts/garland-strip.webp'),
        loadTex('/opening/parts/garland-tassel.webp'),
        loadTex(`/opening/3q/${m3q.bride.files.hold}`),
        loadTex(`/opening/3q/${m3q.bride.files.lift}`),
        loadTex(`/opening/3q/${m3q.bride.files.bow}`),
        loadTex('/opening/parts/bride-full.webp'),
        loadTex(`/opening/3q/${m3q.groom.files.hold}`),
        loadTex(`/opening/3q/${m3q.groom.files.lift}`),
        loadTex(`/opening/3q/${m3q.groom.files.bow}`),
        loadTex('/opening/parts/groom-full.webp'),
        loadImg('/opening/parts/kolam-diamond-white.webp'),
      ]);

      if (destroyed) return;

      // 1. Photorealistic sunlit Tamil temple Kalyana Mandapam backdrop
      // (silk canopy, mango-leaf toranam, brass bells, banana trees, kalasams, Kaveri & Raja Gopuram)
      const bgZ = -5.6;
      const imgAspect =
        sceneTex.image && sceneTex.image.width && sceneTex.image.height
          ? sceneTex.image.width / sceneTex.image.height
          : 756 / 1344;

      // Soft darkened temple fill plane behind crisp mandapam (only shows as cinematic wings on wide desktop!)
      const bgFillPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({
          map: sceneTex,
          color: 0x3b1815,
          depthWrite: false,
          fog: false,
        })
      );
      bgFillPlane.position.set(0, 1.2, bgZ - 0.15);
      bgFillPlane.renderOrder = -22;
      scene.add(bgFillPlane);

      // Soft horizontal alpha mask used only on wide desktop wings so the archway blends seamlessly
      const wingAlphaCanvas = document.createElement('canvas');
      wingAlphaCanvas.width = 256;
      wingAlphaCanvas.height = 16;
      const wCtx = wingAlphaCanvas.getContext('2d');
      const wGrad = wCtx.createLinearGradient(0, 0, 256, 0);
      wGrad.addColorStop(0, '#000000');
      wGrad.addColorStop(0.12, '#FFFFFF');
      wGrad.addColorStop(0.88, '#FFFFFF');
      wGrad.addColorStop(1, '#000000');
      wCtx.fillStyle = wGrad;
      wCtx.fillRect(0, 0, 256, 16);
      const wingAlphaTex = new THREE.CanvasTexture(wingAlphaCanvas);

      const bgPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({
          map: sceneTex,
          depthWrite: false,
          fog: false,
        })
      );
      bgPlane.position.set(0, 1.2, bgZ);
      bgPlane.renderOrder = -20;
      scene.add(bgPlane);

      const bgPlaneWide = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({
          map: sceneTex,
          alphaMap: wingAlphaTex,
          transparent: true,
          depthWrite: false,
          fog: false,
        })
      );
      bgPlaneWide.position.set(0, 1.2, bgZ);
      bgPlaneWide.renderOrder = -20;
      bgPlaneWide.visible = false;
      scene.add(bgPlaneWide);

      // 2. Very soft feathered shadow pool directly underneath the Sikku Kolam
      // (NO hard horizontal band so the real terracotta red-oxide floor in mandapam-dawn.jpg shines through!)
      const floorTex = buildSandstoneFloorTexture();
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(4.4, 3.4),
        new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, opacity: 0.16, depthWrite: false, fog: false })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, 0.002, 0.14);
      floor.renderOrder = -15;
      scene.add(floor);

      // 3. Authentic Tamil Sikku Kolam mapped in 3D perspective STRICTLY UNDERNEATH feet & saree hems
      const kSize = 768;
      const kolamCanvas = document.createElement('canvas');
      kolamCanvas.width = kSize;
      kolamCanvas.height = kSize;
      const kolamCtx = kolamCanvas.getContext('2d');
      const kolamTex = new THREE.CanvasTexture(kolamCanvas);
      kolamTex.colorSpace = THREE.SRGBColorSpace;
      kolamTex.anisotropy = 4;
      const kolamMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.35, 2.35),
        new THREE.MeshBasicMaterial({ map: kolamTex, transparent: true, depthWrite: false, opacity: 0.94 })
      );
      kolamMesh.rotation.x = -Math.PI / 2;
      kolamMesh.position.set(0, 0.008, 0.14);
      kolamMesh.renderOrder = -10;
      scene.add(kolamMesh);

      // 4. Brass kalasam warm golden bloom halos framed beside the carved pillars
      const glowTex = buildGlowTexture();
      const lampGlowL = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.56, depthWrite: false, fog: false })
      );
      lampGlowL.position.set(-1.35, 0.85, -1.2);
      lampGlowL.scale.set(1.5, 1.5, 1);
      const lampGlowR = lampGlowL.clone();
      lampGlowR.position.set(1.35, 0.85, -1.2);
      scene.add(lampGlowL, lampGlowR);

      // Soft warm golden halo centered behind the Varmala couple
      const centerHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.24, depthWrite: false, fog: false })
      );
      centerHalo.position.set(0, 1.25, -1.6);
      centerHalo.scale.set(3.8, 3.2, 1);
      scene.add(centerHalo);

      // Volumetric soft-feathered golden dawn light shafts (zero hard edges!)
      const rayCanvas = document.createElement('canvas');
      rayCanvas.width = 128;
      rayCanvas.height = 256;
      const rCtx = rayCanvas.getContext('2d');
      const rGrad = rCtx.createLinearGradient(0, 0, 128, 0);
      rGrad.addColorStop(0, 'rgba(255,220,160,0)');
      rGrad.addColorStop(0.5, 'rgba(255,232,178,0.22)');
      rGrad.addColorStop(1, 'rgba(255,220,160,0)');
      rCtx.fillStyle = rGrad;
      rCtx.fillRect(0, 0, 128, 256);
      const rayTex = new THREE.CanvasTexture(rayCanvas);
      const rayMat = new THREE.MeshBasicMaterial({
        map: rayTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const ray1 = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 8.2), rayMat);
      ray1.position.set(-0.9, 2.8, -1.6);
      ray1.rotation.z = -0.34;
      const ray2 = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 8.2), rayMat);
      ray2.position.set(0.45, 2.9, -1.9);
      ray2.rotation.z = -0.3;
      scene.add(ray1, ray2);

      // 5. Crossfaded multi-state 3D character plane rig (ZERO rubber bending!)
      const shadowTex = buildShadowTexture();

      const buildCharRig = (height, aspect, feetXNorm, textures) => {
        const group = new THREE.Group();
        const width = height * aspect;
        const offsetX = (0.5 - feetXNorm) * width;
        const planeGeo = new THREE.PlaneGeometry(width, height);

        const makeState = (tex) => {
          const mat = new THREE.MeshBasicMaterial({
            map: tex,
            transparent: true,
            opacity: 0,
            alphaTest: 0.04,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
          const mesh = new THREE.Mesh(planeGeo, mat);
          mesh.position.set(offsetX, height / 2, 0);
          mesh.renderOrder = 2;
          group.add(mesh);
          return mesh;
        };

        const hold = makeState(textures.hold);
        const lift = makeState(textures.lift);
        const bow = makeState(textures.bow);
        const front = new THREE.Mesh(
          new THREE.PlaneGeometry(height * textures.frontAspect, height),
          new THREE.MeshBasicMaterial({
            map: textures.front,
            transparent: true,
            opacity: 0,
            alphaTest: 0.04,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        front.position.set(0, height / 2, 0.01);
        front.renderOrder = 2;
        group.add(front);

        // Soft directional floor contact shadow (strictly above floor kolam, below feet)
        const shadow = new THREE.Mesh(
          new THREE.PlaneGeometry(width * 0.92, 0.48),
          new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.72, depthWrite: false })
        );
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.set(0, 0.012, 0.02);
        shadow.renderOrder = -4;
        group.add(shadow);

        // Soft polished-stone reflection underneath feet!
        const reflMat = new THREE.MeshBasicMaterial({
          map: textures.hold,
          transparent: true,
          opacity: 0.14,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const reflection = new THREE.Mesh(new THREE.PlaneGeometry(width, height * 0.72), reflMat);
        reflection.position.set(offsetX, -height * 0.34, -0.02);
        reflection.scale.y = -1;
        reflection.renderOrder = -6;
        group.add(reflection);

        scene.add(group);
        return { group, hold, lift, bow, front, shadow, reflection, width, height };
      };

      const bride = buildCharRig(1.62, m3q.bride.outW / m3q.bride.outH, m3q.bride.feetXNorm, {
        hold: bHoldTex,
        lift: bLiftTex,
        bow: bBowTex,
        front: bFrontTex,
        frontAspect: 372 / 1030,
      });

      const groom = buildCharRig(1.80, m3q.groom.outW / m3q.groom.outH, m3q.groom.feetXNorm, {
        hold: gHoldTex,
        lift: gLiftTex,
        bow: gBowTex,
        front: gFrontTex,
        frontAspect: 355 / 1011,
      });

      // 6. Real 3D Verlet garlands
      const g1 = create3DGarland(garlandTex, tasselTex);
      const g2 = create3DGarland(garlandTex, tasselTex);
      scene.add(g1.group, g2.group);
      const g1Pts = Array.from({ length: ROPE_PTS }, () => new THREE.Vector3());
      const g2Pts = Array.from({ length: ROPE_PTS }, () => new THREE.Vector3());

      // 7. Ambient golden dust motes
      const moteCount = 60;
      const motePos = new Float32Array(moteCount * 3);
      const rng = mulberry32(77);
      for (let i = 0; i < moteCount; i++) {
        motePos[i * 3] = (rng() - 0.5) * 4.2;
        motePos[i * 3 + 1] = 0.25 + rng() * 2.8;
        motePos[i * 3 + 2] = -1.2 + rng() * 2.5;
      }
      const moteGeo = new THREE.BufferGeometry();
      moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
      const motes = new THREE.Points(
        moteGeo,
        new THREE.PointsMaterial({ map: glowTex, size: 0.09, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      scene.add(motes);

      // 8. 3D Falling Petal Shower (S5 finale)
      const petalCount = 44;
      const petals = [];
      const pGeo = new THREE.CircleGeometry(0.032, 6);
      const pCols = [0xfffbf0, 0xf398b2, 0xf5c856];
      for (let i = 0; i < petalCount; i++) {
        const mesh = new THREE.Mesh(
          pGeo,
          new THREE.MeshBasicMaterial({ color: pCols[i % 3], side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
        );
        mesh.visible = false;
        scene.add(mesh);
        petals.push({
          mesh,
          bx: (rng() - 0.5) * 2.8,
          bz: -0.4 + rng() * 1.1,
          speed: 0.55 + rng() * 0.45,
          delay: rng() * 1.6,
          spin: (rng() - 0.5) * 4,
        });
      }

      const setCharPose = (char, wHold, wLift, wBow, wFront) => {
        // Always show the single crisp dominant pose so overlapping painted arms never ghost!
        const entries = [
          { mesh: char.hold, w: wHold },
          { mesh: char.lift, w: wLift },
          { mesh: char.bow, w: wBow },
          { mesh: char.front, w: wFront },
        ];
        let best = entries[0];
        for (let i = 1; i < entries.length; i++) {
          if (entries[i].w > best.w) best = entries[i];
        }
        entries.forEach(({ mesh }) => {
          const active = mesh === best.mesh;
          mesh.material.opacity = active ? 1 : 0;
          mesh.visible = active;
        });
        char.reflection.material.map = wFront > 0.5 ? char.front.material.map : char.hold.material.map;
      };

      const onResize = () => {
        if (!container || !renderer) return;
        const nw = container.clientWidth || 390;
        const nh = container.clientHeight || 844;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      };
      window.addEventListener('resize', onResize);

      let bell1 = false;
      let bell2 = false;
      let bell3 = false;
      let lastKolamP = -1;
      let finishedCalled = false;

      const renderFrame = (t, realSec, playAudio = false) => {
        // Radial reveal of authentic round Sikku Kolam finishing right as they walk in
        // Smooth radial bloom of authentic round Sikku Kolam right as curtains part (always visible!)
        const kp = clamp01(0.45 + (t / 1.05) * 0.55);
        if (Math.abs(kp - lastKolamP) > 0.015 || (kp >= 1 && lastKolamP < 1)) {
          lastKolamP = kp;
          paintRoundKolamReveal(kolamCtx, kolamImg, kSize, kp);
          kolamTex.needsUpdate = true;
        }

        // S1: 0 -> 3.4s walk-in facing each other (1.16m apart)
        const walkP = easeOutCubic(t / 3.4);
        const walking = t > 0.05 && t < 3.4;
        const closeP = easeInOutCubic((t - 9.8) / 1.2);

        const brideX = t < 9.8 ? lerp(-2.1, -0.56, walkP) : lerp(-0.56, -0.34, closeP);
        const groomX = t < 9.8 ? lerp(2.1, 0.56, walkP) : lerp(0.56, 0.34, closeP);

        const stepSin = walking ? Math.sin(t * Math.PI * 4) : 0;
        const stepBob = walking ? Math.abs(Math.sin(t * Math.PI * 2)) * 0.025 : 0;
        const breath = Math.sin(realSec * 2.1) * 0.004;

        bride.group.position.set(brideX, stepBob, 0.04);
        bride.group.rotation.z = walking ? -0.028 + stepSin * 0.018 : Math.sin(realSec * 1.1) * 0.004;
        bride.group.scale.y = 1 + breath;
        bride.shadow.scale.set(walking ? 0.92 + Math.abs(stepSin) * 0.1 : 1, 1, 1);

        groom.group.position.set(groomX, walking ? Math.abs(Math.cos(t * Math.PI * 2)) * 0.028 : 0, 0.04);
        groom.group.rotation.z = walking ? 0.028 - stepSin * 0.018 : Math.sin(realSec * 1.0 + 1) * 0.004;
        groom.group.scale.y = 1 + breath;
        groom.shadow.scale.set(walking ? 0.92 + Math.abs(stepSin) * 0.1 : 1, 1, 1);

        // Pose weights (smooth crossfades between real painted 3/4 poses → front smile!)
        let bHold = 1, bLift = 0, bBow = 0, bFront = 0;
        let gHold = 1, gLift = 0, gBow = 0, gFront = 0;

        // S3: 5.0 -> 7.4s BRIDE garlands GROOM
        let s3Transfer = 0;
        let s3Open = 0;
        if (t >= 5.0 && t < 7.4) {
          const p = (t - 5.0) / 2.4;
          bLift = p < 0.35 ? easeOutCubic(p / 0.35) : p > 0.72 ? 1 - easeInOutCubic((p - 0.72) / 0.28) : 1;
          bHold = 1 - bLift;
          gBow = p > 0.22 && p < 0.88 ? Math.sin(((p - 0.22) / 0.66) * Math.PI) : 0;
          gHold = 1 - gBow;
          s3Open = p > 0.25 && p < 0.68 ? Math.sin(((p - 0.25) / 0.43) * Math.PI) : 0;
          s3Transfer = p < 0.42 ? 0 : easeInOutCubic(clamp01((p - 0.42) / 0.28));
          if (playAudio && p >= 0.6 && !bell1) {
            bell1 = true;
            sound.playBell?.();
          }
        } else if (t >= 7.4) {
          s3Transfer = 1;
        }

        // S4: 7.4 -> 9.8s GROOM garlands BRIDE
        let s4Transfer = 0;
        let s4Open = 0;
        if (t >= 7.4 && t < 9.8) {
          const p = (t - 7.4) / 2.4;
          gLift = p < 0.35 ? easeOutCubic(p / 0.35) : p > 0.72 ? 1 - easeInOutCubic((p - 0.72) / 0.28) : 1;
          gHold = 1 - gLift;
          bBow = p > 0.22 && p < 0.88 ? Math.sin(((p - 0.22) / 0.66) * Math.PI) : 0;
          bHold = 1 - bBow;
          s4Open = p > 0.25 && p < 0.68 ? Math.sin(((p - 0.25) / 0.43) * Math.PI) : 0;
          s4Transfer = p < 0.42 ? 0 : easeInOutCubic(clamp01((p - 0.42) / 0.28));
          if (playAudio && p >= 0.6 && !bell2) {
            bell2 = true;
            sound.playBell?.();
          }
        } else if (t >= 9.8) {
          s4Transfer = 1;
        }

        // S5: 9.8 -> 11.5s Smooth crossfade 3/4 view -> Front View smiling to camera
        if (t >= 9.8) {
          const fp = easeInOutCubic((t - 9.8) / 0.6);
          bFront = fp;
          gFront = fp;
          bHold = 1 - fp;
          gHold = 1 - fp;
          bLift = 0; bBow = 0; gLift = 0; gBow = 0;
          if (playAudio && !bell3) {
            bell3 = true;
            sound.playBell?.();
            sound.playPetals?.();
          }
        }

        setCharPose(bride, bHold, bLift, bBow, bFront);
        setCharPose(groom, gHold, gLift, gBow, gFront);

        // 3D Garland anchor computation (chest-height vertical U -> open ellipse -> shoulder V!)
        const breeze = Math.sin(realSec * 1.6);

        const bHandL = new THREE.Vector3(brideX + lerp(0.18, 0.24, bLift), lerp(0.95, 1.40, bLift), 0.14);
        const bHandR = new THREE.Vector3(brideX + lerp(0.32, 0.44, bLift), lerp(0.94, 1.44, bLift), 0.18);
        const gShL = new THREE.Vector3(groomX - 0.16, 1.42, 0.08);
        const gShR = new THREE.Vector3(groomX + 0.12, 1.42, 0.10);

        const g1L = new THREE.Vector3().lerpVectors(bHandL, gShL, s3Transfer);
        const g1R = new THREE.Vector3().lerpVectors(bHandR, gShR, s3Transfer);
        const g1Sag = lerp(lerp(0.46, 0.28, s3Open), 0.56, s3Transfer) + (s3Transfer > 0.7 && s3Transfer < 0.99 ? Math.sin(s3Transfer * Math.PI) * 0.04 : 0);
        sampleGarlandCurve(g1L, g1R, g1Sag, s3Open, 0.12, g1Pts, breeze);
        g1.update(g1Pts, 0.048, breeze * 0.045);

        const gHandL = new THREE.Vector3(groomX - lerp(0.38, 0.48, gLift), lerp(1.16, 1.46, gLift), 0.18);
        const gHandR = new THREE.Vector3(groomX - lerp(0.20, 0.24, gLift), lerp(1.14, 1.44, gLift), 0.14);
        const bShL = new THREE.Vector3(brideX - 0.12, 1.28, 0.10);
        const bShR = new THREE.Vector3(brideX + 0.16, 1.28, 0.08);

        const g2L = new THREE.Vector3().lerpVectors(gHandL, bShL, s4Transfer);
        const g2R = new THREE.Vector3().lerpVectors(gHandR, bShR, s4Transfer);
        const g2Sag = lerp(lerp(0.44, 0.26, s4Open), 0.52, s4Transfer) + (s4Transfer > 0.7 && s4Transfer < 0.99 ? Math.sin(s4Transfer * Math.PI) * 0.04 : 0);
        sampleGarlandCurve(g2L, g2R, g2Sag, s4Open, 0.12, g2Pts, -breeze);
        g2.update(g2Pts, 0.044, -breeze * 0.045);

        // Adjust garland Z slightly behind bowed head during S3/S4 descent for realistic layering
        g1.group.position.z = s3Transfer > 0.9 ? 0.06 : 0.02 + s3Open * 0.1;
        g2.group.position.z = s4Transfer > 0.9 ? 0.06 : 0.02 + s4Open * 0.1;

        // Cinematic Camera Moves & Over-The-Shoulder Framing (NO hard cuts!)
        // On narrow portrait phones (aspect < 0.65), step camera back slightly so both figures fit comfortably
        const portraitPad = camera.aspect < 0.65 ? 1.15 : camera.aspect < 0.9 ? 0.6 : 0;
        let cx = 0, cy = 1.26, cz = 4.6 + portraitPad;
        let lx = 0, ly = 1.0, lz = 0;

        if (t < 3.4) {
          cz = lerp(4.9 + portraitPad, 3.9 + portraitPad, easeOutCubic(t / 3.4));
          cy = lerp(1.36, 1.24, t / 3.4);
        } else if (t < 5.0) {
          const p = easeInOutCubic((t - 3.4) / 1.6);
          cz = lerp(3.9 + portraitPad, 3.25 + portraitPad * 0.85, p);
          cy = lerp(1.24, 1.28, p);
        } else if (t < 7.4) {
          // Over-the-shoulder push toward Groom while keeping both figures cleanly in frame!
          const p = easeInOutCubic(Math.min(1, (t - 5.0) / 1.1));
          cx = lerp(0, -0.22, p);
          cy = lerp(1.28, 1.32, p);
          cz = lerp(3.25 + portraitPad * 0.85, 3.15 + portraitPad * 0.92, p);
          lx = lerp(0, 0.14, p);
          ly = lerp(1.0, 1.14, p);
        } else if (t < 9.8) {
          // Smooth mirrored arc over Groom's shoulder toward Bride!
          const p = easeInOutCubic(Math.min(1, (t - 7.4) / 1.1));
          cx = lerp(-0.22, 0.22, p);
          cy = lerp(1.32, 1.30, p);
          cz = lerp(3.15 + portraitPad * 0.92, 3.15 + portraitPad * 0.92, p);
          lx = lerp(0.14, -0.14, p);
          ly = lerp(1.14, 1.10, p);
        } else {
          // Pull back to hero two-shot
          const p = easeInOutCubic(Math.min(1, (t - 9.8) / 1.2));
          cx = lerp(0.22, 0, p);
          cy = lerp(1.30, 1.24, p);
          cz = lerp(3.15 + portraitPad * 0.92, 3.75 + portraitPad * 0.9, p);
          lx = lerp(-0.14, 0, p);
          ly = lerp(1.10, 1.0, p);
        }

        camera.position.set(cx, cy, cz);
        camera.lookAt(lx, ly, lz);

        // Dynamically frame mandapam-dawn.jpg so the ENTIRE crimson silk canopy, mango leaves,
        // brass bells, garlands, carved pillars, banana trees, brass kalasams, Kaveri & Gopuram
        // are majestically visible around the couple on both mobile portrait and wide desktop!
        const dist = Math.max(2, camera.position.z - bgZ);
        const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * dist;
        const frustumH = halfH * 2;
        const frustumW = frustumH * camera.aspect;
        // Intersect camera forward ray with bgZ plane so mandapam tracks gentle pans cleanly
        const rayT = (bgZ - camera.position.z) / Math.min(-0.001, lz - camera.position.z);
        const lookAtBgX = camera.position.x + (lx - camera.position.x) * rayT;
        const lookAtBgY = camera.position.y + (ly - camera.position.y) * rayT;

        if (camera.aspect <= 0.78) {
          // Portrait mobile: contain-height slightly oversized so ZERO canopy/pillars are cropped off!
          const bh = frustumH * 1.03;
          const bw = bh * imgAspect;
          bgPlane.visible = true;
          bgPlane.scale.set(Math.max(bw, frustumW * 1.02), bh, 1);
          bgPlane.position.set(lookAtBgX * 0.65, lookAtBgY + bh * 0.01, bgZ);
          bgPlaneWide.visible = false;
          bgFillPlane.visible = false;
        } else {
          // Desktop / landscape: keep full-height archway framed center with feathered edges over darkened temple fill wings
          const bh = frustumH * 1.02;
          const bw = bh * imgAspect;
          bgPlane.visible = false;
          bgPlaneWide.visible = true;
          bgPlaneWide.scale.set(bw, bh, 1);
          bgPlaneWide.position.set(lookAtBgX * 0.4, lookAtBgY + bh * 0.01, bgZ);
          const fillW = Math.max(frustumW * 1.15, frustumH * 1.15 * imgAspect);
          const fillH = fillW / imgAspect;
          bgFillPlane.visible = true;
          bgFillPlane.scale.set(fillW, fillH, 1);
          bgFillPlane.position.set(lookAtBgX * 0.25, lookAtBgY, bgZ - 0.15);
        }

        // Soft drifting dust motes & volumetric glow pulse
        motes.position.y = Math.sin(realSec * 0.35) * 0.14;
        motes.rotation.y = realSec * 0.02;
        lampGlowL.material.opacity = 0.42 + Math.sin(realSec * 3.1) * 0.08;
        lampGlowR.material.opacity = 0.42 + Math.cos(realSec * 2.7) * 0.08;

        // S5 petal shower
        const showPetals = t >= 9.6;
        petals.forEach((p, idx) => {
          p.mesh.visible = showPetals;
          if (!showPetals) return;
          const lt = (t - 9.6 - p.delay + 12) % 3.6;
          p.mesh.position.set(p.bx + Math.sin(lt * 1.8 + idx) * 0.22, 2.9 - lt * p.speed, p.bz);
          p.mesh.rotation.set(lt * 1.5, lt * p.spin, lt * 0.8);
        });

        renderer.render(scene, camera);
      };

      onReady?.();

      if (debugTime !== null) {
        renderFrame(Number(debugTime), Number(debugTime), false);
        window.__VARMALA_READY = true;
        return () => window.removeEventListener('resize', onResize);
      }

      if (!started && !reducedMotion) {
        // Prewarm exactly one crisp frame behind the opaque Seal/Lamp/Curtains
        // so phones save battery & GPU stays 100% idle until curtains part!
        renderFrame(0.0, 1.0, false);
        window.__VARMALA_READY = true;
        return () => window.removeEventListener('resize', onResize);
      }

      if (reducedMotion) {
        renderFrame(10.6, 1.0, false);
        window.__VARMALA_READY = true;
        return () => window.removeEventListener('resize', onResize);
      }

      let sceneTime = 0;
      let prev = performance.now();
      const loop = (now) => {
        if (destroyed) return;
        const dt = Math.min((now - prev) / 1000, 0.05);
        prev = now;
        const inExchange = sceneTime >= 5.0 && sceneTime < 9.8;
        sceneTime += dt * (inExchange ? 0.82 : 1.0);
        renderFrame(Math.min(sceneTime, TOTAL_DURATION), now / 1000, true);
        if (sceneTime >= TOTAL_DURATION && !finishedCalled) {
          finishedCalled = true;
          onFinished?.();
        }
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
      window.__VARMALA_READY = true;

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', onResize);
      };
    }

    let cleanFn;
    boot()
      .then((fn) => { cleanFn = fn; })
      .catch((err) => {
        console.error('[ThreeVarmalaStage]', err);
        if (!destroyed) setLoadFailed(true);
      });

    return () => {
      destroyed = true;
      window.__VARMALA_READY = false;
      cancelAnimationFrame(rafId);
      cleanFn?.();
      if (renderer) {
        try {
          renderer.dispose();
        } catch {
          // ignore
        }
      }
    };
  }, [started, debugTime, reducedMotion]);

  if (loadFailed) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#1A0D10]">
        <img
          src="/couple/couple-final.jpg"
          alt={`${CONFIG.brideName} and ${CONFIG.groomName}`}
          className="max-h-[75vh] w-auto object-contain rounded-2xl shadow-2xl"
        />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={hostRef} className="w-full h-full" />
      {/* Subtle warm cinematic film vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(255,220,165,0) 48%, rgba(30,10,12,0.48) 100%)',
        }}
      />
    </div>
  );
}
