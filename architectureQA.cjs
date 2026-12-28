// Offline Chrome regression. Use a fresh town and normal build, upgrade and
// demolition commands. Only budget and population unlock are seeded.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const [city='10027',device='desktop',kinds='18,3,12,15,17,19,22,25,26,27,28,6,30,31,29,32']=process.argv.slice(2)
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
   cur().cash=200000;cur().peak=60000
   window.pickConnected=kind=>{
    const t=cur(),d=current(),net=E.network(t)
    const plots=d.ps.map((p,i)=>({p,i})).filter(({p,i})=>!t.lots[i][0]&&p.front&&net.access[i]&&!t.fields?.[i]&&!t.sites?.[i]&&!t.zones?.[i]&&E.serviceFit(t,i)&&(kind!==29||E.spaceportAllowed(t,i)))
    const i=plots.sort((a,b)=>b.p.v.length()-a.p.v.length())[0]?.i
    if(i==null)throw Error('No connected lot for '+kind+' in '+title(t.id))
    return window.testLot=i
   }
   window.testDraw=dt=>{dirty=true;frame(previous+dt)}
   window.testPose=site=>site.moving.map(({mesh,i})=>Array.from(mesh.instanceMatrix.array.subarray(i*16,i*16+16))).flat().join(',')
   window.verifyDesign=(k,l)=>{
    const d=current(),n=testLot,site=d.works.find(w=>w.index===n)
    const assert=(ok,msg)=>{if(!ok)throw Error([k,l,n,msg].join(' '))}
    assert(cur().lots[n][0]===k&&cur().lots[n][1]===l,'wrong level')
    assert(!!site&&Number.isFinite(d.ps[n].h)&&d.ps[n].h>0,'no model')
    assert(d.factoryBatches.some(m=>m.name==='industry'),'no instancing')
    assert(d.flues.length===d.works.reduce((a,w)=>a+w.model.flues.length,0),'lost flue')
    assert(d.factoryBatches.every(m=>!!m.parent&&m.instanceMatrix.array.every(Number.isFinite)),'nonfinite transform')
    assert(d.works.filter(w=>w.index===n).length===1,'stale site')
    lot(n)
    const regional={4:officeStages,7:clinicStages,8:schoolStages,11:shopStages,13:universityStages,14:fireStages,16:hotelStages}
   const stages=k===6?Parkland.stages(currentCell.id,n):Industry.stages[k]||regional[k]?.[cafeStyle(currentCell)]
   assert(dlg.querySelector('.lotStats strong')?.textContent===l+' / 4'&&dlg.querySelectorAll('.levelMarks .on').length===l,'missing level')
   if(stages)assert(dlg.textContent.includes(stages[l-1]),'missing stage')
   else assert(dlg.textContent.includes(E.types[k][0]),'missing building title')
    assert(dlg.textContent.includes('Улучшить до')===(l<4),'wrong upgrade action')
    assert(dlg.scrollWidth<=dlg.clientWidth+2,'dialog overflow')
    dlg.close();hideMark();flight=null;selected=-1
    if(k===28)assert(d.portBounds&&!d.portBounds.isEmpty(),'missing pier')
    if(isPark(k)){
     const lot=d.ps[n],pos=lot._spot||lot.v,scale=d.step*plotScale(k)*(lot._spotSetback??lot.setback??lot.fit??1)
     for(let a=0;a<Math.PI*2;a+=.03){
      const p=parkPoint(d,lot,a)
      const r=Math.hypot(p.x-pos.x,p.z-pos.z)/scale
      assert(Math.abs(r-Parkland.at(lot.green.radius,a))<.001&&r>.75&&insideLot(lot,p)&&r<Parkland.at(lot.green.rim,a),'invalid park point')
     }
    }
    return {h:d.ps[n].h,count:site.model.parts.length}
   }
   return [title(currentCell.id),cafeStyle(currentCell),handheld,shoreIndex(currentCell)]
  })
  console.log('session',start)
  if(kinds.split(',').includes('28'))console.log('coast',await page.evaluate(()=>{
   // The terrain shader subtracts up to .168 for noise and tide, followed
   // by .006 of foam transition. Use the actual sea mesh vertex depths.
   let ports=0,samples=0,min=Infinity,at,bad=0
   const tri=new T.Triangle(),bc=V()
   for(const c of land){
    const j=shoreIndex(c)
    if(j<0)continue
    ports++
    const sea=c.near[j],poly=c.pts.map(p=>localPoint(c,p))
    const f=berthFrame({c,poly},j),right=V(f.out.z,0,-f.out.x)
    const ocean=localPoint(c,sea.v),points=sea.pts.map(p=>localPoint(c,p))
    for(const x of [1.46,2.147,2.84])for(const z of [3.3,4.2,5.4,6.4,7.66]){
     const p=f.v.clone().addScaledVector(f.out,z*f.size).addScaledVector(right,x*f.size)
     let depth=-1
     for(let a=0;a<points.length;a++){
      const b=(a+1)%points.length
      tri.set(ocean,points[a],points[b]).getBarycoord(p,bc)
      if(Math.min(bc.x,bc.y,bc.z)<-1e-6)continue
      depth=bc.x*seaFloor(sea)+bc.y*edgeDepth(sea.pts[a])+bc.z*edgeDepth(sea.pts[b])
      break
     }
     samples++
     if(depth<min){min=depth;at=[c.id,x,z]}
     if(depth<=.174)bad++
    }
   }
   if(!ports||bad)throw Error('Dry berth samples '+bad+'/'+samples+' worst '+min+' at '+at)
   return {ports,samples,min,at}
  }))
  for(const k of kinds.split(',').map(Number)){
   const n=await page.evaluate(k=>pickConnected(k),k)
   const levels=[]
   for(let l=1;l<=4;l++){
    if(k===18||k===32){
     const name=await page.evaluate(k=>{lot(testLot);return E.types[k][0]},k)
     if(l===1)await page.locator('#catalog input').fill(name)
     const button=l===1?page.locator('#catalog .list button').filter({hasText:name}).first():page.locator('dialog[open] button').filter({hasText:'Улучшить до'}).first()
     await button[touch?'tap':'click']({timeout:16000})
     await page.waitForFunction(l=>!dlg.open&&cur().lots[testLot]?.[1]===l,l,{timeout:18000})
    }else if(l===1&&[30,31].includes(k)){
     await page.evaluate(async()=>{if(!await act('build',testLot,6))throw Error('Small park rejected');lot(testLot)})
     const b=page.locator('dialog[open] button').filter({hasText:k===30?'Расширить в':'Перестроить в'}).first()
     await b[touch?'tap':'click']({timeout:16000})
     await page.waitForFunction(k=>!dlg.open&&cur().lots[testLot]?.[0]===k,k,{timeout:18000})
    }else if(!await page.evaluate(k=>act('build',testLot,k),k))throw Error('Rejected '+k+' '+l)
    // A remote plot with a road is not necessarily on the wind farm circuit.
    // Connect the real feeder before exercising powered motion or launch.
    if(k===29&&l===4)await page.evaluate(async()=>{
     if(!E.stats(cur(),s).electric.served[testLot]){
      if(!await act('feeder',testLot,'tap'))throw Error('Feeder unavailable for '+testLot)
      if(!E.stats(cur(),s).electric.served[testLot])throw Error('Insufficient power')
     }
    })
    const meta=await page.evaluate(([k,l])=>verifyDesign(k,l),[k,l])
    levels.push(meta)
   }
   const evidence=await page.evaluate(async k=>{
    const d=current(),n=testLot,here=()=>current().works.find(w=>w.index===n)
    const pos=d.ps[n]._spot||d.ps[n].v
    center.copy(globalPoint(currentCell,pos));d.born=d.bldBorn=0
    zoom=goal=1470
    testDraw(43);testDraw(1290)
    if(d.popBorn)throw Error('Construction did not finish')
    const a=testPose(here())
    testDraw(41)
    if(testPose(here())!==a)throw Error('Animation drift on pause')
    const moved=here().moving.length
    rate=1;testDraw(49);testDraw(49);rate=0
    if(k!==29&&moved&&testPose(here())===a&&!here().model.hasClock){
     // A gate only moves for a visitor. Exercise its actual occupancy
     // request for facilities without a continuous production line.
     if(here().model.entrance)d.lots[n].visitorUntil=simTime+1.2
     for(let step=0;step<=19;step+=.5){
      Industry.update(d,zoom,simTime+step,true,cur())
      if(testPose(here())!==a)break
      if(step===19)throw Error('Stationary workshop '+k)
     }
    }
    let tested=0
    if(k===29){
     for(const auto of [false,true]){
      if(!await act('expedition','start',{auto,target:'moon'}))throw Error('Expedition rejected, power '+E.stats(cur(),s).power)
      const update=(z=zoom)=>Industry.update(current(),z,simTime,true,cur())
      update()
      if(here().away||cur().mission.sub!=='pad')throw Error('Early departure')
      const parked=testPose(here())
      if(!auto){
       Space.runFlights(s,.1);update()
       if(cur().mission.sub!=='pad'||testPose(here())!==parked)throw Error('Manual departure without throttle')
       if(!await act('expedition','pilot',{engineOn:true,throttle:1}))throw Error('Manual throttle rejected')
      }
      for(let i=0;i<90&&cur().mission.sub==='pad';i++)Space.runFlights(s,.1)
      update(152)
      if(cur().mission.sub==='pad'||!here().away||testPose(here())===parked)throw Error('Did not clear rocket')
      const launched=testPose(here())
      update()
      if(testPose(here())!==launched)throw Error('Reset on zoom')
      if(!await act('expedition','abort',null))throw Error('Abort rejected')
      update()
      if(here().away||testPose(here())!==parked)throw Error('No return to readiness')
      tested++
     }
    }
    if(k===28){
     const c=d.c,f=berthFrame(d,shoreIndex(c)),old=center.clone()
     waterView(c,'port')
     if(!flight)throw Error('No harbour camera target')
     animateCamera(flight.t+flight.duration+1,.02)
     for(const z of [zoom,1220,3110]){
      if(z>1000)center.copy(globalPoint(c,f.v.clone().addScaledVector(f.out,5.4*f.size).addScaledVector(V(f.out.z,0,-f.out.x),2.147*f.size)))
      zoom=goal=z
      testDraw(41)
      if(currentCell.r>=0||!d.root.visible||!d.buildings.visible||!d.portBounds)throw Error('Port culled at '+z)
     }
     center.copy(old)
     zoom=goal=1470
     testDraw(42)
     if(current()!==d)throw Error('Failed to return from pier')
    }
    zoom=goal=180;testDraw(42)
    if(current().factoryBatches.some(m=>m.userData.detail&&m.visible))throw Error('Distant details still active')
    zoom=goal=380;testDraw(45)
    return {moving:moved,launches:tested}
   },k)
   const gone=await page.evaluate(async k=>{
    const previous=current().factoryBatches.slice()
    const ok=await act('remove',testLot)
    return !!ok&&!(k===28&&current().portBounds)&&!current().works.some(a=>a.index===testLot)&&!current().flues.some(f=>f.site.index===testLot)&&previous.every(m=>!current().factoryBatches.includes(m))
   },k)
   if(!gone)throw Error('Demolition left geometry or smoke for '+k)
   console.log('PASS',k,'plot',n,levels.map(m=>m.h.toFixed(2)+'/'+m.count).join(' '),evidence)
  }
  if(errors.length)throw Error(errors[0])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
