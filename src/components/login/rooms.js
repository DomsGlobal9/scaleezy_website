import { brush, C, tone } from './brush';

/** The parts of each room that never move, 330 x 210: `back` behind the people, `front` before them, `light` over all. */
export const [W, H] = [330, 210];
const chance = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

function shell(b, wall, floor, { skirting = '#F3EAD6', planks = true } = {}) {
  b.box(0, 0, W, 188, b.along(0, 0, 0, 188, tone(wall, -0.12), wall, tone(wall, 0.06)));
  const next = chance(7); b.ctx.globalAlpha = 0.018; // plaster is never quite even
  for (let i = 0; i < 130; i++) b.dot(next() * W, next() * 184, 8 + next() * 26, next() > 0.5 ? '#fff' : '#3A2510', 6 + next() * 16);
  b.ctx.globalAlpha = 1;
  b.box(0, 184, W, 26, b.along(0, 184, 0, 210, tone(floor, -0.34), floor, tone(floor, 0.1)));
  b.glow(150, 40, 230, '255 226 160', 0.42, 200);
  if (planks) for (let i = -6; i <= 14; i++) b.way([120 + i * 11, 184, 60 + i * 26, 210], 'rgb(30 14 2 / .28)', 0.8);
  if (planks) { b.way([0, 190, W, 190], 'rgb(30 14 2 / .2)', 0.6); b.way([0, 199, W, 199], 'rgb(30 14 2 / .2)', 0.7); }
  if (skirting) { b.box(0, 174, W, 10, b.along(0, 174, 0, 184, tone(skirting, 0.3), tone(skirting, -0.1))); b.box(0, 184, W, 2, 'rgb(20 10 0 / .35)'); }
}
const plank = (b, x, y, w, h, colour = C.wood, r = 1) => { b.box(x, y, w, h, w > h ? b.along(0, y, 0, y + h, tone(colour, 0.2), colour, tone(colour, -0.35)) : b.along(x, 0, x + w, 0, tone(colour, 0.12), colour, tone(colour, -0.35)), r); };
function folded(b, x, y, w, colours) { // a pile of folded cloth, standing on y
  b.box(x + 1, y - 1.500, w, 2, 'rgb(20 8 0 / .5)');
  colours.forEach((c, i) => { const top = y - (i + 1) * 7.6; const dx = (i % 2) * 1.6 - (i % 3) * 0.8; b.box(x + dx, top, w - (i % 3), 7.3, b.along(0, top, 0, top + 7.3, tone(c, 0.24), c, tone(c, -0.46)), 2.200); b.box(x + dx + w - 11, top, 3.200, 7.3, b.along(0, top, 0, top + 7.3, '#F0D287', '#8F6216')); b.box(x + dx + 2, top + 3.4, w - 15, 0.6, 'rgb(0 0 0 / .22)'); });
}
function rolls(b, x, y, colours) { colours.forEach((c, i) => { const [cx, cy] = i < 3 ? [x + 7.5 + i * 15, y - 7.5] : [x + 15 + (i - 3) * 15, y - 20.500]; b.dot(cx, cy, 7.4, b.along(cx - 6, cy - 6, cx + 6, cy + 6, tone(c, 0.28), c, tone(c, -0.5))); b.ctx.globalAlpha = 0.35; for (const r of [5.6, 3.8]) { b.ctx.strokeStyle = '#000'; b.ctx.lineWidth = 0.6; b.ctx.beginPath(); b.ctx.arc(cx, cy, r, 0, 7); b.ctx.stroke(); } b.ctx.globalAlpha = 1; b.dot(cx, cy, 2, '#D9B98A'); }); }
function box(b, x, y, w, h, c = '#C08A50', tape = '#E6CFA0') { b.box(x + 1, y - 1, w, 2, 'rgb(20 8 0 / .5)'); b.box(x, y - h, w, h, b.along(x, 0, x + w, 0, tone(c, 0.14), c, tone(c, -0.24)), 1); b.box(x + w / 2 - 2.5, y - h, 5, h, tape); b.box(x, y - h, w, 2, 'rgb(255 255 255 / .2)'); }
function plant(b, x, y, s = 1) { b.at(x, y, () => { b.glow(0, 0, 20, '18 10 4', 0.5, 4); for (let i = 0; i < 9; i++) { const a = -2.700 + i * 0.29; const l = 30 + (i * 7) % 16; const [ex, ey] = [Math.cos(a) * l * 0.75, -20 + Math.sin(a) * l]; b.way([0, -18, ex * 0.35, ey * 0.75, ex, ey], '#2E5A2C', 1.2); b.at(ex, ey, () => b.fill('M0 0Q7-7 17-3Q9 5 0 0Z', b.along(0, -5, 14, 4, '#6FA344', '#2C6A2F')), { turn: a * 0.7 + 0.2 }); b.at(ex * 0.6, -18 + (ey + 18) * 0.68, () => b.fill('M0 0Q6-6 14-2Q8 4 0 0Z', '#3F7F37'), { turn: a + 0.8 }); } b.fill('M-11-20L11-20L8 0L-8 0Z', b.along(-11, 0, 11, 0, '#D9855A', '#B3603A', '#74371B')); b.box(-12, -23, 24, 5, '#C9744B', 1); }, { sx: s }); }

