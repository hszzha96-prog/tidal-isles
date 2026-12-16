/**
 * Tidal Isles — the painted islands. All coordinates are local to each tile.
 * Solid colours, no texture or model requests. A tile is baked into two
 * meshes so the electrical lights can change independently after dusk.
 */
import * as T from 'three';

const {sin, cos, PI, floor, max, min, abs} = Math;
const tau = PI*2;
const cream = '#fff1d5', butter = '#f3c981', paper = '#fff4dd', red = '#d95437',
      rust = '#b44b32', slate = '#3c6175', dark = '#2b424d', wood = '#815036',
      teak = '#ad7448', sand = '#edd29a', grass = '#9ebd70', brass = '#e9ad46',
      windowPane = Symbol('night');
const pick=(list,r)=>list[Math.min(list.length-1,floor(r()*list.length))];
const seedGen=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function baker(group){
  const day=[], colors=[], glow=[], cache=new Map();
  let xx=0,yy=0,zz=0,cc=1,ss=0;
  const v=(x,y,z)=>[xx+cc*x+ss*z, yy+y, zz+cc*z-ss*x];
  const here=(x,y,z,turn,f)=>{
    const X=xx,Y=yy,Z=zz,C=cc,S=ss;
    [xx,yy,zz]=v(x,y,z); cc=C*cos(turn)-S*sin(turn); ss=S*cos(turn)+C*sin(turn);
    f();
    xx=X;yy=Y;zz=Z;cc=C;ss=S;
  };
  const point=(a,r,y)=>v(sin(a)*r,y,cos(a)*r);
  function tri(a,b,c,color,k=1){
    if(color===windowPane){glow.push(...a,...b,...c);return}
    let rgb=cache.get(color);
    if(!rgb){rgb=new T.Color(color);cache.set(color,rgb)}
    day.push(...a,...b,...c);
    const R=rgb.r*k,G=rgb.g*k,B=rgb.b*k;
    colors.push(R,G,B,R,G,B,R,G,B);
  }
  function quad(a,b,c,d,color,k=1,k2=k){tri(a,b,c,color,k);tri(a,c,d,color,k2)}
  function box(x,y,z,w,h,d,color,k=1){
    const a=v(x-w/2,y,z+d/2),b=v(x+w/2,y,z+d/2),c=v(x+w/2,y,z-d/2),e=v(x-w/2,y,z-d/2);
    const A=[a[0],a[1]+h,a[2]],B=[b[0],b[1]+h,b[2]],C=[c[0],c[1]+h,c[2]],E=[e[0],e[1]+h,e[2]];
    quad(a,b,B,A,color,k*.95);quad(b,c,C,B,color,k*.88);quad(c,e,E,C,color,k*.9);quad(e,a,A,E,color,k*.94);
    quad(A,B,C,E,color,k);
    quad(e,c,b,a,color,k*.65);
  }
  function cone(x,y,z,r,t,h,col,n=8,angle=0,k=1){
    const P=v(x,y+h,z);
    let a=v(x+sin(angle)*r,y,z+cos(angle)*r),b=v(x+sin(angle)*t,y+h,z+cos(angle)*t);
    for(let i=1;i<=n;i++){
      const th=angle+tau*i/n, dx=sin(th),dz=cos(th);
      const c=v(x+dx*r,y,z+dz*r),d=v(x+dx*t,y+h,z+dz*t);
      tri(a,c,d,col,k*.94);
      if(t>0){tri(a,d,b,col,k*.94);tri(P,b,d,col,k)}
      a=c;b=d;
    }
  }
  function rod(from,to,w,col,n=4){
    const a=v(...from),b=v(...to);
    const dir=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    const u=dir.clone().cross(abs(dir.y)>.98?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize().multiplyScalar(w);
    const q=dir.clone().cross(u);
    function P(p,t){const c=cos(t),s=sin(t);return [p[0]+c*u.x+s*q.x,p[1]+c*u.y+s*q.y,p[2]+c*u.z+s*q.z]}
    for(let i=0;i<n;i++){const p=tau*i/n,r=tau*(i+1)/n;quad(P(a,p),P(a,r),P(b,r),P(b,p),col)}
  }
  function finish(){
    function emit(points,mat,lit){
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
      if(!lit)geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geometry.computeVertexNormals();geometry.computeBoundingSphere();
      const mesh=new T.Mesh(geometry,mat);
      mesh.castShadow=mesh.receiveShadow=!lit;
      group.add(mesh);
    }
    emit(day,new T.MeshLambertMaterial({vertexColors:true}),false);
    group.userData.nightLights=[];
    if(glow.length){
      const m=new T.MeshBasicMaterial({color:'#36596a'});
      group.userData.nightLights.push(m);emit(glow,m,true);
    }
  }
  return {here,v,point,tri,quad,box,cone,rod,finish};
}

export function island(index,color,buildings=[],neutral=false){
  const out=new T.Group(), hub=index===6;
  const {here,v,point,tri,quad,box,cone,rod,finish}=baker(out);
  const R=hub?2.75:2.28, ground=hub?.72:.65;
  const flag=hub?'#d64836':neutral?'#718799':color||'#168982';
  const hue=[grass,'#86b274','#b6b961','#8db186','#a3c880','#b4b766','#acc675'][index];
  const pierSector=Array.from({length:10},(_,k)=>k+1)
    .sort((a,b)=>cos((index+3)*PI/3+b*tau/11-.44)-cos((index+3)*PI/3+a*tau/11-.44))[0];
  const seed=0xc8864+index*10831;
  const path=hub?'#f1cf94':'#e9c987';
  const r=seedGen(seed),entry=(index+3)*PI/3;
  const cliffs=index===2?['#c7986a','#be8b53','#d9b37f','#a47855','#ae7b49']:
    index===3?['#9fadbb','#97a1ab','#7b8f9c','#95a6b2','#8894a9']:
    index===4?['#c2c0af','#d0c8b9','#b0afa9','#b8b2a5','#cdc7b0']:
    index===5?['#a96f57','#b4765e','#ab7567','#bd8660','#be7a5f']:
    ['#8b8c89','#9a9990','#869097','#b1a99d','#969591','#807f79','#a5a497'];
  const pines=['#347863','#427757','#23665b','#54875a','#4f8c65','#316746'];
  const leaves=index===2?['#e0af44','#b3812b','#c48c35','#adbc49','#df952b']:
    index===5?['#ce824d','#90ab49','#95a94e','#7c9841','#b6c45b']:
    ['#82a854','#a9bf54','#7ca24e','#658f50','#94ab45'];
  const roofs=[
    ['#42667c',red,'#cf6947'],['#327362','#477f75',rust],['#9e4f2e','#cd7144','#84442d'],
    ['#335e85','#427790','#596292'],['#288190','#427ea4','#328ca2'],[red,'#b34134','#d1653e']
  ][index];
  function rock(x,y,z,w,h,d,c,rand=r,n=6){
    const t0=rand()*tau, sx=.3*w*(rand()-.5),sz=.3*d*(rand()-.5);
    const top=v(x+sx,y+h,z+sz), a=[], b=[];
    for(let i=0;i<n;i++){
      const t=t0+i*tau/n,k=.8+rand()*.28,dx=w*sin(t)*k,dz=d*cos(t)*k,
        f=.55+.3*rand();
      a.push(v(x+dx,y,z+dz));b.push(v(x+sx+dx*f,y+h*(.6+.32*rand()),z+sz+dz*f));
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      quad(a[i],a[j],b[j],b[i],c,.69+.18*rand(),.8+.16*rand());tri(b[i],b[j],top,c,.91+.13*rand());
    }
  }
  function pine(x,y,z,h,rand){
    const c=pick(pines,rand), k=.8+.35*rand(),a=rand()*tau;
    cone(x,y-.035,z,.059*h,.032*h,h*.43,wood,5);
    cone(x,y+h*.19,z,h*.29*k,0,h*.55,c,7,a,.78);
    cone(x,y+h*.4,z,h*.235*k,0,h*.49,c,7,a+.3);
    cone(x,y+h*.59,z,h*.166*k,0,h*.41,c,7,a,1.22);
  }
  function shrub(x,y,z,s,rand){
    rock(x,y-.04,z,s,s*1.45,s,pick(leaves,rand),rand,6);
  }
  function tree(x,y,z,s,rand){
    cone(x,y,z,s*.08,s*.06,s*.54,wood,5);
    rock(x,y+s*.31,z,s*.38,s*.69,s*.37,pick(leaves,rand),rand,8);
    shrub(x+s*.21,y+s*.24,z+s*.09,s*.28,rand);
  }
  function flagpole(x,y,z,h,c=flag){
    here(x,y,z,-.34,()=>{
      cone(0,0,0,.028,.02,h,wood,6);
      cone(0,h,0,.04,.02,.052,brass,6);
      const s=min(.625,h*.58), H=h-.026;
      const a=v(0,H,0),b=v(0,H-s*.57,0),d=v(s*.53,H-s*.5,.078),e=v(s*.53,H+s*.05,.078),
        g=v(s*1.03,H-s*.03,-.018),f=v(s*1.03,H-s*.62,-.018);
      quad(a,b,d,e,c);quad(e,d,b,a,c);quad(e,d,f,g,c);quad(g,f,d,e,c);
      const p=v(s*.27,H-s*.17,.045),q=v(s*.27,H-s*.35,.045),w=v(s*.41,H-s*.26,.065),u=v(s*.13,H-s*.26,.024);
      quad(p,u,q,w,cream);
    });
  }
  function cottage(w,d,h,roof=red,wall=paper,storeys=1,chimney=true){
    const W=w*.56, D=d*.58, rise=d*.375, t=h+rise;
    box(0,0,0,w+.024,.068,d+.024,'#9e8c78');
    box(0,.046,0,w,h-.046,d,wall);
    tri(v(w/2,h,d/2),v(w/2,h,-d/2),v(w/2,t-.013,0),wall,.92);
    tri(v(-w/2,h,-d/2),v(-w/2,h,d/2),v(-w/2,t-.013,0),wall,.96);
    const e=h-.014;
    quad(v(-W,e,D),v(W,e,D),v(W,t,0),v(-W,t,0),roof);
    quad(v(W,e,-D),v(-W,e,-D),v(-W,t,0),v(W,t,0),roof,.85);
    for(const s of [-1,1]){
      box(0,e-.02,s*(D-.012),2*W,.023,.03,roof,.77);
      rod([s*W,t,0],[s*W,e,D],.014,roof);
      rod([s*W,t,0],[s*W,e,-D],.014,roof);
    }
    box(0,t-.012,0,2*W+.016,.023,.037,roof,1.06);
    if(chimney){
      box(w*.266,h,-.077,.076,rise+.062,.082,wall,.92);
      box(w*.266,t+.05,-.077,.095,.035,.092,roof);
    }
    const f=h/storeys,wh=f*.31, ww=min(w*.137,.085);
    box(0,.046,d/2,w*.174,f*.614,.014,wood);
    for(let l=0;l<storeys;l++){
      const Y=f*(l+.46);
      for(let sx of [-1,1]){
        const X=sx*w*.29;
        for(let sz of [-1,1]){
          const Z=sz*d/2;
          box(X,Y,Z,ww,wh,.013,windowPane);
        }
        box(sx*w/2,Y,0,.012,wh,ww,windowPane);
      }
      if(l)box(0,Y,d/2,ww,wh,.012,windowPane);
    }
  }
  function beacon(s=1){
    const ring=(y,r,t,h,col,n=12)=>cone(0,y*s,0,r*s,t*s,h*s,col,n);
    ring(0,.47,.47,.088,dark);
    ring(.088,.405,.37,.145,cream);
    ring(.233,.37,.325,.345,red);
    ring(.578,.325,.28,.345,paper);
    ring(.923,.28,.235,.345,red);
    ring(1.268,.235,.21,.24,paper);
    ring(1.507,.246,.36,.098,dark);
    ring(1.604,.36,.36,.067,slate);
    ring(1.67,.225,.225,.073,dark);
    ring(1.742,.187,.187,.30,'#ffda6e',8);
    for(let i=0;i<12;i++){
      const a=tau*i/12,b=tau*(i+1)/12;
      const p=(u,h,r=.337)=>[s*r*sin(u),s*h,s*r*cos(u)];
      rod(p(a,1.66),p(a,1.825),.014*s,dark);
      rod(p(a,1.825),p(b,1.825),.017*s,dark);
      if(i%2===0)rod(p(a,1.73,.189),p(a,2.043,.189),.022*s,dark);
    }
    ring(2.04,.239,.239,.048,dark);
    ring(2.084,.27,.06,.18,red);
    ring(2.26,.045,.028,.19,brass);
    for(const [y,z] of [[.13,.381],[.66,.316],[1.32,.229]]){
      box(0,y*s,z*s,.105*s,.155*s,.043*s,windowPane);
    }
    const p=v(0,1.89*s,0);
    out.userData.beacon={x:p[0],y:p[1],z:p[2]};
  }
  // Waterline, coarse beach, eroded cliffs and grass lip.
  {
    const N=hub?54:42, a=0.4+index*1.73;
    const rings=[[],[],[],[],[],[]], shade=[], beach=[];
    for(let i=0;i<N;i++){
      const th=i*tau/N;
      const lobe=[.063,.115,.169,.192,.117,.132,.08][index];
      const dr=lobe*sin(3*th+a)+.094*sin(5*th+a*2.31)+.072*cos(8*th-a)+.132*(r()-.5);
      const shall=(1+cos(th*3+a))*.5;
      const inRamp=abs(Math.atan2(sin((th-entry)*(hub?6:1)),cos((th-entry)*(hub?6:1))))<(hub?1.069:.245);
      const w=R+dr, top=inRamp?R-.60:R-.385+dr*.68;
      rings[0].push(point(th,w+.09,-.235));
      rings[1].push(point(th,w,.047+r()*.056));
      rings[2].push(point(th,w-.092-shall*.18,.155+r()*.076));
      rings[3].push(point(th,top+.084+r()*.089,ground-(inRamp?.192:.108)-r()*.119));
      rings[4].push(point(th,top+.048,ground-.045-r()*.034));
      rings[5].push(point(th,top,ground));
      shade.push(pick(cliffs,r));beach.push(shall);
    }
    const center=v(0,ground,0);
    for(let i=0;i<N;i++){
      const j=(i+1)%N;
      const c=shade[i],k=beach[i]>.76;
      for(let q=0;q<5;q++){
        quad(rings[q][i],rings[q][j],rings[q+1][j],rings[q+1][i],
         q<2?sand:q===2?k?'#c3ae8a':c:q===3?'#bec389':hue,
         (q===2?.72:.94)+r()*.12,(q===2?.84:.95)+r()*.08);
      }
      tri(center,rings[5][i],rings[5][j],hue,1);
    }
    for(let i=0;i<N;i++){
      const th=(i+r()*.5)*tau/N;
      if(abs(Math.atan2(sin((th-entry)*(hub?6:1)),cos((th-entry)*(hub?6:1)))) < (hub?1.08:.24))continue;
      const diffPier=hub?abs(abs(Math.atan2(sin(th),cos(th)))-.425):abs(Math.atan2(sin(th-entry-pierSector*tau/11),cos(th-entry-pierSector*tau/11)));
      const rad=R-.226+.18*(r()-.5),u=sin(th),w=cos(th), f=1-.71*beach[i];
      if(r()<.9&&diffPier>.202)rock(u*rad,-.062,w*rad,.21+r()*.18,.14+f*(.46+r()*.44),.19+r()*.19,shade[i]);
      if(r()<.65&&diffPier>.136)rock(u*(rad+.35),-.08,w*(rad+.35),.09+r()*.15,.15+r()*.25,.11+r()*.13,shade[(i+2)%N],r,5);
    }
  }
  function ramp(theta){
    here(0,0,0,theta,()=>{
      for(let i=0;i<7;i++){
        const y=.454+(ground-.454)*i/6;
        box(0,.048,R-.01-i*.099,.49,y-.042,.113,i<2?'#9d8d73':i===6?path:'#d5ba8b');
      }
      for(let i of [-1,1]){
        box(i*.266,-.048,R-.276,.066,.544,.62,'#9f8d72');
        for(let j=0;j<=1;j++){
          const x=i*.264,z=R-.036-j*.475,H=.635+j*.177;
          box(x,.122,z,.095,H-.122,.092,wood);box(x,H-.012,z,.104,.038,.104,cream)
        }
      }
      box(0,ground+.002,(R-.57)/2,.31,.008,R-.57,path);
    })
  }
  if(hub){for(let i=0;i<6;i++)ramp(i*PI/3)}
  else ramp(entry);
  function jetty(theta,length=1.35,wide=.4){
    here(0,0,0,theta,()=>{
      const n=1+Math.ceil(length/.12);
      for(let i=0;i<n;i++){
        const z=R-.579+i*.123,y=.459+max(0,4-i)*(ground-.448)/4;
        box(0,y-.071,z,wide,.066,.12,i%2?'#b27b4e':'#cb9464');
        if(i%3===0||i===n-1){
          for(let j of [-1,1]){
            const x=(wide/2+.015)*j;
            cone(x,-.095,z,.044,.044,y+.181,wood,6);
            cone(x,y+.086,z,.045,.045,.028,paper,6);
          }
        }
      }
    })
  }
  const cargo=(x,y,z,c=teak,s=.117)=>{box(x,y,z,s,s,s,c);box(x,y+s*.72,z,s+.005,.014,s+.006,wood)};
  function hoist(){
    box(0,0,0,.102,.68,.102,wood);
    rod([0,.63,0],[0,.86,.52],.054,teak);
    rod([0,.26,0],[0,.77,.33],.03,wood);
    rod([0,.87,.48],[0,.525,.48],.012,dark);
    cargo(0,.37,.48,brass,.158)
  }
  function arcade(c,w=.5,h=.24,z=.23){
    for(let i=0;i<7;i++){
      const a=-w/2+i*w/7,b=a+w/7,C=i%2===0?c:cream;
      quad(v(a,h-.064,z+.15),v(b,h-.064,z+.15),v(b,h,z),v(a,h,z),C);
      box((a+b)/2,h-.118,z+.144,w/7,.055,.016,C);
    }
    for(let k of [-1,1])box(k*(w/2-.012),0,z+.14,.019,h-.071,.019,wood);
  }
  function landmark(){
    box(0,0,0,.66,.14,.62,'#897868');box(0,.14,0,.625,.056,.582,cream);
    for(let s of [-1,1]){
      box(s*.215,.18,.024,.192,.679,.395,paper);
      for(let i=0;i<4;i++)box(s*.215,.32+i*.13,.225,.109,.061,.019,windowPane);
      cone(s*.215,.86,.024,.168,0,.297,slate,4,PI/4);
    }
    box(0,.19,0,.303,.943,.5,sand);
    for(let i=0;i<4;i++)box(0,.32+i*.208,.25,.139,.12,.022,windowPane);
    box(0,1.121,0,.35,.072,.534,cream);
    cone(0,1.19,0,.238,.196,.145,slate,8);
    cone(0,1.335,0,.196,.133,.12,brass,8);
    cone(0,1.455,0,.133,.043,.082,brass,8);
    cone(0,1.537,0,.033,.014,.168,brass,6);
  }
  function structure(kind,rand){
    if(kind==='fish'){
      cottage(.46,.392,.315,'#397f96',paper,1,false);arcade('#398591',.437,.25,.196);
      cargo(.252,.02,.113);cargo(-.171,.012,.355,slate);
    }else if(kind==='wood'){
      cottage(.49,.4,.349,'#7d4a36','#cc9e69');
      for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
        const x=(j-(2-i)/2)*.11,y=.055+i*.091;
        rod([x,y,.164],[x,y,.397],.061,wood,7);
        rod([x,y,.396],[x,y,.405],.05,'#d2ae79',7)
      }
      pine(-.237,0,-.152,.76,rand);
    }else if(kind==='ore'){
      for(let i=0;i<3;i++)rock(-.21+i*.21,-.032,-.121,.224,.534+.31*rand(),.23,'#747676',rand);
      box(0,0,.133,.361,.34,.158,dark);
      box(0,.305,.169,.449,.077,.135,teak);
      for(let s of [-1,1])box(.163*s,0,.209,.071,.31,.086,wood);
      cargo(.238,0,.29,'#654532');cargo(.127,.021,.32,'#916243');
    }else if(kind==='market'){
      cottage(.551,.381,.472,'#cf5635','#fff3c9',2,false);arcade(red,.575,.219,.195);
      cargo(.238,.02,.267,brass);
    }else if(kind==='bank'){
      box(0,0,0,.663,.085,.551,'#9e9285');box(0,.085,0,.577,.079,.528,cream);
      box(0,.164,-.058,.545,.43,.337,'#d4bba1');
      for(let i=0;i<4;i++)cone((i-1.5)*.143,.158,.199,.046,.039,.433,paper,6);
      box(0,.57,0,.66,.062,.54,cream);box(0,.63,0,.591,.051,.504,slate);
      tri(v(-.318,.652,.273),v(.318,.652,.273),v(0,.85,.273),cream);
      quad(v(-.317,.651,.276),v(0,.85,.276),v(0,.85,-.268),v(-.317,.651,-.268),slate);
      quad(v(0,.85,.276),v(.317,.651,.276),v(.317,.651,-.268),v(0,.85,-.268),slate);
      rod([0,.729,.265],[0,.729,.294],.053,brass,8);
    }else if(kind==='hotel'){
      cottage(.57,.47,.905,'#368193',paper,3,false);
      for(let i=1;i<=2;i++)box(0,.041+i*.3,.263,.595,.044,.121,slate);
      arcade(flag,.558,.286,.236);
    }else if(kind==='port'){
      cottage(.46,.396,.368,slate,butter,1,false);
      here(.209,0,.199,.09,hoist);cargo(-.145,.01,.31,teak);cargo(.014,.01,.32,slate);
    }else if(kind==='factory'){
      cottage(.52,.41,.476,rust,'#dca572',1,false);
      for(let i=0;i<2;i++){
        const x=(i-.5)*.238,h=.85+i*.199;
        cone(x,.185,-.131,.092,.069,h-.185,rust,8);
        cone(x,h-.147,-.131,.076,.071,.074,cream,8);
        cone(x,h,-.131,.079,.079,.062,dark,8);
      }
      box(0,0,.211,.307,.222,.02,windowPane);
    }else if(kind==='world')landmark();
    else if(kind==='light')beacon(.69);
  }
  if(hub){
    // Whitecap harbour. A high lighthouse and descending terraces.
    const q=seedGen(seed+3);
    for(let i=0;i<13;i++){
      const a=i*tau/13,x=sin(a)*.677,z=cos(a)*.656-.36;
      rock(x,ground-.071,z,.34,.35+q()*.32,.32,pick(cliffs,q),q);
    }
    cone(0,ground,-.36,.879,.719,.539,'#939085',12);
    cone(0,ground+.531,-.36,.744,.69,.082,'#a4bb6f',12);
    here(0,ground+.613,-.36,.28,()=>beacon(1.04));
    for(let i=0;i<7;i++){
      box(.205,ground+.009,.679-i*.089,.235,(i+1)*.086,.105,'#d2bda0');
    }
    const village=[
      [-1.28,.318,-.55,.515,.42,.397,red,cream],[-1.686,.55,-.57,.418,.411,.526,slate,butter],
      [-1.238,.924,-.56,.581,.46,.68,'#d15338',paper],[-.636,.998,-.46,.48,.444,.479,'#3c7385',cream],
      [.743,1.109,.41,.537,.417,.564,'#dd6a46',cream],
      [1.232,.831,.58,.518,.48,.742,'#c1462b',butter],
      [1.368,.336,.618,.471,.388,.429,slate,paper],
      [.873,-1.031,1.29,.541,.408,.642,red,paper],
      [-.975,-1.133,-2.33,.559,.531,.481,rust,cream],
      [-.433,-1.682,-2.69,.541,.435,.54,slate,butter],
      [.464,-1.746,2.78,.475,.418,.428,'#e86e43',cream]
    ];
    for(const [x,z,a,w,d,h,c,m] of village){
      here(x,ground+.014,z,a,()=>{
        cone(0,-.017,0,w*.817,w*.81,.024,path,9);
        cottage(w,d,h,c,m,h>.5?2:1);
        if(z>.7)arcade(c,w*.95,.232,d/2+.01);
      })
    }
    for(let k=0;k<6;k++){
      const a=(k+.5)*PI/3;
      if(k===0||k===5){
        const t=k===0?.425:-.425;jetty(t,1.038,.412);
        here(0,ground,0,t,()=>{
          box(0,-.062,2.013,.686,.097,.537,'#c19f7a');
          cargo(-.146,.037,2,teak,.157);cargo(-.143,.037,2.172,slate,.157);
          cargo(-.142,.2,2.052,brass,.116);
          if(!k)here(.213,.024,2.083,.62,hoist);
          else flagpole(.227,.017,2.022,.89,red);
        })
      }else{
        for(let b=0;b<4;b++){
          const t=a+.19*(b-1.5),d=b===2?1.551:1.886;
          pine(sin(t)*d,ground,cos(t)*d,.704+q()*.551,q);
        }
      }
    }
    for(let j=0;j<24;j++){
      const t=tau*(j+.4)/24;
      const d=1.903+q()*.262;
      if(abs(sin(t*3))<.48||cos(t)>.751)continue;
      shrub(d*sin(t),ground,d*cos(t),.157+q()*.116,q)
    }
    tree(-1.762,ground,-.338,.713,q);tree(1.743,ground,-.289,.721,q);
    flagpole(-.64,ground+.412,-.312,.94,'#b83a2a');
  }else{
    const da=tau/11;
    const sector=k=>((k-1+10)%10)+1, portAngle=entry+pierSector*da;
    const slots=['port','market','hotel','ore','light','world','wood','factory','bank','fish'];
    const kinds=neutral?[null,'fish','wood','ore','market','port']:[];
    const has=(key)=>neutral?kinds[index]===key:buildings.includes(key);
    jetty(portAngle,has('port')?1.53:1.152,has('port')?.51:.38);
    if(has('fish'))jetty(entry+sector(pierSector-1)*da,1.009,.293);
    cone(0,ground+.006,0,.847,.847,.01,path,13);
    box(0,ground+.011,0,.409,.009,.503,path);
    // Cottages and the captain's pennant. Consistent home, changing skyline.
    here(0,ground+.016,0,portAngle-[.265,.481,.326,.427,.071,.353][index],()=>{
      here(-.341,0,-.16,-.221,()=>cottage(.56,.426,index===4?.707:.571,roofs[0],paper,2));
      here(.307,0,-.168,.228,()=>cottage(.489,.411,index===3?.566:.409,roofs[1],index===3?paper:cream,index===3?2:1));
      here(-.216,0,.373,.176,()=>cottage(.482,.394,.393,roofs[2],index===4?paper:butter,1,false));
      box(.294,0,.303,.305,.107,.303,'#978568');box(.294,.107,.303,.238,.043,.238,sand);
      flagpole(.294,.15,.303,neutral?.822:1.547);
      cargo(.59,.021,.231);cargo(.516,.025,.391,teak,.111);
    });
    for(let k=0;k<10;k++){
      const sectorNo=sector(pierSector+k), a=entry+sectorNo*da,
        key=slots[k], marked=has(key), t=seedGen(seed+sectorNo*109), dx=1.303;
      const high=cos(a)<-.23;
      here(0,ground,0,a,()=>{
        if(marked||k===0){
          box(0,.002,dx*.5,.229,.009,dx,path);
          cone(0,.005,dx,.436,.421,.013,path,8,.29);
          if(marked)here(0,.022,dx,k===0||key==='fish'?0:(t()-.5)*.57+(cos(a)<0?PI:0),()=>structure(key,t));
          else{
            cargo(-.157,.021,dx+.115,teak,.147);cargo(-.151,.021,dx+.275,slate,.152);
            cargo(-.148,.17,dx+.212,brass,.123);
            here(.178,.019,dx+.11,.28,hoist)
          }
          if(k===0||key==='fish')box(0,.012,dx+.366,.321,.014,.339,path);
          shrub(.246,ground*.004,1.667,.127,t);
        }else{
          const alpine=high&&(t()<[.34,.08,.495,.72,.092,.388][index]||sectorNo===2&&index!==1);
          const grove=index===2||index===4||index===5;
          if(alpine){
            const H=(index===3?.931:.721)+t()*.566;
            rock(-.074,-.049,dx+.072,.369,H,.437,pick(cliffs,t),t,7);
            rock(.163,-.024,dx-.141,.181,H*.569,.259,pick(cliffs,t),t);
            pine(.226,0,dx+.248,.584+t()*.46,t);
            shrub(-.162,.002,dx-.24,.195,t);
          }else if(grove&&(high||t()<.558)){
            const H=high?.878:.517;
            tree(-.085,.001,dx+.084,H*(.97+t()*.268),t);
            tree(.157,.001,dx-.139,H*(.62+t()*.23),t);
            shrub(-.176,.002,dx-.184,.177,t);
            if(high)pine(.189,.004,dx+.273,H*(.89+t()*.345),t);
          }else if(high||t()<(index===1?.811:.55)){
            const h=high?(index===1?1.212:.978):.613;
            pine(-.128,.002,dx+.146,h*(.84+t()*.292),t);
            pine(.14,.002,dx-.077,h*(.675+t()*.231),t);
            if(t()<.72)pine(.207,.003,dx+.276,h*.576,t);
            shrub(-.186,.002,dx-.208,.162,t);
          }else{
            if(k%2||index===1)tree(-.139,0,dx-.084,.487+t()*.215,t);
            else rock(-.143,-.028,dx-.092,.193,.254,.209,pick(cliffs,t),t);
            shrub(.169,.002,dx+.177,.137+t()*.102,t);
            shrub(-.171,.001,dx+.238,.134,t);
            const bloom=t()>.51?paper:'#eab545';
            for(let p=0;p<5;p++)cone(t()*.284,.019,dx-t()*.291,.031,.025,.044,bloom,5);
          }
        }
      })
    }
  }
  finish();
  out.name=hub?'Whitecap Beacon':'Island '+index;
  return out;
}
