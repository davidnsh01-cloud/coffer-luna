const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 for(const width of [390,1366]){
 const p=await b.newPage({viewport:{width,height:844},hasTouch:width<500})
 const errors=[];p.on('console',m=>{if(m.type()==='error'&&/shader/i.test(m.text()))errors.push(m.text().slice(-500))})
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL('Coffer-Selene.html').href)
 await p.waitForSelector('nav svg',{timeout:45000})
 await p.evaluate(async()=>{activate(byId.get(0));center.copy(currentCell.v);bearing=0;await act('claim','village',0);flight=null;zoom=goal=320;hour=12;rate=0;dirty=true;setAsideHidden(false);panel()})
 const click=sel=>p.locator(sel).click({timeout:10000})
 if(width===1366){
 await p.evaluate(()=>{setAsideHidden(true);rate=1})
 await p.waitForSelector('.voicePin:visible',{timeout:18000})
 await p.evaluate(()=>{rate=0})
 await click('button.voicePin')
 }else await click('#voiceOpen')
 console.log(width,await p.locator('.voice').innerText())
 await click('#voiceBuild')
 await p.waitForFunction(()=>!flight&&current()?.lots&&tool?.op==='service')
 await p.waitForSelector("div.voicePin:visible",{timeout:5000})
 const result=await p.evaluate(()=>{
 const d=current(),t=cur(),q=E.streetRequest(t)
 for(let i=0;i<d.lots.length;i++){
 if(t.lots[i][0])continue
 const v=globalPoint(currentCell,d.lots[i].v),[x,y]=screenPos(v)
 if(document.elementFromPoint(x,y)!==cv)continue
 testService({clientX:x,clientY:y})
 if(!tool.valid||!$('#hint').textContent.includes('✓'))continue
 const copy=JSON.parse(JSON.stringify(s))
 if(!E.act(copy,uid,{op:'build',n:tool.pick,k:q.k,id}))return [tool.pick,x,y]
 }
 return null
 })
 console.log(result,errors)
 assert(result)
 if(width<500)await p.touchscreen.tap(result[1],result[2])
 else await p.mouse.click(result[1],result[2])
 const pinned=await p.evaluate(()=>tool.fixed&&tool.pick)
 assert.equal(pinned,result[0])
 await p.mouse.move(width*.85,500,{steps:6})
 assert.equal(await p.evaluate(()=>tool.pick),pinned)
 await click('#place')
 await click('#voiceFinish')
 assert(await p.evaluate(()=>!cur().request&&cur().requestsDone.length===1))
 await click('#chapterReward')
 await click('#chapterPlant')
 const spot=await p.evaluate(()=>{
 const d=current(),net=E.network(cur())
 for(let [i,parcel] of d.lots.entries()){
  if(cur().lots[i][0]||!net.access[i])continue
  let xy=screenPos(globalPoint(currentCell,parcel.v))
  if(document.elementFromPoint(...xy)===cv)return xy
 }
 })
 assert(spot)
 await p.mouse.click(...spot)
 await p.waitForFunction(()=>current()?.buildings?.getObjectByName('cropRows'),null,{timeout:10000})
 await p.evaluate(()=>{endTool();setAsideHidden(true)})
 await p.waitForSelector('#streetGuide:visible')
 if(process.env.SHOT)await p.screenshot({path:'../hud'+width+'.jpg'})
 assert.deepEqual(errors,[])
 await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
