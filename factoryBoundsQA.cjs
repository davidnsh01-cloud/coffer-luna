// Validate local footprints at several points of the equipment cycles.
// Runs against the same module as Selene.html, without starting a live city.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:800,height:700}})
  await p.goto(pathToFileURL('Selene.html').href)
  await p.waitForSelector('nav svg',{timeout:55000})
  const results=await p.evaluate(()=>{
   const localTest={works:[],flues:[],factoryBatches:[],c:{i:1879},buildings:new T.Group()}
   const stats=[],boundsFailures=[],matrix=new T.Matrix4(),pos=V()
   // Use the same joints as the GPU update. Check the pallet on both
   // conveyors, capture, transport at height, release, empty return, and
   // reset behind the two shutters. Try eight orders per building.
   function verifyLine(model,mats,seed){
    const group=role=>model.joints.filter(j=>j.role===role)
    const part=role=>model.parts.find(p=>p.joint?.role===role)
    const load=group('pallet')[0],inlet=group('entryShutter')[0],outlet=group('exitShutter')[0]
    const cart=group('cart')[0],grab=group('grab')[0],forks=group('fork')
    if(!load||!inlet||!outlet||[cart,grab,forks.length===2].filter(Boolean).length!==1)throw Error('Incorrect yard '+seed)
    const top=new T.Box3(),p=V(),support=new T.Vector3()
    const job={seed},selected=model.parts.filter(a=>a.swatches)
    if(!selected.length||!selected.every(a=>a.joint===load&&a.swatches.length===4))throw Error('Untracked cargo')
    for(const a of model.parts)if(a.joint===load&&!a.mat.transparent){
     const v=a.geo.attributes.position
     for(let i=0;i<v.count;i++)top.expandByPoint(p.fromBufferAttribute(v,i).applyMatrix4(a.local))
    }
    const motion=[...model.joints.filter(j=>j.role||j===grab?.parent||j===forks[0]?.parent)]
    function sample(time){
     model.dispatch(time,job)
     for(const j of motion){
      const m=j.fn(mats[j.index],time,job)
      if(j.parent)m.premultiply(mats[j.parent.index])
     }
    }
    function at(j){return mats[j.index].elements}
    function check(ok,label){if(!ok)throw Error([seed,label,job.start,job.finish].join(' '))}
    const batches=new Set(),pickup=new Set()
    let duration=0
    for(let i=0;i<8;i++){
     const s=i*19
     sample(s)
     const batch=job.batch
     batches.add(batch)
     const x0=at(inlet)[12],x1=at(outlet)[12],dock=at(inlet)[14],y=at(load)[13]
     check(Math.abs(at(load)[12]-x0)<.0001&&x1-x0>.26,'wrong lane')
     let seen=0,latched=false,checked=false,accepted=false
     for(let j=0;j<456;j++){
      sample(s+j/24);duration++
      const [x,h,z]=at(load).slice(12,15)
      check(batch===job.batch,'visible change of finish')
      const passing=z+top.max.z>=dock-.017&&z+top.min.z<=dock+.026
      if(passing){
       const gate=job.transfer===0?inlet:outlet
       const frame=part(gate.role)
       matrix.multiplyMatrices(mats[gate.index],frame.local)
       check(Math.abs(x-at(gate)[12])<.0001&&matrix.elements[13]-matrix.elements[5]*.5>h+top.max.y-.002,'shutter intersects cargo')
       seen|=gate===inlet?1:2
      }
      if(job.inspect===1&&job.feed===1)checked=true
      if(job.accept===1&&job.transfer===1)accepted=true
      if(job.transfer>0&&job.transfer<1){
       check(checked,'moved before inspection')
       if(!latched)pickup.add(j)
       latched=true
       check(z>.46&&job.feed===1&&!job.return&&!job.leave,'transfer before arrival')
       check(x>=x0&&x<=x1,'lateral travel')
       if(grab){
        const a=at(grab)
        check(Math.abs(a[12]-x)<.001&&Math.abs(a[14]-z)<.001&&Math.abs(a[13]-.031-(h+top.max.y))<.006&&h>y+.12,'airborne load detached')
       }else if(forks.length){
        for(const f of forks){
         const tine=model.parts.find(p=>p.joint===f)
         matrix.multiplyMatrices(mats[f.index],tine.local)
         support.setFromMatrixPosition(matrix)
         check(Math.abs(support.x-x)<.022&&Math.abs(support.z-z)<.065&&Math.abs(support.y+.0075-h-.025)<.003&&h>y+.084,'fork misaligned')
        }
       }else check(Math.abs(at(cart)[12]-x)<.001&&Math.abs(at(cart)[14]-z)<.001&&Math.abs(h-y)<.001,'cart misaligned')
      }
      if(job.leave>0)check(accepted&&!job.catch&&!job.fork&&job.lift===0&&job.transfer===1&&Math.abs(x-x1)<.001,'withdrawal before release')
      if(job.return>0)check(job.leave>.32,'carrier returning through load')
     }
     check(seen===3&&latched&&checked&&accepted&&!job.inspect&&!job.accept,'missed transfer')
     check(at(load)[14]+top.max.z<dock-.02&&!job.doorIn&&!job.doorOut&&!job.drive&&!job.travel&&!job.reach,'reset visible before idle')
    }
    check(batches.size===4&&pickup.size>=3,'identical dispatch')
    return duration
   }
   let poses=0
   for(let k of [10,20,21,23,24])for(let style=0;style<3;style++)for(let level=1;level<=4;level++){
    const p=new T.Group(),index=localTest.works.length
    p.position.x=index*2.5
    const height=Industry.add(localTest,p,k,level,index,style,false)
    const site=localTest.works[index],model=site.model
    const joints=model.joints.map(()=>new T.Matrix4())
    poses+=verifyLine(model,joints,index)
    let exceed=0,risky=null
    const positions=new T.Box3()
    const phases=76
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
      const attr=part.geo.getAttribute('position')
      for(let j=0;j<attr.count;j++){
       pos.fromBufferAttribute(attr,j).applyMatrix4(matrix)
       positions.expandByPoint(pos)
       const err=Math.max(Math.abs(pos.x)-1,Math.abs(pos.z)-1,pos.y-height-.02,-pos.y-.01)
       if(err>exceed){exceed=err;risky=[part.geo.type,part.c.getHexString(),...pos.toArray().map(x=>+x.toFixed(3))]}
      }
     }
    }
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
   if(plumes.length!==1||plumes[0].count!==localTest.flues.length*(handheld?14:23))throw Error('Plume batch mismatch')
   if(lod[0].instances>=lod[1].instances||lod[1].instances>=lod[2].instances)throw Error('LOD regression')
   return {models:stats.length,orders:stats.length*8,poses,lod,stacks:localTest.flues.length,boundsFailures}
  })
  console.log(JSON.stringify(results,null,1))
  if(results.boundsFailures.length)throw Error(results.boundsFailures.length+' out-of-bounds models')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
