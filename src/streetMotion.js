// Build tangent-matched arcs in the pavement frame. A car has two axles.
// Preserve logical edge distances for reservations, signals and trade.
const StreetMotion=(()=>{
 const tracks=new WeakMap()
 // Reverse out of a visible bay, straighten into the departure lane, stop
 // before selecting first gear. The SAT hull, the draws and the swept
 // pedestrian clearance all use this exact pose, including during reverse.
 function departure(d,arrival,streets){
  const pts=arrival.slice().reverse()
  const stall=pts[0],bay=stall?.emergency||stall?.retail
  if(!bay||bay.fire||!pts[2])return buildPathMeta(pts,streets)
  const mouth=pts[1],next=renderedAxis(d,pts[2])
  const u=next.clone().sub(mouth),len=u.length()
  if(len<.001)return buildPathMeta(pts,streets)
  u.multiplyScalar(1/len)
  const n=V(-u.z,0,u.x),{axis}=bay
  const w=roadHalf(d.step,mouth.roadLevel||pts[2].roadLevel||2)*.481
  const into=axis.dot(n)
  if(Math.abs(into)<.38)return buildPathMeta(pts,streets)
  const merge=mouth.clone().addScaledVector(n,w)
  const depth=merge.clone().sub(stall).dot(n)/into
  if(depth<.057)return buildPathMeta(pts,streets)
  const end=merge.clone().addScaledVector(u,len*.5)
  const axisAtRoad=stall.clone().addScaledVector(axis,depth)
  const reach=axisAtRoad.clone().sub(end).dot(u)
  // Clear the parked car on the next stripe before turning. Use a
  // smaller lock-to-lock sweep on a tight ambulance or fire call.
  const radius=Math.min(depth*.56,Math.max(bay.size?.37:.319,reach+.097))
  const straight=depth-radius
  const a=stall.clone().addScaledVector(axis,straight),b=axisAtRoad.clone().addScaledVector(u,-radius)
  if(end.clone().sub(b).dot(u)<.012)return buildPathMeta(pts,streets)
  const angle=Math.acos(Math.min(1,Math.max(-1,-axis.dot(u))))
  const h=radius*4/3*Math.tan(angle/4)/Math.tan(angle/2)
  const p=a.clone().addScaledVector(axis,h),q=b.clone().addScaledVector(u,h)
  const arc=radius*angle/Math.tan(angle/2),length=straight+arc
  // The reverse arc ends behind the painted mouth, or ahead of it for
  // a far bay. Make that projection the start of the through segment.
  // Reservations, signal distance and braking now agree on the shift.
  pts[1]=Object.assign(b.clone().addScaledVector(n,-w),{drive:true,roadLevel:mouth.roadLevel})
  const m=buildPathMeta(pts,streets),ahead=next.distanceTo(pts[1])
  m.segLen[0]=length;m.segLen[1]=ahead
  for(let i=1;i<m.dist.length;i++)m.dist[i]=m.dist[i-1]+m.segLen[i-1]
  m.totalLen=m.dist.at(-1);m.throats=[length,m.dist.at(-2)]
  const yaw=Math.atan2(-axis.x,-axis.z),out=Math.atan2(u.x,u.z)
  function reverse(dist){
   if(dist>=length)return {x:b.x,z:b.z,yaw:out}
   if(dist<straight)return {x:stall.x+axis.x*dist,z:stall.z+axis.z*dist,yaw,backing:true}
   const t=(dist-straight)/arc,l=1-t,r=l*l,z=t*t
   const w=3*l*t
   const px=r*l*a.x+l*w*p.x+t*w*q.x+z*t*b.x
   const pz=r*l*a.z+l*w*p.z+t*w*q.z+z*t*b.z
   const tx=r*(p.x-a.x)+2*l*t*(q.x-p.x)+z*(b.x-q.x)
   const tz=r*(p.z-a.z)+2*l*t*(q.z-p.z)+z*(b.z-q.z)
   return {x:px,z:pz,yaw:Math.atan2(-tx,-tz),backing:true}
  }
  m.egress={reverse,change:length}
  return m
 }
 // Lane progress also measures reservations and can cover a lot of
 // cadastral road in just a few cm of an inside turn. Compile a sparse
 // odometer for steering only. Keep one chord per straight.
 function odometer(at,m,turns){
  const stations=[],travelled=[]
  let prev,len=0
  const start=at.shift||0,end=m.totalLen
  function add(s){
   if(prev&&s<=stations.at(-1)+1e-9)return
   const p=at(s)
   if(prev)len+=Math.hypot(p.x-prev.x,p.z-prev.z)
   stations.push(s);travelled.push(len);prev=p
  }
  add(start)
  for(let i=1;i<turns.length;i++){
   const arc=turns[i],mid=m.dist[i]
   if(arc){
    for(let j=0;j<12;j++){
     const t=j/6
     add(t<1?arc.lo+(mid-arc.lo)*t:mid+(arc.hi-mid)*(t-1))
    }
    add(arc.hi)
   }else add(mid)
  }
  add(end)
  // Linear interpolation in both directions. No per-frame path search
  // or curve length integration, even for a 20-stop bus circuit.
  const logical=new Float32Array(stations),meters=new Float32Array(travelled)
  function convert(x,y,t){
   let i=0,j=x.length-1
   if(t<=x[0])return y[0]
   if(t>=x[j])return y[j]
   while(j>i+1){const k=i+j>>1;if(x[k]<t)i=k;else j=k}
   return y[i]+(t-x[i])*(y[j]-y[i])/(x[j]-x[i]||1)
  }
  return function chassis(s,length=.29){
   const p=at(s),base=length*.625
   if(p.yaw!=null){
    const t=at(Math.min(start,s+.048))
    p.steer=Math.atan(-base*Math.sin(t.yaw-p.yaw)/.048)
    return p
   }
   const progress=convert(logical,meters,s)
   const radius=.178+.045*(base-.18)
   const a=at(convert(meters,logical,progress-radius))
   const b=at(convert(meters,logical,progress+radius))
   const x=b.x-a.x,z=b.z-a.z
   const dx=b.x-p.x,dz=b.z-p.z
   p.yaw=Math.atan2(x,z)
   p.steer=Math.atan2((dx*z-dz*x)*base*2,Math.max(.000001,(dx*x+dz*z)*radius))
   // On a tight service drive the centre can otherwise slip sideways
   // between an S bend and a short stall. The tangent of a distance-
   // averaged position is the chord between the two end samples above.
   const cap=smooth(0,radius,Math.min(progress,len-progress))
   const flex=.302*smooth(.026,.095,Math.hypot(x-2*dx,z-2*dz))
   const throat=Math.min(m.drives?.[0]?s-m.dist[1]:Infinity,m.drives?.at(-1)?m.dist.at(-2)-s:Infinity)
   // Keep part of the original sweep. A full average shortens the
   // distance between the axles too much on a very tight inside corner.
   // A narrow forecourt needs more of the integrated travel direction.
   const drive=(.54+.22*(1-smooth(.37,.62,throat)))*(1-smooth(.61,1.09,throat))
   let ex=(dx-.5*x)*flex,ez=(dz-.5*z)*flex
   if(drive>0&&cap>0){
    const l=at(convert(meters,logical,progress-radius*.5))
    const r=at(convert(meters,logical,progress+radius*.5))
    ex+=drive*((2*dx-x)/12+(l.x+r.x-2*p.x)/3-ex)
    ez+=drive*((2*dz-z)/12+(l.z+r.z-2*p.z)/3-ez)
   }
   p.x+=ex*cap;p.z+=ez*cap
   return p
  }
 }
 function compile(d,m){
  const saved=tracks.get(m)
  if(saved?.root===d.roadCenters)return saved.at
  const count=m.segLen.length,turns=new Array(count+1),arms=[]
  const pts=m.pts.map(p=>renderedAxis(d,p))
  for(let i=0;i<count;i++){
   const a=pts[i],b=pts[i+1],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)||.00001
   const key=m.keys[i],lv=d.walkLevels?.get(key)||m.lvs[i]||2,hw=roadHalf(d.step,lv)
   arms.push({a,b,x:dx/len,z:dz/len,len,hw,w:m.drives[i]?0:hw*.481,scale:len/m.segLen[i]})
  }
  // A driveway just one wheelbase after a shallow jog still needs
  // enough straight road to line up with its gate. Share the chord
  // progressively instead of snapping at a particular angle.
  const allowance=(u,v)=>{
   const dot=u.x*v.x+u.z*v.z
   if(dot>.96)return .65
   if(u.len<.474&&dot>.895)return .47+.18*smooth(.895,.96,dot)
  }
  // Divide a short link between its two bends before shaping the cubics.
  // A tight inside sweep can borrow the far tangent only on a gentle link.
  for(let i=1;i<count;i++){
   const a=arms[i-1],b=arms[i]
   const before=arms[i-2],after=arms[i+1]
   if(!a.w&&b.w&&b.len<.68&&after?.w)b.out=allowance(b,after)
   if(!b.w&&a.w&&a.len<.68&&before?.w)a.into=allowance(a,before)
   if(!a.w||!b.w||!d.markedBends?.has(pts[i])||a.x*b.z-a.z*b.x<.39)continue
   if(!before||before.w&&before.x*a.x+before.z*a.z>.955)a.into=.65
   if(!after||after.w&&after.x*b.x+after.z*b.z>.955)b.out=.65
  }
  function straight(i,t){
   const a=arms[i],r=a.a.retail||a.b.retail
   if(r)return laneSample(d,m,m.dist[i]+t/a.scale)
   return {x:a.a.x+t*a.x-a.w*a.z,z:a.a.z+t*a.z+a.w*a.x}
  }
  function tangent(a,x,z,w=1){
   const n=Math.hypot(x,z)||1
   return {x:a.x+x*w/n,z:a.z+z*w/n}
  }
  function cubic(a,b,c,e,t){
   const q=1-t,u=q*q*q,v=3*t*q*q,w=3*t*t*q,r=t*t*t
   return {x:u*a.x+v*b.x+w*c.x+r*e.x,z:u*a.z+v*b.z+w*c.z+r*e.z}
  }
  for(let i=1;i<count;i++){
   const a=arms[i-1],b=arms[i],v=pts[i],ua=a.x+b.x,uz=a.z+b.z
   if(i===1&&m.egress||i===count-1&&pts[count].retail?.fire)continue
   const dot=a.x*b.x+a.z*b.z,cross=a.x*b.z-a.z*b.x
   if(dot>.99995&&Math.abs(a.w-b.w)<.001)continue
   const n=Math.hypot(ua,uz)||1,x=ua/n,z=uz/n,drive=!a.w||!b.w
   // A right turn follows the inside kerb, the opposite direction uses
   // the larger sweep. The centre of the car stays on its own side.
   const inner=cross>0,amount=Math.sqrt(Math.max(0,(1-dot)*.5))
   const hw=Math.min(a.hw,b.hw)
   // For a painted bend the apex of the quadratic centre line sits
   // inside the cadastral corner. Take its actual offset into account
   // on both carriageways, even at a change of street class.
   const paint=!drive&&d.markedBends?.get(v)
   // On a fork the inner lanes can intersect before either ordinary
   // fillet begins. Both vehicles turn about the same centre with
   // unequal radii, keeping the two arcs parallel at the point.
   const compact=Math.min(a.len,b.len)<.755
   if(!drive&&!paint&&(dot<-.15||compact&&dot<.08)&&n>.101){
    const sign=inner?1:-1,cos=n*.5
    const available=(u,v,borrow)=>u.len*(borrow||(!v||v.w&&v.x*u.x+v.z*u.z>.99995&&Math.abs(v.w-u.w)<.001 ? .952 : .467))
    // One radius through a square junction is not enough for a
    // hairpin. Project both front corners onto the two approaches.
    // Give the inside van room and keep the outside lane behind
    // the apex, using the bisector of the actual street arms.
    const width=Math.max(a.w,b.w)
    const limit=inner?Math.max(width+.049,(hw-.117-width*cos)/(1-cos)):
     ((a.w+b.w)*.5+.009)*cos/(1-cos)
    const reach=Math.min(Math.min(limit,hw)*amount/cos,available(a,arms[i-2],a.into),available(b,arms[i+1],b.out))
    const r=reach*cos/amount
    if(r>width+.044||!inner&&reach>.154){
     const ox=v.x-z*sign*reach/amount,oz=v.z+x*sign*reach/amount
     const bend=sign*Math.acos(Math.max(-1,dot))
     const at=t=>{
      const c=Math.cos(bend*t),s=Math.sin(bend*t)
      const width=a.w+(b.w-a.w)*t*t*(3-2*t)+(inner?0:.038*Math.sin(Math.PI*t)**2)
      const h=sign*r-width
      return {x:ox+(a.x*s+a.z*c)*h,z:oz-(a.x*c-a.z*s)*h}
     }
     turns[i]={lo:m.dist[i]-reach/a.scale,hi:m.dist[i]+reach/b.scale,
      incoming:u=>at(.5*u),outgoing:u=>at(.5+.5*u)}
     continue
    }
   }
   const span=paint?Math.min(.74,Math.max(paint,hw*(inner?2.19:1.32))):
    Math.min(.72,(inner?1.21:1.16)*hw*(.81+amount*.30))
   const sa=Math.min(a.len*(a.into||(a.out? .32 : .47)),drive ? (a.w ? .319 : .435) : span)
   const sb=Math.min(b.len*(b.out||(b.into? .32 : .47)),drive ? (b.w ? .319 : .435) : span)
   if(sa<.003||sb<.003)continue
   const start=straight(i-1,a.len-sa),end=straight(i,sb)
   const right=Math.min(hw-.124,hw*(.481+.077*amount))
   const left=hw*(.481-.457*Math.min(.91,amount))
   let radius=inner?Math.min((right/Math.max(.01,n*.5)),.81*hw,Math.min(sa,sb)*.8/Math.max(amount,.01)):left
   if(paint){
    const offset=paint*amount*.5
    // The outside front corner sweeps past the centre of a van on a
    // tight inside turn. Keep the outer lane clear of the logical axis.
    const tight=1-smooth(.09,.42,paint)
    const uniform=a.hw===b.hw
    const sweep=amount*amount*(uniform ? .258+.035*tight : .189+.045*tight+.038*smooth(.74,.83,amount))
    const middle=(a.w+b.w)*.5+(inner ? offset+sweep : -offset-.037*amount*tight)
    // The fillet allows a wide turn but each unrounded approach must
    // still clear a city bus. Project the half-width on the bisector.
    // Reserve the half-width of a van plus the inward displacement
    // of the axle chord. This limit is in the unrounded road frame.
    const limit=uniform ? (hw-.108)/Math.max(.01,n*.5) : Infinity
    radius=Math.min(limit,Math.max(.024,middle),Math.min(sa,sb)*.97/Math.max(.01,amount))
   }
   let join=drive?null:{x:v.x-z*radius,z:v.z+x*radius}
   if(drive){
    const road=a.w?a:b,sign=a.w?-1:1,off=road.w*.841
    // Reach the through lane before merging. Turning across the other
    // direction is part of the driveway and requires a clear gap.
    // In a short S bend the previous kerb is still inside the
    // wheelbase. Start the crossing slightly later in that case.
    const lead=.59-.052*smooth(.492,.628,road.len)-.044*(1-smooth(.415,.496,road.len))
    join={x:v.x-road.z*off+sign*road.x*off*lead,z:v.z+road.x*off+sign*road.z*off*lead}
   }
   const lenA=Math.hypot(join.x-start.x,join.z-start.z),lenB=Math.hypot(end.x-join.x,end.z-join.z)
   const s=sa/a.scale,t=sb/b.scale,mid=m.dist[i]
   const q=drive ? .368 : paint&&inner&&a.hw===b.hw ? .307 : .345
   // Match first derivatives at the join. Handle lengths are limited by
   // the shorter lane, including immediate bends next to a parking exit.
   const midSpeed=q*Math.min(lenA/s,lenB/t)
   const c1=tangent(start,a.x,a.z,Math.min(lenA*q,sa*.38))
   const c2=tangent(join,-x,-z,midSpeed*s)
   const c3=tangent(join,x,z,midSpeed*t)
   const c4=tangent(end,-b.x,-b.z,Math.min(lenB*q,sb*.38))
   turns[i]={lo:mid-s,hi:mid+t,incoming:u=>cubic(start,c1,c2,join,u),outgoing:u=>cubic(join,c3,c4,end,u)}
  }
  const exit=m.egress
  function at(s){
   s=Math.min(m.totalLen,Math.max(0,s))
   if(exit&&s<=exit.change)return exit.reverse(s)
   let i=0,j=count
   while(i+1<j){const k=i+j>>1;if(m.dist[k]<s)i=k;else j=k}
   // The last fire-bay approach is still part of the through lane.
   // Extend its tangent for the steering lookahead until docking takes over.
   if(i>0&&i===count-1&&pts[count].retail?.fire)
    return straight(i-1,arms[i-1].len+s-m.dist[i])
   const a=turns[i],b=turns[i+1]
   if(a&&s<a.hi)return a.outgoing((s-m.dist[i])/(a.hi-m.dist[i]))
   if(b&&s>b.lo)return b.incoming((s-b.lo)/(m.dist[i+1]-b.lo))
   return straight(i,(s-m.dist[i])*arms[i].scale)
  }
  if(exit)at.shift=exit.change
  at.chassis=odometer(at,m,turns)
  tracks.set(m,{root:d.roadCenters,at})
  return at
 }
 // The driver of a returning engine pulls beyond the projected bay axis,
 // brakes, and reverses through a tangent arc. Measure both offsets from
 // the rendered kerb because a bay can be offset from the survey point.
 function dockShift(m){return m.dist.at(-2)+Math.min(.36,m.segLen.at(-1)*.32)}
 function dock(at,m,s,length){
  const end=m.pts.at(-1),bay=end.retail
  if(!bay?.fire)return
  const stop=dockShift(m),span=stop-m.dist.at(-2)
  if(s<stop-span||span<.01)return
  let q=at.dock
  if(!q||q.length!==length){
   const a=at.chassis(stop-span,length)
   const x=Math.sin(a.yaw),z=Math.cos(a.yaw),u=bay.axis.x,v=bay.axis.z
   const d=Math.min(.975,Math.max(-.975,x*u+z*v))
   const f=(a.x-end.x)*x+(a.z-end.z)*z,h=(a.x-end.x)*u+(a.z-end.z)*v
   const toAxis=(d*h-f)/(1-d*d),depth=h+d*toAxis
   const lead=Math.min(.36,depth*.49,Math.max(.269,.88*length))
   const reach=Math.max(.012,toAxis+lead),straight=depth-lead
   const bend=Math.acos(d),half=Math.cos(.5*bend),arm=lead*4/3*half/(1+half)
   const tipX=a.x+x*reach,tipZ=a.z+z*reach
   const bX=tipX-arm*x,bZ=tipZ-arm*z
   const eX=end.x+straight*u,eZ=end.z+straight*v
   const cX=eX+arm*u,cZ=eZ+arm*v
   const run=lead*bend/Math.tan(.5*bend)
   q=at.dock={length,pose(t){
    if(t<=0){
     const advance=reach*(1+t/span)
     return {x:a.x+x*advance,z:a.z+z*advance,yaw:a.yaw,steer:0}
    }
    const dist=t*(run+straight)/(m.totalLen-stop)
    if(dist>=run){
     const left=run+straight-dist
     return {x:end.x+u*left,z:end.z+v*left,yaw:Math.atan2(u,v),steer:0,backing:true}
    }
    const p=dist/run,r=1-p,k0=r*r*r,k1=3*r*r*p,k2=3*r*p*p,k3=p*p*p
    const dx=3*(r*r*(bX-tipX)+2*r*p*(cX-bX)+p*p*(eX-cX))
    const dz=3*(r*r*(bZ-tipZ)+2*r*p*(cZ-bZ)+p*p*(eZ-cZ))
    const ddx=6*(r*(tipX-2*bX+cX)+p*(bX-2*cX+eX))
    const ddz=6*(r*(tipZ-2*bZ+cZ)+p*(bZ-2*cZ+eZ))
    const steer=Math.atan(length*.625*(dx*ddz-dz*ddx)/Math.max(1e-7,Math.hypot(dx,dz)**3))
    return {x:k0*tipX+k1*bX+k2*cX+k3*eX,z:k0*tipZ+k1*bZ+k2*cZ+k3*eZ,
     yaw:Math.atan2(-dx,-dz),steer,backing:true}
   }}
  }
  return q.pose(s-stop)
 }
 function speed(d,m,s){
  const at=compile(d,m),a=at(s-.095),b=at(s+.105),c=at(s+.305),e=at(s+.66)
  function cosine(p,q,r){
   const x=q.x-p.x,z=q.z-p.z,u=r.x-q.x,w=r.z-q.z
   return (x*u+z*w)/(Math.hypot(x,z)*Math.hypot(u,w)||1)
  }
  const turn=Math.max(1-cosine(a,b,c),.35*(1-cosine(b,c,e)))
  return 1.04-.74*smooth(.005,.203,turn)
 }

 // Use exactly the same turn curves and garage poses for the two urban
 // portions of an intercity link. Planet-space offsets take over on open road.
 function feed(d,path,straight){
  const back=path.slice().reverse()
  // Finish the turn in the district, then change frames on its tangent.
  // The street is still on the curved part of a tight outer lane
  // while the world-space highway is already straight. Transition
  // only after both lanes meet the tangent.
  const end=Math.min(1.58,straight*.91)
  return {id:d.c.id,end,out:buildPathMeta(path,d._streets),in:buildPathMeta(back,d._streets)}
 }
 function chooseFeed(v,s){
  const m=v.meta
  if(!m.feeds)return
  const side=s<m.ruralStart+m.feeds[0].end?0:s>m.ruralEnd-m.feeds[1].end?1:-1
  if(side<0)return
  const route=m.feeds[side],tile=cache.get(route.id)
  if(!tile)return
  const out=side===0?v.dir>0:v.dir<0
  const q=side===0?s:m.totalLen-s,edge=side===0?m.ruralStart:m.totalLen-m.ruralEnd
  const meta=out?route.out:route.in
  const end=route.end
  return {meta,tile,dist:out?q:meta.totalLen-q,blend:smooth(edge+end-Math.max(.27,end*.39),edge+end,q)}
 }
 function follow(v,s){
  const side=chooseFeed(v,s)
  if(!side)return
  const m=side.meta
  const p=lanePose({meta:m,l:v.l},side.tile,side.dist)
  p.fade=side.blend
  return p
 }
 // A short first chord at a gate may end before an ordinary
 // turn can reach its tangent. Match both ends with one spatial
 // curve. Preserve the highway's arc length and signal positions.
 function splice(m,step){
  const ramps=[]
  for(let i=0;i<2;i++){
   if(!m.feeds[i].tight)continue
   const long=m.feeds[i].reversal
   const mid=i?m.ruralEnd:m.ruralStart,span=Math.min(long?1.94:1.11,(m.ruralEnd-m.ruralStart)*.49)
   const street=Math.min(long?1.92:1.07,m.feeds[i].run??Infinity,Math.abs(mid-m.throats[i])-.28)
   if(street<.18||span<.18)continue
   const lo=mid-(i?span:street),hi=mid+(i?street:span)
   const anchor=s=>{
    const x=lanePose({meta:m,l:.36,w:.164,step,dir:1},null,s)
    const y=lanePose({meta:m,l:.36,w:.164,step,dir:-1},null,s)
    const p=x.clone().lerp(y,.5)
    p.f=x.f.clone().sub(y.f)
    // When an anchor lies on another turn, the inside and outside
    // axle chords have different headings. Store the residual of each
    // direction relative to the shared tangent. Adding it back at
    // either end recovers both unit headings without moving the lanes.
    const scale=p.f.length()
    p.f.normalize()
    if(scale>.1&&scale<1.99999999)p.bias=x.f.clone().add(y.f).divideScalar(scale)
    p.w=x.distanceTo(y)*.5
    // At the edge of a second bend the sampled lanes can already
    // have unequal run. Preserve that small longitudinal difference.
    p.lead=x.clone().sub(p).addScaledVector(V().crossVectors(p,p.f).normalize(),p.w)
    return p
   }
   const a=anchor(lo),b=anchor(hi)
   const h=a.distanceTo(b)*2/(3*(1+Math.sqrt(Math.max(0,(1+a.f.dot(b.f))*.5))))
   const c=a.clone().addScaledVector(a.f,h),d=b.clone().addScaledVector(b.f,-h)
   ramps.push({lo,hi,a,b,c,d})
  }
  m.ramps=ramps
 }
 function ramp(v,s){
  for(const {lo,hi,a,b,c,d} of v.meta.ramps)if(s>=lo&&s<=hi){
   const f=(s-lo)/(hi-lo),u=1-f
   const p=a.clone().multiplyScalar(u*u*u).addScaledVector(c,3*u*u*f).addScaledVector(d,3*u*f*f).addScaledVector(b,f*f*f)
   p.f=V().subVectors(c,a).multiplyScalar(u*u).addScaledVector(V().subVectors(d,c),2*u*f).addScaledVector(V().subVectors(b,d),f*f).normalize().multiplyScalar(v.dir)
   p.r=V().crossVectors(p,p.f).normalize()
   p.addScaledVector(p.r,-a.w-(b.w-a.w)*smooth(0,1,f))
   p.addScaledVector(a.lead,v.dir*u*u*u).addScaledVector(b.lead,v.dir*f*f*f)
   if(a.bias||b.bias){
    const blend=Math.min(.58,(hi-lo)*.5)
    if(a.bias)p.f.addScaledVector(a.bias,1-smooth(0,blend,s-lo))
    if(b.bias)p.f.addScaledVector(b.bias,1-smooth(0,blend,hi-s))
    p.f.normalize()
    p.r.crossVectors(p,p.f).normalize()
   }
   return p
  }
 }
 // Highway vertices are shared by the two directions. Store a braking
 // envelope once per link. Look a wheelbase either side of each vertex
 // so several short chords of one bend count as a single turn.
 function bends(m){
  if(m.cornerLimits)return m.cornerLimits
  const corners=[]
  for(let i=1;i<m.dirs.length;i++){
   const s=m.dist[i]
   if(s<=m.ruralStart||s>=m.ruralEnd||m.dirs[i-1].dot(m.dirs[i])>.9998)continue
   const before=sampleWorldPath(m,s-.17),after=sampleWorldPath(m,s+.17),p=m.pts[i]
   const a=V(p.x-before.x,p.y-before.y,p.z-before.z)
   const b=V(after.x-p.x,after.y-p.y,after.z-p.z)
   const dot=a.normalize().dot(b.normalize())
   if(dot>.986)continue
   // The car's heading follows the chord centred on its two axles.
   const speed2=Math.max(.13,.255*.255*(1+dot)/Math.max(.0001,1-dot))
   corners.push({s,speed2})
  }
  m.cornerLimits=corners
  return corners
 }
 function worldSpeed(v){
  const step=chooseFeed(v,v.s)
  if(step)return speed(step.tile,step.meta,step.dist)
  let limit2=Infinity
  for(const b of bends(v.meta)){
   const distance=Math.abs(v.s-b.s)
   if(distance<2)limit2=Math.min(limit2,b.speed2+5*Math.max(0,distance-.26))
  }
  return Math.sqrt(limit2)
 }
 // A first estimate can overshoot the start of a bend when a long frame
 // includes both the straight and the turn. Recheck the resulting pose
 // with the same wheelbase used by collision detection and rendering.
 function travel(v,d,delta,dt,reverse=false){
  if(dt<=0||!v.pose||delta<.0001)return delta
  const dir=(d?1:v.dir)*(reverse?-1:1),p=v.pose
  const cap=(v.kind!=='car'&&v.l>.35?1.91:2.36)*dt,reach=delta*1.09
  let span=Math.min(delta,dir>0?v.meta.totalLen-v.s:v.s)
  for(let n=0;n<5;n++){
   const next=lanePose(v,d,v.s+dir*span)
   const turn=Math.acos(Math.max(-1,Math.min(1,p.f.dot(next.f))))
   const distance=p.distanceTo(next)
   if(turn<=cap+.00001&&distance<=reach+.00001)break
   span*=Math.min(.972,turn>cap?cap/turn:1,distance>reach?reach/distance:1)
  }
  return span
 }

 // Cars move before walkers. Test the proposed new foot position against
 // current bumpers, including deliveries and customers leaving a stall.
 const testPoint=new T.Vector3()
 function obstructed(d,v,buffer=.076){
  if(!v||!occupancy.size)return false
  const p=testPoint.copy(v).applyMatrix4(d.root.matrix)
  const x=Math.floor(p.x),z=Math.floor(p.z)
  for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
   const set=occupancy.get(i*65536+j)
   if(!set)continue
   for(const [u,q] of set){
    if(u.pedestrian||q!==u.pose&&q!==u.visitPose||p.distanceToSquared(q)>.25)continue
    const dx=p.x-q.x,dy=p.y-q.y,dz=p.z-q.z
    const along=dx*q.f.x+dy*q.f.y+dz*q.f.z
    const side=dx*q.r.x+dy*q.r.y+dz*q.r.z
    if(Math.abs(along)<u.l*.5+buffer&&Math.abs(side)<u.w*.5+buffer)return u
   }
  }
  return false
 }
 // A doorstep can empty straight into the path of a vehicle that is also
 // yielding. In a stand-off, make room beside the bumper, then merge back
 // into the same walking line. Never walk through a stopped vehicle.
 function avoid(d,p,pt,dt,canStep){
  const offset=p.clearance,was=p.v
  // A turning vehicle's next swept footprint can reach a walker who
  // is already safe from the bonnet. Keep the sidestep until both clear.
  const user=p.roadUser,other=user?.waiting
  const conflict=point=>{
   const yielding=p.yieldTo
   const old=yielding?.pose
   if(old&&simTime-p.yieldAt>.4&&occupancy.get(Math.floor(old.x)*65536+Math.floor(old.z))?.some(x=>x[0]===yielding&&x[1]===old)){
    const v=yielding.pose,t=testPoint.copy(point).applyMatrix4(d.root.matrix).sub(v)
    if(Math.abs(t.dot(v.f))<yielding.l*.5+.162&&Math.abs(t.dot(v.r))<yielding.w*.5+.104)return yielding
   }
   if(!other?.pose||!user.next)return
   const dlt=testPoint.copy(point).applyMatrix4(d.root.matrix).sub(user.next)
   const bumper=user.next===other.pose ? .14:.092
   if(Math.abs(dlt.dot(user.next.f))<other.l*.5+bumper&&Math.abs(dlt.dot(user.next.r))<other.w*.5+.092)return other
  }
  if(offset&&p.visible){
   const decay=offset.length()
   if(decay<.0001||was.distanceToSquared(pt)>.39){
    p.clearance=null
   }else{
    const next=offset.clone().multiplyScalar(Math.max(0,1-dt*.147/decay))
    const trial=pt.clone().add(next)
    if(!obstructed(d,trial,.089)&&!conflict(trial))offset.copy(next)
    pt.add(offset)
   }
  }
  const car=obstructed(d,pt,.088)||conflict(pt)
  if(!car){
   if(p.yieldTo&&simTime-(p.lastYield||0)>.67)p.yieldTo=null
   return
  }
  // Two noses may reach the same corner. Changing which vehicle
  // is closest must not restart the decision timer every frame.
  if(!p.yieldTo||simTime-p.lastYield>.67)p.yieldAt=simTime
  p.yieldTo=car;p.lastYield=simTime
  if(!canStep||!dt||!p.visible||simTime-p.yieldAt<.48)return car
  const q=car.pose||car.visitPose
  const delta=was.clone().applyMatrix4(d.root.matrix).sub(q)
  const side=delta.dot(q.r),s=delta.dot(q.f)
  const front=Math.abs(s)-car.l*.5,outer=Math.abs(side)-car.w*.5
  const atHood=front>outer-.014
  if(!atHood&&car!==other&&simTime-p.yieldAt<2.67)return car
  const shift=p.clearance||V()
  const sign=side<0?-1:1
  const vx=q.r.dot(d.c.east),vz=q.r.dot(d.c.south)
  const steps=atHood?[[sign,.14],[sign,.42],[0,1]]:[[sign,0],[sign,.38]]
  for(const [r,f] of steps){
   const along=f*(s>=0?1:-1)
   const v=V(vx*r+q.f.dot(d.c.east)*along,0,vz*r+q.f.dot(d.c.south)*along)
   v.normalize().multiplyScalar(Math.min(.019,dt*.205))
   const next=was.clone().add(v)
   if(obstructed(d,next,.063))continue
   // When the sidewalk itself runs parallel to the detour, rejoin it
   // at the closest arc position. This keeps the step short on S bends.
   if(shift.lengthSq()>.058&&p.walkLane&&p.simS>=0){
    const lane=p.walkLane,at=p.simS
    let best=shift.lengthSq(),pos=at,base=null
    for(let d=-.425;d<.426;d+=.025){
     const u=Math.max(0,Math.min(lane.length,at+d)),spot=sidewalkPoint(lane,u)
     const sq=(spot.x-was.x)**2+(spot.z-was.z)**2
     if(sq<best-.0003){best=sq;pos=u;base=spot}
    }
    if(base){
     p.rejoin=pos;shift.set(was.x-base.x,0,was.z-base.z)
    }
   }
   if(shift.clone().add(v).length()>.455)continue
   p.clearance=shift.add(v)
   p.yieldStep=next
   break
  }
  return car
 }
 function crosswalks(d,m,lane){
  if(lane.signals===d.controls)return lane.crossings
  lane.signals=d.controls
  const entries=lane.crossings=[]
  if(!d.controls?.size)return entries
  const seen=new Set()
  for(const node of m.pts){
   const ctl=d.controls.get(renderedAxis(d,node))
   if(!ctl||seen.has(ctl))continue
   seen.add(ctl)
   for(const head of ctl.heads){
    const dx=head.dir.x,dz=head.dir.z,w=head.h||.3
    for(let i=1;i<=lane.n;i++){
     const x=lane.x[i]-ctl.v.x,z=lane.z[i]-ctl.v.z
     if(Math.abs(x)>head.stop+.3||Math.abs(z)>head.stop+.3)continue
     const along=x*dx+z*dz
     if(along<.07||along>head.stop+.255)continue
     const a=(lane.x[i-1]-ctl.v.x)*dz-(lane.z[i-1]-ctl.v.z)*dx,b=x*dz-z*dx
     if(a*b>0||Math.abs(a-b)<.017)continue
     const mid=lane.dist[i-1]+Math.abs(a/(a-b))*(lane.dist[i]-lane.dist[i-1])
     const at=mid-w-.092
     if(at>.16&&mid+w<lane.length)entries.push({ctl,head,at,mid,w})
    }
   }
  }
  entries.sort((a,b)=>a.at-b.at)
  return entries
 }
 function walkTo(d,p,m,lane,s,next){
  if(next<=s)return s
  if(d.controls?.size)for(const g of crosswalks(d,m,lane)){
   // A short signal cycle on a wide boulevard requires a brisk pace.
   // Otherwise a slower walker can miss every possible crossing window.
   const length=g.mid+g.w+.062-g.at
   const window=g.ctl.mode===2&&g.head.axis?6.72:8.68
   const pace=Math.max(p.walkSpeed,length/window)
   if(s>g.at+.0001){
    if(s<g.at+length)next=Math.min(lane.length,next+(next-s)*(pace/p.walkSpeed-1))
    continue
   }
   if(next<g.at)continue
   // Check the whole crossing window. A red lamp for cars can turn
   // green again before a slower resident reaches the opposite kerb.
   const seconds=length/pace+.12
   if(signalState(g.ctl,g.head,simTime)!==0||signalState(g.ctl,g.head,simTime+seconds)!==0){
    p.status='Ждёт зелёного света'
    return g.at
   }
  }
  return next
 }
 function waitPoint(d,stop,i){
  const c=stop._spot||stop.v
  if(!stop.frontA||!stop.frontB||stop.frontA===stop.frontB)return surface(c,StreetGrade.lip)
  const a=stop.frontA,b=stop.frontB,origin=mix(a,b,.5)
  const u=b.clone().sub(a).normalize()
  const inwards=c.clone().sub(origin)
  inwards.addScaledVector(u,-inwards.dot(u)).normalize()
  const lv=d.walkLevels.get(E.link(a.num,b.num))||2
  const t=roadHalf(d.step,lv)+d.step*walkRatio*.63
  origin.addScaledVector(inwards,t)
  const side=(stop.carGate?.mouth.clone().sub(origin).dot(u)||0)>0?-1:1
  const k=origin.addScaledVector(u,side*(.048+.149*(i%4)))
  return surface(k,StreetGrade.lip+deckLift(d,k.x,k.z))
 }
 return {departure,compile,dock,dockShift,speed,feed,follow,splice,ramp,worldSpeed,travel,obstructed,avoid,walkTo,waitPoint}
})()
