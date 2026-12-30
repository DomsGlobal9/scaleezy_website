import React, { useEffect, useRef, useState } from 'react';
import { DESIGNS } from './stitches';
import './embroidery.css';

const shade = (hex, by) => `rgb(${[1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(by < 0 ? v * (1 + by) : v + (255 - v) * by); }).join(' ')})`;
const tones = {};
const tonesOf = (hex) => (tones[hex] ??= [shade(hex, -0.42), hex, shade(hex, -0.09), shade(hex, 0.42)]);

/** One stitch: its shadow on the cloth, the thread, and the light along the top of it. */
function sew(ctx, [x0, y0, x1, y1, colour, w], i) {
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

/**
 * A hoop of cloth in which a needle sews a picture, once, and then rests. Stitches are only ever added to the canvas,
 * never drawn again, so it costs next to nothing. With less motion asked for, the picture is simply there.
 */
export default function Embroidery({ design, rest }) {
  const cloth = useRef(null);
  const needle = useRef(null);
  const thread = useRef(null);
  const [said, setSaid] = useState('');

  useEffect(() => {
    const canvas = cloth.current;
    const ctx = canvas.getContext('2d');
    const steps = [];
    const stitches = [];
    let time = 0;
    for (const [words, ms, sewn] of DESIGNS[design]()) {
      steps.push({ words, ms, start: time, first: stitches.length, count: sewn.length });
      stitches.push(...sewn);
      time += ms;
    }

    let done = 0;
    const sewUpTo = (n) => { for (; done < n; done++) sew(ctx, stitches[done], done); };
    const fit = () => {
      const size = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
      if (!size || size === canvas.width) return;
      canvas.width = canvas.height = size;
      ctx.scale(size / 600, size / 600);
      ctx.lineCap = 'round';
      const again = done;
      done = 0;
      sewUpTo(again);
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(canvas);

    const finish = () => { sewUpTo(stitches.length); setSaid(rest); needle.current?.setAttribute('data-away', ''); };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return () => watch.disconnect();
    }

    let frame;
    let clock = -500; // the page comes in first
    let last = performance.now();
    let at = null;
    let words = '';
    needle.current.removeAttribute('data-away');
    const tick = (now) => {
      clock += Math.min(now - last, 60); // a tab left for a while goes on where it stopped
      last = now;
      const step = steps.findLast(s => clock >= s.start) ?? steps[0];
      const part = Math.min(1, Math.max(0, (clock - step.start) / step.ms));
      const n = step.first + Math.floor(step.count * part);
      sewUpTo(n);
      if (step.words && step.words !== words) { words = step.words; setSaid(words); }

      // The needle glides after the work instead of jumping with every stitch
      const [, , x, y, colour] = stitches[Math.max(0, Math.min(n, stitches.length) - 1)];
      at = at ? [at[0] + (x - at[0]) * 0.22, at[1] + (y - at[1]) * 0.22] : [x, y];
      const dip = Math.abs(Math.sin(clock / 95)) * 9;
      const [nx, ny] = [at[0] + dip * 0.6, at[1] - dip];
      needle.current.setAttribute('transform', `translate(${nx.toFixed(1)} ${ny.toFixed(1)})`);
      thread.current.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)}C${(x - 30).toFixed(1)} ${(y - 70).toFixed(1)} ${(nx - 4).toFixed(1)} ${(ny - 118).toFixed(1)} ${(nx + 49).toFixed(1)} ${(ny - 78).toFixed(1)}`);
      thread.current.setAttribute('stroke', colour);

      if (clock < time) frame = requestAnimationFrame(tick);
      else finish();
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); };
  }, [design, rest]);

  return (
    <div className="hoop-scene" aria-hidden="true">
      <div className="hoop">
        <canvas key={design} ref={cloth} />
        <svg viewBox="0 0 600 600">
          <g fill="none">
            <circle cx="300" cy="300" r="266" stroke="#8A5A2B" strokeWidth="24" />
            <circle cx="300" cy="300" r="268" stroke="#DDAA6A" strokeWidth="18" />
            <circle cx="300" cy="300" r="273" stroke="#EBC48D" strokeWidth="4" />
            <circle cx="300" cy="300" r="253" stroke="#C08A4C" strokeWidth="5" />
          </g>
          <rect x="280" y="10" width="14" height="30" rx="3" fill="#C99A3A" />
          <rect x="306" y="10" width="14" height="30" rx="3" fill="#C99A3A" />
          <rect x="262" y="18" width="76" height="9" rx="4.5" fill="#F0CE7A" />
          <rect x="334" y="11" width="13" height="23" rx="4" fill="#C99A3A" />
          <g ref={needle} data-away="" className="hoop-needle">
            <path d="M0 0L47-79C50-85 58-81 55-74Z" fill="#DDE5E3" stroke="#6E7F7C" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M47.500-72L51.500-79" stroke="#6E7F7C" strokeWidth="2.200" strokeLinecap="round" />
          </g>
          <path ref={thread} className="hoop-thread" fill="none" strokeWidth="2.600" strokeLinecap="round" />
        </svg>
      </div>
      <p key={said}>{said}</p>
    </div>
  );
}
