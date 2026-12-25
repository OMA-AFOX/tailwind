// Plays even-numbered levels to the end, and to the end again after fetching each feather. In two files so they run side by side.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEVELS } from '../levels.js';
import { calm, solve, tries } from '../solve.mjs';
// The first way of grabbing a feather may be a leap with no way back, so it tries a few.
for (const [n, L] of LEVELS.entries()) if (n % 2 === 1) test(`${n + 1}. ${L.name} can be finished, and still can after fetching each feather`, () => { const play = calm(L); assert.ok(tries((k) => solve(play, null, 300000, k), 6).ok, 'finish'); for (let i = 0; i < 3; i++) { let got = false, back = false; for (let way = 1; way <= 6 && !back; way++) { const r = solve(play, i, 300000, way * 31); if (r.ok) { got = true; back = tries((k) => solve(play, null, 300000, k, r.s), 3).ok; } } assert.ok(got, `feather ${i + 1}`); assert.ok(back, `finish after feather ${i + 1}`); } });
