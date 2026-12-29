// Local first-person directions. Nothing in this file owns a shipment,
// moves an actor or mutates the road graph. Rebuild only the active leg.
const Wayfinder=(()=>{
 const dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
 const bearing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
 const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x))
 const metres=d=>Math.round(d*StreetUnits.metres)
 const signs={
  straight:['Прямо','M12 21V4m-7 7 7-7 7 7'],
  left:['Налево','M18 21v-7q0-5-5-5H4m6-6L4 9l6 6'],
  right:['Направо','M6 21v-7q0-5 5-5h9m-6-6 6 6-6 6'],
  back:['Цель позади','M18 21V10a6 6 0 0 0-12 0v8m-4-4 4 5 5-5'],
  end:['На месте','M6 21V4m0 1c6-5 7 4 14-1v10c-7 5-8-4-14 1'],
  car:['К машине','M3 11l3-7h12l3 7v7H3ZM3 11h18M6 14h2m8 0h2M6 18v2m12-2v2'],
  walk:['Пешком','M15 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0ZM5 12l3-4 5-1 2 5 4 1M12 8l-2 6 5 2 1 5m-6-7-2 5-4 2'],
  lost:['Нет пути','M12 8v5m0 3v.4M2 20l10-17 10 17Z']
 }
 // Scene +X is left. Sample the polyline several metres either side of
 // a vertex so a row of short fillets gives one useful instruction.
 function turn(path,p,drive){
  const reach=StreetUnits.local(drive?6:2.5),step=StreetUnits.local(drive?.5:.23)
  const points=[drive?path[0]:p],length=[0]
  if(!points[0])return {key:'end'}
  for(const q of path){
   const len=dist(points.at(-1),q)
   if(len<step)continue
   points.push(q);length.push(length.at(-1)+len)
  }
  if(points.length<2)return {key:'end'}
  function toward(i,dir){
   let j=i+dir
   while(j>0&&j<points.length-1&&Math.abs(length[j]-length[i])<reach)j+=dir
   return dir>0?bearing(points[i],points[j]):bearing(points[j],points[i])
  }
  const front=wrap(toward(0,1)-p.yaw)
  if(Math.abs(front)>2.32)return {key:'back'}
  const side=a=>a>0?'left':'right'
  if(Math.abs(front)>.69)return {key:side(front)}
  for(let i=1;i<points.length-1;i++){
   const lead=metres(length[i])
   if(lead>(drive?100:34))break
   const angle=wrap(toward(i,1)-toward(i,-1))
   if(Math.abs(angle)<(drive?.55:.78))continue
   if(lead<=(drive?4:1)&&Math.abs(wrap(toward(i,1)-p.yaw))<.38)continue
   return {key:Math.abs(angle)>2.55?'back':side(angle),lead}
  }
  return {key:'straight'}
 }
 function arrival(t,key,title,active=false){
  t.key=key;t.title=title;t.active=active
 }
 function cue(t,p){
  const {key,lead}=turn(t.path,p,t.drive)
  const suffix=lead>(t.drive?4:1)?' · '+lead+' м':''
  arrival(t,key,signs[key][0]+suffix)
 }
 // Tangential offset follows the right-hand lane, and tapers at a bend.
 // Keep the original route (including edge references) for the map.
 function lane(path){
  let prev,way=[]
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],len=dist(a,b)
   if(len<.001)continue
   const dx=(b.x-a.x)/len,dz=(b.z-a.z)/len
   const off=Math.min(.133,(a.e||b.e)?.half*.43||.133)
   const x=-dz*off,z=dx*off
   if(prev){
    prev.x+=(x-(prev.x-a.x))*.5;prev.z+=(z-(prev.z-a.z))*.5
   }else way.push({x:a.x+x,z:a.z+z})
   way.push(prev={x:b.x+x,z:b.z+z})
  }
  return way
 }
 function doorstep(l,goal,radius=4){
  const d=l.district,p=l.player,car=l.car
  const open=q=>d.walkable(q.x,q.z,car)
  if(open(goal))return goal
  const start=bearing(goal,p)
  for(let n=1;n<=radius;n++)for(const k of [0,1,-1,2,-2,3,-3,4]){
   const a=start+Math.PI*k/4,r=StreetUnits.local(n)
   const q={x:goal.x+r*Math.sin(a),z:goal.z+r*Math.cos(a)}
   if(open(q))return q
  }
 }
 function entrance(l,i,v){
  const gate=Rooms.approach(l,i)
  if(!gate)return {goal:doorstep(l,v,13),marker:v}
  const goal=gate.spot&&l.district.walkable(gate.spot.x,gate.spot.z,l.car)?gate.spot:doorstep(l,gate.origin,5)
  return {goal,marker:gate.origin,door:true}
 }
 // A river can force an initial detour away from the goal. Use the
 // connected streets to identify crossings, then plan the approaches on
 // foot. Every segment still has to clear the player's actual obstacles.
 function* crossing(l,p,goal){
  const {d,district,car}=l
  const len=dist(p,goal)
  if(!d.bridges?.length||len<1.1)return
  const wet=(x,z)=>waterGap(d,x,z)<.03
  let blocked=false
  for(let i=.11;i<len;i+=.22){
   const x=p.x+(goal.x-p.x)*i/len,z=p.z+(goal.z-p.z)*i/len
   if(wet(x,z)&&!district.pavement(x,z,.14)){blocked=true;break}
  }
  if(!blocked)return
  const path=MayorDesk.roadGuide(district,goal)(p)?.path
  if(!path)return
  const stops=[]
  for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j],span=dist(a,b)
   if(span<.15)continue
   const dx=(b.x-a.x)/span,dz=(b.z-a.z)/span
   let lo,hi
   for(let s=.07;s<span;s+=.14)if(wet(a.x+dx*s,a.z+dz*s)){
    lo??=s;hi=s
   }
   if(lo==null)continue
   const mid=(lo+hi)*.5,x=a.x+dx*mid,z=a.z+dz*mid
   const road=district.near(x,z)?.r
   if(!road)continue
   // Prefer a pavement on the same side throughout a crossing. Piers
   // occasionally take up part of it, so never force a point into one.
   const point=k=>({x:x+dz*k,z:z-dx*k})
   const off=road.half+Math.min(.08,d.step*.032)
   const cost=q=>dist(stops.at(-1)||p,q)+dist(q,goal)
   const best=[point(off),point(-off)].sort((a,b)=>cost(a)-cost(b))
   const next=best.find(q=>district.walkable(q.x,q.z,car))
   if(next)stops.push(next)
   if(stops.length>8)return
  }
  if(!stops.length)return
  const route=[p]
  for(const b of [...stops,goal]){
   const a=route.at(-1)
   if(dist(a,b)<.03)continue
   const part=yield* ShoreTrip.walk(d,district,a,car,b,dist(a,b)<6?.077:.134)
   if(!part)return
   route.push(...part.slice(1))
  }
  return route
 }
 function* walkTo(l,p,goal){
  const start={x:p.x,z:p.z}
  const via=yield* crossing(l,start,goal)
  if(via)return via
  return yield* ShoreTrip.walk(l.d,l.district,start,l.car,goal)
 }
 function walking(l,t,p){
  const d=l.district,goal=t.goal
  const gap=goal?dist(p,goal):Infinity
  const near=dist(p,t.marker)
  if(t.board&&near<StreetUnits.local(4.725)||!t.board&&
    (t.door?Rooms.near(l)?.index===t.index||gap<StreetUnits.local(.8):gap<StreetUnits.local(2.7))){
   t.path=null;t.work=null;t.metres=0
   if(t.board)arrival(t,'car','За руль',true)
   else if(!t.door)arrival(t,'end','На месте',true)
   else if(Rooms.near(l)?.index===t.index)arrival(t,'end','У входа',true)
   else arrival(t,wrap(bearing(p,t.marker)-p.yaw)>0?'left':'right','К двери')
   return
  }
  if(!goal){
   t.path=null;t.metres=null
   arrival(t,'lost',t.board?'Нет машины':'Нет прохода')
   return
  }
  if(t.failed&&dist(p,t.failed)<.34)return
  if(!t.path&&!t.work){
   t.failed=null;t.metres=null;t.fine=false;t.next=0
   t.work=walkTo(l,p,goal)
   arrival(t,'walk','Ищу проход…')
  }
  if(t.work){
   const end=performance.now()+1.6
   do{
    const r=t.work.next()
    if(!r.done)continue
    if(!r.value&&!t.fine){
     t.fine=true;t.work=ShoreTrip.walk(l.d,d,p,l.car,goal,.083)
     return
    }
    t.work=null
    if(!r.value){
     t.failed={x:p.x,z:p.z};arrival(t,'lost','Нет прохода')
     return
    }
    t.path=r.value;t.next=0;break
   }while(performance.now()<end)
   if(t.work)return
  }
  if(t.next>l.elapsed)return
  const path=t.path
  while(path.length>1&&dist(p,path[1])<1.48&&ShoreTrip.clear(d,p,path[1],l.car))path.shift()
  if(dist(p,path[0])>1.67||!ShoreTrip.clear(d,p,path[0],l.car)){
   t.path=null;t.metres=null;arrival(t,'walk','Ищу проход…');return
  }
  let tail=p,total=0
  for(const q of path){total+=dist(tail,q);tail=q}
  t.metres=Math.max(1,metres(total))
  cue(t,p);t.next=l.elapsed+.123
 }
 // The nearest road projection can be further from a pump than the
 // service radius. Test a short fan of traversable steering arcs, with
 // actual car clearance. A blocked forecourt gets a bearing only.
 function forecourt(l,t,p,radius){
  const d=l.district,goal=t.marker
  const direct=dist(p,goal)
  const angle=wrap(bearing(p,goal)-p.yaw)
  const fallback=Math.abs(angle)>2.32?'back':Math.abs(angle)<.48?'straight':angle>0?'left':'right'
  let best=Infinity,way,key
  const dx=StreetUnits.local(.72),range=StreetUnits.local(radius-.56)
  if(direct<range+StreetUnits.local(16)){
   for(const turn of [0,.06,-.06,.12,-.12,.18,-.18]){
    let {x,z,yaw}=p
    const line=[]
    for(let i=1;i<=23;i++){
     const theta=turn*.72
     x+=dx*Math.sin(yaw+theta*.5);z+=dx*Math.cos(yaw+theta*.5)
     yaw+=theta
     if(!d.wheel(x,z,yaw))break
     line.push({x,z})
     const score=i+Math.abs(turn)*16
     if(score>=best)break
     if(dist({x,z},goal)>range||d.onCrossing(x,z))continue
     way=line;best=score;key=turn===0?'straight':turn>0?'left':'right'
     break
    }
   }
  }
  t.metres=way?Math.ceil(way.length*.72):metres(direct)
  t.path=way;t.approach=true
  arrival(t,key||fallback,radius===12?'К колонке':t.kind==='pickup'?'К складу':'К разгрузке')
 }
 function driving(l,t,p,road,range,inRange){
  if(t.next>l.elapsed)return
  t.next=l.elapsed+.121
  t.path=null;t.lane=null;t.metres=null;t.approach=false
  const stop=Math.abs(l.speed||0)<StreetUnits.local(.65)
  const appear=()=>arrival(t,stop?'end':'car',stop?(t.pin?'Дальше пешком':'На месте'):'Остановись',stop)
  if(inRange&&!t.trip){appear();return}
  const route=road()
  if(!route){arrival(t,'lost','Нет дороги');return}
  const path=route.path,a=path[0],b=path.at(-1)
  const left=route.metres-metres(b.off)
  if(t.trip){
   // No stop, boarding or doorstep interaction at a jurisdiction line.
   // Continue across the same shared gate into the next tangent frame.
   t.metres=Math.max(0,left)
   t.path=path;t.lane=lane(path)
   if(a.off>a.e.half+.205){
    const diff=wrap(bearing(p,a)-p.yaw)
    arrival(t,Math.abs(diff)>2.32?'back':Math.abs(diff)<.43?'straight':diff>0?'left':'right','К дороге')
   }else if(left<5)arrival(t,'straight','Через границу')
   else{
    cue(t,p)
    if(t.key==='back')t.title='Развернись'
   }
   return
  }
  if(t.pin&&left<9){appear();return}
  t.metres=route.metres
  if(!t.pin&&left-metres(a.off)<14&&dist(p,t.marker)<StreetUnits.local(range+17)){
   forecourt(l,t,p,range)
   return
  }
  if(a.off>a.e.half+.205){
   const diff=wrap(bearing(p,a)-p.yaw)
   arrival(t,Math.abs(diff)>2.32?'back':Math.abs(diff)<.43?'straight':diff>0?'left':'right','К дороге')
   return
  }
  if(left<5&&!t.pin){forecourt(l,t,p,range);return}
  t.path=path;t.lane=lane(path)
  cue(t,p)
 }
 function advance(l,dest,road,range,inRange){
  if(!dest||!l.ready||l.transition||l.shore||Rooms.active){l.guidance=null;return}
  const {q,v}=dest,drive=l.driving,p=drive?l.car:l.player
  const trip=dest.trip,board=!drive&&(!!trip||q.kind!=='pin')&&!inRange
  let t=l.guidance
  if(!t||t.map!==l.district||t.drive!==drive||t.kind!==q.kind||t.index!==q.i||t.board!==board||trip!==t.trip){
   t=l.guidance={index:q.i,kind:q.kind,drive,board,map:l.district,next:0,pin:q.kind==='pin',marker:v,trip}
   if(board){
    const c=l.car||l.parked?.hull
    if(c){t.marker=c;t.goal=doorstep(l,c)}
   }else if(!drive&&t.pin)Object.assign(t,entrance(l,q.i,v))
   l.hudAt=null;l.mapTime=-1
  }
  if(board&&!l.car&&!l.parked?.hull){t.path=null;arrival(t,'lost','Машина в другом городе');return}
  if(trip&&!v){t.path=t.lane=null;t.metres=null;arrival(t,'lost','Нет проезда');return}
  if(drive)driving(l,t,p,road,range,inRange)
  else if(!board&&!t.pin){
   t.path=null;t.metres=0;arrival(t,'end','На месте',true)
  }else walking(l,t,p)
 }
 return {advance,turn,signs}
})()
