import { CONFIG } from '../config.js';
import { ensureLanguageFontLoaded } from '../i18n/index.jsx';
import { fetchPhotosBase64 } from './api.js';

export const ALBUM_PALETTES = [
  { id: 'maroon', name: 'Kanjeevaram Maroon', primary: '#7A1833', deep: '#4A0A1C', gold: '#DFB645', soft: '#FBF3E4', ink: '#3B0C19', sub: '#764A32' },
  { id: 'emerald', name: 'Peacock Emerald', primary: '#0F6169', deep: '#08363B', gold: '#E5C158', soft: '#F2FAF8', ink: '#0A3338', sub: '#3E6265' },
  { id: 'gold', name: 'Mysore Sandal Gold', primary: '#8C5C0C', deep: '#4E3206', gold: '#EBC864', soft: '#FCF7E8', ink: '#3B2506', sub: '#72552B' },
  { id: 'rose', name: 'Madurai Rose Silk', primary: '#8E2D57', deep: '#4F162F', gold: '#EAC2A8', soft: '#FFF6F8', ink: '#461329', sub: '#744256' },
  { id: 'indigo', name: 'Srirangam Twilight', primary: '#203A75', deep: '#101F42', gold: '#EED06E', soft: '#F4F7FC', ink: '#122147', sub: '#46567A' },
  { id: 'ivory', name: 'Royal Ivory Pearl', primary: '#6E5835', deep: '#3E301B', gold: '#C99F3D', soft: '#FDFBF6', ink: '#2F2516', sub: '#756750' },
];

export const ALBUM_TEMPLATES = [
  {
    id: 'heirloom',
    label: 'Kanjeevaram Heirloom',
    desc: 'Woven crimson raw silk & antique gold zari rekku temple borders',
    coverImg: '/album/cover-kanjeevaram.jpg',
    bg: '#FAF3E4',
    coverColor: '#4E0A1D',
    coverInk: '#FFE8A3',
    ink: '#3D0D1A',
    subInk: '#7A4F2B',
    accent: '#D4AF37',
    border: '#7A1833',
    badge: 'Real Silk Zari',
    isDarkCover: true,
  },
  {
    id: 'gopuram',
    label: 'Srirangam Gopuram',
    desc: 'Carved sandstone Yali archway, lit brass lamps & dawn light rays',
    coverImg: '/album/cover-gopuram.jpg',
    bg: '#F8F0E0',
    coverColor: '#5C3218',
    coverInk: '#FFE8A3',
    ink: '#3E2212',
    subInk: '#8A5630',
    accent: '#C9952E',
    border: '#8E5A1E',
    badge: 'Temple Arch',
    isDarkCover: false,
  },
  {
    id: 'mallipoo',
    label: 'Madurai Mallipoo',
    desc: 'Fresh jasmine garland & rosebud frame on handmade cotton paper',
    coverImg: '/thamboolam/frame-mallipoo.jpg',
    bg: '#F7F3EA',
    coverColor: '#F3EDE0',
    coverInk: '#174236',
    ink: '#174236',
    subInk: '#6A4E3C',
    accent: '#C79F38',
    border: '#2F6855',
    badge: 'Real Floral',
    isDarkCover: false,
  },
  {
    id: 'editorial',
    label: 'Royal Ivory Editorial',
    desc: 'Hardcover cream cotton rag book with embossed lotus gold filigree',
    coverImg: '/album/cover-editorial.jpg',
    bg: '#FDFBF6',
    coverColor: '#F4EFE4',
    coverInk: '#3B2814',
    ink: '#2A1D11',
    subInk: '#7A6852',
    accent: '#C29D48',
    border: '#D5C39A',
    badge: 'Embossed Book',
    isDarkCover: false,
  },
  {
    id: 'polaroid',
    label: 'Linen Polaroid Story',
    desc: 'Sunlit oatmeal linen, instant matted prints & antique gold washi tape',
    coverImg: '/album/cover-linen.jpg',
    bg: '#F3EBDE',
    coverColor: '#E5DAC8',
    coverInk: '#3B2318',
    ink: '#3B2318',
    subInk: '#7B5440',
    accent: '#C9953B',
    border: '#8E6240',
    badge: 'Linen Story',
    isDarkCover: false,
  },
];

function resolvePalette(templateId, paletteId) {
  const tpl = ALBUM_TEMPLATES.find((t) => t.id === templateId) || ALBUM_TEMPLATES[0];
  const pal = ALBUM_PALETTES.find((p) => p.id === paletteId);
  if (!pal) return { ...tpl, paletteName: 'Classic', tintHex: tpl.border };
  // Blend user's chosen accent colour harmoniously while preserving each theme's authentic paper feel!
  return {
    ...tpl,
    paletteName: pal.name,
    accent: pal.gold,
    border: pal.primary,
    tintHex: pal.primary,
    bg: tpl.id === 'editorial' ? '#FDFBF6' : tpl.bg,
    ink: tpl.id === 'gopuram' ? '#3E2212' : pal.ink,
    subInk: tpl.id === 'gopuram' ? '#8A5630' : pal.sub,
    coverColor: pal.deep,
  };
}

