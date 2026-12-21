import React, { useEffect, useRef, useState } from 'react';
import {
  Application,
  Assets,
  BlurFilter,
  Container,
  Graphics,
  MeshRope,
  Point,
  Sprite,
} from 'pixi.js';
import { CONFIG } from '../../config.js';
import { generateSikkuKolam } from '../../utils/sikkuEngine.js';
import { sound } from '../../utils/sound.js';

/**
 * STAGE CONSTANTS (1080x1920 virtual stage scaled uniformly to any viewport)
 */
const STAGE_W = 1080;
const STAGE_H = 1920;
const GROUND_Y = 1505;
const KOLAM_CX = 540;
const KOLAM_CY = 1510;
const KOLAM_SCALE_Y = 0.36;

const BRIDE_HEIGHT = 640; // ~33.3% of stage height
const GROOM_HEIGHT = 720; // ~37.5% of stage height

const BRIDE_START_X = -210;
const BRIDE_MEET_X = 392;
const BRIDE_FINAL_X = 432;

const GROOM_START_X = 1290;
const GROOM_MEET_X = 688;
const GROOM_FINAL_X = 648;

const ROPE_POINTS = 16;
const TOTAL_DURATION = 11.2;

const easeOutCubic = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
const easeInOutCubic = (x) => {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const easeOutBack = (x) => {
  const t = Math.max(0, Math.min(1, x));
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;

/** Forward kinematics pose for 2-bone arm (rotation around Z: +θ swings down-vec LEFT, -θ swings RIGHT) */
function setArmFK(arm, shRot, elRot) {
  arm.shoulder.rotation = shRot;
  arm.elbow.rotation = elRot;
  const cosS = Math.cos(shRot);
  const sinS = Math.sin(shRot);
  const ecX = arm.sx + arm.uVecX * cosS - arm.uVecY * sinS;
  const ecY = arm.sy + arm.uVecX * sinS + arm.uVecY * cosS;
  const total = shRot + elRot;
  const cosT = Math.cos(total);
  const sinT = Math.sin(total);
  arm.wx = ecX + arm.lVecX * cosT - arm.lVecY * sinT;
  arm.wy = ecY + arm.lVecX * sinT + arm.lVecY * cosT;
}

/** Deterministic Verlet 16-point garland rope simulation */
class GarlandSim {
  constructor(n = ROPE_POINTS) {
    this.n = n;
    this.pts = Array.from({ length: n }, () => ({ x: 540, y: 1100, ox: 540, oy: 1100 }));
  }

  snapCatenary(lx, ly, rx, ry, sag = 110) {
    for (let i = 0; i < this.n; i++) {
      const t = i / (this.n - 1);
      const x = lerp(lx, rx, t);
      const y = lerp(ly, ry, t) + Math.sin(t * Math.PI) * sag;
      this.pts[i].x = x;
      this.pts[i].y = y;
      this.pts[i].ox = x;
      this.pts[i].oy = y;
    }
  }

  solve(lx, ly, rx, ry, segLen, breeze = 0, gravity = 0.65, iters = 6) {
    const p = this.pts;
    p[0].x = lx;
    p[0].y = ly;
    p[this.n - 1].x = rx;
    p[this.n - 1].y = ry;

    for (let i = 1; i < this.n - 1; i++) {
      const pt = p[i];
      const vx = (pt.x - pt.ox) * 0.86;
      const vy = (pt.y - pt.oy) * 0.86;
      pt.ox = pt.x;
      pt.oy = pt.y;
      pt.x += vx + breeze;
      pt.y += vy + gravity;
    }

    for (let it = 0; it < iters; it++) {
      p[0].x = lx;
      p[0].y = ly;
      p[this.n - 1].x = rx;
      p[this.n - 1].y = ry;
      for (let i = 0; i < this.n - 1; i++) {
        const a = p[i];
        const b = p[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const diff = (segLen - dist) / dist;
        if (i === 0) {
          b.x += dx * diff;
          b.y += dy * diff;
        } else if (i + 1 === this.n - 1) {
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
  }
}

/** Synthesize crisp gentle anklet jingle */
function playAnkletJingle() {
  try {
    const ctx = sound.ensureContext?.();
    if (!ctx) return;
    const now = ctx.currentTime;
    [2640, 3180].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.025);
      g.gain.setValueAtTime(0.0005, now + i * 0.025);
      g.gain.linearRampToValueAtTime(0.022, now + i * 0.025 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0002, now + i * 0.025 + 0.14);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + i * 0.025);
      osc.stop(now + i * 0.025 + 0.16);
    });
  } catch {
    // ignore
  }
}

/**
 * Articulated real-painted character rig using 2-bone hierarchical Sprite arms
 * (upper arm pivoted at shoulder -> forearm+hand pivoted at elbow with 18px overlap).
 * Zero MeshRope sideways distortion — razor-sharp anatomy, bangles, mehndi & cuffs!
 */
function buildCharacterRig(manifestEntry, textures, targetHeight) {
  const [fw, fh] = manifestEntry.fullSize;
  const s = targetHeight / fh;
  const root = new Container();

  const shadow = new Graphics();
  shadow.ellipse(0, 2, (fw * s) * 0.34, 17).fill({ color: 0x241008, alpha: 0.38 });
  root.addChild(shadow);

  const bodyPivot = new Container();
  root.addChild(bodyPivot);

  const placePart = (tex, box) => {
    const sp = new Sprite(tex);
    sp.position.set((box[0] - fw / 2) * s, (box[1] - fh) * s);
    sp.scale.set(s);
    return sp;
  };

  // Back-to-front Z-order: feet, hem, body, arms, head
  const feet = placePart(textures.feet, manifestEntry.parts.feet.box);
  const hem = placePart(textures.hem, manifestEntry.parts.hem.box);
  const hemRestX = hem.position.x;
  const body = placePart(textures.body, manifestEntry.parts.body.box);
  bodyPivot.addChild(feet, hem, body);

  // Two-bone hierarchical arm helper
  const makeSpriteArm = (uTex, uBox, lTex, lBox, shPx, elPx, wrPx) => {
    const sx = (shPx[0] - fw / 2) * s;
    const sy = (shPx[1] - fh) * s;
    const ex = (elPx[0] - fw / 2) * s;
    const ey = (elPx[1] - fh) * s;
    const wx = (wrPx[0] - fw / 2) * s;
    const wy = (wrPx[1] - fh) * s;
    const L1 = Math.hypot(ex - sx, ey - sy);
    const L2 = Math.hypot(wx - ex, wy - ey);
    const restUpperAngle = Math.atan2(ey - sy, ex - sx) - Math.PI / 2;
    const restLowerAngle = Math.atan2(wy - ey, wx - ex) - Math.PI / 2;

    const shoulder = new Container();
    shoulder.position.set(sx, sy);

    const upper = new Sprite(uTex);
    upper.position.set((uBox[0] - shPx[0]) * s, (uBox[1] - shPx[1]) * s);
    upper.scale.set(s);
    shoulder.addChild(upper);

    const elbow = new Container();
    elbow.position.set(ex - sx, ey - sy);
    const lower = new Sprite(lTex);
    lower.position.set((lBox[0] - elPx[0]) * s, (lBox[1] - elPx[1]) * s);
    lower.scale.set(s);
    elbow.addChild(lower);
    shoulder.addChild(elbow);

    bodyPivot.addChild(shoulder);
    return {
      shoulder,
      elbow,
      sx,
      sy,
      uVecX: ex - sx,
      uVecY: ey - sy,
      lVecX: wx - ex,
      lVecY: wy - ey,
      wx,
      wy,
    };
  };

  const a = manifestEntry.anchors;
  const p = manifestEntry.parts;
  const armLeft = makeSpriteArm(
    textures.armLeftUpper, p.armLeftUpper.box,
    textures.armLeftLower, p.armLeftLower.box,
    a.leftShoulder, a.leftElbow, a.leftWrist
  );
  const armRight = makeSpriteArm(
    textures.armRightUpper, p.armRightUpper.box,
    textures.armRightLower, p.armRightLower.box,
    a.rightShoulder, a.rightElbow, a.rightWrist
  );

  // Head + Neck pivot on top of shoulders
  const neckPx = a.neckPivot;
  const headPivot = new Container();
  headPivot.position.set((neckPx[0] - fw / 2) * s, (neckPx[1] - fh) * s);
  const headBox = p.head.box;

  const headOpen = new Sprite(textures.head);
  headOpen.position.set((headBox[0] - neckPx[0]) * s, (headBox[1] - neckPx[1]) * s);
  headOpen.scale.set(s);

  const headClosed = new Sprite(textures.headClosed);
  headClosed.position.set((headBox[0] - neckPx[0]) * s, (headBox[1] - neckPx[1]) * s);
  headClosed.scale.set(s);
  headClosed.visible = false;

  headPivot.addChild(headOpen, headClosed);
  bodyPivot.addChild(headPivot);

  return {
    root,
    shadow,
    bodyPivot,
    feet,
    hem,
    hemRestX,
    body,
    headPivot,
    headOpen,
    headClosed,
    armLeft,
    armRight,
    shoulderGarlandL: {
      x: (a.shoulderGarlandL[0] - fw / 2) * s,
      y: (a.shoulderGarlandL[1] - fh) * s,
    },
    shoulderGarlandR: {
      x: (a.shoulderGarlandR[0] - fw / 2) * s,
      y: (a.shoulderGarlandR[1] - fh) * s,
    },
    scale: s,
  };
}

export function PixiVarmalaStage({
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
    let app = null;

    async function boot() {
      const container = hostRef.current;
      if (!container) return;

      const manifestRes = await fetch('/opening/parts/manifest.json');
      if (!manifestRes.ok) throw new Error('Opening parts manifest missing');
      const manifest = await manifestRes.json();

      app = new Application();
      await app.init({
        width: container.clientWidth || 390,
        height: container.clientHeight || 844,
        background: 0x1a0c10,
        antialias: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
      });

      if (destroyed) {
        app.destroy(true);
        return;
      }
      container.innerHTML = '';
      container.appendChild(app.canvas);
      app.canvas.style.width = '100%';
      app.canvas.style.height = '100%';
      app.canvas.style.display = 'block';

      const base = '/opening/parts/';
      const loadTex = (f) => Assets.load(base + f);

      const loadChar = async (m) => {
        const [body, head, headClosed, armLeftUpper, armLeftLower, armRightUpper, armRightLower, hem, feet] =
          await Promise.all([
            loadTex(m.parts.body.file),
            loadTex(m.parts.head.file),
            loadTex(m.parts.headClosed.file),
            loadTex(m.parts.armLeftUpper.file),
            loadTex(m.parts.armLeftLower.file),
            loadTex(m.parts.armRightUpper.file),
            loadTex(m.parts.armRightLower.file),
            loadTex(m.parts.hem.file),
            loadTex(m.parts.feet.file),
          ]);
        return { body, head, headClosed, armLeftUpper, armLeftLower, armRightUpper, armRightLower, hem, feet };
      };

      const [sceneTex, garlandTex, tasselTex, brideTex, groomTex] = await Promise.all([
        loadTex('scene-mandapam.webp'),
        loadTex('garland-strip.webp'),
        loadTex('garland-tassel.webp'),
        loadChar(manifest.bride),
        loadChar(manifest.groom),
      ]);

      if (destroyed) return;

      // Full-bleed background layer outside cam mirror wrap (zero edge tiling at any viewport!)
      const bgLayer = new Container();
      const bgSprite = new Sprite(sceneTex);
      bgSprite.anchor.set(0.5, 0.5);
      const bgBlur = new BlurFilter({ strength: 0, quality: 2 });
      bgLayer.filters = [bgBlur];
      bgLayer.addChild(bgSprite);
      app.stage.addChild(bgLayer);

      // Virtual 1080x1920 foreground stage
      const stageRoot = new Container();
      app.stage.addChild(stageRoot);

      const cam = new Container();
      cam.pivot.set(STAGE_W / 2, STAGE_H * 0.62);
      cam.position.set(STAGE_W / 2, STAGE_H * 0.62);
      stageRoot.addChild(cam);

      // Tested rice-flour Sikku Kolam centred between & under their feet
      const kolamContainer = new Container();
      kolamContainer.position.set(KOLAM_CX, KOLAM_CY);
      kolamContainer.scale.set(1, KOLAM_SCALE_Y);
      const kolamData = generateSikkuKolam({
        seed: `${CONFIG.brideName}${CONFIG.groomName}Mandapam`,
        latticeType: 'diamond5',
        width: 480,
        height: 480,
        pad: 0.1,
      });
      const kolamG = new Graphics();
      kolamContainer.addChild(kolamG);
      cam.addChild(kolamContainer);

      const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      svgEl.setAttribute('d', kolamData.d);
      const totalLen = svgEl.getTotalLength();
      const kolamPts = [];
      const SAMPLES = 240;
      for (let i = 0; i <= SAMPLES; i++) {
        const pt = svgEl.getPointAtLength((i / SAMPLES) * totalLen);
        kolamPts.push({ x: pt.x - 240, y: pt.y - 240 });
      }

      const drawKolamProgress = (progress) => {
        kolamG.clear();
        const maxIdx = Math.max(1, Math.floor(clamp01(progress) * SAMPLES));
        kolamG.moveTo(kolamPts[0].x, kolamPts[0].y + 3);
        for (let i = 1; i <= maxIdx; i++) kolamG.lineTo(kolamPts[i].x, kolamPts[i].y + 3);
        kolamG.stroke({ width: 9, color: 0x3a1c12, alpha: 0.25, cap: 'round', join: 'round' });

        kolamG.moveTo(kolamPts[0].x, kolamPts[0].y);
        for (let i = 1; i <= maxIdx; i++) kolamG.lineTo(kolamPts[i].x, kolamPts[i].y);
        kolamG.stroke({ width: 6.5, color: 0xfff8eb, alpha: 0.94, cap: 'round', join: 'round' });

        if (progress > 0.15) {
          const da = clamp01((progress - 0.15) / 0.4) * 0.95;
          for (const [dx, dy] of kolamData.dots) {
            kolamG.circle(dx - 240, dy - 240, 5.2).fill({ color: 0xfff8eb, alpha: da });
          }
        }
      };

      // Characters
      const bride = buildCharacterRig(manifest.bride, brideTex, BRIDE_HEIGHT);
      const groom = buildCharacterRig(manifest.groom, groomTex, GROOM_HEIGHT);
      bride.root.position.set(BRIDE_START_X, GROUND_Y);
      groom.root.position.set(GROOM_START_X, GROUND_Y);

      // Verlet Flower Garlands (slim horizontal garland-strip.webp -> clean graceful V drape!)
      const g1Sim = new GarlandSim(ROPE_POINTS);
      const g2Sim = new GarlandSim(ROPE_POINTS);

      const makeGarlandVisual = () => {
        const frontPts = Array.from({ length: ROPE_POINTS }, () => new Point(0, 0));
        const frontRope = new MeshRope({ texture: garlandTex, points: frontPts, textureScale: 0 });
        const tassel = new Sprite(tasselTex);
        tassel.anchor.set(0.5, 0.08);
        tassel.scale.set(0.32);
        return { frontRope, frontPts, tassel };
      };
      const g1Vis = makeGarlandVisual();
      const g2Vis = makeGarlandVisual();

      const charLayer = new Container();
      const garlandLayer = new Container();
      const dustLayer = new Container();
      const petalLayer = new Container();
      charLayer.addChild(bride.root, groom.root);
      garlandLayer.addChild(g1Vis.frontRope, g1Vis.tassel, g2Vis.frontRope, g2Vis.tassel);
      cam.addChild(charLayer, garlandLayer, dustLayer, petalLayer);

      // Subtle warm sunlit golden dust motes drifting across the dawn mandapam
      const motes = Array.from({ length: 18 }, (_, i) => {
        const g = new Graphics();
        g.circle(0, 0, i % 3 === 0 ? 4.5 : 2.8).fill({ color: 0xffe8b2, alpha: 0.42 });
        dustLayer.addChild(g);
        return {
          g,
          x: (i * 67 + 45) % STAGE_W,
          y: 260 + ((i * 89) % 1200),
          spd: 12 + (i % 4) * 7,
          phase: i * 1.1,
        };
      });

      const petals = Array.from({ length: 28 }, (_, i) => {
        const g = new Graphics();
        const col = i % 3 === 0 ? 0xfffdf6 : i % 3 === 1 ? 0xf29cb4 : 0xf4c95d;
        g.ellipse(0, 0, i % 2 === 0 ? 11 : 8, 6).fill({ color: col, alpha: 0.92 });
        petalLayer.addChild(g);
        return {
          g,
          bx: (i * 43 + 40) % STAGE_W,
          speed: 140 + (i % 5) * 45,
          delay: (i % 8) * 0.18,
          drift: (i % 2 === 0 ? 1 : -1) * (35 + (i % 4) * 18),
        };
      });

      const fitStage = () => {
        if (!container || !app) return;
        const w = container.clientWidth || 390;
        const h = container.clientHeight || 844;
        app.renderer.resize(w, h);

        // Background covers full screen cleanly with zero mirrored seams & anchored ground line
        const bgScale = Math.max(w / 1080, h / 1920) * 1.12;
        bgSprite.anchor.set(0.5, w > h ? 0.68 : 0.5);
        bgSprite.scale.set(bgScale);
        bgSprite.position.set(w / 2, w > h ? h * 0.72 : h / 2);

        // Foreground virtual stage fits cleanly keeping full bodies & kolam visible
        const scale = Math.min(w / STAGE_W, h / STAGE_H);
        const safeScale = Math.max(scale, (h / STAGE_H) * 0.96);
        stageRoot.scale.set(safeScale);
        stageRoot.position.set((w - STAGE_W * safeScale) / 2, (h - STAGE_H * safeScale) / 2);
      };
      fitStage();
      window.addEventListener('resize', fitStage);

      let lastStepIdx = -1;
      let bell1Played = false;
      let bell2Played = false;
      let bell3Played = false;
      let finishedCalled = false;

      const renderFrame = (t, realNowSec, playAudio = false) => {
        drawKolamProgress(clamp01(t / 1.35));

        const walkP = easeOutCubic(t / 3.4);
        const walking = t > 0.05 && t < 3.4;
        const closeP = easeInOutCubic((t - 8.8) / 1.4);

        const brideX = t < 8.8 ? lerp(BRIDE_START_X, BRIDE_MEET_X, walkP) : lerp(BRIDE_MEET_X, BRIDE_FINAL_X, closeP);
        const groomX = t < 8.8 ? lerp(GROOM_START_X, GROOM_MEET_X, walkP) : lerp(GROOM_MEET_X, GROOM_FINAL_X, closeP);

        const stepFreq = 2.0 * Math.PI * 2.0;
        const stepSin = walking ? Math.sin(t * stepFreq) : 0;
        const stepAbs = walking ? Math.abs(Math.sin(t * stepFreq * 0.5)) : 0;

        if (playAudio && walking) {
          const idx = Math.floor(t * 2.0);
          if (idx !== lastStepIdx) {
            lastStepIdx = idx;
            playAnkletJingle();
          }
        }

        const breath = Math.sin(realNowSec * (Math.PI * 2 / 3.0)) * 0.004;

        bride.root.position.set(brideX, GROUND_Y);
        bride.bodyPivot.position.y = walking ? -stepAbs * 7.5 : 0;
        bride.bodyPivot.rotation = walking ? 0.036 + stepSin * 0.022 : Math.sin(realNowSec * 1.1) * 0.004;
        bride.body.scale.y = bride.scale * (1 + breath);
        bride.hem.position.x = bride.hemRestX + (walking ? -stepSin * 3.0 : Math.sin(realNowSec * 1.4) * 1.1);
        bride.shadow.scale.set(walking ? 0.92 + stepAbs * 0.12 : 1, 1);

        groom.root.position.set(groomX, GROUND_Y);
        groom.bodyPivot.position.y = walking ? -Math.abs(Math.cos(t * stepFreq * 0.5)) * 8.0 : 0;
        groom.bodyPivot.rotation = walking ? -0.036 - stepSin * 0.022 : Math.sin(realNowSec * 1.0 + 1) * 0.004;
        groom.body.scale.y = groom.scale * (1 + breath);
        groom.hem.position.x = groom.hemRestX + (walking ? stepSin * 3.0 : Math.sin(realNowSec * 1.3 + 1) * 1.1);
        groom.shadow.scale.set(walking ? 0.92 + stepAbs * 0.12 : 1, 1);

        // 4.0 -> 6.4 : BRIDE GARLANDS GROOM
        let brideLift = 0;
        let groomBow = 0;
        let g1Transfer = 0;
        if (t >= 4.0 && t < 6.4) {
          const p = (t - 4.0) / 2.4;
          if (p < 0.12) brideLift = -0.10 * easeInOutCubic(p / 0.12);
          else if (p < 0.48) brideLift = easeOutCubic((p - 0.12) / 0.36);
          else if (p < 0.72) brideLift = 1.0 - 0.12 * easeInOutCubic((p - 0.48) / 0.24);
          else brideLift = 0.88 * (1 - easeOutBack((p - 0.72) / 0.28));
          groomBow = p > 0.26 && p < 0.82 ? Math.sin(((p - 0.26) / 0.56) * Math.PI) * 0.17 : 0;
          g1Transfer = p < 0.45 ? 0 : easeInOutCubic(clamp01((p - 0.45) / 0.24));
        } else if (t >= 6.4) {
          g1Transfer = 1;
        }
        if (playAudio && t >= 5.55 && !bell1Played) {
          bell1Played = true;
          sound.playBell?.();
        }

        // 6.4 -> 8.8 : GROOM GARLANDS BRIDE
        let groomLift = 0;
        let brideBow = 0;
        let g2Transfer = 0;
        if (t >= 6.4 && t < 8.8) {
          const p = (t - 6.4) / 2.4;
          if (p < 0.12) groomLift = -0.10 * easeInOutCubic(p / 0.12);
          else if (p < 0.48) groomLift = easeOutCubic((p - 0.12) / 0.36);
          else if (p < 0.72) groomLift = 1.0 - 0.12 * easeInOutCubic((p - 0.48) / 0.24);
          else groomLift = 0.88 * (1 - easeOutBack((p - 0.72) / 0.28));
          brideBow = p > 0.26 && p < 0.82 ? Math.sin(((p - 0.26) / 0.56) * Math.PI) * 0.17 : 0;
          g2Transfer = p < 0.45 ? 0 : easeInOutCubic(clamp01((p - 0.45) / 0.24));
        } else if (t >= 8.8) {
          g2Transfer = 1;
        }
        if (playAudio && t >= 7.95 && !bell2Played) {
          bell2Played = true;
          sound.playBell?.();
        }

        // Natural blinks & bow closed eyes
        const brideBlink = Math.sin(realNowSec * 1.67) > 0.985 || brideBow > 0.06;
        const groomBlink = Math.sin(realNowSec * 1.43 + 2.1) > 0.985 || groomBow > 0.06;
        bride.headOpen.visible = !brideBlink;
        bride.headClosed.visible = brideBlink;
        groom.headOpen.visible = !groomBlink;
        groom.headClosed.visible = groomBlink;
        bride.headPivot.rotation = brideBow + Math.sin(realNowSec * 0.9) * 0.01;
        groom.headPivot.rotation = -groomBow + Math.sin(realNowSec * 0.85 + 1.4) * 0.01;

        // Anatomically grounded FK arm choreography (ZERO broken elbows, ZERO shoulder gaps!)
        // +θ swings downward arm LEFT (-X), -θ swings RIGHT (+X)
        const carrySh = 0.06;
        const carryEl = 0.36;

        // Place active giver cleanly in front so reaching arm passes naturally in front of partner
        if (t >= 4.0 && t < 6.4) {
          charLayer.setChildIndex(bride.root, 1);
          charLayer.setChildIndex(groom.root, 0);
        } else {
          charLayer.setChildIndex(groom.root, 1);
          charLayer.setChildIndex(bride.root, 0);
        }

        // Bride arms: carry gently -> lift symmetrically RIGHT toward Groom -> relax cleanly straight down
        if (t < 4.0) {
          setArmFK(bride.armLeft, carrySh, -carryEl);
          setArmFK(bride.armRight, -carrySh, carryEl);
        } else if (t < 6.4) {
          setArmFK(
            bride.armLeft,
            lerp(carrySh, -0.26, brideLift),
            lerp(-carryEl, -0.50, brideLift)
          );
          setArmFK(
            bride.armRight,
            lerp(-carrySh, -0.84, brideLift),
            lerp(carryEl, -0.28, brideLift)
          );
        } else {
          const restP = easeInOutCubic(clamp01((t - 6.4) / 0.75));
          setArmFK(bride.armLeft, lerp(carrySh, 0, restP), lerp(-carryEl, 0, restP));
          setArmFK(bride.armRight, lerp(-carrySh, 0, restP), lerp(carryEl, 0, restP));
        }

        // Groom arms: carry gently -> lift symmetrically LEFT toward Bride -> relax cleanly straight down
        if (t < 6.4) {
          setArmFK(groom.armLeft, carrySh, -carryEl);
          setArmFK(groom.armRight, -carrySh, carryEl);
        } else if (t < 8.8) {
          setArmFK(
            groom.armLeft,
            lerp(carrySh, 0.84, groomLift),
            lerp(-carryEl, 0.28, groomLift)
          );
          setArmFK(
            groom.armRight,
            lerp(-carrySh, 0.26, groomLift),
            lerp(carryEl, 0.50, groomLift)
          );
        } else {
          const restP = easeInOutCubic(clamp01((t - 8.8) / 0.75));
          setArmFK(groom.armLeft, lerp(carrySh, 0, restP), lerp(-carryEl, 0, restP));
          setArmFK(groom.armRight, lerp(-carrySh, 0, restP), lerp(carryEl, 0, restP));
        }

        // Exact world hand positions + smooth interpolation onto receiver collarbones (zero pops!)
        const bHandL = { x: brideX + bride.armLeft.wx, y: GROUND_Y + bride.bodyPivot.position.y + bride.armLeft.wy };
        const bHandR = { x: brideX + bride.armRight.wx, y: GROUND_Y + bride.bodyPivot.position.y + bride.armRight.wy };
        const gHandL = { x: groomX + groom.armLeft.wx, y: GROUND_Y + groom.bodyPivot.position.y + groom.armLeft.wy };
        const gHandR = { x: groomX + groom.armRight.wx, y: GROUND_Y + groom.bodyPivot.position.y + groom.armRight.wy };

        const gShL = { x: groomX + groom.shoulderGarlandL.x, y: GROUND_Y + groom.bodyPivot.position.y + groom.shoulderGarlandL.y };
        const gShR = { x: groomX + groom.shoulderGarlandR.x, y: GROUND_Y + groom.bodyPivot.position.y + groom.shoulderGarlandR.y };
        const bShL = { x: brideX + bride.shoulderGarlandL.x, y: GROUND_Y + bride.bodyPivot.position.y + bride.shoulderGarlandL.y };
        const bShR = { x: brideX + bride.shoulderGarlandR.x, y: GROUND_Y + bride.bodyPivot.position.y + bride.shoulderGarlandR.y };

        const g1L = { x: lerp(bHandL.x, gShL.x, g1Transfer), y: lerp(bHandL.y, gShL.y, g1Transfer) };
        const g1R = { x: lerp(bHandR.x, gShR.x, g1Transfer), y: lerp(bHandR.y, gShR.y, g1Transfer) };
        const g2L = { x: lerp(gHandL.x, bShL.x, g2Transfer), y: lerp(gHandL.y, bShL.y, g2Transfer) };
        const g2R = { x: lerp(gHandR.x, bShR.x, g2Transfer), y: lerp(gHandR.y, bShR.y, g2Transfer) };

        const g1Sag = lerp(74, 166, g1Transfer);
        const g2Sag = lerp(72, 156, g2Transfer);

        const breeze = Math.sin(realNowSec * 1.4) * 0.18;
        if (debugTime !== null || t < 0.08) {
          g1Sim.snapCatenary(g1L.x, g1L.y, g1R.x, g1R.y, g1Sag);
          g2Sim.snapCatenary(g2L.x, g2L.y, g2R.x, g2R.y, g2Sag);
        } else {
          g1Sim.solve(g1L.x, g1L.y, g1R.x, g1R.y, lerp(16, 28, g1Transfer), breeze, 0.72, 6);
          g2Sim.solve(g2L.x, g2L.y, g2R.x, g2R.y, lerp(16, 26, g2Transfer), -breeze * 0.85, 0.72, 6);
        }

        const applyGarlandVisual = (sim, vis) => {
          const mid = Math.floor(ROPE_POINTS / 2);
          for (let i = 0; i < ROPE_POINTS; i++) {
            vis.frontPts[i].set(sim.pts[i].x, sim.pts[i].y);
          }
          const lowest = sim.pts[mid];
          vis.tassel.position.set(lowest.x, lowest.y + 8);
          vis.tassel.rotation = Math.sin(realNowSec * 1.8) * 0.05;
        };
        applyGarlandVisual(g1Sim, g1Vis);
        applyGarlandVisual(g2Sim, g2Vis);

        // Animate drifting golden dust motes
        motes.forEach((m, i) => {
          m.g.x = m.x + Math.sin(realNowSec * 0.7 + m.phase) * 26;
          m.g.y = ((m.y - realNowSec * m.spd) % 1300 + 1300) % 1300 + 160;
          m.g.alpha = 0.22 + 0.26 * (0.5 + 0.5 * Math.sin(realNowSec * 1.5 + i));
        });

        let zoom = 1.0;
        let blur = 0;
        if (t >= 3.8 && t < 8.8) {
          const p = Math.min(1, (t - 3.8) / 0.8);
          zoom = 1 + 0.16 * easeInOutCubic(p);
          blur = 3.8 * easeInOutCubic(p);
        } else if (t >= 8.8) {
          const p = clamp01((t - 8.8) / 1.3);
          zoom = 1.16 - 0.16 * easeInOutCubic(p);
          blur = 3.8 * (1 - easeInOutCubic(p));
        } else {
          zoom = 1.0 + 0.03 * walkP;
        }
        cam.scale.set(zoom);
        bgBlur.strength = blur;

        if (playAudio && t >= 8.8 && !bell3Played) {
          bell3Played = true;
          sound.playBell?.();
          sound.playPetals?.();
        }
        const petalActive = t >= 8.75;
        petalLayer.visible = petalActive;
        if (petalActive) {
          const pt = t - 8.75;
          petals.forEach((p, i) => {
            const localT = (pt - p.delay + 12) % 4.6;
            p.g.x = p.bx + Math.sin(localT * 1.8 + i) * p.drift;
            p.g.y = -40 + localT * (p.speed * 2.4);
            p.g.rotation = localT * 2.2 + i;
            p.g.alpha = localT < 0.2 ? localT / 0.2 : localT > 3.8 ? Math.max(0, (4.6 - localT) / 0.8) : 0.92;
          });
        }
      };

      onReady?.();

      if (debugTime !== null) {
        renderFrame(Number(debugTime), Number(debugTime), false);
        app.renderer.render(app.stage);
        window.__VARMALA_READY = true;
        return () => window.removeEventListener('resize', fitStage);
      }

      if (reducedMotion || !started) {
        renderFrame(reducedMotion ? 10.5 : 0.0, 1.0, false);
        const onTick = () => {
          renderFrame(reducedMotion ? 10.5 : 0.0, performance.now() / 1000, false);
        };
        app.ticker.add(onTick);
        window.__VARMALA_READY = true;
        return () => {
          app.ticker.remove(onTick);
          window.removeEventListener('resize', fitStage);
        };
      }

      let sceneTime = 0;
      const onTick = () => {
        const dtSec = Math.min(app.ticker.deltaMS / 1000, 0.05);
        const inExchange = sceneTime >= 4.0 && sceneTime < 8.8;
        sceneTime += dtSec * (inExchange ? 0.72 : 1.0);
        renderFrame(Math.min(sceneTime, TOTAL_DURATION), performance.now() / 1000, true);
        if (sceneTime >= TOTAL_DURATION && !finishedCalled) {
          finishedCalled = true;
          onFinished?.();
        }
      };
      app.ticker.add(onTick);
      window.__VARMALA_READY = true;

      return () => {
        app.ticker.remove(onTick);
        window.removeEventListener('resize', fitStage);
      };
    }

    let cleanupInner;
    boot()
      .then((fn) => {
        cleanupInner = fn;
      })
      .catch((err) => {
        console.error('[PixiVarmalaStage]', err);
        if (!destroyed) setLoadFailed(true);
      });

    return () => {
      destroyed = true;
      window.__VARMALA_READY = false;
      cleanupInner?.();
      if (app) {
        try {
          app.destroy(true, { children: true });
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

  return <div ref={hostRef} className="w-full h-full" />;
}
