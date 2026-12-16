import {test} from 'node:test'
import assert from 'node:assert/strict'
import {create,here,play,reason} from './game.js'
import {firstVoyage} from './first-voyage.js'

test('First voyage for every human seat, 2–6 ports, 12 seeds, all opening dice',()=>{
 const dice=new Set()
 for(let n=2;n<=6;n++)for(let seed=0;seed<12;seed++){
  const s=create({n,humans:n,seed:Math.imul(seed,48271713)})
  for(let seat=0;seat<n;seat++){
   const p=here(s)
   for(let step=1;step<=3;step++){
    const before=structuredClone(s)
    const t=firstVoyage(s)
    assert.equal(t.step,step)
    assert.deepEqual(s,before)
    assert.equal(reason(s,t.action),'')
    assert.ok(play(s,t.action))
    dice.add(s.die)
   }
   assert.equal(p.points,2);assert.equal(p.delivered,1);assert.equal(s.ap,0)
   assert.equal(firstVoyage(s),null)
   assert.ok(play(s,{type:'end'}))
  }
  assert.equal(firstVoyage(s),null)
 }
 assert.equal(dice.size,6)
})
test('Guidance yields to a different opening or an unavailable bridge',()=>{
 for(const a of [{type:'work'},{type:'build',id:'fish'},{type:'deliver',id:5}]){
  const s=create()
  play(s,{type:'roll'})
  assert.ok(play(s,a))
  assert.equal(firstVoyage(s),null)
 }
 const s=create()
 play(s,{type:'roll'})
 const p=here(s)
 p.wood=1
 assert.equal(firstVoyage(s),null)
 p.wood=2;p.block=1
 assert.equal(firstVoyage(s),null)
 p.block=0;p.bot=true
 assert.equal(firstVoyage(s),null)
})
test('Guidance follows a restored turn and refuses a missing delivery cost',()=>{
 const s=create()
 play(s,{type:'roll'})
 const pre=structuredClone(s)
 play(s,{type:'bridge'})
 assert.equal(firstVoyage(s).step,3)
 assert.equal(firstVoyage(pre).step,2)
 here(s).fish=0
 assert.equal(firstVoyage(s),null)
})
