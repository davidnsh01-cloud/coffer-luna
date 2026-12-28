// Slow, visible trips follow the same painted zebra centres, island edges
// and kerb returns as the street mesh. The cadastral graph remains the
// authority for reachability, site access, bus lines and the economy.
const Footways=(()=>{
 const empty=Object.freeze([])
 const len=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
 const id=(v,key,side)=>v.num+'/'+key+'/'+side
 const point=(a,n,k)=>V(a.x+n.x*k,0,a.z+n.z*k)
 // A tightly folded tip can have almost opposite kerb normals. A
 // quadratic then cuts through the centre of its own end cap. Join
 // the two tangents around the outside of the round carriageway.
 function radial(a,t){
  const [turn,h,k,lead,tail]=a.round
  const f=Math.max(0,Math.min(1,(t-.25)*2)),s=Math.sin(f*turn),c=Math.cos(f*turn)
  const n=V(c*a.n.x-s*a.n.z,0,c*a.n.z+s*a.n.x)
  // A change in road class can expose the wider road's end disc.
  // Keep the radius at the widest point, taper along its tangents.
  const l=Math.max(0,1-4*t),r=Math.max(0,4*t-3),wide=Math.max(h,k)
  const x=a.v.clone().addScaledVector(n,wide-(wide-h)*l*l-(wide-k)*r*r)
  if(l)x.addScaledVector(V(a.n.z,0,-a.n.x),lead*l)
  if(r)x.addScaledVector(V(-a.m.z,0,a.m.x),tail*r)
  return {x,n}
 }
 // Mutate only the local paint anchors and highway control points.
 // Never change an edge key or a vertex in the saved economic graph.
 function unfold(tile,fans,renderNodes,visual,obstacles,smoothTails,smoothHighways){
  const step=tile.step
  // If the start of a highway doubles back along the main street,
  // a short cul-de-sac at that node can be drawn over the main street.
  // Use the actual departure tangent as a tee, preserving the same
  // junction and spur IDs. The gate at the cadastral seam never moves.
  const corners=new Map()
  for(const fan of fans.values())corners.set(visual(fan[0].v),fan)
  // A tiny triangle left after fitting a highway to the town edge
  // sometimes comes straight back to the same hub. It has no outlet
  // and lies inside one road width. Share the apron for all three
  // paint anchors, leaving trips and their link keys intact.
  for(const [hub,fan] of corners)if(fan.length>=3)for(const leg of fan){
   if(leg.exit)continue
   const a=visual(leg.node),arms=corners.get(a)
   if(arms?.length!==2||arms.some(t=>t.exit)||a.distanceTo(hub)>step*.192)continue
   const b=arms.map(t=>visual(t.node)).find(p=>p!==hub),fork=corners.get(b)
   if(fork?.length!==2||b.distanceTo(hub)>step*.192||
     fork.some(t=>t.exit||visual(t.node)!==hub&&visual(t.node)!==a))continue
   if(!fan.some(t=>!t.exit&&visual(t.node)===b))continue
   for(const [node,p] of renderNodes)if(p===a||p===b)renderNodes.set(node,hub)
   for(let i=fan.length-1;i>=0;i--)if(!fan[i].exit&&visual(fan[i].node)===hub)fan.splice(i,1)
   corners.delete(a);corners.delete(b)
   for(const [key,value] of fans)if(value===arms||value===fork)fans.delete(key)
   break
  }
  const clear=(a,b)=>obstacles.every(o=>segPointDist(a.x,a.z,b.x,b.z,o.x,o.z)>step*.422)
  const inside=(p,margin=.192)=>(!tile.lake&&!tile.channel||waterGap(tile,p.x,p.z)>step*.44)&&
    tile.poly.every((a,i)=>{
     const b=tile.poly[(i+1)%tile.poly.length],x=b.z-a.z,z=a.x-b.x
     return (a.x-p.x)*x+(a.z-p.z)*z>step*margin*Math.hypot(x,z)
    })
  function shift(old,p){
   p.num=old.num
   for(const [node,q] of renderNodes)if(q===old)renderNodes.set(node,p)
   corners.set(p,corners.get(old));corners.delete(old)
  }
  for(const item of smoothTails){
   const {tail,j,splitIdx}=item
   const center=tail[0],fan=corners.get(center)
   if(tail.length<4||fan?.length!==3||fan.filter(t=>t.exit).length!==1)continue
   const aim=tail[1].clone().sub(center).normalize()
   const [main,tip]=fan.filter(t=>!t.exit).map(t=>visual(t.node))
    .sort((a,b)=>b.distanceToSquared(center)-a.distanceToSquared(center))
   const axis=main.clone().sub(center).normalize(),pair=corners.get(tip)
   if(pair?.length!==2||pair.some(t=>t.exit)||main.distanceTo(center)<step*1.1||
      tip.distanceTo(center)>step*.42||axis.dot(aim)<.89)continue
   const end=pair.map(t=>visual(t.node)).find(v=>v!==center)
   if(!end||end===main||corners.get(end)?.length!==1||end.distanceTo(center)>step*.68||
     corners.get(end)[0].exit)continue
   const outward=V(axis.z,0,-axis.x),delta=end.clone().sub(center)
   if(delta.dot(outward)<0)outward.negate()
   if(delta.dot(axis)<step*.19||delta.dot(outward)>step*.395)continue
   const u=center.clone().addScaledVector(axis,Math.min(step*.39,Math.max(step*.215,delta.dot(axis)*.61)))
   const v=u.clone().addScaledVector(outward,Math.max(delta.length(),step*.415)),m=mix(u,v,.53)
   const k=tail.findIndex((b,n)=>n>1&&b.distanceTo(u)>step*.119&&b.clone().sub(u).normalize().dot(outward)<-.8)
   if(k<0||k===tail.length-1||!inside(v)||!inside(u)||!clear(u,v)||!clear(u,tail[k]))continue
   shift(center,u);shift(tip,m);shift(end,v)
   tail.splice(0,k,u)
   smoothHighways[j].splice(splitIdx,Infinity,...tail)
  }
  // A short stub between a tee and a long exit is part of the same
  // approach. Remove the lateral step across its pedestrian crossing.
  for(const item of smoothTails){
   const {tail,j,splitIdx}=item
   const p=tail[0],fan=corners.get(p)
   if(tail.length<2||fan?.length!==2||fan.every(a=>a.exit)||p.distanceTo(tail[1])<step*1.4)continue
   const arm=fan.find(t=>!t.exit),v=visual(arm.node)
   const cap=corners.get(v),dist=v.distanceTo(p)
   if(cap?.length!==3||dist>step*.24||!cap.some(t=>t.exit))continue
   const axis=tail[1].clone().sub(v).normalize()
   if(p.clone().sub(v).dot(axis)<dist*.604)continue
   const q=v.clone().addScaledVector(axis,step*.29)
   if(!inside(q)||!clear(v,q)||!clear(q,tail[1]))continue
   shift(p,q);tail[0]=smoothHighways[j][splitIdx]=q
  }
  // Two short side streets along the same border can lead into the
  // same horseshoe bend. Reserve one shared footway between its arms.
  for(const pair of fans.values()){
   const c=visual(pair[0].v)
   if(pair.length!==2||pair.some(a=>a.exit))continue
   for(let i=0;i<2;i++){
    const b=visual(pair[i].node),d=visual(pair[1-i].node)
    if(c.distanceTo(b)>step*.442||c.distanceTo(d)<step*.53||b===d)continue
    const joint=corners.get(b)
    if(joint?.length!==3||joint.some(t=>t.exit))continue
    const dir=d.clone().sub(c).normalize()
    const normal=V(-dir.z,0,dir.x)
    if(normal.dot(b.clone().sub(c))<0)normal.negate()
    for(const arm of joint){
     const a=visual(arm.node),left=corners.get(a)
     if(a===c||a===d||left?.length!==2||left.some(t=>t.exit))continue
     if(a.clone().sub(b).normalize().dot(dir)<.89||a.distanceTo(b)<step*.54)continue
     const target=roadHalf(step,arm.lv)+roadHalf(step,pair[1-i].lv)+step*.104
     const gap=p=>p.clone().sub(c).dot(normal)
     const da=target-gap(a),db=target-gap(b)
     if(Math.max(da,db)<.03||da>step*.197||db>step*.158||da<-.29||db<-.29)continue
     const u=a.clone().addScaledVector(normal,Math.max(0,da)),v=b.clone().addScaledVector(normal,Math.max(0,db))
     const next=left.map(t=>visual(t.node)).find(q=>q!==b)
     if(!next||!inside(u)||!inside(v)||next.distanceTo(u)<step*.316)continue
     // The layout pass may already have given up an occupied frontage
     // along the folded path. Keep all previously clear ones available.
     const lost=obstacles.some(o=>{
      const near=(p,q)=>segPointDist(p.x,p.z,q.x,q.z,o.x,o.z)<step*.443
      return (near(u,v)||near(u,next)||near(v,c))&&!(near(a,b)||near(a,next)||near(b,c))
     })
     if(lost)continue
     shift(a,u);shift(b,v)
     break
    }
   }
  }
  joinIslands()
  alignGateTees()
  spaceFrontages()
  clearCornerLanes()
  fitUrbanHighways()
  trimCulDeSacs()
  alignShortSegments()

  function joinIslands(){
   // A tiny block between two consecutive junctions can be narrower
   // than one footpath. Share the centre for its four kerbs. Neither
   // neighbour loses its tangent and lot and edge keys stay intact.
   for(const [a,arms] of corners){
    if(arms.length!==3)continue
    for(const stem of arms){
     if(stem.exit)continue
     const u=visual(stem.node),pair=corners.get(u)
     if(pair?.length!==2||pair.some(t=>t.exit)||u.distanceTo(a)>step*.51)continue
     const v=pair.map(t=>visual(t.node)).find(p=>p!==a),end=corners.get(v)
     if(end?.length!==2||end.some(t=>t.exit)||u.distanceTo(v)>step*.27)continue
     const b=end.map(t=>visual(t.node)).find(p=>p!==u),other=corners.get(b)
     if(!b||other?.length!==3||other.some(t=>t.exit)||!arms.some(t=>!t.exit&&visual(t.node)===b))continue
     const block=[a,u,v,b],outer=fan=>fan.find(t=>t.exit||!block.includes(visual(t.node)))
     const start=outer(arms),ext=outer(other)
     if(!start||!ext||a.distanceTo(b)>step*.62||b.distanceTo(v)>step*.49)continue
     const item=start.exit,lead=item?item.tail[1]:visual(start.node)
     if(!lead||!item&&a.distanceTo(b)>step*.32)continue
     if(item&&segPointDist(a.x,a.z,lead.x,lead.z,u.x,u.z)>step*.246)continue
     const next=visual(ext.node),point=mix(mix(a,b,.5),mix(u,v,.5),.55)
     if(!inside(point)||next.distanceTo(point)<step*.398||!clear(point,next))continue
     if(item?item.tail.at(-1).distanceTo(point)<step*.34:lead.distanceTo(point)<step*.32||!clear(point,lead))continue
     point.num=a.num
     for(const [node,p] of renderNodes)if(block.includes(p))renderNodes.set(node,point)
     for(const [key,value] of fans)if(value===pair||value===end||value===other)fans.delete(key)
     for(const p of block)corners.delete(p)
     arms.splice(0,arms.length,ext,start)
     corners.set(point,arms)
     if(item)item.tail[0]=smoothHighways[item.j][item.splitIdx]=point
     break
    }
   }
  }

  function alignGateTees(){
   // A border exit can turn back over the last short length of the
   // incoming street. Give the border tangent a full tee instead.
   for(const item of smoothTails){
    const {tail,j,splitIdx,approach}=item
    const p=tail[0],gate=tail.at(-1),arms=corners.get(p)
    if(arms?.length!==3||!approach||!arms.some(t=>t.exit===item)||tail.length<2)continue
    if(p.distanceTo(gate)>step*.765)continue
    const toward=tail[1].clone().sub(p).normalize()
    for(const stem of arms){
     if(stem.exit)continue
     const u=visual(stem.node),pair=corners.get(u)
     if(pair?.length!==2||pair.some(t=>t.exit)||u.distanceTo(p)>step*.61)continue
     const along=u.clone().sub(p)
     if(along.normalize().dot(toward)<.781||u.distanceTo(gate)>step*.56)continue
     const other=arms.find(t=>t!==stem&&!t.exit)
     if(!other)continue
     const v=visual(other.node),next=pair.map(t=>visual(t.node)).find(q=>q!==p)
     if(!next||v===next)continue
     const dist=Math.min(step*.425,Math.max(step*.301,u.clone().sub(gate).dot(approach)))
     const point=gate.clone().addScaledVector(approach,dist)
     if(segPointDist(p.x,p.z,tail[1].x,tail[1].z,u.x,u.z)>step*.218&&u.distanceTo(p)>step*.329)continue
     const axis=next.clone().sub(point).normalize(),right=v.clone().sub(point).normalize()
     if(axis.dot(approach)<.77||Math.abs(right.dot(approach))>.92||axis.dot(right)>.668||
        point.distanceTo(next)<step*.394||point.distanceTo(v)<step*.32||!inside(point)||
        !clear(point,v)||!clear(point,next))continue
     const half=mix(point,next,.51)
     shift(p,point);shift(u,half)
     tail.splice(0,Infinity,point,gate)
     smoothHighways[j].splice(splitIdx,Infinity,...tail)
     break
    }
   }
   // If the opposite side of the tee ends almost immediately, the
   // short stub can sit within the bend of the main street itself.
   for(const item of smoothTails){
    const {tail,j,splitIdx,approach}=item
    const p=tail[0],gate=tail.at(-1),arms=corners.get(p)
    if(arms?.length!==3||!approach||arms.filter(t=>t.exit).length!==1||tail.length<2)continue
    const [pocket,major]=arms.filter(t=>!t.exit).sort((a,b)=>p.distanceTo(visual(a.node))-p.distanceTo(visual(b.node)))
    const u=visual(pocket.node),long=visual(major.node),pair=corners.get(u)
    if(p.distanceTo(u)>step*.196||pair?.length!==2||pair.some(t=>t.exit)||p.distanceTo(long)<step*1.19)continue
    const v=pair.map(t=>visual(t.node)).find(q=>q!==p)
    if(!v||corners.get(v)?.length!==1||p.distanceTo(v)>step*.266||p.distanceTo(gate)>step*.726)continue
    const toward=tail[1].clone().sub(p).normalize(),front=long.clone().sub(p).normalize()
    if(front.dot(toward)<.9)continue
    const q=gate.clone().addScaledVector(approach,step*.35)
    if(!inside(q)||!clear(q,long)||!clear(q,v)||!clear(q,gate)||q.distanceTo(v)<step*.483)continue
    shift(p,q);shift(u,mix(q,v,.57))
    tail.splice(0,Infinity,q,gate)
    smoothHighways[j].splice(splitIdx,Infinity,...tail)
   }
  }

  function spaceFrontages(){
   // Keep a short frontage alongside a highway from folding back into
   // its traffic lanes. Start at the shared hub, open the fork and move
   // only the two inner anchors. The road on the seam never changes.
   for(const [p,fan] of corners){
    if(fan.length!==3)continue
    for(const stem of fan){
     if(stem.exit)continue
     const u=visual(stem.node),bend=corners.get(u)
     if(!bend||bend.length!==2||bend.some(t=>t.exit))continue
     const edge=bend.find(t=>visual(t.node)!==p)
     if(!edge)continue
     const v=visual(edge.node),end=corners.get(v)
     if(!end||end.some(t=>t.exit)||end.length>2||p.distanceTo(v)>step*1.48)continue
     const extra=end.map(t=>visual(t.node)).find(x=>x!==u)
     if(extra===p)continue
     adjacent:for(const main of fan){
      if(main===stem)continue
      const q=main.exit?main.exit.tail[1]:visual(main.node)
      if(!q||q===u||q===v||q===extra||!main.exit&&(extra||!corners.get(q)?.some(t=>t.exit)))continue
      if(q.distanceTo(p)<step*.46)continue
      const h=roadHalf(step,main.lv)+roadHalf(step,edge.lv)
      const closerTip=segPointDist(u.x,u.z,v.x,v.z,q.x,q.z)
      if(Math.min(closerTip,segPointDist(p.x,p.z,q.x,q.z,v.x,v.z))>h+.001)continue
      const axis=q.clone().sub(p).normalize(),normal=V(-axis.z,0,axis.x)
      const gap=x=>normal.dot(x.clone().sub(p))
      if(gap(u)<0)normal.negate()
      if(gap(v)<0||gap(u)<.26||u.distanceTo(p)>step*.98)continue
      const target=h+step*(extra ? .17 : .187)
      const du=Math.max(extra ? .09 : .082,target-gap(u),.28*u.distanceTo(p)-gap(u)),dv=target-gap(v)
      if(du>step*.313||dv>step*.322)continue
      const moves=extra?[[du,dv],[du*.45,dv*.82]]:[[du,dv]]
      if(!extra)for(let k=1;k<=8;k++){
       const shorter=-step*.077*k
       moves.push([du,dv,0,shorter],[du*.745,Math.max(dv,step*.283),step*.142,shorter])
      }
      for(const [first,second,along=0,last=0] of moves){
       const a=u.clone().addScaledVector(normal,first).addScaledVector(axis,along),b=v.clone().addScaledVector(normal,second).addScaledVector(axis,last)
       if(!inside(a)||!inside(b)||a.distanceTo(b)<step*.204||segPointDist(a.x,a.z,b.x,b.z,q.x,q.z)<h+step*.128||extra&&extra.distanceTo(b)<step*.28)continue
       const closer=obstacles.some(o=>{
        const dist=(x,y)=>segPointDist(x.x,x.z,y.x,y.z,o.x,o.z)
        const span=(x,y)=>Math.min(dist(p,x),dist(x,y),extra?dist(y,extra):Infinity)
        return span(a,b)<Math.min(span(u,v),step*.439)-.071
       })
       if(closer)continue
       shift(u,a);shift(v,b)
       break adjacent
      }
     }
    }
   }
  }

  function clearCornerLanes(){
   // Very short bends before a tee can eat into a second lane. Give
   // them the tangent of the approaching avenue, leaving the tee fixed.
   for(const {tail} of smoothTails){
    const p=tail[0],fan=corners.get(p)
    if(fan?.length!==3||tail.length<2||fan.filter(a=>a.exit).length!==1)continue
    const direction=tail[1].clone().sub(p).normalize()
    for(const a of fan){
     if(a.exit)continue
     const u=visual(a.node),bend=corners.get(u)
     if(bend?.length!==2||bend.some(t=>t.exit)||u.distanceTo(p)>step*.304)continue
     const next=bend.map(t=>visual(t.node)).find(v=>v!==p),axis=next?.clone().sub(p)
     if(!axis||axis.length()<step*.47)continue
     const along=axis.clone().normalize(),before=u.clone().sub(p).normalize()
     if(before.dot(direction)<.455||along.dot(direction)>Math.min(.62,before.dot(direction)-.15))continue
     const other=visual(fan.find(t=>!t.exit&&t!==a).node)
     if(other.clone().sub(p).normalize().dot(along)>.77)continue
     const point=p.clone().addScaledVector(along,Math.min(step*.456,axis.length()*.78))
     for(const w of [1,.72,.48,.27]){
      const z=u.clone().lerp(point,w)
      const open=(v,o)=>Math.min(segPointDist(p.x,p.z,v.x,v.z,o.x,o.z),segPointDist(v.x,v.z,next.x,next.z,o.x,o.z))
      if(!inside(z)||obstacles.some(o=>open(z,o)<Math.min(open(u,o),step*.337)-.012))continue
      shift(u,z)
      break
     }
    }
   }
   // A driveway cul-de-sac can double back to a neighbouring bend at
   // the same junction. End it before the other corner's swept strip.
   for(const [p,fan] of corners)if(fan.length>2)for(const arm of fan){
    if(arm.exit)continue
    const u=visual(arm.node),pair=corners.get(u)
    if(pair?.length!==2||pair.some(t=>t.exit))continue
    const tip=pair.find(t=>visual(t.node)!==p)
    if(!tip)continue
    const end=visual(tip.node)
    if(corners.get(end)?.length!==1||u.distanceTo(end)<step*.74)continue
    for(const other of fan){
     if(other===arm||other.exit)continue
     const v=visual(other.node)
     if(v===end||corners.get(v)?.length!==2)continue
     const width=roadHalf(step,tip.lv)+roadHalf(step,other.lv)
     if(segPointDist(u.x,u.z,end.x,end.z,v.x,v.z)>width-.028)continue
     const along=v.clone().sub(u),dir=end.clone().sub(u).normalize()
     const length=along.dot(dir)-width-step*.141
     if(length<step*.395||length>step*.952||length/u.distanceTo(end)<.342)continue
     const next=u.clone().addScaledVector(dir,length)
     if(!inside(next)||p.distanceTo(next)<step*.538)continue
     shift(end,next)
     break
    }
   }
  }

  function fitUrbanHighways(){
   // A blind drive beside a gate can land on the highway itself. If
   // the two paved areas overlap all the way to the line, use the gate
   // instead of laying a cul-de-sac and a second median on top of it.
   for(const {tail} of smoothTails){
    const u=tail[0],arms=corners.get(u)
    if(arms?.length!==3||tail.length<2)continue
    for(const stem of arms){
     if(stem.exit)continue
     const p=visual(stem.node),fan=corners.get(p)
     if(fan?.length!==3||fan.some(t=>t.exit)||p.distanceTo(u)>step*.425)continue
     for(const branch of fan){
      const v=visual(branch.node),end=corners.get(v)
      if(end?.length!==1||end[0].exit||v.distanceTo(p)<step*.845)continue
      if(v.clone().sub(p).normalize().dot(u.clone().sub(p).normalize())<.946||
         segPointDist(u.x,u.z,tail[1].x,tail[1].z,v.x,v.z)>step*.161)continue
      for(const [a,q] of renderNodes)if(q===v)renderNodes.set(a,u)
      fan.splice(fan.indexOf(branch),1)
      for(const [k,e] of fans)if(e===end)fans.delete(k)
      corners.delete(v)
      break
     }
    }
   }
   // A hairpin approaching a border can fold back over an earlier urban
   // bend. Keep the tangent at both ends and round off the long detour
   // outside the block, leaving space for both pairs of pavements.
   for(const {tail,j,splitIdx,approach} of smoothTails){
    if(tail.length<8)continue
    const p=tail[0],gate=tail.at(-1),fan=corners.get(p)
    if(fan?.length!==3||p.distanceTo(gate)<step*1.19)continue
    const len=tail.slice(1).reduce((l,x,i)=>l+x.distanceTo(tail[i]),0)
    if(len<1.64*p.distanceTo(gate))continue
    const crowd=fan.filter(a=>!a.exit).map(a=>visual(a.node)).find(v=>
     corners.get(v)?.length===2&&tail.slice(2).some((q,i)=>segPointDist(q.x,q.z,tail[i+1].x,tail[i+1].z,v.x,v.z)<step*.174))
    if(!crowd)continue
    const away=tail[1].clone().sub(p).normalize()
    const slope=approach||tail.at(-2).clone().sub(gate).normalize()
    const normal=V(slope.z,0,-slope.x)
    if(normal.dot(away)<0)normal.negate()
    const lead=gate.clone().addScaledVector(slope,step*.196)
    const flank=lead.clone().addScaledVector(normal,step*.883)
    const base=p.clone().addScaledVector(away,step*.497)
    if(!inside(base)||!inside(flank,.17)||!clear(base,flank)||!clear(flank,lead))continue
    const path=filletPolyline([p,base,flank,lead,gate],step*.511,7)
    if(path.slice(1).some((q,i)=>segPointDist(q.x,q.z,path[i].x,path[i].z,crowd.x,crowd.z)<step*.273))continue
    tail.splice(0,Infinity,p,...path.slice(1,-1),gate)
    smoothHighways[j].splice(splitIdx,Infinity,...tail)
   }
  }

  function trimCulDeSacs(){
   // On a straight external road, leave a full strip between the end
   // of an unrelated service street and the moving lanes. Only pull
   // back an unconnected tip if there is still room for its approach.
   for(const [p,fan] of corners)if(fan.length===1&&!fan[0].exit){
    const u=visual(fan[0].node)
    const length=u.distanceTo(p)
    if(length<step*.44)continue
    const h=roadHalf(step,fan[0].lv)+roadHalf(step,2)
    for(const {tail} of smoothTails){
     if(tail[0]===u)continue
     const gap=v=>tail.some((q,i)=>i&&segPointDist(q.x,q.z,tail[i-1].x,tail[i-1].z,v.x,v.z)<h)
     if(!gap(p))continue
     const direction=u.clone().sub(p).normalize()
     // A short parallel spur may hit the highway even with its end
     // drawn all the way back. Swing it about its own junction and
     // share a strip of paving without merging unrelated traffic.
     if(length<step*.741){
      const a=tail[0],b=tail[1]
      if(!b||b.distanceTo(a)<step*1.4||a.distanceTo(u)>step*.8)continue
      const axis=b.clone().sub(a).normalize()
      if(direction.dot(axis)>-.9)continue
      const out=V(axis.z,0,-axis.x)
      if(out.dot(u.clone().sub(a))<0)out.negate()
      const clearance=out.dot(u.clone().sub(a))
      if(clearance<h+step*.095)continue
      const offset=Math.min(clearance,h+step*.15)-out.dot(p.clone().sub(a))
      if(offset<=0||offset>step*.23)continue
      const next=p.clone().addScaledVector(out,offset)
      if(!inside(next)||obstacles.some(o=>segPointDist(u.x,u.z,next.x,next.z,o.x,o.z)<step*.326))continue
      shift(p,next)
      break
     }
     for(let i=1;i<=10;i++){
      const t=p.clone().addScaledVector(direction,step*.072*i)
      if(t.distanceTo(u)<step*.39||!inside(t))break
      if(tail.some((q,k)=>k&&segPointDist(q.x,q.z,tail[k-1].x,tail[k-1].z,t.x,t.z)<h+step*.16))continue
      shift(p,t)
      break
     }
     break
    }
   }
  }

  function alignShortSegments(){
   // At the head of a short service drive, two close fit anchors can
   // split a single angle into two overlapping returns. Back the first
   // anchor up its own street, leaving the driveway and throat in place.
   for(const pair of fans.values()){
    if(pair.length!==2||pair.some(t=>t.exit))continue
    const p=visual(pair[0].v)
    for(const a of pair){
     const v=visual(a.node)
     if(p.distanceTo(v)>step*.195)continue
     const u=visual(pair[0]===a?pair[1].node:pair[0].node),bend=corners.get(v)
     if(bend?.length!==2)continue
     if(bend.some(t=>t.exit)){
      const arm=bend.find(t=>t.exit)
      if(bend.some(t=>!t.exit)&&p.distanceTo(v)<step*.112&&p.distanceTo(u)>step*.208&&
         u.clone().sub(p).normalize().dot(p.clone().sub(v).normalize())>.82){
       const line=arm.exit.tail
       // Include the kerb flare, which extends past the nominal
       // lane width for the first chord after the turn.
       if(line.length>=3&&p.distanceTo(line[2])<roadHalf(step,a.lv)+roadHalf(step,2)+.044){
        const point=mix(p,u,.32)
        if(inside(point)&&clear(point,v))shift(p,point)
        else{
         // In a built-up block a frontage may already be closer
         // than a new street's setback. Slide the seam back along
         // its own street without decreasing any clearance.
         const h=roadHalf(step,a.lv)+roadHalf(step,2)
         for(const f of [.112,.076,.048,.032,.021]){
          const q=mix(p,u,f)
          if(q.distanceTo(line[2])<h+.015||!inside(q))continue
          const gap=(a,b,o)=>segPointDist(a.x,a.z,b.x,b.z,o.x,o.z)
          if(obstacles.some(o=>gap(q,v,o)<Math.min(step*.422,gap(p,v,o),gap(u,p,o))-.002))continue
          shift(p,q)
          break
         }
        }
        break
       }
      }
      continue
     }
     if(p.distanceTo(u)<step*.657)continue
     const w=bend.map(t=>visual(t.node)).find(q=>q!==p),end=corners.get(w)
     if(!w||!end||w.distanceTo(v)>step*.199)continue
     const branch=end.filter(t=>!t.exit&&visual(t.node)!==v)
     if(branch.length!==1)continue
     const q=visual(branch[0].node)
     if(!q||q===p)continue
     const h=roadHalf(step,a.lv)+roadHalf(step,end[0].lv)
     if(segPointDist(w.x,w.z,q.x,q.z,p.x,p.z)>h-.01)continue
     let point
     if(!end.some(t=>t.exit)){
      point=p.clone().lerp(u,Math.min(.351,.357/p.distanceTo(u)))
     }else{
      const normal=V(q.z-w.z,0,w.x-q.x).normalize()
      if(normal.dot(v.clone().sub(w))<0)normal.negate()
      point=p.clone().addScaledVector(normal,h+step*.378-Math.abs(p.clone().sub(w).dot(normal)))
     }
     if(!point||point.distanceTo(v)<step*.096||!inside(point)||!clear(point,v))continue
     const free=(x,y,o)=>segPointDist(x.x,x.z,y.x,y.z,o.x,o.z)
     if(obstacles.some(o=>free(point,u,o)<Math.min(free(p,u,o),step*.434)-.013))continue
     if(end.some(t=>t.exit))shift(v,mix(w,point,.566))
     shift(p,point)
     break
    }
   }
  }
  // Two unconnected bends (or a dead end and a bend) may face
  // away from one another with no space for the common sidewalk.
  // Ease those corners towards their own streets. Never move a gate.
  const cell=step*.38,close=new Map()
  for(const fan of fans.values()){
   if(!fan.length||fan.length>2)continue
   let p=visual(fan[0].v)
   const x=Math.floor(p.x/cell),z=Math.floor(p.z/cell)
   const width=roadHalf(step,Math.max(...fan.map(a=>a.lv)))
   const here={fan,width,p,pinned:fan.some(a=>a.exit)}
   for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
    for(const other of close.get(i*65536+j)||[]){
     const q=other.p,dist=p.distanceTo(q),approach=here.pinned||other.pinned
     const need=width+other.width+step*(approach?.122:.079)-dist
     if(need<=0||dist<step*.091)continue
     const away=p.clone().sub(q).normalize()
     function move(item,sign,fraction){
      const {p,fan,pinned}=item
      // If the carriageways already overlap, a stationary neighbour
      // needs no freedom to move. Its tangents can otherwise veto a
      // safe retreat by the other bend, especially at a tile boundary.
      if(!fraction&&dist<width+other.width-.012)return p
      const point=p.clone().addScaledVector(away,sign*fraction*need)
      if(point.distanceTo(p)>step*.205||pinned&&fan.length!==2)return
      for(const a of fan){
       const b=a.exit?a.node:visual(a.node),v=b.clone().sub(p),len=v.length()
       // On the city end of a long exit, the bend may slide, but
       // its opposite end and the tangent at the border stay fixed.
       if(b===(sign>0?q:here.p)||sign*v.dot(away)<(approach?-.256:-.086)*len)return
       if(approach?b.distanceTo(point)<step*.22:len<fraction*need+step*.29)return
       if(!fraction)continue
       if(obstacles.some(o=>segPointDist(point.x,point.z,b.x,b.z,o.x,o.z)<Math.min(step*.326,
         segPointDist(p.x,p.z,b.x,b.z,o.x,o.z))-.002))return
      }
      if(!fraction)return p
      if((tile.lake||tile.channel)&&waterGap(tile,point.x,point.z)<step*.46)return
      for(let k=0;k<tile.poly.length;k++){
       const a=tile.poly[k],b=tile.poly[(k+1)%tile.poly.length],dx=b.z-a.z,dz=a.x-b.x
       if(((a.x-point.x)*dx+(a.z-point.z)*dz)<(item.width+step*walkRatio)*Math.hypot(dx,dz))return
      }
      point.num=p.num
      return point
     }
     for(const share of (approach?[.5,.33,.67,1,0]:[.5,1,0])){
      const a=move(here,1,share)
      if(!a)continue
      const b=move(other,-1,1-share)
      if(!b)continue
      // The approach is refitted in easeCorners, including the
      // highway used by world traffic and the painted kerbs.
      for(const [key,loc] of renderNodes)if(loc===p||loc===q)renderNodes.set(key,loc===p?a:b)
      if(approach)for(const item of [here,other])for(const branch of item.fan)if(branch.exit){
       const {tail,j,splitIdx}=branch.exit
       tail[0]=smoothHighways[j][splitIdx]=item===here?a:b
      }
      here.p=p=a;other.p=b
      break
     }
    }
   }
   const key=x*65536+z
   if(!close.has(key))close.set(key,[])
   close.get(key).push(here)
  }
 }
 // No graph is allocated for a town until a resident actually goes outside.
 function network(layout){
  const {step,controls,source,lots}=layout
  const ends=new Map(),fronts=new Map(),entries=new Map(),caps=new Map()
  const halfWalk=step*walkRatio*.5
  let count=0
  function node(p){
   return {p,index:count++,edges:[]}
  }
  function join(a,b,via=empty,mark=null){
   if(!a||!b||a===b)return
   let cost=0,prev=a.p
   for(const q of via){cost+=len(prev,q);prev=q}
   cost+=len(prev,b.p)+(mark ? .29 : 0)
   a.edges.push({to:b,cost,via,mark})
   b.edges.push({to:a,cost,via:via.length?via.slice().reverse():empty,mark})
  }
  for(const segment of source.segments){
   const {a,b,key,dir,half,cuts,marks}=segment
   const n=V(dir.z,0,-dir.x),distance=len(a,b),sides=[]
   for(let j=0;j<2;j++){
    const side=j?1:-1
    const low=cuts[2*j],high=distance-cuts[2*j+1]
    if(high<low-.003)continue
    const origin=point(a,n,side*(half+halfWalk)),rows=[]
    const add=t=>{
     for(const row of rows)if(Math.abs(t-row.t)<.007)return row.q
     const v=point(origin,dir,t)
     if(segment.taper){
      const [lead,tail,drop]=segment.taper
      const f=lead>low&&t<lead?(lead-t)/(lead-low):
       tail>distance-high&&distance-t<tail?(t-distance+tail)/(high-distance+tail):0
      if(f>0){v.x-=n.x*side*drop*f;v.z-=n.z*side*drop*f}
     }
     const q=node(v);rows.push({t,q});return q
    }
    ends.set(id(a,key,side),add(low))
    ends.set(id(b,key,-side),add(high))
    if(segment.taper)for(const t of [segment.taper[0],distance-segment.taper[1]])if(t>low+.007&&t<high-.007)add(t)
    sides[j]={low,high,rows,add,origin}
   }
   if(!sides[0]||!sides[1]){
    // A pinched corner can eliminate one sidewalk without severing
    // the continuous kerb on the far side of the bend.
    for(const side of sides)if(side)join(side.rows[0].q,side.rows.at(-1).q)
    continue
   }
   fronts.set(E.link(a.num,b.num),{sides,dir,n,a})
   for(const [t,v] of marks){
    if(sides.some(r=>t<r.low-.001||t>r.high+.001))continue
    const ctl=controls.get(v),head=ctl?.heads.find(h=>h.key===key)
    join(sides[0].add(t),sides[1].add(t),empty,{ctl,head,half,key,mid:point(a,dir,t),dir})
   }
   // The rounded end cap is a walk round the asphalt, never a short
   // diagonal from a dead-end gate into the other lane.
   for(let i=0;i<2;i++){
    if(!segment.cap[i])continue
    const v=i?b:a,via=[]
    for(let k=1;k<12;k++){
     const theta=pi*k/12,r=half+halfWalk
     via.push(point(point(v,n,-Math.cos(theta)*r),dir,(i?1:-1)*Math.sin(theta)*r))
    }
    // A village lane can end in the middle of a plot frontage.
    // Continue right around the nose. Enter from the radial
    // footpath, without walking back through the lane to its axis.
    const front=node(via[5])
    caps.set(v,front)
    join(ends.get(id(v,key,i?1:-1)),front,via.slice(0,5))
    join(front,ends.get(id(v,key,i?-1:1)),via.slice(6))
   }
  }
  const corners=new Map()
  for(const lot of lots)if(lot.k&&lot.frontA&&lot.frontA===lot.frontB)
   corners.set(lot.frontA,[])
  for(const arc of source.arcs){
   const {v,keyA,keyB,p,q,n,m,tip,steps}=arc
   const a=ends.get(id(v,keyA,-1)),b=ends.get(id(v,keyB,1))
   const bay=corners.get(v)
   if(!(a&&b)&&!(bay&&(a||b)))continue
   const via=[]
   for(let k=1;k<steps;k++){
    const u=k/steps
    if(arc.round){
     const {x,n}=radial(arc,u)
     via.push(point(x,n,halfWalk))
    }else via.push(point(mix(mix(p,tip,u),mix(tip,q,u),u),mix(n,m,u).normalize(),halfWalk))
   }
   if(bay&&via.length){
    // A diagonal access path can land on a bend between the last
    // municipal segment and a rural road, without crossing either.
    const k=via.length>>1,entry=node(via[k])
    bay.push(entry)
    join(a,entry,via.slice(0,k))
    join(entry,b,via.slice(k+1))
   }else join(a,b,via)
  }
  // Insert each public entrance at its own frontage. At the back of a
  // lot a farm or courtyard may only touch a corner of the road graph.
  // Project those paths onto the nearest accessible *side*, within a
  // block of the real door. Never jump to a pavement across a traffic lane.
  const endsOfStreet=Array.from(fronts.values())
  for(const p of lots){
   if(!p.k)continue
   const primary=p.front&&p.frontA&&p.frontB&&fronts.get(E.link(p.frontA.num,p.frontB.num))
   const gate=districtGate(layout,p),v=p._spot||p.v
   const out=gate?point(gate.point,gate.dir,gate.run):v
   if(!primary&&p.frontA&&p.frontA===p.frontB){
    const v=p.frontA,candidates=caps.has(v)?[caps.get(v)]:corners.get(v)||empty
    let best=Infinity,closest
    for(const q of candidates){
     const side=q.p.clone().sub(v)
     const r=len(out,q.p)
     if(r>=best||side.dot(out.clone().sub(q.p))<-.01||!inSight(out,q.p))continue
     best=r;closest=q
    }
    if(closest){entries.set(p,closest);continue}
   }
   const list=[]
   function offer(side,main=false){
    const {sides,n,dir,a}=side
    const r=out.clone().sub(a),normal=v.clone().sub(a).dot(n)
    const row=sides[normal>0?1:0]
    // Meet an oblique courtyard path where it hits the pavement, not at
    // the closest point to the door on the other end of the property.
    let along=r.dot(dir)
    if(main&&p.court){
     const line=p.front.clone().sub(out),den=line.dot(n)
     if(Math.abs(den)>1e-5){
      const t=row.origin.clone().sub(out).dot(n)/den
      if(t>0&&t<1)along+=t*line.dot(dir)
     }
    }
    const at=Math.min(row.high,Math.max(row.low,along))
    const end=point(row.origin,dir,at),dist=len(end,out)
    if(main){
     // A real exit can cut through the long side of a farmland
     // parcel. End the access path at the FIRST kerb it meets,
     // then let the graph walk to the painted crossing.
     const hit=obstruction(out,end)
     if(hit){
      if(hit.row&&inSight(out,hit.point))list.push(hit)
      return
     }
    }else{
     if(dist>step*1.18||Math.sign(normal)*r.dot(n)<.12)return
     if(gate&&end.clone().sub(out).dot(gate.dir)<-.018)return
     if(!inSight(out,end))return
    }
    list.push({row,at,score:dist+(main?-step*.75:0)})
   }
   if(primary)offer(primary,true)
   if(!list.length)for(const side of endsOfStreet)offer(side)
   if(!list.length)continue
   const chosen=list.sort((a,b)=>a.score-b.score)[0]
   entries.set(p,chosen.row.add(chosen.at))
  }
  function inSight(a,b){return !obstruction(a,b,true)}
  function obstruction(a,b,any=false){
   let hit
   for(const edge of source.segments){
    const p=edge.a,d=edge.dir
    const s=(a.x-p.x)*d.z-(a.z-p.z)*d.x,e=(b.x-p.x)*d.z-(b.z-p.z)*d.x
    if(s*e>0||Math.abs(s-e)<.0001)continue
    const dx=blend(a.x,b.x,s/(s-e))-p.x,dz=blend(a.z,b.z,s/(s-e))-p.z
    const t=dx*d.x+dz*d.z
    if(t<1e-5||t>=len(edge.a,edge.b)-1e-5)continue
    if(any)return true
    const u=s/(s-e)
    if(hit&&u>=hit.u)continue
    const f=fronts.get(E.link(p.num,edge.b.num))
    hit={u}
    if(!f)continue
    const row=f.sides[s>0?1:0]
    const curb=(s-Math.sign(s)*(edge.half+halfWalk))/(s-e)
    const projection=(blend(a.x,b.x,curb)-p.x)*d.x+(blend(a.z,b.z,curb)-p.z)*d.z
    const at=Math.min(row.high,Math.max(row.low,projection))
    hit={u,row,at,point:point(row.origin,d,at),score:0}
   }
   return hit
  }
  // Unloading is at the garage actually reached by the coach. The
  // passenger may have to round a corner before seeing the school gate.
  for(const [bay,exit] of layout.dropOffs||empty){
   const front=fronts.get(bay.edge.key)
   if(!front)continue
   const side=front.sides[bay.axis.dot(front.n)>0?1:0]
   const t=exit.clone().sub(front.a).dot(front.dir)
   entries.set(bay,side.add(Math.max(side.low,Math.min(side.high,t))))
  }
  for(const {sides} of fronts.values())for(const side of sides){
   const sorted=side.rows.sort((a,b)=>a.t-b.t)
   for(let i=1;i<sorted.length;i++)join(sorted[i-1].q,sorted[i].q)
  }
  return {entries,count,cost:new Float64Array(count),back:new Array(count)}
 }
 // A* over pavement corners. Usually only the nearest two blocks are
 // visited. Reuse one scratch table per active town, never one per person.
 function search(graph,start,end){
  const {cost,back}=graph
  const todo=[{q:start,value:0,rank:0}]
  cost.fill(Infinity);cost[start.index]=0
  while(todo.length){
   let k=0
   for(let i=1;i<todo.length;i++)if(todo[i].rank<todo[k].rank)k=i
   const {q,value}=todo[k]
   todo[k]=todo.at(-1);todo.pop()
   if(value>cost[q.index])continue
   if(q===end){
    let cursor=q
    const list=[]
    while(cursor!==start){
     const {parent,edge}=back[cursor.index]
     list.push(edge);cursor=parent
    }
    return list.reverse()
   }
   for(const edge of q.edges){
    const {to}=edge,u=value+edge.cost
    if(u>=cost[to.index])continue
    cost[to.index]=u;back[to.index]={parent:q,edge}
    todo.push({q:to,value:u,rank:u+len(to.p,end.p)})
   }
  }
  return null
 }
 function route(meta){
  const {layout,from,to}=meta.pavement
  const g=layout.graph??=network(layout)
  const u=g.entries.get(from),v=g.entries.get(to)
  if(!u||!v)return null
  const path=search(g,u,v)
  if(!path)return null
  const points=[],crossings=[],baseHeight=StreetGrade.lip
  const push=(p,height=baseHeight)=>{
   const a=points.at(-1)
   if(a&&len(a,p)<.0001)return
   const d=a?len(a,p):0,steps=Math.max(1,Math.ceil(d/.067))
   for(let i=1;i<steps;i++){
    const t=i/steps
    points.push({x:blend(a.x,p.x,t),z:blend(a.z,p.z,t),height:blend(a.height,height,t),s:a.s+d*t})
   }
   points.push({x:p.x,z:p.z,height,s:(a?.s||0)+d})
  }
  const gateA=meta.gates?.[0],gateB=meta.gates?.[1]
  const porch=gate=>point(gate.point,gate.dir,gate.run)
  const enter=gateA?.point||meta.pts[0],exit=gateB?.point||meta.pts.at(-1)
  push(enter,gateA?.floor??baseHeight)
  if(gateA?.run)push(porch(gateA),gateA.landing)
  push(u.p)
  const front=points.at(-1).s
  for(const {via,to,mark} of path){
   for(const p of via)push(p)
   const index=points.length-1
   if(mark)push(mark.mid,StreetGrade.paint)
   push(to.p)
   if(mark)crossings.push({mark,index,last:points.length-1})
  }
  const back=points.at(-1).s
  if(gateB?.run)push(porch(gateB),gateB.landing)
  push(exit,gateB?.floor??baseHeight)
  const n=points.length-1,total=points[n].s
  if(n<2||total<.018)return null
  const x=new Float64Array(n+1),z=new Float64Array(n+1),dist=new Float64Array(n+1),height=new Float32Array(n+1)
  const pass=Math.min(.065,layout.step*walkRatio*.29)
  for(let i=0;i<=n;i++){
   const prev=points[i-1]||points[i],p=points[i],next=points[i+1]||p
   const dx=next.x-prev.x,dz=next.z-prev.z,run=Math.hypot(dx,dz)
   // Keep two directions apart on a straight sidewalk, taper at the door
   // and soften the two 90 degree turns onto and off the zebra.
   const margin=Math.min(p.s-(gateA?.run||0),total-p.s-(gateB?.run||0))
   const sep=pass*smooth(0,.18,margin)/Math.max(.002,run)
   const smoothCorner=p.s>=front-.08&&p.s<=back+.08&&margin>.08?.21:0
   x[i]=p.x-dz*sep+(prev.x+next.x-2*p.x)*smoothCorner
   z[i]=p.z+dx*sep+(prev.z+next.z-2*p.z)*smoothCorner
   height[i]=p.height
   if(i)dist[i]=dist[i-1]+Math.hypot(x[i]-x[i-1],z[i]-z[i-1])
  }
  // A short inside turn can fold back onto itself once two offset
  // pavements both end at the same crossing. Keep the signal indices.
  let changed=false
  for(let i=1;i<n;i++){
   if(points[i].s<front-.016||points[i].s>back+.016)continue
   const ux=x[i]-x[i-1],uz=z[i]-z[i-1]
   if(ux*(x[i+1]-x[i])+uz*(z[i+1]-z[i])>0)continue
   let a=i-1,b=i+1
   while(a>0&&dist[i]-dist[a]<.145&&points[a-1].s>=front-.03)a--
   while(b<n&&dist[b]-dist[i]<.145&&points[b+1].s<=back+.03)b++
   if(Math.hypot(x[b]-x[a],z[b]-z[a])>.73*(dist[b]-dist[a]))continue
   for(let k=a+1;k<b;k++){
    const t=(k-a)/(b-a)
    x[k]=blend(x[a],x[b],t);z[k]=blend(z[a],z[b],t)
   }
   changed=true
  }
  // At an oblique zebra a fold can consist of two consecutive turns.
  // Measuring and patching them independently left a little triangular
  // detour in front of the signal. Collapse the entire detour to its
  // approach with the same sample indices, keeping the zebra endpoints.
  if(changed){
   for(let i=1;i<=n;i++)dist[i]=dist[i-1]+Math.hypot(x[i]-x[i-1],z[i]-z[i-1])
   for(const {index,last} of crossings)for(const side of [-1,1]){
    const end=side===-1?index:last
    let worst=0
    for(let i=end+side;i>0&&i<n&&Math.abs(dist[i]-dist[end])<.41;i+=side){
     if(points[i].s<front||points[i].s>back)break
     const gap=Math.hypot(x[i]-x[end],z[i]-z[end])
     if(Math.abs(dist[i]-dist[end])-gap>.095)worst=i
    }
    if(!worst)continue
    for(let i=end+side;i!==worst;i+=side){
     const t=(i-end)/(worst-end)
     x[i]=blend(x[end],x[worst],t);z[i]=blend(z[end],z[worst],t)
    }
   }
   for(let i=1;i<=n;i++)dist[i]=dist[i-1]+Math.hypot(x[i]-x[i-1],z[i]-z[i-1])
  }
  const stops=[]
  for(const {mark,index,last} of crossings){
   const {ctl,head,half}=mark
   if(!ctl||!head)continue
   const mid=dist[(index+last)>>1]
   stops.push({ctl,head,at:Math.max(.004,Math.min(dist[index],mid-half-.085)),mid,w:half})
  }
  return {n,x,z,height,dist,length:dist[n],paved:true,marks:crossings,signals:layout.controls,crossings:stops}
 }
 // Only the few active school runs need a second set of endpoints.
 // Reuse the ordinary pavement network rules, including signal timings.
 // Keep the construction of the graph lazy, until a passenger alights.
 function dropOffs(layout,schools){
  const dropOffs=new Map(),trips=new Map()
  const local={...layout,graph:null,lots:schools,dropOffs}
  for(const q of schools){
   const bay=MotorAccess.host(q)?.carGate,gate=districtGate(layout,q)
   if(!bay||!gate)continue
   const side=V(bay.axis.z,0,-bay.axis.x)
   const exit=bay.entrance.clone().addScaledVector(bay.axis,-.013).addScaledVector(side,.112)
   dropOffs.set(bay,exit)
   const meta={pts:[exit,gate.point],gates:[null,gate],pavement:{layout:local,from:bay,to:q}}
   trips.set(q,{_meta:meta})
  }
  return trips
 }
 // Reserve each visible stance until its owner makes a safe step. The
 // buckets point to live people, so a later walker sees both earlier
 // arrivals and the neighbours still waiting to move in this frame.
 function crowd(people){
  // Radius sums in metres. Let two adults pass in a narrow entry queue,
  // then return to normal spacing on the open street or in a park.
  const streetGap=StreetUnits.local(1.22),entryGap=StreetUnits.local(.68625)
  const grid=new Map(),near=[]
  const key=v=>Math.floor(v.x*2.5)*65536+Math.floor(v.z*2.5)
  function reserve(p,v){
   const cell=key(v)
   if(!grid.has(cell))grid.set(cell,[])
   grid.get(cell).push(p)
  }
  const seats=new Map(),doors=new Map()
  function request(p,k,dist){
   if(p.exitPark!==k){p.exitPark=k;p.exitAt=simTime}
   p.exitDist=dist
   const prior=doors.get(k)
   if(!prior||dist<prior.exitDist||dist===prior.exitDist&&p.exitAt<prior.exitAt)doors.set(k,p)
   return doors.get(k)===p
  }
  for(const p of people)if(p.visible){
   if(p.exitPark!=null){
    if(p.enRoute&&p.simS<.195)request(p,p.exitPark,-1)
    else if(p.stroll&&p.exitDist>=0)request(p,p.exitPark,p.exitDist)
    else p.exitPark=null
   }
   reserve(p,p.v)
   if(p.seatedAt!=null)seats.set(p.seatedAt,(seats.get(p.seatedAt)||0)|(1<<p.place))
  }
  // Someone arriving or leaving should not move all the diners to
  // new tables. Keep the same seat until this particular guest leaves.
  function seat(p,k,count,extra){
   if(p.seatedAt===k&&p.visible)return p.place
   const mask=seats.get(k)||0
   let i=0
   while(mask&(1<<i)&&i<28)i++
   if(i>=count&&!extra)return -1
   seats.set(k,mask|(1<<i))
   p.seatedAt=k;p.place=i
   return i
  }
  function around(p,v){
   const cell=key(v)
   near.length=0
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const group=grid.get(cell+i*65536+j)
    if(!group)continue
    for(const u of group)if(u!==p&&u.visible&&v.distanceToSquared(u.v)<.1369)near.push(u)
   }
  }
  // Follow someone walking the same way. Opposing flows use the
  // handedness of the footpath. At a corner only the person whose
  // step would enter occupied space waits.
  function pace(p,dir,dt){
   let pace=1,pass=0,back=0
   for(const u of near){
    const x=u.v.x-p.v.x,z=u.v.z-p.v.z
    const along=x*dir.tx+z*dir.tz,side=z*dir.tx-x*dir.tz
    if(along<-.08||along>.31||Math.abs(side)>.158)continue
    const facing=dir.tx*(u.travelX??0)+dir.tz*(u.travelZ??0)
    // On a bend before the crossing the people in a queue can
    // face different directions for an instant. Reserve a place
    // on the path itself until the person ahead is moving again.
    if(u.enRoute&&p.walkLane===u.walkLane&&p.walkLane?.crossings?.length){
     const lead=u.simS-p.simS
     if(lead>0&&lead<.2&&p.walkLane.crossings.some(g=>p.simS>g.at-.71&&p.simS<g.at+.19))
      pace=Math.min(pace,smooth(.126,.191,lead))
    }
    // Leave room behind a neighbour who must step away from a bumper.
    // Propagate the space down the queue, also in a narrow doorway.
    const ahead=u.queueBack>.035&&facing>.91&&x*u.travelX+z*u.travelZ>.038
    if(along>.024&&along<.282&&(u.yieldTo&&simTime-u.yieldAt>.6||ahead)){
     const target=u.queueBack>.035?.154:.234
     back=Math.max(back,Math.min(.121,target-along+(p.queueBack||0)))
     if(back)pace=0
    }
    if(facing<-.38){
     const sign=Math.abs(side)>.012?(side>0?-1:1):1
     const q=sign*Math.min(.063,Math.max(0,.128-Math.abs(side))*.61+Math.abs(p.pass||0))*smooth(0,.16,.31-along)
     if(Math.abs(q)>Math.abs(pass))pass=q
    }else if(facing>.79&&along>.016&&Math.abs(side)<.092&&
      x*u.travelX+z*u.travelZ>.014){
     pace=Math.min(pace,smooth(.117,.184,along))
    }
   }
   p.queueBack=(p.queueBack||0)+Math.max(-dt*.157,Math.min(dt*.157,back-(p.queueBack||0)))
   p.pass=(p.pass||0)+Math.max(-dt*.143,Math.min(dt*.143,pass-(p.pass||0)))
   return pace
  }
  const courses=[.55,-.55,1,-1,1.47,-1.47,1.96,-1.96,2.42,-2.42].map(a=>[Math.cos(a),Math.sin(a)])
  function place(d,p,v,dt,wasVisible){
   const a=p.v
   if(!wasVisible)around(p,v)
   const clear=point=>{
    for(const u of near){
     const dist=u.v.distanceToSquared(point)
     const gap=p.passage||u.passage?.lot?entryGap:streetGap
     if(dist<gap*gap&&(!wasVisible||dist<=u.v.distanceToSquared(a)+1e-9))return false
    }
    return true
   }
   if(!wasVisible){
    if(!clear(v))return false
    reserve(p,v)
    return true
   }
   const gain=Math.hypot(v.x-a.x,v.z-a.z),stride=Math.min(.024,dt*Math.max(.211,p.walkSpeed*1.16))
   const y=a.y+Math.max(-dt*.23,Math.min(dt*.23,v.y-a.y))
   if(gain>stride)v.lerpVectors(a,v,stride/gain)
   v.y=y
   if(clear(v)&&!StreetMotion.obstructed(d,v,.06))return true
   if(gain<1e-6||!stride)return false
   const x=(v.x-a.x),z=(v.z-a.z),alt=v.clone()
   const sign=(p.keepUntil||0)>simTime?p.keepSide:1
   for(const [c,s] of courses){
    const h=s*sign
    alt.set(a.x+x*c-z*h,y,a.z+z*c+x*h)
    // A neighbour can block the preferred sidestep behind a bumper.
    // During a yield follow the free side, even if it first moves away
    // from the nominal path. Retain normal body clearance.
    if(!clear(alt)||StreetMotion.obstructed(d,alt,p.yieldStep ? .06 : .075))continue
    if(c<.24&&p.trail&&alt.distanceToSquared(p.trail)>(p.yieldStep ? .15 : .023)&&alt.distanceToSquared(p.trail)>a.distanceToSquared(p.trail))continue
    p.keepSide=h>0?1:-1;p.keepUntil=simTime+.56
    v.copy(alt)
    return true
   }
   return false
  }
  return {around,pace,place,seat,request}
 }
 return {route,dropOffs,radial,unfold,crowd}
})()
