// Two stand-ins for a player, for measuring how hard things are. Both plan a second or two ahead, then press buttons late and for slightly the wrong time, the way people do.
//   node bots.mjs play 9-16      plays levels, coming back after every fall, and counts the falls
//   node bots.mjs fight          fights every Crow King
//   node bots.mjs feathers 47    goes for each golden feather from the checkpoint before it, and counts the tries it takes
import { begin, copy, step } from './game.js';
import { LEVELS } from './levels.js';
import { calm as empty, moves, solve } from './solve.mjs';
const MOVES = [{ right: 1 }, { right: 1, jump: 1 }, { jump: 1 }, {}, { left: 1 }, { left: 1, jump: 1 }], dice = (seed) => () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
/** Tries `tries` made-up plans from here and returns the best. Plans are lists of [move, frames] */
function plan(s, score, roll, tries, ahead, keep, hints = []) {
  let best = null, top = -Infinity; for (let n = 0; n < tries; n++) {
    let p; if (!n && keep?.length) p = keep; else if (n && n <= hints.length) p = hints[n - 1]; else { p = []; let left = ahead; const hold = roll() < 0.25; while (left > 0) { const k = 5 + Math.floor(roll() * 38); p.push([hold ? [1, 1, 1, 2, 5][Math.floor(roll() * 5)] : Math.floor(roll() * 6), k]); left -= k; } } // people often hold jump and just steer
    const c = copy(s); let t = 0, sum = 0; outer: for (const [m, k] of p) for (let i = 0; i < k; i++) { step(c, MOVES[m]); sum = score(c, t, sum); if (++t >= ahead || c.won) break outer; }
    const v = score(c, -1, sum); if (v > top) { top = v; best = p; }
  } return best;
}
/** Beats the king (or tries to) from the edge of his arena. `slip` is how clumsy the player is */
export function duel(level, which = 0, { seed = 5, plans = 50, slip = 0, most = 150, each } = {}) { // `each` is told what was pressed at every step
  const s = begin(level), kings = s.foes.filter((f) => f.kind === 'king'), at = s.foes.indexOf(kings[which]), K = () => s.foes[at], k0 = kings[which], roll = dice(seed); let hits = 0, falls = 0;
  const from = level.checks.filter((c) => c.x < (k0.spots ? k0.from + 6 : k0.from)).at(-1) || level.start; Object.assign(s, { x: from.x, y: from.y, check: { ...from }, safe: { ...from } }); for (let i = 0; i < which; i++) kings[i].dead = 999; const start = s.t; let p = null, wait = 0;
  while (!K().dead && s.t - start < most * 60) {
    const now = s.hearts, hp = K().hp, score = (c, t, sum) => {
      if (t >= 0) { for (const n of c.news) { if (n.kind === 'hurt') sum -= 130; if (n.kind === 'fall') sum -= 200; if (n.kind === 'king') sum += 420 - t; } return sum; }
      const k = c.foes[at]; if (k.mode === 'wait') sum += (c.x - k.from) * 3; const want = k.spots ? k.x : k.mode === 'stuck' ? k.x : (k.from + k.to) / 2; if (k.style === 'machine' && k.mode !== 'stuck') sum -= Math.max(0, 6 - Math.abs(c.x - k.x)) * 12; else sum -= Math.abs(c.x - want) * (k.mode === 'stuck' || k.spots ? 4 : 0.4); if (k.style === 'dark' && k.mode !== 'stuck' && !c.dim) { let d = 99; for (const l of level.lamps || []) d = Math.min(d, Math.abs(l[0] - c.x) + Math.abs(l[1] - c.y)); sum -= d * 6; } return sum;
    };
    p = plan(s, score, roll, plans, 95, p); const go = []; for (const [m, k] of p) for (let i = 0; i < k; i++) go.push(m); const late = Math.round(slip * roll() * 8), run = 14; for (let i = 0; i < run && !K().dead; i++) { const press = i < late ? MOVES[p.last ?? 3] : MOVES[go[i] ?? 3]; step(s, press); each?.(s, press); for (const n of s.news) { if (n.kind === 'hurt') hits++; if (n.kind === 'fall') falls++; } } let left = run; p = p.map(([m, k]) => { const cut = Math.min(k, left); left -= cut; return [m, k - cut]; }).filter((q) => q[1] > 0); p.last = go[run - 1];
  }
  return { won: !!K().dead, hits, falls, time: +((s.t - start) / 60).toFixed(1) };
}
/** Follows a route the solver found, as a person who knows roughly where to go but whose thumbs aren't perfect */
export function play(level, { seed = 3, slip = 1, plans = 36, ahead = 110, target = null, most = 360, from = null } = {}) { // with a `target`, it stops once it has that feather. `from` is a place to start instead of the beginning
  const start = (L) => { const s = begin(L); if (from) Object.assign(s, { x: from.x, y: from.y, check: { ...from }, safe: { ...from } }); return s; }, got = (s) => (target == null ? s.won : s.feathers & (1 << target));
  const calm = empty(level); let r = null, low = 1e9; // of a few ways through, take the one that spends least time nearly falling off the bottom, as a person would
  for (let k = 1; k <= 6; k++) { const q = solve(calm, target, 200000, seed * 31 + k, start(calm)); if (!q.ok) continue; const g = start(calm); let near = 0; for (const m of moves(q)) { step(g, m); if (!g.ground && g.y > g.H - 4) near++; } if (near < low) { low = near; r = q; } if (!near || !level.thin) break; } if (!r) return null;
  const route = [], keys = moves(r).map((m) => MOVES.findIndex((q) => !!q.left === !!m.left && !!q.right === !!m.right && !!q.jump === !!m.jump)); { const g = start(calm); let n = 0; for (const m of moves(r)) { step(g, m); if (n++ % 6 === 0 && !g.out) route.push([g.x, g.y]); } }
  const s = start(calm), roll = dice(seed); let done = 0, falls = 0, hurts = 0, p = null, stuck = 0; const where = (c, from, most = 26) => { let b = from, bd = 1e9; for (let i = Math.max(0, from - 30); i < Math.min(route.length, from + most); i++) { const d = Math.abs(route[i][0] - c.x) + Math.abs(route[i][1] - c.y) * 0.8 - i * 0.03; if (d < bd) { bd = d; b = i; } } return b; }, spots = [];
  while (!got(s) && s.t < most * 60) {
    const base = done, score = (c, t, sum) => { if (t >= 0) { for (const n of c.news) { if (n.kind === 'hurt') sum -= 60; if (n.kind === 'fall') sum -= 110; } return sum; } if (got(c)) return sum + 500; const i = where(c, base, 40); return sum + (i - base) * 3 - (Math.abs(route[i][0] - c.x) + Math.abs(route[i][1] - c.y)) * 1.5 + (c.ground ? 4 : 0) + roll() * 2; };
    const hints = Array.from({ length: 14 }, (_, n) => { const from = Math.max(0, done * 6 + Math.round((roll() - 0.5) * (n < 7 ? 14 : 60))), p = roll() < 0.4 ? [[3, Math.floor(roll() * 50)]] : []; for (let i = from; i < Math.min(keys.length, from + ahead); i++) { const q = p.at(-1); if (q && q[0] === keys[i]) q[1]++; else p.push([keys[i], 1]); } return p.length ? p : [[1, ahead]]; }); // the way they remember going, sooner or later, or after a wait
    p = plan(s, score, roll, plans, ahead, p, hints); const go = []; for (const [m, k] of p) for (let i = 0; i < k; i++) go.push(m); const late = roll() < 0.5 * slip ? Math.floor(roll() * 7) : 0, run = 16; let last = play.last ?? 3; for (let i = 0; i < run && !got(s); i++) { const m = i < late ? last : go[i] ?? 3; step(s, MOVES[m]); play.last = m; for (const n of s.news) { if (n.kind === 'fall') { falls++; spots.push(Math.round(s.x)); } if (n.kind === 'hurt') hurts++; if (n.kind === 'back') { p = null; done = 0; let bd = 1e9; route.forEach((q, i) => { const d = Math.abs(q[0] - s.x) + Math.abs(q[1] - s.y); if (d < bd) { bd = d; done = i; } }); } } }
    if (p) { let left = run; p = p.map(([m, k]) => { const cut = Math.min(k, left); left -= cut; return [m, k - cut]; }).filter((q) => q[1] > 0); } const now = where(s, done, 40); stuck = now > done ? 0 : stuck + 1; done = now; if (stuck > 60) { p = null; stuck = 0; }
  }
  play.last = 3; return { won: !!got(s), falls, hurts, time: Math.round(s.t / 60), spots, x: Math.round(s.x), y: Math.round(s.y) };
}
if (process.argv[1]?.endsWith('bots.mjs')) {
  const [, , what, which = `1-${LEVELS.length}`, n = 3] = process.argv, [a, b = a] = which.split('-').map(Number);
  for (let i = a - 1; i < b; i++) { const L = LEVELS[i]; if (!L) continue;
    if (what === 'feathers') { L.feathers.forEach((f, k) => { const from = [L.start, ...L.checks].filter((c) => c.x < f.x - 1 && !L.foes.some((q) => q.kind === 'king' && q.from < f.x && q.from > c.x)).at(-1) || L.start, runs = Array.from({ length: +n }, (_, q) => play(L, { seed: 5 + q * 7, target: k, from, most: 150 })), all = runs.filter(Boolean), ok = all.filter((r) => r.won); console.log(`${i + 1} ${Math.floor(i / 8) + 1}-${(i % 8) + 1} feather ${k + 1}: got ${ok.length}/${n}, tries ${(all.reduce((t, r) => t + r.falls + 1, 0) / Math.max(1, all.length)).toFixed(1)}, time ${(all.reduce((t, r) => t + r.time, 0) / Math.max(1, all.length)).toFixed(0)}s`); }); continue; }
    if (what === 'play') { const runs = Array.from({ length: +n }, (_, k) => play(L, { seed: 3 + k * 7 })), all = runs.filter(Boolean), ok = runs.filter((r) => r?.won), avg = (f) => (ok.reduce((t, r) => t + f(r), 0) / ok.length).toFixed(1), spots = {}; for (const r of all) for (const x of r.spots) { const q = Math.round(x / 6) * 6; spots[q] = (spots[q] || 0) + 1; } console.log(`${i + 1} ${L.name}: finished ${ok.length}/${n}, falls ${avg((r) => r.falls)}, hurts ${avg((r) => r.hurts)}, time ${avg((r) => r.time)}s | falls near ${Object.entries(spots).sort((p, q) => q[1] - p[1]).slice(0, 6).map(([x, c]) => `${x}(${c})`).join(' ')}${all.length > ok.length ? ` | stuck at ${all.filter((r) => !r.won).map((r) => `${r.x},${r.y} after ${r.falls} falls`).join('; ')}` : ''}`); }
    else L.foes.filter((f) => f.kind === 'king').forEach((_, k) => { const runs = [1, 2, 3].map((q) => duel(L, k, { seed: q * 17, slip: 1, plans: 40 })); console.log(`${i + 1} ${L.name} king ${k + 1}:`, JSON.stringify(runs)); });
  }
}
