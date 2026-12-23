"""Writes and performs the Tailwind soundtrack. Every instrument is made from maths, so there are no samples.
   python3 make.py             all tracks        python3 make.py meadow     just one
Needs numpy, scipy and ffmpeg. Makes <name>.mp3 (the full track) and loops/<name>.mp3 (what the game plays)."""
import os, subprocess, sys
import numpy as np
from scipy.signal import butter, fftconvolve, lfilter, sosfilt
SR = 44100; rng = np.random.default_rng(8)
SCALES = dict(major=[0, 2, 4, 5, 7, 9, 11], minor=[0, 2, 3, 5, 7, 8, 10], dorian=[0, 2, 3, 5, 7, 9, 10], lydian=[0, 2, 4, 6, 7, 9, 11])
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, lo=None, hi=None, order=2):
    if lo: x = sosfilt(butter(order, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(order, min(hi, 20000), 'low', fs=SR, output='sos'), x)
    return x
def env(n, a, r, hold=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / a); end = n / SR; return e * np.clip((end - t) / r, 0, 1) ** 1.5
CACHE = {}
def cached(f):
    def g(m, d, *a):
        k = (f.__name__, m, round(d, 3), a)
        if k not in CACHE: CACHE[k] = f(m, d, *a)
        return CACHE[k]
    return g
@cached
def pluck(m, d, bright=0.5):  # a nylon string: a burst of noise going round a loop
    f = hz(m); n = int(SR * min(3.2, d + 1.4)); P = SR / f; N = int(P - 0.5); frac = P - 0.5 - N; x = np.zeros(n); b = rng.uniform(-1, 1, N); b = filt(b, None, 1800 + 6500 * bright, 1); x[:N] = b - b.mean(); g = 0.5 ** (1 / (f * (0.35 + 90 / f))); a = np.zeros(N + 3); a[0] = 1; w0, w1 = 0.5 * (1 - frac), 0.5; a[N] -= g * w0; a[N + 1] -= g * w1; a[N + 2] -= g * 0.5 * frac; y = lfilter([1], a, x); t = np.arange(n) / SR; y *= np.clip((n / SR - t) / 0.3, 0, 1); body = filt(y, 90, 420) * 0.6; y = y + body; return y / (np.abs(y).max() + 1e-9)
@cached
def marimba(m, d, *_):
    f = hz(m); n = int(SR * 1.1); t = np.arange(n) / SR; y = sum(a * np.sin(6.2832 * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 1, 5.5), (3.93, 0.32, 16), (9.2, 0.1, 40))); return y * np.minimum(1, t / 0.002) * np.clip((n / SR - t) / 0.1, 0, 1) + filt(rng.normal(0, 1, n), 900, 3500) * np.exp(-t * 160) * 0.18
@cached
def bells(m, d, *_):
    f = hz(m); n = int(SR * 2.6); t = np.arange(n) / SR; return sum(a * np.sin(6.2832 * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 0.8, 1.9), (2.0, 0.35, 2.8), (2.76, 0.28, 4.2), (5.4, 0.16, 7), (8.9, 0.07, 12))) * np.minimum(1, t / 0.003) * np.clip((n / SR - t) / 0.2, 0, 1)
@cached
def flute(m, d, breath=0.05):
    n = int(SR * (d + 0.14)); t = np.arange(n) / SR; vib = 1 + 0.0045 * np.sin(6.2832 * 5.1 * t) * np.clip((t - 0.16) / 0.25, 0, 1); ph = 6.2832 * np.cumsum(hz(m) * vib * (1 - 0.018 * np.exp(-t * 38))) / SR; y = np.sin(ph) + 0.24 * np.sin(2 * ph) + 0.11 * np.sin(3 * ph) + 0.03 * np.sin(4 * ph); air = filt(rng.normal(0, 1, n), hz(m) * 0.9, hz(m) * 4) * breath * (1 + 5 * np.exp(-t * 26)); return (y * 0.7 + air) * env(n, 0.045, 0.14)
@cached
def reed(m, d, *_):  # a small accordion
    n = int(SR * (d + 0.1)); t = np.arange(n) / SR; y = 0
    for det in (-0.004, 0.0035): ph = hz(m) * (1 + det) * t; y = y + sum(np.sin(6.2832 * k * ph) / k ** 1.25 for k in range(1, 12) if hz(m) * k < 9000)
    return filt(y, 180, 3800) * env(n, 0.05, 0.1) * (1 + 0.06 * np.sin(6.2832 * 5.6 * t)) * 0.4
