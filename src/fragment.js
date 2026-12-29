const cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,7),sphere=new T.IcosahedronGeometry(1,0),cyl=new T.CylinderGeometry(1,1,1,10),materials={}
const emissiveHex={'#ffefaf':0xffa638,'#ffd089':0xff7b22,'#a8eefc':0x3bc2e6}
function group(p,x=0,y=0,z=0){let g=new T.Group();p.add(g);if(p.finish)g.finish=p.finish;g.position.set(x,y,z);return g}
function shape(p,c,x,y,z,w,h,d,geo=cube){
let mat=materials[c]??=new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.82,metalness:.05,emissive:emissiveHex[c]||0,emissiveIntensity:.12})
let m=new T.Mesh(geo,mat);p.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;return m}
const cityMaterial=typeof navigator!=="undefined"&&navigator.maxTouchPoints>0?new T.MeshLambertMaterial({flatShading:true}):new T.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:.786,metalness:.027})
// One plane per opening. The shop display uses the same reflection over real shelves.
const paneGeo=new T.PlaneGeometry(),displayGeo=new T.PlaneGeometry(),roundPane=new T.CircleGeometry(.5,24)
const glazingNight={value:0}
// Shared by home, tower, shop and workshop glazing. The solar glint
// follows the real time of day. Lantern positions come from the same
// height-aware grid as the pavement, not from a painted window texture.
const glassInputs={night:glazingNight,glassSun:{value:new T.Vector3(0,1,0)}}
const paneVertex=`
 varying vec3 panePos,paneNormal;
 void paneFrame(mat4 mv,vec3 at){
  panePos=(mv*vec4(at,1.)).xyz;
  paneNormal=normalize(mv[2].xyz);
 }`
const paneFragment=`
 varying vec3 panePos,paneNormal;
 uniform vec3 glassSun;
 uniform float lampPower;
 uniform sampler2D lampGrid;
 uniform mat4 lampEye;
 uniform vec4 lampBounds;
 vec3 paneBulb(vec3 p,vec3 ray,vec2 xz,vec2 yt){
  vec3 d=vec3(xz.x,yt.x,xz.y)-p;
  float dist=dot(d,d);
  if(dist>7.29)return vec3(0.);
  float q=max(.0,dot(normalize(d),ray));
  float lens=pow(q,392.)*1.174+pow(q,24.)*.186;
  return mix(vec3(1.,.649,.266),vec3(1.,.82,.457),yt.y)*lens*(1.-smoothstep(2.64,7.29,dist))/(.61+dist);
 }
 vec3 paneLight(){
  vec3 incident=isOrthographic?vec3(0.,0.,-1.):normalize(panePos);
  vec3 ray=reflect(incident,normalize(paneNormal));
  float d=max(0.,dot(mat3(viewMatrix)*glassSun,ray));
  vec3 c=vec3(1.,.819,.536)*(pow(d,737.)*1.14+pow(d,34.)*.172)*(1.-night);
  if(lampPower>.001){
   vec3 p=(lampEye*vec4(panePos,1.)).xyz;
   vec2 uv=(p.xz-lampBounds.xy)*lampBounds.z;
   if(all(greaterThan(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)))){
    uv.y*=.5;
    vec4 lights=texture2D(lampGrid,uv);
    vec4 levels=texture2D(lampGrid,uv+vec2(0.,.5));
    vec3 r=normalize(mat3(lampEye)*ray);
    c+=lampPower*(paneBulb(p,r,lights.xy,levels.xy)+paneBulb(p,r,lights.zw,levels.zw));
   }
  }
  return c;
 }`
