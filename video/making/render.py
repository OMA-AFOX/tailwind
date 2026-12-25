"""Films the launch video. Run it from the game's folder, after score.py and clips.mjs:
   python3 video/making/render.py CLIPS.json sheet OUT.png        one small frame for every half bar
   python3 video/making/render.py CLIPS.json FIRST LAST OUT.mp4   part of the film, in frames, without sound"""
import base64, functools, http.server, json, os, subprocess, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
CLOCK = """let q=[];window.requestAnimationFrame=(f)=>{q.push(f);return q.length};const F0=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'font');Object.defineProperty(CanvasRenderingContext2D.prototype,'font',{get:F0.get,set(v){F0.set.call(this,v.replace('Nunito','Inter, Nunito'))}});window.__tick=(t)=>{const now=q;q=[];for(const f of now)f(t)};let seed=7;Math.random=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome')); g = b.new_page(viewport={'width': 1920, 'height': 1080}); g.on('pageerror', lambda e: print('PAGE ERROR', e)); g.add_init_script(CLOCK); g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_timeout(600)
    g.evaluate("async(c)=>{window.__step=(await import('/game.js')).step;window.F=await import('/video/making/film.js');await F.setup(c)}", json.load(open(sys.argv[1])))
    if sys.argv[2] == 'sheet':
        data = g.evaluate("""()=>{const C=8,W=320,H=180,n=60,c=document.createElement('canvas');c.width=C*W;c.height=Math.ceil(n/C)*H;const q=c.getContext('2d');let f=0,k=0;const last=Math.floor(F.LONG*F.FPS)-1;for(k=0;k<n;k++){const to=Math.min(last-10,Math.round((k*0.5+0.32)*F.BAR*F.FPS));let o;for(;f<=to;f++)o=F.frame(f);if(o)q.drawImage(o,(k%C)*W,Math.floor(k/C)*H,W,H)}return c.toDataURL('image/png')}"""); open(sys.argv[3], 'wb').write(base64.b64decode(data.split(',')[1]))
    else:
        first, last, out = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-maxrate', '8M', '-bufsize', '12M', '-pix_fmt', 'yuv420p', '-g', '120', '-video_track_timescale', '15360', out], stdin=subprocess.PIPE)
        g.evaluate('(f)=>{for(let k=F.before(f);k<f;k++)F.frame(k)}', first)
        for f in range(first, last): ff.stdin.write(base64.b64decode(g.evaluate("(f)=>F.frame(f).toDataURL('image/jpeg',0.94)", f).split(',')[1]))
        ff.stdin.close(); ff.wait()
    b.close()
