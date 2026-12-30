/**
 * The embroidery on the log in pages, as lists of single stitches in a 600 x 600 hoop.
 * A shape is filled with rows of thread, a line is sewn in small steps, as on real cloth.
 */
const ROSE = '#C2255C', GOLD = '#E09F1F', TEAL = '#12806A', LIME = '#A9C62B', GREEN = '#2F6B32', SKY = '#7FB3C8', WOOD = '#B9783A', CREAM = '#FFFDF5', PLUM = '#73285F';

/** A path as points, one every `step`. */
function walk(d, step) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  const total = path.getTotalLength();
  const count = Math.max(1, Math.round(total / step));
  return Array.from({ length: count + 1 }, (_, i) => { const p = path.getPointAtLength((total * i) / count); return [p.x, p.y]; });
}

/** Sewn along a line. `gap` leaves cloth showing between the stitches. */
const line = (d, colour, { size = 7, gap = 0, w = 3 } = {}) => {
  const p = walk(d, size + gap);
  return p.slice(1).map(([x, y], i) => {
    const [a, b] = p[i];
    const k = size / (size + gap);
    return [a, b, a + (x - a) * k, b + (y - b) * k, colour, w];
  });
};

/** Filled with rows of thread lying at `angle` degrees. Long rows are broken like bricks, so none hangs loose. */
function fill(d, colour, { angle = 0, w = 3, long = 19 } = {}) {
  const turn = (angle * Math.PI) / 180, c = Math.cos(turn), s = Math.sin(turn);
  const edge = walk(d, 1.5).map(([x, y]) => [x * c + y * s, y * c - x * s]);
  const back = (x, y) => [x * c - y * s, x * s + y * c];
  const out = [];
  let row = 0;
  for (let y = Math.min(...edge.map(p => p[1])) + w / 2; y < Math.max(...edge.map(p => p[1])); y += w * 0.86, row++) {
    const cuts = edge.flatMap(([x0, y0], i) => {
      const [x1, y1] = edge[(i + 1) % edge.length];
      return (y0 <= y) === (y1 <= y) ? [] : [x0 + ((y - y0) / (y1 - y0)) * (x1 - x0)];
    }).sort((m, n) => m - n);
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      const [from, to] = [cuts[i], cuts[i + 1]];
      if (to - from < 1) continue;
      const stops = [from];
      if (to - from > long * 1.4) for (let x = from + long * (0.45 + (row % 3) * 0.3); x < to - 5; x += long) stops.push(x);
      stops.push(to);
      const sewn = stops.slice(1).map((x, k) => [...back(stops[k], y), ...back(x, y), colour, w]);
      out.push(...(row % 2 ? sewn.reverse().map(([a, b, x, z, ...more]) => [x, z, a, b, ...more]) : sewn));
    }
  }
  return out;
}

const leaf = (x, y, angle, size = 20, colour = LIME) => {
  const turn = (angle * Math.PI) / 180;
  const at = (u, v) => `${x + u * Math.cos(turn) - v * Math.sin(turn)} ${y + u * Math.sin(turn) + v * Math.cos(turn)}`;
  return fill(`M${at(0, 0)}Q${at(size * 0.45, -size * 0.42)} ${at(size, 0)}Q${at(size * 0.45, size * 0.42)} ${at(0, 0)}Z`, colour, { angle: angle + 62, w: 2.6 });
};
const dot = (x, y, r, colour) => fill(`M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`, colour, { angle: 30, w: 2.4 });
const flower = (x, y, r, colour, middle = GOLD) => [
  ...[0, 72, 144, 216, 288].flatMap(a => leaf(x + r * 0.2 * Math.cos((a * Math.PI) / 180), y + r * 0.2 * Math.sin((a * Math.PI) / 180), a - 18, r, colour)),
  ...dot(x, y, r * 0.24, middle)
];
const vine = (d) => line(d, GREEN, { size: 7, gap: 3.5, w: 2.8 });
const heart = (x, y, k, colour) => fill(`M${x} ${y + 12 * k}C${x - 22 * k} ${y - 2 * k} ${x - 13 * k} ${y - 17 * k} ${x} ${y - 6 * k}C${x + 13 * k} ${y - 17 * k} ${x + 22 * k} ${y - 2 * k} ${x} ${y + 12 * k}Z`, colour, { angle: -24, w: 2.8 });

