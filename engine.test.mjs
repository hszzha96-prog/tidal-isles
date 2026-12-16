// Run with node engine.test.mjs (or node --test engine.test.mjs).
// Uses generated game actions, no browser or installed dependencies.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  ACH, BUILD, CARDS, KEYS, RAW, STOCK, blocked, copy, create, here, legal,
  link, matches, parts, play, price, processing, rank, reason, reward, shipping,
  tradeGap, validTrade
} from './game.js'
import { decide } from './bot.js'

function apply(s, type, id, to) {
  const a = typeof type === 'object' ? type : {type, id, to}
  assert.equal(reason(s,a),'',JSON.stringify(a)+' should be legal')
  assert.equal(play(s,a),true,JSON.stringify(a))
  return s
}
function reject(s, type, id, to) {
  const before = structuredClone(s)
  const a = typeof type === 'object' ? type : {type, id, to}
  assert.ok(reason(s,a),JSON.stringify(a)+' should be denied')
  assert.equal(play(s,a),false)
  assert.deepEqual(s,before,'rejected action changed the game')
}
function start(options={}) {
  return apply(create(options),'roll')
}
function rich(s) {
  for (const k of KEYS) here(s)[k]=30
  return s
}
function sums(s) {
  return KEYS.map(k=>s.players.reduce((n,p)=>n+p[k],0))
}
function replay(c, moves) {
  const s=create(c)
  for (const a of JSON.parse(JSON.stringify(moves))) assert.equal(play(s,a),true)
  return s
}
function check(s) {
  assert.ok(s.players[s.active])
  assert.equal(s.turn,(s.round-1)*s.players.length+s.active+1)
  assert.equal(s.high,s.round%2===0)
  assert.ok(['sun','rain','fog'].includes(s.weather))
  assert.ok(['roll','act','over'].includes(s.phase))
  assert.ok(Number.isInteger(s.ap)&&s.ap>=0&&s.ap<=3)
  assert.equal(s.orders.length,4)
  assert.ok(s.orders.filter(o=>o.tide==='any').length>=2,'keep at least two general contracts')
  assert.equal(new Set(s.orders.map(o=>o.name)).size,4)
  const orders=[...s.orders,...s.players.flatMap(p=>p.orders)]
  assert.equal(new Set(orders.map(o=>o.id)).size,orders.length)
  for (const p of s.players) {
    for(const k of KEYS) assert.ok(Number.isSafeInteger(p[k])&&p[k]>=0,k+' invalid')
    assert.ok(p.buildings.length<=p.land && p.land>=1&&p.land<=10)
    assert.equal(p.buildings.length,new Set(p.buildings).size)
    assert.ok(p.buildings.every(b=>Object.hasOwn(BUILD,b)))
    assert.equal(p.ach.length,new Set(p.ach).size)
    assert.ok(p.ach.every(a=>Object.hasOwn(ACH,a)))
    assert.equal(p.points,parts(p).reduce((a,b)=>a+b,0))
    assert.equal(p.ach.includes('trade'),p.delivered>=3)
    assert.equal(p.ach.includes('raw'),RAW.every(id=>p.buildings.includes(id)))
    assert.equal(p.ach.includes('links'),p.bridge&&p.route)
    assert.ok(p.cards.length<=4 && p.cards.every(c=>Object.hasOwn(CARDS,c)))
    assert.ok(p.orders.length<=2 && p.orders.every(o=>o.due===s.round||o.due===s.round+1))
  }
  assert.equal(Boolean(s.final),s.players.some(p=>p.points>=s.target))
  if (s.phase==='over') {
    assert.equal(s.active,s.players.length-1)
    assert.ok(s.players[s.winner].points>=s.target)
    assert.equal(s.players[s.winner],s.players.slice().sort(rank)[0])
    assert.deepEqual(legal(s),[])
    assert.equal(decide(s),null)
  } else assert.equal(s.winner,null)
}

test('Opening, phase gates and finite action allowance',()=>{
  for (let n=2;n<=6;n++) {
    const s=create({n,humans:n-1,seed:0})
    assert.equal(new Set(s.players.map(q=>q.slot)).size,n)
    assert.equal(s.players.filter(q=>q.bot).length,1)
    assert.deepEqual(legal(s),[{type:'roll'}])
    reject(s,'work'); reject(s,'end'); reject(s,'bridge')
    apply(s,'roll')
    assert.ok(s.die>=1&&s.die<=6)
    assert.equal(s.ap,2)
    reject(s,'roll')
    apply(s,'work');apply(s,'work')
    reject(s,'work')
    apply(s,'card','lucky')
    assert.equal(s.ap,1)
    apply(s,'work');reject(s,'work')
    apply(s,'end')
    assert.equal(s.active,1)
    assert.equal(s.die,0)
    assert.deepEqual(s.flags,{})
    check(s)
  }
})

