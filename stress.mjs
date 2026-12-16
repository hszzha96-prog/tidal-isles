import {create,here,play,reason,parts,KEYS,rank,legal} from './game.js'
import {decide} from './bot.js'
import assert from 'node:assert/strict'
const level=process.argv[2]||'normal',runs=Number(process.argv[3]||20)
const report={level,runsPerCell:runs,games:0,moves:0,maxSteps:0,byTarget:{},finalTurns:0,missedTwoStep:0,examples:[]}
// Lower bound on score attainable from the start of a final turn via 1–2 visible moves.
function bound(s){
 let v=here(s).points
 for(const a of legal(s)){
  if(['draw','end'].includes(a.type))continue
  const y=structuredClone(s)
  play(y,a,true)
  v=Math.max(v,here(y).points)
  for(const b of legal(y)){
   if(!['deliver','build','bridge','route'].includes(b.type))continue
   const z=structuredClone(y)
   play(z,b,true)
   v=Math.max(v,here(z).points)
  }
 }
 return v
}
for(const target of [12,20,30]){
 let rounds=0,wins=0,ties=0,worlds=0
 for(let n=2;n<=6;n++)for(let i=0;i<runs;i++){
  const seed=(Math.imul(i,2654435761)+n*8888+target*79)>>>0
  const cfg={n,humans:1,seed,target,level}
  let s=create(cfg),history=[],steps=0,min=null,path=[]
  while(s.phase!=='over'){
   let p=here(s)
   if(s.phase==='act'&&s.final&&steps===1){min=bound(s);report.finalTurns++;path=[]}
   const a=decide(s)
   assert.equal(reason(s,a),'')
   assert.ok(++steps<=10 && s.round<100)
   assert.ok(play(s,a,true))
   history.push(a);report.moves++
   if(min!=null)path.push(a)
   assert.ok(KEYS.every(k=>Number.isSafeInteger(p[k])&&p[k]>=0))
   assert.equal(p.points,parts(p).reduce((u,v)=>u+v))
   assert.ok(s.orders.filter(o=>o.tide==='any').length>=2&&new Set(s.orders.map(o=>o.name)).size===4)
   if(a.type==='end'){
    if(min!=null&&p.points<min){
     report.missedTwoStep++
     if(report.examples.length<2)report.examples.push({cfg,min,actual:p.points,seat:s.players.indexOf(p),path})
    }
    report.maxSteps=Math.max(steps,report.maxSteps)
    steps=0;min=null
   }
  }
  assert.equal(s.active,n-1)
  const top=s.players[s.winner]
  assert.ok(top.points>=target&&s.players.every(q=>rank(top,q)<=0))
  const replay=create(cfg)
  for(const a of JSON.parse(JSON.stringify(history)))assert.ok(play(replay,a,true))
  assert.deepEqual(replay,s)
  rounds+=s.round;wins+=s.winner===0;ties+=s.players.filter(q=>!rank(q,top)).length>1
  worlds+=s.players.filter(q=>q.buildings.includes('world')).length
  report.games++
 }
 report.byTarget[target]={games:runs*5,meanRounds:rounds/(runs*5),ties,worlds}
}
console.log(JSON.stringify(report,null,2))
