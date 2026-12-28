// View the physical stop from the lot card, the track or the municipal panel.
const Departures=(()=>{
 let escort=null,indicators=[]
 const label=stop=>stop.charter?'Региональный рейс':(stop.halt?'Платформа · ':'')+nameOf(stop.id)
 const peer=(line,a)=>line.a===a?line.b:line.a
 function view(c,v,z){
  dlg.close();setAsideHidden(true);streetCam=false
  fly(globalPoint(c,v),z)
  if(flight.from.angleTo(flight.to)<.031){flight.direct=true;flight.duration=976}
 }
 function locate(q){
  if(!q?.field)return []
  const c=q.field.host||q.field.c
  let d=district(c)
  const a=d?.airport
  if(a&&a.station.id===q.field.id)return [d,a]
  d=district(q.field.c)
  const info=Regional.airport(q.field.id)
  if(!info)return []
  d=district(info.c)
  return [d,d?.airport]
 }
 function airport(q,near=false){
  const [d,a]=locate(q)
  if(!a)return note('Терминал обновляется')
  const shot=framing(d.c,a,near)
  view(d.c,shot.p,shot.z)
  // Transport the player's camera orientation over the globe, then
  // ease through the shortest angle to the open side of the terminal.
  const at=flight.to
  const axis=right.clone().applyQuaternion(new T.Quaternion().setFromUnitVectors(previousNormal||center,at))
  axis.applyAxisAngle(at,bearing-lastBearing)
  flight.airTurn=Math.atan2(at.dot(V().crossVectors(axis,shot.right)),axis.dot(shot.right))
  flight.duration=Math.max(flight.duration,731+572*Math.abs(flight.airTurn))
 }
 // Orthographic framing of both thresholds, the apron and the tower.
 // Project the radar above the roof as well as the corners on the ground.
 function framing(c,a,near,clean=false){
  const w=innerWidth,h=innerHeight,short=a.short,L=a.L
  const z0=short?a.offset:.13,level=a.level||1
  const angle=near?.61:w<h?.53:1.06
  const n=V(-Math.cos(angle),0,Math.sin(angle)),r=V(-Math.sin(angle),0,-Math.cos(angle))
  const points=[]
  const corner=(x,z,y=0)=>points.push([x*r.x+z*r.z,x*n.x+z*n.z,y+.126])
  const span=short?2.23:3.33,height=[.617,.785,.969,1.183][level-1]
  const back=short?-4.38:-6.7,front=short?-3.37:-5.22
  for(const sign of [-1,1]){
   for(const x of [back-.82,short?-.945:-1.918])corner(x,z0+span*sign)
   for(const x of [back,front])corner(x,z0-.22+sign*(short?1.47:2.26),height+.175)
   if(!near)for(const x of [-.842,.842])corner(x,L*sign)
  }
  corner((front+back)*.5+(short?0:.27),z0+(short?1.71:2.61),height+1.87)
  const unit=Math.min((mobile?w:w-260)*.414,h*(mobile?.295:.365))/R
  const padTop=clean?Math.min(80,h*.17):Math.min(mobile?168:103,h*.24)
  const padBottom=clean?Math.min(110,h*.235):Math.min(mobile?205:134,h*.255)
  const space=h-padTop-padBottom
  let z=near?1160:344,x0,x1,y0,y1,tilt
  for(let i=0;i<5;i++){
   tilt=.43*smooth(70,220,z)+.36*smooth(200,470,z)
   x0=y0=Infinity;x1=y1=-Infinity
   for(const [x,t,k]of points){
    const y=t*Math.cos(tilt)+k*Math.sin(tilt)
    x0=Math.min(x0,x);x1=Math.max(x1,x)
    y0=Math.min(y0,y);y1=Math.max(y1,y)
   }
   z=Math.min(w*(mobile?.906:.823)/(x1-x0),space*.94/(y1-y0))/unit
  }
  const mx=(x0+x1)/2-(mobile?.01*w:0)/(unit*z)
  const my=((y0+y1)/2+(padTop+space*.5-.49*h)/(unit*z))/Math.cos(tilt)
  const p=a.point(mx*r.x+my*n.x,mx*r.z+my*n.z)
  const v=c.east.clone().multiplyScalar(a.xaxis.x).addScaledVector(c.south,a.xaxis.z)
  const across=c.east.clone().multiplyScalar(a.zaxis.x).addScaledVector(c.south,a.zaxis.z)
  return {p,z,right:v.multiplyScalar(r.x).addScaledVector(across,r.z).normalize()}
 }
 function station(p){
  const d=district(p.c)
  const v=p.halt?d.rail?.find(r=>r.stop===p||r.stop?.key===p.key)?.halt?.pos:(d.ps[p.i]?._spot||d.ps[p.i]?.v)
  if(v)view(d.c,v,mobile?2010:1890)
 }
 function train(line,unit){
  const dist=Regional.phase(line,Regional.time(),unit).distance
  const leg=line.parts.find(k=>k.hi>dist)||line.parts.at(-1)
  const d=district(leg.c),r=d?.rail?.find(r=>r.leg.line.uid===line.uid&&r.leg.index===leg.index)
  if(!r)return
  const pos=Railway.ride(r,Regional.time(),unit)
  const close=r.end?1-smooth(.16,5.2,pos.s):0
  const tunnel=r.tunnels.find(q=>pos.s>q.a&&pos.s<q.b)
  const cover=tunnel?smooth(.05,2.4,Math.min(pos.s-tunnel.a,tunnel.b-pos.s)):0
  const z=blend(blend(mobile?2070:1820,mobile?2840:2490,close),1180,cover)
  return {c:d.c,v:Railway.lane(r,pos.s,pos.dir),track:r,ride:pos,close,z}
 }
 function follow(line,unit=0){
  const r=train(line,unit)
  if(!r)return
  view(r.c,r.v,r.z);escort={uid:line.uid,unit}
  hideMark();selected=-1
  document.body.classList.add('trainRide')
  note('Чтобы выйти, сдвинь карту')
 }
 function status(el,line,p){
  const service=Regional.serviceAt(line,p,Regional.time())
  const {elapsed,unit}=service,next=Math.ceil(service.next)
  let text=elapsed>=0&&elapsed<line.dwell?
   (line.mode?elapsed<AirTiming.park?'Самолёт рулит к гейту':elapsed<AirTiming.open?'Подготовка трапа':elapsed<AirTiming.close?'Посадка и багаж':elapsed<AirTiming.push?'Закрывают борт':'Выруливает на взлёт':elapsed<6.58?'Посадка в поезд':'Отправление'):
   'Прибытие через '+next+' с'
  if(!line.mode)text='№'+(unit+1)+' · '+text
  if(line.stops?.length>2){
   const t=Regional.time()
   const phase=Regional.phase(line,t+(elapsed>=0&&elapsed<line.dwell?0:service.next)+.001,unit)
   text+=' → '+nameOf(phase.next.id)
  }
  if(!online&&!rate)text+=' · пауза'
  if(el.textContent!==text)el.textContent=text
 }
 // A station can close, reopen or be removed by the other player
 // while the timetable is open. Only replace the service controls.
 let panel=null
 function watch(render){
  const host=document.createElement('div')
  host.style.display='contents';dlg.append(host)
  const refresh=()=>{
   panel.revision=Regional.revision
   indicators=[]
   host.replaceChildren()
   render(host)
   if(!host.childElementCount)host.innerHTML='<p>Действующих рейсов нет</p>'
  }
  panel={host,refresh}
  host.addEventListener('click',e=>{
   if(panel?.host!==host||panel.revision===Regional.revision)return
   e.stopPropagation();refresh()
  },true)
  refresh()
 }
 function lineCard(host,l,p){
  const other=peer(l,p)
  const el=document.createElement('div')
  el.className='cell'
  const regional=l.stops?.length>2
  el.textContent=regional?'Электричка · '+nameOf(l.a.id)+' — '+nameOf(l.b.id):
   (l.source==='cargo'?'Грузовая линия':l.source==='transfer'?'Пересадочная линия':l.mode?'Вылет':'Поезд')+' · '+label(other)
  el.append(document.createElement('b'))
  host.append(el)
  const b=el.lastChild
  indicators.push([b,l,p]);status(b,l,p)
  if(!l.mode){
   const service=document.createElement('small')
   service.style.cssText='display:block;color:#acced0;margin:5px 0'
   service.textContent='Два пути · '+l.shifts.length+' состава · нажмите номер, чтобы ехать'
   host.append(service)
   const fleet=document.createElement('div')
   fleet.style.cssText='display:flex;flex-wrap:wrap;gap:5px;margin:5px 0'
   host.append(fleet)
   for(const unit of l.shifts.keys()){
    const b=btn(fleet,(unit?'Поезд':'Следовать за поездом')+' №'+(unit+1),()=>follow(l,unit),'slim')
    b.style.width='auto'
   }
   if(regional){
    const strip=document.createElement('details')
    strip.className='trainStops'
    const header=document.createElement('summary')
    header.textContent='Все остановки · '+l.stops.length
    strip.append(header)
    for(const [j,stop] of l.stops.entries()){
     const row=document.createElement('div')
     btn(row,(j+1)+'   '+nameOf(stop.id)+' ↗',()=>station(stop),'slim')
     const time=document.createElement('small')
     row.append(time);strip.append(row)
     indicators.push([time,l,stop]);status(time,l,stop)
    }
    host.append(strip)
   }else btn(host,'К другой платформе ↗',()=>station(other),'slim')
  }else if(!other.charter)btn(host,'К аэропорту назначения ↗',()=>airport(Regional.info({c:other.c})),'slim')
 }
 function fill(host,id,n,external){
  const q=Regional.info({c:{id}})
  if(!q)return
  const desk=q.stops.find(s=>s.i===n)
  if(!desk)return
  const airportDesk=desk.k===26,p=airportDesk?q.field:desk
  if(airportDesk){
   const hasHost=p.host
   const detail=hasHost?'Площадка за городской границей · '+nameOf(hasHost.id):'Загородная площадка'
   host.insertAdjacentHTML('beforeend','<p>'+detail+'. В городе работают регистрация и приём багажа.</p>')
   btn(host,'Показать взлётную полосу ↗',()=>airport(q),'slim')
   btn(host,'К самолёту и терминалу ↗',()=>airport(q,true),'slim')
   if(external)btn(host,'Вернуться к регистрации ↗',()=>station(desk),'slim')
  }else btn(host,'К вокзалу ↗',()=>station(desk),'slim')
  if(!p.access||p.closed)host.insertAdjacentHTML('beforeend','<p>'+(p.closed?'Временно закрыто':'Для отправления нужен подъезд к зданию')+'</p>')
  for(const l of p.lines)lineCard(host,l,p)
 }
 function card(id,n,external=false){watch(host=>fill(host,id,n,external))}
 function directory(home){
  box('Расписание · '+nameOf(home),'<p>Время указано для скорости 1×.</p>')
  watch(host=>{
   const q=Regional.info({c:{id:home}})
   for(const p of q?.stops||[]){
    if(p.halt||p.k===26&&p!==q.field)continue
    host.insertAdjacentHTML('beforeend','<h3>'+E.types[p.k][0]+' · № '+(p.i+1)+'</h3>')
    fill(host,p.id,p.i,true)
   }
  })
 }
 function button(t){
  const q=Regional.info({c:t})
  if(!q?.stops.some(p=>!p.halt))return
  const el=btn(side,'Вокзалы и рейсы ↗',()=>directory(t.id),'slim')
  el.id='departures'
  side.querySelector('.asideHead').after(el)
 }
 function pick(d,v){
  if(d.airport?.near(v,.09)){
   const a=d.airport.station
   box('Аэропорт · '+nameOf(a.id),'<p>'+Industry.stages[26][a.l-1]+'</p>')
   card(a.id,a.i,true)
   return true
  }
  if(d.rail)for(const r of d.rail){
   if(r.end&&!r.stop.halt&&v.distanceTo(r.end.pos)<1.09)continue
   if(r.halt?.pos.distanceTo(v)<.96||r.open.some(({a,b})=>segPointDist(a.x,a.z,b.x,b.z,v.x,v.z)<.46)){
    const l=r.leg.line
    box('Железная дорога','<p>'+label(l.a)+' — '+label(l.b)+'</p>')
    watch(host=>{
     const line=Regional.lines.find(z=>z.uid===l.uid)
     if(!line)return
     btn(host,'К станции отправления ↗',()=>station(line.a),'slim')
     lineCard(host,line,line.stops?.find(p=>p.id===d.c.id)||line.a)
    })
    return true
   }
  }
 }
 // Keep the open platform on the camera side. A station facing away
 // from the viewer can otherwise hide the whole train behind its hall.
 function frameRide(r,dt){
  const {c,track,ride}=r
  if(!r.close||!track.end||track.stop.halt)return
  const v=track.end.heading
  const look=c.east.clone().multiplyScalar(.59*v.x+.81*v.z)
   .addScaledVector(c.south,.59*v.z-.81*v.x).normalize()
  const a=Math.atan2(center.dot(V().crossVectors(north,look)),north.dot(look))-(bearing-lastBearing)
  const delta=Math.atan2(Math.sin(a),Math.cos(a))
  const turn=Math.max(-.61*dt,Math.min(.61*dt,delta*(1-Math.exp(-dt*2.7))))
  bearing+=turn*r.close*(ride.leg.wait?1:.82)
 }
 // A buried bore has no exposed track. Show its actual centre line only
 // during an escorted ride. The projected route is clipped at the portals.
 let active,overlay,stroke,guide,marker
 function startOverlay(){
  overlay=document.createElementNS('http://www.w3.org/2000/svg','svg')
  overlay.id='tunnelGuide'
  overlay.setAttribute('aria-hidden','true')
  overlay.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:1;overflow:hidden'
  overlay.innerHTML='<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#0b2336" stroke-width="6" opacity=".64"/><path stroke="#ade9d8" stroke-width="2.7" stroke-dasharray="5 6"/></g>'+
   '<g><circle r="14" fill="#122337" stroke="#a2ecd9" stroke-width="2"/><path d="M8 0 -6 7 -3 0 -6 -7Z" fill="#a2ecd9"/>'+
   '<rect x="-39" y="19" width="78" height="23" rx="11" fill="#102134" opacity=".95"/>'+
   '<text x="0" y="35" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="12" font-weight="600" fill="#f0f8ff">Тоннель</text></g>'
  ;[stroke,guide]=overlay.firstChild.children
  marker=overlay.lastChild
  document.body.appendChild(overlay)
 }
 function display(){
  const now=active?.ride,track=active?.track
  const gap=now?.active&&!flight&&track.tunnels.find(z=>now.s>z.a&&now.s<z.b)
  if(!gap){
   if(overlay&&overlay.style.display!=='none')overlay.style.display='none'
   return
  }
  const {c}=active
  if(!overlay)startOverlay()
  const at=s=>screenPos(globalPoint(c,Railway.lane(track,s,now.dir)))
  const [x,y]=at(now.s),[a,b]=at(now.s+.075*now.dir)
  const space=Math.min(now.s-gap.a,gap.b-now.s)
  if(+overlay.getAttribute('width')!==innerWidth||+overlay.getAttribute('height')!==innerHeight){
   overlay.setAttribute('width',innerWidth)
   overlay.setAttribute('height',innerHeight)
  }
  overlay.style.display=''
  overlay.style.opacity=smooth(.06,.56,space)
  const lo=Math.max(gap.a,now.s-3.9),hi=Math.min(gap.b,now.s+3.9)
  const pts=[]
  for(let i=0;i<=26;i++){
   const p=at(blend(lo,hi,i/26))
   pts.push(p[0].toFixed(1)+' '+p[1].toFixed(1))
  }
  const d='M'+pts.join(' L')
  stroke.setAttribute('d',d);guide.setAttribute('d',d)
  marker.setAttribute('transform','translate('+x+' '+y+')')
  marker.children[1].setAttribute('transform','rotate('+Math.atan2(b-y,a-x)*180/Math.PI+')')
 }
 function caption(){
  if(!active||flight)return ''
  const leg=active.ride.leg
  const number='№'+(active.ride.unit+1)+' · '
  if(leg.wait)return number+(leg.part<6.58?'Посадка · ':'Отправление · ')+nameOf(leg.stop.id)
  const target=leg.next
  return number+'→ '+nameOf(target.id)+' · '+Math.max(1,Math.ceil(leg.until))+' с'
 }
 function update(dt){
  if(panel){
   if(!dlg.open||!panel.host.isConnected)panel=null
   else if(panel.revision!==Regional.revision)panel.refresh()
  }
  if(indicators.length){
   indicators=indicators.filter(([el])=>dlg.open&&el.isConnected)
   for(const [el,l,p] of indicators)status(el,l,p)
  }
  if(!escort)return
  const line=Regional.lines.find(l=>l.uid===escort.uid)
  const r=line&&escort.unit<line.shifts.length&&train(line,escort.unit)
  if(!r){reset();note('Расписание изменилось. Поезд снят с маршрута');return}
  active=r
  const v=globalPoint(r.c,r.v)
  frameRide(r,dt)
  goal=blend(goal,r.z,1-Math.exp(-dt*2.9))
  if(flight){flight.to.copy(v);flight.z1=goal;return}
  center.lerp(v,1-Math.exp(-dt*18)).normalize()
  dirty=true
 }
 function reset(){
  if(!escort)return
  escort=null;active=null
  document.body.classList.remove('trainRide')
  if(overlay)overlay.style.display='none'
 }
 return {framing,card,button,pick,reset,update,follow,airport,station,caption,display}
})()
