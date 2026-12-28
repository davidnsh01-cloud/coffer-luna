const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [mode='desktop',out,game='Selene.html',location='10026']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 await init(+location,true,13)
 const shot=async name=>{if(out)await save(mode+'-'+name+'.jpg',1)}
 await page.evaluate(()=>{
  auto=false;rate=0;setAsideHidden(true);if(dlg.open)dlg.close()
  StreetPlay.open();tickCity(4,37)
  const l=StreetPlay.state,car=l.car
  const si=Math.sin(car.yaw),co=Math.cos(car.yaw)
  const p=l.player
  p.x=car.x+si*.395+co*.187;p.z=car.z+co*.395-si*.187
  p.pitch=-.192;p.yaw=car.yaw-.22;l.walkY=null
  window.rainShot=(mode,night,season,wet,wind=.455)=>{
   globalThis.seleneWeatherCue={mode,weight:1,season,wet,wind,snap:true}
   captureTime(night);tickCity(5,42)
   const q=Climate.state
   return {season:q.season,mode:q.mode,wet:+q.wet.toFixed(3),rain:q.rain,sun:+sun.intensity.toFixed(3),
    fog:+scene.fog.density.toFixed(3),drops:Climate.layer?.visible===true,light:glazingNight.value,
    gl:renderer.getContext().getError(),tri:renderer.info.render.triangles,calls:renderer.info.render.calls,
    hdr:StreetLens.active,blend:current().pavement.material.blending}
  }
 })
 const scene=async(tag,mode,night=false,season=0,wet)=>{
  const q=await page.evaluate(args=>rainShot(...args),[mode,night,season,wet])
  console.log(tag,JSON.stringify(q));assert.equal(q.gl,0);assert.equal(q.blend,1);assert.equal(q.season,season)
  assert.equal(q.drops,mode==='rain'||mode==='snow')
  await shot(tag)
  return q
 }
 const day=await scene('sun','clear')
 const rain=await scene('rain','rain',false,2)
 assert.ok(rain.wet>.93&&rain.fog>day.fog&&rain.sun<day.sun*.64)
 await scene('afternoon','clear',false,1,.84)
 await scene('mist','fog')
 await scene('night','clear',true)
 await scene('night-rain','rain',true,2)
 await scene('winter','snow',false,3)
 const seasons=await page.evaluate(()=>{
  const d=current(),t=cur()
  delete globalThis.seleneWeatherCue
  const seasons=[]
  for(const day of [3,9,15,21]){
   const v={day}
   Climate.tick(.1,d.c,v,16,1250);seasons.push([Climate.title,Climate.state.season])
  }
  rainShot('rain',false,0,1)
  globalThis.seleneWeatherCue={mode:'clear',weight:0,season:0}
  tickCity(12,100)
  const wet=Climate.state.wet
  StreetPlay.close();tickCity(3)
  return {seasons,wet,fall:Climate.layer.visible,gl:renderer.getContext().getError()}
 })
 console.log(seasons);assert.deepEqual(seasons.seasons.map(q=>q[1]),[0,1,2,3])
 assert.ok(seasons.wet<.96&&seasons.wet>.45&&!seasons.fall&&!seasons.gl)
},{mobile,width:mobile?390:1280,height:mobile?844:768,game,out}).catch(e=>{console.error(e);process.exitCode=1})
