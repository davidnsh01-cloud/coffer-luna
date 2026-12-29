// A local street visit. The mayor's camera and economy remain independent;
// every trip uses the current town tile and returns to the prior map view.
const StreetPlay=(()=>{
 const {scale:factor,local,car:form}=StreetUnits
 // camera is in the native district frame used for simulation and culling.
 // lens is the perspective camera actually passed to WebGL.
 // Keep the near plane in front of the seat but behind the wheel. A
 // less extreme far/near ratio separates paint and asphalt at speed.
 const near=.018
 const camera=new T.PerspectiveCamera(68,1,near/factor,36)
 const lens=new T.PerspectiveCamera(68,1,near,36*factor)
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
 const keys=new Set(),touch=new Map(),axis={x:0,y:0,id:null}
 function pressed(...codes){
  let n=0
  for(const k of codes){
   if(keys.has(k))return 1
   for(const p of touch.values())if(p.code===k)return 1
   n=Math.max(n,k==='KeyW'?-axis.y:k==='KeyS'?axis.y:k==='KeyA'?-axis.x:k==='KeyD'?axis.x:0)
  }
  if(codes.includes('ShiftLeft')&&axis.id!==null&&!live?.driving){
   const reach=Math.max(0,-axis.y)
   n=Math.max(n,smooth(.54,.94,reach))
  }
  return n
 }
 function stopStick(){
  axis.x=axis.y=0;axis.id=null
  hud?.classList.remove('sprinting')
  const pad=$('#walkPad')
  if(pad){pad.classList.remove('active');pad.firstElementChild.style.transform=''}
 }
 function installStick(pad){
  const move=e=>{
   if(axis.id!==e.pointerId)return
   const x=(e.clientX-axis.cx)/axis.r,y=(e.clientY-axis.cy)/axis.r
   const dist=Math.hypot(x,y),range=Math.min(1,dist)
   const gain=Math.pow(Math.max(0,(range-.115)/.885),1.12)/Math.max(.001,dist)
   axis.x=x*gain;axis.y=y*gain
   hud.classList.toggle('sprinting',axis.y<-.79)
   if(range>.45)hideRotation()
   const f=axis.r/Math.max(1,dist)
   pad.firstElementChild.style.transform='translate3d('+x*f+'px,'+y*f+'px,0)'
   e.preventDefault()
  }
  pad.onpointerdown=e=>{
   if(axis.id!==null||!live?.ready||live.driving||live.transition||dlg.open)return
   const box=pad.getBoundingClientRect()
   Object.assign(axis,{id:e.pointerId,cx:box.left+box.width/2,cy:box.top+box.height/2,r:box.width*.342})
   pad.classList.add('active');pad.setPointerCapture(e.pointerId);move(e)
  }
  pad.onpointermove=move
  pad.onpointerup=pad.onlostpointercapture=pad.onpointercancel=e=>{if(e.pointerId===axis.id)stopStick()}
  window.addEventListener('resize',()=>{
   if(!live)return
   clearTouches()
   if(innerWidth>innerHeight)hideRotation()
  })
 }
 const carUser={identity:'local-tour',streetDriver:true,l:form.l,w:form.w,speed:0},walker={pedestrian:true,w:.115/factor,l:.115/factor}
 const heading=y=>V(Math.sin(y),0,Math.cos(y)),left=y=>V(Math.cos(y),0,-Math.sin(y))
 // A single intent for every entry point, including the city panel, routes
 // and business cards. A rejected request still allows button-free look.
 let wantsMouse=false,lastPointer='',gesture=null,lastX=null,lastY=null,edgeTurn=0
 let live,hud,enter,map,ctx,look,handle,rig,vehicle,sky,traces,parking
 const msg=(text,t=2)=>{if(live){live.message=text;live.until=live.elapsed+t}}
 const localEye=()=>live?.ready?camera:null
 const eye=()=>localEye()?lens:null
 // Scale the entire street together, including nested model transforms,
 // procedural roads, billboards, world traffic and adjacent districts.
 // Preserve unscaled town coordinates for saves, picking and networking.
 function projectWorld(){
  const active=localEye(),k=active?factor:1
  if(scene.scale.x!==k){
   scene.scale.setScalar(k)
   scene.updateWorldMatrix(false,false)
   renderer.shadowMap.needsUpdate=true
  }
  if(!active)return
  lens.position.copy(camera.position).multiplyScalar(k)
  lens.quaternion.copy(camera.quaternion)
  lens.up.copy(camera.up)
  if(lens.aspect!==camera.aspect||lens.fov!==camera.fov){
   lens.aspect=camera.aspect;lens.fov=camera.fov;lens.updateProjectionMatrix()
  }
  lens.updateMatrixWorld(true)
 }
 function hideRotation(){
  const tip=$('#walkRotate')
  if(tip&&!tip.hidden)tip.hidden=true
 }
 function clearTouches(){
  touch.clear();handle=null;stopStick()
  for(const b of hud.querySelectorAll('.down'))b.classList.remove('down')
 }
 // Each finger owns one pair for its entire gesture. Cache the hit boxes
 // before pressing so the visual button depression cannot move the boundary.
 function installPair(first,second){
  const buttons=[$(first),$(second)]
  const paint=()=>{
   for(const b of buttons){
    let down=false
    for(const p of touch.values())if(p.code===b.dataset.motion)down=true
    b.classList.toggle('down',down)
   }
  }
  for(const b of buttons){
   b.onpointerdown=e=>{
    if(!live?.ready||!live.driving||live.transition||dlg.open||e.button!==0)return
    e.preventDefault();b.setPointerCapture(e.pointerId);hideRotation()
    const rects=buttons.map(v=>v.getBoundingClientRect())
    touch.set(e.pointerId,{code:b.dataset.motion,rects});paint()
   }
   b.onpointermove=e=>{
    const p=touch.get(e.pointerId)
    if(!p)return
    if(!live?.driving||live.transition||dlg.open){clearTouches();return}
    const [a,z]=p.rects,x=e.clientX,y=e.clientY,pad=a.height*.21
    let code=''
    if(x>=a.left-pad&&x<=z.right+pad&&y>=a.top-pad&&y<=a.bottom+pad){
     // The gap between buttons is neutral. Sliding past either end or
     // into the camera also releases the input, even under pointer capture.
     if(x<=a.right)code=buttons[0].dataset.motion
     if(x>=z.left)code=buttons[1].dataset.motion
    }
    if(code!==p.code){p.code=code;paint()}
   }
   b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
    if(touch.delete(e.pointerId))paint()
   }
  }
 }
 function install(){
  enter=document.createElement('button');enter.id='streetEnter';enter.hidden=true;enter.title='Выйти на улицу · от первого лица'
  enter.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="4" r="2"/><path d="M6 12l2-4 5-1 3 5h4M13 7l-2 7 5 3 2 5M11 14l-3 6-4 1"/></svg>На улицу <span>α</span>'
  enter.onclick=open
  window.addEventListener('pointerdown',e=>{if(e.isTrusted)lastPointer=e.pointerType},true)
  const remember=e=>{if(e.isTrusted)gesture=e}
  window.addEventListener('click',remember,true)
  window.addEventListener('keydown',remember,true)
  hud=document.createElement('div');hud.id='streetHud';hud.hidden=true
  hud.innerHTML=`
   <div id="streetLook"></div>
   <div id="walkTown"><i>SELENE</i><b></b><span></span><small id="walkPlace"></small><svg class="tune" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke-width="1.7" stroke-linecap="round"><path d="M2 6h3m5 0h8M2 14h8m5 0h3"/><circle cx="7.5" cy="6" r="2.35"/><circle cx="12.5" cy="14" r="2.35"/></svg></div>
   <button id="walkLeave">К карте <span class="kb">Esc</span></button>
   <button id="walkReset" title="Вернуться к машине">К старту <span class="kb">R</span></button>
   <canvas id="walkMap" width="336" height="336" role="button" tabindex="0" aria-label="Масштаб карты улиц" title="Масштаб карты · M"></canvas>
   <div id="walkSpeed" hidden role="button" tabindex="0" title="Подать сигнал · H" aria-label="Подать сигнал">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h5l7-5v16l-7-5H3Zm15 0q3 3 0 6m2-9q5 6 0 12"/></svg>
    <b>D</b><strong>0</strong><span>км/ч</span><small></small>
    <div id="walkRev" aria-hidden="true"><i></i></div>
   </div>
   <button id="walkHealth" title="Кузов и ремонт" hidden><svg viewBox="0 0 24 24"><path d="M3 11l3-7h12l3 7v7H3ZM3 11h18M6 14h2m8 0h2M6 18v2m12-2v2"/></svg><span></span></button>
   <div id="walkRotate" hidden role="status">
    <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 13A10 10 0 0 1 16 3l-3 4m3-4-5-1m16 17a10 10 0 0 1-10 10l3-4m-3 4 5 1"/><rect x="6" y="10" width="20" height="12" rx="2.5"/><path d="M22 15v2"/></svg>
    <div><b>Поверни телефон</b><span>Горизонтально удобнее играть</span></div>
   </div>
   <button id="walkQuality" title="Переключить графику">Графика <b></b><span class="kb">G</span></button>
   <button id="walkCam" hidden>Камера <span class="kb">V</span></button>
   <button id="roomLight" hidden>Свет</button>
   <div id="roomPanel" role="dialog" aria-modal="true" aria-labelledby="roomTitle" hidden>
    <section><h2 id="roomTitle"></h2><div id="roomContent"></div><button id="roomClose">Закрыть</button></section>
   </div>
   <div id="walkKeys"></div>
   <div id="walkInfo" role="status"></div>
   <button id="walkAct" hidden></button>
   <div id="walkPad" role="group" aria-label="Стик движения" title="Потяни для движения"><i></i></div>
    <button id="walkJump" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11l7-7 7 7M12 4v13M5 21h14"/></svg>Прыжок</button>
    <button id="driveLeft" class="driveKey direction" aria-label="Поворот налево" data-motion="KeyA" hidden><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
    <button id="driveRight" class="driveKey direction" aria-label="Поворот направо" data-motion="KeyD" hidden><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
    <button id="driveBack" class="driveKey pedal" aria-label="Тормозить, затем ехать назад" data-motion="KeyS" hidden><svg viewBox="0 0 24 24"><path d="M12 3v17M5 13l7 7 7-7"/></svg></button>
    <button id="driveForward" class="driveKey pedal" aria-label="Ехать вперёд" data-motion="KeyW" hidden><svg viewBox="0 0 24 24"><path d="M12 21V4M5 11l7-7 7 7"/></svg></button>
    <button id="walkScreen" aria-label="На весь экран" title="На весь экран"></button>`
  document.body.append(enter,hud)
  Rooms.install({release,refresh,msg,carModel:()=>vehicle.root,skyAt:(eye,day)=>sky.update(eye,day)})
  installStick($('#walkPad'))
  look=$('#streetLook');map=$('#walkMap');ctx=map.getContext('2d')
  map.onclick=()=>{
   if(!live?.ready)return
   if(Rooms.active)return Rooms.floorMap()
   live.wideMap=!live.wideMap;live.mapTime=-1
   if(document.activeElement===map)map.blur()
   map.setAttribute('aria-label',live.wideMap?'Приблизить карту улиц':'Отдалить карту улиц')
  }
  $('#walkLeave').onclick=close;$('#walkReset').onclick=()=>Rooms.active?Rooms.leave():reset();$('#walkCam').onclick=()=>{if(Rooms.active)return Rooms.lift();toggleCamera()};$('#walkAct').onclick=action
  $('#walkSpeed').onclick=horn
  $('#walkHealth').onclick=()=>{if(live?.ready)MayorDesk.car()}
  FullView.install($('#walkScreen'))
  const jumpButton=$('#walkJump')
  jumpButton.onpointerdown=e=>{e.preventDefault();jump()}
  jumpButton.onclick=e=>{if(!e.detail)jump()}
  const quality=$('#walkQuality')
  quality.onclick=()=>{
   StreetLens.toggle()
   $('#walkQuality b').textContent=StreetLens.label
   if(live)live.before.dpr=renderer.getPixelRatio()
  }
  hud.oncontextmenu=e=>e.preventDefault()
  hud.onwheel=e=>{if(!e.target.closest('#roomPanel'))e.preventDefault();e.stopPropagation()}
  installPair('#driveLeft','#driveRight')
  installPair('#driveBack','#driveForward')
  document.addEventListener('pointerlockchange',()=>{
   handle=null;resetEdge()
   if(document.pointerLockElement===look){
    if(!wantsMouse||!live||dlg.open||!$('#roomPanel').hidden)unlock()
   }else if(wantsMouse){
    // Escape or loss of focus always returns the cursor to the browser.
    unlock()
   }
  })
  document.addEventListener('mouseleave',resetEdge)
  document.addEventListener('mousemove',e=>{
   if(!wantsMouse||!live?.ready||live.transition||dlg.open||!$('#roomPanel').hidden)return
   const locked=document.pointerLockElement===look
   if(!locked&&!hud.contains(e.target)){resetEdge();return}
   // Without pointer lock some browsers report zero or no movementX.
   const first=lastX==null
   const dx=locked?e.movementX:e.clientX-(lastX??e.clientX)
   const dy=locked?e.movementY:e.clientY-(lastY??e.clientY)
   lastX=locked?null:e.clientX;lastY=locked?null:e.clientY
   if(Number.isFinite(dx+dy))turnLook(dx,dy,.00245)
   // Embedded browsers can reject pointer lock. At a physical screen edge
   // no further mousemove events arrive, so keep turning on the game clock.
   // Stop on the first inward motion, even within the edge band.
   const edge=Math.min(32,innerWidth*.05)
   const sign=e.clientX<edge?-1:e.clientX>innerWidth-edge?1:0
   const amount=sign<0?edge-e.clientX:e.clientX-innerWidth+edge
   if(locked||!sign||dx*sign<0)edgeTurn=0
   else if(first||dx*sign>0)edgeTurn=sign*3.1*smooth(0,edge-1,amount)
  })
  look.onpointerdown=e=>{
   if(handle||!live?.ready||document.pointerLockElement===look)return
   if(e.pointerType==='mouse'){
    if(e.button===0&&e.isTrusted)capture()
    return
   }
   look.setPointerCapture(e.pointerId)
   handle={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0,at:performance.now()};e.preventDefault()
  }
  look.onpointermove=e=>{
   if(!live?.ready||handle?.id!==e.pointerId||live.transition)return
   const dx=e.clientX-handle.x,dy=e.clientY-handle.y
   handle.moved+=Math.hypot(dx,dy);handle.x=e.clientX;handle.y=e.clientY
   turnLook(dx,dy,.008)
  }
  look.onpointerup=look.onpointercancel=look.onlostpointercapture=e=>{
   if(handle?.id!==e.pointerId)return
   const tap=e.type==='pointerup'&&e.pointerType!=='mouse'&&handle.moved<10&&performance.now()-handle.at<320
   handle=null
   // A swipe only aims. Never eject a driver on a stray tap.
   if(tap&&live?.ready&&!live.transition){
    if(live.driving){
     const now=performance.now()
     if(now-(live.lastTap??-Infinity)<340){centerView();live.lastTap=null}
     else live.lastTap=now
    }else if(!$('#walkAct').hidden)action()
   }
  }
  const codes=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space','KeyE','KeyF','KeyR','Escape','KeyQ','KeyV','KeyC','KeyG','KeyL','KeyH','KeyM','KeyB','KeyN','KeyY','Tab']
  const keyboard=e=>{
   if(!live||e.metaKey||e.ctrlKey)return
   if(dlg.open){if(e.type==='keyup')keys.delete(e.code);return}
   if(e.altKey){unlock();return}
   e.stopImmediatePropagation()
   if(e.target===$('#walkSpeed')&&(e.code==='Enter'||e.code==='Space')){
    if(e.type==='keydown'&&!e.repeat)horn()
    e.preventDefault();return
   }
   if(e.target===map&&(e.code==='Enter'||!live.driving&&e.code==='Space')){
    if(e.type==='keydown'&&!e.repeat)map.click()
    e.preventDefault();return
   }
   if(!codes.includes(e.code))return
   e.preventDefault()
   if(e.type==='keyup'){keys.delete(e.code);return}
   if(e.repeat||keys.has(e.code))return
   keys.add(e.code)
   if(e.code==='Space'&&!live.driving)jump()
   if(e.code==='KeyB'&&$('#roomPanel').hidden){MayorDesk.main();return}
   if(e.code==='KeyY'&&!Rooms.active){
    if($('#walkRoute').hidden)MayorDesk.places()
    else $('#walkRoute').click()
    return
   }
   if(e.code==='Tab'){if(wantsMouse)unlock();else capture();return}
   if(e.code==='Escape'){if(wantsMouse)unlock();else Rooms.active?Rooms.back():close()}
   if(Rooms.active&&e.code==='KeyL')Rooms.light()
   if(e.code==='KeyH')Rooms.active?Rooms.lift():horn()
   if(e.code==='KeyE'||e.code==='KeyF')action()
   if(e.code==='KeyR')reset()
   if(e.code==='KeyM')map.click()
   if(e.code==='KeyG')quality.click()
   if(e.code==='KeyN'&&live?.driving){live.windows=!live.windows;WorldAudio.play('glass')}
   if(e.code==='KeyV')toggleCamera()
   if(e.code==='KeyC')centerView()
  }
  window.addEventListener('keydown',keyboard,true);window.addEventListener('keyup',keyboard,true)
  // Restore only on the click that returns to this walk. Esc, focus loss
  // and a cursor deliberately freed with Tab must leave the browser free.
  const resume=e=>{
   if(live?.returnFrom!==e.currentTarget||dlg.open||!$('#roomPanel').hidden)return
   live.returnFrom=null
   if(e.isTrusted&&(!e.detail||(lastPointer||e.pointerType)==='mouse'))capture()
  }
  dlg.addEventListener('click',resume)
  $('#roomPanel').addEventListener('click',resume)
  dlg.addEventListener('cancel',()=>{if(live)live.returnFrom=null})
  window.addEventListener('blur',unlock)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)unlock()})
 }
 function resetEdge(){lastX=lastY=null;edgeTurn=0}
 function horn(){
  const s=live
  if(!s?.ready||!s.driving||s.transition||dlg.open||s.hornUntil>s.elapsed)return
  s.hornUntil=s.elapsed+.78
  if(Math.abs(s.speed)<.05)s.askUntil=s.hornUntil
  WorldAudio.play('horn')
  $('#walkSpeed').blur()
 }
 function centerView(){
  if(!live?.driving||live.transition)return
  if(live.parking){stopReverse(live);live.manualRear=true}
  live.glance=live.seatPitch=0
  live.rearYaw=live.boom=null
  resetEdge()
 }
 function turnLook(dx,dy,mult){
  if(Rooms.active){Rooms.aim(dx*mult,dy*mult);return}
  if(live.driving){
   if(live.parking){
    // Looking around overrides the reversing aid until the pedal is released.
    if((Math.abs(dx)+Math.abs(dy))*mult<.004)return
    stopReverse(live);live.manualRear=true;live.glance=pi
   }
   live.glance=delta(0,live.glance-dx*mult)
   live.seatPitch=clamp(live.seatPitch-dy*mult,-.56,.45)
  }else{
   live.player.yaw-=dx*mult;live.player.pitch=clamp(live.player.pitch-dy*mult,-1.18,1.12)
  }
 }
 function mouseMode(on){
  wantsMouse=on;handle=null;resetEdge()
  document.body.classList.toggle('mouseHeld',on)
  const hint=$('#mouseHint')
  if(hint)hint.textContent=on?'освободить мышь':'вернуть обзор'
 }
 function capture(){
  if(!live||dlg.open||!$('#roomPanel').hidden)return
  mouseMode(true)
  if(document.pointerLockElement===look||!look.requestPointerLock)return
  try{look.requestPointerLock()?.catch(()=>{})}catch{}
 }
 function pauseFor(panel){
  const restore=wantsMouse
  unlock()
  if(live&&restore)live.returnFrom=panel
 }
 function unlock(){
  if(live)live.returnFrom=null
  mouseMode(false)
  if(document.pointerLockElement===look)document.exitPointerLock?.()
  if(live)release()
 }
 // Optional local measurement of *displayed* frame intervals. Keep the
 // raw timestamps outside the save and separate from the clamped game dt.
 function measure(){
  if(!live?.ready||Rooms.active)return
  if(live.measure?.running){live.measure=null;return}
  live.measure={running:true,elapsed:0,last:null,frames:[]}
 }
 function sampleFrame(ms){
  const l=live,b=l?.measure
  if(!b?.running)return
  if(document.hidden||dlg.open||!l.ready||Rooms.active){b.last=null;return}
  // Quantise absolute DOM timestamps to microseconds before subtraction.
  // A 15 s run can otherwise end at 14999.999999999998 and count an extra frame.
  const now=Math.round(ms*1000),previous=b.last
  if(previous!=null&&now<=previous)return
  b.last=now
  if(previous==null)return
  const us=now-previous
  b.frames.push(us/1000);b.elapsed=(Math.round(b.elapsed*1000)+us)/1000
  if(b.elapsed<15000)return
  const frames=b.frames.sort((a,b)=>a-b)
  l.measure={running:false,fps:Math.round(1000*frames.length/b.elapsed),
   p95:Math.round(frames[Math.ceil(.95*frames.length)-1]),slow:frames.filter(v=>v>50).length,
   samples:frames.length,until:l.elapsed+4}
 }
 function release(){
  if(live?.measure?.running)live.measure.last=null
  keys.clear();clearTouches();resetEdge()
  if(live){live.speed=live.forward=live.strafe=0;DrivePhysics.pause(live)}
 }
 function primeRig(){
  if(!rig){
   rig=new T.Group();rig.matrixAutoUpdate=false
   vehicle=makeStreetCar();rig.add(vehicle.root)
   sky=makeStreetSky();traces=tyreTraces(rig);parking=ParkGuide.create(rig)
  }
  return [rig,sky.dome]
 }
 function open(){begin()}
 function shore(c){begin(c)}
 function begin(destination){
  WorldAudio.unlock()
  if(live||!destination&&(currentCell.r<0||!byId.has(id)))return
  if(tool)endTool()
  if(dlg.open)dlg.close()
  Departures.reset()
  $('#note').hidden=true
  const before={id,normal:center.clone(),right:right.clone(),bearing,goal,zoom,auto,side:side.hidden,fog:scene.fog,openingSelection,dpr:renderer.getPixelRatio()}
  if(destination&&destination!==currentCell){
   before.cell=currentCell
   activate(destination)
  }
  live={before,id,ready:false,elapsed:0,message:'Выходим на улицу…',until:Infinity,driving:false}
  if(destination)live.shore={id}
  // Ask within the trusted activation, before the first expensive frame.
  document.body.classList.add('walking');hud.classList.add('entering');hud.hidden=false;enter.hidden=true
  // WebKit can send click.pointerType === 'mouse' after a touch-up.
  // The original pointerdown identifies which device actually started it.
  if(gesture?.eventPhase&&(gesture.type==='keydown'||(lastPointer||gesture.pointerType)==='mouse'||
     (!gesture.detail&&matchMedia('(any-pointer:fine)').matches)))capture()
  gesture=null;lastPointer=''
  primeRig()
  flight=zoomAt=null;dayTour=directorSky=directorAnchor=null;directorTilt=0;following=selected=-1;streetCam=false;auto=false
  openingSelection=false;hideMark();setAsideHidden(true)
  center.copy(currentCell.v);zoom=goal=1580;dirty=true;wakeWorld()
  $('#walkQuality b').textContent=StreetLens.label
  $('#walkRotate').hidden=!matchMedia('(pointer:coarse) and (orientation:portrait)').matches
  $('#walkTown b').textContent=nameOf(id)
  $('#walkTown span').textContent='';$('#walkPlace').textContent='';$('#walkInfo').textContent=live.message;$('#walkInfo').hidden=false
  $('#walkKeys').hidden=$('#walkAct').hidden=$('#walkSpeed').hidden=$('#walkCam').hidden=$('#walkJump').hidden=map.hidden=true
  if(!handheld&&before.dpr>1.45)renderer.setPixelRatio(1.45)
 }
 function visit(index){
  open()
  if(live&&!live.driving){stand(live,true);live.address=index}
 }
 function close(){
  if(!live)return
  MayorDesk.travelCost(live,0,true)
  unlock()
  stand(live,true)
  SurfaceKit.reflectStreet(null)
  Rooms.teardown()
  const b=live.before
  ShoreTrip.render(rig,null);stopReverse(live);release();live=null;projectWorld();hud.hidden=true;hideRotation()
  hud.classList.remove('driving','impact','braking')
  for(const b of hud.querySelectorAll('.driveKey,#walkHealth'))b.hidden=true
  scene.remove(rig,sky.dome);scene.fog=b.fog
  document.body.classList.remove('walking')
  if(!handheld&&renderer.getPixelRatio()!==b.dpr)renderer.setPixelRatio(b.dpr)
  center.copy(b.normal);right.copy(b.right);bearing=lastBearing=b.bearing;previousNormal=center.clone()
  goal=b.goal;zoom=b.zoom;auto=b.auto;openingSelection=b.openingSelection
  if(b.cell?.r<0)id=b.id
  activate(b.cell||byId.get(b.id));setAsideHidden(b.side);dirty=true;wakeWorld()
 }
 function reset(){
  const s=live
  if(!s?.district)return
  stand(s,true)
  Rooms.teardown();s.crossing=null;s.gates=null
  const slot=s.district.start()
  if(!slot){close();note('Здесь нет свободного места для прогулки');return}
  if(s.shore)s.shore={id:s.id}
  s.guidance=s.guide=null;s.askUntil=s.hornUntil=0
  stopReverse(s);release()
  Object.assign(s,slot,{speed:0,steer:0,forward:0,strafe:0,steps:0,glance:0,seatPitch:0,driving:false,
   chase:false,manualRear:false,lastTap:null,jump:null,onCar:false,nextRub:0,nextImpact:0,hitFlash:0,damage:MayorDesk.wear,landing:0,transition:null,travel:0,mileage:0,until:0,mapTime:-1,ready:true})
  if(s.car&&innerWidth<innerHeight){
   // On narrow screens the nearer bumper takes more space than the far one.
   // Centre the angular extent of the parked car while keeping the same lens.
   const {car:c,player:p}=s,si=Math.sin(c.yaw),co=Math.cos(c.yaw),dx=c.x-p.x,dz=c.z-p.z
   const yaw=Math.atan2(dx,dz),w=carUser.w/2,l=carUser.l/2
   let lo=0,hi=0
   for(const side of [-w,w])for(const end of [-l,l]){
    const a=delta(yaw,Math.atan2(dx+co*side+si*end,dz-si*side+co*end))
    lo=Math.min(lo,a);hi=Math.max(hi,a)
   }
   p.yaw=yaw+.5*(lo+hi)
  }
  traces.reset();s.origin={...s.player};s.walkY=s.rearYaw=null
  s.lean=s.fovBoost=0;s.carry=0;s.prior=null;s.parked=null;s.chassis=s.car?DrivePhysics.create(s.district,s.car):null
  if(!s.car)msg('Для машины нужен свободный участок дороги',4)
  refresh()
 }
 const carHere=s=>s.car||s.parked?.hull
 const nearby=s=>{
  const c=carHere(s)
  return c&&Math.hypot(c.x-s.player.x,c.z-s.player.z)<local(4.725)
 }
 // Always resolve take-off and landing on actual walkable ground. A held
 // key cannot repeatedly jump. Gravity and launch speed are specified in SI.
 // The walkable surface follows the parked body's local axes, the tyre
 // plane and the model's actual roof line. Reuse the ground solver for
 // everything else, even during a jump.
 function deck(s,x,z,pad=0){
  const c=s.car,f=s.chassis
  if(!c||!f||s.driving||s.transition)return null
  const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw),dx=x-c.x,dz=z-c.z
  const across=dx*cs-dz*sn,along=dx*sn+dz*cs
  if(Math.abs(across)>form.w*.5+pad||Math.abs(along)>form.l*.5+pad)return null
  const v=along/form.body
  const cabin=smooth(-.172,-.114,v)*(1-smooth(.045,.11,v))
  const top=form.cabin(.109+.099*cabin)*form.cross
  return f.y+top*Math.cos(f.pitch)*Math.cos(f.roll)+along*Math.sin(f.pitch)+across*Math.sin(f.roll)
 }
 function moveWalker(s,p,x,z,h){
  const car=carHere(s),was=s.onCar,at=was?deck(s,p.x,p.z,local(.08)):null
  const head=s.jump?.y??at
  const top=car&&head!=null?deck(s,x,z,local(.24)):null
  // Keep the shoulder collider until the player's soles clear the car.
  const off=s.jump?.leaving
  if(off&&deck(s,p.x,p.z,local(.245))==null)s.jump.leaving=false
  const clear=was||s.jump&&(s.jump.leaving&&deck(s,x,z,local(.07))==null||top==null&&s.car||top!=null&&head>=top-local(.02))
  s.district.glide(p,x,z,clear?null:car)
  const roof=car&&(clear||s.jump)?deck(s,p.x,p.z,local(.075)):null
  if(was&&roof==null){s.onCar=false;s.jump={y:at??s.walkY,vy:0,leaving:true}}
  if(!s.jump)return
  const j=s.jump,g=local(9.81),ground=s.district.floor(p.x,p.z).y
  const land=roof!=null&&j.y>=roof-local(.025)
  const floor=land?roof:ground
  j.y+=h*(j.vy-.5*g*h);j.vy-=g*h
  if(j.y<=floor&&j.vy<=0){
   s.jump=null;s.onCar=land;s.walkY=floor;s.landing=.204
  }
 }
 function jump(){
  if(Rooms.active)return Rooms.jump()
  if(live?.rest){stand(live);return}
  const s=live
  if(s?.crossing)return
  if(!s?.ready||s.driving||s.jump||s.transition||s.landing>.13||dlg.open)return
  const p=s.player
  const platform=s.onCar?deck(s,p.x,p.z,local(.08)):null
  WorldAudio.play('jump');s.jump={y:platform??s.district.floor(p.x,p.z).y,vy:local(6.02)}
  s.onCar=false
  s.landing=0
 }
 // The standing point stays on clear ground. Blend the viewpoint onto
 // the actual seat and leave the pavement free to walkers.
 function seatTaken(b,h){
  return (b.reservation?.guest&&b.reservation.until>simTime)||
   (b.occupied&&h>=b.occupied[0]&&h<b.occupied[1])
 }
 function seatNear(s){
  if(!s.ready||s.driving||s.jump||s.transition||s.crossing||s.rest||Rooms.active)return null
  const p=s.player,dx=Math.sin(p.yaw),dz=Math.cos(p.yaw)
  const hour=solarHour(s.d.c.v)
  let best=local(1.91),target=null
  for(const b of s.district.benches){
   if(seatTaken(b,hour))continue
   const x=p.x-b.x,z=p.z-b.z,front=x*b.ux+z*b.uz
   if(front<local(.16)||front>best||Math.abs(x*b.uz-z*b.ux)>b.w+local(.43))continue
   const dist=Math.hypot(x,z)
   if(dist>best||dx*x+dz*z>-.32*dist)continue
   // Don't offer seats through a wall or the table in front of them.
   let clear=true
   for(let f=.18;f<.91&&front*(1-f)>b.h+local(.15);f+=.2){
    if(s.district.walls(p.x-x*f,p.z-z*f,local(.089))){clear=false;break}
   }
   if(clear){best=dist;target=b}
  }
  return target
 }
 function sit(s,b){
  WorldAudio.play('sit');release()
  s.forward=s.strafe=s.until=s.landing=0
  s.rest={b,start:s.elapsed,turn:delta(s.player.yaw,Math.atan2(b.ux,b.uz)),tilt:-.09-s.player.pitch}
  if(b.reservation)b.reservation.player=true
  $('#walkJump').hidden=true
 }
 function stand(s,instant=false){
  const rest=s.rest
  if(rest){
   if(!instant&&!s.district.foot(s.player.x,s.player.z,s.car)){
    // A passer-by or a dog may now occupy the approach. Pick another
    // clear spot in front, without sending the player through a wall.
    const b=rest.b
    let exit=null
    for(const depth of [.69,.91,1.19]){
     if(exit)break
     for(const offset of [0,-.36,.36,-.68,.68]){
      const x=b.x+local(depth*b.ux+offset*b.uz),z=b.z+local(depth*b.uz-offset*b.ux)
      if(s.district.foot(x,z,s.car)&&!s.district.walls((b.x+x)*.5,(b.z+z)*.5,local(.067))){
       exit={x,z};break
      }
     }
    }
    if(!exit)return
    Object.assign(s.player,exit)
   }
   if(rest.b.reservation)rest.b.reservation.player=false
   s.player.yaw+=rest.turn;s.player.pitch=clamp(s.player.pitch+rest.tilt,-1.31,1.22)
   s.rest=null
   $('#walkJump').hidden=false
   s.rise={b:rest.b,start:s.elapsed}
  }
  if(instant)s.rise=null
 }
 function action(){
  const s=live
  if(!s?.ready||s.transition||s.jump||s.crossing)return
  if(Rooms.active)return Rooms.action()
  if(s.rest){stand(s);return}
  const seat=seatNear(s)
  if(seat){sit(s,seat);return}
  const gate=Rooms.near(s)
  if(gate&&Rooms.request(s,gate))return
  const pump=MayorDesk.nozzle(s)
  if(pump){MayorDesk.dispenser(pump);return}
  // A parked door can be within reach from across the municipal line.
  // Transfer the walker to the car's frame for the boarding animation.
  if(!s.car&&s.parked?.hull&&nearby(s)&&cross(s,s.player,s.player.x,s.player.z,true))return
  if(!s.car){msg(s.parked?'Машина осталась в городе '+nameOf(s.parked.id):'В этом месте нет проезжей дороги');return}
  if(!s.driving&&!nearby(s)){msg('Подойди к машине · она отмечена на карте',1.5);return}
  if(Math.abs(s.speed)>local(.69)){msg('Сначала остановись',1.2);return}
  const c=s.car
  if(s.driving){
   MayorDesk.travelCost(s,0,true)
   let exit=null
   for(const q of [1,-1])for(const n of [form.w/2+local(1.03),form.w/2+local(1.54),form.w/2+local(.67),form.w/2+local(2.32)])for(const t of [0,-form.axle,form.axle,-form.l*.77]){
    const x=c.x+q*n*Math.cos(c.yaw)+t*Math.sin(c.yaw),z=c.z-q*n*Math.sin(c.yaw)+t*Math.cos(c.yaw)
    if(!exit&&s.district.foot(x,z,c))exit={x,z,yaw:c.yaw-q*.89,pitch:-.094}
   }
   if(!exit){msg('Нужен свободный край дороги');return}
   s.player=exit
  }
  s.onCar=false;s.walkY=null;s.glance=s.seatPitch=s.steer=s.speed=s.forward=s.strafe=0;s.chase=s.manualRear=false;s.lastTap=null;s.until=0;resetEdge()
  DrivePhysics.pause(s);s.rearYaw=null
  WorldAudio.play('cab');s.transition={entering:!s.driving,age:0}
 }
 function refresh(){
  const s=live,drive=s.driving
  map.hidden=$('#walkKeys').hidden=false
  const hints=drive?[['WS','газ и реверс'],['AD','руль'],['Пробел','тормоз'],['V','камера'],['C','прямо'],['N','окна'],['H','сигнал']]:[['WASD','идти'],['Shift','бежать'],['Пробел','прыжок'],['B','мэр']]
  if(!Rooms.active)hints.push(['Y','маршрут'])
  hints.push(['Tab','<span id="mouseHint">'+(wantsMouse?'освободить мышь':'вернуть обзор')+'</span>'])
  $('#walkKeys').innerHTML=hints.map(([k,t])=>'<span><kbd>'+k+'</kbd> '+t+'</span>').join('')
  $('#walkAct').innerHTML='<span class="kb">E · </span>'+(drive?'Выйти':'За руль')
  $('#walkAct').dataset.prompt=''
  clearTouches();s.hudGear=null
  hud.classList.toggle('driving',drive)
  hud.classList.remove('braking');s.hudBrake=false
  $('#walkPad').hidden=drive
  for(const b of hud.querySelectorAll('.driveKey'))b.hidden=!drive
  $('#walkHealth').hidden=!drive
  s.hudBody=null
  $('#walkSpeed').hidden=$('#walkCam').hidden=!drive
  $('#walkJump').hidden=drive
 }
 const obstacleName={rock:'Камень',tree:'Дерево',log:'Ствол',lamp:'Фонарь',signal:'Светофор',
  utility:'Опора',vehicle:'Машина',bench:'Скамья',table:'Стол',gate:'Ворота',building:'Здание',
  greenhouse:'Теплица',tunnel:'Тоннель',rail:'Ограждение',wall:'Стена',fountain:'Фонтан',post:'Столб',
  tank:'Резервуар',seat:'Сиденье',swing:'Качели',slide:'Горка',carousel:'Карусель',fence:'Забор',bike:'Велосипед',pot:'Вазон'}
 function contactEvent(s,hit){
  const f=s.chassis,h=f.strike
  if(!h||f.contact?.person||(hit!=='solid'&&hit!=='traffic'))return false
  const km=Math.abs(h.km)
  if(s.elapsed<(s.nextImpact||0))return false
  // A harmless graze cannot shield the car from a subsequent real crash.
  if(km<13){
   if((km>=5||f.gliding&&f.collisionSpeed>6)&&s.elapsed>=(s.nextRub||0)){
    s.nextRub=s.elapsed+.49
    WorldAudio.play('scrape',h)
    if(!reducedMotion.matches)traces.strike(s,false)
   }
   return false
  }
  s.nextImpact=s.elapsed+1.24
  WorldAudio.play(km>=56?'wreck':'bump',h)
  if(!reducedMotion.matches)traces.strike(s,true)
  const changed=MayorDesk.accident(f.strike)
  if(changed){
   s.damage=MayorDesk.wear
   s.hitFlash=s.elapsed+.37
   msg((obstacleName[f.contact?.kind]||'Удар')+' · '+km+' км/ч · '+(s.damage?'Кузов '+(100-s.damage)+'%':'Проверь кузов'),2.2)
   return true
  }
  return false
 }
 function move(s,h){
  const p=s.player,c=s.car,t=s.transition
  if(t){
   t.age+=h
   if(t.age>=1.04){
    s.transition=null;s.driving=t.entering;s.walkY=null;refresh()
    WorldAudio.play('latch');if(t.entering&&!MayorDesk.empty())WorldAudio.play('starter')
   }
   return
  }
  const up=pressed('KeyW','ArrowUp'),down=pressed('KeyS','ArrowDown'),forward=up-down
  const side=pressed('KeyA')-pressed('KeyD'),turn=pressed('ArrowLeft')-pressed('ArrowRight')
  if(!s.driving){
   p.yaw+=turn*h*1.95
   if(s.rest){
    if(s.elapsed-s.rest.start>.32&&Math.hypot(forward,side)>.12)stand(s)
    return
   }
   const gain=local(2.565+2.4*pressed('ShiftLeft','ShiftRight'))/Math.max(1,Math.hypot(forward,side))
   const response=1-Math.exp(-h*(s.jump?2.9:15))
   s.forward+=(forward*gain-s.forward)*response
   s.strafe+=(side*gain-s.strafe)*response
   const sn=Math.sin(p.yaw),cs=Math.cos(p.yaw),x=p.x+h*(s.forward*sn+s.strafe*cs),z=p.z+h*(s.forward*cs-s.strafe*sn)
   const x0=p.x,z0=p.z
   moveWalker(s,p,x,z,h)
   const amount=Math.hypot(p.x-x0,p.z-z0)
   s.travel+=amount
   s.landing=Math.max(0,s.landing-h)
   if(!s.jump)s.steps+=amount*StreetUnits.metres*2
   return
  }
  const empty=MayorDesk.empty(),x=c.x,z=c.z
  // An opposing arrow brakes to rest before driving the other way.
  // Two fingers on the arrows act as a stationary brake, even on a grade.
  const brake=empty||pressed('Space')||!!(up&&down)
  DrivePhysics.step(s,h,brake?0:forward,clamp(side+turn,-1,1),brake,s.handbrake=pressed('ShiftLeft','ShiftRight'))
  if(!empty)MayorDesk.travelCost(s,Math.hypot(c.x-x,c.z-z)*StreetUnits.metres)
  const hit=s.chassis.hit
  if(hit&&contactEvent(s,hit))return
  if(hit&&!s.chassis.gliding&&s.until<s.elapsed){
   const name=obstacleName[s.chassis.contact?.kind]
   const text=hit==='traffic'?'Уступи дорогу':name?name+(s.chassis.into<0?' сзади':' впереди'):hit==='coast'||hit==='water'?'Здесь вода':hit==='slope'?'Слишком крутой склон':s.chassis.into<0?'Препятствие сзади':'Препятствие впереди'
   msg(text,1.04)
  }
 }
 // Draw between the last two completed physics samples. At 48 Hz
 // drawing only the last step alternates 2 and 3 ticks per frame. At
 // 144 Hz it occasionally repeats a frame. Never extrapolate through a
 // wall or move the collision hull to the presentation position.
 function startSample(s){
  const a=s.prior??={}
  a.source=s.driving&&!s.transition?s.car:null
  if(!a.source)return
  const p=a.source,f=s.chassis
  a.x=p.x;a.z=p.z;a.yaw=p.yaw;a.steer=s.steer
  a.y=f.y;a.pitch=f.pitch;a.roll=f.roll
 }
 function renderCar(s){
  const a=s.prior,c=s.car,f=s.chassis
  if(!c||!s.driving||s.transition||a?.source!==c)return c
  const b=s.renderCar??={},k=clamp(s.carry,0,1)
  b.x=a.x+(c.x-a.x)*k;b.z=a.z+(c.z-a.z)*k
  b.yaw=a.yaw+delta(a.yaw,c.yaw)*k
  b.y=a.y+(f.y-a.y)*k;b.pitch=a.pitch+(f.pitch-a.pitch)*k
  b.roll=a.roll+(f.roll-a.roll)*k;b.steer=a.steer+(s.steer-a.steer)*k
  return b
 }
 function toggleCamera(){
  if(!live?.driving||live.transition)return
  live.chase=!live.chase
  centerView()
 }
 function stopReverse(s){
  s.parking=false;s.gap=null;s.rearHold=0
  cv.classList.remove('seleneRear')
  hud.classList.remove('parking','nearby','closeGap')
  parking?.clear()
 }
 function reverseLens(s,c){
  // A brake press at positive speed and passive rollback on a slope
  // must not change the view. Stay in the camera briefly at a stop.
  const down=pressed('KeyS','ArrowDown'),manual=pressed('KeyQ')
  if(!down)s.manualRear=false
  const allowed=c&&s.driving&&!s.transition&&!s.chase&&!manual&&!s.manualRear
  const reversing=down&&(s.speed<local(-.065)||s.chassis?.hit&&s.chassis.into<0&&!s.chassis.brake)
  if(reversing||s.parking&&(down||s.speed<local(-.04)))s.rearHold=s.elapsed+.55
  const back=allowed&&(s.parking?s.elapsed<s.rearHold&&s.speed<=0:reversing)
  if(!back){
   if(s.parking)stopReverse(s)
   return
  }
  if(!s.parking){
   s.parking=true;resetEdge();s.lastTap=null
   hud.classList.add('parking');cv.classList.add('seleneRear')
  }
  s.gap=parking.update(s,c,c.steer??s.steer)
  const close=s.gap!=null&&s.gap<2.25
  hud.classList.toggle('nearby',close)
  hud.classList.toggle('closeGap',close&&s.gap<.75)
 }
 function aim(s,dt){
  const {district,player:p}=s,matrix=s.d.root.matrix,c=renderCar(s)
  const visual=c===s.car?s.chassis:c
  s.drawCar=c
  reverseLens(s,c)
  const focus=s.driving?c:p
  s.roof=MountainRoad.shelter(s.d.pass,focus.x,focus.z)
  const blend=s.transition?clamp(s.transition.entering?s.transition.age/1.04:1-s.transition.age/1.04,0,1):+s.driving
  const open=smooth(.10,.45,blend)*(1-smooth(.75,1,blend))
  const foot=district.floor(p.x,p.z)
  if(s.onCar)foot.y=deck(s,p.x,p.z,local(.08))??foot.y
  s.walkY=s.walkY==null?foot.y:s.walkY+(foot.y-s.walkY)*(1-Math.exp(-dt*13))
  let eye=foot,yaw=p.yaw,pitch=p.pitch
  const steady=reducedMotion.matches||StreetLens.lite
  const stride=s.jump||steady?0:Math.min(1,Math.hypot(s.forward,s.strafe)*3.5*factor)
  const cushion=s.landing&&!steady?Math.sin(pi*s.landing/.204)*.048:0
  eye.y=(s.jump?Math.max(foot.y,s.jump.y):s.walkY)+local(StreetUnits.eye+Math.sin(s.steps*2)*stride*.0195-cushion)
  eye.addScaledVector(left(yaw),Math.cos(s.steps)*stride*local(.0165))
  if(s.rest||s.rise){
   const {b,start,turn}=s.rest||s.rise
   const k=steady?1:smooth(0,.386,s.elapsed-start),f=s.rest?k:1-k
   const shift=b.site?.k===1?local(-.202):0
   eye.x+=(b.x+b.ux*local(.066)+shift*b.uz-eye.x)*f
   eye.z+=(b.z+b.uz*local(.066)-shift*b.ux-eye.z)*f
   eye.y+=(b.y+local(.721)-eye.y)*f
   if(s.rest){yaw+=turn*k;pitch=clamp(pitch+s.rest.tilt*k,-1.31,1.22)}
   else if(k===1)s.rise=null
  }
  const parked=!c&&s.parked
  const owner=parked?parked.matrix:matrix
  if(!rig.matrix.equals(owner)){rig.matrix.copy(owner);rig.matrixWorldNeedsUpdate=true}
  vehicle.root.visible=!!c||!!(parked&&cache.get(parked.id)?.root.visible)
  if(c){
   const frame=s.chassis,slope=visual.pitch,ground=V(c.x,visual.y,c.z),along=heading(c.yaw),side=left(c.yaw)
   vehicle.root.position.copy(ground);vehicle.root.rotation.set(-slope,c.yaw,visual.roll,'YXZ')
   s.lookingBack=s.parking||!!pressed('KeyQ')
   if(blend>0){
    const portrait=1-smooth(.64,1.05,innerWidth/innerHeight)
    // Lean into the gap between the two headrests when looking aft.
    // The eye path is continuous across ±π, including in portrait mode.
    const turn=Math.abs(s.glance),leanBack=smooth(1.2,2.68,turn)
    // A brief lift over the near seat during the shoulder check. Settle
    // between the headrests again once facing the rear window.
    const shoulder=smooth(1.15,2.15,turn)*(1-smooth(2.27,3.05,turn))
    const seat=V(.042*(1-leanBack)+frame.ay*.00034,
     form.cabin(.158-.003*portrait+.01*leanBack+.016*shoulder),
     -.036+.014*portrait-.031*leanBack-.009*shoulder-frame.ax*.00039+frame.shock*.004)
    seat.multiply(V(form.cross,form.cross,form.body)).applyQuaternion(vehicle.root.quaternion).add(ground)
    const stand=ground.clone().addScaledVector(side,form.w/2+local(.92)).addScaledVector(along,-.084*form.body)
    stand.y+=local(1.53)
    const f=smooth(0,.46,blend),g=smooth(.4,.87,blend)
    eye.lerp(stand,f).lerp(seat,g)
    if(blend<1)eye.y-=local(.09)*Math.sin(g*pi)
    yaw+=delta(yaw,c.yaw+s.glance)*smooth(.08,.91,blend)
    // The camera already uses radial up. Subtract the local tangent
    // exactly once, keeping the real slope and spring movement.
    const incline=slope-frame.levelPitch
    pitch+=(-.109+.103*shoulder+incline*.79+s.seatPitch-pitch)*smooth(.35,.9,blend)-.15*Math.sin(pi*blend)
    const reverse=s.driving&&pressed('KeyQ')
    if(s.parking){
     // Mount the lens inside the bumper outline. Even when pressed
     // against a wall the near plane stays on our side of it.
     yaw=c.yaw+pi
     eye.copy(ground).add(V(0,local(1.19+.27*portrait),local(.34)-form.l/2).applyQuaternion(vehicle.root.quaternion))
     pitch=-.41-.84*incline
     s.rearYaw=s.boom=null
    }else if((s.chase||reverse)&&s.driving){
     if(s.rearYaw==null)s.rearYaw=c.yaw
     s.rearYaw+=delta(s.rearYaw,c.yaw)*(1-Math.exp(-dt*6.4))
     yaw=s.rearYaw+(reverse?pi:s.glance)
     const ray=heading(yaw),length=reverse?1.06+Math.abs(s.speed)*.074:.63+.11*portrait+Math.abs(s.speed)*.064
     let span=length
     for(let a=.27;a<length;a+=.074){
      if(district.walls(c.x-a*ray.x,c.z-a*ray.z,.078)){span=Math.max(.20,a-.075);break}
     }
     s.boom=Math.min(span,(s.boom??span)+dt*1.92)
     eye.copy(ground).addScaledVector(ray,-s.boom)
     const curve=surface(eye).y-surface(ground).y
     eye.y=Math.max(eye.y+curve+(reverse?.302:.207)+.208*s.boom-.45*incline*s.boom,district.floor(eye.x,eye.z).y+.22)
     const tunnel=s.d.pass
     if(tunnel&&MountainRoad.shelter(tunnel,eye.x,eye.z)){
      const r=(eye.x-tunnel.mid.x)*tunnel.axis.z-(eye.z-tunnel.mid.z)*tunnel.axis.x
      const roof=tunnel.rise+Math.sqrt(Math.max(0,tunnel.width*tunnel.width-r*r))
      eye.y=Math.min(eye.y,district.floor(eye.x,eye.z).y+roof-.074)
     }
     const lift=reverse?0:.028+.104*(1-smooth(256,448,innerHeight))
     pitch=-Math.atan2(eye.y-ground.y-curve-(reverse?.172:.133),s.boom+.25)+s.seatPitch*.73-lift
    }else{s.rearYaw=null;s.boom=null}
   }
  }
  target.copy(eye).applyMatrix4(matrix)
  camera.position.copy(target)
  camera.up.copy(target).normalize()
  // The active town changes at the boundary. The horizon, lighting and
  // dashboard clock follow the actual continuous position on the globe.
  const day=sunlight(camera.up),hour=solarHour(camera.up)
  // Sample the HUD before copying its map to the in-car display.
  display(s,hour)
  if(c)vehicle.update(open,visual.steer??s.steer,s.advance,Math.max(1-day,s.roof),blend>.74,s.speed,c.yaw,hour,s.chassis.brake,s.chassis,blend,dt)
  const f=heading(yaw).transformDirection(matrix).projectOnPlane(camera.up).normalize()
  camera.lookAt(target.clone().add(f).addScaledVector(camera.up,Math.tan(pitch)))
  if(blend&&!s.chase&&!s.lookingBack)camera.rotateZ((s.chassis.levelRoll-visual.roll)*.59*blend)
  // Ease the head into a lateral step and soften the pitch on landing.
  // At walking pace, a stationary character keeps the reference lens.
  const running=smooth(2.75,4.96,StreetUnits.metres*Math.hypot(s.forward,s.strafe))
  const speed=StreetUnits.metres*Math.abs(s.speed)
  const turn=s.driving?clamp(-s.chassis.ay*.0018,-.011,.011):clamp(s.strafe*StreetUnits.metres*.003,-.012,.012)
  const follow=1-Math.exp(-dt*8.6)
  s.lean=steady?0:(s.lean||0)+(turn-(s.lean||0))*follow
  const wide=s.driving?3.35*smooth(4.9,21,speed):2.26*running
  s.fovBoost=steady?0:(s.fovBoost||0)+(wide-(s.fovBoost||0))*follow
  if(!steady&&!s.parking){
   camera.rotateZ(s.lean+.0027*Math.sin(s.steps)*stride*(1-blend))
   camera.rotateX((.00184*Math.sin(2*s.steps-.65)*stride-cushion*.129)*(1-blend))
  }
  const ratio=innerWidth/innerHeight,view=s.parking?(ratio<.94?100:78):(ratio<.94?85:s.driving&&!s.chase?71:65)+s.fovBoost
  if(camera.aspect!==ratio||camera.fov!==view){
   camera.aspect=ratio;camera.fov=view;camera.updateProjectionMatrix()
  }
  camera.updateMatrixWorld(true)
  SurfaceKit.reflectStreet(s)
  sky.update(camera,day);traces.update(s,day,camera)
  ShoreTrip.render(rig,s)
 }
 function drawMap(s){
  const c=ctx,p=s.driving?s.car:s.rest?{x:s.rest.b.x,z:s.rest.b.z,yaw:s.player.yaw+s.rest.turn}:s.player
  const scale=s.wideMap?9:s.driving?17:25
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#132a35ec';c.fillRect(0,0,336,336)
  c.translate(168,168);c.scale(scale,scale);c.rotate(pi+p.yaw);c.translate(-p.x,-p.z)
  c.lineCap='round'
  WaterSkin.minimap(s.d,c,scale)
  for(const b of s.district.sites){
   c.fillStyle=b.park?'#427f62':'#405766'
   c.save();c.translate(b.x,b.z);c.rotate(-Math.atan2(b.ux,b.uz));c.fillRect(-b.r,-b.r,b.r*2,b.r*2);c.restore()
  }
  function road(r){
   c.strokeStyle=r.level===1?'#6a8490':'#adc0c1';c.lineWidth=Math.max(2.65/scale,r.half*1.32)
   c.beginPath();c.moveTo(r.a.x,r.a.z);c.lineTo(r.b.x,r.b.z);c.stroke()
  }
  // Both halves of the highway belong on the dashboard before the car
  // reaches the sign. Project the neighbour onto this tangent plane.
  for(const cell of s.d.c.near){
   const tile=cache.get(cell.id)
   if(!tile?.root.visible||tile.streetEdge!==s.d.c)continue
   c.save()
   const host=s.d.c,shift=cell.origin.clone().sub(host.origin)
   c.transform(cell.east.dot(host.east),cell.east.dot(host.south),cell.south.dot(host.east),cell.south.dot(host.south),shift.dot(host.east),shift.dot(host.south))
   if(tile.streetIndex){
    for(const r of tile.streetIndex.roads)road(r)
   }else for(const tail of tile.exits)if(tail?.length){
    c.strokeStyle='#adc0c1';c.lineWidth=Math.max(2.65/scale,roadHalf(tile.step,2)*1.32)
    c.beginPath();c.moveTo(tail[0].x,tail[0].z)
    for(let j=1;j<tail.length;j++)c.lineTo(tail[j].x,tail[j].z)
    c.stroke()
   }
   c.restore()
  }
  for(const r of s.district.roads)road(r)
  MayorDesk.routeLine(s,c,p,scale)
  if(!s.driving&&!s.wideMap)for(const b of s.district.benches){
   if((b.x-p.x)**2+(b.z-p.z)**2>37||b.reservation?.player)continue
   c.fillStyle='#91d9b9';c.fillRect(b.x-.096,b.z-.096,.192,.192)
  }
  c.setTransform(1,0,0,1,168,168)
  c.fillStyle='#72ffdc28';c.beginPath();c.moveTo(0,0);c.arc(0,0,84,-2.14,-1.0);c.fill()
  const parkedCar=carHere(s)
  if(!s.driving&&parkedCar){
   const dx=parkedCar.x-p.x,dz=parkedCar.z-p.z,r=Math.min(141/Math.max(.001,Math.hypot(dx,dz)),scale)
   const x=(-Math.cos(p.yaw)*dx+Math.sin(p.yaw)*dz)*r,y=(-Math.sin(p.yaw)*dx-Math.cos(p.yaw)*dz)*r
   c.beginPath();c.arc(x,y,19,0,tau);c.fillStyle='#ffc275';c.fill();c.strokeStyle='#493b29';c.lineWidth=3;c.stroke()
   c.fillStyle='#162a37';c.textAlign='center';c.font='bold 26px system-ui';c.fillText('P',x,y+9)
  }
  MayorDesk.pin(s,c,p,scale)
  c.beginPath();c.moveTo(0,-17);c.lineTo(13,13);c.lineTo(0,8);c.lineTo(-13,13);c.closePath()
  c.fillStyle='#93ffe1';c.strokeStyle='#112733';c.lineWidth=4;c.stroke();c.fill()
 }
 function display(s,hour){
  const drive=s.driving,prompt=$('#walkAct'),info=$('#walkInfo')
  if(s.elapsed>6.4||s.driving||s.transition||s.jump||s.travel>.05)hideRotation()
  const flash=s.elapsed<s.hitFlash
  if(s.flashing!==flash){s.flashing=flash;hud.classList.toggle('impact',flash)}
  info.hidden=s.elapsed>=s.until
  if(!info.hidden&&info.textContent!==s.message)info.textContent=s.message
  if(s.rest&&seatTaken(s.rest.b,solarHour(s.d.c.v)))stand(s)
  const seat=seatNear(s),gate=Rooms.near(s),pump=MayorDesk.nozzle(s)
  const text=s.rest?'Встать':seat?'Сесть на скамейку':gate?'Войти · '+E.types[gate.k][0]:pump?'Колонка № '+pump.n:drive?'Выйти':'За руль'
  if(text!==prompt.dataset.prompt){
   prompt.dataset.prompt=text
   prompt.innerHTML='<span class="kb">E</span>'
   prompt.append(document.createTextNode(text))
  }
  prompt.hidden=!info.hidden||!!s.jump||!!s.transition||!!s.crossing||!(drive?Math.abs(s.speed)<=local(.69)&&!pressed('KeyW','KeyS','ArrowUp','ArrowDown'):s.rest||seat||gate||pump||nearby(s))
  // Keep instruments in step with the mirror without drawing the map
  // or rebuilding text nodes on every frame.
  const time=Math.floor(hour*60)
  if(s.hudMinute!==time||s.mapTime<0){
   $('#walkTown span').textContent=String(Math.floor(time/60)%24).padStart(2,'0')+':'+String(time%60).padStart(2,'0')
   s.hudMinute=time
  }
  if(drive){
   const speed=StreetUnits.speed(s.speed),gear=StreetUnits.gear(s.speed,s.chassis)
   if(s.hudBody!==s.damage){
    const b=$('#walkHealth')
    s.hudBody=s.damage;b.querySelector('span').textContent=(100-s.damage)+'%'
    b.classList.toggle('damaged',s.damage>0)
    b.setAttribute('aria-label','Кузов '+(100-s.damage)+'%. Состояние и ремонт')
   }
   const braking=s.chassis.brake
   if(s.hudBrake!==braking){s.hudBrake=braking;hud.classList.toggle('braking',braking)}
   const rev=Math.round((s.chassis.rpm||832)/92)
   if(s.hudRev!==rev){
    s.hudRev=rev;$('#walkRev i').style.transform='scaleX('+Math.min(1,rev/60)+')'
   }
   if(s.hudSpeed!==speed){
    $('#walkSpeed strong').textContent=speed
    s.hudSpeed=speed
   }
   const label=!s.parking?s.chassis.label:s.gap==null?'Назад':s.gap<.28?'СТОП':(Math.floor(s.gap*10)/10).toFixed(1).replace('.',',')+' м'
   if(s.hudGear!==gear||s.hudRoad!==label){
    $('#walkSpeed small').textContent=s.hudRoad=label
    $('#walkSpeed b').textContent=s.hudGear=gear
    s.mapTime=-1
   }
  }
  if(s.elapsed-s.mapTime<.083)return
  s.mapTime=s.elapsed;drawMap(s)
  const place=$('#walkPlace'),parkedCar=carHere(s)
  const detail=drive?s.parking?'Камера заднего вида':s.chase?'Внешняя камера':'За рулём':s.onCar?'На машине':s.rest?'На скамейке':gate?E.types[gate.k][0]+' · № '+(gate.index+1):
   parkedCar?'До машины '+Math.round(StreetUnits.metres*Math.hypot(parkedCar.x-s.player.x,parkedCar.z-s.player.z))+' м':'Пешком'
  const timing=s.measure
  const caption=timing?.running?'Замер · '+Math.ceil((15000-timing.elapsed)/1000)+' с':
   timing?.until>s.elapsed?timing.fps+' кадр/с · итоги ↗':detail
  if(place.textContent!==caption)place.textContent=caption
 }
 function reserve(){
  const s=live
  if(!s?.ready)return
  const put=(u,x,yaw,basis=s.d.root.matrix)=>{
   const p=x.clone().applyMatrix4(basis)
   p.f=heading(yaw).transformDirection(basis);p.r=left(yaw).transformDirection(basis)
   u.pose=p;occupy(u,p)
  }
  carUser.requesting=!!(s.driving&&!s.transition&&s.askUntil>s.elapsed)
  if(s.car){carUser.speed=Math.abs(s.speed);put(carUser,vehicle.root.position,(s.drawCar||s.car).yaw)}
  else if(s.parked&&vehicle.root.visible){
   carUser.speed=0;put(carUser,vehicle.root.position,s.parked.car.yaw,s.parked.matrix)
  }
  if(!s.driving&&!Rooms.active){
   const p=s.rest?.b||s.player
   put(walker,s.district.floor(p.x,p.z),s.player.yaw+(s.rest?.turn||0))
  }
 }
 // Transfer within the same fixed-rate physics step. Validate the far
 // half of the vehicle before changing ownership, camera or town UI.
 function cross(s,p,x,z,boarding=false){
  const next=boarding?byId.get(s.parked.id):s.district.neighbour(p.x,p.z)
  if(!next)return false
  const from=s.d.c,world=globalPoint(from,V(p.x,0,p.z)),q=localPoint(next,world)
  const floor=s.district.floor(p.x,p.z).y
  // Gnomonic coordinates identify the correct neighbour. Place the
  // vehicle using the actual surface point in the next tangent frame,
  // so an overlap of a few cm between the two pavements costs no speed.
  const point=V(p.x,floor,p.z).applyMatrix4(s.d.root.matrix).sub(next.origin)
  const forward=heading(p.yaw)
  forward.y=-(forward.x*p.x+forward.z*p.z)/R
  forward.transformDirection(s.d.root.matrix)
  const yaw=Math.atan2(forward.dot(next.east),forward.dot(next.south))
  const landing=streetLanding(next),d=landing?.index
  const east=point.dot(next.east),south=point.dot(next.south)
  if(d&&d.inside(east,south)&&Math.hypot(q.x-east,q.z-south)<.024)q.set(east,0,south)
  const car=s.parked?.id===next.id?s.parked.car:null
  if(!d||!(s.driving?d.wheel(q.x,q.z,yaw):boarding?car&&d.wheel(car.x,car.z,car.yaw):d.foot(q.x,q.z,car))){
   p.x=x;p.z=z
   s.speed=s.forward=s.strafe=0;DrivePhysics.pause(s)
   if(s.until<s.elapsed)msg('Путь занят · выбери другой проезд',1.4)
   return true
  }
  const turn=delta(p.yaw,yaw),old=s.chassis,oldDistrict=s.district
  const raise=d.floor(q.x,q.z).y-floor
  const prior=s.prior
  if(s.driving&&prior?.source===p){
   const pos=V(prior.x,prior.y,prior.z).applyMatrix4(s.d.root.matrix).sub(next.origin)
   prior.x=pos.dot(next.east);prior.z=pos.dot(next.south)
   prior.y=pos.dot(next.v);prior.yaw+=turn
  }
  Object.assign(p,{x:q.x,z:q.z,yaw})
  if(s.driving)Object.assign(s.player,p)
  else{
   if(s.car)s.parked={id:from.id,car:s.car,matrix:s.d.root.matrix.clone(),height:old.y}
   s.car=car
   if(car)s.parked=null
   else if(s.parked){
    const home=s.parked
    home.hull=null
    if(next.near.includes(byId.get(home.id))){
     const v=V(home.car.x,home.height,home.car.z).applyMatrix4(home.matrix).sub(next.origin)
     const f=heading(home.car.yaw).transformDirection(home.matrix)
     home.hull={x:v.dot(next.east),z:v.dot(next.south),yaw:Math.atan2(f.dot(next.east),f.dot(next.south))}
    }
   }
  }
  if(s.walkY!=null)s.walkY+=raise
  if(s.jump)s.jump.y+=raise
  if(s.rearYaw!=null)s.rearYaw+=turn
  s.d=landing.tile;s.district=d;s.id=next.id
  s.chassis=s.car?DrivePhysics.create(d,s.car):null
  if(s.driving){
   const f=s.chassis
   for(const k of ['lat','omega','ax','ay','distance','terrainHits','reverseDelay',
    'brake','pitchV','rollV','heaveV','shock','skid','lock','into','impact','load','range','shifting','rpm'])f[k]=old[k]
   f.y+=old.y-old.height;f.pitch+=old.pitch-old.grade;f.roll+=old.roll-old.bank
   if(prior?.source===p){
    prior.pitch+=f.levelPitch-old.levelPitch
    prior.roll+=f.levelRoll-old.levelRoll
   }
  }
  rig.matrix.copy(s.d.root.matrix);rig.matrixWorldNeedsUpdate=true
  traces.reset();s.beamAt=null;s.mapTime=-1;s.hudAt=null
  landing.tile.streetEdge=null
  const previous=current();previous.streetEdge=next;previous.streetIndex=oldDistrict
  center.copy(next.v);activate(next);setAsideHidden(true)
  $('#walkTown b').textContent=nameOf(s.id)
  s.guidance=s.guide=null
  if(!boarding)MayorDesk.directions(s)
  dirty=true;wakeWorld()
  return false
 }
 function step(dt){
  const s=live
  if(!s){
   if(enter)enter.hidden=!!(currentCell.r<0||zoom<.32||flight||tool||dayTour!=null||following>=0||document.body.classList.contains('trainRide')||(mobile&&!side.hidden))
   return
  }
  if(id!==s.id||currentCell.r<0){close();return}
  let d=current()
  // A completed construction or daily synchronisation can invalidate
  // a visible tile. Finish its replacement before rendering this frame,
  // keeping the perspective lens and the car's world position.
  if(s.ready&&s.player&&(!d?.buildings||d.inProgress||!d.fleet))
   d=streetLanding(currentCell)?.tile||d
  if(s.d!==d||!d?.buildings||d.inProgress||!d.fleet){stand(s,true);Rooms.teardown();s.crossing=null}
  if(!d?.buildings||d.inProgress||!d.fleet){
   s.ready=false;return
  }
  if(!s.ready||s.d!==d){
   const resume=s.d&&s.player
   s.d=d;s.district=streetContact(d)
   rig.matrix.copy(d.root.matrix);rig.matrixWorldNeedsUpdate=true
   if(!rig.parent)scene.add(rig,sky.dome)
   scene.fog=sky.fog
   s.district.traffic()
   if(!resume||!s.driving&&!s.district.foot(s.player.x,s.player.z,s.onCar||s.jump?null:s.car)||s.car&&!s.district.wheel(s.car.x,s.car.z,s.car.yaw))reset()
   else{
    if(!s.driving||!s.chassis)s.chassis=s.car?DrivePhysics.create(s.district,s.car):null
    s.beamAt=null;s.mapTime=-1;s.ready=true
   }
   if(!live)return
  }
  if(hud.classList.contains('entering'))hud.classList.remove('entering')
  if(edgeTurn&&wantsMouse&&!document.pointerLockElement&&!document.hidden&&!s.transition&&!dlg.open&&$('#roomPanel').hidden)
   turnLook(edgeTurn*Math.min(.075,dt),0,1)
  if(s.shore&&!Rooms.active&&!s.transition&&!dlg.open)ShoreTrip.update(s)
  else if(!dlg.open&&s.ready)MayorDesk.directions(s)
  if(s.hudAt==null||s.elapsed-s.hudAt>.15||s.hudAt>s.elapsed){s.hudAt=s.elapsed;MayorDesk.hud(s)}
  if(Rooms.active){
   ShoreTrip.render(rig,null)
   s.elapsed+=dt;Rooms.step(s,dt,pressed)
   if(Rooms.active)return
  }
  // Invalidate only the contact index on an asynchronous redraw. Never
  // respawn the player or discard the car suspension and steering state.
  if(s.district.changed()){
   s.district=streetDistrict(d)
   if(s.rest){
    const old=s.rest.b
    const seat=s.district.benches.find(b=>Math.hypot(old.x-b.x,old.z-b.z)<local(.082))
    if(seat){
     if(old.reservation)old.reservation.player=false
     s.rest.b=seat
     if(seat.reservation)seat.reservation.player=true
    }else stand(s,true)
   }
   s.mapTime=-1
  }
  s.elapsed+=dt;s.advance=0;s.damage=MayorDesk.wear
  s.district.traffic()
  if(!s.ready)return
  if(Rooms.advance(s,dt)){
   if(Rooms.active)Rooms.step(s,dt,pressed)
   else aim(s,dt)
   return
  }
  if(!dlg.open&&!document.hidden){
   s.carry+=Math.min(dt,.16)*120
   const n=Math.floor(s.carry+1e-7)
   s.carry-=n
   for(let i=0;i<n;i++){
    const p=s.driving?s.car:s.player,x=p.x,z=p.z
    if(i===n-1)startSample(s)
    move(s,1/120)
    if(!s.transition&&(p.x!==x||p.z!==z)&&!s.district.inside(p.x,p.z)&&cross(s,p,x,z))break
   }
  }
  aim(s,dt)
 }
 return {install,open,shore,measure,sampleFrame,visit,close,unlock,pauseFor,primeRig,inspectCar:(canvas,hit)=>vehicle.inspect(canvas,hit),eye,localEye,projectWorld,step,reserve,get state(){return live}}
})()
