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
    id: 'gopuram',
    label: 'Golden Gopuram',
    desc: 'Full liquid-gold Srirangam Rajagopuram, carved gold banner & grounded temple plinth',
    coverImg: '/mandapam/mandapam-dawn.jpg',
    bg: '#FDF3D2',
    coverColor: '#784806',
    coverInk: '#FFF2B8',
    ink: '#543006',
    subInk: '#8C5C14',
    accent: '#E8B93C',
    border: '#B87D10',
    badge: 'Full Gold',
    isDarkCover: true,
  },
  {
    id: 'peacock',
    label: 'Royal Peacock',
    desc: 'Deep sapphire-teal silk with golden peacock feather fans & tall gilded arch',
    coverImg: '/album/cover-peacock.jpg',
    bg: '#ECF5F4',
    coverColor: '#06383E',
    coverInk: '#FCE8A4',
    ink: '#073B40',
    subInk: '#2F6A6E',
    accent: '#DFB64C',
    border: '#0B5E63',
    badge: 'Peacock Zari',
    isDarkCover: true,
  },
  {
    id: 'kolam',
    label: 'Sikku Kolam',
    desc: 'Traditional semman terracotta red & crisp rice-flour Sikku Kolams across every page',
    coverImg: '',
    bg: '#FAF0E8',
    coverColor: '#6F1F16',
    coverInk: '#FFF8EB',
    ink: '#6B1F16',
    subInk: '#8F463B',
    accent: '#FFF6E8',
    border: '#7A2319',
    badge: 'Heritage Kolam',
    isDarkCover: true,
  },
  {
    id: 'mallipoo',
    label: 'Madurai Mallipoo',
    desc: 'Fresh white jasmine garland & rosebuds on soft botanical sage cotton paper',
    coverImg: '/thamboolam/frame-mallipoo.jpg',
    bg: '#F0F6EE',
    coverColor: '#E5EFE3',
    coverInk: '#174A36',
    ink: '#174A36',
    subInk: '#4B6F5C',
    accent: '#C4A03E',
    border: '#2B684E',
    badge: 'Fresh Jasmine',
    isDarkCover: false,
  },
  {
    id: 'heirloom',
    label: 'Kanjeevaram Silk',
    desc: 'Woven wine-crimson raw silk zari, double-gold octagon & rekku temple borders',
    coverImg: '/album/cover-kanjeevaram.jpg',
    bg: '#FAF3E4',
    coverColor: '#4E0A1D',
    coverInk: '#FFE8A3',
    ink: '#3D0D1A',
    subInk: '#7A4F2B',
    accent: '#D4AF37',
    border: '#7A1833',
    badge: 'Crimson Zari',
    isDarkCover: true,
  },
  {
    id: 'rose',
    label: 'Lotus Rose Silk',
    desc: 'Soft blush-rose handmade book with rose-gold lotus vines & oval cameo medallion',
    coverImg: '/album/cover-lotus-rose.jpg',
    bg: '#FCF1F3',
    coverColor: '#ECCFD1',
    coverInk: '#5E1E32',
    ink: '#5E1E32',
    subInk: '#8E5868',
    accent: '#C98E63',
    border: '#9A3F5B',
    badge: 'Blush Cameo',
    isDarkCover: false,
  },
  {
    id: 'angavastram',
    label: 'Pattu Angavastram',
    desc: 'Realistic ivory kora-silk weave draped with broad maroon & gold korvai border',
    coverImg: '',
    bg: '#FBF5E8',
    coverColor: '#F5ECDA',
    coverInk: '#6E132C',
    ink: '#6E132C',
    subInk: '#7A5434',
    accent: '#C8941F',
    border: '#7A1833',
    badge: 'Silk Korvai',
    isDarkCover: false,
  },
  {
    id: 'indigo',
    label: 'Midnight Tanjore',
    desc: 'Deep twilight indigo velvet, asymmetric editorial split & celestial gold stars',
    coverImg: '',
    bg: '#EDF2F9',
    coverColor: '#0B1A3D',
    coverInk: '#F5D67B',
    ink: '#10244E',
    subInk: '#4A5D85',
    accent: '#E8C563',
    border: '#1B356B',
    badge: 'Twilight Gold',
    isDarkCover: true,
  },
  {
    id: 'polaroid',
    label: 'Sunlit Linen',
    desc: 'Warm oatmeal linen, left-aligned typography, tilted Polaroid & gold washi tape',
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
  if (!pal || pal.id === 'default') return { ...tpl, paletteName: 'Theme Classic', tintHex: tpl.border, paletteId: 'classic' };
  // Preserve each theme's distinct signature mood when default maroon is active
  if (pal.id === 'maroon' && ['gopuram', 'peacock', 'kolam', 'mallipoo', 'rose', 'angavastram', 'indigo', 'polaroid'].includes(tpl.id)) {
    return { ...tpl, paletteName: 'Theme Classic', tintHex: tpl.border, paletteId: 'maroon' };
  }
  return {
    ...tpl,
    paletteId: pal.id,
    paletteName: pal.name,
    accent: tpl.id === 'kolam' ? '#FFF6E8' : pal.gold,
    border: pal.primary,
    tintHex: pal.primary,
    ink: tpl.id === 'gopuram' ? '#543006' : pal.ink,
    subInk: tpl.id === 'gopuram' ? '#8C5C14' : pal.sub,
    coverColor: tpl.isDarkCover ? pal.deep : tpl.coverColor,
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
    ctx.strokeStyle = 'rgba(116, 86, 56, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 14) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 14) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }
  ctx.fillStyle = `rgba(92, 64, 38, ${alpha})`;
  for (let i = 0; i < 950; i++) {
    ctx.fillRect((i * 197.3) % w, (i * 353.7) % h, 1.7, 1.7);
  }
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

function drawOrnateCorner(ctx, x, y, sx, sy, color, size = 36) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(0, size); ctx.quadraticCurveTo(0, 0, size, 0); ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(8, size * 0.78); ctx.quadraticCurveTo(8, 8, size * 0.78, 8); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawPeacockFeather(ctx, x, y, rot = 0, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  // Subtle gold stem + wispy outer plume
  ctx.strokeStyle = 'rgba(223, 182, 76, 0.7)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, 32); ctx.quadraticCurveTo(2, 8, 0, -28); ctx.stroke();
  // Outer iridescent green oval
  ctx.fillStyle = '#0F766E';
  ctx.beginPath(); ctx.ellipse(0, -14, 15, 22, 0, 0, Math.PI * 2); ctx.fill();
  // Antique gold ring
  ctx.fillStyle = '#E8BE52';
  ctx.beginPath(); ctx.ellipse(0, -16, 10.5, 14.5, 0, 0, Math.PI * 2); ctx.fill();
  // Deep sapphire eye
  ctx.fillStyle = '#123A78';
  ctx.beginPath(); ctx.ellipse(0, -17, 6.5, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Tiny luminous highlight
  ctx.fillStyle = '#FCEEA6';
  ctx.beginPath(); ctx.arc(-2, -19, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawJasmineRosette(ctx, cx, cy, scale = 1, petalColor = '#FFFDF8', centerColor = '#E89AB0') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#2F6A46';
  ctx.beginPath(); ctx.ellipse(-14, 5, 12, 4.8, -0.45, 0, Math.PI * 2); ctx.ellipse(14, -5, 12, 4.8, -0.45, 0, Math.PI * 2); ctx.fill();
  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = petalColor;
    ctx.beginPath(); ctx.ellipse(Math.cos(a) * 6.8, Math.sin(a) * 6.8, 6.4, 4, a, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawStar4(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.3;
    ctx[i === 0 ? 'moveTo' : 'lineTo'](cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function traceOctagon(ctx, x, y, w, h, cutRatio = 0.13) {
  const cx = w * cutRatio;
  const cy = h * cutRatio;
  ctx.beginPath();
  ctx.moveTo(x + cx, y); ctx.lineTo(x + w - cx, y); ctx.lineTo(x + w, y + cy);
  ctx.lineTo(x + w, y + h - cy); ctx.lineTo(x + w - cx, y + h); ctx.lineTo(x + cx, y + h);
  ctx.lineTo(x, y + h - cy); ctx.lineTo(x, y + cy); ctx.closePath();
}

function traceArch(ctx, x, y, w, h) {
  const r = Math.min(w / 2, h * 0.44);
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x + w / 2, y - r * 0.32, x + w, y + r);
  ctx.lineTo(x + w, y + h); ctx.closePath();
}

function drawKorvaiBand(ctx, x, y, w, h, horizontal, maroon, gold) {
  ctx.save();
  ctx.fillStyle = maroon;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = gold;
  if (horizontal) {
    ctx.fillRect(x, y + 6, w, 4);
    ctx.fillRect(x, y + h - 10, w, 4);
    ctx.fillRect(x, y + h * 0.5 - 1.5, w, 3);
    drawRekkuStrip(ctx, x, y - 10, w, true, maroon, 22, 10);
    drawRekkuStrip(ctx, x, y, w, true, gold, 18, 6);
  } else {
    ctx.fillRect(x + 6, y, 4, h);
    ctx.fillRect(x + w - 10, y, 4, h);
    ctx.fillRect(x + w * 0.5 - 1.5, y, 3, h);
    drawRekkuStrip(ctx, x + w, y, h, false, maroon, 24, 12);
    drawRekkuStrip(ctx, x + w - 10, y, h, false, gold, 20, -6);
  }
  ctx.restore();
}

function drawKolamScreened(ctx, img, x, y, size, alpha = 0.25) {
  if (!img) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, x, y, size, size);
  ctx.restore();
}

/** Unique interior page aesthetic for ALL 9 themes! */
function drawInteriorThemeBorder(ctx, w, h, tpl, kolamRound = null, kolamDiamond = null, kolamWhiteRound = null, kolamWhiteDiamond = null) {
  ctx.save();
  const m = Math.round(Math.min(w, h) * 0.028);

  if (tpl.id === 'gopuram') {
    const g = ctx.createRadialGradient(w / 2, h * 0.42, 40, w / 2, h / 2, h * 0.72);
    g.addColorStop(0, '#FFF8E2');
    g.addColorStop(1, '#F1D48A');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    if (kolamRound) {
      ctx.save(); ctx.globalAlpha = 0.1;
      const ks = Math.min(w, h) * 0.56;
      ctx.drawImage(kolamRound, (w - ks) / 2, (h - ks) / 2, ks, ks);
      ctx.restore();
    }
    ctx.strokeStyle = '#B87D10'; ctx.lineWidth = 10; ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = '#FCE18A'; ctx.lineWidth = 3; ctx.strokeRect(30, 30, w - 60, h - 60);
    drawOrnateCorner(ctx, 30, 30, 1, 1, '#9E680A', 40);
    drawOrnateCorner(ctx, w - 30, 30, -1, 1, '#9E680A', 40);
    drawOrnateCorner(ctx, 30, h - 30, 1, -1, '#9E680A', 40);
    drawOrnateCorner(ctx, w - 30, h - 30, -1, -1, '#9E680A', 40);
  } else if (tpl.id === 'peacock') {
    ctx.strokeStyle = '#0B5E63'; ctx.lineWidth = 7; ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.strokeStyle = '#DFB64C'; ctx.lineWidth = 2.4; ctx.strokeRect(m + 12, m + 12, w - (m + 12) * 2, h - (m + 12) * 2);
    drawPeacockFeather(ctx, m + 34, m + 34, -0.78, 0.72);
    drawPeacockFeather(ctx, w - m - 34, m + 34, 0.78, 0.72);
    drawPeacockFeather(ctx, m + 34, h - m - 34, -2.35, 0.72);
    drawPeacockFeather(ctx, w - m - 34, h - m - 34, 2.35, 0.72);
  } else if (tpl.id === 'kolam') {
    // Rich terracotta semman top & bottom bands with REAL white Sikku Kolams + central watermark!
    const bandH = Math.round(h * 0.072);
    ctx.fillStyle = '#6F1F16';
    ctx.fillRect(0, 0, w, bandH);
    ctx.fillRect(0, h - bandH, w, bandH);
    // Crisp white dashed edges matching traditional porch borders
    ctx.strokeStyle = 'rgba(255, 246, 232, 0.65)'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 8]);
    ctx.beginPath(); ctx.moveTo(0, bandH); ctx.lineTo(w, bandH); ctx.moveTo(0, h - bandH); ctx.lineTo(w, h - bandH); ctx.stroke();
    ctx.setLineDash([]);
    const ksBand = Math.round(bandH * 0.84);
    const topYBand = Math.round((bandH - ksBand) / 2);
    const botYBand = h - bandH + topYBand;
    [w * 0.06, w * 0.28, w * 0.5 - ksBand / 2, w * 0.72 - ksBand, w * 0.94 - ksBand].forEach((bx, idx) => {
      const img = idx === 2 ? kolamWhiteRound : kolamWhiteDiamond;
      drawKolamScreened(ctx, img, bx, topYBand, ksBand, idx % 2 === 0 ? 0.95 : 0.75);
      drawKolamScreened(ctx, img, bx, botYBand, ksBand, idx % 2 === 0 ? 0.95 : 0.75);
    });
    if (kolamRound) {
      ctx.save(); ctx.globalAlpha = 0.09;
      const ks = Math.min(w, h) * 0.58;
      ctx.drawImage(kolamRound, (w - ks) / 2, (h - ks) / 2, ks, ks);
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(111, 31, 22, 0.42)'; ctx.lineWidth = 2; ctx.setLineDash([4, 8]);
    ctx.strokeRect(24, bandH + 14, w - 48, h - bandH * 2 - 28);
    ctx.setLineDash([]);
  } else if (tpl.id === 'mallipoo') {
    ctx.strokeStyle = '#2B684E66'; ctx.lineWidth = 2; ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.strokeStyle = '#C4A03E'; ctx.lineWidth = 1.6; ctx.strokeRect(m + 12, m + 12, w - (m + 12) * 2, h - (m + 12) * 2);
    drawJasmineRosette(ctx, m + 20, m + 20, 1.2);
    drawJasmineRosette(ctx, w - m - 20, m + 20, 1.2);
    drawJasmineRosette(ctx, m + 20, h - m - 20, 1.2);
    drawJasmineRosette(ctx, w - m - 20, h - m - 20, 1.2);
  } else if (tpl.id === 'heirloom') {
    ctx.strokeStyle = tpl.border; ctx.lineWidth = 8; ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.strokeStyle = tpl.accent; ctx.lineWidth = 2.6; ctx.strokeRect(m + 14, m + 14, w - (m + 14) * 2, h - (m + 14) * 2);
    ctx.globalAlpha = 0.34;
    drawRekkuStrip(ctx, m + 20, m + 16, w - (m + 20) * 2, true, tpl.border, 22, 8);
    drawRekkuStrip(ctx, m + 20, h - m - 16, w - (m + 20) * 2, true, tpl.border, 22, -8);
    ctx.globalAlpha = 1;
    drawOrnateCorner(ctx, m + 14, m + 14, 1, 1, tpl.accent, 42);
    drawOrnateCorner(ctx, w - m - 14, m + 14, -1, 1, tpl.accent, 42);
    drawOrnateCorner(ctx, m + 14, h - m - 14, 1, -1, tpl.accent, 42);
    drawOrnateCorner(ctx, w - m - 14, h - m - 14, -1, -1, tpl.accent, 42);
  } else if (tpl.id === 'rose') {
    ctx.strokeStyle = '#C98E63'; ctx.lineWidth = 2.4; ctx.strokeRect(m + 4, m + 4, w - (m + 4) * 2, h - (m + 4) * 2);
    ctx.strokeStyle = '#9A3F5B33'; ctx.lineWidth = 1.4; ctx.strokeRect(m + 16, m + 16, w - (m + 16) * 2, h - (m + 16) * 2);
    drawJasmineRosette(ctx, m + 22, m + 22, 1.15, '#FBE2E8', '#9A3F5B');
    drawJasmineRosette(ctx, w - m - 22, m + 22, 1.15, '#FBE2E8', '#9A3F5B');
    drawJasmineRosette(ctx, m + 22, h - m - 22, 1.15, '#FBE2E8', '#9A3F5B');
    drawJasmineRosette(ctx, w - m - 22, h - m - 22, 1.15, '#FBE2E8', '#9A3F5B');
  } else if (tpl.id === 'angavastram') {
    // Authentic handloom kora silk weave + maroon & gold korvai border running down left edge!
    drawPaperGrain(ctx, w, h, 0.025, true);
    drawKorvaiBand(ctx, 0, 0, Math.round(w * 0.048), h, false, '#7A1833', '#D4A12E');
    ctx.strokeStyle = '#C8941F88'; ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(w * 0.068), 28, w - Math.round(w * 0.098), h - 56);
  } else if (tpl.id === 'indigo') {
    ctx.strokeStyle = '#1B356B'; ctx.lineWidth = 6; ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.strokeStyle = '#E8C563'; ctx.lineWidth = 2; ctx.strokeRect(m + 12, m + 12, w - (m + 12) * 2, h - (m + 12) * 2);
    drawStar4(ctx, m + 30, m + 30, 12, '#C9A136');
    drawStar4(ctx, w - m - 30, m + 30, 12, '#C9A136');
    drawStar4(ctx, m + 30, h - m - 30, 12, '#C9A136');
    drawStar4(ctx, w - m - 30, h - m - 30, 12, '#C9A136');
  } else {
    ctx.strokeStyle = '#8E624066'; ctx.lineWidth = 2.4; ctx.setLineDash([12, 9]);
    ctx.strokeRect(m + 6, m + 6, w - (m + 6) * 2, h - (m + 6) * 2);
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawCoverImage(ctx, img, x, y, boxW, boxH, mode = 'rect', yAlign = 0.2) {
  ctx.save();
  if (mode === 'octagon') traceOctagon(ctx, x, y, boxW, boxH, 0.13);
  else if (mode === 'arch') traceArch(ctx, x, y, boxW, boxH);
  else if (mode === 'oval') { ctx.beginPath(); ctx.ellipse(x + boxW / 2, y + boxH / 2, boxW / 2, boxH / 2, 0, 0, Math.PI * 2); ctx.closePath(); }
  else if (mode === 'circle') { ctx.beginPath(); ctx.arc(x + boxW / 2, y + boxH / 2, Math.min(boxW, boxH) / 2, 0, Math.PI * 2); ctx.closePath(); }
  else { ctx.beginPath(); ctx.rect(x, y, boxW, boxH); }
  ctx.clip();
  if (img) {
    const ir = img.width / img.height;
    const br = boxW / boxH;
    let dw = boxW, dh = boxH, dx = x, dy = y;
    if (ir > br) { dw = boxH * ir; dx = x - (dw - boxW) / 2; }
    else { dh = boxW / ir; dy = y - (dh - boxH) * yAlign; }
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = '#E6DAC6'; ctx.fillRect(x, y, boxW, boxH);
  }
  ctx.restore();
}

function drawWashiTape(ctx, x, y, w, h, rot = -0.14) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(235, 204, 122, 0.86)';
  ctx.shadowColor = 'rgba(0,0,0,0.14)'; ctx.shadowBlur = 6;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

function drawPageHeader(ctx, w, h, tpl, isSquare) {
  ctx.save();
  const y = Math.round(h * (tpl.id === 'kolam' ? (isSquare ? 0.118 : 0.105) : (isSquare ? 0.088 : 0.072)));
  const cx = tpl.id === 'angavastram' ? w * 0.525 : w / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = tpl.subInk;
  ctx.font = `600 ${Math.round(w * 0.015)}px "Inter", sans-serif`;
  ctx.fillText(`${COUPLE_FULL_TITLE.toUpperCase()}   ·   ${ALBUM_SUBTITLE.toUpperCase()}`, cx, y);
  ctx.restore();
}

function drawPageFooter(ctx, w, h, tpl, pageNum, isSquare) {
  ctx.save();
  const y = h - Math.round(h * (tpl.id === 'kolam' ? (isSquare ? 0.095 : 0.082) : (isSquare ? 0.068 : 0.056)));
  const cx = tpl.id === 'angavastram' ? w * 0.525 : w / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = tpl.subInk;
  ctx.font = `600 ${Math.round(w * 0.0145)}px "Inter", sans-serif`;
  ctx.fillText(`—  ${String(pageNum).padStart(2, '0')}  —`, cx, y);
  ctx.restore();
}

function drawFramedPhotoSlot(ctx, img, bx, by, boxW, boxH, tpl, rot = 0) {
  ctx.save();
  const isPolaroid = tpl.id === 'polaroid';
  if (rot !== 0) { ctx.translate(bx + boxW / 2, by + boxH / 2); ctx.rotate(rot); bx = -boxW / 2; by = -boxH / 2; }
  const mat = isPolaroid ? 16 : 12;
  const botMat = isPolaroid ? 26 : mat;
  ctx.shadowColor = isPolaroid ? 'rgba(42,24,12,0.22)' : 'rgba(42,20,10,0.14)';
  ctx.shadowBlur = isPolaroid ? 24 : 18; ctx.shadowOffsetY = isPolaroid ? 10 : 6;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(bx - mat, by - mat, boxW + mat * 2, boxH + mat + botMat);
  ctx.shadowColor = 'transparent';
  if (!isPolaroid) {
    ctx.strokeStyle = tpl.id === 'kolam' ? '#8F463B' : tpl.accent;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(bx - mat, by - mat, boxW + mat * 2, boxH + mat + botMat);
  }
  drawCoverImage(ctx, img, bx, by, boxW, boxH, 'rect', 0.2);
  if (isPolaroid) drawWashiTape(ctx, bx + boxW / 2, by - mat, Math.min(116, boxW * 0.34), 24, rot >= 0 ? -0.09 : 0.09);
  ctx.restore();
}

export function planSmartSpreads(photos = []) {
  const spreads = [];
  let i = 0, pattern = 0;
  while (i < photos.length) {
    const rem = photos.length - i;
    let take = 1, layout = 'single';
    if (rem === 1) { take = 1; layout = 'single'; }
    else if (rem === 2) { take = 2; layout = 'pair'; }
    else if (photos.length >= 10 && rem >= 4 && pattern % 4 === 2) { take = 4; layout = 'quad'; }
    else if (photos.length >= 6 && rem >= 3 && pattern % 3 === 1) { take = 3; layout = 'trio'; }
    else if (pattern % 2 === 1) { take = 2; layout = 'pair'; }
    spreads.push({ layout, items: photos.slice(i, i + take) });
    i += take; pattern += 1;
  }
  return spreads;
}

/** 9 completely distinct covers — ZERO sameness, ZERO floating circle on Gopuram! */
function renderCoverToCanvas(ctx, pw, ph, tpl, assets, compiledBy, formattedDate, isSquare) {
  const { coupleImg, coverBg, kolamWhiteRound, kolamWhiteDiamond } = assets;
  const displayDate = (formattedDate || 'Wednesday, 20 January 2027').toUpperCase();
  const curatedText = `Curated for ${compiledBy || 'Guest'}`;

  if (tpl.id === 'gopuram') {
    // ── FULL LIQUID-GOLD RAJAGOPURAM — Banner + Clear Tower Vista + Grounded Gold Plinth! ──
    const bgGold = ctx.createLinearGradient(0, 0, pw, ph);
    bgGold.addColorStop(0, '#FBE18D'); bgGold.addColorStop(0.5, '#D49A21'); bgGold.addColorStop(1, '#9E680C');
    ctx.fillStyle = bgGold; ctx.fillRect(0, 0, pw, ph);

    const frameX = Math.round(pw * 0.045);
    const frameY = Math.round(ph * 0.045);
    const frameW = pw - frameX * 2;
    const frameH = ph - frameY * 2;

    // Upper glowing golden Rajagopuram vista (top 68%)
    const vistaH = Math.round(frameH * 0.66);
    ctx.save();
    ctx.beginPath(); ctx.rect(frameX, frameY, frameW, vistaH); ctx.clip();
    ctx.filter = 'brightness(1.08) saturate(1.3) sepia(0.18)';
    if (coverBg) drawCoverImage(ctx, coverBg, frameX, frameY, frameW, vistaH, 'rect', 0.44);
    ctx.restore();

    // Soft golden banner gradient behind title
    const topBand = ctx.createLinearGradient(0, frameY, 0, frameY + vistaH * 0.36);
    topBand.addColorStop(0, 'rgba(92,48,6,0.72)'); topBand.addColorStop(1, 'rgba(222,166,46,0)');
    ctx.fillStyle = topBand; ctx.fillRect(frameX, frameY, frameW, vistaH * 0.36);

    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(42,18,2,0.88)'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#FFF2BE';
    ctx.font = `700 ${Math.round(pw * 0.052)}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, frameY + vistaH * 0.14);
    ctx.fillStyle = '#FFF9E2';
    ctx.font = `italic 600 ${Math.round(pw * 0.034)}px "Cormorant Garamond", serif`;
    ctx.fillText(ALBUM_SUBTITLE, pw / 2, frameY + vistaH * 0.215);
    ctx.shadowBlur = 0;

    // Lower solid brushed champagne-gold plinth panel (NO muddy floor, NO awkward circle!)
    const plinthY = frameY + vistaH;
    const plinthH = frameH - vistaH;
    const pGrad = ctx.createLinearGradient(0, plinthY, pw, plinthY + plinthH);
    pGrad.addColorStop(0, '#FFF2C6'); pGrad.addColorStop(0.5, '#F5D57C'); pGrad.addColorStop(1, '#E2B448');
    ctx.fillStyle = pGrad; ctx.fillRect(frameX, plinthY, frameW, plinthH);
    ctx.strokeStyle = '#9A630A'; ctx.lineWidth = 3; ctx.strokeRect(frameX, frameY, frameW, frameH);
    ctx.beginPath(); ctx.moveTo(frameX, plinthY); ctx.lineTo(frameX + frameW, plinthY); ctx.stroke();

    // Grounded arched gold portrait card cleanly anchored across left-center of plinth
    const cardW = isSquare ? pw * 0.25 : pw * 0.31;
    const cardH = cardW * 1.24;
    const cardX = frameX + frameW * 0.09;
    const cardY = plinthY + (plinthH - cardH) * 0.42;
    ctx.save(); ctx.shadowColor = 'rgba(72,38,4,0.38)'; ctx.shadowBlur = 22;
    ctx.fillStyle = '#9A630A';
    traceArch(ctx, cardX - 6, cardY - 6, cardW + 12, cardH + 12); ctx.fill();
    ctx.restore();
    drawCoverImage(ctx, coupleImg, cardX, cardY, cardW, cardH, 'arch', 0.14);

    // Date & Curated for balanced neatly on the right side of the golden plinth!
    const textX = cardX + cardW + frameW * 0.06;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6E3E04';
    ctx.font = `700 ${Math.round(pw * 0.019)}px "Inter", sans-serif`;
    ctx.fillText(displayDate, textX, plinthY + plinthH * 0.42);
    ctx.fillStyle = '#4A2504';
    ctx.font = `italic 600 ${Math.round(pw * 0.032)}px "Cormorant Garamond", serif`;
    ctx.fillText(curatedText, textX, plinthY + plinthH * 0.6);
    ctx.fillStyle = '#9A630A';
    ctx.fillRect(textX, plinthY + plinthH * 0.47, 74, 2.5);
    return;
  }

  if (tpl.id === 'kolam') {
    // ── TRADITIONAL TAMIL SEMMAN TERRACOTTA RED + REAL WHITE SIKKU KOLAMS! ──
    const g = ctx.createRadialGradient(pw / 2, ph * 0.44, 40, pw / 2, ph / 2, ph * 0.78);
    g.addColorStop(0, '#8A281E'); g.addColorStop(1, '#58160F');
    ctx.fillStyle = g; ctx.fillRect(0, 0, pw, ph);

    // Real rice-flour Sikku Kolams screened directly onto semman red porch!
    drawKolamScreened(ctx, kolamWhiteRound, pw * 0.12, ph * 0.18, pw * 0.76, 0.32);
    drawKolamScreened(ctx, kolamWhiteDiamond, 28, 28, pw * 0.17, 0.75);
    drawKolamScreened(ctx, kolamWhiteDiamond, pw - pw * 0.17 - 28, 28, pw * 0.17, 0.75);
    drawKolamScreened(ctx, kolamWhiteDiamond, 28, ph - pw * 0.17 - 28, pw * 0.17, 0.75);
    drawKolamScreened(ctx, kolamWhiteDiamond, pw - pw * 0.17 - 28, ph - pw * 0.17 - 28, pw * 0.17, 0.75);

    ctx.strokeStyle = 'rgba(255, 246, 232, 0.72)'; ctx.lineWidth = 3; ctx.setLineDash([5, 9]);
    ctx.strokeRect(24, 24, pw - 48, ph - 48); ctx.setLineDash([]);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFF7E8';
    ctx.font = `700 ${Math.round(pw * 0.052)}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * (isSquare ? 0.185 : 0.175));
    ctx.fillStyle = '#FAD89D';
    ctx.font = `italic 600 ${Math.round(pw * 0.034)}px "Cormorant Garamond", serif`;
    ctx.fillText(ALBUM_SUBTITLE, pw / 2, ph * (isSquare ? 0.238 : 0.224));

    const r = Math.round(isSquare ? pw * 0.21 : pw * 0.24);
    ctx.fillStyle = '#FFF6E8';
    ctx.beginPath(); ctx.arc(pw / 2, ph * 0.51, r + 9, 0, Math.PI * 2); ctx.fill();
    drawCoverImage(ctx, coupleImg, pw / 2 - r, ph * 0.51 - r, r * 2, r * 2, 'circle', 0.15);

    ctx.fillStyle = '#FCE6C2';
    ctx.font = `600 ${Math.round(pw * 0.0175)}px "Inter", sans-serif`;
    ctx.fillText(displayDate, pw / 2, ph * 0.825);
    ctx.fillStyle = '#FFF8EB';
    ctx.font = `italic 600 ${Math.round(pw * 0.028)}px "Cormorant Garamond", serif`;
    ctx.fillText(curatedText, pw / 2, ph * 0.868);
    return;
  }

  if (tpl.id === 'angavastram') {
    // ── REALISTIC HANDLOOM PATTU SILK ANGAVASTRAM + BROAD MAROON & GOLD KORVAI BORDER! ──
    const sg = ctx.createLinearGradient(0, 0, pw, ph);
    sg.addColorStop(0, '#FDF8EC'); sg.addColorStop(0.5, '#F5EBCE'); sg.addColorStop(1, '#EFE2C2');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, pw, ph);
    drawPaperGrain(ctx, pw, ph, 0.032, true);

    // Broad woven maroon-gold korvai temple borders (left vertical & bottom horizontal!)
    drawKorvaiBand(ctx, 0, 0, Math.round(pw * 0.13), ph, false, '#7A1833', '#D9A732');
    drawKorvaiBand(ctx, 0, Math.round(ph * 0.87), pw, Math.round(ph * 0.13), true, '#7A1833', '#D9A732');

    // Fine gold zari tissue pinstripe across cream silk
    ctx.strokeStyle = 'rgba(200, 148, 31, 0.45)'; ctx.lineWidth = 1.6;
    ctx.strokeRect(pw * 0.17, ph * 0.055, pw * 0.77, ph * 0.77);

    // Clean editorial text aligned in the open ivory silk field
    const tx = pw * 0.555;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6E132C';
    ctx.font = `700 ${Math.round(pw * 0.048)}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, tx, ph * 0.165);
    ctx.fillStyle = '#9C6B14';
    ctx.font = `italic 600 ${Math.round(pw * 0.032)}px "Cormorant Garamond", serif`;
    ctx.fillText(ALBUM_SUBTITLE, tx, ph * 0.215);

    const bw = isSquare ? pw * 0.42 : pw * 0.48;
    const bh = bw * 1.15;
    const bx = tx - bw / 2;
    const by = ph * 0.265;
    ctx.save(); ctx.shadowColor = 'rgba(84,18,36,0.22)'; ctx.shadowBlur = 24;
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(bx - 12, by - 12, bw + 24, bh + 24);
    ctx.restore();
    ctx.strokeStyle = '#C8941F'; ctx.lineWidth = 2.5; ctx.strokeRect(bx - 12, by - 12, bw + 24, bh + 24);
    drawCoverImage(ctx, coupleImg, bx, by, bw, bh, 'rect', 0.15);

    ctx.fillStyle = '#FCEBC2';
    ctx.font = `600 ${Math.round(pw * 0.017)}px "Inter", sans-serif`;
    ctx.fillText(displayDate, pw * 0.54, ph * 0.925);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `italic 600 ${Math.round(pw * 0.026)}px "Cormorant Garamond", serif`;
    ctx.fillText(curatedText, pw * 0.54, ph * 0.962);
    return;
  }

  if (tpl.id === 'indigo') {
    // ── MIDNIGHT TANJORE — Dramatic Asymmetric Split (Portrait LEFT, Right-Aligned Title RIGHT!) ──
    const ng = ctx.createRadialGradient(pw * 0.25, ph * 0.35, 30, pw / 2, ph / 2, ph * 0.85);
    ng.addColorStop(0, '#1D3976'); ng.addColorStop(1, '#08132B');
    ctx.fillStyle = ng; ctx.fillRect(0, 0, pw, ph);
    ctx.strokeStyle = '#E8C563'; ctx.lineWidth = 3; ctx.strokeRect(24, 24, pw - 48, ph - 48);

    // Subtle golden starlight motes
    [[0.12, 0.14, 14], [0.88, 0.15, 16], [0.84, 0.82, 12], [0.14, 0.86, 12], [0.64, 0.22, 8], [0.76, 0.68, 9]].forEach(([sx, sy, r]) => {
      drawStar4(ctx, pw * sx, ph * sy, r, 'rgba(245,214,123,0.78)');
    });

    // Portrait cleanly on LEFT
    const bw = pw * 0.41;
    const bh = isSquare ? pw * 0.58 : pw * 0.68;
    const bx = pw * 0.095;
    const by = (ph - bh) / 2;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 28;
    ctx.fillStyle = '#E8C563'; ctx.fillRect(bx - 6, by - 6, bw + 12, bh + 12);
    ctx.restore();
    drawCoverImage(ctx, coupleImg, bx, by, bw, bh, 'rect', 0.15);

    // Right-aligned elegant typography on RIGHT
    const rx = pw * 0.905;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#F5D67B';
    ctx.font = `700 ${Math.round(pw * 0.048)}px "Cormorant Garamond", serif`;
    ctx.fillText('Padmini &', rx, ph * 0.38);
    ctx.fillText('Venkatramana', rx, ph * 0.445);
    ctx.fillStyle = '#DCE6F8';
    ctx.font = `italic 500 ${Math.round(pw * 0.032)}px "Cormorant Garamond", serif`;
    ctx.fillText(ALBUM_SUBTITLE, rx, ph * 0.51);
    ctx.fillStyle = '#E8C563';
    ctx.fillRect(rx - 78, ph * 0.54, 78, 2);
    ctx.fillStyle = '#FCEAB4';
    ctx.font = `600 ${Math.round(pw * 0.0155)}px "Inter", sans-serif`;
    ctx.fillText(displayDate, rx, ph * 0.60);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `italic 500 ${Math.round(pw * 0.025)}px "Cormorant Garamond", serif`;
    ctx.fillText(curatedText, rx, ph * 0.65);
    return;
  }

  if (tpl.id === 'peacock' || tpl.id === 'heirloom') {
    const isPeacock = tpl.id === 'peacock';
    if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.5);
    if (isPeacock) {
      drawPeacockFeather(ctx, pw * 0.13, ph * 0.13, -0.78, 1.3);
      drawPeacockFeather(ctx, pw * 0.87, ph * 0.13, 0.78, 1.3);
    }
    const ov = ctx.createRadialGradient(pw / 2, ph * 0.45, 50, pw / 2, ph / 2, ph * 0.78);
    ov.addColorStop(0, 'rgba(10,10,10,0.04)'); ov.addColorStop(1, 'rgba(10,6,8,0.48)');
    ctx.fillStyle = ov; ctx.fillRect(0, 0, pw, ph);
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#FFE8A3';
    ctx.font = `700 ${Math.round(pw * (isPeacock ? 0.049 : 0.052))}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * (isPeacock ? 0.205 : 0.18));
    ctx.fillStyle = '#FCEFC8';
    ctx.font = `italic 600 ${Math.round(pw * 0.035)}px "Cormorant Garamond", serif`;
    ctx.fillText(ALBUM_SUBTITLE, pw / 2, ph * (isPeacock ? 0.25 : 0.228));
    ctx.shadowBlur = 0;
    const bw = isSquare ? pw * 0.36 : pw * 0.44;
    const bh = bw * (isSquare ? 1.15 : 1.24);
    const bx = (pw - bw) / 2, by = ph * (isSquare ? 0.295 : 0.29);
    ctx.fillStyle = tpl.accent;
    if (isPeacock) traceArch(ctx, bx - 9, by - 9, bw + 18, bh + 18);
    else traceOctagon(ctx, bx - 10, by - 10, bw + 20, bh + 20, 0.13);
    ctx.fill();
    drawCoverImage(ctx, coupleImg, bx, by, bw, bh, isPeacock ? 'arch' : 'octagon', 0.15);
    ctx.fillStyle = '#FCEFC8'; ctx.font = `600 ${Math.round(pw * 0.017)}px "Inter", sans-serif`;
    ctx.fillText(displayDate, pw / 2, ph * 0.832);
    ctx.fillStyle = '#FFE8A3'; ctx.font = `italic 500 ${Math.round(pw * 0.025)}px "Cormorant Garamond", serif`;
    ctx.fillText(curatedText, pw / 2, ph * 0.868);
    return;
  }

  if (tpl.id === 'mallipoo') {
    const cg = ctx.createRadialGradient(pw / 2, ph / 2, pw * 0.1, pw / 2, ph / 2, ph * 0.72);
    cg.addColorStop(0, '#F1F6EE'); cg.addColorStop(1, '#DFE9DC');
    ctx.fillStyle = cg; ctx.fillRect(0, 0, pw, ph);
    const topBand = ph * 0.13, botBand = ph * 0.115;
    const availH = ph - topBand - botBand, availW = pw * 0.9;
    const ratio = coverBg ? coverBg.width / coverBg.height : 0.75;
    let drawH = availH, drawW = drawH * ratio;
    if (drawW > availW) { drawW = availW; drawH = drawW / ratio; }
    const dx = (pw - drawW) / 2, dy = topBand + (availH - drawH) / 2;
    if (coverBg) ctx.drawImage(coverBg, dx, dy, drawW, drawH);
    drawCoverImage(ctx, coupleImg, dx + drawW * 0.223, dy + drawH * 0.22, drawW * 0.554, drawH * 0.562, 'rect', 0.15);
    ctx.strokeStyle = '#C4A03E'; ctx.lineWidth = 2; ctx.strokeRect(24, 24, pw - 48, ph - 48);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#174A36'; ctx.font = `700 ${Math.round(pw * 0.052)}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * 0.082);
    ctx.fillStyle = '#2B684E'; ctx.font = `italic 600 ${Math.round(pw * 0.032)}px "Cormorant Garamond", serif`;
    ctx.fillText(ALBUM_SUBTITLE, pw / 2, ph * 0.118);
    ctx.fillStyle = '#4B6F5C'; ctx.font = `600 ${Math.round(pw * 0.017)}px "Inter", sans-serif`;
    ctx.fillText(displayDate, pw / 2, ph * 0.922);
    ctx.fillStyle = '#174A36'; ctx.font = `italic 600 ${Math.round(pw * 0.025)}px "Cormorant Garamond", serif`;
    ctx.fillText(curatedText, pw / 2, ph * 0.955);
    return;
  }

  if (tpl.id === 'rose') {
    if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.5);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5E1E32'; ctx.font = `700 ${Math.round(pw * 0.048)}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * 0.21);
    ctx.fillStyle = '#9A3F5B'; ctx.font = `italic 600 ${Math.round(pw * 0.032)}px "Cormorant Garamond", serif`;
    ctx.fillText(ALBUM_SUBTITLE, pw / 2, ph * 0.255);
    const ow = isSquare ? pw * 0.36 : pw * 0.43, oh = ow * 1.28;
    ctx.fillStyle = '#C98E63'; ctx.beginPath(); ctx.ellipse(pw / 2, ph * 0.52, ow / 2 + 10, oh / 2 + 10, 0, 0, Math.PI * 2); ctx.fill();
    drawCoverImage(ctx, coupleImg, pw / 2 - ow / 2, ph * 0.52 - oh / 2, ow, oh, 'oval', 0.15);
    ctx.fillStyle = '#8E5868'; ctx.font = `600 ${Math.round(pw * 0.0165)}px "Inter", sans-serif`;
    ctx.fillText(displayDate, pw / 2, ph * 0.825);
    ctx.fillStyle = '#5E1E32'; ctx.font = `italic 600 ${Math.round(pw * 0.025)}px "Cormorant Garamond", serif`;
    ctx.fillText(curatedText, pw / 2, ph * 0.865);
    return;
  }

  // Sunlit Linen Polaroid
  if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.5);
  ctx.strokeStyle = '#8E624055'; ctx.lineWidth = 2; ctx.setLineDash([12, 9]);
  ctx.strokeRect(30, 30, pw - 60, ph - 60); ctx.setLineDash([]);
  ctx.textAlign = 'left'; ctx.fillStyle = '#3B2318';
  ctx.font = `700 ${Math.round(pw * 0.052)}px "Cormorant Garamond", serif`;
  ctx.fillText('Padmini &', pw * 0.095, ph * 0.2);
  ctx.fillText('Venkatramana', pw * 0.095, ph * 0.255);
  ctx.fillStyle = '#8E6240'; ctx.font = `italic 600 ${Math.round(pw * 0.034)}px "Cormorant Garamond", serif`;
  ctx.fillText(ALBUM_SUBTITLE, pw * 0.095, ph * 0.305);
  const pSize = isSquare ? pw * 0.42 : pw * 0.5;
  ctx.save(); ctx.translate(pw * 0.67, ph * 0.55); ctx.rotate(-0.04);
  ctx.fillStyle = '#FFFDF8'; ctx.shadowColor = 'rgba(42,24,12,0.28)'; ctx.shadowBlur = 30;
  ctx.fillRect(-pSize / 2 - 20, -pSize / 2 - 20, pSize + 40, pSize + 82); ctx.shadowBlur = 0;
  drawCoverImage(ctx, coupleImg, -pSize / 2, -pSize / 2, pSize, pSize, 'rect', 0.15);
  drawWashiTape(ctx, -pSize / 2 + 28, -pSize / 2 - 14, 108, 26, -0.38);
  drawWashiTape(ctx, pSize / 2 - 28, -pSize / 2 - 14, 108, 26, 0.36);
  ctx.restore();
  ctx.fillStyle = '#7A5640'; ctx.font = `600 ${Math.round(pw * 0.0165)}px "Inter", sans-serif`;
  ctx.fillText(displayDate, pw * 0.095, ph * 0.875);
  ctx.fillStyle = '#3B2318'; ctx.font = `italic 600 ${Math.round(pw * 0.028)}px "Cormorant Garamond", serif`;
  ctx.fillText(curatedText, pw * 0.095, ph * 0.915);
}

/** Bespoke matching CLOSING BACK COVER for every single one of the 9 themes! */
function renderClosingToCanvas(ctx, pw, ph, tpl, assets) {
  const { coverBg, kolamRound, kolamWhiteRound, kolamWhiteDiamond } = assets;
  if (tpl.id === 'gopuram') {
    const bgGold = ctx.createLinearGradient(0, 0, pw, ph);
    bgGold.addColorStop(0, '#FBE18D'); bgGold.addColorStop(0.5, '#D49A21'); bgGold.addColorStop(1, '#9E680C');
    ctx.fillStyle = bgGold; ctx.fillRect(0, 0, pw, ph);
    ctx.save(); ctx.globalAlpha = 0.32; ctx.filter = 'brightness(1.05) sepia(0.22)';
    if (coverBg) drawCoverImage(ctx, coverBg, 36, 36, pw - 72, ph - 72, 'rect', 0.45);
    ctx.restore();
    ctx.strokeStyle = '#9A630A'; ctx.lineWidth = 5; ctx.strokeRect(32, 32, pw - 64, ph - 64);
    ctx.strokeStyle = 'rgba(122,75,6,0.55)'; ctx.lineWidth = 2; ctx.strokeRect(48, 48, pw - 96, ph - 96);
  } else if (tpl.id === 'kolam') {
    ctx.fillStyle = '#6F1F16'; ctx.fillRect(0, 0, pw, ph);
    drawKolamScreened(ctx, kolamWhiteRound, pw * 0.14, (ph - pw * 0.72) / 2, pw * 0.72, 0.24);
    drawKolamScreened(ctx, kolamWhiteDiamond, 34, 34, pw * 0.16, 0.8);
    drawKolamScreened(ctx, kolamWhiteDiamond, pw - pw * 0.16 - 34, 34, pw * 0.16, 0.8);
    drawKolamScreened(ctx, kolamWhiteDiamond, 34, ph - pw * 0.16 - 34, pw * 0.16, 0.8);
    drawKolamScreened(ctx, kolamWhiteDiamond, pw - pw * 0.16 - 34, ph - pw * 0.16 - 34, pw * 0.16, 0.8);
    ctx.strokeStyle = 'rgba(255,246,232,0.65)'; ctx.lineWidth = 3; ctx.setLineDash([5, 9]);
    ctx.strokeRect(24, 24, pw - 48, ph - 48); ctx.setLineDash([]);
  } else if (tpl.id === 'angavastram') {
    ctx.fillStyle = '#F7F0DE'; ctx.fillRect(0, 0, pw, ph);
    drawPaperGrain(ctx, pw, ph, 0.03, true);
    drawKorvaiBand(ctx, 0, 0, Math.round(pw * 0.11), ph, false, '#7A1833', '#D9A732');
    drawKorvaiBand(ctx, 0, Math.round(ph * 0.89), pw, Math.round(ph * 0.11), true, '#7A1833', '#D9A732');
  } else if (tpl.id === 'indigo') {
    const ng = ctx.createRadialGradient(pw / 2, ph / 2, 40, pw / 2, ph / 2, ph * 0.8);
    ng.addColorStop(0, '#1D3976'); ng.addColorStop(1, '#08132B');
    ctx.fillStyle = ng; ctx.fillRect(0, 0, pw, ph);
    ctx.strokeStyle = '#E8C563'; ctx.lineWidth = 3; ctx.strokeRect(26, 26, pw - 52, ph - 52);
    [[0.15, 0.18, 14], [0.85, 0.18, 14], [0.15, 0.82, 14], [0.85, 0.82, 14]].forEach(([x, y, r]) => drawStar4(ctx, pw * x, ph * y, r, '#F5D67B'));
  } else if (tpl.id === 'peacock' || tpl.id === 'heirloom') {
    if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.45);
    ctx.fillStyle = tpl.id === 'peacock' ? 'rgba(4,40,44,0.62)' : 'rgba(38,6,14,0.58)';
    ctx.fillRect(0, 0, pw, ph);
    if (tpl.id === 'peacock') { drawPeacockFeather(ctx, pw * 0.15, ph * 0.15, -0.78, 1.2); drawPeacockFeather(ctx, pw * 0.85, ph * 0.15, 0.78, 1.2); }
  } else {
    ctx.fillStyle = tpl.bg; ctx.fillRect(0, 0, pw, ph);
    drawPaperGrain(ctx, pw, ph, 0.025, tpl.id === 'polaroid');
    drawInteriorThemeBorder(ctx, pw, ph, tpl, kolamRound, null, kolamWhiteRound, kolamWhiteDiamond);
  }
  const endInk = tpl.id === 'gopuram' ? '#4A2504' : tpl.isDarkCover ? '#FFF0B8' : tpl.ink;
  if (tpl.id === 'kolam') {
    drawKolamScreened(ctx, kolamWhiteRound, (pw - 168) / 2, ph * 0.24, 168, 0.94);
  } else if (kolamRound) {
    const ks = Math.min(pw, ph) * 0.22;
    ctx.drawImage(kolamRound, (pw - ks) / 2, ph * 0.22, ks, ks);
  }
  ctx.save();
  if (tpl.id === 'kolam') { ctx.shadowColor = 'rgba(42,8,4,0.85)'; ctx.shadowBlur = 12; }
  ctx.textAlign = 'center';
  ctx.fillStyle = endInk;
  ctx.font = `700 ${Math.round(pw * 0.056)}px "Noto Serif Tamil", "Cormorant Garamond", serif`;
  ctx.fillText('வாழ்க வளமுடன்', pw / 2, ph * 0.56);
  ctx.font = `600 ${Math.round(pw * 0.038)}px "Cormorant Garamond", serif`;
  ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * 0.635);
  ctx.font = `italic 500 ${Math.round(pw * 0.028)}px "Cormorant Garamond", serif`;
  ctx.fillText(ALBUM_SUBTITLE, pw / 2, ph * 0.688);
  ctx.restore();
}

