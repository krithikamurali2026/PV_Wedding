import { CONFIG } from '../config.js';
import { ensureLanguageFontLoaded } from '../i18n/index.jsx';
import { fetchPhotosBase64 } from './api.js';

export const COUPLE_FULL_TITLE = 'Padmini & Venkatramana';
export const ALBUM_SUBTITLE = 'Kalyana Vaibhogam';

export const ALBUM_PALETTES = [
  { id: 'maroon', name: 'Kanjeevaram Maroon', primary: '#7A1833', deep: '#4A0A1C', gold: '#DFB645', soft: '#FBF3E4', ink: '#3B0C19', sub: '#764A32' },
  { id: 'emerald', name: 'Peacock Emerald', primary: '#0F6169', deep: '#08363B', gold: '#E5C158', soft: '#F2FAF8', ink: '#0A3338', sub: '#3E6265' },
  { id: 'gold', name: 'Mysore Sandal Gold', primary: '#8C5C0C', deep: '#4E3206', gold: '#EBC864', soft: '#FCF7E8', ink: '#3B2506', sub: '#72552B' },
  { id: 'rose', name: 'Madurai Rose Silk', primary: '#8E2D57', deep: '#4F162F', gold: '#E2B488', soft: '#FFF6F8', ink: '#461329', sub: '#744256' },
  { id: 'indigo', name: 'Srirangam Twilight', primary: '#203A75', deep: '#101F42', gold: '#EED06E', soft: '#F4F7FC', ink: '#122147', sub: '#46567A' },
  { id: 'ivory', name: 'Royal Ivory Pearl', primary: '#6E5835', deep: '#3E301B', gold: '#C99F3D', soft: '#FDFBF6', ink: '#2F2516', sub: '#756750' },
];

export const ALBUM_TEMPLATES = [
  {
    id: 'heirloom',
    label: 'Kanjeevaram Silk',
    desc: 'Woven crimson raw silk zari, double-gold octagonal frame & rekku temple borders',
    coverImg: '/album/cover-kanjeevaram.jpg',
    bg: '#FAF3E4',
    coverColor: '#4E0A1D',
    coverInk: '#FFE8A3',
    ink: '#3D0D1A',
    subInk: '#7A4F2B',
    accent: '#D4AF37',
    border: '#7A1833',
    badge: 'Silk & Octagon',
    isDarkCover: true,
  },
  {
    id: 'gopuram',
    label: 'Golden Gopuram',
    desc: 'Luminous liquid-gold Srirangam Rajagopuram over the Kaveri, sunrise halo medallion & golden sandstone spreads',
    coverImg: '/mandapam/mandapam-dawn.jpg',
    bg: '#FCF2D4',
    coverColor: '#6B4310',
    coverInk: '#FFF0B8',
    ink: '#4D2B08',
    subInk: '#8C5B1A',
    accent: '#E6B948',
    border: '#B8821D',
    badge: 'Radiant Gold',
    isDarkCover: true,
  },
  {
    id: 'peacock',
    label: 'Mayura Emerald',
    desc: 'Hand-embroidered peacock-emerald raw silk hardcover with manga mala gold zari & tall temple arch',
    coverImg: '/album/cover-peacock.jpg',
    bg: '#F2F8F6',
    coverColor: '#0A3E38',
    coverInk: '#FCE8A4',
    ink: '#0C3B36',
    subInk: '#3D6A64',
    accent: '#DFB64C',
    border: '#0F5C54',
    badge: 'Emerald Zari',
    isDarkCover: true,
  },
  {
    id: 'rose',
    label: 'Lotus Rose Silk',
    desc: 'Blush-rose handmade silk-cotton cover with embossed rose-gold lotus vines & oval cameo medallion',
    coverImg: '/album/cover-lotus-rose.jpg',
    bg: '#FCF4F5',
    coverColor: '#F1D9DA',
    coverInk: '#5E1E32',
    ink: '#5E1E32',
    subInk: '#8E5868',
    accent: '#C98E63',
    border: '#9A3F5B',
    badge: 'Blush Cameo',
    isDarkCover: false,
  },
  {
    id: 'brocade',
    label: 'Angavastram Zari',
    desc: 'Photorealistic peacock-teal & antique gold brocade frame laid on handmade cotton paper',
    coverImg: '/thamboolam/frame-angavastram.jpg',
    bg: '#F5F2E9',
    coverColor: '#EDE7DA',
    coverInk: '#0D4347',
    ink: '#0D4347',
    subInk: '#5E584A',
    accent: '#C89B3C',
    border: '#0E585D',
    badge: 'Gold Brocade',
    isDarkCover: false,
  },
  {
    id: 'mallipoo',
    label: 'Madurai Mallipoo',
    desc: 'Fresh jasmine garland & rosebud frame on warm cotton paper with botanical floral corners',
    coverImg: '/thamboolam/frame-mallipoo.jpg',
    bg: '#F8F4EB',
    coverColor: '#EFE9DC',
    coverInk: '#174236',
    ink: '#174236',
    subInk: '#5E6B5D',
    accent: '#C79F38',
    border: '#2F6855',
    badge: 'Fresh Jasmine',
    isDarkCover: false,
  },
  {
    id: 'kolam',
    label: 'Pattu Kolam Ivory',
    desc: 'Champagne-ivory woven silk with gold rekku borders, sacred Sikku Kolam & diamond-cut frame',
    coverImg: '/personal/royal-silk-backdrop.png',
    bg: '#FBF7ED',
    coverColor: '#F6EFE0',
    coverInk: '#5E1629',
    ink: '#5E1629',
    subInk: '#7E6440',
    accent: '#CCA03D',
    border: '#7A1833',
    badge: 'Ivory Kolam',
    isDarkCover: false,
  },
  {
    id: 'editorial',
    label: 'Royal Editorial',
    desc: 'Architectural museum art-book with crisp rectangular alabaster mat & embossed gold hairlines',
    coverImg: '/album/cover-editorial.jpg',
    bg: '#FDFBF6',
    coverColor: '#F4EFE4',
    coverInk: '#2F2114',
    ink: '#2A1D11',
    subInk: '#76644E',
    accent: '#C29D48',
    border: '#C9B382',
    badge: 'Art-Book',
    isDarkCover: false,
  },
  {
    id: 'polaroid',
    label: 'Sunlit Linen',
    desc: 'Oatmeal woven linen, morning shadows, tilted instant prints & translucent gold washi tape',
    coverImg: '/album/cover-linen.jpg',
    bg: '#F4ECE0',
    coverColor: '#E5DAC8',
    coverInk: '#3B2318',
    ink: '#3B2318',
    subInk: '#7A5640',
    accent: '#C9953B',
    border: '#8E6240',
    badge: 'Linen & Washi',
    isDarkCover: false,
  },
];

