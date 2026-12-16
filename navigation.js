// The two renderers share the same screen-space navigation and label rules.
export function nearestPort(centres,x,y,rx,ry) {
  let best=-1,distance=1
  centres.forEach((p,i)=>{
    let d=((x-p.x)/rx)**2+((y-p.y)/ry)**2
    if(d<distance){distance=d;best=i}
  })
  return best
}
// At normal magnification show the whole archipelago. Move in gradually so
// the island under the cursor remains in view, even during a pinch gesture.
export const framing=(mag,explicit)=>Math.max(0,Math.min(1,(explicit?3.2:1.7)*(1-1/mag)))
const clamp=(x,a,b)=>Math.min(Math.max(x,a),b)
export function arrange(w,h,objects,obstacles) {
  const used=obstacles.slice(),output=[]
  for(const obj of objects){
    const {x,y,width,height,bonus}=obj
    const a=width/2,b=height/2
    let result=null
    if(x>=0&&x<=w&&y>=-b&&y<=h+b&&width+8<=w&&height+8<=h){
      const moves=bonus?[[0,0],[-a,0],[a,0],[0,height+5],[0,-height-5],[-a*1.5,0],[a*1.5,0]]:
        [[0,0],[0,b+4],[-a*.52,0],[a*.52,0],[0,-b-4],[0,height+4]]
      for(const [dx,dy] of moves){
        let cx=clamp(x+dx,a+4,w-a-4),cy=clamp(y+dy,b+4,h-b-4)
        let box={left:cx-a,right:cx+a,top:cy-b,bottom:cy+b}
        if(used.some(o=>box.left<o.right+4&&box.right>o.left-4&&box.top<o.bottom+4&&box.bottom>o.top-4))continue
        used.push(box)
        result={x:Math.round(cx),y:Math.round(cy)}
        break
      }
    }
    output.push(result)
  }
  return output
}
export function placeLabels(pts,bearing,active) {
  const board=document.getElementById('board'),w=board.clientWidth,h=board.clientHeight
  // Read layout in one pass before writing any transforms.
  const obstacles=Array.from(board.querySelectorAll('#climate,#ranks,.tools,.rose'),el=>({
    left:el.offsetLeft,top:el.offsetTop,right:el.offsetLeft+el.offsetWidth,bottom:el.offsetTop+el.offsetHeight
  }))
  const items=[]
  function add(el,x,y,bonus=false){
    if(el)items.push({el,x,y,bonus,width:el.offsetWidth,height:el.offsetHeight})
  }
  const order=[active,6,...pts.map((_,i)=>i).filter(i=>i!==active&&i!==6)]
  for(const i of order)add(document.getElementById('lab'+i),pts[i].x,pts[i].y)
  const home=pts[active],hub=pts[6],dx=home.x-hub.x,dy=home.y-hub.y
  const rise=.33*Math.hypot(pts[3].y-pts[0].y,pts[2].y-pts[5].y)*.5
  add(document.getElementById('find'),hub.x+.58*dx-.24*dy,hub.y+.58*dy+.16*dx-rise,true)
  arrange(w,h,items,obstacles).forEach((p,i)=>{
    let el=items[i].el
    el.hidden=!p
    if(p)el.style.transform='translate('+p.x+'px,'+p.y+'px) translate(-50%,-50%)'
  })
  const rose=document.getElementById('rose')
  if(rose)rose.style.transform='rotate('+bearing+'rad)'
}
