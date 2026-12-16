// Guidance is derived from the current position. No separate tutorial state
// is saved: undo, imports and alternate openings all use the normal rules.
import {here,reason,blocked,reward} from './game.js'
export function firstVoyage(s){
 const q=here(s)
 if(s.round!==1||q.bot||s.phase==='over'||blocked(s,q))return null
 const order=q.orders.find(o=>o.name==='首航委托')
 if(!order)return null
 if(s.phase==='roll')return {
  step:1,action:{type:'roll'},text:'掷骰领取物资',icon:'seal',button:'掷骰开航',
  detail:'目标是把 1 鲜鱼、1 木材送到灯塔城。掷骰后获得 1 金币、1 份原料和 2 次行动，足够修桥再交货。'
 }
 if(!q.bridge){
  if(s.ap<2||q.wood<2||q.fish<1||q.buildings.includes('port')||reason(s,{type:'bridge'}))return null
  return {step:2,action:{type:'bridge'},tab:'paths',text:'在「航路」修陆桥',icon:'bridge',button:'修陆桥 · 1 行动',
   detail:'花 1 金币、1 木材建桥，繁荣 +1。退潮时走自己的桥免运费，省下 3 金驳船费。还剩足够的木材交货。'}
 }
 const action={type:'deliver',id:order.id}
 if(reason(s,action))return null
 return {step:3,action,tab:'orders',text:'在「订单」交首航委托',icon:'order',button:'免运费交货 · 1 行动',
  detail:'走自有陆桥交出 1 鲜鱼、1 木材，获得 '+reward(s,order)+' 金币和 1 点繁荣。'+(!s.flags.reserve?'交货后还能免费接一单，记得留意潮位。':'')}
}