function resolvePalette(templateId, paletteId) {
  const tpl = ALBUM_TEMPLATES.find((t) => t.id === templateId) || ALBUM_TEMPLATES[0];
  const pal = ALBUM_PALETTES.find((p) => p.id === paletteId);
  if (!pal) return { ...tpl, paletteName: 'Classic', tintHex: tpl.border, paletteId: 'default' };
  const keepGold = tpl.id === 'gopuram' && pal.id === 'maroon';
  const keepEmerald = tpl.id === 'peacock' && pal.id === 'maroon';
  const keepRose = tpl.id === 'rose' && pal.id === 'maroon';
  return {
    ...tpl,
    paletteId: pal.id,
    paletteName: pal.name,
    accent: keepGold ? '#E6B948' : keepRose ? '#C98E63' : pal.gold,
    border: keepGold ? '#B8821D' : keepEmerald ? '#0F5C54' : keepRose ? '#9A3F5B' : pal.primary,
    tintHex: pal.primary,
    bg: tpl.id === 'editorial' ? '#FDFBF6' : tpl.bg,
    ink: keepGold ? '#4D2B08' : keepEmerald ? '#0C3B36' : keepRose ? '#5E1E32' : tpl.id === 'mallipoo' && pal.id === 'maroon' ? '#174236' : pal.ink,
    subInk: keepGold ? '#8C5B1A' : keepEmerald ? '#3D6A64' : keepRose ? '#8E5868' : pal.sub,
    coverColor: keepGold ? '#6B4310' : keepEmerald ? '#0A3E38' : pal.deep,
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

function drawPaperGrain(ctx, w, h, alpha = 0.026, linenWeave = false) {
  ctx.save();
  if (linenWeave) {
    ctx.strokeStyle = 'rgba(116, 86, 56, 0.048)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 14) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }
  ctx.fillStyle = `rgba(92, 64, 38, ${alpha})`;
  for (let i = 0; i < 950; i++) {
    const x = (i * 197.3) % w;
    const y = (i * 353.7) % h;
    ctx.fillRect(x, y, 1.7, 1.7);
  }
  ctx.restore();
}

function drawOrnateCorner(ctx, x, y, sx, sy, color, size = 36) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.quadraticCurveTo(0, 0, size, 0);
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(8, size * 0.78);
  ctx.quadraticCurveTo(8, 8, size * 0.78, 8);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(18, 4.5);
  ctx.lineTo(14, 9);
  ctx.lineTo(10, 4.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRekkuStrip(ctx, x, y, length, horizontal, color, step = 18, height = 8) {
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

function drawTempleCornice(ctx, cx, y, dir, width, gold, stone) {
  ctx.save();
  ctx.translate(cx, y);
  ctx.scale(1, dir);
  ctx.fillStyle = stone;
  ctx.beginPath();
  ctx.moveTo(-width * 0.5, 0);
  ctx.lineTo(-width * 0.34, 8);
  ctx.lineTo(-width * 0.22, 8);
  ctx.lineTo(-width * 0.12, 16);
  ctx.lineTo(0, 22);
  ctx.lineTo(width * 0.12, 16);
  ctx.lineTo(width * 0.22, 8);
  ctx.lineTo(width * 0.34, 8);
  ctx.lineTo(width * 0.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.arc(0, 9, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawJasmineRosette(ctx, cx, cy, scale = 1, petalColor = '#FFFDF8', centerColor = '#E89AB0') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3B6E4A';
  ctx.beginPath();
  ctx.ellipse(-14, 5, 12, 4.8, -0.45, 0, Math.PI * 2);
  ctx.ellipse(14, -5, 12, 4.8, -0.45, 0, Math.PI * 2);
  ctx.fill();
  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = petalColor;
    ctx.strokeStyle = 'rgba(180,150,130,0.4)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 6.8, Math.sin(a) * 6.8, 6.4, 4, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, 3.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function traceOctagon(ctx, x, y, w, h, cutRatio = 0.13) {
  const cx = w * cutRatio;
  const cy = h * cutRatio;
  ctx.beginPath();
  ctx.moveTo(x + cx, y);
  ctx.lineTo(x + w - cx, y);
  ctx.lineTo(x + w, y + cy);
  ctx.lineTo(x + w, y + h - cy);
  ctx.lineTo(x + w - cx, y + h);
  ctx.lineTo(x + cx, y + h);
  ctx.lineTo(x, y + h - cy);
  ctx.lineTo(x, y + cy);
  ctx.closePath();
}

function traceArch(ctx, x, y, w, h) {
  const r = Math.min(w / 2, h * 0.44);
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x + w / 2, y - r * 0.35, x + w, y + r);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function drawInteriorThemeBorder(ctx, w, h, tpl, kolamRound = null, kolamDiamond = null) {
  ctx.save();
  const gold = tpl.accent;
  const edge = tpl.border;
  const m = Math.round(Math.min(w, h) * 0.028);

  if (tpl.id === 'heirloom' || tpl.id === 'peacock' || tpl.id === 'brocade') {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 7;
    ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.6;
    ctx.strokeRect(m + 14, m + 14, w - (m + 14) * 2, h - (m + 14) * 2);
    ctx.globalAlpha = 0.34;
    drawRekkuStrip(ctx, m + 20, m + 16, w - (m + 20) * 2, true, edge, 22, 8);
    drawRekkuStrip(ctx, m + 20, h - m - 16, w - (m + 20) * 2, true, edge, 22, -8);
    drawRekkuStrip(ctx, m + 16, m + 20, h - (m + 20) * 2, false, edge, 22, 8);
    drawRekkuStrip(ctx, w - m - 16, m + 20, h - (m + 20) * 2, false, edge, 22, -8);
    ctx.globalAlpha = 1;
    drawOrnateCorner(ctx, m + 14, m + 14, 1, 1, gold, 44);
    drawOrnateCorner(ctx, w - m - 14, m + 14, -1, 1, gold, 44);
    drawOrnateCorner(ctx, m + 14, h - m - 14, 1, -1, gold, 44);
    drawOrnateCorner(ctx, w - m - 14, h - m - 14, -1, -1, gold, 44);
  } else if (tpl.id === 'gopuram') {
    // Rich radiant golden sandstone page glow
    const g = ctx.createRadialGradient(w / 2, h * 0.42, 40, w / 2, h / 2, h * 0.72);
    g.addColorStop(0, 'rgba(255, 245, 210, 0.75)');
    g.addColorStop(1, 'rgba(232, 194, 108, 0.25)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    if (kolamRound) {
      ctx.save();
      ctx.globalAlpha = 0.08;
      const ks = Math.min(w, h) * 0.54;
      ctx.drawImage(kolamRound, (w - ks) / 2, (h - ks) / 2, ks, ks);
      ctx.restore();
    }
    ctx.strokeStyle = '#B8821D';
    ctx.lineWidth = 6;
    ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.strokeStyle = '#F2CA5E';
    ctx.lineWidth = 2.6;
    ctx.strokeRect(m + 14, m + 14, w - (m + 14) * 2, h - (m + 14) * 2);
    drawTempleCornice(ctx, w / 2, m + 1, 1, 118, '#F2CA5E', '#B8821D');
    drawTempleCornice(ctx, w / 2, h - m - 1, -1, 118, '#F2CA5E', '#B8821D');
    drawOrnateCorner(ctx, m + 14, m + 14, 1, 1, '#B8821D', 38);
    drawOrnateCorner(ctx, w - m - 14, m + 14, -1, 1, '#B8821D', 38);
    drawOrnateCorner(ctx, m + 14, h - m - 14, 1, -1, '#B8821D', 38);
    drawOrnateCorner(ctx, w - m - 14, h - m - 14, -1, -1, '#B8821D', 38);
  } else if (tpl.id === 'rose') {
    ctx.strokeStyle = '#C98E63';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(m + 4, m + 4, w - (m + 4) * 2, h - (m + 4) * 2);
    ctx.strokeStyle = '#9A3F5B33';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(m + 16, m + 16, w - (m + 16) * 2, h - (m + 16) * 2);
    drawJasmineRosette(ctx, m + 22, m + 22, 1.15, '#FBE2E8', '#9A3F5B');
    drawJasmineRosette(ctx, w - m - 22, m + 22, 1.15, '#FBE2E8', '#9A3F5B');
    drawJasmineRosette(ctx, m + 22, h - m - 22, 1.15, '#FBE2E8', '#9A3F5B');
    drawJasmineRosette(ctx, w - m - 22, h - m - 22, 1.15, '#FBE2E8', '#9A3F5B');
  } else if (tpl.id === 'mallipoo') {
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.8;
    ctx.strokeRect(m + 4, m + 4, w - (m + 4) * 2, h - (m + 4) * 2);
    ctx.strokeStyle = `${edge}4A`;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(m + 16, m + 16, w - (m + 16) * 2, h - (m + 16) * 2);
    drawJasmineRosette(ctx, m + 22, m + 22, 1.15);
    drawJasmineRosette(ctx, w - m - 22, m + 22, 1.15);
    drawJasmineRosette(ctx, m + 22, h - m - 22, 1.15);
    drawJasmineRosette(ctx, w - m - 22, h - m - 22, 1.15);
  } else if (tpl.id === 'kolam') {
    if (kolamDiamond) {
      ctx.save();
      ctx.globalAlpha = 0.08;
      const ks = Math.min(w, h) * 0.52;
      ctx.drawImage(kolamDiamond, (w - ks) / 2, (h - ks) / 2, ks, ks);
      ctx.restore();
    }
    ctx.strokeStyle = '#CCA03D';
    ctx.lineWidth = 3;
    ctx.strokeRect(m + 4, m + 4, w - (m + 4) * 2, h - (m + 4) * 2);
    ctx.globalAlpha = 0.45;
    drawRekkuStrip(ctx, m + 18, m + 6, w - (m + 18) * 2, true, '#CCA03D', 18, 7);
    drawRekkuStrip(ctx, m + 18, h - m - 6, w - (m + 18) * 2, true, '#CCA03D', 18, -7);
    ctx.globalAlpha = 1;
  } else if (tpl.id === 'editorial') {
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(m + 6, m + 6, w - (m + 6) * 2, h - (m + 6) * 2);
    ctx.strokeStyle = `${gold}66`;
    ctx.lineWidth = 1;
    ctx.strokeRect(m + 18, m + 18, w - (m + 18) * 2, h - (m + 18) * 2);
    drawOrnateCorner(ctx, m + 6, m + 6, 1, 1, gold, 24);
    drawOrnateCorner(ctx, w - m - 6, m + 6, -1, 1, gold, 24);
    drawOrnateCorner(ctx, m + 6, h - m - 6, 1, -1, gold, 24);
    drawOrnateCorner(ctx, w - m - 6, h - m - 6, -1, -1, gold, 24);
  } else {
    ctx.strokeStyle = `${edge}66`;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([12, 9]);
    ctx.strokeRect(m + 6, m + 6, w - (m + 6) * 2, h - (m + 6) * 2);
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(138, 96, 62, 0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(m + 18, m + 18, w - (m + 18) * 2, h - (m + 18) * 2);
  }
  ctx.restore();
}

function drawCoverImage(ctx, img, x, y, boxW, boxH, mode = 'rect', yAlign = 0.2) {
  ctx.save();
  if (mode === 'octagon') {
    traceOctagon(ctx, x, y, boxW, boxH, 0.13);
  } else if (mode === 'arch') {
    traceArch(ctx, x, y, boxW, boxH);
  } else if (mode === 'oval') {
    ctx.beginPath();
    ctx.ellipse(x + boxW / 2, y + boxH / 2, boxW / 2, boxH / 2, 0, 0, Math.PI * 2);
    ctx.closePath();
  } else if (mode === 'circle') {
    ctx.beginPath();
    ctx.arc(x + boxW / 2, y + boxH / 2, Math.min(boxW, boxH) / 2, 0, Math.PI * 2);
    ctx.closePath();
  } else {
    ctx.beginPath();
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
      dy = y - (dh - boxH) * yAlign;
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
  g.addColorStop(0.5, 'rgba(252,238,194,0.92)');
  g.addColorStop(1, 'rgba(218,176,82,0.72)');
  ctx.fillStyle = g;
  ctx.shadowColor = 'rgba(0,0,0,0.14)';
  ctx.shadowBlur = 6;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

function drawPageHeader(ctx, w, h, tpl, isSquare) {
  ctx.save();
  const y = Math.round(h * (isSquare ? 0.088 : 0.072));
  ctx.textAlign = 'center';
  ctx.fillStyle = tpl.subInk;
  ctx.font = `600 ${Math.round(w * (isSquare ? 0.0155 : 0.0145))}px "Inter", sans-serif`;
  ctx.fillText(`${COUPLE_FULL_TITLE.toUpperCase()}   ·   ${ALBUM_SUBTITLE.toUpperCase()}`, w / 2, y);
  ctx.strokeStyle = `${tpl.accent}88`;
  ctx.lineWidth = 1.2;
  const lineW = Math.round(w * 0.14);
  ctx.beginPath();
  ctx.moveTo(w / 2 - lineW, y + 12);
  ctx.lineTo(w / 2 + lineW, y + 12);
  ctx.stroke();
  ctx.restore();
}

function drawPageFooter(ctx, w, h, tpl, pageNum, isSquare, isDark = false) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = isDark ? 'rgba(252,233,168,0.85)' : tpl.subInk;
  ctx.font = `600 ${Math.round(w * (isSquare ? 0.015 : 0.014))}px "Inter", sans-serif`;
  const y = h - Math.round(h * (isSquare ? 0.068 : 0.056));
  ctx.fillText(`—  ${String(pageNum).padStart(2, '0')}  —`, w / 2, y);
  ctx.restore();
}

function drawFramedPhotoSlot(ctx, img, bx, by, boxW, boxH, tpl, rot = 0) {
  ctx.save();
  const isPolaroid = tpl.id === 'polaroid';
  const isEditorial = tpl.id === 'editorial';
  const isGoldDouble = tpl.id === 'heirloom' || tpl.id === 'gopuram' || tpl.id === 'peacock' || tpl.id === 'brocade';

  if (rot !== 0) {
    ctx.translate(bx + boxW / 2, by + boxH / 2);
    ctx.rotate(rot);
    bx = -boxW / 2;
    by = -boxH / 2;
  }

  const mat = isPolaroid ? 16 : isEditorial ? 14 : 11;
  const botMat = isPolaroid ? 26 : mat;

  ctx.shadowColor = isPolaroid ? 'rgba(42,24,12,0.22)' : 'rgba(42,20,10,0.14)';
  ctx.shadowBlur = isPolaroid ? 24 : 18;
  ctx.shadowOffsetY = isPolaroid ? 10 : 6;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(bx - mat, by - mat, boxW + mat * 2, boxH + mat + botMat);
  ctx.shadowColor = 'transparent';

  if (isGoldDouble) {
    ctx.strokeStyle = tpl.accent;
    ctx.lineWidth = 2.6;
    ctx.strokeRect(bx - mat, by - mat, boxW + mat * 2, boxH + mat + botMat);
    ctx.strokeStyle = tpl.id === 'gopuram' ? '#B8821D77' : `${tpl.border}55`;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx - mat - 6, by - mat - 6, boxW + (mat + 6) * 2, boxH + (mat + 6) + botMat + 6);
  } else if (!isPolaroid) {
    ctx.strokeStyle = `${tpl.accent}CC`;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx - mat + 2, by - mat + 2, boxW + (mat - 2) * 2, boxH + (mat - 2) + botMat - 2);
  }

  drawCoverImage(ctx, img, bx, by, boxW, boxH, 'rect', 0.2);

  if (isPolaroid) {
    drawWashiTape(ctx, bx + boxW / 2, by - mat, Math.min(116, boxW * 0.34), 24, rot >= 0 ? -0.09 : 0.09);
  }
  ctx.restore();
}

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
 * Renders 9 genuinely UNIQUE royal wedding album covers — ZERO "Welcome" text!
 * Exact title hierarchy on every cover:
 *   1. Padmini & Venkatramana
 *   2. Kalyana Vaibhogam
 *   3. Date + Curated for {Guest}
 */
function renderCoverToCanvas(ctx, pw, ph, tpl, assets, compiledBy, formattedDate, isSquare) {
  const { coupleImg, coverBg, kolamRound, kolamDiamond } = assets;
  const displayDate = (formattedDate || 'Wednesday, 20 January 2027').toUpperCase();
  const curatedText = `Curated for ${compiledBy || 'Guest'}`;

  if (tpl.id === 'gopuram') {
    // ── RADIANT LIQUID-GOLD SRIRANGAM RAJAGOPURAM ──
    ctx.save();
    ctx.filter = 'brightness(1.08) saturate(1.28) sepia(0.16)';
    if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', isSquare ? 0.42 : 0.48);
    ctx.restore();

    // Soft golden sunrise shimmer across sky & horizon (NO muddy dark brown!)
    const goldWash = ctx.createLinearGradient(0, 0, 0, ph);
    goldWash.addColorStop(0, 'rgba(92, 48, 8, 0.56)');
    goldWash.addColorStop(0.24, 'rgba(222, 166, 46, 0.14)');
    goldWash.addColorStop(0.5, 'rgba(255, 226, 128, 0.12)');
    goldWash.addColorStop(0.75, 'rgba(138, 82, 14, 0.34)');
    goldWash.addColorStop(1, 'rgba(72, 36, 4, 0.78)');
    ctx.fillStyle = goldWash;
    ctx.fillRect(0, 0, pw, ph);

    // Double antique liquid-gold border + corner diamonds
    ctx.strokeStyle = '#FCE18A';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, pw - 40, ph - 40);
    ctx.strokeStyle = 'rgba(255, 238, 174, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(32, 32, pw - 64, ph - 64);

    // Crowned Tanjore gold title
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(46, 20, 2, 0.85)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#FFF0B2';
    ctx.font = `700 ${Math.round(pw * (isSquare ? 0.05 : 0.054))}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * (isSquare ? 0.125 : 0.11));
    ctx.fillStyle = '#FFF9DF';
    ctx.font = `italic 600 ${Math.round(pw * (isSquare ? 0.036 : 0.04))}px "Cormorant Garamond", serif`;
    ctx.fillText(ALBUM_SUBTITLE, pw / 2, ph * (isSquare ? 0.17 : 0.15));
    ctx.shadowBlur = 0;

    // Glowing golden sun-halo medallion resting cleanly on lower terrace
    const d = Math.round(isSquare ? pw * 0.265 : pw * 0.31);
    const cx = pw / 2;
    const cy = ph * (isSquare ? 0.725 : 0.755);

    const halo = ctx.createRadialGradient(cx, cy, d * 0.35, cx, cy, d * 0.92);
    halo.addColorStop(0, 'rgba(255, 224, 122, 0.65)');
    halo.addColorStop(1, 'rgba(255, 204, 84, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, d * 0.92, 0, Math.PI * 2);
    ctx.fill();

    if (kolamRound) {
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.drawImage(kolamRound, cx - d * 0.72, cy - d * 0.72, d * 1.44, d * 1.44);
      ctx.restore();
    }

    ctx.save();
    ctx.shadowColor = 'rgba(66, 36, 4, 0.62)';
    ctx.shadowBlur = 28;
    ctx.fillStyle = '#FCE18A';
    ctx.beginPath();
    ctx.arc(cx, cy, d / 2 + 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#FFF9DF';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, d / 2 + 3, 0, Math.PI * 2);
    ctx.stroke();

    drawCoverImage(ctx, coupleImg, cx - d / 2, cy - d / 2, d, d, 'circle', 0.14);

    ctx.shadowColor = 'rgba(32, 14, 2, 0.85)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#FFE89B';
    ctx.font = `600 ${Math.round(pw * 0.017)}px "Inter", sans-serif`;
    ctx.fillText(displayDate, pw / 2, ph * (isSquare ? 0.905 : 0.908));
    ctx.fillStyle = '#FFF9DF';
    ctx.font = `italic 500 ${Math.round(pw * 0.024)}px "Cormorant Garamond", serif`;
    ctx.fillText(curatedText, pw / 2, ph * (isSquare ? 0.945 : 0.94));
    ctx.shadowBlur = 0;
    return;
  }

  if (tpl.id === 'heirloom' || tpl.id === 'peacock') {
    // ── SILK ZARI (CRIMSON OCTAGON vs EMERALD TEMPLE ARCH) ──
    const isPeacock = tpl.id === 'peacock';
    if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.5);
    const defaultTint = isPeacock ? '#0F5C54' : '#7A1833';
    if (tpl.tintHex && tpl.tintHex !== defaultTint && !(isPeacock && tpl.paletteId === 'maroon')) {
      ctx.save();
      ctx.globalCompositeOperation = 'color';
      ctx.fillStyle = tpl.tintHex;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(0, 0, pw, ph);
      ctx.restore();
    }
    const ov = ctx.createRadialGradient(pw / 2, ph * 0.45, 50, pw / 2, ph / 2, ph * 0.78);
    ov.addColorStop(0, 'rgba(10,10,10,0.04)');
    ov.addColorStop(1, 'rgba(10,6,8,0.46)');
    ctx.fillStyle = ov;
    ctx.fillRect(0, 0, pw, ph);

    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.82)';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#FFE8A3';
    ctx.font = `700 ${Math.round(pw * (isPeacock ? (isSquare ? 0.048 : 0.05) : (isSquare ? 0.052 : 0.056)))}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * (isPeacock ? (isSquare ? 0.205 : 0.205) : (isSquare ? 0.185 : 0.175)));
    ctx.fillStyle = '#FCEFC8';
    ctx.font = `italic 600 ${Math.round(pw * (isSquare ? 0.034 : 0.038))}px "Cormorant Garamond", serif`;
    ctx.fillText(ALBUM_SUBTITLE, pw / 2, ph * (isPeacock ? (isSquare ? 0.252 : 0.248) : (isSquare ? 0.238 : 0.224)));
    ctx.shadowBlur = 0;

    const boxW = isSquare ? pw * 0.36 : pw * 0.44;
    const boxH = boxW * (isSquare ? 1.15 : 1.24);
    const bx = (pw - boxW) / 2;
    const by = ph * (isSquare ? 0.295 : 0.285);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.54)';
    ctx.shadowBlur = 32;
    ctx.fillStyle = tpl.accent;
    if (isPeacock) traceArch(ctx, bx - 9, by - 9, boxW + 18, boxH + 18);
    else traceOctagon(ctx, bx - 10, by - 10, boxW + 20, boxH + 20, 0.13);
    ctx.fill();
    ctx.restore();
    drawCoverImage(ctx, coupleImg, bx, by, boxW, boxH, isPeacock ? 'arch' : 'octagon', 0.15);

    ctx.strokeStyle = `${tpl.accent}BB`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(pw / 2 - 90, ph * 0.79);
    ctx.lineTo(pw / 2 + 90, ph * 0.79);
    ctx.stroke();

    ctx.fillStyle = '#FCEFC8';
    ctx.font = `600 ${Math.round(pw * 0.0175)}px "Inter", sans-serif`;
    ctx.fillText(displayDate, pw / 2, ph * 0.832);
    ctx.fillStyle = '#FFE8A3';
    ctx.font = `italic 500 ${Math.round(pw * 0.025)}px "Cormorant Garamond", serif`;
    ctx.fillText(curatedText, pw / 2, ph * 0.868);
    return;
  }

  if (tpl.id === 'rose') {
    // ── LOTUS ROSE SILK — Blush Handmade Paper + Oval Rose-Gold Cameo ──
    if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.5);
    ctx.textAlign = 'center';
    ctx.fillStyle = tpl.ink;
    ctx.font = `700 ${Math.round(pw * (isSquare ? 0.046 : 0.05))}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * (isSquare ? 0.2 : 0.215));
    ctx.fillStyle = tpl.border;
    ctx.font = `italic 600 ${Math.round(pw * (isSquare ? 0.031 : 0.034))}px "Cormorant Garamond", serif`;
    ctx.fillText(ALBUM_SUBTITLE, pw / 2, ph * (isSquare ? 0.248 : 0.258));

    const ow = isSquare ? pw * 0.36 : pw * 0.43;
    const oh = ow * 1.28;
    const ox = (pw - ow) / 2;
    const oy = ph * (isSquare ? 0.28 : 0.285);
    ctx.save();
    ctx.shadowColor = 'rgba(110, 48, 66, 0.22)';
    ctx.shadowBlur = 28;
    ctx.fillStyle = tpl.accent;
    ctx.beginPath();
    ctx.ellipse(pw / 2, oy + oh / 2, ow / 2 + 10, oh / 2 + 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#FFF9F6';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(pw / 2, oy + oh / 2, ow / 2 + 4, oh / 2 + 4, 0, 0, Math.PI * 2);
    ctx.stroke();
    drawCoverImage(ctx, coupleImg, ox, oy, ow, oh, 'oval', 0.15);

    ctx.fillStyle = tpl.subInk;
    ctx.font = `600 ${Math.round(pw * 0.0165)}px "Inter", sans-serif`;
    ctx.fillText(displayDate, pw / 2, ph * (isSquare ? 0.84 : 0.835));
    ctx.fillStyle = tpl.ink;
    ctx.font = `italic 600 ${Math.round(pw * 0.025)}px "Cormorant Garamond", serif`;
    ctx.fillText(curatedText, pw / 2, ph * (isSquare ? 0.88 : 0.872));
    return;
  }

  if (tpl.id === 'brocade' || tpl.id === 'mallipoo') {
    // ── EXACT INLAID REAL FRAMES (ANGAVASTRAM BROCADE & MADURAI MALLIPOO) ──
    const isBrocade = tpl.id === 'brocade';
    const cottonGrad = ctx.createRadialGradient(pw / 2, ph / 2, pw * 0.1, pw / 2, ph / 2, ph * 0.72);
    cottonGrad.addColorStop(0, isBrocade ? '#F5F2EA' : '#EFE9DC');
    cottonGrad.addColorStop(1, isBrocade ? '#E6E0D2' : '#E3DBC9');
    ctx.fillStyle = cottonGrad;
    ctx.fillRect(0, 0, pw, ph);
    drawPaperGrain(ctx, pw, ph, 0.03);

    const topBand = ph * (isSquare ? 0.14 : 0.12);
    const botBand = ph * (isSquare ? 0.12 : 0.11);
    const availH = ph - topBand - botBand;
    const availW = pw * 0.9;
    const imgRatio = coverBg ? coverBg.width / coverBg.height : 0.75;
    let drawH = availH;
    let drawW = drawH * imgRatio;
    if (drawW > availW) {
      drawW = availW;
      drawH = drawW / imgRatio;
    }
    const drawX = (pw - drawW) / 2;
    const drawY = topBand + (availH - drawH) / 2;

    if (coverBg) ctx.drawImage(coverBg, drawX, drawY, drawW, drawH);
    const win = isBrocade
      ? { x: 0.285, y: 0.268, w: 0.443, h: 0.48 }
      : { x: 0.223, y: 0.22, w: 0.554, h: 0.562 };
    drawCoverImage(ctx, coupleImg, drawX + drawW * win.x, drawY + drawH * win.y, drawW * win.w, drawH * win.h, 'rect', 0.15);

    ctx.strokeStyle = `${tpl.accent}99`;
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, pw - 48, ph - 48);

    const titleColor = tpl.paletteId === 'maroon' ? (isBrocade ? '#0D4347' : '#174236') : tpl.ink;
    ctx.textAlign = 'center';
    ctx.fillStyle = titleColor;
    ctx.font = `700 ${Math.round(pw * (isSquare ? 0.052 : 0.058))}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * (isSquare ? 0.088 : 0.078));
    ctx.font = `italic 600 ${Math.round(pw * (isSquare ? 0.032 : 0.036))}px "Cormorant Garamond", serif`;
    ctx.fillStyle = tpl.border;
    ctx.fillText(ALBUM_SUBTITLE, pw / 2, ph * (isSquare ? 0.13 : 0.112));

    ctx.fillStyle = tpl.subInk;
    ctx.font = `600 ${Math.round(pw * 0.017)}px "Inter", sans-serif`;
    ctx.fillText(displayDate, pw / 2, ph * (isSquare ? 0.916 : 0.922));
    ctx.fillStyle = titleColor;
    ctx.font = `italic 500 ${Math.round(pw * 0.024)}px "Cormorant Garamond", serif`;
    ctx.fillText(curatedText, pw / 2, ph * (isSquare ? 0.955 : 0.954));
    return;
  }

  if (tpl.id === 'kolam') {
    // ── PATTU KOLAM IVORY — Woven Silk + Rekku Borders + Chamfered Gold Mat ──
    if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.5);
    ctx.textAlign = 'center';
    ctx.fillStyle = tpl.ink;
    ctx.font = `700 ${Math.round(pw * (isSquare ? 0.052 : 0.058))}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * (isSquare ? 0.165 : 0.17));
    ctx.fillStyle = tpl.subInk;
    ctx.font = `italic 600 ${Math.round(pw * (isSquare ? 0.033 : 0.037))}px "Cormorant Garamond", serif`;
    ctx.fillText(ALBUM_SUBTITLE, pw / 2, ph * (isSquare ? 0.214 : 0.216));

    const boxW = isSquare ? pw * 0.37 : pw * 0.45;
    const boxH = boxW * 1.18;
    const bx = (pw - boxW) / 2;
    const by = ph * (isSquare ? 0.275 : 0.285);
    ctx.save();
    ctx.shadowColor = 'rgba(84, 58, 22, 0.2)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#CCA03D';
    traceOctagon(ctx, bx - 9, by - 9, boxW + 18, boxH + 18, 0.09);
    ctx.fill();
    ctx.restore();
    drawCoverImage(ctx, coupleImg, bx, by, boxW, boxH, 'octagon', 0.15);

    ctx.fillStyle = tpl.subInk;
    ctx.font = `600 ${Math.round(pw * 0.0165)}px "Inter", sans-serif`;
    ctx.fillText(displayDate, pw / 2, ph * (isSquare ? 0.83 : 0.825));
    ctx.fillStyle = tpl.ink;
    ctx.font = `italic 600 ${Math.round(pw * 0.025)}px "Cormorant Garamond", serif`;
    ctx.fillText(curatedText, pw / 2, ph * (isSquare ? 0.87 : 0.865));
    return;
  }

  if (tpl.id === 'editorial') {
    if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.5);
    ctx.textAlign = 'center';
    ctx.fillStyle = tpl.ink;
    ctx.font = `600 ${Math.round(pw * (isSquare ? 0.05 : 0.056))}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * (isSquare ? 0.165 : 0.175));
    ctx.strokeStyle = tpl.accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(pw / 2 - 58, ph * (isSquare ? 0.195 : 0.2));
    ctx.lineTo(pw / 2 + 58, ph * (isSquare ? 0.195 : 0.2));
    ctx.stroke();
    ctx.fillStyle = tpl.subInk;
    ctx.font = `500 ${Math.round(pw * (isSquare ? 0.019 : 0.021))}px "Inter", sans-serif`;
    ctx.fillText('K A L Y A N A   V A I B H O G A M', pw / 2, ph * (isSquare ? 0.232 : 0.234));

    const boxW = isSquare ? pw * 0.42 : pw * 0.52;
    const boxH = isSquare ? pw * 0.46 : pw * 0.62;
    const bx = (pw - boxW) / 2;
    const by = ph * (isSquare ? 0.278 : 0.285);
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(60,44,24,0.12)';
    ctx.shadowBlur = 24;
    ctx.fillRect(bx - 16, by - 16, boxW + 32, boxH + 32);
    ctx.restore();
    ctx.strokeStyle = `${tpl.accent}AA`;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(bx - 16, by - 16, boxW + 32, boxH + 32);
    drawCoverImage(ctx, coupleImg, bx, by, boxW, boxH, 'rect', 0.15);

    ctx.fillStyle = tpl.subInk;
    ctx.font = `500 ${Math.round(pw * 0.016)}px "Inter", sans-serif`;
    ctx.fillText(displayDate, pw / 2, ph * (isSquare ? 0.855 : 0.848));
    ctx.fillStyle = tpl.ink;
    ctx.font = `italic 500 ${Math.round(pw * 0.025)}px "Cormorant Garamond", serif`;
    ctx.fillText(curatedText, pw / 2, ph * (isSquare ? 0.892 : 0.882));
    return;
  }

  // ── SUNLIT LINEN STORY ──
  if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.5);
  ctx.strokeStyle = `${tpl.border}55`;
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 9]);
  ctx.strokeRect(30, 30, pw - 60, ph - 60);
  ctx.setLineDash([]);

  const leftX = pw * 0.095;
  ctx.textAlign = 'left';
  ctx.fillStyle = tpl.ink;
  ctx.font = `700 ${Math.round(pw * (isSquare ? 0.05 : 0.058))}px "Cormorant Garamond", serif`;
  ctx.fillText('Padmini &', leftX, ph * (isSquare ? 0.2 : 0.155));
  ctx.fillText('Venkatramana', leftX, ph * (isSquare ? 0.258 : 0.205));
  ctx.fillStyle = tpl.border;
  ctx.font = `italic 600 ${Math.round(pw * (isSquare ? 0.032 : 0.038))}px "Cormorant Garamond", serif`;
  ctx.fillText(ALBUM_SUBTITLE, leftX, ph * (isSquare ? 0.308 : 0.252));
  ctx.fillStyle = tpl.accent;
  ctx.fillRect(leftX, ph * (isSquare ? 0.332 : 0.275), 68, 3);

  const pSize = isSquare ? pw * 0.42 : pw * 0.52;
  const px = isSquare ? pw * 0.68 : pw * 0.53;
  const py = isSquare ? ph * 0.56 : ph * 0.55;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(isSquare ? -0.045 : -0.035);
  ctx.fillStyle = '#FFFDF8';
  ctx.shadowColor = 'rgba(42,24,12,0.28)';
  ctx.shadowBlur = 30;
  ctx.fillRect(-pSize / 2 - 20, -pSize / 2 - 20, pSize + 40, pSize + 82);
  ctx.shadowBlur = 0;
  drawCoverImage(ctx, coupleImg, -pSize / 2, -pSize / 2, pSize, pSize, 'rect', 0.15);
  drawWashiTape(ctx, -pSize / 2 + 28, -pSize / 2 - 14, 108, 26, -0.38);
  drawWashiTape(ctx, pSize / 2 - 28, -pSize / 2 - 14, 108, 26, 0.36);
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = tpl.subInk;
  ctx.font = `600 ${Math.round(pw * 0.0165)}px "Inter", sans-serif`;
  ctx.fillText(displayDate, leftX, ph * (isSquare ? 0.855 : 0.885));
  ctx.fillStyle = tpl.ink;
  ctx.font = `italic 600 ${Math.round(pw * 0.028)}px "Cormorant Garamond", serif`;
  ctx.fillText(curatedText, leftX, ph * (isSquare ? 0.902 : 0.922));
}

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
  const isSquare = format !== 'a4';

  const pw = isSquare ? 1200 : 1240;
  const ph = isSquare ? 1200 : 1754;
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

  renderCoverToCanvas(ctx, pw, ph, tpl, { coupleImg, coverBg, kolamRound, kolamDiamond }, compiledBy, formattedDate, isSquare);
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, pw, ph);
  onProgress?.(10);

  // Dedication
  ctx.fillStyle = tpl.bg;
  ctx.fillRect(0, 0, pw, ph);
  drawPaperGrain(ctx, pw, ph, 0.025, tpl.id === 'polaroid');
  drawInteriorThemeBorder(ctx, pw, ph, tpl, kolamRound, kolamDiamond);
  if (kolamDiamond) {
    ctx.save();
    ctx.globalAlpha = 0.88;
    const ks = Math.min(pw, ph) * (isSquare ? 0.22 : 0.24);
    ctx.drawImage(kolamDiamond, (pw - ks) / 2, ph * (isSquare ? 0.14 : 0.18), ks, ks);
    ctx.restore();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = tpl.accent;
  ctx.font = `700 ${Math.round(pw * 0.019)}px "Inter", sans-serif`;
  ctx.fillText(`CURATED FOR ${(compiledBy || 'Guest').toUpperCase()}`, pw / 2, ph * (isSquare ? 0.44 : 0.46));

  ctx.fillStyle = tpl.ink;
  ctx.font = `italic 600 ${Math.round(pw * (isSquare ? 0.032 : 0.035))}px "Cormorant Garamond", serif`;
  const words = (
    dedicationText ||
    `Every photograph here holds a cherished moment from ${COUPLE_FULL_TITLE}'s Kalyana Vaibhogam. May warmth, laughter, and blessings stay with you always.`
  ).split(' ');
  let line = '';
  let ty = ph * (isSquare ? 0.52 : 0.525);
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > pw * 0.68) {
      ctx.fillText(line, pw / 2, ty);
      line = w;
      ty += isSquare ? 46 : 54;
    } else line = test;
  }
  if (line) ctx.fillText(line, pw / 2, ty);
  ctx.fillStyle = tpl.subInk;
  ctx.font = `500 ${Math.round(pw * 0.026)}px "Caveat", cursive`;
  ctx.fillText(`With love, ${COUPLE_FULL_TITLE}`, pw / 2, ty + (isSquare ? 72 : 84));
  drawPageFooter(ctx, pw, ph, tpl, 2, isSquare, false);
  pdf.addPage([pw, ph], 'portrait');
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.88), 'JPEG', 0, 0, pw, ph);

  // Pure-photo spreads
  const spreads = planSmartSpreads(photos);
  let pageNum = 3;
  for (let sIdx = 0; sIdx < spreads.length; sIdx++) {
    const { layout, items } = spreads[sIdx];
    ctx.fillStyle = tpl.bg;
    ctx.fillRect(0, 0, pw, ph);
    drawPaperGrain(ctx, pw, ph, 0.022, tpl.id === 'polaroid');
    drawInteriorThemeBorder(ctx, pw, ph, tpl, kolamRound, kolamDiamond);
    drawPageHeader(ctx, pw, ph, tpl, isSquare);

    const imgs = await Promise.all(
      items.map((p) => loadImageSafe((p.fileId && b64Map[p.fileId]) || p.thumbUrl || p.url))
    );

    const padX = pw * (isSquare ? 0.095 : 0.09);
    const topY = ph * (isSquare ? 0.145 : 0.115);
    const botPad = ph * (isSquare ? 0.115 : 0.095);
    const availW = pw - padX * 2;
    const availH = ph - topY - botPad;

    if (layout === 'single') {
      const boxW = availW * (isSquare ? 0.86 : 0.9);
      const boxH = availH * (isSquare ? 0.9 : 0.84);
      drawFramedPhotoSlot(ctx, imgs[0], (pw - boxW) / 2, topY + (availH - boxH) / 2, boxW, boxH, tpl, tpl.id === 'polaroid' ? -0.015 : 0);
    } else if (layout === 'pair') {
      if (isSquare) {
        const gap = 46;
        const boxW = (availW - gap) / 2;
        const boxH = availH * 0.82;
        const by = topY + (availH - boxH) / 2;
        items.forEach((_, idx) => drawFramedPhotoSlot(ctx, imgs[idx], padX + idx * (boxW + gap), by, boxW, boxH, tpl, tpl.id === 'polaroid' ? (idx === 0 ? -0.024 : 0.024) : 0));
      } else {
        const gap = 52;
        const boxW = availW * 0.92;
        const bx = (pw - boxW) / 2;
        const boxH = (availH - gap) / 2;
        items.forEach((_, idx) => drawFramedPhotoSlot(ctx, imgs[idx], bx, topY + idx * (boxH + gap), boxW, boxH, tpl, tpl.id === 'polaroid' ? (idx === 0 ? -0.016 : 0.016) : 0));
      }
    } else if (layout === 'trio') {
      const gap = isSquare ? 40 : 48;
      const heroH = availH * (isSquare ? 0.49 : 0.5);
      drawFramedPhotoSlot(ctx, imgs[0], padX, topY, availW, heroH, tpl, 0);
      const smW = (availW - gap) / 2;
      const smH = availH - heroH - gap;
      const smY = topY + heroH + gap;
      drawFramedPhotoSlot(ctx, imgs[1], padX, smY, smW, smH, tpl, tpl.id === 'polaroid' ? -0.02 : 0);
      drawFramedPhotoSlot(ctx, imgs[2], padX + smW + gap, smY, smW, smH, tpl, tpl.id === 'polaroid' ? 0.02 : 0);
    } else {
      const gapX = isSquare ? 42 : 44;
      const gapY = isSquare ? 42 : 50;
      const cw = (availW - gapX) / 2;
      const ch = (availH - gapY) / 2;
      items.forEach((_, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        drawFramedPhotoSlot(ctx, imgs[idx], padX + col * (cw + gapX), topY + row * (ch + gapY), cw, ch, tpl, tpl.id === 'polaroid' ? (idx % 2 === 0 ? -0.016 : 0.016) : 0);
      });
    }

    drawPageFooter(ctx, pw, ph, tpl, pageNum++, isSquare, false);
    pdf.addPage([pw, ph], 'portrait');
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.89), 'JPEG', 0, 0, pw, ph);
    onProgress?.(Math.min(92, Math.round(14 + ((sIdx + 1) / Math.max(1, spreads.length)) * 78)));
  }

  // Closing blessing
  if (coverBg && tpl.isDarkCover) {
    drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.45);
    ctx.fillStyle = tpl.id === 'gopuram' ? 'rgba(72, 36, 4, 0.62)' : 'rgba(18, 8, 12, 0.58)';
    ctx.fillRect(0, 0, pw, ph);
  } else {
    ctx.fillStyle = tpl.bg;
    ctx.fillRect(0, 0, pw, ph);
    drawPaperGrain(ctx, pw, ph, 0.025, tpl.id === 'polaroid');
    drawInteriorThemeBorder(ctx, pw, ph, tpl, kolamRound, kolamDiamond);
  }
  const endInk = tpl.isDarkCover ? '#FFE8A3' : tpl.ink;
  if (kolamRound) {
    const ks = Math.min(pw, ph) * 0.22;
    ctx.drawImage(kolamRound, (pw - ks) / 2, ph * 0.22, ks, ks);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = endInk;
  ctx.font = `700 ${Math.round(pw * 0.054)}px "Noto Serif Tamil", "Cormorant Garamond", serif`;
  ctx.fillText('வாழ்க வளமுடன்', pw / 2, ph * 0.54);
  ctx.font = `600 ${Math.round(pw * 0.036)}px "Cormorant Garamond", serif`;
  ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * 0.615);
  ctx.font = `italic 500 ${Math.round(pw * 0.028)}px "Cormorant Garamond", serif`;
  ctx.fillText(ALBUM_SUBTITLE, pw / 2, ph * 0.665);

  pdf.addPage([pw, ph], 'portrait');
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.89), 'JPEG', 0, 0, pw, ph);
  onProgress?.(100);

  const safeName = (compiledBy || 'Guest').replace(/[^a-zA-Z0-9]+/g, '-');
  return {
    blob: pdf.output('blob'),
    fileName: `${CONFIG.couplePdfPrefix}-${templateId}-${format}-${safeName}.pdf`,
    type: 'pdf',
  };
}

