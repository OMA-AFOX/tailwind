// Small pictures drawn once and then reused, because copying a picture is far quicker than drawing its shapes again.
import './creatures.js';
import { FOES, box, crumble, feather, islet, logs, raft, seed, shroom } from './sprites.js';
import { THEMES, canvas } from './world.js';
let store = new Map(), scale = 0;
/** Call when the size on screen changes */
export function resizeStamps(s) { if (s !== scale) { store = new Map(); scale = s; } }
/** Draws a picture `w` by `h` tiles whose 0,0 is at `x`,`y` inside it */
function stamp(g, key, w, h, x, y, draw) { let c = store.get(key); if (!c) { c = canvas(Math.ceil(w * scale), Math.ceil(h * scale)); const q = c.getContext('2d'); q.scale(scale, scale); q.translate(x, y); draw(q); store.set(key, c); } g.drawImage(c, -x, -y, c.width / scale, c.height / scale); }
const turn = (t, every, n) => Math.floor((((t / every) % 1) + 1) % 1 * n);
const SPIN = 0.6283 / 0.4;
export const seedStamp = (g, t) => { const f = turn(t, SPIN, 8); stamp(g, `seed${f}`, 0.7, 0.7, 0.35, 0.35, (q) => seed(q, (f / 8) * SPIN)); };
export const boxStamp = (g, used, t) => { const f = used ? 'used' : turn(t, SPIN, 8); stamp(g, `box${f}`, 1.1, 1.1, 0.05, 0.05, (q) => box(q, used, used ? 0 : (f / 8) * SPIN)); };
export const crumbleStamp = (g) => stamp(g, 'crumble', 1.1, 0.6, 0.05, 0.1, (q) => crumble(q));
export const shroomStamp = (g) => stamp(g, 'shroom', 1.5, 1.2, 0.75, 1.1, (q) => shroom(q, 0));
export const raftStamp = (g, w, theme) => stamp(g, `raft${w}${theme}`, w + 0.2, 1.1, 0.1, 0.15, (q) => raft(q, w, theme));
export const logStamp = (g, w) => stamp(g, `logs${w}`, w + 0.3, 0.8, 0.15, 0.15, (q) => logs(q, w));
export const isletStamp = (g, w, theme) => stamp(g, `islet${w}${theme}`, w + 0.3, 1.6, 0.15, 0.15, (q) => islet(q, w, THEMES[theme]));
export const featherStamp = (g, t, ghost) => { g.rotate(Math.sin(t * 2) * 0.12); stamp(g, `feather${ghost ? 1 : 0}`, 2.1, 2.1, 1.05, 1.05, (q) => feather(q, 0, ghost)); };
export const dot = (g, x, y, r, colour) => { g.translate(x, y); g.scale(r, r); stamp(g, `dot${colour}`, 2.2, 2.2, 1.1, 1.1, (q) => { q.fillStyle = colour; q.beginPath(); q.arc(0, 0, 1, 0, 7); q.fill(); }); g.scale(1 / r, 1 / r); g.translate(-x, -y); };
const WALKS = { beetle: [Math.PI * 2 / 14, 8, 1.2, 0.8, 0.65, 0.7], hedgehog: [Math.PI * 2 / 9, 8, 1.4, 1, 0.7, 0.9], crow: [Math.PI * 2 / 11, 12, 1.6, 1.5, 0.75, 1.05], icicle: [1, 1, 0.6, 1.1, 0.3, 1.05] };
/** Creatures with a simple repeating walk are stamped. The rest are drawn fresh. */
export function foeStamp(g, f, t, theme, themeName) { const name = f.look || f.kind, k = WALKS[name]; if (!k) return FOES[name](g, f, t, theme, themeName); if (f.kind === 'icicle' && f.shake && f.shake < 24) g.translate(Math.sin(f.shake * 2.4) * 0.05, 0); const n = turn(t, k[0], k[1]); stamp(g, `${f.kind}${n}${f.kind === 'beetle' ? themeName : ''}`, k[2], k[3], k[4], k[5], (q) => FOES[f.kind](q, { ...f, shake: 0 }, (n / k[1]) * k[0], theme)); }
/** The dark of the cave, with a clear middle */
let fog = null; export function fogStamp(g, x, y, clear, dark, w, h) { if (!fog) { fog = canvas(512, 512); const q = fog.getContext('2d'), f = q.createRadialGradient(256, 256, 0, 256, 256, 256); f.addColorStop(0, '#0b082200'); f.addColorStop(0.1, '#0b082200'); f.addColorStop(0.45, '#0b0822d0'); f.addColorStop(1, '#0b0822d0'); q.fillStyle = f; q.fillRect(0, 0, 512, 512); } const R = Math.max(dark / 0.45, w, h); g.drawImage(fog, x - R, y - R, R * 2, R * 2); }
