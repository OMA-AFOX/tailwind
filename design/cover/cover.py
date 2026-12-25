# Takes the cover, which is the Experiments page's picture of the game. Serve the folder above this repo on port 4190 first.
#   python3 design/cover/cover.py path/to/tailwind.jpg
import io, sys
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport=dict(width=1200, height=800), device_scale_factor=2); g.on('pageerror', lambda e: print(str(e)[:400]))
    g.goto('http://localhost:4190/tailwind/design/cover/cover.html'); g.wait_for_function('!!window.done'); Image.open(io.BytesIO(g.screenshot())).convert("RGB").resize((1200, 800), Image.LANCZOS).save(sys.argv[1], quality=92, subsampling=0); b.close()
