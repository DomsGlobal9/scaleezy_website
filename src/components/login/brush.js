/** The strokes the film is painted with, its light, and the curves its movements follow. */
export const C = {
  deep: '#164B1E', dark: '#0F3516', ink: '#1A1410', lime: '#A6D92B', cream: '#F4EAD2', rose: '#B3204F', teal: '#14705F',
  gold: '#D79A2B', plum: '#5B2749', wood: '#9A6234', woodDark: '#5E3819', skin: '#B97C52', skinDark: '#8A5636', hair: '#1F1512', steel: '#AEB9B4'
};

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, p) => a + (b - a) * p;
/** 0 before `from`, 1 after `to`, soft at both ends. */
export const ease = (t, from, to) => { const p = clamp((t - from) / (to - from)); return p * p * p * (p * (p * 6 - 15) + 10); };
/** 1 between the two moments, soft on both sides. */
export const during = (t, from, to, soft = 0.4) => ease(t, from, from + soft) * (1 - ease(t, to - soft, to));
/** Arrives with a small overshoot. */
export const pop = (t, from, time = 0.45) => { if (t < from) return 0; const p = clamp((t - from) / time) - 1; return 1 + 2.4 * p ** 3 + 1.4 * p ** 2; };
/** Shakes after a knock at `from`, and calms down. */
export const settle = (t, from, speed = 22, calm = 6) => (t < from ? 0 : Math.sin((t - from) * speed) * Math.exp(-(t - from) * calm));
/** Moves between keys [time, value], softly. */
export function keys(t, list) {
  const next = list.findIndex(k => t < k[0]);
  if (next === 0) return list[0][1];
  if (next < 0) return list.at(-1)[1];
  const [a, b] = [list[next - 1], list[next]];
  return mix(a[1], b[1], ease(t, a[0], b[0]));
}

/** The same colour in more or less light: -1 black, 1 white. */
const tones = new Map();
export function tone(hex, by) {
  const key = hex + by;
  if (!tones.has(key)) {
    const n = parseInt(hex.slice(1), 16);
    tones.set(key, `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map(c => Math.round(by < 0 ? c * (1 + by) : c + (255 - c) * by)).join(' ')})`);
  }
  return tones.get(key);
}

const shapes = new Map();
const shape = (d) => { if (!shapes.has(d)) shapes.set(d, new Path2D(d)); return shapes.get(d); };

export function brush(ctx) {
  const b = {
    ctx,
    box(x, y, w, h, fill, r = 0) { ctx.fillStyle = fill; ctx.beginPath(); if (r) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); ctx.fill(); },
    dot(x, y, rx, fill, ry = rx) { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, 7); ctx.fill(); },
    fill(d, fill) { ctx.fillStyle = fill; ctx.fill(shape(d)); },
    line(d, stroke, width = 1) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(shape(d)); },
    /** Lines and curves that move from frame to frame, so they are not kept: M, then points; six numbers are a curve. */
    way(p, stroke, width) {
      ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(p[0], p[1]);
      if (p.length === 6) ctx.quadraticCurveTo(p[2], p[3], p[4], p[5]); else for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
      ctx.stroke();
    },
    /** A light that changes along a line: stops are colours, spread evenly. */
    along(x0, y0, x1, y1, ...colours) { const g = ctx.createLinearGradient(x0, y0, x1, y1); colours.forEach((c, i) => g.addColorStop(i / (colours.length - 1), c)); return g; },
    /** Light round a point, gone at r. */
    glow(x, y, r, rgb, strength, ry = r) {
      ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / r); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, `rgb(${rgb} / ${strength})`); g.addColorStop(0.5, `rgb(${rgb} / ${strength * 0.35})`); g.addColorStop(1, `rgb(${rgb} / 0)`);
      ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
    },
    /** An arm or a leg: thick at one end, thin at the other. */
    limb(x0, y0, r0, x1, y1, r1, fill) {
      const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2; const [c, s] = [Math.cos(a), Math.sin(a)];
      ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x0 + c * r0, y0 + s * r0); ctx.lineTo(x1 + c * r1, y1 + s * r1); ctx.arc(x1, y1, r1, a, a - Math.PI, true); ctx.lineTo(x0 - c * r0, y0 - s * r0); ctx.arc(x0, y0, r0, a - Math.PI, a, true); ctx.fill();
    },
    at(x, y, draw, { turn = 0, sx = 1, sy = sx, see = 1 } = {}) {
      if (!sx || !sy || see <= 0) return;
      ctx.save(); ctx.translate(x, y); if (turn) ctx.rotate(turn); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); if (see < 1) ctx.globalAlpha *= see;
      draw(); ctx.restore();
    },
    within(x, y, w, h, draw, r = 0) { ctx.save(); ctx.beginPath(); if (r) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); ctx.clip(); draw(); ctx.restore(); }
  };
  return b;
}
