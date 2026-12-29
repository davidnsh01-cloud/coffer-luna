// Cold and interrupted construction of the very same adjacent towns.
// Check site reservations, rendered roads and every static instance.
// Then compare the near grass to a control which eagerly grows every patch.
const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
const [mode='desktop',game='Selene.html']=process.argv.slice(2)
const mobile=mode==='mobile'
run(async({page,init})=>{
 await init(148050,true,13)
 const result=await page.evaluate(()=>{
  auto=false;StreetPlay.open();tickCity(6,38)
  if(!StreetPlay.state?.ready)throw Error('No street')
  // Renderer frustum checks run *after* the street visibility partition.
  // Turning around can bring back any tree, not just the first prefix.
  function checkCrowns(){
   const sphere=new T.Sphere(),transform=new T.Matrix4()
   let covered=0
   for(const mesh of StreetPlay.state.d.woodsGroup.children)if(mesh.farCrown){
    const whole=mesh.boundingSphere
    if(!whole)throw Error('Missing bounds for distant crowns')
    if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere()
    for(let i=0;i<mesh.instanceMatrix.count;i++){
     mesh.getMatrixAt(i,transform)
     sphere.copy(mesh.geometry.boundingSphere).applyMatrix4(transform)
     if(!(sphere.center.distanceTo(whole.center)+sphere.radius<=whole.radius+.0001))
      throw Error('Distant forest clipped to the first camera view '+[i,mesh.count,mesh.instanceMatrix.count])
     covered++
    }
   }
   if(covered<14)throw Error('No distant crowns in fixture')
  }
  function finishJobs(){
   if(activeJob){drain(activeJob.iter);activeJob=null}
   jobsQueue.length=0
  }
  // Finishing a pending road sync outside frame() can rebuild the woods.
  // Check both rendered frames, never the gap before Sight.scenery runs.
  const tile=StreetPlay.state.d,previous=tile.woodsGroup
  checkCrowns()
  finishJobs()
  if(tile.woodsGroup===previous){
   tile._needsSync=true
   drain(prepareTile(tile.c,2,tile))
  }
  if(tile.woodsGroup===previous)throw Error('No forest refresh in fixture')
  tickCity(1,38)
  checkCrowns()
  finishJobs()
  // A numeric typed array cannot hold Vector3s. Check the highlight
  // points and compare the accelerated test to a complete edge scan.
  function outlineCheck(d){
   const spans=d.ps.flatMap(p=>p.railStrip||[])
   let points=0
   for(const p of d.publicSites){
    const ring=CivicLand.outline(p)
    for(const [i,v] of ring.entries()){
     if(!v.isVector3||!Number.isFinite(v.x+v.y+v.z))throw Error('Bad park outline '+d.c.id)
     spans.push([v,ring[(i+1)%ring.length],.084])
     points++
    }
   }
   let checks=0
   for(const [i,[p]] of spans.entries())for(const shift of [.04,.22,1.2]){
    const a=p.clone().add(V(shift,0,-shift*.5)),b=a.clone().add(V(.15,0,.075)),w=.008+(i%7)*.02
    const slow=d.onGrounds(a.x,a.z,w)||d.onGrounds(b.x,b.z,w)||spans.some(([x,y,r])=>
     segPointDist(a.x,a.z,b.x,b.z,x.x,x.z)<w+r||segPointDist(x.x,x.z,y.x,y.z,a.x,a.z)<w+r||
     segPointDist(x.x,x.z,y.x,y.z,b.x,b.z)<w+r)
    if(slow!==d.reservedSite(a,b,w))throw Error('Missed boundary '+[d.c.id,i,shift])
    checks++
   }
   return {points,checks}
  }
  const index=current().ps.findIndex(p=>p.publicLand?.rim)
  if(index<0)throw Error('Missing park in fixture')
  highlight(index)
  if(!mark.geometry.attributes.position.array.every(Number.isFinite))throw Error('Invalid selection')
  hideMark()
  function assemble(id,stream){
   const c=byId.get(id)
   if(cache.has(id))drop(cache.get(id))
   let land=0,models=0
   // Disturb the random stream between generator slices, as an unrelated
   // map change would. The placement of trees and facades must survive.
   seed=9123
   const build=stream?prepareTile(c,0):districtSteps(c)
   while(!build.next().done){
    if(stream)seed=1+land*143
    if(++land>9000||cache.has(id))throw Error('Published partial district '+id)
   }
   const d=cache.get(id)
   if(!d)throw Error('Missing terrain '+id)
   const houses=stream?prepareTile(c,1,d):modelSteps(d)
   while(!houses.next().done){
    if(stream){
     seed=30+models*191
     if(d.buildings&&(!d.inProgress||d.buildings.visible))throw Error('Visible partial district '+id)
    }
    if(++models>9000)throw Error('Unbounded build')
   }
   if(!d.buildings||d.inProgress)throw Error('Missing models')
   const arrays=[]
   for(const obj of [d.pavement,d.range,d.buildings,d.woodsGroup,d.bore])obj?.traverse(m=>{
    const geo=m.geometry
    if(!geo)return
    for(const a of [geo.index,geo.attributes.position,geo.attributes.color,m.instanceMatrix,m.instanceColor]){
     if(!a)continue
     arrays.push(a.array.slice())
    }
   })
   const point=v=>v?[v.x,v.y,v.z]:null
   const sites=d.ps.map(p=>[p.k,point(p._spot),point(p.facePoint),p.movedFrom,p._spotSetback,p.publicLand?.size])
   const exits=d.exits.map(t=>t?.map(point))
   return {id,land,models,arrays,parcels:d.ps.length,plan:JSON.stringify({sites,exits})}
  }
  const list=[]
  for(const id of [148026,148034,67018,10039]){
   const a=assemble(id,false),b=assemble(id,true)
   if(a.plan!==b.plan||a.arrays.length!==b.arrays.length)throw Error('Layout changed '+id+' '+a.arrays.length+'/'+b.arrays.length)
   let numbers=0
   for(let i=0;i<a.arrays.length;i++){
    const x=a.arrays[i],y=b.arrays[i]
    if(x.length!==y.length)throw Error('Array differs '+id+' '+i+' '+x.length+'/'+y.length)
    numbers+=x.length
    for(let j=0;j<x.length;j++)if(x[j]!==y[j])throw Error('Instance differs '+[id,i,j,x[j],y[j]])
   }
   list.push({id,parcels:a.parcels,numbers,...outlineCheck(cache.get(id)),sync:[a.land,a.models],staged:[b.land,b.models]})
   drop(cache.get(id))
  }
  return list
 })
 console.log(JSON.stringify(result))
 assert(result.every(q=>q.numbers>1000&&q.points>=80&&q.checks>=240))
 assert(result[0].staged[0]>result[0].sync[0]&&result[0].staged[1]>result[0].sync[1])
 const grass=await page.evaluate(()=>{
  const s=StreetPlay.state,d=s.d,eye=StreetPlay.localEye(),p=d.pass
  d.buildings.visible=true
  // In this throwaway profile build a second local grass layer without
  // either patch-level early out. Neither copy can enter a player save.
  const raw=natureLayer.toString(),reference=raw.replace(/if\(!couldShow\(district,X,Z,span,(true|false)\)\)continue/g,'')
  if((raw.match(/!couldShow\(/g)||[]).length!==2||reference.includes('!couldShow'))throw Error('Missing reference')
  const eager=Function('return ('+reference+')')()(),lazy=natureLayer()
  const a=eager.prime(),b=lazy.prime()
  let frames=0,tests=0,instances=0,old=0,fresh=0
  const surface=s.district.terrain,height=surface.height
  let calls=0
  surface.height=(...args)=>{calls++;return height.apply(surface,args)}
  try{
   for(const along of [p.lo-2.8,p.lo-.14,(p.lo+p.hi)/2,p.hi+1.72,p.hi+2.55]){
    const point=p.mid.clone().addScaledVector(p.axis,along)
    const floor=s.district.floor(point.x,point.z)
    const ride={...s,driving:true,car:{x:point.x,z:point.z}}
    const local=V(point.x,floor.y+.149,point.z)
    eye.position.copy(local).applyMatrix4(d.root.matrix)
    eye.up.copy(eye.position).normalize()
    for(let i=0;i<12;i++){
     const target=local.clone().add(V(Math.sin(i*Math.PI/6),i%4===3?.28:-.13,Math.cos(i*Math.PI/6)))
     eye.lookAt(target.applyMatrix4(d.root.matrix))
     eye.aspect=[16/9,390/844,844/390][i%3];eye.updateProjectionMatrix();eye.updateMatrixWorld(true)
     calls=0;eager.update(d,1800,ride);old+=calls
     calls=0;lazy.update(d,1800,ride);fresh+=calls
     frames++
     for(let j=0;j<a.children.length;j++){
      const x=a.children[j],y=b.children[j]
      if(x.count!==y.count||x.visible!==y.visible)throw Error('Missing grass '+[frames,j,x.count,y.count])
      if(!x.visible||!x.count)continue
      instances+=x.count
      for(const k of ['instanceMatrix','instanceColor']){
       const attr=x[k],other=y[k]
       if(!attr&&!other)continue
       for(let t=0;t<x.count*attr.itemSize;t++){
        if(attr.array[t]!==other.array[t])throw Error('Plant differs '+[frames,j,k,t])
        tests++
       }
      }
     }
    }
   }
  }finally{surface.height=height;a.removeFromParent();b.removeFromParent()}
  return {frames,tests,instances,old,fresh,gl:renderer.getContext().getError()}
 })
 console.log(JSON.stringify(grass))
 assert(grass.frames===60&&grass.instances>500&&grass.old>grass.fresh&&grass.fresh>0&&!grass.gl)
},{game,mobile}).catch(e=>{console.error(e);process.exitCode=1})
