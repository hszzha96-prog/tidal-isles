import {prefKey,readPrefs,progressStore} from './persistence.js'
import {firstVoyage} from './first-voyage.js'
import {placeLabels} from './navigation.js'
import {shoal,harvest,create,here,KEYS,RAW,STOCK,NAMES,PORTS,COLORS,BUILD,ACH,CARDS,SPECIAL,parts,blocked,link,price,shipping,reward,matches,processing,fmt,missing,can,validTrade,tradeGap,reason,play,rank} from './game.js'
import {createScene} from './scene.js'
import {createChart} from './fallback.js'
import {decide} from './bot.js'
import {ic,pic,btn,iconbtn,cost,chip,dice,tidal,compass} from './ui.js'
import {guide} from './guide.js'

const el=id=>document.getElementById(id),put=(id,v)=>el(id).innerHTML=v,dlg=el('dialog')
const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]
const storage=()=>window.localStorage
const pref=readPrefs(storage,{sound:false,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,night:'auto',map:false,coach:true,labels:true,speed:1,rank:true})
let watch=null,s,cfg,history=[],scene,isChart=false,tab='',param='',pending=null,locked=false,selected=-1,trade,undo=null,autoTimer,toastTimer,ctx,draft,seenEnd=false,pass=false
const write=(key,obj)=>{try{storage().setItem(key,JSON.stringify(obj))}catch{toast('本次设置仅在当前窗口生效。')}}
const records=progressStore(storage,restore)
function save(replace=false){
 if(watch)return
 const before=records.status||records.notice
 records.commit({v:1,cfg,history},replace)
 const message=records.status||records.notice
 if(message&&message!==before)setTimeout(()=>toast(message,6500),600)
}
const clean=x=>String(x||'').replace(/[<>&"'`\x00-\x1f]/g,'').trim().slice(0,10)
function validate(cfg){
 if(!cfg||!Number.isInteger(cfg.n)||cfg.n<2||cfg.n>6||!Number.isInteger(cfg.humans)||cfg.humans<1||cfg.humans>cfg.n||![12,20,30].includes(cfg.target)||!['easy','normal','hard'].includes(cfg.level)||!Number.isInteger(cfg.seed)||!Array.isArray(cfg.names))throw Error()
 return {n:cfg.n,humans:cfg.humans,target:cfg.target,seed:cfg.seed>>>0,level:cfg.level,names:cfg.names.map(clean).slice(0,cfg.n)}
}
function restore(obj){
 if(!obj||obj.v!==1||!Array.isArray(obj.history)||obj.history.length>25000)throw Error()
 let c=validate(obj.cfg),g=create(c)
 for(let a of obj.history){
  if(!a||typeof a.type!=='string'||(a.id!==undefined&&!['string','number'].includes(typeof a.id))||a.to!==undefined&&!Number.isInteger(a.to)||!['roll','reserve','end','land','process','gather','work','draw','sell','buy','deliver','bridge','route','trade','card','build','toll'].includes(a.type)||!play(g,a))throw Error()
 }
 return {c,g,h:obj.history}
}
const restored=records.load()
if(restored){s=restored.g;cfg=restored.c;history=restored.h}
if(s&&cfg.humans>1&&s.phase==='roll'&&!here(s).bot)pass=true
if(!s){cfg={n:3,humans:1,names:[],seed:random(),target:20,level:'normal'};s=create(cfg)}
const p=()=>here(s),waiting=()=>p().bot&&s.phase!=='over',night=()=>pref.night==='night'||pref.night==='auto'&&s.round%4===0
const dots=n=>Array.from({length:Math.max(2,n)},(_,i)=>'<i class="'+(i<n?'full':'')+'"></i>').join('')
const modeName={easy:'悠闲',normal:'标准',hard:'进阶'}
const tint=(q)=>`<i class="dot" style="--color:${q.color}"></i>`
const player=(q)=>tint(q)+q.name
const orderTide=o=>o.tide==='any'?'全潮':o.tide==='low'?'仅退潮':'仅涨潮'
const when=o=>o.due<=s.round?'本轮到期':s.final?'终局免罚':o.tide!=='any'&&matches(s,o)?'仅本轮可交':'下轮到期'
const over=()=>s.phase==='over'
const audio=(type='tap')=>{
 if(!pref.sound)return
 try{
  ctx??=new (window.AudioContext||window.webkitAudioContext)()
  if(ctx.state==='suspended')ctx.resume()
  const tones={tap:[540],ok:[493,739],win:[392,493,587,784,988],roll:[190,250,142,223,132,335],tide:[329,392,493]}
  tones[type].forEach((f,i)=>{
   let a=ctx.createOscillator(),b=ctx.createGain(),at=ctx.currentTime+i*(type==='roll'?.059:.105)
   a.type=type==='roll'?'triangle':'sine';a.frequency.value=f
   b.gain.setValueAtTime(.001,at);b.gain.exponentialRampToValueAtTime(.08,at+.008);b.gain.exponentialRampToValueAtTime(.0001,at+(type==='roll'?.08:type==='tap'?.12:.55))
   a.connect(b).connect(ctx.destination);a.start(at);a.stop(at+.65)
  })
 }catch{}
}
function toast(str,ms=2600){
 clearTimeout(toastTimer);el('toast').textContent=str;el('toast').classList.add('on')
 toastTimer=setTimeout(()=>el('toast').classList.remove('on'),ms)
}
function makeScene(){
 scene?.dispose()
 let canvas=el('map')
 const fresh=()=>{let c=canvas.cloneNode(false);canvas.replaceWith(c);canvas=c}
 fresh()
 const pick=i=>{if(i<0){selected=-1;sceneUpdate();return}if((watch||!waiting())&&!dlg.open&&!locked)show('isle',String(i))}
 const labels=(pts,bearing)=>placeLabels(pts,bearing,p().slot)
 isChart=pref.map
 if(!isChart)try{scene=createScene(canvas,pick,labels)}catch{fresh();isChart=true;toast('当前设备已切换至平面海图')}
 if(isChart)scene=createChart(canvas,pick,labels)
 else canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pref.map=true;makeScene();render();toast('图形连接中断，已保留进度并切换至海图')},{once:true})
}
function sceneUpdate(){
 scene.update({ports:Array.from({length:6},(_,i)=>{let q=s.players.find(x=>x.slot===i)
 return q?{color:q.color,buildings:q.buildings,bridge:q.bridge,route:q.route,neutral:false,blocked:blocked(s,q)}:{neutral:true,buildings:[],color:'#75969b',bridge:false,route:false}}),
 high:s.high,active:p().slot,selected,night:night(),weather:s.weather,motion:pref.motion&&!document.hidden})
}
function header(){
 put('brand',btn('home',pic('seal',54)+'<span>潮汐群岛<small>TIDAL ISLES</small></span>','brand','','查看我的港口'))
 put('stock',KEYS.map(k=>btn('open:market',pic(k,34)+'<span><small>'+NAMES[k]+'</small><strong>'+p()[k]+'</strong></span>','resource','',NAMES[k]+' '+p()[k]+' · 集市')).join(''))
 const navState=Number(!!watch)+'/'+pref.sound
 if(el('nav').dataset.mode===navState)return
 el('nav').dataset.mode=navState
 put('nav',(watch?iconbtn('exitwatch','close','退出观战'):iconbtn('watch','eye','实时观战'))+iconbtn('open:log','log','航海日志')+iconbtn('sound',pref.sound?'sound':'mute',pref.sound?'关闭音效':'开启音效')+iconbtn('open:help','book','航海手册')+iconbtn('open:settings','gear','对局设置'))
}
// Keep wheel gestures continuous when a moving label crosses the pointer.
el('board').addEventListener('wheel',e=>{
 if(!e.target.closest('#map,#labels'))return
 e.preventDefault()
 const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?el('board').clientHeight:1)
 const label=e.target.closest('.label')
 scene.zoom(Math.exp(-Math.min(120,Math.max(-120,dy))*(e.ctrlKey?.011:.00134)),e.clientX,e.clientY,label?Number(label.id.slice(3)):-1)
},{passive:false})
const compactBoard=()=>el('board').clientHeight<405||el('board').clientWidth<490
let compact=compactBoard(),expandRank=false
new ResizeObserver(()=>{
 const next=compactBoard()
 if(next!==compact){compact=next;expandRank=false;board()}
}).observe(el('board'))
function board(){
 let high=s.high
 put('climate',btn('open:tide',`<div class="climtop"><b>${s.final?'终局':'第 '+s.round+' 轮'}</b>${pic(s.weather,22)}${{sun:'晴朗',rain:'阵雨',fog:'海雾'}[s.weather]}</div>
 <div class="climbody"><span>${high?'涨潮':'退潮'}${ic(high?'up':'down',16)}</span>${tidal(high)}</div><div class="nexttide">${high?'航线开放':'陆桥可通'}　·　${s.final?'最后一轮':high?'下轮退潮':'下轮涨潮'}</div>`,'climate','','查看潮汐与天气'))
 const rankOpen=compact?expandRank:pref.rank
 let sorted=s.players.slice().sort(rank)
 put('ranks',btn('toggleRank',ic('crown',16)+'<b>繁荣榜</b>'+ic(rankOpen?'up':'down',14),'rhead')+(rankOpen?sorted.map(q=>btn('open:isle:'+q.slot,tint(q)+'<span>'+q.name+'</span><strong>'+q.points+'</strong>',q===p()?'rline active':'rline')).join(''):''))
 put('labels',pref.labels?PORTS.map((name,i)=>{
  let q=s.players.find(x=>x.slot===i)
  return `<button id="lab${i}" class="label ${q?'portlabel':''} ${q===p()?'current':''} ${i===6?'capital':''}" data-cmd="open:isle:${i}">${q?tint(q):i===6?ic('anchor',15):''}<span>${q?q.name:name}</span>${q&&blocked(s,q)?' · 封':''}</button>`
 }).join(''):'')
 if(pref.labels&&shoal(s)&&!s.flags.gather&&!waiting()&&!watch&&!over()){
  let k=shoal(s)
  el('labels').insertAdjacentHTML('beforeend','<button id="find" class="find" data-cmd="open:produce" title="退潮宝藏 · '+NAMES[k]+'额外 +1" aria-label="赶海采集'+NAMES[k]+'">'+pic(k,22)+'<b>+1</b></button>')
 }
 put('controls',`<div class="tools">${iconbtn('zoom:1.22','plus','放大')+iconbtn('zoom:0.82','minus','缩小')+iconbtn('reset','reset','复位')+iconbtn('labels','eye',pref.labels?'隐藏岛名':'显示岛名')}</div>
 <button class="rose" id="rose" data-cmd="rotate" title="旋转海图" aria-label="旋转海图">${compass}</button>`)
 sceneUpdate()
}
const actions=[['build','b_factory','建设'],['paths','route','航路'],['orders','order','订单'],['produce','b_wood','生产'],['market','b_market','贸易'],['cards','card','手牌']]
const lesson=()=>pref.coach&&!watch?firstVoyage(s):null
function suggestion(){
 if(over())return '航季结束，点击查看本局排名。'
 if(waiting())return s.log.at(-1)
 if(s.final)return '这是最后一轮，尽量交付订单或建造高分建筑。'
 if(s.phase==='roll')return s.round===1?'掷骰后可用两次行动。接单、买卖、换货和出牌另计。':(s.high?'涨潮了，可开辟航线。海运每单多赚 1 金。':'退潮了，陆桥恢复通行。赶海能补足原料。')
 if(!s.ap)return !s.final&&!s.flags.reserve&&p().orders.length<2?'还可以免费接一单，为下轮备货。':'本轮行动已用完，可在结束前检查交易与手牌。'
 let o=p().orders.find(o=>matches(s,o)&&can(p(),o.need))
 if(o)return o.name+' 已备齐，去订单页选择运输方式。'
 if(p().orders.some(o=>o.due===s.round))return '有订单即将到期，可去贸易所补货，或向其他港主换货。'
 if(!p().route&&s.high)return '趁涨潮开辟航线，与陆桥配套可获双通成就。'
 if(!p().orders.length&&!s.flags.reserve)return '先去订单板挑一笔合适的委托，每回合免费接 1 单。'
 return '点这里查看本回合建议，或投资产业来增加掷骰收益。'
}
function panel(){
 const step=lesson()
 const tip=step?'<b>首航 '+step.step+'/3</b><span>'+step.text+'</span>'+ic('next',14):ic(waiting()?'log':'idea',19)+'<span>'+suggestion()+'</span>'
 const q=p(),o=q.orders.slice().sort((a,b)=>a.due-b.due)[0],act=s.phase==='act',ai=waiting(),roll=s.phase==='roll'
 const banner=`<div class="porthead"><div class="avatar" style="--color:${q.color}">${pic('route',49)}</div>
 <div class="portname"><small>${over()?'本局结束':ai?'电脑回合':cfg.humans>1?'玩家 '+(s.active+1)+' · 行动中':'你的回合'}</small>
 ${btn('home',q.name+ic('next',16),'name')}</div>
 ${btn('open:score',pic('star',34)+'<span><b>'+q.points+'</b> / '+s.target+'</span>','vp','','繁荣值明细')}</div>
 <div class="track"><i style="width:${Math.min(100,q.points/s.target*100)}%"></i></div>
 <div class="status"><span>${act?dice(s.die)+cost(s.rolls[s.active],null,20):ic('anchor',16)+(over()?'航季结算':s.final?'最后一轮':'等待掷骰')}</span>
 ${undo?btn('undo',ic('undo',15),'mobileUndo','','撤回上一步'):''}<span>行动 ${dots(act?s.ap:roll?2:0)}</span></div>`
 const order=`<div class="pending"><div class="sectiontitle">在途订单 <em>${q.orders.length}/2</em>${btn('open:orders','全部订单 '+ic('next',14),'link')}</div>`+
 (o?btn('open:orders',`<div class="contractTop"><b>${o.name}</b><small class="${o.due===s.round?'urgent':''}">${when(o)}</small></div><div class="items">${cost(o.need,q,26)}${ic('right',17)}<span>${chip('gold',reward(s,o),25)}${chip('star',o.vp,23)}</span></div>`,'contract'):btn('open:orders',pic('order',32)+'去订单板领取委托 '+ic('next',16),'contract empty'))+'</div>'
 const grid=`<div class="choices"><div class="sectiontitle">港口行动${btn('undo',ic('undo',15)+' 撤回','link',undo?'':'暂无可撤回行动')}</div>
 <div class="actiongrid">${actions.map(([id,sym,label])=>btn('open:'+id,pic(sym,43)+'<b>'+label+'</b>'+(id==='cards'&&q.cards.length?'<small>'+q.cards.length+'</small>':''),step?.tab===id?'action suggested':'action')).join('')}</div></div>`
 const main=over()?btn('open:end','查看结算','cta'):ai?btn('skip','电脑行动中 · 跳过演出','cta bot'):roll?btn('roll',dice(5)+'掷骰开航','cta','', '掷骰开航'):btn('finish','结束回合 '+ic('right'),'cta '+(s.ap?'remain':''))
 put('panel',banner+order+grid+`<div class="footbox${step?' guided':''}">${btn(ai?'open:log':'open:hint',tip,step?'hint lesson':'hint','',step?'首航第 '+step.step+' 步 · '+step.text:ai?'航海日志':'领航建议')}${main}
 <div class="configline">${btn('open:setup',ic('flag',14)+' 新对局','link')}<span>${cfg.n} 人 · ${cfg.humans===cfg.n?'同屏':modeName[cfg.level]} · ${cfg.target} 点制</span>${btn('open:help','玩法 '+ic('help',14),'link')}</div></div>`)
}
function render(){document.body.classList.toggle('watching',!!watch);header();board();if(watch)showWatch();else panel();document.body.classList.toggle('still',!pref.motion)}
const head=(t,sub='')=>`<h3>${t}<small>${sub}</small></h3>`
const note=t=>'<div class="note">'+t+'</div>'
const row=(icon,title,sub='',end='',extra='')=>`<div class="row ${extra}">${icon?pic(icon,46):''}<div class="grow"><b>${title}</b>${sub?'<div class="desc">'+sub+'</div>':''}</div>${end}</div>`
const opt=(cmd,v,text,cur)=>btn(cmd+':'+v,text,String(v)===String(cur)?'option chosen':'option')
const group=t=>'<div class="options">'+t+'</div>'
const primary=(cmd,t,dis='')=>btn(cmd,t,'primary',dis)
const line=(title,content)=>'<div class="line"><b>'+title+'</b>'+content+'</div>'
const free='<small class="tag">免费行动</small>'
const action=(a,text,sub='')=>{
 let err=reason(s,a),cmd=['do',a.type,a.id??'',a.to??''].join(':')
 return `<div class="actbtn">${primary(cmd,text,err||waiting()&&'请等待')}<small class="${err?'warn':''}">${err||sub}</small></div>`
}
function structure(k){
 let spec=SPECIAL[k],d=spec||BUILD[k],a={type:spec?k:'build',id:spec?undefined:k},built=spec?p()[k]&&k!=='land':p().buildings.includes(k)
 return row(spec?k:'b_'+k,d.name+' '+(d.vp?chip('star','+'+d.vp,18):''),`${d.die?'<strong>骰 '+d.die+' · </strong>':''}${d.desc}${built?'':'<div>'+cost(d.cost,p())+'</div>'}`,built?'<small class="tag">已落成</small>':action(a,k==='land'?'扩建':'建造','1 行动'))
}
function orders(){
 let q=p()
 return note(s.final?'最后一轮。只剩本回合可以交货，本轮到期的订单仍会结算罚金。未到期订单不扣金。':'每回合可免费接 1 单，最多持有 2 单。截止回合结束仍未交付，每单损失 2 金。下轮'+(s.high?'退潮':'涨潮')+'。')+head('在途订单',q.orders.length+' / 2')+
 (q.orders.length?q.orders.map(o=>{
 let enough=can(q,o.need),opened=matches(s,o)
 return '<div class="ticket">'+row('order',o.name+' <small class="tag '+(o.due<=s.round?'urgent':'')+'">'+when(o)+'</small>',orderTide(o)+' · 需 '+cost(o.need,q)+'　奖励 '+chip('gold',reward(s,o))+chip('star',o.vp))+
 (!opened||!enough?line(!opened?'当前潮位不符':'还缺 '+fmt(missing(q,o.need)),!opened?btn('open:tide','查看潮表','soft'):btn('open:market','去补货','soft')):
 shipping(s).map(w=>line(w.name+' · '+w.fee+' 金运费',action({type:'deliver',id:o.id,to:w.to},'交货','1 行动'))).join(''))+'</div>'
 }).join(''):note('货舱空闲，试试从下方接下一笔订单。'))+
 head('公共订单板','基础报酬 · 涨潮另加 1 金')+
 s.orders.map(o=>row('order',o.name+' <small class="tag">'+orderTide(o)+(s.final&&!matches(s,o)?' · 已无交货机会':o.tide!=='any'&&matches(s,o)?' · 仅本轮':'')+'</small>',cost(o.need,q)+'　'+ic('right',14)+'　'+chip('gold',o.gold)+chip('star',o.vp),action({type:'reserve',id:o.id},'接单','不耗行动'))).join('')
}
function paths(){
 let q=p(),first=lesson()?.tab==='paths'
 return note((blocked(s,q)?'本港被封锁，可用台风预警解封或借道交货。':'')+(s.high?'低路被淹，商船入港。海运每单多赚 1 金。':'滩涂露出，浅水航线停用。可用陆桥运货，也可赶海。'))+
 (first?structure('bridge'):'')+head('前往灯塔城',btn('open:tide','潮汐预报','link'))+shipping(s).map(w=>line(w.name,'每单 '+w.fee+' 金')).join('')+
 group([1,2,3].map(n=>btn('toll:'+n,'通行费 '+n+' 金',n===q.toll?'option chosen':'option',reason(s,{type:'toll',id:n}))).join(''))+
 '<p>对方借用你的通路时向你付费。建桥、开航或建深水港后生效。</p>'+
 (first?'':structure('bridge'))+structure('route')+structure('port')+structure('light')+btn('open:orders','查看订单 '+ic('next',16),'wide soft')
}
function production(){
 let d=processing(p())
 return head('赶海采集','每回合一次 · 退潮限定')+RAW.map(id=>row(id,NAMES[id]+' × '+harvest(s,id)+(id===shoal(s)?' <small class="tag">潮间带 +1</small>':''),'库存 '+p()[id],action({type:'gather',id},'采集','1 行动'))).join('')+
 head('码头工坊')+row('goods','加工商品 × '+d.qty,cost(d.cost,p())+'　'+(d.qty===2?'自营工厂':'委托加工'),action({type:'process'},'加工','1 行动'))+
 row('gold','码头帮工','获得 3 金币',action({type:'work'},'帮工','1 行动'))+note('建造加工厂后，每次加工可省 2 金，产量提升到 2 件。')
}
function market(){
 return group(opt('open','market','港口集市',tab)+opt('open','trade','港主谈判',tab))+note('每回合免费买入或卖出 1 件。退潮木材、涨潮鲜鱼降价，阵雨时矿石涨价。')+
 STOCK.map(id=>row(id,NAMES[id],'在库 '+p()[id],action({type:'buy',id},'买 '+price(s,id).buy+' 金')+action({type:'sell',id},'卖 '+price(s,id).sell+' 金'))).join('')+
 head('商会消息')+row('route','想用货物交换？','可与其他港主协商数量与金币。',btn('open:trade','去谈判','soft'))
}
function negotiate(){
 let {give,take,to}=trade,q=s.players[to]
 let valid=validTrade(s,trade),gap=valid?tradeGap(s,trade):0
 let counter=gap>0&&q.bot&&!take.gold&&p().gold>=(give.gold||0)+gap
 return group(opt('open','market','港口集市',tab)+opt('open','trade','港主谈判',tab))+
 head('选择贸易伙伴','每回合免费成交一次')+group(s.players.map((r,i)=>r===p()?'':opt('partner',i,player(r),to)).join(''))+
 '<div class="tradegrid">'+['give','take'].map((side,i)=>{
  let r=i?q:p(),other=i?give:take
  return '<div><h3>'+(i?'对方支付':'我方支付')+'</h3>'+KEYS.map(k=>`<div>${chip(k,r[k],22)}${btn('change:'+side+':'+k+':-1','−','step',!trade[side][k]?'不能再减':'')}<b>${trade[side][k]||0}</b>${btn('change:'+side+':'+k+':1','+','step',other[k]||(trade[side][k]||0)>=r[k]?'库存不足或重复项':'')}</div>`).join('')+'</div>'
 }).join('')+'</div>'+
 note(s.flags.trade?'本回合已交易。':!valid?'图标旁是库存，点击加减号调整报价。双方至少各支付一项，且不重复。':!q.bot?'请把屏幕交给对方确认。':gap>0?q.name+' 的还价：还需要价值 '+gap+' 金的货物或金币。':q.name+' 同意这笔交易。')+
 (counter?btn('match','补 '+gap+' 金并重新报价','soft wide'):'')+
 btn('offer',!q.bot?'请对方确认':'确认交换','primary wide',!valid||q.bot&&gap>0?'报价未获同意':'')
}
function hand(){
 return row('card','抽取商会卡','花费 1 金币 · 最多持有 4 张',action({type:'draw'},'抽卡','1 行动'))+
 head('我的手牌',p().shield?'已投保 · 每回合可用一张':'每回合可免费用一张')+
 (p().cards.map(id=>row('card',CARDS[id].name,CARDS[id].desc,id==='close'?btn('open:closeport','选目标','soft'):action({type:'card',id},'使用'))).join('')||note('暂无手牌。可在上方抽卡。'))+
 '<details><summary>查看全部卡牌</summary>'+Object.values(CARDS).map(x=>line(x.name,x.desc)).join('')+'</details>'
}
function isle(i){
 let q=s.players.find(r=>r.slot===i)
 let text=btn('focus:'+i,ic('eye',17)+' 拉近查看','soft wide')
 if(watch)return (q?row('route',player(q),cost(q))+q.buildings.map(structureSummary).join(''):note(i===6?'灯塔城是所有订单的交付地点。':'本局未入驻的自由岛。'))+text
 if(i===6)return row('seal','群岛贸易枢纽','各港货物在这里交付。潮水涨落决定通路，公共运输始终保底。',btn('open:orders','订单板','primary'))+text
 if(!q)return row('land','自由岛 · '+['渔村','渔场','林场','采石场','集镇','自由港'][i],'这里没有参赛港主，仅作群岛风景。新对局增加人数时，会有更多岛屿加入经营。')+text
 let idx=s.players.indexOf(q)
 return row('route',player(q)+'　'+chip('star',q.points),PORTS[i]+' · '+(q.bot?'电脑港主':'玩家 '+(idx+1))+' · 已交付 '+q.delivered+' 单',btn('open:score','繁荣榜','soft'))+
 line('仓库',cost(q))+
 line('通行状态',blocked(s,q)?'临时封港':link(s,q)?'可借道 · '+q.toll+' 金':'暂无可用通路')+
 line('交通设施',[q.bridge?'陆桥':'',q.route?'航线':''].filter(Boolean).join(' / ')||'尚未投资')+
 head('产业与地标',q.buildings.length+' / '+q.land+' 地块')+
 (q.buildings.map(k=>structureSummary(k)).join('')||note('目前只有小渔港，一切从这里开始。'))+
 (q===p()?btn('open:build','规划建设','primary wide'):btn('partner:'+idx,'与港主交易','primary wide'))+text
}
function structureSummary(k){let b=BUILD[k];return row('b_'+k,b.name,'骰 '+b.die+' · '+b.desc,chip('star',b.vp))}
function scores(end=false){
 const sorted=s.players.slice().sort(rank),best=sorted[0]
 return (end?`<div class="victory">${pic('seal',95)}<small>航 季 冠 军</small><h2>${sorted.filter(q=>!rank(q,best)).map(q=>q.name).join('、')}</h2>第 ${s.round} 轮 · ${best.points} 点繁荣</div>`:'')+
 note('任一港主达到 '+s.target+' 点，当前轮全部港主行动完再结算。同分依次比较交付单数、金币，仍相同则并列。')+
 '<div class="table"><table><thead><tr>'+['港主','建设','订单','交通','地标','成就','总分'].map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+sorted.map(q=>'<tr><td>'+player(q)+'</td>'+[...parts(q),q.points].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+
 (end?sorted.map(q=>line(player(q),q.delivered+' 单 · 违约 '+q.missed+' 次 · '+q.gold+' 金')).join('')+btn('open:setup','开始新航季','primary wide')+btn('open:log','回看航海日志','soft wide'):
 head('本港成就','每项 1 点繁荣')+Object.entries(ACH).map(([id,name],i)=>line(name,p().ach.includes(id)?'已达成 ✓':[p().delivered+' / 3',(+p().route+p().bridge)+' / 2',RAW.filter(k=>p().buildings.includes(k)).length+' / 3'][i])).join(''))
}
function tide(){
 return note('所有港主各行动一次为一轮。奇数轮退潮，偶数轮涨潮。每轮天气重新抽取。')+
 (s.final?[0]:[0,1,2]).map(n=>{let h=n%2?!s.high:s.high;return row(h?'route':'bridge','第 '+(s.round+n)+' 轮 · '+(h?'涨潮':'退潮')+(n?'':'　当前'),h?'淹没陆桥，航线开放，海运奖励 +1 金。公共渡船 2 金。':'滩涂可采，陆桥通行，浅水航线停用。外海驳船 3 金。')}).join('')+
 head('气象台',night()?'夜间':'日间')+['sun','rain','fog'].map((k,i)=>row(k,['晴朗','阵雨','海雾'][i],['常规产出与价格。','赶海多收 1 份原料，矿石买价上涨 1 金。','涨潮运费额外 +1 金，灯塔免除此项。'][i],s.weather===k?'<small class="tag">当前</small>':'')).join('')+(watch?'':btn('open:paths','查看可用通路','soft wide'))
}
function setup(){
 const range=(n,start=1)=>Array.from({length:n},(_,i)=>i+start)
 return head('港主总数','含电脑对手')+group(range(5,2).map(n=>opt('draft:n',n,n+' 人',draft.n)).join(''))+
 head('同屏玩家',draft.n-draft.humans+' 位电脑')+group(range(draft.n).map(n=>opt('draft:humans',n,n+' 人',draft.humans)).join(''))+
 '<div class="names">'+range(draft.humans).map((n,i)=>`<label>${tint({color:COLORS[i]})}玩家 ${n}<input maxlength="10" value="${draft.names[i]||''}" placeholder="${PORTS[Math.floor(i*6/draft.n)]}" data-name="${i}"></label>`).join('')+'</div>'+
 (draft.n>draft.humans?head('电脑难度')+group(Object.entries(modeName).map(([v,t])=>opt('draft:level',v,t,draft.level)).join('')):'')+
 head('获胜目标')+group([12,20,30].map((n,i)=>opt('draft:target',n,['短局','经典','长局'][i]+' '+n+' 点',draft.target)).join(''))+
 note('本机轮流操作，港口物资与订单公开。每局从第一位玩家开始，开新局会替换本机的当前进度。')+btn('start','开始新航季','primary wide')+btn('export','导出当前进度','link wide')
}
function showWatch(){
 let q=p(),champ=s.players[s.winner],latest=watch.actions.at(-1)
 let icon=over()?'star':latest?.icon||'seal'
 let txt=over()?s.players.filter(r=>rank(r,champ)===0).map(r=>r.name).join('、')+' 胜出 · '+champ.points+' 点繁荣':latest?.text||'三位电脑港主准备出航'
 let info=over()?'本局已结束，即将开启下一局':s.phase==='roll'?'即将掷骰':s.ap+' 次行动可用'
 // Keep transport buttons mounted across ticks so a pointer down/up
 // spanning a move still reaches the same control, including at 4x speed.
 if(!el('watchbody'))put('panel',`<div id="watchbody" style="display:contents"></div>
 <div class="watchcontrols">${group([1,2,4].map(n=>opt('pace',n,n+'×',watch.speed)).join('')+btn('step','单步','soft'))}
 <div class="liverow">${btn('pause',watch.paused?'继续演示':'暂停演示','primary')+btn('exitwatch','返回游戏','soft')}</div></div>`)
 const controls=el('panel').querySelector('.watchcontrols')
 const pause=controls.querySelector('[data-cmd="pause"]')
 const label=watch.paused?'继续演示':'暂停演示'
 if(pause.textContent!==label)pause.textContent=label
 for(const button of controls.querySelectorAll('[data-cmd^="pace:"]')){
  const current=button.dataset.cmd==='pace:'+watch.speed
  button.classList.toggle('chosen',current)
  button.setAttribute('aria-pressed',String(current))
 }
 put('watchbody',`<div class="livehead"><b><i></i> ${watch.paused?'已暂停':'实时观战'}</b><small>第 ${watch.game} 局 · 第 ${watch.step} 步</small></div>
 <div class="porthead"><div class="avatar" style="--color:${q.color}">${pic('route',44)}</div>
 <div class="portname"><small>${info}</small><div class="name">${player(q)}</div></div>
 <button class="vp" data-cmd="open:score">${pic('star',30)}<span><b>${q.points}</b> / ${s.target}</span></button></div>
 <div class="track"><i style="width:${Math.min(100,q.points/s.target*100)}%"></i></div>
 <div class="liveaction">${pic(icon,46)}<b>${txt}</b></div>
 <div class="feed">${head('行动记录',btn('open:log','完整日志','link'))}${watch.actions.slice(-6,-1).reverse().map(o=>'<div class="record">'+tint(o)+'<span>'+o.text+'</span></div>').join('')||'<p>这里会显示各港主的决策。</p>'}</div>`)
}
function startWatch(){
 if(watch||pass||locked)return
 close();clearTimeout(autoTimer)
 watch={saved:{s,cfg,history,undo,seenEnd},game:0,paused:false,speed:1}
 watchNew()
}
function watchNew(){
 watch.game++;watch.step=0;watch.actions=[]
 cfg={n:3,humans:0,level:'normal',target:20,names:[],seed:random()}
 s=create(cfg);undo=null;history=[];scene.reset();render();scheduleWatch()
}
function scheduleWatch(){
 clearTimeout(autoTimer)
 if(watch&&!watch.paused&&!dlg.open)autoTimer=setTimeout(watchStep,(over()?6000:2200)/watch.speed)
}
function watchStep(){
 if(!watch||dlg.open)return
 if(over()){watchNew();return}
 let a=decide(s),q=p(),r=s.round
 let icon=a.type==='build'?'b_'+a.id:({roll:'gold',end:'flag',deliver:'order',reserve:'order',gather:a.id,buy:a.id,sell:a.id,process:'goods',draw:'card',work:'gold'})[a.type]||a.type
 let l=s.log.length,prev=s.log.slice()
 if(!play(s,a)){watch.paused=true;showWatch();return}
 let cut=l
 while(cut&&prev.slice(l-cut).join('\n')!==s.log.slice(0,cut).join('\n'))cut--
 let text=a.type==='end'?(r!==s.round?'第 '+s.round+' 轮 · '+(s.high?'潮水上涨，航线开放':'潮水退去，露出滩涂'):q.name+' 结束回合 · 轮到'+p().name):s.log[cut]||s.log.at(-1)
 if(a.type==='roll')text=q.name+' 掷出 '+s.die+' · 获得 '+fmt(s.rolls[s.active])
 if(a.type==='end'&&over())text=s.log.at(-1)
 watch.actions.push({text,icon,color:q.color})
 watch.step++;render();scheduleWatch()
}
function exitWatch(){
 clearTimeout(autoTimer);close()
 const saved=watch.saved;watch=null
 if(location.hash==='#watch'){
  try{window.history.replaceState(null,'',location.href.split('#')[0])}catch{location.hash=''}
 }
 s=saved.s;cfg=saved.cfg;history=saved.history;undo=saved.undo;seenEnd=saved.seenEnd
 scene.reset();render();next()
}
function settings(){
 const opts=(name,k,arr)=>line(name,group(arr.map(([v,t])=>opt('pref:'+k,v,t,pref[k])).join('')))
 return (watch?btn('exitwatch','退出演示 · 返回游戏','primary wide'):btn('open:setup','新对局 · 调整人数与目标','primary wide')+btn('watch',ic('eye')+' 实时观战 · 三位电脑港主对局','soft wide'))+
 head('显示与声音',isChart?'当前使用平面海图':'当前使用 3D 沙盘')+
 opts('地图','map',[[false,'3D 沙盘'],[true,'平面海图']])+
 opts('光照','night',[['auto','自动'],['day','白昼'],['night','夜晚']])+
 opts('动态效果','motion',[[true,'开启'],[false,'关闭']])+
 opts('首航引导','coach',[[true,'开启'],[false,'关闭']])+
 opts('音效','sound',[[true,'开启'],[false,'关闭']])+
 opts('电脑速度','speed',[[1,'标准'],[3,'快速'],[0,'即时']])+
 (watch?note('演示在独立棋盘运行，不影响原来的游戏进度。'):head('本局存档',records.status?'自动保存已暂停':'每步自动保存')+
 (records.status||records.notice?note(records.status||records.notice):'')+
 note('自动存档跟随当前浏览器与文件路径。移动或更新游戏前，请先导出进度。')+
 group(btn('export','导出存档','soft')+btn('import','导入存档','soft')))+
 '<p class="center">潮汐群岛 · TIDAL ISLES　1.4　/　离线版</p>'
}
function hint(){
 if(over())return scores(true)
 const step=lesson()
 if(step){
  const a=step.action
  return row(step.icon,'首航 '+step.step+'/3 · '+step.text,step.detail)+
   btn(a.type==='roll'?'roll':['do',a.type,a.id??'',''].join(':'),step.button,'primary wide')+
   (step.tab?btn('open:'+step.tab,step.tab==='paths'?'查看航路和费用':'查看订单和奖励','soft wide'):'')+
   btn('uncoach','关闭首航引导，使用常规建议','link wide')
 }
 let q=p(),a=decide(s)
 if(!a)return scores()
 const k=a.id,o=[...s.orders,...q.orders].find(o=>o.id===k)
 let options={
 roll:['投出本回合的骰子','先领取基础物资，再决定本回合的两次行动。'],
 end:['结束回合',s.final?'本回合结束后不能再行动。同分依次看交付量、金币。':'保留手中的资源，为下一轮做准备。'],
 reserve:['接下「'+o?.name+'」','需要 '+fmt(o?.need||{})+(s.final||o&&o.tide!=='any'&&matches(s,o)?'，只能在本回合交货。':'，最迟下轮交货。')],
 deliver:['交付「'+o?.name+'」','经'+shipping(s).find(w=>w.to===a.to)?.name+'送货，获得 '+o?.vp+' 点繁荣。'],
 buy:['买入'+NAMES[k],'用 '+price(s,k).buy+' 金币换取 1 份物资。'],
 sell:['卖出'+NAMES[k],'卖出 1 份，回收 '+price(s,k).sell+' 金币。'],
 card:['使用'+CARDS[k]?.name,CARDS[k]?.desc+(a.to!==undefined?'目标为'+s.players[a.to].name:'')],
 build:['建造'+BUILD[k]?.name,BUILD[k]?.desc+'，立即获得 '+BUILD[k]?.vp+' 点繁荣。'],
 gather:['赶海采集'+NAMES[k],'趁退潮补足原料。'],draw:['抽取商会卡','增加下一步的选择。'],process:['加工商品','为高价值订单或地标备货。'],work:['码头帮工','补充 3 金币。']
 }
 let [title,desc]=options[a.type]||[SPECIAL[a.type].name,SPECIAL[a.type].desc]
 return row('seal',title,desc)+note('领航员按当前局面推荐一步。你也可以打开下方海图，自行规划。')+
 btn(a.type==='end'?'finish':a.type==='roll'?'roll':['do',a.type,k??'',a.to??''].join(':'),'按建议行动','primary wide')+
 btn('open:tide','查看潮汐预报','soft wide')
}
function content(t,x){
 switch(t){
 case 'settings':return ['对局设置',settings()]
 case 'setup':return ['开启新航季',setup()]
 case 'help':return ['航海手册',guide()]
 case 'log':return ['航海日志',note('最近 240 条动态 · 最新在前')+s.log.slice().reverse().map(l=>'<div class="event">'+l+'</div>').join('')]
 case 'score':return ['繁荣榜',scores()]
 case 'end':return ['航季结算',scores(true)]
 case 'isle':return [PORTS[+x],isle(+x)]
 case 'build':return ['建设港口',head('土地规划',(p().land-p().buildings.length)+' 个空位 / 共 '+p().land+' 块')+structure('land')+head('原料与加工','任意港主掷中对应点数均可获益')+['fish','wood','ore','factory'].map(structure).join('')+head('商业与港务')+['market','hotel','bank','port','light','world'].map(structure).join('')]
 case 'orders':return ['订单中心',orders()]
 case 'paths':return ['海陆交通',paths()]
 case 'produce':return ['生产与采集',production()]
 case 'tide':return ['潮汐与天气',tide()]
 case 'market':return ['港口贸易',market()]
 case 'trade':return ['港口贸易',negotiate()]
 case 'cards':return ['商会手牌',hand()]
 case 'closeport':return ['临时封港',s.players.map((r,i)=>r===p()?'':row('flag',player(r),'繁荣 '+r.points,action({type:'card',id:'close',to:i},'封港'))).join('')]
 case 'hint':return ['领航建议',hint()]
 case 'confirm':return ['确认结束回合',note((s.ap?'还有 '+s.ap+' 次行动未使用。':'')+p().orders.filter(o=>o.due<=s.round).map(o=>'「'+o.name+'」将逾期。').join('')+(s.final?'本轮结束将结算胜负。':''))+btn('end','结束回合','primary wide')+btn('dismiss','继续行动','soft wide')]
 case 'handoff':return ['轮到下一位港主',`<div class="victory">${pic('route',80)}<h2>${player(p())}</h2>请将设备交给玩家 ${s.active+1}</div>`+btn('ready','开始回合','primary wide')]
 case 'approve':return ['确认交易',note('请 '+s.players[trade.to].name+' 确认本次交换。')+line('你将收到',cost(trade.give))+line('你将付出',cost(trade.take))+btn('agree','同意交换','primary wide')+btn('dismiss','拒绝','soft wide')]
 case 'overwrite':return ['导入对局',note('已校验存档。将替换当前进度，恢复到第 '+pending.g.round+' 轮，共 '+pending.g.players.length+' 位港主。')+btn('load','恢复存档','primary wide')+btn('dismiss','取消','soft wide')]
 }
}
const gameTabs=['build','paths','orders','produce','market','trade','cards','closeport']
function show(t,x='',keep=false){
 if(watch){if(!['log','settings','help','score','isle','tide'].includes(t))t='log';clearTimeout(autoTimer)}
 else if(waiting()&&!['log','settings','help','score','setup','overwrite'].includes(t))return
 if(t==='trade'&&!keep)trade={type:'trade',to:(s.active+1)%cfg.n,give:{},take:{}}
 if(t==='setup'&&!keep)draft={...cfg,names:cfg.names.slice()}
 if(t==='isle'){selected=+x;sceneUpdate()}
 let st=keep?el('body')?.scrollTop||0:0
 tab=t;param=x;let [title,html]=content(t,x)
 dlg.className=t
 dlg.innerHTML=`<div class="dhead"><h2>${title}</h2>${pass?'':iconbtn('dismiss','close','关闭')}</div>${gameTabs.includes(t)?'<div class="bar">'+cost(p(),null,22)+'<b>行动 '+s.ap+'</b></div>':''}<div id="body">${gameTabs.includes(t)&&s.phase==='roll'?btn('roll',dice(5)+' 掷骰开航','primary wide'):''}${html}</div>`
 if(!dlg.open)dlg.showModal()
 el('body').scrollTop=st
}
const refresh=()=>show(tab,param,true)
function close(){if(pass)return;dlg.close();tab='';param='';if(selected!==-1){selected=-1;sceneUpdate()}}
function next(){
 clearTimeout(autoTimer)
 if(over()){
  if(!seenEnd){seenEnd=true;audio('win');show('end')}
 }else if(waiting())autoTimer=setTimeout(botStep,pref.speed?560/pref.speed:0)
 else if(pass)show('handoff')
}
function progress(a,bot=false){
 let why=reason(s,a)
 if(why){if(dlg.open)close();toast(why);return false}
 const firstDelivery=a.type==='deliver'&&p().orders.some(o=>o.id===a.id&&o.name==='首航委托')
 const last=s.round
 if(!bot&&['build','bridge','route','land','gather','work','process','buy','sell','deliver','toll'].includes(a.type))undo=JSON.stringify(s);else undo=null
 if(!play(s,a))return false
 history.push(a);save()
 if(!bot)close()
 let change=s.round!==last
 if(a.type==='end'&&!waiting()&&!over()&&cfg.humans>1)pass=true
 render()
 if(!bot&&a.type==='roll')toast('掷出 '+s.die+'　获得 '+fmt(s.rolls[s.active]))
 else if(change){toast('第 '+s.round+' 轮 · '+(s.high?'涨潮，航线开放':'退潮，滩涂露出'));audio('tide')}
 else if(!bot&&a.type!=='end'){
  audio('ok')
  if(pref.coach&&firstDelivery&&s.round===1){
   toast('首航完成 · 繁荣 +1'+(!s.flags.reserve?'。还能免费接 1 单。':'')+(!s.flags.card&&p().cards.includes('lucky')?'「幸运订单」可再加 1 次行动。':''),4000)
  }else toast(s.log.at(-1))
 }
 if(!bot&&a.type==='draw')show('cards')
 next()
 return true
}
function botStep(){
 if(!waiting())return
 if(dlg.open)return
 if(!pref.speed||!pref.motion){skip();return}
 progress(decide(s),true)
}
function skip(){
 clearTimeout(autoTimer)
 let last=s.round,n=0
 while(waiting()&&n++<150){
  let a=decide(s)
  if(!play(s,a))throw Error('Invalid computer move')
  history.push(a)
 }
 if(cfg.humans>1&&!over())pass=true
 save();render()
 if(s.round!==last)toast('第 '+s.round+' 轮 · '+(s.high?'涨潮，商船入港':'退潮，滩涂露出'))
 next()
}
function roll(){
 if(s.phase!=='roll'||waiting()||locked)return
 close();audio('roll')
 locked=true
 let box=el('rollanim'),n=0
 const id=setInterval(()=>box.innerHTML=dice(1+(++n%6)),65)
 if(pref.motion)box.innerHTML=dice(5)
 setTimeout(()=>{clearInterval(id);locked=false;progress({type:'roll'});box.innerHTML=pref.motion?dice(s.die):'';setTimeout(()=>box.innerHTML='',520)},pref.motion?450:0)
}
function resetState(g,c,h){
 clearTimeout(autoTimer);pass=false;close();undo=null;seenEnd=false
 s=g;cfg=c;history=h;pass=!!(h.length&&c.humans>1&&g.phase==='roll'&&!here(g).bot);scene.reset();save(true);render();next()
}
function cmd(str){
 let [op,x,y,z]=str.split(':')
 if(locked||pass&&op!=='ready')return
 if(watch){
  switch(op){
   case 'pause':watch.paused=!watch.paused;showWatch();scheduleWatch();return
   case 'step':watch.paused=true;clearTimeout(autoTimer);watchStep();return
   case 'pace':watch.speed=+x;showWatch();scheduleWatch();return
   case 'exitwatch':exitWatch();return
   case 'dismiss':close();scheduleWatch();return
   case 'focus':close();scene.focus(+x);scheduleWatch();return
   case 'home':show('isle',String(p().slot));return
   case 'open':case 'pref':case 'sound':case 'toggleRank':case 'labels':case 'zoom':case 'rotate':case 'reset':break
   default:return
  }
 }
 if(!watch&&waiting()&&!['skip','watch','open','dismiss','pref','draft','start','load','sound','toggleRank','export','import','labels','zoom','reset','rotate'].includes(op))return
 if(op!=='roll'&&op!=='sound')audio()
 switch(op){
 case 'watch':startWatch();break
 case 'open':show(x,y);break
 case 'dismiss':close();if(waiting())next();break
 case 'home':show('isle',String(p().slot));break
 case 'focus':close();scene.focus(+x);break
 case 'rotate':scene.rotate(Math.PI/3);break
 case 'zoom':scene.zoom(+x);break
 case 'reset':scene.reset();break
 case 'toggleRank':case 'sound':case 'labels':{
  if(op==='toggleRank'&&compact){expandRank=!expandRank;board();break}
  let k=op==='toggleRank'?'rank':op
  pref[k]=!pref[k];write(prefKey,pref);render();if(k==='sound')audio('ok')
  break}
 case 'uncoach':pref.coach=false;write(prefKey,pref);render();show('hint');break
 case 'roll':roll();break
 case 'skip':skip();break
 case 'do':progress({type:x,id:y?['deliver','reserve'].includes(x)?+y:y:undefined,to:z?+z:undefined});break
 case 'toll':progress({type:'toll',id:+x});break
 case 'undo':if(undo){s=JSON.parse(undo);undo=null;history.pop();save();render();toast('已撤回上一步')}break
 case 'finish':if(s.ap||p().orders.some(o=>o.due<=s.round))show('confirm');else progress({type:'end'});break
 case 'end':progress({type:'end'});break
 case 'ready':pass=false;close();break
 case 'partner':trade={type:'trade',to:+x,give:{},take:{}};show('trade','',true);break
 case 'change':trade[x][y]=(trade[x][y]||0)+Number(z);if(!trade[x][y])delete trade[x][y];refresh();break
 case 'match':trade.give.gold=(trade.give.gold||0)+tradeGap(s,trade);refresh();break
 case 'offer':if(!s.players[trade.to].bot){show('approve');break}
 case 'agree':progress(trade);break
 case 'draft':draft[x]=x==='level'?y:+y;draft.humans=Math.min(draft.humans,draft.n);refresh();break
 case 'start':draft.seed=random();draft.names=draft.names.slice(0,draft.humans);draft=validate(draft);resetState(create(draft),draft,[]);toast('欢迎来到群岛 · 退潮时可修筑陆桥');break
 case 'pref':pref[x]=y==='true'?true:y==='false'?false:x==='speed'?+y:y
  write(prefKey,pref);if(x==='map')makeScene();render();refresh();if(x==='sound')audio('ok');break
 case 'export':{
  let url=URL.createObjectURL(new Blob([JSON.stringify({v:1,cfg,history})],{type:'application/json'})),a=document.createElement('a')
  a.href=url;a.download='TidalIsles-R'+s.round+'-'+cfg.seed+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);break}
 case 'import':el('file').click();break
 case 'load':resetState(pending.g,pending.c,pending.h);pending=null;break
 }
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button[data-cmd]')
 if(b&&!b.disabled)cmd(b.dataset.cmd)
 else if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cmd('dismiss')}
})
dlg.addEventListener('cancel',e=>{e.preventDefault();cmd('dismiss')})
dlg.addEventListener('input',e=>{if(e.target.dataset.name!==undefined)draft.names[+e.target.dataset.name]=clean(e.target.value)})
el('file').addEventListener('change',async e=>{
 let f=e.target.files[0];e.target.value='';if(!f)return
 try{if(f.size>3000000)throw Error();pending=restore(JSON.parse(await f.text()));show('overwrite')}
 catch{close();toast('存档无效或版本不匹配，原对局未变。');next()}
})
document.addEventListener('keydown',e=>{
 if(dlg.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat||locked)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();scene.rotate(e.key==='ArrowRight'?Math.PI/3:-Math.PI/3);return
 }
 let c={r:'roll','+':'zoom:1.22','-':'zoom:0.82','0':'reset','=':'zoom:1.22',h:'open:help',l:'open:log',Escape:'reset'}[e.key]
 if(c){e.preventDefault();cmd(c)}
})
document.addEventListener('visibilitychange',()=>sceneUpdate())
makeScene();if(location.hash==='#watch'&&!pass)startWatch();else{render();next()}
if(records.status||records.notice)toast(records.status||records.notice,8000)
if(TESTMODE)window.test={get s(){return s},cmd,get history(){return history},decide,restore,progress,get scene(){return scene},resetState,get isChart(){return isChart},get cfg(){return cfg}}
