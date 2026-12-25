"""Background tunes for the other games, played by the same instruments as Tailwind (make.py). Tunes are written the way score.py explains.
   python3 games.py             all of them        python3 games.py ping     just one
Writes tune.mp3 into each game's folder, which should sit beside this repo. Each file has half a second of overlap at both ends, so it repeats
without a gap; the length printed is the `length` that the game's sound.js needs. Keys matter: each one fits the notes in that game's effects."""
import os, sys
import numpy as np
import make as M
from score import O
SR = M.SR; hz = M.hz; T2 = 6.2832
M.KINDS.update({'maj9': (0, 4, 11, 14), 'm9': (0, 3, 10, 14)})
@M.cached
def chip(m, d, *_):  # a soft square wave, like an old handheld
    n = int(SR * (d + 0.05)); t = np.arange(n) / SR; ph = hz(m) * (t + 0.00025 * np.sin(T2 * 5.5 * t) * np.clip((t - 0.15) / 0.2, 0, 1)); y = sum(np.sin(T2 * k * ph) / k * np.exp(-k * 0.09) for k in range(1, 16, 2) if hz(m) * k < 9000); return y * M.env(n, 0.004, 0.05) * (0.55 + 0.45 * np.exp(-t * 7)) * 0.6
@M.cached
def theremin(m, d, *_):
    n = int(SR * (d + 0.18)); t = np.arange(n) / SR; ph = T2 * np.cumsum(hz(m) * (1 + 0.011 * np.sin(T2 * 5.2 * t) * np.clip((t - 0.2) / 0.35, 0, 1)) * (1 - 0.06 * np.exp(-t * 16))) / SR; return (np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.07 * np.sin(3 * ph)) * M.env(n, 0.07, 0.18) * 0.75
@M.cached
def keys(m, d, *_):  # an electric piano
    f = hz(m); n = int(SR * (min(d, 2) + 0.35)); t = np.arange(n) / SR; return np.sin(T2 * f * t + 1.1 * np.exp(-t * 3) * np.sin(T2 * f * t) + 0.3 * np.exp(-t * 14) * np.sin(T2 * 14 * f * t)) * np.exp(-t * 1.5) * (1 + 0.16 * np.sin(T2 * 4.4 * t)) * np.minimum(1, t / 0.003) * np.clip((n / SR - t) / 0.2, 0, 1) * 0.8
M.VOICES.update(chip=chip, theremin=theremin, keys=keys); M.HELD |= {'chip', 'theremin'}; M.LOUD.update(chip=0.22, theremin=0.24, keys=0.36)

