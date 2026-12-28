// Local direct light. The static grid contains the strongest nearby
// fixtures, including illuminated windows and the actual lamps on the
// entrance model. The per-pixel work is independent of the town size.
const NightField=(()=>{
 const compact=navigator.maxTouchPoints>0||window.matchMedia?.('(pointer:coarse)')?.matches
 const resolution=compact?104:192,slots=compact?2:4,beams=compact?2:4
 const table=(w,h)=>{
  const t=new T.DataTexture(new Float32Array(w*h*4),w,h,T.RGBAFormat,T.FloatType)
  t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false
  return t
 }
 const sources={value:null},grid={value:null},rect={value:new T.Vector4()},scale={value:0}
 const cars={value:Array.from({length:beams},()=>new T.Vector4())}
 const cones={value:Array.from({length:beams},()=>new T.Vector4())}
 const mask={value:Array.from({length:beams},()=>new T.Vector4())}
 const uniforms={fixtureData:sources,fixtureGrid:grid,fixtureArea:rect,extraLight:scale,streetCars:cars,streetBeams:cones,walkerShadow:mask}
 const empty=new T.Matrix4(),normal=new T.Vector3(),at=new T.Vector3()
 let weight,owner,works,report
 const candidates=[],nearest=[]
 function setup(d,fx){
  const list=[],hash=new Map()
  // Merge strips and dense signage into one soft light per small cell.
  function add(p,f,strength,radius,broad=0){
   if(!Number.isFinite(p.x+p.y+p.z)||radius<=0)return
   const tag=Math.round(6*p.x)+':'+Math.round(6*p.z)+':'+Math.round(p.y*5.5)
   const prev=hash.get(tag)
   if(prev&&Math.abs(prev.energy)>=Math.abs(strength))return
   const item=prev||{}
   Object.assign(item,{x:p.x,y:p.y,z:p.z,energy:strength,dx:f?.x||0,dz:f?.z||0,radius,broad})
   if(!prev){hash.set(tag,item);list.push(item)}
  }
  let porches=0
  for(const site of d.works||[]){
   if(!site.shopLight||d.power?.served[site.index]===false)continue
   porches++
   for(const o of site.frontLights)add(o.point,o.dir,o.warm?.036:-.032,.518,.13)
   const o=site.shopLight
   const p=o.point.clone().addScaledVector(o.dir,.064)
   add(p,o.dir,o.warm?(o.shop?.118:.076):-.084,o.shop?.728:.623,.48)
   for(const part of site.model.parts){
    if(part.joint||!part.mat.userData?.architecturalLight)continue
    empty.multiplyMatrices(site.base,part.local);at.setFromMatrixPosition(empty)
    if(site.pop&&d.popGroup)at.add(d.popGroup.position)
    const height=at.y-o.point.y
    if(height>1.87||height<-.117||at.distanceToSquared(o.point)<.067)continue
    add(at,null,part.c.b>part.c.r?-.032:.029,.534,.18)
   }
  }
  const entryCount=list.length
  // Include glass and non-moving architectural lights, respecting each
  // window's authored occupancy and direction, including side streets.
  const scan=mesh=>{
   if(!mesh.isInstancedMesh)return
   const window=mesh.geometry===paneGeo||mesh.geometry===displayGeo||mesh.geometry===roundPane
   const source=mesh.material?.emissive
   if(!window&&(!source||!source.getHex()))return
   const color=mesh.instanceColor?.array
   for(let i=0;i<mesh.instanceMatrix.count;i++){
    if(window&&color&&color[i*3]<.052)continue
    mesh.getMatrixAt(i,empty)
    at.setFromMatrixPosition(empty)
    if(mesh.parent===d.popGroup)at.add(d.popGroup.position)
    const elevation=at.y+(at.x*at.x+at.z*at.z)/(2*R)
    if(elevation<.044||elevation>1.381)continue
    if(window){
     const e=empty.elements
     normal.set(e[8],0,e[10])
     if(normal.lengthSq()<.0001)continue
     normal.normalize();at.addScaledVector(normal,.06)
     const area=Math.hypot(e[0],e[2])*Math.abs(e[5])
     const strength=Math.min(.049,.017+area*.955)
     add(at,normal,strength,.492+.82*strength,.27)
    }else add(at,null,source.b>source.r?-.026:.034,.533,.08)
   }
  }
  for(const mesh of d.staticScenery||[])scan(mesh)
  if(d.popGroup)for(const mesh of d.popGroup.children)if(mesh.material?.userData?.industry!==true)scan(mesh)
  fx.stepCount=porches
  const n=resolution
  if(!grid.value){
   grid.value=table(n,n)
   weight=new Float32Array(n*n*4)
  }
  if(!sources.value||sources.value.image.height<list.length){
   sources.value?.dispose()
   sources.value=table(2,Math.max(256,T.MathUtils.ceilPowerOfTwo(list.length)))
  }
  const h=sources.value.image.height,buf=grid.value.image.data,tex=sources.value.image.data
  buf.fill(0);tex.fill(0);weight.fill(0)
  let x=Infinity,z=Infinity,x1=-Infinity,z1=-Infinity
  for(const q of list){x=Math.min(x,q.x);z=Math.min(z,q.z);x1=Math.max(x1,q.x);z1=Math.max(z1,q.z)}
  x-=1;z-=1
  const pitch=list.length?Math.max(x1+1-x,z1+1-z)/n:1
  rect.value.set(list.length?x:0,list.length?z:0,1/(n*pitch),1/h)
  for(let i=0;i<list.length;i++){
   const q=list[i],radius=q.radius+.74*pitch
   tex.set([q.x,q.y,q.z,q.energy,q.dx,q.dz,q.radius,q.broad],8*i)
   const loX=Math.max(0,Math.floor((q.x-x-radius)/pitch)),hiX=Math.min(n-1,Math.floor((q.x-x+radius)/pitch))
   const loZ=Math.max(0,Math.floor((q.z-z-radius)/pitch)),hiZ=Math.min(n-1,Math.floor((q.z-z+radius)/pitch))
   for(let j=loZ;j<=hiZ;j++)for(let k=loX;k<=hiX;k++){
    const dx=x+(k+.5)*pitch-q.x,dz=z+(j+.5)*pitch-q.z
    const dist=dx*dx+dz*dz,dir=q.dx*dx+q.dz*dz
    if(dist>radius*radius||dir<-.087-pitch*.71)continue
    const value=Math.abs(q.energy)*Math.max(.007,1-dist/(radius*radius))/(.031+dist)
    const idx=(j*n+k)*4
    for(let s=0;s<slots;s++)if(value>weight[idx+s]){
     for(let l=slots-1;l>s;l--){weight[idx+l]=weight[idx+l-1];buf[idx+l]=buf[idx+l-1]}
     weight[idx+s]=value;buf[idx+s]=(i+.5)/h;break
    }
   }
  }
  sources.value.needsUpdate=grid.value.needsUpdate=true
  owner=fx;works=d.works
  report=fx.receivers={fixtures:list.length,entries:porches,windows:list.length-entryCount,motors:0,nearby:0}
 }
 function disable(){scale.value=0}
 function drop(fx){
  if(fx!==owner)return
  disable()
  owner=works=report=null;candidates.length=nearest.length=0
 }
 function update(d,fx,power,zoom,trip){
  if(power<.002||!fx||zoom<185){disable();return}
  if(owner!==fx||works!==d.works)setup(d,fx)
  scale.value=power*smooth(185,504,zoom)
  const here=trip?.ready&&trip.d===d?(trip.driving?trip.car:trip.player):null
  candidates.length=nearest.length=0
  for(let j=0;j<beams;j++){cars.value[j].w=mask.value[j].w=0}
  if(!here){report.motors=report.nearby=0;return}
  const dist=p=>(p.x-here.x)**2+(p.z-here.z)**2
  for(const v of d.fleet?.vehicles||[]){
   const a=v.pose||v.visitPose
   if(!a?.local||v.parked)continue
   const d2=dist(a.local)
   if(d2<34)candidates.push({d2,a,v})
  }
  candidates.sort((a,b)=>a.d2-b.d2)
  for(let j=0;j<Math.min(beams,candidates.length);j++){
   const {a,v}=candidates[j],p=a.local,dx=Math.sin(a.yaw),dz=Math.cos(a.yaw)
   const l=v.l*.497
   // Occluded beams stop at buildings, even when a car turns at a junction.
   let reach=.14
   for(;reach<2.927;reach+=.184)if(trip.district.walls(p.x+(l+reach)*dx,p.z+(l+reach)*dz,.029))break
   cars.value[j].set(p.x,p.y+Math.min(.101,v.h*.456||.061),p.z,l)
   cones.value[j].set(dx,dz,v.w*.399,reach)
  }
  for(const p of d.fleet?.people||[])if(p.visible&&p.v&&!p.sit){
   const d2=dist(p.v)
   if(d2<4.54)nearest.push({p,d2})
  }
  nearest.sort((a,b)=>a.d2-b.d2)
  for(let j=0;j<Math.min(beams,nearest.length);j++){
   const {p}=nearest[j],v=p.v
   mask.value[j].set(v.x,v.y,v.z,StreetPeople.stature(p)/StreetUnits.metres)
  }
  report.motors=Math.min(beams,candidates.length);report.nearby=Math.min(beams,nearest.length)
 }
 const shader=`
 uniform sampler2D fixtureGrid,fixtureData;
 uniform vec4 fixtureArea;
 uniform float extraLight;
 uniform vec4 streetCars[`+beams+`],streetBeams[`+beams+`],walkerShadow[`+beams+`];
 // Surface response is shared by plaster, cloth, skin, pavement and foliage.
 // Apertures face out from the real wall, with a short feather at the reveal.
 vec3 fixtureBounce(vec3 pt,vec3 norm,vec3 viewDir,float id,float ground){
  if(id<=0.)return vec3(0.);
  vec4 light=texture2D(fixtureData,vec2(.25,id));
  vec4 info=texture2D(fixtureData,vec2(.75,id));
  vec3 delta=light.xyz-pt;
  float d2=dot(delta,delta);
  if(d2>info.z*info.z)return vec3(0.);
  float inv=inversesqrt(max(.000084,d2));
  vec3 L=delta*inv;
  float gap=-dot(info.xy,delta.xz);
  float side=smoothstep(-.104,-.018,gap);
  float outer=1.-smoothstep(.17,1.,d2/(info.z*info.z));
  float gain=abs(light.w)*side*outer/(.022+d2+info.w*.061);
  float intensity=clamp(dot(norm,L),0.,1.);
  float indirect=.097+.106*(1.-abs(norm.y));
  float facing=max(0.,dot(normalize(L+viewDir),norm));
  float polished=pow(facing,22.)*(.058+.061*ground);
  vec3 source=light.w<0.?vec3(.585,.821,1.):mix(vec3(1.,.537,.267),vec3(1.,.756,.485),.57*info.w+smoothstep(.24,.945,intensity)*.35);
  return source*gain*(intensity*.95+indirect+polished);
 }
 vec3 streetRadiance(vec3 pt,vec3 norm,vec3 viewDir,vec3 paint,float ground){
  vec3 energy=vec3(0.);
  vec2 nearUV=(pt.xz-fixtureArea.xy)*fixtureArea.z;
  if(all(greaterThan(nearUV,vec2(0.)))&&all(lessThan(nearUV,vec2(1.)))){
   vec4 ids=texture2D(fixtureGrid,nearUV);
   for(int k=0;k<`+slots+`;k++){
    if(ids[k]<.0000001)break;
    energy+=fixtureBounce(pt,norm,viewDir,ids[k],ground);
   }
  }
  float contact=1.;
  vec3 glint=vec3(0.);
  for(int j=0;j<`+beams+`;j++){
   vec4 casterP=walkerShadow[j];
   if(ground>.5&&casterP.w>0.&&abs(pt.y-casterP.y)<.041){
    vec2 foot=pt.xz-casterP.xz;
    contact*=.39+.61*smoothstep(.002,.035,dot(foot,foot));
   }
   vec4 car=streetCars[j];
   if(car.w<=0.)continue;
   vec3 delta=pt-car.xyz;
   vec4 beam=streetBeams[j];
   float fwd=dot(delta.xz,beam.xy),side=dot(delta.xz,vec2(beam.y,-beam.x));
   float ahead=fwd-car.w,rear=-fwd-car.w;
   if(ground>.5&&abs(fwd)<car.w&&abs(side)<beam.z*1.46)contact*=.39;
   vec3 L=normalize(-delta);
   float incidence=max(0.,dot(norm,L));
   if(ahead>0.&&ahead<beam.w){
    float u=abs(abs(side)-beam.z)/(.065+.444*ahead);
    float limit=delta.y+.022*ahead;
    float cut=(1.-smoothstep(.007,.052+.078*ahead,limit))*smoothstep(-.178-.29*ahead,-.061,limit);
    float spot=(1.-smoothstep(.037,1.,u))*(1.-smoothstep(beam.w*.61,beam.w,ahead))*smoothstep(.002,.109,ahead);
    vec3 col=mix(vec3(1.,.912,.72),vec3(1.,.59,.267),smoothstep(.066,.861,u));
    float strength=spot*cut/(.372+.899*ahead*ahead);
    energy+=col*strength*(.47+incidence*1.76);
    float sharp=pow(max(0.,dot(normalize(L+viewDir),norm)),38.);
    glint+=col*(.081+.104*ground)*strength*sharp;
   }else if(rear>0.&&rear<.738){
    float fade=(1.-smoothstep(.27,.739,rear))*smoothstep(.0,.051,rear);
    float d=length(vec2(abs(side)-beam.z,delta.y));
    vec3 emit=vec3(.277,.012,.002)*fade*(1.-smoothstep(.038,.129+rear*.61,d))/(1.+rear*rear*9.);
    energy+=emit*(1.1+incidence);glint+=emit*.073;
   }
  }
  return contact*((paint+vec3(.015,.013,.009))*energy/(1.+.219*energy)+glint);
 }
 `
 return {update,disable,drop,uniforms,shader}
})()
