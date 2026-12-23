import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEVELS } from './levels.js';
import { fight, solve } from './solve.mjs';
const calm = (L) => ({ ...L, foes: L.foes.filter((f) => f.kind !== 'king') }), tries = (f) => { let r; for (let k = 1; k < 6; k++) if ((r = f(k * 31)).ok) return r; return r; };
test('there are eight levels, with three feathers and a checkpoint in each', () => { assert.equal(LEVELS.length, 8); for (const L of LEVELS) { assert.equal(L.feathers.length, 3, L.name); assert.ok(L.start && L.goal && L.checks.length, L.name); } });
for (const L of LEVELS) test(`${L.name} can be finished, and still can after fetching each feather`, () => { assert.ok(tries((k) => solve(calm(L), null, 160000, k)).ok, 'finish'); for (let i = 0; i < 3; i++) { const r = tries((k) => solve(calm(L), i, 160000, k)); assert.ok(r.ok, `feather ${i + 1}`); assert.ok(tries((k) => solve(calm(L), null, 160000, k, r.s)).ok, `finish after feather ${i + 1}`); } });
test('the Crow King can be beaten', () => assert.ok(fight(LEVELS[7]).won));
