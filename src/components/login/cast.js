import { C, mix, tone } from './brush';

/** The people and things in the film. A person is 160 tall and stands on 0,0; a dress hangs down from it. */

/** Light and dark bands across a skirt: this is what makes cloth look folded. */
function folds(b, w, colour, n, move = 0) {
  const g = b.ctx.createLinearGradient(-w, 0, w, 0);
  for (let i = 0; i <= n * 2; i++) g.addColorStop(i / (n * 2), tone(colour, (i % 2 ? 0.16 : -0.34) + Math.sin(i * 1.9 + move) * 0.09 - Math.abs(i / n - 1) * 0.12));
  return g;
}

/** The lehenga the story is about. `sway`: the hem moves to one side, `wide`: it opens. */
export function dress(b, { shown = 1, sway = 0, wide = 0, move = 0 } = {}) {
  const [l, r] = [-37 - wide + sway, 37 + wide + sway];
  b.within(-70, -6, 140, 6 + 128 * shown, () => {
    const { ctx } = b;
    const skirt = () => { ctx.beginPath(); ctx.moveTo(-11, 47); ctx.bezierCurveTo(-15, 70, l + 8, 90, l, 117); ctx.quadraticCurveTo(sway, 127, r, 117); ctx.bezierCurveTo(r - 8, 90, 15, 70, 11, 47); ctx.closePath(); };
    skirt(); ctx.fillStyle = folds(b, 38 + wide, C.rose, 7, move); ctx.fill();
    ctx.save(); skirt(); ctx.clip();
    ctx.fillStyle = b.along(0, 47, 0, 125, 'rgb(30 0 10 / .35)', 'rgb(30 0 10 / 0)', 'rgb(30 0 10 / 0)', 'rgb(30 0 10 / .22)'); ctx.fillRect(-80, 40, 160, 90);
    // Woven gold flowers, smaller towards the waist, and the border
    for (let row = 0; row < 4; row++) { const y = 62 + row * 12; const half = 11 + row * 6.200; for (let i = -row - 1; i <= row + 1; i++) { const x = (i / (row + 1.4)) * half + sway * (row / 4); b.dot(x, y + Math.abs(i) * -0.5, 0.9 + row * 0.18, '#E8C063'); } }
    const edge = (y, h, c) => { ctx.strokeStyle = c; ctx.lineWidth = h; ctx.beginPath(); ctx.moveTo(l - 6, y); ctx.quadraticCurveTo(sway, y + 10, r + 6, y); ctx.stroke(); };
    edge(111.500, 11, b.along(l, 0, r, 0, '#8F5E12', '#EBC25C', '#A87217', '#F0CE74', '#A06A14', '#E3B34A', '#875710')); edge(104.500, 1, '#F6DE98'); edge(111.500, 1.200, 'rgb(110 20 45 / .75)'); edge(118, 1, '#7C4E0E');
    ctx.restore();
    // The blouse
    b.fill('M-13 1C-9 9 9 9 13 1L19 4L15.500 22L11 30L11.500 47L-11.500 47L-11 30L-15.500 22L-19 4Z', b.along(-18, 0, 18, 0, tone(C.teal, 0.12), C.teal, tone(C.teal, -0.4)));
    b.fill('M-13 1L-19 4L-24.500 20Q-20 24-15 21.500L-12 8Z', b.along(-24, 0, -12, 0, tone(C.teal, 0.2), tone(C.teal, -0.15))); b.fill('M13 1L19 4L24.500 20Q20 24 15 21.500L12 8Z', b.along(12, 0, 24, 0, tone(C.teal, -0.1), tone(C.teal, -0.45)));
    b.line('M-13 1C-9 9.500 9 9.500 13 1', '#E8C063', 1.700); b.line('M-24 19.500Q-20 23.500-15.300 21M24 19.500Q20 23.500 15.300 21', '#E8C063', 1.800);
    b.line('M-10 24Q0 29 10 24M-9 32Q0 35 9 32', 'rgb(0 0 0 / .16)', 1); b.line('M0 8L0 43', '#E8C063', 0.700);
    b.fill('M-11.700 42.500Q0 46 11.700 42.500L11.900 48.500Q0 52-11.900 48.500Z', b.along(-12, 0, 12, 0, '#9B6815', '#F0CE74', '#9B6815'));
  });
}
export const hanger = (b) => { b.line('M0-12Q5-12.500 5-8Q5-4.500 0-4L0-1.500', '#D9DEDA', 1.500); b.fill('M-1-2L1-2Q12 0 17 5Q15 7 12 5.500Q0 1-12 5.500Q-15 7-17 5Q-12 0-1-2Z', b.along(0, -2, 0, 6, '#C08A52', C.woodDark)); };

