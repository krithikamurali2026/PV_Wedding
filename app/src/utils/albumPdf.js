import { CONFIG } from '../config.js';
import { ensureLanguageFontLoaded } from '../i18n/index.jsx';
import { fetchPhotosBase64 } from './api.js';

export const COUPLE_FULL_TITLE = 'Padmini & Venkatramana';
export const ALBUM_SUBTITLE = 'Kalyana Vaibhogam';

export const ALBUM_PALETTES = [
  { id: 'default', name: 'Theme Default', primary: '#C9982A', deep: '#6E4C08', gold: '#F0CA60', soft: '#FAF2DE', ink: '#3B2306', sub: '#7A5418', isDefault: true },
  { id: 'gold', name: 'Antique Temple Gold', primary: '#A87310', deep: '#5A3B04', gold: '#F6D778', soft: '#FCF4DC', ink: '#3B2504', sub: '#75531C' },
  { id: 'maroon', name: 'Kanjeevaram Maroon', primary: '#7A1833', deep: '#4A0A1C', gold: '#DFB645', soft: '#FBF3E4', ink: '#3B0C19', sub: '#764A32' },
  { id: 'emerald', name: 'Peacock Emerald', primary: '#0F6169', deep: '#08363B', gold: '#E5C158', soft: '#E8F4F2', ink: '#0A3338', sub: '#2F5C60' },
  { id: 'rose', name: 'Rose Gold Lotus', primary: '#963A59', deep: '#521A2E', gold: '#E8BA92', soft: '#FAF0F3', ink: '#461329', sub: '#753E53' },
  { id: 'indigo', name: 'Srirangam Indigo', primary: '#203A75', deep: '#0E1C3D', gold: '#F2D272', soft: '#EDF2FA', ink: '#102247', sub: '#42557A' },
  { id: 'ivory', name: 'Pearl Champagne', primary: '#8A7046', deep: '#4A3A20', gold: '#F4E4BE', soft: '#F6EFE2', ink: '#2F2516', sub: '#6E5D45' },
];

/** Rich inner page background colour presets — always defaults to each theme's curated signature colour! */
export const PAGE_COLOURS = [
  { id: 'default', name: 'Theme Default', swatch: '#D8B665', bg: null, bgEnd: null, dark: false, isDefault: true },
  { id: 'gold', name: 'Temple Gold', swatch: '#DFBA62', bg: '#E9C873', bgEnd: '#CE9F3B', dark: false, ink: '#3B1E03', subInk: '#623808', accent: '#7D4E06' },
  { id: 'sandal', name: 'Sandalwood Silk', swatch: '#E2CCA2', bg: '#E9D8B4', bgEnd: '#D8C090', dark: false, ink: '#4E1424', subInk: '#6B492A', accent: '#A87414' },
  { id: 'semman', name: 'Semman Red', swatch: '#74231A', bg: '#7A251B', bgEnd: '#57160F', dark: true, ink: '#FFF5E4', subInk: '#F6D9B2', accent: '#F6E8D0' },
  { id: 'peacock', name: 'Peacock Teal', swatch: '#0B4A52', bg: '#0D525A', bgEnd: '#072D32', dark: true, ink: '#FCE9AC', subInk: '#CBECE6', accent: '#E5BF56' },
  { id: 'crimson', name: 'Kanjeevaram Wine', swatch: '#530F23', bg: '#571126', bgEnd: '#350715', dark: true, ink: '#FFE9A8', subInk: '#F4D3AF', accent: '#E2B84A' },
  { id: 'indigo', name: 'Midnight Indigo', swatch: '#10234E', bg: '#132859', bgEnd: '#08132E', dark: true, ink: '#F8DA7E', subInk: '#CDD8F0', accent: '#E8C563' },
  { id: 'blush', name: 'Lotus Rose', swatch: '#D7AEB8', bg: '#E2BEC6', bgEnd: '#CC9EA9', dark: false, ink: '#4E1528', subInk: '#6E3548', accent: '#9B5A40' },
  { id: 'sage', name: 'Sage Botanical', swatch: '#BFD3BF', bg: '#CEE0CD', bgEnd: '#B2C8B2', dark: false, ink: '#143E2D', subInk: '#355E4B', accent: '#8E6D20' },
  { id: 'linen', name: 'Warm Linen', swatch: '#D2C0A6', bg: '#DBCCB5', bgEnd: '#C8B396', dark: false, ink: '#331C11', subInk: '#5F4130', accent: '#8F623E' },
  { id: 'obsidian', name: 'Obsidian Gold', swatch: '#1B1715', bg: '#221C19', bgEnd: '#100D0B', dark: true, ink: '#F8DE8C', subInk: '#D5C39F', accent: '#DFB64C' },
  { id: 'ivory', name: 'Warm Ivory', swatch: '#F3ECE0', bg: '#F6F0E4', bgEnd: '#EAE0CE', dark: false, ink: '#3B2314', subInk: '#6D523E', accent: '#B88928' },
];

export const FRAME_STYLES = [
  { id: 'default', label: 'Theme Default' },
  { id: 'gold', label: 'Thin Gold' },
  { id: 'none', label: 'Frameless' },
  { id: 'mat', label: 'Museum Mat' },
  { id: 'rounded', label: 'Soft Rounded' },
];

export const ALBUM_TEMPLATES = [
  {
    id: 'gopuram',
    label: 'Golden Gopuram',
    desc: 'Sunlit temple archway, carved pillars, brass lamps & rich antique-gold silk pages',
    coverImg: '/album/cover-gopuram.jpg',
    bg: '#E9C873',
    bgEnd: '#CE9F3B',
    isDarkPage: false,
    coverColor: '#7A4A08',
    coverInk: '#FFF0B8',
    ink: '#3B1E03',
    subInk: '#623808',
    accent: '#9E6B0C',
    border: '#7A4A08',
    defaultFrame: 'gold',
    badge: 'Temple Gold',
    isDarkCover: true,
  },
  {
    id: 'peacock',
    label: 'Royal Peacock',
    desc: 'Deep jewel peacock-teal silk with gilded feather fans across every page',
    coverImg: '/album/cover-peacock.jpg',
    bg: '#0D525A',
    bgEnd: '#072D32',
    isDarkPage: true,
    coverColor: '#06383E',
    coverInk: '#FCE8A4',
    ink: '#FCE9AC',
    subInk: '#CBECE6',
    accent: '#E5BF56',
    border: '#DFB64C',
    defaultFrame: 'gold',
    badge: 'Peacock Zari',
    isDarkCover: true,
  },
  {
    id: 'kolam',
    label: 'Sikku Kolam',
    desc: 'Full semman terracotta-red pages adorned with real rice-flour Sikku Kolams',
    coverImg: '',
    bg: '#7A251B',
    bgEnd: '#57160F',
    isDarkPage: true,
    coverColor: '#6F1F16',
    coverInk: '#FFF8EB',
    ink: '#FFF5E4',
    subInk: '#F6D9B2',
    accent: '#F6E8D0',
    border: '#F6E8D0',
    defaultFrame: 'gold',
    badge: 'Heritage Kolam',
    isDarkCover: true,
  },
  {
    id: 'mallipoo',
    label: 'Madurai Mallipoo',
    desc: 'Fresh jasmine garland cover with lush botanical sage-green cotton pages',
    coverImg: '/thamboolam/frame-mallipoo.jpg',
    bg: '#CEE0CD',
    bgEnd: '#B2C8B2',
    isDarkPage: false,
    coverColor: '#C9DBC8',
    coverInk: '#143E2D',
    ink: '#143E2D',
    subInk: '#355E4B',
    accent: '#9C7824',
    border: '#255B43',
    defaultFrame: 'gold',
    badge: 'Fresh Jasmine',
    isDarkCover: false,
  },
  {
    id: 'heirloom',
    label: 'Kanjeevaram Silk',
    desc: 'Wine-crimson raw silk pages woven with antique gold zari & rekku temple borders',
    coverImg: '/album/cover-kanjeevaram.jpg',
    bg: '#571126',
    bgEnd: '#350715',
    isDarkPage: true,
    coverColor: '#4E0A1D',
    coverInk: '#FFE8A3',
    ink: '#FFE9A8',
    subInk: '#F4D3AF',
    accent: '#E2B84A',
    border: '#E2B84A',
    defaultFrame: 'gold',
    badge: 'Crimson Zari',
    isDarkCover: true,
  },
  {
    id: 'rose',
    label: 'Lotus Rose Silk',
    desc: 'Rich dusty blush-rose silk pages with rose-gold lotus vines & oval cameo cover',
    coverImg: '/album/cover-lotus-rose.jpg',
    bg: '#E2BEC6',
    bgEnd: '#CC9EA9',
    isDarkPage: false,
    coverColor: '#E5C4CA',
    coverInk: '#4E1528',
    ink: '#4E1528',
    subInk: '#6E3548',
    accent: '#A86B4D',
    border: '#8E3550',
    defaultFrame: 'rounded',
    badge: 'Blush Cameo',
    isDarkCover: false,
  },
  {
    id: 'angavastram',
    label: 'Pattu Angavastram',
    desc: 'Warm sandalwood kora-silk pages framed edge-to-edge in maroon & gold korvai border',
    coverImg: '',
    bg: '#E9D8B4',
    bgEnd: '#D8C090',
    isDarkPage: false,
    coverColor: '#E9D8B4',
    coverInk: '#5D0E24',
    ink: '#5D0E24',
    subInk: '#6B492A',
    accent: '#B58016',
    border: '#7A1833',
    defaultFrame: 'gold',
    badge: 'Silk Korvai',
    isDarkCover: false,
  },
  {
    id: 'indigo',
    label: 'Midnight Tanjore',
    desc: 'Deep royal navy-indigo pages with celestial gold stars & editorial split cover',
    coverImg: '',
    bg: '#132859',
    bgEnd: '#08132E',
    isDarkPage: true,
    coverColor: '#0B1A3D',
    coverInk: '#F5D67B',
    ink: '#F8DA7E',
    subInk: '#CDD8F0',
    accent: '#E8C563',
    border: '#E8C563',
    defaultFrame: 'gold',
    badge: 'Twilight Gold',
    isDarkCover: true,
  },
  {
    id: 'polaroid',
    label: 'Sunlit Linen',
    desc: 'Warm tactile oatmeal-linen pages with stitched borders & taped Polaroid mounts',
    coverImg: '/album/cover-linen.jpg',
    bg: '#DBCCB5',
    bgEnd: '#C8B396',
    isDarkPage: false,
    coverColor: '#DCD0BD',
    coverInk: '#331C11',
    ink: '#331C11',
    subInk: '#5F4130',
    accent: '#9C6D38',
    border: '#784E2C',
    defaultFrame: 'polaroid',
    badge: 'Linen & Washi',
    isDarkCover: false,
  },
];

