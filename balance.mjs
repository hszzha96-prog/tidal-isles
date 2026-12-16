import assert from 'node:assert/strict'
import { create, play, rank, parts, KEYS, here } from './game.js'
import { decide } from './bot.js'
const data=[]
for(const n of [2,3,4,5,6]){
 const count=Number(process.argv[2]||200)
 let decisions=0,rounds=0,ties=0,wins=Array(n).fill(0),points=Array(n).fill(0),scores=Array(5).fill(0),built=0,failed=0,delivered=0
 for(let i=0;i<count;i++){
  let s=create({n,humans:0,target:20,seed:(Math.imul(i,1573420487)+992924)>>>0,level:'normal'})
  while(s.phase!=='over'){
   assert.ok(s.round<100)
   let q=here(s), a=decide(s)
   assert.ok(play(s,a,true))
   assert.ok(KEYS.every(k=>q[k]>=0))
   decisions++
  }
  assert.ok(s.players[s.winner].points>=20)
  let co=s.players.filter(q=>!rank(q,s.players[s.winner])).length
  if(co>1)ties++
  rounds+=s.round
  s.players.forEach((q,seat)=>{
   if(!rank(q,s.players[s.winner]))wins[seat]+=1/co
   points[seat]+=q.points
   built+=q.buildings.length
   failed+=q.missed
   delivered+=q.delivered
   parts(q).forEach((v,k)=>scores[k]+=v)
  })
 }
 const avg=x=>+(x/count/n).toFixed(3)
 let r={seats:n,games:count,decisions,rounds:rounds/count,sharedWins:ties,wins:wins.map(x=>+x.toFixed(2)),meanVP:points.map(k=>+(k/count).toFixed(2)),vpByType:scores.map(avg),buildings:avg(built),misses:avg(failed),delivered:avg(delivered)}
 data.push(r)
}
console.log(JSON.stringify(data,null,2))
