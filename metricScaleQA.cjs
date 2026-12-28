// Measure the built meshes in metric space. Catches double scaling, offset
// grips, empty space under stairs and tyres outside their parking envelope.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const game=process.argv[2]&&process.argv[2]!=='-'?process.argv[2]:'Selene.html',mobile=process.argv.includes('mobile')
function survey(){
 const d=current(),M=StreetUnits.metres
 const report={plans:0,types:{},grips:0,treads:0,range:{},bad:[],totalBad:0,cars:{}}
 const ok=(pass,...why)=>{if(!pass){report.totalBad++;if(report.bad.length<14)report.bad.push(why)}}
 const range=(name,n)=>{
  const r=report.range[name]??=[Infinity,-Infinity]
  r[0]=Math.min(r[0],n);r[1]=Math.max(r[1],n)
 }
 const box=(a,m,half=.5)=>{
  for(let x of [-half,half])for(let y of [-half,half])for(let z of [-half,half])
   a.expandByPoint(V(x,y,z).applyMatrix4(m))
  return a
 }
 // Probe a 41 cm wide strip at the centre of each walking surface,
 // including fixtures too small to become a collision wall.
 function floors(w,p,lot,k,l,v){
  const e=w.model.entryPlan,b=lot.stoop
  if(!b)return
  const {sx,sy}=StreetEntry.metric(p.scale)
  const ground=new T.Matrix4().makeScale(sx,sy,sx)
   .multiply(new T.Matrix4().makeRotationY(-Math.atan2(e.dx,e.dz)))
   .multiply(new T.Matrix4().makeTranslation(-e.x,-e.sill,-e.z))
  const shell=streetShell(p)
  for(const q of [...shell,...w.model.parts]){
   if(q.geo!==cube||q.joint||q.tread)continue
   const mat=ground.clone().multiply(q.local)
   const bb=box(new T.Box3(),mat),min=bb.min,max=bb.max
   if(min.z>b.reach-.022||max.z<.25||min.x>.205||max.x<-.205||max.y<-b.tall*b.rise||min.y>1.90)continue
   for(let j=0;j<b.tall;j++){
    const step=b.steps[j],y=-j*b.rise
    const e=mat.elements
    if(min.z>=step.to-.02||max.z<Math.max(.27,step.from+.02)||min.y>y+1.90||max.y<=y+.023)continue
    if(Math.abs(e[1])+Math.abs(e[9])>.018)continue
    let inside=false
    const inv=mat.clone().invert()
    for(const x of [-.205,0,.205])for(let a=Math.max(.27,step.from+.019,min.z+.002);a<=Math.min(step.to-.016,max.z);a+=.026){
      const t=V(x,(max.y+min.y)*.5,a).applyMatrix4(inv)
      if(Math.abs(t.x)<=.5&&Math.abs(t.z)<=.5){inside=true;break}
    }
    if(!inside)continue
    ok(false,'obstruction above step',k,v,l,j,V().setFromMatrixPosition(q.local).toArray())
    break
   }
  }
 }
 function checkDoor(w,p,lot,k,l,v){
  const t=[k,l,v,+p.scale.x.toFixed(3)],m=w.model,e=m.entryPlan,E=e?.entry
  ok(E,'no dimensions',t)
  if(!E)return
  const {sx,sy}=StreetEntry.metric(p.scale),yaw=Math.atan2(e.dx,e.dz)
  const ground=new T.Matrix4().makeScale(sx,sy,sx)
   .multiply(new T.Matrix4().makeRotationY(-yaw))
   .multiply(new T.Matrix4().makeTranslation(-e.x,-e.sill,-e.z))
  const [base,arm,height,offset,turn,depth=0,slide=0]=e.grip
  const grasp=(f,s)=>{
   const u=smooth(0,1,f),a=u*turn,c=Math.cos(a),sn=Math.sin(a)
   return V((base+arm*c+s*offset*sn+slide*u)*sx,height*sy,(depth+s*offset*c-arm*sn)*sx)
  }
  const parts=m.parts.filter(part=>part.geo===cube&&part.joint&&/door|entrance|lobby glass/.test(part.joint.role))
  const job=m.dispatch?.(7,{})||{}
  const stage=(j,f)=>j.fn(new T.Matrix4(),7,job,23,false,f)
  // Select the moving panel by its actual handle. Some sites have several
  // secondary gates on the back or sides sharing the same animation name.
  let door=null
  for(let f of [0,.48,1])for(const side of [1,-1]){
   let best=Infinity,joint
   const aim=grasp(f,side)
   for(const q of parts){
    if(door&&q.joint!==door)continue
    const a=stage(q.joint,f).multiply(q.local).premultiply(ground)
    const pt=aim.clone().applyMatrix4(a.clone().invert())
    pt.clampScalar(-.5,.5).applyMatrix4(a)
    const err=aim.distanceTo(pt)
    if(err<best){best=err;joint=q.joint}
   }
   door??=joint
   ok(best<.002,'gap at grip',t,side,f,best)
   range('handGap',best);report.grips++
  }
  const frame=new T.Box3()
  for(const q of parts)if(q.joint===door)box(frame,stage(q.joint,0).multiply(q.local).premultiply(ground))
  const h=frame.max.y-frame.min.y,span=(frame.max.x-frame.min.x)*(E.kind==='hinge'?1:2)
  range('handle',height*sy)
  ok(Math.abs(height*sy-E.grip)<.002&&E.grip>=.94&&E.grip<=1.08,'grip',t,E.grip)
  if(E.kind!=='barn'){
   range('height',h);range('width',span)
   ok(h>=2.05&&h<=2.24&&Math.abs(E.height-h)<.015,'height',t,h)
   ok(span>=.825&&span<=2.09&&Math.abs(E.width-span)<.018,'width',t,span,E.width)
   ok(Math.abs(frame.min.y)<.01,'sill',t,frame.min.y)
  }else ok(h>=2.3&&h<=3.85,'barn',t,h)
  const b=lot.stoop
  if(!b)return
  const faces=streetShell(p).filter(q=>q.tread)
  ok(faces.length===b.steps.length,'missing solids',t,faces.length,b.steps.length)
  const footprints=faces.map(a=>box(new T.Box3(),a.local.clone().premultiply(ground)))
  let prev=0,end=0
  for(let j=0;j<b.steps.length;j++){
   const stair=b.steps[j],solid=footprints[j]
   if(!solid)continue
   const top=solid.max.y
   ok(Math.abs(prev-top-(j?b.rise:0))<.001,'riser',t,j,prev,top,b.rise)
   ok(solid.min.y<-b.tall*b.rise-.03&&solid.min.z<=end+.001,'overhang',t,j)
   ok(solid.max.z-solid.min.z>=(j?.28:.76),'shallow tread',t,j)
   ok(solid.max.x-solid.min.x>E.width+.14,'narrow tread',t,j)
   const probe=b.origin.clone().addScaledVector(b.f,(stair.from+stair.to)*.5/M)
   ok(Math.abs((StreetEntry.support(b,probe.x,probe.z)-b.origin.y)*M-top)<.001,'feet',t,j)
   ok(Math.abs((stair.y-b.origin.y)*M-top)<.001,'drawn tread',t,j)
   report.treads++;prev=top;end=solid.max.z
  }
  range('rise',b.rise);range('going',b.going)
  ok(b.rise>0&&b.rise<=.17101&&b.going>=.28,'steep',t,b.rise,b.going)
 }
 for(let v=0;v<3;v++){
  const c=land.find(c=>cafeStyle(c)===v&&!c.snow)
  for(let k=1;k<E.types.length;k++)if(!isPark(k)){
   for(let l=1;l<=4;l++)for(const fit of [.82,1]){
    const i=1,tile={c,works:[],lots:[{},{k}],flues:[],step:3.06},p=new T.Group()
    const size=tile.step*plotScale(k)*fit,rise=siteRise(k,size)
    p.scale.set(size,rise,size)
    p.position.copy(p.plotOrigin=surface(V(2.8,0,1.1),siteLevel(k,rise)))
    p.rotation.y=l*.73+v*.538
    building(tile,p,k,l,i)
    floors(tile.works[0],p,tile.lots[i],k,l,v)
    checkDoor(tile.works[0],p,tile.lots[i],k,l,v)
    report.types[k]=(report.types[k]||0)+1;report.plans++
   }
  }
 }
 for(const a of d.fleet.people){
  if(a.age>=18)range('adult',StreetPeople.stature(a))
  if(a.age<13)range('child',StreetPeople.stature(a))
 }
 for(const name of ['A','B','C','taxi0','taxi1','taxi2']){
  const model=passengerBatches.get(name)||(name.length===1?makePassenger(name):makeTransport(name))
  const b=new T.Box3(),rigid=new T.Box3(),wheel=new T.Box3()
  for(const m of model.meshes){
   const {position:p,wheelHub:t}=m.geometry.attributes
   for(let j=0;j<p.count;j++){
    const a=V().fromBufferAttribute(p,j).multiplyScalar(model.fit.z*M)
    b.expandByPoint(a)
    if(a.y<.59||t.getZ(j)>0)rigid.expandByPoint(a)
    if(t.getX(j)>0&&t.getY(j)>0)wheel.expandByPoint(a)
   }
  }
  const ext=b.getSize(V()),w=rigid.getSize(V()).x,wh=wheel.getSize(V())
  report.cars[name]=[ext.z,w,ext.x,ext.y,wh.y,wh.z]
  ok(Math.abs(wh.y-wh.z)<.006&&wh.y>.54&&wh.y<.76,'wheel',name,wh)
  ok(Math.abs(ext.z-cityCar.l*M)<.013&&Math.abs(w-cityCar.w*M)<.025,'body',name,ext.z,w)
  ok(ext.x<=2.14&&ext.y>=1.39&&ext.y<=(name.length===1?1.69:1.94),'bounds',name,ext)
 }
 return report
}
function street(){
 auto=false
 const d=current()
 d.born=d.bldBorn=0
 StreetPlay.open();tickCity(7,1000/60,0)
 const st=StreetPlay.state,M=StreetUnits.metres,dd=st.district
 const lot=d.lots[14],b=lot.stoop
 const view=StreetPlay.eye().position.clone().applyMatrix4(d.root.matrixWorld.clone().invert())
 const e=(view.y-dd.floor(view.x,view.z).y)*M
 const profile=[],bump=[]
 for(const x of [0,-.21,.21]){
  for(let i=0;i<b.steps.length;i++){
   const h=b.steps[i],delta=(h.from+h.to)*.5
   const a=b.origin.clone().addScaledVector(b.f,delta/M).addScaledVector(V(b.f.z,0,-b.f.x),x/M)
   const hit=dd.contact(a.x,a.z)
   profile.push([(b.origin.y-hit.y)*M,dd.walls(a.x,a.z,StreetUnits.local(.227))])
   bump.push(Math.abs((hit.y-h.y)*M))
  }
 }
 const post=new T.Group();signalPost(post)
 const sign=new T.Box3().setFromObject(post,true).getSize(V()).multiplyScalar(M)
 return {city:d.c.id,k:lot.k,eye:e,land:b.depth,steps:b.tall,rise:b.rise,display:lot.entryPlan.entry,profile,bump,signal:sign.toArray()}
}
function measureVehicle(){
 const c=scene.getObjectByName('tourCar'),R=c.matrixWorld.clone().invert(),M=StreetUnits.metres
 let all=new T.Box3(),solid=new T.Box3(),body=new T.Box3(),wheels=new T.Box3()
 c.traverseVisible(o=>{
  if(!o.isMesh||!o.geometry?.attributes.position||o.material.isShaderMaterial||o.geometry.type==='PlaneGeometry')return
  const b=new T.Box3(),m=o.matrixWorld.clone().premultiply(R)
  const q=o.geometry.attributes.position
  for(let i=0;i<q.count;i++){
   const a=V().fromBufferAttribute(q,i).applyMatrix4(m).multiply(c.scale).multiplyScalar(M)
   b.expandByPoint(a)
   if(a.y<.74&&a.y>.20&&Math.abs(a.z)>.85)body.expandByPoint(a)
  }
  if(/(front|rear)(Left|Right)/.test(o.parent.name))wheels.union(b)
  if(!o.material.transparent)solid.union(b)
  all.union(b)
 })
 const dims=b=>b.getSize(V()).toArray().map(x=>+x.toFixed(3))
 return {all:dims(all),solid:dims(solid),body:dims(body),wheels:dims(wheels),top:all.max.y,low:all.min.y}
}