/** Where the elbow or the knee is, for an upper and a lower part of these lengths. */
function joint(x0, y0, x1, y1, a, c, side) {
  const [dx, dy] = [x1 - x0, y1 - y0]; const d = Math.min(Math.hypot(dx, dy), a + c - 0.01) || 1;
  const along = (a * a - c * c + d * d) / (2 * d); const off = Math.sqrt(Math.max(0, a * a - along * along)) * side; const full = Math.hypot(dx, dy) || 1;
  return [x0 + (dx / full) * along - (dy / full) * off, y0 + (dy / full) * along + (dx / full) * off];
}

const HAIR = {
  long: (b, dark) => { b.fill('M-10.500-139C-13-153-7-162 1-162C9-162 13-153 10.500-139C10-146 6-151-1-153C-5-150-10-147-10.500-139Z', dark); b.line('M-8-152Q-2-160 6-157', 'rgb(255 220 190 / .22)', 1.200); },
  bun: (b, dark) => { b.fill('M-10.500-140C-12-153-7-161 0-161C8-161 12-153 10.500-140C10-147 6-152 0-153C-6-152-10-147-10.500-140Z', dark); b.line('M-7-153Q0-159 7-154', 'rgb(255 220 190 / .2)', 1.200); },
  short: (b, dark) => { b.fill('M-10.800-141C-13.500-153-8-162.500 1-162C10-162 13-152 10.800-141L9.500-147C6-150 1-149-4-152C-6-150-9-149-9.500-147Z', dark); b.line('M-6-156Q0-160.500 6-157', 'rgb(255 220 190 / .2)', 1.200); }
};

function head(b, { hair, skin, look, blink, beard, glasses, woman, smile }) {
  const f = look * 3.200; const dark = b.along(-10, -160, 10, -140, tone(C.hair, 0.16), C.hair, '#0C0706');
  b.dot(-9.800 + f * 0.2, -140, 1.900, tone(skin, -0.12), 3); b.dot(9.800 + f * 0.2, -140, 1.900, tone(skin, -0.3), 3);
  b.fill('M-9.600-146C-10.200-138-8.500-131-4.500-127.500Q0-124.500 4.500-127.500C8.500-131 10.200-138 9.600-146C9-158-9-158-9.600-146Z', b.along(-10, 0, 10, 0, tone(skin, 0.14), skin, tone(skin, -0.26)));
  if (beard) b.fill('M-9.700-141C-9.500-133-7-127.500-3.500-125.700Q0-124 3.500-125.700C7-127.500 9.500-133 9.700-141C7-135 5-133.700 0-133.700C-5-133.700-7-135-9.700-141Z', 'rgb(28 18 14 / .82)');
  b.at(f, 0, () => {
    b.line('M-6.800-144.600Q-4.500-146-2.300-144.900M2.300-144.900Q4.500-146 6.800-144.600', '#231712', woman ? 0.800 : 1.200);
    if (blink) b.line('M-6.500-141Q-4.500-139.800-2.500-141M2.500-141Q4.500-139.800 6.500-141', '#231712', 0.900);
    else {
      b.dot(-4.500, -141, 2.200, '#FBF6EE', 1.350); b.dot(4.500, -141, 2.200, '#F1E9DD', 1.350);
      b.dot(-4.500 + look * 0.7, -141, 1.150, '#2A170E'); b.dot(4.500 + look * 0.7, -141, 1.150, '#2A170E'); b.dot(-4.200 + look * 0.7, -141.500, 0.350, '#fff'); b.dot(4.800 + look * 0.7, -141.500, 0.350, '#fff');
      b.line('M-6.800-141.300Q-4.500-143-2.300-141.300M2.300-141.300Q4.500-143 6.800-141.300', '#1B100B', woman ? 0.900 : 0.600);
    }
    b.line('M0.400-141Q1.900-137.500 1-136.400Q-0.200-135.900-1.200-136.500', tone(skin, -0.38), 0.700);
    if (smile > 0.5) { b.fill('M-3.600-132.600Q0-131.800 3.600-132.600Q0-127.900-3.600-132.600Z', '#7C2B2B'); b.fill('M-2.700-132.300Q0-131.700 2.700-132.300Q0-130.900-2.700-132.300Z', '#FFF9F0'); }
    else b.fill('M-3.300-132.500Q-1-132.500 0-132.100Q1-132.500 3.300-132.500Q0-129.500-3.300-132.500Z', woman ? '#A63A3F' : tone(skin, -0.34));
    if (woman) b.dot(0, -146.800, 0.800, '#A3123B');
    if (glasses) { b.line('M-7.600-141A3.100 3 0 1 0-1.400-141A3.100 3 0 1 0-7.600-141M1.400-141A3.100 3 0 1 0 7.600-141A3.100 3 0 1 0 1.400-141M-1.400-141.400Q0-142.300 1.400-141.400', '#20201F', 0.700); }
  });
  if (woman) { b.dot(-9.800, -135.500, 1.200, '#E8C063'); b.dot(9.800, -135.500, 1.200, '#C99432'); }
  HAIR[hair](b, dark);
}