@cached
def strings(m, d, *_):
    n = int(SR * (d + 0.7)); t = np.arange(n) / SR; y = 0
    for i, det in enumerate((-0.0052, -0.002, 0.0018, 0.0049)): ph = hz(m) * (1 + det) * t + i * 0.27 + 0.0012 * np.sin(6.2832 * (4.6 + i * 0.3) * t) * hz(m) / 30; y = y + 2 * (ph % 1) - 1
    return filt(filt(y, 120, 1500), None, 2600, 1) * env(n, 0.28, 0.65) * 0.3
@cached
def brass(m, d, *_):
    n = int(SR * (d + 0.12)); t = np.arange(n) / SR; ph = hz(m) * (1 + 0.003 * np.sin(6.2832 * 5 * t) * np.clip(t - 0.2, 0, 1)) * t; swell = np.minimum(1, t / 0.07); y = sum(np.sin(6.2832 * k * ph) * np.exp(-(k - 1) * (0.42 + 0.5 * (1 - swell))) for k in range(1, 14) if hz(m) * k < 9000); return y * env(n, 0.03, 0.12) * 0.42
@cached
def bass(m, d, *_):
    n = int(SR * (d + 0.12)); t = np.arange(n) / SR; f = hz(m); return (np.sin(6.2832 * f * t) + 0.42 * np.sin(6.2832 * 2 * f * t) * np.exp(-t * 5) + 0.18 * np.sin(6.2832 * 3 * f * t) * np.exp(-t * 9)) * env(n, 0.006, 0.12) * np.exp(-t * 1.3)
def hit(kind):
    k = ('hit', kind)
    if k in CACHE: return CACHE[k]
    t = np.arange(int(SR * (0.9 if kind in ('boom', 'crash') else 0.32))) / SR; N = rng.normal(0, 1, len(t))
    y = {'kick': lambda: np.sin(6.2832 * (48 * t + 9 * (1 - np.exp(-t * 32)))) * np.exp(-t * 13), 'boom': lambda: np.sin(6.2832 * (52 * t + 3 * (1 - np.exp(-t * 20)))) * np.exp(-t * 5) + filt(N, None, 240) * np.exp(-t * 9) * 0.7, 'snare': lambda: filt(N, 900, 7000) * np.exp(-t * 24) * 0.55 + np.sin(6.2832 * 190 * t) * np.exp(-t * 30) * 0.5, 'brush': lambda: filt(N, 1800, 8000) * np.exp(-t * 17) * np.minimum(1, t / 0.012) * 0.5, 'shaker': lambda: filt(N, 5000, 12000) * np.exp(-((t - 0.022) / 0.02) ** 2) * 0.6, 'hat': lambda: filt(N, 7500) * np.exp(-t * 60) * 0.4, 'clap': lambda: filt(N, 1000, 5200) * (np.exp(-t * 26) * 0.5 + np.exp(-((t - 0.012) / 0.004) ** 2) * 0.5), 'block': lambda: (np.sin(6.2832 * 1180 * t) + 0.5 * np.sin(6.2832 * 1790 * t)) * np.exp(-t * 75) * 0.7, 'crash': lambda: filt(N, 3500) * np.exp(-t * 4.5) * 0.4, 'drip': lambda: np.sin(6.2832 * (1300 * t + 1500 * t * t)) * np.exp(-t * 30) * 0.6}[kind](); CACHE[k] = y; return y
VOICES = dict(pluck=pluck, marimba=marimba, bells=bells, flute=flute, reed=reed, strings=strings, brass=brass, bass=bass)

