const {chromium}=require('playwright-core'),{pathToFileURL}=require('url')
;(async()=>{let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
let p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:3,extraHTTPHeaders:{}});let errors=[];p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-400))});await p.goto(pathToFileURL('Selene.html').href)
await p.waitForSelector('nav svg',{timeout:35000})
await p.evaluate(async()=>{activate(byId.get(0));center.copy(currentCell.v);bearing=0;await act('claim',null,0);flight=null;zoom=goal=270;hour=22;rate=0;dirty=true;setAsideHidden(true)})
await p.locator('#cityHall').tap()
await p.waitForSelector('#mayor',{timeout:5000})
await p.waitForTimeout(350)
if(!await p.locator('#mayor p').first().isVisible())throw Error('hidden guidance')
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT,scale:'css'})
for(let i of [1,2,0]){
await p.locator('.mTabs button').nth(i).tap({timeout:4000})
if(!await p.locator('.mPage').innerText())throw Error('empty tab')}
await p.locator('#mayor .action').tap()
await p.locator('dialog button').filter({hasText:'Улучшить до'}).first().tap({timeout:5000})
await p.waitForFunction(()=>cur().projectsBuilt===1,null,{timeout:5000})
await p.locator('#cityHall').tap()
await p.locator('#mayor .action').filter({hasText:'Получить'}).tap({timeout:5000})
await p.waitForFunction(()=>cur().mayorStep===1,null,{timeout:5000})
await p.locator('.mTabs button').nth(3).tap()
await p.locator('.mProgram').nth(1).tap()
await p.waitForFunction(()=>cur().civicFocus===1)
for(let [width,height] of [[320,640],[390,844],[1366,768]]){
await p.setViewportSize({width,height})
await p.waitForTimeout(350)
let bounds=await p.evaluate(()=>{
const el=document.querySelector('#mayor'),a=el.parentElement.getBoundingClientRect()
// The compact layout replaces the scale footer with the open town sheet.
// Check the visible navigation bar and any footer that remains on screen.
const bars=[...document.querySelectorAll('body>footer,body>nav')].filter(e=>e.getClientRects().length>0).map(e=>e.getBoundingClientRect())
return {overflow:el.scrollWidth-el.clientWidth,left:a.left,right:a.right,top:a.top,bottom:a.bottom,width:a.width,height:a.height,
 limit:Math.min(innerHeight,...bars.map(r=>r.top)),bars:bars.length}})
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+width+'.png',scale:'css'})
if(!bounds.bars||bounds.width<180||bounds.height<100||bounds.overflow>1||bounds.left<0||bounds.right>width+1||bounds.top<0||bounds.bottom>bounds.limit+1)throw Error('Mayor panel overlap '+width+' '+JSON.stringify(bounds))}
await p.locator('#cityHall').tap()
await p.locator('#finishDay').tap()
await p.waitForFunction(()=>cur().day===2&&rate===0&&cur().civicDays?.[1]===1,null,{timeout:5000})
await p.setViewportSize({width:390,height:844})
await p.locator('#ecoOpen').tap()
for(let i of [2,1]){
await p.locator('#ecoTabs button').nth(i).tap()
if(await p.locator('#ecoData').evaluate(el=>el.scrollWidth>el.clientWidth+1))throw Error('Report overflow')}
await p.locator('#rentSwitch').tap()
await p.waitForFunction(()=>cur().rentAid,null,{timeout:5000})
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'eco.png',scale:'css'})
await p.locator('#openFamilies').tap()
await p.locator('.familyEntry').first().tap()
await p.locator('#pinFamily').tap()
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'family.png',scale:'css'})
await p.locator('dialog .close').tap()
await p.locator('#pinnedJournal').tap()
await p.waitForSelector('#familyPage')
console.log('Mayor project, programme, pause and reward OK')
if(errors.length)throw Error(errors.join(' '))
}finally{await b.close()}})()
