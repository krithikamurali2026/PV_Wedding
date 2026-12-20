import { CONFIG } from '../config.js';
import { ensureLanguageFontLoaded } from '../i18n/index.jsx';
import { drawKolamOnCanvas } from './kolam.js';
import { fetchPhotosBase64 } from './api.js';

export const ALBUM_TEMPLATES = [
  { id: 'heirloom', nameKey: 'album.builder.styleHeirloom', descKey: 'album.builder.styleHeirloomDesc', bg: '#FAF3E5', ink: '#3D0D1A', accent: '#D4AF37', border: '#7A1833' },
  { id: 'gopuram', nameKey: 'album.builder.styleGopuram', descKey: 'album.builder.styleGopuramDesc', bg: '#F7EFE2', ink: '#432A18', accent: '#C49532', border: '#9E6B24' },
  { id: 'mallipoo', nameKey: 'album.builder.styleMallipoo', descKey: 'album.builder.styleMallipooDesc', bg: '#FFFDF8', ink: '#1D3A30', accent: '#C9A23C', border: '#356654' },
  { id: 'editorial', nameKey: 'album.builder.styleEditorial', descKey: 'album.builder.styleEditorialDesc', bg: '#FFFFFF', ink: '#1A1A1A', accent: '#B8943A', border: '#D9CBA8' },
  { id: 'polaroid', nameKey: 'album.builder.stylePolaroid', descKey: 'album.builder.stylePolaroidDesc', bg: '#F4ECDF', ink: '#3B2820', accent: '#C98A3A', border: '#8E6240' },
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

function drawCornerAccent(ctx, w, h, templateId, accent, border) {
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.lineWidth = templateId === 'editorial' ? 2 : 5;
  ctx.strokeRect(40, 40, w - 80, h - 80);

  if (templateId === 'heirloom') {
    ctx.strokeStyle = border;
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, w - 112, h - 112);
    // Subtle corner diamond motifs
    [[56, 56], [w - 56, 56], [56, h - 56], [w - 56, h - 56]].forEach(([x, y]) => {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (templateId === 'mallipoo') {
    // Delicate small corner jasmine buds (NOT a garland around photos!)
    [[72, 72], [w - 72, h - 72]].forEach(([x, y]) => {
      ctx.fillStyle = '#FFFDF6';
      ctx.strokeStyle = '#C9BFA9';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(x + (i - 1.5) * 14, y + (i % 2 === 0 ? -4 : 4), 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#3B6F4A';
      ctx.beginPath();
      ctx.ellipse(x + 30, y + 6, 12, 5, 0.35, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();
}

function drawCoverImage(ctx, img, x, y, boxW, boxH, arch = false) {
  ctx.save();
  ctx.beginPath();
  if (arch) {
    const r = Math.min(boxW / 2, boxH * 0.42);
    ctx.moveTo(x, y + boxH);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x + boxW / 2, y - r * 0.45, x + boxW, y + r);
    ctx.lineTo(x + boxW, y + boxH);
    ctx.closePath();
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
      dy = y - (dh - boxH) / 2;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = '#E6DAC6';
    ctx.fillRect(x, y, boxW, boxH);
  }
  ctx.restore();
}

/**
 * Generates the printable wedding album file completely client-side via Canvas + dynamic jsPDF.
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

  // Pre-fetch base64 fallbacks for Drive images so canvas never taints
  const fileIds = photos.map((p) => p.fileId).filter(Boolean);
  let b64Map = {};
  if (fileIds.length) {
    try {
      b64Map = await fetchPhotosBase64(fileIds);
    } catch {
      b64Map = {};
    }
  }

  // 1. COVER PAGE
  ctx.fillStyle = templateId === 'heirloom' ? '#4C1020' : templateId === 'mallipoo' ? '#17382D' : tpl.bg;
  ctx.fillRect(0, 0, pw, ph);
  drawCornerAccent(ctx, pw, ph, templateId, tpl.accent, '#E6C76B');
  drawKolamOnCanvas(ctx, `${CONFIG.brideName}${CONFIG.groomName}`, pw / 2, ph * 0.34, Math.min(pw, ph) * 0.28, tpl.accent, 4.2, 0.9, {
    dotColor: templateId === 'heirloom' || templateId === 'mallipoo' ? '#FFF8EB' : tpl.border,
  });

  ctx.textAlign = 'center';
  const coverInk = templateId === 'heirloom' || templateId === 'mallipoo' ? '#FBE9B2' : tpl.ink;
  ctx.fillStyle = coverInk;
  ctx.font = `700 ${Math.round(pw * 0.068)}px "Cormorant Garamond", serif`;
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName}`, pw / 2, ph * 0.57);

  ctx.font = `500 ${Math.round(pw * 0.03)}px "Cormorant Garamond", serif`;
  ctx.fillText('Wedding Album', pw / 2, ph * 0.635);

  ctx.font = `400 ${Math.round(pw * 0.021)}px "Inter", sans-serif`;
  ctx.fillText(`${formattedDate}${CONFIG.city ? ` • ${CONFIG.city}` : ''}`, pw / 2, ph * 0.72);
  ctx.fillText(`Compiled by ${compiledBy}`, pw / 2, ph * 0.77);

  pdf.addImage(canvas.toDataURL('image/jpeg', 0.86), 'JPEG', 0, 0, pw, ph);
  onProgress?.(12);

  // 2. DEDICATION PAGE
  ctx.fillStyle = tpl.bg;
  ctx.fillRect(0, 0, pw, ph);
  drawCornerAccent(ctx, pw, ph, templateId, tpl.accent, tpl.border);
  ctx.textAlign = 'center';
  ctx.fillStyle = tpl.ink;
  ctx.font = `italic 500 ${Math.round(pw * 0.03)}px "Cormorant Garamond", serif`;
  const words = (dedicationText || `With love and gratitude for every memory shared at the wedding of ${CONFIG.brideName} & ${CONFIG.groomName}.`).split(' ');
  let line = '';
  let ty = ph * 0.44;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > pw * 0.72) {
      ctx.fillText(line, pw / 2, ty);
      line = w;
      ty += 48;
    } else line = test;
  }
  if (line) ctx.fillText(line, pw / 2, ty);

  pdf.addPage([pw, ph], 'portrait');
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.86), 'JPEG', 0, 0, pw, ph);

  // 3. PHOTO PAGES (2 photos per page cleanly aligned, or 1 if odd last)
  const total = photos.length;
  for (let i = 0; i < total; i += 2) {
    const group = photos.slice(i, i + 2);
    ctx.fillStyle = tpl.bg;
    ctx.fillRect(0, 0, pw, ph);
    drawCornerAccent(ctx, pw, ph, templateId, tpl.accent, tpl.border);

    const imgs = await Promise.all(
      group.map((p) => {
        const src = (p.fileId && b64Map[p.fileId]) || p.thumbUrl || p.url;
        return loadImageSafe(src);
      })
    );

    if (group.length === 1) {
      const boxW = pw * 0.72;
      const boxH = ph * 0.62;
      const bx = (pw - boxW) / 2;
      const by = ph * 0.14;
      if (templateId === 'polaroid') {
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(0,0,0,0.16)';
        ctx.shadowBlur = 18;
        ctx.fillRect(bx - 24, by - 24, boxW + 48, boxH + 108);
        ctx.shadowBlur = 0;
      }
      drawCoverImage(ctx, imgs[0], bx, by, boxW, boxH, templateId === 'gopuram');
      ctx.fillStyle = tpl.ink;
      ctx.textAlign = 'center';
      ctx.font = `500 34px "Caveat", cursive`;
      ctx.fillText(group[0].caption || group[0].name || '', pw / 2, by + boxH + 56);
    } else {
      const padX = pw * 0.08;
      const gap = 36;
      const boxW = (pw - padX * 2 - gap) / 2;
      const boxH = ph * 0.56;
      const by = ph * 0.18;
      group.forEach((p, idx) => {
        const bx = padX + idx * (boxW + gap);
        ctx.save();
        if (templateId === 'polaroid') {
          ctx.translate(bx + boxW / 2, by + boxH / 2);
          ctx.rotate(idx === 0 ? -0.025 : 0.025);
          ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = 'rgba(0,0,0,0.14)';
          ctx.shadowBlur = 14;
          ctx.fillRect(-boxW / 2 - 16, -boxH / 2 - 16, boxW + 32, boxH + 86);
          ctx.shadowBlur = 0;
          drawCoverImage(ctx, imgs[idx], -boxW / 2, -boxH / 2, boxW, boxH, false);
          ctx.fillStyle = tpl.ink;
          ctx.textAlign = 'center';
          ctx.font = '500 28px "Caveat", cursive';
          ctx.fillText(p.caption || p.name || '', 0, boxH / 2 + 44);
        } else {
          drawCoverImage(ctx, imgs[idx], bx, by, boxW, boxH, templateId === 'gopuram');
          ctx.fillStyle = tpl.ink;
          ctx.textAlign = 'center';
          ctx.font = '500 28px "Caveat", cursive';
          ctx.fillText(p.caption || p.name || '', bx + boxW / 2, by + boxH + 46);
        }
        ctx.restore();
      });
    }

    pdf.addPage([pw, ph], 'portrait');
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.85), 'JPEG', 0, 0, pw, ph);
    onProgress?.(Math.min(92, Math.round(15 + ((i + group.length) / Math.max(1, total)) * 75)));
  }

  // 4. CLOSING PAGE
  ctx.fillStyle = templateId === 'heirloom' ? '#4C1020' : tpl.bg;
  ctx.fillRect(0, 0, pw, ph);
  drawCornerAccent(ctx, pw, ph, templateId, tpl.accent, '#E6C76B');
  ctx.textAlign = 'center';
  ctx.fillStyle = templateId === 'heirloom' ? '#FBE9B2' : tpl.ink;
  ctx.font = `700 ${Math.round(pw * 0.05)}px "Cormorant Garamond", serif`;
  ctx.fillText('வாழ்க வளமுடன்', pw / 2, ph * 0.45);
  ctx.font = `500 ${Math.round(pw * 0.028)}px "Cormorant Garamond", serif`;
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName}`, pw / 2, ph * 0.54);

  pdf.addPage([pw, ph], 'portrait');
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.85), 'JPEG', 0, 0, pw, ph);
  onProgress?.(100);

  const safeName = (compiledBy || 'Guest').replace(/[^a-zA-Z0-9]+/g, '-');
  const fileName = `${CONFIG.couplePdfPrefix}-${safeName}.pdf`;
  const blob = pdf.output('blob');
  return { blob, fileName };
}
