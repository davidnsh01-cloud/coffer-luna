const run=require('./transitHarness.cjs'),path=require('path'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html',city='72078']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(+city,true,14)
 const snap=async name=>{if(out)await save('snow-'+mode+'-'+name+'.jpg',3)}
 const report=await page.evaluate(()=>{
  const d=current(),q=d.works.filter(f=>f.stove),site=q[0]
  if(!q.length)throw Error('winter houses not generated')
  window.targetHouse=site.index
  const v=d.lots[site.index]._spot||d.lots[site.index].v,dir=V(0,0,1).transformDirection(site.base)
  const trees=g=>g.children.reduce((s,m)=>s+(m.geometry?.userData.winter?m.instanceMatrix.count:0),0)
  cameraAt(d,v,{z:mobile?3150:3800,tilt:.32,anchor:.323,angle:.58,aim:dir.clone().negate()})
  tickCity(3)
  return {cold:!!d.c.snow,houses:q.length,expected:cur().lots.filter(([k])=>k===1).length,drifts:d.snowDrifts,forest:trees(d.woodsGroup),lots:trees(d.buildings),day:sunlight(center),particles:SnowWorld.particles?.visible}
 })
 console.log(report)
 assert(report.cold&&report.houses===report.expected&&report.forest>0&&report.drifts>0)
 await snap('home')
 await page.evaluate(()=>{const d=current(),v=d.lots[targetHouse]._spot||d.lots[targetHouse].v;cameraAt(d,v,{z:mobile?980:1680,tilt:.36,angle:.61,anchor:.42})})
 await snap('quarter')
 const farm=await page.evaluate(()=>{
  const d=current(),plots=d.lots.filter(p=>p.k===2&&p.fieldPlot?.length)
  const outside=d.lots.reduce((n,p)=>n+(p.k===2?p.fieldPlot?.length||0:0),0)
  let visible=0,crops=0,bad=0,panes=0
  const terrain=new Set(fieldSections.values())
  d.buildings.traverse(m=>{
   if(!m.isInstancedMesh)return
   const g=m.geometry
   if(g===greenhousePane)panes+=m.instanceMatrix.count
   if(!terrain.has(g))return
   crops+=m.instanceMatrix.count;visible+=m.count;g.computeBoundingBox()
   if(!Number.isFinite(g.boundingBox.max.y)||g.boundingBox.max.y<.09||!m.instanceMatrix.array.every(Number.isFinite))bad++
  })
  let covered=0,yards=0
  for(const b of d.hothouses){
   if(b.kind==='plot')covered+=b.rows
   else yards++
   if(!(b.top>2&&b.w>0&&b.h>0&&isFinite(b.x+b.z)))bad++
  }
  const t=cur(),net=E.network(t)
  const fixtures={...t,fields:{0:299}},access=net.access.slice()
  access[0]=true
  const crop=day=>E.fieldSupply({...fixtures,day},{...net,access})
  const summer=crop(9),winter=crop(22)
  if(winter.grain!==summer.grain||winter.food!==summer.food||outside&&winter.grain<1)bad++
  const p=plots.sort((a,b)=>b.fieldPlot.length-a.fieldPlot.length)[0]
  if(p){
   const v=p._spot||p.v
   cameraAt(d,v,{z:mobile?4650:5940,tilt:.51,angle:.76,anchor:.43,aim:p.facePoint.clone().sub(v).normalize().negate()})
  }
  return {outside,covered,crops,visible,panes,yards,winter,bad,farms:plots.length}
 })
 console.log('Winter fields',farm)
 assert(!farm.bad&&farm.covered===farm.crops&&farm.covered>=farm.outside&&farm.yards>=2*farm.farms&&farm.panes>=2*farm.covered)
 if(+city===72078)assert(farm.outside>0&&farm.visible>0)
 if(farm.farms)await snap('farm')
 await page.evaluate(()=>{StreetPlay.open();tickCity(6)})
 const spots=await page.evaluate(()=>{
  const s=StreetPlay.state
  const gates=s.d.works.filter(site=>site.stove).map(site=>{
   const e=s.d.lots[site.index].entryPlan
   const pos=V(e.x,e.sill,e.z).applyMatrix4(site.base)
   const v=V(e.dx,0,e.dz).transformDirection(site.base)
   return {pos,v,n:site.index}
  })
  window.snowAim=(i,shift=0,range=1.21,night=false)=>{
   const {pos,v,n}=gates[i%gates.length],s=StreetPlay.state
   const at=pos.clone().addScaledVector(v,range).addScaledVector(V(v.z,0,-v.x),shift)
   Object.assign(s.player,{x:at.x,z:at.z,yaw:Math.atan2(pos.x-at.x,pos.z-at.z),pitch:.119})
   s.walkY=null;captureTime(night);tickCity(4,41,0)
   return n
  }
  snowAim(0,.404)
  return {n:gates.length,ready:s.ready,flakes:SnowWorld.particles?.visible,day:sunlight(center),count:SnowWorld.particles?.geometry.attributes.position.count}
 })
 console.log(spots)
 assert(spots.ready&&spots.flakes)
 await snap('street')
 await page.evaluate(()=>snowAim(1,-.416,.895))
 await snap('stoop')
 await page.evaluate(()=>snowAim(0,.33,1.15,true))
 await snap('night')
 const indoors=await page.evaluate(()=>{
  StreetPlay.visit(targetHouse);tickCity(8)
  return {ready:!!Rooms.active,snow:!!SnowWorld.particles?.visible,floors:Rooms.active?.floors}
 })
 console.log(indoors);assert(indoors.ready&&!indoors.snow)
 await page.evaluate(()=>{StreetPlay.close();tickCity(2)})
 if(+city===72078){
  const detail=await page.evaluate(async()=>{
   const d=current(),t=cur(),net=E.network(t),tick=()=>tickCity(5)
   const plotSize=cell=>Math.abs(cell.reduce((sum,p,i)=>{const q=cell[(i+1)%cell.length];return sum+p.x*q.z-p.z*q.x},0))
   const empty=d.lots.flatMap((p,i)=>!t.lots[i][0]&&net.access[i]&&!t.fields?.[i]&&!t.sites?.[i]&&!t.zones[i]?[i]:[])
    .sort((i,j)=>plotSize(d.lots[j].cell)-plotSize(d.lots[i].cell))
   const i=empty[0],before=d.hothouses.filter(b=>b.kind==='plot').length,cash=t.cash
   if(!Number.isInteger(i)||!await act('field',[i],1))throw Error('Cannot open plot')
   rebuild();tick()
   const grown=current(),after=grown.hothouses.filter(b=>b.kind==='plot').length
   const size=cur().fields[i],spent=cash-cur().cash
   const university=empty[1]
   cur().lots[university]=[13,3];rebuild();tick()
   const college=!!current().works.find(w=>w.index===university)
   const street=streetDistrict(current())
   const fail=current().hothouses.filter(b=>!street.walls(b.x,b.z,.008)).length
   if(!await act('field',[i],0))throw Error('Cannot close plot')
   rebuild();tick()
   return {before,after,size,spent,college,fail,removed:!cur().fields[i],decor:!!SnowWorld.field(5).userData.winterBed}
  })
  console.log('Purchased hothouse',detail)
  assert(detail.size>=12&&detail.spent===12&&detail.after>detail.before&&detail.college&&detail.decor&&detail.removed&&!detail.fail)
 }
},{mobile,width:mobile?390:1096,height:mobile?844:699,game,out}).catch(e=>{console.error(e);process.exitCode=1})