test('Dice pay all matching buildings, active bank and high-tide hotel',()=>{
  const s=create({n:2})
  let seen=new Set()
  for(let i=0;i<6;i++) {
    // Select a seed whose next deterministic roll has the required face.
    s.seed=Math.floor((((i+.5)/6+1)*4294967296-1013904223)/1664525)
    s.players[0].buildings=['bank']
    s.players[1].buildings=Object.keys(BUILD)
    s.high=true
    s.phase='roll'
    const old=s.players.map(p=>KEYS.map(k=>p[k]))
    apply(s,'roll')
    seen.add(s.die)
    assert.equal(s.rolls[0].gold,s.die===3?4:2)
    assert.equal(s.rolls[0][RAW[(s.die-1)%3]],1)
    assert.deepEqual(s.rolls[1],[{fish:2,gold:2},{wood:2,gold:2},{ore:2,gold:2},{goods:1},{gold:2},{gold:9}][s.die-1])
    s.players.forEach((p,j)=>KEYS.forEach((k,h)=>assert.equal(p[k]-old[j][h],s.rolls[j][k]||0)))
  }
  assert.equal(seen.size,6)
})

test('Land and sea links are exclusive to the right tide, persistent and score once',()=>{
  const s=rich(start({n:2}))
  const q=here(s)
  reject(s,'route')
  assert.equal(shipping(s)[0].fee,3)
  apply(s,'bridge')
  assert.equal(q.points,1);assert.ok(link(s,q));assert.equal(shipping(s)[0].fee,0)
  reject(s,'bridge')
  apply(s,'end');apply(s,'roll');apply(s,'end')
  assert.equal(s.round,2);assert.equal(s.high,true)
  assert.ok(!link(s,q))
  s.weather='sun'
  assert.equal(shipping(s)[0].fee,2)
  apply(s,'roll')
  apply(s,'route')
  assert.equal(q.points,4);assert.deepEqual(q.ach,['links'])
  assert.equal(shipping(s)[0].fee,0)
  s.weather='fog'
  assert.equal(shipping(s)[0].fee,1)
  const o=q.orders[0]
  assert.equal(reward(s,o),o.gold+1)
  apply(s,'build','light')
  assert.equal(shipping(s)[0].fee,0)
  assert.equal(reward(s,o),o.gold+3)
  check(s)
})

test('Contract requires tide, stock and advance payment. Toll recipient is paid once',()=>{
  const s=start()
  const [p,q]=s.players
  const high=s.orders.find(o=>o.tide==='high')
  assert.ok(!matches(s,high))
  apply(s,'reserve',high.id)
  reject(s,'reserve',s.orders[0].id)
  reject(s,'deliver',high.id)
  assert.equal(p.orders.length,2)
  const o=p.orders[0]
  p.gold=1
  reject(s,'deliver',o.id)
  q.bridge=true;q.points=1
  q.toll=2
  assert.deepEqual(shipping(s).map(w=>w.fee),[2,3])
  reject(s,'deliver',o.id,1)
  p.gold=2;p.fish=0
  reject(s,'deliver',o.id,1)
  p.fish=1
  const before=sums(s)
  apply(s,'deliver',o.id,1)
  assert.equal(q.tolls,2)
  assert.equal(p.gold,o.gold)
  assert.equal(p.orders.length,1)
  assert.equal(p.points,o.vp)
  assert.equal(p.delivered,1)
  assert.deepEqual(sums(s),before.map((n,i)=>i===0?n+o.gold:n-(o.need[KEYS[i]]||0)))
  reject(s,'deliver',o.id,1)
  check(s)
})

test('Only the port fee reaches a lender under fog. Deep-water port remains usable at either tide',()=>{
  const s=rich(start())
  const [p,q]=s.players
  q.buildings=['port']
  assert.ok(link(s,q))
  s.high=true;s.weather='fog'
  const o=p.orders[0]
  assert.ok(link(s,q))
  const gold=q.gold,before=p.gold
  apply(s,'deliver',o.id,1)
  assert.equal(q.gold,gold+q.toll)
  assert.equal(p.gold,before+o.gold+1-q.toll-1)
})

test('Closure covers exactly the target’s next turn, including round wrap',()=>{
  for(const wrap of [false,true]){
    const s=start()
    if(wrap){apply(s,'end');apply(s,'roll');apply(s,'end');apply(s,'roll')}
    const idx=wrap?0:1, q=s.players[idx]
    q.buildings=['port'];q.points=2
    here(s).cards=['close']
    reject(s,'card','close',s.active)
    reject(s,'card','close',88)
    apply(s,'card','close',idx)
    assert.ok(blocked(s,q));assert.ok(!link(s,q))
    assert.ok(!shipping(s).some(w=>w.to===idx))
    apply(s,'end');apply(s,'roll')
    assert.equal(s.active,idx);assert.ok(blocked(s,q))
    apply(s,'end')
    assert.ok(!blocked(s,q),'port still blocked after target ended its turn')
    assert.ok(link(s,q))
    check(s)
  }
})

