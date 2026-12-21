const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 for(const width of [390,1366]){
 const p=await b.newPage({viewport:{width,height:844},hasTouch:width<500})
 const errors=[]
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
 if(x<0||x>innerWidth||y<0||y>innerHeight)continue
 testService({clientX:x,clientY:y})
 if(!tool.valid||!$('#hint').textContent.includes('✓'))continue
 const copy=JSON.parse(JSON.stringify(s))
 if(!E.act(copy,uid,{op:'build',n:tool.pick,k:q.k,id}))return [tool.pick,$('#hint').textContent]
 }
 return null
 })
 console.log(result,errors)
 assert(result)
 await click('#place')
 await click('#voiceFinish')
 assert(await p.evaluate(()=>!cur().request&&cur().requestsDone.length===1))
 assert.deepEqual(errors,[])
 await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
