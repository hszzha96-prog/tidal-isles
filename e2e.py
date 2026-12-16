"""Standalone offline full matches. No test API, no simulated game state.
Uses real UI commands for every move, exports for independent source replay."""
import json,os,subprocess,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
url=Path(sys.argv[1] if len(sys.argv)>1 else 'TidalIsles-1.4.html').resolve().as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_PATH'),args=['--no-sandbox','--disable-webgl'])
 for n,humans,target,level in [(2,2,12,'normal'),(3,1,20,'normal'),(6,1,30,'hard')]:
  p=b.new_page(viewport=dict(width=920,height=690),offline=True,reduced_motion='reduce')
  p.set_default_timeout(20000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('request',lambda r:errors.append(r.url) if r.url.startswith(('http:','https:')) else None)
  p.goto(url)
  ev=p.evaluate
  assert ev("typeof window.test")== 'undefined'
  def click(c):
   ev("""cmd=>{
    const root=document.querySelector('dialog[open]')||document.querySelector('main')
    const el=Array.from(root.querySelectorAll('button:enabled')).find(n=>n.dataset.cmd===cmd&&n.offsetWidth)
    if(!el)throw Error('Unavailable command '+cmd+' in '+root.className)
    el.click()
   }""",c)
  def export():
   click('open:settings')
   with p.expect_download() as d:click('export')
   data=json.loads(d.value.path().read_text())
   click('dismiss')
   return data
  def state():return ev("JSON.parse(localStorage.getItem('tidal-isles.v1'))")
  def tab():return ev("document.querySelector('dialog[open]')?.className||''")
  def verify():
   assert tab()=='end'
   return ev("""()=>({winners:document.querySelector('.victory h2').textContent,rows:[...document.querySelectorAll('dialog tbody tr')].map(r=>[...r.cells].map(c=>c.textContent.trim()))})""")
  click('open:setup')
  for key,value in [('n',n),('humans',humans),('target',target)]+([('level',level)] if humans<n else []):
   click(f'draft:{key}:{value}')
  p.locator('[data-name="0"]').fill('试航港')
  click('start')
  saved=None
  for step in range(500):
   assert not errors,errors
   page=tab()
   if page=='end':break
   if page=='handoff':click('ready');continue
   if page=='confirm':click('end');continue
   if page=='cards':click('dismiss');continue
   assert not page,page
   action=ev("document.querySelector('main .cta').dataset.cmd")
   if action=='skip':click('skip');continue
   if action=='roll':
    click('roll')
    p.wait_for_function("document.querySelector('main .cta').dataset.cmd==='finish'")
   elif action=='finish':
    if saved is None and len(state()['history'])>=3:
     saved=export()
     assert saved==state()
     click('watch');click('pause');click('step');click('step');click('exitwatch')
     assert state()==saved
     p.reload()
     assert state()==saved
     continue
    click('open:hint')
    ev("document.querySelector('dialog.hint[open] button.primary:enabled').click()")
   else:raise AssertionError(action)
  result=verify()
  final=state()
  p.reload()
  assert result==verify()
  click('dismiss')
  assert export()==final
  assert (final['cfg']['n'],final['cfg']['humans'],final['cfg']['target'],final['cfg']['level'])==(n,humans,target,level)
  ref=json.loads(subprocess.check_output(['node','verify-e2e.mjs'],input=json.dumps(final).encode()))
  assert result['winners']==ref['winners'] and result['rows']==ref['rows'],(ref,result)
  def upload(data):
   click('open:settings')
   p.locator('#file').set_input_files(dict(name='save.json',mimeType='application/json',buffer=json.dumps(data).encode()))
  upload(dict(saved,history=[{'type':'build','id':'world'}]))
  p.wait_for_function("document.querySelector('#toast').textContent.includes('存档无效')")
  assert state()==final
  upload(saved)
  p.wait_for_selector('dialog.overwrite[open]')
  click('dismiss')
  assert state()==final
  upload(saved)
  p.wait_for_selector('dialog.overwrite[open]')
  click('load')
  assert state()==saved
  upload(final)
  p.wait_for_selector('dialog.overwrite[open]')
  click('load')
  assert verify()==result and state()==final and not errors,errors
  print(n,humans,target,level,ref['rounds'],'rounds',ref['steps'],'steps',result['winners'],[r[-1] for r in result['rows']],'OK')
  p.close()
 b.close()
