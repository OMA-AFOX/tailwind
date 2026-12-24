// Plays every level by searching ahead, to prove each one can be finished and each feather can be reached.
import { TILE, begin, copy, step } from './game.js';
import { LEVELS } from './levels.js';
const MOVES = [{ right: 1 }, { right: 1, jump: 1 }, { jump: 1 }, {}, { left: 1 }, { left: 1, jump: 1 }], ODDS = [0, 0, 0, 1, 1, 1, 1, 2, 3, 4, 5, 5];
/** Places that change with time count as different places, so the search learns to wait for a tide or a beat */
const phase = (L, s) => (L.tide ? `,${Math.floor(s.t / 60 / L.tide.time * 6) % 6}` : '') + (L.beat ? `,${Math.floor(s.t / L.beat / 2) % 4}` : '') + (L.clouds ? `,${Math.floor(s.t / 75) % 6}` : '') + (L.glow ? `,${Math.ceil(s.lit / 100)}` : '');
/** The `n` places that look best: near the target, and not tried too often */
function nearest(list, n) { const out = []; let worst = Infinity; for (const p of list) { const v = p.c + p.seen * 0.25; if (out.length === n && v >= worst) continue; let i = out.length; while (i && out[i - 1].c + out[i - 1].seen * 0.25 > v) i--; out.splice(i, 0, p); if (out.length > n) out.pop(); const w = out.at(-1); worst = w.c + w.seen * 0.25; } return out; }
/** Keeps a copy of the game at every place reached, picks one (mostly near the target), tries random buttons from there, and repeats. */
export function solve(level, target, max = 160000, seed = 7, from = begin(level)) {
  const roll = () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; }, aim = target == null ? level.goal : typeof target === 'number' ? level.feathers[target] : null, cells = new Map(), list = [];
  const cost = (s, goal = aim || target.at(s)) => Math.abs(goal.x - s.x) + (Math.abs(goal.x - s.x) < 14 ? Math.abs(goal.y - s.y) * 0.8 : 0), extra = level.tide || level.clouds || level.beat || level.glow || level.chase, key = (s) => `${Math.floor(s.x)},${Math.floor(s.y)},${s.ground ? 1 : 0},${s.gliding ? 1 : 0}${extra ? phase(level, s) : ''}`;
  const add = (s, path) => { const k = key(s), old = cells.get(k), v = { s, path, c: cost(s), seen: old?.seen ?? 0, k }; if (old) { if (s.t < old.s.t - 40 && s.hearts >= old.s.hearts) { list[old.i] = v; v.i = old.i; cells.set(k, v); } return; } v.i = list.length; list.push(v); cells.set(k, v); };
  add(copy(from), null); let n = 0, front = [];
  while (n < max) {
    if (n % 40 < 12 || !front.length) front = nearest(list, 12);
    const pick = roll() < 0.8 ? front[Math.floor(roll() * front.length)] : list[Math.floor(roll() * list.length)]; pick.seen++; let s = copy(pick.s), path = pick.path;
    for (let m = 0; m < 9; m++) {
      const i = ODDS[Math.floor(roll() * ODDS.length)], frames = 3 + Math.floor(roll() ** 2 * 34); n++; let bad = false, k = 0;
      for (; k < frames && !bad; k++) { step(s, MOVES[i]); bad = s.out || s.hurt > 90; if (aim ? (target != null ? s.feathers & (1 << target) : s.won) : target.done(s)) return { ok: true, s, n, time: s.t / 60, path: { i, k: k + 1, up: path } }; }
      if (bad) break; path = { i, k, up: path }; add(copy(s), path);
    }
  }
  const best = list.reduce((p, q) => (q.c < p.c ? q : p)); return { ok: false, far: best.s.x, best: best.c, at: [best.s.x, best.s.y], n };
}
export const moves = (r) => { const out = []; for (let p = r.path; p; p = p.up) out.push(p); return out.reverse().flatMap((p) => Array(p.k).fill(MOVES[p.i])); };
/** A level with the Crow King gone and his gates open, for finding the way through */
export const calm = (L) => ({ ...L, foes: L.foes.filter((f) => f.kind !== 'king'), grid: L.grid.map((t) => (t === TILE.gate ? 0 : t)), chase: L.chase });
/** Tries a few different searches before giving up */
export const tries = (f, n = 5) => { let r; for (let k = 1; k <= n; k++) if ((r = f(k * 31)).ok) return r; return r; };
/** Lands on a king who won't stay put, for the chase in World 6. Finds a way to each hit in turn */
export function hunt(level, seed = 31) { let s = begin(level), hits = 0; const king = (q) => q.foes.find((f) => f.kind === 'king'); while (!king(s).dead) { const hp = king(s).hp, r = tries((k) => solve(level, { at: king, done: (q) => king(q).hp < hp }, 300000, seed + k, s), 6); if (!r.ok) return { won: false, hits, at: r.at }; s = r.s; hits++; } return { won: true, hits, time: s.t / 60, s }; }
/** Fights the king: keep away while he aims, then jump on him when he's stuck */
export function fight(level) {
  const s = begin(level), f = s.foes.find((q) => q.kind === 'king'); s.x = f.from + 1; s.y = f.y0; s.check = s.safe = { x: s.x, y: s.y }; let hits = 0;
  for (let i = 0; i < 60 * 90 && !s.won; i++) {
    const k = s.foes.find((q) => q.kind === 'king'), wave = s.foes.some((w) => w.kind === 'wave' && !w.dead && Math.abs(w.x - s.x) < 1.6 && Math.abs(w.x + w.vx * 0.1 - s.x) < Math.abs(w.x - s.x)); let go = {};
    if (k.dead) go = { right: 1 }; else if (k.mode === 'stuck') { const d = k.x - s.x; go = { right: d > 0.2, left: d < -0.2, jump: (Math.abs(d) < 3.6 && s.vy <= 0.1) || !s.ground && s.vy < 0 }; } else { const mid = (k.from + k.to) / 2; if (k.mode === 'aim' || k.mode === 'dive') go = k.x < mid ? { right: 1 } : { left: 1 }; if (Math.abs(s.x - k.x) > 4) go = {}; if (wave) go.jump = true; }
    step(s, go); if (s.news.some((q) => q.kind === 'hurt')) hits++;
  }
  return { won: !!s.won, hits, time: s.t / 60 };
}
if (typeof process !== 'undefined' && process.argv[1]?.endsWith('solve.mjs')) {
  const [, , which = `1-${LEVELS.length}`] = process.argv, list = which.split(',').flatMap((q) => { const [a, b = a] = q.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
  for (const n of list) {
    const L = LEVELS[n - 1], play = calm(L), t = Date.now(), r = tries((k) => solve(play, null, 300000, k), 4), fs = L.feathers.map((_, i) => tries((k) => solve(play, i, 300000, k), 4)); let seeds = 0; for (const g of L.grid) if (g === TILE.seed) seeds++;
    console.log(`${n} ${L.name}: ${L.W} wide, ${L.foes.length} foes, ${seeds} seeds | finish ${r.ok ? r.time.toFixed(1) + 's' : `FAILS at ${r.at.map((q) => q.toFixed(1))} of ${L.goal.x}`} | feathers ${fs.map((f, k) => (f.ok ? 'ok' : `NO(${L.feathers[k].x},${L.feathers[k].y} best ${f.at.map((q) => q.toFixed(1))})`)).join(' ')} | ${((Date.now() - t) / 1000).toFixed(1)}s`);
  }
}
