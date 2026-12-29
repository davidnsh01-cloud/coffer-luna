// Local observing deck. Reuses the live game's surface, crater map, solar
// material and ephemeris. The calendar here never writes to the world.
const Skywatch=(()=>{
 let surface,lights,opener,scope,session=0
 function button(bar){
  opener=btn(bar,'Луна и затмения',open,'slim')
  opener.id='watchSky'
 }
 const titles=['Земля','Орбита Луны','Фазы Луны','Солнечное','Тень на Земле','Лунное']
 const descriptions=[
  'Год на орбите. Солнце находится в одном из фокусов эллипса.',
  'Сидерический месяц. Луна обращена к Земле одной стороной.',
  'Смена фаз за лунный месяц при наблюдении с Земли.',
  'Солнечное затмение с точки на пути полной тени.',
  'Вид из космоса во время того же затмения. Тёмный центр окружён полутенью.',
  'Лунное затмение. Свет, прошедший через атмосферу Земли, окрашивает Луну.'
 ]
 const durations=[25,38,19,16,12,15]
 const clamp=x=>Math.max(0,Math.min(1,x))
 function create(){
  const f=makeSolarFrame(T,Space)
  const output=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true})
  output.setSize(1104,621,false)
  const scene=new T.Scene(),eye=new T.OrthographicCamera(-2,2,1,-1,.1,90)
  const sky=document.createElement('canvas');sky.width=1920;sky.height=1080
  const g=sky.getContext('2d')
  g.fillStyle='#02040b';g.fillRect(0,0,1920,1080);g.globalAlpha=.32
  const texture=$('#sky')
  if(texture.naturalWidth)g.drawImage(texture,0,texture.naturalHeight*.21875,texture.naturalWidth,texture.naturalHeight*.5625,0,0,1920,1080)
  g.globalAlpha=1
  for(let j=1;j<976;j++){
   const h=j*.754877666%1,k=j*.56984029%1
   g.fillStyle='rgba(209,225,255,'+(.09+(j*.07%1)**3*.49)+')'
   const r=.35+(j*1.213%1)**4*.96
   g.beginPath();g.arc(h*1920,k*1080,r,0,tau);g.fill()
  }
  scene.background=new T.CanvasTexture(sky);scene.background.colorSpace=T.SRGBColorSpace
  const moon=luna.clone(),sun=Flight3D.solarModel(1)
  moon.material=luna.material.clone()
  moon.visible=true
  let phase=0
  sun.onBeforeRender=()=>{sun.material.uniforms.phase.value=phase}
  const corona=new T.Mesh(new T.PlaneGeometry(11,11),new T.ShaderMaterial({
   depthWrite:false,transparent:true,blending:T.AdditiveBlending,
   uniforms:{phase:{value:0},exposure:{value:0}},
   vertexShader:'varying vec2 uvp;void main(){uvp=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 uvp;uniform float phase,exposure;
   void main(){
    float r=length(uvp),h=max(.0,r-1.),a=atan(uvp.y,uvp.x);
    float x=a+.075*sin(3.*a+h*2.-phase*.12)*h;
    float flow=sin(32.*x+sin(a*11.))+sin(67.*x+sin(a*37.));
    float strands=pow(.52+.16*flow+.14*sin(x*193.+flow),3.);
    float wind=.66+.54*pow(abs(cos(x+.42)),6.)+.17*flow;
    float light=exp(-h*3.8)+.61*exp(-h*1.65/max(.16,wind))*(.4+strands*2.);
    float jets=pow(abs(cos(a+.33)),44.)+.56*pow(abs(cos(a-1.12)),52.);
    vec3 warm=vec3(1.,.44,.085);
    vec3 edge=vec3(1.,.22,.056)*exp(-h*54.)*(1.+1.8*strands);
    vec3 band=mix(warm,vec3(.75,.872,1.),exposure)*light*(.32+.44*exposure);
    vec3 streaks=vec3(.61,.79,1.)*jets*.41*exp(-h*1.3)*exposure;
    gl_FragColor=vec4((edge+band+streaks)*(1.-smoothstep(3.,5.,r)),1.);
   }`
  }))
  const earth=new T.Group(),land=surface.clone(),cities=lights.clone()
  land.material=surface.material.clone()
  land.material.opacity=1;land.material.transparent=false
  const sparkle={value:V()},t={value:0}
  land.material.onBeforeCompile=sh=>{
   surface.material.onBeforeCompile(sh)
   bindSolarLight(sh,f);sh.uniforms.source={value:f.ray};sh.uniforms.overview={value:1}
   sh.uniforms.tide=t;sh.uniforms.lightSpot=sparkle
  }
  const air=halo.clone();air.material=halo.material.clone();air.visible=true
  air.material.uniforms.raySun.value=f.ray
  cities.material=lights.material.clone()
  cities.material.uniforms.source.value=f.ray;cities.material.uniforms.overview.value=1
  cities.material.vertexShader=cities.material.vertexShader.replace('12800.','1.5')
  earth.add(land,cities,air)
  function ring(color){
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(240*3),3))
   const line=new T.LineLoop(geometry,new T.LineBasicMaterial({color,transparent:true,opacity:.57}))
   line.frustumCulled=false;scene.add(line)
   return line
  }
  const orbit=ring(0x91bdd8)
  function ellipse(peri,pole,e,r){
   const attr=orbit.geometry.attributes.position,q=V().crossVectors(pole,peri)
   for(let i=0;i<attr.count;i++){
    const a=i*tau/attr.count,v=peri.clone().multiplyScalar(r*(Math.cos(a)-e))
     .addScaledVector(q,r*Math.sqrt(1-e*e)*Math.sin(a))
    attr.setXYZ(i,v.x,v.y,v.z)
   }
   attr.needsUpdate=true
  }
  scene.add(earth,sun,corona,moon)
  let solar,lunar,epoch,kind=2
  const month=1/(1/f.monthDays-1/f.yearDays)
  function reset(seconds){
   epoch=seconds/f.day
   solar=nextOccultation(f,seconds,false)
   lunar=nextOccultation(f,seconds,true)
  }
  function aim(v,up){
   const z=v.clone().normalize(),x=V().crossVectors(up,z).normalize(),y=V().crossVectors(z,x)
   return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
  }
  function phaseLabel(){
   const k=f.illumination
   return k<.012?'Новолуние':k>.988?'Полнолуние':Math.abs(k-.5)<.028?(f.waxing?'Первая четверть':'Последняя четверть'):f.waxing?'Растущая Луна':'Убывающая Луна'
  }
  function size(w,h){output.setSize(w,h,false)}
  function draw(mode,p){
   kind=mode
   const isSun=mode===3,isGlobe=mode===4,isLunar=mode===5,earthYear=mode===0,moonOrbit=mode===1
   const d=earthYear?epoch+p*f.yearDays:moonOrbit?epoch+p*f.monthDays:mode===2?solar.peak+(p+.5)*month:isLunar?lunar.peak+(p-.5)*.28:solar.peak+(p-.5)*(isGlobe?.231:.161)
   f.at(d*f.day);phase=p*durations[kind];t.value=(d-epoch)*15
   earth.visible=earthYear||moonOrbit||isGlobe
   moon.visible=!earthYear&&!isGlobe
   sun.visible=corona.visible=isSun||earthYear
   orbit.visible=earthYear||moonOrbit
   const aspect=output.domElement.width/output.domElement.height
   let h=1.37,attitude=new T.Quaternion(),note='',detail=''
   let starScale=1,coverage=0
   moon.scale.setScalar(1);moon.position.set(0,0,0)
   if(earthYear||moonOrbit||isGlobe){
    const north=f.north,light=f.toSun
    const front=isGlobe?light.clone().addScaledVector(north,.08):moonOrbit?
     V().crossVectors(north,light).multiplyScalar(.815).addScaledVector(light,.46).addScaledVector(north,.408):
     V().crossVectors(north,f.peri).addScaledVector(north,.64)
    attitude=aim(front,north)
    const inverse=f.body.clone().invert()
    earth.scale.setScalar((earthYear?.144:1)/R)
    earth.position.set(0,0,0)
    sparkle.value.copy(front).normalize().add(light).normalize().applyQuaternion(inverse)
    // The globe is stored in body coordinates. Rotate all other objects
    // into those coordinates, including the observer and the orbital plane.
    if(moonOrbit){
     moon.position.copy(f.satellite).multiplyScalar(3.19).applyQuaternion(inverse)
     moon.scale.setScalar(f.moonRadius)
     ellipse(f.lunarPeri.clone().applyQuaternion(inverse),f.pole.clone().applyQuaternion(inverse),f.moonE,3.19)
     h=Math.max(2.02,3.91/aspect)
     note='День '+(p*f.monthDays).toFixed(1).replace('.',',')+' из 27,32'
     detail=Math.round(f.moonDistance*f.earthKm).toLocaleString('ru')+' км до Луны'
    }else if(earthYear){
     earth.position.copy(f.earthAU).multiplyScalar(3.22).applyQuaternion(inverse)
     ellipse(f.peri.clone().applyQuaternion(inverse),f.north.clone().applyQuaternion(inverse),f.earthE,3.22)
     h=Math.max(2.18,3.78/aspect);starScale=.38
     note='День '+(1+Math.floor(p*365))
     detail=(f.distance*149.59787).toFixed(2).replace('.',',')+' млн км до Солнца'
    }else{
     h=1.18
     note='Тень Луны';detail='Вид со стороны Солнца'
    }
    eye.quaternion.copy(inverse).multiply(attitude)
   }else{
    if(isSun){
     const observer=solar.normal.clone().applyQuaternion(f.body)
     const s=f.star.clone().sub(observer),m=f.moon.clone().sub(observer)
     attitude=aim(s.clone().negate(),f.axis)
     const v=m.clone().applyQuaternion(attitude.clone().invert())
     const unit=f.sunRadius/s.length()
     moon.position.set(v.x/(-v.z*unit),v.y/(-v.z*unit),3.5)
     moon.scale.setScalar(f.moonRadius/(m.length()*unit))
     coverage=1-f.visibility(solar.normal)
     note=coverage>.9999?'Полная фаза':coverage>.0001?'Частная фаза':'Солнечный диск'
     detail='Закрыто '+(100*coverage).toFixed(1).replace('.',',')+' %'
     h=1.85
    }else{
     attitude=aim(f.moon.clone().negate(),f.north)
     const lit=f.lunarVisibility(f.moon.clone().negate().normalize())
     note=isLunar?(lit<.001?'В тени Земли':lit<.999?'В полутени':'Полнолуние'):phaseLabel()
     detail=isLunar?'До Луны '+Math.round(f.moonDistance*f.earthKm).toLocaleString('ru')+' км':'Светлая часть '+Math.round(f.illumination*100)+' %'
    }
    eye.quaternion.identity()
   }
   if(moon.visible){
    lightMoon(moon,f,attitude.clone().invert())
    moon.quaternion.copy(eye.quaternion).multiply(attitude.clone().invert()).multiply(f.lunarSpin)
    moon.material.uniforms.silhouette.value=isSun?1:0
   }
   if(sun.visible){
    sun.quaternion.copy(eye.quaternion);sun.scale.setScalar(starScale)
    corona.quaternion.copy(eye.quaternion);corona.scale.setScalar(starScale)
    corona.position.set(0,0,-starScale*1.1).applyQuaternion(eye.quaternion)
    corona.material.uniforms.phase.value=phase;corona.material.uniforms.exposure.value=smooth(.88,.9999,coverage)
   }
   h=Math.max(h,1.18/aspect)
   eye.position.set(0,0,18).applyQuaternion(eye.quaternion)
   Object.assign(eye,{top:h,bottom:-h,left:-h*aspect,right:h*aspect});eye.updateProjectionMatrix()
   output.render(scene,eye)
   return {note,detail,day:d,coverage,illuminated:f.illumination}
  }
  return {draw,reset,size,canvas:output.domElement}
 }
 function open(){
  if(dayTour!==null)return
  box('Луна и затмения','<div id="skyStudio"><div id="skyTabs"></div><div id="skyStage"></div><div id="skyBar"><strong></strong><span></span></div><div class="row"><button id="skyPlay"></button><input type="range" aria-label="Момент наблюдения" id="skySeek" min="0" max="10000" value="0"></div><small id="skyLegend"></small></div>')
  scope??=create();scope.reset(worldSeconds())
  const width=Math.min(1600,Math.max(720,Math.round($('#skyStudio').clientWidth*Math.min(2,devicePixelRatio))))
  const portrait=innerWidth<630
  scope.size(width,Math.round(width*(portrait?.93:9/16)))
  $('#skyStage').append(scope.canvas)
  const ticket=++session,tabs=[],seek=$('#skySeek'),play=$('#skyPlay')
  let mode=2,last=performance.now(),p=0,running=true
  const draw=()=>{
   const {note,detail}=scope.draw(mode,p)
   $('#skyBar strong').textContent=note;$('#skyBar span').textContent=detail
   seek.value=Math.round(p*10000)
   const label=running?'Пауза':p>=1?'Сначала':'Пуск'
   if(label!==play.textContent)play.textContent=label
  }
  const set=i=>{
   mode=i;p=0;running=true;last=performance.now()
   for(const [n,b] of tabs.entries())b.classList.toggle('active',i===n)
   $('#skyLegend').textContent=descriptions[i]+(i<2?' Размеры и расстояния показаны в разном масштабе.':'')
   draw()
  }
  for(const [i,name] of titles.entries())tabs.push(btn($('#skyTabs'),name,()=>set(i)))
  seek.oninput=()=>{p=+seek.value/10000;running=false;draw()}
  play.onclick=()=>{if(p>=1)p=0;running=!running;last=performance.now();draw()}
  const step=now=>{
   if(ticket!==session||!dlg.open||!seek.isConnected)return
   if(running&&!document.hidden&&now-last>15){
    p=clamp(p+Math.min(.12,(now-last)/1000)/durations[mode]);last=now
    if(p>=1)running=false
    draw()
   }
   requestAnimationFrame(step)
  }
  set(2);requestAnimationFrame(step)
 }
 return {globe:(tile,l)=>{surface=tile;lights=l},button,visible:v=>{if(opener)opener.hidden=!v},open,create}
})()
