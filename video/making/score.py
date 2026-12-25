"""The launch video's music: one tune, "Updraft", passed through a different band for each world. Cuts in film.js land on its bars.
   python3 score.py out.wav"""
import os, subprocess, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'soundtrack'))
import make as M
from score import TRACKS
from worlds import GROOVES, O
T = dict(next(t for t in TRACKS if t['id'] == 'hills'))
bossa = next(t for t in TRACKS if t['id'] == 'map'); T['bassline'] = {**T['bassline'], **bossa['bassline']}; T['stabs'] = {**T['stabs'], **bossa['stabs']}; T['drums'] = {**T['drums'], 'bossa': bossa['drums']['main']}
def use(name, part):  # one band's way of playing, under a name of its own
    G = GROOVES[name]; k = f'{name}_{part}'; T['bassline'][k] = G['bassline'][part]; T['stabs'][k] = G['stabs'][part]; T['drums'][k] = G['drums']['main' if part == 'a' else 'big']; return dict(style=k, drums=k)
T.update(room=1.6, comp_vol=0.19)
FORM = [
 O('A', lead='whistle', bars=(0, 4), style='bossa', drums='bossa', quiet=True),                                    # the still island, and the crow
 O('A', lead='trumpet', bars=(4, 6), style='drive', drums='big', **{'with': 'brass'}),                             # the title
 O('A', lead='flute', bars=(6, 8), style='lift', drums='big', **{'with': 'clarinet'}),                             # World 1
 O('B', lead='reed', bars=(0, 2), **use('stomp', 'b'), **{'with': 'whistle'}),                                     # World 2
 O('B', lead='clarinet', bars=(2, 4), **use('belly', 'b')),                                                        # World 3
 O('B', lead='vibes', bars=(4, 6), **use('swing', 'a'), answer='box'),                                             # World 4
 O('B', lead='piano', bars=(6, 8), **use('boogie', 'b'), **{'with': 'trumpet'}),                                   # World 5
 O('C', lead='flute', bars=(0, 2), **use('pop', 'b'), **{'with': 'box'}),                                          # World 6
 O('C', lead='strings', bars=(2, 4), vol=2, **use('bolero', 'b'), **{'with': 'clarinet'}),                         # World 7
 O('C', lead='trumpet', bars=(4, 8), **use('rock', 'b'), **{'with': 'brass'}),                                     # the Crow King
 O('A', lead='trumpet', bars=(0, 4), style='drive', drums='big', **{'with': 'brass'}),                             # home
]
if __name__ == '__main__':
    mix, body = M.perform(T, False, FORM); M.np.save('/tmp/film/mix.npy', mix)
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', '-', sys.argv[1]], stdin=subprocess.PIPE); p.stdin.write((mix * 32767).astype('<i2').tobytes()); p.stdin.close(); p.wait()
    print('bar', 60 / 128 * 4, 'body', body, 'total', len(mix) / 44100)
