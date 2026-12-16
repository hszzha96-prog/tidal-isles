// Tidal Isles | deterministic state and public rules
export const RAW=['fish','wood','ore'], STOCK=[...RAW,'goods'], KEYS=['gold',...STOCK]
export const NAMES={gold:'金币',fish:'鲜鱼',wood:'木材',ore:'矿石',goods:'商品',star:'繁荣'}
export const PORTS=['晴帆港','松涛湾','琥珀屿','雾岬港','白鹭湾','红礁屿','灯塔城']
export const COLORS=['#d75e37','#167977','#8b69aa','#cb8c22','#417bc1','#aa4965']
export const BUILD={
 fish:{name:'渔场',vp:1,cost:{gold:2,wood:1},desc:'产出 2 鲜鱼',die:1,yield:{fish:2}},
 wood:{name:'伐木场',vp:1,cost:{gold:2,fish:1},desc:'产出 2 木材',die:2,yield:{wood:2}},
 ore:{name:'矿场',vp:1,cost:{gold:2,wood:1},desc:'产出 2 矿石',die:3,yield:{ore:2}},
 factory:{name:'加工厂',vp:2,cost:{gold:3,wood:1,ore:1},desc:'产出 1 商品。加工免费且产量翻倍',die:4,yield:{goods:1}},
 market:{name:'商业街',vp:2,cost:{gold:4,fish:2},desc:'收入 2 金。集市卖价永久 +1',die:5,yield:{gold:2}},
 hotel:{name:'海湾酒店',vp:2,cost:{gold:4,wood:1,fish:1},desc:'收入 3 金。涨潮时再加 2 金',die:6,yield:{gold:3}},
 bank:{name:'银行',vp:2,cost:{gold:6,ore:1},desc:'收入 2 金。自己掷骰额外 +1 金',die:3,yield:{gold:2}},
 port:{name:'深水港',vp:2,cost:{gold:4,ore:2},desc:'收入 2 金。两种潮位均可免运费通行',die:2,yield:{gold:2}},
 light:{name:'灯塔',vp:2,cost:{gold:3,ore:1,goods:1},desc:'收入 2 金。交单额外 +2 金，免雾中附加费',die:1,yield:{gold:2}},
 world:{name:'世界贸易中心',vp:5,cost:{gold:9,goods:2,ore:2,wood:2},desc:'需三座其他建筑。落成后收入 4 金',die:6,yield:{gold:4}}
}
export const CARDS={
 lucky:{name:'幸运订单',desc:'本回合增加 1 次行动。'},
 swap:{name:'偷梁换柱',desc:'用商会的替换券换取 1 商品。'},
 monopoly:{name:'商业垄断',desc:'获得临时专卖权，收入 4 金。'},
 insurance:{name:'商业保险',desc:'下次订单违约免罚，并补偿 2 金。'},
 close:{name:'临时封港',desc:'封锁一座对手港口至其下一回合结束。该港须借道交货，无法收过路费。'},
 storm:{name:'台风预警',desc:'解除本港封锁，获得 1 矿石和 1 木材。'}
}
export const ACH={trade:'交付 3 单',links:'海陆双通',raw:'集齐三种原料产业'}
export const SPECIAL={
 land:{name:'扩建土地',desc:'增加 2 个建筑空位，最多 10 个',cost:{gold:2,wood:1},vp:0},
 bridge:{name:'修筑陆桥',desc:'退潮免运费，可向借道商人收费',cost:{gold:1,wood:1},vp:1},
 route:{name:'开辟航线',desc:'涨潮免运费，可向借道商人收费',cost:{gold:2,wood:1,ore:1},vp:2}
}
const catalog=[
 ['灯塔补给',{fish:1,wood:1},2,3],['渔市早集',{fish:2},2,3],['修补木栈道',{wood:2},2,3],
 ['码头铸件',{ore:2},2,3],['港湾晚宴',{fish:3,wood:1},3,5],['岛际邮包',{goods:1},2,4],
 ['玻璃工坊',{ore:2,goods:1},4,5],['海防堤石',{ore:2,wood:1},3,4],['群岛博览会',{goods:2,fish:1},4,6],
 ['外海商队',{goods:1,wood:1},3,5,'high'],['远洋鱼货',{fish:2,ore:1},3,5,'high'],
 ['新船下水',{wood:2,ore:2},4,6,'high'],['浅滩测绘',{fish:1,ore:1},2,4,'low'],
 ['礁岸营地',{fish:2,wood:1},3,5,'low'],['旧港修缮',{wood:2,goods:1},4,5,'low'],
 ['灯节礼船',{goods:1,fish:1,ore:1},4,5],['群岛集市',{ore:1,wood:1,fish:1},3,4]
]
function rng(s){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296}
function pick(s,arr){return arr[Math.floor(rng(s)*arr.length)]}
function order(s,idx,replacing){
 let choices=catalog.filter(c=>!s.orders.some(o=>o.name===c[0]))
 if(s.orders.filter(o=>o!==replacing&&o.tide==='any').length<2)choices=choices.filter(c=>!c[4])
 const [name,need,vp,gold,tide='any']=idx==null?pick(s,choices):catalog[idx]
 return {name,need:{...need},vp:vp-1,gold,tide,id:++s.serial}
}
export const copy=s=>JSON.parse(JSON.stringify({...s,log:[]}))
export const fmt=o=>Object.entries(o).filter(([,n])=>n).map(([k,n])=>n+NAMES[k]).join('、')
export const can=(p,c)=>Object.entries(c).every(([k,n])=>p[k]>=n)
export const has=(p,id)=>p.buildings.includes(id)
export const missing=(p,c)=>Object.fromEntries(Object.entries(c).filter(([k,n])=>p[k]<n).map(([k,n])=>[k,n-p[k]]))
export const change=(p,c,m=1)=>{for(const k in c)p[k]+=m*c[k]}
export const here=s=>s.players[s.active]
export function create({n=3,humans=1,target=20,seed=123,level='normal',names=[]}={}){
 const s={v:1,seed:seed>>>0,start:seed>>>0,players:[],active:0,turn:1,round:1,phase:'roll',winner:null,ap:0,die:0,high:false,weather:'sun',orders:[],serial:0,flags:{},level,target,log:[],rolls:[]}
 for(let i=0;i<n;i++){
  let slot=Math.floor(6*i/n)
  s.players.push({name:names[i]?.trim().slice(0,10)||PORTS[slot],slot,bot:i>=humans,color:COLORS[i],gold:6,fish:n>=4&&i===n-1?2:1,wood:2,ore:i?2:1,goods:0,buildings:[],land:1,bridge:false,route:false,toll:2,cards:[i===0?'lucky':pick(s,['swap','monopoly','lucky','storm'])],orders:[],delivered:0,points:0,ach:[],shield:false,block:0,orderVP:0,earned:0,tolls:0,missed:0})
 }
 for(let k of [0,16,12,9])s.orders.push(order(s,k))
 // Each port starts with a small local consignment for the first two rounds.
 for(let p of s.players)p.orders.push({...order(s,0),name:'首航委托',due:2})
 s.log.push('第 1 轮 · 退潮。首航委托已送达各港。')
 return s
}
export function price(s,id){
 let b=id==='goods'?5:3
 if(s.high && id==='fish'||!s.high&&id==='wood')b--
 if(s.weather==='rain'&&id==='ore')b++
 return {buy:b,sell:Math.max(1,b-2)+Number(has(here(s),'market'))}
}
export const blocked=(s,p)=>p.block>=s.round
export const link=(s,p)=>!blocked(s,p)&&(has(p,'port')||(s.high?p.route:p.bridge))
export function shipping(s){
 const p=here(s),fog=s.high&&s.weather==='fog'&&!has(p,'light')?1:0
 if(link(s,p))return [{name:s.high&&p.route?'自营航线':!s.high&&p.bridge?'自有陆桥':'深水港',fee:fog}]
 let list=[{name:s.high?'公共渡船':'外海驳船',fee:(s.high?2:3)+fog}]
 for(const [i,q] of s.players.entries())if(i!==s.active&&link(s,q))list.push({to:i,name:q.name+' · 借道',fee:q.toll+fog})
 return list.sort((a,b)=>a.fee-b.fee)
}
export const reward=(s,o)=>o.gold+Number(o.tide==='high'||o.tide==='any'&&s.high)+(has(here(s),'light')?2:0)
export const matches=(s,o)=>o.tide==='any'||o.tide===(s.high?'high':'low')
export const parts=p=>[p.buildings.filter(k=>k!=='world').reduce((a,k)=>a+BUILD[k].vp,0),p.orderVP,(+p.bridge)+2*p.route,has(p,'world')?5:0,p.ach.length]
export const validTrade=(s,a)=>{
 const p=here(s),q=s.players[a.to]
 if(!q||p===q||s.phase!=='act'||s.flags.trade||!a.give||!a.take)return false
 const ok=(c,t)=>Object.keys(c).length>0&&Object.entries(c).every(([k,v])=>KEYS.includes(k)&&Number.isSafeInteger(v)&&v>0&&v<=t[k])
 return ok(a.give,p)&&ok(a.take,q)&&Object.keys(a.give).every(k=>!a.take[k])
}
export function tradeGap(s,a){
 let q=s.players[a.to]
 function worth(c,out){
  let v=0
  for(let [k,n] of Object.entries(c)){
   let need=q.orders.reduce((sum,o)=>sum+(o.need[k]||0),0)
   v+=n*(k==='gold'?1:k==='goods'?4:2)
   if(k!=='gold')v+=Math.min(n,Math.max(0,out?need-q[k]+n:need-q[k]))
  }
  return v
 }
 return worth(a.take,true)-worth(a.give,false)
}
export function reason(s,a){
 let p=here(s),t=a.type,k=a.id,flags=s.flags
 if(s.phase==='over')return '航季已结束'
 if(t==='roll')return s.phase==='roll'?'':'本回合已掷骰'
 if(s.phase==='roll')return '先掷骰获取收益'
 if(t==='end')return ''
 if(t==='trade')return flags.trade?'已完成交易':!validTrade(s,a)?'请检查双方的库存和报价':s.players[a.to].bot&&tradeGap(s,a)>0?'对方要求加价':''
 if(t==='toll')return [1,2,3].includes(a.id)?'':'费率无效'
 if(t==='reserve')return flags.reserve?'本回合已接单':p.orders.length>=2?'最多持有 2 单':s.orders.some(o=>o.id===k)?'':'订单已被领取'
 if(t==='buy'||t==='sell')return flags.market?'本回合已买卖':!STOCK.includes(k)?'无此商品':t==='buy'?(p.gold<price(s,k).buy?'金币不足':''):!p[k]?'库存不足':''
 if(t==='card')return flags.card?'本回合已用卡':!p.cards.includes(k)?'没有此卡':k==='insurance'&&p.shield?'已投保':k==='close'&&(!s.players[a.to]||a.to===s.active||blocked(s,s.players[a.to]))?'需指定未封港的对手':''
 if(!s.ap)return '行动已用完'
 if(t==='draw')return p.cards.length>=4?'手牌已满':p.gold<1?'需要 1 金币':''
 if(t==='gather')return s.high?'退潮时开放':flags.gather?'已采集过':RAW.includes(k)?'':'无效资源'
 if(t==='work')return ''
 if(t==='process')return can(p,processing(p).cost)?'':'缺 '+fmt(missing(p,processing(p).cost))
 if(t==='deliver'){
  let o=p.orders.find(o=>o.id===k)
  if(!o)return '请先接单'
  if(!matches(s,o))return o.tide==='high'?'等待涨潮':'等待退潮'
  if(!can(p,o.need))return '缺 '+fmt(missing(p,o.need))
  let way=shipping(s).find(w=>w.to===a.to)
  return !way?'航路不通':p.gold<way.fee?'需预付 '+way.fee+' 金运费':''
 }
 let def=t==='build'?BUILD[k]:SPECIAL[t]
 if(!def?.cost)return '无效行动'
 if(t==='build'){
  if(has(p,k))return '已建造'
  if(k==='world'&&p.buildings.length<3)return '需有 3 座建筑'
  if(p.land<=p.buildings.length)return '请先扩建土地'
 }else if(t==='land'){if(p.land>=10)return '土地已满'}
 else if(p[t])return '已建成'
 else if((t==='bridge')===s.high)return s.high?'退潮时开放':'涨潮时开放'
 return can(p,def.cost)?'':'缺 '+fmt(missing(p,def.cost))
}
// A richer patch is revealed on each ebb. Reading a preview never advances the dice.
export const shoal=s=>s.high?null:RAW[(s.start%3+Math.floor(s.round/2))%3]
export const harvest=(s,k)=>2+Number(s.weather==='rain')+Number(k===shoal(s))
export const processing=p=>has(p,'factory')?{cost:{fish:1,ore:1},qty:2}:{cost:{fish:1,ore:1,gold:2},qty:1}
export function legal(s){
 if(s.phase==='over')return []
 if(s.phase==='roll')return [{type:'roll'}]
 let p=here(s),l=[],add=(type,id,to)=>{let a={type,id,to};if(!reason(s,a))l.push(a)}
 for(let o of p.orders)for(let way of shipping(s))add('deliver',o.id,way.to)
 for(let o of s.orders)add('reserve',o.id)
 for(let k of Object.keys(BUILD))add('build',k)
 for(let t of ['bridge','route','land','work','process','draw','end'])add(t)
 for(let k of RAW)add('gather',k)
 for(let k of STOCK){add('buy',k);add('sell',k)}
 for(let k of new Set(p.cards))if(k==='close')s.players.forEach((_,i)=>add('card',k,i));else add('card',k)
 return l
}
export const rank=(a,b)=>b.points-a.points||b.delivered-a.delivered||b.gold-a.gold
export function play(s,a,quiet=false){
 if(reason(s,a))return false
 let p=here(s),t=a.type,k=a.id,q=s.players[a.to],f=s.flags
 const log=x=>{if(!quiet){s.log.push(x);if(s.log.length>240)s.log.shift()}},note=x=>log(p.name+' · '+x)
 if(t==='roll'){
  s.phase='act';s.ap=2;s.die=Math.floor(rng(s)*6)+1
  let raw=RAW[(s.die-1)%3]
  s.rolls=s.players.map(r=>{
   let income={}
   if(p===r){income.gold=has(p,'bank')?2:1;income[raw]=1}
   for(let b of r.buildings)if(BUILD[b].die===s.die){
    for(let [key,n] of Object.entries(BUILD[b].yield))income[key]=(income[key]||0)+n+(b==='hotel'&&s.high?2:0)
   }
   change(r,income);return income
  })
  note('掷出 '+s.die+'　'+s.rolls.map((x,i)=>fmt(x)?s.players[i].name+' +'+fmt(x):'').filter(Boolean).join(' / '))
  return true
 }
 if(t==='end'){
  if(blocked(s,p))p.block=0
  p.orders=p.orders.filter(o=>{
   if(o.due>s.round)return true
   let delta=p.shield?2:-Math.min(2,p.gold)
   p.missed++;p.gold+=delta;note(o.name+' 逾期'+(p.shield?'，保险赔付 2 金':'，扣除 '+(-delta)+' 金'));p.shield=false;return false
  })
  if(s.final&&s.active===s.players.length-1){
   let best=s.players.slice().sort(rank)[0]
   s.winner=s.players.indexOf(best);s.phase='over';s.ap=0
   log(s.players.filter(x=>!rank(x,best)).map(x=>x.name).join('、')+' 以 '+best.points+' 点繁荣赢得本航季！')
   return true
  }
  s.turn++;s.active=(s.active+1)%s.players.length
  if(!s.active){
   s.round++;s.high=!s.high;s.weather=pick(s,['sun','sun','sun','rain','fog'])
   log('第 '+s.round+' 轮 · '+(s.high?'涨潮，陆桥淹没，航线开通。':'退潮，浅水航线关闭，露出滩涂。'))
  }
  s.phase='roll';s.die=0;s.ap=0;s.flags={};s.rolls=[]
  return true
 }
 if(t==='reserve'){
  let i=s.orders.findIndex(o=>o.id===k),o=s.orders[i];p.orders.push({...o,due:s.round+1});s.orders[i]=order(s,null,o)
  f.reserve=true;note('接下「'+o.name+'」')
 }else if(t==='buy'||t==='sell'){
  let dir=t==='buy'?1:-1,cost=price(s,k)[t];p.gold-=dir*cost;p[k]+=dir;f.market=true;note((dir>0?'买入':'卖出')+NAMES[k]+' ×1，'+cost+' 金')
 }else if(t==='toll'){
  p.toll=k;note('通行费调至 '+k+' 金')
 }else if(t==='trade'){
  change(p,a.give,-1);change(q,a.give);change(q,a.take,-1);change(p,a.take)
  f.trade=true;note('用 '+fmt(a.give)+' 向 '+q.name+' 换来 '+fmt(a.take))
 }else if(t==='card'){
  p.cards.splice(p.cards.indexOf(k),1);f.card=true
  if(k==='lucky')s.ap++
  if(k==='insurance')p.shield=true
  if(k==='monopoly')p.gold+=4
  if(k==='swap')p.goods++
  if(k==='storm'){p.block=0;p.ore++;p.wood++}
  if(k==='close')q.block=s.round+Number(a.to<s.active)
  note('打出「'+CARDS[k].name+'」'+(q?' → '+q.name:''))
 }else{
  s.ap--
  if(t==='deliver'){
   let o=p.orders.splice(p.orders.findIndex(o=>o.id===k),1)[0],way=shipping(s).find(w=>w.to===a.to)
   change(p,o.need,-1);p.gold+=reward(s,o)-way.fee
   if(q){q.gold+=q.toll;q.tolls+=q.toll}
   p.orderVP+=o.vp;p.delivered++;p.earned+=reward(s,o)
   note('经'+way.name+'交付「'+o.name+'」，收入 '+reward(s,o)+' 金，运费 '+way.fee+' 金，繁荣 +'+o.vp)
  }else if(t==='work'){p.gold+=3;note('码头帮工，+3 金')}
  else if(t==='gather'){p[k]+=harvest(s,k);f.gather=true;note('赶海，+'+harvest(s,k)+NAMES[k])}
  else if(t==='draw'){p.gold--;p.cards.push(pick(s,Object.keys(CARDS)));note('支付 1 金抽取商会卡')}
  else if(t==='process'){let d=processing(p);change(p,d.cost,-1);p.goods+=d.qty;note('加工出 '+d.qty+' 商品')}
  else {
   let b=t==='build'?BUILD[k]:SPECIAL[t];change(p,b.cost,-1)
   if(t==='build')p.buildings.push(k)
   else if(t==='land')p.land=Math.min(10,p.land+2)
   else p[t]=true
   note(b.name+' · '+(b.vp?'繁荣 +'+b.vp:'土地增至 '+p.land+' 块'))
  }
 }
 for(let [id,test] of Object.entries({trade:p.delivered>=3,links:p.bridge&&p.route,raw:RAW.every(r=>has(p,r))}))if(test&&!p.ach.includes(id)){p.ach.push(id);note('成就「'+ACH[id]+'」繁荣 +1')}
 p.points=parts(p).reduce((u,v)=>u+v,0)
 if(!s.final&&p.points>=s.target){s.final=true;note('触发终局，本轮最后一位港主结束后结算。')}
 return true
}
