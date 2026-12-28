// Tracks are surveyed in the tangent plane of each district. At a seam
// both sections use the very same point and normal on the planet.
const Railway=(()=>{
 const deck=.91,axle=.285,gauge=.102,half=.286,doorSlide=.072
 const charcoal='#212936',iron='#536273',stone='#aaa79b',chalk='#e6e3cf',ochre='#dfa940'
 // A short turnout feeds each existing platform. The same handedness
 // follows travel through reversed district frames and across borders.
 const spacing=.202
 function spread(r,s){
  const tail=r.head?r.len-s:Infinity
  return spacing*smooth(0,1,Math.min(r.end?(s-Math.max(.96,r.end.back))/Math.max(.65,Math.min(2.15,r.len-r.end.back-1.6)):1,(tail-.94)/1.95))
 }
 function lane(r,s,dir){
  const q=r.position(s)
  return q.addScaledVector(perp(r.direction(s)).normalize(),dir*spread(r,s))
 }
 const perp=v=>V(v.z,0,-v.x)
 function station(d,p){
  const pos=p._spot||p.v,yaw=p.facePoint?Math.atan2(p.facePoint.x-pos.x,p.facePoint.z-pos.z):-d.c.i*2.4
  const heading=V(-Math.sin(yaw),0,-Math.cos(yaw)),size=d.step*plotScale(25)*(p._spotSetback??p.setback??p.fit??1)
  const u=pos.clone().addScaledVector(perp(heading),-.557*size)
  const datum=siteLevel(25,size*storeyScale(25))
  return {pos:u,heading,size,rail:datum+size*.127,back:size*.881,ground:surface(pos,datum).y+size*.127}
 }
 function seam(c,v,peer){
  const pos=localPoint(c,v)
  const travel=peer?peer.v.clone().sub(c.v):v
  const axis=V(travel.dot(c.east),0,travel.dot(c.south)).normalize()
  return {pos,axis}
 }
 function path(points){
  const pts=[],along=[]
  let length=0
  for(const q of points){
   const prev=pts.at(-1),span=prev?q.distanceTo(prev):0
   if(prev&&span<.00001)continue
   length+=span;along.push(length);pts.push(q)
  }
  const position=s=>{
   let i=0,j=pts.length-1
   while(j-i>1){
    const k=(i+j)>>1
    if(along[k]<=s)i=k
    else j=k
   }
   return mix(pts[i],pts[j],(s-along[i])/(along[j]-along[i]))
  }
  const direction=s=>position(s+.17).sub(position(s-.17)).normalize()
  return {pts,along,length,position,direction}
 }
 function curve(a,b,radius=11){
  const dist=a.pos.distanceTo(b.pos)
  const guide=Math.min(1.24,.17*dist)
  const entry=a.pos.clone().addScaledVector(a.heading,guide)
  const exit=b.pos.clone().addScaledVector(b.axis,-guide)
  const reach=Math.min(radius,entry.distanceTo(exit)*.36)
  const spline=new T.CubicBezierCurve3(entry,entry.clone().addScaledVector(a.heading,reach),
   exit.clone().addScaledVector(b.axis,-reach),exit)
  return [a.pos,...spline.getPoints(Math.max(16,Math.ceil(spline.getLength()/.38))),b.pos]
 }
 function obstacles(d,t){
  const plots=d.lots.flatMap((p,i)=>{
   if(!(p.k||t.fields?.[i]||t.sites?.[i]))return []
   const v=p._spot||p.v
   return [{x:v.x,z:v.z,r:t.fields?.[i]?2.3:p.publicRadius||1.14,p}]
  })
  for(const lot of d.lots){
   const g=lot.carGate
   if(!g)continue
   const centre=g.entrance.clone().addScaledVector(g.axis,g.depth*.5)
   plots.push({x:centre.x,z:centre.z,r:Math.hypot(g.depth*.5,.22)})
  }
  return (q,ignore,r=.35)=>{
   if(d.airport?.near(q,r+.18))return true
   for(const o of plots)if(o.p!==ignore&&(o.x-q.x)**2+(o.z-q.z)**2<(r+o.r)**2)return true
   return false
  }
 }
 // A request stop in an unowned district sits beside, never on top of, a
 // highway. The station is a transport facility, not a new economic lot.
 function halt(d,gate,blocked){
  const c=d.c
  let best,least=Infinity
  const candidates=[]
  for(const path of d.smoothHighways)for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],m=b.clone().sub(a).normalize()
   if(a.distanceTo(b)<.3)continue
   for(let j=0;j<a.distanceTo(b);j+=1.5){
    const p=a.clone().addScaledVector(m,j)
    if(p.length()<6||p.distanceTo(gate.pos)<7)continue
    for(const side of [-1,1]){
     const pos=p.clone().addScaledVector(perp(m),side*1.82)
     const dir=m.clone().multiplyScalar(m.dot(gate.pos.clone().sub(pos))<0?-1:1)
     candidates.push({pos,heading:dir,road:p})
    }
   }
  }
  for(let f=.25;f<.88;f+=.05){
   const pos=gate.pos.clone().multiplyScalar(f)
   candidates.push({pos,heading:gate.axis})
  }
  for(const v of candidates){
   const {pos,heading,road}=v
   const toward=gate.pos.clone().sub(pos).normalize()
   const charge=(road?0:18)+(1-heading.dot(toward))*11+Math.abs(pos.length()-gate.pos.length()*.41)+1.3*Math.abs(pos.distanceTo(gate.pos)-gate.pos.length()*.66)
   if(charge>least||!d.clearSpace(pos.x,pos.z,.84)||blocked(pos,null,1.13))continue
   if(!inside(d.poly,pos,1.16))continue
   if(d.rail?.some(p=>p.halt?.pos.distanceTo(pos)<2.96))continue
   best=v;least=charge
  }
  const pick=best||{pos:gate.pos.clone().multiplyScalar(.76),heading:gate.axis}
  const {pos,heading}=pick
  const side=pick.road&&perp(heading).dot(pick.road.clone().sub(pos))<0?-1:1
  return {...pick,size:.736,side,rail:.149,back:.83,ground:surface(pos,.149).y}
 }
 function inside(poly,p,pad=0){
  for(const [i,a] of poly.entries()){
   const b=poly[(i+1)%poly.length],dx=b.x-a.x,dz=b.z-a.z,q=a.x*dz-a.z*dx
   if(Math.sign(q)*((a.x-p.x)*dz-(a.z-p.z)*dx)<pad*Math.hypot(dx,dz))return false
  }
  return true
 }
 // A through platform has two different approaches on one straight
 // tangent. Prefer a free verge within walking distance of a country road.
 function through(d,leg,gate,blocked){
  const other=d.rail.find(q=>q.leg===leg.mate)
  if(other){
   const p=other.halt
   return {...p,heading:p.heading.clone().negate(),side:-p.side,second:true}
  }
  const target=localPoint(d.c,leg.mate.to)
  const base=gate.pos.clone().sub(target).normalize()
  const lane=perp(base),span=target.distanceTo(gate.pos)
  const choices=[]
  for(const route of d.smoothHighways)for(let j=1;j<route.length;j++){
   const a=route[j-1],b=route[j],ds=a.distanceTo(b),f=b.clone().sub(a).normalize()
   if(ds<.12)continue
   for(let m=0;m<ds;m+=1.63)for(const s of [-1,1]){
    const road=a.clone().addScaledVector(f,m)
    const pos=road.clone().addScaledVector(perp(f),1.82*s)
    const heading=f.clone().multiplyScalar(f.dot(base)>0?1:-1)
    if(heading.dot(base)>.51)choices.push({road,pos,heading})
   }
  }
  for(const f of [.5,.4,.6,.3,.7,.22,.78,.12,.88]){
   const mid=mix(gate.pos,target,f)
   for(let i=0;i<=18;i++){
    const pos=mid.clone().addScaledVector(lane,1.64*(i%2?-1:1)*Math.ceil(i/2))
    choices.push({pos,heading:base})
   }
  }
  let best=null,score=Infinity
  for(const p of choices){
   const {pos,road,heading}=p
   const a=pos.distanceTo(gate.pos),b=pos.distanceTo(target)
   if(Math.min(a,b)<6.2)continue
   const inDot=heading.dot(gate.pos.clone().sub(pos).normalize()),outDot=heading.dot(pos.clone().sub(target).normalize())
   let cost=(road?0:12)+Math.abs(a-b)*.146+(a+b-span)*.37+(2-inDot-outDot)*15
   if(cost>score||!inside(d.poly,pos,1.42)||blocked(pos,null,1.34)||!d.clearSpace(pos.x,pos.z,1.13))continue
   for(const sign of [-1,1]){
    for(let m=1;m<6;m+=.55){
     const q=pos.clone().addScaledVector(heading,sign*m)
     if(!inside(d.poly,q,.379)||!d.clearSpace(q.x,q.z,.456)||blocked(q,null,.5)){cost+=19;break}
    }
   }
   if(cost<score){score=cost;best=p}
  }
  const pick=best||halt(d,gate,blocked)
  const {pos,heading,road}=pick
  const side=road&&perp(heading).dot(road.clone().sub(pos))<0?-1:1
  return {...pick,size:.736,side,rail:.149,back:.887,ground:surface(pos,.149).y,through:true}
 }

 // Survey a clear fan behind the concourse before allocating the remaining
 // drives. The address, economic links and timetable survive a change of lot.
 function reserve(d,t,choices,adopt){
  const service=Regional.info(d)
  if(!service?.legs?.length)return
  for(const stop of service.stops){
   if(stop.halt||stop.k!==25||!stop.lines.length)continue
   const home=d.ps[stop.i]
   if(home?.k!==25)continue
   const links=service.legs.filter(e=>(e.start===stop||e.finish===stop)&&!(e.first&&e.last))
   if(!links.length)continue
   const gates=links.map(e=>e.first?seam(d.c,e.to,e.line.parts[e.index+1].c):seam(d.c,e.from,e.line.parts[e.index-1].c))
   const taken=obstacles(d,t)
   const blocked=(q,ignore,r)=>taken(q,home,r)
   let best=null
   for(const {plot,j} of choices(stop.i,44)){
    const end=station(d,plot)
    const cost=plot.v.distanceTo(home.v)
    if(best?.clear&&cost>best.cost+2.4)break
    // Allow a short curve where the adjoining street runs diagonally.
    const exit=end.pos.clone().addScaledVector(end.heading,1.13)
    if(blocked(exit,home,.42)||!d.freeOfRoads(exit.x,exit.z,.391))continue
    for(const [k,gate] of gates.entries()){
     const dir=gate.pos.clone().sub(end.pos).normalize(),match=dir.dot(end.heading)
     if(match<-.37&&best)continue
     const trial=approach(d,stop,gate,blocked,false,links[k],plot)
     const plan=trial.plan
     let reach=end.back
     for(let x=end.back+.18;x<plan.length-.42;x+=.208){
      const a=plan.position(x)
      if(blocked(a,home,.49)||x<5.75&&!d.freeOfRoads(a.x,a.z,.385)||
        x<3.91&&!shoreClear(d,a.x,a.z,.38))break
      reach=x
     }
     const daylight=!trial.tunnels.length,clear=daylight&&reach>plan.length-.78
     const score=Math.min(20,reach)*.88+(daylight?14:0)+(clear?42:0)+match*2.37-cost*.536+(j===stop.i?3:0)
     if(!best||score>best.score)best={score,plot,j,plan,reach,cost,daylight,clear}
    }
    if(best?.clear&&best.j===stop.i)break
   }
   if(!best||best.reach<1.12)continue
   const p=adopt(stop.i,best)
   // Keep landscaping and vehicle bays clear of the surveyed alignment.
   const rail=p.railStrip=[]
   for(let s=.57;s<best.reach;s+=.92)rail.push([best.plan.position(s),best.plan.position(s+.92),.478])
  }
 }
 // Prefer a surface approach. Underpasses are reserved for real obstructions.
 function approach(d,stop,gate,blocked,force,leg,site=null){
  const p=site||d.ps[stop.i],end=stop.halt?(leg.mate?through(d,leg,gate,blocked):halt(d,gate,blocked)):station(d,p)
  const {pos,heading,back}=end
  const forward=pos.clone().addScaledVector(heading,1.9)
  const dist=pos.distanceTo(gate.pos)
  const direct=path([pos,...curve({pos:forward,heading},gate)])
  // First try to reach viaduct height in a free strip. Once the underside
  // clears a bus it is safe to span streets, though never occupied parcels.
  function surfaceCost(route){
   if(route.length>dist*1.47+2.2)return Infinity
   let cost=route.length
   for(let j=.934;j<route.length-.3;j+=.247){
    const q=route.position(j)
    if(!inside(d.poly,q,.163)||route.direction(j-.22).angleTo(route.direction(j+.22))>.399)return Infinity
    if(j<5.65&&!d.freeOfRoads(q.x,q.z,.379))return Infinity
    if(blocked(q,p,.39)){
     if(j<7.3)return Infinity
     cost+=2.6
    }
   }
   return cost
  }
  let plan=direct,cost=force||dist<8?Infinity:surfaceCost(direct)
  if(!force&&dist>=8&&cost>dist*1.19){
   // Bend gently around the end of a block. The straight section of
   // track inside the terminal is shared by every candidate.
   const left=perp(heading),entry=pos.clone().addScaledVector(heading,1.18)
   for(const arc of [.54,-.54,1.08,-1.08,1.57,-1.57]){
    const rad=2.71,sgn=Math.sign(arc)
    const nose=[pos,entry]
    for(let j=1;j<=14;j++){
     const a=arc*j/14
     nose.push(entry.clone().addScaledVector(heading,rad*sgn*Math.sin(a)).addScaledVector(left,sgn*rad*(1-Math.cos(a))))
    }
    const out=nose.at(-1)
    const axis=heading.clone().multiplyScalar(Math.cos(arc)).addScaledVector(left,Math.sin(arc))
    if(gate.pos.clone().sub(out).dot(axis)<.87)continue
    const option=path([...nose,...curve({pos:out,heading:axis},gate)])
    const score=surfaceCost(option)
    if(score<cost){cost=score;plan=option}
   }
  }
  const covered=cost===Infinity
  if(covered){
   const stem=pos.clone().addScaledVector(heading,back+1.27)
   const axis=gate.pos.clone().sub(stem).normalize()
   // In a short approach the turning point is entirely inside the bore.
   // The final exposed length is straight, normal to the shared border.
   const entry=gate.pos.clone().addScaledVector(gate.axis,-Math.min(3.23,dist*.39))
   const junction=mix(stem,entry,.24)
   const turn=stem.clone().addScaledVector(heading,.68)
   plan=path([pos,stem,turn,...curve({pos:junction,heading:axis},{pos:entry,axis:gate.axis}),gate.pos])
  }
  const tunnels=[]
  if(covered){
   let mouth=Math.min(plan.length-1.55,Math.max(4.6,plan.along[3]+.65))
   for(let j=mouth;j<plan.length-1;j+=.31){
    const q=plan.position(j)
    if(!blocked(q,p,.72)&&d.clearSpace(q.x,q.z,.88)&&inside(d.poly,q,.96)){mouth=j;break}
   }
   tunnels.push({a:back,b:Math.min(plan.length-1.6,mouth),station:true})
  }
  return {plan,end,tunnels}
 }
 function passage(d,leg,blocked){
  const {first,last,from,to,line}=leg
  // Isolated islands use a short local spur to the other side of town.
  const head=first&&last
  const a=first?null:seam(d.c,from,line.parts[leg.index-1].c),b=last&&!head?null:seam(d.c,head?globalPoint(d.c,d.poly[0].clone().multiplyScalar(.8)):to,line.parts[leg.index+1]?.c)
  if(first||last){
   const stop=leg.start||leg.finish,out=b||a
   const {plan,end,tunnels}=approach(d,stop,out,blocked,stop.lines.length>1||!!leg.mate&&!stop.halt,leg)
   const reverse=!first
   if(head){
    const end2=halt(d,{pos:end.pos,axis:end.heading},blocked)
    const v=end2.pos.clone().addScaledVector(end2.heading,1.85)
    const cut=Math.min(4,plan.length*.26)
    const link=path([end.pos,plan.position(cut),...curve({pos:plan.position(cut),heading:plan.direction(cut)},{pos:v,axis:end2.heading.clone().negate()}),end2.pos])
    return {plan:link,end,tunnels:tunnels.length?[{a:end.back,b:Math.min(link.length-1.5,tunnels[0].b),station:true}]:[],stop,halt:end2,head,reverse:false}
   }
   return {plan,end,tunnels,stop,reverse,halt:stop.halt?end:null}
  }
  // Through traffic follows the gentler of the two rural curves. Avoid
  // routing the viaduct through the centre of an unrelated town.
  let best,score=Infinity
  for(const bend of [0,13,-13,24,-24]){
   const axis=b.pos.clone().sub(a.pos).normalize()
   const mid=mix(a.pos,b.pos,.5).addScaledVector(perp(axis),bend)
   if(bend&&!inside(d.poly,mid,2))continue
   const start={pos:a.pos,heading:a.axis.clone().negate()}
   const pts=bend?[...curve(start,{pos:mid,axis}),...curve({pos:mid,heading:axis},b)]:curve(start,b,23)
   const choice=path(pts)
   let cost=choice.length*.15
   for(const q of pts){
    if(blocked(q))cost+=40
    else if(!d.clearSpace(q.x,q.z,.65))cost+=.65
   }
   if(cost<score){score=cost;best=choice}
  }
  return {plan:best,tunnels:[],reverse:false}
 }
 function survey(d,leg,blocked){
  const data=passage(d,leg,blocked)
  const {plan,end,halt,tunnels,stop,reverse,head}=data,len=plan.length
  // Protect any remaining obstructions (including a separate airfield and
  // crossings with a previously surveyed line) by extending the bore.
  let zones=[]
  for(let i=end?end.back:.24;i<len-.18;i+=.24){
   const v=plan.position(i)
   if(blocked(v,d.ps[stop?.i],.528)||plan.direction(i-.18).angleTo(plan.direction(i+.18))>.375||d.rail.some(r=>r.open.some(({a,b})=>
      segPointDist(a.x,a.z,b.x,b.z,v.x,v.z)<.896&&v.distanceTo(leg.first?localPoint(d.c,leg.to):localPoint(d.c,leg.from))>1.6))){
    zones.push({a:Math.max(end?end.back:.14,i-1.22),b:Math.min(len-.13,i+1.44)})
   }
  }
  for(const z of zones){
   const prev=tunnels.at(-1)
   if(prev&&z.a<prev.b+2.3)prev.b=Math.max(prev.b,z.b)
   else if(z.b>z.a)tunnels.push(z)
  }
  // A tunnel is bounded by two dry banks. Extend it past a road, not
  // through a carriageway. Coalesce short daylit gaps between two bores.
  const dry=(s,clear)=>{
   const q=plan.position(s)
   return waterGap(d,q.x,q.z,.94)>.92&&(!clear||
    d.freeOfRoads(q.x,q.z,.78)&&!blocked(q,d.ps[stop?.i],.79))
  }
  function portalSite(s,sign){
   const low=end?end.back+.41:.34,high=len-.3
   for(const clear of [true,false]){
    for(let at=s;at>=low&&at<=high;at+=.222*sign)if(dry(at,clear))return at
   }
   // Use a narrow masonry gate on a small dry ledge above a stream.
   for(let at=s;at>0&&at<len;at+=sign*.079){
    const q=plan.position(at)
    if(waterGap(d,q.x,q.z,.74)>.643)return at
   }
   return s
  }
  for(let i=0;i<tunnels.length;i++){
   const z=tunnels[i]
   if(!z.station)z.a=portalSite(z.a,-1)
   z.b=portalSite(z.b,1)
   if(end&&z.a<end.back+.48){z.station=true;z.a=end.back}
   if(i&&z.a<=tunnels[i-1].b+1.85){
    tunnels[i-1].b=Math.max(tunnels[i-1].b,z.b)
    tunnels.splice(i--,1)
   }
  }
  // Give a single-track station a visible throat before the bore where
  // the back garden is clear. Keep the covered exit at a shared throat,
  // against a street or on a tight parcel, and pass under the next block.
  const throat=tunnels[0]
  if(throat?.station&&end&&!halt&&stop.lines.length===1&&len>7.79){
   const heading=end.heading
   let reach=0
   for(let j=.08;j<1.79;j+=.064){
    const at=end.back+j,q=plan.position(at)
    if(at>throat.b-.91||!inside(d.poly,q,.495)||waterGap(d,q.x,q.z,.59)<.475||
       !d.freeOfRoads(q.x,q.z,.48)||blocked(q,d.ps[stop.i],.392)||
       plan.direction(at).dot(heading)<.999)break
    reach=j
   }
   if(reach>.47){
    const depth=throat.porch=Math.min(.435,reach*.4)
    throat.a=end.back+Math.min(1.074,reach-depth)
    d.addPavement(plan.position(throat.a),plan.position(throat.a+depth),.48)
   }
  }
  const height=s=>{
   if(!end)return deck
   const start=blend(end.rail,deck,smooth(end.back,Math.max(2.4,Math.min(7.691,len-1)),s))
   return head?Math.min(start,blend(halt.rail,deck,smooth(.87,7,len-s))):start
  }
  const position=s=>{
   const v=plan.position(s)
   const q=surface(v,height(s))
   if(end&&s<1.62)q.y=blend(end.ground,q.y,smooth(end.back,1.62,s))
   if(!head&&(s>len-2.2||!end&&s<2.2)){
    const radius=R+.075+height(s),k=radius/Math.hypot(R,v.x,v.z)
    q.lerp(V(v.x*k,R*(k-1),v.z*k),1-smooth(0,2.2,end?len-s:Math.min(len-s,s)))
   }
   return q
  }
  const direction=s=>position(s+.169).sub(position(s-.169)).normalize()
  const pieces=[]
  let last=end&&!stop.halt?end.size*.893:0
  for(const z of tunnels){
   if(z.a-last>.08)pieces.push([last,z.a])
   last=z.b
  }
  if(len-last>.01)pieces.push([last,len])
  const open=[],piers=[]
  for(const [a,b] of pieces){
   let last=a-.85
   for(let i=a+.54;i<b-.23;i+=.24){
    if(i-last<1.84||height(i)<.28)continue
    const q=plan.position(i)
    if(!d.clearSpace(q.x,q.z,.22)&&waterGap(d,q.x,q.z,.45)>.03)continue
    // No piers through a road bridge spanning the same stream.
    if(!d.freeOfRoads(q.x,q.z,.24))continue
    piers.push(i);last=i
   }
  }
  for(const [a,b] of pieces){
   for(let i=a;i<b-.001;i+=1.3){
    const u=plan.position(i),v=plan.position(Math.min(i+1.3,b))
    d.addPavement(u,v,.636);open.push({a:u,b:v})
    d.grading.push([u,2.95,6.1])
   }
   d.grading.push([plan.position(b),2.98,6.1])
  }
  if(halt&&(!leg.mate||leg.first)){
   d.addPavement(halt.pos,halt.pos,1.14)
   d.grading.push([halt.pos,3.1,6.4])
  }
  return {...data,leg,len,pieces,position,direction,open,height,piers}
 }
 function layout(d,t,q){
  const blocked=obstacles(d,t)
  d.rail=[]
  for(const leg of q.legs)d.rail.push(survey(d,leg,blocked))
 }
 function groupAt(parent,pos,dir){
  const g=group(parent,...pos.toArray())
  g.rotation.order='YXZ'
  g.rotation.y=Math.atan2(dir.x,dir.z);g.rotation.x=-Math.asin(dir.y)
  return g
 }
 function portal(root,r,s,reversed,station){
  const at=r.position(s),dir=r.direction(s).multiplyScalar(reversed?-1:1)
  dir.y=0;dir.normalize()
  const cap=groupAt(root,at,dir)
  cap.scale.x=1+spread(r,s)/.177
  // Front face looks towards the open section (+Z).
  const box=(...args)=>shape(cap,...args)
  const porch=station&&r.tunnels[0]?.porch
  const depth=porch?.44:station?.056:.62
  if(porch){
   // The upper track parapet continues into a planted masonry cutting.
   const rise=at.y-surface(at).y
   cap.scale.z=porch/.44
   box('#6c6761',0,.256-rise*.5,-.257,.77,.512+rise,.452)
   box('#dacdb0',0,.49,-.236,.837,.073,.506)
   box('#555650',0,.535,-.233,.842,.032,.513)
   box('#6e903c',0,.566,-.245,.794,.045,.454)
   for(const side of [-1,1]){
    box('#8b7d6b',side*.328,.155-rise*.5,-.207,.198,.436+rise,.457)
    box('#baa688',side*.409,.111-rise*.5,-.211,.114,.31+rise,.43)
    box('#e4d4b2',side*.409,.283,-.213,.128,.049,.467)
    box(iron,side*.339,.227,.045,.077,.119,.053)
    box(lamp,side*.339,.241,.074,.046,.047,.021)
    for(let j=0;j<4;j++)box(j%2?'#61843e':'#8ca748',side*(.059+j*.088),.584+j%2*.021,-.23-(j%2?.074:-.014),.143,.11,.215,sphere)
   }
  }else if(station){
   // Recessed tunnel lining and a lintel directly behind the glass shed.
   for(let i of [-1,1]){
    box('#626e71',i*.228,.061,-.045,.079,.433,.15)
    box('#ebe3c9',i*.23,.31,-.042,.086,.05,.158)
   }
   box('#364655',0,.405,-.067,.525,.16,.124)
   box('#c9c1ad',0,.502,-.069,.551,.033,.142)
  }else{
   box('#656256',0,-.756,-.307,.831,1.554,.63)
   for(let i=0;i<3;i++){
    const y=-.185-i*.199
    box(i%2?'#838579':'#929285',0,y,-.342,.908,.159,.682)
    for(let j of [-1,1])box('#9d9a8d',.385*j,y-.1,-.027,.14,.35,.139)
   }
   for(let i=0;i<4;i++){
    for(let side of [-1,1]){
     const x=(.561+.134*i)*side
     const y=-.08-i*.242
     box(i%2?'#827b68':'#8b8874',x,y-.55,-.446,.186,1.036,.59)
     box('#687c43',x,y-.029,-.418,.196,.059,.639)
     box(i%2?'#88a046':'#477533',x,y+.044,-.333,.124,.148,.171,sphere)
    }
   }
   for(let j of [-1,1]){
    box('#696659',j*.31,-.12,-.305,.246,.959,.655)
    box('#e1d7be',j*.337,.344,-.281,.264,.036,.695)
    box('#8e8a76',j*.49,-.236,-.334,.205,.69,.521)
    box('#a19b86',j*.698,-.415,-.361,.253,.437,.378)
    box('#4c6836',j*.568,.047,-.398,.16,.127,.201,sphere)
   }
   box('#4b5457',0,.462,-.297,.943,.207,.662)
   box('#c0b49f',0,.588,-.29,.994,.061,.69)
   box('#678449',0,.631,-.315,.98,.036,.677)
   for(let j=-2;j<=2;j++)box(j&1?'#577831':'#779343',j*.147,.683,-.273,.181,.104,.154,sphere)
   box('#4f5450',0,-.349,-.44,.735,1.394,.291)
  }
  box('#101824',0,.178,-.022,.455,.47,.031)
  for(let j of [-1,1]){
   box('#c9b998',j*.218,.139,-depth*.4,.062,.353,depth+.065)
   box(iron,j*.224,.029,.04,.081,.112,.056)
   box('#e3d1ac',j*.22,.287,.045,.085,.044,.064)
   for(let i=0;i<3;i++)box(i%2?charcoal:ochre,j*.222,.124+i*.052,.057,.061,.051,.019)
   box(lamp,j*.203,.321,.055,.041,.036,.033)
  }
  for(let i=0;i<11;i++){
   const a=(i+.5)*Math.PI/11
   box(i===5?chalk:i%2?'#b7ad98':'#c7bda9',.222*Math.cos(a),.28+.161*Math.sin(a),.031,.074,i===5?.115:.071,.076).rotation.z=a-Math.PI*.5
  }
  box(ochre,0,.521,.051,.172,.054,.028)
  for(let i=0;i<4;i++)box(charcoal,-.069+.045*i,.519,.067,.018,.054,.007).rotation.z=-.31
 }
 function platform(root,r){
  const {pos,side,ground,heading,road}=r.halt
  const variant=(r.leg.c.i*7+r.leg.index)%4
  const canopy=['#285355','#3c556e','#933c2a','#427768'][variant]
  const rail=['#e3a44f','#7bcfca','#cbdc9e','#f4b25e'][variant]
  const level=V(pos.x,ground,pos.z)
  const p=groupAt(root,level,heading),box=(...v)=>shape(p,...v)
  box(iron,side*.456,-.067,.014,.586,.185,1.706)
  box('#d8ccb4',side*.456,.044,.014,.593,.04,1.719)
  if(!r.halt.through){
   box('#533f36',0,-.041,-.43,.455,.034,.887)
   for(let j of [-1,1]){
    box('#b6b7b4',j*gauge,0,-.438,.019,.038,.879)
    box(iron,j*gauge,.055,-.836,.054,.113,.088)
   }
   box('#b45237',0,.127,-.807,.241,.054,.101)
  }
  for(let i=0;i<13;i++)box(i%2?ochre:'#ffedb4',side*.194,.067,-.756+.125*i,.022,.011,.089)
  for(let j of [-1,1]){
   for(let k of [.344,.694])box(iron,side*k,.315,.216+j*.435,.029,.508,.026)
   box(canopy,side*.51,.584,.217+j*.216,.551,.044,.476).rotation.x=j*.197
   box(rail,side*.23,.586,.217+j*.216,.026,.027,.476).rotation.x=j*.197
   for(let k=-2;k<=2;k++)box(canopy,side*(.51+k*.117),.611,.217+j*.218,.018,.014,.471).rotation.x=j*.197
   box(lamp,side*.53,.537,.234+j*.213,.296,.023,.045)
   box('#384842',side*.539,.137,.07+j*.257,.12,.022,.246)
   for(let i=-2;i<=2;i++)box('#995933',side*.541,.155,.07+j*.257+i*.044,.115,.021,.037)
   for(const z of [-.064,.067])box(iron,side*.549,.104,.07+j*.257+z,.073,.091,.037)
  }
  box('#3c796d',side*.709,.342,.212,.023,.395,.883)
  box('#e5e1c9',side*.692,.326,.21,.025,.289,.785)
  box('#33677a',side*.675,.414,.194,.014,.091,.658)
  for(let i=0;i<8;i++)box('#887967',side*.677,.319,.02+i*.061,.012,.062,.026)
  box(iron,side*.66,.322,-.709,.042,.59,.042)
  box('#21668e',side*.66,.527,-.709,.052,.162,.385)
  for(let i=0;i<6;i++)box(chalk,side*.66,.523,-.824+i*.04,.057,.071,.026)
  for(let j=0;j<3;j++)box('#bcb49d',side*(.792+j*.088),-.089-.035*j,-.473,.091,.171,.286)
  box(iron,side*.512,.647,.219,.606,.03,.049)
  for(const j of [-1,1]){
   box('#c0ae99',side*.44,.066,.014+j*.776,.416,.006,.019)
   box(iron,side*.726,.164,.018+j*.751,.027,.196,.034)
   box(iron,side*.722,.249,.018+j*.659,.031,.025,.185)
  }
  // A clock case, enamel station board, ticket terminal and planters.
  box('#284550',side*.464,.517,.22,.06,.16,.153)
  box('#fff4cc',side*.425,.517,.22,.024,.133,.128)
  box(iron,side*.407,.549,.22,.013,.065,.012)
  box(iron,side*.406,.517,.243,.014,.013,.053)
  box(canopy,side*.594,.212,-.281,.116,.285,.152)
  box(iron,side*.531,.274,-.281,.014,.088,.108)
  box('#8ad6d2',side*.521,.279,-.281,.011,.064,.093)
  box(rail,side*.525,.18,-.281,.032,.017,.096)
  for(const u of [.464,.648]){
   box('#b66c3a',side*u,.102,.789,.175,.082,.093)
   for(let j=-1;j<=1;j++){
    box('#749331',side*(u+j*.052),.169,.787,.049,.064,.069)
    shape(p,j===-1?'#ffce4e':'#ff6585',side*(u+j*.052),.212,.787,.024,.023,.031,sphere)
   }
  }
  if(road){
   const near=pos.clone().addScaledVector(perp(heading),side*.956)
   const to=road.clone().addScaledVector(perp(heading),-side*.495)
   if(to.distanceTo(near)>.047)box('#d4bf98',side*(.956+to.distanceTo(near)/2),-.126,-.473,to.distanceTo(near)+.012,.057,.28)
  }
 }
 // The outward and inward track share the same physical shelter. Doors
 // face two separate groups so an arrival never walks through the queue.
 function commuters(root,r){
  const {pos,heading,ground,side}=r.halt
  const base=groupAt(root,V(pos.x,ground,pos.z),heading)
  base.scale.setScalar(.656)
  const {kit,person}=Apron.crowd(base,'rail passengers',74,22)
  const seed=r.leg.c.i
  const q=r.head?r.leg.line.b:r.stop
  r.commuters=now=>{
   base.visible=zoom>242
   if(!base.visible)return
   const t=Regional.platformClock(r.leg.line,q,now)
   for(const m of kit)m.count=0
   const at=(x,z,y,yaw,i,step)=>person(x*side/.656,z/.656,y/.656,yaw*side,(seed+i)%6,step)
   // From the stairs, wait behind the line, then board the forward car.
   if(t>=-10&&t<5.73){
    const u=smooth(-10,-5.7,t),v=smooth(-5.7,-1.4,t),w=smooth(2.56,5.73,t)
    const dir=-Math.PI*.5*(1-u+w)
    const leg=Math.sin(u*13+v*28+w*11)*((u>0&&u<1||v>0&&v<1||w>0&&w<1)?.84:0)
    at(1.039-.748*u-.224*w,-.473+.758*v,.071-.188*(1-smooth(-10,-8.28,t))+.011*w,dir,1,leg)
   }
   if(t>1.21&&t<9.91){
    const u=smooth(1.21,3.25,t),v=smooth(3.25,5.35,t),w=smooth(5.35,9.91,t)
    at(.065+.249*u+.745*w,-axle-.188*v,.071+.011*(1-u)-.191*smooth(8.08,9.79,t),Math.PI*.5*(1+u-w),3,.79*Math.sin(u*11+v*7+w*22))
   }
   for(const m of kit){
    m.instanceMatrix.needsUpdate=true
    if(m.instanceColor)m.instanceColor.needsUpdate=true
   }
  }
 }
 function rails(d,r){
  const root=group(d.root),bed=group(root),fine=group(root)
  r.root=root;r.fine=fine;r.power=[]
  const positions=[],colors=[]
  const shade=[],rgba=[],wire=[]
  // A feathered underside and pier contact survive the distance at which
  // the close street shadow map goes to sleep. Stay below the sleepers.
  function shadeRows(rows){
   let last
   for(const row of rows){
    if(last)for(let i=1;i<row.length;i++){
     for(const [point,opacity] of [last[i-1],last[i],row[i],last[i-1],row[i],row[i-1]]){
      shade.push(point.x,point.y,point.z);rgba.push(.008,.024,.04,opacity)
     }
    }
    last=row
   }
  }
  function underpass(section){
   shadeRows(section.map(({v,n,s})=>{
    const lift=r.height(s),fade=.365*smooth(.146,.355,lift)
    return [-1.56,-.84,.84,1.56].map((f,j)=>{
     const q=v.clone().addScaledVector(n,f*(.237+spread(r,s)))
     q.x+=.137*lift;q.z+=.213*lift
     return [surface(q,.042),j===0||j===3?0:fade]
    })
   }))
  }
  function footing(pos,dir){
   const n=perp(dir)
   shadeRows([-1,-.51,.51,1].map(z=>[-1,-.51,.51,1].map(x=>{
    const q=pos.clone().addScaledVector(n,x*.301).addScaledVector(dir,z*.306)
    return [surface(q,.043),Math.abs(x)+Math.abs(z)>1.05?0:.49]
   })))
  }
  function overhead(a,b,side){
   const n=Math.max(1,Math.ceil((b-a)/.48))
   let prev
   for(let i=0;i<=n;i++){
    const u=i/n,s=blend(a,b,u),v=lane(r,s,side)
    const offset=.024*smooth(0,.83,Math.min(s,r.len-s))
    v.addScaledVector(perp(r.direction(s)),offset)
    v.addScaledVector(V(v.x/R,1,v.z/R).normalize(),.452)
    const cable=v.clone();cable.y+=.091-.061*4*u*(1-u)
    if(prev){
     seg(wire,prev[0],v);seg(wire,prev[1],cable)
     if(i%2===1)seg(wire,v,cable)
    }
    prev=[v,cable]
   }
  }
  function strip(section,offset,y,width,h,color,shift=0,widen=0){
   const c=new T.Color(color)
   let prev
   for(const {v,n,gap} of section){
    const corners=[[1,0],[-1,0],[-1,-1],[1,-1]].map(([side,height])=>{
     const p=v.clone().addScaledVector(n,offset+shift*gap+(width*.5+widen*gap)*side)
     p.y+=y+h*height;return p
    })
    if(prev)for(let j=0;j<4;j++){
     const k=(j+1)%4
     tri(prev[j],prev[k],corners[k],c,positions,colors)
     tri(prev[j],corners[k],corners[j],c,positions,colors)
    }
    prev=corners
   }
  }
  for(const [a,b] of r.pieces){
   const section=[],count=Math.ceil((b-a)/.396)
   for(let k=0;k<=count;k++){
    const s=blend(a,b,k/count),v=r.position(s),n=perp(r.direction(s)).normalize()
    section.push({v,n,s,gap:spread(r,s)})
   }
   underpass(section)
   strip(section,0,-.053,.429,.094,'#737679',0,1)
   strip(section,0,-.137,.332,.071,'#434f56',0,1)
   for(const side of [-1,1]){
    const fork=section.filter(({gap})=>gap>0)
    if(fork.length&&fork[0]!==section[0])fork.unshift(section[section.indexOf(fork[0])-1])
    if(fork.length&&fork.at(-1)!==section.at(-1))fork.push(section[section.indexOf(fork.at(-1))+1])
    for(const rail of [-1,1]){
     strip(side===1?section:fork,rail*gauge,side===1?.017:.0167,.021,.04,'#cbc8bd',side)
    }
    strip(section,side*.209,-.026,.031,.12,'#b1a995',side)
   }
   // Narrow service parapet on elevated track. Leave platforms and
   // tunnel mouths clear so its handrail cannot cross a passenger door.
   const viaduct=section.filter(q=>r.height(q.s)>.365)
   if(viaduct.length>1)for(const side of [-1,1]){
    strip(viaduct,side*.209,.088,.018,.022,iron,side)
    strip(viaduct,side*.209,.006,.03,.035,'#d7cfc2',side)
    for(let i=0;i<viaduct.length;i++){
     if(i%2&&i<viaduct.length-1)continue
     const {v,n}=viaduct[i],p=v.clone().addScaledVector(n,side*(.209+viaduct[i].gap))
     shape(fine,iron,p.x,p.y+.039,p.z,.022,.09,.022)
    }
   }
   for(let s=a+.045;s<b;s+=.132){
    const p=r.position(s),v=r.direction(s)
    const q=shape(fine,'#584439',p.x,p.y-.036,p.z,.358+2*spread(r,s),.034,.055)
    q.rotation.order='YXZ';q.rotation.y=Math.atan2(v.x,v.z);q.rotation.x=-Math.asin(v.y)
   }
   // Piers are selected before the track itself is reserved in clearSpace.
   for(const s of r.piers){
    if(!(s>=a&&s<=b))continue
    const q=r.position(s),h=r.height(s)
    const g=groupAt(bed,q,r.direction(s).setY(0))
    footing(q,r.direction(s))
    shape(g,'#9b9d96',0,-.19-.5*h,0,.157,h+.043,.184)
    shape(g,'#bcb8ad',0,-.208,0,.431+2*spread(r,s),.102,.189)
    shape(g,'#767e80',0,-h+.026,0,.285,.112,.281)
    if(h>.49){
     for(const side of [-1,1])shape(g,'#aaa79d',side*.095,-.309,0,.059,.254,.146).rotation.z=-side*.565
    }
   }
   // Battery power in the concourse and through tight tunnel mouths.
   // At an open tile boundary the contact wires meet above the same rail.
   const incoming=!r.end&&a<.01,outgoing=!r.head&&b>r.len-.01
   const lo=incoming?a:Math.max(r.end?2.45:0,a+1.047)
   const hi=outgoing?b:Math.min(r.head?r.len-2.31:r.len,b-1.047)
   if(hi-lo<((incoming||outgoing)?.38:1.28))continue
   const spans=Math.max(1,Math.ceil((hi-lo)/4.14))
   r.power.push([incoming?-2:lo,outgoing?r.len+2:hi])
   for(let k=0;k<=spans;k++){
    const s=blend(lo,hi,k/spans)
    if(k)for(const side of [-1,1])overhead(blend(lo,hi,(k-1)/spans),s,side)
    if(k===0&&incoming||k===spans&&outgoing)continue
    const pole=groupAt(fine,r.position(s),r.direction(s).setY(0))
    const gap=spread(r,s)
    for(const side of [-1,1]){
     const x=side*(gap+.209)
     shape(pole,iron,x,.24,0,.028,.635,.042)
     shape(pole,'#d5cebe',x,.017,0,.051,.142,.061)
     shape(pole,'#415253',x-side*.072,.468,0,.181,.016,.03).rotation.z=-side*.65
     shape(pole,'#4a6a71',side*gap+.024,.493,0,.019,.067,.019,cyl)
     shape(pole,ochre,x,.396,.004,.047,.058,.054)
    }
    shape(pole,iron,0,.54,0,.47+2*gap,.027,.04)
   }
  }
  if(r.end&&r.tunnels[0]?.station&&(r.halt?.through||!d.rail.some(a=>a!==r&&a.stop===r.stop&&a.root))){
   portal(bed,r,r.tunnels[0].a,true,true)
  }
  for(const z of r.tunnels){
   if(!z.station)portal(bed,r,z.a,true,false)
   portal(bed,r,z.b,false,false)
  }
  if(r.halt&&!r.halt.second){platform(bed,r);commuters(root,r)}
  batch(bed);batch(fine)
  if(shade.length)contactLayer(root,shade,rgba)
  if(wire.length)lines(fine,wire,'#384550',.77)
  if(positions.length){
   const m=mesh(root,positions,colors,true)
   m.castShadow=true;m.name='rail deck'
   // Light the guideway from the leading cab in each direction.
   const beams=r.beams=[new T.Vector4(),new T.Vector4()]
   m.material.onBeforeCompile=sh=>{
    sh.uniforms.headlights={value:beams}
    sh.uniforms.nightRail=glazingNight
    sh.vertexShader='varying float railTop;varying vec2 trackPoint;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntrackPoint=position.xz;railTop=abs(normal.y);')
    sh.fragmentShader=`uniform vec4 headlights[2];uniform float nightRail;
     varying float railTop;varying vec2 trackPoint;
     float beam(vec4 car){
      vec2 v=trackPoint-car.xy;
      float t=dot(v,car.zw);
      float across=abs(dot(v,vec2(car.w,-car.z)));
      return smoothstep(0.,.24,t)*(1.-smoothstep(.3,2.48,t))*(1.-smoothstep(.044,.181+.146*t,across));
     }
    `+sh.fragmentShader.replace('#include <opaque_fragment>',`
     outgoingLight+=(beam(headlights[0])+beam(headlights[1]))*nightRail*railTop*(diffuseColor.rgb+.052)*vec3(1.08,.792,.462);
     #include <opaque_fragment>`)
   }
   m.material.customProgramCacheKey=()=>'railLights'
  }
  root.name='railway';r.coaches=[];r.trains=[r.coaches]
 }
 // One draw per carriage, including both pairs of moving doors, end
 // markers and side glazing. Clip fragments against the mouth of a tunnel,
 // never stretch the car body to conceal an edge of a tile.
 function coach(root,scheme){
  const P=[],N=[],C=[],effects=[]
  const matrix=new T.Matrix4(),quaternion=new T.Quaternion(),normal=new T.Matrix3(),q=V()
  const add=(c,x,y,z,w,h,d,geo=cube,rx=0,ry=0,rz=0,slide=0,light=0)=>{
   const attr=geo.attributes,ix=geo.index?.array,rgb=new T.Color(c)
   quaternion.setFromEuler(new T.Euler(rx,ry,rz))
   matrix.compose(V(x,y,z),quaternion,V(w,h,d))
   normal.getNormalMatrix(matrix)
   for(let i=0;i<(ix?.length||attr.position.count);i++){
    const n=ix?ix[i]:i
    q.fromBufferAttribute(attr.position,n).applyMatrix4(matrix)
    P.push(q.x,q.y,q.z)
    q.fromBufferAttribute(attr.normal,n).applyNormalMatrix(normal)
    N.push(q.x,q.y,q.z)
    C.push(rgb.r,rgb.g,rgb.b);effects.push(slide,light)
   }
  }
  const [body,stripe,end]=[['#f5e7c7','#12746a','#e4462e'],['#f4dbbc','#922f32','#edd096'],['#d7e4dd','#206288','#ff9c39'],['#d4e6e0','#225063','#1cbb9d']][scheme]
  const dark='#172937',glass='#24415b'
  add(charcoal,0,.062,-.003,.226,.038,.534)
  add(stripe,0,.093,-.004,.227,.042,.531)
  // The open entrance goes straight through the shell to the centre aisle.
  for(const [z,len] of [[-.17,.19],[.161,.172]]){
   // The jamb is exposed when the doors open. End each band on its own
   // face so the paintwork cannot shimmer through the ends of the car.
   add(body,0,.12625,z,.229,.0595,len)
   add(dark,0,.201,z,.23,.09,len)
   add(stripe,0,.127,z,.233,.024,len-.007)
   for(const side of [-1,1])for(let i of [-1,1]){
    const Z=z+i*.041
    add(glass,side*.116,.199,Z,.009,.063,.068,cube,0,0,0,0,1)
    add('#bfd1d7',side*.121,.228,Z,.005,.008,.064)
   }
  }
  add('#5b4743',0,.085,0,.223,.019,.157)
  add('#726453',0,.104,0,.028,.033,.14)
  add(dark,0,.135,-.268,.194,.103,.031)
  add(body,0,.252,-.013,.229,.028,.514)
  add('#adb6b4',0,.269,-.053,.191,.015,.393)
  for(let z of [-.176,.127]){
   add('#7f8b8a',0,.282,z,.134,.024,.111)
   for(let j=-2;j<=2;j++)add(iron,0,.297,z+j*.018,.106,.008,.009)
  }
  for(let side of [-1,1]){
   add(end,side*.104,.087,0,.053,.019,.157)
   for(let j of [-1,1]){
    const z=j*.0367
    const door=(c,x,y,width,h,len,light=0)=>add(c,x,y,z,width,h,len,cube,0,0,0,j*doorSlide,light)
    door(stripe,side*.124,.164,.011,.149,.0715)
    door(dark,side*.131,.195,.006,.076,.055)
    door(glass,side*.136,.195,.006,.059,.043,1)
    door(end,side*.131,.119,.006,.012,.069)
   }
   for(let z of [-.209,-.133,.114,.192]){
    add(charcoal,side*gauge,.047,z,.035,.028,.035,cyl,0,0,Math.PI/2)
    add(iron,side*.117,.047,z,.021,.014,.021,cyl,0,0,Math.PI/2)
   }
  }
  add(body,0,.134,.25,.222,.095,.043)
  add(dark,0,.207,.222,.224,.101,.069,cube,-.268)
  add(glass,0,.211,.251,.191,.069,.019,cube,-.268)
  add(end,0,.127,.26,.224,.032,.026)
  add(charcoal,0,.202,.263,.009,.09,.009,cube,-.268)
  add('#e8c853',0,.25,.245,.091,.018,.019,cube,-.268,0,0,0,3)
  for(let side of [-1,1])add('#ffe4aa',side*.071,.149,.273,.046,.024,.011,cube,0,0,0,0,2)
  add(charcoal,0,.076,.253,.124,.023,.045)
  // The pantograph folds down between roof vents under the glass shed.
  add(iron,0,.285,-.022,.097,.016,.114)
  for(const side of [-1,1]){
   add('#bc522e',side*.037,.33,-.026,.01,.012,.125,cube,-.69,0,0,0,-1)
   add(charcoal,side*.037,.406,-.026,.011,.011,.123,cube,.69,0,0,0,-1)
  }
  add(iron,0,.446,-.075,.168,.012,.02,cube,0,0,0,0,-1)
  const geometry=new T.BufferGeometry()
  for(const [k,data,n] of [['position',P,3],['normal',N,3],['color',C,3],['control',effects,2]])geometry.setAttribute(k,new T.Float32BufferAttribute(data,n))
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const control=new T.Vector4(0,-10,10,1),pantograph={value:0}
  material.onBeforeCompile=shader=>{
   shader.uniforms.collector=pantograph
   shader.uniforms.trip={value:control}
   shader.uniforms.darkness=glazingNight
   shader.vertexShader='uniform float collector; attribute vec2 control; varying vec2 car; uniform vec4 trip;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n transformed.z+=control.x*trip.x; if(control.y<0.)transformed.y=.291+(transformed.y-.291)*mix(.091,1.,collector); car=vec2(transformed.z,control.y);')
   shader.fragmentShader='varying vec2 car; uniform vec4 trip; uniform float darkness;\n'+shader.fragmentShader.replace('#include <color_fragment>',
    '#include <color_fragment>\n if(car.x<trip.y||car.x>trip.z)discard; if(car.y>2.5)totalEmissiveRadiance=vec3(.76,.39,.04); else if(car.y>1.5)totalEmissiveRadiance=trip.w>0.?vec3(1.,.81,.45):vec3(.92,.011,.005); else if(car.y>.5)totalEmissiveRadiance=vec3(.74,.37,.125)*smoothstep(.16,.88,darkness);')
  }
  material.customProgramCacheKey=()=>'electric-regional-v3'
  const car=new T.Mesh(geometry,material)
  car.receiveShadow=true;car.name='electric multiple unit'
  car.userData.control=control;car.userData.pantograph=pantograph
  root.add(car)
  return car
 }
 function boarding(time){
  return smooth(.44,1.04,time)-smooth(5.88,6.58,time)
 }
 function visit(d,index,time){
  const stop=d.c.id==null?null:Regional.stop(d,index)
  if(!stop?.lines.length)return {open:0,step:0,elapsed:-100,green:false}
  const t=stop.lines.map(l=>Regional.platformClock(l,stop,time)).reduce((a,b)=>Math.abs(a-3.6)<Math.abs(b-3.6)?a:b)
  const p=d.ps?.[index]
  const size=p?d.step*plotScale(25)*(p._spotSetback??p.setback??p.fit??1):.736
  return {open:boarding(t),step:smooth(1.32,5.44,t),elapsed:t,green:t>6.76&&t<10.76,doorZ:axle/size}
 }
 function ride(r,now,unit=0){
  const {line,lo,hi}=r.leg
  const leg=Regional.phase(line,now,unit),u=(leg.distance-lo)/(hi-lo)
  // Ease out the length correction inside a district. Across a seam the
  // time derivative is one common metre per metre in both tangent frames.
  const v=r.reverse?1-u:u,nominal=hi-lo,edge=Math.min(.146,r.len/nominal*.28)
  const ease=v<edge?v*v/(2*edge):v>1-edge?1-edge-(1-v)**2/(2*edge):v-edge/2
  const progress=nominal*v+(r.len-nominal)*ease/(1-edge)
  const dir=leg.dir*(r.reverse?-1:1)
  const door=leg.wait&&leg.stop.access?boarding(leg.part):0
  return {s:progress,dir,door,leg,unit,active:u>=0&&(u<1||r.leg.index===line.parts.length-1&&u<=1.00000001)}
 }
 function animate(d,now){
  for(const r of d.rail){
   if(!r.root){
    if(zoom<50)continue
    rails(d,r)
   }
   r.root.visible=zoom>49
   if(!r.root.visible)continue
   r.fine.visible=zoom>192
   if(r.commuters)r.commuters(now)
   if(r.beams)for(const b of r.beams)b.set(0,0,0,0)
   for(let unit=0;unit<r.leg.line.shifts.length;unit++){
    const trip=ride(r,now,unit)
    if(!unit)r.now=trip
    const cars=r.trains[unit]??=[]
    if(!trip.active){for(const c of cars)c.visible=false;continue}
    place(r,cars,trip)
    if(r.beams&&glazingNight.value>.01){
     const s=trip.s+trip.dir*.542
     if(!r.pieces.some(([a,b])=>s>a&&s<b))continue
     const p=lane(r,s,trip.dir),f=lane(r,s+trip.dir*.51,trip.dir).sub(p).setY(0).normalize()
     r.beams[+(trip.dir>0)].set(p.x,p.z,f.x,f.z)
    }
   }
  }
 }
 function place(r,cars,rideNow){
   for(let i=0;i<2;i++){
    const sign=i?1:-1
    const {line}=r.leg
    const c=cars[i]??=coach(r.root,(line.a.id*7+line.b.id*3+line.a.i+rideNow.unit)%4)
    const s=rideNow.s+sign*axle
    let lo=-2,hi=2
    for(const t of r.tunnels){
     if(s<=(t.a+t.b)*.5)hi=Math.min(hi,t.a-s)
     else lo=Math.max(lo,t.b-s)
    }
    c.visible=lo<half&&hi>-half
    if(!c.visible)continue
    const p=lane(r,s,rideNow.dir),v=lane(r,s+.16,rideNow.dir).sub(lane(r,s-.16,rideNow.dir)).normalize().multiplyScalar(sign)
    c.position.copy(p)
    c.rotation.order='YXZ'
    c.rotation.y=Math.atan2(v.x,v.z);c.rotation.x=-Math.asin(v.y)
    c.userData.control.set(rideNow.door,sign>0?lo:-hi,sign>0?hi:-lo,rideNow.dir*sign)
    const roof=s-sign*.075
    let contact=0
    for(const [a,b] of r.power)contact=Math.max(contact,smooth(-.54,0,Math.min(roof-a,b-roof)))
    c.userData.pantograph.value=contact
    c.castShadow=zoom>580&&lo<-half&&hi>half
   }
 }
 return {spread,lane,reserve,layout,animate,ride,visit,boarding,inside,station,axle,doorSlide,gauge}
})()
