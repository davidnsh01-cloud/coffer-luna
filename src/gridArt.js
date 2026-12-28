// Distribution lines. Templates use metres, then share the street camera's scale.
const GridArt=(()=>{
 let library
 function makePoles(){
  const material=StreetLamps.lit(new T.MeshLambertMaterial({vertexColors:true}))
  function mast(big,far=false,distribution=false){
   const xyz=[],rgb=[],normals=[],iron='#516673',edge='#a4b3b1',paint='#db7133',dark='#314852'
   function stamp(geom,x,y,z,color,dir){
    if(dir)geom.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),dir))
    geom.translate(x,y,z)
    const c=new T.Color(color),flat=geom.index?geom.toNonIndexed():geom
    xyz.push(...flat.attributes.position.array);normals.push(...flat.attributes.normal.array)
    for(let i=0;i<flat.attributes.position.count;i++)rgb.push(c.r,c.g,c.b)
    geom.dispose();if(flat!==geom)flat.dispose()
   }
   const bar=(x,y,z,w,h,d,c)=>stamp(new T.BoxGeometry(w,h,d),x,y,z,c)
   const pin=(x,y,z,r1,r2,h,c)=>stamp(new T.CylinderGeometry(r1,r2,h,9),x,y,z,c)
   function beam(x,y,z,X,Y,Z,r,c){
    const dir=V(X-x,Y-y,Z-z),mid=V(x+X,y+Y,z+Z).multiplyScalar(.5)
    stamp(new T.BoxGeometry(r,dir.length(),r),mid.x,mid.y,mid.z,c,dir.normalize())
   }
   const high=big?13.6:8.7,arm=big?2.22:.918,at=high-(big?1.86:1.24)
   function template(){
    const geometry=new T.BufferGeometry()
    for(const [name,values] of [['position',xyz],['normal',normals],['color',rgb]])geometry.setAttribute(name,new T.Float32BufferAttribute(values,3))
    geometry.computeBoundingSphere()
    return {geometry,arm,at,high}
   }
   if(distribution){
    // A single bank, braces, bushings and conduit share a single batch.
    // Keep the pavement underneath open. Building services are buried.
    const y=big?6.45:4.65,z=big?.918:.546,width=big?1.38:.862
    for(const sign of [-1,1]){
     const x=sign*(big?.328:.093),atPole=big?.391:.097
     beam(x,y-.862,atPole,x,y,z+.347,.064,iron)
     bar(x,y,z*.71,.093,.119,z*.68+.456,dark)
     beam(x,y+.17,z-.269,x,y+.159,atPole,.066,edge)
    }
    bar(0,y+.072,z,width+.184,.097,.834,edge)
    bar(0,y+.522,z,width,.813,.661,'#607e83')
    for(let i=0;i<(big?10:6);i++){
     const x=(i-(big?4.5:2.5))*.128
     bar(x,y+.515,z+.332,.061,.606,.166,'#91adb2')
    }
    bar(0,y+.963,z,width+.09,.079,.738,iron)
    bar(0,y+.496,z+.428,.279,.269,.042,'#f2be4b')
    for(const a of [-1,1])beam(.029*a,y+.491,z+.456,-.023*a,y+.489+.102*a,z+.456,.029,dark)
    const warn=big?.32:.237
    for(let j=-1;j<=1;j++){
     const x=j*warn
     pin(x,y+1.14,z,.049,.075,.28,'#643f33')
     for(let n=0;n<3;n++)pin(x,y+1.061+n*.073,z,.073,.096,.043,'#bb9476')
     pin(x,y+1.286,z,.039,.044,.095,'#c58a56')
     const top=j?at:high
     beam(x,y+1.317,z,x,y+1.655,z-.074,.028,dark)
     beam(x,y+1.655,z-.074,j*arm,top+.44,0,.024,dark)
    }
    const side=-width*.485,foot=big?-.881:-.129
    pin(side,y+.656,z-.074,.034,.032,.88,paint)
    beam(side,y+.211,z-.074,side,y-.293,z-.074,.067,dark)
    beam(side,y-.293,z-.074,foot,.03,big?.89:.163,.062,dark)
    return template()
   }
   if(far){
    if(big){
     for(const a of [-1,1])for(const b of [-1,1]){
      beam(a*.91,0,b*.91,a*.14,high,b*.14,.146,iron)
      beam(a*.86,.49,b*.86,-a*.493,6.45,b*.493,.096,edge)
      beam(a*.493,6.45,b*.493,a*.224,at,-b*.224,.096,edge)
     }
     for(const a of [-1,1])beam(0,at-1.095,0,a*arm,at,0,.141,iron)
    }else pin(0,4.24,0,.109,.184,8.86,'#a8a49a')
   }else if(big){
    const rings=[[.16,.92],[3.7,.59],[7.45,.32],[at,.274],[high,.142]]
    for(let i=0;i<4;i++){
     const [h,w]=rings[i],[H,W]=rings[i+1]
     for(const a of [-1,1])for(const b of [-1,1]){
      if(!i){
       bar(a*w,.04,b*w,.45,.52,.45,'#aaaca2')
       bar(a*w,.345,b*w,.29,.106,.29,iron)
      }
      beam(a*w,h,b*w,a*W,H,b*W,.102,i%2?edge:iron)
      beam(a*w,h,b*w,-a*W,H,b*W,.046,iron)
      beam(a*w,h,b*w,a*W,H,-b*W,.046,iron)
      if(a===1)bar(0,H,b*W,W*2,.074,.079,dark)
      if(b===1)bar(a*W,H,0,.079,.074,W*2,dark)
     }
    }
    for(let a of [-1,1]){
     beam(a*.31,at-1.28,0,a*arm,at,0,.09,edge)
     beam(a*.28,at+1.19,0,a*(arm-.09),at,0,.064,iron)
     for(let i=0;i<3;i++)bar(a*(1.18+i*.18),at-.04,0,.12,.18,.17,i===1?'#ffe3ad':paint)
    }
    bar(0,high-.082,0,.68,.144,.27,dark)
    bar(0,2.62,.743,.58,.58,.064,paint)
    bar(0,2.62,.781,.406,.413,.02,'#ffe593')
    bar(0,2.62,.802,.065,.21,.022,dark)
   }else{
    pin(0,4.25,0,.073,.129,8.86,'#a8a49a')
    pin(0,.39,0,.145,.153,.96,iron)
    for(let a of [-1,1]){
     beam(0,at-.72,.01,a*.89,at,0,.073,iron)
     pin(0,1+a*.119,0,.139,.141,.113,a>0?paint:'#ffe093')
    }
    bar(0,high-.186,0,.47,.087,.14,iron)
    bar(.02,at-.53,.181,.35,.48,.22,'#586766')
   }
   bar(0,at,0,2*arm+.26,.119,.166,dark)
   for(let j=-1;j<=1;j++){
    const x=j*arm,y=!j?high:at
    if(far){bar(x,y+.18,0,.175,.485,.175,iron);continue}
    pin(x,y+.104,0,.04,.043,.29,edge)
    for(let k=0;k<(big?4:3);k++)pin(x,y+.08*k+.144,0,.077,.139,.066,'#89c7bd')
    pin(x,y+.411,0,.058,.056,.126,dark)
   }
   return template()
  }
  return {material,small:mast(false),large:mast(true),smallFar:mast(false,true),largeFar:mast(true,true),
   station:mast(true,false,true),bank:mast(false,false,true)}
 }
 function roadEdge(d,v){return d.roadCenters?.get(v)||v}
 // Place the feet in a free verge. Reject intersections, rivers, and doors.
 // The simulation owns the cadastral graph. For the physical feeder,
 // pick verge positions together, then remove redundant supports on a
 // straight run. Each edge keeps its original key for the network map.
 function route(d,neighbours,edges,wind,hub,service){
  const step=d.step,M=StreetUnits.metres,L=x=>x/M
  const at=i=>roadEdge(d,d.nodes[i]),links=new Map(),map=new Map()
  const roads=[],lots=[],keeps=[]
  for(const [a,b] of d.edges){
   const k=d._streets[E.link(a.num,b.num)]
   if(!k)continue
   const u=roadEdge(d,a),v=roadEdge(d,b)
   if(u.distanceToSquared(v)<.0001)continue
   roads.push({u,v,r:roadHalf(step,k),border:k===1?.024:walkRatio})
  }
  for(const p of d.lots)if(p.k){
   const v=p._spot||p.v
   const pad=step*plotScale(p.k)*(p._spotSetback??p.setback??p.fit??1)*(p.civicScale||1)
   lots.push({v,pad:pad*(isPark(p.k)?.58:1.027),door:p.facePoint})
  }
  for(const p of d.signalLamps||[])keeps.push(p.base)
  for(const p of d._fx?.roadPts||[])keeps.push(p)
  const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
  const gap=(p,a,b)=>segPointDist(a.x,a.z,b.x,b.z,p.x,p.z)
  function candidates(n,list){
   const c=at(n),local=roads.filter(o=>gap(c,o.u,o.v)<step*.89)
   const sites=lots.filter(o=>dist(c,o.v)<step*1.28)
   const street=keeps.filter(p=>dist(c,p)<step*.673)
   const choices=[]
   function test(dx,dz){
    const p=V(c.x+dx,0,c.z+dz)
    let cost=.92*Math.hypot(dx,dz)/step
    if((d.channel||d.lake)&&waterGap(d,p.x,p.z,.1)<.151)return
    let verge=step
    for(const {u,v,r,border} of local){
     const free=gap(p,u,v)-r
     if(free<Math.max(.052,step*border*.641))return
     verge=Math.min(verge,free-step*border)
    }
    if(verge<0)cost+=.43+(-verge)*6
    else if(local.length)cost+=Math.min(.45,verge*.9)
    for(const {v,pad,door} of sites){
     if(dist(p,v)<pad+L(.59))return
     if(door&&gap(p,v,door)<L(1.84))return
    }
    for(const q of street)if(dist(q,p)<L(1.32))return
    if(choices.some(q=>dist(p,q.p)<L(.53)))return
    choices.push({p,cost,dx,dz})
   }
   // Prefer parallel offsets from the road, including corner mitres.
   if(!local.length)test(0,0)
   for(const i of list){
    const b=at(i),l=dist(b,c)
    if(l<L(1.2))continue
    const u=(b.x-c.x)/l,v=(b.z-c.z)/l
    const k=d._streets[E.link(n,i)]||2
    const across=roadHalf(step,k)+step*(k===1?.024:walkRatio)+L(.44)
    for(const a of [-1,1])for(const m of [0,1,-1,.59,-.59,1.46,-1.46])
     test(across*(u*m-v*a),across*(v*m+u*a))
   }
   for(const f of (local.length?[.187,.263,.336]:[.055,.146,.222]))for(let j=0;j<16;j++){
    const a=j*pi/8
    test(step*f*Math.cos(a),step*f*Math.sin(a))
   }
   if(!choices.length)return [{p:c,cost:0,dx:0,dz:0,buried:true}]
   // Retain options from both sides of the road at complex junctions.
   choices.sort((a,b)=>a.cost-b.cost)
   // A purely radial cut discards all long-axis candidates in the
   // clearance behind a corner. Retain one good option in each sector.
   const kept=choices.slice(0,14),sectors=new Set()
   for(const q of choices){
    const a=Math.round(Math.atan2(q.dx,q.dz)*6/pi)
    if(!sectors.has(a)&&!kept.includes(q))kept.push(q)
    sectors.add(a)
   }
   return kept
  }
  for(const [n,list] of neighbours)links.set(n,{list,choices:candidates(n,list),kids:[]})
  // Penalise jumping across the road or reversing along an edge. Costs
  // are normalized to the local block size, independent of city density.
  function join(n,i,a,b){
   if(a.buried||b.buried)return 0
   const A=at(n),B=at(i),h=dist(A,B)
   if(h<L(1.2))return dist(a.p,b.p)*7
   const x=(B.x-A.x)/h,z=(B.z-A.z)/h
   const u=(z*a.dx-x*a.dz)/step,v=(z*b.dx-x*b.dz)/step
   const shift=(x*(b.dx-a.dx)+z*(b.dz-a.dz))/step
   const swap=u*v<-.003&&d._streets[E.link(n,i)]
   return (swap?6:0)+8*Math.abs(u-v)+2.9*shift*shift+
    (dist(a.p,b.p)<L(9)?1.65:0)+Math.max(0,-(h/step+shift))*12
  }
  // Tree dynamic programming handles forks; two local passes reconcile
  // rings added by the player. No pole positions enter the save file.
  const order=[],seen=new Set()
  for(const start of [hub,...wind,...neighbours.keys()]){
   if(!links.has(start)||seen.has(start))continue
   const queue=[start];seen.add(start)
   for(const n of queue){
    const a=links.get(n);order.push(n)
    for(const i of a.list)if(!seen.has(i)){
     seen.add(i);a.kids.push(i);links.get(i).parent=n;queue.push(i)
    }
   }
  }
  function best(n,fn){
   let cost=Infinity,win
   for(const a of links.get(n).choices){
    const score=fn(a)
    if(score<cost){cost=score;win=a}
   }
   return {cost,win}
  }
  for(let j=order.length-1;j>=0;j--){
   const n=order[j],a=links.get(n)
   for(const u of a.choices){
    u.total=u.cost
    for(const i of a.kids)u.total+=best(i,v=>v.total+join(n,i,u,v)).cost
   }
  }
  for(const n of order){
   const p=links.get(n).parent
   map.set(n,best(n,u=>u.total+(p==null?0:join(n,p,u,map.get(p)))).win)
  }
  // Reconcile bearings on both sides of each through support. The
  // offset from the survey vertex can change along a curved street.
  function bend(a,b,c){
   if(a.buried||b.buried||c.buried)return 0
   const L=dist(a.p,b.p),R=dist(c.p,b.p)
   if(!L||!R)return .17
   const dot=((a.p.x-b.p.x)*(c.p.x-b.p.x)+(a.p.z-b.p.z)*(c.p.z-b.p.z))/(L*R)
   const s=Math.max(0,dot+.914)
   return Math.min(4.6,s*s*5.8)
  }
  for(let pass=0;pass<3;pass++)for(const n of pass===1?[...order].reverse():order){
   const a=links.get(n)
   map.set(n,best(n,u=>{
    let score=u.cost
    for(const i of a.list){
     const b=links.get(i)
     score+=join(n,i,u,map.get(i))*(pass===0?1:.735)
     if(pass&&b.list.length===2)score+=bend(u,map.get(i),map.get(b.list[0]===n?b.list[1]:b.list[0]))
    }
    if(pass&&a.list.length===2)score+=bend(map.get(a.list[0]),u,map.get(a.list[1]))
    return score
   }).win)
  }
  const visible=[],spans=[],underground=[],poles=[],banks=[]
  // Avoid stacks of three or four poles at a single junction. A short
  // service can share the neighbouring pole. A crowded crossing uses duct.
  for(const n of order){
   const u=map.get(n)
   if(u.buried){u.p=surface(u.p,0);continue}
   const existing=poles.find(o=>dist(o.p,u.p)<L(10.6))
   if(existing){
    map.set(n,existing)
    if(service.has(n))existing.service=true
    continue
   }
   u.p=surface(u.p,deckLift(d,u.p.x,u.p.z))
   Object.assign(u,{n,service:service.has(n),ends:[]})
   poles.push(u)
  }
  const paired=new Set()
  for(const [n,i,key] of edges){
   const a=map.get(n),b=map.get(i)
   if(a===b||a.buried||b.buried){underground.push(key);continue}
   const k=E.link(a.n,b.n)
   if(paired.has(k)){underground.push(key);continue}
   const A=at(n),B=at(i),len=dist(a.p,b.p),h=dist(A,B)
   const side=p=>(p.x-A.x)*(B.z-A.z)-(p.z-A.z)*(B.x-A.x)
   const jump=d._streets[key]&&h>L(6)&&side(a.p)*side(b.p)<-((L(1.32)*h)**2)
   const crossed=lots.some(o=>gap(o.v,a.p,b.p)<o.pad*.915)
   const kink=(u,v)=>u.ends.some(q=>{
    const ax=q.p.x-u.p.x,az=q.p.z-u.p.z,bx=v.p.x-u.p.x,bz=v.p.z-u.p.z
    return ax*bx+az*bz>.238*len*dist(q.p,u.p)
   })
   const intersects=spans.some(([x,y])=>{
    if(x===a||x===b||y===a||y===b)return false
    const line=(a,b,c)=>(c.x-a.x)*(b.z-a.z)-(c.z-a.z)*(b.x-a.x)
    return line(a.p,b.p,x.p)*line(a.p,b.p,y.p)<0&&line(x.p,y.p,a.p)*line(x.p,y.p,b.p)<0
   })
   if(jump||crossed||intersects||kink(a,b)||kink(b,a)||len>L(82)){
    underground.push(key);a.riser=b.riser=true;continue
   }
   paired.add(k);a.ends.push(b);b.ends.push(a);spans.push([a,b,key])
  }
  // A pair of opposed acute turns across a single block is a cable
  // crossing. Keep its service junctions and physical risers on both
  // verges. In particular, never move the player's connection in the save.
  const bendScore=([a,b])=>{
   if(a.ends.length!==2||b.ends.length!==2)return 0
   const x=a.ends[0]===b?a.ends[1]:a.ends[0],y=b.ends[0]===a?b.ends[1]:b.ends[0]
   const side=(p,q)=>((q.p.x-p.p.x)*(b.p.z-a.p.z)-(q.p.z-p.p.z)*(b.p.x-a.p.x))/(dist(p.p,q.p)*dist(a.p,b.p))
   const s=side(a,x),t=side(b,y)
   return s*t<0&&Math.min(Math.abs(s),Math.abs(t))>.7?1+Math.abs(s*t)+L(12)/dist(a.p,b.p):0
  }
  const crossings=spans.filter(bendScore).sort((a,b)=>bendScore(b)-bendScore(a))
  for(const span of crossings)if(bendScore(span)){
   const [a,b,key]=span
   spans.splice(spans.indexOf(span),1);underground.push(key)
   a.ends.splice(a.ends.indexOf(b),1);b.ends.splice(b.ends.indexOf(a),1)
   a.riser=b.riser=true
  }
  for(const o of poles){
   const {p,ends}=o
   if(!ends.length&&!wind.has(o.n)&&o.n!==hub){o.buried=true;continue}
   // A lattice support only belongs on an exposed long rural span.
   o.big=ends.some(v=>dist(p,v.p)>L(48))&&!roads.some(r=>gap(p,r.u,r.v)<r.r+L(7))&&
    !lots.some(l=>dist(l.v,p)<l.pad+L(13))
   o.station=wind.has(o.n)||o.n===hub||
    (o.service||o.riser)&&banks.every(b=>dist(p,b)>L(52))
   if(o.station)banks.push(p)
   let a=ends[0],b=o,max=0
   for(const x of ends)for(const y of ends)if(x!==y){
    const len=dist(x.p,y.p)
    if(len>max){max=len;a=x;b=y}
   }
   const tangent=a?a.p.clone().sub(b.p).setY(0).normalize():V(0,0,1)
   const ref=Math.atan2(tangent.x,tangent.z)
   o.angle=ref
   if(ends.length>2){
    // Leave useful lateral separation on every branch of a T or X.
    let best=-Infinity
    for(let i=-16;i<=16;i++){
     const angle=ref+i*pi/32,sn=Math.sin(angle),cs=Math.cos(angle)
     let smallest=1
     for(const q of ends)smallest=Math.min(smallest,Math.abs((q.p.x-p.x)*sn+(q.p.z-p.z)*cs)/dist(p,q.p))
     const quality=Math.min(.639,smallest)-.003*Math.abs(i)
     if(quality>best){best=quality;o.angle=angle}
    }
   }
   o.cross=V(Math.cos(o.angle),0,-Math.sin(o.angle))
   visible.push(o)
  }
  return {map,visible,spans,underground}
 }
 function build(d,t=d.wireTown){
  if(!t.electric||!d.power)return
  const e=t.electric,active=new Set(d.power.live),wind=new Set(d.power.winds.map(i=>d.power.point[i]))
  const edges=[],neighbours=new Map(),M=StreetUnits.metres
  for(const key in e.lines){
   let [a,b]=key.split('/').map(Number)
   if(!d.nodes[a]||!d.nodes[b])continue
   for(const [u,v] of [[a,b],[b,a]]){
    if(!neighbours.has(u))neighbours.set(u,[])
    neighbours.get(u).push(v)
   }
   edges.push([a,b,key])
  }
  // The terminal of a new, still isolated turbine should already be visible.
  for(const i of wind)if(!neighbours.has(i))neighbours.set(i,[])
  if(!edges.length&&!neighbours.size){d.gridArt=null;return}
  const service=new Set(wind)
  service.add(e.hub)
  d.power.point.forEach((n,i)=>{
   if(t.lots[i]?.[0]!==3&&d.power.request[i]>0&&n!=null)service.add(n)
  })
  library??=makePoles()
  let parent=group(d.buildings),bigSet=[],smallSet=[]
  parent.name='Substations and feeders'
  const {map,visible,spans,underground}=route(d,neighbours,edges,wind,e.hub,service)
  for(const o of visible){
   o.design=o.big?library.large:library.small
   o.hot=active.has(o.n)
   ;(o.big?bigSet:smallSet).push(o)
  }
  const batches=[]
  for(const list of [bigSet,smallSet])if(list.length){
   const big=list===bigSet,name=big?'Стальная опора':'Распределительная опора'
   function mesh(g,far){
    const m=new T.InstancedMesh(g,library.material,list.length)
    m.receiveShadow=true;m.castShadow=!far;m.name=name;m.count=0;m.frustumCulled=false
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(m)
    return m
   }
   const detailed=mesh(list[0].design.geometry,false)
   const distant=mesh((big?library.largeFar:library.smallFar).geometry,true)
   for(const o of list)o.matrix=new T.Matrix4().makeRotationY(o.angle).scale(V(1/M,1/M,1/M)).setPosition(o.p)
   const transformer=mesh((big?library.station:library.bank).geometry,true)
   transformer.name='Трансформатор и кабельный спуск'
   batches.push({detailed,distant,transformer,list})
  }
  const cord=[],tube=[],normals=[],idx=[]
  const rod=(p,q)=>{
   const offset=tube.length/3,u=q.clone().sub(p).normalize(),x=V(0,1,0).cross(u).normalize(),y=V().crossVectors(x,u)
   for(let n=0;n<4;n++){
    let ax=x.clone().multiplyScalar(Math.cos(n*pi/2)).addScaledVector(y,Math.sin(n*pi/2))
    for(const pt of [p,q]){
     tube.push(pt.x+.0025*ax.x,pt.y+.0025*ax.y,pt.z+.0025*ax.z)
     normals.push(ax.x,ax.y,ax.z)
    }
    let a=offset+n*2,b=offset+((n+1)%4)*2
    idx.push(a,b,a+1,a+1,b,b+1)
   }
  }
  let spanCount=0
  for(const span of spans){
   const [u,v]=span,across=V(v.p.z-u.p.z,0,u.p.x-v.p.x).normalize()
   // Match left to left in the span's own frame. Comparing mast
   // rotations alone braids outside phases on opposite corners.
   const sign=span[3]=u.cross.dot(across)*v.cross.dot(across)<0?-1:1
   spanCount++
   for(let k=-1;k<=1;k++){
    const tip=(o,j)=>o.p.clone().addScaledVector(o.cross,j*o.design.arm/M).addScaledVector(up,((j?o.design.at:o.design.high)+.445)/M)
    const p=tip(u,k),q=tip(v,k*sign),dist=Math.hypot(p.x-q.x,p.z-q.z)
    const sag=Math.min(.094,dist*dist*.0054),count=Math.max(4,Math.min(14,Math.ceil(dist*2.54)))
    let last=p
    for(let j=1;j<=count;j++){
     const f=j/count,at=p.clone().lerp(q,f)
     at.y-=4*sag*f*(1-f)
     seg(cord,last,at);rod(last,at);last=at
    }
   }
  }
  const wires=lines(parent,cord,0x2c3d45,.78)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(tube,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setIndex(idx)
  const near=new T.Mesh(g,new T.MeshLambertMaterial({color:0x38424b,side:T.DoubleSide}))
  parent.add(near)
  d.gridArt={parent,map,near,wires,edges,spans,visible,underground,spanCount,stations:[...bigSet,...smallSet].filter(o=>o.station).length,towers:bigSet.length,poles:smallSet.length,batches,last:V(1e6,0,0)}
  assign(d.gridArt,null,false)
 }
 const eye=V(),inv=new T.Matrix4()
 function assign(a,viewer,close){
  const range=StreetUnits.local(handheld?46:69)
  if(viewer)a.last.copy(viewer)
  a.ground=!!viewer;a.close=close
  for(const {detailed,distant,transformer,list} of a.batches){
   detailed.count=distant.count=transformer.count=0
   for(const o of list){
    const m=(viewer?o.p.distanceToSquared(viewer)<range*range:close)?detailed:distant
    m.setMatrixAt(m.count++,o.matrix)
    if(o.station&&m===detailed)transformer.setMatrixAt(transformer.count++,o.matrix)
   }
   for(const m of [detailed,distant,transformer]){
    m.visible=m.count>0
    if(m.visible)m.instanceMatrix.needsUpdate=true
   }
  }
 }
 // Dark façades reuse the ordinary glass shader with its room term off.
 function shed(p){
  const dormant=materials['#25333c']??=new T.MeshStandardMaterial({color:'#25333c'})
  p.traverse(o=>{
   if(!o.isMesh)return
   if(o.geometry===shopSpill)o.scale.setScalar(0)
   if(o.geometry===paneGeo||o.geometry===roundPane||o.geometry===displayGeo)o.userData.coldPane=true
   else if(o.material?.emissive?.getHex())o.material=dormant
  })
 }
 function prepare(d,t){
  d._hotWires=null
  if(t.electric){
   d.wireTown=t;d.power=E.electricity(t,s)
  }else if(!t.roads&&d._streets&&d.c===currentCell){
   const service=E.inheritedLines(t,d._streets,E.streetGraph(d))
   d.wireTown=service.t;d.power=service.stats
  }else{d.wireTown=t;d.power=null}
 }
 function update(d,z){
  const a=d.gridArt
  if(!a)return
  a.parent.visible=z>162
  if(!a.parent.visible)return
  const observer=StreetPlay.localEye()
  const view=observer?eye.copy(observer.position).applyMatrix4(inv.copy(d.root.matrix).invert()):null
  const close=!view&&z>1120
  if(a.ground!==!!view||a.close!==close||view&&view.distanceToSquared(a.last)>.081)assign(a,view,close)
  a.near.visible=z>940||!!StreetPlay.state
  a.wires.visible=!a.near.visible&&z>235
  a.wires.material.opacity=.86*smooth(235,560,z)
 }
 return {build,update,prepare,shed}
})()
