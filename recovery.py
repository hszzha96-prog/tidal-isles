"""Fault injection and watch isolation in a private disposable browser profile."""
import json,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
url=Path(sys.argv[1] if len(sys.argv)>1 else 'TidalIsles-1.4.html').resolve().as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--no-sandbox','--disable-webgl'])
 context=b.new_context(viewport=dict(width=1200,height=780),offline=True,reduced_motion='reduce')
 p=context.new_page()
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(18000)
 ev=p.evaluate
 p.goto(url)
 def click(c):
  p.locator(('dialog[open]' if ev("document.querySelector('dialog').open") else 'main')+' [data-cmd="'+c+'"]:visible').first.click()
 def score():return p.locator('main .vp b').inner_text()
 def saves():return ev("['tidal-isles.v1','tidal-isles.v1.previous'].map(k=>localStorage.getItem(k))")
 click('roll')
 p.wait_for_selector('[data-cmd=finish]')
 click('open:paths');click('do:bridge::')
 assert score()=='1'
 ev("localStorage.setItem('tidal-isles.pref.1','{broken')")
 p.reload()
 assert score()=='1'
 click('open:orders');click('do:deliver:5:')
 assert score()=='2'
 before=saves()
 assert json.loads(before[1])['history'][-1]['type']=='bridge'
 p.goto(url+'#watch');p.reload()
 p.wait_for_selector('.livehead')
 click('pace:4')
 p.wait_for_function("""Number(document.querySelector('.livehead').innerText.match(/第 (\\d+) 步/)[1])>=1""")
 pause=p.locator('.watchcontrols [data-cmd=pause]')
 ref=pause.element_handle()
 pause.hover();p.mouse.down()
 step=p.locator('.livehead small').inner_text()
 p.wait_for_function("t=>document.querySelector('.livehead small').innerText!==t",arg=step)
 p.mouse.up()
 assert ref.evaluate("el=>el.isConnected")
 p.wait_for_function("document.querySelector('.livehead').innerText.includes('已暂停')")
 click('step');click('open:log');click('dismiss');click('exitwatch')
 assert saves()==before and score()=='2'
 assert ev("location.hash")=='' 
 p.reload()
 assert saves()==before and score()=='2' and not p.locator('.livehead').count()
 print('Preferences isolation, pause across 4x tick, step, log, hash exit, reload, both saves intact OK')
 ev("localStorage.setItem('tidal-isles.v1','{bad')")
 p.reload()
 assert score()=='1'
 assert '备份' in p.locator('#toast').inner_text()
 click('open:orders');click('do:deliver:5:')
 assert saves()==before
 print('Previous validated snapshot restored and resumed OK')
 q=context.new_page();q.goto(url)
 q.locator('main [data-cmd="open:cards"]').first.click()
 q.locator('dialog [data-cmd="do:card:lucky:"]').first.click()
 other=saves()
 assert other!=before
 click('open:orders');click('do:reserve:2:')
 assert saves()==other
 click('open:settings')
 assert '其他窗口' in p.locator('dialog').inner_text()
 click('dismiss');q.close()
 print('Stale window prevented from overwriting a newer save OK')
 ev("localStorage.setItem('tidal-isles.v1','{bad');localStorage.setItem('tidal-isles.v1.previous','{bad2')")
 p.reload();click('roll');p.wait_for_selector('[data-cmd=finish]')
 assert saves()==['{bad','{bad2']
 click('open:settings')
 assert '临时对局' in p.locator('dialog').inner_text()
 click('open:setup');click('start')
 assert json.loads(saves()[0])['history']==[] and saves()[0]==saves()[1]
 assert not errors,errors
 print('Both bad records retained until explicit new game OK')
 b.close()
