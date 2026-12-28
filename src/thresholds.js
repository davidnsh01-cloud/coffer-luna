// The simulation's address ends at the footpath. Continue through the
// courtyard to the actual moving leaf in the plan's local coordinate frame.
const Thresholds=(()=>{
 function path(d,lot,gate){
  const door=lot.entryPlan
  if(!door||!gate||!lot.facePoint)return null
  const c=lot._spot||lot.v,f=lot.facePoint.clone().sub(c).setY(0).normalize(),r=V(f.z,0,-f.x)
  const size=gate.size,h=siteRise(lot.k,size),y=surface(c,siteLevel(lot.k,h)).y
  const at=(x,z,sill)=>c.clone().addScaledVector(f,z*size).addScaledVector(r,x*size).setY(y+sill*h)
  const out=surface(gate.point,gate.floor)
  const {x,z,dx,dz,sill,depth}=door
  const approach=Math.min(.173,Math.max(.01,(gate.z-z)*.74))
  const path=[out]
  // On broad yards stay on the main aisle, then branch to the service
  // entrance. The employee walk stays clear of the freight doors.
  let detour=null
  if(lot.k===8){
   // A paved L behind the fence, outside the basketball court.
   detour=[[.768,.694,.076],[.768,-.095,.076],[.673,-.165,.079],[.091,-.165,.083]]
  }else if(lot.k===13&&door.l>1){
   if(door.v===0)detour=Array.from({length:11},(_,i)=>StreetEntry.bridge(5-i))
   if(door.v===1)detour=Array.from({length:9},(_,i)=>[.313*Math.sin(i*Math.PI/8),.259+.313*Math.cos(i*Math.PI/8),.08])
  }else if(lot.k===2){
   detour=[[0,.292,.079],[x,.196,.086]]
  }else if(lot.k===29){
   detour=[[.659,.792,.08],[.659,.61,.08],[x,.535,.083]]
  }else if(lot.k===14){
   detour=[[.623,.831,.076],[.633,.629,.076],[.633,.284,.076],[x,.215,.077]]
  }
  if(detour)for(const q of detour)path.push(at(...q))
  else if(Math.abs(x-gate.x)>.175&&z<gate.z-.34){
   const a=Math.max(z+.191,.644)
   path.push(at(gate.x,Math.min(gate.z-.041,a+.158),.077),at(x,a,.077))
  }else if(gate.z-z>.62)path.push(at(x,z+.33,.077))
  if(lot.stoop){
   // Approach the bottom riser on the ground, even at a tall loading dock.
   // Interpolating towards a high landing can lift a walker before the stairs.
   const b=lot.stoop,foot=b.origin.clone().addScaledVector(b.f,StreetUnits.local(b.reach+.174))
   const ahead=q=>q.clone().sub(foot).dot(b.f)
   for(let j=0;j<path.length;j++){
    if(ahead(path[j])>.004&&(!path[j+1]||ahead(path[j+1])<=.004)){
     path.splice(j+1,0,foot)
     break
    }
   }
  }
  if(gate.z-z>.074)path.push(at(x+dx*approach,z+dz*approach,sill))
  path.push(at(x,z,sill),at(x-dx*depth,z-dz*depth,sill))
  // Keep waypoints on the same profile as the interpolated torso. Otherwise
  // a target hanging above a riser could never be committed by the queue.
  if(lot.stoop)for(const q of path)q.y=StreetEntry.support(lot.stoop,q.x,q.z,true)??q.y
  return path
 }
 // Rebuild from the current crowd once per simulation tick. No parcel keeps
 // a pointer to a departed walker across changes of district or population.
 const queues=new Map()
 let serial=0
 function join(t){
  let q=queues.get(t.lot)
  if(!q)queues.set(t.lot,q=[])
  let i=q.length
  while(i>0&&q[i-1].order>t.order)i--
  q.splice(i,0,t)
 }
 function begin(people){
  queues.clear()
  for(const p of people)if(p.passage)join(p.passage)
 }
 function waiting(p,t,wasVisible,dt){
  const q=queues.get(t.lot)
  if(!q||q[0]===t)return null
  p.status='Ждёт у двери'
  if(t.outward||!wasVisible&&t.next===0)return {hidden:true}
  // Hold incoming walkers beside the path, leaving the centre for exits.
  // Follow the actual last stretch on courtyards with an angled porch.
  const gate=t.a[0],dir=gate.clone().sub(t.a[1]).setY(0).normalize()
  const across=V(dir.z,0,-dir.x)
  const rank=q.slice(1,q.indexOf(t)).filter(u=>!u.outward).length
  // Stand on the side opposite the handle. On small porches the
  // hand reaches almost as far sideways as the walk from gate to sill.
  const sign=handle(t,0).sub(t.sill).dot(across)>0?-1:1
  const setback=Math.max(.022,.143-gate.distanceTo(t.sill))
  const target=gate.clone().addScaledVector(across,sign*(.096+rank%3*.075))
    .addScaledVector(dir,setback+Math.floor(rank/3)*.078)
  const from=wasVisible?p.v:gate
  return {v:from.clone().lerp(target,Math.min(1,dt*.156/Math.max(.00001,from.distanceTo(target)))),dir:dir.negate(),queued:true}
 }
 function start(d,p,i,outward,gate){
  const lot=d.lots[i]
  if(!lot?.entryPlan||!gate||isPark(lot.k))return false
  const a=path(d,lot,gate)
  if(!a)return false
  const sill=a.at(-2)
  // Work in the coordinate system of the actual model, including an
  // entrance on a rotated side wall. Coordinates already include plot fit.
  const normal=sill.clone().sub(a.at(-1)).setY(0).normalize()
  const across=V(normal.z,0,-normal.x)
  const t={order:++serial,lot,i,outward,sill,a,next:outward?0:1,phase:p.phaseId,normal,across,size:gate.size}
  const sign=outward?-1:1,goal=handle(t,0),unit=StreetPeople.unit(p)
  const stance=goal.clone().addScaledVector(across,-.053*unit)
    .addScaledVector(normal,sign*.06*unit).setY(sill.y)
  const shift=stance.clone().sub(sill).dot(across)
  stance.addScaledVector(across,Math.max(-.049,Math.min(.049,shift))-shift)
  if(outward)a.reverse()
  // Wait just short of the threshold, first extending the hand and then
  // following the handle as the leaf starts to turn or slide.
  a.splice(a.indexOf(sill),0,stance)
  p.passage=t
  join(t)
  return true
 }
 function handle(t,open){
  const plan=t.lot.entryPlan
  const [hinge,arm,height,depth,turn,offset=0,slide=0]=plan.grip||[0,.023,.119,.024,0,0,.14]
  const travel=smooth(0,1,open),angle=turn*travel,c=Math.cos(angle),s=Math.sin(angle)
  const face=t.outward?-depth:depth
  const x=hinge+arm*c+face*s+slide*travel,z=offset+face*c-arm*s
  const point=t.sill.clone().addScaledVector(t.across,x*t.size).addScaledVector(t.normal,z*t.size)
  point.y+=height*siteRise(t.lot.k,t.size)
  return point
 }
 function walk(d,p,dt,wasVisible){
  const t=p.passage,{lot,outward,a,sill}=t
  const hold=waiting(p,t,wasVisible,dt)
  if(hold)return hold
  const at=a[t.next],from=wasVisible?p.v:a[0],dist=from.distanceTo(at)
  const next=a[t.next+1]
  const dir=(dist<.001&&next?next:at).clone().sub(from).setY(0)
  if(dir.lengthSq()<1e-8)dir.copy(a.at(-1)).sub(a[0]).setY(0)
  dir.normalize()
  if(at===sill&&!t.opened){
   if((lot.leafOpen||0)>.71&&(lot.visitorUntil||0)>simTime&&t.touch==null)t.opened=true
   else{
    t.touch??=simTime
    const elapsed=simTime-t.touch,reach=.39,after=elapsed-reach
    const weight=smooth(.035,reach,elapsed)*(1-smooth(.026,.197,after))
    dir.copy(t.normal).multiplyScalar(outward?1:-1)
    if(after>=0){
     lot.visitorUntil=simTime+.51
     lot.handEntry=Math.min(1,after/.44)
     lot.handTime=simTime
    }
    if(weight>0)p.grip={target:handle(t,Math.max(lot.leafOpen||0,Math.min(.45,Math.max(0,after/.44)))),weight,side:outward?1:-1,contact:after>=0&&after<=.036,lot:t.i}
    if(after<.377){
     p.status=after<0?'Берётся за ручку':'Открывает дверь'
     return {v:from.clone(),dir}
    }
    t.opened=true
   }
  }
  if(t.opened&&from.distanceTo(sill)<.164)lot.visitorUntil=simTime+.39
  const v=from.clone().lerp(at,Math.min(1,dt*(p.walkSpeed||.175)*1.073/Math.max(dist,.00001)))
  p.status=outward?'Выходит на улицу':'Заходит внутрь'
  return {v,dir}
 }
 function commit(p){
  const t=p.passage
  if(!t||p.v.distanceToSquared(t.a[t.next])>.00014)return
  if(++t.next<t.a.length)return
  if(t.outward){p.simS=0;p.enRoute=true;p.pass=p.queueBack=0}
  else{
   t.lot.visitorUntil=simTime+.29
   p.indoor=t.i;p.finished=t.phase;p.enRoute=false;p.simS=-1
   // A long street trip can overrun the next shift. Let the resident
   // finish this visit before starting the next route through the same door.
   p.insideUntil=simTime+2.81+((p.serial||0)%9)*.211
  }
  const q=queues.get(t.lot)
  if(q?.[0]===t)q.shift()
  p.passage=null
 }
 return {path,start,begin,walk,commit,handle}
})()
