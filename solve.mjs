// Plays every level by searching ahead, to prove each one can be finished and each feather can be reached.
import { TILE, begin, copy, step } from './game.js';
import { LEVELS } from './levels.js';
const MOVES = [{ right: 1 }, { right: 1, jump: 1 }, { jump: 1 }, {}, { left: 1 }, { left: 1, jump: 1 }], ODDS = [0, 0, 0, 1, 1, 1, 1, 2, 3, 4, 5, 5];
/** Keeps a copy of the game at every place reached, picks one (mostly near the target), tries random buttons from there, and repeats. */
export function solve(level, target, max = 160000, seed = 7, from = begin(level)) {
  const roll = () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; }, goal = target == null ? level.goal : level.feathers[target], cells = new Map(), list = [];
  const cost = (s) => Math.abs(goal.x - s.x) + (Math.abs(goal.x - s.x) < 14 ? Math.abs(goal.y - s.y) * 0.8 : 0), key = (s) => `${Math.floor(s.x)},${Math.floor(s.y)},${s.ground ? 1 : 0},${s.gliding ? 1 : 0}`;
  const add = (s, path) => { const k = key(s), old = cells.get(k), v = { s, path, c: cost(s), seen: old?.seen ?? 0, k }; if (old) { if (s.t < old.s.t - 40 && s.hearts >= old.s.hearts) { list[old.i] = v; v.i = old.i; cells.set(k, v); } return; } v.i = list.length; list.push(v); cells.set(k, v); };
  add(copy(from), null); let n = 0, front = [];
  while (n < max) {
    if (n % 40 < 12 || !front.length) front = [...list].sort((p, q) => p.c + p.seen * 0.25 - q.c - q.seen * 0.25).slice(0, 12);
    const pick = roll() < 0.8 ? front[Math.floor(roll() * front.length)] : list[Math.floor(roll() * list.length)]; pick.seen++; let s = copy(pick.s), path = pick.path;
    for (let m = 0; m < 9; m++) {
      const i = ODDS[Math.floor(roll() * ODDS.length)], frames = 3 + Math.floor(roll() ** 2 * 34); n++; let bad = false, k = 0;
      for (; k < frames && !bad; k++) { step(s, MOVES[i]); bad = s.out || s.hurt > 90; if (target != null ? s.feathers & (1 << target) : s.won) return { ok: true, s, n, time: s.t / 60, path: { i, k: k + 1, up: path } }; }
      if (bad) break; path = { i, k, up: path }; add(copy(s), path);
    }
  }
  const best = list.reduce((p, q) => (q.c < p.c ? q : p)); return { ok: false, far: best.s.x, best: best.c, at: [best.s.x, best.s.y], n };
}
export const moves = (r) => { const out = []; for (let p = r.path; p; p = p.up) out.push(p); return out.reverse().flatMap((p) => Array(p.k).fill(MOVES[p.i])); };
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
  const only = process.argv[2]; for (const [i, L] of LEVELS.entries()) {
    if (only && !only.split(',').includes(String(i + 1))) continue; const king = L.foes.find((f) => f.kind === 'king'), play = king ? { ...L, foes: L.foes.filter((f) => f !== king) } : L, t = Date.now(), r = solve(play); let seeds = 0; for (const g of L.grid) if (g === TILE.seed) seeds++;
    const fs = L.feathers.map((_, k) => solve(play, k)); console.log(`${i + 1} ${L.name}: ${L.W} wide, ${L.foes.length} foes, ${seeds} seeds, ${L.feathers.length} feathers | finish ${r.ok ? r.time.toFixed(1) + 's' : `FAILS at x=${r.far.toFixed(1)} of ${L.goal.x}`} | feathers ${fs.map((f, k) => (f.ok ? 'ok' : `NO(${L.feathers[k].x},${L.feathers[k].y} best ${f.at.map((q) => q.toFixed(1))})`)).join(' ')} | ${((Date.now() - t) / 1000).toFixed(1)}s`);
    if (king) console.log('  king:', JSON.stringify(fight(L)));
  }
}