export async function buildWeddingAlbumFile({
  photos, templateId = 'gopuram', paletteId = null, format = 'square',
  compiledBy = 'Guest', lang = 'en', formattedDate = '', dedicationText = '', onProgress,
}) {
  await ensureLanguageFontLoaded(lang);
  const { jsPDF } = await import('jspdf');
  const tpl = resolvePalette(templateId, paletteId);
  const isSquare = format !== 'a4';
  const pw = isSquare ? 1200 : 1240;
  const ph = isSquare ? 1200 : 1754;
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [pw, ph], compress: true });
  const canvas = document.createElement('canvas'); canvas.width = pw; canvas.height = ph;
  const ctx = canvas.getContext('2d');
  const fileIds = photos.map((p) => p.fileId).filter(Boolean);
  let b64Map = {};
  const [coupleImg, coverBg, kolamRound, kolamDiamond, kolamWhiteRound, kolamWhiteDiamond] = await Promise.all([
    loadImageSafe(CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg'),
    loadImageSafe(tpl.coverImg),
    loadImageSafe('/opening/parts/kolam-round-gold.webp'),
    loadImageSafe('/opening/parts/kolam-diamond-gold.webp'),
    loadImageSafe('/opening/parts/kolam-round-white.webp'),
    loadImageSafe('/opening/parts/kolam-diamond-white.webp'),
    (async () => { if (fileIds.length) { try { b64Map = await fetchPhotosBase64(fileIds); } catch { b64Map = {}; } } })(),
  ]);
  const assets = { coupleImg, coverBg, kolamRound, kolamDiamond, kolamWhiteRound, kolamWhiteDiamond };

  renderCoverToCanvas(ctx, pw, ph, tpl, assets, compiledBy, formattedDate, isSquare);
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, pw, ph);
  onProgress?.(10);

  // Dedication page matching theme
  ctx.fillStyle = tpl.bg; ctx.fillRect(0, 0, pw, ph);
  drawPaperGrain(ctx, pw, ph, 0.025, tpl.id === 'polaroid');
  drawInteriorThemeBorder(ctx, pw, ph, tpl, kolamRound, kolamDiamond, kolamWhiteRound, kolamWhiteDiamond);
  if (kolamDiamond) { const ks = Math.min(pw, ph) * 0.22; ctx.drawImage(kolamDiamond, (pw - ks) / 2, ph * 0.16, ks, ks); }
  ctx.textAlign = 'center';
  ctx.fillStyle = tpl.border;
  ctx.font = `700 ${Math.round(pw * 0.019)}px "Inter", sans-serif`;
  ctx.fillText(`CURATED FOR ${(compiledBy || 'Guest').toUpperCase()}`, pw / 2, ph * 0.45);
  ctx.fillStyle = tpl.ink; ctx.font = `italic 600 ${Math.round(pw * 0.033)}px "Cormorant Garamond", serif`;
  const words = (dedicationText || `Every photograph here holds a cherished moment from ${COUPLE_FULL_TITLE}'s ${ALBUM_SUBTITLE}.`).split(' ');
  let line = '', ty = ph * 0.525;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > pw * 0.66) { ctx.fillText(line, pw / 2, ty); line = w; ty += isSquare ? 46 : 54; }
    else line = test;
  }
  if (line) ctx.fillText(line, pw / 2, ty);
  drawPageFooter(ctx, pw, ph, tpl, 2, isSquare);
  pdf.addPage([pw, ph], 'portrait'); pdf.addImage(canvas.toDataURL('image/jpeg', 0.88), 'JPEG', 0, 0, pw, ph);

  const spreads = planSmartSpreads(photos);
  let pageNum = 3;
  for (let sIdx = 0; sIdx < spreads.length; sIdx++) {
    const { layout, items } = spreads[sIdx];
    ctx.fillStyle = tpl.bg; ctx.fillRect(0, 0, pw, ph);
    drawPaperGrain(ctx, pw, ph, 0.022, tpl.id === 'polaroid');
    drawInteriorThemeBorder(ctx, pw, ph, tpl, kolamRound, kolamDiamond, kolamWhiteRound, kolamWhiteDiamond);
    drawPageHeader(ctx, pw, ph, tpl, isSquare);
    const imgs = await Promise.all(items.map((p) => loadImageSafe((p.fileId && b64Map[p.fileId]) || p.thumbUrl || p.url)));
    const padL = tpl.id === 'angavastram' ? pw * 0.11 : pw * 0.09;
    const padR = pw * 0.09;
    const topY = ph * (tpl.id === 'kolam' ? (isSquare ? 0.165 : 0.145) : (isSquare ? 0.145 : 0.115));
    const botPad = ph * (tpl.id === 'kolam' ? (isSquare ? 0.14 : 0.12) : (isSquare ? 0.115 : 0.095));
    const availW = pw - padL - padR, availH = ph - topY - botPad;
    if (layout === 'single') {
      const bw = availW * 0.88, bh = availH * 0.86;
      drawFramedPhotoSlot(ctx, imgs[0], padL + (availW - bw) / 2, topY + (availH - bh) / 2, bw, bh, tpl, tpl.id === 'polaroid' ? -0.015 : 0);
    } else if (layout === 'pair') {
      if (isSquare) {
        const gap = 42, bw = (availW - gap) / 2, bh = availH * 0.82, by = topY + (availH - bh) / 2;
        items.forEach((_, idx) => drawFramedPhotoSlot(ctx, imgs[idx], padL + idx * (bw + gap), by, bw, bh, tpl, tpl.id === 'polaroid' ? (idx === 0 ? -0.02 : 0.02) : 0));
      } else {
        const gap = 48, bw = availW * 0.92, bx = padL + (availW - bw) / 2, bh = (availH - gap) / 2;
        items.forEach((_, idx) => drawFramedPhotoSlot(ctx, imgs[idx], bx, topY + idx * (bh + gap), bw, bh, tpl, tpl.id === 'polaroid' ? (idx === 0 ? -0.015 : 0.015) : 0));
      }
    } else if (layout === 'trio') {
      const gap = 40, heroH = availH * 0.49;
      drawFramedPhotoSlot(ctx, imgs[0], padL, topY, availW, heroH, tpl, 0);
      const smW = (availW - gap) / 2, smH = availH - heroH - gap, smY = topY + heroH + gap;
      drawFramedPhotoSlot(ctx, imgs[1], padL, smY, smW, smH, tpl, tpl.id === 'polaroid' ? -0.018 : 0);
      drawFramedPhotoSlot(ctx, imgs[2], padL + smW + gap, smY, smW, smH, tpl, tpl.id === 'polaroid' ? 0.018 : 0);
    } else {
      const gap = 40, cw = (availW - gap) / 2, ch = (availH - gap) / 2;
      items.forEach((_, idx) => drawFramedPhotoSlot(ctx, imgs[idx], padL + (idx % 2) * (cw + gap), topY + Math.floor(idx / 2) * (ch + gap), cw, ch, tpl, tpl.id === 'polaroid' ? (idx % 2 === 0 ? -0.015 : 0.015) : 0));
    }
    drawPageFooter(ctx, pw, ph, tpl, pageNum++, isSquare);
    pdf.addPage([pw, ph], 'portrait'); pdf.addImage(canvas.toDataURL('image/jpeg', 0.89), 'JPEG', 0, 0, pw, ph);
    onProgress?.(Math.min(92, Math.round(14 + ((sIdx + 1) / Math.max(1, spreads.length)) * 78)));
  }

  renderClosingToCanvas(ctx, pw, ph, tpl, assets);
  pdf.addPage([pw, ph], 'portrait'); pdf.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, pw, ph);
  onProgress?.(100);
  const safeName = (compiledBy || 'Guest').replace(/[^a-zA-Z0-9]+/g, '-');
  return { blob: pdf.output('blob'), fileName: `${CONFIG.couplePdfPrefix}-${templateId}-${format}-${safeName}.pdf`, type: 'pdf' };
}

