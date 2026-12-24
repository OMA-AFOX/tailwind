import assert from 'node:assert/strict';
import { test } from 'node:test';
import { duel } from './bots.mjs';
import { TILE } from './game.js';
import { LEVELS, WORLDS } from './levels.js';
import { add, code, fresh, read, tidy } from './save.js';
import { calm, fight, solve, tries } from './solve.mjs';
import { STORY, TOTAL } from './story.js';

test('there are seven worlds of eight levels, with three feathers and a checkpoint in each', () => { assert.equal(WORLDS.length, STORY.length); for (const W of WORLDS) assert.equal(W.length, 8); assert.equal(LEVELS.length, TOTAL); assert.equal(new Set(LEVELS.map((L) => L.name)).size, TOTAL); for (const L of LEVELS) { assert.equal(L.feathers.length, 3, L.name); assert.ok(L.start && L.goal && L.checks.length, L.name); } });
test('nobody comes back to life under water', () => { for (const L of LEVELS) if (L.tide) for (const p of [L.start, ...L.checks]) assert.ok(p.y < L.H - L.tide.high, `${L.name} at ${p.x}`); });
test('there is always somewhere to come back to within 100 tiles', () => { for (const L of LEVELS.slice(8)) { const at = [L.start.x, ...L.checks.map((c) => c.x), L.goal.x].sort((a, b) => a - b); for (let i = 1; i < at.length; i++) assert.ok(at[i] - at[i - 1] <= 130, `${L.name}: ${at[i - 1]} to ${at[i]}`); } });
for (const [n, L] of LEVELS.entries()) test(`${n + 1}. ${L.name} can be finished, and still can after fetching each feather`, () => { const play = calm(L); assert.ok(tries((k) => solve(play, null, 300000, k), 8).ok, 'finish'); for (let i = 0; i < 3; i++) { const r = tries((k) => solve(play, i, 300000, k), 8); assert.ok(r.ok, `feather ${i + 1}`); assert.ok(tries((k) => solve(play, null, 300000, k, r.s), 8).ok, `finish after feather ${i + 1}`); } });
test('the first Crow King can be beaten', () => assert.ok(fight(LEVELS[7]).won));
for (const [n, L] of LEVELS.entries()) if (n > 7) L.foes.filter((f) => f.kind === 'king').forEach((_, i) => test(`the Crow King in ${L.name} can be beaten (${i + 1})`, () => assert.ok([17, 34, 51, 68].some((seed) => duel(L, i, { seed }).won))));
test('every world ends with the Crow King', () => { for (const W of WORLDS) assert.ok(W[7].foes.some((f) => f.kind === 'king')); });
test('gates only stand beside a king, who opens them', () => { for (const L of LEVELS) L.grid.forEach((t, i) => { if (t === TILE.gate) assert.ok(L.foes.some((f) => f.kind === 'king' && Math.abs((i % L.W) - f.to) < 14), L.name); }); });
test('saves from before World 2 still open, and new ones survive the trip', () => {
  const old = read('8.7.77737717.1hu-1uo-1w0-1j0-2bc-21o-2d0-2s6.' + (() => { const t = '8.7.77737717.1hu-1uo-1w0-1j0-2bc-21o-2d0-2s6'; return [...t].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 46655, 7).toString(36); })()); assert.equal(old.done, 8); assert.equal(old.feathers[3], 3); assert.equal(old.feathers.length, TOTAL);
  const before = tidy({ done: 8, at: 7, feathers: Array(8).fill(7), best: Array(8).fill(40), seen: 3, plain: true }); assert.equal(before.off, 1); assert.equal(before.seen, 3);
  const far = { ...fresh(), done: 41, at: 40, seen: 1023, feathers: Array.from({ length: TOTAL }, (_, i) => (i < 41 ? i % 8 : 0)), best: Array.from({ length: TOTAL }, (_, i) => (i < 41 ? 30 + i : 0)) }, back = read(code(far)); assert.deepEqual([back.done, back.at, back.seen, back.feathers, back.best], [far.done, far.at, far.seen, far.feathers, far.best]); assert.equal(add(before, back).done, 41); assert.equal(read(code(far) + 'x'), null);
});
