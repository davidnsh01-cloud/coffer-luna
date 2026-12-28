// A single rear lens, with guides in the district's physical coordinates.
// +X is vehicle left. The live canvas is mirrored in rear view, the HUD
// remains readable, and neither the simulation nor the inputs are flipped.
const ParkGuide=(()=>{
 const reach=4.8,count=20
 // Predict centre poses from the circular path of the rear axle. Keep the
 // same wheelbase and rear mass arm as DrivePhysics, including at zero lock.
 function pose(c,steer,form,travel){
  const base=form.axle*2,arm=base*.54
  const k=Math.tan(steer)/base,theta=-travel*k,cs=Math.cos(theta),sn=Math.sin(theta)
  const a=(Math.abs(k)>1e-6?(1-cs)/k:0)+sn*arm
  const b=(Math.abs(k)>1e-6?sn/k:-travel)+(cs-1)*arm
  const s=Math.sin(c.yaw),v=Math.cos(c.yaw)
  return {x:c.x+v*a+s*b,z:c.z-s*a+v*b,yaw:c.yaw+theta}
 }
 // Stop the rails at the first blocked pose of the FULL car, including
 // the front corner that swings out behind the driver's field of view.
 function trace(d,c,steer,units){
  const {car,local}=units,points=[c],prev=d.barrier.contact
  const at=u=>pose(c,steer,car,local(u))
  let gap=null,hazard='',edge=false
  try{
   for(let i=1;i<=count;i++){
    let hi=i*reach/count
    const p=at(hi)
    // Do not guess obstacles in the next district before it is active.
    if(!d.inside(p.x,p.z)){edge=true;break}
    hazard=d.barrier(p.x,p.z,p.yaw,c)
    if(!hazard){points.push(p);continue}
    let lo=(i-1)*reach/count
    for(let n=0;n<4;n++){
     const mid=(lo+hi)*.5,q=at(mid)
     if(d.barrier(q.x,q.z,q.yaw,c))hi=mid
     else lo=mid
    }
    gap=lo;points.push(at(lo));break
   }
  }finally{d.barrier.contact=prev}
  return {points,gap,hazard,edge}
 }
 function create(parent){
  const {local,car}=StreetUnits,geo=new T.BufferGeometry()
  const colors=[0xff5e54,0xffbd51,0x64fbd3].map(x=>new T.Color(x))
  const lane=()=>new T.BufferAttribute(new Float32Array(18*4*count),3).setUsage(T.DynamicDrawUsage)
  const pos=lane(),colour=lane()
  geo.setAttribute('position',pos);geo.setAttribute('color',colour)
  const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.93,
   side:T.DoubleSide,forceSinglePass:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1})
  const guide=new T.Mesh(geo,mat)
  guide.visible=false;guide.name='rearGuide';guide.frustumCulled=false;guide.renderOrder=14
  parent.add(guide)
  const q={}
  let last=null,alarm=0
  function clear(){
   guide.visible=false;last=null;alarm=0
  }
  function update(s,c,steer){
   const d=s.district,t=s.elapsed
   if(last&&last.d===d&&t-last.t<.09&&Math.abs(steer-last.steer)<.027&&
    Math.hypot(last.x-c.x,last.z-c.z)<local(.14))return last.gap
   const {gap,points}=trace(d,c,steer,StreetUnits)
   last={d,t,x:c.x,z:c.z,steer,gap}
   let n=0
   const half=car.w/2,w=local(.036)
   // Only sample the ground twice per row. Each rail and the range
   // marks share one cross slope, even on a driveway or bridge.
   function row(p){
    const si=Math.sin(p.yaw),co=Math.cos(p.yaw)
    const x=p.x-car.l*.5*si,z=p.z-car.l*.5*co
    d.contact(x-half*co,z+half*si,q)
    const right=q.y+local(.042)
    d.contact(x+half*co,z-half*si,q)
    const left=q.y+local(.042)
    return {x,z,si,co,y:(left+right)*.5,bank:(left-right)/car.w}
   }
   function vertex(p,x,dz,color){
    pos.setXYZ(n,p.x+x*p.co-dz*p.si,p.y+x*p.bank,p.z-x*p.si-dz*p.co)
    colour.setXYZ(n++,color.r,color.g,color.b)
   }
   function strip(p,r,x,y,width,col){
    vertex(p,x,0,col);vertex(p,y,0,col);vertex(r,y,width,col)
    vertex(r,y,width,col);vertex(r,x,width,col);vertex(p,x,0,col)
   }
   let prev=row(points[0])
   for(let i=1;i<points.length;i++){
    const r=row(points[i]),end=gap!=null&&i===points.length-1
    const col=colors[i<=4?0:i<=10?1:2]
    for(const side of [-1,1]){
     strip(prev,r,side*(half-w),side*(half+w),0,col)
     if(end||i===4||i===10||i===count)strip(r,r,side*half,side*(half-local(end?.49:.28)),2*w,end?colors[0]:col)
    }
    prev=r
   }
   guide.visible=n>0;geo.setDrawRange(0,n)
   pos.needsUpdate=colour.needsUpdate=true
   if(gap!=null&&gap<2.25&&t>=alarm&&s.speed<local(-.025)){
    WorldAudio.play('parking')
    alarm=t+Math.max(.14,.34*gap)
   }
   return gap
  }
  return {clear,update}
 }
 return {create,pose,trace}
})()
if(typeof module!=='undefined')module.exports=ParkGuide
