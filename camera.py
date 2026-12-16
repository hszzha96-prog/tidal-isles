"""Real canvas input tests. Run after node build.mjs --test."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=b.new_page(viewport={'width':1280,'height':750},reduced_motion='reduce',has_touch=True,offline=True)
 page.set_default_timeout(12000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("""localStorage.setItem('tidal-isles.v1',JSON.stringify({v:1,cfg:{n:6,humans:1,target:20,level:'normal',names:[],seed:13},history:[]}))""")
 page.goto(Path('debug.html').resolve().as_uri())
 ev=page.evaluate
 def frames():
  ev('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))')
 def cmd(c):
  page.locator('button[data-cmd="'+c+'"]:visible').first.click()
 def center(id):
  r=page.locator('#'+id).bounding_box()
  assert r,id
  return round(r['x']+r['width']/2),round(r['y']+r['height']/2)
 def inspect():
  frames()
  report=ev("""()=>{
   const box=document.querySelector('#board').getBoundingClientRect()
   const visible=Array.from(document.querySelectorAll('#labels button:not([hidden])'))
   const issues=[]
   for(const label of visible){
    const r=label.getBoundingClientRect()
    if(r.left<box.left||r.right>box.right||r.top<box.top||r.bottom>box.bottom)issues.push(label.id+' clipped')
    if(!label.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push(label.id+' covered')
    for(const o of [...visible,...document.querySelectorAll('#ranks,#climate,.tools')]){
      if(o===label)continue
      const q=o.getBoundingClientRect()
      if(r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top)issues.push(label.id+' overlaps '+o.id)
    }
   }
   return [issues,visible.length]
  }""")
  assert not report[0],report
  assert not errors,errors
  return report[1]
 def reset():
  page.keyboard.press('0');frames()
 def change(mode):
  cmd('open:settings');cmd('pref:map:'+mode);cmd('dismiss');frames()
 def pinch(x,y):
  client=page.context.new_cdp_session(page)
  for r in [13,20,33,45]:
   client.send('Input.dispatchTouchEvent',{'type':'touchStart' if r==13 else 'touchMove','touchPoints':[dict(id=1,x=x-r,y=y),dict(id=2,x=x+r,y=y)]})
  client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
  client.detach()
  frames()
 frames()
 initial=ev('test.s')
 for chart in [False,True]:
  page.set_viewport_size(dict(width=1280,height=750))
  if chart:change('true')
  assert ev('test.isChart')==chart
  assert inspect()>=7
  # Aim directly at an outer island, not a button.
  x,y=center('lab0');y-=68
  assert ev('([x,y])=>document.elementFromPoint(x,y).id',[x,y])=='map'
  page.mouse.click(x,y)
  page.wait_for_selector('dialog.isle[open] [data-cmd="focus:0"]')
  cmd('focus:0')
  inspect()
  assert abs(center('lab0')[0]-center('map')[0])<3
  reset()
  page.mouse.move(x,y)
  for _ in range(7):page.mouse.wheel(0,-120)
  page.wait_for_function("!document.querySelector('#lab0').hidden&&Math.abs(document.querySelector('#lab0').getBoundingClientRect().x+document.querySelector('#lab0').offsetWidth/2-document.querySelector('#map').clientWidth/2)<4")
  inspect()
  reset()
  a=ev("document.querySelector('#rose').style.transform")
  page.mouse.move(300,420);page.mouse.down();page.mouse.move(384,462,steps=3);page.mouse.up()
  inspect()
  assert not ev('document.querySelector("dialog").open')
  assert ev("document.querySelector('#rose').style.transform")!=a
  reset()
  print('Chart' if chart else '3D','canvas selection, focus, wheel target, drag, compass, reset OK')
  for w,h in [(1280,750),(390,844),(360,640),(844,390)]:
   page.set_viewport_size(dict(width=w,height=h))
   reset()
   counts=[]
   for k in range(6):
    counts.append(inspect())
    page.keyboard.press('ArrowRight')
   print(w,h,'visible labels incl. bonus',counts)
  page.set_viewport_size(dict(width=390,height=844));reset()
  x,y=center('lab0')
  pinch(x,y-30)
  inspect()
  assert not ev('document.querySelector("dialog").open')
  assert abs(center('lab0')[0]-center('map')[0])<5
  reset()
  assert ev('test.s')==initial
  print('Two-touch zoom on home port OK, game state preserved')
 change('false')
 assert not ev('test.isChart')
 ev("document.getElementById('map').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
 page.wait_for_function("document.querySelector('#map').getContext('2d')!==null")
 inspect()
 assert ev('test.s')==initial
 cmd('roll');page.wait_for_function("test.s.phase==='act'")
 assert not errors,errors
 print('WebGL loss switched to chart, retained state and roll works')
 b.close()
