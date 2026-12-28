// Build a connected chain longer than one stopping service. Exercise
// interchanges without any cargo contract or special station ownership.
const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
run(async({page,init})=>{
 await init(10026)
 const report=await page.evaluate(()=>{
  const cities=[byId.get(10026)]
  while(cities.length<18){
   const c=cities.at(-1)
   const n=c.near.filter(v=>v.r>=0&&!cities.includes(v)).sort((x,y)=>x.v.dot(cities[0].v)-y.v.dot(cities[0].v))[0]
   if(!n)break
   cities.push(n)
  }
  const stops=[]
  for(const c of cities){
   const t=s.towns[c.id]??=E.councilTown(s,c.id),net=E.network(t)
   const i=t.lots.findIndex(([k],i)=>!k&&net.access[i]&&E.serviceFit(t,i)&&!t.sites?.[i]&&!t.fields?.[i]&&!t.zones?.[i])
   if(i<0)continue
   t.lots[i]=[25,1];stops.push([c.id,i])
  }
  Regional.sync()
  const live=stops.map(([id,i])=>Regional.stop({c:{id}},i)),visited=new Set([live[0]])
  let min=Infinity
  for(const station of visited){
   for(const line of station.lines)for(const c of line.calls)visited.add(c.stop)
   if(station.lines.length===1)continue
   for(const l of station.lines)for(const shift of l.shifts)for(const t of Regional.times(l,station)){
    for(const o of station.lines)if(l!==o)for(const unit of o.shifts.keys()){
     for(let r=0;r<6;r++)min=Math.min(min,Math.abs(Regional.clock(o,station,l.offset+shift+t+l.period*r,unit)))
    }
   }
  }
  return {stations:live.length,connected:live.filter(p=>visited.has(p)).length,
   trains:Regional.lines.reduce((s,l)=>s+(l.mode?0:l.shifts.length),0),links:Regional.lines.filter(l=>l.source==='transfer').length,min}
 })
 console.log(report)
 assert.ok(report.stations>=12&&report.connected===report.stations&&report.links>0&&report.min>=14.19)
}).catch(e=>{console.error(e);process.exitCode=1})
