import { brush, C, clamp, during, ease, keys, mix, pop, settle, tone } from './brush';
import { doorKey, dress, hanger, parcel, person, roll, scooter, star, tick, wish } from './cast';
import { H, W } from './rooms';

/**
 * The film on the log in pages. A shop is open like a doll's house; one dress goes through every room, from the shelf to the
 * customer who comes back, and then the whole shop is seen at once. Evening falls, the shutters close, and it begins again.
 * On the forgot password pages the shutters stay down, with a lock on them.
 *
 * Every frame depends only on the scene, the time, and what was on screen when the scene began. Nothing is kept.
 */
const ROOMS = [[0, 0, 1.2], [340, 0, 4], [340, 220, 8], [0, 220, 11.8], [0, 440, 15.4], [340, 440, 17.9]]; // x, y, when its light goes on
const LAST = 23.4; // the whole shop is in view
const END = 28;
const WORDS = [[0, 'Good morning, shop'], [2, 'Every piece counted on its shelf'], [4.9, 'Stitched to fit, measurements kept'], [8.7, 'Tried on, and kept on the wishlist'], [12.4, 'Billed in seconds'], [16, 'Packed and on its way'], [18.6, 'And your customer comes back'], [21.9, 'One login for your whole shop']];

const view = (x, y, w) => [x + w / 2, y + w * 7 / 22, w]; // the box is always 11 to 7
const room = (i, near = 0) => view(ROOMS[i][0] + near, ROOMS[i][1] + near * 0.8, W - near * 2);
const WIDE = view(-265, -92, 1200);
const SHOTS = [[0, WIDE], [0.7, WIDE], [2.1, room(0)], [4.1, room(0, 7)], [5.3, room(1)], [7.9, room(1, 7)], [8.9, room(2)], [11.7, room(2, 7)], [12.7, room(3)], [15.5, room(3, 5)], [16.5, room(4)], [17.7, room(4)], [18.8, room(5)], [21.5, room(5, 7)], [LAST, WIDE], [END, WIDE]];

/** Between two views: sizes change by the same factor per moment, so a move in or out feels even. */
const between = (a, b, p) => [mix(a[0], b[0], p), mix(a[1], b[1], p), a[2] * (b[2] / a[2]) ** p];
function shot(t) {
  const i = Math.max(1, SHOTS.findIndex(s => t < s[0]));
  const [a, z] = [SHOTS[i - 1], SHOTS[i]]; const p = (t - a[0]) / (z[0] - a[0]);
  return between(a[1], z[1], Math.abs(z[1][2] - a[1][2]) < 20 && z[0] - a[0] > 1.5 ? clamp(p) : ease(t, a[0], z[0])); // slow and even inside a room
}

const LOCK = [505, 548];
const CLOSED = view(350, 443, 310);
/** Each scene: when it starts again (none: it stays, and only small things move), its words, and what is on screen. */
export const SCENES = {
  shop: {
    end: END, words: (t) => WORDS.findLast(w => t >= w[0])[1],
    look: (t) => ({ view: shot(t), day: t, night: 1 - during(t, 0, END, 1.8), shut: ROOMS.map((_, i) => 1 - during(t, 0.1 + i * 0.08, END - 0.5 + i * 0.08, 0.9)), lit: ROOMS.map(r => ease(t, r[2], r[2] + 0.7)) })
  },
  key: { words: () => 'It happens. We will send you a new one', look: (t) => ({ view: CLOSED, night: 1, shut: 1, lit: 1, lock: { turn: (settle(t, 1.5) + settle(t, 2.2) + settle(t % 6, 4.6)) * 0.16 } }) },
  letter: { words: () => 'Look in your inbox for our letter', look: (t) => ({ view: CLOSED, night: 1, shut: 1, lit: 1, lock: {}, letter: t }) },
  lock: { words: () => 'Choose one you will remember', look: (t) => ({ view: CLOSED, night: 1, shut: 1, lit: 1, lock: { key: t, open: pop(t, 2) } }) }
};

