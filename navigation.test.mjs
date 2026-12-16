import {test} from 'node:test'
import assert from 'node:assert/strict'
import {nearestPort,framing,arrange} from './navigation.js'

test('Zoom follows the closest projected port inside an elliptical coast',()=>{
  const pts=[{x:10,y:40},{x:28,y:40},{x:75,y:80}]
  assert.equal(nearestPort(pts,20,40,15,6),1)
  assert.equal(nearestPort(pts,10,47,15,6),-1)
  assert.equal(nearestPort(pts,75,80,15,6),2)
  assert.equal(nearestPort([],10,40,15,6),-1)
})
test('Zoom framing returns smoothly to the board and never overshoots',()=>{
  for(const mode of [true,false]){
    assert.equal(framing(.8,mode),0)
    assert.equal(framing(1,mode),0)
    assert.equal(framing(3,mode),1)
    for(let k=100;k<370;k++) {
      const change=framing((k+1)/100,mode)-framing(k/100,mode)
      assert.ok(change>=0&&change<.033)
    }
  }
})
test('Rotated labels avoid HUD, boundaries and each other at 720 bearings per size',()=>{
  for(const [w,h] of [[320,260],[390,460],[860,610],[1220,710]])for(let k=0;k<720;k++){
    const objects=Array.from({length:8},(_,i)=>{
      const theta=Math.PI*(i/3+k/360),r=Math.min(w*.39,h*.56)*(i===6?0:i===7?.5:1)
      return {x:w/2+Math.sin(theta)*r,y:h/2+Math.cos(theta)*r*.7+20,width:i===7?42:i===0?110:70,height:24,bonus:i===7}
    })
    const blocks=[{left:6,top:8,right:132,bottom:64},{left:w-110,top:10,right:w-6,bottom:125}]
    const results=arrange(w,h,objects,blocks)
    assert.equal(results.length,8)
    assert.ok(results.filter(Boolean).length>=4)
    results.forEach((p,i)=>{
      if(!p)return
      const a=objects[i].width/2,b=objects[i].height/2
      const box={left:p.x-a,top:p.y-b,right:p.x+a,bottom:p.y+b}
      assert.ok(box.left>=0&&box.top>=0&&box.right<=w&&box.bottom<=h)
      for(const o of blocks)assert.ok(box.left>=o.right||box.right<=o.left||box.top>=o.bottom||box.bottom<=o.top)
      blocks.push(box)
    })
  }
})
