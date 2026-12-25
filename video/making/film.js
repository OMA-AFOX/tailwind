// The launch video, scene by scene. render.py opens the game, adds this, and asks for one frame at a time.
// Cuts land on the bars of score.py: a bar is 1.875 seconds.
export const BAR = 1.875, FPS = 60, LONG = 55.5;
const clip = (n) => ({ clip: n }), map = (world, done = 56) => ({ map: world, done });
/** [bars, what to show] */
export const SCENES = [
  [2, { title: 'before' }], [2, { king: 'crow', from: 62 }], [2, clip('1.1')], [2, clip('3.0')], [2, clip('13.0')], [2, clip('18.1')], [2, clip('30.0')], [2, clip('36.0')], [2, clip('45.0')], [2, clip('52.0')],
  [2, { king: 'k24' }], [2, { king: 'k56b' }], [1, map(3)], [1, map(5)], [3.6, { title: 'after' }],
];
const NAMES = ['The Windy Island', 'The Drowned Castle', 'The Glass Desert', 'The Lantern Forest', 'The Clockwork City', 'The Islands in the Sky', 'The Nest'];
/** [from bar, to bar, words, how] */
const WORDS = [
  [0.3, 1.85, 'This island ran on wind.', 'low'], [2.3, 3.85, 'One crow took it all.', 'low'], [4.1, 5.9, 'Tailwind', 'title'], [6.15, 7.85, ['Run.', 'Jump.', 'Glide.'], 'beats'],
  ...NAMES.slice(1).map((w, i) => [8.15 + i * 2, 9.85 + i * 2, `World ${i + 2}: ${w}`, 'pill']),
  [20.3, 21.85, 'He won’t give it back nicely.', 'low'], [24.1, 25.9, 'Bring back the wind.', 'low'], [26.15, 99, 'Tailwind', 'end'],
];
const INK = '#3b2440', ease = (x) => 1 - (1 - Math.max(0, Math.min(1, x))) ** 3;
let clips, stage, out, g, now = -1, at = -1, clock = 0;
const starts = []; { let b = 0; for (const [n] of SCENES) { starts.push(b); b += n; } }
function text(words, x, y, size, k = 1, align = 'center') {
  g.save(); g.translate(x, y); g.scale(k, k); g.font = `900 ${size}px Nunito, Inter, "Trebuchet MS", sans-serif`; g.letterSpacing = `${-size * 0.035}px`; g.textAlign = align; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  g.shadowColor = '#3b244090'; g.shadowBlur = size * 0.4; g.strokeStyle = INK; g.lineWidth = size * 0.13; g.strokeText(words, 0, size * 0.055); g.shadowBlur = 0; g.fillStyle = INK; g.fillText(words, 0, size * 0.075); g.fillStyle = '#ffffff'; g.fillText(words, 0, 0); g.restore();
}
function pill(words, x, y, size, k, fill = '#fff6dc', ink = INK) { g.save(); g.translate(x, y); g.scale(k, k); g.font = `800 ${size}px Nunito, Inter, sans-serif`; const w = g.measureText(words).width + size * 1.3, h = size * 1.75; g.fillStyle = '#3b244055'; g.beginPath(); g.roundRect(-w / 2, -h / 2 + 7, w, h, 14); g.fill(); g.fillStyle = fill; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 14); g.fill(); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(words, 0, size * 0.05); g.restore(); }
const buttons = (b) => ({ left: !!(b & 1), right: !!(b & 2), jump: !!(b & 4), press: !!(b & 8) });
function every(moves, long) { const all = []; let k = 0, b = 0; for (let t = 0; t < long; t++) { if (moves[k]?.[0] === t) b = moves[k++][1]; all.push(buttons(b)); } return all; }
export async function setup(list) {
  clips = list; stage = document.getElementById('stage'); out = document.createElement('canvas'); out.width = 1920; out.height = 1080; g = out.getContext('2d', { alpha: false }); const { LEVELS } = await import('../../levels.js'), t = window.__tailwind; window.__levels = LEVELS;
  t.save = { ...t.save, done: 56, seen: 0x3fff, feathers: Array(56).fill(7), best: Array(56).fill(60), off: 0 }; for (const w of [900, 800]) await document.fonts.load(`${w} 40px Nunito`).catch(() => {});
}
const SETTLE = 50; // steps played before a shot starts, so the camera has caught up with the fox
const tick = () => window.__tick((clock += 1000 / FPS));
function show(i) {
  const t = window.__tailwind, scene = SCENES[i][1], all = (n) => Array(56).fill(n); t.auto = null; t.zoom = 1.12;
  if (scene.title) { const done = scene.title === 'after'; t.save = { ...t.save, done: done ? 56 : 0, off: 127, feathers: all(done ? 7 : 0) }; t.at = 0; t.title(); for (let k = 0; k < 3; k++) tick(); return; }
  t.save = { ...t.save, done: 56, off: 127, feathers: all(0) };
  if (scene.map != null) { t.save = { ...t.save, feathers: all(7) }; t.at = scene.map * 8 + 2; t.toMap(); for (let k = 0; k < 3; k++) tick(); for (let k = 0; k < 3; k++) dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight' })); for (let k = 0; k < 20; k++) tick(); return; }
  const id = scene.clip ?? scene.king, [a, b] = id.split('.'), c = scene.clip ? clips[a][b] : clips[id], n = id === 'crow' ? 8 : parseInt(id.replace('k', '')), from = Math.max(0, (scene.from ?? c.from) - SETTLE); t.auto = every(c.moves, from + SETTLE + 300);
  if (scene.clip) t.startLevel(n - 1, { moves: c.moves.filter((m) => m[0] < from), steps: from });
  else { t.startLevel(n - 1); const s = t.s, L = window.__levels[n - 1], ks = s.foes.filter((f) => f.kind === 'king'), k = ks[c.which], at = L.checks.filter((q) => q.x < (k.spots ? k.from + 6 : k.from)).at(-1) || L.start; Object.assign(s, { x: at.x, y: at.y, check: { ...at }, safe: { ...at } }); for (let j = 0; j < c.which; j++) ks[j].dead = 999; for (let j = 0; j < from; j++) window.__step(s, t.auto[s.t] || {}); s.news = []; dispatchEvent(new Event('resize')); }
  for (let k = 0; k < SETTLE; k++) tick();
}
/** Where to start playing so that the fade into frame `f` has something to fade from */
export const before = (f) => Math.ceil((starts[Math.max(0, starts.findLastIndex((b) => b * BAR * FPS <= f + 1e-6) - 1)]) * BAR * FPS - 1e-6);
/** Frame `f` of the whole film. Frames have to be asked for in order within a scene */
const FADE = 14; let held = null;
export function frame(f) {
  const bar = f / FPS / BAR; let i = starts.findLastIndex((b) => b <= bar + 1e-6);
  if (i !== at) { if (at >= 0 && i === at + 1) { held ||= Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 }); held.getContext('2d').drawImage(stage, 0, 0, 1920, 1080); } at = i; show(i); }
  tick(); g.drawImage(stage, 0, 0, 1920, 1080); const age = f - Math.ceil(starts[i] * BAR * FPS - 1e-6); if (held && i && age < FADE) { const x = 1 - (age + 1) / (FADE + 1); g.globalAlpha = x * x * (3 - 2 * x); g.drawImage(held, 0, 0); g.globalAlpha = 1; }
  for (const [a, b, words, how] of WORDS) {
    if (bar < a || bar > b) continue; const come = (n) => ease((bar - n) * 5), leave = Math.max(0, Math.min(1, (b - bar) * 7)), show = (n, draw) => { const k = come(n); if (bar > n) { g.globalAlpha = k * leave; draw((1 - k) * 26); g.globalAlpha = 1; } };
    if (how === 'low') show(a, (y) => text(words, 960, 930 + y, 88)); if (how === 'title') show(a, (y) => text(words, 960, 330 + y, 270)); if (how === 'pill') show(a, (y) => pill(words, 960, 975 + y, 44, 1));
    if (how === 'beats') words.forEach((w, k) => show(a + k * 0.5, (y) => text(w, 560 + k * 400, 240 + y, 124)));
    if (how === 'end') { show(a, (y) => text('Tailwind', 560, 430 + y, 215)); show(a + 0.5, (y) => text('Seven worlds, free in your browser', 560, 545 + y, 50)); show(a + 1, (y) => pill('afox.im/experiments/tailwind', 560, 650 + y, 38, 1)); }
  }
  const left = LONG - f / FPS; if (left < 0.7) { g.fillStyle = `rgba(59,36,64,${1 - left / 0.7})`; g.fillRect(0, 0, 1920, 1080); } return out;
}
