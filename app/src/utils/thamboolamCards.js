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

/**
 * Consolidated Single-Image Thamboolam Keepsake Collage (1080×1920 PNG — NO .zip!).
 * Combines header, Mallipoo Jasmine Photo Frame, Blessing Card, Betel Wish, Sealed Letter,
 * Brass Thattu thumbnail, and Manjal-Kumkum auspicious seal in one WhatsApp-ready card.
 */
export async function renderThamboolamCollage({
  guestName = 'Dear Guest',
  blessing = '',
  fortune = '',
  selfieData = '',
  formattedDate = '',
  lang = 'en',
  fontForCanvas,
}) {
  await ensureLanguageFontLoaded(lang);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  // Rich Kanjeevaram silk backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#2B0713');
  bg.addColorStop(0.5, '#4A0D20');
  bg.addColorStop(1, '#22050E');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  const diamondBg = await loadImage('/opening/parts/kolam-diamond-gold.webp');
  if (diamondBg) {
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.drawImage(diamondBg, 100, 360, 880, 880);
    ctx.restore();
  }

  // Ornate gold double frame
  ctx.strokeStyle = '#E6C76B';
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, 1008, 1848);
  ctx.strokeStyle = 'rgba(230,199,107,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 54, 972, 1812);
  drawCornerDiamond(ctx, 54, 54, 11);
  drawCornerDiamond(ctx, 1026, 54, 11);
  drawCornerDiamond(ctx, 54, 1866, 11);
  drawCornerDiamond(ctx, 1026, 1866, 11);

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F6DA84';
  ctx.font = '600 34px "Noto Serif Tamil", serif';
  ctx.fillText('மங்கள தாம்பூலம்', 540, 122);
  ctx.fillStyle = '#FFF9EC';
  ctx.font = '700 66px "Cormorant Garamond", serif';
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName}`, 540, 196);
  ctx.fillStyle = '#FCEBB9';
  ctx.font = '600 28px "Inter", sans-serif';
  ctx.fillText(`Digital Thamboolam · For ${guestName}`, 540, 242);
  ctx.fillStyle = 'rgba(255,245,224,0.82)';
  ctx.font = '500 22px "Inter", sans-serif';
  ctx.fillText(formattedDate || 'Wednesday, 20 January 2027', 540, 278);

  // Centerpiece: Mallipoo Jasmine Photo Frame
  const fx = 160;
  const fy = 330;
  const fw = 760;
  const fh = 690;
  ctx.fillStyle = '#FAF4E8';
  ctx.fillRect(fx - 16, fy - 16, fw + 32, fh + 32);

  const mainSrc = selfieData || CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg';
  const mainImg = await loadImage(mainSrc);
  if (mainImg) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(fx, fy, fw, fh);
    ctx.clip();
    const ir = mainImg.width / mainImg.height;
    const br = fw / fh;
    let dw, dh, dx, dy;
    if (selfieData) {
      if (ir > br) { dh = fh; dw = dh * ir; } else { dw = fw; dh = dw / ir; }
      dx = fx + (fw - dw) / 2;
      dy = fy + (fh - dh) * 0.22;
    } else {
      if (ir > br) { dw = fw * 0.94; dh = dw / ir; } else { dh = fh * 0.96; dw = dh * ir; }
      dx = fx + (fw - dw) / 2;
      dy = fy + fh - dh;
    }
    ctx.drawImage(mainImg, dx, dy, dw, dh);
    ctx.restore();
  }
  drawJasmineGarlandFrame(ctx, fx, fy, fw, fh);

  // Middle Row: Blessing Card (left) + Betel Wish & Note (right)
  const cardY = 1085;
  const cardH = 395;
  const drawPanel = (x, y, w, h, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 24);
    ctx.fill();
    ctx.strokeStyle = '#E6C76B';
    ctx.lineWidth = 3;
    ctx.stroke();
  };

  // Left panel: Blessing Card
  drawPanel(78, cardY, 444, cardH, 'rgba(255, 248, 234, 0.96)');
  const roundGold = await loadImage('/opening/parts/kolam-round-gold.webp');
  if (roundGold) {
    ctx.drawImage(roundGold, 225, cardY + 26, 150, 150);
  }
  ctx.fillStyle = '#7A1833';
  ctx.font = '700 32px "Cormorant Garamond", serif';
  ctx.fillText('Blessing Card', 300, cardY + 216);
  ctx.fillStyle = '#3D1E18';
  ctx.font = `500 24px ${fontForCanvas ? fontForCanvas(lang) : '"Cormorant Garamond", serif'}`;
  let by = cardY + 258;
  wrapText(ctx, blessing || CONFIG.blessings[0], 392).slice(0, 4).forEach((ln) => {
    ctx.fillText(ln, 300, by);
    by += 32;
  });

  // Right panel: Sealed Letter & Betel Wish
  drawPanel(558, cardY, 444, cardH, 'rgba(255, 248, 234, 0.96)');
  ctx.fillStyle = '#15595E';
  ctx.font = '700 32px "Cormorant Garamond", serif';
  ctx.fillText('A Note for You', 780, cardY + 62);
  ctx.fillStyle = '#2B1E18';
  ctx.font = 'italic 24px "Cormorant Garamond", serif';
  let fy2 = cardY + 114;
  wrapText(ctx, `“${fortune || CONFIG.fortunes[0]}”`, 392).slice(0, 3).forEach((ln) => {
    ctx.fillText(ln, 780, fy2);
    fy2 += 32;
  });
  ctx.strokeStyle = 'rgba(212,175,55,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(640, cardY + 215);
  ctx.lineTo(920, cardY + 215);
  ctx.stroke();
  ctx.fillStyle = '#5A2D24';
  ctx.font = '500 21px "Inter", sans-serif';
  let ny = cardY + 252;
  wrapText(ctx, CONFIG.thankYouNote, 392).slice(0, 4).forEach((ln) => {
    ctx.fillText(ln, 780, ny);
    ny += 28;
  });

  // Bottom Keepsake Strip: Brass Thattu + Manjal & Kumkum + Signature
  drawPanel(78, 1525, 924, 240, 'rgba(24, 6, 12, 0.72)');
  const thattu = await loadImage('/thamboolam/thattu.jpg');
  if (thattu) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(108, 1554, 238, 182, 18);
    ctx.clip();
    ctx.drawImage(thattu, 108, 1554, 238, 182);
    ctx.restore();
    ctx.strokeStyle = '#E6C76B';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(108, 1554, 238, 182, 18);
    ctx.stroke();
  }

  // Two tiny glowing Manjal & Kumkum bowls
  const drawBowl = (cx, cy, c1, c2, lbl) => {
    const g = ctx.createRadialGradient(cx - 10, cy - 10, 4, cx, cy, 42);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#E6C76B';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#FCEBB9';
    ctx.font = '600 18px "Inter", sans-serif';
    ctx.fillText(lbl, cx, cy + 68);
  };
  drawBowl(440, 1632, '#FFE05C', '#B8780C', 'Manjal');
  drawBowl(555, 1632, '#E3304F', '#7E091E', 'Kumkum');

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F6DA84';
  ctx.font = 'italic 30px "Cormorant Garamond", serif';
  ctx.fillText('With love & gratitude,', 800, 1626);
  ctx.fillStyle = '#FFF9EC';
  ctx.font = '700 38px "Cormorant Garamond", serif';
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName}`, 800, 1678);

  ctx.fillStyle = 'rgba(255,244,218,0.72)';
  ctx.font = '500 20px "Inter", sans-serif';
  ctx.fillText('Saved from our digital thamboolam keepsake', 540, 1826);

  return canvas.toDataURL('image/png');
}
