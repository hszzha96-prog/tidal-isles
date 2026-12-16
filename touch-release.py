"""Offline 3D first voyage with real touch input on a non-debug HTML file."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_PATH'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 a=b.new_page(has_touch=True,is_mobile=True,viewport={'width':390,'height':844},offline=True,reduced_motion='reduce')
 errors=[]
 a.on('pageerror',lambda x:errors.append(str(x)))
 a.on('request',lambda r:errors.append(r.url) if r.url.startswith(('http:','https:')) else None)
 a.set_default_timeout(18000)
 a.goto(Path(sys.argv[1] if len(sys.argv)>1 else 'TidalIsles-1.4.html').resolve().as_uri())
 assert a.evaluate('typeof window.test')=='undefined'
 assert a.evaluate("!!document.querySelector('#map').getContext('webgl2')")
 def tap(sel):a.locator(sel).first.tap()
 def play(step):
  assert f'{step}/3' in a.locator('button.lesson').inner_text()
  tap('button.lesson')
  box=a.locator('dialog.hint[open]').bounding_box()
  assert box['width']>=290 and box['height']>=150,box
  tap('dialog.hint button.primary')
 play(1)
 a.wait_for_selector('.suggested[data-cmd="open:paths"]')
 a.set_viewport_size(dict(width=844,height=390))
 play(2)
 a.wait_for_selector('.suggested[data-cmd="open:orders"]')
 a.reload()
 a.set_viewport_size(dict(width=390,height=844))
 play(3)
 a.wait_for_selector('.mobileUndo')
 assert a.locator('.vp b').inner_text()=='2'
 assert a.evaluate("JSON.parse(localStorage.getItem('tidal-isles.v1')).history.map(a=>a.type)")==['roll','bridge','deliver']
 assert not errors,errors
 print(b.version,'offline single-file 3D, simulated touch and orientation, real reload, 2 VP, no JS errors or HTTP requests.')
 b.close()