# tune: eighth notes, eight to a bar. A digit or letter is a step of the scale (a = 10, b = 11...), "-" holds the note before, "." is a rest.
# chords: one a bar. drums: x = kick, s = snare, and so on, eight to a bar.
TRACKS = [
 dict(id='map', name='The Still Island', note='World map', bpm=100, root=57, scale='major', lead='pluck', second='flute', comp='pluck', pad=True, swing=0.1, beat=dict(shaker='x.x.x.x.', kick='x.......'),
  A=('4-2-4-7- 5-4-2--. 1-2-4-5- 4------.', [0, 3, 4, 0]), A2=('4-2-4-7- 9-7-5--. 4-2-1-2- 0------.', [0, 3, 4, 0]), B=('9---7-5- 7---4--. 5---4-2- 1-----4-', [5, 0, 3, 4])),
 dict(id='meadow', name='Dandelion Meadow', note='Level 1', bpm=138, root=60, scale='major', lead='flute', second='marimba', comp='pluck', pad=False, swing=0.0, beat=dict(kick='x...x...', brush='..x...x.', shaker='xxxxxxxx'),
  A=('4-454-2- 7-6-5--. 3-353-1- 4-5-6-4-', [0, 5, 3, 4]), A2=('4-454-7- 9-8-7--. 5-7-6-4- 7-----..', [0, 5, 3, 0]), B=('9-8-7-5- 7-7-4--. 5-4-2-4- 1-2-4-6-', [3, 0, 1, 4])),
 dict(id='orchard', name='Bounce', note='Mushroom Orchard', bpm=122, root=55, scale='dorian', lead='marimba', second='reed', comp='pluck', pad=False, swing=0.3, beat=dict(kick='x..x..x.', clap='..x...x.', shaker='x.xxx.xx'),
  A=('4--4-2-4 5--5-7-. 4--2-1-2 0---4-..', [0, 3, 0, 4]), A2=('4--4-2-4 5--5-7-9 b--9-7-5 7------.', [0, 3, 3, 0]), B=('7-9-7-5- 4-5-4-2- 3-5-3-1- 4-4-6-4-', [3, 0, 3, 4])),
 dict(id='hills', name='Updraft', note='Windmill Hills', bpm=128, root=62, scale='lydian', lead='flute', second='bells', comp='pluck', pad=True, swing=0.0, beat=dict(kick='x.......', shaker='x.x.x.x.', brush='....x...'),
  A=('7---4-5- 6-5-3--. 7---8-7- 4------.', [0, 1, 0, 4]), A2=('7---4-5- 6-8-a--- 9-8-6-4- 7------.', [0, 1, 4, 0]), B=('b---a-9- 8---6--. a---9-8- 6-5-4-5-', [5, 1, 3, 4])),
 dict(id='cave', name='Lanterns', note='Lantern Caves', bpm=88, root=50, scale='minor', lead='bells', second='pluck', comp='marimba', pad=True, swing=0.0, beat=dict(drip='..x....x', boom='x.......'),
  A=('7---2--- 4--5-4-. 2---6--- 4------.', [0, 5, 2, 4]), A2=('7---9--- b--9-7-. 5---4-2- 0------.', [0, 5, 3, 0]), B=('9---7--- 8--7-5-. 7---4--- 6-----4-', [3, 6, 0, 4])),
 dict(id='harbour', name='High Tide', note='Driftwood Harbour', bpm=142, root=58, scale='major', lead='reed', second='flute', comp='pluck', pad=False, swing=0.22, beat=dict(kick='x...x...', clap='..x...x.', block='x..x..x.', shaker='xxxxxxxx'),
  A=('4-7-4-2- 1-2-4--. 7-9-7-4- 5-4-2-1-', [0, 4, 5, 3]), A2=('4-7-4-2- 1-2-4--. 9-b-9-7- 7-----..', [0, 4, 3, 0]), B=('9-9-7-9- 7-5-4--. 5-5-4-5- 6-4-6-8-', [3, 0, 1, 4])),
 dict(id='snow', name='Slow Down Early', note='Frostpine Pass', bpm=108, root=64, scale='major', lead='bells', second='flute', comp='pluck', pad=True, swing=0.0, beat=dict(shaker='x.xxx.xx', kick='x.....x.'),
  A=('7-4-2-4- 6-4-1--. 5-3-0-3- 4---6--.', [0, 2, 3, 4]), A2=('7-4-2-4- 6-8-9--. 7-5-3-5- 7------.', [0, 2, 3, 0]), B=('9---b-9- 7---4--. 8---7-5- 6---8---', [5, 0, 1, 4])),
 dict(id='storm', name='Stormcloud Stair', note='Level 7', bpm=146, root=57, scale='dorian', lead='flute', second='brass', comp='pluck', pad=True, swing=0.0, beat=dict(kick='x..x..x.', snare='....x...', hat='xxxxxxxx'),
  A=('0-2-4-7- 6-5-4--. 3-5-7-5- 4-1-4--.', [0, 6, 3, 4]), A2=('0-2-4-7- 9-8-7--. 5-7-9-8- 7------.', [0, 3, 3, 0]), B=('b---9-7- 8---6-4- 9---7-5- 8-7-6-4-', [5, 6, 3, 4])),
 dict(id='roost', name='Crow Country', note='The Crow King’s Roost', bpm=128, root=49, scale='minor', lead='brass', second='reed', comp='marimba', pad=True, swing=0.0, beat=dict(boom='x...x...', snare='..x...x.', block='x..x..x.'),
  A=('7-7-e-7- c-b-9--. 7-7-c-7- b-a-8--.', [0, 3, 5, 4]), A2=('7-7-e-7- c-b-9--. a-b-8-6- 7------.', [0, 3, 4, 0]), B=('c---b-9- b---9--. a---9-8- b-8-6-8-', [5, 2, 3, 4])),
 dict(id='king', name='The Crow King', note='Boss fight', bpm=160, root=49, scale='minor', lead='brass', second='strings', comp='pluck', pad=True, swing=0.0, beat=dict(kick='x.x.x.x.', snare='..x...x.', hat='xxxxxxxx', boom='x.......'),
  A=('7-7-7-9- 8-8-8-a- 7-7-7-b- b-b-a-8-', [0, 1, 0, 4]), A2=('7-7-7-9- 8-8-8-a- b-a-8-6- 7------.', [0, 1, 4, 0]), B=('e---c-b- c---a--. b---9-8- b-a-8-6-', [5, 3, 0, 4])),
]
FORM = [('intro', 0), ('A', 1), ('A2', 1), ('B', 2), ('A2', 1), ('break', 0), ('A', 3), ('B', 2), ('A2', 3)]

