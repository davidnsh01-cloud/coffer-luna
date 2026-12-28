// Check every vertex of each city plan and the dynamic poses used at runtime.
// node districtBoundsQA.cjs [3,6,...]  (default: all DistrictPlans)
// Runs against the same module as Selene.html, without starting a live city.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:800,height:700}})
  await p.goto(pathToFileURL('Selene.html').href)
  await p.waitForSelector('nav svg',{state:'attached',timeout:55000})
  const results=await p.evaluate(filter=>{
   const localTest={works:[],flues:[],factoryBatches:[],c:{i:1879},buildings:new T.Group()}
   const stats=[],boundsFailures=[],matrix=new T.Matrix4(),pos=V()
   const list=filter?filter.split(',').map(Number):Object.keys(DistrictPlans.stages).map(Number),shapes=new Set(),parkErrors=[]
   for(let k of list)for(let style=0;style<3;style++)for(let level=1;level<=4;level++){
    const p=new T.Group(),index=localTest.works.length
    p.position.x=index*2.5
    const height=Industry.add(localTest,p,k,level,index,style,false)
    const site=localTest.works[index],model=site.model
    const metric=StreetEntry.metric(p.scale)
    const joints=model.joints.map(()=>new T.Matrix4())
    if(model.parts.length<42||!(height>0))throw Error([k,style,level,'empty model'])
    const sig=model.parts.reduce((n,a)=>Math.imul(n,31)+Math.round(1e4*(a.local.elements[13]+a.local.elements[14]))|0,0)
    if(shapes.has(sig))throw Error('Duplicate '+[k,style,level])
    shapes.add(sig)
    let exceed=0,risky=null,intrusion=null
    const positions=new T.Box3()
    const phases=model.joints.length?(model.dispatch?76:35):1
    for(let step=0;step<=phases;step++){
     for(const joint of model.joints){
      const t=step*19/phases,m=joint.fn(joints[joint.index],t,model.dispatch?.(t,{}))
      if(joint.parent)m.premultiply(joints[joint.parent.index])
     }
     for(const part of model.parts){
      if(part.mat.transparent||(!part.joint&&step>0))continue
      if(part.joint)matrix.multiplyMatrices(joints[part.joint.index],part.local)
      else matrix.copy(part.local)
      if(!matrix.elements.every(Number.isFinite)||Math.abs(matrix.determinant())<1e-14)throw Error('Singular '+[k,style,level,part.geo.type])
      if(!part.c.toArray().every(Number.isFinite))throw Error('NaN tint '+k)
      const attr=part.geo.getAttribute('position')
      for(let j=0;j<attr.count;j++){
       pos.fromBufferAttribute(attr,j).applyMatrix4(matrix)
       positions.expandByPoint(pos)
       if([6,30,31].includes(k)&&pos.y>.11&&pos.y<.395&&!intrusion){
        const r=Math.hypot(pos.x,pos.z)
        if(Math.abs(r-.715)<.091||Math.abs(pos.x)<.097&&pos.z>.616)intrusion=[k,style,level,part.c.getHexString(),...pos.toArray().map(x=>+x.toFixed(3))]
       }
       // Rotor tips sweep above the parcel. Use the physical radius
       // and a clearance floor, keeping the ordinary lot bound for the tower.
       let span=Math.abs(pos.x)-1
       if(k===3&&part.joint?.role?.includes('rotor')){
        const hub=joints[part.joint.index].elements
        const radius=part.joint.role==='wind rotor'?[8.8,11.6,14.6,17.35][level-1]:6.6
        const reach=Math.hypot((pos.x-hub[12])/metric.mx,(pos.y-hub[13])/metric.my)
        span=Math.max(reach-radius-.065,8*metric.my-pos.y,Math.abs(hub[12])-1)
       }
       const err=Math.max(span,Math.abs(pos.z)-1,pos.y-height-.02,-pos.y-.01)
       if(err>exceed){exceed=err;risky=[part.geo.type,part.c.getHexString(),...pos.toArray().map(x=>+x.toFixed(3))]}
      }
     }
    }
    if(intrusion)parkErrors.push(intrusion)
    if(risky)boundsFailures.push([k,style,level,risky])
    stats.push([k,style,level,model.parts.length,model.joints.length,model.flues.length])
   }
   Industry.finish(localTest,localTest.buildings,null)
   const lod=[134,329,1690].map(z=>{
    Industry.update(localTest,z,1.21,true)
    const batches=localTest.factoryBatches.filter(m=>m.visible)
    return {z,draws:batches.length,instances:batches.reduce((s,m)=>s+m.count,0),triangles:batches.reduce((s,m)=>s+m.count*((m.geometry.index||m.geometry.attributes.position).count/3),0)}
   })
   const plumes=localTest.factoryBatches.filter(m=>m.name==='factorySmoke')
   if(plumes.length!==Number(!!localTest.flues.length))throw Error('Empty/extra smoke mesh')
   if(lod[0].instances>=lod[1].instances||lod[1].instances>=lod[2].instances)throw Error('LOD regression')
   const counts=list.map(k=>{
    const a=stats.filter(row=>row[0]===k).map(row=>row[3])
    return [k,Math.min(...a),Math.max(...a)]
   })
   return {models:stats.length,counts,lod,stacks:localTest.flues.length,boundsFailures,parkErrors}
  },process.argv[2]||'')
  for(const [k,v] of Object.entries(results))console.log(k,JSON.stringify(v))
  if(results.parkErrors.length)throw Error('Park path obstructions')
  if(results.boundsFailures.length)throw Error(results.boundsFailures.length+' out-of-bounds models')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
