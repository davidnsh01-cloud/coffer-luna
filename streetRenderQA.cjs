// Browser timing probe. Draw the actual street view while walking.
// Synchronise once per block; do not count JPEG copies or cold shader setup.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [preset='auto',w='1280',game='Selene.html',city='10026']=process.argv.slice(2)
const compare=preset==='compare'
assert.ok(['auto','lite','compare'].includes(preset))
assert.ok([960,1280,1600,1920].includes(+w))
run(async({page,init})=>{
 await init(+city,true,13)
 const timings=await page.evaluate(async preset=>{
  auto=false;current().born=current().bldBorn=0
  StreetPlay.open();tickCity(7,1000/60,0)
  if(preset==='lite'&&!StreetLens.lite)document.querySelector('#walkQuality').click()
  const st=StreetPlay.state,p=st.player
  const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
  const data={gl:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL).slice(0,87),buffer:[cv.width,cv.height],lite:StreetLens.lite,rows:[]}
  const px=new Uint8Array(4),sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
  const dt=1000/60
  const press=(code,active)=>window.dispatchEvent(new KeyboardEvent(active?'keydown':'keyup',{code,bubbles:true,cancelable:true}))
  const run=(name,night,road,drive=false)=>{
   captureTime(night)
   if(drive){
    document.querySelector('#walkReset').click()
    st.driving=true;st.chase=false;st.chassis=DrivePhysics.create(st.district,st.car)
   }else{
    Object.assign(p,{x:road[0],z:road[1],yaw:road[2],pitch:road[3]})
    st.walkY=null;st.forward=st.strafe=0
   }
   const frameN=i=>{
    if(!drive)p.yaw=road[2]+.23*Math.sin(i/90)
    rate=1;frame(previous+dt)
   }
   for(let i=-74;i<0;i++)frameN(i)
   sync()
   const series=[],start={...p},origin={...st.car}
   press('KeyW',true)
   for(let i=0;i<14;i++){
    const a=performance.now()
    for(let j=0;j<12;j++)frameN(i*12+j)
    sync()
    series.push(+((performance.now()-a)/12).toFixed(2))
   }
   press('KeyW',false)
   const {calls,triangles}=renderer.info.render
   const move=drive?Math.hypot(origin.x-st.car.x,origin.z-st.car.z):Math.hypot(p.x-start.x,p.z-start.z)
   const s=series.slice().sort((a,b)=>a-b)
   const ms=+((s[6]+s[7])/2).toFixed(1)
   data.rows.push({name,ms,p90:s[12],calls,triangles,metres:+(move*DrivePhysics.meters).toFixed(2),series})
  }
  const starter=[p.x,p.z,p.yaw,-.078]
  const town=st.id===10026
  run('street',false,town?[-2.51,4.27,-2.737,-.114]:starter)
  run('cross',false,town?[-2.26,-1.081,-2.44,-.082]:[starter[0],starter[1],starter[2]+Math.PI,-.034])
  run('night',true,town?[-20.354,9.39,2.74,.025]:starter)
  run('driver',true,null,true)
  // Watch the solar pass directly. The colour and street lamp passes
  // must continue while the shadow map sleeps and on the first sunrise.
  const direct=renderer.renderBufferDirect
  data.passes=[]
  try{
   let solar=0,main=0
   renderer.renderBufferDirect=function(camera,...args){
    if(camera===sun.shadow.camera)solar++
    if(camera===StreetPlay.eye())main++
    return direct.call(this,camera,...args)
   }
   for(const night of [true,false,true,false]){
    solar=main=0
    captureTime(night)
    rate=0;frame(previous+dt)
    data.passes.push({night,solar,main})
   }
  }finally{renderer.renderBufferDirect=direct}
  data.errors=gl.getError()
  return data
 },preset)
 console.log(JSON.stringify(timings))
 assert.equal(timings.errors,0)
 assert.equal(timings.lite,preset==='lite')
 for(const r of timings.rows){
  assert.ok(r.metres>1&&r.ms>0&&r.triangles>0,r.name)
 }
 for(const r of timings.passes){
  assert.ok(r.main>0)
  if(!compare)assert.equal(r.solar>0,!r.night,JSON.stringify(r))
 }
},{game,width:+w,height:+w*9/16}).catch(e=>{console.error(e);process.exitCode=1})