function glazingMaterial(display){
 return new T.ShaderMaterial({
  transparent:display,depthWrite:!display,uniforms:glassInputs,
  vertexShader:`
   ${paneVertex}
   varying vec2 st;varying float lit;varying vec3 eye;varying float towerFloor,room;
   void main(){
    st=uv;lit=instanceColor.r;
    room=fract(dot(instanceMatrix[3].xyz,vec3(3.73,6.11,5.39)));towerFloor=instanceColor.b-instanceColor.g;
    mat4 mv=modelViewMatrix*instanceMatrix;
    paneFrame(mv,position);
    vec3 toCamera=projectionMatrix[2][3]<-.5?normalize(-(mv*vec4(position,1.)).xyz):vec3(0.,0.,1.);
    eye=vec3(dot(normalize(mv[0].xyz),toCamera),dot(normalize(mv[1].xyz),toCamera),dot(normalize(mv[2].xyz),toCamera));
    gl_Position=projectionMatrix*mv*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 st;varying float lit;varying vec3 eye;varying float towerFloor,room;uniform float night;
   ${paneFragment}
   void main(){
    vec3 v=normalize(eye);
    vec2 q=st-.118*v.xy/(.45+abs(v.z));
    float ratio=1.-abs(v.z);
    float fresnel=.074+.71*pow(ratio,3.);
    float x=1.7*v.x+.32*st.x+.05*room;
    float band=st.y*.43-.16-.41*v.y;
    float upper=.06+.04*sin(x*15.)+.039*cos(x*54.)+.012*sin(104.*x);
    float skyline=smoothstep(upper-.015,upper+.033,band);
    vec3 sky=mix(vec3(.34,.525,.68),vec3(.09,.23,.43),smoothstep(.06,.46,band));
    vec3 reflection=mix(vec3(.016,.049,.066)+.035*(.5+.5*sin(62.*x)),sky,skyline);
    float shadeLine=.94-room*.59;
    float curtain=1.-smoothstep(.037,.171,min(q.x,1.-q.x)-.045*room);
    float slats=smoothstep(shadeLine-.019,shadeLine+.014,st.y);
    float pleat=.5+.5*sin(q.x*79.);
    float rib=1.-.22*slats*(.5+.5*sin(113.*st.y))*(1.-smoothstep(.009,.034,fwidth(st.y)));
    vec3 behind=mix(vec3(.021,.052,.062),vec3(.146,.151,.145),slats)*rib;
    behind=mix(behind,vec3(.173,.149,.116)*(.58+.42*pleat),curtain*(1.-.47*slats));
    vec3 c=mix(behind,reflection,.42+.53*fresnel);
    float shine=.18+.54*fresnel+.15*skyline;
    c+=vec3(.04,.073,.093)*fresnel;
    if(towerFloor>.002){
     float elevation=towerFloor+.105*st.y;
     float skyBand=smoothstep(-.1,1.1,elevation+.09*eye.y);
     float diagonal=st.x*.63-elevation+.18*eye.x;
     c=mix(vec3(.014,.042,.064),vec3(.104,.232,.318),skyBand);
     c+=vec3(.035,.066,.092)*(1.-smoothstep(.02,.19,abs(diagonal+.21)));
    }
    // Two parallax depths give the sill, furniture and rear wall different
    // movement. Distant windows drop the fine details as they go subpixel.
    vec2 par=v.xy/(.43+abs(v.z));
    vec2 back=st-.32*par;
    float state=fract(room*12.786);
    float aa=clamp(fwidth(st.y)+.011,.016,.127);
    // Tinted entry glass stays clear of the simulated pots and shelves.
    float portal=1.-step(-.012,towerFloor);
    float close=(1.-smoothstep(.019,.096,aa))*(1.-portal)*${display?'0.':'1.'};
    float side=1.-smoothstep(.03,.199,min(st.x,1.-st.x)+.043*room);
    float edge=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
    float shade=slats*(1.-.38*curtain);
    float blind=curtain*(.58+.72*pleat);
    vec3 tungsten=mix(vec3(1.,.418,.137),vec3(1.,.746,.452),room);
    if(towerFloor>.002)tungsten=mix(tungsten,vec3(.728,.857,1.),.226+.744*state);
    float recess=.75+.215*smoothstep(.034,.26,min(back.x,1.-back.x))+.067*state;
    float lampX=.239+.514*state;
    float cone=1.-smoothstep(.0,.136,abs(back.x-lampX)-max(0.,.59-back.y)*.473);
    vec3 warm=tungsten*(.37+.65*clamp(back.y,.04,.93))*recess;
    warm*=1.-.365*blind-.213*shade-.18*side;
    warm+=vec3(.246,.122,.042)*cone*(1.-smoothstep(.59,.72,back.y));
    if(close>.004){
     // A shaded pendant, a pot of broad leaves or an uneven row of books.
     vec2 off=back-vec2(lampX,.719);
     float suspension=(1.-smoothstep(.006,.008+aa,abs(off.x)))*step(.02,off.y);
     float pendant=1.-smoothstep(.0,aa,max(abs(off.x)-.087+.51*off.y,abs(off.y)-.055));
     float glow=1.-smoothstep(.01,.234,length(off*vec2(1.,1.39)));
     float edgeLit=1.-smoothstep(.002,.027+aa,abs(off.y+.057));
     float spill=(1.-slats)*close;
     warm*=1.-spill*(.64*suspension+.55*pendant);
     warm+=vec3(1.,.81,.493)*spill*(.381*glow+1.06*edgeLit*pendant);
     float shelf=1.-smoothstep(.126,.142+aa,q.y);
     float shelfX=state>.5?.77:.24;
     vec2 f=vec2(q.x-shelfX,q.y-.131);
     float volume=0.;
     if(room>.468){
      float i=floor(17.*f.x);
      float h=.097+.14*fract(i*2.831+state*5.);
      volume=1.-smoothstep(.0,aa,max(abs(f.x)-.156,f.y-h));
      volume*=.77+.18*smoothstep(.05,.3,fract(17.*f.x));
     }else{
      volume=1.-smoothstep(.0,aa,max(abs(f.x)-.076-.174*f.y,f.y-.098));
      vec2 leaf=vec2(abs(f.x+.033*sin(18.*f.y)),f.y-.205);
      vec2 l=vec2(leaf.x-.071,leaf.y-.7*leaf.x);
      float leaves=length(l*vec2(9.,25.));
      leaves=min(leaves,length((l+vec2(-.019,.089))*vec2(8.,22.)));
      leaves=min(leaves,length((f-vec2(.0,.253))*vec2(28.,7.3)));
      volume=max(volume,1.-smoothstep(.76,1.+18.*aa,leaves));
     }
     warm*=1.-close*.744*max(shelf,volume)*(1.-.626*shade)*(1.-.25*blind);
    }
    warm*=rib*(.196+.878*smoothstep(.092,.236,room));
    // The shop is already furnished in 3D behind this thin, reflective layer.
    ${display?'warm=vec3(.124,.134,.15)+.18*warm;':'warm*=1.-.49*portal;'}
    c=mix(c,.069*c+lit*warm,night);
    c+=paneLight()*(.518+.386*fresnel);
    c*=.59+.41*smoothstep(.01,.14,edge);
    c*=1.-.41*smoothstep(.80,1.,st.y);
    c=mix(vec3(.016,.029,.038)* (1.-night*.74),c,smoothstep(.022,.036,edge));
    gl_FragColor=vec4(c,${display?'.21+.22*shine': '1.'});
    #include <colorspace_fragment>
   }`
 })
}
const windowMat=glazingMaterial(false),displayMat=glazingMaterial(true)
function glazing(p,x,y,z,w,h,yaw=0,lit=false,display=false,round=false){
 const m=shape(p,lit?'#ffffff':'#000000',x,y,z,w,h,1,round?roundPane:display?displayGeo:paneGeo)
 m.rotation.y=yaw
 if(!display&&!round&&typeof Fascia!=='undefined')Fascia.sill(p,x,y,z,w,h,yaw)
}
function batch(root,tile){let sets=new Map();root.updateWorldMatrix(true,true);let inv=root.matrixWorld.clone().invert()
 // Register every rock from its final rendered transform, including
 // small outcrops at tree roots and stones under a rotated parent.
 const district=tile?.root.matrixWorld.clone().invert()
root.traverse(m=>{if(!m.isMesh)return;let key=m.geometry.id+':'+(m.material.emissive?.getHex()?m.material.id:'solid');if(!sets.has(key))sets.set(key,[]);sets.get(key).push(m)})
root.clear();for(let ms of sets.values()){let solid=!ms[0].material.emissive?.getHex(),m=new T.InstancedMesh(ms[0].geometry,ms[0].geometry.userData.cityEffect||(ms[0].geometry.userData.crag?stoneFinish:ms[0].geometry.userData.species?gardenMat:ms[0].geometry.userData.bole?(handheld?mobileLeaves:woodMat):(ms[0].geometry===paneGeo||ms[0].geometry===roundPane)?windowMat:ms[0].geometry===shopSpill?shopSpillMat:ms[0].geometry===greenhousePane?greenhouseMat:ms[0].geometry===displayGeo?displayMat:ms[0].geometry.attributes.color?foliageMat:solid?cityMaterial:ms[0].material),ms.length),matrix=new T.Matrix4()
ms.forEach((v,i)=>{
 m.setMatrixAt(i,matrix.multiplyMatrices(inv,v.matrixWorld))
 if(district&&v.geometry.userData.crag){
  const list=v.userData.bankStone?tile.parkObstacles:tile.gardenStones
  list.push(Botany.rockFoot(matrix.multiplyMatrices(district,v.matrixWorld)))
 }
 if(!solid)return
 m.setColorAt(i,v.userData.coldPane?new T.Color(0):v.material.color)
 if((v.geometry===cube||v.geometry.userData.facade)&&v.parent?.finish){
  const a=v.scale
  Finishes.surface(m,i,v.parent.finish,v.material.color,a.x,a.y,a.z,v.position.y,Math.abs(v.rotation.x)+Math.abs(v.rotation.z)>.12)
 }
});m.castShadow=m.receiveShadow=!m.geometry.userData.cityEffect&&m.geometry!==paneGeo&&m.geometry!==roundPane&&m.geometry!==displayGeo&&m.geometry!==greenhousePane&&m.geometry!==shopSpill;root.add(m)}}
function clear(g){g.traverse(o=>{if(o.isInstancedMesh)o.dispose()});g.clear()}
const grass='#7ac58a',cream='#ffe7bb',roof='#eb664d',blue='#427ba0',glass='#315472',lamp='#ffefaf',lamp2='#ffd089',lampCool='#a8eefc',walk='#d4c8b9',road='#53637a',treegreen='#358166'
// Folded leaves and overlapping whorls share a single tinted mesh per species.
const foliageMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
function crownMesh(pine){
 const big={pos:[],rgb:[]},far={pos:[],rgb:[]},fold={pos:[],rgb:[]},seam={pos:[],rgb:[]}
 const small=typeof navigator!=='undefined'&&navigator.maxTouchPoints>0
 // The tip and edge stay attached as each folded half-leaf flattens
 // into one triangle. The two finer faces collapse onto that edge.
 function half(root,edge,mid,lip,tip,k,l,m){
  const tint=(t,p,q)=>t.rgb.push(q*(.78+.21*p[1]),q,q*(1.04-.33*p[1]))
  function tri(t,a,b,c,i,j=i,h=i){
   t.pos.push(...a,...b,...c)
   tint(t,a,i);tint(t,b,j);tint(t,c,h)
  }
  tri(big,root,edge,mid,k)
  tri(fold,mid,edge,lip,l)
  tri(fold,mid,lip,tip,m)
  tri(far,root,edge,tip,k,l,m)
  tri(seam,tip,edge,tip,l)
  tri(seam,tip,tip,tip,m)
 }
 if(!pine){
  const count=small?38:68
  for(let i=0;i<count;i++){
   const f=(i+.5)/count,a=i*2.39996+.15*Math.sin(i*17),c=Math.cos(a),s=Math.sin(a)
   const h=f*1.72-.8,d=Math.sqrt(1-h*h),scale=.87+.085*Math.cos(a*3+f*4)+.065*Math.sin(i*19)
   const w=(small?.38:.283)*(.98+.19*Math.sin(i*42)),k=(.39+.95*f)*(.94+.18*Math.sin(i*13))
   const p=(r,y,l)=>[r*c-l*s,y,r*s+l*c]
   const root=p(.37*d,h-.25,0),tip=p(d*scale+.085,h+.045*Math.sin(i),0)
   const mid=p(d*scale*.79,h+.17,0)
   for(const sign of [-1,1]){
    const edge=p(d*scale*.61,h-.066,w*sign),lip=p(d*scale*.88,h-.036,w*.68*sign)
    half(root,edge,mid,lip,tip,k*.67,k,k*1.16)
   }
  }
 }else for(let layer=0;layer<6;layer++){
  const t=layer/5,n=(small?8:12)-Math.floor(4*t),rad=1-.72*t-.118*t*t,y=.168+t*.726
  for(let i=0;i<n;i++){
   const a=6.283185*i/n+layer*2.4,s=Math.sin(a),c=Math.cos(a)
   const f=.5+.5*Math.sin(i*37+layer*21),w=rad*(3.91+.407*f)/n
   const r=rad*(.669+.47*f),tilt=.055*Math.sin(3*i+2.14*layer)
   const point=(d,h,l)=>[d*c-l*s+.047*t,y+h+tilt*d,d*s+l*c-.025*t]
   const root=point(0,.22,.01),tip=point(r,-.095+.118*t-.041*f,0)
   const crest=point(.581*r,.041+.036*f,0),k=(.45+.86*t)*(.81+.37*f)
   for(const sign of [-1,1]){
    const edge=point(.56*r,-.036+.023*sign,w*sign),lip=point((.761+.063*sign)*r,-.071+.073*t,w*sign*.485)
    half(root,edge,crest,lip,tip,k*.79,k,k*1.13)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(big.pos.concat(fold.pos),3))
 geo.setAttribute('color',new T.Float32BufferAttribute(big.rgb.concat(fold.rgb),3))
 geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere()
 const bands=[['position','pos'],['color','rgb']].map(([attr,k])=>{
  const v=geo.attributes[attr]
  return {v,near:v.array.slice(),far:new Float32Array(far[k].concat(seam[k]))}
 })
 const full=geo.attributes.position.count,reduced=far.pos.length/3
 let weight=1
 geo.setDetail=t=>{
  if(weight===t)return
  weight=t
  for(const {v,near,far} of bands){
   const a=v.array
   if(t===0||t===1)a.set(t===1?near:far)
   else for(let i=0;i<a.length;i++)a[i]=far[i]+(near[i]-far[i])*t
   v.needsUpdate=true
  }
  geo.setDrawRange(0,t===0?reduced:full)
 }
 return geo
}
const oakLeaves=crownMesh(false),firLeaves=crownMesh(true)
function leafyCrown(g,x,y,z,r,phase,base,light){
 const tint=new T.Color(base).lerp(new T.Color(light),.45)
 shape(g,'#416933',x,y-.09*r,z,r*.72,r*.78,r*.72,sphere)
 shape(g,'#'+tint.getHexString(),x,y,z,r,r,r,oakLeaves).rotation.y=phase
 for(let i=0;i<3;i++){
  const a=phase+i*2.094
  shape(g,i===2?light:base,x+.43*r*Math.cos(a),y+(.16+.18*i)*r,z+.43*r*Math.sin(a),.59*r,.56*r,.59*r,oakLeaves).rotation.y=a
 }
}
function fir(g,x,z,h,phase){
 shape(g,'#745239',x,0,z,h,h,h,Botany.bole).rotation.y=phase
 const width=h*(.375+.054*Math.sin(phase*3))
 shape(g,phase<3?'#619345':'#48876a',x,h*.14,z,width,h,width*.937,firLeaves).rotation.y=phase
}

function tree(g,x,z,r=1){
 if(g.safeTree&&!g.safeTree(g,x,z,r))return
  if(g.snow)return SnowWorld.tree(g,x,z,r,stoneHash(Math.floor(x*99),Math.floor(z*117),Math.floor(g.position.x*99))*6.28)
 const p=group(g,x,0,z),phase=Math.abs(13*x+31*z+17*g.position.x+7*g.position.z)%6.28
 p.scale.set(r,r*(.96+.235*Math.sin(phase)),r)
 if(rand()<.36)fir(p,0,0,1,phase)
 else{
  const c=Math.floor(rand()*4),light=rand()<.09?'#c3ab4a':['#9bbf48','#80b952','#b2ca58','#71b366'][c]
  const birch=phase<1.6,poplar=phase>4.7
  shape(p,birch?'#e5d6bb':'#765039',0,0,0,1,1,1,Botany.bole).rotation.y=phase
  if(birch)for(let j=0;j<4;j++)shape(p,'#584636',.016*Math.cos(j*2.4),.112+j*.059,.018*Math.sin(j*2.4),.014,.006,.013,sphere).rotation.y=-2.4*j
  if(poplar)p.scale.set(r*.67,r*1.31,r*.67)
  leafyCrown(p,0,.66,0,.36,phase,['#5c923c','#48854b','#7da13a','#38774a'][c],light)
 }
 if(r>.65){
  shape(p,'#53813e',.13,.061,-.09,.139,.11,.14,sphere)
  if(phase<2)shape(p,'#908e78',-.12,.008,.07,.06,.043,.054,flint)
 }
}

const parkDisc=new T.CylinderGeometry(1,1,1,32)
// Local +Z faces the street. Leave the centre of the terrace open for arrivals.
function streetCafe(p,l,i,v=i%3,region=0){
 const b=(...args)=>shape(p,...args),tone=(i+region*7)%3
 const [base,accent,shade,sign]=[
 ['#107973','#ef5140','#10444a','SORA'],
 ['#984433','#ffb04d','#482c35','BEAN'],
 ['#32618a','#68c8ab','#183348','DELI']][v]
 const paint=[base,['#196259','#873e30','#20537a'][v],['#226366','#744839','#395567'][v]][tone]
 const trim=[accent,['#e56336','#ec8649','#79cfca'][v],['#cf3832','#e7a650','#60b9ad'][v]][tone]
 const plaster=['#f1dfc3','#eed5b2','#ffe7cc'][tone],iron='#243747',oak='#af6841',pane='#294354'
 const h=[0,.82,1.41,1.62,1.96][l],top=h+.68
 Finishes.define(p,plaster,paint,trim)
 p.trimPlan={top:h}
 b('#9d8a76',0,.02,.766,.632,.075,.408)
 b(plaster,0,h/2,-.13,1.54,h,1.32)
 b(shade,0,.36,.546,1.48,.64,.065)
 for(let s of [-1,1]){
  b(oak,s*.69,.36,.59,.084,.65,.11)
  glazing(p,s*.427,.33,.644,.415,.42,0,true,true)
  for(let j=0;j<3;j++)b(iron,s*(.235+j*.19),.33,.653,.013,.44,.012)
  b(iron,s*.425,.375,.653,.4,.013,.012)
  b(paint,s*.42,.122,.646,.45,.12,.05)
  glazing(p,s*.774,.39,-.12,1.02,.37,s*Math.PI/2,s<0)
  for(let j=0;j<5;j++)b(oak,s*.781,.395,-.62+j*.25,.015,.41,.019)
  b(iron,s*.78,.665,-.15,.18,.07,1.32)
  b(lamp,s*.66,.48,.708,.05,.09,.05,cyl)
  b(iron,s*.66,.54,.708,.065,.024,.065,cyl)
  // Terrace furniture and seats share one layout in frontage.js.
 }
 b(iron,0,.307,.599,.38,.531,.064)
 for(let j=-5;j<=5;j++)b(v===1&&j%2?plaster:trim,j*.139,.627,.695,.139,.053,.302).rotation.x=.22
 b(shade,0,.75,.56,1.65,.09,.16)
 b(lamp,0,.715,.645,1.4,.016,.018)
 if(l>=2){
 // Two-storey display with backlit shelves and coloured ceramics.
 b(pane,-.176,(h+.8)/2,.532,1.075,h-.8,.012)
 glazing(p,-.176,(h+.8)/2,.611,1.055,h-.8,0,false,true)
 for(let j=0;j<3;j++){
  const y=.85+j*(h-.88)/3
  b(oak,-.175,y,.573,1.02,.018,.064)
  b(lamp,-.175,y-.017,.585,.97,.014,.018)
  for(let k=0;k<7;k++)b([trim,paint,plaster,lamp2][(j+k)%4],-.59+k*.138,y+.06,.573,.035,.082+(k%3)*.014,.028,cyl)
 }
 for(let j=0;j<4;j++)b(plaster,-.7+j*.35,(h+.79)/2,.616,.016,h-.76,.012)
 b(paint,.565,(h+.78)/2,.555,.355,h-.78,.08)
 for(let j=0;j<5;j++)b(shade,.43+j*.068,(h+.78)/2,.616,.022,h-.81,.03)
 for(const side of [-1,1]){
  b(shade,.771*side,(h+.78)/2,-.11,.004,h-.84,.96)
  for(let j=0;j<4;j++){
   const z=-.47+j*.24
   glazing(p,side*.777,(h+.78)/2,z,.214,h-.93,side*Math.PI/2,j===2)
   b(paint,side*.783,(h+.78)/2,z-.112,.013,h-.79,.018)
  }
  b(trim,side*.81,.801,-.11,.126,.056,1.04)
  for(let j=0;j<5;j++)b(j%2?'#527337':'#899d46',side*.852,.881,-.51+j*.14,.063,.082,.095,sphere)
  b(iron,side*.65,.61,-.835,.027,1.16,.03)
 }
 }
 b(plaster,0,h,-.115,1.67,.086,1.48)
 if(l<4){
  b(paint,0,h+.067,-.115,1.69,.067,1.49)
  b(shade,0,h+.109,-.115,1.57,.022,1.37)
  if(l===1){
   if(v===1){
    for(let side of [-1,1])b('#a94d31',0,h+.204,-.12+side*.35,1.708,.064,.761).rotation.x=side*.256
   }else if(v===0){
    for(let j=-4;j<=4;j++)b(oak,j*.175,h+.153,-.126,.049,.058,1.37)
   }else for(let j=-1;j<=1;j++)b('#436588',j*.415,h+.185,-.23,.384,.052,.819).rotation.x=.094
  }else if(l===2){
   b(plaster,-.437,h+.205,-.423,.49,.167,.383)
   for(let j=-2;j<=2;j++)b(iron,-.437,h+.298,-.423+j*.058,.366,.019,.027)
   for(let j=-1;j<=1;j++)b(paint,j*.478,h+.18,.41,.444,.126,.194)
   for(let j=-5;j<=5;j++)b(j%2?'#568154':'#739346',j*.127,h+.257,.41,.092,.087,.098,sphere)
  }else{
   for(let s of [-1,1]){
    b(iron,s*.761,h+.298,-.12,.027,.032,1.34)
    for(let z of [-.77,-.12,.53])b(iron,s*.761,h+.208,z,.026,.218,.026)
    b(iron,0,h+.29,-.12+s*.65,1.5,.026,.026)
    b(oak,s*.38,h+.202,-.102,.031,.185,.031,cyl)
    b(plaster,s*.38,h+.305,-.102,.176,.038,.176,cyl)
    for(let z of [-.39,.192])b(trim,s*.38,h+.192,z,.194,.149,.145)
    b(iron,s*.38,h+.432,-.102,.016,.28,.016,cyl)
    b(s<0?trim:paint,s*.38,h+.608,-.102,.314,.151,.314,cone)
   }
  }
 }else{
 if(v===1){
  for(let j=0;j<2;j++)b('#874438',-.14,h+.32,-.19+(j?1:-1)*.3,1.24,.076,.795).rotation.x=j?.64:-.64
  b(shade,-.14,h+.565,-.19,1.31,.07,.095)
  for(let j=0;j<5;j++)b(oak,-.69+j*.275,h+.18,.4,.043,.42,.043)
  b(oak,-.14,h+.16,.4,1.18,.05,.052)
 }else if(v===2){
  b(plaster,-.14,h+.29,-.19,1.14,.56,1.04)
  for(let j=0;j<3;j++){
   b(paint,-.5+j*.36,h+.304,.334,.155,.012,.155,cyl).rotation.x=Math.PI/2
   glazing(p,-.5+j*.36,h+.304,.343,.26,.26,0,j!==1,false,true)
  }
  b(paint,-.14,h+.606,-.19,1.29,.082,1.16)
  for(let j=0;j<2;j++)b('#30476a',-.42+j*.56,h+.68,-.39,.53,.046,.53).rotation.x=.13
 }else{
 b(shade,-.14,h+.33,-.19,1.19,.64,1.08)
 glazing(p,-.14,h+.34,.356,.45,.45,0,true,false,true)
 for(let j=0;j<16;j++){
  const x=-.7+j*.075,dy=x+.14
  const cut=v===0?Math.sqrt(Math.max(0,.051-dy*dy)):v===1?.17:Math.abs(dy)<.33?.205:0
  for(let s of [-1,1])b(paint,x,h+.34+s*(.31+cut)/2,.388,.042,.31-cut,.086)
 }
 for(let s of [-1,1]){
  glazing(p,-.14+s*.60,h+.32,-.19,.77,.41,s*Math.PI/2)
  for(let j=0;j<6;j++)b(paint,-.14+s*.627,h+.33,-.6+j*.16,.05,.64,.048)
 }
 b(plaster,-.14,top,-.19,1.29,.08,1.18)
 b(iron,-.14,top+.05,-.19,1.14,.032,1.04)
 }
 }
 if(l===4){
 for(const s of [-1,1])b(iron,-.14+s*.36,top+.155,.16,.035,.25,.04)
 b(trim,-.14,top+.247,.16,1.08,.34,.154)
 const glyph={R:'65655',I:'72227',S:'74617',O:'75557',B:'65656',E:'74647',A:'25755',N:'57775',D:'65556',L:'44447'}
 for(let j=0;j<4;j++)for(let r=0;r<5;r++)for(let k=0;k<3;k++)
  if(glyph[sign[j]][r]&(4>>k))b(lamp,-.14+(j-1.5)*.232+(k-1)*.058,top+.25+(2-r)*.05,.245,.059,.051,.017)
 }
 // Rear entrance, pipework and condensers.
 for(let j=0;j<3;j++){
  b(iron,.10+j*.173,.239,-.856,.147,.232,.085)
  b('#96a6ab',.10+j*.173,.258,-.907,.123,.17,.023)
  b(lampCool,.10+j*.173,.29,-.924,.067,.025,.012)
 }
 b(paint,-.39,.33,-.81,.475,.59,.05)
 b(lamp,-.39,.68,-.85,.42,.035,.077)
 if(l>=2)for(let x of [.1,.46]){
  b(iron,x,.63,-.818,.027,1.18,.028)
  b('#d9d5bc',x,1.06,-.87,.316,.31,.15)
  b(iron,x,1.06,-.952,.117,.015,.117,cyl).rotation.x=Math.PI/2
  b('#859494',x,1.06,-.97,.053,.018,.053,cyl).rotation.x=Math.PI/2
 }
 if(l===4){
 if(!v)for(let j=0;j<7;j++)b(paint,-.66+j*.174,h+.33,-.75,.083,.59,.05)
 b(oak,.62,h+.28,.04,.038,.51,.038,cyl)
 b(shade,.62,h+.107,.04,.31,.14,.34)
 const colors=[['#ec7394','#ffacc4','#b74673'],['#da7633','#ffb33e','#b24127'],['#6ea342','#a8c94e','#387759']][v]
 for(let j=0;j<27;j++){
  let t=j*2.4,r=.192*Math.sqrt(j/27)
  b(colors[j%3],.62+r*Math.sin(t),h+.68-r+.04*Math.sin(j),.04+r*Math.cos(t),.119,.109,.123,sphere)
 }
 }
 // A clear centre aisle leads to the door between the two seating bays.
 for(let s of [-1,1]){
  b(oak,s*.826,.137,.739,.194,.175,.356)
  for(let j=0;j<5;j++){
   const z=.62+j*.059
   b(j%2?'#366938':'#769c3e',s*.824,.257,z,.097,.081,.069,sphere)
   b(j%2?trim:plaster,s*.84,.323,z,.038,.038,.038,sphere)
  }
  if(l>=2){
  b(shade,s*.72,.94,.724,.036,.36,.043)
  b(shade,s*.72,1.09,.68,.047,.048,.256)
  b(v===0?trim:paint,s*.72,.914,.794,.178,.337,.066)
  }
  b(iron,s*.55,.774,.747,.018,.095,.022)
  b(v===0?lamp2:lamp,s*.55,.707,.747,.049,.055,.049,sphere)
 }
 // Keep the upper storey legible at district zoom.
 // The illuminated fascia is shared with the street lettering atlas.
 if(l===4){
 b(iron,-.14,top+.419,.16,1.13,.035,.19)
 for(let sign of [-1,1])b(iron,-.14+sign*.49,top+.16,-.033,.025,.471,.036).rotation.x=.79
 if(v===0){
  for(let j=0;j<20;j++){
   const a=j*Math.PI/10
   b(j%5?paint:lamp,-.14+.225*Math.sin(a),h+.34+.225*Math.cos(a),.45,.078,.025,.029).rotation.z=-a
  }
  for(const sign of [-1,1]){
   b(iron,sign*.844,.63,.438,.14,.026,.142)
   b(lamp2,sign*.844,.53,.438,.067,.159,.067,cyl)
  }
 }else if(v===1){
  b(oak,-.14,h+.22,.41,1.19,.05,.04)
  for(let j=0;j<7;j++){
   b('#456c37',-.62+j*.16,h+.261,.415,.1,.075,.092,sphere)
   b(j%2?plaster:trim,-.62+j*.16,h+.321,.455,.05,.046,.038,sphere)
  }
  b(shade,.25,h+.47,-.46,.132,.62,.151)
  b(plaster,.25,h+.79,-.46,.19,.044,.205)
 }else{
  for(const side of [-1,1]){
   b(paint,-.14+side*.58,h+.316,-.19,.055,.36,.76)
   for(let j=0;j<3;j++)glazing(p,-.14+side*.612,h+.316,-.42+j*.23,.163,.256,side*Math.PI/2,j===1)
  }
  b(lampCool,-.14,h+.57,.365,1.15,.027,.04)
 }
 }
 // Small service court behind the shop.
 for(let j=0;j<2;j++){
  b(j?oak:paint,-.72,.12+j*.146,-.84,.21,.134,.195)
  b(iron,-.72,.129+j*.146,-.945,.108,.035,.013)
 }
 return l===4?top+.43:h+[0,.34,.36,.69][l]
}
// Match the two pitches of the gambrel without stepped boxes piercing the roof.
const barnEnd=new T.Shape()
barnEnd.moveTo(-.54,-.03)
for(const [x,y] of [[.54,-.03],[.54,.03],[.364,.287],[0,.453],[-.364,.287],[-.54,.03]])barnEnd.lineTo(x,y)
barnEnd.closePath()
const barnLoft=new T.ExtrudeGeometry(barnEnd,{depth:.835,bevelEnabled:false})
const greenhousePane=new T.PlaneGeometry()
const greenhouseMat=new T.MeshStandardMaterial({color:0xa0e8ed,roughness:.19,transparent:true,opacity:.31,depthWrite:false,side:T.DoubleSide})
greenhouseMat.forceSinglePass=true
// A small working yard, a clear central aisle and four stages of investment.
// Shared geometry keeps a planted row to one instance per crop type.
const farmMeshes=new Map()
function cropMesh(kind){
 if(farmMeshes.has(kind))return farmMeshes.get(kind)
 const pos=[],colors=[]
 function tri(a,b,c,col){
  pos.push(...a,...b,...c)
  const tint=new T.Color(col)
  for(let j=0;j<3;j++)colors.push(tint.r,tint.g,tint.b)
 }
 function leaf(x,y,z,angle,len,rise,w,c){
  const dx=Math.cos(angle),dz=Math.sin(angle)
  const point=(r,h,k)=>[x+dx*r-dz*k,y+h,z+dz*r+dx*k]
  const base=[x,y,z],tip=point(len,rise,0),fold=point(len*.52,rise*.59+.01,0)
  for(const side of [-1,1]){
   const edge=point(len*.57,rise*.46,w*side)
   tri(base,fold,edge,c);tri(edge,fold,tip,c)
  }
 }
 const wheat=kind==='gold',lav=kind==='lilac'
 if(wheat||lav){
  for(let j=0;j<(wheat?11:8);j++){
   const a=j*2.4,r=.018+.056*(j%5)/4,x=r*Math.cos(a),z=r*Math.sin(a)
   const h=(wheat?.242:.203)+.066*Math.sin(j*13.6)
   const u=x*1.35,v=z*1.35
   const c=wheat?['#ffde71','#e7a633','#fcc952'][j%3]:['#ad78d4','#8453b8','#d79ce7'][j%3]
   tri([x-.004,0,z],[x+.004,0,z],[u,h,v],wheat?'#d29a28':'#659234')
   leaf(x,0,z,a,.046,h*.66,.017,wheat?'#e9b532':'#668b38')
   for(let k=0;k<3;k++){
    const d=a+k*2.094,s=.012*Math.cos(d),t=.012*Math.sin(d)
    const p=[u+s,h,v+t],q=[u-t,h,v+s]
    tri([u,h-.059,v],p,q,c);tri(p,q,[u+x*.16,h+.072,v+z*.16],c)
   }
  }
 }else{
  const palette=kind==='lettuce'?['#41762c','#739f2c','#9ac83f','#ccda60']:kind==='sage'?['#28624a','#38835d','#76af75','#b7d89a']:['#3f7025','#5a8d2d','#88b338','#abc948']
  for(let j=0;j<13;j++)leaf(0,0,0,j*2.4,.119-j*.006,.064+j*.008,.056-j*.002,palette[Math.floor(j/3.3)])
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals();farmMeshes.set(kind,geo);return geo
}
const siloDome=new T.SphereGeometry(1,16,6,0,Math.PI*2,0,Math.PI/2)
const siloBody=new T.CylinderGeometry(1,1,1,16)
siloBody.userData.support=true
const cottageGable=new T.Shape()
cottageGable.moveTo(-.421,0);cottageGable.lineTo(0,.278);cottageGable.lineTo(.421,0);cottageGable.closePath()
const stoneGable=new T.ExtrudeGeometry(cottageGable,{depth:1,bevelEnabled:false})
// Outside beds follow the farm's own cadastral boundary. One shared mesh per strip length.
const fieldSections=new Map()
function fieldSection(kind,count){
 const key=kind+':'+count
 if(fieldSections.has(key))return fieldSections.get(key)
 const pos=[],colors=[]
 const soil=new T.Color('#845433'),edge=new T.Color('#603d24')
 const palette=[
 ['#bd8028','#edac36','#ffcf55','#ffe58d'],
 ['#315d27','#4e852b','#84ab39','#aed459'],
 ['#225642','#40834a','#79ae51','#accf7b'],
 ['#396248','#769250','#8153ae','#c599e7'],
 ['#24592a','#3d7c31','#6ba635','#94c549']
 ][kind].map(c=>new T.Color(c))
 function tri(a,b,c,t){
  pos.push(...a,...b,...c)
  for(let i=0;i<3;i++)colors.push(t.r,t.g,t.b)
 }
 const half=count*.1
 let seed=count*131+kind*277+13
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 // Vary the shoulder and the height of the earth. Round both ends into the turf.
 let last
 const clod=new T.Color('#a66f42'),shadow=new T.Color('#513a29')
 for(let j=0;j<=count+2;j++){
  const end=Math.min(j,count+2-j)
  const z=end===0?(j?half:-half):end===1?(j===1?-half+.037:half-.037):(j-1)*.2-half
  const w=(.125+rnd()*.013)*(end===0?.32:end===1?.84:1)
  const h=end===0?.005:.034+rnd()*.012
  const line=[[-w,-.012,z],[-w*.64,h*.78,z],[0,h,z],[w*.69,h*.75,z],[w,-.012,z]]
  if(last)for(let k=0;k<4;k++){
   const dark=k===0||k===3
   tri(last[k],line[k],line[k+1],dark?edge:soil)
   tri(last[k],line[k+1],last[k+1],dark?shadow:rnd()<.22?clod:soil)
  }
  last=line
 }
 function leaf(x,y,z,a,r,h,w,t){
  const u=Math.sin(a),v=Math.cos(a)
  const p=(d,k,f)=>[x+u*d+v*f,y+k,z+v*d-u*f]
  const root=[x,y,z],tip=p(r,h,0),spine=p(r*.58,h*.74+.016,0)
  for(const s of [-1,1]){
   const edge=p(r*.55,h*.57,w*s)
   tri(root,edge,spine,palette[0]);tri(spine,edge,tip,t)
  }
 }
 function bud(x,y,z,r,h,t,light){
  const a=[x-r,y,z],b=[x,y,z-r],c=[x+r,y,z],d=[x,y,z+r]
  const top=[x+.006,y+h,z],bottom=[x,y-h,z]
  tri(a,b,top,t);tri(b,c,top,light);tri(c,d,top,t);tri(d,a,top,light)
  tri(a,b,bottom,t);tri(b,c,bottom,t);tri(c,d,bottom,t);tri(d,a,bottom,t)
 }
 const ripe=new T.Color('#e8431e'),sun=new T.Color('#ff9e2b')
 for(let i=0;i<count;i++){
  const z=i*.2+.1-half,phase=rnd()*6.28,x0=(rnd()-.5)*.033
  const scale=.81+.19*rnd()
  if(!handheld){
   const x=(i%2?1:-1)*(.088+.018*rnd())
   tri([x-.022,.028,z],[x+.018,.028,z+.023],[x,.057,z+.015],clod)
  }
  if(kind===0||kind===3){
   const grain=kind===0,n=handheld?5:grain?12:9
   for(let j=0;j<n;j++){
    const a=phase+j*2.4,r=.076*Math.sqrt((j+.5)/n)
    const x=x0+r*Math.cos(a),zz=z+r*.87*Math.sin(a)
    const h=(grain?.235:.171)*scale+.075*rnd()
    const u=x*.98+.016*Math.sin(i*.8)+.01, v=zz+.013*Math.cos(a)
    const base=[x,.028,zz],neck=[u,h-.044,v]
    tri([x-.0032,.031,zz],[x+.0032,.031,zz],neck,palette[0])
    tri(base,[x,.035,zz+.007],neck,palette[1])
    const sign=x>0?-1:1
    tri(base,[x+sign*.039,h*.41,zz-.021],[x+sign*.066,h*.68,zz],palette[1])
    tri(base,[x+.019,h*.36,zz+.028],[x+.031,h*.76,zz+.024],palette[0])
    const layers=handheld?3:5
    // Keep a fine tapered ear instead of a boulder on each stalk. Only
    // the closest crop model needs the thin awns at the tip of the ear.
    for(let k=0;k<layers;k++){
     const t=k/layers,angle=a+k*2.4,dx=Math.cos(angle),dz=Math.sin(angle)
     const r=(grain?.011:.016)*(1-.53*t),y=h-.045+.095*t
     const left=[u-r*dz,y+.016,v+r*dx],right=[u+r*dz,y+.016,v-r*dx],tip=[u+r*dx,y+.036,v+r*dz]
     tri([u,y-.006,v],left,tip,palette[2]);tri([u,y-.006,v],tip,right,palette[3])
     if(!handheld&&k>=2)tri(left,right,[u+2*r*dx,y+(grain?.068:.042),v+2*r*dz],palette[3])
    }
   }
  }else{
   const tomato=kind===4,base=tomato?.109:.04
   if(tomato)tri([x0-.017,.03,z],[x0+.018,.03,z],[x0,.283,z],edge)
   for(let j=0;j<(handheld?6:11);j++){
    const a=phase+j*2.4
    leaf(x0,base,z,a,(.12-.005*j)*scale,(.043+.011*j)*scale,.048-j*.001,palette[1+Math.floor(j/4)])
   }
   if(tomato){
    for(let k=0;k<3;k++)bud(x0+.064*Math.sin(phase+k*2.1),.134+k*.036,z+.051*Math.cos(phase+k*2.1),.037,.037,ripe,sun)
   }else bud(x0,.141*scale,z,.054,.056,palette[2],palette[3])
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals();fieldSections.set(key,g);return g
}
function plantFarmRows(p,style){
 const plot=p.fieldPlot
 if(!plot)return
 for(const {x,z,n,y,tilt,col} of plot){
  const kind=style===0?0:style===1?([1,2,4][Math.floor(col/2)%3]):(col%4<2?3:2)
  const m=shape(p,'#ffffff',x,y,z,1,1,1,fieldSection(kind,n))
  m.rotation.x=tilt
  if((col+Math.round(z*5))%2)m.rotation.y=pi
  const rise=p.scale.y*StreetUnits.metres
  m.scale.y*=Math.min(1,(kind===0?3.04:kind===3?1.87:2.81)/rise)*(.91+.09*Math.abs(Math.sin(x*6.8+z)))
 }
 if(p.snow)SnowWorld.shelter(p,plot)
}
function farmstead(p,l,i,v,region){
 plantFarmRows(p,v)
 p.trimPlan={style:v,top:[0,.52,.65,.76,.84][l]}
 const barn=v===0?group(p):null
 if(barn){
  barn.scale.set(1.065,.745,1)
  barn.position.set(.057,.016,0)
 }
 let parent=p
 const b=(...a)=>shape(parent,...a),fine=!handheld&&p.scale.x>.56
 const cream='#fff1d1',wood='#a56939',rail='#ce965c',iron='#293e45',leaf='#579337'
 const tone=(region+i)%3,red=['#ba4231','#a02f26','#c74d2e'][tone]
 const slate=['#374353','#344b46','#40465a'][tone],tile=['#cc5b31','#ae4429','#cb6835'][tone]
 const wall=[red,['#ffe9bf','#f8d7a0','#f1dbc3'][tone],'#34665a'][v]
 Finishes.define(p,wall,slate,null,red)
 const ball=(c,x,y,z,r,h=r)=>b(c,x,y,z,r,h,r,sphere)
 const post=(c,x,y,z,r,h)=>b(c,x,y,z,r,h,r,cyl)
 const windowAt=(x,y,z,w,h)=>{
  b(cream,x,y,z,w+.04,h+.04,.032)
  glazing(parent,x,y,z+.018,w,h,0,true)
  b(wood,x,y,z+.022,.013,h,.014)
  b(wood,x,y,z+.022,w,.014,.014)
 }
 const flower=(x,z,h,c)=>{
  post(leaf,x,.056+h/2,z,.01,h)
  ball('#e9af26',x,h+.063,z,.045)
  for(let j=0;j<5;j++)ball(c,x+.043*Math.sin(j*tau/5),h+.06+.043*Math.cos(j*tau/5),z,.028)
  ball('#754231',x,h+.064,z+.024,.029)
 }
 const roof=(x,y,z,w,d,angle,color)=>{
  for(const side of [-1,1])b(color,x+side*w/4,y+w/4*Math.tan(angle),z,w/2/Math.cos(angle)+.024,.049,d).rotation.z=-side*angle
  b(color,x,y+w/2*Math.tan(angle),z,.064,.056,d+.02)
 }
 b('#af966b',-.26,.021,-.409,1.144,.083,.874)
 for(let j=0;j<5;j++)b(j%2?'#dbc59c':'#cbb28e',0,.063,.22+j*.162,.261,.026,.15).rotation.y=.045*Math.sin(i+j)
 const x=-.264,z=-.46,H=[0,.52,.65,.76,.84][l]
 if(v===0){
  parent=barn
  // Real vestibule behind the two operating doors. Keep the jambs
  // in the static batch and the door leaves in the moving one.
  b(red,x,H/2+.06,z-.105,1.08,H,.624)
  for(const s of [-1,1])b(red,x+s*.384,.06+H/2,-.148,.312,H,.21)
  const e=H+.06
  for(const s of [-1,1]){
   b(cream,x+s*.521,e/2+.03,-.028,.045,H,.048)
   b(slate,x+s*.49,e+.146,z,.395,.055,.99).rotation.z=-s*.97
   b(slate,x+s*.19,e+.382,z,.433,.056,1.00).rotation.z=-s*.43
   for(const [dx,dy,len,a] of [[.49,.146,.395,.97],[.19,.382,.433,.43]])
    b(cream,x+s*dx,e+dy,.041,len,.037,.031).rotation.z=-s*a
   windowAt(x+s*.39,e*.57,-.024,.135,.162)
   if(fine)for(let j=0;j<5;j++)b('#912f24',x+s*.543,e*.5+.03,z-.33+j*.166,.018,H,.017)
  }
  b(red,x,e,z-.4175,1,1,1,barnLoft)
  const doorH=.394+l*.062
  b('#382926',x,.066+doorH/2,-.245,.482,doorH,.019)
  b(cream,x,.074+doorH,.003,.558,.057,.051)
  for(const s of [-1,1])b(cream,x+s*.244,.066+doorH/2,-.022,.059,doorH,.107)
  b('#826855',x,.061,-.051,.49,.023,.347)
  if(l>1){
   for(const side of [-1,1])b(cream,x+side*.092,e+.599,z,.021,.12,.189)
   for(const a of [-1,1])b(slate,x+a*.043,e+.592,z+.087,.031,.07,.017)
  }
  b(slate,x,e+.466,z,.08,.047,1.01)
  if(l>=2){

   b(cream,x,e+.543,z,.18,.164,.165);roof(x,e+.625,z,.25,.236,.54,slate)
  }
  // Painted plank siding, sliding door tracks and metal roof seams.
  const batten=['#d45339','#b73b26','#db6347'][tone]
  for(const s of [-1,1]){
   b(cream,x+s*.532,H/2+.06,-.848,.04,H,.04)
   b(cream,x+s*.548,.109,z,.024,.065,.83)
   if(s>0||l<3)for(const zz of [-.648,-.289]){
    b(cream,x+s*.551,.401,zz,.029,.219,.207)
    glazing(p,x+s*.568,.401,zz,.17,.18,s*pi/2,true)
    b(cream,x+s*.571,.401,zz,.009,.184,.017)
   }
   if(fine){
    for(let j=0;j<7;j++)b('#ad3423',x+s*(.032+j*.071),(e+.068+doorH)*.5,-.039,.014,H-doorH,.014)
    for(let j=0;j<5;j++)b(batten,x+s*(.29+j*.049),.27,-.038,.016,.41,.017)
    for(let j=0;j<6;j++)b(batten,x+s*(.29+j*.042),e-.031,-.038,.014,.211,.021)
    for(let j=0;j<6;j++){
     const zz=-.844+j*.155
     b('#506072',x+s*.515,e+.162,zz,.397,.019,.018).rotation.z=-s*.97
     b('#506072',x+s*.201,e+.407,zz,.427,.018,.019).rotation.z=-s*.43
    }
   }

   b(iron,x+s*.146,doorH+.077,.036,.035,.052,.022)
  }
  b(iron,x,doorH+.104,.03,.636,.019,.027)
  if(l>=2){
   b(cream,x,e+.155,.002,.256,.216,.052)
   b('#9d2f21',x,e+.155,.033,.212,.175,.024)
   for(const s of [-1,1])b(cream,x,e+.155,.051,.019,.253,.013).rotation.z=s*.905
   b(iron,x,e+.289,.056,.347,.025,.085)
  }
  if(l>=3){
   // Stacked split logs under a little awning.
   b(wood,-.704,.097,.075,.326,.067,.182)
   for(let j=0;j<6;j++){
    const xx=-.805+j%3*.098,yy=.181+Math.floor(j/3)*.093
    b('#794729',xx,yy,.072,.05,.166,.05,cyl).rotation.x=pi/2
    b('#e5b26a',xx,yy,.159,.039,.011,.039,cyl).rotation.x=pi/2
   }
   b(slate,-.706,.387,.073,.362,.048,.274).rotation.x=.208
   for(const dx of [-.855,-.548])b(wood,dx,.221,.145,.026,.31,.026)
   // Shallow side canopy and stacked firewood under the eave.
   b(wood,-.884,.445,-.453,.187,.035,.709).rotation.z=.29
   for(const dz of [-.732,-.19])b(wood,-.936,.241,dz,.03,.391,.034)
   if(fine)for(let j=0;j<12;j++){
    const zz=-.644+j%4*.119,yy=.134+Math.floor(j/4)*.107
    b('#633c25',-.877,yy,zz,.054,.121,.054,cyl).rotation.z=pi/2
    b('#e5ad64',-.941,yy,zz,.043,.009,.043,cyl).rotation.z=pi/2
   }
  }
  const silo=.52+.163*l
  b('#b7b8ae',.595,silo/2+.06,-.55,.232,silo,.232,siloBody)
  for(let j=0;j<=l+2;j++)post('#828e8e',.595,.063+j*silo/(l+2),-.55,.242,.019)
  b(red,.595,silo+.072,-.55,.253,.203,.253,siloDome)
  post(iron,.595,silo+.28,-.55,.038,.034)
  if(fine)for(let j=0;j<11;j++)post('#cdd0bc',.595,.098+j*silo/11,-.55,.235,.016)
  post(red,.595,silo+.072,-.55,.25,.044)
  if(l>=3){
   for(const dx of [.49,.597])b(iron,dx,silo*.535,-.304,.013,silo,.013)
   for(let j=0;j<9;j++)b(iron,.543,.134+j*.108,-.303,.11,.013,.012)
  }
  parent=p
  for(let j=0;j<Math.min(3,l);j++){
   const xx=.417+j%2*.242,yy=.15+Math.floor(j/2)*.17
   b('#edb542',xx,yy,-.104,.23,.166,.21)
   for(const s of [-1,1])b('#bd8230',xx+s*.059,yy,-.104,.016,.17,.216)
  }
 }else if(v===1){
  // Set the house obliquely behind the herb garden; keep the footpath on the gate axis.
  const e=[0,.68,1.007,1.11,1.17][l],cx=-.055
  const house=group(p,0,0,-.44)
  house.rotation.y=.127
  const m=(...args)=>shape(house,...args)
  const timber='#754628',stone='#d2b18a',sage='#436751'
  const door=-.184
  m(wall,cx,(e+.065)/2,-.125,.989,e-.065,.544)
  for(const sign of [-1,1]){
   const width=.4945-.13+sign*(cx-door),pad=door+sign*(.13+width*.5)
   m(wall,pad,(e+.065)/2,.272,width,e-.065,.25)
   m(stone,pad,.116,.278,width+.019,.11,.264)
  }
  m(wall,door,.289+e*.5,.272,.265,e-.578,.25)
  m('#36281f',door,.332,.151,.264,.509,.014)
  m('#b59c7a',door,.08,.32,.271,.039,.361)
  m(wall,cx+.494,e-.016,0,1,1,.988,stoneGable).rotation.y=-pi/2
  for(const side of [-1,1]){
   m(timber,cx,e-.019,side*.418,1.105,.061,.077)
   m(tile,cx,e+.15,side*.24,1.132,.065,.57).rotation.x=side*.556
   if(fine)for(let j=0;j<15;j++)m(j%3?'#d57240':'#e68b51',cx-.526+j*.075,e+.177,side*.249,.021,.57,.023,cyl).rotation.x=side*(.556-pi/2)
  }
  m('#a94426',cx,e+.324,0,.044,1.175,.044,cyl).rotation.z=pi/2
  // Sloping side kitchen and its own recessed door.
  m(wall,-.73,.312,.062,.353,.506,.677)
  m(stone,-.734,.108,.062,.366,.09,.685)
  m(timber,-.742,.6,.062,.445,.129,.697)
  m(tile,-.738,.683,.062,.486,.077,.805).rotation.z=.365
  if(fine)for(let j=0;j<11;j++)m('#e17b45',-.748,.715,-.31+j*.074,.019,.481,.022,cyl).rotation.z=.365-pi/2
  m(timber,-.734,.28,.411,.213,.425,.031)
  glazing(house,-.735,.36,.43,.142,.168,0,true)
  m(iron,-.783,.222,.434,.027,.038,.014)
  glazing(house,-.909,.352,.035,.29,.221,-pi/2,true)
  m('#c0a282',-.364,e+.31,-.153,.133,.49,.135)
  m(cream,-.364,e+.551,-.153,.185,.062,.186)
  for(const dx of [-.04,.04])m('#93482a',-.364+dx,e+.616,-.15,.03,.079,.03,cyl)
  for(let j of [-1,1])m(stone,door+j*.146,.282,.411,.049,.44,.064)
  m(stone,door,.538,.412,.273,.092,.062)
  m(timber,door,.49,.454,.127,.033,.127,cyl).rotation.x=pi/2
  for(let j=0;j<9;j++){
   const a=j*pi/8
   m(j%2?cream:stone,door+.16*Math.cos(a),.485+.16*Math.sin(a),.444,.061,.063,.071).rotation.z=a
  }
  // The arched upper light stays fixed above the hinged door.
  for(const xx of [-.412,.042]){
   m(iron,xx,.499,.452,.084,.158,.069)
   m(lamp,xx,.494,.472,.057,.11,.064)
  }
  const casement=(xx,y)=>{
   m(cream,xx,y,.409,.244,.272,.04)
   glazing(house,xx,y,.432,.197,.232,0,true)
   m(timber,xx,y,.442,.016,.237,.017)
   m(timber,xx,y,.442,.201,.016,.017)
   for(const s of [-1,1]){
    m(sage,xx+s*.153,y,.435,.083,.262,.033)
    if(fine)for(const dy of [-.078,.078])m('#67835f',xx+s*.153,y+dy,.456,.081,.019,.012)
   }
   m(wood,xx,y-.154,.475,.267,.064,.111)
   for(let j=-2;j<=2;j++){
    m(leaf,xx+j*.049,y-.108,.5,.046,.053,.05,sphere)
    m(j%2?'#f77991':'#ffd390',xx+j*.048,y-.084,.54,.032,.032,.028,sphere)
   }
  }
  if(l>=2)for(const xx of [-.308,.174])casement(xx,e-.186)
  if(l<3)casement(.236,.392)
  for(let s of [-1,1])glazing(house,cx+s*.497,e-.204,-.008,.243,.234,s*pi/2,true)
  if(fine)for(let j=0;j<12;j++){
   if(l>1||j<8)m(j%2?stone:'#f0ce9e',j%2?-.522:.412,.205+Math.floor(j/2)*.123,.405,.082,.055,.024)
   if(l>1)m(stone,-.555,.718+j%3*.073,-.29+Math.floor(j/3)*.148,.023,.056,.111)
  }
  if(l>=2){
   post(timber,.711,.437,-.438,.049,.768)
   for(let j=0;j<11;j++){
    const xx=.706+.121*Math.sin(j*2.4),zz=-.446+.135*Math.cos(j*2.4),y=.836+j*.052
    ball(['#538426','#759d28','#95b839'][j%3],xx,y,zz,.153)
    if(j%2===0)ball('#ed4f22',xx-.061,y-.066,zz+.12,.052)
   }
  }
  if(l>=3){
   for(const xx of [.125,.741])b(timber,xx,.374,.17,.046,.637,.048)
   for(let j=0;j<7;j++)b(wood,.093+j*.115,.698,-.013,.043,.053,.488)
   b(timber,.441,.65,.17,.758,.069,.059)
   for(let j=0;j<12;j++){
    ball(j%2?leaf:'#87a63e',.113+j*.054,.732,.116*Math.sin(j)+.054,.102,.065)
    if(j%3===1)ball('#633f70',.113+j*.054,.601,.191,.041,.068)
   }
   b(wood,.442,.304,.043,.516,.049,.224)
   for(const xx of [.238,.648])b(timber,xx,.178,.041,.049,.24,.165)
   for(let j=0;j<6;j++)ball(j%2?'#e65324':'#eca738',.29+.06*j,.369,.056,.044)
  }
  if(l===4){
   m(wall,cx,e+.186,.307,.251,.201,.236)
   glazing(house,cx,e+.188,.43,.151,.136,0,true)
   for(const s of [-1,1])m(tile,cx+s*.077,e+.315,.304,.193,.044,.284).rotation.z=-s*.44
  }
 }else{
  const e=H+.06,teal='#275c52'
  for(const s of [-1,1]){
   b('#ffffff',x+s*.281,e+.175,z,.664,.89,1,greenhousePane).rotation.set(-pi/2,0,-s*.56,'ZXY')
   b('#ffffff',x+s*.556,e/2+.042,z,.86,e-.081,1,greenhousePane).rotation.y=s*pi/2
   if(s<0)b('#ffffff',x,e/2+.042,z-.431,1.12,e-.081,1,greenhousePane)
   b('#ffffff',x+s*.352,e/2+.042,z+.431,.416,e-.081,1,greenhousePane)
  }
  b(teal,x,.072,z,1.15,.035,.866)
  for(const s of [-1,1])b(teal,x+s*.36,.106,z,.43,.102,.866)
  b('#263c35',x,.298,-.364,.285,.43,.025)
  b('#e9ffff',x,e-.044,-.029,.29,.086,1,greenhousePane)
  for(const s of [-1,1]){
   b(cream,x+s*.309,.234,z,.335,.153,.784)
   for(let j=0;j<5;j++)ball(j%2?leaf:'#9abc47',x+s*.31,.344,z-.309+j*.149,.103)
   b(teal,x+s*.562,e,z,.038,.054,.938)
   for(let j=0;j<3;j++)b(teal,x+s*.562,e/2+.046,-.889+j*.435,.036,e-.05,.039)
   for(let j=0;j<4;j++)b(teal,x+s*.281,e+.177,-.909+j*.307,.682,.036,.039).rotation.z=-s*.56
   b(teal,x+s*.166,e/2+.044,-.007,.03,e-.05,.03)
   b(teal,x+s*.361,e*.67,-.017,.428,.024,.03)
  }
  b(teal,x,e+.36,z,.052,.048,1.01)
  b(teal,x,e,-.019,1.167,.038,.039)
  if(l>=2)for(const side of [-1,1]){
   b(teal,x+side*.31,e-.081,z,.055,.036,.738)
   b(lamp2,x+side*.31,e-.104,z,.047,.015,.701)
   b(teal,x+side*.31,.251,-.023,.43,.035,.036)
  }
  b(iron,x,e+.198,-.16,.015,.28,.015)
  post(lamp,x,e+.052,-.16,.047,.087)
  if(l>=2){
   b('#f4ebd7',.622,.35,-.527,.512,.59,.65)
   roof(.622,.642,-.527,.6,.739,.38,iron)
   windowAt(.632,.414,-.189,.179,.188)
  }
  post('#43796e',.622,.249,-.061,.138,.367);post(iron,.622,.441,-.061,.15,.034)
  if(l>=3)for(let j=0;j<4;j++)b('#25496d',.782,.746,-.79+j*.17,.275,.024,.16).rotation.z=-.38
  // Front door, vent, ridge and the shelves behind the glass.
  for(const s of [-1,1]){
   b(cream,x+s*.279,.206,-.007,.171,.043,.039)
   b(teal,x+s*.528,e+.05,-.024,.041,.186,.041).rotation.z=-s*.561
   b(teal,x+s*.563,e*.55,z,.028,.029,.891)
   b(teal,x+s*.271,e+.211,z,.028,.025,.974)
   if(l>1)b(wood,x+s*.331,.481,z,.286,.035,.735)
   if(l>1)for(let j=0;j<4;j++){
    const zz=-.725+.179*j
    post('#b46139',x+s*.333,.545,zz,.065,.105)
    b('#ffffff',x+s*.333,.58,zz,.54,.63,.54,cropMesh('sage'))
   }
   b(teal,x+s*.151,e*.44,.014,.029,e*.863,.038)
  }
  b(teal,x,e+.187,-.012,.024,.353,.025)
  b(teal,x,e+.142,-.012,.658,.024,.024)
  b(iron,x,e+.382,z,.085,.032,1.014)
  for(const side of [-1,1]){
   b(teal,x+side*.565,.274,z,.032,.035,.876)
   b(teal,x+side*.565,e-.134,z,.032,.035,.876)
   b(wood,x+side*.299,.161,-.008,.252,.053,.037)
   if(fine)for(let j=0;j<3;j++){
    const zz=-.737+j*.289
    b('#c48046',x+side*.291,.177,zz,.151,.088,.186)
    b('#ffffff',x+side*.291,.221,zz,.93,1.18,.85,cropMesh('lettuce'))
   }
  }
  if(l===4){
   for(const dz of [-.679,-.35]){
    b(iron,x-.44,e-.108,dz,.01,.267,.012)
    post('#b96631',x-.44,e-.253,dz,.081,.106)
    b('#ffffff',x-.44,e-.206,dz,.84,.82,.82,cropMesh('vine'))
   }
  }
  if(l>=2){
   b(wood,.62,.624,-.185,.593,.057,.064)
   for(let j=0;j<7;j++)b('#ddcaa5',.88,.35,-.81+j*.094,.023,.566,.017)
   b(iron,.858,.628,-.351,.045,.046,.534)
   b(iron,.858,.412,-.105,.039,.468,.044)
   b(iron,.749,.217,-.105,.245,.038,.039)
  }
  for(let k=0;k<3;k++)post('#2e514e',.622,.12+.126*k,-.061,.145,.023)
  if(l>=3)for(let j=0;j<5;j++)b('#96b3c0',.782,.76,-.871+j*.17,.277,.013,.015).rotation.z=-.38
 }

 // Beds leave the centre path clear at every level.
 for(const s of [-1,1]){
  b('#785137',s*.523,.078,.55,.706,.068,.706)
  for(const a of [-1,1])b(wood,s*.524,.103,.55+a*.343,.724,.064,.028)
  if(p.snow)SnowWorld.protect(p,s)
  for(let j=0;j<3;j++){
   const xx=s*(.293+j*.226)
   for(let k=0;k<4;k++){
    const zz=.289+k*.172,dx=xx+.012*Math.sin(k*11+j*3)
    const kind=v===0?'gold':v===2&&j===2?'lilac':j===0?'sage':j===1?'lettuce':'vine'
    const height=(.86+.104*Math.cos(k*7+j*3)+l*.009)*Math.min(1,(kind==='lilac'?1.96:kind==='gold'?2.82:3.31)/(p.scale.y*StreetUnits.metres))
    if(fine||k%2===0){
     const m=b('#ffffff',dx,.108,zz+(fine?0:.071),.96,height,fine?.89:1.48,cropMesh(kind))
     m.rotation.y=fine?Math.sin(j+k*4)*.51:0
    }
    if(v===1&&j===2){
     b(wood,xx,.219,zz,.015,.236,.015)
     b('#ffffff',dx,.198,zz,.66,.561,.671,cropMesh('vine'))
     for(let r=0;r<3;r++)ball(r?'#ef4922':'#ff9021',xx+.036*Math.sin(r*2.4),.224+r*.021,zz+.036*Math.cos(r*2.4),.011)
    }
   }
  }
  for(let j=0;j<4;j++){
   const xx=s*(.184+j*.248)
   b(wood,xx,.154,.93,.045,.22,.044)
   b('#e7b776',xx,.265,.93,.053,.016,.054)
  }
  for(let y of [.115,.211])b(rail,s*.553,y,.926,.78,.037,.039)
  if(l>1){
   for(let j=0;j<4;j++)b(wood,s*.935,.151,.68-j*.248,.046,.214,.043)
   for(let y of [.12,.21])b(rail,s*.934,y,.43,.035,.041,1.034)
  }
  if(!p.snow&&(fine||l>=3)){
   const sunflower=v===0
   flower(s*.873,.178,sunflower?.423+s*.053:.248,sunflower?'#ffcf28':s>0?'#f99794':'#fff7dc')
   if(sunflower)flower(s*.817,.236,.372,'#ffc31a')
   for(let j=0;j<3;j++){
    const xx=s*(.27+j*.23)
    b('#ffffff',xx,.058,.922,.62,.52,.59,cropMesh('sage'))
    for(let a=-1;a<=1;a++)ball(j===1?'#ffd548':'#fff4d6',xx+a*.029,.153+.027*Math.cos(a*2),.956,.021)
   }
  }
 }
 if(l>=2&&v!==1){
  if(barn)parent=barn
  const y=v===0?.592+l*.063:H+.076
  b(iron,x,y,.058,.026,.031,.204)
  post(lamp2,x,y-.073,.139,.05,.103)
  b(iron,x,y-.023,.139,.09,.063,.09,cone)
  post(iron,x,y-.125,.139,.055,.015)
  parent=p
 }
 if(fine){
  for(let side of [-1,1])for(let j=0;j<6;j++){
   const xx=side*(.779+.114*Math.sin(j*3.2)),zz=.007+j*.036
   ball(j%2?'#739832':'#54792e',xx,.122,zz,.077)
   ball(j%2?'#ffeaaa':v===0?'#fcc335':'#f78788',xx,.195,zz,.031)
  }
 }
 if(l>=3){
  const xx=v===1?.497:-.548
  for(let k=0;k<3;k++)b(wood,xx+k*.058,.195,-.895,.047,.287,.062).rotation.z=.139
  post('#96734c',.816,.169,-.026,.082,.216)
  post('#543d32',.816,.277,-.026,.072,.013)
 }
 if(l===4){
  if(v!==1)for(let j=0;j<2;j++){
   const xx=v===0?.387+j*.204:-.762+j*.202
   b(wood,xx,.145,.044,.192,.145,.161)
   for(let dy of [.1,.177])b(rail,xx,dy,.128,.194,.028,.014)
   for(let k=0;k<3;k++)ball(j?'#df5c34':'#edac2c',xx+(k-1)*.052,.234,.055,.041)
  }
  if(!v){
   parent=barn
   b(iron,x,H+.918,z,.018,.492,.019)
   ball(iron,x,H+1.058,z,.082,.045)
   ball(iron,x+.071,H+1.115,z,.041)
   b(iron,x,H+.977,z,.308,.019,.022)
  }else if(v===2){
   for(let j=0;j<4;j++)b('#335877',x+.294,H+.29,-.768+j*.21,.5,.026,.197).rotation.z=-.56
  }
 }
 return v===0?.016+.745*(H+(l===4?1.17:l>1?.78:.54)):v===1?[0,1.22,1.53,1.69,1.81][l]:H+.48
}
// Regional grocery stores use the existing market lot and its four economic levels.
const shopSpill=new T.PlaneGeometry()
const shopSpillMat=new T.ShaderMaterial({
 uniforms:{night:glazingNight},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying vec2 q;
 void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float night;varying vec2 q;
 void main(){
 float strength=night*(1.-smoothstep(.03,.56,abs(q.x-.5)))*smoothstep(.0,.92,q.y);
 gl_FragColor=vec4(1.,.62,.24,.41*strength);
 }`
})
const shopTyre=new T.TorusGeometry(1,.115,4,14)
const clinicRoof=new T.ConeGeometry(1,1,4)
// All dimensions in local plot units. +Z is the pedestrian entrance.
function siteKit(p,i,v,region){
 const b=(...a)=>shape(p,...a),fine=!handheld&&p.scale.x>.44
 const ink='#233441',warm='#fff1cf',wood='#a55c30',teal='#008678',snow='#f8f5e9',gold='#efab32'
 const post=(c,x,y,z,r,h)=>b(c,x,y,z,r,h,r,cyl)
 const orb=(c,x,y,z,r,h=r,d=r)=>b(c,x,y,z,r,h,d,sphere)
 const pane=(x,y,z,w,h,angle=0,on=true,clear=false)=>glazing(p,x,y,z,w,h,angle,on,clear)
 const variant=(i+region)%3
 function path(x,z,w,d){
  b('#c1b39d',x,.024,z,w,.079,d)
  if(fine)for(let j=1;j<d/.227;j++)b('#b6a893',x,.064,z-d/2+j*.227,w,.002,.007)
 }
 function hedge(x,z,w,flowers=true){
  const count=Math.ceil(w/.106)
  b('#657a38',x,.096,z,w,.081,.117)
  for(let j=0;j<count;j++){
   const u=x+w*((j+.5)/count-.5)
   orb(j%2?'#7f9c35':'#528338',u,.151,z,.071,.068)
   if(flowers&&(fine||j%2===0))orb(['#f392ac','#efe5be','#ffd24b'][v],u,.196,z+.032,.031)
  }
 }
 function tree(x,z,h=1,type=v){
  post('#643f2c',x,.052+.244*h,z,.029*h,.49*h).userData.supportKind='tree'
  if(type===2){
   b('#568850',x,.164*h,z,h*.209,h*.598,h*.222,firLeaves).rotation.y=x*11+z*37
  }else{
   b(type?'#8aaa3d':'#ec83aa',x,.531*h,z,h*.236,h*.255,h*.219,oakLeaves).rotation.y=x*7
   for(let j=0;j<(fine?13:6);j++){
    const t=j*2.4,r=h*(.116-j*.005)
    orb((type===0?['#c94570','#eb7199','#ffa7ba']:['#658732','#89a83a','#b1bf46'])[j%3],x+r*Math.sin(t),.067+h*(.407+.016*j),z+r*Math.cos(t),h*.106,h*.127)
   }
  }
 }
 function light(x,z){
  post(ink,x,.266,z,.013,.422).userData.supportKind='lamp';post(lamp,x,.491,z,.032,.09);post(ink,x,.545,z,.045,.021)
  b('#ffffff',x,.07,z,.321,.39,1,shopSpill).rotation.x=-pi/2
 }
 function lobby(x,z,w,h){
  b(ink,x,.068+h/2,z-.041,w,h,.082)
  b(lamp2,x,.071+h*.49,z+.003,w*.91,h*.86,.014)
  b(wood,x,.154,z+.04,w*.62,.151,.069)
  b(warm,x,.24,z+.041,w*.65,.022,.074)
  // The transom and reception are static. The leaves sit on the outer
  // track and open for real arrivals (StreetLife.sliding).
  for(let side of [-1,1])b(ink,x+side*w*.496,.064+h*.5,z+.098,.021,h,.029)
  b('#ffffff',x,.074,z+.281,w*1.51,.51,1,shopSpill).rotation.x=-pi/2
 }
 return {b,fine,ink,warm,wood,teal,snow,gold,post,orb,pane,variant,path,hedge,tree,light,lobby}
}
const hotelStages=[
 ['Гостевой дом','Дом с садом','Рёкан с галереей','Рёкан с чайным павильоном'],
 ['Пансион','Городская гостиница','Отель с балконами','Бутик-отель'],
 ['Гостевая вилла','Вилла с террасой','Апарт-отель','Курортный отель']
]
const hotelRoof=t=>new T.CylinderGeometry(t*Math.SQRT1_2,Math.SQRT1_2,1,4).rotateY(Math.PI/4)
const ryokanRoof=hotelRoof(.51),mansard=hotelRoof(.78),parasol=hotelRoof(.1)
// Shared swept eaves. The four ridges rise gently at the corners.
const sweptEaves=(()=>{
 const g=new T.BufferGeometry(),verts=[]
 for(let side=0;side<4;side++){
  const c=Math.cos(side*Math.PI/2),s=Math.sin(side*Math.PI/2)
  function pt(i,j,lip=0){
   const t=j/5,u=i/8-1,x=u*(.5-(side%2?.416:.235)*t),z=.5-(side%2?.235:.416)*t
   return [x*c+z*s,-.5+t**1.8+.32*u**6*(1-t)+lip,z*c-x*s]
  }
  for(let i=0;i<16;i++){
   for(let j=0;j<5;j++){
    const a=pt(i,j),b=pt(i+1,j),c=pt(i,j+1),d=pt(i+1,j+1)
    verts.push(...a,...b,...c,...b,...d,...c)
   }
   const a=pt(i,0),b=pt(i+1,0),l=pt(i,0,-.144),r=pt(i+1,0,-.144)
   verts.push(...a,...l,...b,...b,...l,...r)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals()
 return g
})()
function hotel(p,l,i,v,region){
 const {b,fine,ink,warm,wood,snow,gold,post,orb,pane,variant,path,hedge,tree,lobby}=siteKit(p,i,v,region)
 const east=v===0,city=v===1,sea=v===2
 const wall=east?'#bc7840':city?['#efd4ad','#f5dcc7','#eac49c'][variant]:snow
 const trim=east?'#603320':city?'#f9e8d0':'#f9f6ee'
 const tile=east?['#146052','#1b6860','#265851'][variant]:'#39445b',red='#aa2531',aqua='#429eb4'
 Finishes.define(p,wall,tile)
 const floors=city?l:Math.min(3,l),dy=city?.49:.567
 const top=.07+dy*floors,front=.39
 p.trimPlan={floors,unit:dy,top}
 path(0,.66,1.12,.607)
 hedge(.735,.835,.35)
 const flower=(x,y,z)=>{
  b('#81402e',x,y,z,.258,.06,.082)
  b('#44743a',x,y+.044,z,.25,.063,.096)
  for(let j=-1;j<=1;j++)orb(j?'#ea4763':'#ffa78c',x+j*.081,y+.084,z+.016,.046)
 }
 // Bougainvillea trained over the terrace corner and down the end wall.
 function vine(x,y,z,count){
  for(let k=0;k<count;k++){
   const u=x+.038*Math.sin(k*2.1),h=y-.069*k,t=z+.024*Math.cos(k)
   orb(k%2?'#55822d':'#345e33',u,h,t,.079,.083,.065)
   if(fine||k%2===0)orb(k%3?'#de2874':'#ff739d',u+.019,h+.012,t+.046,.059,.048,.058)
  }
 }
 if(!sea)tree(-.735,.666,city?.79:1.13,city?2:0)
 else{
  post('#955d39',-.77,.548,.65,.043,1)
  for(let j=0;j<8;j++){
   const a=j*pi/4
   b(j%2?'#51872b':'#79a633',-.77+.152*Math.sin(a),1.064,.65+.152*Math.cos(a),.111,.054,.361).rotation.set(j%2?.33:-.33,a,0,'YXZ')
  }
 }
 if(l>1)hedge(-.67,.886,.43)
 for(let n=0;n<floors;n++){
  const y=.07+n*dy,z=front-(sea?n*.194:0),w=east?1.48-n*.125:1.58
  b(wall,0,y+dy/2,(z-.79)/2,w,dy,z+.79)
  b(trim,0,y+.033,(z-.79)/2,w+.05,.066,z+.85)
  for(const s of [-1,1]){
   for(let k=0;k<2;k++){
    const u=-.545+k*.42
    if(u>z-.125)continue
    pane(s*(w/2+.004),y+.26,u,.256,.286,s*pi/2,(i+k+n+s)%3!==0)
    b(trim,s*(w/2+.014),y+.103,u,.057,.03,.29)
   }
   if(!sea)b(trim,s*(w/2-.029),y+dy*.5,z+.008,.064,dy,.059)
  }
  for(const j of [-1,0,1]){
   const x=j*(w*.314)
   // Project the side bays while the central entry stays recessed.
   const relief=j?(city?.154:east?.071:.093):0
   const face=z+relief
   if(j){
    b(wall,x,y+dy*.5,z+relief*.5,.346+(city?.062:.058),dy-.006,relief+.002)
    if(city){
     b(trim,x,y+.023,face-.052,.454,.05,.224)
     for(const side of [-1,1])b(trim,x+side*.184,y+.238,face+.012,.033,.401,.044)
    }
   }
   if(!j&&!n)continue
   const ww=east?.33:city?.253:.313
   if(sea){
    const on=(i+n+j)%4!==0
    glazing(p,x,y+.297,face+.016,ww,.316,0,on,false,true)
    pane(x,y+.19,face+.019,ww,.219,0,on)
    b(ink,x,y+.254,face+.026,.015,.349,.015)
    b(warm,x,y+.071,face+.044,ww+.036,.032,.088)
    if(!n)flower(x,y+.107,face+.094)
    continue
   }
   b(east?trim:ink,x,y+.246,face+.009,ww+.036,.358,.026)
   pane(x,y+.248,face+.024,ww,.32,0,(i+n+j)%4!==0)
   b(east?trim:ink,x,y+.248,face+.03,.014,.325,.015)
   if(east&&fine)for(const t of [-1,1])b(trim,x,y+.25+t*.078,face+.033,ww,.013,.018)
   if(city){
    b(trim,x,y+.44,face+.035,.32,.042,.093)
    b(trim,x,y+.075,face+.093,.404,.045,.212)
    if(n){
     for(const side of [-1,1])b(ink,x+side*.157,y+.211,face+.094,.015,.016,.183)
     b(ink,x,y+.211,face+.183,.336,.016,.016)
     for(let k=-2;k<=2;k++)b(ink,x+k*.076,y+.143,face+.183,.012,.129,.012)
     if(l>=3)flower(x,y+.162,face+.149)
    }
   }
  }
  if(east){
   const h=y+dy
   b(trim,0,h-.039,z+.074,w+.061,.047,.154)
   b(tile,0,h+.103,-.153,w+.372,.286,1.632,sweptEaves)
   b(trim,0,h-.063,-.154,w+.26,.058,1.511)
   b(tile,0,h+.235,-.153,w*.55,.036,.296)
   for(const s of [-1,1]){
    b(trim,s*(w*.5-.048),y+.231,z+.154,.054,.468,.061)
    b(wood,s*(w*.5-.048),h-.131,z+.139,.129,.057,.148)
   }
   b('#103c35',0,h-.045,-.2,w+.29,.036,1.565)
   for(const s of [-1,1]){
    b(tile,s*(w/2+.096),h-.034,-.2,.141,.064,1.57).rotation.z=s*.34
    post(lamp2,s*(w/2-.149),h-.231,z+.217,.057,.129)
    for(const t of [-1,1])post(trim,s*(w/2-.149),h-.231+t*.07,z+.217,.041,.018)
   }
   if(n){
    b(trim,0,y+.246,z+.219,w,.031,.04)
    for(let a=-5;a<=5;a++)b(trim,a*w*.096,y+.178,z+.219,.021,.14,.028)
   }
  }
  if(city&&n){
   for(const side of [-1,1]){
    b(trim,side*.851,y+.063,-.133,.173,.061,.864)
    b(ink,side*.93,y+.215,-.133,.016,.019,.854)
    for(let j=-2;j<=2;j++)b(ink,side*.93,y+.142,-.133+j*.21,.016,.142,.016)
   }
  }
  if(sea&&n){
   b(trim,0,y+.024,z+.191,1.717,.077,.401)
   b(aqua,0,y+.145,z+.379,1.67,.02,.023)
   b('#ffffff',0,y+.099,z+.375,1.665,.092,1,greenhousePane)
   for(let j=-2;j<=2;j++)b(snow,j*.412,y+.103,z+.387,.015,.096,.018)
   flower(.57,y+.117,z+.321)
   for(const side of [-1,1]){
    b(aqua,side*.825,y+.145,z+.19,.021,.022,.379)
    b('#ffffff',side*.825,y+.099,z+.19,.372,.092,1,greenhousePane).rotation.y=side*pi/2
    post(snow,side*.77,y-.247,z+.316,.039,.504)
   }
   post(wood,-.525,y+.112,z+.232,.018,.146)
   post(warm,-.525,y+.189,z+.232,.088,.022)
   for(const x of [-.693,-.357]){
    b(wood,x,y+.116,z+.234,.112,.066,.133)
    b('#fdb857',x,y+.158,z+.234,.115,.026,.132)
    b(wood,x,y+.211,z+.174,.114,.118,.024).rotation.x=-.16
   }
   vine(.776,y+.198,z+.382,n===2?7:4)
   b('#bf8755',0,y-.014,z+.391,1.697,.023,.018)
   if(n===floors-1){
    for(const side of [-1,1])post(wood,side*.271,y+.293,z+.317,.016,.477)
    for(let k=-3;k<=3;k++)b(k%2?snow:'#147e95',k*.087,y+.479,z+.187,.087,.026,.38).rotation.x=.235
   }
  }
 }
 lobby(0,front,.399,.366)
 for(const s of [-1,1]){
  post(ink,s*.271,.212,.578,.017,.287)
  post(lamp,s*.271,.33,.578,.041,.123)
  post(ink,s*.271,.4,.578,.053,.022)
 }
 const badge=east?trim:city?red:'#17517a'
 const sz=city?.739:east?.765:.731,sy=city?.408:east?.415:.449
 b(badge,0,sy,sz,.526,.14,.061)
 for(const s of [-1,1])b(gold,0,sy+s*.071,sz+.019,.537,.012,.036)
 if(east){

  b(tile,0,.549,.534,.692,.096,.428,ryokanRoof)
  if(l<4)b(trim,0,top+.271,-.153,.896,.062,.109)
  if(l===4){
   b(wood,0,top+.314,-.153,.831,.243,.646)
   pane(0,top+.318,.174,.704,.162,0,true)
   b(tile,0,top+.581,-.153,1.31,.301,1.14,sweptEaves)
   b(trim,0,top+.739,-.153,.73,.062,.214)
   for(let s of [-1,1])orb(gold,s*.325,top+.776,-.153,.045)
  }
  if(l>=2){
   post('#988673',-.475,.111,.722,.121,.097)
   post('#519eac',-.475,.162,.722,.094,.011)
   post('#a6977b',.674,.197,.657,.046,.284)
   b(lamp,.674,.35,.657,.108,.12,.108)
   b('#5d6259',.674,.448,.657,.219,.092,.219,ryokanRoof)
  }
  return top+(l===4?.822:.303)
 }
 if(city){
  for(let j=-3;j<=3;j++){
   const a=j*.374
   b(red,.308*Math.sin(a),.353+.182*Math.cos(a),.553,.137,.043,.35).rotation.z=-a*.81
  }
  b(tile,0,top+.224,-.118,1.742,.451,1.418,mansard)
  b('#293245',0,top+.451,-.118,1.379,.041,1.121)
  b(trim,0,top-.044,-.114,1.69,.045,1.411)
  b(trim,0,top,-.118,1.797,.065,1.478)
  if(l>1)for(const j of [-1,0,1]){
   b(trim,j*.48,top+.174,.514,.293,.292,.249)
   pane(j*.48,top+.172,.642,.214,.214,0,j!==0)
   b(trim,j*.48,top+.317,.514,.346,.042,.302)
   b('#526078',j*.48,top+.391,.514,.37,.133,.337,ryokanRoof)
  }
  for(const s of [-1,1]){
   b(wall,s*.502,top+.395,-.515,.159,.206,.174)
   b(trim,s*.502,top+.493,-.515,.196,.04,.201)
   post(wood,s*.502,top+.566,-.515,.053,.11)
  }
  if(l>=3){
   b(gold,.542,.126,.74,.26,.03,.147)
   for(const s of [-1,1]){
    post(gold,.542+s*.105,.271,.74,.011,.307)
    orb(ink,.542+s*.098,.094,.74,.033)
   }
   b(gold,.542,.422,.74,.23,.021,.022)
   b('#935535',.54,.21,.74,.169,.159,.097)
  }
  return top+.621
 }
 b(snow,0,.391,.545,.573,.062,.339)
 for(let k=-3;k<=3;k++)b(k%2?snow:'#177c94',k*.099,.469,.595,.099,.025,.336).rotation.x=.27
 vine(.812,.563,.414,6)
 for(let n=0;n<floors;n++){
  const h=.07+n*dy
  b('#c89866',.8,h+.273,-.332,.056,.525,.128)
  for(let k=0;k<3;k++)b('#80522f',.832,h+.273,-.38+.048*k,.023,.501,.015)
  b(snow,.844,h+.098,-.548,.158,.074,.353)
  vine(.869,h+.178,-.543,3)
 }
 const z=front-(floors-1)*.194
 b(snow,0,top+.042,(z-.62)/2,1.683,.089,z+1.032)
 for(const side of [-1,1])b(snow,side*.787,top+.139,(z-.62)/2,.103,.144,z+1.032)
 if(l===4){
  for(const x of [-.683,-.086])post(wood,x,top+.278,-.604,.019,.382)
  b(wood,-.385,top+.47,-.602,.682,.04,.052)
  for(let j=0;j<9;j++){
   const x=-.683+j*.074
   b(wood,x,top+.481,-.602,.024,.037,.299)
   orb(j%2?'#b72560':'#e75c92',x,top+.517,-.574+Math.sin(j)*.063,.074,.062,.084)
  }
  // Water and pool steps are batched with the animated rooftop terrace.
  for(const x of [.043,.169])post(snow,x,top+.183,.098,.009,.145)
  vine(-.692,top+.493,-.486,5)
  for(const t of [-1,1]){
   b(snow,-.194,top+.114,-.21+t*.321,1.025,.046,.031)
   b(snow,-.194+t*.496,top+.114,-.21,.032,.046,.646)
   b(warm,.39+t*.153,top+.153,-.32,.213,.083,.477)
   b(aqua,.39+t*.153,top+.211,-.466,.191,.039,.177).rotation.x=.56
  }
  post(wood,.39,top+.327,-.537,.013,.472)
  b('#ffb34b',.39,top+.573,-.537,.31,.151,.31,cone)
  post(warm,.39,top+.652,-.537,.023,.044)
  for(const x of [.237,.543])b('#12a4aa',x,top+.201,-.189,.204,.014,.118)
  b('#ffffff',0,top+.157,z+.177,1.598,.129,1,greenhousePane)
  b(aqua,0,top+.232,z+.177,1.601,.018,.025)
 }else{
  flower(-.55,top+.125,z-.146)
  if(l>1)flower(.55,top+.125,z-.146)
 }
 return top+(l===4?.674:.26)
}
function brigadeMember(root,x,y,z,yaw,helmet,aim=false){
 const g=group(root,x,y,z)
 g.rotation.y=yaw
 const b=(...a)=>shape(g,...a),coat='#222f44',stripe='#f5db3d'
 for(const s of [-1,1]){
  const u=s*.024
  b('#172130',u,.017,.007,.037,.032,.061)
  b(coat,u,.054,0,.039,.062,.048)
  b(stripe,u,.047,0,.041,.011,.05)
  b(coat,s*.05,.12,aim?.041:.012,.031,.091,.035).rotation.x=aim?-1.31:-.36
  b('#30313a',s*.05,aim?.114:.081,aim?.086:.027,.032,.03,.03)
 }
 b(coat,0,.113,0,.087,.091,.059)
 b(stripe,0,.096,0,.09,.014,.062)
 b('#a4b3ba',0,.116,-.043,.026,.094,.026,cyl)
 b('#bd835a',0,.177,0,.067,.06,.063)
 b('#182832',0,.179,.03,.068,.024,.013)
 b(helmet,0,.209,0,.054,.043,.054,siloDome)
 b(helmet,0,.206,.004,.059,.011,.059,cyl)
 b('#ffcd60',0,.218,.052,.021,.021,.01)
 return g
}
const fireStages=[
 ['Пожарный пост','Городское депо','Спасательная часть','Учебная пожарная часть'],
 ['Пожарный пост','Кирпичное депо','Пожарная часть','Депо с колокольней'],
 ['Пожарный пост','Лесное депо','Спасательная часть','Центр пожарной подготовки']
]
function fireDepot(p,l,i,v,region){
 const {b,post,orb,ink,warm,snow,wood,gold,tree,hedge,path,pane,fine}=siteKit(p,i,v,region)
 const east=v===0,brick=v===1,north=v===2
 const red='#bd3027',steel='#52616b',wall=[snow,'#a5462d','#b57440'][v],trim=brick?'#ffd598':east?red:ink
 Finishes.define(p,wall,null,trim)
 const double=l>=3,mid=double?0:-.276,w=double?1.236:.684,h=l===1?.665:1.176
 p.trimPlan={double,mid,w,top:h}
 path(0,.436,1.255,1.044)
 for(const x of [-.55,0,.55])b('#ffd26b',x,.065,.448,.016,.003,.941)
 if(fine)for(let j=0;j<4;j++)b('#ac9d88',0,.065,.166+.229*j,1.196,.002,.009)
 b(steel,mid,.067,-.461,w,.027,.809)
 b(wall,mid,.361,-.831,w,.596,.071)
 for(const s of [-1,1]){
  const x=mid+s*(w/2-.034)
  b(wall,x,.362,-.452,.07,.604,.777)
  b(trim,x,.367,-.052,.076,.606,.079)
 }
 if(double)b(trim,0,.363,-.441,.054,.598,.813)
 b(wall,mid,.605,-.45,w,.136,.798)
 b(trim,mid,.651,-.034,w+.055,.061,.089)
 p.shutters=[]
 for(const [index,x] of (double?[-.276,.276]:[-.276]).entries()){
  const gate=group(p,x,.079,-.06)
  const door=(c,y,z,width,height)=>shape(gate,c,0,y,z,width,height,.019)
  door(brick?red:east?'#dbdbcf':'#48515b',.23,0,.498,.46)
  for(let j=1;j<6;j++)door(brick?'#81291c':steel,.076*j,.012,.493,.009)
  for(const s of [-1,0,1])shape(gate,'#273743',s*.145,.264,.016,.116,.048,.016)
  batch(gate);p.shutters.push(gate)
  b(lamp,x,.59,.017,.118,.027,.027)
  for(const s of [-1,1]){
   post(gold,x+s*.251,.138,.027,.017,.152)
   if(brick)for(let k=0;k<5;k++){
    const a=(k+.5)*Math.PI/10
    b(trim,x+s*.261*Math.sin(a),.416+.201*Math.cos(a),.003,.086,.052,.05).rotation.z=-s*a
   }
  }
 }
 if(l>=2){
  b(wall,mid,.912,-.458,w,.505,.77)
  pane(mid,.918,-.066,w-.095,.298,0,true)
  for(let s of [-1,1])pane(mid+s*(w/2+.004),.918,-.449,.63,.298,s*Math.PI/2,true)
  for(let j=0;j<=6;j++){
   const x=mid+w*(j/6-.5)
   b(brick?wall:ink,x,.923,-.044,j%2?.018:.047,.349,.049)
   if(fine&&north)b(wood,x+.038,.752,-.044,.025,.147,.041)
  }
  b(trim,mid,.76,-.03,w+.041,.049,.107)
  if(brick)for(const j of [-1,0,1]){
   const x=mid+j*w*.324
   b(wood,x,.768,.039,w*.26,.067,.081)
   for(let k=-1;k<=1;k++)orb(k?'#56832e':'#ffc45c',x+k*w*.074,.824,.061,.052)
  }
 }
 b(north?ink:trim,mid,h,-.451,w+.089,.061,.875)
 if(north){
  for(let s of [-1,1]){
   b('#334451',mid+s*w*.25,h+.126,-.437,w*.616,.055,.923).rotation.z=-s*.44
   if(l>1)b('#244679',mid+s*w*.205,h+.181+.021*w,-.48,w*.344,.032,.609).rotation.z=-s*.44
  }
  for(let j=-4;j<=4;j++)b(wood,mid+j*w*.107,h+.117*(1-Math.abs(j)*.21),-.067,w*.109,.246*(1-Math.abs(j)*.21),.039)
 }else{
  b(steel,mid,h+.034,-.452,w-.012,.026,.778)
  b('#c2bdb5',mid+.124,h+.111,-.637,.216,.128,.195)
  if(east)for(let j=-1;j<=1;j++)post(red,mid-.095+j*.09,h+.118,-.244,.046,.114)
 }
 // Station badge, wall lamps and turnout equipment stay clear of both tracks.
 b(red,mid,.707,.031,.092,.038,.092,cyl).rotation.x=Math.PI/2
 b(snow,mid,.714,.054,.042,.094,.041,cone)
 if(fine){
  for(const x of [mid-w/2,mid+w/2]){
   b(ink,x,.466,.046,.034,.122,.063)
   post(lamp,x,.477,.089,.033,.085)
   post(ink,x,.531,.089,.044,.019)
  }
  for(const side of [-1,1]){
   const x=-.785+side*.072
   b(ink,x,.199,-.103,.108,.231,.079)
   for(const y of [.137,.248])b(gold,x,y,-.061,.111,.024,.013)
   b(gold,x,.346,-.102,.066,.06,.061,siloDome)
   post(gold,x,.345,-.102,.075,.014)
  }
  for(let j=0;j<3;j++)b(steel,-.785,.076+j*.137,-.11,.302,.018,.165)
  for(let s of [-1,1])b(wood,-.785+s*.149,.236,-.11,.019,.337,.164)
  if(brick&&l>=2)for(let j=0;j<9;j++)b('#873929',mid+w*.5+.003,.714+j*.049,-.465,.008,.006,.725)
 }
 // The drills occupy the side strip, outside both truck sweeps.
 brigadeMember(p,-.749,.066,.452,1.78,'#ffbd24')
 if(l>1)brigadeMember(p,.752,.074,.69,-1.84,'#fff0c7')
 if(fine){
  for(let j=0;j<3;j++){
   b('#394555',-.779,.085,-.531+j*.117,.236,.073,.105)
   b('#d5b044',-.779,.123,-.531+j*.117,.191,.009,.029)
  }
  for(const x of [-.454,.454]){
   b(steel,x,.068,.912,.197,.009,.049)
   for(let j=-3;j<=3;j++)b(ink,x+j*.025,.074,.912,.009,.005,.04)
  }
  if(l>=2){
   for(let j=0;j<6;j++)b('#f7ce69',.699+j*.029,.307,.352,.018,.048,.013)
   for(const s of [-1,1])b(steel,.779+s*.081,.083,.524,.025,.103,.166)
   for(let j=0;j<4;j++)b('#f6d66b',.73+j*.033,.165,.524,.086,.011,.086,cyl).rotation.z=Math.PI/2
  }
 }
 if(l>=3){
  post(steel,-.876,.546,-.185,.013,.988)
  // The patrol flag is articulated with the rest of the training yard.
  if(brick)for(let k=0;k<4;k++)b('#d78f65',.753,.606+k*.089,-.291,.198,.018,.044)
  if(north)for(let k=0;k<6;k++)b('#bdc9d1',.247,1.409,-.724+k*.094,.428,.012,.012).rotation.z=-.44
 }
 const tx=double?.766:.36
 let height=h+.34
 if(double){
  if(!north){
   b(wall,-.269,h+.194,-.388,.673,.288,.511)
   pane(-.269,h+.191,-.125,.612,.192,0,true)
   for(const s of [-1,0,1])b(ink,-.269+s*.221,h+.191,-.114,.017,.217,.027)
   b(trim,-.269,h+.356,-.388,.737,.05,.576)
  }
  post(steel,-.477,h+.276,-.663,.011,.569)
  post(red,-.477,h+.562,-.663,.025,.045)
  height=h+.59
 }
 if(l===4&&north){
  post(steel,.769,.934,-.619,.019,1.82)
  // Wind fills the windsock and bends its free end.
  height=1.876
 }
 if(l>=2&&!north){
  const H=l===4?1.688:1.004
  height=Math.max(height,H+.24)
  if(east){
   for(const s of [-1,1])for(const t of [-1,1])b(steel,tx+s*.126,H/2,-.528+t*.208,.028,H,.026)
   for(let j=0;j<Math.round(H/.338);j++){
    const y=.06+j*.327
    b(steel,tx,y,-.528,.289,.031,.471)
    b('#798793',tx,y+.155,-.528,.218,.031,.5).rotation.x=(j%2?1:-1)*.677
    b(gold,tx+.126,y+.235,-.528,.019,.018,.5).rotation.x=(j%2?1:-1)*.677
   }
   b(steel,tx,H,-.528,.332,.041,.499);post(ink,tx,H+.118,-.528,.011,.253)
  }else{
   b(wall,tx,H*.46,-.539,.305,H*.92,.444)
   b(wall,tx,H-.164,-.509,.321,.337,.382)
   b(ink,tx,H-.164,-.312,.216,.254,.027)
   b(gold,tx,H-.161,-.277,.083,.138,.083,cone)
   post(gold,tx,H-.22,-.277,.088,.027)
   for(const y of [H-.342,H])b(trim,tx,y,-.509,.362,.043,.46)
   b('#367b66',tx,H+.121,-.509,.318,.218,.318,clinicRoof).rotation.y=Math.PI/4
   orb(gold,tx,H+.235,-.509,.024)
  }
 }
 tree(-.793,.229,l===4?1.05:.812,north?2:east?0:1)
 hedge(-.796,.838,.263);hedge(.794,.846,.263)
 for(let s of [-1,1])post(gold,s*.613,.124,.893,.021,.126)
 post(red,-.736,.169,.611,.046,.221);post(red,-.736,.267,.611,.064,.033)
 b(red,-.736,.197,.611,.163,.048,.044)
 if(l>=2){
  path(.772,.236,.294,.885)
  // Rungs belong on the side wall, clear of the dispatch entrance.
  for(let s of [-1,1])post(wood,.896,.323,-.378+s*.092,.014,.512)
  for(let j=0;j<6;j++)b(wood,.896,.111+j*.079,-.378,.027,.016,.181)
  if(north)for(let s of [-1,1]){
   post(wood,.748+s*.082,.254,-.288,.012,.389)
   for(const [c,r,z] of [[snow,.078,-.261],[red,.049,-.241],[snow,.021,-.222]])b(c,.748+s*.082,.436,z,r,.024,r,cyl).rotation.x=Math.PI/2
  }
  if(east){
   b(red,.785,.221,.273,.196,.306,.141)
   b(lamp,.785,.272,.348,.15,.106,.014)
   b(ink,.785,.139,.349,.126,.04,.014)
  }
  for(const s of [-1,1])b(red,.779+s*.069,.161,.524,.102,.021,.102,cyl).rotation.z=Math.PI/2
  b(gold,.779,.161,.524,.081,.131,.081,cyl).rotation.z=Math.PI/2
 }
 return height
}
const universityStages=[
 ['Школа искусств','Институт с садом','Академия сакуры','Университет с садом камней'],
 ['Колледж','Академия','Университетский двор','Университет с часовой башней'],
 ['Лаборатория','Научный институт','Зелёный кампус','Университет с обсерваторией']
]
const campusSteps=Array.from({length:3},(_,j)=>new T.CylinderGeometry(.43-j*.095,.43-j*.095,.055,22,1,false,Math.PI*.63,Math.PI*.74))
function university(p,l,i,v,region){
 const {b,fine,ink,warm,wood,teal,snow,gold,post,orb,pane,path,hedge,tree,light}=siteKit(p,i,v,region)
 const garden=v===0,old=v===1,modern=v===2
 const walls=[warm,'#ac5036',snow][v],rim=['#70351f','#ffe3ad',snow][v],roof=['#216352','#394155','#368956'][v]
 Finishes.define(p,walls,roof)
 const dy=.417,levels=l===1?2:l===2?3:4,top=.06+dy*levels
 p.trimPlan={floors:levels,top}
 const disc=(c,x,y,z,r,h)=>b(c,x,y,z,r,h,r,parkDisc)
 // Supplement the courtyard with planted strips in surveyed, unoccupied ground.
 for(const row of (p.gardens||[]).filter(r=>Math.abs(r.x)>1&&Math.abs(r.x)<1.56&&Math.abs(r.z)<1).slice(0,6)){
  const {x,z,y,n,tilt}=row
  if(p.snow){b('#ffffff',x,y,z,1,1,1,SnowWorld.field(n)).rotation.x=tilt;continue}
  b('#78a34e',x,y+.012,z,.276,.031,n*.199).rotation.x=tilt
  b('#ceb994',x-Math.sign(x)*.092,y+.033,z,.067,.016,n*.197).rotation.x=tilt
  for(let k=0;k<n;k+=2){
   const dz=(k+.5-n/2)*.2,h=y+.094-dz*Math.sin(tilt)
   orb('#52833a',x+.025,h,z+dz,.103,.082,.15)
   orb(k%4?'#f6b0ac':'#bb8ddd',x+.025,h+.068,z+dz,.064)
  }
 }
 function wing(x,z,w,d,count,main=false){
  const h=.06+dy*count,front=z+d/2,N=main?7:2
  b(walls,x,.06+count*dy/2,z,w,count*dy,d)
  for(let n=0;n<count;n++){
   const y=.06+dy*n
   b(rim,x,y+.021,z,w+.044,.046,d+.044)
   if(modern){
    pane(x,y+.221,front+.006,w-.025,.298,0,n!==1)
    for(let j=0;j<=N;j++)b(wood,x+w*(j/N-.5),y+.212,front+.03,.024,.337,.048)
   }else for(let j=0;j<N;j++){
    const u=x+w*((j+.5)/N-.5),ww=w/N*(garden?.86:.62)
    pane(u,y+.188,front+.006,ww,.248,0,(i+n+j)%4!==0)
    if(old)glazing(p,u,y+.30,front+.007,ww,.142,0,true,false,true)
    b(rim,u,y+.2,front+.016,.013,.264,.018)
    if(garden)b(rim,u+w/N*.47,y+.208,front+.012,.031,.42,.034)
    if(fine)b(rim,u,y+.046,front+.024,ww+.028,.018,.043)
   }
   for(const s of [-1,1]){
    const u=x+s*(w/2+.006)
    pane(u,y+.216,z,d*.91,.262,s*pi/2,n!==1)
    for(let j=-1;j<=1;j++)b(modern?wood:rim,u,y+.218,z+j*d*.336,.045,.331,.032)
   }
   if(garden||modern)b(rim,x,y+.39,z,w+.089,.042,d+.092)
  }
  if(garden){
   b(roof,x,h+.09,z,w+.181,.214,d+.211,sweptEaves)
   b('#184039',x,h+.196,z,w*.55,.035,(d+.211)*.18)
   for(const s of [-1,1])orb(gold,x+s*w*.27,h+.217,z,.022)
  }else if(old){
   b(roof,x,h+.106,z,w+.08,.223,d+.082,mansard)
   for(const s of [-1,1]){
    b(walls,x+w*.345*s,h+.213,z,.078,.168,.078)
    b(rim,x+w*.345*s,h+.292,z,.105,.033,.106)
   }
  }else{
   b(snow,x,h+.013,z,w+.093,.08,d+.106)
   b(roof,x,h+.058,z,w,.026,d)
   for(let j=0;j<(main?8:3);j++){
    const u=x+w*((j+.5)/(main?8:3)-.5)
    orb('#73a839',u,h+.095,front-.02,.08,.077,.087)
    if(j%2)orb('#cfa1ef',u,h+.082,front+.056,.052,.088,.048)
   }
  }
 }
 // A deep teaching block, not a row of shallow storefronts. The
 // entrance sits on the path axis and the two cloisters flank the court.
 wing(0,-.582,1.688,.638,levels,true)
 if(l>1)wing(-.653,.042,.412,.645,levels-1)
 if(l>2)wing(.653,.042,.412,.645,l===4?levels:levels-1)
 b(rim,0,.249,-.214,.423,.386,.125)
 b('#192e32',0,.226,-.143,.318,.313,.029)
 b('#ffffff',0,.079,-.014,.464,.451,1,shopSpill).rotation.x=-pi/2
 path(0,.352,.218,1.226)
 path(0,.461,1.436,.135)
 const bench=(x,z)=>gardenBench(p,x,.057,z,wood,ink)
 for(const s of [-1,1]){
  hedge(s*.561,.871,.665)
  bench(s*.401,.597)
  if(l>=2)light(s*.546,.769)
  if(l===1||s===1&&l===2)tree(s*.697,.087,.945,garden?0:1)
  tree(s*.772,.602,s<0?1.038:.722,garden?0:1)
 }
 let height=top+.355
 if(garden){
  b(roof,0,.442,-.174,.56,.114,.305,sweptEaves)
  if(l>1){
   disc('#baac84',0,.076,.254,.349,.034)

   for(const s of [-1,1]){
    // Koi swim in the planted margins and under the arch.
    for(let j=0;j<4;j++)orb(j%2?'#ff9234':'#ffebe0',s*(.118+.031*j),.109,.179+j*.064,.016,.009,.037)
   }
   for(let j=-5;j<=5;j++){
    const [x,top,z]=StreetEntry.bridge(j),y=top-.021
    b('#b24a29',x,y,z,.201,.042,.063).userData.tread=true
    for(const s of [-1,1]){
     if(j%2)post('#a3291a',s*.096,y+.063,z,.013,.133)
     b('#ec4533',s*.096,y+.124,z,.026,.027,.069).rotation.x=.106*j
    }
   }
  }
  if(l===4){
   for(const s of [-1,1])b('#8e3725',s*.166,.243,.889,.044,.366,.045)
   b(roof,0,.449,.862,.526,.1,.193,sweptEaves)
   b(wood,0,.381,.889,.465,.032,.06)
   for(const s of [-1,1])post(lamp2,s*.123,.322,.889,.031,.084)
   b(rim,0,top+.238,-.605,.641,.203,.461)
   pane(0,top+.257,-.371,.552,.137,0,true)
   for(const x of [-.17,0,.17])b(rim,x,top+.257,-.364,.015,.145,.024)
   b(roof,0,top+.425,-.605,.933,.234,.738,sweptEaves)
   b(rim,0,top+.545,-.605,.524,.036,.135)
   height=top+.563
  }
 }
 if(old){
  if(l>1){
   disc('#e8cb98',0,.106,.259,.226,.081)
   disc('#48b8cd',0,.149,.259,.198,.025)
   // The basin, water surface and jets are part of the moving layer.
   disc(warm,0,.301,.259,.109,.034)
   post('#99e9fa',0,.36,.259,.018,.113)
   for(const s of [-1,1])hedge(s*.384,.127,.177)
  }
  if(l>=3){
   for(const s of [-1,1]){
    b('#193967',s*.652,.443,.356,.212,.51,.025)
    orb(gold,s*.652,.436,.379,.058,.077,.014)
    for(let j=0;j<8;j++)orb(j%2?'#628825':'#8faa33',s*(.235+.025*Math.sin(j)),.455+j*.096,-.132,.055,.081,.049)
   }
  }
  if(l===4){
   const hr=top+.37
   b(walls,0,(top+.984)/2,-.244,.436,top+.186,.358)
   for(const y of [.45,hr-.219,hr+.221])b(rim,0,y,-.244,.482,.043,.394)
   for(const s of [-1,1]){
    b(rim,s*.19,(hr+.203)/2+.207,-.054,.045,hr-.211,.048)
    for(let j=0;j<3;j++)pane(s*.079,.686+j*.44,-.059,.104,.307,0,true)
   }
   b('#277660',0,hr+.504,-.244,.345,.561,.348,clinicRoof).rotation.y=pi/4
   orb(gold,0,hr+.802,-.244,.044)
   height=hr+.846
  }
 }
 if(modern){
  for(let j=0;j<3;j++)b(j%2?'#c8854c':'#dfaa6a',0,.079+.055*j,.45,1,1,1,campusSteps[j])
  if(l>=2){
   const y=top-dy
   for(const u of [-.718,-.548])b('#2a517a',u,y+.169,-.128,.157,.026,.303).rotation.x=.25
   for(const x of [-.794,-.632,-.47])b(ink,x,y+.126,-.128,.015,.111,.026)
  }
  if(l>=3){
   tree(-.36,.312,1.005,1)
   for(const s of [-1,1]){
    for(let j=0;j<4;j++)b(wood,s*(.505+.094*j),.393,.384,.032,.67,.058)
    orb('#7da22f',s*.643,.784,.342,.16,.073,.098)
   }
  }
  if(l===4){
   for(const x of [-.674,-.441,-.206]){
    post(wood,x,top+.144,-.646,.017,.181)
    orb('#67902e',x,top+.261,-.646,.124,.143)
    orb('#88af37',x+.047,top+.344,-.646,.079)
   }
   const x=.409,z=-.51
   disc('#285b71',x,top+.239,z,.291,.336)
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    post(ink,x+.292*Math.sin(a),top+.229,z+.292*Math.cos(a),.012,.317)
   }
   for(const y of [.089,.385])disc(snow,x,top+y,z,.331,.048)

   // The observatory dome rotates with its telescope.
   height=top+.761
  }
 }
 return height
}
const officeStages=[
 ['Бюро','Деловой дом','Офисная башня','Башня из стекла'],
 ['Контора','Торговый дом','Деловой центр','Башня ар-деко'],
 ['Коворкинг','Офисный квартал','Две башни','Башни с галереей']
]
function office(p,l,i,v,region){
 const {b,fine,ink,warm,wood,post,pane,variant,path,hedge,tree,light,lobby}=siteKit(p,i,v,region)
 const frame=[['#192837','#244047','#1c3231'],['#ad5733','#b66838','#955034'],['#d6e0db','#d9d8c9','#b4ced2']][v][variant]
 Finishes.define(p,null,null,frame)
 path(0,-.102,1.536,1.568);path(0,.811,.838,.295)
 for(let s of [-1,1]){
  tree(s*.786,.432,s<0?1.06:.82)
  if(l>=2)tree(s*.819,-.524,1.22)
  hedge(s*.662,.805,.406)
  light(s*.424,.613)
 }
 const floors=[0,3,4,6,8][l],unit=.363
 p.trimPlan={floors,unit,top:.104+floors*unit}
 // The blue channel stores elevation on office panes. Plain windows use equal green and blue.
 function curtain(x,y,z,w,h,angle,on){
  const level=Math.min(252,Math.max(24,Math.round(Math.sqrt(y/3.45)*255)))
  b((on?'#ff00':'#0000')+level.toString(16).padStart(2,'0'),x,y,z,w,h,1,paneGeo).rotation.y=angle
 }
 function tower(x,z,w,d,count,base=.058){
  const h=count*unit
  b(ink,x,base+h/2,z,w,h,d)
  for(const side of [-1,1]){
   const front=z+d/2*side,edge=x+w/2*side
   for(let j=0;j<count;j++){
    const y=base+(j+.5)*unit
    curtain(x,y,front+side*.005,w-.028,unit-.014,side===1?0:pi,(i+j*3+side)%5>1)
    curtain(edge+side*.005,y,z,d-.028,unit-.014,side*pi/2,(i+j+side)%3!==1)
   }
   for(let a=0;a<=4;a++){
    const heavy=a===0||a===4
    b(frame,x+(a-2)*w*.246,base+h/2,front+side*.018,heavy?.049:.021,h+.048,heavy?.065:.038)
    b(frame,edge+side*.016,base+h/2,z+(a-2)*d*.246,heavy?.061:.037,h+.048,heavy?.048:.022)
   }
  }
  b(frame,x,base+h+.02,z,w+.074,.052,d+.073)
  return base+h+.046
 }
 let height
 if(v===0){
  height=tower(.04,-.222,1.192,1.026,floors)
  b(frame,-.596,height/2,-.183,.161,height,1.075)
  for(const x of [-.668,-.535])b('#53636b',x,height/2,.359,.027,height,.038)
  for(let j=1;j<floors;j++)b('#879698',-.598,.056+j*unit,.358,.113,.026,.043)
  b('#3b4a51',.04,height+.012,-.222,1.139,.024,.991)
  for(let j=0;j<2;j++){
   b('#909a9d',-.114+j*.305,height+.103,-.371,.238,.179,.223)
   post(ink,-.114+j*.305,height+.202,-.371,.082,.021)
  }
  height+=.22
 }else if(v===1){
  const crown=l>=3?2:l-1
  height=tower(0,-.209,1.305,1.02,floors-crown)
  for(let j=0;j<crown;j++)height=tower(0,-.209,1.023-j*.271,.795-j*.221,1,height)
  for(let s of [-1,1])for(let j=0;j<2;j++){
   const h=(floors-crown)*unit+.146+j*.085
   b(frame,s*(.441-j*.119),h/2,.343,.082,h,.115)
   b('#ebb579',s*(.441-j*.119),h,.343,.093,.029,.126)
  }
  if(l>=3){
   b(frame,0,height+.119,-.209,.334,.237,.319)
   post('#d89d57',0,height+.321,-.209,.031,.213);height+=.429
  }
 }else{
  height=tower(-.464,-.238,.577,.908,floors)
  const lower=tower(.464,-.22,.577,.909,Math.max(2,floors-1))
  for(let s of [-1,1]){
   const y=s<0?height:lower
   b(ink,s*.464,y+.069,-.229,.552,.122,.879)
   b(frame,s*.464,y+.181,-.221,.644,.046,.927).rotation.x=-.209
   b('#456884',s*.464,y+.214,-.221,.593,.024,.87).rotation.x=-.209
  }
  b(ink,0,.247,-.106,.583,.388,.684)
  if(l>=3){
   const y=.057+unit*(floors-2.91)
   b(ink,0,y,.025,.558,.319,.282)
   pane(0,y,.172,.548,.284,0,true)
   for(const s of [-1,1])b(frame,0,y+s*.159,.025,.566,.031,.307)
   for(let j=-1;j<=1;j++)b(ink,j*.172,y,.184,.016,.329,.018).rotation.z=j===0?-.49:.49
  }
  height+=.348
 }
 lobby(0,v===2?.242:.315,.47,.411)
 b(frame,0,.497,.441,.611,.048,.329)
 b(lamp,0,.467,.551,.383,.014,.042)
 return height
}
const clinicStages=[
 ['Амбулатория','Семейная клиника','Городская больница','Медицинский центр'],
 ['Кабинет врача','Поликлиника','Окружная больница','Центральный госпиталь'],
 ['Пункт здоровья','Центр диагностики','Многопрофильная больница','Центр экстренной помощи']
]
// The semicircular roof ends meet the straight span at its boundary.
// Full cylinders left two coplanar caps fighting the painted roof.
const wardEnd=new T.CylinderGeometry(1,1,1,12,1,false,-Math.PI*.5,Math.PI)
wardEnd.userData.facade=true
function clinic(p,l,i,v,region){
 const {b,ink,snow,teal,post,pane,variant,path,hedge,tree,light,lobby}=siteKit(p,i,v,region)
 const wall=v===1?'#ffebcf':[snow,'#eef6f6','#f5f0e1'][variant],glass=['#217e72','#38736d','#266592'][v]
 Finishes.define(p,wall,null,glass)
 const floors=[0,2,2,3,4][l],unit=l===1?.409:l===2?.483:.454,roof=.061+floors*unit
 p.trimPlan={floors,unit,top:roof}
 const bay=l>=3
 path(-.045,.494,.797,.928)
 tree(-.764,.629,.915);hedge(-.557,.84,.446);light(-.3,.692)
 if(!bay){tree(.789,.621,.789);hedge(.61,.838,.466)}
 function plus(x,y,z,r,flat=false){
  for(const s of [1,.33])b(teal,x,y,z,r*s,flat?.028:r*(1.33-s),flat?r*(1.33-s):.038)
 }
 function wing(x,z,w,d,n,round){
  const h=.06+unit*n
  const r=round?Math.min(w,d)*.5:0
  function band(y,t,c){
   if(!r){b(c,x,y,z,w,t,d);return}
   if(x<0)y+=.003
   const along=w>d,span=Math.max(w,d)-2*r
   if(span>.001)b(c,x,y,z,along?span:w,t,along?d:span)
   for(const s of [-1,1]){
    const cap=b(c,x+(along?s*span/2:0),y,z+(along?0:s*span/2),r,t,r,wardEnd)
    cap.rotation.y=along?s*pi*.5:s<0?pi:0
   }
  }
  for(let j=0;j<n;j++){
   const y=.06+unit*j
   band(y+.066,.132,wall)
   band(y+.225,.186,glass)
   band(y+(.318+unit)*.5,unit-.318,wall)
   const on=(i+j)%3!==2
   for(let s of [-1,1]){
    if(w>2*r+.05){
     pane(x,y+.223,z+s*(d*.5+.005),w-2*r,.172,s>0?0:pi,on)
     const steps=Math.ceil((w-2*r)/.154)
     for(let k=1;k<steps;k++)b(ink,x+(w-2*r)*(k/steps-.5),y+.222,z+s*(d*.5+.009),.012,.186,.016)
    }
    if(d>2*r+.05){
     pane(x+s*(w*.5+.005),y+.223,z,d-2*r,.172,s*pi/2,!on||s===1)
     for(let k=-1;k<=1;k++)b(ink,x+s*(w*.5+.009),y+.222,z+k*(d-2*r)*.26,.015,.188,.014)
    }
    if(r)for(let k=0;k<6;k++){
     const a=(k+.5)*pi/6+(w>d?0:-pi/2)+(s<0?pi:0)
     const u=x+(w>d?s*(w/2-r):0),t=z+(w>d?0:s*(d/2-r))
     pane(u+r*.986*Math.sin(a),y+.222,t+r*.986*Math.cos(a),r*.499,.17,a,on&&k%3!==2)
    }
   }
  }
  band(h+.0215,.043,wall)
  return h+.043
 }
 if(v===1){
  wing(0,-.344,.994,.753,floors,false)
  for(const s of [-1,1]){
   const depth=s===1&&bay?.613:l===1?.879:1.07
   wing(s*.664,-.812+depth*.5,.436,depth,floors,false)
   b('#b7c3c3',s*.664,roof+.052,-.812+depth*.5,.363,.016,depth-.081)
  }
 }else if(v===0){
  wing(.116,-.369,1.542,.831,floors,true)
  wing(-.547,-.178,.646,l===1?.923:1.251,floors,true)
 }else{
  wing(.045,-.37,1.715,.853,floors,true)
  wing(-.462,-.057,.824,.732,floors,true)
 }
 const enter=v===1?0:.086
 lobby(enter,.077,.427,.369)
 b(wall,enter,.511,.135,.438,.346,.137)
 plus(enter,.52,.222,.269)
 b(teal,enter,.415,.329,.555,.046,.351)
 for(const s of [-1,1])post(ink,enter+s*.247,.229,.473,.018,.331)
 if(bay){
  b('#747579',.635,.069,.463,.541,.016,.968)
  for(const s of [-1,1]){
   b(snow,.635+s*.229,.079,.55,.013,.006,.761)
   b(wall,.635+s*.25,.283,.636,.038,.413,.047)
  }
  b(wall,.635,.512,.328,.567,.069,.766)
  b(teal,.635,.512,.718,.581,.055,.026)
  b(lamp,.635,.469,.588,.353,.016,.042)
 }
 const y=roof+.064
 if(v===2&&l===4){
  post('#707e82',.294,y+.042,-.356,.398,.087)
  post(teal,.294,y+.089,-.356,.361,.014)
  b(snow,.294,y+.106,-.356,.309,.309,.086,shopTyre).rotation.x=pi/2
  for(const x of [.198,.39])b(snow,x,y+.109,-.356,.055,.013,.324)
  b(snow,.294,y+.109,-.356,.163,.013,.06)
  for(let j=0;j<8;j++)post(lamp2,.294+.377*Math.cos(j*pi/4),y+.118,-.356+.377*Math.sin(j*pi/4),.014,.051)
 }else plus(.013,y,-.333,.403,true)
 for(const s of [-1,1]){
  if(s===1&&l===4&&v===2)continue
  const x=s*(v===1?.651:.51)
  b('#b4babb',x,y+.071,-.477,.222,.141,.175)
  post(ink,x,y+.146,-.477,.065,.012)
  for(let j=-1;j<=1;j++)b('#56656e',x,y+.073+j*.028,-.385,.161,.012,.012)
 }
 if(l>=3){
  for(const s of [-1,1])post(lamp,.635+s*.209,.134,.735,.017,.114)
 }
 if(l===3){
  b(wall,-.329,y+.091,-.461,.186,.182,.256)
  post(teal,-.329,y+.185,-.461,.067,.015)
 }
 return Math.max(.69,y+(l===3?.196:.155))
}
const schoolStages=[
 ['Младшая школа','Школа с двором','Школа со спортплощадкой','Школьный комплекс'],
 ['Начальная школа','Городская школа','Гимназия','Лицей со звонницей'],
 ['Младшие классы','Школа-мастерская','Школа наук','Эколицей']
]
const schoolGable=new T.CylinderGeometry(1,1,1,3)
function school(p,l,i,v,region){
 const {b,fine,ink,warm,wood,gold,post,orb,pane,variant,path,hedge,tree,light}=siteKit(p,i,v,region)
 const tile=[['#177875','#206864','#338c81'],['#bb4926','#b73f2a','#c55c31'],['#415064','#364353','#51495a']][v][variant]
 const wall=['#f0cb91','#ffe8bd','#e9a737'][v],trim=v===0?'#603c2a':v===1?'#be8761':'#ffebbc'
 Finishes.define(p,wall,tile,null,trim)
 const h=[0,.827,.959,1.302,1.621][l],y=.06+h
 const rows=l===4?4:l===3?3:2
 p.trimPlan={floors:rows,top:y}
 path(.354,-.16,.868,.168);path(.763,.388,.19,1.148)
 path(.003,.797,1.386,.155)
 function roof(x,z,w,d,base,a,along){
  const r=along?w:d,len=along?d:w
  const g=b(wall,x,base+a/3,z,r/Math.sqrt(3),len,a*2/3,schoolGable)
  g.rotation.set(-pi/2,along?0:pi/2,0,'YXZ')
  for(const s of [-1,1]){
   const u=Math.hypot(r/2,a)+.041,angle=s*Math.atan2(a,r/2)
   const panel=b(tile,x+(along?s*r/4:0),base+a/2+.019,z+(along?0:s*r/4),along?u:len+.053,.035,along?len+.053:u)
   if(along)panel.rotation.z=-angle
   else panel.rotation.x=angle
   if(fine){
    const m=Math.ceil(len/.079)
    for(let j=0;j<m;j++){
     const t=len*((j+.5)/m-.5)
     const rib=b(v===1?'#d66136':v===0?'#388f85':'#56657b',panel.position.x+(along?0:t),panel.position.y+.021,panel.position.z+(along?t:0),along?u:.012,.012,along?.012:u)
     rib.rotation.copy(panel.rotation)
    }
   }
  }
  b(tile,x,base+a+.037,z,along?.046:len+.072,.044,along?len+.072:.046)
 }
 function windows(x,z,w,base,ht,side){
  const angle=side?pi/2:0
  pane(x,base+ht*.52,z,w,ht*.539,angle,true)
  b(trim,x,base+ht*.52,z,side?.02:.013,ht*.56,side?.014:.02)
  b(trim,x,base+ht*.606,z,side?.021:w,.014,side?w:.021)
  if(v===1&&!side){
   pane(x,base+ht*.781,z+.004,w,w,0,true,false,true)
   b(wood,x,base+ht*.194,z+.029,w+.041,.046,.069)
   for(let t=-1;t<=1;t++)orb(t?'#cb4350':'#79a135',x+t*w*.293,base+ht*.255,z+.041,.035)
  }
 }
 b(wall,0,.06+h/2,-.654,1.737,h,.583)
 if(v===2){
  for(let j=-1;j<=1;j++){
   roof(j*.581,-.654,.568,.634,y,.239,true)
   for(const s of [-1,1])b(warm,j*.581+s*.253,.059+h/2,-.349,.035,h,.035)
  }
 }else roof(0,-.654,1.786,.656,y,.217,false)
 for(let j=0;j<rows;j++){
  const base=.06+j*h/rows
  for(let k=-3;k<=3;k++){
   if(j===0&&k===0)continue
   windows(k*.241,-.354,.184,base,h/rows,false)
   if(fine)pane(k*.241,base+h/rows*.52,-.954,.169,h/rows*.47,pi,k%2===0)
  }
  windows(.876,-.657,.36,base,h/rows,true)
  b(trim,0,base+.023,-.354,1.742,.038,.033)
 }
 for(let k=-3;k<=3;k++)for(const s of [-1,1])if(v===0||v===2&&fine)b(trim,k*.241+s*.113,y/2,-.341,.016,y,.025)
 b(ink,0,.228,-.334,.208,.341,.072)
 b('#28353e',0,.239,-.279,.237,.268,.051)
 b(tile,0,.397,-.274,.307,.045,.206)
 b(lamp,0,.368,-.215,.139,.022,.028)
 b(warm,0,.088,-.221,.326,.06,.152)
 b('#ffffff',0,.123,-.098,.56,.55,1,shopSpill).rotation.x=-pi/2
 let height=y+.292
 if(l>=2){
  const wingH=h*(l===2?.565:.86),length=l===2?.648:1.045,z=-.36+length/2,classes=l===2?1:3
  b(wall,-.666,.06+wingH*.5,z,.409,wingH,length)
  roof(-.666,z,.466,length,.06+wingH,.18,true)
  const count=l===2?2:4
  for(let j=0;j<classes;j++){
   const base=.06+j*wingH/classes
   for(let k=0;k<count;k++)windows(-.452,-.36+length*(k+.5)/count,.182,base,wingH/classes,true)
   windows(-.666,-.35+length,.204,base,wingH/classes,false)
   b(trim,-.451,base+.017,z,.029,.036,length)
  }
 }
 if(l===4&&v===1){
  b(wall,0,y+.029,-.341,.326,.468,.226)
  b(ink,0,y+.123,-.219,.188,.232,.019)
  b(gold,0,y+.124,-.187,.087,.146,.087,cone)
  post(gold,0,y+.051,-.187,.092,.021)
  roof(0,-.33,.342,.294,y+.255,.138,true)
  height=y+.453
 }
 if(l===4&&v!==1){
  post(ink,-.68,y+.301,-.616,.009,.383)
  height=y+.499
 }
 // Open-air basketball court. Neither hoop blocks the path to the gate.
 const cx=.116,cz=.298,paint='#fff8e0'
 b(['#40875d','#c9583b','#347dc0'][v],cx,.064,cz,1.026,.023,.727)
 b(paint,cx,.079,cz,.012,.005,.654)
 b(paint,cx,.08,cz,.099,.099,.045,shopTyre).rotation.x=pi/2
 for(let s of [-1,1]){
  b(paint,cx,.079,cz+s*.323,.943,.005,.012)
  b(paint,cx+s*.467,.079,cz,.012,.005,.656)
  for(let t of [-1,1])b(paint,cx+s*.367,.079,cz+t*.105,.206,.006,.009)
  b(paint,cx+s*.265,.079,cz,.01,.006,.213)
  if(fine)for(let k=0;k<11;k++){
   const a=(k-5)*.265
   b(paint,cx+s*(.468-.272*Math.cos(a)),.079,cz+.272*Math.sin(a),.011,.005,.076).rotation.y=s*a
  }
  post(ink,cx+s*.495,.211,cz,.012,.278)
  b(warm,cx+s*.458,.349,cz,.016,.096,.149)
  b('#e96429',cx+s*.412,.322,cz,.041,.041,.044,shopTyre).rotation.x=pi/2
 }
 tree(-.783,.781,.795);tree(.878,-.284,.818)
 hedge(-.435,.895,.573)
 light(-.194,.779)
 if(l>=2){
  for(let s of [-1,1])post('#206d80',.144+s*.136,.221,.832,.013,.321)
  b(gold,.144,.384,.832,.32,.024,.034)
  // The swinging seats and their chains are part of the moving batch.
 }
 if(l>=3){
  b('#fabb2b', .475,.181,.826,.311,.024,.098).rotation.z=.592
  for(let s of [-1,1])post('#267c92',.596,.201,.826+s*.073,.013,.302)
  b('#e15333',.596,.396,.826,.141,.119,.141,clinicRoof).rotation.y=pi/4
 }
 return height
}
const shopStages=[
 ['Минимаркет','Минимаркет с навесом','Магазин с автоматом','Магазин у дома'],
 ['Лавка','Овощная лавка','Бакалея с мансардой','Семейная бакалея'],
 ['Продуктовый павильон','Магазин самообслуживания','Супермаркет','Супермаркет с зелёной крышей']
]
function marketShop(p,l,i,v,region){
 const b=(...args)=>shape(p,...args),fine=!handheld&&p.scale.x>.55
 const ball=(c,x,y,z,r,h=r,d=r)=>b(c,x,y,z,r,h,d,sphere)
 const post=(c,x,y,z,r,h)=>b(c,x,y,z,r,h,r,cyl)
 const coin=(c,x,y,z,r,h=.028)=>post(c,x,y,z,r,h).rotation.x=pi/2
 const iron='#24333b',ivory='#fff1ce',gold='#f2ae36',wood='#a76131',oak='#d19450',leaf='#639633',coral='#e65233'
 const n=(region+i*5)%3
 const trim=[['#155653','#205458','#264654'],['#344d33','#31534b','#5b4333'],['#244660','#285456','#394957']][v][n]
 const wall=['#eed9b5','#f7e5c9','#e8c396'][n],tile=['#bc5129','#ad4225','#cb6739'][n]
 Finishes.define(p,wall,tile,trim)
 const w=[0,.586,.68,.734,.755][l]+(v===2?.05:0)
 const front=.296,back=-.806,mid=(back+front)/2,h=[0,.672,.742,.795,.852][l]
 const door=v===1?.267:0
 p.trimPlan={top:h,w,door}
 function stem(c,x,y,u,t,z,r=.017){
  b(c,(x+u)/2,(y+t)/2,z,r,Math.hypot(u-x,t-y),r).rotation.z=-Math.atan2(u-x,t-y)
 }
 function flowers(x,y,z,r,color){
  for(let j=0;j<(fine?8:4);j++){
   const a=j*2.4,xx=x+r*.62*Math.cos(a),zz=z+r*.55*Math.sin(a)
   ball(j%2?leaf:'#43763c',xx,y,zz,r*.52,r*.72)
   ball(j%3?color:ivory,xx,y+r*.52,zz,r*.327)
  }
 }
 function pot(x,z,c){
  post('#ae5836',x,.137,z,.092,.163).userData.supportKind='pot';post('#dc8a55',x,.207,z,.108,.044)
  flowers(x,.269,z,.114,c)
 }
 function tree(x,z,pink){
  b('#86654e',x,.073,z,.324,.068,.333)
  post('#624028',x,.52,z,.038,.91).userData.supportKind='tree'
  b(pink?'#ff92b6':'#8ca933',x,1.066,z,.324,.371,.317,oakLeaves).rotation.y=z*37
  for(let j=0;j<4;j++)stem('#63402a',x,.53+j*.081,x+(j%2?1:-1)*.156,.84+j*.092,z,.034)
  const colors=pink?['#c24570','#ed7895','#f892aa','#ffbcc3']:['#487129','#6f9227','#92b928','#b7ce43']
  for(let j=0;j<(fine?28:13);j++){
   const f=j/(fine?28:13),a=j*2.4,r=.191*(1-f*.61)
   const xx=x+r*Math.cos(a),zz=z+r*Math.sin(a),yy=.813+f*.532+.046*Math.sin(j*8)
   ball(colors[Math.min(3,Math.floor(f*4))],xx,yy,zz,.134,.128)
   if(fine)ball(colors[Math.min(3,Math.floor(f*4)+1)],xx+.072*Math.cos(a),yy+.061,zz+.06*Math.sin(a),.082)
   if(pink&&j<11)ball('#ffb3bd',x+.166*Math.cos(a),.065,z+.22+.15*Math.sin(a),.021,.007)
  }
 }
 // Recessed display: stock sits behind the glazing, leaving a central aisle.
 b('#ffffff',0,.064,.628,w*2+.173,.635,1,shopSpill).rotation.x=-pi/2
 // Paving is limited to the shopfront and its entrance.
 b(v===1?'#b9a78f':'#c7bdaf',0,.025,.483,2*w+.056,.079,.27)
 if(fine)for(let j=-3;j<=3;j++)b('#a39782',j*w*.27,.065,.483,.006,.002,.269)
 b(wall,0,(h+.05)/2,-.477,2*w,h-.05,.66)
 b('#705139',0,.093,mid,w*2+.019,.071,1.108)
 b('#51362b',0,h*.518,-.139,w*1.93,h-.113,.032)
 b(ivory,0,h-.038,mid,2*w+.02,.071,1.12)
 const goods=[coral,ivory,'#80a63c','#f6b846','#61999b','#c88c4a','#9f4032','#60868c']
 const {mx:X,my:Y}=StreetEntry.metric(p.scale)
 for(let side of [-1,1]){
  const u=side<0?-w:door+.157,t=side<0?door-.157:w,span=t-u,xx=(u+t)/2
  b(trim,side*(w-.031),h/2+.03,front,.069,h-.05,.091)
  b(wall,side*(w-.034),h*.52,-.143,.066,h-.082,.096)
  b(trim,side*(w-.028),.158,.065,.064,.147,.46)
  glazing(p,side*w,h*.5+.074,.065,.421,h-.285,side*pi/2,true,true)
  glazing(p,side*(w+.002),h*.49,-.504,.409,.286,side*pi/2,true)
  b(trim,side*w,.243,-.507,.028,.035,.468)
  // Shaded side display and a projecting enamel sign facing the street.
  const accent=[coral,trim,'#198b82'][v]
  for(let j=-3;j<=3;j++)
   b(j%2?ivory:accent,side*(w+.064),h*.49+.182,-.504+j*.066,.159,.03,.066).rotation.z=-side*.24
  b(wood,side*(w+.057),h*.49-.181,-.504,.116,.09,.441)
  for(let j=-1;j<=1;j++)flowers(side*(w+.064),h*.49-.128,-.504+j*.136,.072,['#ff7287',gold,'#ab8aec'][v])
  if(l>=2){
   const x=side*(w+.108)
   b(iron,side*(w+.081),h-.024,-.096,.199,.023,.025)
   b(iron,x,h-.078,-.096,.013,.106,.013)
   coin(iron,x,h-.201,-.096,.11,.053)
   coin(lamp2,x,h-.201,-.063,.097,.016)
   coin(accent,x,h-.201,-.051,.083,.014)
   if(v===1){
    for(let j=-1;j<=1;j++)ball(ivory,x+j*.027,h-.201+j*.019,-.038,.032,.024,.009)
   }else{
    b(ivory,x,h-.201,-.038,.087,.043,.011)
    for(let j of [-1,1])coin(ivory,x+j*.029,h-.238,-.038,.012,.012)
   }
  }
  b(trim,xx,.14,front,span,.138,.052)
  glazing(p,xx,(h+.14)/2,front+.01,span-.018,h-.224,0,true,true)
  if(span>.425)b(trim,xx,h*.513,front+.024,.024,h-.121,.038)
  // Four narrow shelves of boxes and jars behind the full-height display.
  // Store at most twelve product groups per row at street level.
  const shelf=span*.928,rows=fine?4:3,count=Math.min(fine?12:6,Math.max(3,Math.floor(shelf/(.267*X))))
  for(let j=0;j<rows;j++){
   const y=.122+(.63+j*(fine?.466:.63))*Y
   b(wood,xx,y,.136,shelf,.05*Y,.505*X)
   b(j===1?lamp:ivory,xx,y-.009*Y,.136+.253*X,shelf,.031*Y,.012*X)
   for(let k=0;k<count;k++){
    const choice=(j*7+k+2*i)%goods.length,c=goods[choice],jars=(j+k*3)%5===1
    const ht=(.195+((k*3+j+i)%5)*.032)*Y,dx=shelf/count
    const gx=xx+(k+.5-count*.5)*dx,z=.136+.093*X,gy=y+.025*Y
    if(fine&&jars){
     for(const a of [-1,1]){
      const bx=gx+a*.182*dx,r=Math.min(.074*X,.162*dx)
      post(c,bx,gy+ht*.43,z,r,ht*.86)
      post(gold,bx,gy+ht*.904,z,r*.937,ht*.09)
     }
    }else{
     const width=Math.min(.289*X,dx*.848)
     b(c,gx,gy+ht*.5,z,width,ht,.199*X)
     if(fine)b(choice===1?trim:ivory,gx,gy+ht*.58,z+.101*X,width*.758,.051*Y,.008*X)
    }
   }
  }
  if(l>=3){
   b(wood,xx,.187,.198,span*.64,.164,.121)
   b('#ddb378',xx,.272,.198,span*.69,.022,.148)
   b(lamp2,xx,.261,.272,span*.63,.012,.012)
   if(v===2)b(iron,xx,.322,.203,.119,.079,.032).rotation.x=-.12
  }
  b(iron,door+side*.158,h*.5+.04,.319,.025,h-.081,.037)
  // Each door follows arriving residents in the street batch.
  b(lamp,side*w*.55,h-.085,.195,.234,.022,.039)
 }
 b(trim,0,h+.028,mid,w*2+.086,.153,1.18)
 const logoX=v===2&&l>=3?.418:0,logoY=h+(v===2&&l>=3?.276:.044),r=l===1?.082:.122
 if(v===0){
  b(coral,0,h-.006,.345,w*2+.079,.032,.017)
  coin(lamp,0,logoY,.376,r+.022)
  coin(lamp2,0,logoY,.398,r)
  for(const s of [-1,1]){
   ball(leaf,s*r*.36,logoY+r,.419,r*.47,r*.221,.014).rotation.z=s*.54
   ball(iron,s*r*.341,logoY,.42,.012)
  }
  for(let j=-2;j<=2;j++)ball(iron,j*.012,logoY-.038+j*j*.004,.42,.008)
 }else if(v===1){
  coin(lamp2,0,logoY,.372,r+.014);coin(trim,0,logoY,.393,r)
  ball(lamp,0,logoY-.024,.415,r*.49,r*.44,.018)
  ball(lamp,.012,logoY+.022,.416,r*.308,r*.406,.017)
  ball(leaf,.043,logoY+.067,.423,r*.249,.014,.013)
 }else{
  coin(lamp2,logoX,logoY,.387,r*.61)
  for(let j=0;j<12;j++){
   const a=j*pi/6
   b(lamp2,logoX+r*Math.sin(a),logoY+r*Math.cos(a),.387,.019,r*.49,.029).rotation.z=-a
  }
 }
 if(l>=2&&v!==1){
  b(v===2?trim:'#c8bbaa',0,h-.088,.461,w*2+.051,.055,.316)
  for(const x of [-.414,0,.414])b(lamp,x,h-.121,.554,.149,.013,.041)
 }
 if(v===0){
  b('#62686c',0,h+.109,mid,2*w,.023,1.11)
  for(const s of [-1,1]){
   b(iron,s*w,h+.134,mid,.04,.058,1.163)
   b(iron,0,h+.134,mid+s*.565,2*w,.058,.04)
  }
  if(l>=2){
   b(iron,-.552,h-.186,.466,.017,.164,.017)
   post(lamp2,-.552,h-.306,.466,.062,.161)
   for(let j of [-1,1])post(iron,-.552,h-.306+j*.084,.466,.054,.018)
   for(let j=0;j<2;j++){
    b('#2c6890',.308,.125+j*.125,.513,.194,.114,.16)
    b('#173657',.308,.143+j*.125,.597,.099,.029,.015)
    for(let a=-1;a<=1;a++)post('#427353',.307+a*.049,.333,.52,.018,.082)
   }
  }
  if(l>=3){
   b('#c53828',.589,.338,.466,.291,.561,.219)
   b(iron,.59,.466,.585,.244,.225,.021)
   for(let k=0;k<3;k++)for(let a=-2;a<=2;a++)post(goods[(k+a+2)%6],.59+a*.042,.406+k*.065,.604,.017,.049)
   b(lamp,.59,.579,.602,.216,.013,.014)
   b(iron,.59,.157,.582,.191,.063,.019)
   b(iron,.669,.29,.582,.047,.07,.019)
   b(ivory,-.26,h+.24,-.539,.407,.242,.214)
   coin(iron,-.26,h+.24,-.425,.103)
   for(let k=0;k<4;k++)b('#94a0a6',-.26,h+.24,-.405,.014,.181,.012).rotation.z=k*pi/4
   post('#929b9a',.374,h+.237,-.513,.077,.236)
   post(iron,.374,h+.365,-.513,.097,.037)
  }
  if(l===4){
   tree(-.793,.127,true)
   for(const x of [-.672,-.337]){
    b(iron,x,.189,.762,.127,.127,.127,shopTyre)
    coin('#cbd6cb',x,.189,.762,.024)
    if(fine)for(let k=0;k<4;k++)b('#cbcac0',x,.189,.762,.009,.238,.009).rotation.z=k*pi/4
   }
   for(const [a,y,u,t] of [[-.672,.189,-.59,.351],[-.672,.189,-.489,.17],[-.489,.17,-.59,.37],[-.489,.17,-.371,.322],[-.59,.328,-.371,.322],[-.337,.189,-.384,.433]])stem('#5bbba0',a,y,u,t,.779,.021)
   b(iron,-.584,.38,.779,.096,.032,.052)
   b(wood,-.299,.35,.771,.109,.094,.118)
   b(iron,-.396,.434,.778,.069,.024,.086)
  }
  return h+[0,.162,.185,.385,.524][l]
 }
 if(v===1){
  if(l>=2){
   for(let j=0;j<13;j++){
    const x=(j-6)*.099,c=j%2?ivory:'#648348'
    b(c,x,h-.134,.492,.099,.038,.375).rotation.x=.351
    b(c,x,h-.227,.658,.099,.069,.033)
    coin(c,x,h-.256,.658,.049,.034)
   }
   for(const s of [-1,1]){
    b(iron,s*.708,h-.147,.401,.022,.182,.027)
    post(lamp,s*.708,h-.262,.411,.048,.116)
    b(iron,s*.708,h-.179,.411,.079,.071,.079,cone)
    post(iron,s*.708,h-.327,.411,.056,.022)
   }
   pot(.708,.504,'#fd82a4')
  }
  const e=h+(l===4?.775:l===3?.639:.157)
  if(l>=3){
   b(wall,0,(e+h+.108)/2,mid,1.401,e-h-.103,1.078)
   for(let s of [-1,1]){
    const x=s*.326,y=(h+.11+e)/2
    glazing(p,x,y,.294,.277,.348,0,s===1||l===4)
    b(wood,x,y,.31,.016,.348,.018)
    b(wood,x,y+.03,.31,.282,.016,.018)
    for(const a of [-1,1])b('#557456',x+a*.193,y,.303,.088,.359,.034)
    b(ivory,x,y-.193,.316,.403,.04,.103)
    glazing(p,s*.703,y,mid,.354,.302,s*pi/2,true)
    flowers(x,y-.142,.363,.092,'#ed6783')
    if(fine)for(let j=0;j<5;j++)b('#d2ac7f',s*.658,h+.164+j*.094,.296,.088,.072,.042)
   }
   b(wood,-.596,h+.834,-.539,.136,.625,.142)
   b(ivory,-.596,h+1.137,-.539,.186,.061,.186)
   post(wood,-.596,h+1.213,-.539,.045,.117)
  }
  if(l===4){
   b(ivory,0,h+.194,.393,.514,.046,.232)
   b(iron,0,h+.395,.501,.517,.026,.024)
   for(let j=-4;j<=4;j++)b(iron,j*.059,h+.291,.501,.014,.202,.013)
   for(let j=-1;j<=1;j++)flowers(j*.121,h+.351,.48,.075,'#ff8a98')
   post(wood,.52,.164,.718,.079,.198)
   for(let j=-1;j<=1;j++)b('#edac59',.52+j*.047,.32,.718,.028,.226,.028,cyl).rotation.z=-j*.211
   pot(-.776,.441,'#b28edf')
   b(wood,-.688,.203,.76,.179,.292,.042).rotation.x=-.239
   b(iron,-.688,.204,.781,.148,.227,.016).rotation.x=-.239
   for(let j=0;j<7;j++)ball(j%2?leaf:'#749342',-.714,h+.165+j*.094,.213+.07*Math.sin(j),.081)
  }
  b(wood,0,e,mid,1.565,.069,1.195)
  b(wall,.7,e,mid,1.36,1.15,1.4,stoneGable).rotation.y=-pi/2
  for(let s of [-1,1]){
   b(tile,0,e+.166,mid+s*.309,1.613,.069,.716).rotation.x=s*.495
   if(fine)for(let j=-9;j<=9;j++)b('#df7844',j*.084,e+.194,mid+s*.318,.019,.696,.02,cyl).rotation.x=s*(.495-pi/2)
  }
  b('#9a402a',0,e+.355,mid,1.652,.065,.073)
  if(l===4){
   b(wall,0,e+.222,.174,.289,.255,.296)
   glazing(p,0,e+.233,.325,.188,.17,0,true)
   for(const s of [-1,1])b(tile,s*.094,e+.373,.153,.24,.046,.409).rotation.z=-s*.53
   flowers(0,e+.142,.36,.096,'#ff7390')
  }
  return Math.max(e+.426,l>=3?h+1.27:0)
 }
 if(l>=2){
  for(let j=0;j<l-1;j++){
   const z=.533+j*.105
   for(const s of [-1,1]){
    b('#a5b6b8',-.497+s*.087,.228,z,.014,.249,.014).rotation.x=.12
    coin(iron,-.497+s*.087,.095,z,.035,.026)
    b('#bbc5c1',-.497+s*.087,.097,z,.019,.038,.176)
   }
   for(let k=0;k<3;k++)b('#b5c4bf',-.497,.201+k*.048,z+.03,.193,.015,.014)
   for(let k=-2;k<=2;k++)b('#a5b1ae',-.497+k*.035,.249,z+.037,.009,.102,.009)
   b('#368b88',-.497,.356,z+.052,.206,.023,.025)
  }
  b(wood,.488,.157,.699,.48,.038,.152)
  for(const x of [.308,.665])b(iron,x,.113,.698,.034,.114,.136)
  for(let j=0;j<2;j++)b(oak,.488,.23+j*.056,.624,.486,.045,.03)
 }
 if(l<3){
  b('#677474',0,h+.129,mid,w*2+.112,.055,1.229)
  return h+.186
 }
 const slope=l===4?.283:.166,roofY=h+.398
 const yAt=x=>roofY+x*Math.tan(slope)
 b(trim,0,roofY,mid,1.833,.089,1.272).rotation.z=slope
 b(oak,0,roofY,.388,1.833,.059,.038).rotation.z=slope
 for(let k=-8;k<=8;k++){
  const x=k*.095,ht=yAt(x)-h-.112
  b(wood,x,h+.079+ht/2,-.791,.097,ht,.078)
  b(k<0?'#3e5761':wood,x,h+.079+ht/2,.292,.097,ht,.065)
  b(k<0?iron:oak,x-.034,h+.079+ht/2,.331,.021,ht,.046)
  if(k<0)glazing(p,x+.013,h+.079+ht/2,.327,.074,ht*.88,0,k%3!==0)
 }
 for(let s of [-1,1]){
  const ht=yAt(s*.794)-h-.108
  b(wood,s*.794,h+.078+ht/2,mid,.057,ht,1.076)
  for(let j=0;j<10;j++)b(oak,s*.831,h+.078+ht/2,-.743+j*.111,.033,ht,.039)
  b(wall,s*.731,.481,.353,.075,.838,.105)
 }
 b(ivory,.715,.343,.467,.229,.561,.193)
 for(let j=0;j<4;j++)b('#c5b796',.715,.169+j*.117,.571,.197,.01,.014)
 b(iron,.715,.478,.573,.126,.087,.024)
 if(l===4){
  for(let j=0;j<3;j++)for(let k=0;k<3;k++){
   const x=.069+j*.238
   b('#244971',x,yAt(x)+.063,-.704+k*.269,.238,.026,.254).rotation.z=slope
  }
  b(leaf,-.426,yAt(-.426)+.057,-.204,.678,.052,.926).rotation.z=slope
  for(let j=0;j<17;j++){
   const x=-.69+j%4*.146
   ball(j%2?'#719637':'#a4bb44',x,yAt(x)+.115,-.613+Math.floor(j/4)*.192,.131,.074)
  }
  tree(.805,.197,false)
  b(wall,.507,.119,.893,.617,.132,.139)
  if(p.snow)b('#e7eff8',.507,.204,.893,.627,.056,.148)
  else for(let j=0;j<5;j++)b('#ffffff',.278+j*.115,.178,.883,.524,.493,.523,cropMesh(j%2?'sage':'lilac'))
 }
 return roofY+.364
}
// This entry point is used by live districts and the mobile model test.
// Lot-based models set their own shutters, parking spaces and crop beds.
function building(tile,p,k,l,i,isPop=false){
 const c=tile.c,style=cafeStyle(c)
 p.finish=Finishes.address(c,i,k)
 if(k>=33)return MainStreet.exterior(tile,p,k,l,i,isPop)
 if(Industry.has(k))return Industry.add(tile,p,k,l,i,style,isPop,p.commons)
 const h=streetBuilding(c,p,k,l,i,style)
 if(!DistrictPlans.decorated(k)||!tile.works)return h
 const spec={h,variant:(i+c.r)%3,...p.trimPlan}
 const detail=Industry.add(tile,p,k,l,i,spec.style??style,isPop,spec)
 return Math.max(h,detail||0)
}
function streetBuilding(c,p,k,l,i,style){
 switch(k){
  case 1:return customHouse(p,l,i,c)
  case 2:return farmstead(p,l,i,(style+(i%5===0?1:0))%3,c.r)
  case 4:return office(p,l,i,style,c.r)
  case 5:return streetCafe(p,l,i,style,c.r)
  case 7:return clinic(p,l,i,style,c.r)
  case 8:return school(p,l,i,style,c.r)
  case 9:return residence(p,l,i,style,c.r)
  case 11:return marketShop(p,l,i,style,c.r)
  case 13:return university(p,l,i,style,c.r)
  case 14:return fireDepot(p,l,i,style,c.r)
  case 16:return hotel(p,l,i,style,c.r)
  default:throw Error('No district model for kind '+k)
 }
}
const first='Аня Мирон Оля Лео Макс Фая Соня Тарас Ира Дэн Эмма Артём Лив Роман Лия Илья'.split(' '),last='Мэй Вега Даль Орлов Ким Ли Нова Сато Янсен Пак Винтер Волк Рей Смит Лис Амир Скай Вале'.split(' '),jobs=['','', 'Агроном','Инженер','Аналитик','Бариста','Садовник','Врач','Учитель','','Токарь','Продавец','Диспетчер','Профессор','Пожарный','Технолог','Администратор','Оператор','Пекарь','Лесник','Пильщик','Столяр','Шахтёр','Металлург','Механик','Машинист','Пилот','','Капитан','Инженер полётов','Парковый смотритель','Ботаник','Полицейский','Кассир','Заправщик','Нефтяник','Фармацевт','Теплотехник','Оператор ГРС','']
function budget(){
let a=E.stats(cur(),s);box('Городской бюджет','<p>Резерв воды '+a.water+' ед. Баланс поставок еды: ' + a.trade + ' ед. за день. За сутки поступит '+(a.income+a.cost)+' монет, содержание зданий обойдётся в '+a.cost+'. Доход зависит от занятости. Школа добавляет 18% к производительности, нехватка энергии снижает её на 45%.</p><p>Рост требует свободного жилья, вакансий, еды и счастья от 60%. При счастье ниже 38% жители уезжают.</p>')
btn(dlg,'Финансирование служб →',dashboard);btn(dlg,'Налоги · '+['Низкие','Обычные','Высокие'][cur().policy+1]+' ↻',async()=>{if(await act('policy'))budget()})
if(a.income<=0&&cur().cash<=24)btn(dlg,'Запросить резерв +60',async()=>{if(await act('reserve'))dlg.close()})}
function lot(n){if(!current()){district(currentCell);dirty=true}
selected=n;following=-1
highlight(n)
let [k,l]=cur().lots[n]
function desc(j){let [,price,jobs,beds,power,food,cost]=E.types[j];return [({10:'выпуск деталей',11:'доход и текстиль',12:'+4 за трассу',13:'продуктивность +8%',14:'счастье +4, до +8',15:'+100 воды',16:'доход от туризма'})[j],jobs&&jobs+' вакансий',beds&&beds+' мест для жилья',power&&'энергия '+(power>0?'+':'')+power,food&&'еда +'+food,'расход '+cost+'/день',({5:'счастье +3',6:'малый парк · счастье +5',7:'счастье +6, быстрее заселение',8:'счастье +4, рост продуктивности',30:'большой парк · счастье +8, широкий охват',31:'ботанический сад · счастье +8, оранжерея',32:'дежурная часть и патруль'})[j]].filter(Boolean).join(' · ')}
const field=cur().fields?.[n],openHouse=k&&!isPark(k)
const actual=current()?.works?.find(o=>o.index===n)
const floors=openHouse?(actual?.storeys||RoomPlans.storeys(k,l,actual?.model.v||0)):0
const floor=floors?RoomPlans.plan(k,l,floors,1,id*31+n*241):null
const heat=currentCell.snow&&(k===2||field)
const icon=path=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+path+'"/></svg>'
const fact=(name,value)=>'<div><small>'+name+'</small><b>'+value+'</b></div>'
let head='<div class="lotIntro"><span>Участок № '+(n+1)+'</span><span>В казне <b>'+cur().cash+' ◈</b></span></div>'
if(k){
 const grade='<strong>'+l+' / 4</strong><span class="levelMarks">'+[1,2,3,4].map(j=>'<i'+(j<=l?' class="on"':'')+'></i>').join('')+'</span>'
 head+='<div class="lotStats">'+fact('Уровень',grade)+(floor?fact('Этажей',floors)+fact('Площадь этажа',floor.area+' м²'):fact('Территория',E.types[k][0]))+'</div>'
}
if(heat)head+='<div class="agroStatus">'+icon('m3 10 4-6h10l4 6v9H3zM3 10h18M9 10l3-6 3 6v9M9 10v9')+'<span>Северная теплица<small>Зимой урожай сохраняется</small></span></div>'
box(field?heat?'Тепличное поле':'Посевное поле':E.types[k][0],head)
if(openHouse){
 const b=btn(dlg,icon('M4 20V4h13v16H4M10 4v16m5-8h-1m4 0h4m-2-2 2 2-2 2')+'<span class="lotEnterLabel">Войти в здание</span><span>'+floor.style+'</span>',()=>{dlg.close();StreetPlay.visit(n)},'action lotEnter')
 b.title=RoomPlans.describe(floor).main+' · первый этаж'
}
if(k)MayorDesk.attach(n)
if(k===25&&own())btn(dlg,'Проложить железную дорогу',()=>Works.rail(n),'action')
if(k===25||k===26)Departures.card(id,n)
if(!own()){dlg.insertAdjacentHTML('beforeend','<p>Строить может только владелец города.</p>');return}
if(!k){
 let t=cur(),area=t.fields?.[n],crops=E.fieldSupply(t)
 if(area||!t.zones[n]&&!t.sites?.[n])btn(dlg,area?'Убрать посевы · '+area+' м²':currentCell.snow?'Построить теплицу · 12 ◈':'Засеять поле · 12 ◈',async()=>{if(await act('field',[n],area?0:1)){dlg.close();rebuild()}},'slim').id='fieldLot'
 if(area){
 dlg.insertAdjacentHTML('beforeend','<p>'+(E.network(t).access[n]?'Есть подъезд':'Проведи дорогу по краю поля')+' · В работе '+crops.used+' из '+crops.area+' м² подключённых полей города. Агроферма обслуживает 400 м² за уровень. '+(currentCell.snow?'Под стеклом урожай круглый год.':'Зимой урожай вдвое ниже.')+'</p>')
 return
 }}
GridDesk.card(n)
let parcel=E.parcel(cur(),n)

let buy=j=>async()=>{if(await act('build',n,j)){dlg.close();highlight(n)
let lot=current()?.lots[n]
if(j===26&&!streetCam&&Regional.airport(id)?.location){
 hideMark();Departures.airport(Regional.info(current()))
}else if(lot&&!streetCam){
if(handheld)setAsideHidden(true)
fly(globalPoint(currentCell,lot._spot||lot.v),Math.max(zoom,handheld?460:345))
flight.duration=390;flight.direct=true}
setTimeout(()=>{if(selected===n)hideMark()},1800)}}
let h=E.network(cur()),inv=cur().inv?.[n]||{},rec=E.recipe[k]
const stock=Object.entries(inv).map(([i,q])=>E.resources[i]+' × '+q).join(' · ')
const material=rec?(E.resources[rec[0]]||'Сырьё')+' → '+E.resources[rec[1]]:''
dlg.insertAdjacentHTML('beforeend','<div class="lotContext"><span class="'+(h.access[n]&&h.wet[n]?'ok':'attention')+'">'+(h.access[n]?h.wet[n]?'Вода и дорога есть':'Нет труб':'Нет доступа к дороге')+'</span><span>Земля '+h.value[n]+'/100</span></div>'+
 '<div class="lotValue">Цена земли '+parcel.price+' ◈'+(parcel.capacity?' · выкуп места '+E.homePrice(parcel)+' ◈ · аренда '+parcel.rent+' ◈ в день':'')+'</div>'+
 (material||stock?'<p class="lotSupply">'+[material,stock].filter(Boolean).join('<br>')+'</p>':''))
if(cur().wards?.[n])dlg.insertAdjacentHTML('beforeend','<p>'+wardNames[cur().wards[n]]+' район</p>')
if(cur().zones[n])dlg.insertAdjacentHTML('beforeend','<p>'+E.types[cur().zones[n]][0]+' · '+E.zoneReason(cur(),n,s)+'</p>')
if(k===29){
if(E.spaceportAllowed&&!E.spaceportAllowed(cur(),n)){
dlg.insertAdjacentHTML('beforeend','<p style="color:#ffd27d">⚠ Космоцентр сейчас в жилой зоне. Перенеси его за город.</p>')
btn(dlg,'🚀 Перенести космоцентр на окраину (бесплатно)',async()=>{if(await act('relocate_pad')){dlg.close();rebuild();let np=cur().lots.findIndex(b=>b[0]===29);if(np>=0&&current()?.lots[np])fly(globalPoint(currentCell,current().lots[np].v),290);note('🚀 Космоцентр перенесён на окраину')}},'action')}
btn(dlg,'Лунная программа →',spaceProgram,'action')}
if(k){dlg.insertAdjacentHTML('beforeend','<div class="lotPerLevel"><small>На каждом уровне</small>'+desc(k)+'</div>')
if(l<4){
let t=cur(),preview=structuredClone(t);preview.lots[n][1]++
let before=E.stats(t,s),after=E.stats(preview,s),gain=after.income-before.income,cost=E.price(t,k,l)
let order=E.cityOrder(t)
const change=(title,a,b,unit='')=>'<div><small>'+title+'</small><span>'+a+' → <b class="'+(b>a?'up':b<a?'down':'')+'">'+b+unit+'</b></span></div>'
dlg.insertAdjacentHTML('beforeend','<section class="lotForecast"><div><b>После улучшения</b><span>'+(gain>0?'Окупится за '+Math.ceil(cost/gain)+' дн.':'При текущих продажах')+'</span></div>'+
 '<div class="lotChanges">'+change('Бюджет в день',before.income,after.income,' ◈')+change('Энергия',before.power,after.power,' МВт')+
 change('Рабочие места',before.jobs,after.jobs)+change('Счастье',before.health,after.health,'%')+'</div>'+
 '<small>Приток жителей за день   '+before.growth+' → '+after.growth+'</small></section>')
if(rec||k===12)dlg.insertAdjacentHTML('beforeend','<p>Заказ со склада · '+E.resources[order.item]+' × '+order.units+' по '+order.price+' ◈ · ещё '+order.left+' дн.</p>')}
if(Industry.has(k)){
 const stages=k===6?Parkland.stages(currentCell.id,n):Industry.stages[k]
 dlg.insertAdjacentHTML('beforeend','<p>'+stages[l-1]+(l<4?' → '+stages[l]:'')+'</p>')
}
if(cur().fire?.lot===n||cur().fire?.station===n){
 const f=cur().fire
 dlg.insertAdjacentHTML('beforeend','<p>🔥 Пожар · участок № '+(f.lot+1)+' · депо № '+(f.station+1)+' · бокс '+(f.bay+1)+'</p>')
}else if(k===14)dlg.insertAdjacentHTML('beforeend','<p>Дежурство · машин '+(l>=3?2:1)+'</p>')
if(k===11||k===4||k===7||k===8||k===16||k===13||k===14){
 const stages=(k===14?fireStages:k===13?universityStages:k===16?hotelStages:k===8?schoolStages:k===7?clinicStages:k===4?officeStages:shopStages)[cafeStyle(currentCell)]
 dlg.insertAdjacentHTML('beforeend','<p>'+stages[l-1]+(l<4?' → '+stages[l]:'')+'</p>')
}
if(l<4&&!cur().properties?.[n])btn(dlg,'Улучшить до '+(l+1)+' уровня · '+E.price(cur(),k,l)+' ◈',buy(k),'action')
if(k===6){
btn(dlg,'🌳 Расширить в Большой парк · '+Math.max(40,E.price(cur(),30,0)-35)+' ◈',async()=>{if(await act('convert_park',n,30)){dlg.close();highlight(n);setTimeout(()=>{if(selected===n)hideMark()},1800)}})
btn(dlg,'🌺 Перестроить в Ботанический сад · '+Math.max(60,E.price(cur(),31,0)-35)+' ◈',async()=>{if(await act('convert_park',n,31)){dlg.close();highlight(n);setTimeout(()=>{if(selected===n)hideMark()},1800)}})}
if(!cur().properties?.[n])btn(dlg,'Снести · вернуть '+Math.floor(E.types[k][1]*l*.35)+' ◈',()=>{box('Снести здание?','<p>Участок № '+(n+1)+' · '+E.types[k][0]+'. Уровни будут потеряны.</p>');btn(dlg,'Подтвердить снос',async()=>{if(await act('remove',n)){dlg.close();hideMark()}})})
if(people.some(p=>p.job===n||p.home===n))btn(dlg,'Кто здесь живёт или работает?',()=>residents(n))}
else {
let t=cur(),peak=Math.max(t.peak||0,E.population(t))
let groups=[['Жизнь',[1,9,4,5,6,30,31,7,8,13,14,32,16,27]],['Моё',[33,34,39]],['Сети',[3,15,17,37,38]],['Еда',[2,18,11]],['Заводы',[10,19,20,21,22,23,24,35,36]],['Транспорт',[12,25,26,28,29]]]
dlg.insertAdjacentHTML('beforeend','<section id="catalog"><small>НАСЕЛЕНИЕ · '+E.population(t).toLocaleString('ru')+' ЖИТ.</small><input type="search" aria-label="Поиск постройки" placeholder="Найти постройку"><div class="cats"></div><div class="list"></div></section>')
let base=$('#catalog'),input=base.querySelector('input'),tabs=base.querySelector('.cats'),list=base.querySelector('.list'),tab=-1
function draw(){
let term=input.value.trim().toLowerCase()
list.replaceChildren()
Array.from(tabs.children).forEach((el,j)=>el.classList.toggle('on',tab===j-1))
let keys=(tab<0?groups.flatMap(g=>g[1]):groups[tab][1]).filter(j=>(E.types[j][0]+(j===11?' магазин супермаркет бакалея минимаркет':j===32?' полиция участок патруль':'')).toLowerCase().includes(term)).sort((a,b)=>Number(E.locked(t,a))-Number(E.locked(t,b)))
for(let j of keys){
let cost=E.price(t,j,0),need=E.locks[j]||0,locked=E.locked(t,j),personal=E.life.personal(j),funds=personal?me().mayor.wallet:t.cash
let reason=locked?'Откроется при '+need.toLocaleString('ru')+' жителях · ещё '+(need-peak).toLocaleString('ru'):j===29&&!E.spaceportAllowed(t,n)?'Нужна окраина вдали от жилья':cost>funds?'Не хватает '+(cost-funds)+' ◈':''
let item=btn(list,'<div><strong>'+E.types[j][0]+'</strong><small>'+(personal?'Из кошелька · '+funds+' ◈ · ':'')+desc(j)+'</small>'+(reason?'<em>'+reason+'</em>':'')+'</div><b>'+cost+' ◈</b>',buy(j))
item.disabled=!!reason}
if(!keys.length)list.textContent='Нет совпадений. Попробуй другое название.'}
;['Все',...groups.map(g=>g[0])].forEach((label,j)=>btn(tabs,label,()=>{tab=j-1;input.value='';draw()}))
input.oninput=()=>{tab=-1;draw()};draw()
btn(dlg,'Дороги и зонирование ↗',planMenu)}}

function residents(n){box('Жители','<p>Выбери человека, чтобы камера следовала за ним. Нажми на имя внизу экрана, чтобы открыть личный бюджет.</p>')
if(typeof n!=='number')btn(dlg,'Рынок труда →',workplaces);people.forEach((p,i)=>{if(typeof n==='number'&&n!==p.home&&n!==p.job)return
btn(dlg,p.name+'<span class=muted>'+p.status+' · '+p.role+' · дом '+(p.home+1)+(p.job===undefined?'':' → № '+(p.job+1))+'</span>',()=>follow(i))})}
function profile(i){
let p=people[i],v=E.resident(cur(),i),a=E.stats(cur(),s),citizen=E.peopleOf(cur())[i]
if(!E.canWork(citizen))p={...p,job:undefined,role:E.workStatus(citizen)}
let distance=p.job===undefined?0:Math.round(current().lots[p.home].v.distanceTo(current().lots[p.job].v)/3)
box(p.name,'<p>'+p.role+' · дом № '+(p.home+1)+(p.job===undefined?'':citizen.remote?' · остановка № '+(p.job+1):' · работа № '+(p.job+1))+'</p><div class=grid><div class=cell>Личный счёт<b>'+v.balance+' ◈</b></div><div class=cell>Остаток за день<b>'+v.net+' ◈</b></div></div><p>'+(citizen.age>=68?'Пенсия ':citizen.age<16?'Трудовой доход ':'Зарплата ')+v.wage+' · налоги '+v.tax+' · расходы '+v.expense+'. Личные деньги хранятся отдельно от казны.</p><p>'+(E.workStatus(citizen)?E.workStatus(citizen)+' · возраст '+citizen.age:citizen.remote?'Езжу на работу в соседний город.':p.job===undefined?'Ищу работу. Откройте новые вакансии.':a.power<0?'Опять отключили свет. Нам нужна энергия.':a.fed<0?'В магазинах мало еды. Нужна ферма.':distance>4?'До работы далеко, целых '+distance+' кварталов.':'Вечером встречаемся у места отдыха № '+(p.park+1)+'.')+'</p>')

if(citizen)MayorDesk.resident(citizen)
if(own()&&citizen&&(!cur().request||cur().request.key===E.socialKey(citizen))&&E.streetRequest(cur(),i))btn(dlg,'Поговорить · просьба жителя',()=>meetResident(i),'action')
let {kind,xp,rank}=v.profession
if(kind)dlg.insertAdjacentHTML('beforeend','<div class=cell>'+E.types[kind][0]+' · '+['Ученик','Специалист','Мастер'][rank]+'<b>'+(rank===2?'Надбавка +2 ◈ в день':xp+' / '+(rank?24:8)+' опыта · далее +1 ◈ в день')+'</b><small>'+(rank===2?'Учит новичков на предприятии. На производстве даёт +1 к выпуску при наличии сырья.':'Опыт сохраняется при смене места работы по специальности.')+'</small></div>')
if(E.canWork(citizen)&&citizen.intern)dlg.insertAdjacentHTML('beforeend','<p>Стажировка · '+E.types[citizen.intern.kind][0]+' · осталось смен '+citizen.intern.left+'<br>+1 опыт за смену по специальности при работающей школе.</p>')
else if(own()&&kind&&xp<=20&&citizen&&a.levels[8])btn(dlg,'Стажировка · +1 опыт на 4 смены · 20 ◈',async()=>{if(await act('intern',citizen.origin,citizen.identity))profile(i)},'slim')
if(E.canWork(citizen)&&citizen.remote)dlg.insertAdjacentHTML('beforeend','<p>'+nameOf(citizen.remote.id)+' · '+E.types[citizen.remote.kind][0]+' · '+(citizen.remote.train?'электричка за 1':'автобус за 2')+' ◈</p>')
if(E.canWork(citizen)&&citizen.bus!=null)dlg.insertAdjacentHTML('beforeend','<p>На работу · автобус № '+(citizen.bus+1)+(citizen.transfer==null?'':' → № '+(citizen.transfer+1))+'</p>')
if(citizen?.tier!=null){
let size=cur().families.filter(x=>x.house===citizen.house).length
dlg.insertAdjacentHTML('beforeend','<p>'+E.strata[citizen.tier]+' · семья из '+size+' чел.<br>'+(citizen.deed?'Своё жильё · содержание 1 ◈':'Аренда '+(citizen.rent-citizen.aid)+' ◈')+(citizen.aid?' с компенсацией':'')+' · премия '+v.bonus+' ◈'+(citizen.strained?'<br>На жильё уходит больше 40% дохода семьи.':'')+'</p>')
if(own())btn(dlg,'Семейный дневник ↗',()=>familyJournal(citizen.house),'slim')}
if(p.job!=null&&p.paths[0].minutes){
let path=p.paths[0]
let minStr=Math.max(1,Math.round(path.minutes))
dlg.insertAdjacentHTML('beforeend','<div class=cell>Дом → работа<b>'+minStr+' мин · '+(path.walk?'пешком':'на машине')+'</b><small>'+(path.walk?'Можно пройти по тропам':'С учётом трафика и 3 мин на парковку')+'</small></div>')
if(path.length>1)btn(dlg,'Показать путь до работы',()=>{
dlg.close();following=-1;hideMark();let arr=[]
for(let j=1;j<path.length;j++)seg(arr,surface(path[j-1],.27),surface(path[j],.27))
mark=lines(current().root,arr,0xffed67);note('Дом № '+(p.home+1)+' → работа № '+(p.job+1)+' · '+minStr+' мин')})}
if(p.agenda)dlg.insertAdjacentHTML('beforeend','<p>'+p.status+' · Сегодня</p><div class="cell">Дом № '+(p.home+1)+' → '+p.activity+' № '+(p.agenda[1]+1)+' → '+p.visit+' № '+(p.park+1)+' → Дом</div>')
let person=E.peopleOf(cur())[i]
if(own())btn(dlg,'Личная история · '+E.socialTraits[E.trait(person)]+' ↗',()=>lifeStory(person),'slim')
dlg.insertAdjacentHTML('beforeend','<p>Возраст '+person.age+' · семья № '+(1+Number(person.house.split('/').at(-1)))+' · '+['Базовое','Среднее','Высшее','Научное'][person.edu]+' образование · родом из '+nameOf(person.origin)+' · '+(person.meal?(person.lastMeal===0?'Обед за счёт города':'Продукты · '+(person.lastMeal||1)+' ◈'):'Покупки ещё не было')+'</p>')
let relatives=E.peopleOf(cur()).map((v,j)=>v.house===person.house&&i!==j?j:-1).filter(j=>j>=0&&people[j])
for(let j of relatives)btn(dlg,'Семья · '+people[j].name,()=>profile(j))
btn(dlg,'Следовать за жителем →',()=>follow(i),'action')
btn(dlg,'🚗 Прогулка · вид с улицы (3D)',()=>{follow(i,true);note('Вид с улицы · нажми V или Esc для выхода')},'action')
btn(dlg,'Открыть дом',()=>lot(p.home))
if(p.job!==undefined)btn(dlg,citizen.remote?'Открыть остановку':'Открыть работу',()=>lot(p.job))}
function follow(i,street=false){following=i;streetCam=!!street;selected=-1;hideMark();goal=street?1950:1600;dirty=true;dlg.close()}
function quests(){let t=cur(),p=me();if(!own())return note('Задания доступны в своём городе')
let ready=E.ready(t,p,s,uid)
box('Задания','<p>'+(p.region===null?'Мэр · развивай кварталы и связывай города.':'Губернатор · развивай сеть городов своей страны.')+' За каждое задание +45 ◈.</p>')
E.tasks.forEach((q,i)=>{if(i===7)q=p.region===null?'Семь уровней парков и счастье от 90%':'Засели три города суммарно до 400 жителей';if(i===8)q=p.region===null?'Обеспечь работой, энергией и едой 175 жителей':'Окажи помощь соседям дважды';if(i===3&&s.pool>=150)q='Открой общую железную дорогу';let done=t.done.includes(i);btn(dlg,(done?'✓ ':'')+(i===4?(p.region===null?'Возьми второй город под управление':'Открой второй город в своей стране'):q)+(ready[i]&&!done?'<b>+45</b>':''),async()=>{if(await act('task',i))quests()}).disabled=done||!ready[i]})}
function union(){box('Союз городов','<p>Общая железная дорога · '+s.pool+' / 150 ◈. После открытия каждый город получает +5 монет в день и +6 счастья.</p>')
if(own()&&me().region!==null){
let country=Object.values(s.towns).filter(c=>rOf(c.id)===region),supply=country.reduce((n,c)=>n+E.rawPower(c),0)
dlg.insertAdjacentHTML('beforeend','<p>Энергосеть · '+nation(region)+' · '+country.length+' городов · баланс '+supply+'. '+(me().grid?'Сеть включена.':'Проект губернатора.')+' При общем балансе от нуля сеть покрывает дефицит каждого города страны, включая города других мэров.</p>')
if(!me().grid)btn(dlg,'Соединить города · 80 ◈',async()=>{if(await act('grid'))union()})}
routesMenu();if(s.pool<150&&own())btn(dlg,'Внести 30 ◈',async()=>{if(await act('rail'))union()})
dlg.insertAdjacentHTML('beforeend','<p>Помощь городам · 20 ◈ из казны. '+(online?'Открой эту же ссылку на втором устройстве, чтобы играть вместе.':'В одиночном мире можно помогать своим городам.')+'</p>')
for(let i of Object.keys(s.towns).map(Number))if(i!==id&&own())btn(dlg,title(i)+'<b>+20</b>',async()=>{if(await act('aid',i))union()})
if(s.log.length)dlg.insertAdjacentHTML('beforeend','<p>Последние поставки между городами</p>')
for(let [from,to] of s.log)if(byId.has(from)&&byId.has(to))dlg.insertAdjacentHTML('beforeend','<p>'+nameOf(from)+' → '+nameOf(to)+'</p>')}
