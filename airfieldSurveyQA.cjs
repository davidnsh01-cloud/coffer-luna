// Survey airport parcels in real terrain, including mountains and islands.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
// "catalog" selects consecutive land cells, allowing a complete review in
// bounded batches. "ids" takes a comma-separated replay list in the first argument.
// "claim"/"owned" exercise the same two cases with a mayor and saved roads.
const [count='45',salt='0',view='desktop',mode='sample']=process.argv.slice(2)
run(async({page,init})=>{
 await init(10026)
 const summary=await page.evaluate(([n,salt,mode,ids])=>{
  const base=s,places=[10026,10027,0,76076,89094,89096,86019,3000,13030,55060,21037,148000,38227,55036,80114,9009,38040,161122,148034,148026,148017,80049,80100]
  const stats={total:0,coast:0,hills:0,river:0,arid:0,island:0,absent:[],samples:[],skipped:[],feed:0,short:0,shared:0,strip:{},worst:0,times:[],clearance:100,issues:{}}
  const tiny=land.slice().sort((a,b)=>E.capacity(a.id)-E.capacity(b.id)).slice(0,30)
  const catalog=mode!=='sample',claimed=mode==='claim'||mode==='owned'
  if(catalog)Object.assign(stats,{start:salt,available:land.length,buildings:0,moved:0,own:0,group:0,fit:0,expanded:0,lakes:0,unfaced:0,courts:0,depots:0,built:0,layout:[]})
  const check=(err,id)=>{const a=stats.issues[err]??=[];if(!a.includes(id))a.push(id)}
  for(let i=salt;i<n+salt;i++){
   for(const d of cache.values())drop(d)
   s=E.fresh();s.epoch=175
   const c=mode==='ids'||mode==='owned'?byId.get(ids[i-salt]):catalog?land[i]:
    byId.get(places[i])||tiny[i-places.length]||land[(15322+i*3631)%land.length]
   if(!c&&catalog)break
   if(claimed){
    const err=E.act(s,'surveyor',{op:'claim',id:c.id})
    if(err)throw Error(err)
   }
   const t=s.towns[c.id]??=E.councilTown(s,c.id),net=E.network(t)
   const k=t.lots.findIndex(([b],j)=>!b&&net.access[j]&&(!catalog||E.serviceFit(t,j))&&!t.sites?.[j]&&!t.fields?.[j]&&!t.zones?.[j])
   if(k<0){stats.skipped.push(c.id);continue}
   if(claimed){
    t.cash=2e6;t.peak=77000
    const err=E.act(s,'surveyor',{op:'build',id:c.id,n:k,k:26})
    if(err)throw Error(c.id+' '+err)
    stats.built++
   }else t.lots[k]=[26,1+i%4]
   Regional.sync()
   const home=district(c),d=district(Regional.airport(c.id).c),p=d.airport
   // Airport grading and neighbour refresh must not relocate the lake
   // beneath the apron after taking account of exchanged building lots.
   const lake=fitLake({c,poly:home.poly,city:home.city,ps:home.cadastralLots,step:home.step},t)
   if(!!lake!==!!home.lake||lake&&(home.lake.center.distanceTo(lake.center)>1e-5||
      Math.abs(home.lake.rx-lake.rx)>1e-5))check('displaced lake',c.id)
   if(catalog){
    if(lake)stats.lakes++
    const layout=E.layout(c.id)
    stats.layout[layout]=(stats.layout[layout]||0)+1
    if(home.replanned)stats.expanded++
    for(const g of home.carGates){
     const {stall,mouth,curb,h,entrance,edge}=g
     if(Math.abs(stall.distanceTo(mouth)-curb-.316)>1e-4||curb<h+.08||
        segPointDist(edge.A.x,edge.A.z,edge.B.x,edge.B.z,mouth.x,mouth.z)>.001||
        !insideLot(g.lot,entrance)||!shoreClear(home,entrance.x,entrance.z,.18))check('bad gate',c.id)
    }
   }
   if(catalog)for(const [j,b] of home.ps.entries())if(b.k){
    stats.buildings++
    if(b.movedFrom!=null)stats.moved++
    const size=plotScale(b.k)*home.step
    if(!b.front)stats.unfaced++
    if(b.court)stats.courts++
    if(b.k===14&&net.access[j]){
     stats.depots++
     if(!b.frontA||b.frontA===b.frontB||!lotRoadAnchor(home,b,home._roadAdj)?.edge)check('depot corner',c.id)
    }
    if(!Number.isFinite(b._spotSetback)||b.facePoint.distanceTo(b._spot)<1e-7)check('pose',c.id)
    if(waterGap(home,b._spot.x,b._spot.z,size*1.42)<size*Math.SQRT2+.114)check('house in water',c.id)
    const axis=b.facePoint.clone().sub(b._spot).normalize(),side=V(axis.z,0,-axis.x)
    if(t.lots[j][0]!==b.k||Math.abs(plotScale(b.k)*b._spotSetback-.24)>1e-6)check('size',c.id)
    else stats.fit++
    for(const x of [-size,size])for(const z of [-size,size]){
     if(!insideLot(b,b._spot.clone().addScaledVector(axis,x).addScaledVector(side,z)))check('boundary',c.id)
    }
    if(b.carGate)stats.own++
    else if(b.parkingHost?.carGate)stats.group++
    else check('no gate',c.id)
   }
   if(d!==home)stats.shared++
   stats.total++;stats.coast+=+(c.near.some(n=>n.r<0));stats.hills+=+!!c.high
   stats.island+=+c.near.every(n=>n.r<0);stats.river+=+!!d.channel;stats.arid+=+(c._arid>.55)
   if(!p||p.station.id!==c.id){stats.absent.push([c.id,Math.round(E.capacity(c.id)),c.v.y]);continue}
   const {point,L,pos,feed,near,tried}=p
   stats.times.push(p.cost||0)
   if(p.short)stats.short++
   if(feed)stats.feed++
   else check('no road',c.id)
   stats.strip[2*L]=(stats.strip[2*L]||0)+1
   stats.worst=Math.max(stats.worst,tried)
   if(i-salt<12)stats.samples.push([c.id,L,Math.round(pos.length()),feed&&+feed.dist.toFixed(1),tried])
   if(Railway.inside(d.city,pos))check('in city centre',c.id)
   // Test both runway edges and the axis. A clear centre point alone
   // would miss a long strip aimed back through the residential zone.
   for(const x of [-.87,0,.87])for(let j=0;j<=128;j++){
    if(Railway.inside(d.city,point(x,blend(-L,L,j/128))))check('strip in town',c.id)
   }
   for(const p of d.ps)if(p.k){
    const v=p._spot||p.v
    if(near(v,1.084))check('in yard',c.id)
    stats.clearance=Math.min(stats.clearance,v.distanceTo(pos))
   }
   for(const [a,b] of p.short?[[-.81,.81],[-5.34,-.81]]:[[-2.72,.82],[-7.74,-2.7]]){
    const h=a< -4?p.short?2.18:3.29:L
    for(let j=0;j<=13;j++)for(let v=0;v<=128;v++){
     const u=point(blend(a,b,j/13),blend(-h,h,v/128)+(p.short&&a< -4?p.offset:0))
     if(!Railway.inside(d.poly,u,.29))check('over border',c.id)
     if(waterGap(d,u.x,u.z,.28)<.12)check('wet',c.id)
    }
   }
   for(const path of d.smoothHighways)for(let j=1;j<path.length;j++)for(let step=0;step<=20;step++)if(near(mix(path[j-1],path[j],step/20),.49))check('on highway',c.id)
  }
  s=base;Regional.sync()
  stats.average=stats.times.reduce((a,b)=>a+b,0)/stats.times.length
  stats.peak=Math.max(...stats.times)
  delete stats.times
  return stats
 },[mode==='ids'||mode==='owned'?count.split(',').length:+count,+salt,mode,count.split(',').map(Number)])
 console.log(JSON.stringify(summary))
 assert.ok(summary.total>0)
 if(mode!=='sample')assert.deepEqual(summary.skipped,[])
 assert.deepEqual(summary.absent,[])
 assert.deepEqual(summary.issues,{})
},{mobile:view==='mobile'}).catch(e=>{console.error(e);process.exitCode=1})
