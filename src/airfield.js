// The urban check-in desk retains its address and employees. Its airport is
// a separate municipal site, surveyed before woods, fields and tracks.
// Seconds on the shared airport and timetable clock. Ground handling has
// its own protected window before the tow tractor can touch the nose gear.
const AirTiming=Object.freeze({park:17.5,push:43.54,release:48.02,taxi:49.26,turn:53.99,off:62,
 open:21.18,close:39.69,bus:43.72,belt:21.37,loading:24.73,bag:3.34,gap:3.681,fold:35.91})
const Airfield=(()=>{
 const outside2=(x,z,a,b,c,e)=>{
  const dx=Math.max(0,a-x,x-b),dz=Math.max(0,c-z,z-e)
  return dx*dx+dz*dz
 }
 // Clip the whole strip against the convex town envelope expanded by
 // the runway's half width. An empty inner suburb is still town land.
 function crossesTown(poly,v,u,L){
  let lo=-L,hi=L
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],dx=b.x-a.x,dz=b.z-a.z
   const sign=Math.sign(a.x*dz-a.z*dx)
   const side=sign*((a.x-v.x)*dz-(a.z-v.z)*dx)+.883*Math.abs(u.z*dz+u.x*dx)
   const speed=sign*(u.x*dz-u.z*dx)
   if(Math.abs(speed)<1e-9){
    if(side<0)return false
   }else if(speed>0)hi=Math.min(hi,side/speed)
   else lo=Math.max(lo,side/speed)
   if(lo>hi)return false
  }
  return true
 }
 function plot(pos,zaxis,L){
  const xaxis=V(zaxis.z,0,-zaxis.x)
  const point=(x,z)=>pos.clone().addScaledVector(xaxis,x).addScaledVector(zaxis,z)
  const near=(v,pad=0)=>{
   const X=v.x-pos.x,Z=v.z-pos.z,x=X*xaxis.x+Z*xaxis.z,z=X*zaxis.x+Z*zaxis.z
   return outside2(x,z,-2.83,.83,-L,L)<=pad*pad||outside2(x,z,-7.86,-2.63,-3.39,3.39)<=pad*pad
  }
  return {pos,zaxis,xaxis,point,L,near}
 }
 function roads(d){
  const segments=[]
  // One immutable axis per street segment, reused for every possible apron.
  const add=(a,b,half)=>{
   const axis=b.clone().sub(a),length=axis.length()
   if(length<.38)return
   segments.push({a,b,half,axis:axis.divideScalar(length),length})
  }
  for(const p of d.smoothHighways)for(let i=1;i<p.length;i++)add(p[i-1],p[i],roadHalf(d.step,2))
  for(const [a,b,main] of d.edges){
   const lv=d._streets[E.link(a.num,b.num)]
   if(!main&&lv>=2)add(renderedAxis(d,a),renderedAxis(d,b),roadHalf(d.step,lv))
  }
  return segments
 }
 function approach(d,site,segments,plots){
  let best
  const {point}=site
  for(const side of [-1,1,0]){
   const start=site.short?point(-5.12,site.offset+1.74*side):point(-7.591,2.36*side)
   for(const {a,b,half,axis:v,length} of segments){
    const r=Math.min(27,best?.cost??27)
    if(Math.min(a.x,b.x)>start.x+r||Math.max(a.x,b.x)<start.x-r||
       Math.min(a.z,b.z)>start.z+r||Math.max(a.z,b.z)<start.z-r)continue
    const dot=(start.x-a.x)*v.x+(start.y-a.y)*v.y+(start.z-a.z)*v.z
    const step=Math.min(length-.192,Math.max(.192,dot))
    const dx=a.x+step*v.x-start.x,dz=a.z+step*v.z-start.z
    if(dx*dx+dz*dz>r*r+1e-8)continue
    const q=a.clone().addScaledVector(v,step)
    const dist=q.distanceTo(start)
    if(dist<.85||best&&dist>best.cost||dist>27)continue
    const dir=q.clone().sub(start).normalize()
    if(dir.dot(site.xaxis)>.001)continue
    const cost=dist+Math.abs(v.dot(dir))*2+Math.max(0,Math.abs(v.dot(dir))-.68)*19+(side?0:.82)
    if(best&&cost>=best.cost)continue
    if(plots.some(u=>segPointDist(start.x,start.z,q.x,q.z,u.v.x,u.v.z)<u.r+.32))continue
    let valid=true
    for(let j=.24;j<=dist;j+=.41){
     const u=start.clone().addScaledVector(dir,j)
     if(waterGap(d,u.x,u.z,.62)<.47||j<dist-1.24&&!d.freeOfRoads(u.x,u.z,.364)){valid=false;break}
    }
    if(valid)best={start,end:q,dist,dir,cost,half,axis:v}
   }
  }
  return best
 }
 // A mountain or island field may only have room for a single exit.
 // Keep a long runway and full-size aircraft. Position the apron on a
 // straight exit instead of enclosing it within a parallel taxi circuit.
 // The coarse rows miss the far tip when the length is not a multiple
 // of their spacing. Check the entire perimeter, including all corners
 // and the apron. The extra margin covers the gap between samples.
 function dryEdges(d,site){
  if(!d.waterSegments&&!d.lake)return true
  if(d.lake&&site.near(d.lake.center))return false
  const {xaxis,zaxis,pos,short,L,offset}=site
  const dry=(x,z)=>waterGap(d,pos.x+xaxis.x*x+zaxis.x*z,pos.z+xaxis.z*x+zaxis.z*z,.41)>.35
  const rect=(a,b,c,f)=>{
   const across=Math.ceil((b-a)/.32),along=Math.ceil((f-c)/.32)
   for(let i=0;i<=across;i++){
    const x=blend(a,b,i/across)
    if(!dry(x,c)||!dry(x,f))return false
   }
   for(let j=1;j<along;j++){
    const z=blend(c,f,j/along)
    if(!dry(a,z)||!dry(b,z))return false
   }
   return true
  }
  return short?rect(-.855,.855,-L,L)&&rect(-5.41,-.76,offset-2.236,offset+2.236):
   rect(-2.87,.87,-L,L)&&rect(-7.89,-2.63,-3.4,3.4)
 }
 function shortField(d,plots,nearby){
  let best,any,tried=0
  const sample=(p,r)=>d.freeOfRoads(p.x,p.z,r)&&waterGap(d,p.x,p.z,r+.18)>r+.09
  const corners=(point,left,right,back,front)=>{
   for(const x of [left,right])for(const z of [back,front]){
    const v=point(x,z)
    if(!Railway.inside(d.poly,v,.39)||d.beachGap(v.x,v.z)<1.82)return false
   }
   return true
  }
  function survey(v,u,L){
   tried++
   const site=plot(v,u,L),{point}=site
   if(!corners(point,-.855,.855,-L,L)||crossesTown(d.city,v,u,L))return
   const coords=[]
   for(const p of plots){
    const dx=p.v.x-v.x,dz=p.v.z-v.z,x=dx*u.z-dz*u.x,z=dx*u.x+dz*u.z
    if(outside2(x,z,-.83,.83,-L,L)<(p.r+.12)**2)return
    if(x> -8.6&&x<1.2&&Math.abs(z)<L+3.1)coords.push({x,z,r:p.r})
   }
   const n=Math.ceil(2*L/.83)
   for(let j=0;j<=n;j++)if(!sample(point(0,blend(.235-L,L-.235,j/n)),1.02))return
   for(const offset of [L-2.38,L-3.41,L-4.74,L-5.68,1.11,0,-1.12,-2.04]){
    if(offset<-.27*L)continue
    const back=offset-2.236,front=offset+2.236
    if(!corners(point,-5.41,0,back,front))continue
    if(coords.some(p=>outside2(p.x,p.z,-5.41,-.76,back,front)<(p.r+.08)**2))continue
    let ok=true
    for(const x of [-1.31,-2.38,-3.44,-4.46,-5.01]){
     for(let j=0;j<6;j++)if(!sample(point(x,offset+(j-2.5)*.775),.754)){ok=false;break}
     if(!ok)break
    }
    if(!ok)continue
    const local=p=>{
     const dx=p.x-v.x,dz=p.z-v.z
     return [dx*u.z-dz*u.x,dx*u.x+dz*u.z]
    }
    const near=(p,r=0)=>{
     const [x,z]=local(p)
     return outside2(x,z,-.83,.83,-L,L)<=r*r||outside2(x,z,-5.41,-.76,back,front)<=r*r
    }
    const result={...site,short:true,offset,near}
    if(!dryEdges(d,result))continue
    const feed=approach(d,result,nearby,plots)
    const score=L*2+.35*offset+.3*v.length()-(feed?feed.cost*.39:20)
    if(!feed){
     if(!any||score>any.score)any={...result,feed,score}
    }else if(!best||score>best.score)best={...result,feed,score}
   }
  }
  const max=Math.max(...d.poly.map(v=>v.length()))
  for(const L of [9.57,8.02,6.97]){
   for(const [i,a] of d.poly.entries()){
    const b=d.poly[(i+1)%d.poly.length],axis=b.clone().sub(a).normalize()
    const x=V(axis.z,0,-axis.x)
    if(x.dot(a)<0){x.negate();axis.negate()}
    for(let t=.12;t<.91;t+=.056){
     const p=mix(a,b,t)
     for(const h of [1.16,2.02,2.88,3.82,5.1])survey(p.clone().addScaledVector(x,-h),axis,L)
    }
   }
   if(best?.score>16)break
   // Sample diagonal clearings as well as the straight cadastral sides.
   for(let i=0;i<84;i++){
    const a=i*Math.PI/42,axis=V(-Math.sin(a),0,Math.cos(a)),x=V(axis.z,0,-axis.x)
    let reach=max
    for(const [j,p] of d.poly.entries()){
     const q=d.poly[(j+1)%d.poly.length],ax=q.z-p.z,az=p.x-q.x,den=x.x*ax+x.z*az
     if(den>0)reach=Math.min(reach,(p.x*ax+p.z*az)/den)
    }
    for(let rad=reach-1.127;rad>Math.max(6.1,.39*reach);rad-=1.32){
     const origin=x.clone().multiplyScalar(rad)
     for(const angle of [0,.362,-.362,.71,-.71,1.06,-1.06]){
      survey(origin,axis.clone().applyAxisAngle(V(0,1,0),angle),L)
     }
    }
   }
   if(best)break
  }
  const choice=best||any
  if(choice)choice.tried=tried
  return choice
 }
 function locate(d,t){
  const plots=d.ps.flatMap((p,i)=>p.k||t.sites?.[i]||t.fields?.[i]?[{v:p._spot||p.v,r:t.fields?.[i]?2.3:1.19}]:[])
  const nearby=roads(d)
  let best,any,tried=0
  function candidate(pos,zaxis,L,bias){
   tried++
   const site=plot(pos,zaxis,L),{point,near}=site
   // X increases toward the runway. The landside always faces inwards.
   for(const [x,z] of [[-7.89,-3.4],[-7.89,3.4],[.87,-L],[.87,L],[-2.87,-L],[-2.87,L]]){
    const q=point(x,z)
    if(!Railway.inside(d.poly,q,.52)||d.beachGap(q.x,q.z)<2.98)return
   }
   if(crossesTown(d.city,pos,zaxis,L)||plots.some(p=>near(p.v,p.r+.37)))return
   // No tarmac through the footprint of a city block. The broad phase
   // uses the same index as vegetation, including the rounded corners.
   const clear=(x,z,r)=>{
    const q=point(x,z)
    return d.freeOfRoads(q.x,q.z,r)&&waterGap(d,q.x,q.z,r+.19)>r+.09
   }
   const rows=Math.ceil((2*L-.68)/1.1)
   for(const x of [-.02,-2.07])for(let j=0;j<=rows;j++)if(!clear(x,blend(.34-L,L-.34,j/rows),1.26))return
   for(const x of [-3.31,-4.98,-6.68,-7.46])for(let z=-2.99;z<=3.01;z+=1.17)if(!clear(x,z,1.13))return
   let radius=48
   for(const p of plots)radius=Math.min(radius,p.v.distanceTo(pos))
   const base=2.58*L+.082*pos.length()+Math.min(radius,11)*.29-bias
   if(best&&base<=best.score)return
   if(!dryEdges(d,site))return
   const feed=approach(d,site,nearby,plots)
   const score=base-(feed?feed.cost*.38:20)
   if(!feed){
    if(!any||score>any.score)any={...site,feed,score}
   }else if(!best||score>best.score)best={...site,feed,score}
  }
  // Search the town fringe in a stable order. Upgrading a terminal keeps
  // its surveyed runway instead of picking a new orientation each level.
  for(const L of E.capacity(d.c.id)<205?[]:[11.7,10.1,8.71,7.46]){
   for(const [i,a] of d.poly.entries()){
    const b=d.poly[(i+1)%d.poly.length]
    const z=b.clone().sub(a).normalize(),x=V(z.z,0,-z.x)
    if(a.dot(x)<0){x.negate();z.negate()}
    const coast=d.c.near[i].r<0?4.6:1.7
    for(const u of [.5,.33,.67,.18,.82]){
     for(const inset of [coast,coast+2.7,coast+5.4,coast+8.1]){
      const p=mix(a,b,u).addScaledVector(x,-inset)
      if(p.dot(x)<10)continue
      candidate(p,z,L,0)
     }
    }
   }
   // A narrow coastal or mountainous district may fit a diagonal strip.
   if(!best||best.feed.dist>7)for(let i=0;i<56;i++){
    const a=i*Math.PI/28,x=V(Math.cos(a),0,Math.sin(a)),z=V(-x.z,0,x.x)
    let reach=Infinity
    for(const [j,p] of d.poly.entries()){
     const q=d.poly[(j+1)%d.poly.length],ax=q.z-p.z,az=p.x-q.x,den=x.x*ax+x.z*az
     if(den>0)reach=Math.min(reach,(p.x*ax+p.z*az)/den)
    }
    for(let rad=reach-2.34;rad>=Math.max(10,reach*.49);rad-=2.08){
     const p=x.clone().multiplyScalar(rad)
     for(const skew of [0,-.54,.54]){
      const axis=z.clone().applyAxisAngle(V(0,1,0),skew)
      candidate(p,axis,L,.29+Math.abs(skew))
     }
    }
   }
   if(best)break
  }
  if(!best){const compact=shortField(d,plots,nearby);if(compact?.feed||!any)return compact}
  const site=best||any
  if(site)site.tried=tried
  return site
 }
 function survey(d,t,q){
  const since=performance.now(),p=locate(d,t)
  if(!p?.feed)return false
  if(d.c!==q.field.c)q.field.host=d.c
  q.field.location=globalPoint(d.c,p.pos)
  p.cost=performance.now()-since;d.airport=p;p.station=q.field;p.level=Math.max(...q.halls.map(a=>a.l));p.halls=q.halls.map(a=>a.i)
  const {point,L}=p
  const zone=(x,z0,z1,r)=>{
   const a=point(x,z0),b=point(x,z1)
   d.addPavement(a,b,r)
   for(let i=z0;i<=z1+1;i+=1.56)d.grading.push([point(x,Math.min(z1,i)),r+2.86,r+7.21])
  }
  if(p.short){
   zone(0,-L,L,.946)
   zone(-2.84,p.offset-2.24,p.offset+2.24,2.718)
  }else{
   zone(-.92,-L,L,2.13)
   zone(-5.41,-3.39,3.39,2.72)
  }
  // Keep the glide path free beyond the last threshold. The same
  // world-space clears are shared by neighbours at the district seam.
  const approach=point(0,-L-7.36),end=point(0,L+(p.short?.64:4.616))
  d.addPavement(approach,end,1.23)
  for(const side of [-1,1])for(let i=0;i<12;i+=1.56)d.grading.push([point(0,side*(L+i)),3.64,9.2])
  d.c.airspace=[globalPoint(d.c,approach),globalPoint(d.c,end)]
  if(p.feed){
   d.addPavement(p.feed.start,p.feed.end,.489)
   for(let i=0;i<p.feed.dist;i+=1.3)d.grading.push([mix(p.feed.start,p.feed.end,i/p.feed.dist),3.57,7.5])
  }
  return true
 }
 // Traverse by distance, not by the number of vertices in the curve.
 // Every straight meets the next arc with the same position and tangent.
 function motion(a,t){
  const {short,L}=a,X=short?-2.125:-3.826,Z=short?a.offset:.13
  const pi=Math.PI,r=1.075,r2=.911,taxi=short?0:-2.15,A=L-1.96-r
  const B=short?Z-r2:A,first=short?0:r*pi,down=short?0:A-Z-r2
  const final=short?r2*pi/2-X-r2:r2*pi/2+taxi-r2-X
  const inbound=first+down+final
  const distance=(v,a,b)=>a*v+(3-2*a-b)*v*v+(a+b-2)*v*v*v
  const z0=-L+.981,D=B-z0
  const tax=short?9.61:6.158
  const rate=inbound/(17.5-tax),entry=Math.min(rate*1.04,D/tax*1.13)
  const touchdown=D/tax*2.175
  const turnEnd=Z+r2
  const far=short?turnEnd:-A,sign=short?-1:1,total=L-.123-sign*far
  const {turn:turnStart,push,release,taxi:taxiStart,off}=AirTiming
  const takeoff=short?54.158:56.104,curveSpeed=short?0:r*pi/(takeoff-turnStart)
  let x=0,z=Z,y=0,pitch=0,yaw=0,stage='cruise'
  // The last seconds of the glide path include the flare.
  if(t<0){
   stage='approach';z=z0+touchdown*t
   const gap=z0-z
   y=.254*gap*gap/(gap+1.97)
   pitch=.064+.043*smooth(-1.04,0,t)
  }else if(t<tax){
   stage='landing'
   z=z0+D*distance(t/tax,touchdown*tax/D,entry*tax/D)
   pitch=.107*(1-smooth(0,.92,t))
  }else if(t<17.5){
   stage='exit'
   const s=inbound*distance((t-tax)/(17.5-tax),entry/rate,0)
   if(short){
    if(s<pi*r2/2){
     const u=s/r2
     x=r2*(Math.cos(u)-1);z=B+r2*Math.sin(u);yaw=-u
    }else{
     x=-r2-(s-r2*pi/2);yaw=-pi/2
    }
   }else if(s<=first){
    const u=s/r
    x=r*(Math.cos(u)-1);z=A+r*Math.sin(u);yaw=-u
   }else if(s<first+down){
    x=taxi;z=A-(s-first);yaw=-pi
   }else{
    const remain=s-first-down
    if(remain<r2*pi/2){
     const u=remain/r2
     x=taxi+r2*(Math.cos(u)-1);z=turnEnd-r2*Math.sin(u);yaw=u-pi
    }else{
     x=taxi-r2-(remain-r2*pi/2);yaw=-pi/2
    }
   }
  }else if(t<push){
   stage='boarding';x=X;yaw=-pi/2
  }else if(t<release){
   stage='pushback'
   const v=smooth(push,release,t),s=final*(1-v)
   if(s>r2*pi/2){
    x=taxi-r2-(s-r2*pi/2);yaw=-pi/2
   }else{
    const u=s/r2
    x=taxi+r2*(Math.cos(u)-1);z=turnEnd-r2*Math.sin(u);yaw=u-pi
   }
  }else if(t<taxiStart){
   stage='release';x=taxi;z=turnEnd;yaw=-pi
  }else if(!short&&t<takeoff){
   stage='taxi'
   if(t<turnStart){
    // Reach the turning speed *before* entering the semicircle. Integrate
    // the two ramps so the axle has continuous velocity at the tangents.
    const v=t-taxiStart,T=turnStart-taxiStart,accel=1.08,brake=.812
    const peak=(turnEnd+A-brake*curveSpeed*.5)/(T-(accel+brake)*.5)
    const s=v<accel?peak*v*v/(2*accel):peak*(v-accel*.5)
       -.5*(peak-curveSpeed)*Math.max(0,v-T+brake)**2/brake
    x=taxi;z=turnEnd-s;yaw=-pi
   }else{
    const u=(t-turnStart)*curveSpeed/r
    x=-r-r*Math.cos(u);z=-A-r*Math.sin(u);yaw=-pi-u
   }
  }else{
   yaw=short?-pi:0
   const u=Math.max(0,(t-takeoff)/(off-takeoff)),initial=curveSpeed*(off-takeoff)/total
   const pct=u<=1?u*(initial+(1-initial)*u):1+(2-initial)*(u-1)
   z=far+sign*total*pct
   // Rotate over the main bogies, build lift progressively and only then
   // retract the undercarriage. Integrating the climb slope keeps the
   // upward velocity continuous through both ends of the flare.
   const air=Math.max(0,pct-.638)*total,blendDist=Math.max(1.62,total*.225)
   const q=Math.min(1,air/blendDist)
   pitch=.142*smooth(.331,.678,pct)+.049*smooth(.61,.939,pct)-.055*smooth(.94,1.95,pct)
   y=.186*(blendDist*q*q*q*(1-.5*q)+Math.max(0,air-blendDist))
   stage=air>0?'climb':pct>0?'takeoff':'hold'
  }
  const gate=smooth(20.21,AirTiming.open,t)-smooth(38.41,AirTiming.close,t)
  const steps=smooth(17.74,20.18,t)-smooth(39.74,43.081,t)
  return {t,x,y,z,pitch,yaw,stage,gate,steps,gear:1-smooth(.654,2.38,y),visible:t>=-5.6&&t<=off+5}
 }
 function service(a,now){
  let elapsed=-1e5,active=null
  for(const l of a.station.lines){
   const half=l.dwell*.5,dt=Regional.clock(l,a.station,now-half)+half
   if(!active||Math.abs(dt-half)<Math.abs(elapsed-half)){elapsed=dt;active=l}
  }
  if(!active)return {...motion(a,21),gate:0,steps:0,stage:'closed',closed:true}
  return {...motion(a,elapsed),line:active}
 }
 function equipment(a,o,now){
  const {x,y,z,yaw,pitch,t,gate,steps,gear}=o
  const X=a.parkX,Z=a.parkZ
  // Coordinates in motion() describe the rolling point of the main gear.
  // Translate the model origin along its pivot arc while the nose rises.
  const frame=.005,rise=.124*Math.sin(pitch)+.052*(1-Math.cos(pitch))
  const trail=.052*Math.sin(pitch)+.124*(Math.cos(pitch)-1)
  a.plane.visible=o.visible
  a.plane.position.set(x+Math.sin(yaw)*trail,frame+y+rise,z+Math.cos(yaw)*trail)
  a.plane.rotation.order='YXZ'
  a.plane.rotation.set(-pitch,yaw,0)
  a.entrance.visible=gate>.33
  a.wheel.scale.set(1,.01+.99*gear,1)
  a.wheel.position.y=.19*(1-gear)
  a.wheel.visible=gear>.016
  a.shadow.visible=o.visible&&y<1.67&&Math.abs(z)<a.L+.12
  a.shadow.position.set(x+.112*y,.025,z-.081*y);a.shadow.rotation.y=yaw
  a.shadow.scale.setScalar(Math.max(.01,(1-smooth(.26,1.67,y))*(1-smooth(a.L-.66,a.L+.12,Math.abs(z)))))
  a.stairs.position.set(X-.421,.021,Z-1.774+steps*1.57)
  // Couple the drawbar to the nose wheel. Back off clear of the rolling
  // aircraft, then reverse round a quarter circle into the motor pool.
  if(t<43.51){
   const u=smooth(40.31,43.51,t)
   a.tug.position.set(X-.848-.114*Math.sin(pi*u),.005,Z-.78*(1-u))
   a.tug.rotation.y=pi*.5+.57*Math.sin(pi*u)
  }else if(t<48.162){
   a.tug.position.set(x+.848*Math.sin(yaw),.005,z+.848*Math.cos(yaw))
   a.tug.rotation.y=yaw+pi
  }else{
   const lane=a.short?0:-2.15,r=.541,retreat=.843-r,arc=r*pi*.5
   const u=smooth(48.162,53.291,t),s=(retreat+arc+lane-r-X+.848)*(1.45*u-.45*u*u)
   const v=Math.min(pi*.5,Math.max(0,(s-retreat)/r))
   const tx=lane-r*(1-Math.cos(v))-Math.max(0,s-retreat-arc)
   a.tug.position.set(tx,.005,Z+.063-Math.min(s,retreat)-r*Math.sin(v))
   a.tug.rotation.y=v
  }
  const load=smooth(17.67,21.188,t)-smooth(39.17,43.313,t)
  a.cart.position.set(X-.783+.946*load,.005,Z+1.637-.33*load)
  a.cart.rotation.y=.25*load
  a.conveyor(t)
  a.radar.rotation.y=now*.819
  a.sock.rotation.y=.69+.173*Math.sin(now*.719)+.25*Math.sin(now*.27)
  a.transfer(t)
  a.crew(t,now,gate)
 }
 function animate(d,now){
  const a=d.airport
  if(!a.root&&zoom<=44)return
  if(!a.root)Apron.create(d,a)
  const active=zoom>44
  a.root.visible=active
  if(a.connector)a.connector.visible=active
  if(!active)return
  a.detail.visible=zoom>146
  a.now=service(a,now)
  equipment(a,a.now,now)
 }
 return {survey,locate,motion,animate,service}
})()
