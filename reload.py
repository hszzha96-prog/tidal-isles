from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=b.new_page(reduced_motion='reduce')
 ev=page.evaluate
 page.add_init_script("""if (!localStorage.getItem('tidal-isles.v1')) localStorage.setItem('tidal-isles.v1',JSON.stringify({v:1,cfg:{n:3,humans:1,target:20,level:'normal',names:[],seed:13},history:[{type:'roll'},{type:'bridge'},{type:'deliver',id:5},{type:'reserve',id:2},{type:'card',id:'lucky'},{type:'build',id:'factory'},{type:'end'}]}))""")
 page.goto(Path('debug.html').resolve().as_uri())
 page.wait_for_function('test.s.round===2&&!test.s.active')
 state=ev('test.s')
 assert state['start']==13
 for i in range(10):
  page.reload()
  current=ev('test.s')
  assert state==current,(i,[(key,state[key],current.get(key)) for key in state if state[key]!=current.get(key)])
 print('Seed 13 round 2: ten reloads identical')
 b.close()