test('Free market and bilateral trade have separate turn caps. Trades conserve every good',()=>{
  const s=start({humans:2})
  assert.deepEqual(price(s,'wood'),{buy:2,sell:1})
  apply(s,'buy','wood')
  reject(s,'sell','ore')
  for (const k of STOCK) assert.ok(price(s,k).buy>=price(s,k).sell)
  const a={type:'trade',give:{wood:1,gold:1},take:{ore:1,fish:1},to:1}
  for(const bad of [{to:0},{to:10},{give:{}},{give:{wood:1.5}},{take:{fish:-1}},{give:{wood:0}},{take:{ore:88}},{take:{star:1}},{take:{wood:1}}])reject(s,{...a,...bad})
  assert.ok(validTrade(s,a))
  const old=sums(s)
  apply(s,a)
  assert.deepEqual(sums(s),old)
  assert.equal(s.ap,2)
  reject(s,{type:'trade',give:{ore:1},take:{gold:1},to:1})
  apply(s,'toll',1);reject(s,'toll',4)
  check(s)
})

test('Computer counteroffer respects outstanding cargo and never spends unavailable stock',()=>{
  const s=start()
  const a={type:'trade',to:1,give:{gold:1},take:{fish:1}}
  assert.equal(tradeGap(s,a),2)
  reject(s,a)
  a.give.gold+=tradeGap(s,a)
  assert.equal(tradeGap(s,a),0)
  const old=sums(s)
  apply(s,a)
  assert.deepEqual(sums(s),old)
})

test('Insurance covers a single overdue contract. Uninsured fines cannot make gold negative',()=>{
  const s=start({n:2})
  const p=here(s)
  p.cards=['insurance']
  apply(s,'card','insurance')
  apply(s,'reserve',s.orders[0].id)
  assert.equal(p.orders.length,2)
  apply(s,'end');assert.equal(p.orders.length,2)
  apply(s,'roll');apply(s,'end')
  apply(s,'roll');p.gold=0;apply(s,'end')
  assert.equal(p.gold,0);assert.equal(p.orders.length,0)
  assert.equal(p.missed,2);assert.equal(p.shield,false)
  const q=here(s)
  apply(s,'roll');q.gold=1;apply(s,'end')
  assert.equal(q.gold,0)
  check(s)
})

test('Card hand limit, free play, storm release, and rain gathering',()=>{
  const s=rich(start())
  const p=here(s)
  p.cards=['storm','swap','close','monopoly'];p.block=1
  reject(s,'draw')
  apply(s,'card','storm')
  assert.equal(p.ore,31);assert.equal(p.wood,31)
  assert.equal(p.block,0)
  reject(s,'card','swap')
  s.weather='rain'
  apply(s,'gather','ore')
  assert.equal(p.ore,34)
  reject(s,'gather','fish')
  apply(s,'draw')
  assert.equal(p.cards.length,4)
  assert.equal(p.gold,29)
  check(s)
})

test('Workshops and processing pay exact costs. Buildings require available land',()=>{
  const s=rich(start()),p=here(s)
  reject(s,'build','world')
  assert.deepEqual(processing(p),{cost:{fish:1,ore:1,gold:2},qty:1})
  apply(s,'process')
  assert.deepEqual(KEYS.map(k=>p[k]),[28,29,30,29,31])
  apply(s,'build','factory')
  s.ap=2
  reject(s,'build','factory');reject(s,'build','wood')
  apply(s,'process')
  assert.deepEqual(KEYS.map(k=>p[k]),[25,28,29,27,33])
  apply(s,'land')
  assert.equal(p.land,3)
  for (const k of RAW) {s.ap=2;if(p.land===p.buildings.length)apply(s,'land');apply(s,'build',k)}
  assert.deepEqual(p.ach,['raw'])
  s.ap=2
  apply(s,'build','world')
  assert.deepEqual(parts(p),[5,0,0,5,1])
  assert.equal(p.points,11)
  check(s)
})

