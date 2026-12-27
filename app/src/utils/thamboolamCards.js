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

/** Draw an ornate Royal Gold Zari & Angavastram Silk border around a rectangular photo frame (Boy's Thamboolam) */
function drawRoyalZariFrame(ctx, fx, fy, fw, fh) {
  ctx.save();
  // Deep peacock emerald silk outer border
  ctx.strokeStyle = '#15595E';
  ctx.lineWidth = 24;
  ctx.strokeRect(fx, fy, fw, fh);

  // Woven golden zari band
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 10;
  ctx.strokeRect(fx, fy, fw, fh);

  // Inner bright highlight thread
  ctx.strokeStyle = '#FCE69E';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(fx + 6, fy + 6, fw - 12, fh - 12);

  // Temple-border repeating gold triangles along top & bottom edges
  ctx.fillStyle = '#E6C76B';
  for (let x = fx + 24; x < fx + fw - 18; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, fy - 12);
    ctx.lineTo(x + 9, fy - 24);
    ctx.lineTo(x + 18, fy - 12);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, fy + fh + 12);
    ctx.lineTo(x + 9, fy + fh + 24);
    ctx.lineTo(x + 18, fy + fh + 12);
    ctx.closePath();
    ctx.fill();
  }

  // Ornate emerald & gold corner medallions
  const corners = [
    [fx, fy],
    [fx + fw, fy],
    [fx, fy + fh],
    [fx + fw, fy + fh],
  ];
  corners.forEach(([cx, cy]) => {
    ctx.fillStyle = '#15595E';
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#F4D473';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    drawCornerDiamond(ctx, cx, cy, 10);
  });

  ctx.restore();
}

/**
 * Photorealistic Mallipoo Jasmine OR Royal Gold Zari Angavastram Photo Frame.
 * Places the guest's uploaded photo inside the measured ivory window of our studio frame,
 * otherwise defaults cleanly to Padmini & Venkat's wedding portrait!
 */