export async function buildWeddingFlipbookHtml({
  photos, templateId = 'gopuram', paletteId = null, format = 'square',
  compiledBy = 'Guest', formattedDate = '', onProgress,
}) {
  const tpl = resolvePalette(templateId, paletteId);
  const spreads = planSmartSpreads(photos);
  const isSquare = format !== 'a4';
  onProgress?.(25);
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const coupleSrc = `${origin}${CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg'}`;
  const coverSrc = `${origin}${tpl.coverImg || ''}`;
  const kWhiteRound = `${origin}/opening/parts/kolam-round-white.webp`;
  const kWhiteDiamond = `${origin}/opening/parts/kolam-diamond-white.webp`;
  const kGoldRound = `${origin}/opening/parts/kolam-round-gold.webp`;
  const dateStr = formattedDate || 'Wednesday, 20 January 2027';

  const coverHtml = tpl.id === 'gopuram'
    ? `<section class="page cover cover-gopuram">
        <div class="gp-frame">
          <div class="gp-vista"><img src="${coverSrc}" alt=""/><div class="gp-top"><h1 class="ttl">${COUPLE_FULL_TITLE}</h1><p class="sub">${ALBUM_SUBTITLE}</p></div></div>
          <div class="gp-plinth"><div class="gp-arch"><img src="${coupleSrc}" alt=""/></div><div class="gp-meta"><div class="gp-date">${dateStr}</div><div class="gp-bar"></div><div class="gp-cur">Curated for ${compiledBy}</div></div></div>
        </div>
      </section>`
    : tpl.id === 'indigo' || tpl.id === 'polaroid'
    ? `<section class="page cover cover-${tpl.id}">
        <div class="split-wrap">
          ${tpl.id === 'indigo'
            ? `<div class="split-port"><img src="${coupleSrc}" alt=""/></div><div class="split-text"><h1 class="ttl">Padmini &amp;<br/>Venkatramana</h1><p class="sub">${ALBUM_SUBTITLE}</p><div class="split-bar"></div><p class="meta">${dateStr}<br/><em>Curated for ${compiledBy}</em></p></div>`
            : `<div class="split-text"><h1 class="ttl">Padmini &amp;<br/>Venkatramana</h1><p class="sub">${ALBUM_SUBTITLE}</p><div class="split-bar"></div><p class="meta">${dateStr}<br/><em>Curated for ${compiledBy}</em></p></div><div class="polaroid-card"><img src="${coupleSrc}" alt=""/></div>`}
        </div>
      </section>`
    : `<section class="page cover cover-${tpl.id}">
        ${tpl.id === 'kolam' ? `<img class="k-bg" src="${kWhiteRound}" alt=""/><img class="k-c tl" src="${kWhiteDiamond}" alt=""/><img class="k-c tr" src="${kWhiteDiamond}" alt=""/><img class="k-c bl" src="${kWhiteDiamond}" alt=""/><img class="k-c br" src="${kWhiteDiamond}" alt=""/>` : ''}
        ${tpl.id === 'angavastram' ? `<div class="kv-l"></div><div class="kv-b"></div>` : ''}
        <div class="cover-inner">
          <h1 class="ttl">${COUPLE_FULL_TITLE}</h1>
          <p class="sub">${ALBUM_SUBTITLE}</p>
          <div class="pframe pf-${tpl.id}">${tpl.id === 'mallipoo' ? `<img class="garland" src="${coverSrc}" alt=""/><img class="m-inner" src="${coupleSrc}" alt=""/>` : `<img src="${coupleSrc}" alt=""/>`}</div>
          <p class="meta">${dateStr}<br/><em>Curated for ${compiledBy}</em></p>
        </div>
      </section>`;

  const pages = [
    coverHtml,
    ...spreads.map((sp, idx) => `<section class="page spread tpl-${tpl.id}">${tpl.id === 'kolam' ? `<div class="k-band top"><img src="${kWhiteDiamond}" alt=""/><img src="${kWhiteRound}" alt=""/><img src="${kWhiteDiamond}" alt=""/></div><div class="k-band bot"><img src="${kWhiteDiamond}" alt=""/><img src="${kWhiteRound}" alt=""/><img src="${kWhiteDiamond}" alt=""/></div>` : ''}${tpl.id === 'angavastram' ? '<div class="kv-strip"></div>' : ''}<div class="frame"><div class="head">${COUPLE_FULL_TITLE} · ${ALBUM_SUBTITLE}</div><div class="grid ${sp.layout} ${isSquare ? 'sq' : 'a4'}">${sp.items.map((p) => `<figure><img src="${p.url || p.thumbUrl}" alt=""/></figure>`).join('')}</div><div class="foot">— ${String(idx + 2).padStart(2, '0')} —</div></div></section>`),
    `<section class="page closing tpl-${tpl.id}">${tpl.id === 'kolam' ? `<img class="k-bg" src="${kWhiteRound}" alt=""/>` : ''}${tpl.id === 'angavastram' ? `<div class="kv-l"></div><div class="kv-b"></div>` : ''}<div class="close-inner"><img class="kolam ${tpl.id === 'kolam' ? 'scr' : ''}" src="${tpl.id === 'kolam' ? kWhiteRound : kGoldRound}" alt=""/><h2>வாழ்க வளமுடன்</h2><p>${COUPLE_FULL_TITLE}</p><em>${ALBUM_SUBTITLE}</em></div></section>`,
  ];
  onProgress?.(90);
  const sizeCss = isSquare ? 'min(90vw,620px);height:min(82vh,620px)' : 'min(88vw,540px);height:min(82vh,760px)';
  const html = `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${COUPLE_FULL_TITLE} — ${ALBUM_SUBTITLE}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#1A0D10;font-family:Georgia,serif;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;padding:16px}
.book{position:relative;width:${sizeCss};perspective:1800px}
.page{position:absolute;inset:0;background:${tpl.bg};color:${tpl.ink};border:3px solid ${tpl.accent};border-radius:18px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.55);transition:all .45s;opacity:0;pointer-events:none;transform:rotateY(-14deg) scale(.97)}
.page.active{opacity:1;pointer-events:auto;transform:none}
.cover{background:${tpl.coverColor};color:${tpl.coverInk};background-size:cover;background-position:center}
.cover-gopuram{background:linear-gradient(155deg,#FCE392 0%,#D49A21 50%,#9E680C 100%);padding:4.5%}
.gp-frame{height:100%;display:flex;flex-direction:column;border:2px solid #9A630A;overflow:hidden}
.gp-vista{position:relative;height:66%;overflow:hidden}.gp-vista img{width:100%;height:100%;object-fit:cover;object-position:50% 42%;filter:brightness(1.08) saturate(1.25) sepia(.16)}
.gp-top{position:absolute;inset:0 0 auto 0;padding:5% 4% 12%;background:linear-gradient(180deg,rgba(82,42,6,.72) 0%,rgba(222,166,46,0) 100%);text-align:center;color:#FFF2BE;text-shadow:0 2px 10px rgba(42,18,2,.9)}
.gp-plinth{flex:1;background:linear-gradient(135deg,#FFF2C6 0%,#F5D57C 52%,#E2B448 100%);border-top:2px solid #9A630A;display:flex;align-items:center;gap:6%;padding:0 7%}
.gp-arch{height:76%;aspect-ratio:3/3.65;border:3px solid #9A630A;border-radius:999px 999px 4px 4px;overflow:hidden;box-shadow:0 8px 20px rgba(72,38,4,.32)}.gp-arch img{width:100%;height:100%;object-fit:cover;object-position:top}
.gp-meta{text-align:left;color:#4A2504}.gp-date{font-family:sans-serif;font-size:.66rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#6E3E04}.gp-bar{width:46px;height:2px;background:#9A630A;margin:6px 0}.gp-cur{font-style:italic;font-weight:600;font-size:1rem}
.cover-peacock{background-image:linear-gradient(rgba(3,30,36,.35),rgba(3,30,36,.42)),url('${coverSrc}')}
.cover-heirloom{background-image:linear-gradient(rgba(16,6,8,.28),rgba(16,6,8,.42)),url('${coverSrc}')}
.cover-rose{background-image:url('${coverSrc}')}
.cover-polaroid{background-image:url('${coverSrc}')}
.cover-kolam,.closing.tpl-kolam{background:radial-gradient(ellipse,#8A281E 0%,#58160F 100%);color:#FFF8EB;border-color:#FFF6E8}
.cover-indigo,.closing.tpl-indigo{background:radial-gradient(ellipse,#1D3976 0%,#08132B 100%);color:#F5D67B;border-color:#E8C563}
.cover-angavastram,.closing.tpl-angavastram{background:repeating-linear-gradient(0deg,rgba(168,136,88,.06) 0 1px,transparent 1px 4px),linear-gradient(135deg,#FDF8EC 0%,#F5EBCE 55%,#EDE0BC 100%);color:#6E132C}
.kv-l{position:absolute;inset:0 auto 0 0;width:12%;background:linear-gradient(90deg,#7A1833 0%,#7A1833 46%,#D9A732 46%,#D9A732 54%,#7A1833 54%);border-right:4px solid #D9A732}
.kv-b{position:absolute;inset:auto 0 0 0;height:12%;background:linear-gradient(180deg,#7A1833 0%,#7A1833 46%,#D9A732 46%,#D9A732 54%,#7A1833 54%);border-top:4px solid #D9A732}
.kv-strip{position:absolute;inset:0 auto 0 0;width:22px;background:linear-gradient(90deg,#7A1833 0%,#7A1833 45%,#D9A732 45%,#D9A732 55%,#7A1833 55%);border-right:3px solid #D9A732}
.k-bg{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:76%;opacity:.26;mix-blend-mode:screen;pointer-events:none;filter:brightness(1.5)}
.k-c{position:absolute;width:14%;mix-blend-mode:screen;opacity:.8;pointer-events:none;filter:brightness(1.7) contrast(1.4)}.k-c.tl{top:4%;left:4%}.k-c.tr{top:4%;right:4%}.k-c.bl{bottom:4%;left:4%}.k-c.br{bottom:4%;right:4%}
.k-band{position:absolute;inset-inline:0;height:30px;background:#6F1F16;display:flex;align-items:center;justify-content:space-between;padding:0 16px;isolation:isolate;z-index:2}.k-band.top{top:0;border-bottom:1px dashed rgba(255,246,232,.65)}.k-band.bot{bottom:0;border-top:1px dashed rgba(255,246,232,.65)}.k-band img{width:22px;height:22px;object-fit:contain;mix-blend-mode:screen;filter:brightness(1.85) contrast(1.6)}
.cover-inner,.close-inner{position:relative;z-index:2;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:9% 10%;text-align:center}
.cover-angavastram .cover-inner{padding:8% 8% 18% 18%}
.split-wrap{position:relative;z-index:2;height:100%;display:flex;align-items:center;justify-content:space-between;gap:6%;padding:9%}.split-port{width:46%;aspect-ratio:3/4;border:3px solid #E8C563;overflow:hidden;box-shadow:0 14px 30px rgba(0,0,0,.4)}.split-port img{width:100%;height:100%;object-fit:cover;object-position:top}.split-text{flex:1;text-align:left}.split-bar{width:48px;height:2px;background:#C9953B;margin:10px 0}.polaroid-card{width:46%;background:#FFFDF8;padding:12px 12px 34px;transform:rotate(-3deg);box-shadow:0 14px 30px rgba(42,24,12,.28)}.polaroid-card img{width:100%;aspect-ratio:1/1.08;object-fit:cover;object-position:top;display:block}
.close-inner{justify-content:center;gap:10px}
.ttl{margin:0;font-size:clamp(1.2rem,3vw,1.8rem)}.sub{margin:2px 0;font-style:italic;opacity:.92}
.pframe{position:relative;width:44%;aspect-ratio:3/3.6;border:4px solid ${tpl.accent};overflow:hidden;box-shadow:0 14px 30px rgba(0,0,0,.3)}.pframe img{width:100%;height:100%;object-fit:cover;object-position:top}
.pf-kolam{aspect-ratio:1/1;border-radius:999px;border-color:#FFF8EB}.pf-rose{border-radius:999px;border-color:#C98E63}.pf-peacock{border-radius:999px 999px 6px 6px;border-color:#E8C35D}.pf-mallipoo{border:0;width:54%;aspect-ratio:3/4;background:transparent}.pf-mallipoo .garland{object-fit:contain}.pf-mallipoo .m-inner{position:absolute;left:22.3%;top:22%;width:55.4%;height:56.2%;object-fit:cover;object-position:top}
.meta{font-size:.75rem;margin:0;letter-spacing:.08em}
.frame{height:calc(100% - 28px);margin:14px;border:2px solid ${tpl.accent};padding:14px;display:flex;flex-direction:column}
.tpl-kolam .frame{height:calc(100% - 76px);margin:38px 14px;border-style:dashed;border-color:#6F1F1688}
.tpl-angavastram .frame{margin-left:32px}
.head,.foot{text-align:center;font-size:.6rem;letter-spacing:.16em;text-transform:uppercase;color:${tpl.subInk};margin:4px 0}
.grid{flex:1;display:grid;gap:10px;min-height:0}.grid.pair.sq,.grid.quad{grid-template-columns:1fr 1fr}.grid.pair.a4{grid-template-columns:1fr;grid-template-rows:1fr 1fr}.grid.trio{grid-template-columns:1fr 1fr}.grid.trio figure:first-child{grid-column:span 2}
figure{margin:0;background:#fff;padding:7px;border:1px solid ${tpl.accent};display:flex;min-height:0}figure img{width:100%;height:100%;object-fit:cover;object-position:50% 20%}
.closing.tpl-gopuram{background:linear-gradient(155deg,#FCE392 0%,#D49A21 50%,#9E680C 100%);color:#4A2504}
.closing.tpl-peacock{background:linear-gradient(rgba(4,36,40,.66),rgba(4,36,40,.66)),url('${coverSrc}') center/cover;color:#FCE8A4}
.closing.tpl-heirloom{background:linear-gradient(rgba(38,6,14,.62),rgba(38,6,14,.62)),url('${coverSrc}') center/cover;color:#FFE8A3}
.kolam{width:110px}.kolam.scr{mix-blend-mode:screen;filter:brightness(1.6) contrast(1.3)}
.nav{margin-top:16px;display:flex;gap:16px;align-items:center;color:#FFE8A3}button{background:${tpl.border};color:#FFF8EB;border:1px solid ${tpl.accent};padding:10px 22px;border-radius:999px;font-weight:600;cursor:pointer}
</style></head><body><div class="book">${pages.join('')}</div><div class="nav"><button onclick="go(-1)">← Prev</button><span id="pg">1 / ${pages.length}</span><button onclick="go(1)">Next →</button></div><script>let i=0,ps=[...document.querySelectorAll('.page')];function show(){ps.forEach((p,k)=>p.classList.toggle('active',k===i));document.getElementById('pg').textContent=(i+1)+' / '+ps.length}function go(d){i=Math.max(0,Math.min(ps.length-1,i+d));show()}show();</script></body></html>`;
  onProgress?.(100);
  const safeName = (compiledBy || 'Guest').replace(/[^a-zA-Z0-9]+/g, '-');
  return { blob: new Blob([html], { type: 'text/html;charset=utf-8' }), fileName: `${CONFIG.couplePdfPrefix}-${templateId}-${format}-flipbook-${safeName}.html`, type: 'html' };
}