const saree = (y, colour, border) => [
  ...fill(`M116 ${y}H204Q212 ${y} 212 ${y + 9}Q212 ${y + 18} 204 ${y + 18}H116Q108 ${y + 18} 108 ${y + 9}Q108 ${y} 116 ${y}Z`, colour),
  ...fill(`M182 ${y}H194V${y + 18}H182Z`, border, { angle: 90, w: 2.6 })
];
const inventory = () => [
  ...line('M96 262H224', WOOD, { size: 9, w: 4 }), ...line('M96 267H224', WOOD, { size: 9, w: 4 }),
  ...saree(239, TEAL, GOLD), ...saree(219, GOLD, ROSE), ...saree(199, ROSE, GOLD), ...saree(179, PLUM, GOLD)
];
const boutique = () => [
  ...line('M300 172V160C300 152 312 154 311 145C310 136 296 136 295 145', WOOD, { size: 5, w: 3.4 }), ...line('M262 190L300 171L338 190', WOOD, { size: 7, w: 4 }),
  ...fill('M274 184L258 192L243 224L262 233L270 217L271 250H329L330 217L338 233L357 224L342 192L326 184C320 201 280 201 274 184Z', TEAL, { angle: 0 }),
  ...line('M274 185C280 202 320 202 326 185', GOLD, { size: 5, w: 3.6 }), ...line('M245 225L261 233', GOLD, { size: 5, w: 3.6 }), ...line('M355 225L339 233', GOLD, { size: 5, w: 3.6 }),
  ...fill('M271 262H329C338 304 360 344 378 376C330 392 270 392 222 376C240 344 262 304 271 262Z', ROSE, { angle: 90, w: 3.2, long: 24 }),
  ...['M284 264C274 306 258 346 246 380', 'M295 264C290 308 282 350 278 385', 'M305 264C310 308 318 350 322 385', 'M316 264C326 306 342 346 354 380'].flatMap(d => line(d, '#8F1745', { size: 9, w: 2 })),
  ...[[262, 340], [300, 330], [338, 340], [281, 306], [319, 306], [300, 366]].flatMap(([x, y]) => dot(x, y, 3.6, GOLD)),
  ...fill('M222 376C270 392 330 392 378 376L384 392C332 410 268 410 216 392Z', GOLD, { angle: 90, w: 3 }), ...fill('M269 251H331V263H269Z', GOLD, { angle: 90, w: 2.8 })
];
const tryOn = () => [
  ...fill('M440 170C464 170 474 194 474 216C474 238 464 262 440 262C416 262 406 238 406 216C406 194 416 170 440 170Z', '#CFE4E6', { angle: 45, long: 26 }),
  ...line('M422 214L446 184', CREAM, { size: 8, w: 3 }), ...line('M430 232L462 194', CREAM, { size: 8, w: 3 }),
  ...line('M440 168C466 168 477 193 477 216C477 239 466 264 440 264C414 264 403 239 403 216C403 193 414 168 440 168Z', GOLD, { size: 5, w: 6 }),
  ...line('M440 267V286', WOOD, { size: 6, w: 5 }), ...line('M418 288H462', WOOD, { size: 6, w: 5 })
];
const pos = () => [
  ...fill('M420 332H484V412L474 403L463 412L452 403L441 412L430 403L420 412Z', CREAM, { angle: 0 }),
  ...line('M420 332H484V412L474 403L463 412L452 403L441 412L430 403L420 412Z', GREEN, { size: 5, w: 3 }),
  ...['M431 345H457', 'M431 353H457', 'M431 345H438C453 345 453 362 438 362H432L450 379'].flatMap(d => line(d, ROSE, { size: 5, w: 3 })), ...line('M431 390H472', '#9DB38F', { size: 6, gap: 2, w: 2.6 }),
  ...dot(474, 336, 15, LIME), ...line('M467 336L472 342L482 330', '#1C421D', { size: 4, w: 3 })
];
const logistics = () => [
  ...fill('M262 440L276 426H338L326 440Z', '#D9A05B', { angle: 0 }), ...fill('M326 440L338 426V482L326 496Z', '#9A622C', { angle: 90 }), ...fill('M262 440H326V496H262Z', '#C48A48', { angle: 0 }),
  ...fill('M288 440H300V496H288Z', ROSE, { angle: 0, w: 2.8 }), ...fill('M288 440L302 426H313L300 440Z', ROSE, { angle: 0, w: 2.8 }), ...leaf(298, 428, -145, 24, ROSE), ...leaf(302, 428, -38, 24, ROSE), ...dot(300, 427, 4, GOLD)
];
const crm = () => [
  ...fill('M112 326H182Q194 326 194 338V372Q194 384 182 384H142L124 400L126 384H112Q100 384 100 372V338Q100 326 112 326Z', LIME, { angle: 0 }),
  ...line('M112 326H182Q194 326 194 338V372Q194 384 182 384H142L124 400L126 384H112Q100 384 100 372V338Q100 326 112 326Z', GREEN, { size: 6, w: 2.6 }),
  ...heart(147, 356, 1.25, ROSE)
];

