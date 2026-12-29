// First-person visits are local presentation state, never part of a save or
// a network command. Only the current storey owns renderable resources.
const Rooms=(()=>{
 const pi=Math.PI,M=StreetUnits.metres,clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let active=null,ui,host
 function gates(s){
  const works=s.d.works||[]
  if(s.gates?.works===works&&s.gates.count===works.length&&s.gates.district===s.district)return s.gates.list
  const list=[]
  for(const site of works){
   const index=site.index,lot=s.d.lots[index],e=lot?.entryPlan
   if(!e||!lot.k||isPark(lot.k))continue
   const origin=V(e.x,e.sill,e.z).applyMatrix4(site.base)
   if(site.pop&&s.d.popGroup)origin.add(s.d.popGroup.position)
   const front=V(e.dx,0,e.dz).transformDirection(site.base)
   const right=V(front.z,0,-front.x)
   list.push({site,index,lot,k:lot.k,origin,front,right})
  }
  s.gates={works,count:works.length,district:s.district,list};return list
 }
 function approach(s,index){
  const g=gates(s).find(g=>g.index===index)
  if(g)return {origin:g.origin,spot:threshold(s,g)}
 }
 function near(s){
  if(!s?.ready||s.driving||s.jump||s.transition||s.crossing||active)return null
  const p=s.player,dx=Math.sin(p.yaw),dz=Math.cos(p.yaw)
  let best=Infinity,found=null
  for(const g of gates(s)){
   const x=(p.x-g.origin.x)*M,z=(p.z-g.origin.z)*M
   if(Math.abs(x)>2.63||Math.abs(z)>2.63)continue
   const distance=x*g.front.x+z*g.front.z,offset=Math.abs(x*g.right.x+z*g.right.z)
   if(distance<-.06||distance>2.29||offset>1.094)continue
   if(distance>.54&&dx*x+dz*z>-.323*Math.hypot(x,z))continue
   const cost=distance+.72*offset
   if(cost<best){best=cost;found=g}
  }
  return found
 }
 function threshold(s,g){
  for(const meters of [1.286,.857,1.651,.52,1.963,2.38,2.802,3.46])for(const across of [0,.342,-.342,.688,-.688]){
   const x=g.origin.x+(meters*g.front.x+across*g.right.x)/M
   const z=g.origin.z+(meters*g.front.z+across*g.right.z)/M
   if(s.district.foot(x,z,s.car))return {x,z,yaw:Math.atan2(g.origin.x-x,g.origin.z-z),pitch:-.169}
  }
  // A parked vehicle or passing bus can occupy the landing. Search the
  // same frontage before using a safe shoulder near the bottom step.
  const reach=g.lot.stoop?.reach||0
  for(const ring of [1,2,3,4,5,6]){
   const depth=Math.min(7.2,2.2+ring*.83+reach*.35)
   for(let m=.47;m<=depth;m+=.314)for(const sign of [1,-1]){
    const side=sign*(.82+(ring-1)*.391)
    const x=g.origin.x+(m*g.front.x+side*g.right.x)/M
    const z=g.origin.z+(m*g.front.z+side*g.right.z)/M
    if(s.district.foot(x,z,s.car))return {x,z,yaw:Math.atan2(g.origin.x-x,g.origin.z-z),pitch:-.169}
   }
  }
  return null
 }
 function request(s,g,fromCard=false){
  if(!g||s.crossing||s.driving)return false
  const spot=fromCard?threshold(s,g):null
  if(fromCard&&!spot)return false
  if(spot){
   s.player=spot;s.walkY=null;s.mapTime=-1
  }
  host.release()
  s.jump=null;s.transition=null;s.until=0
  // A local visitor operates the leaf even when the simulation is paused.
  if(s.door&&s.door!==g.site)s.door.guestOpen=0
  s.door=g.site
  WorldAudio.play('door');s.crossing={g,delay:fromCard?.126:.448}
  if(ui?.shade&&!reduced.matches){
   ui.shade.style.transitionDuration=fromCard?'.089s':'.149s'
   ui.shade.style.transitionDelay=fromCard?'0s':'.191s'
   ui.shade.style.opacity='1'
  }
  // The browser may still need to link interior shaders on a first visit.
  // Show the destination while the door moves, before starting the build.
  host.msg('Входим  ·  '+E.types[g.k][0]+'  ·  № '+(g.index+1),s.crossing.delay+.18)
  return true
 }
 function advance(s,dt){
  if(s.address!=null){
   const index=s.address;s.address=null
   const g=gates(s).find(g=>g.index===index)
   if(!request(s,g,true))host.msg('Этот вход больше недоступен')
  }
  if(!s.crossing){
   if(s.door){
    s.door.guestOpen=Math.max(0,(s.door.guestOpen||0)-2.38*dt)
    if(!s.door.guestOpen)s.door=null
   }
   return false
  }
  const trip=s.crossing
  trip.g.site.guestOpen=Math.min(1,(trip.g.site.guestOpen||0)+2.875*dt)
  trip.delay-=dt
  if(trip.delay>0)return true
  s.crossing=null
  if(!valid(s,trip.g)){reveal();return false}
  enter(s,trip.g);return !!active
 }
 function valid(s,g){
  return s.d.lots[g.index]===g.lot&&g.lot.k===g.k&&cur().lots[g.index]?.[0]===g.k&&s.d.works.includes(g.site)
 }
 // An open garage is walkable but not a valid window view. Try nearby
 // bays along the same facade and retain its direction and floor height.
 // This uses the collision index, never another render or depth readback.
 function windowOrigin(r,n,center,extent,normal,near){
  const {d,district}=r.s
  const origin=center.clone().addScaledVector(normal,-extent*.962)
  const height=(1.66+(n-1)*2.88)/M
  const floor=p=>Math.max(r.g.origin.y,surface(p,.012).y)+height
  origin.y=floor(origin)
  const garages=(d.carGates||[]).filter(g=>g.origin&&g.width&&origin.y<g.origin.y+g.roof+.118&&
   (origin.x-g.origin.x)**2+(origin.z-g.origin.z)**2<(extent+g.depth+.956)**2)
  if(n>1&&!garages.length)return origin
  const side=V(normal.z,0,-normal.x)
  let best=origin,score=Infinity
  function obstruction(x,z){
   for(const g of garages){
    const a=x-g.origin.x,b=z-g.origin.z,u=a*g.axis.x+b*g.axis.z
    if(u>-.026&&u<g.depth+.026&&Math.abs(a*g.axis.z-b*g.axis.x)<g.width*.5+.034)return 2
   }
   return n===1&&district.walls(x,z,.014)?1:0
  }
  for(const f of [0,.24,-.24,.477,-.477,.683,-.683,.828,-.828]){
   const p=origin.clone().addScaledVector(side,extent*f)
   let cost=Math.abs(f)*1.34
   for(const a of [0,.28,-.28,.62,-.62]){
    const dx=-normal.x+a*side.x,dz=-normal.z+a*side.z
    for(const t of [near+.004,near+.076,near+.173,near+.306,near+.455]){
     const block=obstruction(p.x+t*dx,p.z+t*dz)
     if(!block)continue
     cost+=block*(1.06-Math.abs(a))/(.1+t*t*9)
     break
    }
    if(cost>=score)break
   }
   if(cost<score){best=p;score=cost}
   if(score===0)break
  }
  best.y=floor(best)
  return best
 }
 // Reuse the two targets between floors. Refresh only on arrival and
 // large solar changes. No traffic ticks or screen passes for a window.
 function views(r,n){
  const s=r.s,g=r.g,scale=StreetUnits.scale
  const lite=handheld||StreetLens.lite,size=StreetLens.lite?576:handheld?768:1536,m=s.d.root.matrix
  // Avoid capturing flowers, window boxes and eaves from inside the
  // geometry. Both cameras must use the same near plane in district units.
  const near=(r.k===2?1.85:1.12)/M
  const lens=new T.PerspectiveCamera(91,16/9,near*scale,46*scale)
  const survey=new T.PerspectiveCamera(91,16/9,near,46)
  const at=V().setFromMatrixPosition(g.site.base)
  if(g.site.pop&&s.d.popGroup)at.add(s.d.popGroup.position)
  const u=V().setFromMatrixScale(g.site.base)
  const previous=renderer.getRenderTarget(),shadows=renderer.shadowMap.needsUpdate
  try{
   setCityIllumination(r.viewDay)
   renderer.shadowMap.needsUpdate=false
   CityAtmosphere.windowLight(s.d,r.viewDay)
   for(let i=0;i<2;i++){
    const v=i?g.right:g.front
    const pos=windowOrigin(r,n,at,Math.max(u.x,u.z),v,near)
    lens.position.copy(pos.applyMatrix4(m)).multiplyScalar(scale)
    lens.up.copy(lens.position).normalize()
    lens.lookAt(lens.position.clone().addScaledVector(v.clone().transformDirection(m),-1))
    const rt=r.views[i]??=new T.WebGLRenderTarget(size,Math.round(size*9/16),{samples:lite?0:Math.min(2,renderer.capabilities.maxSamples)})
    lens.updateMatrixWorld(true)
    survey.position.copy(lens.position).divideScalar(scale)
    survey.quaternion.copy(lens.quaternion);survey.updateMatrixWorld(true)
    host.skyAt(survey,r.viewDay)
    Sight.windowView(s.d,survey)
    StreetLamps.project(s.d,lens)
    renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,lens)
   }
  }finally{
   renderer.setRenderTarget(previous);renderer.shadowMap.needsUpdate=shadows
   host.skyAt(StreetPlay.localEye(),r.viewDay)
   Sight.windowView(s.d,StreetPlay.localEye())
  }
 }
 function enter(s,g){
  SnowWorld.hide()
  const l=cur().lots[g.index]?.[1]||1
  const r={
   s,g,id:s.id,k:g.k,l,level:1,floors:g.site.storeys||1,
   front:g.front,right:g.right,inverse:s.d.root.matrix.clone().invert(),
   eye:new T.PerspectiveCamera(68,1,.023,61),p:{},views:[],viewDay:sunlight(center),
   lighting:new Map(),bulbs:new Map(),key:s.id*31+g.index*241,time:0,until:0,travel:0,
   leave,light,lift,sit,post,read,drink,transit,
   paper:()=>read('Вести · '+nameOf(s.id),RoomPlans.news()),lastMap:-1
  }
  active=r
  try{
   host.release();load(r,1)
   ui.hud.classList.add('inside')
   ui.reset.textContent='На улицу';ui.reset.title='Выйти на улицу · Esc'
   ui.leave.textContent='К карте'
   ui.jump.hidden=true;ui.light.hidden=false
   ui.keys.innerHTML='<span><kbd>E</kbd> действие</span><span><kbd>M</kbd> план</span><span><kbd>L</kbd> свет</span><span><kbd>B</kbd> мэр</span><span><kbd>Tab</kbd> курсор</span>'
   ui.map.setAttribute('aria-label','Открыть план этажа');ui.map.title='План этажа · M'
   step(s,0,()=>0)
   post(!r.spec.powered?E.types[r.k][3]?'Отопление дровами · нет электричества':'Нет электричества · проверь сеть':r.spec.main+'    ·    Участок '+(g.index+1),1.9)
  }catch(error){
   teardown()
   console.error('Interior failed',error)
   host.msg('Не удалось открыть помещение')
  }
 }
 function load(r,n,walking=false){
  r.viewDay=sunlight(center)
  const plan=Tenant.shell(RoomPlans.plan(r.k,r.l,r.floors,n,r.key),cur().properties?.[r.g.index],r.g.index)
  // Only remember switch positions while visiting this building.
  if(!r.bulbs.has(n))r.bulbs.set(n,new Map())
  const spec={...plan,address:r.g.index,id:r.id,bulbs:r.bulbs.get(n),carModel:host.carModel,front:r.front,right:r.right,inverse:r.inverse,views:r.views,viewDay:r.viewDay,
   powered:r.s.d.power?.served[r.g.index]!==false,
   on:r.s.d.power?.served[r.g.index]!==false&&(r.lighting.get(n)??true),post,time:r.time}
  views(r,n)
  const kit=RoomPlans.build(spec)
  r.K?.dispose()
  r.K=kit;r.spec=spec;r.level=n;r.lastMap=-1;r.sitting=null;r.cup=null;r.parcel=null;r.target=null
  r.planRevision=cur().properties?.[r.g.index]?.rev
  r.rooms=zones(r)
  if(!walking)Object.assign(r.p,{x:plan.cx,z:plan.depth-.938,yaw:pi+.08,pitch:-.112,forward:0,strafe:0,hop:0,speedY:0})
  ui.town.textContent=E.types[r.k][0]
  ui.info.hidden=ui.act.hidden=true
  ui.cam.hidden=r.floors===1
  ui.cam.textContent='Этажи  ↕'
  ui.time.textContent='Этаж '+n+' / '+r.floors
  ui.light.textContent=spec.on?'Свет  ●':'Свет  ○'
  if(!spec.powered)ui.light.textContent='Нет сети'
  if(walking)post(n+' этаж  ·  '+spec.main,1.504)
 }
 function reveal(){
  if(!ui?.shade||ui.shade.style.opacity!=='1')return
  ui.shade.style.transitionDuration='.217s';ui.shade.style.transitionDelay='0s'
  ui.shade.style.opacity='0'
 }
 function teardown(){
  reveal()
  const r=active,s=r?.s||StreetPlay.state
  if(s?.door){s.door.guestOpen=0;s.door=null}
  if(!r)return
  active=null
  r.K?.dispose()
  for(const rt of r.views)rt.dispose()
  r.views.length=0
  ui.hud.classList.remove('inside')
  ui.panel.hidden=true;ui.content.replaceChildren()
  ui.light.hidden=ui.cam.hidden=true
  ui.cam.innerHTML='Камера <span class="kb">V</span>'
  r.s.hudMinute=null
  ui.reset.innerHTML='К старту <span class="kb">R</span>';ui.reset.title='Вернуться к машине'
  ui.leave.innerHTML='К карте <span class="kb">Esc</span>'
  ui.town.textContent=nameOf(r.s.id);ui.time.textContent=''
  ui.map.setAttribute('aria-label','Масштаб карты улиц');ui.map.title='Масштаб карты · M'
  ui.place.textContent=''
  ui.place.classList.remove('shopTask')
  ui.act.dataset.prompt=''
  renderer.shadowMap.needsUpdate=true
  host.release();host.refresh()
  r.s.mapTime=-1;r.s.until=0;r.s.walkY=null
 }
 function leave(){
  WorldAudio.play('door');const {s,g}=active
  teardown()
  if(valid(s,g)){
   if(!s.district.foot(s.player.x,s.player.z,s.car))s.player=threshold(s,g)||s.player
   s.player.yaw=Math.atan2(g.front.x,g.front.z);s.player.pitch=-.074
   s.door=g.site;g.site.guestOpen=1
  }
 }
 function post(message,seconds=2){
  if(active){active.until=active.time+seconds;ui.info.hidden=false;ui.info.textContent=message}
 }
 // The LAN owner can move furniture while a visitor is inside. Apply the
 // approved plan to this floor, and rebuild the outdoor tile on departure.
 // Never retain an old collider, or leave someone's feet inside a new one.
 function refreshGuest(tile){
  const r=active
  if(!online||!r||tile!==r.s.d||r.id!==id||!r.spec.custom)return false
  const i=r.g.index,town=cur(),prop=town.properties?.[i]
  if(!prop||prop.kind!==r.k||prop.owner===uid||town.lots[i]?.[1]!==r.l)return false
  tile.power=E.stats(town,s).electric
  if(r.planRevision!==prop.rev){
   const {x,z,yaw,pitch}=r.p
   ui.panel.hidden=true;ui.content.replaceChildren()
   load(r,r.level)
   const clear=canStand(r,x,z)
   if(clear)Object.assign(r.p,{x,z,yaw,pitch})
   post(clear?'Хозяин изменил обстановку':'План изменился · ты у входа',2.3)
  }
  supply(tile.power.served[i]!==false)
  tile.pendingWires=true
  return true
 }
 function supply(on){
  const r=active
  if(!r||on===r.spec.powered)return
  r.spec.powered=on;r.spec.on=on&&(r.lighting.get(r.level)??true)
  for(const l of r.K.lamps)l.on=on&&(r.spec.bulbs.get(l.key)??r.spec.on)
  ui.light.textContent=on?(r.spec.on?'Свет  ●':'Свет  ○'):'Нет сети'
  post(on?'Питание восстановлено':'Электричество отключено')
 }
 function light(){
  const r=active
  if(!r)return
  if(!r.spec.powered)return post('Нет питания. Проведи линию в меню «Сети».')
  WorldAudio.play('switch');r.spec.on=!r.spec.on;r.lighting.set(r.level,r.spec.on)
  r.spec.bulbs.clear()
  for(const l of r.K.lamps)l.on=r.spec.on
  ui.light.textContent=r.spec.on?'Свет  ●':'Свет  ○'
 }
 function sit(x,z,yaw,height){
  const r=active
  WorldAudio.play('sit');r.sitting={x,z,yaw,height,pitch:-.176}
  r.p.forward=r.p.strafe=0
 }
 // First-person prop. Everything, including the fingers inside the handle,
 // follows a single grip and shares the room lighting. Reused on this floor.
 function drink(from){
  WorldAudio.play('cup')
  const r=active,K=r.K
  if(!r.cup){
   const grip=new T.Group()
   K.scene.add(grip)
   const part=(shape,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{
    const o=K.animated(shape,c,x,y,z,w,h,d)
    o.rotation.set(rx,ry,rz);grip.add(o)
    return o
   }
   const milk=K.theme.milk,skin=MayorDesk.skin,gold='#d59542'
   part('mug',milk,0,0,0,.109,.111,.109)
   part('tube',gold,0,.049,0,.1096,.004,.1096)
   part('disc','#be7843',0,.043,0,.098,.0021,.098)
   part('disc','#653622',-.001,.0441,.001,.087,.0017,.087)
   part('hoop',milk,.063,.002,-.005,.085,.083,.081)
   part('ball',skin,.119,-.013,.031,.065,.088,.064,-.252,0,.141)
   part('ball',skin,.099,.009,.043,.035,.065,.031,-.254,0,.649)
   part('ball',skin,.079,.033,.042,.026,.048,.025,.156,-.11,1.01)
   part('ball','#e1ae8e',.071,.0397,.05,.017,.018,.011,.147,0,1.19)
   for(let i=0;i<4;i++){
    const h=.013-.017*i,x=.083+.005*i
    part('ball',skin,x+.019,h,-.008,.048,.021,.024,.073,.293,.042)
    part('ball',skin,x+.002,h,.006,.021,.019,.038,.189,-.419,.141)
   }
   part('ball',skin,.157,-.048,.063,.065,.144,.059,-.565,.091,.73)
   part('tube','#e7ddc8',.176,-.065,.079,.077,.036,.077,-.59,0,.731)
   const sleeve=part('tube',MayorDesk.dye||'#224349',.261,-.155,.169,.099,.302,.099,-.59,0,.732)
   part('tube','#315e61',.186,-.074,.089,.104,.056,.104,-.59,0,.732)
   r.cup={grip,sleeve,wrist:V(.185,-.075,.088),elbow:V(),up:V(0,1,0),origin:V(),hand:V(),rot:new T.Quaternion(),euler:new T.Euler()}
  }
  r.cup.origin.copy(from)
  r.cup.until=r.time+2.876
  post('Горячий кофе',1.48)
 }
 function sip(r){
  const {grip,origin,hand,rot,euler,until}=r.cup
  const u=clamp(1-(until-r.time)/2.876,0,1)
  grip.visible=u<1
  if(!grip.visible)return
  const take=smooth(0,.214,u)*(1-smooth(.807,1,u))
  const lift=smooth(.231,.527,u)*(1-smooth(.584,.814,u))
  const portrait=r.eye.aspect<.86
  hand.set(portrait?-.021+.008*lift:.131-.094*lift,(portrait?-.127:-.188)+.077*lift+.037*Math.sin(take*pi),
   portrait?-.434+.168*lift:-.351+.157*lift)
  hand.applyMatrix4(r.eye.matrixWorld)
  grip.position.copy(origin).lerp(hand,take)
  rot.setFromEuler(euler.set(.041+lift*.159,-.155+.224*lift,.008+.022*lift,'YXZ')).premultiply(r.eye.quaternion)
  grip.quaternion.identity().slerp(rot,take)
  // Keep the arm connected when reaching all the way out to the machine.
  const {sleeve,wrist,elbow,up}=r.cup
  elbow.set(.321,-.421,-.058).applyMatrix4(r.eye.matrixWorld)
  grip.worldToLocal(elbow)
  sleeve.position.lerpVectors(wrist,elbow,.5)
  elbow.sub(wrist)
  sleeve.scale.y=elbow.length()+.009
  sleeve.quaternion.setFromUnitVectors(up,elbow.normalize())
 }
 function transit(title){
  const r=active,q=Regional.info({c:{id:r.id}}),station=q?.stops?.find(v=>v.i===r.g.index)
  const p=r.k===26?q?.field:station
  const lines=(p?.lines||[]).slice(0,7).map(l=>{
   const label=stop=>stop.charter?'Региональный рейс':nameOf(stop.id)
   return label(l.a)+'  →  '+label(l.b)
  })
  read(title+' · '+nameOf(r.id),lines.length?lines:['Сейчас нет активных маршрутов'])
 }
 function panel(title){
  if(ui.panel.hidden)StreetPlay.pauseFor(ui.panel)
  ui.panel.classList.remove('blueprint');ui.content.replaceChildren()
  ui.heading.textContent=title;ui.panel.hidden=false;ui.content.scrollTop=0
  host.release();active.p.forward=active.p.strafe=0
 }
 function read(title,lines){
  WorldAudio.play('paper')
  panel(title)
  for(const line of lines){
   const p=document.createElement('p')
   p.textContent=line;ui.content.append(p)
  }
 }
 function lift(){
  const r=active
  if(!r||r.floors===1)return
  panel('Выбери этаж')
  const grid=document.createElement('div')
  grid.className='roomFloors'
  for(let n=r.floors;n>=1;n--){
   const b=document.createElement('button')
   const destination=RoomPlans.describe(RoomPlans.plan(r.k,r.l,r.floors,n,r.key))
   b.title=destination.main
   const number=document.createElement('b'),label=document.createElement('span')
   number.textContent=n;label.textContent=b.title
   b.append(number,label)
   b.setAttribute('aria-label',n+' этаж · '+b.title)
   b.disabled=n===r.level
   b.onclick=()=>{
    if(active!==r)return
    closePanel()
    WorldAudio.play('lift');load(r,n);post(n+' этаж  ·  '+r.spec.main,1.538)
   }
   grid.append(b)
  }
  ui.content.append(grid)
 }
 function closePanel(){ui.panel.hidden=true;host.release()}
 function back(){
  if(!ui.panel.hidden)closePanel()
  else if(active.sitting)active.sitting=null
  else leave()
 }
 function aim(dx,dy){
  if(!active||!ui.panel.hidden)return
  const p=active.sitting||active.p
  p.yaw-=dx;p.pitch=clamp(p.pitch-dy,-1.324,1.209)
 }
 function canStand(r,x,z){
  const {width:W,depth:Z}=r.spec,rad=.209
  if(Math.abs(x)>W-rad-.082||Math.abs(z)>Z-rad-.082)return false
  for(const q of r.K.solid){
   const a=x-clamp(x,q.a,q.b),b=z-clamp(z,q.c,q.e)
   if(a*a+b*b<rad*rad)return false
  }
  return true
 }
 function height(spec,x,z){
  const {stairs,mid,foot,returnZ:turn,H,rightEdge:R}=spec
  if(!stairs||x<R||z>=foot||z<turn-1.275)return 0
  return (x<mid?1:-1)*.5*H*clamp((foot-z)/(foot-turn),0,1)
 }
 function move(r,dt,press){
  const p=r.p
  const forward=press('KeyW','ArrowUp')-press('KeyS','ArrowDown')
  const side=press('KeyA')-press('KeyD'),turn=press('ArrowLeft')-press('ArrowRight')
  if(r.sitting){
   r.sitting.yaw+=turn*dt*1.92
   if(!forward&&!side)return
   r.sitting=null
  }
  p.yaw+=turn*dt*1.92
  const gain=(1.883+1.607*press('ShiftLeft','ShiftRight'))/Math.max(1,Math.hypot(forward,side))
  const response=1-Math.exp(-dt*14)
  p.forward+=(gain*forward-p.forward)*response
  p.strafe+=(gain*side-p.strafe)*response
  const sn=Math.sin(p.yaw),cs=Math.cos(p.yaw),x=p.x+dt*(sn*p.forward+cs*p.strafe),z=p.z+dt*(cs*p.forward-sn*p.strafe)
  const beforeX=p.x,beforeZ=p.z
  if(canStand(r,x,p.z))p.x=x
  if(canStand(r,p.x,z))p.z=z
  const {stairs,returnZ:back,mid}=r.spec
  if(stairs&&p.z<back&&p.z>back-1.275&&(p.x<mid)!==(beforeX<mid)){
   const n=r.level+(p.x>=mid?1:-1)
   if(n>=1&&n<=r.floors)load(r,n,true)
   else p.x=beforeX
  }
  const d=Math.hypot(p.x-beforeX,p.z-beforeZ)
  r.travel+=d;p.speed=d/dt
  if(p.hop>0||p.speedY>0){
   p.hop=Math.max(0,p.hop+p.speedY*dt-4.905*dt*dt)
   p.speedY=p.hop>0?p.speedY-9.81*dt:0
  }
 }
 function jump(){
  if(active.sitting||!ui.panel.hidden)return
  const p=active.p
  if(!p.hop&&!p.speedY)p.speedY=2.65
 }
 function nearby(r){
  const p=r.p,sn=Math.sin(p.yaw),cs=Math.cos(p.yaw)
  let best=Infinity,found=null
  for(const o of r.K.points){
   if(o.role==='coffee'&&r.cup?.until>r.time||o.enabled&&!o.enabled())continue
   if(r.parcel&&!['stock','box','exit','switch'].includes(o.role))continue
   const x=o.x-p.x,z=o.z-p.z,d=Math.hypot(x,z)
   if(d>o.r||Math.abs(o.y-1.45-height(r.spec,p.x,p.z))>1.566)continue
   const dir=(sn*x+cs*z)/Math.max(.01,d)
   if(dir<.315&&d>.484||dir<-.34)continue
   let hidden=false
   for(const w of r.K.solid)if(w.wall&&w!==o.self){
    const ax=(w.a-p.x)/(x||1e-8),bx=(w.b-p.x)/(x||1e-8)
    const az=(w.c-p.z)/(z||1e-8),bz=(w.e-p.z)/(z||1e-8)
    if(Math.max(0,Math.min(ax,bx),Math.min(az,bz))<Math.min(.949,Math.max(ax,bx),Math.max(az,bz))){hidden=true;break}
   }
   if(hidden)continue
   const angle=Math.atan2(o.y-1.60,d)
   const cost=.64*d+1.64*(1-dir)+.47*Math.abs(angle-p.pitch)+(o.role==='seat'?.122:0)
   if(cost<best){best=cost;found=o}
  }
  return found
 }
 function action(){
  const r=active
  if(!ui.panel.hidden){closePanel();return}
  if(r.sitting){r.sitting=null;return}
  const point=nearby(r)
  if(point){point.fn(r);return}
  post('Подойди к золотой точке на плане',1.713)
 }
 // Use the same partition coordinates as the shell, including the side
 // suite and fixed stair core. Room names follow the furniture on each floor.
 function zones(r){
  const s=r.spec,{width:W,depth:Z,divider:D,hall:z,rightEdge:R,cx:X}=s
  const rooms=[]
  const add=(name,x0,y0,x1,y1)=>rooms.push({name,x0,y0,x1,y1})
  if(s.custom)return [{name:s.main,x0:-W,y0:-Z,x1:W,y1:Z}]
  if(s.stairs)add('Лестница',R,-Z,W,Z)
  if(s.foyer)add(s.kind==='home'?'Прихожая':'Тамбур',X-1.344,Z-1.61,X+1.344,Z)
  add(s.left,-W,-Z,D,z);add(s.rightRoom,D,-Z,R,z)
  if(s.wing){
   add(s.wingName||'Боковой зал',-W,z,s.wingLeft,Z)
   if(s.layout===5)add(s.kind==='home'?'Зона отдыха':'Правое крыло',s.wingRight,z,R,Z)
  }
  const x0=s.wing?s.wingLeft:-W,x1=s.wing&&s.layout===5?s.wingRight:R
  add(s.main,x0,z,x1,Z)
  return rooms
 }
 function locate(r){
  const p=r.sitting||r.p
  return r.rooms.find(a=>p.x>=a.x0&&p.x<=a.x1&&p.z>=a.y0&&p.z<=a.y1)||r.rooms.at(-1)
 }
 // The counter, shelf and hatch already know their interactive positions.
 // Only the owner gets a work marker. Never add targets to the simulation.
 function shopTask(r){
  if(!r.spec.custom||r.sitting||!r.K.register)return
  const f=cur().properties?.[r.g.index]
  if(f?.owner!==uid)return
  const sale=!!(f.open&&f.queue?.length&&!f.auto&&r.spec.powered)
  const role=r.parcel?'stock':sale?'till':f.byHand&&f.boxed?.some(Boolean)?'box':''
  if(!role)return
  const p=r.p
  let o,closest=Infinity
  for(const q of r.K.points)if(q.role===role){
   const d=(q.x-p.x)**2+(q.z-p.z)**2
   if(d<closest){o=q;closest=d}
  }
  if(!o)return
  const desk=role==='till'&&r.K.clerkPoint
  const atDesk=desk&&Math.hypot(desk.x-p.x,desk.z-p.z)<.55
  const marker=desk&&!atDesk?desk:o
  const x=marker.x-p.x,z=marker.z-p.z
  const dir=Math.round((p.yaw-Math.atan2(x,z))*4/pi)
  const name=role==='box'?'Коробки':role==='stock'?'Стеллаж':desk&&!atDesk?'За кассу':'Касса'
  const ready=r.target===o&&marker===o
  return {marker,name,caption:ready?role==='till'?'Касса · '+f.queue.length+' в очереди':name+' · рядом':
   '↑↗→↘↓↙←↖'[dir&7]+' '+name+' · '+Math.max(1,Math.round(Math.hypot(x,z)))+' м'}
 }
 function floorMap(){
  const r=active
  if(!r)return
  if(!ui.panel.hidden){closePanel();return}
  panel('План этажа')
  ui.panel.classList.add('blueprint')
  const canvas=document.createElement('canvas'),legend=document.createElement('div'),note=document.createElement('div')
  canvas.width=canvas.height=824;canvas.setAttribute('aria-label','План комнат и выходов')
  legend.className='planRooms';note.className='planDetails'
  const s=r.spec
  note.textContent='Этаж '+s.level+' / '+s.floors+'   ·   '+s.area+' м²   ·   '+s.style
  const here=locate(r)
  r.rooms.forEach((place,n)=>{
   const row=document.createElement('span'),key=document.createElement('b')
   key.textContent=n+1
   row.append(key,place.name);if(place===here)row.className='current'
   legend.append(row)
  })
  const foot=document.createElement('div')
  foot.className='planMarks'
  foot.innerHTML='<span>Вы здесь</span><span>Действие</span><span>'+(r.level===1?'Выход':'Лифт')+'</span>'
  const job=shopTask(r)
  if(job){
   const marker=document.createElement('span')
   marker.className='shopTask';marker.textContent=job.name
   foot.lastElementChild.before(marker)
  }
  ui.content.append(note,canvas,legend,foot)
  hudMap(r,canvas,job)
 }
 function hudMap(r,canvas=ui.map,job=shopTask(r)){
  const large=canvas!==ui.map,c=canvas.getContext('2d'),w=canvas.width,here=locate(r)
  if(!large){
   const title=job?.caption||here.name+'  ·  '+r.spec.area+' м²'
   if(ui.place.textContent!==title){
    ui.place.textContent=title;ui.place.classList.toggle('shopTask',!!job)
   }
  }
  const spec=r.spec,{depth:Z,width:W,mid,rightEdge:R,returnZ:back,foot}=spec
  const factor=(w-43)/(2*Math.max(W,Z))
  c.save();c.resetTransform();c.clearRect(0,0,w,w)
  c.fillStyle='#0d2330ed';c.fillRect(0,0,w,w)
  c.translate(w*.5,w*.5);c.scale(factor,factor)
  c.fillStyle='#2a4859';c.fillRect(-W,-Z,2*W,2*Z)
  c.fillStyle='#296962';c.fillRect(here.x0,here.y0,here.x1-here.x0,here.y1-here.y0)
  c.lineWidth=.102;c.strokeStyle='#abc5bb';c.strokeRect(-W,-Z,2*W,2*Z)
  for(const i of r.K.solid){
   c.fillStyle=i.wall?'#c5d7d1':'#547582';c.fillRect(i.a,i.c,i.w,i.d)
  }
  if(spec.stairs){
   c.fillStyle='#97dfd8'
   for(let i=0;i<8;i++)c.fillRect(R+.105,foot-(foot-back)*i/8,2.302,.065)
  }
  for(const o of r.K.points){
   c.beginPath();c.fillStyle=r.target===o&&!large?'#fcf6e4':o.role==='exit'||o.role==='lift'?'#9beec0':'#fac779'
   c.arc(o.x,o.z,r.target===o?.224:.146,0,2*pi);c.fill()
  }
  const p=r.sitting||r.p
  if(large)r.rooms.forEach((place,i)=>{
   const x=(place.x0+place.x1)*.5
   let y=(place.y0+place.y1)*.5
   if(Math.hypot(p.x-x,p.z-y)<1.02)y+=p.z<y?.88:-.88
   c.beginPath();c.arc(x,y,.435,0,pi*2);c.fillStyle=here===place?'#9df1d8':'#e1efee';c.fill()
   c.fillStyle='#102d3b';c.font='bold .52px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(i+1,x,y)
  })
  if(job){
   const {x,z}=job.marker
   c.beginPath();c.arc(x,z,Math.max(.28,w*.055/factor),0,2*pi)
   c.strokeStyle='#192e3e';c.lineWidth=w*.042/factor;c.stroke()
   c.strokeStyle='#ffcf73';c.lineWidth=w*.024/factor;c.stroke()
  }
  c.translate(p.x,p.z);c.rotate(-p.yaw)
  c.fillStyle='#a3ffe224';c.beginPath();c.moveTo(0,0);c.arc(0,0,2.18,.929,2.213);c.fill()
  c.beginPath();c.moveTo(0,.45);c.lineTo(-.293,-.218);c.lineTo(0,-.111);c.lineTo(.293,-.218)
  c.closePath();c.fillStyle='#83ffe5';c.strokeStyle='#143443';c.lineWidth=.085;c.stroke();c.fill()
  c.restore()
 }
 function step(s,dt,press){
  const r=active
  if(!valid(s,r.g)||r.l!==cur().lots[r.g.index]?.[1]){
   teardown();s.gates=null;host.msg('Здание изменилось · выход на улицу')
   return
  }
  dt=Math.min(dt,.16)
  r.time+=dt;r.spec.time=r.time
  if(ui.panel.hidden&&!document.hidden&&!dlg.open){
   const n=Math.ceil(dt*96)
   for(let i=0;i<n;i++)move(r,dt/n,press)
  }
  const p=r.sitting||r.p,h=height(r.spec,p.x,p.z)
  const stride=reduced.matches||r.sitting?0:Math.min(1,(r.p.speed||0)*.45)
  const eye=r.eye
  eye.position.set(p.x,h+(p.height||StreetUnits.eye)+(p.hop||0)+.014*stride*Math.sin(r.travel*8.81),p.z)
  eye.rotation.set(p.pitch,p.yaw+pi,.0024*stride*Math.cos(r.travel*4.4),'YXZ')
  const ratio=innerWidth/innerHeight,fov=ratio<1?84:68
  if(eye.aspect!==ratio||eye.fov!==fov){eye.aspect=ratio;eye.fov=fov;eye.updateProjectionMatrix()}
  eye.updateMatrixWorld(true)
  if(r.cup)sip(r)
  if(r.parcel)r.parcel.pose(r,stride)
  r.target=r.sitting?null:nearby(r)
  const label=r.target?.label,words=r.sitting?'Встать':typeof label==='function'?label():label
  ui.info.hidden=r.until<=r.time||!ui.panel.hidden
  ui.act.hidden=!words||!ui.panel.hidden
  if(words&&ui.act.dataset.prompt!==words){
   ui.act.dataset.prompt=words
   ui.act.innerHTML='<span class="kb">E · </span>'
   ui.act.append(document.createTextNode(words))
  }
  if(r.time-r.lastMap>.08){hudMap(r);r.lastMap=r.time}
 }
 function draw(dt,day){
  const r=active
  // A resident may stay inside overnight. A stale daylight panorama
  // would otherwise contain a midday sky and no lit windows after dark.
  const last=r.viewDay
  if(r.retake||Math.abs(day-last)>.47||day<.069&&last>.193||day>.931&&last<.807){
   r.retake=false
   r.spec.viewDay=r.viewDay=day
   views(r,r.level)
   for(const pane of r.K.panes)pane.uniforms.exposure.value=day
  }
  glazingNight.value=1-day
  StreetLamps.pause()
  r.K.update(dt,day)
  StreetLens.draw(r.eye,day,1580,dt,r.K.scene)
  reveal()
 }
 function install(h){
  host=h
  ui={hud:$('#streetHud'),place:$('#walkPlace'),map:$('#walkMap'),town:$('#walkTown b'),time:$('#walkTown span'),act:$('#walkAct'),
   info:$('#walkInfo'),keys:$('#walkKeys'),cam:$('#walkCam'),jump:$('#walkJump'),light:$('#roomLight'),
   reset:$('#walkReset'),leave:$('#walkLeave'),panel:$('#roomPanel'),content:$('#roomContent'),heading:$('#roomTitle')}
  ui.shade=document.createElement('i');ui.shade.id='thresholdShade';ui.shade.setAttribute('aria-hidden','true')
  ui.hud.prepend(ui.shade)
  ui.light.onclick=light
  $('#roomClose').onclick=closePanel
  ui.panel.onclick=e=>{if(e.target===ui.panel)closePanel()}
 }
 return {supply,refreshGuest,floorMap,install,near,approach,request,advance,teardown,leave,aim,back,light,lift,jump,action,step,draw,canStand,nearby,get active(){return active}}
})()
