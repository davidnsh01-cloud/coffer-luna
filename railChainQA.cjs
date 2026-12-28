// Multi-stop service, same train across both halves of intermediate stops.
// Independent of the camera and of station/region cache eviction.
const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
const [out,device='desktop',origin='10026']=process.argv.slice(2)
const mobile=device==='mobile'
run(async({page,init,save})=>{
 await init(+origin)
 const setup=await page.evaluate(async()=>{
  const t=cur()
  t.cash=2e6;t.peak=74000
  const net=E.network(t)
  const i=t.lots.findIndex(([k],i)=>!k&&net.access[i]&&E.serviceFit(t,i)&&!t.sites?.[i]&&!t.fields?.[i]&&!t.zones?.[i])
  if(i<0||!await act('build',i,25))throw Error('no station')
  const d=district(currentCell)
  const l=Regional.stop(d,i).lines.find(l=>l.source==='regional')
  if(!l)throw Error('no regional train')
  window.chainTest={l,i,origin:d.c.id}
  simTime=l.offset+1.98
  rate=0;tickCity(3)
  dlg.close();hideMark();flight=null;selected=-1;lot(i)
  document.body.classList.remove('filming')
  return {name:l.uid,route:l.stops.map(p=>nameOf(p.id)),calls:l.calls.map(c=>Math.round(c.eta)),length:l.length}
 })
 console.log(JSON.stringify(setup))
 assert.ok(setup.route.length>=4)
 const toggle=page.locator('dialog .trainStops summary').first()
 if(mobile)await toggle.tap()
 else await toggle.click()
 const review=await page.evaluate(()=>{
  tickCity(2)
  const rows=[...dlg.querySelectorAll('.trainStops>div')]
  const {l}=chainTest
  const n=rows.length
  return {n,ok:rows.every((q,i)=>q.textContent.includes(nameOf(l.stops[i].id))&&q.querySelector('small').textContent.includes('с')),fit:dlg.scrollWidth<=dlg.clientWidth+2}
 })
 console.log(review)
 assert.ok(review.fit&&review.ok&&review.n===setup.route.length)
 if(out)await page.screenshot({path:require('node:path').join(out,'timetable-'+device+'.png')})
 const ride=await page.evaluate(()=>{
  const {l}=chainTest
  dlg.close();hideMark();flight=null;selected=-1
  document.body.classList.add('filming')
  const tracks=l.parts.map(leg=>{
   const d=district(leg.c)
   d.bldBorn=d.born=0
   const r=d.rail.find(r=>r.leg===leg)
   if(!r)throw Error('missing '+leg.c.id)
   return {d,r}
  })
  let samples=0,waits=0,seams=0,worst=0,distance=0,front=0
  let prev
  for(let i=0;i<=l.period*16;i++){
   const now=l.offset+i/16,tmp=Regional.phase(l,now)
   const pass=tracks.map(({r})=>Railway.ride(r,now))
   const j=pass.findIndex(q=>q.active)
   if(pass.filter(q=>q.active).length!==1)throw Error('incorrect car count')
   const {d,r}=tracks[j],ride=pass[j]
   if(tmp.wait){
    if(ride.door>.9)waits++
    if(Math.abs(ride.s)>.001||r.stop!==tmp.stop)throw Error('platform mismatch')
   }else if(ride.door)throw Error('open during motion')
   const pt=r.position(ride.s).applyMatrix4(d.root.matrix)
   if(prev){
    const step=prev.pt.distanceTo(pt)
    worst=Math.max(worst,step)
    distance+=step
    if(prev.j!==j)seams++
    if(step>.36)throw Error('jump '+JSON.stringify([j,step,now,tmp.stop.id]))
   }
   prev={j,pt};samples++
  }
  for(const [i,c] of l.calls.entries())for(const eta of Regional.times(l,c.stop)){
   const t=l.offset+eta,pt=Regional.phase(l,t+2)
   if(Math.abs(Regional.clock(l,c.stop,t+2)-2)>.001||pt.stop!==c.stop||!pt.wait||
    Math.abs(Regional.arrival(l,c.stop,t-.5)-.5)>.0001)throw Error('local clock '+c.stop.id)
   const target=i+(pt.dir>0?1:-1)
   if(pt.next!==l.calls[target].stop)throw Error('bad onward stop')
   front++
  }
  chainTest.tracks=tracks
  return {samples,waits,seams,worst,distance,front}
 })
 console.log(JSON.stringify(ride))
 assert.ok(ride.waits>500&&ride.seams>=2*(setup.route.length-1))
 if(out){
  for(const j of [0,1,2,setup.route.length-1]){
   const result=await page.evaluate(j=>{
    const {l,tracks}=chainTest,c=l.calls[j]
    const t=l.offset+c.eta+2.11
    simTime=t
    const {d,r}=tracks.find(({r})=>Railway.ride(r,t).active)
    activate(d.c);flight=null
    if(!d.buildings)buildModels(d)
    if(d.popRing)d.popRing.visible=false
    d.popGroup?.scale.setScalar(1)
    const aim=r.end.heading.clone().applyAxisAngle(up,r.halt?(r.halt.side<0?Math.PI/2:-Math.PI/2):Math.PI)
    cameraAt(d,r.position(0),{aim,angle:r.halt?.48:-.639,tilt:.294,z:r.halt?3550:2910,anchor:.228})
    tickCity(5)
    return [d.c.id,r.coaches.length,r.root.visible,r.halt?.through||false,r.now.door]
   },j)
   console.log(j,result)
   await save('station-'+j+'.jpg',2)
  }
 }
 const network=await page.evaluate(()=>{
  const {l,i,origin}=chainTest
  const key=l.uid
  for(const p of l.stops.slice(1,4)){
   const t=s.towns[p.id]=E.councilTown(s,p.id)
   const net=E.network(t),j=t.lots.findIndex(([k],i)=>!k&&net.access[i]&&E.serviceFit(t,i)&&!t.sites?.[i]&&!t.fields?.[i]&&!t.zones?.[i])
   if(j<0)throw Error('no expansion room')
   t.lots[j]=[25,2]
  }
  Regional.sync()
  const route=Regional.stop(district(byId.get(origin)),i).lines.find(l=>l.source==='regional')
  const cities=route.calls.filter(q=>!q.stop.halt)
  if(cities.length<4||route.uid===key)throw Error('stale village line')
  let intermediate=0
  for(const {stop,eta} of cities.slice(1,-1)){
   const d=district(stop.c),r=d.rail.filter(r=>r.stop===stop&&r.leg.line===route)
   if(r.length!==2||r[0].position(0).distanceTo(r[1].position(0))>.001)throw Error('wrong arrival')
   for(const dt of [eta,route.period-eta]){
    const t=route.offset+dt+3
    if(Railway.visit(d,stop.i,t).open!==1||r.filter(x=>Railway.ride(x,t).active).length!==1)throw Error('wrong platform occupation')
    intermediate++
   }
  }
  const removed=cities[1].stop
  s.towns[removed.id].lots[removed.i]=[0,0];Regional.sync()
  if(Regional.lines.some(l=>l.stops?.some(p=>p.key===removed.key)))throw Error('removed station still scheduled')
  return {cities:cities.map(c=>c.stop.id),intermediate}
 })
 console.log(JSON.stringify(network))
},{out,mobile}).catch(e=>{console.error(e);process.exitCode=1})
