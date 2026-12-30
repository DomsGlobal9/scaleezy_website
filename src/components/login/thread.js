const shade = (hex, by) => `rgb(${[1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(by < 0 ? v * (1 + by) : v + (255 - v) * by); }).join(' ')})`;
const tones = {};
const tonesOf = (hex) => (tones[hex] ??= [shade(hex, -0.42), hex, shade(hex, -0.09), shade(hex, 0.42)]);

/** One stitch: its shadow on the cloth, the thread, and the light along the top of it. */
export function sew(ctx, [x0, y0, x1, y1, colour, w], i) {
  const [dark, plain, other, light] = tonesOf(colour);
  const stroke = (style, width, from, to, down) => {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x0 + (x1 - x0) * from, y0 + (y1 - y0) * from + down);
    ctx.lineTo(x0 + (x1 - x0) * to, y0 + (y1 - y0) * to + down);
    ctx.stroke();
  };
  stroke(dark, w, 0, 1, 0.9);
  stroke(i % 3 ? plain : other, w * 0.9, 0, 1, 0);
  stroke(light, w * 0.24, 0.2, 0.75, -w * 0.16);
}

/** Makes the canvas as sharp as the screen needs, in a drawing of `units` across. False when nothing changed. */
export function fitCloth(canvas, ctx, units) {
  const size = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
  if (!size || size === canvas.width) return false;
  canvas.width = canvas.height = size;
  ctx.scale(size / units, size / units);
  ctx.lineCap = 'round';
  return true;
}