/** What to show, starting softly from what was there before (`from`: an earlier answer of this function). */
export function lookAt(scene, t, from) {
  const { look, end } = SCENES[scene];
  const now = look(end ? t % end : t);
  if (typeof now.shut === 'number') { now.shut = ROOMS.map(() => now.shut); now.lit = ROOMS.map(() => now.lit); }
  now.day ??= from?.day ?? LAST;
  if (!from || t > 1.4) return now;
  now.view = between(from.view, now.view, ease(t, 0, 1.3));
  now.night = mix(from.night, now.night, ease(t, 0, 1.3));
  now.shut = now.shut.map((s, i) => mix(from.shut[i], s, ease(t, i * 0.06, 0.7 + i * 0.06)));
  return now;
}

/* ---------- the people at work: b stands in the corner of the room, t is the time in the film ---------- */

const [CARRY, PUT] = [[3.5, 5.3], 5.65];
const carrierX = (t) => keys(t, [[CARRY[0], 104], [CARRY[1], 384]]);
const ROLL = [160, 63];
const sewn = (t) => ease(t, 5.9, 7.3);

function keeper(b, t) { // counts the roll, takes it and carries it to the tailor
  if (t > 8.6 || t < 2) { // later he is back at his shelf
    const again = during(b.clock % 7, 3, 5);
    b.at(104, 200, () => person(b, { wear: '#3C6E47', look: 1, glasses: true, hands: [-20, -71, mix(20, 42, again), mix(-71, -118, again)] }));
    return;
  }
  const x = carrierX(t); const walking = t > CARRY[0] + 0.15 && t < CARRY[1] - 0.1;
  const scan = during(t, 2, 3); const reach = during(t, 2.9, 3.6, 0.35); const held = ease(t, 3.2, 3.5); const put = ease(t, 5.3, PUT); const free = ease(t, PUT, PUT + 0.4);
  const at = [mix(mix(ROLL[0] - 104, 24, held), 42, put), mix(mix(ROLL[1] - 200, -92, held), -74, put)];
  let hands = [-20, -71, mix(20, 40, scan), mix(-71, -118, scan)];
  const carry = Math.max(reach, held) * (1 - free);
  hands = [mix(hands[0], at[0] - 14, carry), mix(hands[1], at[1] + 2, carry), mix(hands[2], at[0] + 8, carry), mix(hands[3], at[1] + 3, carry)];
  b.facing = 1;
  const show = () => { if (t > 3.15 && t < PUT) b.at(at[0], at[1], () => roll(b), { turn: 0.04 }); };
  b.at(x, 200 - (walking ? Math.abs(Math.sin(t * 7.5)) * 1.6 : 0), () => {
    if (scan > 0.6) { b.ctx.globalAlpha = 0.28 + 0.12 * Math.sin(t * 25); b.fill('M46-120L74-152L74-126Z', '#C7F25A'); b.ctx.globalAlpha = 1; }
    person(b, { wear: '#3C6E47', look: t > PUT ? 0.8 : 1, glasses: true, step: walking ? t * 7.5 : 0, hands, front: carry > 0.3 ? show : undefined, smile: t > PUT ? 1 : 0 });
    if (scan > 0.3) b.at(hands[2] + 4, hands[3] - 3, () => b.box(-3, -6, 7, 12, '#20201F', 1.5), { turn: 0.3 });
  });
}

function tailor(b, t) {
  const busy = (t > 5.8 && t < 7.4) || (t > 9 && b.clock % 6 > 2);
  const work = busy ? Math.sin(b.clock * 26) : 0;
  b.at(112, 200, () => person(b, { hair: 'bun', woman: true, skin: C.skinDark, wear: C.plum, tape: true, look: t < 5.6 ? -0.9 : 0.8, lean: busy ? 0.05 : 0, hands: [8 + work * 0.7, -70, 36 + work, -72], smile: t < 5.8 || (t > 7.4 && t < 9) ? 1 : 0 }));
  return busy;
}
function machine(b, busy) {
  b.way([141.500, 118, 141.500, 126 + (busy ? Math.sin(b.clock * 40) * 2.500 : 0)], '#E3E8E5', 1.200);
  b.at(203, 109, () => { b.dot(0, 0, 9, '#0C0F0E'); b.dot(0, 0, 7, b.along(-7, -7, 7, 7, '#DDE4E1', '#6B7572')); b.dot(0, 0, 4.500, '#1A1F1D'); b.box(-0.8, -8, 1.600, 8, '#DDE4E1'); }, { turn: busy ? b.clock * 15 : 0 });
}

