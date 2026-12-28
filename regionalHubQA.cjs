// Interchange with a branch, through lines and a shared station.
// All tiles are generated in the same fresh game, independently of camera.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [count='3',salt='0',device='desktop']=process.argv.slice(2)
run(async({page,init})=>{
 await init(10026)
 const report=await page.evaluate(([count,salt])=>{
  const stats={hubs:0,fields:0,stops:0,track:0,seams:0,transfers:0,planes:0,mixed:0,services:0,changes:0,traffic:0,issues:{},samples:{},min:100}
  const issue=(k,...args)=>{
   stats.issues[k]=(stats.issues[k]||0)+1
   const seen=stats.samples[k]??=[]
   if(seen.length<3)seen.push(args)
  }
  const homes=[10026,55060,89094,86019,13030,148000,174076,3000,0]
  for(let n=0;n<count;n++){
   for(const d of cache.values())drop(d)
   s=E.fresh()
   s.epoch=56;s.pool=240
   const a=byId.get(homes[n+salt])||land[(n+salt)*5519%land.length]
   const list=[a,...a.near.filter(u=>u.r>=0)]
   if(list.length<3)continue
   const points=new Map()
   function add(c){
    if(points.has(c))return points.get(c)
    const t=s.towns[c.id]=E.councilTown(s,c.id),net=E.network(t)
    t.cash=3e6;t.peak=64000
    const opts=t.lots.map(([k],i)=>!k&&net.access[i]&&E.serviceFit(t,i)&&!t.fields?.[i]&&!t.zones?.[i]&&!t.sites?.[i]?i:-1).filter(i=>i>=0)
    if(!opts.length)return
    t.lots[opts[0]]=[25,4]
    if(opts.length>=2)t.lots[opts[1]]=[26,2]
    points.set(c,opts);return opts
   }
   if(!add(a))continue
   s.cargo={};s.air={}
   for(const b of list.slice(1)){
    if(!add(b))continue
    function line(c,v){
     const key=E.link(c.id,v.id)
     s.cargo[key]={from:c.id,to:v.id,mode:0,line:E.corridor(c.id,v.id,0)}
     if(c===a)s.air[key]={from:c.id,to:v.id}
    }
    line(a,b)
    const beyond=b.near.find(q=>q.r>=0&&!list.includes(q)&&!points.has(q))
    if(beyond&&add(beyond)){
     line(a,beyond)
     if(b===list[1])line(b,beyond)
    }
   }
   Regional.sync();stats.hubs++
   const towns=new Map()
   for(const l of Regional.lines){
    stats.services++
    if(!l.mode)for(const seg of l.parts)towns.set(seg.c,district(seg.c))
   }
   const seen=new Map()
   for(const l of Regional.lines)if(!l.mode){
    for(let i=1;i<l.parts.length;i++){
     const prev=l.parts[i-1],part=l.parts[i]
     const a1=towns.get(prev.c),b=towns.get(part.c)
     const r=a1.rail.find(r=>r.leg===prev),u=b.rail.find(r=>r.leg===part)
     const p=r.position(r.reverse?0:r.len).applyMatrix4(a1.root.matrix)
     const q=u.position(u.reverse?u.len:0).applyMatrix4(b.root.matrix)
     if(prev.mate===part){
      if(p.distanceTo(q)>.001||r.stop!==u.stop)issue('platform seam',a.id,part.c.id)
      if(r.halt&&r.direction(0).dot(u.direction(0))>-.999)issue('turn at through platform',a.id,part.c.id)
      continue
     }
     if(p.distanceTo(q)>.032)issue('seam',a.id,prev.c.id,part.c.id,p.distanceTo(q))
     stats.seams++
     const h=E.link(prev.c.id,part.c.id),last=seen.get(h)||[]
     for(const prev of last){
      const dist=prev.distanceTo(p)
      stats.min=Math.min(dist,stats.min);stats.mixed++
      if(dist<.568)issue('shared seam',a.id,h,dist)
     }
     seen.set(h,last.concat([p]))
    }
   }
   for(const [c,d] of towns){
    if(!d.rail?.length)continue
    stats.track+=d.rail.length
    const q=Regional.info(d)
    for(const site of q.stops){
     if(!site.lines.length)continue
     const step=site.k===26?AirTiming.off+12:14.2
     for(const line of site.lines)for(const shift of line.shifts)for(const at of Regional.times(line,site)){
      const t=line.offset+shift+at
      for(const l of site.lines)for(const unit of l.shifts.keys())if((l!==line||l.shifts[unit]!==shift)&&Math.abs(Regional.clock(l,site,t,unit))<step-.0001)issue('platform',line.uid,l.uid)
      if(site.k===26){
       const field=Regional.airport(c.id),p=field?.runway
       if(!p){issue('lost field',a.id,c.id);continue}
       for(const s of [0,9,21,43,49,AirTiming.off+3]){
        const state=Airfield.service(p,t+s)
        if(state.line!==line||Math.abs(state.t-s)>.01)issue('unexpected plane',site.key,site.lines.length,s)
        stats.planes++
       }
       stats.fields++
      }else{
       if(!site.halt&&Railway.visit(d,site.i,t+3).open!==1)issue('doors',c.id,site.key)
       stats.stops++
      }
     }
    }
    if(d.rail.length<=1)continue
    const total=Math.max(...d.rail.map(r=>r.leg.line.period))
    for(let t=.01;t<total;t+=.117){
     const open=[]
     for(const r of d.rail)for(const unit of r.leg.line.shifts.keys()){
      const trip=Railway.ride(r,t,unit)
      if(!trip.active||r.tunnels.some(z=>trip.s>z.a+.45&&trip.s<z.b-.45))continue
      const pt=Railway.lane(r,trip.s,trip.dir)
      for(const [other,op,peer] of open){
       stats.traffic++
       const sq=pt.distanceToSquared(op)
       if(sq>1.4)continue
       for(const i of [-.36,0,.36])for(const j of [-.36,0,.36]){
        const dis=Railway.lane(r,trip.s+i,trip.dir).distanceTo(Railway.lane(other,peer.s+j,peer.dir))
        if(dis<.24)issue('collision',a.id,c.id,r.leg.line.uid,other.leg.line.uid,t,dis)
       }
      }
      open.push([r,pt,trip])
     }
    }
    stats.transfers++
   }
   // Decommission a line. New generation must not leave an operational
   // passenger stop attached to the old lot through a tile cache.
   const i=points.get(a)[0],base=Regional.lines.map(l=>l.uid).join()
   s.towns[a.id].lots[i]=[0,0];Regional.sync()
   if(Regional.stop(district(a),i))issue('removed station',a.id)
   s.towns[a.id].lots[i]=[25,4];Regional.sync()
   if(base!==Regional.lines.map(l=>l.uid).join())issue('unstable order',a.id)
   stats.changes++
  }
  return stats
 },[+count,+salt])
 console.log(JSON.stringify(report))
 assert.ok(report.hubs&&report.stops&&report.fields&&report.mixed)
 assert.deepEqual(report.issues,{})
},{mobile:device==='mobile'}).catch(e=>{console.error(e);process.exitCode=1})
