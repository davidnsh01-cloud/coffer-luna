// Physical concessions for large civic buildings. The numbered cadastral
// plots, road graph and ownership still belong to the simulation. Vacant
// margins can be planted until they acquire a real building or a new road.
const CivicLand=(()=>{
 const count=80,step=2*Math.PI/count
 function axes(q){
  const c=q._spot||q.v,face=q.facePoint.clone().sub(c).setY(0).normalize()
  return {c,face,yaw:Math.atan2(face.x,face.z)}
 }
 function contains(q,v,margin=0){
  const area=q.publicLand
  if(!area)return false
  const {c,rim,reach,yaw}=area
  const x=v.x-c.x,z=v.z-c.z,sq=x*x+z*z
  if(sq>(reach+margin)**2)return false
  if(!rim){
   const si=Math.sin(yaw),co=Math.cos(yaw)
   return Math.max(Math.abs(x*co-z*si),Math.abs(x*si+z*co))<=area.edge+margin
  }
  return sq<=(Parkland.at(rim,Math.atan2(x,z)-yaw)+margin)**2
 }
 function outline(q){
  if(!q.publicLand)return q.cell
  const {c,yaw,rim,edge}=q.publicLand
  if(!rim)return [0,1,2,3].map(i=>{
   const a=yaw+Math.PI*(i*.5+.25)
   return V(c.x+edge*Math.SQRT2*Math.sin(a),0,c.z+edge*Math.SQRT2*Math.cos(a))
  })
  // Float64Array.map coerces each Vector3 back to a number (NaN).
  // Plot highlighting and road clearance both need actual positions.
  return Array.from(rim,(r,i)=>V(c.x+r*Math.sin(yaw+i*step),0,c.z+r*Math.cos(yaw+i*step)))
 }
 // Clip a polar boundary at the nearest point of a kerb or another
 // reservation. Capsules include the ends of paths and the bevels on bends.
 function clip(radius,dirs,c,a,b,w){
  const x=a.x-c.x,z=a.z-c.z,dx=b.x-a.x,dz=b.z-a.z
  const D=dx*dx+dz*dz,ww=w*w,span=w*Math.sqrt(D),start=x*dz-z*dx,base=x*dx+z*dz
  for(let i=0;i<radius.length;i++){
   const sx=dirs[2*i],sz=dirs[2*i+1]
   let limit=radius[i]
   const det=sx*dz-sz*dx
   if(Math.abs(det)>.000001){
    const t=(start-(det>0?span:-span))/det
    if(t>0&&t<limit){
     const along=t*(sx*dx+sz*dz)-base
     if(along>=0&&along<=D)limit=t
    }
   }
   if(w>0)for(let j=0;j<=(D?1:0);j++){
    const px=x+dx*j,pz=z+dz*j
    const d=sx*px+sz*pz,side=sx*pz-sz*px
    if(d>0&&d<limit+w&&side*side<ww)limit=Math.min(limit,d-Math.sqrt(ww-side*side))
   }
   radius[i]=limit
  }
 }
 function* plan(d,t,connected,fitPlot,usable,roads,streaming){
  const ps=d.ps,holds=d.publicSites=[],spans=[]
  const unit=d.step*.24
  const vacant=(i,p)=>!p.k&&
   !t.sites?.[i]&&!t.wards?.[i]&&!t.zones?.[i]&&!t.fields?.[i]&&p.court==null
  const options=new Map(),nodes=[...connected].map(n=>[n,d.roadCenters.get(n)||n])
  const landings=new Map()
  function contact(q){
   if(landings.has(q))return landings.get(q)
   let threshold=(d.step*1.86)**2,site=null
   if(q.front&&connected.has(q.frontNode))site=q
   else for(const [n,a] of nodes){
    const dist=q.v.distanceToSquared(a)
    if(dist>=threshold)continue
    const joined=q.cell.includes(n)
    if(!joined){
     // A courtyard behind a block needs a real pavement on its own
     // side. A remote bend can have no corner node on that side.
     for(const [m] of d._roadAdj.get(n)){
      const b=d.roadCenters.get(m)||m,axis=b.clone().sub(a),len=axis.length()
      if(len<d.step*.46)continue
      const u=q.v.clone().sub(a).dot(axis)/(len*len)
      if(u<.18||u>.82)continue
      const front=mix(a,b,u),cost=q.v.distanceToSquared(front)
      if(cost>=threshold)continue
      threshold=cost
      site={...q,frontNode:n,frontA:a,frontB:b,front,court:true}
     }
     continue
    }
    threshold=dist
    site={...q,frontNode:n,frontA:a,frontB:a,front:a.clone(),court:false}
   }
   landings.set(q,site)
   return site
  }
  function clearPath(q,i){
   const c=q._spot,a=q.front,run=c.distanceTo(a)
   for(const other of holds)if(other!==q){
    if(segPointDist(c.x,c.z,a.x,a.z,other._spot.x,other._spot.z)>other.publicRadius+.28)continue
    for(let t=0;t<=1;t+=.075)if(contains(other,mix(c,a,t),.19))return false
   }
   if(!q.court)return true
   if(run>d.step*(q.k===29?6.45:2.16))return false
   for(let j=0;j<ps.length;j++){
    if(j===i)continue
    const p=ps[j]
    if(!p.k&&!t.sites?.[j]&&!t.fields?.[j]&&!t.zones?.[j]&&!t.wards?.[j])continue
    const v=p._spot||p.v
    if(segPointDist(c.x,c.z,a.x,a.z,v.x,v.z)<(p.k&&p.k!==2?unit*1.45:1.69)+.218)return false
   }
   for(let s=0;s<run-d.step*.385;s+=.24){
    const v=mix(c,a,s/run)
    if(!d.freeOfRoads(v.x,v.z,.18)||q.k===29&&!shoreClear(d,v.x,v.z,.265))return false
   }
   return true
  }
  function* choices(i,limit){
   const p=ps[i]
   if(p.facePoint)yield {j:i,plot:p}
   const order=[]
   for(let j=0;j<ps.length;j++){
    const q=ps[j]
    if(!vacant(j,q))continue
    const front=contact(q)
    if(!front)continue
    const distance=p.v.distanceTo(q.v)+(front.court?2.1:0)
    order.push([j,distance])
   }
   order.sort((a,b)=>a[1]-b[1])
   for(const [j] of order){
    const q=ps[j]
    if(!options.has(q)){
     const r={...contact(q)}
     if(!r._spot||r._spotSetback<1)fitPlot(r,true)
     options.set(q,r._spotSetback>=1&&usable(r)?r:null)
    }
    const ready=options.get(q)
    if(!ready||!clearPath(ready,i))continue
    yield {j,plot:{...ready,k:p.k}}
    if(--limit<=0)break
   }
  }
  function adopt(i,{j,plot}){
   const old=ps[i]
   if(j!==i){
    ps[j]={...old,k:0,_spot:null,green:null,facePoint:null,_spotSetback:null,movedFrom:old.movedFrom??i}
    plot.gate=plot.frontNode
    plot.movedFrom=plot.movedFrom??j
   }
   ps[i]=plot
   return plot
  }
  Railway.reserve(d,t,choices,adopt)
  // A park has 80 boundary segments. Reject distant runs before
  // testing capsule distances for every potential driveway and plot.
  // Bounds include the reservation itself, plus a rounding allowance.
  function reserve(parts){
   for(let i=0;i<parts.length;i+=10){
    const edges=parts.slice(i,i+10)
    let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
    for(const [a,b,r] of edges){
     x0=Math.min(x0,Math.min(a.x,b.x)-r)
     x1=Math.max(x1,Math.max(a.x,b.x)+r)
     z0=Math.min(z0,Math.min(a.z,b.z)-r)
     z1=Math.max(z1,Math.max(a.z,b.z)+r)
    }
    spans.push({edges,x0:x0-1e-7,x1:x1+1e-7,z0:z0-1e-7,z1:z1+1e-7})
   }
  }
  for(const p of ps)if(p.railStrip)reserve(p.railStrip)
  const pad=ps.flatMap((p,i)=>p.k===29?[i]:[])
  const gardens=ps.flatMap((p,i)=>isPark(p.k)?[i]:[])
  if(pad.length||gardens.length){
   // Reserve front paths as well as the buildings. Reclaimed land is a
   // visual part of a public garden, never a purchased second address.
   const obstacles=[]
   for(const [i,p] of ps.entries()){
    if(!p.k&&!t.sites?.[i]&&!t.fields?.[i]&&!t.zones?.[i]&&!t.wards?.[i])continue
    const c=p._spot||p.v
    obstacles.push([c,c,t.fields?.[i]?2.36:p.k===2||!p.k?d.step*.57:unit*1.43+.135,i])
    if(p.k&&p.front)obstacles.push([c,p.front,p.k===14?.56:.245,i])
   }
   function boundary(q,i,ideal,box){
    const {c,yaw}=axes(q),max=ideal*1.82
    const rim=new Float64Array(count),dirs=new Float64Array(2*count)
    for(let n=0;n<count;n++){
     const a=n*step
     dirs[2*n]=Math.sin(a+yaw);dirs[2*n+1]=Math.cos(a+yaw)
     rim[n]=box?max:ideal*(1.56+.17*Math.cos(2*a+.33*i)+.07*Math.sin(5*a-.57*i))
    }
    function block(a,b,w){
     if(Math.max(a.x,b.x)<c.x-max-w||Math.min(a.x,b.x)>c.x+max+w||
        Math.max(a.z,b.z)<c.z-max-w||Math.min(a.z,b.z)>c.z+max+w)return true
     const dist=segPointDist(a.x,a.z,b.x,b.z,c.x,c.z)
     if(dist<w+1.016*unit)return false
     if(dist<w+max)clip(rim,dirs,c,a,b,w)
     return true
    }
    for(const [a,b,w,j] of obstacles)if(j!==i&&!block(a,b,w))return null
    for(const g of spans){
     if(g.x1<c.x-max||g.x0>c.x+max||g.z1<c.z-max||g.z0>c.z+max)continue
     for(const [a,b,w] of g.edges)if(!block(a,b,w))return null
    }
    const faceX=Math.sin(yaw),faceZ=Math.cos(yaw)
    for(const [a,b,w] of roads(c,max+.65)){
     if(!block(a,b,w+.048))return null
     // Keep a square central plaza free of the kerb even where a
     // rotated garden would otherwise be clipped along its diagonal.
     const dx=b.x-a.x,dz=b.z-a.z,L=dx*dx+dz*dz
     const u=Math.max(0,Math.min(1,((c.x-a.x)*dx+(c.z-a.z)*dz)/(L||1)))
     const x=c.x-a.x-u*dx,z=c.z-a.z-u*dz,len=Math.hypot(x,z)
     if(len<w+unit*(Math.abs(x*faceX+z*faceZ)+Math.abs(x*faceZ-z*faceX))/(len||1)+.006)return null
    }
    for(const {a,b,half} of d.footways?.segments||[])if(!block(a,b,half+d.step*walkRatio+.039))return null
    for(let k=0;k<d.poly.length;k++)if(!block(d.poly[k],d.poly[(k+1)%d.poly.length],.23))return null
    if(d.waterSegments||d.lake){
     for(let n=0;n<count;n++){
      for(let s=.67*unit;s<=rim[n]+.13;s+=.114){
       if(!shoreClear(d,c.x+s*dirs[n*2],c.z+s*dirs[n*2+1],.106)){
        rim[n]=Math.min(rim[n],s-.115);break
       }
      }
      if(rim[n]<1.02*unit)return null
     }
    }
    const area={c,yaw}
    if(box){
     let edge=ideal
     for(let n=0;n<count;n++)edge=Math.min(edge,rim[n]*Math.max(Math.abs(Math.cos(n*step)),Math.abs(Math.sin(n*step)))-.052)
     if(edge<unit)return null
     area.edge=edge;area.reach=Math.SQRT2*edge;area.size=4*edge**2
    }else{
     // Trim isolated slivers and measure area after smoothing. Preserve
     // irregular pockets for a pond and deep borders behind the path.
     for(let k=0;k<4;k++){
      const s=rim.slice()
      for(let n=0;n<count;n++){
       const a=s[(n+count-1)%count],b=s[(n+1)%count]
       rim[n]=Math.min(s[n],Math.min(a,b)+.26,.5*s[n]+.25*(a+b))
      }
     }
     const land=rim.reduce((v,r,k)=>v+.5*r*rim[(k+1)%count]*Math.sin(step),0)
     const target=Math.PI*ideal**2
     if(land>target){
      // Keep the mouth of a narrow entrance wide when trimming the back.
      const trim=Math.sqrt((target-2)/(land-2))
      for(let n=0;n<count;n++)rim[n]=Math.min(rim[n],Math.max(1.14*unit,rim[n]*trim))
     }
     area.rim=rim;area.reach=Math.max(...rim)
     area.size=rim.reduce((v,r,k)=>v+.5*r*rim[(k+1)%count]*Math.sin(step),0)
    }
    return area
   }
   const prior=gardens.map(i=>{
    const p=ps[i],prev=Parkland.layout(d,p)
    p.green=null
    return [i,prev.area*prev.size**2]
   }).sort((a,b)=>b[1]-a[1])
   // A large neighbour can have hundreds of candidate reservations.
   // Keep the exact search order, returning control between candidates.
   for(const [i,legacy] of [...pad.map(i=>[i,0]),...prior]){
    if(streaming)yield
    const p=ps[i],box=p.k===29
    const goal=box?4*(unit*2.62)**2:Math.max(Math.min(8.9,15.1*unit*unit),legacy*(p.k===31?2.47:2.29))
    const ideal=Math.sqrt(goal/(box?4:Math.PI))
    let best=null
    // A legal suburban pad must stay suburban after visual plot exchanges.
    // The simulation checks cadastral centres. Here the same rule is
    // evaluated against the rendered footprints as well.
    const clearance=box?{lots:ps.map(q=>({v:q._spot||q.v})),step:d.step}:null
    const far=box?Math.max(...ps.map(q=>q.v.length())):0
    for(const {j,plot} of choices(i,box?72:25)){
     if(streaming)yield
     const origin=plot._spot||plot.v
     const back=origin.clone().sub(plot.facePoint).setY(0).normalize()
     const distance=p.v.distanceTo(plot.v)
     if(best?.score>.902&&best.area.size>goal*.91&&distance>best.dist+1.6)break
     for(const shift of (box?[0,.223,.475,.713]:[0,.226,.45])){
      const c=origin.clone().addScaledVector(back,shift*d.step)
      if(shift&&(!box&&!insideLot(plot,c)||box&&!insideLot({cell:d.poly},c)||!shoreClear(d,c.x,c.z,unit*1.45)))continue
      const legal=!box||(clearance.lots[i].v=c,E.spaceportAllowed(t,i,clearance,far))
      if(!legal&&j!==i)continue
      if(box&&shift&&!clearPath({...plot,_spot:c},i))continue
      const site=shift?{...plot,_spot:c}:plot
      // The park search runs after the pads. Retain their buffer.
      if(!box&&pad.some(index=>c.distanceTo(ps[index]._spot||ps[index].v)<d.step*1.902))continue
      const area=boundary(site,i,ideal,box)
      if(!area)continue
      if(shift&&!box){
       const right=V(back.z,0,-back.x)
       // Even after a setback, retain all four corners of the buildable
       // square. A future replacement may need that original footprint.
       let fits=true
       for(const x of [-unit,unit])for(const z of [-unit,unit]){
        const v=c.clone().addScaledVector(back,x).addScaledVector(right,z)
        if(!insideLot(plot,v)&&!contains({publicLand:area},v))fits=false
       }
       if(!fits)continue
      }
      const score=Math.min(1,area.size/goal)-(legal?0:1.54)-distance*(box?.004:.0056)-(i===j?0:.046)-shift*.024
      if(!best||score>best.score)best={j,plot:site,area,dist:distance,score}
      if(legal&&area.size>=goal*.985)break
     }
     if(best&&best.score>=.964)break
    }
    // Some road frontages have already gone to other addresses. Look
    // behind a connected outer kerb for an intact launch court instead
    // of dragging it back towards the centre or reducing the rocket.
    if(box&&(!best||best.score<0||best.area.edge<1.82*unit)){
     const seats=[]
     const low=Math.min(far*.88,Math.max(far*.58,d.step*3.8))
     for(const [n,a] of nodes){
      if(a.length()+2*d.step<low)continue
      for(const [m] of d._roadAdj.get(n)){
       if(n.num>=m.num)continue
       const b=d.roadCenters.get(m)||m,len=a.distanceTo(b)
       if(len<.906)continue
       const side=V(a.z-b.z,0,b.x-a.x).normalize()
       for(const sign of [1,-1]){
        const back=side.clone().multiplyScalar(sign)
        const mid=mix(a,b,.5)
        const dist=mid.distanceTo(p.v)
        seats.push({dist,mid,n,a,b,back})
        // On the last block, follow the side of the street that already
        // faces out of town, including oblique connections at a bend.
        if(mid.dot(back)>-d.step*1.5){
         const tangent=V(back.z,0,-back.x)
         for(const turn of [-.81,.81]){
          const out=back.clone().addScaledVector(tangent,turn).normalize()
          if(mid.dot(out)>0)seats.push({dist:dist+1.33,mid,n,a,b,back:out})
         }
        }
       }
      }
     }
     // Terminal streets also allow a radial front path beyond the
     // round end, a common case on coastlines and in narrow valleys.
     for(const [n,a] of nodes){
      if(a.length()+d.step*6.4<low)continue
      for(let k=0;k<20;k++){
       const back=V(Math.sin(k*Math.PI/10),0,Math.cos(k*Math.PI/10))
       if(back.dot(a)<0||[...d._roadAdj.get(n)].some(([m])=>{
        const ray=(d.roadCenters.get(m)||m).clone().sub(a).normalize()
        return ray.dot(back)>.57
       }))continue
       seats.push({dist:a.distanceTo(p.v)+1.9,mid:a,n,a,b:a,back})
      }
     }
     seats.sort((a,b)=>a.dist-b.dist)
     let alt=Infinity
     for(const {dist,mid,n,a,b,back} of seats){
      if(streaming)yield
      if(dist>alt+3*d.step)break
      for(const s of [.91,1.31,1.92,2.55,3.13,3.74,4.36,5.04,5.67,6.38]){
       const c=mid.clone().addScaledVector(back,s*d.step)
       if(c.length()<low||!insideLot({cell:d.poly},c))continue
       clearance.lots[i].v=c
       if(!E.spaceportAllowed(t,i,clearance,far)||!shoreClear(d,c.x,c.z,ideal))continue
       const work={...p,_spot:c,_spotSetback:1,front:mid,facePoint:mid,gate:n,frontNode:n,frontA:a,frontB:b,court:true}
       if(!clearPath(work,i))continue
       const area=boundary(work,i,ideal,true)
       if(!area||area.edge<1.67*unit)continue
       const score=area.size/goal-.135-.002*dist-.027*s
       if(!best||best.score<0||best.area.edge<1.68*unit||score>best.score){
        best={j:i,plot:work,area,dist,score}
        alt=dist
       }
       if(area.edge>unit*1.91)break
      }
     }
    }
    if(!best||best.area.size<legacy)continue
    const land=best.area,site=adopt(i,best)
    site.green=null;site.publicLand=land;site.publicRadius=land.reach
    land.legacy=legacy
    if(box)site.civicScale=land.edge/unit
    holds.push(site)
    const outlinePoints=outline(site)
    reserve(outlinePoints.map((a,k)=>[a,outlinePoints[(k+1)%outlinePoints.length],.084]))
    for(let k=obstacles.length-1;k>=0;k--)if(obstacles[k][3]===i)obstacles.splice(k,1)
    obstacles.push([land.c,land.c,unit,i],[land.c,site.front,.245,i])
   }
  }
  d.onGrounds=(x,z,w=0)=>holds.some(q=>contains(q,{x,z},w))
  d.reservedSite=(a,b,w)=>{
   if(d.onGrounds(a.x,a.z,w)||d.onGrounds(b.x,b.z,w))return true
   const x0=Math.min(a.x,b.x)-w,x1=Math.max(a.x,b.x)+w,z0=Math.min(a.z,b.z)-w,z1=Math.max(a.z,b.z)+w
   for(const g of spans){
    if(g.x1<x0||g.x0>x1||g.z1<z0||g.z0>z1)continue
    for(const [x,y,r] of g.edges)if(segPointDist(a.x,a.z,b.x,b.z,x.x,x.z)<w+r||
     segPointDist(x.x,x.z,y.x,y.z,a.x,a.z)<w+r||segPointDist(x.x,x.z,y.x,y.z,b.x,b.z)<w+r)return true
   }
   return false
  }
 }
 return {plan,contains,outline}
})()