const RAIL = [[594, 24], [646, 24], [646, 244], [188, 244]];
const STOP = 52 + 220 + 122; // where the customer stands
const slid = (t) => keys(t, [[7.5, 0], [9.3, STOP], [11.5, STOP], [12.9, STOP + 336]]);
function onRail(s) {
  for (let i = 1; i < RAIL.length; i++) {
    const [[ax, ay], [bx, by]] = [RAIL[i - 1], RAIL[i]]; const long = Math.abs(bx - ax) + Math.abs(by - ay);
    if (s <= long || i === RAIL.length - 1) { const p = clamp(s / long); return [mix(ax, bx, p), mix(ay, by, p)]; }
    s -= long;
  }
}
const holds = (t) => during(t, 9.35, 11.5, 0.45); // she takes the dress from the rail and holds it before her
const plain = { hair: 'long', woman: true, long: true, wear: '#EADFC6', legs: C.teal };

function customer(b, t) {
  if (t > 17.5 || t < 2) { // she has gone home, or is not here yet: a stand with the next dress
    b.at(196, 200, () => { b.glow(0, 0, 40, '18 10 4', 0.5, 6); b.box(-1.500, -50, 3, 50, '#4A2C14'); b.dot(0, -1, 15, '#4A2C14', 3); b.dot(0, -140, 5, '#6B4322', 6); b.box(-2.500, -134, 5, 10, '#6B4322'); b.at(0, -126, () => dress(b)); });
    return;
  }
  const h = holds(t); const reach = during(t, 9.1, 9.7, 0.25);
  const swing = Math.sin((t - 10) * 3.200) * during(t, 9.9, 11.2) * 7;
  const [y] = [mix(-172, -112, h)];
  const show = () => { if (h > 0.02) b.at(0, y, () => { hanger(b); b.at(0, 5, () => dress(b, { sway: swing })); }); };
  const hold = Math.max(h, reach);
  b.at(180, 200, () => person(b, { ...plain, look: -0.9, smile: h > 0.6 ? 1 : 0, hands: [mix(-20, -14, hold), mix(-71, h > 0.02 ? y + 22 : -150, hold), mix(20, 14, hold), mix(-71, h > 0.02 ? y + 22 : -150, hold)], front: show }));
}
/** The mirror shows her in the dress she only holds; the heart on it puts the dress on her wishlist. */
function mirror(b, t) {
  const on = during(t, 9.9, 11.7, 0.7); const swing = Math.sin((t - 10) * 3.200) * during(t, 9.9, 11.2) * 9;
  b.within(17, 29, 88, 162, () => {
    const inside = t > 2 && t <= 17.5;
    const she = (inDress) => b.at(61, 194, () => person(b, { ...plain, inDress, look: 0.7, smile: on > 0.6 ? 1 : 0, sway: swing, wide: Math.abs(swing) * 0.4 }), { sx: 0.95 });
    if (inside) { she(false); if (on > 0.01) b.within(17, 29, 88, 162 * on, () => { b.ctx.drawImage(b.kept.back[2], b.kept.back[2].width * 17 / W, b.kept.back[2].height * 29 / H, b.kept.back[2].width * 88 / W, b.kept.back[2].height * 162 / H, 17, 29, 88, 162); she(true); }); }
    if (on > 0.02 && on < 0.98) { b.glow(61, 29 + 162 * on, 60, '190 240 90', 0.8, 6); b.box(17, 28 + 162 * on, 88, 1.4, '#E6FFB0'); }
    b.fill('M17 110L70 29L88 29L17 138Z', 'rgb(255 255 255 / .16)'); b.fill('M50 191L105 104L105 118L60 191Z', 'rgb(255 255 255 / .1)');
    const button = during(t, 10.3, 11.6, 0.3); if (button) wish(b, 90, 46, 0.8 * button, pop(t, 10.75, 0.4));
  }, 6);
}