export async function renderDigiPolaroid({
  guestName = 'Guest',
  selfieData = '',
  hasJasmineSprig = true,
  frameStyle = 'jasmine', // 'jasmine' | 'zari'
  formattedDate = '',
}) {
  await ensureLanguageFontLoaded('en');
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');

  // Measured exact inner ivory window coordinates (relative to 864x1152 frame image)
  const isZari = frameStyle === 'zari';
  const frameSrc = isZari ? '/thamboolam/frame-angavastram.jpg' : '/thamboolam/frame-mallipoo.jpg';
  const winRel = isZari
    ? { x: 0.2917, y: 0.2726, w: 0.4329, h: 0.4731 }
    : { x: 0.2442, y: 0.2300, w: 0.5266, h: 0.5512 };

  // Matching cotton rag warm ivory base
  const paperBase = isZari ? '#E4DDD0' : '#E7E4DC';
  ctx.fillStyle = paperBase;
  ctx.fillRect(0, 0, 1080, 1350);

  const [frameImg, mainImg] = await Promise.all([
    loadImage(frameSrc),
    loadImage(selfieData || CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg'),
  ]);

  // Draw photorealistic frame FULL-BLEED across the entire 1080px card width (zero side seams!)
  const fw = 1080;
  const fh = fw * (1152 / 864); // 1440px tall
  const fx = 0;
  // Center the real frame vertically inside the upper hero band (0..1128)
  const winCenterRelY = winRel.y + winRel.h / 2;
  const fy = Math.round(564 - winCenterRelY * fh);
  const clipBottom = 1126;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 1080, clipBottom);
  ctx.clip();

  if (frameImg) {
    // Draw the photorealistic studio frame full-bleed edge-to-edge
    ctx.drawImage(frameImg, fx, fy, fw, fh);
  } else {
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 6;
    ctx.strokeRect(fx + 60, fy + 60, fw - 120, fh - 120);
  }

  // Exact inner window rectangle in canvas pixels (tiny +2px pad so zero seam!)
  const px = fx + winRel.x * fw - 2;
  const py = fy + winRel.y * fh - 2;
  const pw = winRel.w * fw + 4;
  const ph = winRel.h * fh + 4;

  // Warm recessed shadow under real frame edge onto the photo
  ctx.save();
  ctx.beginPath();
  ctx.rect(px, py, pw, ph);
  ctx.clip();

  const bg = ctx.createLinearGradient(px, py, px, py + ph);
  bg.addColorStop(0, '#FBF4E4');
  bg.addColorStop(1, '#EADBC0');
  ctx.fillStyle = bg;
  ctx.fillRect(px, py, pw, ph);

  if (mainImg) {
    const imgRatio = mainImg.width / mainImg.height;
    const boxRatio = pw / ph;
    let dw, dh, dx, dy;
    if (imgRatio > boxRatio) {
      dh = ph;
      dw = dh * imgRatio;
      dx = px + (pw - dw) / 2;
      dy = py;
    } else {
      dw = pw;
      dh = dw / imgRatio;
      dx = px;
      dy = py + (ph - dh) * (selfieData ? 0.22 : 0.14);
    }
    ctx.drawImage(mainImg, dx, dy, dw, dh);
  }

  // Realistic soft inner shadow cast by the real jasmine garland / silk frame onto photo edges
  const shTop = ctx.createLinearGradient(px, py, px, py + 24);
  shTop.addColorStop(0, 'rgba(38, 22, 10, 0.24)');
  shTop.addColorStop(1, 'rgba(38, 22, 10, 0)');
  ctx.fillStyle = shTop;
  ctx.fillRect(px, py, pw, 24);
  const shLeft = ctx.createLinearGradient(px, py, px + 18, py);
  shLeft.addColorStop(0, 'rgba(38, 22, 10, 0.18)');
  shLeft.addColorStop(1, 'rgba(38, 22, 10, 0)');
  ctx.fillStyle = shLeft;
  ctx.fillRect(px, py, 18, ph);
  ctx.restore();

  // Seamless feather fade along bottom of frame into the warm ivory caption band
  const captionBg = isZari ? '#F5F0E6' : '#F8F5EE';
  const botFade = ctx.createLinearGradient(0, clipBottom - 90, 0, clipBottom);
  botFade.addColorStop(0, 'rgba(245, 240, 230, 0)');
  botFade.addColorStop(0.65, isZari ? 'rgba(245, 240, 230, 0.72)' : 'rgba(248, 245, 238, 0.72)');
  botFade.addColorStop(1, captionBg);
  ctx.fillStyle = botFade;
  ctx.fillRect(0, clipBottom - 90, 1080, 90);
  ctx.restore();

  // Clean matching caption card band underneath with subtle gold hairline
  ctx.fillStyle = captionBg;
  ctx.fillRect(0, clipBottom - 4, 1080, 1354 - clipBottom);
  ctx.strokeStyle = isZari ? 'rgba(180, 138, 42, 0.55)' : 'rgba(180, 138, 42, 0.48)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(140, clipBottom - 2);
  ctx.lineTo(940, clipBottom - 2);
  ctx.stroke();

  // Subtle museum-grade outer gold border framing the full stationery print
  ctx.strokeStyle = isZari ? 'rgba(14, 79, 86, 0.45)' : 'rgba(180, 138, 42, 0.48)';
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, 1036, 1306);

  // Clean editorial calligraphy caption underneath the realistic frame
  ctx.textAlign = 'center';
  ctx.fillStyle = isZari ? '#0D4349' : '#3D0D1A';
  ctx.font = `700 54px "Cormorant Garamond", serif`;
  ctx.fillText(
    selfieData ? `${guestName}` : `${CONFIG.brideName} & ${CONFIG.groomName}`,
    540,
    1186
  );
  ctx.fillStyle = isZari ? '#9E6B13' : '#7A1833';
  ctx.font = `500 38px "Caveat", cursive`;
  ctx.fillText(
    selfieData
      ? `Beautiful memories at ${CONFIG.brideName} & ${CONFIG.groomName}'s Wedding`
      : `With love & blessings for ${guestName}`,
    540,
    1242
  );
  ctx.fillStyle = '#6B4A3A';
  ctx.font = `600 20px "Inter", sans-serif`;
  ctx.fillText((formattedDate || 'Wednesday, 20 January 2027').toUpperCase(), 540, 1288);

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
 * Elegant Glass Bangles (Valayal) Blessing Keepsake Card (1080×1350 PNG).
 * Replaces couple wallpaper posters with a poetic, meaningful bangle tribute!
 */