export function resolveAlbumConfig(templateId, paletteId = 'default', pageBgId = 'default', frameStyle = 'default') {
  const base = ALBUM_TEMPLATES.find((t) => t.id === templateId) || ALBUM_TEMPLATES[0];
  const pal = ALBUM_PALETTES.find((p) => p.id === paletteId);
  const pg = PAGE_COLOURS.find((c) => c.id === pageBgId);

  let out = {
    ...base,
    paletteId: pal?.id || 'default',
    paletteName: pal?.name || 'Theme Default',
    pageBgId: pg?.id || 'default',
    pageBgName: pg?.name || 'Theme Default',
    frameMode: frameStyle && frameStyle !== 'default' ? frameStyle : base.defaultFrame,
    tintHex: base.border,
  };

  // Apply custom accent/foil palette when user explicitly selects one
  if (pal && pal.id !== 'default') {
    out.accent = pal.gold;
    out.border = out.isDarkPage ? pal.gold : pal.primary;
    out.tintHex = pal.primary;
    if (base.id === 'heirloom' || base.id === 'peacock') {
      out.coverColor = pal.deep;
    }
  }

  // Apply custom inner page colour when user explicitly selects one (always ensures high contrast!)
  if (pg && pg.id !== 'default' && pg.bg) {
    out.bg = pg.bg;
    out.bgEnd = pg.bgEnd;
    out.isDarkPage = pg.dark;
    out.ink = pg.ink;
    out.subInk = pg.subInk;
    if (!pal || pal.id === 'default') out.accent = pg.accent;
  }

  return out;
}

/** Backwards-compatible helper */
function resolvePalette(templateId, paletteId, pageBgId = 'default', frameStyle = 'default') {
  return resolveAlbumConfig(templateId, paletteId, pageBgId, frameStyle);
}

