// City-to-city passenger service uses the same villages, paid corridors and
// disconnected lots as the economy. A timetable is derived from world state.
// Nothing about camera movement, tile eviction or frame rate advances a train.
const Regional=(()=>{
 let last,services=[],towns=new Map(),stations=new Map(),revision=0
 const key=(id,i)=>id+'/'+i
 const mod=(v,n)=>v-n*Math.floor(v/n)
 const surveys=new Map(),crossings=new Map()
 function border(c,n,used){
  // Pick the same point on the same side of the road from both districts.
  if(n.i<c.i)return border(n,c,used)
  const j=c.near.indexOf(n),a=c.pts[j],b=c.pts[(j+1)%c.pts.length]
  const road=globalPoint(c,sharedGate(c,j))
  const f=road.distanceToSquared(a)<road.distanceToSquared(b)?.72:.28
  let winner,cost=Infinity
  // Both approaches need room on the same side of the border road.
  const obstacles=[]
  if(c.river&&!c.river.mouth&&c.down===n)obstacles.push([riverSeam(c,n),4.8])
  if(n.river&&!n.river.mouth&&n.down===c)obstacles.push([riverSeam(n,c),4.8])
  for(const u of [c,n]){
   if(!s.towns[c.id]&&!s.towns[n.id])continue
   const t=townOf(u.id)
   if(!surveys.has(u))surveys.set(u,E.groundMap(t))
   const lots=surveys.get(u).lots
   for(let i=0;i<lots.length;i++)if(t.lots[i]?.[0]||t.fields?.[i]){
    const v=globalPoint(u,lots[i].v)
    if(v.distanceTo(a)+v.distanceTo(b)<a.distanceTo(b)+28/R)obstacles.push([v,t.lots[i]?.[0]===25?13:3.34])
   }
  }
  for(const u of [f,.46,.63,.37,.54,.21,.79,.14,.86,.09,.91]){
   const v=mix(a,b,u).normalize()
   let error=Math.abs(u-f)*.3+Math.max(0,4.2-v.distanceTo(road)*R)*.12
   for(const [q,r] of obstacles)error+=Math.max(0,r-q.distanceTo(v)*R)*4
   // Independent lines can reach the boundary at the same time. Keep
   // separate guideways and reserve space for the pier on either side.
   if(used?.length)for(const x of used){
    const span=x.distanceTo(v)*R
    error+=Math.max(0,1.82-span)*45+Math.max(0,.78-span)*280
   }
   if(error<cost){cost=error;winner=v}
  }
  return winner
 }
 // Partition a service at stops. The adjoining district pieces share a
 // single border point. At a stop both approaches meet at platform centre.
 function edges(service,path){
  const parts=service.parts=[],points=service.points=[],calls=service.calls=[]
  const start=service.a,end=service.b
  const stops=service.stops||[start,end]
  let distance=0
  const call=(stop,point)=>{
   calls.push({stop,distance,point})
   if(!stop.lines.includes(service))stop.lines.push(service)
  }
  points.push(globalPoint(start.c,start.pos))
  call(start,points[0])
  let boarding=start
  for(let i=0;i<path.length;i++){
   const c=path[i],next=path[i+1]
   const stop=stops[calls.length]
   let to
   if(next){
    const k=E.link(c.id,next.id)
    if(!crossings.has(k))crossings.set(k,[])
    const used=crossings.get(k)
    to=border(c,next,used)
    used.push(to)
   }
   const section=(a,b)=>{
    const from=points.at(-1)
    const far=c.pts.reduce((max,v)=>Math.max(max,v.distanceTo(a&&!b?to:from)),0)*R
    const length=Math.max(15,1.06*R*from.angleTo(to),far*.539)
    const part={line:service,c,index:parts.length,from,to,lo:distance,hi:distance+length,
     first:!!a,last:!!b,start:a,finish:b}
    distance+=length
    points.push(to)
    town(c.id).legs.push(part);parts.push(part)
    return part
   }
   if(stop.c===c){
    const borderPoint=to,from=points.at(-1)
    to=stop.halt?(next?mix(mix(from,to,.5),c.v,.24):mix(c.v,from,.42)).normalize():globalPoint(c,stop.pos)
    const inbound=section(boarding,stop)
    call(stop,to)
    if(next){
     to=borderPoint
     const outbound=section(stop,null)
     inbound.mate=outbound;outbound.mate=inbound
    }
   }else section(boarding,null)
   boarding=null
  }
  service.length=distance
  service.dwell=7.2
  let run=0
  for(const [i,c] of calls.entries())if(i){
   c.duration=Math.max(19,(c.distance-calls[i-1].distance)/2.24+4.6)
   run+=c.duration
  }
  service.run=run
  service.time=run+(calls.length-2)*service.dwell
 }
 // Grow the regional network over real land neighbours. Bounded breadth
 // first search prefers another operating station over adding a request
 // platform. Do not grant an unowned settlement storage or cargo revenue.
 function passengerNetwork(rail){
  const open=new Set(rail)
  const byCell=new Map(),reserved=new Set()
  for(const p of rail){
   if(!byCell.has(p.c))byCell.set(p.c,[])
   byCell.get(p.c).push(p)
  }
  if(rail.length===2&&rail.every(q=>q.lines.length))open.delete(rail[0])
  const spare=c=>!towns.get(c.id)?.stops.some(p=>p.k===25)&&!reserved.has(c)
  function reach(start,avoid,room){
   const scan=[{c:start,path:[]}],visited=new Set(avoid)
   for(const {c,path} of scan){
    if(path.length>=Math.min(room,8))continue
    for(const n of c.near){
     if(n.r<0||visited.has(n))continue
     visited.add(n)
     const route=[...path,n],station=byCell.get(n)?.find(p=>open.has(p))
     if(station)return {route,station}
     scan.push({c:n,path:route})
    }
   }
  }
  for(const a of open){
   open.delete(a)
   const path=[a.c],stops=[a],seen=new Set(path)
   const platform=c=>{
    const b={id:c.id,c,i:-1,k:25,l:1,key:'halt/'+a.key+'/'+c.id,lines:[],halt:true,access:1}
    reserved.add(c);town(c.id).stops.push(b);stops.push(b)
   }
   const count=6+Math.min(a.l,4)
   while(stops.length<count&&path.length<16){
    const c=path.at(-1),prev=path.at(-2)
    const link=open.size&&reach(c,seen,16-path.length)
    if(link){
     for(const n of link.route){
      path.push(n);seen.add(n)
      if(n===link.station.c){
       stops.push(link.station);open.delete(link.station)
      }else if(spare(n)&&stops.length<count-1)platform(n)
     }
     continue
    }
    // Extend through the countryside without a hairpin or a ferry.
    let next,cost=Infinity
    for(const u of c.near){
     if(u.r<0||seen.has(u)||!spare(u))continue
     const turn=prev?c.v.clone().sub(prev.v).angleTo(u.v.clone().sub(c.v)):0
     const exit=u.near.some(v=>v.r>=0&&!seen.has(v)&&spare(v))
     const w=turn*30+(u.roadLinks?.has(c.id)?0:12)+(u.r===c.r?0:8)+
      (stops.length<count-1&&!exit?160:0)+u.v.angleTo(c.v)*R*.067
     if(w<cost){cost=w;next=u}
    }
    if(!next)break
    path.push(next);seen.add(next);platform(next)
   }
   if(stops.length===1){
    if(a.lines.length)continue
    const b=a.c.near.find(v=>v.r>=0&&!towns.get(v.id)?.stops.some(p=>!p.halt&&p.k===25))
    if(b)path.push(b)
    platform(b||a.c)
   }
   const b=stops.at(-1)
   if(stops.length===2&&a.lines.some(l=>l.a===b||l.b===b))continue
   paired(0,a,b,path,stops.length>2?'regional':b.halt?'halt':'local',stops)
   // At the limit, join the following service through a shared terminal.
   // Only an operating station may become a transfer, never a village halt.
   if(!b.halt&&open.size){
    const link=reach(b.c,new Set([b.c]),8)
    if(link&&!b.lines.some(l=>l.a===link.station||l.b===link.station))
     paired(0,b,link.station,[b.c,...link.route],'transfer')
   }
  }
 }
 function town(n){
  if(!towns.has(n))towns.set(n,{legs:[],air:[],stops:[]})
  return towns.get(n)
 }
 function paired(mode,a,b,path,source,stops){
  const line={mode,a,b,stops,source,uid:mode+'/'+(stops?stops.map(p=>p.key).join('-'):a.key+'-'+b.key)}
  a.lines.push(line);b.lines.push(line)
  services.push(line)
  if(mode===0)edges(line,path)
  else{
   town(a.id).air.push(line)
   if(a.id!==b.id)town(b.id).air.push(line)
   line.length=R*a.c.v.angleTo(b.c.v)
   line.dwell=AirTiming.off
   line.time=Math.max(13,Math.min(130,line.length/9))
  }
 }
 // Time at every platform is derived from the same simulation clock.
 // The inbound visit mirrors the outbound one, including each dwell.
 function timetable(line,period){
  if(!line.calls)return [[line.a,0],[line.b,period/2]]
  const calls=line.calls,spacing=(period/2-(calls.length-1)*line.dwell)/line.run
  const times=[]
  let eta=0
  for(const [i,c] of calls.entries()){
   if(i)eta+=line.dwell+c.duration*spacing
   c.eta=i===calls.length-1?period/2:eta
   times.push([c.stop,c.eta])
   if(i&&i<calls.length-1)times.push([c.stop,period-c.eta])
  }
  return times
 }
 function schedule(){
  const seen=new Set()
  for(const start of services){
   if(seen.has(start))continue
   const component=[start]
   seen.add(start)
   let longest=0
   for(const l of component){
    longest=Math.max(longest,l.time)
    for(const station of l.stops||[l.a,l.b])for(const peer of station.lines){
     if(seen.has(peer))continue
     seen.add(peer);component.push(peer)
    }
   }
   const half=start.dwell+longest,slot=start.dwell+(start.mode?12:7)
   let period=half*2
   const assign=()=>{
    const slots=new Map()
    for(const line of component){
     // Short shuttles may complete several round trips per trunk cycle.
     // Reserve every repeated call, even the last one across midnight.
     const loops=line.mode?1:Math.max(1,Math.min(6,Math.floor(half/(line.time+line.dwell))))
     const lap=period/loops
     const local=timetable(line,lap)
     const calls=Array.from({length:loops},(_,i)=>local.map(([p,t])=>[p,t+i*lap])).flat()
     // Interleave departures near equal intervals. Shared platforms use
     // a single reservation book for both directions and all routes.
     const count=line.mode?1:line.calls.length>=7?4:2
     const offsets=[]
     for(let unit=0;unit<count;unit++){
      const target=unit*lap/count
      const clear=(station,v)=>(slots.get(station)||[]).every(u=>Math.abs(mod(v-u+period/2,period)-period/2)>=slot-.00001)
      let chosen=false
      for(let i=0;i<=Math.ceil(period/slot);i++){
       const offset=mod((offsets[0]||0)+target+Math.ceil(i/2)*(i%2?slot:-slot),period)
       if(!calls.every(([station,t])=>clear(station,offset+t)))continue
       for(const [station,t] of calls){
        if(!slots.has(station))slots.set(station,[])
        slots.get(station).push(offset+t)
       }
       offsets.push(offset);chosen=true
       break
      }
      if(!chosen)return false
     }
     line.period=lap;line.offset=offsets[0]+(line.mode?-3:3.8)
     line.shifts=offsets.map(at=>mod(at-offsets[0],lap))
    }
    return true
   }
   // Each visit excludes a bounded set of offsets, including at wraparound.
   while(!assign())period+=2*slot
  }
 }
 function renew(){
  const rows=[]
  for(const t of Object.values(s.towns)){
   let access
   for(let i=0;i<t.lots.length;i++){
    const k=t.lots[i][0]
    if(k!==25&&k!==26)continue
    access??=E.network(t).access
    rows.push([t.id,i,k,t.lots[i][1],+!!access[i],+E.closed(t,i)])
   }
  }
  const value=JSON.stringify([rows,s.cargo,s.air,s.railLines,rows.map(([id])=>[s.towns[id].routes,s.towns[id].dispatch])])
  // A new claim need not contain a station. If it takes a borrowed
  // airfield, release that strip before the new owner edits the district.
  // Use the same reservation order as a reload of the new world.
  if(value===last&&!rows.some(([id,,k])=>{
   const host=k===26&&towns.get(id)?.field?.host
   return host&&s.towns[host.id]
  }))return false
  last=value;services=[];stations=new Map();towns=new Map()
  revision++
  crossings.clear()
  surveys.clear()
  const rail=[],air=[]
  for(const [id,i,k,l,access,closed] of rows){
   const c=byId.get(id),station={id,c,i,k,l,access,closed,key:key(id,i),lines:[]}
   if(k===25){
    if(!surveys.has(c))surveys.set(c,E.groundMap(s.towns[id]))
    station.pos=surveys.get(c).lots[i].v
   }
   stations.set(station.key,station)
   town(id).stops.push(station)
   // All city check-in halls can use the one municipal runway.
   if(k===26){
    const q=town(id)
    ;(q.halls??=[]).push(station)
    if(!q.field||(!q.field.access||q.field.closed)&&access&&!closed||q.field.access===access&&q.field.closed===closed&&l>q.field.l)q.field=station
   }else if(access&&!closed)rail.push(station)
  }
  for(const t of towns.values())if(t.field?.access&&!t.field.closed)air.push(t.field)
  const known=new Set()
  function service(mode,from,to,source,via){
   const tag=mode+'/'+E.link(from,to)
   if(known.has(tag)||from===to)return
   const list=mode?air:rail
   const pick=n=>list.filter(p=>p.id===n).sort((a,b)=>a.lines.length-b.lines.length||a.i-b.i)[0]
   const a=pick(from),b=pick(to)
   if(!a||!b)return
   let path
   if(!mode){
    path=(via?.length?via:E.corridor(from,to,0))?.map(i=>cells[i])
    if(!path||path[0]!==a.c||path.at(-1)!==b.c||path.some((c,i)=>!c||c.r<0||i&&!path[i-1].near.includes(c)))return
   }
   known.add(tag);paired(mode,a,b,path,source)
  }
  // Paid lines reserve the requested platforms before automatic services.
  // An unclaimed destination receives a public halt without taking its land.
  for(const [name,l] of Object.entries(s.railLines||{})){
   const a=rail.find(p=>p.id===l.from&&p.i===l.i)
   if(!a)continue
   const path=l.path.map(i=>cells[i]),c=byId.get(l.to)
   if(path[0]!==a.c||path.at(-1)!==c||path.some((v,i)=>!v||v.r<0||i&&!path[i-1].near.includes(v)))continue
   let b=rail.find(p=>p.id===l.to&&p.i===l.j)
   if(l.j===-1){
    b=rail.find(p=>p.id===l.to)
    if(!b){
     b={id:c.id,c,i:-1,k:25,l:1,key:'platform/'+name,lines:[],halt:true,access:1}
     town(c.id).stops.push(b)
    }
   }
   if(!b)continue
   known.add('0/'+name)
   paired(0,a,b,path,'planned')
   services.at(-1).project=name
  }
  for(const {from,to,mode,line} of Object.values(s.cargo||{}))if(mode===0||mode===1)service(mode,from,to,'cargo',line)
  for(const {from,to} of Object.values(s.air||{}))service(1,from,to,'air')
  for(const a of rail){
   for(const id of s.towns[a.id].routes||[])if(a.c.near.includes(byId.get(id)))service(0,a.id,id,'commute')
  }
  passengerNetwork(rail.filter(p=>!s.towns[p.id].dispatch?.[p.i]&&!p.lines.some(l=>l.project)))
  for(const a of air)if(!a.lines.length){
   const b=air.filter(b=>b!==a).sort((b,c)=>a.c.v.dot(c.c.v)-a.c.v.dot(b.c.v))[0]
   if(b)service(1,a.id,b.id,'local')
   else{
    const c=a.c.near.find(c=>c.r>=0)||a.c.near[0]
    paired(1,a,{id:c.id,c,i:-1,k:26,key:'charter/'+a.key,lines:[],charter:true},null,'charter')
   }
  }
  schedule()
  for(const q of towns.values()){
   q.sig=(q.field?String(revision):"")+JSON.stringify([q.stops.map(a=>[a.key,a.l,a.access,a.closed]),[...q.legs.map(p=>p.line),...q.air].map(l=>[l.uid,l.source,l.period,l.offset,l.shifts,l.points?.map(v=>[v.x,v.y,v.z]),l.parts?.length])])
  }
  surveys.clear();crossings.clear()
  return true
 }
 function sig(id){return towns.get(id)?.sig||''}
 function sync(){
  if(!renew())return
  // Sites in a neighbouring cell may have acquired their very first line.
  for(const d of cache.values())if((d.regionalKey||'')!==sig(d.c.id))drop(d)
  dirty=true
 }
 function phase(line,now,unit=0){
  now-=line.shifts?.[unit]||0
  const {dwell,period,offset,calls}=line,half=period*.5,t=mod(now-offset,period)
  const out=t<half
  let stop=out?line.a:line.b,next=out?line.b:line.a
  let part=out?t:t-half,run=half-dwell,from=out?0:line.length,to=out?line.length:0
  if(calls){
   let i=out?0:calls.length-1
   if(out)while(i<calls.length-2&&t>=calls[i+1].eta)i++
   else while(i>1&&t>=period-calls[i-1].eta)i--
   const a=calls[i],b=calls[i+(out?1:-1)]
   from=a.distance;to=b.distance
   part=t-(out?a.eta:period-a.eta)
   run=Math.abs(b.eta-a.eta)-dwell
   stop=a.stop;next=b.stop
  }
  const u=Math.min(run,Math.max(0,part-dwell))
  const ease=Math.min(run*.32,line.mode?1.2:4.6)
  const r=(u<ease?u*u/(2*ease):u>run-ease?run-ease-(run-u)**2/(2*ease):u-ease/2)/(run-ease)
  // A local and an express can share the same clock period. Keep the
  // first few metres clear of a shared throat even on the short run, then
  // absorb timetable slack at line speed. Position and speed stay continuous.
  let progress=r
  if(!line.mode){
   const distance=Math.abs(to-from)
   const gain=(run-ease)/Math.max(14,distance/2.24)-1
   if(gain>0){
    const cap=Math.min(.238,12/distance)
    progress+=(1-2*r)*cap*(1-Math.exp(-gain*r*(1-r)/cap))
   }
  }
  const distance=from+(to-from)*progress
  return {fraction:line.length?distance/line.length:out?r:1-r,distance,dir:out?1:-1,wait:part<dwell,stop,next,part,run,until:run+dwell-part}
 }
 function times(line,stop){
  if(!line.calls)return [stop===line.a?0:line.period/2]
  const c=line.calls.find(c=>c.stop===stop)
  if(!c)return []
  return stop===line.a||stop===line.b?[c.eta]:[c.eta,line.period-c.eta]
 }
 function clock(line,stop,now,unit=0){
  now-=line.shifts?.[unit]||0
  let nearest=Infinity
  for(const at of times(line,stop)){
   const elapsed=mod(now-line.offset-at,line.period)
   const t=elapsed>line.period*.5?elapsed-line.period:elapsed
   if(Math.abs(t)<Math.abs(nearest))nearest=t
  }
  return nearest
 }
 function arrival(line,stop,now,unit=0){
  now-=line.shifts?.[unit]||0
  return Math.min(...times(line,stop).map(t=>mod(line.offset+t-now,line.period)))
 }
 // One physical boarding event drives the station, passengers and board.
 function serviceAt(line,stop,now){
  let best
  for(let unit=0;unit<line.shifts.length;unit++){
   const elapsed=clock(line,stop,now,unit),next=arrival(line,stop,now,unit)
   const score=elapsed>=0&&elapsed<line.dwell?-1:next
   if(!best||score<best.score)best={unit,elapsed,next,score}
  }
  return best
 }
 function platformClock(line,stop,now){
  let t=Infinity
  for(let unit=0;unit<line.shifts.length;unit++){
   const dt=clock(line,stop,now,unit)
   if(Math.abs(dt-3.6)<Math.abs(t-3.6))t=dt
  }
  return t
 }
 function info(d){return towns.get(d.c.id)}
 function stop(d,i){return stations.get(key(d.c.id,i))}
 // A handful of small inland counties are virtually built out. Their
 // closest free field is sometimes across an administrative boundary.
 // Survey an actual neighbouring district, including all of its roads,
 // instead of shrinking the aircraft or bulldozing an existing block.
 function reserve(home,q){
  const seen=new Set([home]),choices=[]
  for(const c of seen){
   if(choices.length>=38)break
   for(const p of c.near){
    if(p.r<0||seen.has(p))continue
    seen.add(p)
    const other=towns.get(p.id)
    if(other?.field||other?.host||other?.legs.length||s.towns[p.id])continue
    const score=p.v.distanceTo(home.v)*R+(E.capacity(p.id)<250?54:0)+(p.r!==home.r?34:0)+(p.high?9:0)
    choices.push({c:p,score})
   }
  }
  // Remote islands without land neighbours may still be within a
  // short ferry/air connection of a mainland airfield.
  if(!choices.length)for(const c of land){
   if(c===home||s.towns[c.id]||towns.get(c.id)?.field||towns.get(c.id)?.host||towns.get(c.id)?.legs.length)continue
   choices.push({c,score:c.v.distanceTo(home.v)*R+(c.r===home.r?0:20)})
  }
  const saved=seed
  try{
   for(const {c} of choices.sort((x,y)=>x.score-y.score)){
    const host=town(c.id)
    const old=cache.get(c.id),oldKey=host.sig
    if(old)drop(old)
    host.host=q
    host.sig='field/'+q.field.id+'/'+q.sig
    const tile=district(c)
    if(tile?.airport)return
    delete host.host;host.sig=oldKey
    if(tile)drop(tile)
   }
  }finally{seed=saved}
 }
 function airport(id){
  const q=towns.get(id)
  if(!q?.field)return null
  const c=q.field.host||q.field.c
  return {c,field:q.field,location:q.field.location,runway:cache.get(c.id)?.airport}
 }
 function plan(d,t){
  d.regionalKey=sig(d.c.id)
  if(!d.regionalKey)return
  const q=info(d)
  d.grading=[]
  if(q.field&&!q.field.host&&(!Airfield.survey(d,t,q)))reserve(d.c,q)
  if(q.host)Airfield.survey(d,t,q.host)
  if(q.legs.length)Railway.layout(d,t,q)
 }
 function time(){return online?syncedSeconds():simTime}
 function update(d){
  if(!d.regionalKey)return
  const now=time()
  if(d.rail)Railway.animate(d,now)
  if(d.airport)Airfield.animate(d,now)
 }
 return {airport,sync,sig,info,stop,plan,time,update,phase,clock,times,arrival,serviceAt,platformClock,border,get lines(){return services},get revision(){return revision}}
})()
