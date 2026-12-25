// The end of the game. The Crow King gets his bit of wind, says thank you, and flies you home over every world, with all its creatures out to wave.
// Three parts: the nest, the flight, and everyone together on the hill at home. The last part goes on for as long as the ending's card is up.
import { build } from './build.js';
import { cast } from './casts.js';
import { DT, begin, step } from './game.js';
import './creatures.js';
import { FOES, bird, fox, pinwheel } from './sprites.js';
import { STORY } from './story.js';
import { THEMES, backdrop, blob, mix, poly, terrain } from './world.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (v) => { v = clamp(v); return v * v * (3 - 2 * v); }, R = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const NEST = 22.5, LEG = 7.4, SPEED = 5.2;
/** The flight home, last world first. `line` is what's said there, and `cast` is who's out: [letter, how high up, name] */
const LEGS = [
  { world: 5, theme: 'isles', line: 'He flew you home himself, the long way round.', cast: [['b', 0, 'Cloud sheep'], ['h', 0, 'Storm scrap'], ['w', 2.6, 'Goose'], ['*', 3, 'Loose star'], ['b', 0, 'Another cloud sheep']] },
  { world: 4, theme: 'brass', line: 'The city clock is right again. Everyone’s late.', cast: [['b', 0, 'Clockwork mouse'], ['h', 0, 'Saw'], ['w', 2.6, 'Tin bird'], ['b', 0, 'Clockwork mouse, unwound']] },
  { world: 3, theme: 'dusk', line: 'Every lantern in the forest is lit.', cast: [['b', 0, 'Toadstool'], ['h', 0, 'Chestnut burr'], ['f', 0, 'Cricket'], ['w', 2.6, 'Owl']] },
  { world: 2, theme: 'dunes', line: 'The desert has nearly finished settling.', cast: [['b', 0, 'Armadillo'], ['h', 0, 'Scorpion'], ['w', 2.6, 'Vulture'], ['*', 3, 'Scarab']] },
  { world: 1, theme: 'shore', line: 'The tide comes and goes as it likes.', cast: [['b', 0, 'Crab'], ['h', 0, 'Sea urchin'], ['w', 2.6, 'Gull'], ['*', 3, 'Jellyfish']] },
  { world: 0, theme: 'meadow', line: 'And on the Windy Island, it’s windy.', cast: [['b', 0, 'Ladybird'], ['h', 0, 'Hedgehog'], ['f', 0, 'Frog'], ['w', 2.6, 'Crow, no relation']] },
];
export const HOME = NEST + LEGS.length * LEG, LONG = HOME + 13;
/** What's said, and when */
const LINES = [[0.8, 4.4, 'There was never any wind out here.'], [4.8, 9.2, 'So the chick in the nest had never learnt to fly. That’s all he wanted it for.'], [9.7, 13.2, 'You could have taken it all home with you.'], [13.5, 16.6, 'You left them some.'], [17.6, 22, 'The Crow King has never said thank you before. He was a bit rusty at it.'],
  ...LEGS.map((L, i) => [NEST + i * LEG + 1, NEST + (i + 1) * LEG - 0.7, L.line]), [HOME + 1, HOME + 5.6, 'Nobody was cross about being jumped on. Well, one or two.'], [HOME + 6.2, HOME + 12.4, 'Thank you for playing.']];
export const saying = (t) => LINES.find((q) => t >= q[0] && t < q[1])?.[2] || '';
/** The world being flown over, for its name to be shown as it comes into view */
export const over = (t) => { const i = Math.floor((t - NEST - 0.5) / LEG); return t < NEST + 0.5 || i >= LEGS.length ? null : LEGS[i].world; };

