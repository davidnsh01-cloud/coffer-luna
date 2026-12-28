// Walk the actual flight path in the standalone game. No substitute scenery.
const run=require('./transitHarness.cjs')
const [out,city='10026',n='4',mode='day',timing='']=process.argv.slice(2)
run(async({page,init,save})=>{
 await init(+city)
 const meta=await page.evaluate(async level=>{
  const t=cur(),net=E.network(t);t.cash=200000;t.peak=60000
  const i=t.lots.findIndex(([b],k)=>!b&&net.access[k]&&E.serviceFit(t,k)&&!t.sites?.[k]&&!t.fields?.[k]&&!t.zones?.[k])
  for(let j=0;j<level;j++)if(!await act('build',i,26))throw Error('build '+j)
  const home=current(),info=Regional.airport(t.id)
  const d=district(info.c),a=d.airport
  if(!a)throw Error('missing airport')
  if(!d.buildings)buildModels(d)
  const leg=a.station.lines[0]
  const start=leg.offset+(leg.a===a.station?0:leg.period/2)
  const patches=[d]
  for(const c of d.c.near){
   if(c.r<0)continue
   const q=localPoint(d.c,c.v)
   if(q.distanceTo(a.pos)>q.length()*.91)continue
   const n=district(c)
   if(!n.buildings)buildModels(n)
   patches.push(n)
  }
  for(const patch of patches){
   if(patch._needsSync)drain(prepareTile(patch.c,2,patch))
   patch.born=patch.bldBorn=0
   patch.root.updateMatrixWorld()
  }
  window.DEP={d,a,home,i,start}
  flight=null
  window.atFlight=(t,z,angle=.536,tilt=.421,night=false,focus='plane')=>{
   const {d,a,start,home,i}=DEP
   const o=Airfield.motion(a,t)
   simTime=start+t
   const p=home.ps[i]
   d.popGroup?.scale.set(1,1,1);d.popBorn=0
   home.popGroup?.scale.set(1,1,1);home.popBorn=0
   const apron=a.point(a.parkX|| (a.short?-2.125:-3.826),a.offset||0)
   const world=focus==='office'?[home,p._spot||p.v,p.facePoint.clone().sub(p._spot||p.v)]:[d,
    focus==='gate'?apron:focus==='all'?a.point(-1.84,0):a.point(o.x,o.z),a.xaxis.clone()]
   cameraAt(world[0],world[1],{aim:world[2],night,z,angle,tilt,anchor:focus==='all'?0:focus==='plane'?o.y+.218:.423})
   tickCity(2)
   return [t,o.stage,d.root.visible,a.root?.visible,a.now?.stage]
  }
  return {id:t.id,host:d.c.id,i,step:d.step,L:a.L,short:a.short,offset:a.offset,roads:a.feed?.dist,level:a.level,style:cafeStyle(d.c),check:atFlight(23,741)}
 },+n)
 console.log(JSON.stringify(meta))
 const list=mode==='night'?[[22,1137,-.48,.413,true,'gate'],[44,378,.29,.125,true,'all'],[12,3110,.52,.43,true,'office']]:
 timing?JSON.parse(timing):
 [[21,377,.18,.14,false,'all'],[21,1284,.441,.411,false,'gate'],[24.34,2446,1.238,.519,false,'plane'],[2,1353,1.09,.583,false],[45.66,1018,-.753,.245,false],[12,3200,.412,.347,false,'office']]
 for(const [j,spec] of list.entries()){
  console.log(await page.evaluate(spec=>atFlight(...spec),spec))
  await save('a'+j+'.png')
 }
},{out}).catch(e=>{console.error(e);process.exitCode=1})
