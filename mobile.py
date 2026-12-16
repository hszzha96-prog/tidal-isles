"""Touch and layout regression. Run node build.mjs --test first."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 a=b.new_page(viewport={'width':375,'height':812},reduced_motion='reduce',has_touch=True,is_mobile=True,offline=True)
 errors=[]
 a.on('pageerror',lambda err:errors.append(str(err)))
 a.set_default_timeout(10000)
 a.add_init_script("""if(!localStorage.getItem('tidal-isles.v1')){
 localStorage.setItem('tidal-isles.pref.1',JSON.stringify({map:true}))
 localStorage.setItem('tidal-isles.v1',JSON.stringify({v:1,cfg:{n:3,humans:1,target:20,level:'normal',names:[],seed:13},history:[]}))}""")
 a.goto(Path('debug.html').resolve().as_uri())
 ev=a.evaluate
 def tap(c):
  s='dialog[open] ' if ev("document.querySelector('dialog').open") else 'main '
  a.locator(s+'button[data-cmd="'+c+'"]:visible').first.tap()
 def size(w,h):
  a.set_viewport_size(dict(width=w,height=h))
  ev('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))')
 def check():
  issues=ev("""()=>{
   const bad=[]
   for(const el of document.querySelectorAll('main,header,#panel,.contract,.status,.footbox,.actiongrid,button.hint')){
    if(el.scrollWidth>el.clientWidth+1)bad.push([el.className||el.id||el.tagName,el.scrollWidth-el.clientWidth])
   }
   for(const el of document.querySelectorAll('#panel .cta,#panel .hint,#panel .action,#panel .mobileUndo,#panel .configline button,nav button')){
    const r=el.getBoundingClientRect()
    if(!r.width)continue
    if(r.bottom>innerHeight+1||r.top<0||r.left<0||r.right>innerWidth+1||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))bad.push([el.dataset.cmd,'offscreen/covered'])
   }
   return bad
  }""")
  assert not issues,(a.viewport_size,issues)
  assert ev("document.querySelector('dialog').getBoundingClientRect().width===0")
  assert not errors,errors
 sizes=[(320,568),(360,640),(375,812),(390,844),(430,932),(568,320),(667,375),(740,360),(800,375),(812,375),(844,390),(932,430)]
 def matrix(name):
  for w,h in sizes:
   size(w,h);check()
  print(name, 'passed',len(sizes),'sizes')
 matrix('New game')
 size(320,568)
 tap('open:hint');tap('roll')
 a.wait_for_function('test.s.phase==="act"')
 assert ev("document.querySelector('.suggested').dataset.cmd==='open:paths'")
 matrix('After roll')
 size(844,390)
 tap('open:paths');tap('do:bridge::')
 assert ev('test.s.players[0].bridge')
 matrix('Bridge with undo')
 size(375,812)
 tap('undo')
 assert not ev('test.s.players[0].bridge')
 tap('open:hint');tap('do:bridge::')
 a.reload()
 assert ev("document.querySelector('.suggested').dataset.cmd==='open:orders'")
 tap('open:hint');tap('do:deliver:5:')
 assert ev("test.s.players[0].points===2&&test.s.ap===0&&!document.querySelector('.lesson')")
 matrix('First delivery')
 size(360,640)
 tap('undo');tap('open:orders');tap('do:deliver:5:')
 tap('open:cards');tap('do:card:lucky:')
 tap('open:orders');tap('do:reserve:2:')
 assert ev('test.s.ap===1&&test.s.flags.reserve')
 matrix('Three-material order')
 print('Touch: first voyage via menus & advice, undo and reload, lucky card & reserve OK')
 for w,h in [(320,568),(568,320),(844,390)]:
  size(w,h)
  for tab in ['settings','orders','market','paths','build','cards','help','score','produce','hint','tide','setup','log']:
   ev("tab=>test.cmd('open:'+tab)",tab)
   assert ev("document.querySelector('dialog').clientWidth>=innerWidth*.65 && document.querySelector('#body').clientHeight>=85"),(w,tab)
   assert ev("document.querySelector('#body').scrollWidth<=document.querySelector('#body').clientWidth+1"),(w,tab)
   ev("test.cmd('dismiss')")
  print('13 panels',w,h,'OK')
 size(375,812)
 tap('open:setup');tap('draft:n:6');tap('draft:humans:2')
 a.locator('input[data-name="0"]').fill('港湾管理员甲乙丙丁戊')
 tap('start');tap('open:hint');tap('uncoach');tap('dismiss')
 a.reload()
 assert not ev("document.querySelector('.lesson')!==null")
 assert ev("document.querySelector('dialog.handoff[open]')!==null")
 tap('ready')
 tap('open:settings');tap('pref:coach:true');tap('dismiss')
 assert ev("document.querySelector('.lesson')!==null")
 tap('roll');a.wait_for_function('test.s.phase==="act"')
 tap('open:cards');tap('do:card:lucky:')
 tap('open:paths');tap('do:bridge::')
 matrix('Long name and undo')
 assert not errors,errors
 print('Settings opt-out & opt-in, persistent across reload OK')
 b.close()
