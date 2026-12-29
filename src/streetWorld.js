// The walkable and drivable areas share the actual road centres, bridge
// profiles, plot placements and traffic of the currently rendered district.
// The masonry of legacy homes, cafés and institutions is batched separately
// from animated details. Capture structural boxes before the batch is merged.
// Coordinates stay local to the parcel, so construction animation and zoom
// cannot resize or move a collision body.
// Register furniture before the original meshes are merged. Decorative
// slats, feet and handles never determine whether a solid exists.
function yardFixture(root,kind,x,y,z,width,height,depth,turn=0,oval=false){
 const local=new T.Matrix4().makeRotationY(turn).scale(V(width,height,depth)).setPosition(x,y,z)
 ;(root.yardItems??=[]).push({kind,local,oval})
}
function streetShell(root){
 const list=[]
 function visit(parent,frame){
  for(const item of parent.yardItems||[])list.push(frame?{...item,local:item.local.clone().premultiply(frame)}:item)
  for(const child of parent.children){
   if(root.shutters?.includes(child)){
    // The batched shutter has an identity instance transform. Its own
    // unit cube is not a solid building. Use the actual moving panel.
    const local=new T.Matrix4().makeScale(.498,.46,.019)
      .setPosition(child.position.x,.309,child.position.z)
    list.push({geo:cube,local,shutter:child})
   }else if(child.isMesh){
    const column=child.geometry===cyl||child.geometry?.userData.support
    if(child.userData.entrySkin||!column&&child.geometry!==cube&&!child.geometry?.userData.facade)continue
    if(child.position.y>1||child.scale.y<.008||!column&&Math.max(child.scale.x,child.scale.z)<.07)continue
    child.updateMatrix()
    list.push({geo:column?child.geometry:cube,kindHint:child.userData.supportKind,tread:!!child.userData.tread,local:frame?child.matrix.clone().premultiply(frame):child.matrix.clone()})
   }else if(child.children.length){
    child.updateMatrix()
    visit(child,frame?frame.clone().multiply(child.matrix):child.matrix)
   }
  }
 }
 visit(root,null)
 return list
}
function streetDistrict(d){
 const terrain=terrainContact(d)
 // The district object survives a border regrade. Geometry and tree
 // arrays can be swapped after entry while the player is still moving.
 const range=d.range.geometry,woods=d.woodsGroup,roadMesh=d.pavement,park=d.parkSurface
 const garden=d.gardens,gardenCount=d.gardenStones?.length,build=d.buildings
 const lamps=d._fx?.roadPts,signals=d.signalLamps,gridPosts=d.gridArt?.visible,guards=d.bridgeGuards
 const exits=d.exits.slice(),changed=()=>lamps!==d._fx?.roadPts||signals!==d.signalLamps||gridPosts!==d.gridArt?.visible||guards!==d.bridgeGuards||
  garden!==d.gardens||gardenCount!==d.gardenStones?.length||build!==d.buildings||range!==d.range?.geometry||woods!==d.woodsGroup||roadMesh!==d.pavement||park!==d.parkSurface||
  exits.length!==d.exits.length||d.exits.some((p,i)=>p!==exits[i])
 const grid=new Map(),roads=[],sites=[],bodies=[],moving=[],inverse=d.root.matrix.clone().invert()
 const track=(a,b,level,ramp=false)=>{
  const x=b.x-a.x,z=b.z-a.z,len=Math.hypot(x,z)
  if(len<.02)return
  const ux=x/len,uz=z/len,half=roadHalf(d.step,level)
  const r={a,b,ux,uz,len,half,level,ramp}
  roads.push(r)
  for(let i=Math.floor((Math.min(a.x,b.x)-1.1)/3);i<=Math.floor((Math.max(a.x,b.x)+1.1)/3);i++)
  for(let j=Math.floor((Math.min(a.z,b.z)-1.1)/3);j<=Math.floor((Math.max(a.z,b.z)+1.1)/3);j++){
   const key=i*65536+j
   if(!grid.has(key))grid.set(key,[])
   grid.get(key).push(r)
  }
 }
 const seen=new Set()
 for(const [a,links] of d._roadAdj||[])for(const [b,lv,key] of links){
  if(seen.has(key))continue
  seen.add(key);track(d.roadCenters.get(a)||a,d.roadCenters.get(b)||b,lv)
 }
 const mainCount=roads.length
 const crossings=[]
 for(const segment of d.footways?.segments||[])for(const [offset] of segment.marks){
  const v=segment.a.clone().addScaledVector(segment.dir,offset)
  crossings.push({x:v.x,z:v.z,dir:segment.dir,half:segment.half})
 }
 function onCrossing(x,z){
  return crossings.some(p=>{
   const dx=x-p.x,dz=z-p.z
   return Math.abs(dx*p.dir.x+dz*p.dir.z)<d.step*.034+.248&&Math.abs(dx*p.dir.z-dz*p.dir.x)<p.half+.11
  })
 }
 // Only the rendered rural tails are additional lanes. smoothHighways
 // includes the old, unsmoothed path through urban junctions, which can
 // cross the pavement or a removed link after the street centres move.
 for(const path of d.turns.values())if(path)for(let i=1;i<path.length;i++)track(path[i-1],path[i],path[i].roadLevel||3)
 const tailStart=roads.length
 for(const path of d.exits)if(path)for(let i=1;i<path.length;i++)track(path[i-1],path[i],2,!!path.shortcut)
 // Navigation may follow real rural segments, never decorative corner arcs.
 const tails=roads.slice(tailStart)
 // Use the same transforms as the ground floor in the building batch.
 // A plot is a legal boundary, not a wall. Keep openings between wings,
 // low walkable steps and raised canopies clear, even on rotated parcels.
 const envelopes=new Map()
 for(const work of d.works||[]){
  let base=work.base
  if(work.pop&&d.popGroup){
   // The parcel being upgraded lives under a translated parent. Include
   // its address, never the transient bounce scale applied to the parent.
   base=base.clone().setPosition(V().setFromMatrixPosition(base).add(d.popGroup.position))
  }
  envelopes.set(work.index,{base,model:work.model})
 }
 const wallsBySite=[],steps=[],benches=[],fixtures=[],M=new T.Matrix4()
 function block(site,x,z,ux,uz,w,h){
  const b={x,z,ux,uz,w,h,r:Math.hypot(w,h),site}
  wallsBySite.push(b)
  return b
 }
 function furniture(site,work,part){
  const e=M.multiplyMatrices(work.base,part.local).elements
  const w=Math.hypot(e[0],e[2])*.5,h=Math.hypot(e[8],e[10])*.5
  if(!h||!w)return
  const ux=e[8]/(2*h),uz=e[10]/(2*h),x=e[12],z=e[14],y=e[13]+Math.abs(e[5])*.5
  // Boardwalk and pavilion decks support feet at the rendered height.
  // Their legs and guard rails are separate solids.
  const deck=part.kind==='deck'
  const b=deck?{x,z,ux,uz,w,h,site,stair:true}:block(site,x,z,ux,uz,w,h)
  if(part.oval)Object.assign(b,Botany.ellipse(x,z,Math.max(w,h),Math.min(w,h),Math.atan2(ux,uz)+(h>w?Math.PI/2:0)))
  b.kind=part.kind;b.occupied=part.occupied;b.y=y
  if(deck){steps.push(b);return}
  fixtures.push(b)
  if(b.kind==='bench')benches.push(b)
 }
 function footprint(site,work){
  const at=wallsBySite.length
  if(work)for(const part of [...(d.lots[site.i].shell||[]),...work.model.parts,...(work.model.props||[])]){
   if(part.kind&&part.local){furniture(site,work,part);continue}
   const column=part.geo===cyl||part.geo?.userData.support
   if(part.joint||!column&&(part.geo!==cube||part.lod===2))continue
   M.multiplyMatrices(work.base,part.local)
   const e=M.elements
   const bottom=e[13]-Math.abs(e[5])*.5-terrain.base(e[12],e[14])
   if(bottom>StreetUnits.local(1.6)||Math.abs(e[1])+Math.abs(e[9])>.012)continue
   const height=Math.abs(e[5]),top=bottom+height
   if(column){
    // Cylinders use radius, boxes use full width. Only upright,
    // grounded columns or tanks should block a person. Ignore horizontal
    // pipes, roof fittings, bottles, lamp lenses and flat circular steps.
    if(bottom>StreetUnits.local(.51)||top<StreetUnits.local(.51)||height<StreetUnits.local(.25)||
       Math.abs(e[4])+Math.abs(e[6])>height*.12)continue
    const w=Math.hypot(e[0],e[2]),h=Math.hypot(e[8],e[10])
    if(Math.min(w,h)<.0035||Math.max(w,h)>height*1.38)continue
    const x=e[12],z=e[14],ux=e[8]/h,uz=e[10]/h
    const b=block(site,x,z,ux,uz,w,h)
    Object.assign(b,Botany.ellipse(x,z,Math.max(w,h),Math.min(w,h),Math.atan2(ux,uz)+(h>w?Math.PI/2:0)))
    b.y=e[13]+height*.5;b.kind=part.kindHint||(w>.093?'tank':'post')
    fixtures.push(b)
    continue
   }
   const w=Math.hypot(e[0],e[2])*.5,h=Math.hypot(e[8],e[10])*.5
   if(Math.min(w,h)<.004||Math.max(w,h)<.026||top<StreetUnits.local(.012)&&!part.tread)continue
   const ux=e[8]/(2*h),uz=e[10]/(2*h)
   const riser=part.tread
   if((top<.069&&bottom<.065||riser||part.platform)&&Math.min(w,h)>.009){
    steps.push({x:e[12],z:e[14],ux,uz,w,h,y:e[13]+height*.5,site,stair:riser,platform:part.platform||riser&&site.k===25})
   }else if(top>=.069&&height>.055&&bottom<.118&&Math.min(w,h)>.008){
    const wall=block(site,e[12],e[14],ux,uz,w,h)
    if(part.shutter)wall.gate={get open(){return 1-part.shutter.scale.y}}
   }
  }
  // A recess is open up to the moving leaf. Block the leaf itself,
  // leaving the porch and garden available for walking.
  const door=work?.model.entryPlan
  if(door){
   const q=V(door.x,door.sill,door.z).applyMatrix4(work.base)
   const out=V(door.dx,0,door.dz).transformDirection(work.base)
   block(site,q.x,q.z,out.x,out.z,door.entry?StreetUnits.local(door.entry.width/2):Math.min(.118,site.r*.128),.007)
  }
  if(wallsBySite.length===at&&!site.park){
   // Only legacy solid models without a detailed plan need a fallback.
   if(!work&&![2,13,15,30,31].includes(site.k))
    block(site,site.x-site.ux*site.r*.115,site.z-site.uz*site.r*.115,site.ux,site.uz,site.w*.79,site.h*.76)
  }
 }
 for(const [i,p] of d.lots.entries())if(p.k){
  const v=p._spot||p.v,f=p.facePoint,angle=f?Math.atan2(f.x-v.x,f.z-v.z):-d.c.i*2.4
  const r=d.step*plotScale(p.k)*(p._spotSetback??p.setback??p.fit??1)*(p.civicScale||1)
  const site={i,k:p.k,x:v.x,z:v.z,r,ux:Math.sin(angle),uz:Math.cos(angle),w:r*.86,h:r*.82,park:isPark(p.k)}
  sites.push(site)
  if(!site.park)footprint(site,envelopes.get(i))
  else{
   if(envelopes.has(i))for(const prop of envelopes.get(i).model.props||[])furniture(site,envelopes.get(i),prop)
   for(const deck of p.green?.walkways||[]){
    steps.push({...deck,site,stair:true})
    for(const r of deck.rails){
     const b=block(site,r.x,r.z,r.ux,r.uz,r.w,r.h)
     b.kind='rail';b.y=r.y;fixtures.push(b)
    }
   }
  }
 }
 for(const seat of d.parkSeats||[]){
  const b=block(null,seat.x,seat.z,seat.ux,seat.uz,StreetUnits.local(.98),StreetUnits.local(.269))
  b.kind='bench';b.y=seat.y;b.reservation=seat
  benches.push(b);fixtures.push(b)
 }
 for(const g of d.hothouses||[]){
  const b=block(null,g.x,g.z,g.ux,g.uz,g.w,g.h)
  b.kind='greenhouse'
 }
 // Accessory garages are separate from the building batches. Mirror
 // their three walls and the moving shutter, leaving the driveway open.
 for(const g of d.carGates||[])if(g.origin&&g.width&&g.depth){
  const ux=-g.axis.x,uz=-g.axis.z
  const slab=(x,z,w,h)=>block(null,g.origin.x+x*uz+z*ux,g.origin.z-x*ux+z*uz,ux,uz,w,h)
  for(const s of [-1,1])slab(s*(g.width*.5-.021),-g.depth*.5,.021,g.depth*.5)
  slab(0,-g.depth,g.width*.5,.019)
  slab(0,-.033,.1665,.007).gate=g
 }
 // Match the deck, clipped guardrails and piers in plan. Keep each
 // spatial bin small even on long diagonals over a river.
 for(const {x,z,ux,uz,w,h} of d.bridgeGuards||[]){
  const n=Math.ceil(h/.85)
  for(let i=0;i<n;i++){
   const t=h*((2*i+1)/n-1)
   block(null,x+ux*t,z+uz*t,ux,uz,w,h/n).kind='rail'
  }
 }
 const form=StreetUnits.car
 const insideBox=(x,z,b,r)=>{
  const dx=x-b.x,dz=z-b.z
  if(b.short)return ((dx*b.cs-dz*b.sn)/(b.r+r))**2+((dz*b.cs+dx*b.sn)/(b.short+r))**2<1
  const u=Math.max(0,Math.abs(dx*b.uz-dz*b.ux)-b.w)
  const v=Math.max(0,Math.abs(dx*b.ux+dz*b.uz)-b.h)
  return u*u+v*v<=r*r
 }
 function nearCar(x,z,c,r,old){
  const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw),a=x-c.x,b=z-c.z
  // Round the four bumper corners, leaving space to walk around the nose.
  const fillet=.024
  const u=Math.max(0,Math.abs(a*cs-b*sn)-form.w*.5+fillet)
  const v=Math.max(0,Math.abs(a*sn+b*cs)-form.l*.5+fillet)
  const d2=u*u+v*v
  if(d2>=(r+fillet)**2)return false
  // A vertical landing can leave just the shoulder overlapping the
  // parking envelope. Allow strictly outward strides until fully clear.
  if(old&&d2>=fillet**2){
   const dx=old.x-c.x,dz=old.z-c.z
   const across=Math.max(0,Math.abs(dx*cs-dz*sn)-form.w*.5+fillet)
   const along=Math.max(0,Math.abs(dx*sn+dz*cs)-form.l*.5+fillet)
   if(d2>across*across+along*along)return false
  }
  return true
 }
 // Replace the entire index when a street is redrawn. Appending lamps
 // left the old poles solid even after moving or removing a road.
 const poles=[]
 for(const p of lamps||[])poles.push({x:p.x,z:p.z,kind:'lamp'})
 for(const {base:p} of signals||[])poles.push({x:p.x,z:p.z,kind:'signal'})
 for(const o of gridPosts||[])if(!o.buried){
  if(o.big){
   const r=.92/StreetUnits.metres
   for(const a of [-1,1])for(const b of [-1,1])poles.push({x:o.p.x+r*(o.cross.x*a-o.cross.z*b),z:o.p.z+r*(o.cross.z*a+o.cross.x*b),radius:.021})
  }else poles.push({x:o.p.x,z:o.p.z,radius:.014})
 }
 const bucket=(x,z)=>grid.get(Math.floor(x/3)*65536+Math.floor(z/3))||[]
 function near(x,z,heading){
  let best,loss=Infinity
  for(const r of bucket(x,z)){
   const dx=x-r.a.x,dz=z-r.a.z,t=Math.max(0,Math.min(r.len,dx*r.ux+dz*r.uz))
   const dist=Math.hypot(dx-t*r.ux,dz-t*r.uz)
   const score=dist+(heading!=null?.19*(1-Math.abs(r.ux*Math.sin(heading)+r.uz*Math.cos(heading))):0)
   if(score<loss){loss=score;best={r,dist,side:dx*r.uz-dz*r.ux,t}}
  }
  return best
 }
 function pavement(x,z,extra=0){
  for(const r of bucket(x,z)){
   const dx=x-r.a.x,dz=z-r.a.z,t=Math.max(0,Math.min(r.len,dx*r.ux+dz*r.uz))
   if((dx-t*r.ux)**2+(dz-t*r.uz)**2<=(r.half+extra)**2)return true
  }
  return false
 }
 function inside(x,z){
  let hit=false,a=d.poly.at(-1)
  for(const b of d.poly){
   if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)hit=!hit
   a=b
  }
  return hit
 }
 const objects=new Map()
 function remember(o,m){
  for(let i=Math.floor(o.x-m);i<=Math.floor(o.x+m);i++)
   for(let j=Math.floor(o.z-m);j<=Math.floor(o.z+m);j++){
    const k=i*65536+j
    if(!objects.has(k))objects.set(k,[])
    objects.get(k).push(o)
   }
 }
 const extent=.001+Math.hypot(form.w,form.l)*.5
 for(const b of wallsBySite)remember(b,b.r+extent)
 for(const b of steps){b.step=true;remember(b,Math.hypot(b.w,b.h)+(b.platform?extent:.059))}
 for(const p of poles)remember({...p,kind:p.kind||'utility',pole:true},extent+(p.radius??.009))
 const empty=[]
 // Plants have wider tops than their roots. Keep the entire tuft clear
 // of solid stair treads and terraces without adding a player collider.
 function paved(x,z,pad=.039){
  if(d.pass&&MountainRoad.cleared(d.pass,x,z,pad))return true
  for(const b of objects.get(Math.floor(x)*65536+Math.floor(z))||empty)
   if(b.step&&insideBox(x,z,b,pad))return true
  return false
 }
 function walls(x,z,r,car=false){
  if(d.pass&&MountainRoad.wall(d.pass,x,z,r))return true
  for(const b of objects.get(Math.floor(x)*65536+Math.floor(z))||empty){
   if(b.step&&!(car&&b.platform)||b.gate&&b.gate.open>=.75)continue
   if(b.pole){if((x-b.x)**2+(z-b.z)**2<(r+(b.radius??.009))**2)return true;continue}
   if(insideBox(x,z,b,r))return true
  }
  return !!terrain.strikes(x,z,r)
 }
 function traffic(){
  moving.length=bodies.length=0
  for(const p of d.fleet?.people||[])if(p.visible){
   bodies.push({x:p.v.x,z:p.v.z,r:p.child?.016:.022,person:true})
   const dog=p.parkTrip?.dog&&p.dogPosition
   if(dog)bodies.push({x:dog.x,z:dog.z,r:StreetUnits.local(.182),person:true})
  }
  for(const p of bodies)moving.push(p)
  for(const v of d.fleet?.vehicles||[])vehicle(v,false)
  for(const v of worldVehicles)vehicle(v,true)
 }
 // A highway pose can have a .local belonging to the *other* endpoint.
 // Match the rendered world transform, including both legs of a junction.
 // Never key physics off the camera frustum. A real car behind us is solid.
 function vehicle(v,intercity){
  const p=v.pose||v.visitPose
  if(!p||v.parked||v.wait>0&&!v.visitPose||p.distanceToSquared(d.c.origin)>6400)return
  if(intercity&&v.meta?.ids&&!v.meta.ids.some(id=>cache.get(id)?.root.visible))return
  const q=intercity||!p.local?p.clone().applyMatrix4(inverse):p.local
  const f=p.f.clone().transformDirection(inverse)
  const radius=(v.w||.16)*.5,span=Math.max(0,(v.l||.44)-radius*1.72)
  const n=Math.max(2,Math.ceil(span/radius)+1)
  const len=Math.hypot(f.x,f.z)||1,h=(v.l||.44)*.5
  moving.push({kind:'vehicle',x:q.x,z:q.z,ux:f.x/len,uz:f.z/len,w:radius,h,r:Math.hypot(radius,h),vx:f.x*(v.speed||0),vz:f.z*(v.speed||0)})
  for(let i=0;i<n;i++){
   const t=(i/(n-1)-.5)*span
   bodies.push({x:q.x+t*f.x,z:q.z+t*f.z,r:radius,vx:f.x*(v.speed||0),vz:f.z*(v.speed||0)})
  }
 }
 function busy(x,z,r,old){
  for(const b of bodies){
   const sq=(x-b.x)**2+(z-b.z)**2
   if(sq<(r+b.r)**2&&(!old||sq<(old.x-b.x)**2+(old.z-b.z)**2))return b
  }
  return false
 }
 // Obstacles and traffic share the enlarged scene. The player still
 // needs the same shoulder clearance in metres to slip past a post.
 const shoulders=StreetUnits.local(.227),margin=StreetUnits.local(.232)
 // Route planning considers persistent obstacles and allows extra
 // clearance for turns. Moving residents and cars remain under live control.
 function walkable(x,z,car){
  const r=shoulders+.012
  if(!inside(x,z)||walls(x,z,r)||car&&nearCar(x,z,car,r))return false
  if(pavement(x,z,.026)||waterGap(d,x,z,.18)>.081)return true
  // Over water, the raised sidewalk still carries pedestrians. Stay
  // inside the physical walking limit and only use the rendered curb.
  return pavement(x,z,.126)&&contact(x,z).kind==='curb'
 }
 function foot(x,z,car,old){
  return standingSpace(x,z,car,old)&&!busy(x,z,margin,old)
 }
 // The exact standing clearance, independent of this frame's moving actors.
 function standingSpace(x,z,car,old){
  if(!inside(x,z)&&(!old||!neighbour(x,z))||walls(x,z,shoulders))return false
  if(car&&nearCar(x,z,car,shoulders,old))return false
  return pavement(x,z,.14)||waterGap(d,x,z,.18)>.048
 }
 // Resolve in the surface's tangent frame. Axis-only sliding can pin the
 // player against an oblique car door even with clear pavement on either side.
 function glide(p,x,z,car){
  if(foot(x,z,car,p)){p.x=x;p.z=z;return}
  const a=x-p.x,b=z-p.z
  if(Math.abs(a)+Math.abs(b)<1e-9)return
  let best=0,rx=p.x,rz=p.z
  function project(u,v){
   const k=a*u+b*v
   if(Math.abs(k)<1e-8||k*k<=best)return
   const nx=p.x+u*k,nz=p.z+v*k
   if(foot(nx,nz,car,p)){best=k*k;rx=nx;rz=nz}
  }
  if(car&&nearCar(x,z,car,shoulders+.012)){
   const sn=Math.sin(car.yaw),cs=Math.cos(car.yaw)
   project(sn,cs);project(cs,-sn)
  }
  for(const q of objects.get(Math.floor(x)*65536+Math.floor(z))||empty){
   if(q.pole||q.step||q.gate&&q.gate.open>=.75||!insideBox(x,z,q,shoulders+.007))continue
   project(q.ux,q.uz);project(q.uz,-q.ux)
  }
  project(1,0);project(0,1)
  p.x=rx;p.z=rz
 }
 const samples=[form.l*.5-form.w*.44,-form.l*.5+form.w*.44,0]
 function neighbour(x,z){
  const c=hitCell(globalPoint(d.c,V(x,0,z)))
  return c!==d.c&&c.r>=0?c:null
 }
 const collide=CarImpact.hull(form)
 let lining,wingCount
 function barrier(x,z,yaw,old){
  barrier.contact=null
  const sn=Math.sin(yaw),cs=Math.cos(yaw)
  // All three static bins include the half diagonal of the player's car.
  // Keep the same narrow collision test for driving and finding parking.
  const walls=objects.get(Math.floor(x)*65536+Math.floor(z))||empty
  for(const o of walls){
   if(o.step&&!o.platform||o.gate&&o.gate.open>=.75)continue
   const h=collide(o,x,z,sn,cs,old)
   if(h){h.kind=o.kind||(o.gate?'gate':o.site?'building':'wall');barrier.contact=h;return 'solid'}
  }
  for(const o of terrain.solids(x,z)){
   const h=collide(o,x,z,sn,cs,old)
   if(h){h.kind=o.kind;barrier.contact=h;return 'solid'}
  }
  if(d.pass){
   if(!lining||wingCount!==d.pass.wings?.length){
    lining=MountainRoad.colliders(d.pass);wingCount=d.pass.wings?.length
   }
   for(const o of lining){
    const h=collide(o,x,z,sn,cs,old)
    if(h){h.kind='tunnel';barrier.contact=h;return 'solid'}
   }
  }
  for(const o of moving){
   const h=collide(o,x,z,sn,cs,old)
   if(h){h.kind=o.kind;barrier.contact=h;return 'traffic'}
  }
  if(d.channel||d.lake)for(const t of samples){
   const a=x+t*sn,b=z+t*cs
   if(waterGap(d,a,b,.19)<.12&&!pavement(a,b,.023))return 'water'
  }
  if(!inside(x,z)&&(!old||!neighbour(x,z)))return 'coast'
  return ''
 }
 function wheel(x,z,yaw,old){return !barrier(x,z,yaw,old)}
 function parking(x,z,yaw){
  const sn=Math.sin(yaw),cs=Math.cos(yaw)
  return samples.every(t=>pavement(x+t*sn,z+t*cs,-.052))&&wheel(x,z,yaw)
 }
 // Four tyre samples use the visible paving and terrain. A low curb is
 // traversable and returns a higher contact point rather than a wall.
 function contact(x,z,q={}){
  let edge=Infinity,level=0,ramp=0
  for(const r of bucket(x,z)){
   const dx=x-r.a.x,dz=z-r.a.z,u=Math.max(0,Math.min(r.len,dx*r.ux+dz*r.uz))
   const gap=Math.sqrt((dx-u*r.ux)**2+(dz-u*r.uz)**2)-r.half
   if(gap<edge){edge=gap;level=r.level}
   if(r.ramp&&gap<=0)ramp=Math.max(ramp,StreetGrade.link(d.step,u))
  }
  const base=terrain.base(x,z)
  terrain.height(x,z,q)
  const lift=(d.channel||d.lake)&&edge<.29?deckLift(d,x,z):0
  const deck=base+lift
  if(d.pass&&MountainRoad.cleared(d.pass,x,z)&&q.natural){
   q.y=deck+.0009;q.tag=2;q.natural=false
  }
  const onStreet=edge<=.001
  const walk=!onStreet&&level>=2&&edge<d.step*.073&&(q.tag===2||q.tag===3||q.tag===5||q.y-deck>.012)
  const road=onStreet||(q.tag===1||q.tag===1.25)&&edge<.045
  let material
  if(q.park&&q.y>deck+.001&&!onStreet){
   material=q.park
  }else if(road){
   material=level===1?'dirt':'road'
   q.y=deck+Math.max(ramp,StreetGrade.road+.00045)
  }else if(walk){
   material='curb'
   q.y=Math.max(deck+StreetGrade.road,Math.min(deck+StreetGrade.lip,q.y))
  }else if(q.tag===4){
   material='dirt'
  }else{
   material=d.c.snow?'snow':d.c._arid>.55?'sand':terrain.wooded(x,z)?'forest':'grass'
   // Hide the cut edge of an elevated viaduct from the tyre height field.
   if(lift>0&&q.y>base+.05)q.y=base+.025
   const rough=q.natural?(material==='forest'?.0037:material==='grass'?.0021:.0015):0
   q.y+=rough*(Math.sin(31*x+5*z)+.63*Math.sin(27*z-11*x))
  }
  if(!road&&!walk){
   for(const b of objects.get(Math.floor(x)*65536+Math.floor(z))||empty)if(b.step&&b.y>q.y&&insideBox(x,z,b,0)){
    material='curb';q.y=b.y
   }
  }
  q.kind=material;q.edge=edge
  return q
 }
 // Left and right shoes sample the actual solid risers, independently.
 function tread(x,z,expected){
  let y=-Infinity
  for(const b of objects.get(Math.floor(x)*65536+Math.floor(z))||empty){
   if(b.step&&b.stair&&b.y>y&&Math.abs(expected-b.y)<.034&&insideBox(x,z,b,0))y=b.y
  }
  return y===-Infinity?expected:y
 }
 function floor(x,z,car=false){
  const q=contact(x,z)
  return V(x,q.y+(car?.001:.0006),z)
 }
 function start(){
  traffic()
  const choices=[]
  for(const r of roads.slice(0,mainCount)){
   if(r.len<.91)continue
   for(const sign of [-1,1]){
    const ux=r.ux*sign,uz=r.uz*sign,src=sign===1?r.a:r.b,yaw=Math.atan2(ux,uz)
    const offset=Math.min(.156,r.half*.46)
    let x,z,free=false
    for(const advance of [Math.min(r.len*.54,1.16),r.len*.5,r.len*.7,r.len*.34]){
     x=src.x+ux*advance-uz*offset;z=src.z+uz*advance+ux*offset
     if(advance<.44||r.len-advance<.34||onCrossing(x,z)||!parking(x,z,yaw))continue
     free=true;break
    }
    if(!free)continue
    let score=r.level*.52,span=.1,fronts=0
    for(;span<10;span+=.24)if(!pavement(x+span*ux,z+span*uz,-.075)||busy(x+span*ux,z+span*uz,.095))break
    for(const p of sites){
     const a=p.x-x,b=p.z-z,dist=Math.hypot(a,b)
     const ahead=a*ux+b*uz
     if(dist<6&&ahead>.15)score+=(6-dist)*.128
     if(dist<8&&ahead>.68*dist)fronts+=1-dist/10
    }
    // Avoid starting on an empty bypass just because it has the longest
    // straight section. Small settlements have only a few built fronts.
    if(sites.length<35&&span>=2.26)score+=Math.min(4.7,2.35*fronts)
    score+=span-Math.hypot(x,z)*.038
    const car={x,z,yaw}
    for(const side of [1,-1]){
     // Retain the physical starting distance from the car, so its new
     // size is visible at the same field of view, including on reset.
     const lateral=side*StreetUnits.local(side===1?3.525:2.325)
     const behind=StreetUnits.local(5.85)
     const px=x-ux*behind+uz*lateral,pz=z-uz*behind-ux*lateral
     if(!foot(px,pz,car))continue
     // Keep enough room to reach the door even with touch controls.
     const aim=yaw-side*.335
     const approach=StreetUnits.local(2.4)
     if(!foot(px+approach*Math.sin(aim),pz+approach*Math.cos(aim),car))continue
     choices.push({score:score+(side===1?.85:0),car,player:{x:px,z:pz,yaw:aim,pitch:-.062},span})
    }
   }
  }
  choices.sort((a,b)=>b.score-a.score)
  if(choices.length)return choices[0]
  // A district with every road removed still supports walking.
  for(const p of [...roads.map(r=>r.a),V(),...d.lots.map(p=>p.v)])if(foot(p.x,p.z))
   return {car:null,player:{x:p.x,z:p.z,yaw:0,pitch:-.07},span:0}
 }
 return {radius:R,roads,mainCount,tails,sites,fixtures,benches,start,near,floor,tread,traffic,changed,wheel,foot,standingSpace,walkable,pavement,glide,onCrossing,inside,neighbour,contact,barrier,walls,paved,terrain}
}
