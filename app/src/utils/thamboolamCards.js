import { CONFIG } from '../config.js';
import { ensureLanguageFontLoaded } from '../i18n/index.jsx';

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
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

function drawCornerDiamond(ctx, x, y, r = 12) {
  ctx.fillStyle = '#E6C76B';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r, y);
  ctx.closePath();
  ctx.fill();
}

/**
 * Traditional Royal Blessing Card (Coconut Thamboolam Gift).
 * Uses real high-resolution golden mandala art & crisp balanced alignment — zero explicit "Sikku Kolam" label.
 */
export async function renderBlessingCard({
  guestName = 'Dear Guest',
  blessing = '',
  lang = 'en',
  fontForCanvas,
  formattedDate = '',
}) {
  await ensureLanguageFontLoaded(lang);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1440;
  const ctx = canvas.getContext('2d');

  // Rich Kanjeevaram burgundy gradient background
  const grad = ctx.createRadialGradient(540, 520, 80, 540, 720, 960);
  grad.addColorStop(0, '#6E1630');
  grad.addColorStop(0.55, '#420B1C');
  grad.addColorStop(1, '#1E050D');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1440);

  // Subtle zari woven borders + corner lotus diamonds
  ctx.strokeStyle = '#E6C76B';
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 48, 984, 1344);
  ctx.strokeStyle = 'rgba(230, 199, 107, 0.52)';
  ctx.lineWidth = 2;
  ctx.strokeRect(70, 70, 940, 1300);

  drawCornerDiamond(ctx, 70, 70, 13);
  drawCornerDiamond(ctx, 1010, 70, 13);
  drawCornerDiamond(ctx, 70, 1370, 13);
  drawCornerDiamond(ctx, 1010, 1370, 13);

  // Subtle traditional watermark motif behind text + crisp centerpiece emblem above
  const kolamAsset = await loadImage('/opening/parts/kolam-round-gold.webp');
  const diamondAsset = await loadImage('/opening/parts/kolam-diamond-gold.webp');

  if (diamondAsset) {
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.drawImage(diamondAsset, 110, 520, 860, 860);
    ctx.restore();
  }

  // Tamil auspicious blessing heading
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F6D87B';
  ctx.font = `600 44px "Noto Serif Tamil", serif`;
  ctx.fillText('வாழ்க வளமுடன்', 540, 168);

  ctx.fillStyle = 'rgba(255, 244, 214, 0.85)';
  ctx.font = `600 22px "Inter", sans-serif`;
  ctx.fillText('BLESSING CARD', 540, 216);

  // Centerpiece golden traditional motif
  if (kolamAsset) {
    ctx.save();
    ctx.shadowColor = 'rgba(242, 204, 104, 0.35)';
    ctx.shadowBlur = 22;
    ctx.drawImage(kolamAsset, 315, 260, 450, 450);
    ctx.restore();
  }

  // Thin gold divider
  ctx.strokeStyle = 'rgba(230, 199, 107, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(260, 760);
  ctx.lineTo(820, 760);
  ctx.stroke();
  drawCornerDiamond(ctx, 540, 760, 9);

  // Guest greeting
  ctx.fillStyle = '#FFF9EC';
  ctx.font = `700 68px "Cormorant Garamond", serif`;
  ctx.fillText(`For ${guestName}`, 540, 858);

  // Main warm blessing message (happiness, health, prosperity, peace)
  ctx.fillStyle = '#FCEBB9';
  ctx.font = `500 39px ${fontForCanvas ? fontForCanvas(lang) : '"Cormorant Garamond", serif'}`;
  const text = blessing || CONFIG.blessings[0];
  const lines = wrapText(ctx, text, 800);
  let y = 948;
  for (const ln of lines) {
    ctx.fillText(ln, 540, y);
    y += 58;
  }

  // Footer couple signature
  ctx.strokeStyle = 'rgba(230, 199, 107, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(320, 1210);
  ctx.lineTo(760, 1210);
  ctx.stroke();

  ctx.fillStyle = '#F2CF6B';
  ctx.font = `700 48px "Cormorant Garamond", serif`;
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName}`, 540, 1280);
  ctx.fillStyle = 'rgba(255, 245, 224, 0.8)';
  ctx.font = `500 24px "Inter", sans-serif`;
  ctx.fillText(formattedDate || 'Wednesday, 20 January 2027', 540, 1326);

  return canvas.toDataURL('image/png');
}

/** Draw a lush, gorgeous Mallipoo Jasmine garland border completely around a rectangular photo frame */
function drawJasmineGarlandFrame(ctx, fx, fy, fw, fh) {
  ctx.save();
  // Soft deep botanical leaf backing behind jasmine blossoms
  const drawBud = (x, y, ang, scale = 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(scale, scale);

    // Subtle green leaf tucked underneath
    if (Math.sin(x * 0.1 + y * 0.1) > 0.2) {
      ctx.fillStyle = '#2F6A44';
      ctx.beginPath();
      ctx.ellipse(-10, 8, 16, 6, -0.45, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drop shadow for 3D fresh-flower fullness
    ctx.shadowColor = 'rgba(42, 20, 10, 0.26)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;

    // 5-petal ivory mallipoo blossom
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.fillStyle = p % 2 === 0 ? '#FFFDF8' : '#F8F2E2';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 9, Math.sin(a) * 9, 9.5, 6.2, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowColor = 'transparent';
    // Delicate warm cream-gold center bud
    ctx.fillStyle = '#F3DF9E';
    ctx.beginPath();
    ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Delicate interwoven string base
  ctx.strokeStyle = '#3B6F4A';
  ctx.lineWidth = 6;
  ctx.strokeRect(fx, fy, fw, fh);

  const step = 34;
  // Top & bottom edges
  for (let x = fx; x <= fx + fw; x += step) {
    drawBud(x, fy, Math.sin(x * 0.05) * 0.4, 0.92 + Math.cos(x) * 0.08);
    drawBud(x, fy + fh, Math.cos(x * 0.05) * 0.4, 0.92 + Math.sin(x) * 0.08);
  }
  // Left & right edges
  for (let y = fy + step; y < fy + fh; y += step) {
    drawBud(fx, y, Math.sin(y * 0.05) * 0.4, 0.92 + Math.sin(y) * 0.08);
    drawBud(fx + fw, y, Math.cos(y * 0.05) * 0.4, 0.92 + Math.cos(y) * 0.08);
  }
  // Extra lush rose/jasmine corner rosettes
  const corners = [
    [fx, fy],
    [fx + fw, fy],
    [fx, fy + fh],
    [fx + fw, fy + fh],
  ];
  corners.forEach(([cx, cy]) => {
    ctx.fillStyle = '#387049';
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();
    drawBud(cx, cy, 0.25, 1.38);
    // Tiny auspicious rose accent nestled in each corner
    ctx.fillStyle = '#D95F80';
    ctx.beginPath();
    ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FAD0DC';
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 2, 2.8, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

/**
 * Mallipoo Jasmine Photo Frame / Keepsake Polaroid.
 * Shows the guest's uploaded image inside the full lush jasmine garland frame if available,
 * otherwise defaults cleanly to Padhu & Venkat's wedding portrait!
 */
export async function renderDigiPolaroid({
  guestName = 'Guest',
  selfieData = '',
  hasJasmineSprig = true,
  formattedDate = '',
}) {
  await ensureLanguageFontLoaded('en');
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');

  // Cream silk keepsake card
  ctx.fillStyle = '#FAF4E8';
  ctx.fillRect(0, 0, 1080, 1350);

  // Subtle zari double outer line
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, 1028, 1298);
  ctx.strokeStyle = 'rgba(122, 24, 51, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, 996, 1266);

  // Inner photo frame coordinates
  const px = 110;
  const py = 108;
  const pw = 860;
  const ph = 930;

  // Warm gold background behind photo
  const bg = ctx.createLinearGradient(px, py, px, py + ph);
  bg.addColorStop(0, '#FBF3E2');
  bg.addColorStop(1, '#EAD7B5');
  ctx.fillStyle = bg;
  ctx.fillRect(px, py, pw, ph);

  // Pick guest's uploaded photo if provided; otherwise default to Padhu & Venkat!
  const targetSrc = selfieData || CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg';
  const mainImg = await loadImage(targetSrc);
  if (mainImg) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, pw, ph);
    ctx.clip();
    const imgRatio = mainImg.width / mainImg.height;
    const boxRatio = pw / ph;
    let dw, dh, dx, dy;
    if (selfieData) {
      // Cover crop neatly centered on portrait face
      if (imgRatio > boxRatio) {
        dh = ph;
        dw = dh * imgRatio;
      } else {
        dw = pw;
        dh = dw / imgRatio;
      }
      dx = px + (pw - dw) / 2;
      dy = py + (ph - dh) * 0.22;
    } else {
      // Contain full bride & groom illustration beautifully
      if (imgRatio > boxRatio) {
        dw = pw * 0.94;
        dh = dw / imgRatio;
      } else {
        dh = ph * 0.96;
        dw = dh * imgRatio;
      }
      dx = px + (pw - dw) / 2;
      dy = py + ph - dh;
    }
    ctx.drawImage(mainImg, dx, dy, dw, dh);
    ctx.restore();
  }

  // Always draw lush Mallipoo Jasmine garland border when unlocked!
  if (hasJasmineSprig) {
    drawJasmineGarlandFrame(ctx, px, py, pw, ph);
  } else {
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 4;
    ctx.strokeRect(px, py, pw, ph);
  }

  // Clean royal caption below jasmine frame
  ctx.textAlign = 'center';
  ctx.fillStyle = '#3D0D1A';
  ctx.font = `700 56px "Cormorant Garamond", serif`;
  ctx.fillText(
    selfieData ? `${guestName}` : `${CONFIG.brideName} & ${CONFIG.groomName}`,
    540,
    1140
  );
  ctx.fillStyle = '#7A1833';
  ctx.font = `500 40px "Caveat", cursive`;
  ctx.fillText(
    selfieData
      ? `Cherished at ${CONFIG.brideName} & ${CONFIG.groomName}'s Wedding`
      : `With love for ${guestName}`,
    540,
    1200
  );
  ctx.fillStyle = '#7A5B4B';
  ctx.font = `500 24px "Inter", sans-serif`;
  ctx.fillText(formattedDate || 'Wednesday, 20 January 2027', 540, 1254);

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
  drawCornerDiamond(ctx, 52, 52, 11);
  drawCornerDiamond(ctx, 1028, 52, 11);
  drawCornerDiamond(ctx, 52, 1298, 11);
  drawCornerDiamond(ctx, 1028, 1298, 11);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7A1833';
  ctx.font = `700 68px "Cormorant Garamond", serif`;
  ctx.fillText(`Dear ${guestName},`, 540, 290);

  ctx.fillStyle = '#3D2620';
  ctx.font = `500 46px "Caveat", cursive`;
  const lines = wrapText(ctx, CONFIG.thankYouNote, 820);
  let y = 440;
  for (const ln of lines) {
    ctx.fillText(ln, 540, y);
    y += 66;
  }

  ctx.fillStyle = '#7A1833';
  ctx.font = `600 54px "Cormorant Garamond", serif`;
  ctx.fillText('With love,', 540, 960);
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName}`, 540, 1030);

  ctx.fillStyle = '#9E6B13';
  ctx.font = `400 28px "Inter", sans-serif`;
  ctx.fillText(formattedDate || 'Wednesday, 20 January 2027', 540, 1180);

  return canvas.toDataURL('image/png');
}
