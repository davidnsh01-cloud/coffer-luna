// Ship the first neighbourhood before the first click on the street. All of
// these are live game assets. No simulation ticks or save.
const Dawn=(()=>{
 const screen=document.getElementById('dawn'),report={times:{},compiled:0}
 const pause=()=>new Promise(resolve=>{
  if(document.hidden)setTimeout(resolve,15)
  else requestAnimationFrame(()=>resolve())
 })
 let shown=0
 function tell(label,value){
  if(!screen)return
  value=Math.min(100,Math.max(Math.floor(value),shown))
  if(shown===value&&$('#dPhase').textContent===label)return
  shown=value
  $('#dPhase').textContent=label
  $('#dCount').textContent=value+'%'
  $('#dTrack i').style.transform='scaleX('+(value/100)+')'
 }
 function mark(name){report.times[name]=Math.round(performance.now())}
 async function consume(iterator,stage,min,max){
  let rounds=0,until=performance.now()+9,step
  do{
   step=iterator.next()
   if(performance.now()>until&&!step.done){
    tell(stage,min+(max-min)*Math.min(.95,++rounds/8))
    await pause();until=performance.now()+9
   }
  }while(!step.done)
  tell(stage,max)
  return step.value
 }
 // compile() links programs, but the first render still has to allocate
 // vertex buffers, resolve uniforms, upload atlases and generate mipmaps.
 // Warm just the live neighbourhood in a tiny target behind the loader.
 function upload(d){
  const gl=renderer.getContext()
  if(gl.isContextLost()||!d?.buildings)return
  const saved=renderer.getRenderTarget(),target=new T.WebGLRenderTarget(4,4)
  const world=new T.Scene(),view=new T.OrthographicCamera(-65,65,65,-65,1,210)
  world.fog=scene.fog
  view.position.copy(d.c.origin).addScaledVector(d.c.v,100)
  view.up.copy(d.c.south);view.lookAt(d.c.origin)
  const roots=[d.root,...StreetPlay.primeRig()]
  if(!StreetLens.lite)roots.push(NearNature.prime())
  // No reparenting or artificial traffic. Restore visibility even if WebGL
  // is interrupted halfway through the pass.
  world.children.push(sun,amb,sun.target,...roots)
  const hidden=[...roots,d.buildings,d.gardens].filter(m=>m&&!m.visible)
  const shadows=renderer.shadowMap,auto=shadows.autoUpdate,dirty=shadows.needsUpdate
  try{
   shadows.autoUpdate=shadows.needsUpdate=false
   for(const m of hidden)m.visible=true
   renderer.setRenderTarget(target)
   renderer.render(world,view)
   gl.flush()
   report.buffers=renderer.info.memory.geometries
  }finally{
   for(const m of hidden)m.visible=false
   shadows.autoUpdate=auto;shadows.needsUpdate=dirty
   renderer.setRenderTarget(saved);target.dispose()
  }
 }
 async function prepare(c){
  mark('start')
  const worlds=Flight3D.warmSkins()
  tell('Собираем планеты',15)
  await pause()
  try{
   if(c.r>=0){
    // Keep fog enabled even at zero density. Switching off the define when
    // zooming out would force the driver to link all 3D materials twice.
    scene.fog??=new T.FogExp2(0xa9cadb,0)
    primeCityShaders()
    const start=performance.now()
    while(!prepared.has(c.id)&&!workerFailed&&pendingStreet!=null&&performance.now()-start<1050)await pause()
    mark('roads')
    const d=cache.get(c.id)||await consume(districtSteps(c),'Прокладываем улицы',24,36)
    if(d&&!d.buildings&&d===cache.get(c.id)){
     await consume(prepareTile(c,1,d),'Строим кварталы',37,52)
     d.root.visible=false
    }
    mark('district')
    if(d?.buildings&&!d.inProgress){
     if(!d.gardens)growGardens(d)
     // Traverse a temporary list without reparenting the actual city meshes.
     const group=new T.Group()
     if(!d._fx)CityAtmosphere.buildTileFx(d,townOf(d.c.id))
     if(!passengerBatches.has('A'))passengerBatches.set('A',makePassenger('A',false))
     const detail=StreetLens.lite?'A-interior':'A-street'
     if(!passengerBatches.has(detail))passengerBatches.set(detail,makePassenger('A',!StreetLens.lite,true))
     // Only the body and roof carry per-car paint. The cabin, windows and
     // driver rely on vertex colours and have different shader cache keys.
     for(const key of ['A',detail]){
      const fleet=passengerBatches.get(key).meshes
      for(const j of [1,2])if(!fleet[j].instanceColor)fleet[j].setColorAt(0,new T.Color(1,1,1))
      group.children.push(...fleet)
     }
     group.children.push(d.root,globe,wheels,contact)
     // The map stays on the standard framebuffer when the camera is high.
     // Share all compiled programs during the descent to human eye level.
     renderer.compile(group,cam,scene)
     group.children.push(...StreetPlay.primeRig(),Climate.prime())
     const cityActors=StreetPeople.streetPalette()
     cityActors.push(StreetLamps.lit(SurfaceKit.detail(new T.MeshLambertMaterial(),'people')),
      StreetLamps.lit(SurfaceKit.detail(new T.MeshLambertMaterial(),'transit')),StreetLamps.lit(greenhouseMat))
     const commuters=cityActors.map(material=>{
      const commuter=new T.InstancedMesh(cube,material,1)
      commuter.setColorAt(0,new T.Color(1,1,1))
      warmMaterials.push(material)
      return commuter
     })
     group.children.push(...commuters)
     if(!StreetLens.lite)group.children.push(NearNature.prime())
     if(!handheld&&!StreetLens.lite){
      const tunnel=new T.Group()
      MountainRoad.prime(tunnel,cube)
      for(const m of tunnel.children)warmMaterials.push(m.material)
      group.children.push(tunnel)
     }
     StreetLens.prime(group)
     // Prepare the same residents, cars and collision index the player
     // will use. Overlap this CPU work with the driver's shader queue.
     if(d===current()&&!d.fleet&&!d.preparingFleet){
      await consume(planFleet(d,cur()),'Заселяем квартал',52,53)
      d.pendingCrowd=false
      await pause()
      streetContact(d)
      mark('streets')
     }
     for(const commuter of commuters)commuter.dispose()
     group.children.length=0
    }
    mark('links')
   }
   await worlds;mark('planets')
   const gl=renderer.getContext()
   gl.flush()
   const programs=renderer.info.programs.slice(),pending=new Set(programs)
   report.compiled=pending.size
   const began=performance.now()
   while(pending.size&&performance.now()-began<18500&&!gl.isContextLost()){
    for(const p of pending)if(!p.isReady||p.isReady())pending.delete(p)
    tell('Готовим материалы и свет',54+36*(1-pending.size/programs.length))
    if(pending.size)await pause()
   }
   // Three defers the first uniform lookup (and its synchronous program
   // log read) until an object reaches the view. Resolve completed links
   // here, before any large texture upload can queue behind the check.
   for(const p of programs)if(!pending.has(p))p.getUniforms?.()
   mark('ready')
   if(c.r>=0){
    tell('Загружаем текстуры улиц',92)
    await pause()
    upload(cache.get(c.id))
    mark('textures')
   }
  }catch(e){
   console.warn('SELENE · отложенная подготовка',e)
   report.fallback=e.message
   const d=cache.get(c.id)
   if(d?.inProgress)drop(d)
  }
  tell('Выходим на орбиту',95)
  await pause()
 }
 function finish(){
  mark('first')
  if(!screen)return
  tell('Город готов',100)
  screen.classList.add('dReady')
  setTimeout(()=>screen.remove(),490)
 }
 return {prepare,finish,report,tell}
})()