export async function renderBangleBlessingCard({
  guestName = 'Dear Guest',
  colorInfo = { name: 'Emerald Green', tamil: 'பச்சை', meaning: 'Prosperity, renewal & quiet growth', blessing: 'May your days flourish with abundance and warmth.', fill: '#0E7A56', highlight: '#5FE0AE', rim: '#074B34', dot: '#F4D473' },
  formattedDate = '',
}) {
  await ensureLanguageFontLoaded('en');
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');

  // Deep Kanjeevaram silk backdrop
  const grad = ctx.createRadialGradient(540, 420, 60, 540, 675, 920);
  grad.addColorStop(0, '#6E1630');
  grad.addColorStop(0.55, '#3E0B1B');
  grad.addColorStop(1, '#1C050C');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  const diamondBg = await loadImage('/opening/parts/kolam-diamond-gold.webp');
  if (diamondBg) {
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.drawImage(diamondBg, 140, 260, 800, 800);
    ctx.restore();
  }

  ctx.strokeStyle = '#E6C76B';
  ctx.lineWidth = 5;
  ctx.strokeRect(42, 42, 996, 1266);
  drawCornerDiamond(ctx, 42, 42, 12);
  drawCornerDiamond(ctx, 1038, 42, 12);
  drawCornerDiamond(ctx, 42, 1308, 12);
  drawCornerDiamond(ctx, 1038, 1308, 12);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F6DA84';
  ctx.font = '600 34px "Noto Serif Tamil", serif';
  ctx.fillText('கண்ணாடி வளையல்', 540, 138);
  ctx.fillStyle = 'rgba(255,244,214,0.85)';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillText('GLASS BANGLES BLESSING', 540, 182);

  // Photorealistic studio macro Glass Bangles medallion centerpiece
  const banglesImg = await loadImage('/thamboolam/glass-bangles.jpg');
  if (banglesImg) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 12;
    ctx.beginPath();
    ctx.arc(540, 448, 228, 0, Math.PI * 2);
    ctx.fillStyle = colorInfo.highlight || '#E6C76B';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(540, 448, 220, 0, Math.PI * 2);
    ctx.fillStyle = colorInfo.fill || '#E6C76B';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(540, 448, 208, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(banglesImg, 332, 240, 416, 416);
    ctx.restore();
  }

  // Main poetic subtitle requested by the bride & groom
  ctx.fillStyle = '#FFF9EC';
  ctx.font = 'italic 42px "Cormorant Garamond", serif';
  let qy = 708;
  wrapText(ctx, '“With every chime of your bangles, may happiness find its way to you.”', 840).forEach((ln) => {
    ctx.fillText(ln, 540, qy);
    qy += 56;
  });

  // Selected bangle color box
  ctx.fillStyle = 'rgba(255,248,234,0.95)';
  ctx.beginPath();
  ctx.roundRect(130, 845, 820, 230, 24);
  ctx.fill();
  ctx.strokeStyle = '#E6C76B';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = colorInfo.fill || '#0E7A56';
  ctx.font = '700 34px "Cormorant Garamond", serif';
  ctx.fillText(`${colorInfo.name} · ${colorInfo.tamil}`, 540, 908);
  ctx.fillStyle = '#3D0D1A';
  ctx.font = '600 24px "Inter", sans-serif';
  ctx.fillText(colorInfo.meaning, 540, 954);
  ctx.fillStyle = '#5A392C';
  ctx.font = '500 28px "Cormorant Garamond", serif';
  let by = 1004;
  wrapText(ctx, colorInfo.blessing, 720).slice(0, 2).forEach((ln) => {
    ctx.fillText(ln, 540, by);
    by += 36;
  });

  ctx.fillStyle = '#FCE69E';
  ctx.font = '700 44px "Cormorant Garamond", serif';
  ctx.fillText(`For ${guestName}`, 540, 1154);
  ctx.fillStyle = 'rgba(255,244,218,0.82)';
  ctx.font = '500 24px "Inter", sans-serif';
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName} · ${formattedDate || 'Wednesday, 20 January 2027'}`, 540, 1218);

  return canvas.toDataURL('image/png');
}

/**
 * Boy's Thamboolam Velli Kasu (Auspicious Silver Coin) Blessing Card (1080×1350 PNG).
 */
export async function renderVelliKasuCard({
  guestName = 'Dear Guest',
  motto = { title: 'Prosperity', tamil: 'வளம்', line: 'May steady abundance, generous hands, and grateful hearts fill your home.' },
  formattedDate = '',
}) {
  await ensureLanguageFontLoaded('en');
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(540, 420, 60, 540, 675, 920);
  grad.addColorStop(0, '#1B666C');
  grad.addColorStop(0.55, '#0F3F43');
  grad.addColorStop(1, '#072124');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  const diamondBg = await loadImage('/opening/parts/kolam-diamond-gold.webp');
  if (diamondBg) {
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.drawImage(diamondBg, 140, 260, 800, 800);
    ctx.restore();
  }

  ctx.strokeStyle = '#E6C76B';
  ctx.lineWidth = 5;
  ctx.strokeRect(42, 42, 996, 1266);
  drawCornerDiamond(ctx, 42, 42, 12);
  drawCornerDiamond(ctx, 1038, 42, 12);
  drawCornerDiamond(ctx, 42, 1308, 12);
  drawCornerDiamond(ctx, 1038, 1308, 12);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F6DA84';
  ctx.font = '600 34px "Noto Serif Tamil", serif';
  ctx.fillText('வெள்ளி காசு', 540, 138);
  ctx.fillStyle = 'rgba(255,244,214,0.85)';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillText('AUSPICIOUS SILVER COIN BLESSING', 540, 182);

  // Photorealistic studio macro Velli Kasu (antique silver lotus coin) medallion centerpiece
  const cx = 540;
  const cy = 468;
  const coinImg = await loadImage('/thamboolam/velli-kasu.jpg');
  if (coinImg) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, 224, 0, Math.PI * 2);
    ctx.fillStyle = '#E6C76B';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 214, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(coinImg, cx - 214, cy - 214, 428, 428);
    ctx.restore();
  }

  ctx.fillStyle = '#FFF9EC';
  ctx.font = 'italic 40px "Cormorant Garamond", serif';
  let qy = 758;
  wrapText(ctx, '“May steady fortune, quiet strength, and honored goodwill stay with you always.”', 840).forEach((ln) => {
    ctx.fillText(ln, 540, qy);
    qy += 52;
  });

  ctx.fillStyle = 'rgba(255,248,234,0.95)';
  ctx.beginPath();
  ctx.roundRect(130, 882, 820, 180, 24);
  ctx.fill();
  ctx.strokeStyle = '#E6C76B';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#15595E';
  ctx.font = '700 32px "Cormorant Garamond", serif';
  ctx.fillText(`${motto.title} · ${motto.tamil}`, 540, 944);
  ctx.fillStyle = '#3D2620';
  ctx.font = '500 29px "Cormorant Garamond", serif';
  let ly = 996;
  wrapText(ctx, motto.line, 720).slice(0, 2).forEach((ln) => {
    ctx.fillText(ln, 540, ly);
    ly += 38;
  });

  ctx.fillStyle = '#FCE69E';
  ctx.font = '700 44px "Cormorant Garamond", serif';
  ctx.fillText(`For ${guestName}`, 540, 1148);
  ctx.fillStyle = 'rgba(255,244,218,0.82)';
  ctx.font = '500 24px "Inter", sans-serif';
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName} · ${formattedDate || 'Wednesday, 20 January 2027'}`, 540, 1212);

  return canvas.toDataURL('image/png');
}

