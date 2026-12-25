// Who lives where. The levels are written with the same few letters throughout (b, x, h, f, w, d, v, t), and each world turns them into creatures of its own.
// `look` changes only the drawing. A different `kind` moves differently too, and game.js says how. World 1 keeps the letters as they are.
export const CASTS = [null,
  { beetle: { kind: 'crab', vx: -3 }, hedgehog: { kind: 'urchin', vx: -0.7 }, crow: { look: 'gull' }, diver: { look: 'gull' }, orb: { look: 'jelly' } },
  { beetle: { kind: 'armadillo', vx: -1.5 }, crab: { kind: 'armadillo', vx: -1.5 }, hedgehog: { kind: 'scorpion', vx: -1.2 }, crow: { look: 'vulture' }, diver: { look: 'vulture' }, icicle: { look: 'rockfall' }, orb: { look: 'scarab' } },
  { beetle: { kind: 'toadstool', vx: -2.2 }, crab: { kind: 'toadstool', vx: -2.2 }, hedgehog: { kind: 'burr', vx: -2.3 }, frog: { look: 'cricket' }, crow: { look: 'owl' }, diver: { look: 'owl' } },
  { beetle: { kind: 'windup', vx: -4.4 }, crab: { kind: 'windup', vx: -4.4 }, hedgehog: { kind: 'saw', vx: -1 }, crow: { look: 'tinbird' }, diver: { look: 'tinbird' }, tumble: { look: 'barrel' } },
  { beetle: { kind: 'sheep', vx: -1.3 }, crab: { kind: 'sheep', vx: -1.3 }, hedgehog: { kind: 'sparky', vx: -1 }, crow: { look: 'goose' }, diver: { look: 'goose' }, orb: { look: 'star' } },
  { beetle: { kind: 'guard', vx: -1.8, armour: 1 }, crab: { kind: 'guard', vx: -1.8, armour: 1 }, hedgehog: { kind: 'bramble', vx: -0.9 }, crow: { look: 'raven' }, diver: { look: 'raven' }, tumble: { look: 'fireball' }, orb: { look: 'plume' } },
];
/** Gives a world's levels their own creatures */
export const cast = (levels, world) => { const C = CASTS[world]; if (C) for (const L of levels) L.foes = L.foes.map((f) => ({ ...f, ...C[f.kind] })); return levels; };
