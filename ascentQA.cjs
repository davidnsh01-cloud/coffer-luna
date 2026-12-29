// Read the flight camera's actual matrices on the live page. No stepping,
// substituting physics states, video editor, or hidden controls.
const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const [mode='mobile',out,source,input='auto']=process.argv.slice(2),mobile=mode!=='desktop'
const url=source&&source!=='local'?new URL(source):pathToFileURL(path.resolve('Selene.html'))
url.searchParams.set('hangar','1')
async function launch(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:mode==='wide'?{width:844,height:390}:mobile?{width:Number(mode)||390,height:844}:{width:1296,height:756},isMobile:mobile,hasTouch:mobile})
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const hit=sel=>page.locator(sel).first()[mobile?'tap':'click']({timeout:25000})
  await page.goto(url.href,{timeout:90000})
  await page.waitForSelector('#sfsLaunchBtn',{timeout:90000})
  await hit('#sfsLaunchBtn')
  await page.waitForSelector('#autoBtn')
  await page.evaluate(()=>{
   window.ascentLog=[]
   const update=THREE.PerspectiveCamera.prototype.updateMatrixWorld
   THREE.PerspectiveCamera.prototype.updateMatrixWorld=function(...args){
    const r=update.apply(this,args)
    if(this.far===260000&&this.fov===48){
     window.extCam=this
     THREE.PerspectiveCamera.prototype.updateMatrixWorld=update
    }
    return r
   }
   const box=Space.extent(activeMission().cfg.bp)
   const sample=()=>{
    const camera=window.extCam,m=activeMission()
    if(m&&camera&&m.height<1850){
     // In the first kilometre the rocket remains vertical. Project the
     // actual tip, crest, midpoint and exhaust plane of this blueprint.
     const head=(m.comY-box.top)*Space.CELL_M
     const p=new THREE.Vector3(),view=camera.getWorldDirection(p)
     view.y=0;view.normalize().multiplyScalar(4e4).add(camera.position)
     const y=v=>(1-v.project(camera).y)*.5*innerHeight
     const u=new THREE.Vector3(m.x,m.y,m.z||0).normalize()
     const east=new THREE.Vector3(u.y,-u.x,0).normalize()
     const north=new THREE.Vector3().crossVectors(east,u)
     const up=new THREE.Vector3(0,1,0).applyQuaternion(new THREE.Quaternion().fromArray(m.q))
     const axis=new THREE.Vector3(east.dot(up),u.dot(up),north.dot(up))
     const body=f=>y(axis.clone().multiplyScalar(head-box.height*f))
     const row={ms:performance.now(),t:m.time,clean:cleanFlight,h:m.height,phase:m.sub,cam:camera.view?.offsetY,top:body(0),logo:body(.18),centre:body(.5),base:body(1),horizon:y(view),hud:document.getElementById('sfsMetaTL').innerText}
     if(!ascentLog.length||row.t!==ascentLog.at(-1).t||row.h!==ascentLog.at(-1).h||row.top!==ascentLog.at(-1).top)ascentLog.push(row)
    }
    if(!m||m.height<1850)requestAnimationFrame(sample)
   }
   requestAnimationFrame(sample)
  })
  await page.waitForFunction(()=>window.ascentLog?.length>0,null,{timeout:19000})
  let session,frames=[]
  const capture=out&&out!=='-'
  if(capture){
   fs.mkdirSync(out)
   session=await page.context().newCDPSession(page)
   session.on('Page.screencastFrame',async({data,sessionId})=>{
    frames.push(Buffer.from(data,'base64'))
    await session.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
   })
   await session.send('Page.startScreencast',{format:'jpeg',quality:90,everyNthFrame:1})
  }
  if(input==='cinema'){
   await page.keyboard.press('h')
   await page.waitForFunction(()=>ascentLog.some(a=>a.clean&&a.phase==='pad'))
   await page.keyboard.press('u')
  }else await hit(input==='manual'?'#padIgnition':'#autoBtn')
  if(input==='clean'){
   await page.waitForFunction(()=>activeMission().height>4)
   await hit('#flightPhoto')
  }
  if(input==='fast'){
   await page.waitForFunction(()=>!document.getElementById('warpLbl').disabled&&activeMission().auto)
   await hit('#warpLbl')
   assert(await page.evaluate(()=>reelPace))
  }
  await page.waitForFunction(()=>activeMission().height>730,null,{timeout:90000})
  if(capture)await session.send('Page.stopScreencast')
  const all=await page.evaluate(()=>ascentLog)
  const rows=input==='cinema'?all.filter(a=>a.clean).slice(1):all
  if(input==='cinema'||input==='clean')assert.ok(rows.at(-1).clean,'HUD did not hide')
  if(capture){
   fs.writeFileSync(path.join(out,'ascentLog.json'),JSON.stringify(rows))
   for(const [i,data] of frames.entries())fs.writeFileSync(path.join(out,String(i).padStart(5,'0')+'.jpg'),data)
  }
  const list=[0,.5,1,3,6,14,24,45,62,95,120,160,230,360,500,680].map(h=>rows.find(x=>x.h>=h)).filter(Boolean)
  console.log(mode,input,rows.length,frames.length,'h top logo centre base horizon offset')
  for(const r of list)console.log(...[r.h,r.top,r.logo,r.centre,r.base,r.horizon,r.cam].map(Math.round))
  assert.ok(rows.length>6&&all[0].phase==='pad'&&rows[0].h<104&&rows.at(-1).h>550)
  for(const key of ['top','logo','centre','base','horizon']){
   let best=Infinity,reverse=0
   const sign=key==='horizon'?-1:1
   for(const r of rows){
    if(r.h>1100)break
    const pos=sign*r[key]
    assert.ok(Number.isFinite(pos))
    best=Math.min(best,pos)
    reverse=Math.max(reverse,pos-best)
   }
   console.log(key,'maximum reversal, px',reverse.toFixed(3))
   assert.ok(reverse<1.5,key+' slipped backwards by '+reverse+' CSS pixels')
   assert.ok(sign*rows[0][key]-best>6,'No perceptible rise of '+key)
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
launch().catch(e=>{console.error(e);process.exitCode=1})