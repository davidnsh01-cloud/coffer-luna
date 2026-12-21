const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
let browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
for(let width of [1280,390]){
let p=await browser.newPage({viewport:{width,height:844},hasTouch:width===390})
let errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL('Coffer-Selene.html').href,{timeout:120000,waitUntil:'domcontentloaded'})
await p.waitForSelector('nav svg',{timeout:35000})
await p.evaluate(async()=>{
activate(byId.get(0));center.copy(currentCell.v);bearing=0;rate=0
await act('claim',null,0)
;[0,6,15,16,68].forEach((age,i)=>cur().families[i].age=age)
await act('tick')
flight=null;zoom=goal=270;dirty=true;setAsideHidden(true)})
await p.waitForFunction(()=>current()?.buildings&&people.length>=5&&!current().inProgress,null,{timeout:60000})
let cards=await p.evaluate(()=>{
let cards=[]
for(let i=0;i<5;i++){
profile(i)
cards.push({text:dlg.innerText,overflow:dlg.scrollWidth-dlg.clientWidth,job:people[i].job})
dlg.close()}
let t=cur(),work=E.hiring(t)
let expected=t.families.filter((p,i)=>p.age>=16&&p.age<68&&!p.remote&&work[i]==null).length
workplaces()
if(!dlg.innerText.includes(expected+' ищут работу'))throw Error(dlg.innerText)
dlg.close();dashboard()
return cards})
for(let [i,word] of ['Дошкольник','Учится','Учится','Зарплата','На пенсии'].entries()){
let c=cards[i];assert(c.text.includes(word),c.text);assert(c.overflow<3)
if(i!==3){assert(c.job==null);assert(!/Ищу работу|На работу · автобус|Стажировка/.test(c.text))}
}
assert(cards[4].text.includes('Пенсия 4'))
assert.deepEqual(errors,[])
console.log(width,'OK')
await p.close()
}
}finally{await browser.close()}
})()