/**
 * look: which way the eyes go (-1..1). hands: [left x, y, right x, y]. step: a walk going on, in radians; 0 is standing.
 * front: what is held, drawn between the body and the arms.
 */
export function person(b, { hair = 'short', skin = C.skin, wear = C.gold, legs = '#3B3A44', woman = false, long = false, inDress = false, look = 0, hands = [-20, -71, 20, -71], step = 0, sway = 0, wide = 0, glasses = false, beard = false, tape = false, blink = false, smile = 0, front, lean = 0 }) {
  const { eyes = 0, life = 0, clock = 0 } = b;
  // Everybody looks over when the email is typed, and nobody looks while a password is
  if (eyes === 1) look = 1;
  if (eyes === 2 || (clock + (skin === C.skin ? 1.3 : 0) + wear.charCodeAt(2) * 0.07) % 3.900 < 0.13) blink = true;
  const breath = Math.sin((clock + life) * 1.8) * 0.35;
  b.glow(0, 0, 34, '18 10 4', 0.5, 6);
  const foot = (phase) => (step ? [Math.sin(step + phase) * (inDress ? 6 : 15), -Math.max(0, Math.cos(step + phase)) * (inDress ? 3 : 6)] : [phase ? 5.5 : -5.5, 0]);
  const leg = (phase, dark) => {
    const [fx, fy] = foot(phase); const [hx, hy] = [phase ? 4.5 : -4.5, -82]; const way = step ? Math.sign(Math.cos(0)) : 0;
    const [kx, ky] = joint(hx, hy, fx, fy - 6, 40, 40, step ? -b.facing * way : 0);
    const cloth = tone(legs, dark); b.limb(hx, hy, 7, kx, ky, 5.2, cloth); b.limb(kx, ky, 5.2, fx, fy - 6, 3.8, cloth);
    b.at(fx, fy, () => b.fill('M-4-6L4-6L5-3Q10-2.500 10 0L-5 0Q-5.500-3-4-6Z', b.along(0, -6, 0, 0, '#4A3527', '#17100B')), { sx: step ? b.facing : phase ? 1 : -1, sy: 1 });
  };
  leg(Math.PI, -0.34); leg(0, -0.08);
  b.at(0, breath, () => {
    if (hair === 'long') b.fill('M-10-148C-15-136-16-118-13.500-103Q-6-99 0-103Q7-99 13-104C16-120 14-137 10-148Z', b.along(-14, 0, 14, 0, tone(C.hair, 0.12), C.hair, '#0C0706'));
    if (hair === 'bun') { b.dot(5, -157, 6, C.hair); b.line('M1-159Q5-163 9-158', 'rgb(255 220 190 / .2)', 1); }
    b.fill('M-4-131L4-131L5-122Q0-118-5-122Z', b.along(0, -132, 0, -120, tone(skin, -0.42), tone(skin, -0.12)));
    if (inDress) { b.fill('M-10-125Q0-127 10-125L9-118Q0-112-9-118Z', skin); b.at(0, -125.500, () => dress(b, { sway, wide, move: step })); b.line('M-6-122Q0-114 6-122', '#E8C063', 1.100); }
    else {
      const cloth = b.along(-18, 0, 18, 0, tone(wear, 0.16), wear, tone(wear, -0.36));
      b.fill(long ? 'M-6-124Q0-119 6-124L15.500-120.500Q18-119 17.500-112L13.500-100L12.500-86L19-36Q0-31-19-36L-12.500-86L-13.500-100L-17.500-112Q-18-119-15.500-120.500Z' : woman ? 'M-6-124Q0-117 6-124L15-120.500Q17.500-119 17-112L12.500-98L12-90L14.500-76Q0-73-14.500-76L-12-90L-12.500-98L-17-112Q-17.500-119-15-120.500Z' : 'M-6-124Q0-120 6-124L17-120.500Q19.500-119 19-111L15.500-96L15-76Q0-73-15-76L-15.500-96L-19-111Q-19.500-119-17-120.500Z', cloth);
      if (long) { b.line('M-7-88Q-9-60-11-36M2-86Q3-60 3-34M9-88Q11-60 13-37', 'rgb(0 0 0 / .1)', 1.500); b.line('M-19-37Q0-32 19-37', '#D7B25C', 1.600); b.line('M-6-124Q0-116 6-124', '#D7B25C', 1.300); }
      else if (!woman) { b.fill('M-6-124.500L0-119L-4.500-115.500ZM6-124.500L0-119L4.500-115.500Z', tone(wear, 0.22)); b.line('M0-118L0-76', 'rgb(0 0 0 / .22)', 0.800); for (const y of [-111, -102, -93, -84]) b.dot(0.900, y, 0.700, 'rgb(255 255 255 / .6)'); b.fill('M6-108L13-108L12.500-99.500Q9.500-98 6.500-99.500Z', 'rgb(0 0 0 / .1)'); }
      b.line('M-11-101Q-6-97-9-88M12-100Q7-95 10-86M-6-79Q0-83 6-79', 'rgb(0 0 0 / .13)', 1.100);
    }
    b.fill('M-7-124Q0-118.500 7-124L7.500-121Q0-114.500-7.500-121Z', 'rgb(20 8 2 / .16)');
    b.at(0, 0, () => head(b, { hair, skin, look, blink, beard, glasses, woman, smile }), { turn: lean });
    if (tape) { b.line('M-7-123Q-11-108-8.500-90M7-123Q11-106 9.500-84', '#E9C53D', 2.600); b.line('M-8.800-112L-7-112M-9.300-104L-7.500-104M-9-96L-7.300-96M9-112L10.800-112M9.600-104L11.200-104M9.800-96L11.300-96', '#5B4410', 0.500); }
    front?.();
    const arm = (sx, side, hx, hy, dark) => {
      const [x0, y0] = [sx, -117]; const [one, two] = [joint(x0, y0, hx, hy, 24, 23, 1), joint(x0, y0, hx, hy, 24, 23, -1)];
      const [ex, ey] = one[1] - side * one[0] * 0.3 > two[1] - side * two[0] * 0.3 ? one : two; // the elbow hangs down, and a little outwards
      const sleeve = inDress ? C.teal : wear; const flesh = b.along(ex - 4, ey, ex + 4, ey, tone(skin, 0.08 + dark), tone(skin, -0.22 + dark));
      b.limb(x0, y0, 4.8, ex, ey, 3.6, flesh); b.limb(ex, ey, 3.6, hx, hy, 2.500, flesh);
      const [mx, my] = [mix(x0, ex, 0.78), mix(y0, ey, 0.78)]; b.limb(x0, y0, 5.900, mx, my, 5, b.along(x0 - 5, 0, x0 + 6, 0, tone(sleeve, 0.12 + dark), tone(sleeve, -0.25 + dark)));
      if (long || inDress) b.way([mx - 4.500, my + 0.5, mx + 4.500, my - 0.5], '#D7B25C', 1.200);
      const a = Math.atan2(hy - ey, hx - ex); b.at(hx, hy, () => { b.fill('M-2-2.600Q3-3.600 6.500-1.600Q7.500 0 6 1.600Q2 3.400-2 2.500Z', tone(skin, 0.02 + dark)); b.line('M1-2.500Q3-4.800 5-4.200', tone(skin, -0.08 + dark), 1.500); }, { turn: a });
      if (woman) b.at(mix(ex, hx, 0.9), mix(ey, hy, 0.9), () => b.line('M0-2.900L0 2.900M1.500-2.900L1.500 2.900', '#E8C063', 0.900), { turn: a });
    };
    arm(14, -1, hands[2], hands[3], -0.12); arm(-14, 1, hands[0], hands[1], 0);
  });
}