/**
 * Consolidated Single-Image Thamboolam Keepsake Collage (1080×1920 PNG — NO .zip!).
 * Adapts dynamically for Girl (Mallipoo + Manjal-Kumkum + Bangles quote) vs
 * Boy (Angavastram Gold Zari Frame + Chandanam-Kumkum + Velli Kasu blessing).
 */
export async function renderThamboolamCollage({
  guestName = 'Dear Guest',
  gender = 'girl',
  blessing = '',
  fortune = '',
  selfieData = '',
  formattedDate = '',
  lang = 'en',
  fontForCanvas,
}) {
  const isBoy = gender === 'boy';
  await ensureLanguageFontLoaded(lang);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  // Rich Kanjeevaram silk backdrop (Royal Emerald for Boy, Deep Burgundy for Girl)
  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  if (isBoy) {
    bg.addColorStop(0, '#092B2E');
    bg.addColorStop(0.5, '#124B50');
    bg.addColorStop(1, '#072225');
  } else {
    bg.addColorStop(0, '#2B0713');
    bg.addColorStop(0.5, '#4A0D20');
    bg.addColorStop(1, '#22050E');
  }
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
  if (isBoy) {
    drawRoyalZariFrame(ctx, fx, fy, fw, fh);
  } else {
    drawJasmineGarlandFrame(ctx, fx, fy, fw, fh);
  }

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
  const thattu = await loadImage(isBoy ? '/thamboolam/thattu-boy.jpg' : '/thamboolam/thattu-girl.jpg');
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

  // Two auspicious bowls matching Boy vs Girl Thamboolam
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
    ctx.font = '600 17px "Inter", sans-serif';
    ctx.fillText(lbl, cx, cy + 68);
  };
  if (isBoy) {
    drawBowl(440, 1632, '#F4DFB4', '#A8824B', 'Chandanam');
    drawBowl(555, 1632, '#E8ECF2', '#8F99A8', 'Velli Kasu');
  } else {
    drawBowl(440, 1632, '#FFE05C', '#B8780C', 'Manjal');
    drawBowl(555, 1632, '#E3304F', '#7E091E', 'Kumkum');
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F6DA84';
  ctx.font = 'italic 30px "Cormorant Garamond", serif';
  ctx.fillText('With love & gratitude,', 800, 1626);
  ctx.fillStyle = '#FFF9EC';
  ctx.font = '700 38px "Cormorant Garamond", serif';
  ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName}`, 800, 1678);

  ctx.fillStyle = 'rgba(255,244,218,0.82)';
  ctx.font = 'italic 22px "Cormorant Garamond", serif';
  ctx.fillText(
    isBoy
      ? '“May steady fortune, quiet strength, and honored goodwill stay with you always.”'
      : '“With every chime of your bangles, may happiness find its way to you.”',
    540,
    1826
  );

  return canvas.toDataURL('image/png');
}


/**
 * Personalized Traditional Wedding Sweet Blessing Card (1080×1350 PNG).
 */
export async function renderSweetBlessingCard({
  guestName = 'Dear Guest',
  sweet = {},
  formattedDate = '',
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createRadialGradient(540, 420, 80, 540, 675, 920);
  bg.addColorStop(0, '#7D1734');
  bg.addColorStop(0.55, '#4B0C1F');
  bg.addColorStop(1, '#260510');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1350);

  ctx.strokeStyle = '#E6C76B';
  ctx.lineWidth = 6;
  ctx.strokeRect(42, 42, 996, 1266);
  ctx.strokeStyle = 'rgba(230,199,107,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(62, 62, 956, 1226);
  drawCornerDiamond(ctx, 62, 62, 11);
  drawCornerDiamond(ctx, 1018, 62, 11);
  drawCornerDiamond(ctx, 62, 1288, 11);
  drawCornerDiamond(ctx, 1018, 1288, 11);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F6DA84';
  ctx.font = '600 32px "Noto Serif Tamil", serif';
  ctx.fillText(sweet.tamil || 'மங்கள பலகாரம்', 540, 138);

  ctx.fillStyle = '#FFF9EC';
  ctx.font = '700 60px "Cormorant Garamond", serif';
  ctx.fillText(sweet.name || 'Traditional Sweets', 540, 212);

  const img = await loadImage(sweet.img || '/thamboolam/sweet-mysorepak.jpg');
  const px = 150;
  const py = 264;
  const pw = 780;
  const ph = 560;
  ctx.fillStyle = '#E6C76B';
  ctx.beginPath();
  ctx.roundRect(px - 10, py - 10, pw + 20, ph + 20, 30);
  ctx.fill();
  if (img) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 22);
    ctx.clip();
    const ir = img.width / img.height;
    const br = pw / ph;
    let dw, dh, dx, dy;
    if (ir > br) { dh = ph; dw = dh * ir; dx = px + (pw - dw) / 2; dy = py; }
    else { dw = pw; dh = dw / ir; dx = px; dy = py + (ph - dh) / 2; }
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(255,248,234,0.96)';
  ctx.beginPath();
  ctx.roundRect(120, 882, 840, 232, 24);
  ctx.fill();
  ctx.strokeStyle = '#E6C76B';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#7A1833';
  ctx.font = '700 32px "Cormorant Garamond", serif';
  ctx.fillText(sweet.noteTitle || 'Sweet Blessings for You', 540, 944);

  ctx.fillStyle = '#3D2620';
  ctx.font = 'italic 30px "Cormorant Garamond", serif';
  let sy = 1002;
  wrapText(ctx, `“${sweet.blessing || 'May sweetness and joy fill every day ahead.'}”`, 740)
    .slice(0, 3)
    .forEach((ln) => {
      ctx.fillText(ln, 540, sy);
      sy += 42;
    });

  ctx.fillStyle = '#FCE69E';
  ctx.font = '700 44px "Cormorant Garamond", serif';
  ctx.fillText(`For ${guestName}`, 540, 1192);
  ctx.fillStyle = 'rgba(255,244,218,0.82)';
  ctx.font = '500 24px "Inter", sans-serif';
  ctx.fillText(
    `${CONFIG.brideName} & ${CONFIG.groomName} · ${formattedDate || 'Wednesday, 20 January 2027'}`,
    540,
    1248
  );

  return canvas.toDataURL('image/png');
}
