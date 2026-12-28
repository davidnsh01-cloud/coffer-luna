const {chromium}=require('playwright-core'),{pathToFileURL}=require('url')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
let p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
let errors=[];p.on('pageerror',e=>errors.push(e.message))
try{
await p.goto(pathToFileURL('Selene.html').href)
let q=x=>p.locator(x).first(),tap=x=>q(x).tap({timeout:8000})
await p.waitForSelector('#cityHall')
await tap('#clock button')
await tap('#cityHall')
await p.getByText('Основать посёлок',{exact:false}).first().tap({timeout:8000})
await p.waitForSelector('#mayor')
let built=false
let read=()=>p.evaluate(()=>[id,cur().day,cur().mayorStep||0,cur().pop,cur().cash,document.querySelector('#mayor .action')?.textContent||'wait'])
for(let j=0;j<115;j++){
if(!await q('#mayor').isVisible())await tap('#cityHall')
let [city,d,step,pop,cash,label]=await read()
console.log(city,d,step,pop,cash,label)
if(step===5){
await tap('#scalePreview')
await tap('#confirmScale')
await p.waitForFunction(()=>cur().stage===1)
await tap('#openCharter')
await tap('dialog .charterOption')
await p.waitForFunction(()=>cur().charter===0)
await tap('#finishDay')
await p.waitForFunction(d=>cur().day>d,d)
await p.reload();await p.waitForSelector('#cityHall')
await tap('#cityHall')
await p.waitForFunction(()=>cur().charter===0&&cur().stage===1,null,{timeout:6000})
break}
if(!built&&step>=2&&pop>=48&&cash>250){
await tap('#chooseDistrict')
await tap('#blockTabs button:nth-child(3)')
await tap('#sites button:nth-child(2)')
await p.screenshot({path:'../district.png'})
await tap('#buildDistrict')
await p.waitForSelector('dialog[open]',{state:'hidden',timeout:4000})
await tap('#cityHall');built=true;continue}
if(label.startsWith('Получить')){await tap('#mayor .action');continue}
if(label.startsWith('Подвести электричество')){
 await tap('#mayor .action')
 await p.waitForSelector('#gridApply')
 const cable=await q('#gridApply').isEnabled()
 if(cable)await tap('#gridApply')
 await tap('.gdClose')
 if(!await q('#mayor').isVisible())await tap('#cityHall')
 if(cable)continue
}
if(/^(Построить|Улучшить|Подобрать)/.test(label)&&+(label.match(/(\d+) ◈/)?.[1]||0)<=cash){
await tap('#mayor .action')
await tap(label.startsWith('Построить')?'#catalog .list button':label.startsWith('Улучшить')?'dialog button:has-text("Улучшить до")':'dialog button:has-text("Проложить улицу")')
await p.waitForSelector('dialog[open]',{state:'hidden',timeout:4000})
await tap('#cityHall')
}
await tap('#finishDay')
await p.waitForFunction(d=>cur().day>d,d,{timeout:5000})
}
if(!built||(await read())[2]!==5||errors.length)throw Error('Incomplete '+errors)
}finally{
console.log(errors,await p.locator('dialog[open]').allInnerTexts())
await p.screenshot({path:'../run.png'})
await b.close()}
})()
