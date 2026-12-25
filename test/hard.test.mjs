// Hard mode: three hearts from start to pinwheel. Also that nothing is out of sight.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { again, begin, bits, step } from '../game.js';
import { LEVELS } from '../levels.js';
import { COUNT } from '../goldwing.js';
import { add, code, fresh, read, tidy } from '../save.js';
import { calm, moves, solve } from '../solve.mjs';
import { TOTAL } from '../story.js';
const squeeze = (list) => { const out = []; let last = 0; list.forEach((m, t) => { const b = bits(m); if (b !== last) { out.push([t, b]); last = b; } }); return out; };
/** Drops the fox off the bottom of the level and waits for him to come back, or not */
const fall = (s) => { s.y = s.H + 3; s.ground = false; for (let i = 0; i < 80 && !s.over; i++) step(s, {}); };
test('nothing is placed above the top of a level, and every feather can be seen', () => { for (const L of LEVELS) { assert.equal(L.lost, undefined, `${L.name}: ${L.lost}`); for (const f of L.feathers) assert.ok(f.y > -0.6, `${L.name}: a feather at ${f.y}`); } });
test('in hard mode three falls end it, and checkpoints give nothing back', () => {
  const L = LEVELS[0], s = begin(L, true), c = L.checks[0]; fall(s); assert.equal(s.hearts, 2); assert.ok(!s.over); s.hurt = 0; Object.assign(s, { x: c.x, y: c.y, vy: 0 }); step(s, {}); assert.equal(s.hearts, 2); assert.ok(s.check.x < c.x);
  fall(s); assert.equal(s.hearts, 1); fall(s); assert.equal(s.hearts, 0); assert.ok(s.over); const x = s.x; for (let i = 0; i < 100; i++) step(s, { right: true }); assert.equal(s.x, x); assert.ok(!s.won);
});
test('in normal mode the hearts still come back', () => { const s = begin(LEVELS[0]); for (let i = 0; i < 3; i++) fall(s); assert.equal(s.hearts, 3); assert.ok(!s.over); });
test('a hard run can be won, and played back', () => { for (const n of [0, 9, 20, 28]) { const L = calm(LEVELS[n]), r = solve(L, null, 300000, 31); assert.ok(r.ok, L.name); const m = squeeze(moves(r)), s = again(L, m, 18000, null, true); assert.ok(s.won, L.name); assert.ok(s.hard); } });
test('playing back a hard run that ended stops, and never wins', () => { const s = again(LEVELS[1], [[0, 2]], 18001, null, true); assert.ok(!s.won); });
test('hard times survive a link, a file and joining two saves', () => {
  const a = { ...fresh(), done: 20, at: 3, best: Array.from({ length: TOTAL }, (_, i) => (i < 20 ? 40 + i : 0)), hard: Array.from({ length: TOTAL }, (_, i) => (i % 3 || i >= 20 ? 0 : 50 + i)) }, b = read(code(a)); assert.deepEqual(b.hard, a.hard); assert.deepEqual(b.best, a.best); assert.equal(code(a)[0], 'y');
  const plain = { ...a, hard: Array(TOTAL).fill(0) }; assert.equal(code(plain)[0], 'w'); assert.deepEqual(read(code(plain)).hard, plain.hard); assert.deepEqual(add(plain, a).hard, a.hard); assert.deepEqual(tidy(JSON.parse(JSON.stringify(a))).hard, a.hard); assert.equal(tidy({ ...a, done: 3 }).hard[6], 0);
  const { hard, ...old } = a; assert.deepEqual(tidy(old).hard, Array(TOTAL).fill(0));
});
test('every level can be beaten on hard, from the start, kings and all, in a run kept from the player in bots.mjs', () => { // if a level has changed, make its run again: OUT=runs.jsonl node bots.mjs hard 52 20
  const runs = JSON.parse(readFileSync(new URL('./hard.json', import.meta.url))); assert.equal(runs.length, TOTAL); LEVELS.forEach((L, i) => { const s = again(L, runs[i], 18001, null, true); assert.ok(s.won && s.hearts > 0, `${L.name} isn't beaten by its run any more`); });
});
test('the bonus scene is remembered, and she has a feather for every one in the game', () => { assert.equal(COUNT, LEVELS.reduce((n, L) => n + L.feathers.length, 0)); const a = { ...fresh(), done: TOTAL, seen: 2 * 4 ** 7 - 1, best: Array(TOTAL).fill(50) }; assert.equal(read(code(a)).seen, a.seen); assert.equal(tidy(a).seen, a.seen); });