function cashier(b, t) {
  const pack = during(t, 12.8, 14, 0.3); const glad = during(t, 14.6, 15.4, 0.25); const push = during(t, 15, 15.7, 0.3);
  b.at(126, 192, () => person(b, { beard: true, wear: '#8FA9BD', look: t > 12 && t < 16 ? 0.9 : 0, smile: glad > 0.3 || t > 16 ? 1 : 0, hands: [mix(-20, 6, pack), mix(-71, -88, pack), mix(20, 40, Math.max(pack, glad, push)), mix(-71, -92, Math.max(pack, glad, push))] }));
}
function bill(b, t) {
  const out = ease(t, 13.9, 14.6) - ease(t, 17, 17.3) + ease(t, 21, 21.2);
  if (out > 0.01) b.within(20, 20, 76, 80, () => b.at(59, 100 - out * 60, () => {
    b.box(-16, 0, 32, 64, b.along(-16, 0, 16, 0, '#fff', '#F1EFE8')); b.line('M-4 7L5 7M-4 11L5 11M-4 7Q4 7 3 10.500Q2 14.500-4 14.500L3 21', C.rose, 1.800); b.line('M-10 29L10 29M-10 35L10 35M-10 41L4 41', '#B7BDB0', 1.500); b.line('M-10 49L10 49', C.deep, 2.500);
  }));
  tick(b, 76, 42, pop(t, 14.7) * (1 - ease(t, 17, 17.3)) * 0.85 + pop(t, 21.1) * 0.85);
}
function route(b, t) { // the way on the map is drawn while the scooter waits
  const p = t < 20 ? ease(t, 15.9, 17) : 1; const way = [[146, 70], [153, 54], [176, 44], [197, 56], [216, 40]];
  b.ctx.setLineDash([3, 3.500]);
  for (let i = 1; i < way.length; i++) { const q = clamp(p * 4 - i + 1); if (q > 0) b.way([...way[i - 1], mix(way[i - 1][0], way[i][0], q), mix(way[i - 1][1], way[i][1], q)], C.rose, 2); }
  b.ctx.setLineDash([]); b.dot(146, 70, 3.500, C.deep);
  b.at(216, 40, () => { b.fill('M0 0Q-7-7-7-12A7 7 0 0 1 7-12Q7-7 0 0Z', C.rose); b.dot(0, -12, 2.600, '#fff'); }, { sx: pop(t < 20 ? t : 99, 16.8) });
}
const greeter = (b, t) => { const bow = during(t, 19.4, 21.2); b.at(122, 200, () => person(b, { wear: '#7A2E45', look: 1, smile: 1, lean: bow * 0.09, hands: [mix(-20, -1.500, bow), mix(-71, -101, bow), mix(20, 1.500, bow), mix(-71, -101, bow)] })); };

function visitor(b, t) {
  if (t < 18.5) return;
  const x = keys(t, [[18.5, 760], [20.2, 538]]); const walking = t < 20.1; const phone = ease(t, 20.3, 20.7);
  b.facing = -1;
  b.at(x, 640 - (walking ? Math.abs(Math.sin(t * 7)) * 1.6 : 0), () => {
    person(b, { hair: 'long', woman: true, inDress: true, look: -1, smile: 1, step: walking ? t * 7 : 0, sway: walking ? 5 + Math.sin(t * 7) * 3 : Math.sin(b.clock * 1.4) * 1.500, hands: [-20, -71, mix(20, 26, phone), mix(-71, -106, phone)] });
    if (phone) b.at(30, -113, () => { b.box(-4.500, -9, 9, 18, '#16181A', 1.800); b.box(-3.600, -7.500, 7.200, 15, '#DDF2A0', 1); }, { sx: phone, turn: 0.12 });
  });
  if (t > 20.6) b.at(x + 38, 512, () => {
    b.glow(34, -26, 62, '20 10 0', 0.3, 26); b.fill('M-14-44Q-14-50-8-50L78-50Q84-50 84-44L84-26Q84-20 78-20L6-20L-4-6L-3-20L-8-20Q-14-20-14-26Z', '#FFFEFA');
    for (let i = 0; i < 5; i++) star(b, 3 + i * 16, -35, 0.72 * pop(t, 20.9 + i * 0.14, 0.4));
  }, { sx: pop(t, 20.6) });
}