const BACK = [
  (b) => { // the store room
    shell(b, '#DCC9A0', '#A87443');
    b.box(26, 30, 62, 70, '#F7EFDD', 2); b.box(31, 35, 52, 60, b.along(0, 35, 0, 95, '#CFE6EA', '#F6EBCB')); b.dot(47, 96, 17, 'rgb(120 160 110 / .55)', 13); b.dot(70, 97, 15, 'rgb(90 140 90 / .5)', 17); b.within(31, 35, 52, 60, () => 0); b.box(31, 95, 52, 5, '#F7EFDD'); b.box(55, 35, 4, 60, '#F1E6CF'); b.box(31, 62, 52, 3.500, '#F1E6CF'); b.box(22, 99, 70, 5, b.along(0, 99, 0, 104, '#fff', '#C7B78F'), 1);
    b.box(118, 26, 200, 168, 'rgb(20 8 0 / .3)', 3); plank(b, 122, 22, 192, 170, '#8A5528', 2); b.box(128, 28, 180, 162, b.along(0, 28, 0, 190, '#3D220D', '#5B3517'));
    for (const y of [72, 114, 156]) { b.box(128, y + 4, 180, 9, b.along(0, y + 4, 0, y + 13, 'rgb(0 0 0 / .5)', 'rgb(0 0 0 / 0)')); plank(b, 126, y, 184, 5, '#A9713C'); }
    folded(b, 196, 72, 46, [C.teal, C.gold, C.plum, C.teal]); rolls(b, 256, 72, [C.rose, '#3D5A8A', C.gold, C.teal, C.plum]);
    folded(b, 136, 114, 46, [C.plum, '#C9622E', C.rose, C.gold]); rolls(b, 194, 114, [C.gold, C.teal, C.rose, C.plum, '#C9622E']); folded(b, 252, 114, 46, ['#3D5A8A', C.teal, C.cream, C.rose]);
    rolls(b, 134, 156, [C.teal, C.rose, '#3D5A8A', C.gold, C.plum]); folded(b, 194, 156, 46, [C.gold, C.rose, C.teal]); folded(b, 252, 156, 46, [C.rose, C.plum, C.gold, '#C9622E']);
    box(b, 136, 188, 44, 22); box(b, 188, 188, 52, 18, '#B27C44'); box(b, 250, 188, 46, 23, '#C9955A');
  },
  (b) => { // the tailor
    shell(b, '#D2A98C', '#8C5230');
    b.box(26, 24, 98, 66, 'rgb(40 15 0 / .25)', 2); plank(b, 24, 20, 98, 66, '#9A6B42', 2); b.box(28, 24, 90, 58, '#B98A5D');
    const threads = [C.rose, C.gold, C.teal, '#3D5A8A', C.plum, '#C9622E', '#6F9A2B', C.cream];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) { const c = threads[(row * 3 + i) % 8]; const [x, y] = [32 + i * 12, 28 + row * 18]; b.box(x, y + 1, 8.5, 12, b.along(x, 0, x + 8.5, 0, tone(c, 0.24), c, tone(c, -0.42)), 1.5); b.box(x - 0.6, y - 1, 9.7, 2.400, '#EAD6B2', 1); b.box(x - 0.6, y + 12, 9.7, 2.400, '#C7AC7E', 1); }
    b.at(158, 26, () => { b.box(0, 0, 38, 50, '#EFE2C4', 1); b.line('M8 8Q19 14 30 8L28 26L32 43L6 43L10 26Z', '#8A7650', 0.9); b.line('M19 11L19 43', '#B9A67C', 0.6); b.dot(19, 2.500, 1.6, C.rose); }, { turn: 0.035 });
    for (const [x, h, c] of [[3, 118, C.plum], [15, 104, C.gold]]) { b.box(x, 196 - h, 11, h, b.along(x, 0, x + 11, 0, tone(c, 0.2), c, tone(c, -0.5)), 3); b.dot(x + 5.5, 197 - h, 5.5, tone(c, -0.3), 2); }
  },
  (b) => { // the try-on mirror
    shell(b, '#B9BE98', '#8B6A45');
    for (const x of [118, 192]) { b.ctx.strokeStyle = 'rgb(255 255 245 / .45)'; b.ctx.lineWidth = 1.5; b.ctx.strokeRect(x, 52, 64, 112); b.ctx.strokeStyle = 'rgb(40 45 10 / .22)'; b.ctx.lineWidth = 1; b.ctx.strokeRect(x + 1.5, 53.5, 64, 112); }
    b.dot(170, 200, 84, '#7E2A3E', 8); b.dot(170, 200, 78, '#A5455A', 7); b.dot(170, 200, 66, '#7E2A3E', 5.5); b.dot(170, 200, 62, '#B9566A', 5);
    b.box(258, 34, 72, 4, '#B08A3E', 2); const g = b.ctx.createLinearGradient(264, 0, 330, 0); for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, i % 2 ? '#2F6B52' : '#143D2D');
    b.ctx.fillStyle = g; b.ctx.beginPath(); b.ctx.moveTo(264, 38); b.ctx.lineTo(330, 38); b.ctx.lineTo(330, 194); b.ctx.lineTo(258, 194); b.ctx.quadraticCurveTo(272, 120, 264, 38); b.ctx.fill(); b.way([259, 132, 266, 137, 272, 133], '#D9B25A', 3);
    b.box(16, 26, 98, 172, 'rgb(20 10 0 / .28)', 10); b.box(12, 24, 98, 172, b.along(12, 0, 110, 0, '#F3D98F', '#B5842F', '#F0D083', '#8A5D16'), 10); b.box(17, 29, 88, 162, b.along(17, 29, 105, 191, '#D9E4DC', '#AFC2BA', '#93A9A1'), 6);
  },
  (b) => { // the counter
    shell(b, '#D6A848', '#8E5F2C');
    b.box(24, 30, 54, 40, 'rgb(40 20 0 / .3)', 1); plank(b, 22, 27, 54, 40, '#6D431E', 1); b.box(26, 31, 46, 32, b.along(0, 31, 0, 63, '#F1DFB4', '#DDA75E')); b.fill('M26 63L26 52Q36 42 46 51Q56 40 72 50L72 63Z', '#4C7C52'); b.dot(60, 40, 4.500, '#F7F0D8');
    for (const y of [70, 112]) { b.box(118, y + 4, 92, 6, 'rgb(40 20 0 / .28)'); plank(b, 116, y, 94, 5, '#8A5528'); }
    const bag = (x, y, w, h, c) => { b.ctx.strokeStyle = tone(c, -0.4); b.ctx.lineWidth = 1.2; b.ctx.beginPath(); b.ctx.arc(x + w / 2, y - h, w * 0.24, Math.PI, 0); b.ctx.stroke(); b.box(x, y - h, w, h, b.along(x, 0, x + w, 0, tone(c, 0.18), c, tone(c, -0.35)), 1); b.box(x + w * 0.3, y - h * 0.62, w * 0.4, h * 0.22, 'rgb(255 245 220 / .7)', 1); };
    bag(120, 70, 20, 25, C.rose); bag(144, 70, 16, 20, C.deep); bag(164, 70, 22, 28, C.cream); bag(190, 70, 16, 21, C.teal); folded(b, 164, 112, 40, [C.rose, C.gold, C.teal]); box(b, 122, 112, 32, 18);
    b.box(230, 0, 66, 184, b.along(230, 0, 296, 0, '#3D2A12', '#5A4020', '#33220D')); b.box(236, 4, 54, 180, b.along(0, 0, 0, 184, '#2A1C0B', '#4A3419'));
  },
  (b) => { // sending
    shell(b, '#93A69B', '#77736A', { skirting: null, planks: false });
    for (let r = 0; r < 17; r++) for (let i = -1; i < 14; i++) { const x = i * 26 + (r % 2) * 13; const c = ['#9DB0A5', '#8EA196', '#97AA9F', '#889B90'][(r * 5 + i * 3 + 20) % 4]; b.box(x, r * 11, 25, 10, c, 0.8); }
    b.box(0, 0, W, 184, b.along(0, 0, 0, 184, 'rgb(20 30 25 / .3)', 'rgb(20 30 25 / 0)')); b.box(0, 184, W, 2, 'rgb(10 14 12 / .45)');
    for (const y of [66, 112]) { b.box(24, y + 4, 86, 7, 'rgb(10 15 12 / .35)'); plank(b, 20, y, 92, 5, '#7A5B3C'); }
    box(b, 26, 66, 28, 24); box(b, 58, 66, 22, 16, '#B27C44'); box(b, 84, 66, 24, 28, '#CDA068', C.teal); box(b, 28, 112, 36, 20, '#CDA068', C.rose); box(b, 70, 112, 30, 26);
    b.box(130, 26, 108, 62, 'rgb(10 15 12 / .35)', 2); plank(b, 127, 23, 108, 62, '#7A5B3C', 2); b.box(131, 27, 100, 54, '#E9E3CB');
    b.ctx.strokeStyle = '#CFC7A6'; b.ctx.lineWidth = 3; for (const d of [[131, 44, 231, 38], [131, 66, 231, 70], [156, 27, 150, 81], [196, 27, 204, 81]]) b.way(d, '#fff', 3.400); b.fill('M160 47L192 45L195 63L158 64Z', '#C5D6A2'); b.fill('M208 73L231 72L231 81L206 81Z', '#A9CBD6');
    box(b, 300, 196, 30, 34, '#B27C44'); box(b, 304, 162, 24, 20, '#CDA068');
  },
  (b) => { // the way in
    shell(b, '#D9BDB0', '#94643E');
    b.box(24, 26, 104, 166, 'rgb(40 10 0 / .25)', 3); b.box(20, 22, 104, 168, b.along(20, 0, 124, 0, '#FFF9EC', '#E3D5BB'), 3); b.box(27, 29, 90, 158, b.along(0, 29, 0, 187, '#7E3044', '#B4616F', '#7E3044')); b.glow(72, 40, 70, '255 226 170', 0.7, 100);
    b.at(72, 187, () => { // a stand with a saree
      b.glow(0, 0, 40, '20 5 5', 0.6, 5); b.box(-1.5, -40, 3, 40, '#4A2C14'); b.dot(0, -1, 14, '#4A2C14', 3); b.dot(0, -139, 5, '#6B4322', 6); b.box(-2.500, -134, 5, 9, '#6B4322');
      const g = b.ctx.createLinearGradient(-34, 0, 34, 0); for (let i = 0; i <= 14; i++) g.addColorStop(i / 14, i % 2 ? '#E8B04A' : '#A8701B');
      b.fill('M-13-126Q0-120 13-126L16-112L12-80L34-8Q0 0-34-8L-12-80L-16-112Z', g); b.fill('M-13-126Q0-120 13-126L16-112L13-92L-13-92L-16-112Z', b.along(-16, 0, 16, 0, '#7C3A66', '#4A1D3D')); b.fill('M-15-124L-5-122L14-88L12-78L-13-94Z', '#D79A2B'); b.fill('M-15-124L-23-60L-16-34L-9-58L-8-120Z', b.along(-23, 0, -8, 0, '#E8B04A', '#A8701B')); b.line('M-33-11Q0-3 33-11', '#5B2749', 5); b.line('M-32-15.500Q0-7.500 32-15.500', '#F3DB95', 1);
    });
    b.box(27, 29, 90, 158, 'rgb(255 255 255 / .05)'); b.fill('M27 120L88 29L104 29L27 146Z', 'rgb(255 255 255 / .1)');
    b.dot(190, 201, 92, '#29503B', 7); b.dot(190, 201, 86, '#3D6B4F', 6); b.dot(190, 201, 76, '#29503B', 4.800);
    plant(b, 146, 190, 0.95);
  }
];

