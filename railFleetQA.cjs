// Audit every unit, including simultaneous oncoming trains, at real district seams.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [out,origin='10026',level='1',device='desktop']=process.argv.slice(2)
run(async({page,init,save})=>{
 await init(+origin)
 const report=await page.evaluate(async level=>{
  const t=cur(),net=E.network(t)
  t.cash=2e6;t.peak=74000
  const i=t.lots.findIndex(([k],i)=>!k&&net.access[i]&&E.serviceFit(t,i)&&!t.sites?.[i]&&!t.fields?.[i]&&!t.zones?.[i])
  if(!await act('build',i,25))throw Error('station')
  t.lots[i][1]=level;Regional.sync()
  const l=Regional.stop(district(currentCell),i).lines.find(l=>l.source==='regional')
  const tracks=l.parts.map(leg=>{
   const d=district(leg.c),r=d.rail.find(r=>r.leg===leg)
   return {d,r}
  })
  let gap=Infinity,minimum=Infinity,jump=0,calls=0,passes=0,best=-1,frame
  const prev=[]
  for(const c of l.calls){
   const all=l.shifts.flatMap(shift=>Regional.times(l,c.stop).map(t=>(t+shift)%l.period)).sort((a,b)=>a-b)
   for(const [j,t] of all.entries()){
    calls++
    gap=Math.min(gap,(all[j+1]??(all[0]+l.period))-t)
    const p=Regional.serviceAt(l,c.stop,l.offset+t+2)
    if(Math.abs(p.elapsed-2)>.0001||!Regional.phase(l,l.offset+t+2,p.unit).wait)throw Error('board')
   }
  }
  for(let k=0;k<=l.period*12;k++){
   const now=l.offset+k/12,units=[]
   for(const unit of l.shifts.keys()){
    const at=Regional.phase(l,now,unit)
    const j=l.parts.findIndex(p=>at.distance<p.hi)
    const {r,d}=tracks[j<0?tracks.length-1:j]
    const trip=Railway.ride(r,now,unit)
    if(!trip.active)throw Error('lost train')
    const {s,dir}=trip
    const point=x=>Railway.lane(r,s+x,dir).applyMatrix4(d.root.matrix)
    const mid=point(0)
    if(prev[unit])jump=Math.max(jump,mid.distanceTo(prev[unit]))
    prev[unit]=mid
    const open=!r.tunnels.some(z=>s>z.a-.58&&s<z.b+.58)
    for(const b of units){
     const distance=mid.distanceTo(b.mid)
     if(distance>1.6||!open||!b.open)continue
     for(const x of [-.48,-.24,0,.24,.48])for(const y of [-.48,-.24,0,.24,.48])minimum=Math.min(minimum,point(x).distanceTo(b.point(y)))
     if(r===b.r&&dir!==b.dir){
      passes++
      const score=Math.min(s,r.len-s,10,...r.tunnels.map(z=>Math.max(s-z.b,z.a-s)))-Math.abs(distance-.55)
      if(score>best){best=score;frame={d,r,s,now,unit}}
     }
    }
    units.push({r,open,dir,mid,point})
   }
  }
  window.fleetQA={frame,l,i}
  return {stops:l.calls.length,shifts:l.shifts,gap,minimum,jump,calls,passes,best}
 },+level)
 console.log(report)
 if(out&&report.passes){
  await page.evaluate(()=>{
   const {d,r,s,now}=fleetQA.frame
   activate(d.c);flight=null;simTime=now
   if(!d.buildings)buildModels(d)
   d.popGroup?.scale.setScalar(1)
   dlg.close();hideMark();selected=-1
   cameraAt(d,r.position(s),{aim:r.direction(s),angle:-.93,tilt:.67,z:4220,anchor:1.1})
   tickCity(4)
   if(r.trains.filter(c=>c.some(v=>v.visible)).length<2)throw Error('train not rendered')
  })
  await save('passing.jpg',2)
  await page.evaluate(()=>captureTime(true))
  await save('passing-night.jpg',4)
 }
 assert.ok(report.shifts.length>=2&&report.gap>=14.19&&report.minimum>.255&&report.jump<.5)
 const check=await page.evaluate(()=>{
  const {l,i}=fleetQA
  activate(l.a.c);flight=null;simTime=l.offset+l.shifts[1]+2
  lot(i)
  document.body.classList.remove('filming')
  return l.a.id
 })
 const b=page.locator('dialog button').filter({hasText:'Поезд №2'}).first()
 await b.click({timeout:6000})
 const camera=await page.evaluate(()=>{
  flight=null
  for(let j=0;j<20;j++)Departures.update(.05)
  tickCity(3)
  return [Departures.caption(),id]
 })
 console.log(camera)
 assert.ok(camera[0].includes('Посадка')&&camera[1]===check)
},{out,mobile:device==='mobile',width:device==='mobile'?390:1420}).catch(e=>{console.error(e);process.exitCode=1})
