import { CONFIG } from '../config.js';
import { ensureLanguageFontLoaded } from '../i18n/index.jsx';
import { drawKolamOnCanvas } from './kolam.js';
import { fetchPhotosBase64 } from './api.js';

export const ALBUM_TEMPLATES = [
  {
    id: 'heirloom',
    nameKey: 'album.builder.styleHeirloom',
    descKey: 'album.builder.styleHeirloomDesc',
    label: 'Kanjeevaram Heirloom',
    desc: 'Deep crimson silk, woven zari & antique gold filigree framing',
    bg: '#FAF3E4',
    coverBg: 'radial-gradient(ellipse at 50% 30%, #7C1532 0%, #4E0A1D 60%, #2B0510 100%)',
    coverColor: '#4E0A1D',
    coverInk: '#FCE9A8',
    ink: '#3D0D1A',
    subInk: '#7A4F2B',
    accent: '#DFB645',
    border: '#7A1833',
    badge: 'Royal Zari',
    frameType: 'zari',
  },
  {
    id: 'gopuram',
    nameKey: 'album.builder.styleGopuram',
    descKey: 'album.builder.styleGopuramDesc',
    label: 'Srirangam Gopuram',
    desc: 'Carved temple arch, golden dawn mist & warm sandstone mattes',
    bg: '#F7EFE0',
    coverBg: 'linear-gradient(180deg, #5C3218 0%, #8E5128 45%, #3B1E0E 100%)',
    coverColor: '#5C3218',
    coverInk: '#FFE5A1',
    ink: '#3E2212',
    subInk: '#8A5630',
    accent: '#C9952E',
    border: '#8E5A1E',
    badge: 'Temple Arch',
    frameType: 'arch',
  },
  {
    id: 'mallipoo',
    nameKey: 'album.builder.styleMallipoo',
    descKey: 'album.builder.styleMallipooDesc',
    label: 'Mallipoo Morning',
    desc: 'Fresh Madurai jasmine garland frame on ivory cotton rag paper',
    bg: '#F6F2E9',
    coverBg: 'linear-gradient(160deg, #FFFDF8 0%, #F3EDE0 55%, #E7EFEA 100%)',
    coverColor: '#F3EDE0',
    coverInk: '#174236',
    ink: '#174236',
    subInk: '#6A4E3C',
    accent: '#C79F38',
    border: '#2F6855',
    badge: 'Real Floral',
    frameType: 'mallipoo',
  },
  {
    id: 'editorial',
    nameKey: 'album.builder.styleEditorial',
    descKey: 'album.builder.styleEditorialDesc',
    label: 'Modern Silk Editorial',
    desc: 'Magazine-style alabaster margins, crisp gold hairlines & page folios',
    bg: '#FDFCFA',
    coverBg: 'linear-gradient(180deg, #1E1C1A 0%, #141211 100%)',
    coverColor: '#1B1917',
    coverInk: '#F7E7B8',
    ink: '#1D1B18',
    subInk: '#786F63',
    accent: '#C29D48',
    border: '#DFD5C0',
    badge: 'Editorial',
    frameType: 'editorial',
  },
  {
    id: 'polaroid',
    nameKey: 'album.builder.stylePolaroid',
    descKey: 'album.builder.stylePolaroidDesc',
    label: 'Polaroid Memories',
    desc: 'Sunlit linen scrapbook, tilted instant prints & gold washi tape',
    bg: '#F2E7D5',
    coverBg: 'linear-gradient(145deg, #EADAC2 0%, #D9C2A3 100%)',
    coverColor: '#E5D3B7',
    coverInk: '#3B2318',
    ink: '#3B2318',
    subInk: '#7B5440',
    accent: '#C98A3A',
    border: '#8E6240',
    badge: 'Scrapbook',
    frameType: 'polaroid',
  },
];

