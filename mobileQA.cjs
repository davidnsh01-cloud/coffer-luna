const {chromium}=require('playwright-core'),{pathToFileURL}=require('url')
;(async()=>{let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
let p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:3,extraHTTPHeaders:{}});let errors=[];p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-400))});await p.goto(pathToFileURL('Selene.html').href)
await p.waitForSelector('nav svg',{timeout:35000})
await p.evaluate(async()=>{activate(byId.get(0));center.copy(currentCell.v);bearing=0;await act('claim',null,0);flight=null;zoom=goal=270;hour=22;rate=0;dirty=true;setAsideHidden(true)})
await p.waitForFunction(()=>current()?._fx?.lampPool&&current()?.buildings&&!current().inProgress,null,{timeout:60000})
for(let h of [22,12,22]){
await p.evaluate(h=>{s.solarSeconds=(s.solarSeconds+(h-localSunHour)*30+720)%720;dirty=true},h)
await p.waitForFunction(h=>current()?._fx?.lampPool.visible===(h===22),h,{timeout:10000})
let lights=await p.evaluate(()=>[...cache.values()].filter(d=>d.root.visible&&d._fx?.lampPool).map(d=>d._fx.lampPool.visible))
if(!lights.length||lights.some(on=>on!==(h===22)))throw Error('district lighting mismatch')}
await p.evaluate(()=>{
let savedTime=systemTime,savedZoom=zoom,rayBefore=solarRay.clone()
for(let z of [.035,.14,1,180,1400]){zoom=z;systemTime+=10000;updateSun()
if(rayBefore.distanceTo(solarRay)>1e-5)throw Error('zoom changed local sun')}
zoom=savedZoom;systemTime=savedTime;updateSun()
let d=current(),parks=d.lots.filter(p=>isPark(p.k))
let savedSeed=seed
for(let k=1;k<E.types.length;k++){
let shapes=new Set()
for(let l=1;l<=4;l++){
let root=new T.Group(),signature=[];seed=42
const scratch={c:currentCell,works:[],flues:[]}
const height=building(scratch,root,k,l,1)
if(!Number.isFinite(height)||height<=0)throw Error('invalid model height '+k)
for(const w of scratch.works)for(const part of w.model.parts){
 const matrix=part.local.elements
 if(matrix.some(q=>!Number.isFinite(q)))throw Error('invalid model transform '+k)
 signature.push([part.geo.id,part.c.getHex(),...matrix])
}
root.updateMatrixWorld(true)
root.traverse(m=>{if(m.isMesh)signature.push([m.geometry.id,m.material.color.getHex(),...m.matrixWorld.elements])})
if(!signature.length)throw Error('missing model '+k)
shapes.add(JSON.stringify(signature))}
if(shapes.size!==4)throw Error('duplicate level '+k)}
seed=savedSeed
if(!parks.length)throw Error('no park')
for(let lot of parks)for(let i=0;i<100;i++){
let v=parkPoint(d,lot,i*.063),c=lot._spot||lot.v,r=Math.hypot(v.x-c.x,v.z-c.z)
const scale=d.step*plotScale(lot.k)*(lot._spotSetback??lot.setback??lot.fit??1)
// Use the yard datum shared by the pavement and the foundations.
const rise=scale*storeyScale(lot.k),top=surface(c,siteLevel(lot.k,rise)).y+.094*rise
if(!insideLot(lot,v)||r/scale<.75||r/scale>=Parkland.at(lot.green.rim,i*.063)||Math.abs(r/scale-Parkland.at(lot.green.radius,i*.063))>.001||Math.abs(v.y-top)>.001)throw Error('walk outside paved ring')}
if(sunlight(center)>0.01||sunlight(center.clone().negate())<.99)throw Error('sun direction')
})
console.log(await p.evaluate(()=>[renderer.getPixelRatio(),renderer.info.render.triangles,renderer.info.render.calls]))
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT,scale:'css'})
let upgraded=await p.evaluate(async()=>{
let d=current(),n=cur().lots.findIndex(([k,l])=>k===2&&l<4);s.towns[0].cash=10000
let ok=await act('build',n,2)
return [n,ok,d===current(),!!d.popGroup,d.popBorn]})
console.log(upgraded)
if(!upgraded[1]||!upgraded[2]||!upgraded[3])throw Error('upgrade failed')
await p.waitForFunction(()=>current()?.popBorn===0&&current()?.popGroup?.scale.y===1)
if(errors.length)throw Error(errors.join(' '))
}finally{await b.close()}})()
