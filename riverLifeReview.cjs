// Fixed real city views for river/sea colour, tidal banks and spring seams.
const run=require('./transitHarness.cjs')
const [out,which='sample',device='desktop',game]=process.argv.slice(2)
run(async({page,init,save})=>{
 await init(10026,false)
 const town=await page.evaluate(()=>{
  const mouths=land.filter(c=>c.river?.mouth),springs=land.filter(c=>c.river?.source)
  const pick=mouths.map(c=>{
   const o=c.down,j=o.near.indexOf(c),a=o.pts[j],b=o.pts[(j+1)%o.pts.length]
   const width=channelRadius(c.river,48)
   return [c.id,a.distanceTo(b)*R/width,c.flow,width,+(Math.abs(c.v.y)).toFixed(2),c.i]
  }).sort((a,b)=>a[1]-b[1])
  return {count:mouths.length,chosen:[pick[0],pick[2],pick[Math.floor(pick.length*.33)],pick[Math.floor(pick.length*.68)],pick.at(-1)],springs:springs.slice(0,4).map(c=>c.id),lakes:land.filter(c=>lakeIndex(c)>=0).slice(0,8).map(c=>c.id)}
 })
 console.log(JSON.stringify(town))
 const ids=which==='sample'?[...town.chosen.map(t=>t[0]),town.springs[0],0,38095,89094]:which.split(',').map(Number)
 for(const id of ids){
  const info=await page.evaluate(id=>{
   activate(byId.get(id));flight=null;center.copy(currentCell.v)
   const d=district(currentCell),c=d.c,line=d.waterLine,river=c.river
   for(const n of c.near)if(n.r>=0)district(n).born=0
   if(!d.buildings)buildModels(d)
   d.bldBorn=0
   const i=river?.mouth?48:river?.source?0:26
   const j=river?.mouth?c.near.indexOf(c.down):-1
   const a=j>=0&&localPoint(c,c.pts[j]),b=j>=0&&localPoint(c,c.pts[(j+1)%c.pts.length])
   const pt=j>=0?mix(a,b,.5):line?line[i]:d.lake?.center
   if(!pt)return
   const dir=line?line[Math.min(48,i+3)].clone().sub(line[Math.max(0,i-3)]).normalize().negate():V(.6,0,1)
   // Keep the same lens across revisions even when the last bend moved.
   if(j>=0){
    dir.set(a.z-b.z,0,b.x-a.x).normalize()
    if(dir.dot(pt)>0)dir.negate()
   }
   const z=line?440:Math.min(624,3400/d.lake.rx)
   cameraAt(d,pt,{aim:dir,angle:.31,tilt:.14,z,anchor:.07})
   const q=river?.mouth?'delta':river?.source?'spring':river?'flow':'lake'
   tickCity(4);return [id,q,title(id),river?d.channelWidths[i]:d.lake.rx]
  },id)
  if(!info)continue
  console.log(info)
  await save(info[1]+'-'+id+'.jpg',3)
 }
},{out,mobile:device==='mobile',width:device==='mobile'?420:1120,height:device==='mobile'?760:810,game}).catch(e=>{console.error(e);process.exitCode=1})