run(async({page,init})=>{
 await init(49030,true,14)
 const road=await page.evaluate(street),car=await page.evaluate(measureVehicle)
 const plan=await page.evaluate(survey)
 const near=(a,b,tol)=>assert.ok(Math.abs(a-b)<=tol,JSON.stringify({actual:a,target:b,tol}))
 console.log(JSON.stringify({mobile,road,car,plan},(_,x)=>typeof x==='number'?+x.toFixed(5):x))
 assert.equal(road.k,11);near(road.eye,1.6,.001)
 near(road.signal[1],3.32,.03)
 near(road.display.height,2.20,.001);near(road.display.grip,1.01,.001)
 assert.equal(road.steps,3);assert.ok(road.land>=1)
 assert.ok(road.rise>.125&&road.rise<.135)
 assert.ok(road.bump.every(h=>h<.012))
 assert.ok(road.profile.every(([,blocked])=>!blocked))
 near(car.low,0,.001);near(car.body[0],1.805,.005)
 near(car.all[0],2.05,.006);near(car.all[1],1.47,.006);near(car.all[2],4.07,.006)
 near(car.wheels[0],1.805,.005);near(car.wheels[1],.61,.007)
 assert.ok(plan.plans>=696&&plan.grips===plan.plans*6&&plan.treads>1000)
 assert.deepEqual(plan.bad,[]);assert.equal(plan.totalBad,0)
 console.log('Metric scale verified',mobile?'touch':'desktop')
},{game,mobile}).catch(e=>{console.error(e);process.exitCode=1})
