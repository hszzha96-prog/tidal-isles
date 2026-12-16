import {framing,nearestPort} from './navigation.js'
// An independent, illustrated chart that can render a full match on a 2D-only canvas.
const tau = Math.PI * 2;
function sequence(seed) {
  return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
}
const clamp = (v,a,b) => Math.max(a,Math.min(v,b));
const pick = (array,n) => array[Math.floor(n*array.length)];
export function createChart(canvas,onPick,onLabels) {
  const display = canvas.getContext('2d', {alpha:false});
  if (!display) throw Error('A new canvas is required for the illustrated chart');
  const stamps=[];
  const back = document.createElement('canvas');
  let c = back.getContext('2d',{alpha:false});
  let w=0,h=0,dpr=1,scale=1,stretch=0.72,tilt=0,angle=-.212,mag=1,target=-1,explicit=false,game=null;
  let layout=[],frame,previous=0,tick=0,dead=false;
  const ink='#284c54',foam='#eef9e8',ivory='#fff2cd',timber='#945c3e',gold='#ffda86';
  const poly = (pts,paint,line,width=1) => {
    c.beginPath();
    for (const [x,y] of pts) c.lineTo(x,y);
    if (paint) { c.closePath(); c.fillStyle=paint;c.fill() }
    if(line) {c.lineWidth=width;c.strokeStyle=line;c.stroke()}
  };
  const oval = (x,y,a,b,paint,line,width=1) => {
    c.beginPath();c.ellipse(x,y,a,b,0,0,tau);
    if(paint){c.fillStyle=paint;c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
  };
  const line=(a,b,x,y,col,width)=>poly([[a,b],[x,y]],null,col,width);
  const box=(x,y,b,l,col)=>{c.fillStyle=col;c.fillRect(x,y,b,l)};
  function at(x,y,s,fn,rotation=0) {
    c.save();c.translate(x,y);c.rotate(rotation);c.scale(s,s);fn();c.restore();
  }
  function glow(x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
    oval(x,y,r,r,g);
  }
  const lit=()=>game.night?'#ffcf65':ink;
  function flag(x,y,col,s=1){
    at(x,y,s,()=>{
      line(0,3,0,-27,ink,2);line(-.4,0,-.4,-26,ivory,.8);
      poly([[0,-26],[10,-28],[19,-25],[24,-26],[21,-21],[23,-16],[16,-15],[9,-18],[0,-16]],col,ink,1.1);
      poly([[9,-28],[12,-27],[11,-18],[9,-18]],'#14324b44');
      oval(0,-28,1.7,1.7,gold);
    })
  }
  function stone(x,y,s,r,colors=['#bcb6a2','#797c76','#666c6e','#eadabd']){
    at(x,y,s,()=>{
      let t=9+r()*6;
      oval(2,1,12,4,'#12425942');
      poly([[-10,-1],[-6,-t+3],[1,-t],[6,-t+2],[10,0],[4,3],[-5,2]],colors[0],'#43525799',.8);
      poly([[1,-t],[6,-t+2],[10,0],[3,3],[-2,1]],colors[1]);
      poly([[6,-t+2],[10,0],[4,3]],colors[2]);
      poly([[-10,0],[-6,-t+3],[1,-t],[-4,-t+5]],colors[3]);
    })
  }
  function fir(x,y,s,r) {
    at(x,y,s,()=>{
      oval(4,1,9,2.7,'#1a4e4549');box(-1,-8,2.2,9,timber);
      let hue=pick([['#487d61','#244f49','#82aa70'],['#578855','#2c6449','#abc777'],['#548a78','#316450','#93c091']],r());
      for (let [a,y,h] of [[9,-5,19],[7,-12,17],[5,-19,14]]) {
        poly([[-a,y-1],[0,y-h],[a,y-1],[1,y+2]],hue[0],'#22453f88',.65);
        poly([[0,y-h],[a,y-1],[1,y+2]],hue[1]);
        poly([[-a,y-1],[0,y-h],[-a*.46,y-2]],hue[2]);
      }
    })
  }
  function tree(x,y,s,r) {
    at(x,y,s,()=>{
      oval(3,0,12,4,'#214b3e44');
      line(0,1,0,-18,timber,2.5);
      for(let [a,b] of [[-5,-12],[6,-13],[0,-20]]){
        oval(a,b,7,8,'#336644');oval(a-1,b-2,6.7,6.5,r()<.5?'#84aa53':'#a6bc56');
        oval(a-3,b-5,3.4,2,'#d0d675')
      }
    })
  }
  function house(x,y,s,roof,levels=1,shop=false) {
    const top=-15*levels-2;
    at(x,y,s,()=>{
      poly([[-10,0],[10,-6],[37,-4],[42,2],[5,7]],'#133e3b48');
      poly([[-11,-2],[-11,top],[0,top-12],[11,top],[11,1],[2,5]],ivory,ink,1);
      poly([[2,5],[2,top+4],[22,top],[22,0]],'#c6b999',ink,1);
      poly([[-12,top-2],[0,top-15],[20,top-19],[8,top-5]],'#903d31',ink,1.3);
      poly([[-1,top-15],[20,top-19],[27,top-3],[3,top+2]],roof,ink,1.3);
      line(0,top-15,20,top-19,'#fff4d788',2);
      poly([[-14,top+1],[-2,top-15],[5,top+3]],ivory,ink,1.2);
      poly([[-14,top+1],[-2,top-15],[5,top+3]],null,roof,2.6);
      box(11,top-22,4,10,'#f1dfb7');box(10,top-22,6,2,ink);box(14,top-20,2,8,'#a7957b');
      oval(-3,top-4,2,2,lit());box(-7,-10,5,12,'#5c5347');
      for(let l=0;l<levels;l++) {
        for(let j=0;j<3;j++){
          let u=5+j*6,v=top+6-j*1.5+l*15;
          box(u,v,3.2,6.4,lit());line(u-1,v+7,u+4,v+7,ivory,.9)
        }
        if(l<levels-1)box(-7,top+5+l*15,5,6,lit());
      }
      if(shop)for(let k=0;k<6;k++){
        let a=1+k*3.6,b=-8-k*.75;
        poly([[a,b],[a+3.6,b-.75],[a+7,b+4],[a+3.4,b+4.75]],k%2?'#b53b2c':ivory,ink,.4)
      }
      if(game.night)glow(6,top+10,14,'#ffce6044');
    })
  }
  function beacon(x,y,s) {
    at(x,y,s,()=>{
      oval(12,0,31,9,'#1733314d');
      oval(0,-2,18,7,'#786859',ink,1.5);
      oval(0,-5,18,7,'#ccc2ad',ink,1.3);
      const slice=(h,w,v)=>{
        let b=h+v;
        return [[-w,h],[0,h+4],[w,h],[w-.9,b],[0,b+3],[-w+.9,b]];
      };
      for(let i=0;i<6;i++)poly(slice(-6-i*11,15-i,-11),i%2?'#ce5036':'#fff5d4',ink,.65);
      poly([[2,-2],[15,-6],[10,-72],[2,-69]],'#2f435f4a');
      line(-9,-8,-6,-68,'#ffffff66',2.5);
      box(-4,-18,7,14,ink);oval(-.5,-18,3.5,3,ink);
      for(let h of [-58,-37])box(-2,h,3.6,6,lit());
      oval(0,-73,16,5,ink);oval(0,-76,16,4,'#b1b0a1',ink,1.5);
      for(let k=-15;k<=15;k+=5)line(k,-76,k,-83,ink,1.15);
      oval(0,-84,15,3.5,null,ink,1.4);
      box(-8,-94,16,17,game.night?'#ffdc73':'#67a8ad');
      for(let k=-8;k<=8;k+=4)line(k,-94,k,-77,ink,1.5);
      oval(0,-93,12,3,ink);poly([[-12,-94],[0,-106],[12,-94],[2,-92]],'#cb5030',ink,1.3);
      line(0,-105,0,-113,ink,1.6);oval(0,-113,2,2,gold);
      if(game.night)glow(0,-85,26,'#ffd05eaa')
    })
  }
  function windmill(x,y,s) {
    at(x,y,s,()=>{
      poly([[-9,0],[-6,-26],[7,-26],[9,0],[0,3]],ivory,ink,1.4);
      poly([[-9,-25],[0,-38],[10,-25]],'#b94f39',ink,1.3);
      box(-2,-6,4,8,timber);
      for(let i=0;i<4;i++)at(0,-22,1,()=>{
        line(0,0,0,-22,ink,1.3);
        poly([[0,-7],[0,-22],[5,-22],[4,-9]],ivory,ink,.9);
        for(let j=11;j<=21;j+=4)line(0,-j,4,-j,'#79512677',.7)
      },i*tau/4+.55);
      oval(0,-22,2.5,2.5,'#c6854e',ink)
    })
  }
  function pier(x,y,s,wide=false) {
    at(x,y,s,()=>{
      const b=wide?12:8;
      poly([[-b,0],[b,0],[b,39],[-b,39]],'#865b39',ink,1.4);
      for(let i=0;i<9;i++)box(-b,i*4,b*2,3.2,i%2?'#d99b5f':'#e6b476');
      for(let k of [-b,b])for(let j=4;j<40;j+=11) {
        box(k-1.7,j-6,3.4,9,'#775237');oval(k,j-6,2.2,1.65,'#fed195',ink,.6)
      }
    },-.41)
  }
  function boat(x,y,s,color,dir=1) {
    at(x,y,s,()=>{
      c.scale(dir,1);
      oval(4,3,25,5,'#22526a77');
      for(let i of [-1,1])poly([[-43,3+i*8],[-20,3+i*5],[5,3+i*4],[20,0]],null,'#fbfbe4bf',1.4);
      poly([[-20,-9],[-11,1],[10,2],[24,-9],[2,-5]],'#804931',ink,1.6);
      line(-16,-6,16,-5,ivory,1.8);
      line(0,-6,0,-45,ink,2);
      poly([[0,-44],[0,-37],[-14,-42]],color,ink,.75);
      poly([[-2,-37],[-21,-13],[-2,-11]],'#fff4d0',ink,1);
      poly([[2,-34],[19,-13],[2,-10]],'#e9d5b0',ink,1);
      poly([[-2,-14],[-16,-15],[-12,-20],[-2,-19]],color);
    })
  }
  function drawIsland(i) {
    const p=game.ports[i],r=sequence(34973+i*1331);
    const big=i===6,build=p?.buildings||[],roof=['#c85b3b','#d99250','#507f85','#b64435','#c56b48','#53979b','#b04a38'][i];
    const edge=[];
    for(let k=0;k<60;k++){
      let a=k*tau/60,R=91+Math.sin(a*4+i*2.1)*5+Math.cos(a*7+i)*3+r()*8;
      edge.push([R*Math.cos(a),R*.59*Math.sin(a)])
    }
    const ring=(factor,dy,dx=0)=>edge.map(([x,y])=>[x*factor+dx,y*factor+dy]);
    poly(ring(1.05,6,4),'#17647766');
    poly(ring(1.03,0),'#dfc88f',foam,2.6);
    poly(ring(1.005,-2),'#f3daa0','#a49472',.8);
    let base=ring(.86,-2),high=ring(.82,-16);
    for(let k=0;k<30;k++){
      const a=base[k],b=base[k+1],u=high[k+1],v=high[k];
      let shade=pick(k<15?['#657674','#787e71','#787771']:['#978c7e','#b3a083','#bcac8c'],r());
      poly([a,b,u,v],shade,'#575d59',.8);
      poly([u,b,[(a[0]+b[0])/2,(a[1]+b[1])/2]],'#19303a26')
    }
    poly(high,'#bfc878','#71844c',1.3);
    poly(ring(.82,-16),['#a9c773','#c6c974','#92bb72','#81aa76','#acbb71','#95ba75','#baca83'][i],'#dfd388',2);
    for(let j=0;j<75;j++) {
      let t=r()*tau,a=Math.sqrt(r())*72;
      oval(Math.cos(t)*a,-16+Math.sin(t)*a*.57,r()*5+1,r()*2+.7,pick(['#ffeb9f50','#42682922','#16384114'],r()))
    }
    const dx=[24,42,13,38,20,12,19][i];
    poly([[dx+3,24],[dx-2,12],[-4,-6],[-28,-23],[-60,-18]],null,'#d7b582',9);
    poly([[dx+3,24],[dx-2,12],[-4,-6],[-28,-23],[-60,-18]],null,'#f6dc9d',6.4);
    poly([[-50,7],[-5,-6],[32,-25],[57,-14]],null,'#f4d99d',5);
    pier(dx,24,big?1:.83,build.includes('port')||big);
    if(build.includes('port'))pier(-14,30,.71);
    // Tiny tidal rock pools and boulders fringe the coastline.
    for(let [a,b] of [[-78,25],[72,18],[-49,42],[53,-45]]){
      for(let j=0;j<5;j++)stone(a+(r()-.5)*24,b+r()*10,.19+r()*.64,r);
    }
    const rockTint=i===1?['#c69874','#926c58','#684d45','#fed998']:undefined;
    for(let k=0;k<9;k++) {
      let a=-26+r()*57,sz=i===1||i===3?1.2+r()*1.65:.5+r()*.75;
      stone(a,-47+r()*12,sz,r,rockTint)
    }
    let forest=[];
    for(let k=0;k<(build.length>4?19:32);k++){
      const side=r()>.5?-1:1;
      const x=(39+r()*31)*side, y=-22+(r()-.54)*(75-Math.abs(x))*.91;
      forest.push([x,y,.5+r()*.69])
    }
    forest.sort((a,b)=>a[1]-b[1]).forEach(([x,y,s])=>{
      (i===2||i===4||r()<.22?tree:fir)(x,y,s,r)
    });
    if(!big && p.neutral && !build.length && i===5)windmill(-27,-14,1.05);
    if(!big && p.neutral && !build.length && i===2) {
      for (let [x,y] of [[-24,-30],[-39,-19],[-24,-12]])tree(x,y,.86,r);
    }
    if(big){
      stone(-5,-6,2.44,r);stone(-19,-6,1.5,r);beacon(-10,-28,.96);
      house(-42,1,.8,'#d57541',2);house(14,-11,.86,'#496871',2);
      house(37,2,.62,roof);house(0,12,.72,'#c75c3e',1,true);house(-24,18,.65,'#4b7e85');
      flag(43,-21,'#e99a44',.82)
    }else{
      const slots=[[-22,-24],[16,-23],[-43,-4],[39,-2],[-23,9],[0,17],[29,16],[-56,12],[55,13],[-4,-9]];
      let queue=build.map((id,n)=>[...slots[n%10],id]);
      queue.push([2,-5,'home']);
      for(let [x,y,id] of queue.sort((a,b)=>a[1]-b[1])){
        const u=build.length>=6?.59:.71;
        if(id==='light')beacon(x,y,.5);
        else if(id==='wood')windmill(x,y,.72);
        else if(id==='ore') {stone(x,y,1.4,r);stone(x+9,y+1,.7,r)}
        else if(id==='world'){
          house(x,y,.88,'#457582',3);
          flag(x+4,y-50,p.color,.67);
        }else if(id==='home')house(x,y,build.length>3?.82:1,roof,build.length>4?2:1);
        else {
          if(id==='factory'){box(x+5,y-37,5,31,'#a25932');box(x+4,y-38,7,3,ink)}
          house(x,y,u,pick(['#d66948','#49828b','#616d89'],r()),['hotel','bank'].includes(id)?2:1,['market','fish'].includes(id))
        }
      }
      if(!p.neutral)flag(23,-28,p.color,1.06);
    }
    for(let [x,y] of [[-51,13],[-38,22],[52,10]]) {
      if(build.length<7)tree(x,y,.54+r()*.23,r)
    }
    if(build.includes('fish')||big)boat(dx+22,49,.47,roof);
    if(game.selected===i||game.active===i){
      const col=game.selected===i?'#fff9dc':'#fff2ad';
      oval(0,-3,111,73,null,'#133c4c40',5);
      oval(0,-3,111,73,null,col,2.2);
      oval(0,-3,115,76,null,'#fff6c999',.9);
    }
  }
  function geometry() {
    stretch=clamp(h/w+.018+tilt,.61,1);
    const edge=Math.max(14,Math.min(30,h*.048));
    scale=mag*Math.min(w/900,(h-edge*2)/(620*stretch+190));
    const pos=game.ports.slice(0,6).map((p,i)=>[Math.sin(i*tau/6+angle)*310,Math.cos(i*tau/6+angle)*310*stretch]);
    pos.push([0,0]);
    let [a,b]=pos[target]||[0,0];
    const amount=framing(mag,explicit);a*=amount;b*=amount;
    return pos.map(([x,y],i)=>({
      x:w/2+(x-a)*scale, y:h/2+(y-b+12)*scale, k:i===6?1.21:1,i
    }))
  }
  function ocean(){
    let blue=c.createLinearGradient(0,0,w*.49,h);
    blue.addColorStop(0,'#2e8597');blue.addColorStop(.38,'#4cabb3');blue.addColorStop(.83,'#3995a5');blue.addColorStop(1,'#30788d');
    box(0,0,w,h,blue);
    const r=sequence(2808);
    for(let j=0;j<72;j++) {
      const x=r()*w,y=r()*h;
      at(x,y,1,()=>{c.scale(1,.5);glow(0,0,(.08+r()*.4)*w,r()<.5?'#08628336':'#a0dfd337')})
    }
    for(let {x,y,k,i} of layout){
      at(x,y,scale*k,()=>{
        c.scale(1,.66);
        let water=c.createRadialGradient(0,0,64,0,0,183);
        water.addColorStop(0,'#b8f6ce');water.addColorStop(.46,'#61e0ccad');water.addColorStop(1,'#40d8c300');
        oval(0,0,184,184,water);
        let a=sequence(542+i);
        for(let q=0;q<3;q++){
          const edge=[];
          for(let j=0;j<=96;j++){
            let t=j/96*tau,d=107+Math.sin(t*4+i*2.1)*6+Math.cos(t*7+i)*4+a()*6+q*12;
            edge.push([Math.cos(t)*d,Math.sin(t)*d*.95])
          }
          poly(edge,q===0?'#daf6ca66':null,['#efffffbb','#a1f6e388','#a6e6e348'][q],q===0?2:1.5)
        }
      })
    }
    for(let j=0;j<Math.min(2000,Math.ceil(w*h/280));j++) {
      let x=r()*w,y=r()*h,b=2+r()*13;
      poly([[x-b/2,y],[x,y-.7],[x+b/2,y]],null,r()<.32?'#0756702a':'#c6f5e440',.5+r()*.9)
    }
    for(let j=0;j<42;j++){
      let x=r()*w,y=r()*h;
      line(x-3,y,x+3,y,'#fffff0aa',1);line(x,y-2,x,y+2,'#fffff0b0',.75)
    }
  }
  function links(){
    const hub=layout[6];
    for(const {x,y,i} of layout.slice(0,6)){
      const p=game.ports[i], a=Math.atan2(y-hub.y,x-hub.x);
      at(hub.x,hub.y,scale,()=>{
        const d=Math.hypot(y-hub.y,x-hub.x)/scale,mid=d*.54;
        if(game.high){
          if(p.neutral)return;
          poly([[0,0],[d,0]],null,'#267d854d',24);
          c.setLineDash(p.route?[8,6]:[3,8]);
          poly([[0,0],[d,0]],null,p.route?'#fff0a2':'#e0ffeeaa',p.route?4:2.2);c.setLineDash([]);
          if(p.route)oval(mid,0,4,4,gold,ink,1)
        }else{
          const bank=[];
          for(let j=0;j<=24;j++)bank.push([j/24*d,Math.sin(j*.47+i*4)*5+Math.cos(j*1.75)*1.9]);
          for(const [tone,thick] of [['#64ddc2aa',44],['#e8f6d2dd',30],['#e3bd82',26],['#f6dfa4',21]])poly(bank,null,tone,thick);
          if(!p.bridge){
            const pebbles=sequence(i+669);
            for(let [x,y] of bank.slice(7,18)){
              oval(x-5,y-5+pebbles()*10,.7+pebbles()*2,pebbles()*2,'#c9955266');
              oval(x,y-4+pebbles()*8,pebbles()*2,1,'#fffcdc99');
            }
          }
          if(p.bridge) {
            for(let side of [-1,1])line(0,side*5,d,side*5,'#5f4335',4);
            for(let j=50;j<d-42;j+=5){
              box(j,-8,4.2,16,j%2?'#ad633c':'#ba794e');
              box(j,-7,1.5,15,'#efb868')
            }
            for(let side of [-1,1]){
              line(48,side*8,d-44,side*8,'#88532e',1.8);
              for(let j=50;j<d-45;j+=15) oval(j,side*8,2.2,2.2,'#f6d699','#5f4335',1.1)
            }
          }
        }
      },a)
    }
  }
  function still(){
    if(!game||!w||!h||dead)return;
    c=back.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
    c.lineJoin='round';c.lineCap='round';
    layout=geometry();ocean();links();
    // Cache high-resolution island illustrations during camera gestures.
    for(let {x,y,k,i} of [...layout].sort((a,b)=>a.y-b.y)){
      const p=game.ports[i];
      const key=JSON.stringify([game.active===i,game.selected===i,game.night,p?.color,p?.neutral,p?.buildings]);
      if(stamps[i]?.key!==key){
        const stamp=document.createElement('canvas'),dest=c;
        stamp.width=512;stamp.height=496;
        c=stamp.getContext('2d'); c.lineCap='round';c.lineJoin='round';
        c.setTransform(2,0,0,2,256,320);
        drawIsland(i);
        c=dest;
        stamps[i]={key,stamp};
      }
      c.imageSmoothingQuality='high';
      c.drawImage(stamps[i].stamp,x-128*k*scale,y-160*k*scale,256*k*scale,248*k*scale)
    }
    const base=layout[6];
    for(let t of [.08,1.98,3.12,4.14,5.62]){
      let b=t+angle;
      let X=base.x+Math.cos(b)*442*scale,Y=base.y+Math.sin(b)*435*scale*stretch;
      if(layout.some(({x,y})=>((X-x)/(scale*146))**2+((Y-y)/(scale*100))**2<1))continue;
      at(X,Y,scale,()=>{
        let r=sequence(92);
        for(let j=0;j<5;j++){
          let u=(r()-.5)*49,v=r()*17;
          oval(u,v+2,14,6,'#91e0cd77','#dcf8e477');
          stone(u,v,.5+r()*.77,r)
        }
      })
    }
    onLabels?.(layout.map(({x,y,k})=>({x,y:y+62*k*scale})),Math.atan2(-Math.sin(angle),Math.cos(angle)*stretch));
    live();
  }
  function live(){
    c=display;
    c.setTransform(1,0,0,1,0,0);c.drawImage(back,0,0);
    c.setTransform(dpr,0,0,dpr,0,0);c.lineCap='round';c.lineJoin='round';
    const base=layout[6];
    const time=game.motion?tick:0;
    for(let j=0;j<6;j++){
      const a=(j+.5)*tau/6+angle+.10*Math.sin(time*.28+j);
      const radius=game.high?224+26*Math.sin(j+time*.18):355+Math.cos(j)*28;
      if(j%2===1&&!game.high)continue;
      const X=base.x+Math.sin(a)*radius*scale,Y=base.y+Math.cos(a)*radius*scale*stretch;
      if(layout.some(({x,y,k})=>((X-x)/(k*scale*100))**2+((Y-y-scale*8)/(k*scale*90))**2<1))continue;
      if(Math.abs(X-base.x+12*scale)<39*scale && Y<base.y && Y>base.y-190*scale)continue;
      at(X,Y+Math.sin(time*1.5+j)*scale*1.3,scale,()=>boat(0,0,j%2?.56:.84,game.ports[j].color,j%3?1:-1));
    }
    if(game.weather==='sun'&&!game.night){
      for(let k=0;k<3;k++) {
        const x=base.x+scale*(168+17*k+16*Math.sin(time*.153)),
        y=base.y+scale*(-249*stretch-(k%2)*12+Math.sin(time*.38+k)*4);
        at(x,y,scale*.91,()=>{
          const wing=-2-2*Math.cos(time*2.55+k);
          const form=[[-7,wing],[-3,-3],[0,0],[3,-3],[7,wing]];
          poly(form,null,'#18425655',2.7);poly(form,null,'#fffde8',1.5)
        })
      }
    }
    if(game.weather==='fog'){
      box(0,0,w,h,'#e0f3ec33');
      for(let j=0;j<8;j++)at((w*(j*.81+.03*Math.sin(j+time*.21)))%w,h*(j*.451%1),1,()=>{
        c.scale(1,.21);glow(0,0,w*.52,'#f7ffe853')
      })
    }
    if(game.weather==='rain'){
      box(0,0,w,h,'#21435929');
      for(let j=0;j<Math.min(380,w*.38);j++){
        const x=((j*.758259+30-time*.058%1)%1)*w,y=((j*.5471+time*.83)%1)*h;
        line(x,y,x-3,y+8,'#d4e8e473',1.2);
      }
    }
    if(game.night){
      box(0,0,w,h,'#12234363');
      const x=base.x-12*scale,y=base.y-133*scale;
      glow(x,y,36*scale,'#ffce6fca');
      at(x,y,scale,()=>{
        const gradient=c.createLinearGradient(0,0,224,0);
        gradient.addColorStop(0,'#fff0ab9c');gradient.addColorStop(1,'#fff0ab00');
        poly([[0,0],[224,-34],[224,34]],gradient)
      },time*.21+.5)
    }
  }
  function animate(t){
    frame=0;
    if(dead||!game?.motion||!layout.length)return;
    if(t-previous>65) {
      tick+=Math.min(.16,(t-previous)*.001);
      previous=t;live()
    }
    frame=requestAnimationFrame(animate);
  }
  function measure(){
    if(dead)return;
    const nw=canvas.clientWidth,nh=canvas.clientHeight;
    const nd=Math.min(devicePixelRatio||1,2.5);
    if(!nw||!nh||w===nw&&h===nh&&dpr===nd)return;
    w=nw;h=nh;dpr=nd;
    canvas.width=back.width=Math.round(w*dpr);canvas.height=back.height=Math.round(h*dpr);
    still()
  }
  const observer=new ResizeObserver(measure);
  observer.observe(canvas);
  const pointers=new Map(),originalTouch=canvas.style.touchAction;
  canvas.style.touchAction='none';
  const handlers=[];
  const listen=(type,handler)=>{canvas.addEventListener(type,handler,{passive:false});handlers.push([type,handler])};
  let drag=false,origin;
  function anchor(){
    const [[x,y],[a,b]=[x,y]]=pointers.values();
    return {x,y,dist:Math.max(1,Math.hypot(a-x,b-y)),angle,mag,tilt}
  }
  listen('pointerdown',e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
    drag=pointers.size>1;origin=anchor()
  });
  listen('pointermove',e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
    if(pointers.size>=2){
      const [[x,y],[u,v]]=pointers.values();
      zoom(origin.mag*anchor().dist/origin.dist/mag,(x+u)/2,(y+v)/2);
      drag=true;return;
    }else{
      let delta=e.clientX-origin.x;
      drag=drag||Math.hypot(delta,e.clientY-origin.y)>4;
      if(!drag)return;
      angle=origin.angle+delta*.009;
      tilt=clamp(origin.tilt-(e.clientY-origin.y)*.003,-.4,.4);
    }
    still();
  });
  function finish(e){
    if(!pointers.delete(e.pointerId))return;
    if(pointers.size){origin=anchor();return}
    if(!drag&&e.type==='pointerup'){
      const rect=canvas.getBoundingClientRect();
      const found=[...layout].sort((a,b)=>b.y-a.y).find(({x,y,k})=>
        ((e.clientX-rect.left-x)/108)**2+((e.clientY-rect.top-y+k*scale*14)/84)**2<=(k*scale)**2
      );
      if(found)onPick?.(found.i);
      else if(target>=0||mag>1.01)reset();else onPick?.(-1)
    }
  }
  for(let event of ['pointerup','pointercancel','lostpointercapture'])listen(event,finish);
  function zoom(factor,x,y,aim=-1){
    const next=clamp(mag*factor,.63,3.7);
    if(next<=1){target=-1;explicit=false}
    else if(target<0&&next>mag&&Number.isFinite(x)){
      const rect=canvas.getBoundingClientRect();
      target=aim>=0?aim:nearestPort(layout,x-rect.left,y-rect.top+14*scale,125*scale,97*scale);
      explicit=false;
    }
    mag=next;still()
  }
  function reset(){mag=1;target=-1;explicit=false;angle=-.212;tilt=0;still()}
  measure();
  return {
    update(data){
      if(dead)return;
      game=data;still();
      if(game.motion&&!frame)frame=requestAnimationFrame(animate)
    },
    zoom,
    rotate(radians){angle-=radians;still()},
    focus(index){if(!Number.isInteger(index)||index<0||index>6)return reset();target=index;explicit=true;mag=clamp(2.18*h/w,1.95,3.25);still()},
    reset,
    dispose(){
      dead=true;cancelAnimationFrame(frame);observer.disconnect();
      handlers.forEach(([kind,handler])=>canvas.removeEventListener(kind,handler));
      canvas.style.touchAction=originalTouch;
      back.width=back.height=0;stamps.length=0;
    }
  }
}
