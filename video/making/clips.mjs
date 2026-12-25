// Finds good moments to film: plays each level with the solver and keeps the liveliest few seconds. Writes clips.json, which film.js plays back.
//   node clips.mjs out.json
import { writeFileSync } from 'node:fs';
import { begin, bits, step } from '../../game.js';
import { LEVELS } from '../../levels.js';
import { duel } from '../../bots.mjs';
import { calm, moves, solve } from '../../solve.mjs';
// level, seconds, and what to look for
const WANT = [[1, 3.75], [3, 3.75, 'up'], [9, 1.875], [10, 1.875, 'fish'], [11, 1.875, 'float'], [12, 1.875, 'up'], [17, 1.875, 'up'], [19, 1.875, 'sand'], [20, 1.875], [21, 1.875], [25, 1.875, 'lit'], [27, 1.875, 'stomp'], [29, 1.875, 'lit'], [34, 1.875], [35, 1.875], [36, 1.875, 'ring'], [41, 1.875, 'boing'], [43, 1.875, 'drop'], [44, 1.875], [49, 1.875], [51, 1.875], [55, 1.875]], out = {};
const LIKE = { stomp: 60, boing: 90, clonk: 60, spring: 30, seed: 5, lamp: 40, box: 12, feather: 60, hurt: -500, fall: -900, jump: -4 };
for (const [n, secs, wish] of WANT) {
  const L = LEVELS[n - 1], play = calm(L); let best = null;
  for (let k = 1; k <= 14; k++) {
    const r = solve(play, null, 200000, k * 77); if (!r.ok) continue; const go = moves(r), s = begin(play), log = []; for (const m of go) { step(s, m); let v = 0; for (const e of s.news) v += LIKE[e.kind] || 0; if (s.gliding) v += 0.5; const rides = s.ride >= 0 ? s.movers[s.ride].kind : ''; if (wish === 'up' && s.lift) v += 1.2; if (rides && rides === wish) v += 0.8; if (wish === 'lit' && s.lit > 0) v += 0.5; if (wish === 'sand' && s.sink > 0) v += 0.4; if (wish && s.news.some((e) => e.kind === wish)) v += 60; for (const f of s.foes) if (!f.dead && Math.abs(f.x - s.x) < 7 && Math.abs(f.y - s.y) < 5) v += 0.12; log.push([v, s.x, m]); }
    const len = Math.round(secs * 60) + 4; for (let i = 40; i + len < log.length; i += 6) { let v = 0, back = 0, flips = 0; for (let j = i; j < i + len; j++) { v += log[j][0]; if (log[j][2].left) back++; if (j > i && !!log[j][2].left !== !!log[j - 1][2].left) flips++; } v += (log[i + len][1] - log[i][1]) * 9 - back * 2.2 - flips * 14; if (!best || v > best.v) best = { v, from: i, len, seed: k * 77, go }; }
  }
  if (!best) { console.log(n, 'nothing'); continue; } const list = []; let last = -1; best.go.forEach((m, t) => { const b = bits(m); if (b !== last) { list.push([t, b]); last = b; } }); out[n] = { from: best.from, len: best.len, moves: list }; console.log(n, L.name, 'from', best.from, 'score', Math.round(best.v));
}
// and the moment a king is hit, from a fight a bot wins
for (const [n, which] of [[8, 0], [16, 0], [24, 0], [32, 0], [40, 0], [56, 2]]) {
  let best = null; for (let k = 1; k <= 5; k++) { const log = [], hit = []; const r = duel(LEVELS[n - 1], which, { seed: k * 17, each: (s, m) => { log.push([bits(m), s.hearts]); if (s.news.some((e) => e.kind === 'king')) hit.push(log.length); } }); for (const h of hit) if (h > 110) { const clean = log.slice(h - 105, h + 30).every((q, i, a) => !i || q[1] >= a[i - 1][1]); if (clean && (!best || r.won > best.won)) best = { won: r.won, from: h - 100, len: 130, log }; } }
  if (!best) { console.log(n, 'no clean hit'); continue; } const list = []; let last = -1; best.log.forEach(([b], t) => { if (b !== last) { list.push([t, b]); last = b; } }); out[`k${n}`] = { from: best.from, len: best.len, moves: list, which }; console.log('king', n, best.from);
}
writeFileSync(process.argv[2], JSON.stringify(out));
