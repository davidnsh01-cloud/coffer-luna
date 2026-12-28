// Real generated municipalities. Exercise standalone passenger service,
// paid freight, the shared seam, arrival under the shed and the return trip.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [count='32',device='desktop',salt='0']=process.argv.slice(2)
run(async({page,init})=>{
 await init(10026)
 const evidence=await page.evaluate(([count,salt])=>{
  const base=s,homes=[10026,10027,0,76076,89094,89096,86019,3000,13030,55060,21037,148000,38227,55036]
  const stats={towns:0,stations:0,halt:0,isolated:0,empire:0,segments:0,stops:0,steps:0,covered:0,forecourts:0,open:0,
   changes:0,passengers:0,locations:[],skipped:[],issues:{},maxSpeed:0,minPass:Infinity,join:0,turn:0,lowest:1e4}
  let place
  const issue=(msg,detail=[])=>{
   const item=stats.issues[msg]??={count:0,first:[]}
   item.count++
   if(item.first.length<6)item.first.push([place,...detail])
  }
  function town(c,k,choice){
   const id=c.id,t=s.towns[id]=E.councilTown(s,id)
   const net=E.network(t),map=E.groundMap(t)
   t.peak=61000;t.cash=250000
   const opts=map.lots.map((p,i)=>({p,i})).filter(({i})=>!t.lots[i][0]&&net.access[i]&&!t.fields?.[i]&&!t.sites?.[i]&&!t.zones?.[i]&&E.serviceFit(t,i))
    .sort((a,b)=>a.p.v.length()-b.p.v.length())
   if(!opts.length)return false
   const i=opts[choice%opts.length].i
   t.lots[i]=[k,1+choice%4]
   return i
  }
  for(let j=0;j<count;j++){
   s=E.fresh()
   s.pool=250;s.epoch=54
   for(const d of cache.values())drop(d)
   const c=byId.get(homes[salt+j])||land[(11131+7919*(j+salt))%land.length]
   const i=town(c,25,(j+3)*31)
   if(i===false){stats.skipped.push(c.id);continue}
   place=c.id
   const next=c.near.filter(c=>c.r>=0)
   const mode=j%3
   if(mode&&next.length){
    const other=next[(j+salt)%next.length]
    const to=mode===2?(other.near.find(q=>q.r>=0&&q!==c&&!c.near.includes(q))||other):other
    if(town(to,25,j*19+1)!==false){
     const path=E.corridor(c.id,to.id,0)
     if(!path)throw Error('Land neighbours lost')
     s.cargo={[E.link(c.id,to.id)]:{from:c.id,to:to.id,mode:0,line:path}}
     stats.empire++
    }
   }
   Regional.sync()
   const line=Regional.lines[0]
   if(!line)throw Error('no service '+c.id)
   const parts=[]
   stats.towns++
   for(const leg of line.parts){
    const d=district(leg.c),r=d.rail?.find(r=>r.leg===leg)
    if(!r)throw Error('missing cell '+leg.c.id+' -> '+c.id)
    stats.segments++
    if(r.halt)stats.halt++
    if(r.head)stats.isolated++
    if(r.end&&r.stop&&!r.stop.halt){
     stats.stations++
     if(r.tunnels[0]?.station)stats.covered++
     else stats.open++
    }
    parts.push([d,r])
    if(stats.locations.length<5)stats.locations.push([leg.c.id,+r.len.toFixed(2),r.pieces.length,r.tunnels.length])
    if(!r.pieces.length)issue('invisible section',[leg.c.id,r.len])
    for(const tunnel of r.tunnels){
     if(tunnel.a>=tunnel.b||tunnel.b>r.len)issue('reversed portal',[leg.c.id,tunnel])
     if(tunnel.porch){
      stats.forecourts++
      const lip=tunnel.a,landing=r.pieces[0]
      if(!tunnel.station||lip-r.end.back<.266||Math.abs(landing[1]-lip)>1e-6)issue('shed cut off',[leg.c.id,tunnel])
      for(const distance of [lip,lip+tunnel.porch]){
       const p=r.position(distance)
       if(!Railway.inside(d.poly,p,.47)||waterGap(d,p.x,p.z,.53)<.455)issue('portal outside the site',[leg.c.id,tunnel])
      }
     }
    }
    for(let s=0;s<=r.len;s+=.093){
     const p=r.position(s),dir=r.direction(s)
     if(!Number.isFinite(p.x+p.y+p.z+dir.x+dir.y+dir.z))issue('nonfinite')
     if(r.tunnels.some(z=>s>=z.a&&s<=z.b))continue
     if(!Railway.inside(d.poly,p,-.16))issue('beyond cell',[leg.c.id,s,r.len])
     if(Math.abs(dir.y)>.32)issue('steep',[leg.c.id,s,dir.y])
     const turn=r.direction(s+.175).angleTo(r.direction(s-.175))
     stats.turn=Math.max(stats.turn,turn)
     if(turn>.48)issue('sharp turn',[leg.c.id,s,turn])
    }
    for(const p of d.ps)if(p.k&&p!==d.ps[r.stop?.i]){
     const q=p._spot||p.v
     for(const {a,b} of r.open)if(segPointDist(a.x,a.z,b.x,b.z,q.x,q.z)<1.16)issue('open through lot',[leg.c.id,p.k,Math.round(r.len),a.distanceTo(r.position(0)),b.distanceTo(r.position(r.len)),p===d.ps[r.stop?.i],d.c.id])
    }
    for(const z of r.tunnels){
     for(const u of z.station?[z.b]:[z.a,z.b]){
      const point=r.position(u)
      if(waterGap(d,point.x,point.z,.66)<.56)issue('wet portal',[leg.c.id,u])
     }
    }
   }
   for(let k=1;k<parts.length;k++){
    const ends=[parts[k-1],parts[k]].map(([d,r],n)=>{
     const forward=r.reverse?-1:1
     const s=(r.reverse===!!n)?r.len:0,p=r.position(s).applyMatrix4(d.root.matrix)
     return [p,r.direction(s).multiplyScalar(forward).transformDirection(d.root.matrix)]
    })
    const gap=ends[0][0].distanceTo(ends[1][0]),turn=ends[0][1].angleTo(ends[1][1])
    stats.join=Math.max(stats.join,gap)
    if(gap>.032)issue('rail seam',[gap])
    if(turn>.28)issue('seam turn',[turn])
   }
   const start=line.offset
   let last=-1,dir=-1
   for(let t=.001;t<line.period;t+=1/24){
    const rides=parts.map(([,r])=>Railway.ride(r,start+t))
    stats.steps++
    const active=rides.filter(x=>x.active)
    if(active.length!==1){issue('transfer vehicle count',[active.length]);continue}
    const ride=active[0],n=rides.indexOf(ride),[d,r]=parts[n]
    if(ride.door>.001&&!ride.leg.wait)issue('open in motion')
    if(n===dir){
     const speed=Math.abs(ride.s-last)*24
     stats.maxSpeed=Math.max(stats.maxSpeed,speed)
     if(speed>5.3)issue('fast section',[d.c.id,speed])
    }
    last=ride.s;dir=n
    if(ride.leg.wait){
     stats.stops++
     const station=ride.leg.stop
     if(!station.halt){
      const p=Railway.visit(d,station.i,start+t)
      if(p.step>.004&&p.step<.996){
       if(ride.door<.999||Math.abs(ride.s)>.001)issue('boarding in motion')
       stats.passengers++
      }
      if(Math.abs(p.open-ride.door)>.00001)issue('out of sync')
     }
    }
   }
  }
  s=base;Regional.sync()
  return stats
 },[+count,+salt])
 console.log(JSON.stringify(evidence))
 assert.ok(evidence.steps>0&&evidence.passengers>0&&evidence.segments>=evidence.towns)
 assert.deepEqual(Object.keys(evidence.issues),[])
},{mobile:device==='mobile'}).catch(e=>{console.error(e);process.exitCode=1})