async function loadImageSafe(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawPaperGrain(ctx, w, h, alpha = 0.028) {
  ctx.save();
  ctx.fillStyle = `rgba(92, 64, 38, ${alpha})`;
  for (let i = 0; i < 900; i++) {
    const x = (i * 197.3) % w;
    const y = (i * 353.7) % h;
    ctx.fillRect(x, y, 1.8, 1.8);
  }
  ctx.restore();
}

function drawOrnateCorner(ctx, x, y, sx, sy, color, size = 36) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.quadraticCurveTo(0, 0, size, 0);
  ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(8, size * 0.78);
  ctx.quadraticCurveTo(8, 8, size * 0.78, 8);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(18, 5);
  ctx.lineTo(14, 10);
  ctx.lineTo(10, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRekkuStrip(ctx, x, y, length, horizontal, color, step = 18, height = 9) {
  ctx.save();
  ctx.fillStyle = color;
  const count = Math.floor(length / step);
  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    if (horizontal) {
      const px = x + i * step;
      ctx.moveTo(px, y);
      ctx.lineTo(px + step / 2, y + height);
      ctx.lineTo(px + step, y);
    } else {
      const py = y + i * step;
      ctx.moveTo(x, py);
      ctx.lineTo(x + height, py + step / 2);
      ctx.lineTo(x, py + step);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawInteriorThemeBorder(ctx, w, h, tpl) {
  ctx.save();
  const gold = tpl.accent;
  const edge = tpl.border;

  if (tpl.id === 'heirloom') {
    // Authentic woven Kanjeevaram double border + rekku temple triangles!
    ctx.strokeStyle = edge;
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    ctx.strokeRect(38, 38, w - 76, h - 76);
    ctx.globalAlpha = 0.42;
    drawRekkuStrip(ctx, 42, 40, w - 84, true, edge, 20, 8);
    drawRekkuStrip(ctx, 42, h - 40, w - 84, true, edge, 20, -8);
    ctx.globalAlpha = 1;
    drawOrnateCorner(ctx, 38, 38, 1, 1, gold, 42);
    drawOrnateCorner(ctx, w - 38, 38, -1, 1, gold, 42);
    drawOrnateCorner(ctx, 38, h - 38, 1, -1, gold, 42);
    drawOrnateCorner(ctx, w - 38, h - 38, -1, -1, gold, 42);
  } else if (tpl.id === 'gopuram') {
    // Carved Srirangam sandstone pilaster border + diamond gopuram crests
    ctx.strokeStyle = '#9C6B30';
    ctx.lineWidth = 5;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, w - 84, h - 84);
    ctx.fillStyle = '#9C6B30';
    [[w / 2, 28, 1], [w / 2, h - 28, -1]].forEach(([cx, cy, dir]) => {
      ctx.beginPath();
      ctx.moveTo(cx - 42, cy);
      ctx.lineTo(cx, cy + dir * 20);
      ctx.lineTo(cx + 42, cy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.arc(cx, cy + dir * 7, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9C6B30';
    });
    drawOrnateCorner(ctx, 42, 42, 1, 1, '#9C6B30', 34);
    drawOrnateCorner(ctx, w - 42, 42, -1, 1, '#9C6B30', 34);
    drawOrnateCorner(ctx, 42, h - 42, 1, -1, '#9C6B30', 34);
    drawOrnateCorner(ctx, w - 42, h - 42, -1, -1, '#9C6B30', 34);
  } else if (tpl.id === 'mallipoo') {
    // Cotton rag gold rule + delicate fresh jasmine corner rosettes
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.6;
    ctx.strokeRect(36, 36, w - 72, h - 72);
    ctx.strokeStyle = `${edge}44`;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(48, 48, w - 96, h - 96);
    [[54, 54], [w - 54, 54], [54, h - 54], [w - 54, h - 54]].forEach(([cx, cy]) => {
      ctx.fillStyle = '#3B6E4A';
      ctx.beginPath();
      ctx.ellipse(cx - 12, cy + 4, 11, 4.5, -0.5, 0, Math.PI * 2);
      ctx.ellipse(cx + 12, cy - 4, 11, 4.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.fillStyle = '#FFFDF8';
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, 6, 3.8, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#E89EB2';
      ctx.beginPath();
      ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (tpl.id === 'editorial') {
    // Architectural double hairline gold museum border
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, w - 72, h - 72);
    ctx.strokeStyle = `${gold}66`;
    ctx.lineWidth = 1;
    ctx.strokeRect(48, 48, w - 96, h - 96);
    drawOrnateCorner(ctx, 36, 36, 1, 1, gold, 26);
    drawOrnateCorner(ctx, w - 36, 36, -1, 1, gold, 26);
    drawOrnateCorner(ctx, 36, h - 36, 1, -1, gold, 26);
    drawOrnateCorner(ctx, w - 36, h - 36, -1, -1, gold, 26);
  } else {
    // Linen scrapbook stitched thread border
    ctx.strokeStyle = 'rgba(138, 96, 62, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.strokeRect(34, 34, w - 68, h - 68);
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawCoverImage(ctx, img, x, y, boxW, boxH, mode = 'rect') {
  ctx.save();
  ctx.beginPath();
  if (mode === 'arch') {
    const r = Math.min(boxW / 2, boxH * 0.46);
    ctx.moveTo(x, y + boxH);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x + boxW / 2, y - r * 0.42, x + boxW, y + r);
    ctx.lineTo(x + boxW, y + boxH);
    ctx.closePath();
  } else if (mode === 'rounded') {
    ctx.roundRect(x, y, boxW, boxH, 20);
  } else {
    ctx.rect(x, y, boxW, boxH);
  }
  ctx.clip();

  if (img) {
    const ir = img.width / img.height;
    const br = boxW / boxH;
    let dw = boxW;
    let dh = boxH;
    let dx = x;
    let dy = y;
    if (ir > br) {
      dw = boxH * ir;
      dx = x - (dw - boxW) / 2;
    } else {
      dh = boxW / ir;
      dy = y - (dh - boxH) * 0.18;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = '#E6DAC6';
    ctx.fillRect(x, y, boxW, boxH);
  }
  ctx.restore();
}

function drawWashiTape(ctx, x, y, w, h, rot = -0.14) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  g.addColorStop(0, 'rgba(228,192,102,0.72)');
  g.addColorStop(0.5, 'rgba(252,238,194,0.9)');
  g.addColorStop(1, 'rgba(218,176,82,0.72)');
  ctx.fillStyle = g;
  ctx.shadowColor = 'rgba(0,0,0,0.14)';
  ctx.shadowBlur = 6;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

function drawPageFooter(ctx, w, h, tpl, pageNum, isDark = false) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = isDark ? 'rgba(252,233,168,0.78)' : tpl.subInk;
  ctx.font = '600 17px "Inter", sans-serif';
  const folio = `${String(pageNum).padStart(2, '0')}  ·  ${CONFIG.brideName.toUpperCase()} & ${CONFIG.groomName.toUpperCase()}  ·  KALYANA VAIBHOGAM`;
  ctx.fillText(folio, w / 2, h - 56);
  ctx.restore();
}

function drawFramedPhotoSlot(ctx, img, caption, bx, by, boxW, boxH, tpl, rot = 0, smallCaption = false) {
  ctx.save();
  const isPolaroid = tpl.id === 'polaroid';
  const isArch = tpl.id === 'gopuram' && boxH >= boxW * 0.85;

  if (rot !== 0) {
    ctx.translate(bx + boxW / 2, by + boxH / 2);
    ctx.rotate(rot);
    bx = -boxW / 2;
    by = -boxH / 2;
  }

  // Luxury shadow matte behind print
  ctx.shadowColor = isPolaroid ? 'rgba(42,24,12,0.2)' : 'rgba(42,20,10,0.13)';
  ctx.shadowBlur = isPolaroid ? 22 : 18;
  ctx.shadowOffsetY = isPolaroid ? 8 : 5;
  ctx.fillStyle = '#FFFFFF';
  const mat = isPolaroid ? 16 : 12;
  const botExtra = caption ? (smallCaption ? 46 : 62) : mat;
  if (isArch) {
    const r = Math.min(boxW / 2, boxH * 0.46) + 8;
    ctx.beginPath();
    ctx.moveTo(bx - 8, by + boxH + 8);
    ctx.lineTo(bx - 8, by + r);
    ctx.quadraticCurveTo(bx + boxW / 2, by - r * 0.42 - 8, bx + boxW + 8, by + r);
    ctx.lineTo(bx + boxW + 8, by + boxH + 8);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(bx - mat, by - mat, boxW + mat * 2, boxH + mat + botExtra);
  }
  ctx.shadowColor = 'transparent';

  if (!isPolaroid && !isArch) {
    ctx.strokeStyle = tpl.accent;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(bx - mat - 4, by - mat - 4, boxW + mat * 2 + 8, boxH + mat + botExtra + 8);
  } else if (isArch) {
    ctx.strokeStyle = tpl.accent;
    ctx.lineWidth = 3;
    const r = Math.min(boxW / 2, boxH * 0.46) + 8;
    ctx.beginPath();
    ctx.moveTo(bx - 8, by + boxH + 8);
    ctx.lineTo(bx - 8, by + r);
    ctx.quadraticCurveTo(bx + boxW / 2, by - r * 0.42 - 8, bx + boxW + 8, by + r);
    ctx.lineTo(bx + boxW + 8, by + boxH + 8);
    ctx.closePath();
    ctx.stroke();
  }

  drawCoverImage(ctx, img, bx, by, boxW, boxH, isArch ? 'arch' : 'rect');

  if (isPolaroid) {
    drawWashiTape(ctx, bx + boxW / 2, by - mat, Math.min(118, boxW * 0.34), 24, rot >= 0 ? -0.09 : 0.09);
  }

  if (caption) {
    ctx.fillStyle = tpl.ink;
    ctx.textAlign = 'center';
    ctx.font = `500 ${smallCaption ? 24 : 32}px "Caveat", cursive`;
    ctx.fillText(caption.slice(0, 42), bx + boxW / 2, by + boxH + (isArch ? 42 : smallCaption ? 36 : 48));
  }
  ctx.restore();
}

/**
 * Smart automatic spread planner — arranges 3 to 50+ photos into varied,
 * balanced museum spreads (single hero, paired duo, asymmetric trio, quad gallery)!
 */
export function planSmartSpreads(photos = []) {
  const spreads = [];
  let i = 0;
  let pattern = 0;
  while (i < photos.length) {
    const rem = photos.length - i;
    let take = 1;
    let layout = 'single';

    if (rem === 1) {
      take = 1;
      layout = 'single';
    } else if (rem === 2) {
      take = 2;
      layout = 'pair';
    } else if (photos.length >= 10 && rem >= 4 && pattern % 4 === 2) {
      take = 4;
      layout = 'quad';
    } else if (photos.length >= 6 && rem >= 3 && pattern % 3 === 1) {
      take = 3;
      layout = 'trio';
    } else if (pattern % 2 === 1) {
      take = 2;
      layout = 'pair';
    } else {
      take = 1;
      layout = 'single';
    }
    spreads.push({ layout, items: photos.slice(i, i + take) });
    i += take;
    pattern += 1;
  }
  return spreads;
}

/**
 * Renders the breathtaking royal Cover Page for any theme/palette onto a canvas.
 */
function renderCoverToCanvas(ctx, pw, ph, tpl, assets, compiledBy, formattedDate) {
  const { coupleImg, coverBg, kolamRound } = assets;

  // Draw the authentic photorealistic cover photo full-bleed!
  if (coverBg) {
    drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect');
  } else {
    ctx.fillStyle = tpl.coverColor;
    ctx.fillRect(0, 0, pw, ph);
  }

  // Subtle harmony vignette for dark silk covers or colour wash for custom palette
  if (tpl.id === 'heirloom') {
    const ov = ctx.createRadialGradient(pw / 2, ph * 0.44, 60, pw / 2, ph / 2, ph * 0.8);
    ov.addColorStop(0, 'rgba(20, 4, 10, 0.08)');
    ov.addColorStop(1, 'rgba(22, 4, 10, 0.56)');
    ctx.fillStyle = ov;
    ctx.fillRect(0, 0, pw, ph);
    // Subtle chosen palette silk tint when user picks emerald/gold/rose/indigo!
    if (tpl.tintHex && tpl.tintHex !== '#7A1833') {
      ctx.save();
      ctx.globalCompositeOperation = 'color';
      ctx.fillStyle = tpl.tintHex;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(0, 0, pw, ph);
      ctx.restore();
    }
  } else if (tpl.id === 'gopuram') {
    const ov = ctx.createLinearGradient(0, 0, 0, ph);
    ov.addColorStop(0, 'rgba(32, 16, 6, 0.34)');
    ov.addColorStop(0.5, 'rgba(255, 240, 200, 0.04)');
    ov.addColorStop(1, 'rgba(26, 12, 4, 0.68)');
    ctx.fillStyle = ov;
    ctx.fillRect(0, 0, pw, ph);
  }

  // Subtle real golden mandala halo on dark cover
  if (kolamRound && tpl.id === 'heirloom') {
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.drawImage(kolamRound, pw * 0.18, ph * 0.2, pw * 0.64, pw * 0.64);
    ctx.restore();
  }

  // Proper Word Alignment at Top: Welcome to the Wedding Portal
  ctx.textAlign = 'center';
  const topInk = tpl.id === 'heirloom' || tpl.id === 'gopuram' ? '#FFF6E5' : tpl.ink;
  ctx.fillStyle = topInk;
  ctx.font = `500 ${Math.round(pw * 0.022)}px "Cormorant Garamond", serif`;
  if (tpl.id === 'gopuram') {
    ctx.shadowColor = 'rgba(20,8,2,0.75)';
    ctx.shadowBlur = 12;
  }
  ctx.fillText('WELCOME TO THE WEDDING PORTAL', pw / 2, ph * 0.125);
  ctx.shadowBlur = 0;

  // Frame the Bride & Groom portrait cleanly right inside each theme's real cover!
  if (tpl.id === 'mallipoo' && coverBg) {
    // Fit portrait right inside the real Madurai jasmine garland window!
    const px = pw * 0.2442 - 2;
    const py = ph * 0.23 - 2;
    const iw = pw * 0.5266 + 4;
    const ih = ph * 0.5512 + 4;
    drawCoverImage(ctx, coupleImg, px, py, iw, ih, 'rect');
  } else if (tpl.id === 'gopuram') {
    // Grand temple arch portrait nestled directly between the Yali pillars!
    const boxW = pw * 0.44;
    const boxH = Math.min(ph * 0.43, boxW * 1.24);
    const bx = (pw - boxW) / 2;
    const by = ph * 0.24;
    ctx.save();
    ctx.shadowColor = 'rgba(28,12,4,0.48)';
    ctx.shadowBlur = 28;
    const r = Math.min(boxW / 2, boxH * 0.46) + 7;
    ctx.fillStyle = '#E5BE58';
    ctx.beginPath();
    ctx.moveTo(bx - 7, by + boxH + 7);
    ctx.lineTo(bx - 7, by + r);
    ctx.quadraticCurveTo(pw / 2, by - r * 0.42 - 7, bx + boxW + 7, by + r);
    ctx.lineTo(bx + boxW + 7, by + boxH + 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawCoverImage(ctx, coupleImg, bx, by, boxW, boxH, 'arch');
  } else if (tpl.id === 'polaroid') {
    const cw = Math.min(pw * 0.54, ph * 0.42);
    const ch = cw * 1.12;
    ctx.save();
    ctx.translate(pw / 2, ph * 0.44);
    ctx.rotate(-0.025);
    ctx.fillStyle = '#FFFDF8';
    ctx.shadowColor = 'rgba(42,24,12,0.28)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    ctx.fillRect(-cw / 2 - 20, -ch / 2 - 20, cw + 40, ch + 92);
    ctx.shadowBlur = 0;
    drawCoverImage(ctx, coupleImg, -cw / 2, -ch / 2, cw, ch, 'rect');
    drawWashiTape(ctx, -cw / 2 + 26, -ch / 2 - 16, 114, 28, -0.4);
    drawWashiTape(ctx, cw / 2 - 26, -ch / 2 - 16, 114, 28, 0.4);
    ctx.fillStyle = '#4B2F22';
    ctx.font = `500 ${Math.round(pw * 0.032)}px "Caveat", cursive`;
    ctx.fillText('Our Forever Begins ♥', 0, ch / 2 + 44);
    ctx.restore();
  } else {
    // Heirloom (Kanjeevaram silk zari) & Editorial (Embossed ivory gold) royal arched frame!
    const boxW = Math.min(pw * 0.46, ph * 0.39);
    const boxH = boxW * 1.2;
    const bx = (pw - boxW) / 2;
    const by = ph * 0.21;
    ctx.save();
    ctx.shadowColor = tpl.id === 'heirloom' ? 'rgba(0,0,0,0.5)' : 'rgba(60,40,18,0.18)';
    ctx.shadowBlur = 30;
    const r = Math.min(boxW / 2, boxH * 0.46) + 8;
    ctx.fillStyle = tpl.accent;
    ctx.beginPath();
    ctx.moveTo(bx - 8, by + boxH + 8);
    ctx.lineTo(bx - 8, by + r);
    ctx.quadraticCurveTo(pw / 2, by - r * 0.42 - 8, bx + boxW + 8, by + r);
    ctx.lineTo(bx + boxW + 8, by + boxH + 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawCoverImage(ctx, coupleImg, bx, by, boxW, boxH, 'arch');
  }

  // Exact aligned Cover Title Hierarchy: Padmini & Venkat Kalyana Vaibhogam
  const mainInk = tpl.id === 'heirloom' || tpl.id === 'gopuram' ? '#FFE8A3' : tpl.ink;
  const subInk = tpl.id === 'heirloom' || tpl.id === 'gopuram' ? '#FFF6E5' : tpl.subInk;

  if (tpl.id === 'gopuram' || tpl.id === 'heirloom') {
    ctx.shadowColor = 'rgba(20,6,2,0.8)';
    ctx.shadowBlur = 14;
  }
  ctx.fillStyle = mainInk;
  ctx.font = `700 ${Math.round(pw * 0.064)}px "Cormorant Garamond", serif`;
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName}`, pw / 2, ph * 0.785);
  ctx.font = `italic 600 ${Math.round(pw * 0.04)}px "Cormorant Garamond", serif`;
  ctx.fillText('Kalyana Vaibhogam', pw / 2, ph * 0.838);
  ctx.shadowBlur = 0;

  ctx.strokeStyle = tpl.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pw / 2 - 110, ph * 0.86);
  ctx.lineTo(pw / 2 + 110, ph * 0.86);
  ctx.stroke();

  ctx.fillStyle = subInk;
  ctx.font = `600 ${Math.round(pw * 0.019)}px "Inter", sans-serif`;
  ctx.fillText((formattedDate || 'Wednesday, 20 January 2027').toUpperCase(), pw / 2, ph * 0.892);
  ctx.font = `italic 500 ${Math.round(pw * 0.025)}px "Cormorant Garamond", serif`;
  ctx.fillText(`Curated especially for ${compiledBy}`, pw / 2, ph * 0.93);
}

/**
 * Generates the bespoke printable Wedding Album PDF client-side via Canvas + jsPDF.
 */
export async function buildWeddingAlbumFile({
  photos,
  templateId = 'heirloom',
  paletteId = null,
  format = 'square',
  compiledBy = 'Guest',
  lang = 'en',
  formattedDate = '',
  dedicationText = '',
  onProgress,
}) {
  await ensureLanguageFontLoaded(lang);
  const { jsPDF } = await import('jspdf');
  const tpl = resolvePalette(templateId, paletteId);

  const pw = format === 'a4' ? 1240 : 1200;
  const ph = format === 'a4' ? 1754 : 1200;
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [pw, ph], compress: true });

  const canvas = document.createElement('canvas');
  canvas.width = pw;
  canvas.height = ph;
  const ctx = canvas.getContext('2d');

  const fileIds = photos.map((p) => p.fileId).filter(Boolean);
  let b64Map = {};
  const [coupleImg, coverBg, kolamRound, kolamDiamond] = await Promise.all([
    loadImageSafe(CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg'),
    loadImageSafe(tpl.coverImg),
    loadImageSafe('/opening/parts/kolam-round-gold.webp'),
    loadImageSafe('/opening/parts/kolam-diamond-gold.webp'),
    (async () => {
      if (fileIds.length) {
        try { b64Map = await fetchPhotosBase64(fileIds); } catch { b64Map = {}; }
      }
    })(),
  ]);

  // ── 1. BESPOKE ROYAL COVER PAGE ──
  renderCoverToCanvas(ctx, pw, ph, tpl, { coupleImg, coverBg, kolamRound }, compiledBy, formattedDate);
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, pw, ph);
  onProgress?.(10);

  // ── 2. DEDICATION PAGE (uses REAL high-res golden Sikku Kolam!) ──
  ctx.fillStyle = tpl.bg;
  ctx.fillRect(0, 0, pw, ph);
  drawPaperGrain(ctx, pw, ph, 0.025);
  drawInteriorThemeBorder(ctx, pw, ph, tpl);
  if (kolamDiamond) {
    ctx.save();
    ctx.globalAlpha = 0.88;
    const ks = Math.min(pw, ph) * 0.24;
    ctx.drawImage(kolamDiamond, (pw - ks) / 2, ph * 0.16, ks, ks);
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = tpl.accent;
  ctx.font = `600 ${Math.round(pw * 0.02)}px "Inter", sans-serif`;
  ctx.fillText(`FOR ${compiledBy.toUpperCase()}`, pw / 2, ph * 0.45);

  ctx.fillStyle = tpl.ink;
  ctx.font = `italic 600 ${Math.round(pw * 0.036)}px "Cormorant Garamond", serif`;
  const words = (
    dedicationText ||
    `Every photo here adds to the beautiful memories made during ${CONFIG.brideName} & ${CONFIG.groomName}'s wedding. May warmth, laughter, and blessings stay with you always.`
  ).split(' ');
  let line = '';
  let ty = ph * 0.52;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > pw * 0.7) {
      ctx.fillText(line, pw / 2, ty);
      line = w;
      ty += 52;
    } else line = test;
  }
  if (line) ctx.fillText(line, pw / 2, ty);

  ctx.fillStyle = tpl.subInk;
  ctx.font = `500 ${Math.round(pw * 0.028)}px "Caveat", cursive`;
  ctx.fillText(`With love, ${CONFIG.brideName} & ${CONFIG.groomName}`, pw / 2, ty + 82);
  drawPageFooter(ctx, pw, ph, tpl, 2, false);
  pdf.addPage([pw, ph], 'portrait');
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.88), 'JPEG', 0, 0, pw, ph);

  // ── 3. SMART MULTI-PHOTO EDITORIAL SPREADS ──
  const spreads = planSmartSpreads(photos);
  let pageNum = 3;
  for (let sIdx = 0; sIdx < spreads.length; sIdx++) {
    const { layout, items } = spreads[sIdx];
    ctx.fillStyle = tpl.bg;
    ctx.fillRect(0, 0, pw, ph);
    drawPaperGrain(ctx, pw, ph, 0.022);
    drawInteriorThemeBorder(ctx, pw, ph, tpl);

    const imgs = await Promise.all(
      items.map((p) => loadImageSafe((p.fileId && b64Map[p.fileId]) || p.thumbUrl || p.url))
    );

    const padX = pw * 0.095;
    const topY = ph * 0.12;
    const availW = pw - padX * 2;
    const availH = ph * 0.72;

    if (layout === 'single') {
      const boxW = availW * 0.9;
      const boxH = availH * 0.86;
      const bx = (pw - boxW) / 2;
      drawFramedPhotoSlot(ctx, imgs[0], items[0].caption || items[0].name || '', bx, topY + 12, boxW, boxH, tpl, tpl.id === 'polaroid' ? -0.015 : 0, false);
    } else if (layout === 'pair') {
      const gap = 42;
      const boxW = (availW - gap) / 2;
      const boxH = availH * 0.78;
      const by = topY + (availH - boxH) / 2 - 16;
      items.forEach((p, idx) => {
        drawFramedPhotoSlot(ctx, imgs[idx], p.caption || p.name || '', padX + idx * (boxW + gap), by, boxW, boxH, tpl, tpl.id === 'polaroid' ? (idx === 0 ? -0.025 : 0.025) : 0, true);
      });
    } else if (layout === 'trio') {
      const gap = 36;
      const heroH = availH * 0.46;
      drawFramedPhotoSlot(ctx, imgs[0], items[0].caption || items[0].name || '', padX, topY, availW, heroH, tpl, 0, true);
      const smW = (availW - gap) / 2;
      const smH = availH * 0.36;
      const smY = topY + heroH + 68;
      drawFramedPhotoSlot(ctx, imgs[1], items[1].caption || items[1].name || '', padX, smY, smW, smH, tpl, tpl.id === 'polaroid' ? -0.02 : 0, true);
      drawFramedPhotoSlot(ctx, imgs[2], items[2].caption || items[2].name || '', padX + smW + gap, smY, smW, smH, tpl, tpl.id === 'polaroid' ? 0.02 : 0, true);
    } else {
      // quad 2x2 museum gallery spread
      const gapX = 36;
      const gapY = 64;
      const cw = (availW - gapX) / 2;
      const ch = (availH - gapY) / 2 - 22;
      items.forEach((p, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        drawFramedPhotoSlot(ctx, imgs[idx], p.caption || p.name || '', padX + col * (cw + gapX), topY + row * (ch + gapY), cw, ch, tpl, tpl.id === 'polaroid' ? (idx % 2 === 0 ? -0.018 : 0.018) : 0, true);
      });
    }

    drawPageFooter(ctx, pw, ph, tpl, pageNum++, false);
    pdf.addPage([pw, ph], 'portrait');
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.87), 'JPEG', 0, 0, pw, ph);
    onProgress?.(Math.min(92, Math.round(14 + ((sIdx + 1) / Math.max(1, spreads.length)) * 78)));
  }

  // ── 4. CLOSING BLESSING PAGE ──
  if (coverBg && (tpl.id === 'heirloom' || tpl.id === 'gopuram')) {
    drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect');
    ctx.fillStyle = 'rgba(22, 6, 10, 0.6)';
    ctx.fillRect(0, 0, pw, ph);
  } else {
    ctx.fillStyle = tpl.bg;
    ctx.fillRect(0, 0, pw, ph);
    drawInteriorThemeBorder(ctx, pw, ph, tpl);
  }
  const endInk = tpl.id === 'heirloom' || tpl.id === 'gopuram' ? '#FFE8A3' : tpl.ink;
  if (kolamRound) {
    const ks = Math.min(pw, ph) * 0.22;
    ctx.drawImage(kolamRound, (pw - ks) / 2, ph * 0.22, ks, ks);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = endInk;
  ctx.font = `700 ${Math.round(pw * 0.056)}px "Noto Serif Tamil", "Cormorant Garamond", serif`;
  ctx.fillText('வாழ்க வளமுடன்', pw / 2, ph * 0.54);
  ctx.font = `600 ${Math.round(pw * 0.038)}px "Cormorant Garamond", serif`;
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName}`, pw / 2, ph * 0.62);
  ctx.font = `italic 500 ${Math.round(pw * 0.025)}px "Cormorant Garamond", serif`;
  ctx.fillStyle = tpl.id === 'heirloom' || tpl.id === 'gopuram' ? '#FFF6E5' : tpl.subInk;
  ctx.fillText('May these cherished memories shine warmly for generations.', pw / 2, ph * 0.69);

  pdf.addPage([pw, ph], 'portrait');
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.88), 'JPEG', 0, 0, pw, ph);
  onProgress?.(100);

  const safeName = (compiledBy || 'Guest').replace(/[^a-zA-Z0-9]+/g, '-');
  return {
    blob: pdf.output('blob'),
    fileName: `${CONFIG.couplePdfPrefix}-${templateId}-${safeName}.pdf`,
    type: 'pdf',
  };
}

/**
 * Generates an interactive offline Royal Flipbook (.html) with smooth page turning!
 */
export async function buildWeddingFlipbookHtml({
  photos,
  templateId = 'heirloom',
  paletteId = null,
  compiledBy = 'Guest',
  formattedDate = '',
  onProgress,
}) {
  const tpl = resolvePalette(templateId, paletteId);
  const spreads = planSmartSpreads(photos);
  onProgress?.(25);
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const pages = [
    `<section class="page cover" style="background-image:url('${origin}${tpl.coverImg}')">
      <div class="veil"></div>
      <div class="inner">
        <p class="eyebrow">Welcome to the Wedding Portal</p>
        <div class="portrait-arch"><img src="${origin}${CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg'}" alt=""/></div>
        <h1>${CONFIG.brideName} &amp; ${CONFIG.groomName}</h1>
        <p class="sub">Kalyana Vaibhogam</p>
        <p class="date">${formattedDate || 'Wednesday, 20 January 2027'}</p>
        <p class="for">Curated especially for ${compiledBy}</p>
      </div>
    </section>`,
    ...spreads.map(
      (sp, idx) => `<section class="page spread ${sp.layout}">
        <div class="frame">
          <div class="head"><span>${CONFIG.brideName} &amp; ${CONFIG.groomName} · Kalyana Vaibhogam</span><span>${String(idx + 2).padStart(2, '0')}</span></div>
          <div class="grid ${sp.layout}">
            ${sp.items.map((p) => `<figure><img src="${p.url || p.thumbUrl}" alt=""/><figcaption>${(p.caption || p.name || '').replace(/</g, '&lt;')}</figcaption></figure>`).join('')}
          </div>
        </div>
      </section>`
    ),
    `<section class="page closing">
      <div class="frame center">
        <img class="kolam" src="${origin}/opening/parts/kolam-round-gold.webp" alt=""/>
        <h2 style="font-size:2.4rem">வாழ்க வளமுடன்</h2>
        <p class="names">${CONFIG.brideName} &amp; ${CONFIG.groomName}</p>
        <p class="note">Thank you for adding to the beautiful memories made during our wedding.</p>
      </div>
    </section>`,
  ];
  onProgress?.(90);
  const html = `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${CONFIG.brideName} & ${CONFIG.groomName} — Royal Flipbook</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#1A0D10;color:${tpl.ink};font-family:Georgia,serif;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;padding:16px}
.book{position:relative;width:min(94vw,680px);height:min(82vh,820px);perspective:1800px}
.page{position:absolute;inset:0;background:${tpl.bg};border:3px solid ${tpl.accent};border-radius:18px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.55);transition:transform .55s cubic-bezier(.22,1,.36,1),opacity .4s;opacity:0;pointer-events:none;transform:rotateY(-18deg) scale(.97)}
.page.active{opacity:1;pointer-events:auto;transform:rotateY(0) scale(1)}
.cover{background-size:cover;background-position:center;color:${tpl.coverInk}}
.cover .veil{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,.1),rgba(0,0,0,.52))}
.cover .inner{position:relative;z-index:2;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:34px 20px;text-align:center}
.eyebrow{letter-spacing:.18em;font-size:.72rem;text-transform:uppercase;color:#FFF6E5}
.portrait-arch{width:54%;max-width:260px;aspect-ratio:3/4;border-radius:999px 999px 14px 14px;overflow:hidden;border:5px solid ${tpl.accent};box-shadow:0 18px 40px rgba(0,0,0,.5)}
.portrait-arch img{width:100%;height:100%;object-fit:cover;object-position:top}
.cover h1{margin:6px 0 0;font-size:clamp(1.7rem,4vw,2.6rem);color:#FFE8A3}.sub{margin:0;font-style:italic;font-size:1.2rem;color:#FCEFC8}.date{font-size:.72rem;letter-spacing:.2em;color:#FFE8A3;text-transform:uppercase}.for{font-style:italic;font-size:.9rem;color:#FFF6E5}
.frame{height:100%;margin:14px;border:2px solid ${tpl.accent};border-radius:12px;padding:18px;display:flex;flex-direction:column;height:calc(100% - 28px)}
.head{display:flex;justify-content:space-between;font-size:.65rem;letter-spacing:.18em;text-transform:uppercase;color:${tpl.subInk};margin-bottom:10px}
.grid{flex:1;display:grid;gap:12px;min-height:0}.grid.pair,.grid.quad{grid-template-columns:1fr 1fr}.grid.trio{grid-template-columns:1fr 1fr}.grid.trio figure:first-child{grid-column:span 2}
figure{margin:0;background:#fff;padding:8px 8px 22px;border:1px solid ${tpl.accent}88;box-shadow:0 6px 16px rgba(0,0,0,.09);display:flex;flex-direction:column;min-height:0}
figure img{flex:1;width:100%;object-fit:cover;min-height:0}figcaption{text-align:center;font-size:.82rem;font-style:italic;padding-top:6px;color:${tpl.ink}}
.center{align-items:center;justify-content:center;text-align:center;background:${tpl.coverColor};color:#FFE8A3}.kolam{width:130px;opacity:.9;margin-bottom:14px}.names{font-size:1.6rem;margin:.3em 0}.note{max-width:300px;font-style:italic;color:#FFF6E5}
.nav{margin-top:16px;display:flex;gap:16px;align-items:center;color:#FFE8A3}button{background:${tpl.border};color:#FFF8EB;border:1px solid ${tpl.accent};padding:10px 22px;border-radius:999px;font-weight:600;cursor:pointer}
</style></head><body>
<div class="book">${pages.join('')}</div>
<div class="nav"><button onclick="go(-1)">← Prev</button><span id="pg">1 / ${pages.length}</span><button onclick="go(1)">Next →</button></div>
<script>let i=0,ps=[...document.querySelectorAll('.page')];function show(){ps.forEach((p,k)=>p.classList.toggle('active',k===i));document.getElementById('pg').textContent=(i+1)+' / '+ps.length}function go(d){i=Math.max(0,Math.min(ps.length-1,i+d));show()}document.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)});show();</script>
</body></html>`;
  onProgress?.(100);
  const safeName = (compiledBy || 'Guest').replace(/[^a-zA-Z0-9]+/g, '-');
  return {
    blob: new Blob([html], { type: 'text/html;charset=utf-8' }),
    fileName: `${CONFIG.couplePdfPrefix}-${templateId}-flipbook-${safeName}.html`,
    type: 'html',
  };
}