function moving(b, t) { // the cloth, the dress and the parcel, on their way through the rooms
  if (t > PUT && t < 7.6) { const left = 1 - sewn(t); if (left > 0.02) b.at(426, 136 - 3 - 6 * Math.sqrt(left), () => roll(b, C.rose, left)); }
  if (t > 5.75 && t < 7.45) { const p = ease(t, 5.75, 6) * (1 - ease(t, 7.2, 7.45)); b.ctx.globalAlpha = p; b.way([446, 133, 480, 133.5], tone(C.rose, 0.05), 4); b.way([482, 133, 560, 132, 592, 60 + sewn(t) * 80], C.rose, 5); b.way([482, 131.5, 558, 130, 590, 58 + sewn(t) * 80], tone(C.rose, 0.35), 1); b.ctx.globalAlpha = 1; }
  if (t > 5.8 && t < 13.5 && holds(t) < 0.02) {
    const [x, y] = onRail(slid(t)); const swing = clamp((onRail(slid(t - 0.16))[0] - x) * -0.008, -0.2, 0.2) + settle(t, 9.25, 6, 3) * 0.05;
    const pack = ease(t, 12.95, 13.5);
    b.at(x, y + 12, () => hanger(b), { turn: swing, see: ease(t, 5.8, 6) * (1 - pack) });
    b.within(-20, -40, 740, pack ? 40 + 332 : 800, () => b.at(x, y + 17 + pack * 96, () => dress(b, { shown: sewn(t), sway: swing * 40 }), { turn: swing, sx: 1 - pack * 0.45, sy: 1 - pack * 0.1 }));
  }
  if (t > 12.3 && t < 18.6) { // the parcel: packed on the counter, down in the goods lift, onto the scooter
    const x = mix(188, 263, ease(t, 15.05, 15.6)) + away(t); const y = mix(357, 590, ease(t, 15.65, 16.6)) + settle(t, 16.6, 20, 8) * 1.500;
    b.at(x, y, () => parcel(b, { lid: ease(t, 13.45, 13.75), bow: pop(t, 13.75) }), { see: clamp((t - 12.3) * 4) });
  }
}
const away = (t) => (t < 20 ? -640 * clamp((t - 16.9) / 1.6) ** 2.2 : -640 * (1 - ease(t, 21.3, 23.2)));

/* ---------- outside ---------- */

