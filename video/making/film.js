// The launch video, scene by scene. render.py opens the game, adds this, and asks for one frame at a time.
// Cuts land on the bars of score.py: a bar is 1.875 seconds.
export const BAR = 1.875, FPS = 60, LONG = 55.5;
const clip = (n) => ({ clip: n }), map = (world, done = 56) => ({ map: world, done });
/** [bars, what to show] */
export const SCENES = [
  [2, { title: true }], [2, { king: 'k8' }], [2, clip(1)], [2, clip(3)],
  [1, clip(11)], [1, clip(12)], [1, clip(17)], [1, clip(20)], [1, clip(25)], [1, clip(27)], [1, clip(35)], [1, clip(36)], [1, clip(41)], [1, clip(43)], [1, clip(49)], [1, clip(51)],
  [1, { king: 'k16' }], [1, { king: 'k24' }], [1, { king: 'k40' }], [1, { king: 'k56' }],
  [0.5, map(1)], [0.5, map(2)], [0.5, map(4)], [0.5, map(5)], [3.7, { ending: 1 }],
];
/** [from bar, to bar, words, how] */
const W = ['', 'The Drowned Castle', 'The Glass Desert', 'The Lantern Forest', 'The Clockwork City', 'The Islands in the Sky', 'The Nest'];
const WORDS = [
  [0.25, 1.9, 'This island ran on wind.', 'low'], [2.35, 3.95, 'Then a crow stole it.', 'low'], [4.1, 5.95, 'Tailwind', 'title'], [6.1, 7.95, ['Run.', 'Jump.', 'Glide.'], 'beats'],
  ...[1, 2, 3, 4, 5, 6].map((w) => [6.1 + w * 2, 7.95 + w * 2, W[w], 'world', w + 1]),
  [20.1, 23.95, 'He’s waiting at the end of every one.', 'high'], [24.05, 25.0, 'Seven worlds. 56 levels.', 'low'], [25.05, 25.98, 'A new tune in every one.', 'low'], [26.15, 99, 'Tailwind', 'end'],
];
const INK = '#3b2440', ease = (x) => 1 - (1 - Math.max(0, Math.min(1, x))) ** 3, back = (x) => { x = Math.max(0, Math.min(1, x)); return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; };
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
function show(i) {
  const t = window.__tailwind, scene = SCENES[i][1]; t.auto = null; t.zoom = 1.12;
  if (scene.title) { const v = t.save; t.save = { ...v, done: 8, off: 127, feathers: Array(56).fill(0) }; t.at = 0; t.toMap(); window.__wear = v; document.body.dataset.mode = 'title'; return; }
  if (window.__wear) { t.save = window.__wear; window.__wear = null; } t.save = { ...t.save, off: 127 };
  if (scene.map != null) { t.save = { ...t.save, feathers: Array(56).fill(7) }; t.at = scene.map * 8 + 3; t.toMap(); return; }
  if (scene.ending != null) { t.save = { ...t.save, off: 126 }; t.ending(0, 2); return; }
  const c = clips[scene.clip ?? scene.king], n = scene.clip ?? Number(scene.king.slice(1)); t.auto = every(c.moves, c.from + c.len + 60);
  if (scene.clip) t.startLevel(n - 1, { moves: c.moves.filter((m) => m[0] < c.from), steps: c.from });
  else { t.startLevel(n - 1); const s = t.s, L = window.__levels[n - 1], ks = s.foes.filter((f) => f.kind === 'king'), k = ks[c.which], from = L.checks.filter((q) => q.x < (k.spots ? k.from + 6 : k.from)).at(-1) || L.start; Object.assign(s, { x: from.x, y: from.y, check: { ...from }, safe: { ...from } }); for (let j = 0; j < c.which; j++) ks[j].dead = 999; for (let j = 0; j < c.from; j++) window.__step(s, t.auto[s.t] || {}); }
}
/** Frame `f` of the whole film. Frames have to be asked for in order within a scene */
export function frame(f) {
  const bar = f / FPS / BAR; let i = starts.findLastIndex((b) => b <= bar + 1e-6); if (i !== at) { at = i; show(i); for (let k = 0; k < 2; k++) window.__tick((clock += 1000 / FPS)); }
  window.__tick((clock += 1000 / FPS)); g.drawImage(stage, 0, 0, 1920, 1080); const beat = (n) => back((bar - n) * 7), leave = (to) => Math.max(0, Math.min(1, (to - bar) * 12));
  for (const [a, b, words, how, n] of WORDS) {
    if (bar < a || bar > b) continue; g.globalAlpha = leave(b); if (how === 'low' || how === 'high') text(words, 960, how === 'low' ? 925 : 190, 92, 0.9 + 0.1 * beat(a)); if (how === 'title') text(words, 960, 330, 280, 0.6 + 0.4 * beat(a));
    if (how === 'beats') words.forEach((w, k) => { if (bar > a + k * 0.5) text(w, 480 + k * 480, 250, 140, 0.6 + 0.4 * beat(a + k * 0.5)); }); if (how === 'world') { const k = 0.8 + 0.2 * beat(a); pill(`World ${n}`, 960, 818, 36, k, '#ffd23f'); text(words, 960, 940, 96, k); }
    if (how === 'end') { text('Tailwind', 480, 420, 215, 0.6 + 0.4 * beat(a)); if (bar > a + 0.5) text('Seven worlds, free in your browser', 480, 540, 50, 0.85 + 0.15 * beat(a + 0.5)); if (bar > a + 1) pill('afox.im/experiments/tailwind', 480, 650, 38, 0.8 + 0.2 * beat(a + 1)); } g.globalAlpha = 1;
  }
  const from = starts[i], age = (bar - from) * BAR; if (i && age < 0.1) { g.fillStyle = `rgba(255,250,235,${0.5 * (1 - age / 0.1)})`; g.fillRect(0, 0, 1920, 1080); } const left = LONG - f / FPS; if (left < 0.7) { g.fillStyle = `rgba(59,36,64,${1 - left / 0.7})`; g.fillRect(0, 0, 1920, 1080); } return out;
}