/** Normalize optional user-supplied subtitle / date / curated-for strings (empty = cleanly omitted!) */
export function resolveTextFields({ subtitle, dateText, curatedFor, guestName, formattedDate }) {
  const sub = subtitle === undefined ? ALBUM_SUBTITLE : String(subtitle).trim();
  const date = dateText === undefined ? (formattedDate || 'Wednesday, 20 January 2027') : String(dateText).trim();
  const rawCurated = curatedFor === undefined ? (guestName || '') : String(curatedFor).trim();
  const curated = rawCurated ? (rawCurated.toLowerCase().startsWith('curated for') ? rawCurated : `Curated for ${rawCurated}`) : '';
  return { sub, date, curated };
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

function fillRichPageBg(ctx, w, h, tpl) {
  const g = ctx.createRadialGradient(w * 0.5, h * 0.42, Math.min(w, h) * 0.08, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  g.addColorStop(0, tpl.bg);
  g.addColorStop(1, tpl.bgEnd || tpl.bg);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function drawPaperGrain(ctx, w, h, alpha = 0.032, weave = false, light = false) {
  ctx.save();
  if (weave) {
    ctx.strokeStyle = light ? 'rgba(255, 240, 210, 0.045)' : 'rgba(96, 66, 36, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 12) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 12) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }
  ctx.fillStyle = light ? `rgba(255, 245, 225, ${alpha})` : `rgba(82, 54, 28, ${alpha})`;
  for (let i = 0; i < 950; i++) ctx.fillRect((i * 197.3) % w, (i * 353.7) % h, 1.7, 1.7);
  ctx.restore();
}

function drawRekkuStrip(ctx, x, y, length, horizontal, color, step = 20, height = 9) {
  ctx.save();
  ctx.fillStyle = color;
  const count = Math.floor(length / step);
  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    if (horizontal) {
      const px = x + i * step;
      ctx.moveTo(px, y); ctx.lineTo(px + step / 2, y + height); ctx.lineTo(px + step, y);
    } else {
      const py = y + i * step;
      ctx.moveTo(x, py); ctx.lineTo(x + height, py + step / 2); ctx.lineTo(x, py + step);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawOrnateCorner(ctx, x, y, sx, sy, color, size = 36) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
  ctx.strokeStyle = color; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(0, size); ctx.lineTo(0, 0); ctx.lineTo(size, 0); ctx.stroke();
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(6, size * 0.72); ctx.lineTo(6, 6); ctx.lineTo(size * 0.72, 6); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(12, 12, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawPeacockFeather(ctx, cx, cy, angle = 0, scale = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle); ctx.scale(scale, scale);
  ctx.strokeStyle = '#E8C258'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 34); ctx.quadraticCurveTo(4, 10, 0, -18); ctx.stroke();
  ctx.fillStyle = '#0F766E'; ctx.beginPath(); ctx.ellipse(0, -10, 14, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#E8BE52'; ctx.beginPath(); ctx.ellipse(0, -12, 9.5, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#123A78'; ctx.beginPath(); ctx.ellipse(0, -13, 5.8, 8.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFF3B8'; ctx.beginPath(); ctx.arc(-2, -16, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawJasmineRosette(ctx, cx, cy, scale = 1, petalColor = '#FFFDF8', centerColor = '#E89AB0') {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  ctx.fillStyle = '#255B43';
  ctx.beginPath(); ctx.ellipse(-14, 5, 12, 4.8, -0.45, 0, Math.PI * 2); ctx.ellipse(14, -5, 12, 4.8, -0.45, 0, Math.PI * 2); ctx.fill();
  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = petalColor;
    ctx.beginPath(); ctx.ellipse(Math.cos(a) * 6.8, Math.sin(a) * 6.8, 6.4, 4, a, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = centerColor; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawStar4(ctx, cx, cy, r, color) {
  ctx.save(); ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.3;
    ctx[i === 0 ? 'moveTo' : 'lineTo'](cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
  }
  ctx.closePath(); ctx.fill(); ctx.restore();
}

function traceOctagon(ctx, x, y, w, h, cutRatio = 0.13) {
  const cx = w * cutRatio, cy = h * cutRatio;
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
  ctx.fillStyle = maroon; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = gold;
  if (horizontal) {
    ctx.fillRect(x, y + Math.round(h * 0.12), w, Math.max(3, Math.round(h * 0.05)));
    ctx.fillRect(x, y + h - Math.round(h * 0.18), w, Math.max(3, Math.round(h * 0.05)));
    ctx.fillRect(x, y + Math.round(h * 0.48), w, Math.max(2, Math.round(h * 0.04)));
    drawRekkuStrip(ctx, x, y - 10, w, true, maroon, 24, 10);
    drawRekkuStrip(ctx, x, y, w, true, gold, 18, 6);
  } else {
    ctx.fillRect(x + Math.round(w * 0.12), y, Math.max(3, Math.round(w * 0.05)), h);
    ctx.fillRect(x + w - Math.round(w * 0.18), y, Math.max(3, Math.round(w * 0.05)), h);
    ctx.fillRect(x + Math.round(w * 0.48), y, Math.max(2, Math.round(w * 0.04)), h);
    drawRekkuStrip(ctx, x + w, y, h, false, maroon, 24, 12);
    drawRekkuStrip(ctx, x + w - 10, y, h, false, gold, 18, -6);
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

function drawFeatheredCouple(ctx, img, x, y, w, h) {
  if (!img) return;
  const off = document.createElement('canvas');
  off.width = Math.max(1, Math.round(w));
  off.height = Math.max(1, Math.round(h));
  const octx = off.getContext('2d');
  octx.drawImage(img, 0, 0, off.width, off.height);
  octx.globalCompositeOperation = 'destination-in';
  const g = octx.createRadialGradient(
    off.width * 0.5, off.height * 0.52, Math.min(off.width, off.height) * 0.28,
    off.width * 0.5, off.height * 0.52, Math.max(off.width, off.height) * 0.5
  );
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(0.72, 'rgba(0,0,0,1)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  octx.fillStyle = g;
  octx.fillRect(0, 0, off.width, off.height);
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(off, x, y, w, h);
  ctx.restore();
}

/** Rich FULL-PAGE interior aesthetic matching every theme — ZERO boring white-white pages! */
function drawInteriorThemeBorder(ctx, w, h, tpl, kolamRound, kolamDiamond, kolamWhiteRound, kolamWhiteDiamond) {
  ctx.save();
  const m = Math.round(Math.min(w, h) * 0.028);

  // Subtle woven grain across entire coloured page
  drawPaperGrain(ctx, w, h, tpl.isDarkPage ? 0.032 : 0.026, tpl.id === 'angavastram' || tpl.id === 'polaroid', tpl.isDarkPage);

  if (tpl.id === 'gopuram') {
    if (kolamRound) {
      ctx.save(); ctx.globalAlpha = 0.14;
      const ks = Math.min(w, h) * 0.62;
      ctx.drawImage(kolamRound, (w - ks) / 2, (h - ks) / 2, ks, ks);
      ctx.restore();
    }
    ctx.strokeStyle = tpl.accent; ctx.lineWidth = 8; ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = tpl.isDarkPage ? 'rgba(255,240,184,0.65)' : '#6E3E04'; ctx.lineWidth = 2.2; ctx.strokeRect(30, 30, w - 60, h - 60);
    drawOrnateCorner(ctx, 30, 30, 1, 1, tpl.accent, 44);
    drawOrnateCorner(ctx, w - 30, 30, -1, 1, tpl.accent, 44);
    drawOrnateCorner(ctx, 30, h - 30, 1, -1, tpl.accent, 44);
    drawOrnateCorner(ctx, w - 30, h - 30, -1, -1, tpl.accent, 44);
  } else if (tpl.id === 'peacock') {
    ctx.strokeStyle = tpl.accent; ctx.lineWidth = 6; ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.strokeStyle = tpl.isDarkPage ? 'rgba(229,191,86,0.45)' : 'rgba(11,94,99,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(m + 12, m + 12, w - (m + 12) * 2, h - (m + 12) * 2);
    drawPeacockFeather(ctx, m + 36, m + 36, -0.78, 0.78);
    drawPeacockFeather(ctx, w - m - 36, m + 36, 0.78, 0.78);
    drawPeacockFeather(ctx, m + 36, h - m - 36, -2.35, 0.78);
    drawPeacockFeather(ctx, w - m - 36, h - m - 36, 2.35, 0.78);
  } else if (tpl.id === 'kolam') {
    // FULL-PAGE semman terracotta porch aesthetic with real rice-flour white Sikku Kolams!
    const useWhite = tpl.isDarkPage;
    if (useWhite) {
      drawKolamScreened(ctx, kolamWhiteRound, w * 0.14, (h - w * 0.72) / 2, w * 0.72, 0.22);
      const cs = Math.round(Math.min(w, h) * 0.12);
      drawKolamScreened(ctx, kolamWhiteDiamond, 28, 28, cs, 0.85);
      drawKolamScreened(ctx, kolamWhiteDiamond, w - cs - 28, 28, cs, 0.85);
      drawKolamScreened(ctx, kolamWhiteDiamond, 28, h - cs - 28, cs, 0.85);
      drawKolamScreened(ctx, kolamWhiteDiamond, w - cs - 28, h - cs - 28, cs, 0.85);
    } else if (kolamRound) {
      ctx.save(); ctx.globalAlpha = 0.14;
      const ks = Math.min(w, h) * 0.62;
      ctx.drawImage(kolamRound, (w - ks) / 2, (h - ks) / 2, ks, ks);
      ctx.restore();
    }
    ctx.strokeStyle = useWhite ? 'rgba(255,245,228,0.68)' : 'rgba(116,35,26,0.5)';
    ctx.lineWidth = 2.8; ctx.setLineDash([5, 9]);
    ctx.strokeRect(22, 22, w - 44, h - 44);
    ctx.setLineDash([]);
  } else if (tpl.id === 'mallipoo') {
    ctx.strokeStyle = tpl.isDarkPage ? tpl.accent : '#255B4399'; ctx.lineWidth = 2.6; ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.strokeStyle = tpl.accent; ctx.lineWidth = 1.8; ctx.strokeRect(m + 12, m + 12, w - (m + 12) * 2, h - (m + 12) * 2);
    drawJasmineRosette(ctx, m + 22, m + 22, 1.35);
    drawJasmineRosette(ctx, w - m - 22, m + 22, 1.35);
    drawJasmineRosette(ctx, m + 22, h - m - 22, 1.35);
    drawJasmineRosette(ctx, w - m - 22, h - m - 22, 1.35);
  } else if (tpl.id === 'heirloom') {
    ctx.strokeStyle = tpl.accent; ctx.lineWidth = 7; ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.strokeStyle = tpl.isDarkPage ? 'rgba(255,232,163,0.48)' : 'rgba(122,24,51,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(m + 14, m + 14, w - (m + 14) * 2, h - (m + 14) * 2);
    ctx.globalAlpha = 0.55;
    drawRekkuStrip(ctx, m + 20, m + 16, w - (m + 20) * 2, true, tpl.accent, 22, 8);
    drawRekkuStrip(ctx, m + 20, h - m - 16, w - (m + 20) * 2, true, tpl.accent, 22, -8);
    ctx.globalAlpha = 1;
    drawOrnateCorner(ctx, m + 14, m + 14, 1, 1, tpl.accent, 42);
    drawOrnateCorner(ctx, w - m - 14, m + 14, -1, 1, tpl.accent, 42);
    drawOrnateCorner(ctx, m + 14, h - m - 14, 1, -1, tpl.accent, 42);
    drawOrnateCorner(ctx, w - m - 14, h - m - 14, -1, -1, tpl.accent, 42);
  } else if (tpl.id === 'rose') {
    ctx.strokeStyle = tpl.accent; ctx.lineWidth = 2.6; ctx.strokeRect(m + 4, m + 4, w - (m + 4) * 2, h - (m + 4) * 2);
    ctx.strokeStyle = tpl.isDarkPage ? 'rgba(255,230,235,0.35)' : 'rgba(142,53,80,0.4)'; ctx.lineWidth = 1.6; ctx.strokeRect(m + 16, m + 16, w - (m + 16) * 2, h - (m + 16) * 2);
    drawJasmineRosette(ctx, m + 24, m + 24, 1.25, '#FBE6EB', '#8E3550');
    drawJasmineRosette(ctx, w - m - 24, m + 24, 1.25, '#FBE6EB', '#8E3550');
    drawJasmineRosette(ctx, m + 24, h - m - 24, 1.25, '#FBE6EB', '#8E3550');
    drawJasmineRosette(ctx, w - m - 24, h - m - 24, 1.25, '#FBE6EB', '#8E3550');
  } else if (tpl.id === 'angavastram') {
    // REAL full-page folded angavastram: broad woven maroon & gold korvai border across LEFT & BOTTOM edges!
    const bandW = Math.round(w * 0.088);
    const bandH = Math.round(h * 0.082);
    drawKorvaiBand(ctx, 0, 0, bandW, h, false, '#74142E', '#DCA730');
    drawKorvaiBand(ctx, 0, h - bandH, w, bandH, true, '#74142E', '#DCA730');
    ctx.strokeStyle = 'rgba(181,128,22,0.58)'; ctx.lineWidth = 2;
    ctx.strokeRect(bandW + 22, 26, w - bandW - 48, h - bandH - 52);
  } else if (tpl.id === 'indigo') {
    ctx.strokeStyle = tpl.accent; ctx.lineWidth = 5; ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.strokeStyle = tpl.isDarkPage ? 'rgba(248,218,126,0.4)' : 'rgba(27,53,107,0.45)'; ctx.lineWidth = 1.8; ctx.strokeRect(m + 12, m + 12, w - (m + 12) * 2, h - (m + 12) * 2);
    drawStar4(ctx, m + 32, m + 32, 14, tpl.accent);
    drawStar4(ctx, w - m - 32, m + 32, 14, tpl.accent);
    drawStar4(ctx, m + 32, h - m - 32, 14, tpl.accent);
    drawStar4(ctx, w - m - 32, h - m - 32, 14, tpl.accent);
  } else {
    ctx.strokeStyle = tpl.isDarkPage ? 'rgba(245,220,160,0.55)' : 'rgba(120,78,44,0.55)';
    ctx.lineWidth = 2.6; ctx.setLineDash([12, 9]);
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
  else if (mode === 'rounded') { ctx.beginPath(); ctx.roundRect(x, y, boxW, boxH, Math.min(boxW, boxH) * 0.08); ctx.closePath(); }
  else { ctx.beginPath(); ctx.rect(x, y, boxW, boxH); }
  ctx.clip();
  if (img) {
    const ir = img.width / img.height, br = boxW / boxH;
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
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(235, 204, 122, 0.88)';
  ctx.shadowColor = 'rgba(0,0,0,0.16)'; ctx.shadowBlur = 6;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

function drawPageHeader(ctx, w, h, tpl, isSquare, sub) {
  ctx.save();
  const y = Math.round(h * (isSquare ? 0.082 : 0.068));
  const cx = tpl.id === 'angavastram' ? w * 0.545 : w / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = tpl.subInk;
  ctx.font = `600 ${Math.round(w * 0.015)}px "Inter", sans-serif`;
  const txt = sub ? `${COUPLE_FULL_TITLE.toUpperCase()}   ·   ${sub.toUpperCase()}` : COUPLE_FULL_TITLE.toUpperCase();
  ctx.fillText(txt, cx, y);
  ctx.restore();
}

function drawPageFooter(ctx, w, h, tpl, pageNum, isSquare) {
  ctx.save();
  const y = h - Math.round(h * (tpl.id === 'angavastram' ? (isSquare ? 0.115 : 0.105) : (isSquare ? 0.068 : 0.056)));
  const cx = tpl.id === 'angavastram' ? w * 0.545 : w / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = tpl.subInk;
  ctx.font = `600 ${Math.round(w * 0.0145)}px "Inter", sans-serif`;
  ctx.fillText(`—  ${String(pageNum).padStart(2, '0')}  —`, cx, y);
  ctx.restore();
}

/** Respects user's chosen Photo Frame Style — defaults to sleek Thin Gold / Polaroid (no boring white boxes!) */
function drawFramedPhotoSlot(ctx, img, bx, by, boxW, boxH, tpl, rot = 0) {
  ctx.save();
  const mode = tpl.frameMode || 'gold';
  if (rot !== 0 && mode === 'polaroid') { ctx.translate(bx + boxW / 2, by + boxH / 2); ctx.rotate(rot); bx = -boxW / 2; by = -boxH / 2; }

  if (mode === 'none') {
    ctx.shadowColor = 'rgba(0,0,0,0.28)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#000'; ctx.fillRect(bx, by, boxW, boxH);
    ctx.shadowColor = 'transparent';
    drawCoverImage(ctx, img, bx, by, boxW, boxH, 'rect', 0.2);
  } else if (mode === 'rounded') {
    ctx.shadowColor = 'rgba(0,0,0,0.26)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 7;
    drawCoverImage(ctx, img, bx, by, boxW, boxH, 'rounded', 0.2);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = tpl.accent; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(bx, by, boxW, boxH, Math.min(boxW, boxH) * 0.08); ctx.stroke();
  } else if (mode === 'polaroid') {
    const mat = 14, botMat = 26;
    ctx.shadowColor = 'rgba(42,24,12,0.26)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#FFFDF7'; ctx.fillRect(bx - mat, by - mat, boxW + mat * 2, boxH + mat + botMat);
    ctx.shadowColor = 'transparent';
    drawCoverImage(ctx, img, bx, by, boxW, boxH, 'rect', 0.2);
    drawWashiTape(ctx, bx + boxW / 2, by - mat, Math.min(116, boxW * 0.34), 24, rot >= 0 ? -0.09 : 0.09);
  } else if (mode === 'mat') {
    const mat = 12;
    ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#FAF5EC'; ctx.fillRect(bx - mat, by - mat, boxW + mat * 2, boxH + mat * 2);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = tpl.accent; ctx.lineWidth = 2.2;
    ctx.strokeRect(bx - mat, by - mat, boxW + mat * 2, boxH + mat * 2);
    drawCoverImage(ctx, img, bx, by, boxW, boxH, 'rect', 0.2);
  } else {
    // Sleek Thin Gold hairline directly on the rich silk/terracotta page — ZERO clunky white box!
    ctx.shadowColor = 'rgba(0,0,0,0.26)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 7;
    ctx.fillStyle = tpl.accent; ctx.fillRect(bx - 3, by - 3, boxW + 6, boxH + 6);
    ctx.shadowColor = 'transparent';
    drawCoverImage(ctx, img, bx, by, boxW, boxH, 'rect', 0.2);
  }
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

/** 9 museum-grade covers — Golden Gopuram uses full sunlit temple doorway + seamless couple portrait! */
function renderCoverToCanvas(ctx, pw, ph, tpl, assets, fields, isSquare) {
  const { coupleImg, coverBg, kolamWhiteRound, kolamWhiteDiamond } = assets;
  const { sub, date, curated } = fields;

  if (tpl.id === 'gopuram') {
    // Full-bleed sunlit South Indian temple doorway with carved yali pillars & twin brass lamps!
    ctx.save(); ctx.filter = 'sepia(0.16) saturate(1.22) brightness(1.03)';
    if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.5);
    ctx.restore();
    // Subtle golden sheen + double carved antique-gold inner frame
    const topVign = ctx.createLinearGradient(0, 0, 0, ph * 0.34);
    topVign.addColorStop(0, 'rgba(66,24,6,0.78)'); topVign.addColorStop(1, 'rgba(66,24,6,0)');
    ctx.fillStyle = topVign; ctx.fillRect(0, 0, pw, ph * 0.34);
    const botVign = ctx.createLinearGradient(0, ph * 0.72, 0, ph);
    botVign.addColorStop(0, 'rgba(48,22,4,0)'); botVign.addColorStop(1, 'rgba(42,18,2,0.82)');
    ctx.fillStyle = botVign; ctx.fillRect(0, ph * 0.72, pw, ph * 0.28);

    ctx.strokeStyle = '#FCE392'; ctx.lineWidth = 5; ctx.strokeRect(20, 20, pw - 40, ph - 40);
    ctx.strokeStyle = 'rgba(255,244,196,0.55)'; ctx.lineWidth = 2; ctx.strokeRect(32, 32, pw - 64, ph - 64);

    // Couple seamlessly standing inside the glowing golden temple doorway via multiply blend + feathered edge!
    if (coupleImg) {
      const ch = ph * (isSquare ? 0.56 : 0.50);
      const cw = ch * (coupleImg.width / coupleImg.height);
      const cx = (pw - cw) / 2;
      const cy = ph * (isSquare ? 0.25 : 0.28);
      drawFeatheredCouple(ctx, coupleImg, cx, cy, cw, ch);
    }

    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(38,14,2,0.92)'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#FFEFA8';
    ctx.font = `700 ${Math.round(pw * 0.056)}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * (isSquare ? 0.14 : 0.125));
    if (sub) {
      ctx.fillStyle = '#FFF8E2';
      ctx.font = `italic 600 ${Math.round(pw * 0.036)}px "Cormorant Garamond", serif`;
      ctx.fillText(sub, pw / 2, ph * (isSquare ? 0.195 : 0.17));
    }
    if (date) {
      ctx.fillStyle = '#FCE392';
      ctx.font = `700 ${Math.round(pw * 0.0175)}px "Inter", sans-serif`;
      ctx.fillText(date.toUpperCase(), pw / 2, ph * (curated ? 0.88 : 0.91));
    }
    if (curated) {
      ctx.fillStyle = '#FFF8E2';
      ctx.font = `italic 600 ${Math.round(pw * 0.028)}px "Cormorant Garamond", serif`;
      ctx.fillText(curated, pw / 2, ph * 0.925);
    }
    ctx.shadowBlur = 0;
    return;
  }

  if (tpl.id === 'kolam') {
    const g = ctx.createRadialGradient(pw / 2, ph * 0.44, 40, pw / 2, ph / 2, ph * 0.78);
    g.addColorStop(0, '#8A281E'); g.addColorStop(1, '#58160F');
    ctx.fillStyle = g; ctx.fillRect(0, 0, pw, ph);
    drawKolamScreened(ctx, kolamWhiteRound, pw * 0.12, ph * 0.18, pw * 0.76, 0.34);
    const cs = pw * 0.17;
    drawKolamScreened(ctx, kolamWhiteDiamond, 28, 28, cs, 0.82);
    drawKolamScreened(ctx, kolamWhiteDiamond, pw - cs - 28, 28, cs, 0.82);
    drawKolamScreened(ctx, kolamWhiteDiamond, 28, ph - cs - 28, cs, 0.82);
    drawKolamScreened(ctx, kolamWhiteDiamond, pw - cs - 28, ph - cs - 28, cs, 0.82);
    ctx.strokeStyle = 'rgba(255, 246, 232, 0.74)'; ctx.lineWidth = 3; ctx.setLineDash([5, 9]);
    ctx.strokeRect(24, 24, pw - 48, ph - 48); ctx.setLineDash([]);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFF7E8'; ctx.font = `700 ${Math.round(pw * 0.052)}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * (isSquare ? 0.185 : 0.175));
    if (sub) {
      ctx.fillStyle = '#FAD89D'; ctx.font = `italic 600 ${Math.round(pw * 0.034)}px "Cormorant Garamond", serif`;
      ctx.fillText(sub, pw / 2, ph * (isSquare ? 0.235 : 0.215));
    }
    const cr = isSquare ? pw * 0.195 : pw * 0.235;
    ctx.save(); ctx.beginPath(); ctx.arc(pw / 2, ph * 0.515, cr + 10, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF6E8'; ctx.fill(); ctx.restore();
    drawCoverImage(ctx, coupleImg, pw / 2 - cr, ph * 0.515 - cr, cr * 2, cr * 2, 'circle', 0.16);
    if (date) {
      ctx.fillStyle = '#FBE5BE'; ctx.font = `600 ${Math.round(pw * 0.017)}px "Inter", sans-serif`;
      ctx.fillText(date.toUpperCase(), pw / 2, ph * (curated ? 0.845 : 0.885));
    }
    if (curated) {
      ctx.fillStyle = '#FFF8EB'; ctx.font = `italic 600 ${Math.round(pw * 0.028)}px "Cormorant Garamond", serif`;
      ctx.fillText(curated, pw / 2, ph * 0.89);
    }
    return;
  }

  if (tpl.id === 'angavastram') {
    fillRichPageBg(ctx, pw, ph, tpl);
    drawPaperGrain(ctx, pw, ph, 0.03, true, false);
    const bandW = Math.round(pw * 0.13);
    const bandH = Math.round(ph * 0.13);
    drawKorvaiBand(ctx, 0, 0, bandW, ph, false, '#74142E', '#DCA730');
    drawKorvaiBand(ctx, 0, ph - bandH, pw, bandH, true, '#74142E', '#DCA730');
    const fx = bandW + Math.round(pw * 0.045), fy = Math.round(ph * 0.055);
    const fw = pw - fx - Math.round(pw * 0.055), fh = ph - bandH - fy - Math.round(ph * 0.045);
    ctx.strokeStyle = 'rgba(181,128,22,0.58)'; ctx.lineWidth = 2; ctx.strokeRect(fx, fy, fw, fh);
    const fcx = fx + fw / 2;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5D0E24'; ctx.font = `700 ${Math.round(pw * 0.048)}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, fcx, fy + fh * 0.12);
    if (sub) {
      ctx.fillStyle = '#8F5B12'; ctx.font = `italic 600 ${Math.round(pw * 0.032)}px "Cormorant Garamond", serif`;
      ctx.fillText(sub, fcx, fy + fh * 0.175);
    }
    if (coupleImg) {
      const ch = fh * 0.58, cw = ch * (coupleImg.width / coupleImg.height);
      drawFeatheredCouple(ctx, coupleImg, fcx - cw / 2, fy + fh * 0.21, cw, ch);
    }
    if (date) {
      ctx.fillStyle = '#6E4B2B'; ctx.font = `600 ${Math.round(pw * 0.0165)}px "Inter", sans-serif`;
      ctx.fillText(date.toUpperCase(), fcx, fy + fh * (curated ? 0.87 : 0.92));
    }
    if (curated) {
      ctx.fillStyle = '#5D0E24'; ctx.font = `italic 600 ${Math.round(pw * 0.027)}px "Cormorant Garamond", serif`;
      ctx.fillText(curated, fcx, fy + fh * 0.925);
    }
    return;
  }

  if (tpl.id === 'indigo') {
    const ng = ctx.createRadialGradient(pw * 0.5, ph * 0.4, 40, pw * 0.5, ph * 0.5, ph * 0.8);
    ng.addColorStop(0, '#1D3976'); ng.addColorStop(1, '#08132B');
    ctx.fillStyle = ng; ctx.fillRect(0, 0, pw, ph);
    ctx.strokeStyle = tpl.accent; ctx.lineWidth = 3; ctx.strokeRect(24, 24, pw - 48, ph - 48);
    [[0.12, 0.14, 16], [0.88, 0.16, 12], [0.18, 0.86, 11], [0.85, 0.84, 15]].forEach(([x, y, r]) => drawStar4(ctx, pw * x, ph * y, r, tpl.accent));
    const portW = pw * (isSquare ? 0.38 : 0.42), portH = portW * 1.24, portX = pw * 0.095, portY = (ph - portH) / 2;
    ctx.fillStyle = tpl.accent; ctx.fillRect(portX - 5, portY - 5, portW + 10, portH + 10);
    drawCoverImage(ctx, coupleImg, portX, portY, portW, portH, 'rect', 0.14);
    const tx = portX + portW + pw * 0.065;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FCE8A4'; ctx.font = `700 ${Math.round(pw * 0.05)}px "Cormorant Garamond", serif`;
    ctx.fillText('Padmini &', tx, ph * 0.42); ctx.fillText('Venkatramana', tx, ph * 0.48);
    if (sub) {
      ctx.fillStyle = '#D7E2F7'; ctx.font = `italic 600 ${Math.round(pw * 0.032)}px "Cormorant Garamond", serif`;
      ctx.fillText(sub, tx, ph * 0.545);
    }
    ctx.fillStyle = tpl.accent; ctx.fillRect(tx, ph * 0.575, pw * 0.12, 2.5);
    if (date) {
      ctx.fillStyle = '#D7E2F7'; ctx.font = `600 ${Math.round(pw * 0.015)}px "Inter", sans-serif`;
      ctx.fillText(date.toUpperCase(), tx, ph * 0.625);
    }
    if (curated) {
      ctx.fillStyle = '#FCE8A4'; ctx.font = `italic 600 ${Math.round(pw * 0.026)}px "Cormorant Garamond", serif`;
      ctx.fillText(curated, tx, ph * 0.675);
    }
    return;
  }

  if (tpl.id === 'peacock') {
    if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.5);
    ctx.fillStyle = 'rgba(3,30,36,0.34)'; ctx.fillRect(0, 0, pw, ph);
    drawPeacockFeather(ctx, pw * 0.13, ph * 0.15, -0.68, 1.35);
    drawPeacockFeather(ctx, pw * 0.87, ph * 0.15, 0.68, 1.35);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FCE8A4'; ctx.font = `700 ${Math.round(pw * 0.05)}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * 0.2);
    if (sub) {
      ctx.fillStyle = '#DFF7F2'; ctx.font = `italic 600 ${Math.round(pw * 0.032)}px "Cormorant Garamond", serif`;
      ctx.fillText(sub, pw / 2, ph * 0.25);
    }
    const aw = isSquare ? pw * 0.37 : pw * 0.44, ah = aw * 1.18, ax = (pw - aw) / 2, ay = ph * 0.31;
    ctx.save(); ctx.fillStyle = tpl.accent; traceArch(ctx, ax - 8, ay - 8, aw + 16, ah + 16); ctx.fill(); ctx.restore();
    drawCoverImage(ctx, coupleImg, ax, ay, aw, ah, 'arch', 0.14);
    if (date) {
      ctx.fillStyle = '#CBECE6'; ctx.font = `600 ${Math.round(pw * 0.017)}px "Inter", sans-serif`;
      ctx.fillText(date.toUpperCase(), pw / 2, ph * (curated ? 0.825 : 0.865));
    }
    if (curated) {
      ctx.fillStyle = '#FCE8A4'; ctx.font = `italic 600 ${Math.round(pw * 0.027)}px "Cormorant Garamond", serif`;
      ctx.fillText(curated, pw / 2, ph * 0.868);
    }
    return;
  }

  if (tpl.id === 'mallipoo') {
    fillRichPageBg(ctx, pw, ph, tpl);
    ctx.strokeStyle = tpl.accent; ctx.lineWidth = 3; ctx.strokeRect(24, 24, pw - 48, ph - 48);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#143E2D'; ctx.font = `700 ${Math.round(pw * 0.052)}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * 0.12);
    if (sub) {
      ctx.fillStyle = '#255B43'; ctx.font = `italic 600 ${Math.round(pw * 0.034)}px "Cormorant Garamond", serif`;
      ctx.fillText(sub, pw / 2, ph * 0.168);
    }
    const fw = isSquare ? pw * 0.44 : pw * 0.62, fh = fw * (1152 / 864), fx = (pw - fw) / 2, fy = (ph - fh) / 2 + ph * 0.015;
    if (coverBg) ctx.drawImage(coverBg, fx, fy, fw, fh);
    drawCoverImage(ctx, coupleImg, fx + fw * 0.223, fy + fh * 0.22, fw * 0.554, fh * 0.562, 'rect', 0.14);
    if (date) {
      ctx.fillStyle = '#355E4B'; ctx.font = `600 ${Math.round(pw * 0.017)}px "Inter", sans-serif`;
      ctx.fillText(date.toUpperCase(), pw / 2, ph * (curated ? 0.885 : 0.92));
    }
    if (curated) {
      ctx.fillStyle = '#143E2D'; ctx.font = `italic 600 ${Math.round(pw * 0.028)}px "Cormorant Garamond", serif`;
      ctx.fillText(curated, pw / 2, ph * 0.928);
    }
    return;
  }

  if (tpl.id === 'heirloom') {
    if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.5);
    ctx.fillStyle = 'rgba(18,6,10,0.34)'; ctx.fillRect(0, 0, pw, ph);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFE8A3'; ctx.font = `700 ${Math.round(pw * 0.052)}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * 0.21);
    if (sub) {
      ctx.fillStyle = '#FCEFC8'; ctx.font = `italic 600 ${Math.round(pw * 0.033)}px "Cormorant Garamond", serif`;
      ctx.fillText(sub, pw / 2, ph * 0.258);
    }
    const ow = isSquare ? pw * 0.37 : pw * 0.44, oh = ow * 1.18, ox = (pw - ow) / 2, oy = ph * 0.32;
    ctx.save(); ctx.fillStyle = tpl.accent; traceOctagon(ctx, ox - 8, oy - 8, ow + 16, oh + 16, 0.13); ctx.fill(); ctx.restore();
    drawCoverImage(ctx, coupleImg, ox, oy, ow, oh, 'octagon', 0.15);
    if (date) {
      ctx.fillStyle = '#FCEFC8'; ctx.font = `600 ${Math.round(pw * 0.017)}px "Inter", sans-serif`;
      ctx.fillText(date.toUpperCase(), pw / 2, ph * (curated ? 0.825 : 0.865));
    }
    if (curated) {
      ctx.fillStyle = '#FFE8A3'; ctx.font = `italic 600 ${Math.round(pw * 0.027)}px "Cormorant Garamond", serif`;
      ctx.fillText(curated, pw / 2, ph * 0.868);
    }
    return;
  }

  if (tpl.id === 'rose') {
    if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.5);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#4E1528'; ctx.font = `700 ${Math.round(pw * 0.048)}px "Cormorant Garamond", serif`;
    ctx.fillText(COUPLE_FULL_TITLE, pw / 2, ph * 0.21);
    if (sub) {
      ctx.fillStyle = '#8E3550'; ctx.font = `italic 600 ${Math.round(pw * 0.032)}px "Cormorant Garamond", serif`;
      ctx.fillText(sub, pw / 2, ph * 0.255);
    }
    const ow = isSquare ? pw * 0.36 : pw * 0.43, oh = ow * 1.28;
    ctx.fillStyle = tpl.accent; ctx.beginPath(); ctx.ellipse(pw / 2, ph * 0.52, ow / 2 + 10, oh / 2 + 10, 0, 0, Math.PI * 2); ctx.fill();
    drawCoverImage(ctx, coupleImg, pw / 2 - ow / 2, ph * 0.52 - oh / 2, ow, oh, 'oval', 0.15);
    if (date) {
      ctx.fillStyle = '#753B4E'; ctx.font = `600 ${Math.round(pw * 0.0165)}px "Inter", sans-serif`;
      ctx.fillText(date.toUpperCase(), pw / 2, ph * (curated ? 0.825 : 0.865));
    }
    if (curated) {
      ctx.fillStyle = '#4E1528'; ctx.font = `italic 600 ${Math.round(pw * 0.025)}px "Cormorant Garamond", serif`;
      ctx.fillText(curated, pw / 2, ph * 0.865);
    }
    return;
  }

  // Sunlit Linen Polaroid
  if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.5);
  ctx.strokeStyle = '#784E2C66'; ctx.lineWidth = 2.4; ctx.setLineDash([12, 9]);
  ctx.strokeRect(30, 30, pw - 60, ph - 60); ctx.setLineDash([]);
  ctx.textAlign = 'left'; ctx.fillStyle = '#331C11';
  ctx.font = `700 ${Math.round(pw * 0.052)}px "Cormorant Garamond", serif`;
  ctx.fillText('Padmini &', pw * 0.095, ph * 0.2); ctx.fillText('Venkatramana', pw * 0.095, ph * 0.255);
  if (sub) {
    ctx.fillStyle = '#784E2C'; ctx.font = `italic 600 ${Math.round(pw * 0.034)}px "Cormorant Garamond", serif`;
    ctx.fillText(sub, pw * 0.095, ph * 0.305);
  }
  const pSize = isSquare ? pw * 0.42 : pw * 0.5;
  ctx.save(); ctx.translate(pw * 0.67, ph * 0.55); ctx.rotate(-0.04);
  ctx.fillStyle = '#FFFDF8'; ctx.shadowColor = 'rgba(42,24,12,0.28)'; ctx.shadowBlur = 30;
  ctx.fillRect(-pSize / 2 - 20, -pSize / 2 - 20, pSize + 40, pSize + 82); ctx.shadowBlur = 0;
  drawCoverImage(ctx, coupleImg, -pSize / 2, -pSize / 2, pSize, pSize, 'rect', 0.15);
  drawWashiTape(ctx, -pSize / 2 + 28, -pSize / 2 - 14, 108, 26, -0.38);
  drawWashiTape(ctx, pSize / 2 - 28, -pSize / 2 - 14, 108, 26, 0.36);
  ctx.restore();
  if (date) {
    ctx.fillStyle = '#5F4130'; ctx.font = `600 ${Math.round(pw * 0.0165)}px "Inter", sans-serif`;
    ctx.fillText(date.toUpperCase(), pw * 0.095, ph * (curated ? 0.875 : 0.915));
  }
  if (curated) {
    ctx.fillStyle = '#331C11'; ctx.font = `italic 600 ${Math.round(pw * 0.028)}px "Cormorant Garamond", serif`;
    ctx.fillText(curated, pw * 0.095, ph * 0.915);
  }
}

/** Matching CLOSING BACK COVER for every single theme + custom subtitle support! */
function renderClosingToCanvas(ctx, pw, ph, tpl, assets, fields) {
  const { coverBg, kolamRound, kolamWhiteRound, kolamWhiteDiamond } = assets;
  const { sub } = fields;

  if (tpl.id === 'gopuram') {
    ctx.save(); ctx.filter = 'sepia(0.24) saturate(1.25) brightness(0.75)';
    if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.5);
    ctx.restore();
    const ov = ctx.createRadialGradient(pw / 2, ph / 2, 40, pw / 2, ph / 2, ph * 0.72);
    ov.addColorStop(0, 'rgba(138,88,12,0.58)'); ov.addColorStop(1, 'rgba(54,28,4,0.82)');
    ctx.fillStyle = ov; ctx.fillRect(0, 0, pw, ph);
    ctx.strokeStyle = '#FCE392'; ctx.lineWidth = 5; ctx.strokeRect(24, 24, pw - 48, ph - 48);
    ctx.strokeStyle = 'rgba(255,242,192,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(38, 38, pw - 76, ph - 76);
  } else if (tpl.id === 'peacock' || tpl.id === 'heirloom') {
    if (coverBg) drawCoverImage(ctx, coverBg, 0, 0, pw, ph, 'rect', 0.45);
    ctx.fillStyle = tpl.id === 'peacock' ? 'rgba(4,40,44,0.68)' : 'rgba(38,6,14,0.66)';
    ctx.fillRect(0, 0, pw, ph);
    ctx.strokeStyle = tpl.accent; ctx.lineWidth = 4; ctx.strokeRect(26, 26, pw - 52, ph - 52);
    if (tpl.id === 'peacock') { drawPeacockFeather(ctx, pw * 0.14, ph * 0.15, -0.78, 1.2); drawPeacockFeather(ctx, pw * 0.86, ph * 0.15, 0.78, 1.2); }
  } else {
    fillRichPageBg(ctx, pw, ph, tpl);
    drawInteriorThemeBorder(ctx, pw, ph, tpl, kolamRound, null, kolamWhiteRound, kolamWhiteDiamond);
  }

  const endInk = tpl.id === 'gopuram' || tpl.id === 'peacock' || tpl.id === 'heirloom' ? '#FFF2BE' : tpl.ink;
  const cx = tpl.id === 'angavastram' ? pw * 0.545 : pw / 2;
  if (tpl.id === 'kolam' && tpl.isDarkPage) {
    drawKolamScreened(ctx, kolamWhiteRound, cx - 84, ph * 0.24, 168, 0.94);
  } else if (kolamRound) {
    const ks = Math.min(pw, ph) * 0.22;
    ctx.drawImage(kolamRound, cx - ks / 2, ph * 0.22, ks, ks);
  }
  ctx.save();
  if (tpl.isDarkPage || tpl.id === 'gopuram') { ctx.shadowColor = 'rgba(20,8,4,0.85)'; ctx.shadowBlur = 12; }
  ctx.textAlign = 'center'; ctx.fillStyle = endInk;
  ctx.font = `700 ${Math.round(pw * 0.056)}px "Noto Serif Tamil", "Cormorant Garamond", serif`;
  ctx.fillText('வாழ்க வளமுடன்', cx, ph * 0.56);
  ctx.font = `600 ${Math.round(pw * 0.038)}px "Cormorant Garamond", serif`;
  ctx.fillText(COUPLE_FULL_TITLE, cx, ph * 0.635);
  if (sub) {
    ctx.font = `italic 500 ${Math.round(pw * 0.028)}px "Cormorant Garamond", serif`;
    ctx.fillText(sub, cx, ph * 0.688);
  }
  ctx.restore();
}

export async function buildWeddingAlbumFile({
  photos, templateId = 'gopuram', paletteId = 'default', pageBgId = 'default', frameStyle = 'default',
  format = 'square', compiledBy = 'Guest', subtitle, dateText, curatedFor, lang = 'en', formattedDate = '', dedicationText = '', onProgress,
}) {
  await ensureLanguageFontLoaded(lang);
  const { jsPDF } = await import('jspdf');
  const tpl = resolvePalette(templateId, paletteId, pageBgId, frameStyle);
  const fields = resolveTextFields({ subtitle, dateText, curatedFor, guestName: compiledBy, formattedDate });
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

  renderCoverToCanvas(ctx, pw, ph, tpl, assets, fields, isSquare);
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, pw, ph);
  onProgress?.(10);

  // Rich theme-matched Dedication page
  fillRichPageBg(ctx, pw, ph, tpl);
  drawInteriorThemeBorder(ctx, pw, ph, tpl, kolamRound, kolamDiamond, kolamWhiteRound, kolamWhiteDiamond);
  const dcx = tpl.id === 'angavastram' ? pw * 0.545 : pw / 2;
  if (tpl.id === 'kolam' && tpl.isDarkPage && kolamWhiteDiamond) {
    drawKolamScreened(ctx, kolamWhiteDiamond, dcx - Math.min(pw, ph) * 0.11, ph * 0.16, Math.min(pw, ph) * 0.22, 0.9);
  } else if (kolamDiamond) {
    const ks = Math.min(pw, ph) * 0.22;
    ctx.drawImage(kolamDiamond, dcx - ks / 2, ph * 0.16, ks, ks);
  }
  ctx.textAlign = 'center';
  if (fields.curated) {
    ctx.fillStyle = tpl.accent;
    ctx.font = `700 ${Math.round(pw * 0.019)}px "Inter", sans-serif`;
    ctx.fillText(fields.curated.toUpperCase(), dcx, ph * 0.45);
  }
  ctx.fillStyle = tpl.ink; ctx.font = `italic 600 ${Math.round(pw * 0.033)}px "Cormorant Garamond", serif`;
  const defaultDed = fields.sub
    ? `Every photograph here holds a cherished moment from ${COUPLE_FULL_TITLE}'s ${fields.sub}.`
    : `Every photograph here holds a cherished moment from ${COUPLE_FULL_TITLE}'s celebration.`;
  const words = (dedicationText || defaultDed).split(' ');
  let line = '', ty = ph * 0.525;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > pw * 0.64) { ctx.fillText(line, dcx, ty); line = w; ty += isSquare ? 46 : 54; }
    else line = test;
  }
  if (line) ctx.fillText(line, dcx, ty);
  drawPageFooter(ctx, pw, ph, tpl, 2, isSquare);
  pdf.addPage([pw, ph], 'portrait'); pdf.addImage(canvas.toDataURL('image/jpeg', 0.88), 'JPEG', 0, 0, pw, ph);

  const spreads = planSmartSpreads(photos);
  let pageNum = 3;
  for (let sIdx = 0; sIdx < spreads.length; sIdx++) {
    const { layout, items } = spreads[sIdx];
    fillRichPageBg(ctx, pw, ph, tpl);
    drawInteriorThemeBorder(ctx, pw, ph, tpl, kolamRound, kolamDiamond, kolamWhiteRound, kolamWhiteDiamond);
    drawPageHeader(ctx, pw, ph, tpl, isSquare, fields.sub);
    const imgs = await Promise.all(items.map((p) => loadImageSafe((p.fileId && b64Map[p.fileId]) || p.thumbUrl || p.url)));
    const padL = tpl.id === 'angavastram' ? pw * 0.145 : pw * 0.088;
    const padR = pw * 0.088;
    const topY = ph * (isSquare ? 0.135 : 0.11);
    const botPad = ph * (tpl.id === 'angavastram' ? (isSquare ? 0.155 : 0.14) : (isSquare ? 0.11 : 0.095));
    const availW = pw - padL - padR, availH = ph - topY - botPad;
    const isPol = tpl.frameMode === 'polaroid';
    if (layout === 'single') {
      const bw = availW * 0.88, bh = availH * 0.86;
      drawFramedPhotoSlot(ctx, imgs[0], padL + (availW - bw) / 2, topY + (availH - bh) / 2, bw, bh, tpl, isPol ? -0.015 : 0);
    } else if (layout === 'pair') {
      if (isSquare) {
        const gap = 42, bw = (availW - gap) / 2, bh = availH * 0.82, by = topY + (availH - bh) / 2;
        items.forEach((_, idx) => drawFramedPhotoSlot(ctx, imgs[idx], padL + idx * (bw + gap), by, bw, bh, tpl, isPol ? (idx === 0 ? -0.02 : 0.02) : 0));
      } else {
        const gap = 48, bw = availW * 0.92, bx = padL + (availW - bw) / 2, bh = (availH - gap) / 2;
        items.forEach((_, idx) => drawFramedPhotoSlot(ctx, imgs[idx], bx, topY + idx * (bh + gap), bw, bh, tpl, isPol ? (idx === 0 ? -0.015 : 0.015) : 0));
      }
    } else if (layout === 'trio') {
      const gap = 40, heroH = availH * 0.49;
      drawFramedPhotoSlot(ctx, imgs[0], padL, topY, availW, heroH, tpl, 0);
      const smW = (availW - gap) / 2, smH = availH - heroH - gap, smY = topY + heroH + gap;
      drawFramedPhotoSlot(ctx, imgs[1], padL, smY, smW, smH, tpl, isPol ? -0.018 : 0);
      drawFramedPhotoSlot(ctx, imgs[2], padL + smW + gap, smY, smW, smH, tpl, isPol ? 0.018 : 0);
    } else {
      const gap = 40, cw = (availW - gap) / 2, ch = (availH - gap) / 2;
      items.forEach((_, idx) => drawFramedPhotoSlot(ctx, imgs[idx], padL + (idx % 2) * (cw + gap), topY + Math.floor(idx / 2) * (ch + gap), cw, ch, tpl, isPol ? (idx % 2 === 0 ? -0.015 : 0.015) : 0));
    }
    drawPageFooter(ctx, pw, ph, tpl, pageNum++, isSquare);
    pdf.addPage([pw, ph], 'portrait'); pdf.addImage(canvas.toDataURL('image/jpeg', 0.89), 'JPEG', 0, 0, pw, ph);
    onProgress?.(Math.min(92, Math.round(14 + ((sIdx + 1) / Math.max(1, spreads.length)) * 78)));
  }

  renderClosingToCanvas(ctx, pw, ph, tpl, assets, fields);
  pdf.addPage([pw, ph], 'portrait'); pdf.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, pw, ph);
  onProgress?.(100);
  const safeName = (fields.curated || compiledBy || 'Guest').replace(/[^a-zA-Z0-9]+/g, '-');
  return { blob: pdf.output('blob'), fileName: `${CONFIG.couplePdfPrefix}-${templateId}-${format}-${safeName}.pdf`, type: 'pdf' };
}

export async function buildWeddingFlipbookHtml({
  photos, templateId = 'gopuram', paletteId = 'default', pageBgId = 'default', frameStyle = 'default',
  format = 'square', compiledBy = 'Guest', subtitle, dateText, curatedFor, formattedDate = '', onProgress,
}) {
  const tpl = resolvePalette(templateId, paletteId, pageBgId, frameStyle);
  const fields = resolveTextFields({ subtitle, dateText, curatedFor, guestName: compiledBy, formattedDate });
  const spreads = planSmartSpreads(photos);
  const isSquare = format !== 'a4';
  onProgress?.(25);
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const coupleSrc = `${origin}${CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg'}`;
  const coverSrc = `${origin}${tpl.coverImg || ''}`;
  const kWhiteRound = `${origin}/opening/parts/kolam-round-white.webp`;
  const kWhiteDiamond = `${origin}/opening/parts/kolam-diamond-white.webp`;
  const kGoldRound = `${origin}/opening/parts/kolam-round-gold.webp`;

  const subHtml = fields.sub ? `<p class="sub">${fields.sub}</p>` : '';
  const metaHtml = [fields.date, fields.curated ? `<em>${fields.curated}</em>` : ''].filter(Boolean).join('<br/>');
  const headTxt = fields.sub ? `${COUPLE_FULL_TITLE} · ${fields.sub}` : COUPLE_FULL_TITLE;

  const coverHtml = tpl.id === 'gopuram'
    ? `<section class="page cover cover-gopuram">
        <div class="gp-in">
          <div class="gp-top"><h1 class="ttl">${COUPLE_FULL_TITLE}</h1>${subHtml}</div>
          <img class="gp-couple" src="${coupleSrc}" alt=""/>
          ${metaHtml ? `<p class="meta">${metaHtml}</p>` : ''}
        </div>
      </section>`
    : tpl.id === 'indigo' || tpl.id === 'polaroid'
    ? `<section class="page cover cover-${tpl.id}">
        <div class="split-wrap">
          ${tpl.id === 'indigo'
            ? `<div class="split-port"><img src="${coupleSrc}" alt=""/></div><div class="split-text"><h1 class="ttl">Padmini &amp;<br/>Venkatramana</h1>${subHtml}<div class="split-bar"></div>${metaHtml ? `<p class="meta">${metaHtml}</p>` : ''}</div>`
            : `<div class="split-text"><h1 class="ttl">Padmini &amp;<br/>Venkatramana</h1>${subHtml}<div class="split-bar"></div>${metaHtml ? `<p class="meta">${metaHtml}</p>` : ''}</div><div class="polaroid-card"><img src="${coupleSrc}" alt=""/></div>`}
        </div>
      </section>`
    : `<section class="page cover cover-${tpl.id}">
        ${tpl.id === 'kolam' ? `<img class="k-bg" src="${kWhiteRound}" alt=""/><img class="k-c tl" src="${kWhiteDiamond}" alt=""/><img class="k-c tr" src="${kWhiteDiamond}" alt=""/><img class="k-c bl" src="${kWhiteDiamond}" alt=""/><img class="k-c br" src="${kWhiteDiamond}" alt=""/>` : ''}
        ${tpl.id === 'angavastram' ? `<div class="kv-l"></div><div class="kv-b"></div>` : ''}
        <div class="cover-inner">
          <h1 class="ttl">${COUPLE_FULL_TITLE}</h1>${subHtml}
          <div class="pframe pf-${tpl.id}">${tpl.id === 'mallipoo' ? `<img class="garland" src="${coverSrc}" alt=""/><img class="m-inner" src="${coupleSrc}" alt=""/>` : `<img src="${coupleSrc}" alt=""/>`}</div>
          ${metaHtml ? `<p class="meta">${metaHtml}</p>` : ''}
        </div>
      </section>`;

  const pages = [
    coverHtml,
    ...spreads.map((sp, idx) => `<section class="page spread tpl-${tpl.id}">${tpl.id === 'kolam' && tpl.isDarkPage ? `<img class="k-bg" src="${kWhiteRound}" alt=""/>` : ''}${tpl.id === 'angavastram' ? `<div class="kv-l"></div><div class="kv-b"></div>` : ''}<div class="frame"><div class="head">${headTxt}</div><div class="grid ${sp.layout} ${isSquare ? 'sq' : 'a4'} fm-${tpl.frameMode}">${sp.items.map((p) => `<figure><img src="${p.url || p.thumbUrl}" alt=""/></figure>`).join('')}</div><div class="foot">— ${String(idx + 2).padStart(2, '0')} —</div></div></section>`),
    `<section class="page closing tpl-${tpl.id}">${tpl.id === 'kolam' && tpl.isDarkPage ? `<img class="k-bg" src="${kWhiteRound}" alt=""/>` : ''}${tpl.id === 'angavastram' ? `<div class="kv-l"></div><div class="kv-b"></div>` : ''}<div class="close-inner"><img class="kolam ${tpl.id === 'kolam' && tpl.isDarkPage ? 'scr' : ''}" src="${tpl.id === 'kolam' && tpl.isDarkPage ? kWhiteRound : kGoldRound}" alt=""/><h2>வாழ்க வளமுடன்</h2><p>${COUPLE_FULL_TITLE}</p>${fields.sub ? `<em>${fields.sub}</em>` : ''}</div></section>`,
  ];
  onProgress?.(90);
  const sizeCss = isSquare ? 'min(90vw,620px);height:min(82vh,620px)' : 'min(88vw,540px);height:min(82vh,760px)';
  const html = `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${COUPLE_FULL_TITLE}${fields.sub ? ` — ${fields.sub}` : ''}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#1A0D10;font-family:Georgia,serif;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;padding:16px}
.book{position:relative;width:${sizeCss};perspective:1800px}
.page{position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,${tpl.bg} 0%,${tpl.bgEnd || tpl.bg} 100%);color:${tpl.ink};border:3px solid ${tpl.accent};border-radius:18px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.55);transition:all .45s;opacity:0;pointer-events:none;transform:rotateY(-14deg) scale(.97)}
.page.active{opacity:1;pointer-events:auto;transform:none}
.cover{background-size:cover;background-position:center;color:${tpl.coverInk}}
.cover-gopuram{background:linear-gradient(180deg,rgba(66,24,6,.72) 0%,rgba(66,24,6,0) 32%,rgba(42,18,2,0) 70%,rgba(42,18,2,.82) 100%),url('${coverSrc}') center/cover;border-color:#FCE392}
.gp-in{position:relative;height:100%;margin:12px;border:1.5px solid rgba(255,242,192,.7);display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:6% 5% 5%;text-align:center}
.gp-top{color:#FFEFA8;text-shadow:0 2px 12px rgba(38,14,2,.95)}.gp-couple{height:58%;max-width:72%;object-fit:contain;mix-blend-mode:multiply;-webkit-mask-image:radial-gradient(ellipse 72% 84% at 50% 54%,#000 62%,transparent 98%);mask-image:radial-gradient(ellipse 72% 84% at 50% 54%,#000 62%,transparent 98%)}
.cover-peacock{background-image:linear-gradient(rgba(3,30,36,.34),rgba(3,30,36,.42)),url('${coverSrc}')}
.cover-heirloom{background-image:linear-gradient(rgba(18,6,10,.34),rgba(18,6,10,.42)),url('${coverSrc}')}
.cover-rose{background-image:url('${coverSrc}')}.cover-polaroid{background-image:url('${coverSrc}')}
.cover-kolam{background:radial-gradient(ellipse,#8A281E 0%,#58160F 100%);color:#FFF8EB;border-color:#FFF6E8}
.cover-indigo{background:radial-gradient(ellipse,#1D3976 0%,#08132B 100%);color:#F5D67B;border-color:#E8C563}
.cover-angavastram{background:linear-gradient(135deg,#E9D8B4 0%,#D8C090 100%);color:#5D0E24}
.cover-mallipoo{background:radial-gradient(circle,#CEE0CD 0%,#B2C8B2 100%);color:#143E2D}
.kv-l{position:absolute;inset:0 auto 0 0;width:9%;background:linear-gradient(90deg,#74142E 0%,#74142E 44%,#DCA730 44%,#DCA730 56%,#74142E 56%);border-right:4px solid #DCA730;z-index:1}
.kv-b{position:absolute;inset:auto 0 0 0;height:9%;background:linear-gradient(180deg,#74142E 0%,#74142E 44%,#DCA730 44%,#DCA730 56%,#74142E 56%);border-top:4px solid #DCA730;z-index:1}
.k-bg{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:74%;opacity:.22;mix-blend-mode:screen;pointer-events:none;filter:brightness(1.5)}
.k-c{position:absolute;width:13%;mix-blend-mode:screen;opacity:.82;pointer-events:none;filter:brightness(1.7) contrast(1.4)}.k-c.tl{top:4%;left:4%}.k-c.tr{top:4%;right:4%}.k-c.bl{bottom:4%;left:4%}.k-c.br{bottom:4%;right:4%}
.cover-inner,.close-inner{position:relative;z-index:2;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:8% 10%;text-align:center}
.cover-angavastram .cover-inner{padding:7% 7% 14% 14%}
.split-wrap{position:relative;z-index:2;height:100%;display:flex;align-items:center;justify-content:space-between;gap:6%;padding:9%}.split-port{width:46%;aspect-ratio:3/4;border:3px solid #E8C563;overflow:hidden;box-shadow:0 14px 30px rgba(0,0,0,.4)}.split-port img{width:100%;height:100%;object-fit:cover;object-position:top}.split-text{flex:1;text-align:left}.split-bar{width:48px;height:2px;background:#C9953B;margin:10px 0}.polaroid-card{width:46%;background:#FFFDF8;padding:12px 12px 34px;transform:rotate(-3deg);box-shadow:0 14px 30px rgba(42,24,12,.28)}.polaroid-card img{width:100%;aspect-ratio:1/1.08;object-fit:cover;object-position:top;display:block}
.close-inner{justify-content:center;gap:10px}
.ttl{margin:0;font-size:clamp(1.2rem,3vw,1.8rem)}.sub{margin:2px 0;font-style:italic;opacity:.92}
.pframe{position:relative;width:44%;aspect-ratio:3/3.6;border:4px solid ${tpl.accent};overflow:hidden;box-shadow:0 14px 30px rgba(0,0,0,.3)}.pframe img{width:100%;height:100%;object-fit:cover;object-position:top}
.pf-kolam{aspect-ratio:1/1;border-radius:999px;border-color:#FFF8EB}.pf-rose{border-radius:999px;border-color:#A86B4D}.pf-peacock{border-radius:999px 999px 6px 6px;border-color:#E5BF56}.pf-mallipoo{border:0;width:54%;aspect-ratio:3/4;background:transparent}.pf-mallipoo .garland{object-fit:contain}.pf-mallipoo .m-inner{position:absolute;left:22.3%;top:22%;width:55.4%;height:56.2%;object-fit:cover;object-position:top}.pf-angavastram{border:0;box-shadow:none;width:56%;aspect-ratio:4/5}.pf-angavastram img{object-fit:contain;mix-blend-mode:multiply;-webkit-mask-image:radial-gradient(ellipse 72% 84% at 50% 54%,#000 62%,transparent 98%);mask-image:radial-gradient(ellipse 72% 84% at 50% 54%,#000 62%,transparent 98%)}
.meta{font-size:.75rem;margin:0;letter-spacing:.08em}
.frame{position:relative;z-index:2;height:calc(100% - 28px);margin:14px;border:2px solid ${tpl.accent};padding:14px;display:flex;flex-direction:column}
.tpl-kolam .frame{border-style:dashed}.tpl-angavastram .frame{height:calc(100% - 72px);margin:14px 14px 58px 60px}
.head,.foot{text-align:center;font-size:.6rem;letter-spacing:.16em;text-transform:uppercase;color:${tpl.subInk};margin:4px 0}
.grid{flex:1;display:grid;gap:10px;min-height:0}.grid.pair.sq,.grid.quad{grid-template-columns:1fr 1fr}.grid.pair.a4{grid-template-columns:1fr;grid-template-rows:1fr 1fr}.grid.trio{grid-template-columns:1fr 1fr}.grid.trio figure:first-child{grid-column:span 2}
figure{margin:0;display:flex;min-height:0;overflow:hidden}figure img{width:100%;height:100%;object-fit:cover;object-position:50% 20%}
.fm-gold figure{border:2px solid ${tpl.accent};box-shadow:0 8px 20px rgba(0,0,0,.22)}
.fm-none figure{box-shadow:0 8px 20px rgba(0,0,0,.25)}
.fm-rounded figure{border-radius:12px;border:2px solid ${tpl.accent}}
.fm-mat figure{background:#FAF5EC;padding:6px;border:1.5px solid ${tpl.accent}}
.fm-polaroid figure{background:#FFFDF7;padding:6px 6px 16px;box-shadow:0 8px 20px rgba(42,24,12,.24)}
.closing.tpl-gopuram{background:linear-gradient(rgba(74,44,6,.68),rgba(46,24,4,.84)),url('${coverSrc}') center/cover;color:#FFF2BE}
.closing.tpl-peacock{background:linear-gradient(rgba(4,36,40,.7),rgba(4,36,40,.7)),url('${coverSrc}') center/cover;color:#FCE8A4}
.closing.tpl-heirloom{background:linear-gradient(rgba(38,6,14,.68),rgba(38,6,14,.68)),url('${coverSrc}') center/cover;color:#FFE8A3}
.kolam{width:110px}.kolam.scr{mix-blend-mode:screen;filter:brightness(1.6) contrast(1.3)}
.nav{margin-top:16px;display:flex;gap:16px;align-items:center;color:#FFE8A3}button{background:${tpl.border};color:${tpl.isDarkCover ? '#FFF8EB' : '#FFF'};border:1px solid ${tpl.accent};padding:10px 22px;border-radius:999px;font-weight:600;cursor:pointer}
</style></head><body><div class="book">${pages.join('')}</div><div class="nav"><button onclick="go(-1)">← Prev</button><span id="pg">1 / ${pages.length}</span><button onclick="go(1)">Next →</button></div><script>let i=0,ps=[...document.querySelectorAll('.page')];function show(){ps.forEach((p,k)=>p.classList.toggle('active',k===i));document.getElementById('pg').textContent=(i+1)+' / '+ps.length}function go(d){i=Math.max(0,Math.min(ps.length-1,i+d));show()}show();</script></body></html>`;
  onProgress?.(100);
  const safeName = (fields.curated || compiledBy || 'Guest').replace(/[^a-zA-Z0-9]+/g, '-');
  return { blob: new Blob([html], { type: 'text/html;charset=utf-8' }), fileName: `${CONFIG.couplePdfPrefix}-${templateId}-${format}-flipbook-${safeName}.html`, type: 'html' };
}