const FRONT = {
  1: (b) => { // table and sewing machine
    b.box(66, 190, 154, 6, 'rgb(20 8 0 / .4)', 3); plank(b, 72, 144, 7, 52, '#7A4A22'); plank(b, 204, 144, 7, 52, '#7A4A22'); plank(b, 79, 146, 126, 12, '#8A5528'); b.dot(142, 152, 2, '#D9B25A'); plank(b, 60, 136, 164, 9, '#B57E48', 2);
    const iron = b.along(0, 92, 0, 136, '#4B5250', '#161A19', '#070908');
    b.box(130, 135, 78, 3, 'rgb(20 8 0 / .4)'); b.box(130, 128, 78, 8, iron, 2); b.fill('M186 130L186 106Q186 102 180 102L152 102Q147 102 147 108L147 113L137 113L137 99Q137 91 146 91L184 91Q202 91 202 106L204 130Z', iron); b.line('M142 95Q146 93.500 184 93.500Q197 94 199 105', 'rgb(255 255 255 / .35)', 1); b.line('M154 97.500L180 97.500M190 108L191 122', '#D9B25A', 1.6); b.box(138, 112, 7, 7, '#8B9692', 1); b.box(133, 127, 18, 2, '#C9D2CE');
    b.box(174, 79, 9, 12, b.along(174, 0, 183, 0, '#E0567F', '#7E1236'), 1.500); b.box(173, 77, 11, 2.400, '#EAD6B2', 1); b.way([174, 82, 160, 80, 141, 96], '#D94474', 0.5);
    b.box(84, 131, 20, 5, '#C9622E', 2); b.way([212, 135, 218, 127], '#AEB9B4', 1.6); b.way([214, 135, 214, 126], '#AEB9B4', 1.6);
  },
  3: (b) => { // counter and till
    b.box(20, 190, 206, 7, 'rgb(20 8 0 / .4)', 3); plank(b, 24, 146, 198, 50, '#6B3E1C', 1);
    for (let i = 0; i < 4; i++) { b.box(31 + i * 48, 153, 40, 36, 'rgb(20 8 0 / .35)', 1); plank(b, 32 + i * 48, 154, 39, 35, '#80502A', 1); b.box(36 + i * 48, 158, 31, 27, 'rgb(20 8 0 / .16)', 1); }
    b.box(18, 137, 210, 10, b.along(0, 137, 0, 147, '#FBF8F1', '#DAD3C5', '#9C9484'), 2); b.way([40, 141, 70, 139, 96, 143], 'rgb(120 110 95 / .4)', 0.7); b.way([140, 143, 170, 140, 206, 142], 'rgb(120 110 95 / .4)', 0.7);
    b.box(36, 135, 46, 3, 'rgb(20 8 0 / .35)'); b.box(36, 124, 46, 13, b.along(0, 124, 0, 137, '#4B5250', '#1C201F'), 2); b.at(59, 124, () => { b.box(-22, -27, 44, 27, '#1C201F', 3); b.box(-19, -24, 38, 21, b.along(-19, -24, 19, -3, '#CDEB8A', '#7DAF22'), 1); b.box(-15, -20, 18, 2.500, 'rgb(20 50 10 / .55)', 1); b.box(-15, -15, 26, 2, 'rgb(20 50 10 / .4)', 1); b.box(-15, -10.500, 22, 2, 'rgb(20 50 10 / .4)', 1); });
  }
};

