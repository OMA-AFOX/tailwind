// Finds good play to film: the fox always running forward, with a few clean jumps and long glides, and something to jump on or fly through.
// It tries thousands of ways to play each stretch of a level and keeps the ones that flow. film.js plays them back.
//   node clips.mjs flow 9-16 out.json     the best stretches of each level
//   node clips.mjs kings out.json         the moments a king is hit
import { writeFileSync } from 'node:fs';
import { begin, bits, copy, step } from '../../game.js';
import { LEVELS } from '../../levels.js';
import { duel } from '../../bots.mjs';
import { calm, moves, solve } from '../../solve.mjs';
const LONG = 240, RUN = { right: 1 }, HOP = { right: 1, jump: 1 }, LIKE = { stomp: 26, clonk: 16, boing: 30, spring: 18, feather: 22, lamp: 16, box: 7, seed: 1.6 };
const squeeze = (list) => { const out = []; let last = -1; list.forEach((m, t) => { const b = bits(m); if (b !== last) { out.push([t, b]); last = b; } }); return out; };
/** A plan is a list of [steps running, steps with jump held] */
const plan = (roll) => { const p = []; let t = 0; while (t < LONG) { const wait = 6 + Math.floor(roll() ** 1.6 * 46), k = roll(), hold = k < 0.3 ? 8 + Math.floor(roll() * 10) : k < 0.55 ? 20 + Math.floor(roll() * 14) : 45 + Math.floor(roll() * 50); p.push([wait, hold]); t += wait + hold; } return p; };
const nudge = (p, roll) => p.map((q) => (roll() < 0.4 ? [Math.max(5, q[0] + Math.round((roll() - 0.5) * 16)), Math.max(7, q[1] + Math.round((roll() - 0.5) * 30))] : q));
function run(from, p) {
  const s = copy(from), go = []; let v = 0, slow = 0, stomps = 0, i = 0, left = p[0][0], hop = false, ground = 0; const x0 = s.x;
  for (let t = 0; t < LONG; t++) {
    while (left <= 0) { if (hop) i++; hop = !hop; left = p[i] ? p[i][hop ? 1 : 0] : 999; } left--; const m = hop ? HOP : RUN; go.push(m); step(s, m); if (s.out || s.hurt || s.won) return null;
    for (const n of s.news) { let w = LIKE[n.kind] || 0; if (n.kind === 'stomp' && ++stomps > 3) w = 4; v += t < 20 ? w * 0.4 : w; }
    if (s.vx < 5) { slow++; v -= 0.7; } if (slow > 26) return null; if (s.gliding) v += 0.12; if (s.lift) v += 0.25; if (s.ride >= 0) v += 0.15; if (s.ground) ground++;
    if (s.y > s.H - 2) v -= 0.3; if (t % 10 === 0) for (const f of s.foes) if (!f.dead && Math.abs(f.x - s.x) < 9 && Math.abs(f.y - s.y) < 6) v += 0.25;
  }
  const far = s.x - x0; if (far < 23) return null; if (!s.ground && s.y > s.H - 4) return null; const taps = squeeze(go).length; v += far * 1.2 - Math.max(0, taps - 9) * 6 - Math.max(0, ground - 130) * 0.25; return { v, go };
}
function flow(n) {
  const L = LEVELS[n - 1], play = calm(L); let seed = n * 77; const roll = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296, found = [];
  for (let k = 1; k <= 2; k++) {
    const r = solve(play, null, 200000, k * 77); if (!r.ok) continue; const route = moves(r), s = begin(play); let last = -99;
    for (let t = 0; t < route.length - 60; t++) {
      step(s, route[t]); if (t - last < 40 || !s.ground || s.vx < 6.4 || s.hurt || s.hearts < 3 || s.x > L.goal.x - 32) continue; last = t; let best = null;
      for (let q = 0; q < 170; q++) { const p = plan(roll), g = run(s, p); if (g && (!best || g.v > best.v)) best = { ...g, p }; } if (!best) continue;
      for (let q = 0; q < 130; q++) { const p = nudge(best.p, roll), g = run(s, p); if (g && g.v > best.v) best = { ...g, p }; }
      found.push({ v: best.v, x: s.x, from: t + 1, len: LONG, moves: squeeze([...route.slice(0, t + 1), ...best.go]) });
    }
  }
  found.sort((a, b) => b.v - a.v); const keep = []; for (const f of found) if (keep.length < 3 && keep.every((q) => Math.abs(q.x - f.x) > 20)) keep.push(f); return keep;
}
const [, , what, a, b] = process.argv, out = {};
if (what === 'flow') { const [p, q = p] = a.split('-').map(Number); for (let n = p; n <= q; n++) { if (n % 8 === 0) continue; out[n] = flow(n); console.log(n, LEVELS[n - 1].name, out[n].map((f) => `${Math.round(f.v)}@${Math.round(f.x)}`).join(' ')); writeFileSync(b, JSON.stringify(out)); } }
if (what === 'kings') {
  for (const n of [8, 16, 24, 32, 40, 56]) LEVELS[n - 1].foes.filter((f) => f.kind === 'king').forEach((_, which) => {
    let best = null; for (let k = 1; k <= 9; k++) { const log = [], hits = []; duel(LEVELS[n - 1], which, { seed: k * 17, each: (s, m) => { log.push([m, s.hearts, s.x]); if (s.news.some((e) => e.kind === 'king')) hits.push(log.length); } });
      for (const h of hits) for (const lead of [120, 150, 175]) { const from = h - lead; if (from < 5) continue; const w = log.slice(from, from + LONG); let turns = 0, still = 0; for (let i = 1; i < w.length; i++) { if (w[i][1] < w[i - 1][1]) turns += 99; if (!!w[i][0].left !== !!w[i - 1][0].left || !!w[i][0].right !== !!w[i - 1][0].right) turns++; if (!!w[i][0].jump !== !!w[i - 1][0].jump) turns += 0.5; } const v = -turns; if (!best || v > best.v) best = { v, from, len: LONG, which, moves: squeeze(log.map((q) => q[0])) }; } }
    if (best) { out[`k${n}${which ? 'abc'[which] : ''}`] = best; console.log('king', n, which, best.v, best.from); }
  });
  writeFileSync(a, JSON.stringify(out));
}