async function loadImageSafe(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawPaperGrain(ctx, w, h, alpha = 0.03) {
  ctx.save();
  ctx.fillStyle = `rgba(92, 64, 38, ${alpha})`;
  for (let i = 0; i < 650; i++) {
    const x = (i * 197.3) % w;
    const y = (i * 353.7) % h;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

function drawOrnateCorner(ctx, x, y, sx, sy, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.quadraticCurveTo(0, 0, 34, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, 28);
  ctx.quadraticCurveTo(8, 8, 28, 8);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawThemeFrame(ctx, w, h, tpl, isDarkCover = false) {
  ctx.save();
  const gold = isDarkCover ? '#ECCB6C' : tpl.accent;
  const edge = isDarkCover ? 'rgba(255,232,168,0.45)' : tpl.border;

  if (tpl.id === 'heirloom') {
    // Rich double temple gold zari frame with ornate corners & diamond accents
    ctx.strokeStyle = gold;
    ctx.lineWidth = 5;
    ctx.strokeRect(32, 32, w - 64, h - 64);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, w - 96, h - 96);
    drawOrnateCorner(ctx, 48, 48, 1, 1, gold);
    drawOrnateCorner(ctx, w - 48, 48, -1, 1, gold);
    drawOrnateCorner(ctx, 48, h - 48, 1, -1, gold);
    drawOrnateCorner(ctx, w - 48, h - 48, -1, -1, gold);
  } else if (tpl.id === 'gopuram') {
    // Carved temple pillared line frame with stepped diamond crests
    ctx.strokeStyle = gold;
    ctx.lineWidth = 4;
    ctx.strokeRect(38, 38, w - 76, h - 76);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(52, 52, w - 104, h - 104);
    // Tiny gopuram crest triangles top & bottom center
    ctx.fillStyle = gold;
    [
      [w / 2, 38, 1],
      [w / 2, h - 38, -1],
    ].forEach(([cx, cy, dir]) => {
      ctx.beginPath();
      ctx.moveTo(cx - 32, cy);
      ctx.lineTo(cx, cy + dir * 18);
      ctx.lineTo(cx + 32, cy);
      ctx.closePath();
      ctx.fill();
    });
  } else if (tpl.id === 'mallipoo') {
    // Delicate cotton-rag inner rule + subtle jasmine petal corner accents
    ctx.strokeStyle = '#C9A43D';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(42, 42, w - 84, h - 84);
    ctx.strokeStyle = 'rgba(23, 66, 54, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(54, 54, w - 108, h - 108);
    [[58, 58], [w - 58, 58], [58, h - 58], [w - 58, h - 58]].forEach(([cx, cy]) => {
      ctx.fillStyle = '#3C6E4D';
      ctx.beginPath();
      ctx.ellipse(cx - 12, cy + 4, 10, 4.5, -0.5, 0, Math.PI * 2);
      ctx.ellipse(cx + 12, cy - 4, 10, 4.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFDF6';
      ctx.strokeStyle = '#D7CBB4';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F2C1CE';
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (tpl.id === 'editorial') {
    // Architectural thin gold hairlines with generous breathing margin
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(46, 46, w - 92, h - 92);
  } else {
    // Polaroid scrapbook stitched border
    ctx.strokeStyle = 'rgba(142, 98, 64, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.strokeRect(36, 36, w - 72, h - 72);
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
    ctx.roundRect(x, y, boxW, boxH, 24);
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
      dy = y - (dh - boxH) * 0.2;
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
  g.addColorStop(0, 'rgba(232,196,104,0.72)');
  g.addColorStop(0.5, 'rgba(252,238,194,0.88)');
  g.addColorStop(1, 'rgba(218,176,82,0.72)');
  ctx.fillStyle = g;
  ctx.shadowColor = 'rgba(0,0,0,0.12)';
  ctx.shadowBlur = 6;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

function drawPageFooter(ctx, w, h, tpl, pageNum, isDark = false) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = isDark ? 'rgba(252,233,168,0.75)' : tpl.subInk;
  ctx.font = '600 18px "Inter", sans-serif';
  const folio = `${String(pageNum).padStart(2, '0')}  ·  ${CONFIG.brideName.toUpperCase()} & ${CONFIG.groomName.toUpperCase()}`;
  ctx.fillText(folio, w / 2, h - 62);
  ctx.restore();
}

/**
 * Generates the bespoke, multi-page printable Wedding Album PDF client-side via Canvas + jsPDF.
 * Features a dramatic custom opening cover page starring the Bride & Groom portrait in every theme!
 */
export async function buildWeddingAlbumFile({
  photos,
  templateId = 'heirloom',
  format = 'square',
  compiledBy = 'Guest',
  lang = 'en',
  formattedDate = '',
  dedicationText = '',
  onProgress,
}) {
  await ensureLanguageFontLoaded(lang);
  const { jsPDF } = await import('jspdf');
  const tpl = ALBUM_TEMPLATES.find((t) => t.id === templateId) || ALBUM_TEMPLATES[0];

  const pw = format === 'a4' ? 1240 : 1200;
  const ph = format === 'a4' ? 1754 : 1200;
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'px',
    format: [pw, ph],
    compress: true,
  });

  const canvas = document.createElement('canvas');
  canvas.width = pw;
  canvas.height = ph;
  const ctx = canvas.getContext('2d');

  // Preload couple cover portrait + theme photorealistic frames + base64 Drive images
  const fileIds = photos.map((p) => p.fileId).filter(Boolean);
  let b64Map = {};
  const [coupleImg, mandapamWide, mallipooFrame, zariFrame] = await Promise.all([
    loadImageSafe(CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg'),
    templateId === 'gopuram' ? loadImageSafe('/mandapam/mandapam-srirangam-wide.jpg') : Promise.resolve(null),
    templateId === 'mallipoo' ? loadImageSafe('/thamboolam/frame-mallipoo.jpg') : Promise.resolve(null),
    templateId === 'heirloom' ? loadImageSafe('/thamboolam/frame-angavastram.jpg') : Promise.resolve(null),
    (async () => {
      if (fileIds.length) {
        try {
          b64Map = await fetchPhotosBase64(fileIds);
        } catch {
          b64Map = {};
        }
      }
    })(),
  ]);

  // ── 1. BESPOKE COVER PAGE FEATURING BRIDE & GROOM PORTRAIT ──
  const isDarkCover = templateId === 'heirloom' || templateId === 'gopuram' || templateId === 'editorial';
  if (templateId === 'heirloom') {
    const cg = ctx.createRadialGradient(pw / 2, ph * 0.36, 80, pw / 2, ph / 2, ph * 0.85);
    cg.addColorStop(0, '#851635');
    cg.addColorStop(0.58, '#4E0A1D');
    cg.addColorStop(1, '#28040E');
    ctx.fillStyle = cg;
    ctx.fillRect(0, 0, pw, ph);
    // Subtle woven gold kolam aura
    ctx.save();
    ctx.globalAlpha = 0.08;
    drawKolamOnCanvas(ctx, `${CONFIG.brideName}${CONFIG.groomName}`, pw / 2, ph * 0.42, pw * 0.42, '#FCE7A2', 3, 0.8);
    ctx.restore();
  } else if (templateId === 'gopuram') {
    if (mandapamWide) {
      drawCoverImage(ctx, mandapamWide, 0, 0, pw, ph, 'rect');
      const ov = ctx.createLinearGradient(0, 0, 0, ph);
      ov.addColorStop(0, 'rgba(54,28,12,0.58)');
      ov.addColorStop(0.5, 'rgba(54,28,12,0.34)');
      ov.addColorStop(1, 'rgba(38,18,8,0.82)');
      ctx.fillStyle = ov;
      ctx.fillRect(0, 0, pw, ph);
    } else {
      ctx.fillStyle = '#4A2612';
      ctx.fillRect(0, 0, pw, ph);
    }
  } else if (templateId === 'editorial') {
    ctx.fillStyle = '#181614';
    ctx.fillRect(0, 0, pw, ph);
  } else {
    ctx.fillStyle = tpl.bg;
    ctx.fillRect(0, 0, pw, ph);
    drawPaperGrain(ctx, pw, ph, 0.035);
  }

  drawThemeFrame(ctx, pw, ph, tpl, isDarkCover);

  // Subtitle eyebrow above cover portrait
  ctx.textAlign = 'center';
  ctx.fillStyle = isDarkCover ? '#F6DA84' : tpl.subInk;
  ctx.font = `600 ${Math.round(pw * 0.02)}px "Inter", sans-serif`;
  ctx.fillText('KALYANA VAIBHOGAM  ·  WEDDING ALBUM', pw / 2, ph * 0.115);

  // Frame the Bride & Groom portrait uniquely per theme!
  if (templateId === 'mallipoo' && mallipooFrame) {
    const fw = Math.min(pw * 0.64, ph * 0.56 * 0.75);
    const fh = fw * (1152 / 864);
    const fx = (pw - fw) / 2;
    const fy = ph * 0.155;
    ctx.drawImage(mallipooFrame, fx, fy, fw, fh);
    const px = fx + 0.2442 * fw - 2;
    const py = fy + 0.23 * fh - 2;
    const iw = 0.5266 * fw + 4;
    const ih = 0.5512 * fh + 4;
    drawCoverImage(ctx, coupleImg, px, py, iw, ih, 'rect');
  } else if (templateId === 'heirloom' && zariFrame) {
    const fw = Math.min(pw * 0.62, ph * 0.56 * 0.75);
    const fh = fw * (1152 / 864);
    const fx = (pw - fw) / 2;
    const fy = ph * 0.155;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 32;
    ctx.drawImage(zariFrame, fx, fy, fw, fh);
    ctx.restore();
    const px = fx + 0.2917 * fw - 2;
    const py = fy + 0.2726 * fh - 2;
    const iw = 0.4329 * fw + 4;
    const ih = 0.4731 * fh + 4;
    drawCoverImage(ctx, coupleImg, px, py, iw, ih, 'rect');
  } else if (templateId === 'polaroid') {
    const cw = Math.min(pw * 0.58, ph * 0.48);
    const ch = cw * 1.08;
    const cx = pw / 2;
    const cy = ph * 0.42;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.025);
    ctx.fillStyle = '#FFFDF8';
    ctx.shadowColor = 'rgba(42,24,12,0.28)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    ctx.fillRect(-cw / 2 - 22, -ch / 2 - 22, cw + 44, ch + 108);
    ctx.shadowBlur = 0;
    drawCoverImage(ctx, coupleImg, -cw / 2, -ch / 2, cw, ch, 'rect');
    drawWashiTape(ctx, -cw / 2 + 28, -ch / 2 - 18, 120, 30, -0.45);
    drawWashiTape(ctx, cw / 2 - 28, -ch / 2 - 18, 120, 30, 0.42);
    ctx.fillStyle = '#4B2F22';
    ctx.font = `500 ${Math.round(pw * 0.036)}px "Caveat", cursive`;
    ctx.fillText('Our Forever Begins ♥', 0, ch / 2 + 54);
    ctx.restore();
  } else {
    // Gopuram Arch OR Editorial crisp matte portrait
    const boxW = Math.min(pw * 0.5, ph * 0.43);
    const boxH = boxW * 1.18;
    const bx = (pw - boxW) / 2;
    const by = ph * 0.165;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.48)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 10;
    if (templateId === 'gopuram') {
      ctx.fillStyle = '#DFB645';
      const r = Math.min(boxW / 2, boxH * 0.46) + 8;
      ctx.beginPath();
      ctx.moveTo(bx - 8, by + boxH + 8);
      ctx.lineTo(bx - 8, by + r);
      ctx.quadraticCurveTo(pw / 2, by - r * 0.42 - 8, bx + boxW + 8, by + r);
      ctx.lineTo(bx + boxW + 8, by + boxH + 8);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      drawCoverImage(ctx, coupleImg, bx, by, boxW, boxH, 'arch');
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bx - 14, by - 14, boxW + 28, boxH + 28);
      ctx.shadowBlur = 0;
      drawCoverImage(ctx, coupleImg, bx, by, boxW, boxH, 'rect');
    }
    ctx.restore();
  }

  // Cover Title Typography
  ctx.fillStyle = tpl.coverInk;
  ctx.font = `700 ${Math.round(pw * 0.068)}px "Cormorant Garamond", serif`;
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName}`, pw / 2, ph * 0.785);

  ctx.strokeStyle = isDarkCover ? 'rgba(246,218,132,0.7)' : tpl.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pw / 2 - 110, ph * 0.812);
  ctx.lineTo(pw / 2 + 110, ph * 0.812);
  ctx.stroke();

  ctx.fillStyle = isDarkCover ? 'rgba(255,246,222,0.92)' : tpl.subInk;
  ctx.font = `500 ${Math.round(pw * 0.022)}px "Inter", sans-serif`;
  ctx.fillText((formattedDate || 'Wednesday, 20 January 2027').toUpperCase(), pw / 2, ph * 0.855);
  ctx.font = `italic 500 ${Math.round(pw * 0.028)}px "Cormorant Garamond", serif`;
  ctx.fillText(`Compiled with love by ${compiledBy}`, pw / 2, ph * 0.9);

  pdf.addImage(canvas.toDataURL('image/jpeg', 0.88), 'JPEG', 0, 0, pw, ph);
  onProgress?.(12);

  // ── 2. DEDICATION PAGE ──
  ctx.fillStyle = tpl.bg;
  ctx.fillRect(0, 0, pw, ph);
  drawPaperGrain(ctx, pw, ph, 0.025);
  drawThemeFrame(ctx, pw, ph, tpl, false);
  drawKolamOnCanvas(ctx, `${CONFIG.brideName}${CONFIG.groomName}`, pw / 2, ph * 0.3, Math.min(pw, ph) * 0.14, tpl.accent, 3, 0.75, {
    dotColor: tpl.border,
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = tpl.accent;
  ctx.font = `600 ${Math.round(pw * 0.02)}px "Inter", sans-serif`;
  ctx.fillText('A NOTE OF GRATITUDE', pw / 2, ph * 0.45);

  ctx.fillStyle = tpl.ink;
  ctx.font = `italic 600 ${Math.round(pw * 0.036)}px "Cormorant Garamond", serif`;
  const words = (
    dedicationText ||
    `For every smile, prayer, and cherished memory shared at the wedding of ${CONFIG.brideName} & ${CONFIG.groomName}.`
  ).split(' ');
  let line = '';
  let ty = ph * 0.525;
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
  ctx.font = `500 ${Math.round(pw * 0.026)}px "Caveat", cursive`;
  ctx.fillText(`With love, ${CONFIG.brideName} & ${CONFIG.groomName}`, pw / 2, ty + 78);
  drawPageFooter(ctx, pw, ph, tpl, 2, false);

  pdf.addPage([pw, ph], 'portrait');
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.87), 'JPEG', 0, 0, pw, ph);

  // ── 3. INTERIOR PHOTO SPREADS (Alternating Hero & Paired Editorial Layouts) ──
  const total = photos.length;
  let pageNum = 3;
  for (let i = 0; i < total; ) {
    // Alternate 1-photo feature spread with 2-photo pair for a luxurious magazine rhythm!
    const useSingle = total - i === 1 || (i % 3 === 0);
    const group = photos.slice(i, i + (useSingle ? 1 : 2));
    i += group.length;

    ctx.fillStyle = tpl.bg;
    ctx.fillRect(0, 0, pw, ph);
    drawPaperGrain(ctx, pw, ph, 0.025);
    drawThemeFrame(ctx, pw, ph, tpl, false);

    const imgs = await Promise.all(
      group.map((p) => {
        const src = (p.fileId && b64Map[p.fileId]) || p.thumbUrl || p.url;
        return loadImageSafe(src);
      })
    );

    if (group.length === 1) {
      const boxW = pw * 0.72;
      const boxH = ph * 0.61;
      const bx = (pw - boxW) / 2;
      const by = ph * 0.135;

      ctx.save();
      if (templateId === 'polaroid') {
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(0,0,0,0.16)';
        ctx.shadowBlur = 22;
        ctx.shadowOffsetY = 8;
        ctx.fillRect(bx - 24, by - 24, boxW + 48, boxH + 108);
        ctx.shadowBlur = 0;
        drawWashiTape(ctx, bx + 42, by - 22, 130, 30, -0.35);
        drawWashiTape(ctx, bx + boxW - 42, by - 22, 130, 30, 0.35);
      } else {
        // Soft luxury paper matte + thin double gold border
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(42,20,10,0.12)';
        ctx.shadowBlur = 20;
        ctx.fillRect(bx - 16, by - 16, boxW + 32, boxH + 32);
        ctx.shadowBlur = 0;
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 2;
        ctx.strokeRect(bx - 22, by - 22, boxW + 44, boxH + 44);
      }
      ctx.restore();

      drawCoverImage(ctx, imgs[0], bx, by, boxW, boxH, templateId === 'gopuram' ? 'arch' : 'rect');
      ctx.fillStyle = tpl.ink;
      ctx.textAlign = 'center';
      ctx.font = `500 38px "Caveat", cursive`;
      ctx.fillText(group[0].caption || group[0].name || '', pw / 2, by + boxH + 62);
    } else {
      const padX = pw * 0.085;
      const gap = 40;
      const boxW = (pw - padX * 2 - gap) / 2;
      const boxH = ph * 0.56;
      const by = ph * 0.17;
      group.forEach((p, idx) => {
        const bx = padX + idx * (boxW + gap);
        ctx.save();
        if (templateId === 'polaroid') {
          ctx.translate(bx + boxW / 2, by + boxH / 2);
          ctx.rotate(idx === 0 ? -0.028 : 0.028);
          ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = 'rgba(0,0,0,0.16)';
          ctx.shadowBlur = 18;
          ctx.fillRect(-boxW / 2 - 18, -boxH / 2 - 18, boxW + 36, boxH + 90);
          ctx.shadowBlur = 0;
          drawCoverImage(ctx, imgs[idx], -boxW / 2, -boxH / 2, boxW, boxH, 'rect');
          drawWashiTape(ctx, 0, -boxH / 2 - 16, 108, 24, idx === 0 ? 0.12 : -0.1);
          ctx.fillStyle = tpl.ink;
          ctx.textAlign = 'center';
          ctx.font = '500 30px "Caveat", cursive';
          ctx.fillText(p.caption || p.name || '', 0, boxH / 2 + 48);
        } else {
          ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = 'rgba(42,20,10,0.1)';
          ctx.shadowBlur = 16;
          ctx.fillRect(bx - 12, by - 12, boxW + 24, boxH + 24);
          ctx.shadowBlur = 0;
          ctx.strokeStyle = tpl.accent;
          ctx.lineWidth = 1.6;
          ctx.strokeRect(bx - 16, by - 16, boxW + 32, boxH + 32);
          drawCoverImage(ctx, imgs[idx], bx, by, boxW, boxH, templateId === 'gopuram' ? 'arch' : 'rect');
          ctx.fillStyle = tpl.ink;
          ctx.textAlign = 'center';
          ctx.font = '500 30px "Caveat", cursive';
          ctx.fillText(p.caption || p.name || '', bx + boxW / 2, by + boxH + 54);
        }
        ctx.restore();
      });
    }

    drawPageFooter(ctx, pw, ph, tpl, pageNum++, false);
    pdf.addPage([pw, ph], 'portrait');
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.86), 'JPEG', 0, 0, pw, ph);
    onProgress?.(Math.min(92, Math.round(15 + (i / Math.max(1, total)) * 75)));
  }

  // ── 4. CLOSING BLESSING PAGE ──
  ctx.fillStyle = isDarkCover ? tpl.coverColor : tpl.bg;
  ctx.fillRect(0, 0, pw, ph);
  drawThemeFrame(ctx, pw, ph, tpl, isDarkCover);
  ctx.textAlign = 'center';
  ctx.fillStyle = isDarkCover ? '#FCE9A8' : tpl.ink;
  ctx.font = `700 ${Math.round(pw * 0.056)}px "Noto Serif Tamil", "Cormorant Garamond", serif`;
  ctx.fillText('வாழ்க வளமுடன்', pw / 2, ph * 0.44);
  ctx.font = `600 ${Math.round(pw * 0.036)}px "Cormorant Garamond", serif`;
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName}`, pw / 2, ph * 0.53);
  ctx.fillStyle = isDarkCover ? 'rgba(255,246,222,0.82)' : tpl.subInk;
  ctx.font = `italic 500 ${Math.round(pw * 0.025)}px "Cormorant Garamond", serif`;
  ctx.fillText('May every memory here bring warmth for generations to come.', pw / 2, ph * 0.6);

  pdf.addPage([pw, ph], 'portrait');
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.87), 'JPEG', 0, 0, pw, ph);
  onProgress?.(100);

  const safeName = (compiledBy || 'Guest').replace(/[^a-zA-Z0-9]+/g, '-');
  const fileName = `${CONFIG.couplePdfPrefix}-${templateId}-${safeName}.pdf`;
  const blob = pdf.output('blob');
  return { blob, fileName };
}
