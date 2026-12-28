const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
const [mode='desktop',out]=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init,save})=>{
 const id=await page.evaluate(mobile=>mobile?38227:land.find(c=>lakeIndex(c)>=0&&!c.snow).id,mobile)
 await init(+id,true,13)
 const view=await page.evaluate(()=>{
  const d=current(),l=d.lake
  const p=l?l.center:d.waterLine[24],r=l?l.rx:channelRadius(d.c.river,24)
  const u=l?l.axis:d.waterLine[26].clone().sub(d.waterLine[22])
  const v=V(p.x,0,p.z)
  cameraAt(d,v,{aim:u,tilt:.37,angle:.5,z:Math.min(3710,6260/(r+.4)),anchor:.12})
  globalThis.seleneWeatherCue={mode:'clear',snap:true,wind:.36}
  tickCity(4)
  const program={...SurfaceKit.envUniforms},sh={uniforms:{}}
  WaterSkin.weather(sh)
  return {lake:!!l,river:!!d.waterLine,r,env:sh.uniforms.districtStrip===program.districtStrip&&sh.uniforms.breezeWater===Climate.props.treeWind}
 })
 console.log(id,view)
 assert(view.env&&(view.lake||view.river))
 if(out)await save(mode+'-stream.jpg',4)
 const wave=await page.evaluate(()=>{
  const old=cv.toDataURL(),t=tide.value
  globalThis.seleneWeatherCue={mode:'rain',weight:1,wind:.94,snap:true};tickCity(17,60,1)
  return {moved:old!==cv.toDataURL(),delta:tide.value-t,wind:Climate.state.wind}
 })
 console.log(wave)
 assert(wave.moved&&wave.delta>0)
 if(out)await save(mode+'-shower.jpg')
},{out,mobile,width:mobile?415:1112,height:mobile?874:741}).catch(e=>{console.error(e);process.exitCode=1})
