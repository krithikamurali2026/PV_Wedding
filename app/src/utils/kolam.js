import { generateSikkuKolam } from './sikkuEngine.js';

/**
 * Draws a mathematically verified single-closed-loop Sikku Kolam onto Canvas
 * (used by Blessing Cards, Personal Thank-You Cards, and Album Builder pages).
 */
export function drawKolamOnCanvas(
  ctx,
  seed = 'PadhuVenkat',
  cx,
  cy,
  size = 240,
  strokeColor = '#D4AF37',
  lineWidth = 3.2,
  alpha = 0.95,
  options = {}
) {
  const { latticeType, mode = 'zari', dotColor } = options;
  const k = generateSikkuKolam({
    seed: seed || 'PadhuVenkat',
    latticeType,
    width: size,
    height: size,
    pad: 0.12,
  });

  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.globalAlpha = alpha;

  if (mode === 'powder') {
    ctx.shadowColor = 'rgba(32, 13, 8, 0.45)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
  } else {
    ctx.shadowColor = 'rgba(212, 175, 55, 0.35)';
    ctx.shadowBlur = 6;
  }

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const path = new Path2D(k.d);
  ctx.stroke(path);

  // Subtle highlight core for zari luster
  if (mode !== 'powder') {
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(252, 234, 166, 0.72)';
    ctx.lineWidth = Math.max(0.8, lineWidth * 0.28);
    ctx.stroke(path);
  }

  // Crisp Pulli dots inside every loop (never touching the stroke)
  ctx.shadowBlur = 0;
  ctx.fillStyle = dotColor || (mode === 'powder' ? '#FFF7E8' : '#7A1833');
  const dotR = Math.max(2.2, size * 0.015);
  for (const [x, y] of k.dots) {
    ctx.beginPath();
    ctx.arc(x, y, dotR, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
