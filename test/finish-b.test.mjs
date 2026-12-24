// Plays even-numbered levels to the end, and to the end again after fetching each feather. In two files so they run side by side.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEVELS } from '../levels.js';
import { calm, solve, tries } from '../solve.mjs';
for (const [n, L] of LEVELS.entries()) if (n % 2 === 1) test(`${n + 1}. ${L.name} can be finished, and still can after fetching each feather`, () => { const play = calm(L); assert.ok(tries((k) => solve(play, null, 300000, k), 6).ok, 'finish'); for (let i = 0; i < 3; i++) { const r = tries((k) => solve(play, i, 300000, k), 6); assert.ok(r.ok, `feather ${i + 1}`); assert.ok(tries((k) => solve(play, null, 300000, k, r.s), 6).ok, `finish after feather ${i + 1}`); } });
