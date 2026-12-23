// Sound effects are made here on the spot. The music comes from the soundtrack folder.
import { TRACKS } from './soundtrack/tracks.js';
const LENGTH = Object.fromEntries(TRACKS.map((t) => [t.id, t.loop]));
let ctx = null, out = null, tunes = null, noise = null, muted = false;
export function wake() {
  if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = muted ? 0 : 1; const c = ctx.createDynamicsCompressor(); out.connect(c).connect(ctx.destination); tunes = ctx.createGain(); tunes.gain.value = 0.42; tunes.connect(out); noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  ctx.resume();
}
export function mute(on) { muted = on; if (out) out.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, 0.03); }
export const isMuted = () => muted;
function tone(from, to, length, volume, { type = 'sine', wait = 0 } = {}) { if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + wait; o.type = type; o.frequency.setValueAtTime(from, t); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + length); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(volume, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + length); o.connect(g).connect(out); o.start(t); o.stop(t + length + 0.03); }
function hiss(length, volume, from, to = from, { wait = 0 } = {}) { if (!ctx) return; const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + wait; n.buffer = noise; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + length); g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.0001, t + length); n.connect(f).connect(g).connect(out); n.start(t, Math.random() * 0.5, length); }

// Music: loops made by soundtrack/make.py. Each file has half a second of overlap at both ends, so it repeats without a gap.
let song = null, now = null; const loops = new Map();
const fetchLoop = (name) => { if (!loops.has(name)) loops.set(name, fetch(new URL(`./soundtrack/loops/${name}.mp3`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).catch(() => { loops.delete(name); return null; })); return loops.get(name); };
export async function music(name) {
  if (song === name) return; song = name; if (!ctx) return; if (now) { now.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.18); now.source.stop(ctx.currentTime + 1.2); now = null; } if (!name) return;
  const sound = await fetchLoop(name); if (!sound || song !== name) return; const source = ctx.createBufferSource(), gain = ctx.createGain(); source.buffer = sound; source.loop = true; source.loopStart = 0.5; source.loopEnd = 0.5 + LENGTH[name]; gain.gain.setValueAtTime(0.0001, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 0.35); source.connect(gain).connect(tunes); source.start(0, 0.5); now = { source, gain };
}
/** Fetches a tune before it's needed */
export const ready = (name) => { if (ctx) fetchLoop(name); };
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
const C = (n) => 523.25 * 2 ** (n / 12); let run = 0, last = 0;
export const fx = {
  jump: () => { tone(300, 620, 0.16, 0.09, { type: 'triangle' }); hiss(0.1, 0.03, 1500, 3000); }, glide: () => hiss(0.5, 0.09, 700, 1500), land: (hard) => { hiss(0.08, hard ? 0.14 : 0.06, 320, 160); }, seed: () => { const now = performance.now(); run = now - last < 450 ? Math.min(run + 1, 9) : 0; last = now; const n = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][run]; tone(C(n), C(n), 0.16, 0.06); tone(C(n + 12), C(n + 12), 0.1, 0.02, { wait: 0.03 }); },
  box: () => { tone(200, 320, 0.09, 0.12, { type: 'square' }); for (let i = 0; i < 5; i++) tone(C(4 + i * 3), C(4 + i * 3), 0.14, 0.05, { wait: 0.04 + i * 0.05 }); }, bump: () => tone(160, 110, 0.09, 0.09, { type: 'triangle' }), feather: () => { for (const [i, n] of [0, 4, 7, 12, 16, 19].entries()) tone(C(n), C(n), 0.45, 0.07, { type: 'triangle', wait: i * 0.075 }); }, stomp: () => { tone(420, 130, 0.14, 0.14, { type: 'square' }); hiss(0.1, 0.16, 900, 300); }, spring: () => { tone(170, 880, 0.3, 0.13, { type: 'triangle' }); tone(240, 1180, 0.26, 0.04, { wait: 0.04 }); },
  hurt: () => { tone(520, 170, 0.28, 0.13, { type: 'sawtooth' }); }, fall: () => tone(620, 90, 0.7, 0.1, { type: 'triangle' }), splash: () => { hiss(0.5, 0.28, 1400, 350); }, crack: () => { hiss(0.12, 0.12, 700, 400); }, crumble: () => hiss(0.35, 0.18, 420, 120), creak: () => tone(900, 1300, 0.14, 0.03, { type: 'square' }), shatter: () => { hiss(0.25, 0.14, 4200, 2600); tone(2100, 1500, 0.16, 0.03); }, check: () => { for (const [i, n] of [0, 7, 12].entries()) tone(C(n), C(n), 0.32, 0.07, { type: 'triangle', wait: i * 0.09 }); },
  roar: () => { for (let i = 0; i < 3; i++) tone(330, 190, 0.2, 0.12, { type: 'sawtooth', wait: i * 0.23 }); }, aim: () => tone(500, 780, 0.35, 0.07, { type: 'square' }), slam: () => { hiss(0.5, 0.4, 260, 60); tone(110, 38, 0.4, 0.3, { type: 'triangle' }); }, king: () => { tone(700, 160, 0.4, 0.15, { type: 'sawtooth' }); hiss(0.2, 0.2, 1200, 300); }, won: () => { for (const [i, n] of [0, 4, 7, 12, 7, 12, 16, 19].entries()) tone(C(n), C(n), i === 7 ? 1.1 : 0.24, 0.08, { type: 'triangle', wait: i * 0.12 }); hiss(1.6, 0.1, 500, 2600, { wait: 0.1 }); }, tick: () => tone(660, 660, 0.06, 0.04), open: () => { tone(392, 784, 0.3, 0.08, { type: 'triangle' }); }, back: () => tone(330, 495, 0.2, 0.05, { type: 'triangle' }),
};