def perform(T, loop):
    step = 60 / T['bpm'] / 2; bar = 8 * step; sc = SCALES[T['scale']]; tune = lambda d, up=0: T['root'] + up + sc[d % 7] + 12 * (d // 7); form = FORM[1:] if loop else FORM; bars = 4 * len(form); body = bars * bar; tail = 4.0; n = int(SR * (body + tail)); dry = np.zeros((n, 2)); wet = np.zeros((n, 2)); human = np.random.default_rng(3)
    def add(sound, at, vol, pan=0.0, send=0.3, loose=0.006):
        i = max(0, int(SR * (at + human.uniform(-loose, loose)))); y = sound[: max(0, n - i)] * vol * human.uniform(0.88, 1.06); L, R = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); dry[i:i + len(y), 0] += y * L; dry[i:i + len(y), 1] += y * R; wet[i:i + len(y), 0] += y * L * send; wet[i:i + len(y), 1] += y * R * send
    when = lambda b, q: b * bar + q * step + (T['swing'] * step * 0.5 if q % 2 else 0); LOUD = dict(flute=0.26, marimba=0.34, bells=0.22, pluck=0.42, reed=0.22, brass=0.24, strings=0.2)
    for s, (part, level) in enumerate(form):
        text, chords = T['A' if part in ('intro', 'break') else part]; notes = text.replace(' ', ''); lead = T['second'] if level == 2 else T['lead']
        for b in range(4):
            B, ch = s * 4 + b, chords[b]; quiet = part in ('intro', 'break'); half = quiet and part == 'intro' and b < 2
            if not half: add(bass(tune(ch, -24), step * 2.6), when(B, 0), 0.34, 0, 0.05); 
            if not quiet: add(bass(tune(ch + 4, -24) if tune(ch + 4, -24) < T['root'] - 12 else tune(ch + 4, -36), step * 1.8), when(B, 4), 0.28, 0, 0.05); add(bass(tune(ch, -24), step * 0.9), when(B, 3 if T['swing'] else 6), 0.2, 0, 0.05)
            arp = [0, 4, 7, 9, 7, 4, 9, 7] if T['comp'] == 'pluck' else [0, 7, 4, 7, 9, 7, 4, 7]
            for q in range(8): add(VOICES[T['comp']](tune(ch + arp[(q + b * 2) % 8], -12), step * 2, *((0.35,) if T['comp'] == 'pluck' else ())), when(B, q), (0.15 if q % 2 else 0.2) * (0.8 if quiet else 1), -0.45, 0.35)
            if T['pad'] and not half:
                for i, k in enumerate((0, 2, 4)): add(strings(tune(ch + k, -12 if tune(ch + k) > 62 else 0), bar * 0.96), when(B, 0), 0.075 * (1.3 if level >= 2 else 1), (-0.6, 0.1, 0.65)[i], 0.6)
            if level:
                for kind, pat in T['beat'].items():
                    for q, c in enumerate(pat):
                        if c == 'x': add(hit(kind), when(B, q), dict(kick=0.5, boom=0.5, snare=0.24, brush=0.22, shaker=0.085, hat=0.075, clap=0.17, block=0.085, drip=0.1)[kind] * (1.15 if q % 4 == 0 else 0.9), dict(shaker=0.4, hat=0.35, block=0.6, drip=-0.6, clap=0.12).get(kind, 0), 0.5 if kind == 'drip' else 0.14, 0.003)
                if b == 3 and s + 1 < len(form) and T['bpm'] > 110:
                    for q in (6, 6.5, 7, 7.5): add(hit('brush' if 'snare' not in T['beat'] else 'snare'), B * bar + q * step, 0.1 + (q - 6) * 0.06, 0, 0.2)
        if not (part == 'intro'):
            q = 0
            while q < 32:
                c = notes[q]
                if c in '-.': q += 1; continue
                d = int(c, 16); hold = 1
                while q + hold < 32 and notes[q + hold] == '-': hold += 1
                low = lead in ('brass', 'reed') and T['root'] < 56 and False; up = 0 if T['root'] >= 60 or lead == 'brass' or T['root'] < 50 else 12 if lead in ('flute', 'bells', 'marimba', 'pluck') else 0; m = tune(d, up); at = when(s * 4 + q // 8, q % 8); v = LOUD[lead] * (0.62 if part == 'break' else 1); add(VOICES[lead](m, hold * step * (0.94 if lead in ('flute', 'reed', 'brass', 'strings') else 1)), at, v * (1.08 if q % 8 == 0 else 1), 0.12, 0.42)
                if level == 3:
                    other = T['second']; h = tune(d + 2 if other != 'bells' else d, up + (12 if other == 'bells' and m < 80 else 0)); add(VOICES[other](h if other != 'brass' else tune(d - 3, up), hold * step * 0.94), at, LOUD[other] * 0.42, 0.5, 0.5)
                q += hold
    if not loop: # one last chord to finish on
        for i, k in enumerate((0, 4, 7, 9, 11)): add(pluck(tune(k, -12), 2.5, 0.4), body + i * 0.045, 0.3, -0.4 + i * 0.2, 0.6)
        add(bass(tune(0, -24), 1.6), body, 0.5, 0, 0.1); add(VOICES[T['lead'] if T['lead'] != 'marimba' else 'bells'](tune(7, 0), 1.7), body, 0.17, 0.1, 0.6)
    t = np.arange(int(SR * (2.8 if T['id'] in ('cave', 'snow', 'roost') else 1.7))) / SR; size = t[-1]; room = np.stack([filt(np.random.default_rng(k).normal(0, 1, len(t)), 250, 5200) * np.exp(-t * 6.2 / size) * np.minimum(1, t / 0.012) for k in (1, 2)], 1); room /= np.sqrt((room ** 2).sum(0)); mix = dry + np.stack([fftconvolve(wet[:, k], room[:, k])[:n] for k in (0, 1)], 1) * 0.85
    if loop: # what rings on past the end belongs at the start of the next time round
        L = int(SR * body); mix[: n - L] += mix[L:]; mix = mix[:L]; mix = np.concatenate([mix[-SR // 2:], mix, mix[: SR // 2]])
    else: mix[-SR:] *= np.linspace(1, 0, SR)[:, None]
    def bright(x): x = filt(x, 32); return x - 0.4 * filt(x, None, 170) + 1.1 * filt(x, 1300) + 0.9 * filt(x, 4500) # less boom, more sparkle
    mix = np.stack([bright(mix[:, k]) for k in (0, 1)], 1); gate = np.abs(mix) > 0.02; mix *= 0.15 / np.sqrt((mix[gate] ** 2).mean()) if gate.any() else 1; mix = np.tanh(mix * 1.15) / 1.15; mix *= min(1, 0.93 / np.abs(mix).max()); return mix, body
def save(path, mix, rate, tags=()):
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', rate, *sum((['-metadata', x] for x in tags), []), path], stdin=subprocess.PIPE); p.stdin.write((mix * 32767).astype('<i2').tobytes()); p.stdin.close(); assert p.wait() == 0
if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__)); os.makedirs(here + '/loops', exist_ok=True)
    for i, T in enumerate(TRACKS):
        if len(sys.argv) > 1 and T['id'] not in sys.argv[1:]: continue
        mix, body = perform(T, False); save(f"{here}/{T['id']}.mp3", mix, '160k', (f"title={T['name']}", 'artist=Arthur Fox', 'album=Tailwind', f'track={i + 1}/{len(TRACKS)}')); lo, lb = perform(T, True); save(f"{here}/loops/{T['id']}.mp3", lo, '96k'); print(T['id'], round(len(mix) / SR, 1), 's; loop', round(lb, 4), 'peak', round(float(np.abs(mix).max()), 2), flush=True)
