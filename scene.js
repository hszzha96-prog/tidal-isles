import {framing,nearestPort} from './navigation.js'
// Tidal Isles · procedural harbour, navigation and weather
import * as T from 'three';
import {island} from './islands.js';
const PI=Math.PI, TAU=PI*2, sin=Math.sin, cos=Math.cos, V=T.Vector3;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const origin=i=>i===6?new V():new V(8*sin(i*PI/3),0,8*cos(i*PI/3));
function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function freeTree(root){
  const geos=new Set(),mats=new Set();
  root.traverse(obj=>{if(obj.geometry)geos.add(obj.geometry);if(obj.material)[obj.material].flat().forEach(m=>mats.add(m))});
  for(const g of geos)g.dispose();for(const m of mats)m.dispose();
  root.removeFromParent();
}
// Wrap a small tileable atlas of coherent noise over the entire sea. The first
// channel is bathymetry, the second is wind streaks, the third is deep swell.
function swell(){
  const n=256, pixels=new Uint8Array(n*n*4),rand=random(771);
  function layer(sizeX,sizeY){
    let src=Float32Array.from({length:sizeX*sizeY},rand);
    return (x,y)=>{
      const u=x*sizeX/n,v=y*sizeY/n,a=u|0,b=v|0,c=(a+1)%sizeX,d=(b+1)%sizeY;
      let f=u-a,g=v-b;f*=f*(3-2*f);g*=g*(3-2*g);
      return ((1-f)*src[a+b*sizeX]+f*src[c+b*sizeX])*(1-g)+((1-f)*src[a+d*sizeX]+f*src[c+d*sizeX])*g;
    }
  }
  const a=layer(6,6),b=layer(13,13),c=layer(32,32),d=layer(80,80);
  const e=layer(32,124),f=layer(100,240),g=layer(5,5);
  for(let x=0;x<n;x++)for(let y=0;y<n;y++){
    const k=(x+n*y)*4;
    pixels[k]=255*(a(x,y)*.48+b(x,y)*.28+c(x,y)*.15+d(x,y)*.09);
    pixels[k+1]=255*(e(x,y)*.65+f(x,y)*.35);
    pixels[k+2]=255*(g(x,y)*.72+a(x,y)*.28);
    pixels[k+3]=255*rand();
  }
  const tex=new T.DataTexture(pixels,n,n,T.RGBAFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
  tex.minFilter=T.LinearMipMapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
}
function makeSea(){
  let material=new T.ShadowMaterial({transparent:false,fog:false});
  const uniforms={uTime:{value:0},uTide:{value:0},uNight:{value:0},uHaze:{value:0},uAtlas:{value:swell()}};
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='varying vec2 vSea; varying vec2 clipXY;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vSea=(modelMatrix*vec4(position,1.)).xz;
      clipXY=gl_Position.xy;
    `);
    shader.fragmentShader=`
      varying vec2 vSea;
      varying vec2 clipXY;
      uniform sampler2D uAtlas;
      uniform float uTime, uTide, uNight, uHaze;
    `+shader.fragmentShader.split('void main()')[0]+`
      void main(){
        vec2 p=vSea;
        float time=uTime;
        vec4 terrain=texture2D(uAtlas,p*.123);
        vec4 wind=texture2D(uAtlas,p*.14 + vec2(-.017,.011)*time);
        vec4 swell=texture2D(uAtlas,p*.068+vec2(.007,-.009)*time);
        vec4 cap=texture2D(uAtlas,p*.215+vec2(.028,.013)*time+vec2(swell.r,-swell.r)*.07);
        // Fold the six sectors of the nautical chart to get distance to shore.
        vec2 q=abs(p);
        float r=length(p);
        float axis=max(q.y,dot(q,vec2(.8660254,.5)));
        float off=sqrt(max(0.,r*r-axis*axis));
        float shore=min(r-2.75,length(vec2(axis-8.,off))-2.28)+uTide*.26;
        float strand=length(vec2(max(abs(axis-4.2)-1.2,0.),off))-.31;
        float sand=min(shore,strand+1.04*uTide+.18);
        float depth=sand+1.12*(terrain.r-.5)+.32*(swell.r-.5);
        float offshore=smoothstep(.1,4.9,depth);
        float shoal=1.-smoothstep(.0,1.75,depth);
        float foam=1.-smoothstep(-.1,.38,depth+wind.g*.2-.1);
        vec3 sea=mix(vec3(.174,.568,.662),vec3(.080,.35,.493),offshore);
        sea=mix(sea,vec3(.237,.757,.774),shoal);
        sea=mix(sea,vec3(.683,.886,.801),foam*.85);
        sea+=vec3(.09,.14,.13)*((terrain.r-.5)*.77+(swell.b-.5)*.7);
        // Dappled cloud shadows crossing the sound, with a lighter horizon.
        float cloud=1.-smoothstep(.236,.415,swell.b);
        sea*=mix(1.,.88,cloud);
        sea+=.067*clipXY.y;
        float wave=.5*(wind.g+cap.g);
        sea+=vec3(.084,.111,.127)*(wave-.5);
        float surf=abs(fract((shore+.27*(wind.r-.5)+.33*(terrain.r-.5)+time*.065)*2.)-.5);
        float ripple=(1.-smoothstep(.023,.092,surf))*smoothstep(.4,.69,wind.r)
           *(1.-smoothstep(.25,1.25,shore));
        float sparkle=smoothstep(.706,.844,wave)*(.48+.45*swell.b);
        float fringe=smoothstep(.48,.72,wave)*(1.-smoothstep(.0,.36,depth));
        float light=clamp(ripple*.5+sparkle+fringe,0.,1.);
        sea=mix(sea,vec3(.951,.999,.989),light);
        sea*=mix(vec3(.52,.743,.83),vec3(1.),getShadowMask());
        // Colours are authored directly in display space.
        vec3 moon=sea*vec3(.51,.49,.62)+vec3(.01,.012,.068);
        moon+=vec3(.09,.16,.19)*light;
        sea=mix(sea,moon,uNight);
        sea=mix(sea,mix(vec3(.636,.747,.797),vec3(.185,.292,.398),uNight),
          uHaze*(.55+.44*smoothstep(.3,.72,wind.b)));
        sea*=1.-.12*smoothstep(.37,2.,dot(clipXY,clipXY));
        gl_FragColor=vec4(sea,1.);
      }
    `;
  };
  const mesh=new T.Mesh(new T.PlaneGeometry(160,160),material);
  mesh.rotation.x=-PI/2;mesh.receiveShadow=true;
  return {mesh,uniforms};
}
// Small rigid parts sharing a finish are collected into one vertex-colour mesh.
function batch(){
  const P=[],C=[],N=[],v=new V();
  function put(geometry,hex,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
    geometry.scale(sx,sy,sz).rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z);
    const {position,normal}=geometry.attributes,col=new T.Color(hex);
    const count=geometry.index?geometry.index.count:position.count;
    for(let j=0;j<count;j++){
      let i=geometry.index?geometry.index.getX(j):j;
      v.fromBufferAttribute(position,i);P.push(v.x,v.y,v.z);C.push(col.r,col.g,col.b);
      v.fromBufferAttribute(normal,i);N.push(v.x,v.y,v.z);
    }
    geometry.dispose();
  }
  const box=(x,y,z,w,h,l,col,rx,ry,rz)=>put(new T.BoxGeometry(w,h,l),col,x,y,z,rx,ry,rz);
  const rock=(x,y,z,w,h,l,col,ry)=>put(new T.DodecahedronGeometry(1,0),col,x,y,z,.05,ry,0,w,h,l);
  function face(col,...p){
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.computeVertexNormals();put(geo,col,0,0,0);
  }
  function mesh(shadow=false){
    let geo=new T.BufferGeometry();
    for(const [k,val] of [['position',P],['normal',N],['color',C]])geo.setAttribute(k,new T.Float32BufferAttribute(val,3));
    const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    m.receiveShadow=true;m.castShadow=shadow;return m;
  }
  return {box,rock,put,face,mesh}
}
function causeway(i,bridge){
  const rand=random(i+613),b=batch();
  // A pair of sand tongues separated by a channel even at low water.
  for(const side of [-1,1]){
    const center=4.22+side*1.11;
    b.rock(0,-.096,center,.537,.21,1.07,'#dfcca0',.077*side);
    for(let j=0;j<13;j++){
      const x=(rand()-.5)*.83,d=(rand()-.5)*1.45,s=.04+rand()*.09;
      b.rock(x,.028+rand()*.036,center+d,s,s*.71,s*1.17,
        ['#d9be92','#f2d7a0','#968e80','#737879','#cab08f'][j%5],rand());
    }
    for(let j=0;j<3;j++) b.box(.03+j*.096,.131,center+.22,.066,.058,.38,'#a77047',0,.24);
  }
  if(bridge){
    for(let j=0;j<24;j++){
      const z=2.646+j*.139,t=clamp((Math.abs(z-4.245)-1.055)/.55,0,1);
      let y=.168+.25*t;
      b.box(0,y,z,.458+rand()*.07,.073,.13,['#ab6c3c','#c78a52','#e0ad72'][j%3],-Math.sign(z-4.245)*(t>0?.42:0),rand()*.04);
      if(j%4===2)for(const x of [-.202,.202]){
        b.box(x,y*.5,z,.071,y+.148,.071,'#5a4330');
        b.box(x,y+.059,z,.077,.024,.077,'#e8d8b0');
      }
    }
  }
  const mesh=b.mesh(true);mesh.rotation.y=i*PI/3;return mesh;
}
// +Z is the bow. A box keel, faceted sides and curved fabric remain legible
// both from the high board view and from a focused island.
function boat(color,merchant){
  const b=batch(),group=new T.Group();
  const teak='#a2633b',canvas='#fff4d6',navy='#263e50',trim='#f0c16b';
  const stations=[[-.47,.12],[-.29,.184],[.18,.18],[.42,.098],[.56,0]];
  for(let j=0;j<4;j++){
    let [z,a]=stations[j],[w,d]=stations[j+1];
    for(const side of [1,-1]){
      const x=side*a,X=side*d;
      b.face(teak,0,.16,z,x,.16,z,X,.16,w,0,.16,z,X,.16,w,0,.16,w);
      for(const [u,v,k,l,col] of [[-.045,.103,.61,.97,navy],[.103,.15,.97,1,canvas],[.15,.185,1,1,teak]]){
        b.face(col,x*k,u,z,x*l,v,z,X*l,v,w, x*k,u,z,X*l,v,w,X*k,u,w);
      }
    }
  }
  b.box(0,.084,-.47,.25,.186,.018,navy);
  b.box(0,.26,-.231,.248,.2,.242,canvas);
  b.box(0,.356,-.231,.264,.048,.267,color);
  for(const side of [-1,1])for(const z of [-.282,-.186])b.box(side*.124,.284,z,.009,.056,.06,navy);
  b.box(0,.605,.025,.031,.924,.031,teak);
  b.box(0,.311,.002,.031,.023,.85,trim);
  if(merchant){
    for(let j=0;j<3;j++) b.box(-.103+j*.104,.213,.207,.088,.102,.25,[teak,color,trim][j]);
  }
  // A full, wind-bellied mainsail and a smaller jib.
  for(const dir of [-1,1]){
    const bottom=dir<0?.4:.324,top=dir<0?.942:.78;
    for(let j=0;j<5;j++){
      function edge(i,t){
        let z=i*.078;
        return [.007+.082*sin(i*PI/5)*(1-t),bottom+(top-bottom)*(1-z/.39)*t,dir*(z+.017)+.03];
      }
      for(let k=0;k<3;k++){
        let u=[0,.15,.26,1][k],v=[0,.15,.26,1][k+1];
        b.face(k===1&&dir===-1?color:canvas,...edge(j,u),...edge(j,v),...edge(j+1,v),...edge(j,u),...edge(j+1,v),...edge(j+1,u));
      }
    }
  }
  b.face(color,0,1.068,.024,0,.955,.024,.055,1.016,-.208);
  const model=b.mesh();group.add(model);
  const wakeVertices=[];
  for(const s of [-1,1])for(let i=0;i<8;i++){
    let x=(.117+i*.037)*s,z=.336-i*.176,d=.013+i*.004;
    wakeVertices.push(x,.018,z,x+d*s,.018,z-.136,x+(d+.046)*s,.018,z-.161)
  }
  const wakeGeo=new T.BufferGeometry();wakeGeo.setAttribute('position',new T.Float32BufferAttribute(wakeVertices,3));
  const wake=new T.Mesh(wakeGeo,new T.MeshBasicMaterial({color:'#f0ffff',transparent:true,opacity:.82,side:T.DoubleSide,depthWrite:false}));group.add(wake);
  const shadow=new T.Mesh(new T.CircleGeometry(1,14),new T.MeshBasicMaterial({color:'#094758',transparent:true,opacity:.39,depthWrite:false}));
  shadow.rotation.x=-PI/2;shadow.scale.set(.22,.53,1);shadow.position.set(.08,.008,0);group.add(shadow);
  group.userData={model,wake};return group;
}
function lane(i,p){
  let pts=[],fat=p.route?.105:.061;
  let path=t=>new V((p.route?1.12:.67)*sin(t*PI),0,2.65+3.25*t);
  for(let j=0;j<9;j++){
    const a=path((j+.13)/9),b=path((j+.74)/9);
    let d=new V().subVectors(b,a).normalize(),u=new V(d.z,0,-d.x).multiplyScalar(fat*.5);
    for(const [v,k] of [[a,-1],[a,1],[b,1],[a,-1],[b,1],[b,-1]])pts.push(v.x+k*u.x,0,v.z+k*u.z);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  const line=new T.Mesh(geo,new T.MeshBasicMaterial({color:p.blocked?'#f6886b':p.route?'#ffda74':'#efffff',side:T.DoubleSide,transparent:true,depthWrite:false}));
  line.rotation.y=i*PI/3;
  if(p.route&&!p.blocked)line.add(boat(p.color,true));
  return line;
}
// A harbour closure is visible from either side of the channel. The sign
// turns toward the camera while its striped marker stays fixed to the crossing.
function closure(){
  const b=batch(),post=new T.Group();
  b.put(new T.CylinderGeometry(.123,.16,.133,8),'#b63f30',0,.076,0);
  for(let j=0;j<4;j++) b.box(0,.2+j*.119,0,.064,.122,.064,j%2?'#fff4ce':'#cd473b');
  const sign=new T.Mesh(new T.PlaneGeometry(.648,.648),new T.ShaderMaterial({
    vertexShader:'varying vec2 v;void main(){v=2.*uv-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
      varying vec2 v;
      void main(){
        float d=length(v);
        if(d>1.)discard;
        vec3 c=mix(vec3(.84,.2,.146),vec3(1.,.91,.72),smoothstep(.78,.86,d));
        if(abs(v.x)<.56&&abs(v.y)<.143)c=vec3(1.,.983,.895);
        gl_FragColor=vec4(c,1.);
      }`
  }));
  sign.position.y=.774;post.add(b.mesh(),sign);return post;
}
function halo(color,thick){
  const g=new T.RingGeometry(1-thick,1,144),m=new T.MeshBasicMaterial({color,transparent:true,opacity:.9,depthWrite:false});
  const h=new T.Mesh(g,m);h.rotation.x=-PI/2;return h;
}
function beam(){
  const group=new T.Group(),pts=[],alpha=[];
  for(let i=0;i<14;i++)for(const [t,k] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
    let q=(i+k)*TAU/14,r=.072+.58*t;
    pts.push(r*cos(q),r*sin(q)-1.86*t,5.1*t);alpha.push(.14*(1-t));
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  geo.setAttribute('a',new T.Float32BufferAttribute(alpha,1));
  group.add(new T.Mesh(geo,new T.ShaderMaterial({
    vertexShader:'attribute float a; varying float fade; void main(){fade=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying float fade; void main(){gl_FragColor=vec4(1.,.91,.51,fade);}',
    transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending
  })));
  // A camera-facing halo, depth-tested so the light never shines through rock.
  const glow=new T.Mesh(new T.PlaneGeometry(1.86,1.86),new T.ShaderMaterial({
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv-.5;
        vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
        p.xy+=position.xy*length(modelMatrix[0].xyz);
        p.z+=.26;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 v;
      void main(){
        float d=dot(v,v);
        gl_FragColor=vec4(1.,.77,.29,exp(-d*28.)*.54+exp(-d*141.)*.68);
      }`,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending
  }));
  group.add(glow);return group;
}
function gulls(){
  let n=7,xyz=new T.BufferAttribute(new Float32Array(n*72),3);
  const geo=new T.BufferGeometry();geo.setAttribute('position',xyz);
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,color:'#fffdf7'}));
  mesh.frustumCulled=false;
  const point=new V();
  function tick(time){
    let ptr=0;
    for(let i=0;i<n;i++){
      let t=time*(i<3?.161:-.102)+.036*i+(i<3?1.03:-.98),r=(i<3?4.98:10.87)+.52*sin(i*13.5);
      let height=(i<3?2.68:1.34)+.38*cos(t*2+i)+.09*i;
      const x=r*sin(t),z=r*cos(t);
      let amp=.068*sin(time*4+i)*Math.max(0,sin(time*1.39+i))-.026;
      for(const k of [-1,1]){
        let wing=[[.0,0,.062],[0,0,-.046],[.129,.053,.03],[.116,.053,-.05],[.234,amp,-.082]];
        for(const j of [0,1,2,2,1,3,2,3,4,3,2,0]){
          let [dx,dy,dz]=wing[j];point.set(x+k*dx*sin(t)+dz*cos(t),height+dy,z+k*dx*cos(t)-dz*sin(t));xyz.setXYZ(ptr++,point.x,point.y,point.z);
        }
      }
    }
    xyz.needsUpdate=true;
  }
  return {mesh,tick};
}
function shower(){
  const rand=random(181),pts=[];
  for(let j=0;j<1000;j++){
    let x=rand()*36-18,y=rand()*10,z=rand()*36-18;
    pts.push(x,y,z,x-.044,y+.257,z+.018);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  const lines=new T.LineSegments(geo,new T.LineBasicMaterial({color:'#e5f9ff',transparent:true,depthWrite:false,opacity:.5}));
  function tick(time){
    let pos=geo.getAttribute('position');
    for(let j=0;j<pos.count;j+=2){
      let y=(pts[j*3+1]+10-((time*6)%10))%10;
      pos.setY(j,y);pos.setY(j+1,y+.257);
    }
    pos.needsUpdate=true;
  }
  return {lines,tick};
}
export function createScene(canvas,onPick=()=>{},onLabels=()=>{}){
  const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'});
  const stage=new T.Scene(),camera=new T.OrthographicCamera(-11,11,8,-8,.1,120);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const sun=new T.DirectionalLight('#fff1d6',2.01);
  sun.position.set(-8,14,6);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-12,right:12,bottom:-12,top:12,near:.2,far:38});
  sun.shadow.bias=-.00018;sun.shadow.normalBias=.021;
  const ambient=new T.HemisphereLight('#fff8eb','#a3d6fc',1.62);
  const fill=new T.DirectionalLight('#bceaff',.36);fill.position.set(2,4,-8);
  stage.add(sun,ambient,fill);
  stage.fog=new T.Fog('#d6e4e3',75,112);
  const ocean=makeSea(),U=ocean.uniforms;
  const active=halo('#ffdb73',.029),selected=halo('#ffffff',.022);
  const particles=gulls(),rain=shower();
  const sailing=['#dc603e','#487e92','#edb137','#df7757','#66937d','#5487a1','#d95c38'].map(c=>boat(c,false));
  stage.add(ocean.mesh,active,selected,particles.mesh,rain.lines,...sailing);
  const land=[],links=[],routes=[],marks=[],landKeys=[],keys=[],closed=[];
  const base=.212,camY=.53;
  let curr=null,w=0,h=0,scale=1,angle=base,tilt=.724,center=new V(0,camY,0);
  let goalAngle=base,goalScale=1,goalTilt=tilt,goalCenter=center.clone(),focusId=-1,explicit=false,centres=[],pixelUnit=1;
  let tide=0,night=0,haze=0,time=0,changed=true,dead=false,frame=0,last=0,pendingLabels=true;
  let oldCam=null,interactions=new Map();
  function update(data){
    if(dead)return;
    const first=!curr;
    curr=data;
    for(let i=0;i<7;i++){
      const p=data.ports[i]||{color:'#d75a45',buildings:[],neutral:true};
      const key=[p.neutral,p.color,...p.buildings].join(',');
      if(key!==landKeys[i]){
        if(land[i])freeTree(land[i]);
        if(marks[i]){freeTree(marks[i]);marks[i]=null}
        let obj=island(i,p.color,p.buildings,p.neutral);
        obj.position.copy(origin(i));
        landKeys[i]=key;land[i]=obj;stage.add(obj);
        if(obj.userData.beacon){
          const {x,y,z}=obj.userData.beacon,light=beam();
          light.position.copy(obj.position).add(new V(x,y,z));marks[i]=light;
          if(i!==6)light.scale.setScalar(.57);stage.add(light);
        }
        renderer.shadowMap.needsUpdate=true;
      }
      land[i].userData.nightLights?.forEach(m=>m.color.set(curr.night?'#ffe795':'#36596a'));
      if(i===6)continue;
      if(p.blocked&&!closed[i]){closed[i]=closure();stage.add(closed[i])}
      if(!p.blocked&&closed[i]){freeTree(closed[i]);closed[i]=null}
      const lk=[p.neutral,p.color,p.bridge,p.route,p.blocked].join();
      if(keys[i]!==lk){
        if(links[i]){freeTree(links[i]);freeTree(routes[i])}
        links[i]=causeway(i,p.bridge);routes[i]=lane(i,p);keys[i]=lk;
        stage.add(links[i],routes[i]);renderer.shadowMap.needsUpdate=true;
      }
    }
    if(first||!data.motion){
      tide=+!!data.high;night=+!!data.night;haze=data.weather==='rain'?.52:data.weather==='fog'?.78:0;
    }
    changed=true;pendingLabels=true;
    schedule();
  }
  function schedule(){
    if(!dead&&!frame&&curr)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(dead||!curr)return;
    if(last && now-last<30&&!changed){schedule();return}
    const dt=clamp((now-last)/1000,.001,.095);last=now;
    if(curr.motion)time+=dt;
    const ease=curr.motion?1-Math.exp(-dt*12):1;
    function lerp(x,y,r){
      if(Math.abs(x-y)<.0003)return y;
      return x+(y-x)*r;
    }
    angle=lerp(angle,goalAngle,ease);tilt=lerp(tilt,goalTilt,ease);scale=lerp(scale,goalScale,ease);
    if(center.distanceToSquared(goalCenter)<.00001)center.copy(goalCenter);
    else center.lerp(goalCenter,ease);
    const lightEase=curr.motion?1-Math.exp(-dt*2.4):1;
    tide=lerp(tide,+!!curr.high,lightEase);
    night=lerp(night,+!!curr.night,lightEase);
    haze=lerp(haze,curr.weather==='rain'?.52:curr.weather==='fog'?.78:0,lightEase);
    if(w>0&&h>0){
      const cam=[w,h,angle,tilt,scale,center.x,center.y,center.z,tide].join();
      if(pendingLabels||oldCam!==cam){
        oldCam=cam;pendingLabels=false;
        const fitLabel=(10.23*sin(tilt)+camY*cos(tilt))/Math.max(.76,1-40/h);
        const half=Math.max(8.34+6.9*(sin(tilt)-.662),10.99*h/w,fitLabel)/scale;
        camera.left=-half*w/h;camera.right=half*w/h;
        camera.top=half;camera.bottom=-half;
        camera.updateProjectionMatrix();
        camera.position.set(sin(angle)*cos(tilt),sin(tilt),cos(angle)*cos(tilt)).multiplyScalar(44).add(center);
        camera.lookAt(center);camera.updateMatrixWorld();
        pixelUnit=h/(2*half);
        centres=land.map((_,i)=>{
          const pt=origin(i);pt.y=.65;pt.project(camera);
          return {x:(pt.x+1)*.5*w,y:(1-pt.y)*.5*h};
        });
        onLabels(land.map((_,i)=>{
          const pt=origin(i);
          pt.y=tide*.29;
          pt.project(camera);return {x:(pt.x+1)*.5*w,y:(1-pt.y)*.5*h+((i===6?2.72:2.23)-.17*tide)*sin(tilt)*h/(2*half)};
        }),Math.atan2(sin(angle),cos(angle)*sin(tilt)));
      }
      draw();renderer.render(stage,camera);
    }
    changed=false;
    if(curr.motion)schedule();
  }
  const day=new T.Color('#ffefdc'),dusk=new T.Color('#9ebefa'),sky=new T.Color('#fffaf3'),back=new T.Color('#7f9ade');
  const grey=new T.Color('#b8c8d3'),mist=new T.Color('#ddeae8'),twilight=new T.Color('#324566');
  function draw(){
    const seaLevel=tide*.29;
    U.uTime.value=time;U.uNight.value=night;U.uHaze.value=haze;U.uTide.value=tide;
    ocean.mesh.position.y=seaLevel;
    sun.color.copy(day).lerp(grey,haze*.58).lerp(dusk,night);sun.intensity=(2.02-night*.87)*(1-haze*.52);
    stage.fog.near=64-54*haze;stage.fog.far=125-46*haze;
    stage.fog.color.copy(grey).lerp(mist,clamp((haze-.52)*4,0,1)).lerp(twilight,night);
    ambient.color.copy(sky).lerp(grey,haze*.68).lerp(back,night);ambient.intensity=1.62-night*.64+haze*.29;
    fill.intensity=.32+night*.18;
    for(let i=0;i<7;i++){
      const tower=marks[i];
      if(tower){tower.visible=night>.28||haze>.4;tower.rotation.y=time*.47+i*3}
      if(i===6)continue;
      const lane=routes[i],p=curr.ports[i];
      lane.visible=tide>.48&&!p.neutral;
      lane.material.opacity=(p.route?1:i===curr.active?.98:.85)*clamp((tide-.48)*2,0,1);
      lane.position.y=seaLevel+.017;
      if(closed[i]){
        const buoy=closed[i];
        buoy.position.set((p.route?1.08:.64)*tide,Math.max(p.bridge?.203:.023,seaLevel),4.55).applyAxisAngle(new V(0,1,0),i*PI/3);
        buoy.children[1].quaternion.copy(camera.quaternion);
      }
      if(p.route&&!p.blocked&&lane.visible){
        let t=.5+.21*sin(time*.39+i);
        const vessel=lane.children[0];vessel.scale.setScalar(.85);
        vessel.position.set(1.12*sin(t*PI),.001,2.65+3.25*t);
        vessel.rotation.y=Math.atan(1.08*cos(t*PI))+PI*(.5+.5*Math.tanh(-9*cos(time*.39+i)));
        vessel.userData.model.rotation.z=.066*sin(time*2.7+i);
      }
    }
    function lightRing(h,i,r){
      h.visible=i>=0&&i<=6;if(!h.visible)return;
      h.position.copy(origin(i));h.position.y=seaLevel+.041;
      h.scale.setScalar(r-.17*tide);
    }
    lightRing(active,curr.active,2.62+.034*sin(time*1.9));
    lightRing(selected,curr.selected,curr.selected===6?3.09:2.78);
    sailing.forEach((v,i)=>{
      const far=i>3;
      const t=far?(time*.044+i*TAU/3+.61):((i*2+(i>2?1:0))+.5)*PI/3+.022*sin(time*.61+i);
      const r=far?11.61+.22*sin(3*t):6.94+1.66*sin(time*.32+i*2.16);
      v.position.set(sin(t)*r,seaLevel,cos(t)*r);
      v.rotation.y=far?t+PI/2:t+PI*(.5+.5*Math.tanh(-8*cos(time*.32+i*2.16)));
      v.scale.setScalar(far?.91:.77);
      v.userData.model.rotation.z=.058*sin(time*2.1+i);
      v.userData.model.position.y=.017*sin(i*3+time*2.2);
      v.userData.wake.material.opacity=(.7+.19*sin(time*3.2+i))*(1-night*.36);
    });
    particles.mesh.visible=haze<.4&&night<.52;
    if(particles.mesh.visible)particles.tick(time);
    rain.lines.visible=curr.weather==='rain';if(rain.lines.visible)rain.tick(time);
  }
  function resize(){
    const nw=canvas.clientWidth,nh=canvas.clientHeight;
    if(nw>0&&nh>0&&(nw!==w||nh!==h)){
      w=nw;h=nh;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2,Math.max(1,1740/Math.max(w,h))));
      renderer.setSize(w,h,false);changed=true;schedule();
    }
  }
  const watcher=new ResizeObserver(resize);watcher.observe(canvas);resize();
  function dirty(){changed=true;schedule()}
  function zoom(factor,x,y,aim=-1){
    const next=clamp(goalScale*factor,.76,3.25);
    if(next<=1){focusId=-1;explicit=false}
    else if(focusId<0&&next>goalScale&&Number.isFinite(x)){
      const box=canvas.getBoundingClientRect();
      focusId=aim>=0?aim:nearestPort(centres,x-box.left,y-box.top,3*pixelUnit,2.8*pixelUnit*sin(tilt));
      explicit=false;
    }
    goalScale=next;
    const amount=framing(goalScale,explicit);
    goalCenter.copy(focusId<0?new V():origin(focusId)).multiplyScalar(amount);
    goalCenter.y=camY+(focusId<0?0:.25*amount);
    dirty();
  }
  function rotate(rad){goalAngle+=rad;dirty()}
  function reset(){
    goalAngle+=Math.atan2(sin(base-goalAngle),cos(base-goalAngle));
    goalScale=1;goalTilt=.724;goalCenter.set(0,camY,0);focusId=-1;explicit=false;dirty();
  }
  function focus(index){
    if(!Number.isInteger(index)||index<0||index>6){reset();return}
    goalCenter.copy(origin(index));goalCenter.y=.78;
    goalScale=clamp(2.18*Math.max(1,h/w),1.84,3.25);focusId=index;explicit=true;dirty();
  }
  const cast=new T.Raycaster(),ground=new T.Plane(new V(0,1,0),-.53),point=new V();
  function pick(x,y){
    if(!curr||!w||!h)return;
    const box=canvas.getBoundingClientRect();
    cast.setFromCamera(new T.Vector2((x-box.left)/box.width*2-1,1-(y-box.top)/box.height*2),camera);
    const hits=cast.intersectObjects([
      ...land,...closed.filter(Boolean),...routes.filter(r=>r.visible),
      ...links.filter((_,i)=>!curr.high&&curr.ports[i].bridge)
    ],true);
    if(hits.length){
      let obj=hits[0].object;while(obj.parent&&obj.parent!==stage)obj=obj.parent;
      for(const layer of [land,closed,links,routes]){
        const index=layer.indexOf(obj);
        if(index>=0){onPick(index);return}
      }
    }
    cast.ray.intersectPlane(ground,point);point.y=0;
    for(let i=0;i<7;i++)if(origin(i).distanceTo(point)<(i===6?2.97:2.57)){onPick(i);return}
    if(focusId>=0||goalScale>1.01)reset();else onPick(-1);
  }
  const binds=[];
  function bind(name,cb,opts){canvas.addEventListener(name,cb,opts);binds.push(()=>canvas.removeEventListener(name,cb,opts))}
  const oldTouch=canvas.style.touchAction;canvas.style.touchAction='none';
  bind('pointerdown',e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    const pt=new T.Vector2(e.clientX,e.clientY);
    interactions.set(e.pointerId,{start:pt.clone(),pt,moved:false});
    if(interactions.size>1)interactions.forEach(v=>v.moved=true);
  });
  bind('pointermove',e=>{
    const m=interactions.get(e.pointerId);if(!m)return;
    const now=new T.Vector2(e.clientX,e.clientY);
    if(now.distanceTo(m.start)>5)m.moved=true;
    if(interactions.size===1&&m.moved){
      rotate((m.pt.x-now.x)*.007);
      goalTilt=clamp(goalTilt+(now.y-m.pt.y)*.0036,.49,1.18);
    }else if(interactions.size===2){
      const other=[...interactions.values()].find(a=>a!==m);
      const d=other.pt.distanceTo(m.pt);
      if(d>4)zoom(other.pt.distanceTo(now)/d,(other.pt.x+now.x)/2,(other.pt.y+now.y)/2);
    }
    m.pt=now;
  });
  bind('pointerup',e=>{
    const m=interactions.get(e.pointerId);interactions.delete(e.pointerId);
    if(m&&!m.moved)pick(e.clientX,e.clientY);
  });
  for(const name of ['pointercancel','lostpointercapture'])bind(name,e=>interactions.delete(e.pointerId));
  bind('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;dirty()});
  function dispose(){
    dead=true;cancelAnimationFrame(frame);watcher.disconnect();binds.forEach(f=>f());canvas.style.touchAction=oldTouch;
    U.uAtlas.value.dispose();sun.shadow.dispose();freeTree(stage);renderer.dispose();
  }
  return {update,zoom,rotate,reset,focus,dispose};
}
