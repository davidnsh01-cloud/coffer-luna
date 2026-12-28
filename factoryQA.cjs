// Offline Chrome regression. Use a fresh town and normal build, upgrade and
// demolition commands. Only budget and population unlock are seeded.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const [city='3000',device='desktop',kinds='10,20,21,23,24']=process.argv.slice(2)
const touch=device==='mobile'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const errors=[]
  const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1180,height:850},isMobile:touch,hasTouch:touch})
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text().slice(0,850))}})
  await page.goto(pathToFileURL('Selene.html').href)
  await page.waitForSelector('nav svg',{timeout:60000})
  await page.evaluate(async city=>{
   activate(byId.get(city));center.copy(currentCell.v);bearing=0
   if(!await act('claim',null,0))throw Error('Claim failed')
   flight=null;center.copy(currentCell.v);zoom=goal=377;dirty=true;setAsideHidden(true);rate=0
  },+city)
  await page.waitForFunction(()=>current()?.fleet,null,{timeout:60000})
  const start=await page.evaluate(()=>{
   const raf=requestAnimationFrame;window.requestAnimationFrame=fn=>fn===frame?0:raf(fn)
   cur().cash=50000;cur().peak=10000
   const net=E.network(cur())
   const candidates=current().ps.map((p,i)=>({p,i})).filter(({p,i})=>!p.k&&p.front&&net.access[i]&&!cur().fields?.[i]&&!cur().sites?.[i]).sort((a,b)=>b.p.v.length()-a.p.v.length())
   if(!candidates.length)throw Error('No connected lot')
   window.testLot=candidates[0].i
   window.verifyFactory=(k,l)=>{
    const d=current(),n=testLot,site=d.works.find(w=>w.index===n)
    const assert=(ok,msg)=>{if(!ok)throw Error([k,l,n,msg].join(' '))}
    assert(cur().lots[n][0]===k&&cur().lots[n][1]===l,'wrong level')
    assert(!!site&&Number.isFinite(d.ps[n].h)&&d.ps[n].h>0,'no model')
    const mats=d.factoryBatches,parts=mats.filter(m=>m.name==='industry')
    const smoke=mats.filter(m=>m.name==='factorySmoke')
    assert(parts.length>0&&smoke.length,'empty batch')
    assert(d.flues.length===d.works.reduce((a,w)=>a+w.model.flues.length,0),'lost flue')
    assert(mats.every(m=>!!m.parent&&m.instanceMatrix.array.every(Number.isFinite)),'nonfinite transform')
    let marked=0
    for(const f of d.flues.filter(f=>f.site===site)){
     const plume=smoke.find(m=>m.parent===(site.pop?d.popGroup:d.buildings))
     const mat=new T.Matrix4()
     let count=0
     for(let j=0;j<plume.count;j++){
      plume.getMatrixAt(j,mat)
      if(V().setFromMatrixPosition(mat).distanceTo(f.mouth)<.0001)count++
     }
     assert(count===(handheld?14:23),'smoke origin/count '+count)
     marked++
    }
    assert(marked===site.model.flues.length&&marked>0,'missing plume')
    lot(n)
    assert(dlg.textContent.includes(Industry.stages[k][l-1]),'missing stage')
    assert(dlg.textContent.includes('Улучшить до')===(l<4),'wrong upgrade action')
    assert(dlg.scrollWidth<=dlg.clientWidth+2,'dialog overflow')
    dlg.close();hideMark();flight=null;selected=-1
    return {h:d.ps[n].h,stacks:marked,instances:site.model.parts.length}
   }
   return [title(currentCell.id),cafeStyle(currentCell),testLot,handheld]
  })
  console.log('session',start)
  const first=Number(kinds.split(',')[0])
  for(const k of kinds.split(',').map(Number)){
   const levels=[]
   for(let l=1;l<=4;l++){
    if(k===first){
     const name=await page.evaluate(k=>{lot(testLot);return E.types[k][0]},k)
     if(l===1)await page.locator('#catalog input').fill(name)
     const button=l===1?page.locator('#catalog .list button').filter({hasText:name}).first():page.locator('dialog[open] button').filter({hasText:'Улучшить до'}).first()
     await button[touch?'tap':'click']({timeout:12000})
     await page.waitForFunction(l=>!dlg.open&&cur().lots[testLot]?.[1]===l,l,{timeout:12000})
    }else if(!await page.evaluate(k=>act('build',testLot,k),k))throw Error('Rejected '+k+' '+l)
    // A remote plot with a road is not necessarily on the wind farm circuit.
    // Connect the real feeder before exercising powered motion or launch.
    if(l===4)await page.evaluate(async()=>{
     if(!E.stats(cur(),s).electric.served[testLot]){
      if(!await act('feeder',testLot,'tap'))throw Error('Feeder unavailable for '+testLot)
      if(!E.stats(cur(),s).electric.served[testLot])throw Error('Insufficient power')
     }
    })
    const meta=await page.evaluate(([k,l])=>verifyFactory(k,l),[k,l])
    if(l>1&&meta.h<=levels[l-2].h)throw Error('No growth '+k+' '+l)
    levels.push(meta)
   }
   const evidence=await page.evaluate(()=>{
    const d=current(),site=d.works.find(w=>w.index===testLot)
    const pos=d.ps[testLot]._spot||d.ps[testLot].v
    center.copy(globalPoint(currentCell,pos))
    zoom=goal=1620;d.born=d.bldBorn=0
    const draw=dt=>{dirty=true;frame(previous+dt)}
    draw(41);draw(1290)
    if(d.popBorn)throw Error('Construction did not finish')
    const smoke=d.factoryBatches.find(m=>m.name==='factorySmoke')
    const pose=()=>site.moving.map(({mesh,i})=>Array.from(mesh.instanceMatrix.array.subarray(i*16,i*16+16))).flat().join(',')
    const time=()=>smoke.material.uniforms.time.value
    const a=pose(),t=time()
    draw(41)
    if(pose()!==a||time()!==t)throw Error('Pause drift')
    rate=1;draw(44);draw(44);rate=0
    if(pose()===a||time()<=t)throw Error('Stationary machinery or smoke')
    // Exercise the existing loss/reopen flag without processing a real day.
    const fixture={business:{[testLot]:{until:2}},day:1}
    const plumeSign=()=>site.plumes.every(p=>p.mesh.instanceColor.getZ(p.start)<0)
    const stopped=pose()
    Industry.update(d,zoom,simTime+1,true,fixture)
    if(!plumeSign()||pose()!==stopped)throw Error('Closed plant still running')
    fixture.day=2
    Industry.update(d,zoom,simTime+1,true,fixture)
    if(plumeSign()||pose()===stopped)throw Error('Plant did not reopen')
    const far=180
    zoom=goal=far;draw(40)
    if(d.factoryBatches.some(m=>m.userData.detail&&m.visible))throw Error('Distant details still active')
    zoom=goal=380;draw(46)
    return {time:time(),moving:site.moving.length,batches:d.factoryBatches.length}
   })
   const gone=await page.evaluate(async()=>{
    const previous=current().factoryBatches.slice()
    const ok=await act('remove',testLot)
    return !!ok&&!current().works.some(a=>a.index===testLot)&&!current().flues.some(f=>f.site.index===testLot)&&previous.every(m=>!current().factoryBatches.includes(m))
   })
   if(!gone)throw Error('Demolition left geometry or smoke for '+k)
   console.log('PASS',k,levels.map(m=>m.h.toFixed(2)+'/'+m.stacks+'/'+m.instances).join(' '),evidence)
  }
  if(errors.length)throw Error(errors[0])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
