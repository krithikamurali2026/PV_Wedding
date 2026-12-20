import { CONFIG } from '../config.js';
import { ensureLanguageFontLoaded } from '../i18n/index.jsx';
import { drawKolamOnCanvas } from './kolam.js';

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(ctx, text, maxW) {
  const words = String(text || '').split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function renderBlessingCard({ guestName = 'Guest', blessing = '', lang = 'en', fontForCanvas, formattedDate = '' }) {
  await ensureLanguageFontLoaded(lang);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 1920);
  grad.addColorStop(0, '#1B0C11');
  grad.addColorStop(0.5, '#5E152B');
  grad.addColorStop(1, '#1B0C11');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.strokeStyle = '#E6C76B';
  ctx.lineWidth = 6;
  ctx.strokeRect(56, 56, 968, 1808);
  ctx.strokeStyle = 'rgba(230,199,107,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(76, 76, 928, 1768);

  drawKolamOnCanvas(ctx, guestName, 540, 620, 440, '#E6C76B', 5.2, 0.96, { dotColor: '#FFF7E8' });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FBE9B2';
  ctx.font = `600 44px "Noto Serif Tamil", serif`;
  ctx.fillText('வாழ்க வளமுடன்', 540, 290);

  ctx.fillStyle = '#FFF9EC';
  ctx.font = `700 84px "Cormorant Garamond", serif`;
  ctx.fillText(guestName, 540, 1040);

  ctx.fillStyle = '#FCEBB9';
  ctx.font = `500 44px ${fontForCanvas(lang)}`;
  const lines = wrapText(ctx, blessing || CONFIG.blessings[0], 820);
  let y = 1170;
  for (const ln of lines) {
    ctx.fillText(ln, 540, y);
    y += 64;
  }

  ctx.fillStyle = '#D4AF37';
  ctx.font = `600 46px "Cormorant Garamond", serif`;
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName}`, 540, 1660);
  ctx.font = `400 30px "Inter", sans-serif`;
  ctx.fillText(`${formattedDate}${CONFIG.city ? ` • ${CONFIG.city}` : ''}`, 540, 1725);

  return canvas.toDataURL('image/png');
}

export async function renderDigiPolaroid({
  guestName = 'Guest',
  selfieData = '',
  hasJasmineSprig = false,
  formattedDate = '',
}) {
  await ensureLanguageFontLoaded('en');
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');

  // Cream polaroid card
  ctx.fillStyle = '#FAF4E8';
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 1032, 1302);

  // Inner warm backdrop
  const px = 70;
  const py = 70;
  const pw = 940;
  const ph = 980;
  const bg = ctx.createLinearGradient(px, py, px, py + ph);
  bg.addColorStop(0, '#F6ECD8');
  bg.addColorStop(1, '#E9D6B5');
  ctx.fillStyle = bg;
  ctx.fillRect(px, py, pw, ph);

  const coupleImg = await loadImage(CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg');
  if (coupleImg) {
    const targetH = 880;
    const targetW = (coupleImg.width / coupleImg.height) * targetH;
    const drawX = selfieData ? px + 36 : px + (pw - targetW) / 2;
    ctx.drawImage(coupleImg, drawX, py + ph - targetH, targetW, targetH);
  }

  // Optional real selfie round badge standing cleanly beside couple
  if (selfieData) {
    const selfieImg = await loadImage(selfieData);
    if (selfieImg) {
      ctx.save();
      const r = 135;
      const sx = px + pw - r - 48;
      const sy = py + ph - r - 90;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      const ir = selfieImg.width / selfieImg.height;
      const dw = ir >= 1 ? r * 2 * ir : r * 2;
      const dh = ir >= 1 ? r * 2 : (r * 2) / ir;
      ctx.drawImage(selfieImg, sx - dw / 2, sy - dh / 2, dw, dh);
      ctx.restore();
      ctx.strokeStyle = '#D4AF37';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Small delicate jasmine sprig at the top-right corner ONLY (never a garland around photo!)
  if (hasJasmineSprig) {
    ctx.save();
    ctx.translate(px + pw - 96, py + 74);
    ctx.rotate(0.28);
    ctx.fillStyle = '#386A47';
    ctx.beginPath();
    ctx.ellipse(-26, 4, 24, 9, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(26, 8, 22, 8, 0.35, 0, Math.PI * 2);
    ctx.fill();
    [[0, -6], [-18, 2], [18, 2], [0, 12]].forEach(([bx, by]) => {
      ctx.fillStyle = '#FFFDF6';
      ctx.strokeStyle = '#D8CCB4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#3D0D1A';
  ctx.font = `600 62px "Caveat", cursive`;
  ctx.fillText(`${guestName} with ${CONFIG.brideName} & ${CONFIG.groomName}`, 540, 1148);
  ctx.fillStyle = '#7A5B4B';
  ctx.font = `500 28px "Inter", sans-serif`;
  ctx.fillText(`${formattedDate}${CONFIG.city ? ` • ${CONFIG.city}` : ''}`, 540, 1218);

  return canvas.toDataURL('image/png');
}

export async function renderSealedLetterCard({ guestName = 'Guest', formattedDate = '' }) {
  await ensureLanguageFontLoaded('en');
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FBF5E8';
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 5;
  ctx.strokeRect(52, 52, 976, 1246);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7A1833';
  ctx.font = `700 68px "Cormorant Garamond", serif`;
  ctx.fillText(`Dear ${guestName},`, 540, 290);

  ctx.fillStyle = '#3D2620';
  ctx.font = `500 44px "Caveat", cursive`;
  const lines = wrapText(ctx, CONFIG.thankYouNote, 820);
  let y = 440;
  for (const ln of lines) {
    ctx.fillText(ln, 540, y);
    y += 66;
  }

  ctx.fillStyle = '#7A1833';
  ctx.font = `600 54px "Cormorant Garamond", serif`;
  ctx.fillText(`With love,`, 540, 960);
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName}`, 540, 1030);

  ctx.fillStyle = '#9E6B13';
  ctx.font = `400 28px "Inter", sans-serif`;
  ctx.fillText(`${formattedDate}${CONFIG.city ? ` • ${CONFIG.city}` : ''}`, 540, 1180);

  return canvas.toDataURL('image/png');
}
