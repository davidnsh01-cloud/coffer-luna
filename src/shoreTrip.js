// A voluntary, visit-local trip to an accessible stretch of water.
// No ownership, wallet, quest, cargo or world data changes on selection.
const ShoreTrip=(()=>{
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 function town(here){
  if(here.r>=0&&(here.river||here.hasLake))return here
  let best=null,cos=-2
  for(const c of land)if(c.river||c.hasLake){
   const score=c.v.dot(center)
   if(score>cos){cos=score;best=c}
  }
  return best
 }
 function clear(d,a,b,car){
  const n=Math.ceil(distance(a,b)/.039)
  for(let i=1;i<=n;i++){
   const x=a.x+(b.x-a.x)*(i/n),z=a.z+(b.z-a.z)*(i/n)
   if(!d.walkable(x,z,car))return false
  }
  return true
 }
 function push(heap,v){
  let i=heap.length
  while(i>0){
   const k=(i-1)>>1
   if(heap[k].score<=v.score)break
   heap[i]=heap[k];i=k
  }
  heap[i]=v
 }
 function pop(heap){
  const v=heap[0],b=heap.pop()
  if(heap.length){
   let i=0
   while(i*2+1<heap.length){
    let j=i*2+1
    if(j+1<heap.length&&heap[j+1].score<heap[j].score)j++
    if(heap[j].score>=b.score)break
    heap[i]=heap[j];i=j
   }
   heap[i]=b
  }
  return v
 }
 // Bound both the search and the work per animation frame. The heuristic
 // uses the real water profile, not the centreline or the town centroid.
 const directions=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]]
 function* walk(tile,d,p,car,goal,step=.134){
  if(!goal&&!tile.lake&&!tile.waterSegments?.length)return
  const origin={x:p.x,z:p.z},heap=[],visited=new Map()
  function put(i,j,from,cost){
   const key=i*65536+j,old=visited.get(key)
   if(old&&old.cost<=cost+.00001)return
   const x=origin.x+i*step,z=origin.z+j*step
   const v={i,j,x,z,from,cost,key}
   if(from&&!clear(d,from,v,car))return
   v.gap=goal?0:waterGap(tile,x,z,Infinity)
   // The lake's shore coordinate is normalised by the short radius.
   // Its gradient on the long axis can be too small for a useful search.
   const estimate=goal?distance(v,goal):tile.lake&&!tile.waterSegments?.length?
    distance(v,tile.lake.center):Math.abs(v.gap-.228)
   v.score=cost+estimate*1.69
   visited.set(key,v);push(heap,v)
  }
  put(0,0,null,0)
  for(let expanded=0;heap.length&&expanded<6200;){
   const v=pop(heap)
   if(visited.get(v.key)!==v)continue
   if(++expanded%8===0)yield
   const finish=goal?distance(v,goal)<.24&&clear(d,v,goal,car)
    :v.gap>=.135&&v.gap<.32&&!d.pavement(v.x,v.z,.03)&&d.walkable(v.x,v.z,car)
   if(finish){
    const raw=goal?[goal]:[]
    for(let u=v;u;u=u.from)raw.push(u)
    raw.reverse()
    // Remove grid corners only across a fully traversable segment.
    const path=[origin]
    for(let i=0;i<raw.length-1;){
     let j=Math.min(i+7,raw.length-1)
     while(j>i+1&&!clear(d,raw[i],raw[j],car))j--
     path.push({x:raw[j].x,z:raw[j].z})
     i=j
     if(path.length%8===0)yield
    }
    return path
   }
   const paved=d.pavement(v.x,v.z,-.042)
   for(const [a,b] of directions){
    const turn=v.from&&(v.i-v.from.i!==a||v.j-v.from.j!==b)
    put(v.i+a,v.j+b,v,v.cost+step*(a*b?Math.SQRT2:1)*(paved?1.22:1)+(turn?.024:0))
   }
  }
 }
 function finish(l){
  l.shore=null;l.hudAt=null;l.mapTime=-1
 }
 function replan(l,trip,p){
  trip.map=l.district
  trip.drive=l.driving
  trip.path=null;trip.arrived=trip.lost=false
  trip.work=l.driving&&trip.goal?null:walk(l.d,l.district,p,l.driving?null:l.car,trip.goal)
  trip.retry=!!trip.goal
  trip.solver=null;trip.next=0
  trip.label='Ищем берег…'
 }
 // Pick a pull-over on the approach side. Use the same vehicle envelope
 // and door clearance as StreetPlay. A free parking space is a suggestion,
 // never a reservation that would make pedestrians or other cars disappear.
 function pullOver(l,path){
  const d=l.district,{car,local}=StreetUnits
  const prev=d.barrier.contact
  try{
   for(let i=path.length-1;i>0;i--){
    const a=path[i-1],b=path[i],len=distance(a,b)
    if(len<.04)continue
    const u=(b.x-a.x)/len,v=(b.z-a.z)/len,yaw=Math.atan2(u,v)
    const r=d.near((a.x+b.x)/2,(a.z+b.z)/2,yaw)?.r
    if(!r)continue
    const side=Math.max(0,r.half-car.w/2-.022)
    for(let back=0;back<len;back+=.24){
     const x=b.x-u*back-v*side,z=b.z-v*back+u*side
     if(distance(b,path.at(-1))+back>2.1)return null
     if(!d.inside(x,z)||d.onCrossing(x,z)||waterGap(l.d,x,z,.5)<.46||!d.wheel(x,z,yaw))continue
     const slot={x,z,yaw},door=car.w/2+local(1.03)
     // Keep a walking margin, and check for a passing person at the door.
     const open=n=>d.walkable(x+v*n,z-u*n,slot)&&d.foot(x+v*n,z-u*n,slot)
     if(!open(door)&&!open(-door))continue
     return {i,slot}
    }
   }
  }finally{d.barrier.contact=prev}
  return null
 }
 function road(l,t,p){
  t.pull=false
  t.solver??=MayorDesk.roadGuide(l.district,t.goal)
  const result=t.solver(p)
  if(!result){t.path=null;t.label='Дальше пешком';return}
  const path=result.path
  // Back the suggested stop away from the water, not onto a bridge.
  const gap=q=>waterGap(l.d,q.x,q.z,.8)
  let last=path.at(-1)
  while(path.length>1&&gap(last)<.76){
   const prev=path.at(-2),n=Math.ceil(distance(prev,last)/.14)
   let moved=false
   for(let i=1;i<n;i++){
    const q={x:last.x+(prev.x-last.x)*i/n,z:last.z+(prev.z-last.z)*i/n}
    if(gap(q)>=.76){path[path.length-1]=last=q;moved=true;break}
   }
   if(moved)break
   last=path[path.length-2];path.pop()
  }
  const parking=pullOver(l,path)
  if(parking){
   path.length=parking.i
   path.push(parking.slot)
  }
  t.path=path
  t.pull=!!parking
 }
 const arrow=['↑','↖','←','↙','↓','↘','→','↗']
 function update(l){
  const t=l.shore
  if(!t)return
  if(t.id!==l.id){finish(l);return}
  const p=l.driving?l.car:l.player,d=l.district
  if(t.map!==d||t.drive!==l.driving)replan(l,t,p)
  if(t.work){
   const end=performance.now()+2
   do{
    const step=t.work.next()
    if(!step.done)continue
    t.work=null
    if(!step.value){
     if(t.retry){
      t.goal=null;replan(l,t,p)
     }else{t.lost=true;t.label='Нет прохода'}
     return
    }
    t.path=step.value;t.goal=t.path.at(-1);t.next=0
    break
   }while(performance.now()<end)
   if(t.work)return
  }
  if(t.lost||t.arrived||l.elapsed<t.next)return
  t.next=l.elapsed+.16
  if(l.driving)road(l,t,p)
  else{
   if(distance(p,t.goal)<.24&&waterGap(l.d,p.x,p.z,.5)<.47&&!d.pavement(p.x,p.z,-.05)){
    t.arrived=true;t.label='У воды · Снимок';t.path=null
    l.mapTime=-1;l.hudAt=null
    return
   }
   const path=t.path
   // A diagonal of seven grid cells exceeds 1.3 scene units. Always
   // advance past a reached waypoint, even at the longest diagonal.
   while(path.length>1&&(distance(p,path[0])<.11||distance(p,path[1])<1.47)&&clear(d,p,path[1],l.car))path.shift()
   if(distance(p,path[0])>1.64||!clear(d,p,path[0],l.car)){
    replan(l,t,p);return
   }
  }
  if(!t.path)return
  let from=p,metres=0,next
  for(const q of t.path){
   metres+=distance(from,q)*StreetUnits.metres
   if(!next&&(!l.driving||distance(p,q)>.76))next=q
   from=q
  }
  t.metres=Math.max(1,Math.round(metres))
  if(l.driving&&metres<11){
   // In a few towns the car starts at the bank. Do not put an arrow
   // toward the road centre or a crossing just to complete a short leg.
   if(!t.pull)t.path=null
   t.label=d.onCrossing(p.x,p.z)||waterGap(l.d,p.x,p.z,.5)<.27?'Найди место у края':'Дальше пешком'
   return
  }
  next??=from
  const angle=Math.atan2(next.x-p.x,next.z-p.z)-p.yaw
  const turn=arrow[((Math.round(angle*4/Math.PI)%8)+8)%8]
  if(l.driving&&turn==='↓'){t.label='↶ Цель позади';return}
  t.label=turn+(l.driving?(t.pull?' Стоянка':' По дороге'):' Берег')+' · '+t.metres+' м'
 }
 function draw(t,c,p,scale,pin=false){
  if(!t.path?.length)return
  c.save()
  if(pin){
   const aim=t.path.at(-1),dx=aim.x-p.x,dz=aim.z-p.z
   const factor=Math.min(132/Math.max(.001,Math.hypot(dx,dz)),scale)
   const x=(-Math.cos(p.yaw)*dx+Math.sin(p.yaw)*dz)*factor
   const y=(-Math.sin(p.yaw)*dx-Math.cos(p.yaw)*dz)*factor
   c.beginPath();c.arc(x,y,15,0,Math.PI*2)
   c.fillStyle='#8feff9';c.fill();c.strokeStyle='#102739';c.lineWidth=4;c.stroke()
   c.fillStyle='#102739';c.font='bold 22px system-ui';c.textAlign='center'
   c.fillText(t.drive&&t.pull?'P':'≈',x,y+7)
  }else{
   c.beginPath();c.moveTo(p.x,p.z)
   for(const q of t.path)c.lineTo(q.x,q.z)
   c.lineJoin='round';c.strokeStyle='#0d3147';c.lineWidth=12/scale;c.stroke()
   c.strokeStyle='#87f3ee';c.lineWidth=7/scale;c.stroke()
  }
  c.restore()
 }
 // A few low chevrons on the real street. Depth testing hides them behind
 // cars and buildings. The batch is absent until a trip is requested.
 let signs
 function render(parent,l){
  const t=l?.shore||l?.guidance,path=t?.lane||t?.path
  if(!path?.length||l.transition||l.parking||l.lookingBack||Rooms.active){
   if(signs)signs.visible=false
   return
  }
  if(!signs){
   const geo=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(5*12*3),3)
   geo.setAttribute('position',a.setUsage(T.DynamicDrawUsage))
   const mat=new T.MeshBasicMaterial({color:0x77fff4,transparent:true,opacity:.88,
    side:T.DoubleSide,forceSinglePass:true,depthWrite:false,toneMapped:false})
   signs=new T.Mesh(geo,mat);signs.name='shoreTrail';signs.renderOrder=13
   signs.frustumCulled=false;parent.add(signs)
  }
  signs.material.color.setHex(l.shore?0x77fff4:0xffcf66)
  const attr=signs.geometry.attributes.position,unit=StreetUnits.local(l.driving?.64:.31)
  let n=0,from=l.driving?l.car:l.player
  const pitch=StreetUnits.local(l.driving?7:2.7)
  let run=0,tail=from
  for(const q of path){run+=distance(tail,q);tail=q}
  // Keep arrows at fixed intervals from the destination instead of
  // dragging the whole strip along with the player's feet.
  let skip=run%pitch
  if(skip<pitch*.6)skip+=pitch
  for(const q of path){
   const len=distance(from,q)
   while(skip<len&&n<60){
    const u=(q.x-from.x)/len,v=(q.z-from.z)/len
    const x=from.x+u*skip,z=from.z+v*skip
    const height=l.district.floor(x,z).y+StreetUnits.local(.094)
    const point=(a,b)=>attr.setXYZ(n++,x+unit*(a*v+b*u),height,z+unit*(b*v-a*u))
    for(const side of [-1,1]){
     point(0,.7);point(side,-.18);point(side,-.59)
     point(0,.7);point(0,.25);point(side,-.59)
    }
    skip+=pitch
   }
   if(n>=60)break
   skip-=len;from=q
  }
  signs.visible=n>0;signs.geometry.setDrawRange(0,n);attr.needsUpdate=true
 }
 // Read just the next completed WebGL frame. No second render, persistent
 // drawing buffer or file upload. The player chooses whether to download it.
 let pending
 function postcard(img,link){
  const title=nameOf(id),clock=$('#walkTown span').textContent
  link.download='SELENE-'+id+'-'+clock.replace(':','')+'.png'
  pending=()=>{
   if(!img.isConnected||!dlg.open)return
   const photo=document.createElement('canvas'),scale=Math.min(1,1920/Math.max(cv.width,cv.height))
   const w=photo.width=Math.round(cv.width*scale),h=photo.height=Math.round(cv.height*scale)
   const g=photo.getContext('2d'),u=Math.min(w,h)/440
   g.drawImage(cv,0,0,w,h)
   const fade=g.createLinearGradient(0,h-135*u,0,h)
   fade.addColorStop(0,'rgba(6,20,35,0)')
   fade.addColorStop(1,'rgba(6,20,35,.86)')
   g.fillStyle=fade;g.fillRect(0,h-135*u,w,135*u)
   g.translate(25*u,h-23*u);g.scale(u,u)
   g.fillStyle='#b4f5e5';g.font='bold 13px system-ui'
   g.fillText('S E L E N E     /     '+clock,0,-38)
   g.font='600 30px system-ui';g.fillStyle='#fffcf1'
   g.fillText(title,0,0,w/u-50)
   photo.toBlob(blob=>{
    if(!blob||!img.isConnected||!dlg.open)return
    const url=URL.createObjectURL(blob)
    img.src=link.href=url;link.hidden=false
    dlg.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})
   },'image/png')
  }
  dirty=true;wakeWorld()
 }
 function afterFrame(){
  if(!pending)return
  const read=pending;pending=null;read()
 }
 return {town,walk,clear,finish,update,draw,render,postcard,afterFrame}
})()