/** A roll of cloth seen from the side; `left` is how much is still on it. */
export function roll(b, colour = C.rose, left = 1) {
  const r = 3 + 6 * Math.sqrt(left);
  b.box(-25, -r, 50, 2 * r, b.along(0, -r, 0, r, tone(colour, -0.1), tone(colour, 0.26), colour, tone(colour, -0.5)), 2);
  b.box(17, -r, 4, 2 * r, b.along(0, -r, 0, r, '#B98225', '#F3D584', '#8A5B12'));
  b.dot(25, 0, 2.600, tone(colour, -0.25), r); b.dot(25, 0, 1.300, '#C9A06B', 2.600);
}

export function parcel(b, { lid = 1, bow = 1 } = {}) {
  b.glow(0, 0, 30, '18 10 4', 0.4, 4);
  b.box(-22, -30, 44, 30, b.along(-22, 0, 22, 0, '#D3A169', '#BE8649', '#9A6632'), 1); b.box(-22, -30, 44, 5, 'rgb(60 30 5 / .22)');
  if (lid > 0) b.at(22, -30, () => b.box(-46, -6, 48, 8, b.along(0, -6, 0, 2, '#E2B881', '#B98245'), 1), { turn: (1 - lid) * 1.9 });
  if (bow > 0) {
    const silk = (y) => b.along(-4, y, 4, y, '#7E1236', '#D94474', '#8E163E');
    b.box(-3.500, -36, 7, 36, silk(0));
    b.at(0, -36, () => { b.fill('M0 0C-6-11-17-11-16-3C-15 3-5 2 0 0C6-11 17-11 16-3C15 3 5 2 0 0Z', b.along(-16, 0, 16, 0, '#8E163E', '#DB4877', '#A31B49', '#DB4877', '#7E1236')); b.dot(0, -1, 3, '#B3204F', 2.500); }, { sx: bow });
  }
}