export async function buildWeddingFlipbookHtml({
  photos,
  templateId = 'heirloom',
  paletteId = null,
  format = 'square',
  compiledBy = 'Guest',
  formattedDate = '',
  onProgress,
}) {
  const tpl = resolvePalette(templateId, paletteId);
  const spreads = planSmartSpreads(photos);
  const isSquare = format !== 'a4';
  onProgress?.(25);
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const coupleSrc = `${origin}${CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg'}`;
  const dateStr = formattedDate || 'Wednesday, 20 January 2027';

  const renderCoverBody = () => {
    if (tpl.id === 'gopuram') {
      return `<div class="bg-gold"></div><div class="veil-gopuram"></div><div class="gopuram-frame"><div class="top-title"><h1>${COUPLE_FULL_TITLE}</h1><p class="sub">${ALBUM_SUBTITLE}</p></div><div class="low-cluster"><div class="halo-wrap"><div class="medallion-circle"><img src="${coupleSrc}" alt=""/></div></div><p class="date">${dateStr}</p><p class="for">Curated for ${compiledBy}</p></div></div>`;
    }
    if (tpl.id === 'brocade' || tpl.id === 'mallipoo') {
      const win = tpl.id === 'brocade' ? 'left:28.5%;top:26.8%;width:44.3%;height:48%' : 'left:22.3%;top:22%;width:55.4%;height:56.2%';
      return `<div class="inlay-wrap"><div class="top-title dark"><h1>${COUPLE_FULL_TITLE}</h1><p class="sub">${ALBUM_SUBTITLE}</p></div><div class="inlay-stage"><img class="frame-art" src="${origin}${tpl.coverImg}" alt=""/><img class="inlay" style="${win}" src="${coupleSrc}" alt=""/></div><div class="bot-meta dark"><p class="date">${dateStr}</p><p class="for">Curated for ${compiledBy}</p></div></div>`;
    }
    if (tpl.id === 'polaroid') {
      return `<div class="polaroid-wrap"><div class="left-title"><h1>Padmini &amp;<br/>Venkatramana</h1><p class="sub">${ALBUM_SUBTITLE}</p><div class="bar"></div><p class="date">${dateStr}</p><p class="for">Curated for ${compiledBy}</p></div><div class="polaroid-card"><span class="tape t1"></span><span class="tape t2"></span><img src="${coupleSrc}" alt=""/></div></div>`;
    }
    if (tpl.id === 'rose') {
      return `<div class="editorial-wrap"><div class="top-title dark"><h1>${COUPLE_FULL_TITLE}</h1><p class="sub">${ALBUM_SUBTITLE}</p></div><div class="oval-bezel"><img src="${coupleSrc}" alt=""/></div><div class="bot-meta dark"><p class="date">${dateStr}</p><p class="for">Curated for ${compiledBy}</p></div></div>`;
    }
    if (tpl.id === 'kolam') {
      return `<div class="editorial-wrap"><div class="top-title dark"><h1>${COUPLE_FULL_TITLE}</h1><p class="sub">${ALBUM_SUBTITLE}</p></div><div class="chamfer-outer"><img src="${coupleSrc}" alt=""/></div><div class="bot-meta dark"><p class="date">${dateStr}</p><p class="for">Curated for ${compiledBy}</p></div></div>`;
    }
    if (tpl.id === 'editorial') {
      return `<div class="editorial-wrap"><div class="top-title dark"><h1>${COUPLE_FULL_TITLE}</h1><div class="rule"></div><p class="sub tracked">${ALBUM_SUBTITLE}</p></div><div class="museum-mat"><img src="${coupleSrc}" alt=""/></div><div class="bot-meta dark"><p class="date">${dateStr}</p><p class="for">Curated for ${compiledBy}</p></div></div>`;
    }
    const shapeCls = tpl.id === 'peacock' ? 'arch-outer' : 'octagon-outer';
    return `<div class="veil-silk"></div><div class="inner-silk"><div class="top-title"><h1>${COUPLE_FULL_TITLE}</h1><p class="sub">${ALBUM_SUBTITLE}</p></div><div class="${shapeCls}"><div class="inner-img"><img src="${coupleSrc}" alt=""/></div></div><div class="bot-meta"><div class="rule"></div><p class="date">${dateStr}</p><p class="for">Curated for ${compiledBy}</p></div></div>`;
  };

  const pages = [
    `<section class="page cover cover-${tpl.id}" style="${tpl.id === 'mallipoo' || tpl.id === 'brocade' || tpl.id === 'gopuram' ? '' : `background-image:url('${origin}${tpl.coverImg}')`}">${renderCoverBody()}</section>`,
    ...spreads.map(
      (sp, idx) => `<section class="page spread tpl-${tpl.id}"><div class="frame"><div class="head"><span>${COUPLE_FULL_TITLE} · ${ALBUM_SUBTITLE}</span></div><div class="grid ${sp.layout} ${isSquare ? 'is-sq' : 'is-a4'}">${sp.items.map((p) => `<figure><img src="${p.url || p.thumbUrl}" alt=""/></figure>`).join('')}</div><div class="foot">— ${String(idx + 2).padStart(2, '0')} —</div></div></section>`
    ),
    `<section class="page closing tpl-${tpl.id}"><div class="frame center"><img class="kolam" src="${origin}/opening/parts/kolam-round-gold.webp" alt=""/><h2 style="font-size:2.3rem">வாழ்க வளமுடன்</h2><p class="names">${COUPLE_FULL_TITLE}</p><p class="note">${ALBUM_SUBTITLE}</p></div></section>`,
  ];
  onProgress?.(90);

  const bookSize = isSquare ? 'min(90vw,620px);height:min(82vh,620px)' : 'min(88vw,540px);height:min(82vh,760px)';
  const html = `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${COUPLE_FULL_TITLE} — ${ALBUM_SUBTITLE}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#1A0D10;color:${tpl.ink};font-family:Georgia,serif;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;padding:16px}
.book{position:relative;width:${bookSize};perspective:1800px}
.page{position:absolute;inset:0;background:${tpl.bg};border:3px solid ${tpl.accent};border-radius:18px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.55);transition:transform .55s cubic-bezier(.22,1,.36,1),opacity .4s;opacity:0;pointer-events:none;transform:rotateY(-18deg) scale(.97)}
.page.active{opacity:1;pointer-events:auto;transform:rotateY(0) scale(1)}
.cover{background-size:cover;background-position:center}
.bg-gold{position:absolute;inset:0;background:url('${origin}${tpl.coverImg}') center/cover;filter:brightness(1.08) saturate(1.28) sepia(.16)}
.veil-gopuram{position:absolute;inset:0;background:linear-gradient(180deg,rgba(92,48,8,.56) 0%,rgba(222,166,46,.14) 24%,rgba(255,226,128,.12) 52%,rgba(138,82,14,.34) 76%,rgba(72,36,4,.78) 100%)}
.veil-silk{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 44%,rgba(10,10,10,.06),rgba(10,6,8,.46))}
.inner-silk,.gopuram-frame,.editorial-wrap,.inlay-wrap{position:relative;z-index:2;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:8% 8%;text-align:center}
.gopuram-frame{border:2px solid #FCE18A;margin:14px;height:calc(100% - 28px);padding:5% 6%}
.top-title h1{margin:0;font-size:clamp(1.25rem,3.4vw,2rem);color:#FFF0B2;text-shadow:0 2px 12px rgba(46,20,2,.85);white-space:nowrap}
.top-title.dark h1{color:${tpl.ink};text-shadow:none}.sub{margin:3px 0 0;font-style:italic;font-size:clamp(.88rem,2vw,1.2rem);color:#FFF9DF}.top-title.dark .sub{color:${tpl.border}}
.sub.tracked{font-style:normal;text-transform:uppercase;letter-spacing:.26em;font-size:.7rem;color:${tpl.subInk}}
.octagon-outer{width:${isSquare ? '38%' : '46%'};aspect-ratio:3/3.6;background:${tpl.accent};padding:5px;clip-path:polygon(13% 0%,87% 0%,100% 11%,100% 89%,87% 100%,13% 100%,0% 89%,0% 11%)}
.arch-outer{width:${isSquare ? '38%' : '46%'};aspect-ratio:3/3.6;background:${tpl.accent};padding:5px;border-radius:999px 999px 10px 10px}
.oval-bezel{width:${isSquare ? '38%' : '44%'};aspect-ratio:3/3.8;border-radius:50%;overflow:hidden;border:5px solid ${tpl.accent};box-shadow:0 12px 28px rgba(110,48,66,.22)}
.chamfer-outer{width:${isSquare ? '38%' : '45%'};aspect-ratio:3/3.5;overflow:hidden;border:4px solid ${tpl.accent};clip-path:polygon(9% 0%,91% 0%,100% 9%,100% 91%,91% 100%,9% 100%,0% 91%,0% 9%)}
.inner-img{width:100%;height:100%;overflow:hidden;clip-path:inherit;border-radius:inherit}.inner-img img,.oval-bezel img,.chamfer-outer img,.medallion-circle img,.museum-mat img,.polaroid-card img{width:100%;height:100%;object-fit:cover;object-position:top}
.low-cluster{display:flex;flex-direction:column;align-items:center;gap:6px}.halo-wrap{padding:10px;border-radius:50%;background:radial-gradient(circle,rgba(255,224,122,.65) 0%,rgba(255,204,84,0) 72%)}
.medallion-circle{width:${isSquare ? '128px' : '156px'};aspect-ratio:1/1;border-radius:50%;overflow:hidden;border:4px solid #FCE18A;box-shadow:0 10px 26px rgba(66,36,4,.58)}
.cover-mallipoo,.cover-brocade{background:radial-gradient(circle,#F4EFE3,#E3DBC9)}.inlay-stage{position:relative;height:68%;aspect-ratio:3/4;max-width:86%}.frame-art{width:100%;height:100%;object-fit:contain;display:block}.inlay{position:absolute;object-fit:cover;object-position:top}
.rule{width:96px;height:1.5px;background:${tpl.accent};margin:6px auto}.museum-mat{width:${isSquare ? '48%' : '58%'};aspect-ratio:4/4.6;background:#fff;padding:12px;border:1px solid ${tpl.accent}}
.polaroid-wrap{height:100%;display:flex;align-items:center;justify-content:space-between;padding:8% 8%;gap:16px}.left-title h1{margin:0;font-size:clamp(1.3rem,3vw,1.9rem);line-height:1.12;color:${tpl.ink}}.bar{width:46px;height:3px;background:${tpl.accent};margin:10px 0}
.polaroid-card{position:relative;width:48%;background:#FFFDF8;padding:10px 10px 30px;transform:rotate(-3deg);box-shadow:0 16px 36px rgba(42,24,12,.25);aspect-ratio:1/1.12}.tape{position:absolute;top:-10px;width:54px;height:14px;background:rgba(235,204,122,.85)}.t1{left:8px;transform:rotate(-20deg)}.t2{right:8px;transform:rotate(18deg)}
.date{font-size:.66rem;letter-spacing:.14em;text-transform:uppercase;color:#FFE89B;margin:4px 0 0}.for{font-style:italic;font-size:.82rem;color:#FFF9DF;margin:2px 0 0}.dark .date,.dark .for,.left-title .date,.left-title .for{color:${tpl.subInk}}
.frame{height:calc(100% - 28px);margin:14px;border:2px solid ${tpl.accent};border-radius:10px;padding:16px;display:flex;flex-direction:column}.tpl-polaroid .frame{border-style:dashed;border-color:${tpl.border}88}
.head,.foot{text-align:center;font-size:.62rem;letter-spacing:.18em;text-transform:uppercase;color:${tpl.subInk}}.head{margin-bottom:10px}.foot{margin-top:8px}
.grid{flex:1;display:grid;gap:12px;min-height:0}.grid.pair.is-sq,.grid.quad{grid-template-columns:1fr 1fr}.grid.pair.is-a4{grid-template-columns:1fr;grid-template-rows:1fr 1fr}.grid.trio{grid-template-columns:1fr 1fr}.grid.trio figure:first-child{grid-column:span 2}
figure{margin:0;background:#fff;padding:8px;border:1px solid ${tpl.accent}88;display:flex;min-height:0}figure img{width:100%;height:100%;object-fit:cover;object-position:50% 20%}
.center{align-items:center;justify-content:center;text-align:center;background:${tpl.isDarkCover ? tpl.coverColor : tpl.bg};color:${tpl.isDarkCover ? '#FFE8A3' : tpl.ink}}.kolam{width:120px;opacity:.9;margin-bottom:12px}.names{font-size:1.5rem;margin:.3em 0}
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
    fileName: `${CONFIG.couplePdfPrefix}-${templateId}-${format}-flipbook-${safeName}.html`,
    type: 'html',
  };
}