/** Each design is a list of steps: what is said while it is sewn, how long that takes, and its stitches. */
export const DESIGNS = {
  shop: () => [
    ['Every piece counted on its shelf', 1900, inventory()],
    [null, 450, [...vine('M224 214C234 206 238 202 246 206'), ...leaf(233, 206, -100, 17)]],
    ['Stitched to fit, measurements kept', 2600, boutique()],
    [null, 450, [...vine('M356 206C370 194 386 194 402 204'), ...leaf(378, 197, -70, 18)]],
    ['Tried on before it is bought', 1500, tryOn()],
    [null, 450, [...vine('M470 284C486 298 482 312 470 322'), ...leaf(481, 303, 10, 18)]],
    ['Billed at the counter in seconds', 1500, pos()],
    [null, 550, [...vine('M438 420C420 450 384 468 342 470'), ...leaf(414, 444, 60, 22), ...leaf(384, 460, -110, 20)]],
    ['Packed and sent to their door', 1500, logistics()],
    [null, 550, [...vine('M258 470C212 466 176 442 158 404'), ...leaf(214, 458, 110, 22), ...leaf(186, 438, -60, 20)]],
    ['And your customer comes back', 1300, crm()],
    [null, 450, [...vine('M128 322C116 308 116 292 128 276'), ...leaf(119, 300, 175, 18)]],
    [null, 1500, [...vine('M214 146C238 118 264 106 292 104'), ...vine('M386 146C362 118 336 106 308 104'), ...leaf(232, 130, -130, 22), ...leaf(252, 116, 60, 20), ...leaf(368, 130, -50, 22), ...leaf(348, 116, 120, 20), ...flower(300, 104, 20, ROSE), ...flower(208, 152, 13, GOLD, ROSE), ...flower(392, 152, 13, GOLD, ROSE)]]
  ],
  key: () => [
    ['It happens. We will send you a new one', 2600, [
      ...line('M300 178C338 178 362 204 362 236C362 268 338 294 300 294C262 294 238 268 238 236C238 204 262 178 300 178Z', GOLD, { size: 4.2, w: 21 }), ...line('M300 178C338 178 362 204 362 236C362 268 338 294 300 294C262 294 238 268 238 236C238 204 262 178 300 178Z', '#B97A10', { size: 6, gap: 2, w: 2.4 }),
      ...fill('M288 300H312V446H288Z', GOLD, { angle: 0, w: 3.2 }), ...fill('M312 392H350V408H336V418H312Z', GOLD, { angle: 90, w: 3.2 }), ...fill('M312 426H358V446H312Z', GOLD, { angle: 90, w: 3.2 }), ...fill('M280 296H320V308H280Z', '#B97A10', { angle: 90, w: 3 }),
      ...heart(300, 238, 1.7, ROSE)]],
    [null, 1500, [...vine('M276 420C222 410 180 366 172 300'), ...vine('M172 300C168 252 184 214 212 186'), ...vine('M376 210C410 236 430 276 428 322C426 362 408 392 380 412'), ...[[238, 402, 150], [206, 372, 10], [181, 334, 200], [170, 276, -30], [180, 232, 200], [404, 238, -80], [424, 284, 10], [426, 334, 160], [410, 378, 40]].flatMap(([x, y, a]) => leaf(x, y, a, 24)), ...flower(218, 180, 24, ROSE), ...flower(374, 418, 20, TEAL)]]
  ],
  letter: () => [
    ['Look in your inbox for our letter', 2800, [
      ...fill('M184 236H416V392H184Z', CREAM, { angle: 0, w: 3.4, long: 26 }), ...line('M184 236H416V392H184Z', GREEN, { size: 7, w: 3.4 }), ...line('M186 390L272 312', GREEN, { size: 7, w: 2.8 }), ...line('M414 390L328 312', GREEN, { size: 7, w: 2.8 }),
      ...fill('M184 236H416L300 334Z', '#DCE7C6', { angle: 0, w: 3.4, long: 24 }), ...line('M184 236L300 334L416 236', GREEN, { size: 7, w: 3.4 }), ...dot(300, 326, 27, ROSE), ...heart(300, 327, 1, CREAM)]],
    [null, 1400, [...vine('M206 414C250 440 350 440 394 414'), ...vine('M206 214C250 172 350 172 394 214'), ...[[232, 428, 130], [264, 434, -60], [336, 434, -120], [368, 428, 50], [230, 194, -130], [262, 180, 60], [338, 180, 120], [370, 194, -50]].flatMap(([x, y, a]) => leaf(x, y, a, 23)), ...flower(300, 180, 25, ROSE), ...flower(300, 436, 19, GOLD, ROSE)]]
  ],
  lock: () => [
    ['Choose one you will remember', 2600, [
      ...line('M250 288V236C250 204 272 184 300 184C328 184 350 204 350 236V288', '#8FA3A0', { size: 4.2, w: 19 }), ...line('M250 288V236C250 204 272 184 300 184C328 184 350 204 350 236V288', CREAM, { size: 7, gap: 3, w: 2.2 }),
      ...fill('M226 284H374Q386 284 386 296V400Q386 412 374 412H226Q214 412 214 400V296Q214 284 226 284Z', TEAL, { angle: 0, w: 3.4, long: 24 }), ...line('M228 294H372Q376 294 376 300V396Q376 402 370 402H230Q224 402 224 396V300Q224 294 230 294', GOLD, { size: 7, gap: 2.5, w: 3 }),
      ...dot(300, 336, 15, GOLD), ...fill('M293 344H307L312 376H288Z', GOLD, { angle: 0, w: 3 })]],
    [null, 1400, [...vine('M196 392C160 350 160 280 196 236'), ...vine('M404 392C440 350 440 280 404 236'), ...[[180, 368, 200], [168, 330, -20], [170, 290, 200], [184, 254, -50], [420, 368, -20], [432, 330, 200], [430, 290, -20], [416, 254, 230]].flatMap(([x, y, a]) => leaf(x, y, a, 23)), ...flower(200, 228, 21, ROSE), ...flower(400, 228, 21, ROSE), ...flower(300, 446, 20, GOLD, ROSE), ...leaf(278, 446, 175, 24), ...leaf(322, 446, 5, 24)]]
  ]
};

/** Flowers for the corner of the form's card, in a square of 300. */
export const corner = () => [
  ...vine('M20 34C70 30 118 40 158 66'), ...vine('M158 66C206 98 240 146 250 200'), ...vine('M250 200C256 228 256 252 250 276'),
  ...[[46, 32, -70, 24], [78, 34, 62, 24], [112, 43, -48, 26], [214, 113, 128, 26], [234, 148, -8, 26], [247, 186, 168, 25], [254, 218, 12, 25], [254, 246, 165, 23], [251, 272, 82, 22]].flatMap(([x, y, a, n]) => leaf(x, y, a, n)),
  ...flower(172, 74, 40, ROSE), ...flower(228, 62, 25, GOLD, ROSE), ...flower(124, 78, 19, TEAL), ...dot(22, 34, 6, ROSE), ...dot(262, 104, 6, GOLD), ...dot(188, 26, 6, TEAL)
];