export const star = (b, x, y, size, fill = C.gold) => b.at(x, y, () => b.fill('M0-10L2.900-3.500L10-3L4.600 1.600L6.300 8.500L0 4.700L-6.300 8.500L-4.600 1.600L-10-3L-2.900-3.500Z', fill), { sx: size });
/** Only for the wishlist: on a dress, never between people. */
export const wish = (b, x, y, size, full) => b.at(x, y, () => { b.dot(0, 0, 13, '#fff'); const d = 'M0 7.500C-11-0.500-8-8-3.500-7.500Q-1-7.300 0-4.500Q1-7.300 3.500-7.500C8-8 11-0.500 0 7.500Z'; b.line(d, C.rose, 1.700); if (full) b.at(0, 0, () => b.fill(d, C.rose), { sx: full }); }, { sx: size });
export const tick = (b, x, y, size) => b.at(x, y, () => { b.dot(0, 0, 11, '#3F9A3A'); b.line('M-5 0L-1.500 4L5.500-4', '#fff', 2.600); }, { sx: size });

export function doorKey(b) {
  const brass = b.along(0, -6, 0, 6, '#F6DC92', '#CF9A34', '#7E530F');
  b.box(-4, -4, 62, 8, brass, 3); b.box(6, 3, 7, 11, '#B07F22', 1); b.box(18, 3, 7, 9, '#C08C2B', 1); b.box(52, -6, 5, 12, '#E3B95A', 2);
  b.ctx.lineWidth = 9; b.ctx.strokeStyle = b.along(58, -20, 92, 20, '#F9E4A5', '#C99430', '#7E530F'); b.ctx.beginPath(); b.ctx.arc(76, 0, 17, 0, 7); b.ctx.stroke();
}

