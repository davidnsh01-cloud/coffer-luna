// Compare the whole vehicle to each solid stripe and both rounded kerbs.
// avenueQA additionally follows the full car through a live district seam.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
// 'catalog' covers consecutive land cells. For a focused rerun pass
// a comma-separated list of city ids in place of the count.
const [arg='56',start='0',mode='sample',borders]=process.argv.slice(2)
const targets=arg.includes(',')?arg.split(',').map(Number):null,count=targets?.length??Number(arg)
run(async({page})=>{
 const data=await page.evaluate(([count,start,mode,targets,borders])=>{
  const ids=[10026,3000,21016,89094,89096,55060,86019,13030,38227,99111,0,76076,148000,55036,69251,69110,69186,69170,69203,69135,69109,3324,38195,201117,82186,121020,1074,114039,66004,170024,38098,68204,
   // Short approaches, folded ends and parallel roads at the borders.
   201160,190217,72158,25111,144114,74062,63050,96050,177052,82015,36084,11004,124027,95160,69074,187012,159069,208065,79005,102034,93107,38112,142029,96029]
  const stats={start,towns:0,turns:0,merges:0,exits:0,by:{},issues:{},cases:[],failures:0,worst:1,turn:0,sharp:0,samples:0}
  if(borders)Object.assign(stats,{plots:0,garages:0,shared:0,joins:[]})
  function issue(t){stats.issues[t]=(stats.issues[t]||0)+1}
  const delta=V()
  for(let n=start;n<start+count;n++){
   const id=targets?targets[n-start]:mode==='catalog'?land[n].id:(ids[n]??land[(n*127+37)%land.length].id)
   const c=byId.get(id),d=district(c)
   stats.towns++
   const graph=new Map()
   function add(v,b){
    let adj=graph.get(v)
    if(!adj)graph.set(v,adj=[])
    if(!adj.includes(b))adj.push(b)
   }
   for(const {a,b} of d.footways.segments){add(a,b);add(b,a)}
   for(const [v,r] of d.markedBends){
    // Match the paint arms. An exit laid over an existing through
    // lane shares its solid line until it peels off the boulevard.
    let h
    for(const exit of d.exits)if(exit?.[0]===v){
     const dir=exit[1].clone().sub(v).normalize()
     const shared=graph.get(v)?.some(b=>b.clone().sub(v).normalize().dot(dir)>.98)
     if(shared){stats.merges++;continue}
     h=exit;add(v,h[1])
    }
    const adj=graph.get(v)
    if(!adj||adj.length!==2){
     issue('unmatched')
     stats.cases.push([id,v.num,'arms',adj?.length||0])
     continue
    }
    const [first,second]=adj
    const dirA=first.clone().sub(v).normalize(),dirB=second.clone().sub(v).normalize()
    const cos=dirA.dot(dirB)
    if(cos<-.996)continue
    const corner=mix(v,first,r/first.distanceTo(v)),end=mix(v,second,r/second.distanceTo(v))
    const strip=[],kerbs=[]
    for(const arc of d.footways.arcs.filter(a=>a.v===v)){
     const {p,q,tip,steps}=arc
     for(let i=0;i<=steps*3;i++){
      const t=i/(steps*3),o=arc.round?Footways.radial(arc,t).x:mix(mix(p,tip,t),mix(tip,q,t),t)
      kerbs.push(surface(o,StreetGrade.lip+deckLift(d,o.x,o.z)).applyMatrix4(d.root.matrix))
     }
    }
    const lane=(p,tangent)=>{
     const left=V(tangent.z,0,-tangent.x).normalize()
     for(const s of [-1,1])strip.push(surface(p.clone().addScaledVector(left,d.step*.0079*s),StreetGrade.lip+deckLift(d,p.x,p.z)).applyMatrix4(d.root.matrix))
    }
    for(let i=0;i<=31;i++){
     const t=i/31,a=mix(corner,v,t),b=mix(v,end,t)
     lane(mix(a,b,t),b.sub(a))
     if(i%2===0){
      lane(corner.clone().addScaledVector(dirA,.38*t),dirA)
      if(!h)lane(end.clone().addScaledVector(dirB,.38*t),dirB)
     }
    }
    const angles=Math.round(Math.acos(-cos)*180/Math.PI)
    stats.turns++
    if(h)stats.exits++
    if(angles>90)stats.sharp++
    for(const dir of [-1,1]){
     const pts=dir===1?[first,v,second]:[second,v,first]
     // Buses use the urban network, long-distance trucks take the exits.
     const m=buildPathMeta(pts,d._streets),at=m.dist[1]
     const car=h?{meta:m,l:.36,w:.164}:{meta:m,l:.42,w:.19}
     const key=(h?'exit':'avenue')+(dir*dirA.z*dirB.x-dir*dirB.z*dirA.x>0?'Inner':'Outer')
     const g=stats.by[key]??={n:0,bad:0,lips:0,lip:1,centre:0,opposed:0,turn:0,worst:1}
     g.n++
     let pavement=10,min=10,centre=10,peak=0,worst=null,last=null
     for(let i=-16;i<=16;i++){
      const u=i*.034
      if(at+u<.023||at+u>m.totalLen-.023)continue
      const p=lanePose(car,d,at+u)
      if(!Number.isFinite(p.x+p.y+p.z+p.f.x+p.f.z+p.r.x+p.r.z))throw Error('Invalid pose in '+id)
      stats.samples++
      if(last)peak=Math.max(peak,Math.acos(Math.min(1,last.f.dot(p.f))))
      last=p
      for(const z of kerbs){
       delta.copy(z).sub(p)
       const dist=Math.max(Math.abs(p.r.dot(delta))-car.w*.5,Math.abs(p.f.dot(delta))-car.l*.5)
       pavement=Math.min(pavement,dist)
      }
      for(const z of strip){
       delta.copy(z).sub(p)
       const dist=Math.max(Math.abs(p.r.dot(delta))-car.w*.5,Math.abs(p.f.dot(delta))-car.l*.5)
       if(dist<min){min=dist;worst=u}
       centre=Math.min(centre,delta.lengthSq())
      }
     }
     centre=Math.sqrt(centre)
     if(peak>.4)g.turn++
     stats.turn=Math.max(peak,stats.turn)
     stats.worst=Math.min(min,stats.worst)
     g.worst=Math.min(g.worst,min)
     g.lip=Math.min(g.lip,pavement);if(pavement<-.002)g.lips++
     if(min<-.001){g.bad++;stats.failures++}
     if(centre<.079)g.centre++
     if(centre<.016)g.opposed++
     if(min<-.001||peak>.4||pavement<-.002){
      const a=stats.cases
      a.push([id,v.num,key,angles,+min.toFixed(4),+centre.toFixed(3),+peak.toFixed(3),+r.toFixed(3),+m.segLen[0].toFixed(2),+m.segLen[1].toFixed(2),worst,+pavement.toFixed(4)])
      if(a.length>48)a.length=48
     }
    }
   }
   if(borders){
    for(const [j,w] of c.near.entries())if(c.roadLinks?.has(w.id)||w.roadLinks?.has(id)){
     if(!d.exits[j]?.[1]){issue('missing exit');stats.cases.push([id,w.id,'exit'])}
    }
    for(const p of d.ps)if(p.k){
     stats.plots++
     if(!Number.isFinite(p._spotSetback)||Math.abs(plotScale(p.k)*p._spotSetback-.24)>1e-6){
      issue('footprint');stats.cases.push([id,p.k,'size'])
     }
     if(p.carGate)stats.garages++
     else if(p.parkingHost?.carGate)stats.shared++
     else{issue('access');stats.cases.push([id,p.k,'access'])}
    }
    const side=stats.joins??=[]
    for(const [j,tail] of d.exits.entries())if(tail&&tail.length>1){
     const w=d.c.near[j],p=tail.at(-1),gate=surface(p,StreetGrade.road+.001+deckLift(d,p.x,p.z)).applyMatrix4(d.root.matrix)
     const r=gate.clone().normalize()
     const vec=q=>q.toArray().map(n=>+n.toFixed(7))
     const toward=dist=>{
      let y=p
      for(let n=tail.length-2;n>=0;n--){
       const b=tail[n],length=b.distanceTo(y)
       if(length>=dist||n===0){
        const x=mix(y,b,Math.min(1,dist/(length||1e-8)))
        const axis=gate.clone().sub(surface(x,StreetGrade.road+.001+deckLift(d,x.x,x.z)).applyMatrix4(d.root.matrix))
        return vec(axis.addScaledVector(r,-r.dot(axis)).normalize())
       }
       dist-=length;y=b
      }
     }
     let sharp=1
     for(let i=1;i<tail.length-1;i++){
      const u=tail[i].clone().sub(tail[i-1]).normalize(),v=tail[i+1].clone().sub(tail[i]).normalize()
      sharp=Math.min(sharp,u.dot(v))
     }
     side.push([id,w.id,vec(gate),toward(.175),toward(.027),+sharp.toFixed(5)])
    }
   }
   drop(d)
  }
  return stats
 },[count,+start,mode,targets,!!borders])
 // Optional batch output for roadSurvey.cjs. Adjacent districts do
 // not have to fit in memory at once. Use a fresh folder per build.
 if(borders){
  const fs=require('node:fs'),path=require('node:path')
  fs.mkdirSync(borders,{recursive:true})
  fs.writeFileSync(path.join(borders,start+'.joins'),JSON.stringify(data.joins))
  data.joins=data.joins.length
 }
 console.log(JSON.stringify(data))
 assert(data.turns&&data.towns===+count&&data.samples>0)
 assert.deepEqual(data.issues,{})
 assert.equal(data.failures,0)
 assert.deepEqual(data.cases,[])
 for(const row of Object.values(data.by))assert(!row.centre&&!row.opposed&&!row.lips&&!row.turn)
}).catch(e=>{console.error(e);process.exitCode=1})