const SIT = -0.014; // the moment in a wingbeat when the wing lies along the back
const still = { run: 0, stride: 0, glide: 0, squash: 0, spin: 0, speed: 0, flow: 0, vy: 0, air: false };
/** Somebody for a creature's drawing to be of, when there's no game going on around it */
const poser = (kind, i) => ({ kind, x0: i, y0: 0, x: 0, y: 0, vx: -1, vy: 0, clock: 20, n: 0, mode: 'walk', up: 40, go: true, hop: 0, spin: 0, armour: 1, life: 99, phase: 0 });
const lines = (g, x, y, w, h, t, k, n = 9) => { g.strokeStyle = '#ffffff'; g.lineWidth = 0.06; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const p = (t * (0.32 + (i % 3) * 0.07) + i * 0.618) % 1, X = x + p * w, Y = y + ((i * 0.377) % 1) * h; g.globalAlpha = Math.sin(p * 3.14) * 0.75 * k; g.beginPath(); g.moveTo(X, Y); g.bezierCurveTo(X + 0.7, Y - 0.2, X + 1.4, Y + 0.2, X + 2.2, Y); g.stroke(); } g.globalAlpha = 1; };
export const chick = (g, t, flap) => { const f = Math.sin(t * 17) * flap; for (const d of [-1, 1]) { g.fillStyle = '#4f4670'; g.beginPath(); g.moveTo(d * 0.12, 0); g.quadraticCurveTo(d * 0.36, -0.24 * f - 0.05, d * 0.48, -0.22 * f + 0.05); g.quadraticCurveTo(d * 0.3, 0.13, d * 0.12, 0.1); g.fill(); } g.fillStyle = '#5b5080'; blob(g, 0, 0, 0.24); g.fillStyle = '#8d82b0'; blob(g, 0, 0.07, 0.15); g.fillStyle = '#ffb52e'; poly(g, -0.055, -0.02, 0.055, -0.02, 0, 0.08); for (const d of [-0.085, 0.085]) { g.fillStyle = '#fff'; blob(g, d, -0.08, 0.06); g.fillStyle = '#1b1220'; blob(g, d, -0.075, 0.034); } g.strokeStyle = '#5b5080'; g.lineWidth = 0.035; g.lineCap = 'round'; for (const a of [-0.3, 0, 0.3]) { g.beginPath(); g.moveTo(0, -0.21); g.lineTo(Math.sin(a) * 0.14, -0.35); g.stroke(); } };
const nest = (g, front) => { g.lineCap = 'round'; for (let i = 0; i < 34; i++) { const a = R(i) * 6.283; if (Math.sin(a) > 0 !== front) continue; const X = Math.cos(a) * 0.95, Y = -0.22 + Math.sin(a) * 0.2; g.strokeStyle = ['#6b4a38', '#8a6448', '#4f3630'][i % 3]; g.lineWidth = 0.09; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a + 1.5) * 0.55, Y + Math.sin(a + 1.5) * 0.2 - 0.05); g.stroke(); } if (front) { g.strokeStyle = '#7d5a42'; g.lineWidth = 0.13; g.beginPath(); g.ellipse(0, -0.16, 0.98, 0.22, 0, 0.1, 3.05); g.stroke(); } };