test('Finale waits for all seats and ranks by score, delivered orders, then gold',()=>{
  const s=rich(start({target:1}))
  apply(s,'bridge')
  assert.equal(s.phase,'act')
  assert.equal(s.final,true)
  apply(s,'end')
  assert.equal(s.phase,'roll')
  apply(s,'roll');apply(s,'deliver',here(s).orders[0].id)
  apply(s,'end')
  assert.equal(s.phase,'roll')
  apply(s,'roll');apply(s,'bridge');apply(s,'end')
  assert.equal(s.phase,'over')
  assert.equal(s.winner,1)
  reject(s,'roll');reject(s,'end')
  check(s)
  assert.ok(rank({points:4,delivered:0,gold:0},{points:3,delivered:4,gold:50})<0)
  assert.ok(rank({points:1,delivered:1,gold:2},{points:1,delivered:1,gold:1})<0)
  assert.equal(rank(s.players[0],s.players[0]),0)
})

test('Full games, deterministic replay, legal AI, and no changes from looking ahead',()=>{
  for(let n=2;n<=6;n++)for (const [i,level] of ['easy','normal','hard'].entries()){
    const c={n,humans:0,target:[12,20,30][(n+i)%3],seed:n*9281+i,level}
    const s=create(c),moves=[]
    while(s.phase!=='over'){
      check(s)
      assert.ok(moves.length<1500,'stalled game')
      const before=copy(s)
      const a=decide(s)
      assert.deepEqual(copy(s),before,'decision changed game')
      assert.ok(legal(s).some(b=>JSON.stringify(b)===JSON.stringify(a)))
      if(moves.length===1){
        for(const m of legal(s))assert.ok(play(copy(s),m))
      }
      apply(s,a)
      moves.push(a)
    }
    check(s)
    assert.deepEqual(replay(c,moves),s,'save replay diverged')
  }
})

test('Random legal play explores unprofitable branches and round transitions',()=>{
  let seed=782123
  const random=()=>((seed=(Math.imul(1103515245,seed)+12345)>>>0)/4294967296)
  const covered=new Set()
  for(let i=0;i<20;i++) {
    const c={n:2+i%5,humans:2,seed,target:12}
    const s=create(c),moves=[]
    while(s.phase!=='over'){
      assert.ok(moves.length<2400,'random game appears stuck')
      const options=legal(s)
      const a=options[Math.floor(random()*options.length)]
      covered.add(a.type)
      moves.push(a)
      assert.ok(play(s,a))
      check(s)
    }
    assert.deepEqual(replay(c,moves),s)
  }
  for(const type of ['build','bridge','route','reserve','deliver','process','work','draw','gather','buy','sell','card','land'])assert.ok(covered.has(type),type+' not exercised')
})

test('Ebb shoal bonus rotates, stacks with rain and disappears at high tide',async()=>{
 const {shoal,harvest}=await import('./game.js')
 const s=start({seed:41,n:2})
 const k=shoal(s)
 s.weather='rain'
 assert.equal(harvest(s,k),4)
 let prev=here(s)[k]
 apply(s,'gather',k)
 assert.equal(here(s)[k]-prev,4)
 for(let i=0;i<2;i++){apply(s,'end');apply(s,'roll')}
 assert.equal(shoal(s),null)
 reject(s,'gather',k)
 for(let i=0;i<2;i++){apply(s,'end');apply(s,'roll')}
 assert.notEqual(shoal(s),k)
})

test('1.0 saved history replays exactly, including log, orders and RNG',async()=>{
  const {readFileSync}=await import('node:fs')
  const {save,state}=JSON.parse(readFileSync(new URL('./legacy-v1.json',import.meta.url)))
  assert.equal(save.v,1)
  assert.deepEqual(replay(save.cfg,save.history),state)
})

test('Final turn can expand then build the landmark before a gold sale',()=>{
  for(const level of ['easy','normal','hard']){
    const s=start({level}),p=here(s)
    Object.assign(p,{buildings:['fish','ore','market'],land:3,gold:11,goods:2,wood:3,ore:2,fish:0,points:4,cards:[],orders:[]})
    s.final=true
    for(let n=0;n<8&&s.active===0;n++)apply(s,decide(s))
    assert.ok(p.buildings.includes('world'))
    assert.equal(p.points,9)
  }
})

test('Final delivery breaks a score tie before gold, even with over 28 coins',()=>{
  const s=start(),p=here(s)
  Object.assign(p,{gold:50,cards:[],wood:1,fish:1,ore:0,goods:0,land:1,buildings:['ore']})
  s.final=true;s.ap=1;s.flags.reserve=true
  while(!s.active)apply(s,decide(s))
  assert.equal(p.delivered,1)
  assert.equal(p.gold,50)
})

test('Final turn uses insurance for an expiring order and sells surplus goods',()=>{
  const s=start(),p=here(s)
  Object.assign(p,{gold:45,cards:['insurance'],goods:1})
  s.ap=0;s.final=true;p.orders[0].due=s.round
  while(!s.active)apply(s,decide(s))
  assert.equal(p.gold,50)
  assert.equal(p.missed,1)
})
