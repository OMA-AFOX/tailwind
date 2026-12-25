# Takes the cover, which is the Experiments page's picture of the game. Serve the folder above this repo on port 4190 first.
#   python3 design/cover/cover.py path/to/tailwind.jpg          the cover, 1200 x 800
#   python3 design/cover/cover.py path/to/tailwind.jpg wide     the same scene without the title, 1600 x 782, for the site's public/highlights
import io, sys
from playwright.sync_api import sync_playwright
from PIL import Image
wide = 'wide' in sys.argv; size = (1600, 782) if wide else (1200, 800)
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport=dict(width=size[0], height=size[1]), device_scale_factor=2); g.on('pageerror', lambda e: None if str(e) == 'done' else print(str(e)[:400]))
    g.goto('http://localhost:4190/tailwind/design/cover/cover.html' + ('?wide' if wide else '')); g.wait_for_function('!!window.done'); Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize(size, Image.LANCZOS).save(sys.argv[1], quality=90, subsampling=0); b.close()