export function makeFinale(wear = 0) {
  let set = null, size = '', confetti = null;
  /** Builds a stretch of a world to fly over, or the ground around the nest */
  function make(id, w, h, ts) {
    const cols = w / ts; if (id < 0) { const L = build('nest', 'nest', 18, (b) => b.g(Math.ceil(cols) + 30, 6)); return { id, L, land: terrain(L, ts, true), sky: backdrop('nest', w, h) }; }
    const leg = LEGS[id], from = Math.ceil(cols * 0.62), sky = leg.world === 5, sea = leg.world === 1, spots = [], L = build('flight', leg.theme, 18, (b) => { if (sky) b.sky(); b.g(from - 2, 5); leg.cast.forEach(([ch, up], i) => { if (sky || sea) b.gap(3, sea ? 2 : 0); else if (i % 2) b.g(2, 6); const wide = sky || sea ? 7 : 6; b.g(wide, 5); const x = b.at(3, 0)[0]; spots.push(x + 0.5); if (ch === '*') b.orb(3, up, 1.1, 3.2); else b.p(3, up, ch); if (i % 2) b.p(1, 0, 'o'); }); b.g(Math.ceil(cols) + 8, 5); });
    cast([L], leg.world); L.goal = { x: -99, y: 0 }; L.start = { x: 4, y: 1.5 }; const s = begin(L); return { id, leg, L, s, spots, land: terrain(L, ts, true), sky: backdrop(leg.theme, w, h), x: 0, acc: 0 };
  }
  function flyers(g, x, y, t, k = 1, gap = 3.9) { // the fox, the king and the chick, in the air
    const put = (X, Y, sx, sy, f) => { g.save(); g.translate(X, Y); g.scale(sx, sy); f(); g.restore(); };
    put(x - gap + Math.sin(t * 0.9) * 0.4, y + 0.2 + Math.sin(t * 1.4) * 0.35, -0.86 * k, 0.86 * k, () => FOES.king(g, { mode: 'hover', clock: 0 }, t)); const a = t * 1.5; put(x + 2.6 + Math.cos(a) * 0.9, y - 1 + Math.sin(a * 1.3) * 0.8, k * 1.15, k * 1.15, () => chick(g, t, 1.2)); put(x, y + Math.sin(t * 1.7) * 0.28, k * 1.1, k * 1.1, () => fox(g, { ...still, glide: 1, air: true, vy: 1, flow: 1, face: 1, time: t, wag: t * 4, spin: t * 2, wear, happy: Math.sin(t * 0.7) > 0.6 }));
  }
  function atNest(g, w, h, ts, t) {
    const cols = w / ts, rows = h / ts, cy = 12 - rows * (rows > cols ? 0.58 : 0.69), cx = 12, top = 12, mid = cx + cols * 0.5, wind = soft((t - 13.6) / 2.2), X = mid + (rows > cols ? -0.5 : 2.4), N = [X, top]; set.sky(g, cx + t * 0.25, cy, ts); g.save(); g.setTransform(ts, 0, 0, ts, -cx * ts, -cy * ts); g.fillStyle = '#8d8f98'; g.globalAlpha = 0.55 * (1 - wind); g.fillRect(cx, cy, cols, rows); g.globalAlpha = 1; if (wind) lines(g, cx - 3, cy + rows * 0.18, cols + 4, rows * 0.45, t, wind, 14); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); set.land.draw(g, cx, cy, cols, rows); g.save(); g.setTransform(ts, 0, 0, ts, -cx * ts, -cy * ts);
    const at = (x, y, sx, sy, f) => { g.save(); g.translate(x, y); g.scale(sx, sy); f(); g.restore(); }, wide = Math.min(1, cols / 20);
    // those who live here, keeping out of the way until the wind comes
    [['guard', -9.4], ['bramble', -7.6], ['guard', 8.4], ['bramble', 10]].forEach(([k, d], i) => { const x = mid + d * Math.max(0.55, wide); if (x < cx - 1 || x > cx + cols + 1) return; at(x, top - Math.abs(Math.sin(t * 5 + i)) * 0.4 * soft((t - 15.5) / 0.6), d < 0 ? -1 : 1, 1, () => FOES[k](g, poser(k, i), t, THEMES.nest, 'nest')); });
    // the pinwheel you leave behind
    const grow = soft((t - 12.2) / 0.7), spin = wind * wind * (t - 13.6) * 5; if (grow) at(X + 1.75, top, 0.62 * grow, 0.62 * grow, () => pinwheel(g, '#ffc928', spin, wind > 0.05, 1.25));
    // the king, by the nest. He looks at the fox, then bows
    const bow = soft((t - 17.8) / 0.7) - soft((t - 20.6) / 0.7), K = X + 4.9 * Math.max(0.72, wide); at(K, top + 0.02, 1.0, 1.0, () => { g.rotate(-bow * 0.55); bird(g, wind > 0.3 && t < 17 ? t * 0.6 : SIT, 1.9, '#241c3b', '#4f3f73', true); });
    at(...N, 1, 1, () => nest(g, false));
    // the chick hops twice and flops. The third time, there's some wind
    const hop = (from, high, len) => { const p = (t - from) / len; return p > 0 && p < 1 ? Math.sin(p * 3.14) * high : 0; }, tries = hop(2.2, 0.75, 0.55) + hop(6.2, 1, 0.65) + hop(7.4, 0.6, 0.5), up = soft((t - 15) / 2.4), a = (t - 15) * 1.7; at(N[0] + Math.sin(a) * 2.6 * up * Math.max(0.6, wide), top - 0.5 - tries - up * (3.4 + Math.sin(t * 2.3) * 0.7), 1.45, 1.45, () => { if (!up && !tries && t > 6.9 && t < 12) g.rotate(Math.sin(t * 3) * 0.06); chick(g, t, tries || up ? 1.3 : 0.25 + 0.5 * Math.max(0, Math.sin(t * 1.3))); }); at(...N, 1, 1, () => nest(g, true));
    // the fox walks in, holds out a pinwheel, and is pleased with herself
    const walk = clamp(t / 1.9), fx = X - (2.9 + (1 - soft(walk)) * 7) * Math.max(0.8, wide) + soft((t - 11.4) / 0.8) * 0.0; at(fx, top + 0.03 - Math.abs(Math.sin(t * 6)) * 0.35 * soft((t - 15.8) / 0.3) * (1 - soft((t - 17.4) / 0.3)), 1.15, 1.15, () => fox(g, { ...still, run: walk < 1 ? 1 : 0, stride: t * 15, wag: t * (t > 15 ? 9 : 3), face: 1, time: t, spin: t * 2, wear, happy: t > 15.2 && t < 21.5 })); if (t > 10.2 && grow < 1) { const p = soft((t - 10.2) / 0.4) * (1 - grow); at(fx + 0.95, top - 0.55, 0.3 * p, 0.3 * p, () => pinwheel(g, '#ffc928', t, false, 1.25)); }
    g.restore();
  }
  function flying(g, w, h, ts, t, dt) {
    const cols = w / ts, rows = h / ts, low = rows > cols ? rows * 0.26 : 0, { s, L, leg } = set, th = THEMES[leg.theme]; set.x = (t - (NEST + set.id * LEG) + 0.7) * SPEED * Math.min(1, Math.max(0.72, cols / 24)); const cx = Math.round(set.x * ts) / ts, cy = 18 - rows + low; set.sky(g, cx + 20, cy, ts); g.save(); g.setTransform(ts, 0, 0, ts, -cx * ts, -cy * ts); lines(g, cx - 2, cy + rows * 0.08, cols + 4, rows * 0.5, t, 0.8, 12); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
    const X = cx + cols * (low ? 0.52 : 0.44), Y = 18 - 5 - Math.min(5.2, rows * 0.44) + (low ? -2.4 : 0);
    for (set.acc = Math.min(0.1, set.acc + dt); set.acc >= DT; set.acc -= DT) { Object.assign(s, { x: Math.min(L.W - 2, X), y: 1.5, vy: 0, vx: 0, hurt: 5, hearts: 3, out: 0, won: 0, ground: false }); for (const f of s.foes) { if (f.kind === 'toadstool') f.up = 40; if (!['orb', 'crow'].includes(f.kind) && Math.abs(f.x - f.x0) > 0.9 && Math.sign(f.x - f.x0) === Math.sign(f.vx)) f.vx *= -1; } step(s, {}); }
    g.save(); g.setTransform(ts, 0, 0, ts, -cx * ts, -cy * ts); set.spots.forEach((x, i) => { g.save(); g.translate(x + 2.4, 13); g.scale(0.95, 0.95); pinwheel(g, th.accent, t * 5 + i, true, 1.1); g.restore(); }); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); set.land.draw(g, cx, cy, cols, rows); g.save(); g.setTransform(ts, 0, 0, ts, -cx * ts, -cy * ts);
    if (th.water) for (let x = Math.floor(cx) - 1; x < cx + cols + 1; x++) if (x >= 0 && x < L.W && L.grid[16 * L.W + x] === 126) { const wave = (q) => 16.2 + Math.sin(q * 1.3 + t * 2.2) * 0.08; g.fillStyle = th.water[0]; g.beginPath(); g.moveTo(x, cy + rows + 1); g.lineTo(x, wave(x)); g.lineTo(x + 0.5, wave(x + 0.5)); g.lineTo(x + 1.02, wave(x + 1)); g.lineTo(x + 1.02, cy + rows + 1); g.fill(); }
    if (leg.world === 0) for (let i = 0; i < 9; i++) { const x = cx - 1 + ((i * 3.7 + t * (0.8 + (i % 3) * 0.3)) % (cols + 2)), y = cy + rows * (0.25 + R(i) * 0.4) + Math.sin(t + i) * 0.4; g.fillStyle = '#ffffff'; blob(g, x, y, 0.07); }
    s.foes.forEach((f, i) => { const near = 1 - clamp((Math.abs(f.x0 - X) - 3.5) / 3), glad = ['orb', 'crow', 'saw', 'sheep'].includes(f.kind) ? 0 : Math.abs(Math.sin(t * 7.5 + i)) * 0.55 * near; g.save(); g.translate(f.x, f.y - glad); g.scale(f.vx > 0 && f.kind !== 'orb' ? -1.35 : 1.35, 1.35); FOES[f.look || f.kind](g, { ...f, sting: 0, stun: 0 }, t + i, th, leg.theme); g.restore(); });
    g.textAlign = 'center'; g.lineJoin = 'round'; set.spots.forEach((x, i) => { g.font = '800 0.62px "Avenir Next", Nunito, "Trebuchet MS", sans-serif'; g.lineWidth = 0.16; g.strokeStyle = '#3b2440'; const y = 14.15; g.strokeText(leg.cast[i][2], x, y); g.fillStyle = '#fff6dc'; g.fillText(leg.cast[i][2], x, y); });
    flyers(g, X, Y, t, 1, low ? 3.5 : 3.9); g.restore();
  }
  const ROWS = [['vulture', 'tinbird', 'owl', 'goose', 'raven', 'gull', 'crow'], ['bramble', 'armadillo', 'saw', 'toadstool', 'sheep', '', 'barrel', 'scorpion', 'burr'], ['urchin', 'frog', 'windup', 'crab', 'beetle', 'hedgehog', 'sparky', 'cricket', 'guard']];
  function together(g, w, h, ts, t, aside) {
    const tall = h > w, k = aside * (tall ? 1 : 1), cx = w * (tall ? 0.5 : 0.5 + 0.17 * k), u = Math.min(tall ? w / 17 : w / 27, h / (tall ? 24 : 14)) * (tall ? 1 : 1 - 0.13 * k), base = h * (tall ? 0.47 : 0.8), th = THEMES.hills; set.sky(g, 30 + t * 0.12, 1, ts); const age = t - HOME;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.scale(u, u); lines(g, -2, (h / u) * 0.05, w / u + 4, (h / u) * 0.4, t, 0.8, 14); g.restore();
    const hill = (up, half, c, edge) => { const y = base - up * u; g.fillStyle = c; g.beginPath(); g.moveTo(cx - half * u - w, h); g.quadraticCurveTo(cx - half * u * 0.9, y + u * 0.1, cx, y); g.quadraticCurveTo(cx + half * u * 0.9, y + u * 0.1, cx + half * u + w, h); g.fill(); g.strokeStyle = edge; g.lineWidth = u * 0.13; g.stroke(); }, ground = (x, up, half) => up - 0.07 * x * x * (9 / half) * 0.12;
    const place = (x, y, s, f) => { g.save(); g.translate(cx + x * u, base - y * u); g.scale(u * s, u * s); f(); g.restore(); }, come = (n) => soft((age - 0.5 - n * 0.07) * 2.2);
    for (let i = 0; i < 9; i++) { const x = (i - 4) * 3.1; place(x, 3.6 - Math.abs(x) * 0.06, 1.25, () => pinwheel(g, i === 4 ? '#ffc928' : THEMES[['meadow', 'shore', 'dunes', 'dusk', 'hills', 'brass', 'isles', 'thorns', 'harbour'][i]].accent, t * 4 + i, true, 1.1)); }
    hill(3.2, 13, '#7fb43c', '#b9dd66'); ROWS[1].forEach((n, i) => { if (!n) return; // the chick's place
      const x = (i - 4) * 2.45, a = come(i + 4); place(x, 3.0 - x * x * 0.012 + Math.abs(Math.sin(t * 4.4 + i * 0.7)) * 0.42 * a - (1 - a) * 3, 1.32 * (x > 0 ? 1 : 1), () => { g.scale(x > 0 ? 1 : -1, 1); FOES[n](g, poser(n, i), t + i, th, 'hills'); }); });
    ROWS[0].forEach((n, i) => { const x = (i - 3) * 3.5 + Math.sin(t * 0.9 + i) * 0.4, a = come(i + 10); place(x, 6.6 + (i % 2) * 0.9 + Math.sin(t * 1.6 + i * 2) * 0.35 + (1 - a) * 6, 1.25, () => { g.scale(x > 0 ? 1 : -1, 1); FOES[n](g, { ...poser('crow', i) }, t + i * 0.4, th, 'hills'); }); });
    hill(1.2, 15, '#8ebf3e', '#c9e566'); [...ROWS[2]].forEach((n, i) => { const side = i < 5 ? -1 : 1, j = i < 5 ? i : i - 5, x = side * ((side < 0 ? 3.2 : 5.6) + j * 2.05), a = come(i); place(x, 1.05 - x * x * 0.01 + Math.abs(Math.sin(t * 5 + i)) * 0.5 * a - (1 - a) * 3, 1.42, () => { g.scale(x > 0 ? 1 : -1, 1); FOES[n](g, poser(n, i), t + i, th, 'hills'); }); });
    ['star', 'jelly', 'scarab', 'plume'].forEach((n, i) => { const a = t * 0.8 + (i / 4) * 6.283; place(Math.cos(a) * 3.3, 5.2 + Math.sin(a) * 1, 1.05 * come(8 + i), () => FOES[n](g, poser('orb', i), t, th, 'hills')); });
    // the king beside the fox, with the chick on his head
    const nod = Math.sin(t * 1.4) * 0.04, a = come(2); place(3.5, 0.9 - (1 - a) * 4, 1.5, () => { g.rotate(nod); bird(g, SIT, 1.35, '#241c3b', '#4f3f73', !((wear >> 6) & 1)); }); const jump = Math.max(0, Math.sin(t * 2.1)); place(2.95, ((wear >> 6) & 1 ? 2.78 : 3.3) + jump * 0.55 - (1 - a) * 4, 1.5, () => chick(g, t, 0.3 + jump));
    place(0, 0.72 + Math.max(0, Math.sin(t * 3.2)) * 0.45 - (1 - come(0)) * 4, 1.9, () => fox(g, { ...still, wag: t * 9, face: 1, time: t, spin: t * 2, wear, happy: true }));
    g.fillStyle = '#6fa22f'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, base + u * 1.2); g.quadraticCurveTo(cx, base - u * 0.9, w, base + u * 1.4); g.lineTo(w, h); g.fill(); for (let i = 0; i < 70; i++) { const x = R(i, 3) * w, y = base + u * (1 + R(i, 4) * 6), z = u * (0.25 + R(i, 5) * 0.3); g.strokeStyle = i % 3 ? '#8ebf3e' : '#5b8a26'; g.lineWidth = u * 0.07; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(t * 2 + x) * z * 0.4 + z * 0.3, y - z); g.stroke(); }
    confetti ||= Array.from({ length: 90 }, (_, i) => i); for (const i of confetti) { const p = (t * (0.07 + R(i, 6) * 0.06) + R(i, 7)) % 1, x = ((R(i, 8) + Math.sin(t * 0.7 + i) * 0.015 + p * 0.12) % 1) * w; g.globalAlpha = clamp(age - 0.6) * 0.95; g.save(); g.translate(x, p * h * 1.05 - 10); g.rotate(t * 2 * (R(i, 9) - 0.5) * 5 + i); g.fillStyle = ['#ff6f59', '#ffd23f', '#19b5a5', '#fff6dc', '#5f8ee0'][i % 5]; const z = u * 0.17; g.fillRect(-z, -z * 0.5, z * 2, z * Math.abs(Math.sin(t * 4 + i))); g.restore(); } g.globalAlpha = 1; g.restore();
  }
  /** Banks of cloud that close over the screen at each change of scene */
  function clouds(g, w, h, t) {
    let d = 9; for (let i = 0; i <= LEGS.length; i++) { const q = t - (NEST + i * LEG); if (Math.abs(q) < Math.abs(d)) d = q; } if (Math.abs(d) > 0.85) return; const k = d / 0.85, r = Math.max(w, h) * 0.2, x = -k * (w + r * 3.2) + w / 2; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#f4f8ff'; g.fillRect(x - w * 0.62, 0, w * 1.24, h); for (let i = 0; i < 8; i++) for (const e of [-1, 1]) { g.fillStyle = i % 2 ? '#ffffff' : '#e6eefb'; blob(g, x + e * (w * 0.62 + (i % 3) * r * 0.16), (i / 7) * h, r * (0.62 + (i % 3) * 0.13)); } g.restore();
  }
  return {
    /** `aside` is 0 to 1: how far everyone has moved over to make room for the card */
    draw(g, { w, h, ts, t, dt, aside = 0 }) {
      const id = t < NEST ? -1 : t < HOME ? Math.floor((t - NEST) / LEG) : 99, key = `${w},${h},${ts}`; if (id < 0) ts = Math.round(ts * (h > w ? 1.12 : 1.5) * 8) / 8; if (!set || set.id !== id || size !== key) { size = key; set = id === 99 ? { id, sky: backdrop('hills', w, h) } : make(id, w, h, ts); }
      if (id < 0) atNest(g, w, h, ts, t); else if (id < 99) flying(g, w, h, ts, t, dt); else together(g, w, h, ts, t, aside); if (t < HOME + 1) clouds(g, w, h, t); g.setTransform(1, 0, 0, 1, 0, 0);
      if (t < 1) { g.fillStyle = `rgba(27,20,51,${1 - t})`; g.fillRect(0, 0, w, h); }
    },
  };
}
export const worldName = (w) => [`World ${w + 1}`, STORY[w].name];