function outside(b, night, x0, x1, y0) {
  const day = 1 - night; const w = x1 - x0;
  b.box(x0, y0, w, 700 - y0, b.along(0, y0, 0, 660, '#5E93A0', '#A9C7B6', '#F3DFAF'));
  if (night) { b.ctx.globalAlpha = night; b.box(x0, y0, w, 700 - y0, b.along(0, y0, 0, 660, '#07130F', '#0F2A22', '#25503C')); for (let i = 0; i < 40; i++) b.dot(-600 + (i * i * 137 + i * 61) % 1800, -260 + (i * i * 71 + i * 29) % 480, 0.9 + (i % 3) * 0.4 + 0.35 * Math.sin(b.clock * 2 + i * 1.7), '#EDE8CF'); b.glow(810, 40, 130, '240 235 200', 0.35); b.dot(810, 40, 34, '#EFE9CC'); b.dot(802, 32, 6, '#D9D2AE'); b.dot(818, 50, 8, '#D9D2AE'); b.ctx.globalAlpha = 1; }
  if (day > 0.05) { b.ctx.globalAlpha = day; b.glow(-170, 420, 340, '255 232 170', 0.75); for (const [x, y, s] of [[-150, 60, 1], [860, 130, 1.3], [780, -20, 0.8]]) b.at(x + Math.sin(b.clock * 0.05 + x) * 14, y, () => { b.dot(0, 0, 46, 'rgb(255 252 240 / .5)', 11); b.dot(-18, -8, 24, 'rgb(255 252 240 / .5)', 11); b.dot(16, -10, 28, 'rgb(255 252 240 / .5)', 13); }, { sx: s }); b.ctx.globalAlpha = 1; }
  for (let row = 0; row < 2; row++) for (let i = 0; i < 14; i++) {
    const h = (row ? 90 : 190) + (i * (row ? 61 : 97)) % (row ? 120 : 210); const x = -640 + i * 134 + row * 57; const near = row ? 1 : 0;
    b.box(x, 660 - h, 112, h, b.along(0, 660 - h, 0, 660, near ? '#6F9284' : '#94B3A6', near ? '#A3BCA8' : '#CDD9BE')); b.ctx.globalAlpha = night; b.box(x, 660 - h, 112, h, near ? '#0E241B' : '#15352A'); b.ctx.globalAlpha = 1;
    for (let n = 0; n < 8; n++) { const on = (i * 7 + n * 5 + row) % 3 === 0; b.box(x + 14 + (n % 3) * 32, 676 - h + (n / 3 | 0) * 30, 16, 17, night > 0.5 && on ? '#F0C667' : near ? 'rgb(30 60 50 / .3)' : 'rgb(40 75 65 / .2)', 1); }
  }
  b.box(x0, 650, w, 60, b.along(0, 650, 0, 700, '#B7AD96', '#8F8672')); b.box(x0, 692, w, 700, b.along(0, 692, 0, 780, '#4A4C4A', '#333534')); b.box(x0, 688, w, 5, '#D5CCB4'); for (let i = 0; i < 16; i++) b.box(-620 + i * 110, 724, 52, 5, '#D9D4C2');
  if (night) { b.ctx.globalAlpha = night * 0.62; b.box(x0, 650, w, 742, '#050E0A'); b.ctx.globalAlpha = 1; }
  for (const [x, s] of [[-150, 1.05], [-330, 1.3], [860, 1.2], [1050, 1]]) b.at(x, 664, () => { b.glow(0, 0, 60, '10 15 8', 0.5, 8); b.box(-5, -96, 10, 96, b.along(-5, 0, 5, 0, '#7A5A3A', '#3B2714')); for (const [dx, dy, r, c] of [[0, -130, 48, '#2E5E34'], [-26, -116, 32, '#3A7040'], [24, -120, 34, '#2A5630'], [-8, -154, 34, '#4C874B'], [-20, -140, 18, '#659E58']]) b.dot(dx + Math.sin(b.clock * 0.9 + x) * 1.500 * (dy < -125), dy, r, c, r * 0.9); if (night) { b.ctx.globalAlpha = night * 0.6; for (const [dx, dy, r] of [[0, -130, 50], [-26, -116, 33], [24, -120, 35], [-8, -154, 35]]) b.dot(dx, dy, r, '#071510', r * 0.9); b.ctx.globalAlpha = 1; } }, { sx: s });
}
function building(b) {
  b.glow(335, 664, 460, '10 12 8', 0.5, 20);
  b.box(-20, -20, 710, 682, b.along(-20, 0, 690, 0, '#F7EEDC', '#E9DCC2', '#C2B193')); b.box(-32, -34, 734, 18, b.along(0, -34, 0, -16, '#FFF9EC', '#CDBC9B'), 2); b.box(-26, -16, 722, 5, 'rgb(60 40 15 / .3)'); b.box(-24, -48, 718, 14, b.along(0, -48, 0, -34, '#EFE3CB', '#C9B895'), 1);
  b.box(-20, 650, 710, 14, b.along(0, 650, 0, 664, '#A39678', '#7C7056'));
}
function padlock(b, { turn = 0, open = 0, key }) {
  b.at(LOCK[0], LOCK[1], () => {
    b.glow(6, 64, 80, '5 10 5', 0.6, 14); b.glow(8, 14, 92, '4 10 6', 0.5, 80);
    b.at(-23, -26, () => b.at(23, 0, () => { b.line('M-23 14L-23-14A23 23 0 0 1 23-14L23 14', '#4E5955', 13); b.line('M-23 14L-23-14A23 23 0 0 1 23-14L23 14', '#A9B5B0', 9); b.line('M-26 10L-26-14A26 26 0 0 1-8-38', '#F1F5F3', 2.400); }), { turn: -open * 0.5 });
    b.box(-46, -20, 92, 78, b.along(-46, -20, 46, 58, '#F7DE98', '#D6A03A', '#9C6A17', '#6B440A'), 11); b.box(-42, -16, 84, 70, b.along(-42, -16, 42, 54, '#E7BE61', '#C28C2A', '#8F5F14'), 8); b.box(-38, -13, 76, 2.500, 'rgb(255 248 220 / .7)', 1); for (const [x, y] of [[-36, -10], [36, -10], [-36, 48], [36, 48]]) b.dot(x, y, 2.400, '#6B440A');
    b.dot(0, 12, 15, b.along(-15, 0, 15, 30, '#8A5B12', '#F0D287')); b.dot(0, 10, 7.500, '#150D04'); b.fill('M-3.500 12L3.500 12L6 27L-6 27Z', '#150D04');
    if (key !== undefined) { const come = ease(key, 0.7, 1.4); const wind = ease(key, 1.55, 1.9); b.at(mix(190, 0, come), mix(-60, 13, come), () => doorKey(b), { turn: mix(-0.7, 0, come) + wind * 1.35, see: ease(key, 0.6, 0.8), sx: 0.95 }); }
  }, { turn });
}
function letter(b, t) {
  const p = ease(t, 0.7, 2); if (t < 0.7) return;
  const x = mix(330, LOCK[0], p); const y = mix(430, LOCK[1] + 26, p) - Math.sin(p * Math.PI) * 26 + Math.sin(p * 9.42) * 14 * (1 - p) + Math.sin(b.clock * 1.8) * 1.2;
  const open = ease(t, 2.2, 2.6); const up = pop(t, 2.55, 0.7);
  b.at(x, y, () => {
    b.glow(6, 34, 92, '4 8 4', 0.6, 30);
    if (open > 0.5) b.at(0, -36, () => b.fill('M-60 0L60 0L6-46Q0-50-6-46Z', b.along(0, -48, 0, 0, '#D9CDAE', '#B7A67F')), { sx: 1, sy: (open - 0.5) * 2 });
    b.box(-62, -40, 124, 82, '#CFC19C', 5);
    if (up) b.at(0, 26 - up * 62, () => doorKey(b), { turn: -Math.PI / 2 + Math.sin(b.clock * 1.3) * 0.04, sx: 0.82 });
    b.fill('M-62-36L0 9L62-36L62 37Q62 42 57 42L-57 42Q-62 42-62 37Z', b.along(-62, -20, 62, 42, '#FFFDF6', '#E9DFC6')); b.line('M-59 40L-9 2.500M59 40L9 2.500', 'rgb(110 90 50 / .3)', 1.200); b.line('M-62-36L0 9L62-36', 'rgb(110 90 50 / .35)', 1.200);
    if (open < 0.5) b.at(0, -38, () => b.fill('M-60 0Q-60-2-57-2L57-2Q60-2 60 0L6 47Q0 51-6 47Z', b.along(0, 0, 0, 48, '#FBF6E8', '#DCCFAF')), { sx: 1, sy: 1 - open * 2 });
  }, { turn: mix(-0.45, -0.04, p) + settle(t, 2, 16, 5) * 0.07, sx: mix(0.45, 1, p) });
}