export function scooter(b, { spin = 0, shake = 0 }) {
  b.glow(4, 0, 84, '10 8 4', 0.55, 7);
  const wheel = (x) => { b.dot(x, -13, 13, '#17140F'); b.dot(x, -13, 8.500, b.along(x - 8, -21, x + 8, -5, '#EDF1EE', '#7F8A86')); b.dot(x, -13, 7, '#59625E'); b.at(x, -13, () => { for (let i = 0; i < 5; i++) b.at(0, 0, () => b.box(-1, -7, 2, 7, '#C9D2CE'), { turn: i * 1.2566 }); b.dot(0, 0, 2.200, '#E9EEEB'); }, { turn: spin }); };
  b.at(0, shake, () => {
    const paint = b.along(0, -66, 0, -14, '#4FB59C', '#187A67', '#0B4639');
    b.at(18, -44, () => { b.at(0, 82, () => { // the rider, sitting
      const jean = '#2F3D55'; b.limb(0, -82, 8, -24, -74, 6.5, tone(jean, -0.25)); b.limb(-24, -74, 6.5, -28, -50, 4.5, tone(jean, -0.25)); b.limb(0, -82, 8.5, -22, -76, 7, jean); b.limb(-22, -76, 7, -24, -50, 4.8, jean);
      b.fill('M-20-51L-30-51Q-36-47-35-44L-19-44Z', '#1B1512');
      b.at(-2, -4, () => { b.fill('M-9-124Q0-120 7-124L15-119Q17-108 14-94L13-74Q0-71-10-75L-12-96L-15-112Q-15-120-9-124Z', b.along(-16, 0, 16, 0, '#C2E860', '#8FBF23', '#567A0E')); b.line('M-10-100Q-4-96-7-86M9-98Q4-92 8-82', 'rgb(0 0 0 / .16)', 1.200);
        b.box(-4, -131, 8, 10, tone(C.skinDark, -0.2), 2); b.at(-1, 0, () => head(b, { hair: 'short', skin: C.skinDark, look: b.eyes === 1 ? 1 : -1, blink: b.eyes === 2, beard: true, smile: 1 }));
        b.fill('M-12.500-143C-14-157-8-165 1-165C11-165 15-156 13-140L8-141Q9-148 5-149L-11-147Z', b.along(-12, -165, 12, -140, '#FFD977', '#E09B1D', '#8E5B08')); b.line('M-14-146L-2-148.500', '#8E5B08', 2.500);
        const [ex, ey] = joint(-8, -116, -47, -103, 24, 23, 1); b.limb(-8, -116, 6, ex, ey, 4.500, '#8FBF23'); b.limb(ex, ey, 4, -47, -103, 2.800, C.skinDark); b.dot(-48, -103, 3.500, C.skinDark); });
    }); });
    b.fill('M-46-22L-41-60Q-40-70-34-69Q-29-68-30-60L-26-32Q-22-23-12-23L4-23Q6-46 24-50L58-50Q70-40 64-17L-8-15Q-34-14-46-22Z', paint);
    b.fill('M8-26Q12-44 28-46L56-46Q63-38 60-30Q34-34 8-26Z', 'rgb(255 255 255 / .22)'); b.line('M-40-58L-44-24', 'rgb(255 255 255 / .35)', 1.500);
    b.box(2, -58, 42, 9, b.along(0, -58, 0, -49, '#4A3A2E', '#15100C'), 4); b.box(42, -56, 44, 3.500, '#2B2622', 1); b.line('M50-53L52-40M80-53L64-42', '#4C5551', 2);
    b.way([-35, -68, -31, -84], '#8B9692', 3.500); b.way([-40, -85, -27, -82], '#1B1512', 4.500); b.dot(-24, -93, 4, '#C9D2CE', 5); b.way([-29, -83, -25, -90], '#8B9692', 1.200);
    b.dot(-41, -62, 5, '#FFF3C4', 5.500); b.glow(-46, -61, 24, '255 240 180', 0.5);
  });
  wheel(-46); wheel(52);
}
