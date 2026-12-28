// Ring buffers in district space. A single strip batch and one dust
// emitter survive resets and map visits. Nothing is saved into the town.
function tyreTraces(parent){
 const time={value:0},light={value:1},scale={value:1}
 const start=[{},{}]
 let dst=0,puff=0,seed=71,last=0
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function batch(n,lanes,points,vertexShader,fragmentShader){
  const geom=new T.BufferGeometry()
  const a={}
  for(const [key,k] of Object.entries(lanes)){
   const attr=new T.BufferAttribute(new Float32Array(n*k),k).setUsage(T.DynamicDrawUsage)
   geom.setAttribute(key,attr);a[key]=attr
  }
  const m=new T.ShaderMaterial({uniforms:{time,light,scale},transparent:true,side:T.DoubleSide,forceSinglePass:true,
   depthWrite:false,polygonOffset:!points,polygonOffsetFactor:-.5,polygonOffsetUnits:-1,vertexShader,fragmentShader})
  const item=points?new T.Points(geom,m):new T.Mesh(geom,m)
  item.frustumCulled=false;item.renderOrder=points?12:6;parent.add(item)
  let max=0,dirty=false
  function touch(index){max=Math.max(max,index+1);dirty=true}
  function flush(){
   item.visible=max>0
   if(!dirty)return
   for(const attr of Object.values(a))attr.needsUpdate=true
   dirty=false;geom.setDrawRange(0,max)
  }
  function reset(){max=0;dirty=true;flush()}
  reset()
  return {a,touch,flush,reset}
 }
 const count=handheld?248:490,smoke=handheld?32:93
 const tracks=batch(count*6,{position:3,mark:4},false,`
  attribute vec4 mark;
  varying vec3 info;
  uniform float time;
  void main(){
   info=vec3(mark.x,mark.y,mark.w*(1.-smoothstep(4.,11.,time-mark.z)));
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,`
  varying vec3 info;
  uniform float light;
  void main(){
   float tread=1.-smoothstep(.71,1.,abs(info.x));
   tread*=.8+.2*smoothstep(.16,.3,abs(info.x));
   tread*=.813+.187*cos(info.y*336.+abs(info.x)*2.9);
   gl_FragColor=vec4(vec3(.038,.026,.014)*(.22+.78*light),info.z*tread);
   #include <colorspace_fragment>
  }`)
 const dust=batch(smoke,{position:3,kick:4,colour:4},true,`
  attribute vec4 kick,colour;
  varying vec4 tint;
  uniform float time,scale,light;
  void main(){
   float t=clamp((time-kick.w)*1.26,0.,1.);
   vec3 delta=kick.xyz*(1.-exp(-t*3.4));
   delta.y+=t*.115;
   vec4 p=modelViewMatrix*vec4(position+delta,1.);
   gl_Position=projectionMatrix*p;
   gl_PointSize=min(143.,scale*(.075+.257*t)/max(.07,-p.z));
   tint=vec4(colour.rgb*(.13+.87*light),colour.a*(1.-t)*(1.-t)*smoothstep(.0,.09,t));
  }`,`
  varying vec4 tint;
  void main(){
   vec2 q=2.*gl_PointCoord-1.;
   float soft=max(0.,1.-dot(q,q));
   gl_FragColor=vec4(tint.rgb,tint.a*soft*soft);
   #include <colorspace_fragment>
  }`)
 // A single short-lived batch per visit, in the same district frame
 // as the wheel marks. Only the initial positions and velocities depend
 // on the impact. Gravity, the first bounce and fading use elapsed time.
 const capacity=handheld?30:66,bits=[]
 let streaks,head=0
 function strike(s,hard){
  const f=s.chassis,h=f.contact,p=f.point
  if(!h||!p||h.person)return
  if(!streaks){
   const g=new T.BufferGeometry()
   for(const k of ['position','color'])g.setAttribute(k,new T.BufferAttribute(new Float32Array(capacity*6),3).setUsage(T.DynamicDrawUsage))
   streaks=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}))
   streaks.name='impactSparks';streaks.frustumCulled=false;streaks.renderOrder=13
   streaks.visible=false;parent.add(streaks)
  }
  const {local,car}=StreetUnits,si=Math.sin(p.yaw),co=Math.cos(p.yaw)
  const nx=co*h.nx+si*h.nz,nz=co*h.nz-si*h.nx
  const a=h.x*car.w/2,b=h.z*car.l/2
  const x=p.x+co*a+si*b,z=p.z+co*b-si*a
  const ground=f.height+a*Math.sin(f.bank)+b*Math.sin(f.grade)
  const k=Math.min(1,Math.abs(f.strike.km)/95),count=hard?Math.ceil(capacity*(.39+.61*k)):Math.ceil(capacity*.21)
  const slide=(Math.sign(s.speed)||1)*h.nx
  for(let i=0;i<count;i++){
   const away=.7+random()*(2.4+2*k),along=(random()-.5)*(6+k*9)-slide*(2.8+random()*3.9)
   const offset=local((random()-.5)*(.09+.9*h.width))
   // Loose fragments and bright points take distinct trajectories.
   const hot=!hard||random()<.46
   bits[head]={born:s.elapsed,life:.19+random()*(hot?.26:.47),hot,
    x:x-offset*nz-local(.022)*nx,z:z+offset*nx-local(.022)*nz,y:ground,
    dx:-nx*away-nz*along,dz:-nz*away+nx*along,height:.29+random()*.34,
    up:random()*(1.18+2.3*k)-.47}
   head=(head+1)%capacity
  }
 }
 function fragments(now){
  if(!streaks||!bits.length)return
  const {position,color}=streaks.geometry.attributes,unit=StreetUnits.local(1)
  let n=0
  for(const q of bits){
   const t=now-q.born
   if(t>=q.life)continue
   const fade=Math.min(1,3*(1-t/q.life)),v=q.hot?1:.25
   for(let j=0;j<2;j++){
    const u=j?t:Math.max(0,t-(q.hot?.024:.009)*fade)
    const y=q.height+u*(q.up-4.905*u)
    const bright=fade*(j?1:.28)
    position.setXYZ(n,q.x+q.dx*u*unit,q.y+unit*(y>0?y:Math.max(.018,-.22*y-7.7*y*y)),q.z+q.dz*u*unit)
    if(q.hot)color.setXYZ(n,2.7*bright,.74*bright*bright,.127*bright*bright)
    else color.setXYZ(n,.68*v*bright,v*bright,1.07*v*bright)
    n++
   }
  }
  streaks.visible=n>0
  if(!n){bits.length=head=0;return}
  streaks.geometry.setDrawRange(0,n)
  position.needsUpdate=color.needsUpdate=true
 }
 function reset(){
  bits.length=head=0
  if(streaks)streaks.visible=false
  tracks.reset();dust.reset()
  for(const v of start)v.enabled=false
  dst=puff=0;last=-15
 }
 function update(s,day,camera){
  const f=s.chassis
  fragments(s.elapsed)
  time.value=s.elapsed;light.value=day;scale.value=cv.height*camera.projectionMatrix.elements[5]*.5*StreetUnits.scale
  if(!s.driving||!f||Math.abs(s.advance)<.00005){
   if(s.elapsed-last>11&&last>0)reset()
   return
  }
  const sn=Math.sin(s.car.yaw),cs=Math.cos(s.car.yaw)
  const velocity=Math.abs(s.speed)*StreetUnits.metres
  const slip=Math.max(f.skid,s.handbrake&&velocity>3.675?.97:0)
  for(let i=0;i<2;i++){
   const prev=start[i],q=f.tyres[2+i],road=q.kind==='road'||q.kind==='curb',snow=q.kind==='snow'
   if(road&&slip<.17||f.y-f.height>.026){prev.enabled=false;continue}
   const w=road?.016:.022,y=q.y+(road?.0026:.0042),x=q.x,z=q.z,dx=w*cs,dz=-w*sn
   const alpha=road?.73*slip:snow?.181:.319+slip*.238
   const d=f.distance/7.5
   if(prev.enabled&&Math.abs(prev.d-d)<.022)continue
   if(prev.enabled&&Math.abs(prev.d-d)<.435&&Math.abs(prev.y-y)<.078){
    let index=dst*6
    const vertex=(a,b,c,side,phase)=>{
     tracks.a.position.setXYZ(index,a,b,c)
     tracks.a.mark.setXYZW(index,side,phase,s.elapsed,alpha)
     tracks.touch(index++)
    }
    const back=side=>vertex(prev.x+side*prev.dx,prev.y,prev.z+side*prev.dz,side,prev.d)
    const here=side=>vertex(x+side*dx,y,z+side*dz,side,d)
    back(1);back(-1);here(1);here(1);back(-1);here(-1)
    dst=(dst+1)%count;last=s.elapsed
   }
   if(velocity>2.85&&(!road||slip>.46)){
    const a=dust.a
    a.position.setXYZ(puff,x,y+.018,z)
    a.kick.setXYZW(puff,(random()-.5)*.18-.108*sn*s.speed,random()*.067,(random()-.5)*.18-.108*cs*s.speed,s.elapsed)
    const factor=road?.136:q.kind==='forest'||q.kind==='grass'?.105:.311
    a.colour.setXYZW(puff,snow?.95:road?.31:.54,snow?.97:road?.33:.385,snow?1:road?.38:.193,factor*Math.min(1,.104*velocity+slip))
    dust.touch(puff);puff=(puff+1)%smoke;last=s.elapsed
   }
   Object.assign(prev,{x,y,z,dx,dz,d,enabled:true})
  }
  tracks.flush();dust.flush()
 }
 return {reset,update,strike}
}
