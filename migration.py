"""Supply latest HTML, then one or more historical offline HTML files.
Uses a disposable browser context for each file. No write to source files."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys,json
if len(sys.argv)<3: raise SystemExit('Usage: python migration.py latest.html earlier.html ...')
latest=Path(sys.argv[1]).resolve().as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--no-sandbox','--disable-webgl'])
 errors=[]
 def open_file(url):
  page=b.new_page(offline=True,reduced_motion='reduce')
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url)
  assert page.evaluate('typeof window.test')=='undefined'
  return page
 def click(cmd):
  p.evaluate("""c=>{
   const root=document.querySelector('dialog[open]')||document.querySelector('main')
   const button=[...root.querySelectorAll('button:enabled')].find(x=>x.dataset.cmd===c&&x.offsetWidth)
   if(!button)throw Error(c)
   button.click()
  }""",cmd)
 def visible():
  return p.evaluate("""()=>['#stock','.vp','.pending'].map(x=>document.querySelector(x).innerText)""")
 def export():
  click('open:settings')
  with p.expect_download() as d:click('export')
  raw=d.value.path().read_bytes()
  click('dismiss')
  return raw
 for old in sys.argv[2:]:
  p=open_file(Path(old).resolve().as_uri())
  click('roll');p.wait_for_selector('main [data-cmd="finish"]')
  for c in ['open:paths','do:bridge::','open:orders','do:deliver:5:','open:cards','do:card:lucky:','open:orders','do:reserve:2:']:
   click(c)
  view=visible()
  raw=export()
  assert len(json.loads(raw)['history'])==5
  p.close()
  p=open_file(latest)
  click('open:settings')
  p.locator('#file').set_input_files(dict(name='progress.json',mimeType='application/json',buffer=raw))
  p.wait_for_selector('dialog.overwrite[open]')
  click('load')
  p.reload()
  assert visible()==view,(visible(),view)
  assert json.loads(export())==json.loads(raw)
  click('open:produce');click('do:work::')
  assert json.loads(export())['history'][-1]['type']=='work'
  assert not errors,errors
  print(Path(old).name,'export -> import -> reload -> compare inventory, score, order and full history -> continue and export OK')
  p.close()
 b.close()
