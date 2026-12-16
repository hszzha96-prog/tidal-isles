"""Offline release check. Pass an HTML filename to test a subsequent build."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os,sys
save=json.loads(Path('legacy-v1.json').read_text())['save']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=b.new_page(reduced_motion='reduce',offline=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r:errors.append(r.url) if r.url.startswith(('http:','https:')) else None)
 page.set_default_timeout(9000)
 page.goto(Path(sys.argv[1] if len(sys.argv)>1 else 'TidalIsles-1.3.html').resolve().as_uri())
 assert page.evaluate('typeof window.test')=='undefined'
 def click(cmd):page.locator(f'button[data-cmd="{cmd}"]:visible').first.click()
 click('open:settings')
 page.locator('#file').set_input_files(dict(name='old.json',mimeType='application/json',buffer=json.dumps(save).encode()))
 click('load')
 def read():return page.evaluate("JSON.parse(localStorage.getItem('tidal-isles.v1'))")
 assert read()==save
 page.reload()
 click('roll')
 page.wait_for_function("JSON.parse(localStorage.getItem('tidal-isles.v1')).history.at(-1).type==='roll'")
 assert read()['history']==save['history']+[{'type':'roll'}]
 click('open:orders')
 assert '在途订单' in page.locator('dialog').inner_text()
 assert not errors,errors
 print(b.version,'offline release: imported 1.0 game, reloaded, rolled, persisted, opened orders. No JS errors or HTTP requests.')
 b.close()
