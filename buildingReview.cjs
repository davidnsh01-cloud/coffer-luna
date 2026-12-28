// Review at the same focal scale as normal play. Use isolated town
// data, normal modelSteps, real local sun, residents and traffic.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [out,request='stats',spec='1,2,4,5,7,8,9,11,13,14,16',city='55060',mode='']=process.argv.slice(2)
const kinds=spec==='all'?Array.from({length:32},(_,i)=>i+1):spec.split(',').map(Number)
const sample=request==='stats'
run(async({page,init,save})=>{
 await init(+city)
 const result=await page.evaluate(([kinds,sample])=>{
  const original=cafeStyle,d=current(), town=cur()
  let style=0
  cafeStyle=c=>c===d.c?style:original(c)
  const sites=d.ps.map((p,i)=>({p,i})).filter(({p})=>p.facePoint&&p.k===1&&p.carGate?.depth>.32)
  const {p:lot,i:index}=sites.sort((a,b)=>{
   const value=p=>p.v.length()*.06-p.frontA.distanceTo(p.frontB)+p.facePoint.distanceTo(p._spot||p.v)
   return value(a.p)-value(b.p)
  })[0]
  const pos=lot._spot||lot.v
  if(sample){
   const records=[]
   for(const k of kinds)for(style=0;style<3;style++)for(let l=1;l<=4;l++){
    const p=new T.Group(),tile={works:[],c:d.c,flues:[],ps:d.ps,factoryBatches:[]}
    p.plotOrigin=surface(pos,.038)
    p.safeTree=d.safeTree
    p.scale.setScalar(.736)
    const h=building(tile,p,k,l,index)
    p.scale.setScalar(1);p.updateMatrixWorld()
    let size=0
    const bound=new T.Box3(),body=new T.Box3(),base=new T.Box3()
    function include(geo,m){
     size++
     if(!geo.boundingBox)geo.computeBoundingBox()
     const b=geo.boundingBox.clone().applyMatrix4(m)
     const w=b.max.x-b.min.x,u=b.max.y-b.min.y,r=b.max.z-b.min.z
     if(!Number.isFinite(w+u+r))throw Error('Non-finite part '+[k,l,style])
     if(b.min.y<.07)base.union(b)
     if(w>.34&&u>.17&&r>.3&&b.max.y>.32&&geo===cube)body.union(b)
     bound.union(b)
    }
    p.traverse(m=>{if(m.isMesh)include(m.geometry,m.matrixWorld)})
    let motions=0,flat=0
    for(const site of tile.works){
     const model=site.model,joints=model.joints.map(()=>new T.Matrix4()),mat=new T.Matrix4()
     const t=16.25,job=model.dispatch?.(t,{})
     motions+=joints.length
     for(const j of model.joints){
      const m=j.fn(joints[j.index],t,job,14,false)
      if(j.parent)m.premultiply(joints[j.parent.index])
     }
     for(const part of model.parts){
      const local=part.joint?mat.multiplyMatrices(joints[part.joint.index],part.local):part.local
      include(part.geo,local)
      if(part.lod<2)flat++
     }
    }
    const dim=b=>b.getSize(V()).toArray().map(x=>+x.toFixed(3))
    if(!Number.isFinite(h)||!size)throw Error('Bad model '+[k,l,style])
    records.push({k,l,style,h:+h.toFixed(3),size,motions,flat,body:dim(body),all:dim(bound),base:dim(base)})
   }
   return {records}
  }
  const origin=pos.clone(),home=town.lots[index],visits=new Map()
  const geometry=streetMap(T,E,d.c),net=E.network(town)
  const far=town.lots.findIndex(([k],i)=>!k&&net.access[i]&&E.spaceportAllowed(town,i,geometry)&&
    E.serviceFit(town,i)&&!town.fields?.[i]&&!town.zones?.[i]&&!town.sites?.[i])
  const outlying=town.lots[far]
  let previousType
  window.reviewSite=({k,v,l,z,angle=.495,tilt=.177,night=false,anchor,t=8.6})=>{
   style=v
   // Changing use also changes the garage, planting and emergency apron.
   // Re-plan these as a normal build would, keeping the parcel and lens.
   const at=k===29?far:index
   if(at<0)throw Error('No serviced outlying spaceport plot')
   if(previousType===29&&k!==29)town.lots[far]=outlying
   if(k===29)town.lots[index]=home
   town.lots[at]=[k,l]
   rebuild(-1,previousType===k&&k!==7&&k!==14)
   previousType=k
   const d=current(),lot=d.ps[at],pos=lot._spot||lot.v
   if(lot.k!==k||!lot.h||!lot.facePoint)throw Error("Missing review parcel "+k)
   // Large public sites and rail stops can move to a frontage suited to
   // their function. A level or country change must not move them again.
   const planned=k===29||isPark(k)||k===25
   const fixed=planned?visits.get(k)||pos:origin
   if(pos.distanceTo(fixed)>.0001||Math.abs((lot._spotSetback??1)-1)>.0001)throw Error('Review parcel changed '+[k,v,l])
   visits.set(k,pos.clone())
   if(isPark(k)&&!lot.publicLand?.rim)throw Error('Missing public green')
   if(k===29&&!(lot.civicScale>=1.67))throw Error('Missing launch apron')
   if(k===7&&l>=3&&!lot.medical)throw Error('Missing ambulance bay')
   d.born=d.bldBorn=0
   const height=lot.h,aim=lot.facePoint.clone().sub(pos).normalize()
   cameraAt(d,pos,{night,z:z||Math.min(4480,6450/(height*.745+.75)),angle,tilt,aim,anchor:anchor??height*.445})
   simTime=t
   tickCity(4)
   return [k,v,l,+height.toFixed(2),d.works.find(x=>x.index===at)?.model.joints.length||0]
  }
  return {index}
 },[kinds,sample])
 if(sample){
  console.log(JSON.stringify(result))
  assert.equal(result.records.length,kinds.length*12)
  return
 }
 if(request==='seams'){
  // Move only the equality tie-break. A flash from two coplanar skins
  // changes a cluster of pixels even when neither sun nor camera moves.
  const cases=spec==='all'?kinds.flatMap(k=>[0,1,2].flatMap(v=>[1,2,3,4].flatMap(l=>[[k,v,l],[k,v,l,1]]))):
   [[1,0,3,1],[1,0,2],[1,2,1],[4,1,2],[5,2,3],[6,2,4],[7,0,1],[7,1,3,1],[9,2,3],[10,1,4,1],
    [11,0,2],[11,2,4,1],[16,2,1],[16,2,3],[17,0,1,1],[18,2,1,1],[25,2,1],[26,2,2],[28,0,3],[29,2,1],[30,0,3],[31,1,3],[32,0,1],[32,1,4],[32,2,4,1]]
  const rows=await page.evaluate(cases=>{
   const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
   const a=new Uint8Array(w*h*4),b=a.slice(),stride=Math.ceil(w/28)
   function color(target){
    renderer.render(scene,cam)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,target)
   }
   return cases.map(([k,v,l,back=0])=>{
    reviewSite({k,v,l,angle:back?-2.33:.534,tilt:back?.18:.239})
    const mats=new Set()
    scene.traverseVisible(o=>{
     if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material]){
      if(m?.depthTest&&m.depthWrite&&!m.transparent&&m.depthFunc===T.LessEqualDepth)mats.add(m)
     }
    })
    color(a)
    try{
     for(const m of mats)m.depthFunc=T.LessDepth
     color(b)
    }finally{for(const m of mats)m.depthFunc=T.LessEqualDepth}
    const bins=new Uint16Array(stride*Math.ceil(h/28))
    let changed=0,bright=0,peak=0
    for(let y=Math.ceil(h*.048);y<h*.94;y++)for(let x=Math.ceil(w*.12);x<w*.88;x++){
     const i=((h-1-y)*w+x)*4
     const delta=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
     if(delta<=12)continue
     changed++
     if(delta>42)bright++
     peak=Math.max(peak,++bins[Math.floor(y/28)*stride+Math.floor(x/28)])
    }
    return {k,v,l,back,changed,bright,peak}
   })
  },cases)
  console.log(JSON.stringify({tested:rows.length,rows}))
  // A few antialiased edge pixels are normal. Reject solid patches.
  assert.deepEqual(rows.filter(r=>r.peak>=24||r.bright>=24||r.changed>=128),[])
  return
 }
 console.log(result)
 const tasks=[]
 if(request==='scale'){
  // Constant orthographic scale, azimuth and ground datum. A taller
  // roof must not cause the other storeys to shrink in the review.
  for(const k of kinds)for(let v=0;v<3;v++)for(let l=1;l<=4;l++)
   tasks.push({k,v,l,z:2480,angle:.383,tilt:.209,anchor:1.082,night:false})
 }else if(request==='album'){
  // Identical lens for the four upgrade levels of a given type. The
  // neighbourhood take (transitTake) keeps the same scale across types.
  const lens={1:4690,2:4770,4:2845,5:3910,7:3760,8:3970,9:2790,11:4390,13:3980,14:4270,16:3310}
  for(const k of kinds)for(let v=0;v<3;v++)for(const night of [false,true])for(let l=1;l<=4;l++){
   const z=lens[k],angle=night?-.388:.497,tilt=night?.195:.218
   tasks.push({k,v,l,angle,tilt,z,night})
  }
 }else if(request.startsWith('['))tasks.push(...JSON.parse(request))
 else {
  const [v,l,angle,night,z,tilt]=request.split('/').map(Number)
  for(const k of kinds)for(const region of v<0?[0,1,2]:[v])for(const level of l?[l]:[1,2,3,4])
   tasks.push({k,v:region,l:level,angle,night:!!night,z,tilt})
 }
 for(const opt of tasks){
  const a=await page.evaluate(opt=>reviewSite(opt),opt)
  console.log(a)
  await save((opt.name||[opt.k,opt.v,opt.l,opt.night?1:0].join('-'))+(request==='album'||request==='scale'?'.jpg':'.png'))
 }
},request==='seams'?{width:660,height:636,mobile:mode==='touch'}:{out,width:mode==='phone'?390:mode==='full'?1330:request==='album'?1152:920,height:mode==='phone'?844:mode==='full'?1080:request==='album'?900:721,mobile:mode==='phone'}).catch(e=>{console.error(e);process.exitCode=1})