/** Paints one frame, `width` x `height`. `kept`: the rooms from paintRooms. `eyes`: 1 the people look at the form, 2 they do not look at all. */
export function paint(ctx, width, height, look, kept, { clock = 0, eyes = 0 } = {}) {
  const b = Object.assign(brush(ctx), { clock, eyes, kept, life: 0, facing: 1 });
  const [cx, cy, vw] = look.view; const scale = width / vw; const t = look.day;
  const [x0, x1, y0, y1] = [cx - vw / 2, cx + vw / 2, cy - height / scale / 2, cy + height / scale / 2];
  const seen = ROOMS.map(([x, y], i) => look.shut[i] < 0.995 && x < x1 && x + W > x0 && y < y1 && y + H > y0);
  const inRoom = (i, draw) => { if (seen[i]) b.within(ROOMS[i][0], ROOMS[i][1], W, H, () => b.at(ROOMS[i][0], ROOMS[i][1], draw)); };
  const layer = (name, i) => { if (seen[i] && kept[name][i]) ctx.drawImage(kept[name][i], ROOMS[i][0], ROOMS[i][1], W, H); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.imageSmoothingQuality = 'high';
  ctx.translate(width / 2 - cx * scale, height / 2 - cy * scale); ctx.scale(scale, scale);
  outside(b, look.night, x0 - 5, x1 + 5, y0 - 5);
  building(b);
  ROOMS.forEach((_, i) => layer('back', i));
  if (seen[0]) inRoom(0, () => { if (t < 3.15 || t > 12) b.at(ROLL[0], ROLL[1], () => roll(b)); tick(b, 160, 40, pop(t, 2.7) * (1 - ease(t, 3.1, 3.3)) * 0.8); });
  let busy = false;
  inRoom(1, () => { busy = tailor(b, t); });
  inRoom(2, () => { mirror(b, t); });
  inRoom(3, () => { cashier(b, t); });
  inRoom(4, () => { route(b, t); });
  inRoom(5, () => { greeter(b, t); });
  // Openings: the lift, the rail's way down, the doors to the street
  if (seen[1] || seen[2]) { b.box(626, 196, 40, 26, b.along(0, 196, 0, 222, '#3B2714', '#5E3F20')); }
  if (seen[3] || seen[4]) b.box(230, 418, 66, 24, '#33220D');
  if (seen[1] || seen[2] || seen[3]) { b.line('M572 20L638 20Q646 20 646 28L646 236Q646 244 638 244L168 244', '#59605D', 3.200); b.line('M572 19.200L638 19.200Q645 19.200 645 28L645 236Q645 243.200 638 243.200L168 243.200', '#C9D2CE', 1); }
  if (seen[3] || seen[4]) { const y = t < 17 ? mix(357, 590, ease(t, 15.65, 16.6)) : mix(590, 357, ease(t, 18, 19)); b.way([236, 222, 236, Math.min(y, 592)], '#7F8A86', 1.2); b.way([290, 222, 290, Math.min(y, 592)], '#7F8A86', 1.2); b.box(233, y, 60, 5, b.along(0, y, 0, y + 5, '#C9D2CE', '#59625E'), 1); }
  if (seen[4]) { b.box(-22, 520, 24, 130, b.along(-22, 0, 2, 0, '#2B3732', '#5D6B63')); b.box(-22, 624, 24, 26, '#77736A'); }
  if (seen[5]) { b.box(668, 500, 24, 150, b.along(668, 0, 692, 0, '#8A6A4C', '#4A3320')); b.box(668, 624, 24, 26, '#94643E'); const open = 0.25 + 0.75 * during(t, 18.2, 20.8, 0.5); b.at(668, 500, () => { b.box(-44 * open, 0, 44 * open, 142, b.along(-44, 0, 0, 0, '#2F5A35', '#123319'), 1); b.box(-44 * open + 5 * open, 7, 34 * open, 96, b.along(-40, 0, -5, 90, '#DCE9E2', '#9DB7AB'), 1); b.dot(-38 * open, 78, 2, '#E8C063'); }); }
  inRoom(2, () => { customer(b, t); });
  if (seen[0] || seen[1]) { b.ctx.save(); b.ctx.beginPath(); b.ctx.rect(0, 0, 670, 210); b.ctx.clip(); if (t < 8.6 || seen[0]) keeper(b, t); b.ctx.restore(); }
  layer('front', 1); inRoom(1, () => machine(b, busy));
  if (seen[3]) inRoom(3, () => bill(b, t));
  layer('front', 3);
  moving(b, t);
  if (seen[4] && away(t) > -639) b.at(192 + away(t), 645, () => { const run = (t > 16.7 && t < 20) || (t > 21 && t < 23.4); scooter(b, { spin: away(t) / 13, shake: settle(t, 16.6, 20, 8) * 2 + (run ? Math.sin(b.clock * 45) * 0.5 : 0) }); if (t > 16.7 && t < 18.5) for (let i = 0; i < 4; i++) { const p = (t * 1.7 + i / 4) % 1; b.dot(78 + p * 50, -13 - p * 12, 3 + p * 9, `rgb(235 235 230 / ${0.35 * (1 - p)})`); } });
  if (seen[5]) visitor(b, t);
  ROOMS.forEach(([x, y], i) => {
    layer('light', i);
    if (seen[i] && look.lit[i] < 1) { ctx.globalAlpha = 0.6 * (1 - look.lit[i]); b.box(x, y, W, H, '#0A140E'); ctx.globalAlpha = 1; }
    const s = look.shut[i]; if (s > 0.005) { const { shutter } = kept; ctx.drawImage(shutter, 0, shutter.height * (1 - s), shutter.width, shutter.height * s, x, y, W, H * s); if (look.night) { ctx.globalAlpha = look.night * 0.3; b.box(x, y, W, H * s, '#06120C'); ctx.globalAlpha = 1; } }
  });
  if (look.lock) { b.glow(LOCK[0] - 60, 455, 230, '255 224 150', 0.42, 190); padlock(b, look.lock); }
  if (look.letter !== undefined) letter(b, look.letter);
  ctx.restore();
  // As through a lens: darker towards the corners
  const g = ctx.createRadialGradient(width / 2, height / 2, height * 0.45, width / 2, height / 2, width * 0.66); g.addColorStop(0, 'rgb(8 10 4 / 0)'); g.addColorStop(1, 'rgb(8 10 4 / .42)'); ctx.fillStyle = g; ctx.fillRect(0, 0, width, height);
}