GAMES = {
 # Tiptoeing across a farmyard at midnight. A minor
 'henhouse': dict(bpm=106, steps=8, beat_steps=2, lead='pluck', comp='pizz', style='toes', last='Am', swing=0.24, swing_steps=1, room=1.5, bass_vol=0.5, comp_vol=0.19, crash=False,
  bassline=dict(toes=[(0, 0, 1), (4, 2, 1), (7, 'to', 1)], barn=[(0, 0, 2), (4, 2, 2)]), stabs=dict(toes=[(2, 1), (6, 1)], barn=[(2, 1), (3, 1), (6, 1)]),
  drums=dict(main=dict(snap='..x...x.', block='x.....o.', brush='o.o.o.oo'), barn=dict(kick='x...x...', brush='..x...x.', tamb='.o.o.o.o')), fill=(['block', 'low'], [5, 6, 7]),
  tunes=dict(
   A=('A4 r C5 r E5 D#5 E5 r | A4 r C5 r E5*2 r*2 | D5 r F5 r A5 G#5 A5 r | E5 r C5 r A4*2 r*2 | F5 r A5 r C6 B5 A5 r | E5 r A5 r C5*2 r*2 | B4 r D#5 r F#5 r A5 r | G#5 r E5 r E4*2 r*2', ['Am', 'Am', 'Dm', 'Am', 'F', 'Am', 'B7', 'E7']),
   E=('A4 r C5 r E5 D#5 E5 r | A4 r C5 r E5*2 r*2 | D5 r F5 r A5 G#5 A5 r | E5 r C5 r A4*2 r*2 | F5 r A5 r C6 B5 A5 r | E5 r A5 r C6*2 r*2 | B5 r G#5 r E5 F#5 G#5 B5 | A5*2 r E5 A4*2 r*2', ['Am', 'Am', 'Dm', 'Am', 'F', 'Am', 'E7', 'Am']),
   B=('G5*3 E5 C5*2 E5*2 | F5*3 D5 B4*2 r*2 | E5*3 G5 C6*2 B5 C6 | C#6*2 A5 G5 E5*2 r*2 | F5*3 A5 D6*2 C6 A5 | C6*3 A5 E5*2 r*2 | D#5 F#5 A5*2 B5*2 A5 F#5 | G#5*2 B5*2 E5*2 r*2', ['C', 'G7', 'C', 'A7', 'Dm', 'Am', 'B7', 'E7'])),
  loop=['A', O('E', lead='clarinet', octave=-1, answer='pizz'), O('B', lead='whistle', style='barn', drums='barn'), O('E', **{'with': 'clarinet', 'with_octave': -1})]),
 # Busy and bright, for packing against the clock. C major
 'block-builder': dict(bpm=122, steps=8, beat_steps=2, lead='chip', comp='pluck', style='push', last='C', low='bass', bass_vol=0.36, comp_vol=0.17, room=0.9, arp=('marimba', 1, 0.06, 0),
  bassline=dict(push=[(0, 0, 1), (2, 0, 1), (3, '12', 1), (5, 0, 1), (6, 2, 2)], long=[(0, 0, 3), (3, 0, 3), (6, 2, 2)]), stabs=dict(push=[(2, 1), (5, 1)], long=[(0, 2), (3, 2), (6, 1)]),
  drums=dict(main=dict(kick='x.x.x.x.', clap='..x...x.', hat='.x.x.x.x', block='x..x..x.'), half=dict(kick='x..x....', snare='....x...', shaker='xoxoxoxo')), fill=(['tom', 'snare'], [4, 5, 6, 7]),
  tunes=dict(
   A=('E5 G5 r C6 r G5 A5*2 | D5 G5 r B5 r D6 B5*2 | C6*2 A5 E5*3 r*2 | F5 A5 C6 A5 F5*2 r*2 | E5 G5 r C6 r E6 D6 C6 | B5*2 D6 G5*3 r*2 | A5 C6 r F6 r E6 D6 C6 | D6*2 B5*2 G5*2 r*2', ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G']),
   B=('A5 r A5 C6 r C6 B5 A5 | G5 r G5 B5 r B5 A5 G5 | F5 r F5 A5 r C6 A5 F5 | G5*2 E5 C5*3 r*2 | A5 r A5 C6 r E6 D6 C6 | B5 r B5 E6 r D6 B5 G5 | A5 C6 F6*2 E6 D6 C6 A5 | B5*2 D6*2 G5*4', ['Am', 'Em', 'F', 'C', 'Am', 'Em', 'F', 'G']),
   C=('C6*3 A5*3 F5*2 | D6*3 B5*3 G5*2 | E6*3 B5*3 G5*2 | C6*6 r*2 | A5*3 C6*3 F6*2 | D6*3 B5*3 G5*2 | C6*2 G5 E5*2 G5 C6*2 | E6*2 D6 C6*3 r*2', ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'])),
  loop=['A', O('A', answer='bells', **{'with': 'marimba'}), O('B', lead='steel'), O('C', style='long', drums='half', pad=1)]),
 # A parlour waltz for sorting old stamps. F major
 'before-or-after': dict(bpm=126, steps=6, beat_steps=2, lead='piano', comp='pizz', style='waltz', last='F', room=1.9, bass_vol=0.36, comp_vol=0.18, pad=0.035, crash=False,
  bassline=dict(waltz=[(0, 0, 3)]), stabs=dict(waltz=[(2, 1), (4, 1)]), drums=dict(main=dict(brush='..o.o.'), more=dict(brush='..o.o.', jingle='o.....', kick='o.....')),
  tunes=dict(
   A=('A5*2 C6*2 A5*2 | G5*2 Bb5*2 G5*2 | F5*2 A5*2 C6*2 | A5*6 | Bb5*2 D6*2 Bb5*2 | G5*2 C6*2 Bb5*2 | A5 Bb5 A5 G5 F5*2 | C5*4 r*2 | D5*2 F5*2 A5*2 | G5*2 E5*2 C#5*2 | F5*2 A5*2 D6*2 | D6*4 C6*2 | A5*2 C6*2 F5*2 | G5*3 A5 Bb5*2 | E5*2 D5*2 E5*2 | F5*4 r*2', ['F', 'C7', 'F', 'F', 'Gm', 'C7', 'F', 'F', 'Dm', 'A7', 'Dm', 'Bb', 'F', 'C7', 'C7', 'F']),
   B=('D6*4 Bb5*2 | C6*4 A5*2 | Bb5*3 A5 G5*2 | A5*6 | D6*4 F6*2 | C6*4 A5*2 | B5*3 A5 G5*2 | C6*6 | E6*3 D6 C6*2 | A5*2 F5*2 D5*2 | D6*3 C6 Bb5*2 | G5*2 E5*2 C5*2 | F5*2 A5*2 C6*2 | D6*2 F6*2 D6*2 | C6*2 Bb5*2 G5*2 | E5*2 G5*2 Bb5*2', ['Bb', 'F', 'C7', 'F', 'Bb', 'F', 'G7', 'C', 'Am', 'Dm', 'Gm', 'C7', 'F', 'Bb', 'C7', 'C7'])),
  loop=['A', O('B', lead='flute', drums='more', answer='box'), O('A', lead='clarinet', drums='more', **{'with': 'box', 'with_octave': 1})]),
 # Deep water: almost nothing, a long way apart. E minor
 'ping': dict(bpm=58, steps=8, beat_steps=2, lead='bells', comp='vibes', style='deep', last='Em', low='bass', room=4.5, bass_vol=0.24, comp_vol=0.05, pad=0.085, crash=False,
  bassline=dict(deep=[(0, 0, 7)]), stabs=dict(deep=[(3, 4)]), drums=dict(main=dict(drip='.....o..'), deep=dict(drip='..o....o', boom='o.......')),
  tunes=dict(
   A=('r*2 B4*2 E5*4 | r*4 G5*4 | E5*4 r*4 | r*2 B4*2 G4*4 | r*2 C5*2 E5*4 | r*4 A5*4 | F#5*4 D5*4 | r*8', ['Em', 'Em', 'Cmaj7', 'Cmaj7', 'Am', 'Am', 'Bm7', 'Bm7']),
   B=('B5*6 r*2 | r*2 D5*2 B5*4 | C6*4 B5*4 | A5*4 r*4 | G5*4 E5*4 | F#5*6 r*2 | E5*4 B4*4 | r*8', ['Em', 'G', 'Am', 'Am', 'Cmaj7', 'Bm7', 'Em', 'Em'])),
  loop=['A', O('B', lead='flute', octave=-1, drums='deep')]),
 # Drifting from world to world with a theremin. A major, over the game's own low A
 'one-more-orbit': dict(bpm=112, steps=8, beat_steps=2, lead='theremin', comp='vibes', style='drift', last='A', low='bass', room=2.8, bass_vol=0.32, comp_vol=0.07, pad=0.075, arp=('box', 1, 0.075, 0), crash=False,
  bassline=dict(drift=[(0, 0, 3), (3, 0, 3), (6, '12', 2)], burn=[(q, 0 if q % 4 < 3 else '12', 1) for q in range(8)]), stabs=dict(drift=[(2, 3)], burn=[(2, 2), (6, 2)]),
  drums=dict(main=dict(shaker='o.xoo.xo', kick='x.......'), burn=dict(kick='x...x...', snap='..x...x.', shaker='xoxoxoxo')), fill=(['tom', 'low'], [5, 6, 7]),
  tunes=dict(
   A=('E5*6 A5*2 | C#6*6 r*2 | D6*3 C#6*3 A5*2 | F#5*6 r*2 | A5*3 C#6*3 E6*2 | B5*6 r*2 | A5*3 B5*3 D6*2 | B5*4 G#5*4', ['A', 'A', 'D', 'D', 'F#m', 'E', 'D', 'E']),
   B=('F#6*4 D6*4 | E6*4 B5*4 | G#5*3 C#6*3 E6*2 | C#6*6 r*2 | A5*3 D6*3 F#6*2 | E6*3 B5*3 G#5*2 | A5*8 | r*8', ['D', 'E', 'C#m', 'F#m', 'D', 'E', 'A', 'A'])),
  loop=[O('A', lead='vibes'), O('A', octave=0, drums='burn'), O('B', style='burn', drums='burn', octave=-1, **{'with': 'strings'}), O('A', lead='marimba', style='burn', drums='burn')]),
 # Slow and warm, for a city at sunset. F major
 'skyline': dict(bpm=82, steps=16, beat_steps=4, lead='vibes', comp='keys', style='dusk', last='Fmaj9', swing=0.26, swing_steps=1, room=1.6, bass_vol=0.5, comp_vol=0.13, pad=0.03, strum=0.016, crash=False,
  bassline=dict(dusk=[(0, 0, 5), (7, 0, 2), (10, 2, 3), (14, 'to', 2)]), stabs=dict(dusk=[(0, 6), (7, 3), (11, 4)]),
  drums=dict(main=dict(kick='x......x..x.....', brush='....x.......x...', hat='x.o.x.o.x.o.x.oo'), more=dict(kick='x......x..x.....', snare='....x.......x..o', hat='xoxoxoxoxoxoxoxo', shaker='..x...x...x...x.')), fill=(['low', 'conga'], [11, 13, 14, 15]),
  tunes=dict(
   A=('r*2 C5*2 E5*2 G5*2 A5*6 r*2 | C6*3 A5*3 F5*4 r*6 | r*2 D5*2 F5*2 A5*2 Bb5*6 r*2 | D6*3 Bb5*3 G5*4 r*6 | r*2 E5*2 G5*2 A5*2 C6*6 r*2 | C6*3 A5*3 F#5*4 r*6 | Bb5*4 A5*2 G5*2 F5*4 D5*4 | E5*6 G5*4 r*6', ['Fmaj9', 'Dm9', 'Gm9', 'C9', 'Am7', 'D7', 'Gm9', 'C9']),
   B=('D6*6 C6*2 A5*6 r*2 | C6*6 A5*2 G5*6 r*2 | Bb5*6 A5*2 F5*6 r*2 | A5*8 r*8 | F5*2 A5*2 C6*2 D6*6 r*4 | E6*4 C6*4 A5*6 r*2 | D6*4 Bb5*4 G5*4 A5*4 | G5*6 E5*4 r*6', ['Bbmaj7', 'Am7', 'Gm9', 'Fmaj9', 'Bbmaj7', 'Am7', 'Gm9', 'C9'])),
  loop=['A', O('B', lead='flute', drums='more', answer='vibes', octave=-1), O('A', lead='keys', drums='more', answer='flute')]),
 # A crow's card table, dealt by candlelight. G minor
 'crows-deck': dict(bpm=104,steps=8,beat_steps=2,lead='clarinet',comp='pizz',style='walk',last='Gm6',swing=0.3,swing_steps=1,room=1.8,bass_vol=0.5,comp_vol=0.2,pad=0.03,crash=False,
 bassline=dict(walk=[(0,0,2),(2,1,2),(4,2,2),(6,'to',2)],two=[(0,0,3),(4,2,3)]),stabs=dict(walk=[(2,1),(5,1)],two=[(2,1),(6,1)]),
 drums=dict(main=dict(ride='x.xxx.xx',brush='..x...x.',kick='x...o...'),snap=dict(snap='..x...x.',shaker='o.xoo.xo')),fill=(['brush','low'],[5,6,7]),
 tunes=dict(
 A=('r D5 G5 Bb5 A5*2 F#5 D5 | F5*3 E5 D5*4 | r Eb5 G5 C6 Bb5*2 G5 Eb5 | A5*3 G#5 A5*2 r*2 | r D5 G5 Bb5 D6*2 Bb5 G5 | C#6*2 Bb5 G5 E5*4 | A5*2 C6 Eb6 D6 C6 A5 F#5 | G5*4 r*4',['Gm6','Bb7','Eb7','D7','Gm6','C#dim','D7','Gm6']),
 B=('F5*2 A5 C6 D6*2 C6 A5 | G5*2 Bb5 Eb6*3 r*2 | E5*2 G5 Bb5 C#6*2 Bb5 G5 | F5*2 A5 D6*3 r*2 | G5*2 Bb5 D6 F6*2 D6 Bb5 | E6*3 Eb6 D6*2 C#6*2 | C6*2 A5 F#5 A5*2 C6*2 | Eb6*2 D6 C6 Bb5 A5 G5 F#5',['F7','Eb6','A7','Dm','Gm7','A7','D7','D7'])),
  loop=['A',O('B',lead='vibes',style='two',drums='snap',answer='pizz'),O('A',lead='vibes',bars=(0,4),**{'with':'clarinet','with_octave':-1})]),
 # A real foxtrot, slow-slow-quick-quick, for a father fox and a line of cubs in the snow. G major
 'foxtrot': dict(bpm=126, steps=8, beat_steps=2, lead='clarinet', comp='pizz', style='trot', last='G6', swing=0.3, swing_steps=1, room=1.7, bass_vol=0.5, comp_vol=0.2, crash=False,
  bassline=dict(trot=[(0, 0, 2), (4, 2, 2)], stride=[(0, 0, 2), (2, 1, 2), (4, 2, 2), (6, 'to', 2)]), stabs=dict(trot=[(2, 1), (6, 1)], stride=[(2, 1), (6, 1)]),
  drums=dict(main=dict(jingle='x.o.x.o.', brush='..x...x.', kick='x...x...'), more=dict(jingle='xoxoxoxo', brush='..x...xo', kick='x...x...', block='.....x.x')), fill=(['block', 'low'], [5, 6, 7]),
  tunes=dict(
   A=('D5*2 G5*2 B5 A5 G5*2 | E5*2 G5*2 E5*4 | C5*2 E5*2 A5 G5 E5*2 | F#5*2 A5*2 D5*4 | D5*2 G5*2 B5 A5 G5*2 | B5*2 G#5*2 E5*4 | A5*2 C6 A5 F#5*2 D5 F#5 | G5*4 r*4', ['G6', 'Em', 'Am7', 'D7', 'G6', 'E7', 'D7', 'G6']),
   B=('E5 G5 C6*2 E6*2 C6*2 | D6 B5 G5*2 B5*4 | C6 A5 E5*2 A5*2 C6*2 | B5*4 G5*4 | E5 G5 C6*2 E6*2 C6*2 | D6 B5 G5*2 E5*4 | C#5*2 E5*2 A5*2 G5 E5 | F#5*2 A5*2 C6*2 A5 F#5', ['C6', 'G6', 'Am', 'Em', 'C6', 'G6', 'A7', 'D7'])),
  loop=['A', O('A', lead='pluck', answer='bells', **{'with': 'box', 'with_octave': 1}), O('B', lead='whistle', style='stride', drums='more', octave=-1), O('A', lead='clarinet', drums='more', **{'with': 'bells'})]),
}
FILE = {'crows-deck': 'table.mp3'}
def check(id, T):  # long notes that sit a semitone above a note of the chord sound wrong
    for k, (tune, chords) in T['tunes'].items():
        for b, q, m, ln in M.parse(tune, T['steps']):
            r, tones = M.chord(chords[b]); d = (m - r) % 12
            if ln * 60 / T['bpm'] / T['beat_steps'] > 0.3 and d not in [x % 12 for x in tones] and any((d - x) % 12 == 1 for x in tones): print('  clash?', id, k, 'bar', b + 1, 'step', q, chords[b])
if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    for id, T in GAMES.items():
        if len(sys.argv) > 1 and id not in sys.argv[1:]: continue
        check(id, T); mix, length = M.perform(T, True); M.save(f'{here}/../../{id}/{FILE.get(id, "tune.mp3")}', mix, '96k'); print(id, 'length', round(length, 4), 'peak', round(float(np.abs(mix).max()), 2), flush=True)