function lamp(b, x, y) { b.box(x - 0.5, 0, 1, y, '#2A1B0E'); b.fill(`M${x - 4} ${y}L${x + 4} ${y}L${x + 14} ${y + 10}L${x - 14} ${y + 10}Z`, b.along(x - 14, 0, x + 14, 0, '#2F5A35', '#143D1C', '#0A2410')); b.dot(x, y + 10, 13, '#FFF3C9', 2); }
function light(b, i) {
  const x = [212, 205, 150, 150, 188, 120][i];
  if (i === 0) b.fill('M31 35L83 35L190 210L60 210Z', b.along(40, 40, 120, 210, 'rgb(255 246 210 / .2)', 'rgb(255 246 210 / 0)'));
  b.glow(x, 30, 150, '255 206 120', 0.26, 130);
  b.box(0, 0, W, H, b.along(0, 0, 0, H, 'rgb(24 10 2 / .34)', 'rgb(24 10 2 / 0)', 'rgb(24 10 2 / 0)', 'rgb(24 10 2 / .2)')); b.box(0, 0, W, H, b.along(0, 0, W, 0, 'rgb(24 10 2 / .4)', 'rgb(24 10 2 / 0)', 'rgb(24 10 2 / 0)', 'rgb(24 10 2 / .4)'));
  lamp(b, x, i === 2 || i === 3 ? 8 : 7);
}
function shutter(b) {
  for (let y = -4; y < H; y += 12) { b.box(0, y, W, 12, b.along(0, y, 0, y + 12, '#6E8C70', '#3F6144', '#2C4A32', '#16291B')); }
  b.box(0, 0, W, H, b.along(0, 0, W, 0, 'rgb(5 15 8 / .45)', 'rgb(5 15 8 / 0)', 'rgb(5 15 8 / 0)', 'rgb(5 15 8 / .45)'));
  b.box(0, H - 9, W, 9, b.along(0, H - 9, 0, H, '#AEB9B4', '#5C6864')); b.box(W / 2 - 16, H - 7, 32, 3, '#2B302E', 1);
}

/** Painted once per size and kept; `sharp` is how many real dots a unit gets when the room fills the box. */
export function paintRooms(sharp) {
  const keep = (draw) => { const c = document.createElement('canvas'); c.width = Math.round(W * sharp); c.height = Math.round(H * sharp); const ctx = c.getContext('2d'); ctx.scale(c.width / W, c.height / H); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; draw(brush(ctx)); return c; };
  return { back: BACK.map(keep), front: BACK.map((_, i) => (FRONT[i] ? keep(FRONT[i]) : null)), light: BACK.map((_, i) => keep((b) => light(b, i))), shutter: keep(shutter) };
}
