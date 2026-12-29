// Feed known wheel and foot contacts into the live Web Audio graph.
// The real trip into the car is exercised separately by acousticsQA.
const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
const mobile=process.argv[2]!=='desktop'
run(async({page,init})=>{
 await init(10026,false,14)
 await page.evaluate(()=>{document.body.classList.remove('filming');tickCity(2)})
 const hit=selector=>page.locator(selector)[mobile?'tap':'click']()
 await hit('#streetEnter')
 await page.evaluate(()=>tickCity(5))
 await page.waitForFunction(()=>WorldAudio.status==='running'&&WorldAudio.state?.samples.roadSounds)
 if(mobile)assert.ok(await page.evaluate(()=>!document.body.classList.contains('mouseHeld')),'Touch must not capture the mouse')
 if(!mobile){await page.keyboard.press('Tab');await page.waitForFunction(()=>!document.pointerLockElement)}
 const report=await page.evaluate(async()=>{
  const s=StreetPlay.state,a=WorldAudio.state,ctx=a.channels.values().next().value.g.context
  const step=async()=>{
   const t=ctx.currentTime,until=performance.now()+4000
   while(ctx.currentTime-t<.092){
    if(performance.now()>until)throw Error('Audio clock stopped')
    await new Promise(resolve=>setTimeout(resolve,19))
   }
   WorldAudio.update(1580,.95,false,false)
  }
  const foot=[],patches=[],kinds=['road','grass','forest','sand','dirt','snow']
  const district=s.district,steps=s.steps,velocity=s.speed,frame=s.chassis,tile=s.d,angle=s.player.yaw
  try{
   s.district=Object.create(district)
   await step()
   let previous=a.events.step
   for(const kind of kinds){
    Object.defineProperty(s.district,'contact',{value:()=>({kind}),configurable:true})
    s.steps+=3;await step();await step()
    // The minimum foot cadence must elapse before advancing the next stride.
    if(a.events.step===previous){s.steps+=3;await step()}
    if(a.events.step>previous)foot.push(a.surface)
    previous=a.events.step
   }
   const citizen={visible:true,v:{x:s.player.x+.21,z:s.player.z},gait:.26,leftFoot:{}}
   s.d={c:tile.c,fleet:{people:[citizen]},beachGap:x=>1+x-s.player.x}
   s.player.yaw=0
   await step()
   const count=a.events.neighbour||0,pan=a.channels.get('shore').p
   const left=pan?pan.pan._aim:0
   citizen.gait=1.18;s.player.yaw=Math.PI;await step()
   const turns=!pan||left>0&&pan.pan._aim<0
   await step();await step()
   citizen.gait=.2;citizen.visible=false;await step()
   const footsteps=(a.events.neighbour||0)-count
   s.d=tile;s.player.yaw=angle
   s.driving=true;s.speed=12/StreetUnits.metres
   const f=s.chassis={tyres:[{},{},{},{}],rpm:2640,range:1,load:.72}
   const find=name=>a.channels.get(name)
   const active=name=>find(name)?.vol>0
   for(const kind of kinds){
    for(const tyre of f.tyres)tyre.kind=kind
    await step()
    patches.push(['pave','leaf','sand','grit','snow'].filter(active).join(' '))
   }
   f.tyres[0].kind=f.tyres[2].kind='grass'
   f.tyres[1].kind=f.tyres[3].kind='road'
   f.rpm=4720;f.load=1
   await step()
   const stereo=!ctx.createStereoPanner||find('leaf').p.pan._aim<0&&find('pave').p.pan._aim>0
   const rpm=active('rev')&&find('rev').node.playbackRate._aim>1
   return {foot,patches,stereo,rpm,turns,footsteps,tread:[...a.tyres],length:a.samples.roadSounds.duration}
  }finally{
   s.d=tile;s.player.yaw=angle;s.district=district;s.driving=false;s.steps=steps;s.speed=velocity;s.chassis=frame
   await step()
  }
 })
 assert.deepEqual(report.foot,['road','grass','forest','sand','dirt','snow'])
 assert.deepEqual(report.patches,['pave','leaf','leaf','sand','grit','snow'])
 assert.deepEqual(report.tread,[2,2,0,0,0])
 assert.ok(report.stereo&&report.rpm&&report.length>=25.3&&report.turns)
 assert.equal(report.footsteps,1)
 await hit('#walkTown')
 for(const key of ['car','feet','outside']){
  await hit('[data-cd="sample-'+key+'"]')
  await page.waitForFunction(()=>document.querySelector('.cdSample[aria-pressed="true"]'))
  assert.equal(await page.locator('.cdSample[aria-pressed=true]').count(),1)
 }
 await hit('[data-cd="volume"]')
 assert.equal(await page.locator('.cdSample:disabled').count(),3)
 await hit('[data-cd="volume"]')
 await page.evaluate(()=>StreetMix.change('car',15))
 await hit('[data-cd="mixReset"]')
 assert.equal(await page.getByRole('slider',{name:'Машина'}).inputValue(),'85')
 assert.equal(await page.evaluate(()=>document.querySelector('.cdMix').scrollWidth<=document.querySelector('.cdMix').clientWidth+1),true)
 console.log(JSON.stringify(report))
},{mobile,width:mobile?844:1190,height:mobile?390:760}).catch(e=>{console.error(e);process.exitCode=1})
