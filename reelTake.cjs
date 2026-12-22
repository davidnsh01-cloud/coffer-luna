const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:720,height:1280}})
page.on('pageerror',e=>console.error(e.message))
await page.goto(pathToFileURL('Selene.html').href)
await page.waitForSelector('nav svg',{timeout:35000})
await page.evaluate(async()=>{
activate(byId.get(0));center.copy(currentCell.v);bearing=0;await act('claim',null,0);flight=null;center.copy(currentCell.v);zoom=goal=350;dirty=true;setAsideHidden(true);rate=0;for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(solarHour(center)>16&&solarHour(center)<18&&sunlight(center)>.72&&sunlight(center)<.87)break}document.body.classList.add('filming')})
await page.waitForFunction(()=>current()?.fleet)
await page.evaluate(()=>{let d=current(),n=cur().lots.findIndex(([k])=>k===1);center.copy(globalPoint(currentCell,d.ps[n]._spot||d.ps[n].v));zoom=goal=1750;dirty=true})
await page.waitForTimeout(2300)
await page.evaluate(()=>{
 const orig=requestAnimationFrame
 window.requestAnimationFrame=fn=>fn===frame?0:orig(fn)
 rate=1;hour=10
 window.mixFrame=document.createElement('canvas')
 mixFrame.width=720;mixFrame.height=1280
 window.drawShot=()=>{
  const ctx=mixFrame.getContext('2d')
  ctx.fillStyle='#080d19';ctx.fillRect(0,0,720,1280)
  for(const layer of [document.getElementById('sky'),cv,document.getElementById('weatherFx')])if(layer.width)ctx.drawImage(layer,0,0,720,1280)
  return mixFrame.toDataURL('image/jpeg',.96).split(',')[1]
 }
})
await page.waitForTimeout(250)
const fs=require('fs')
const output=fs.mkdtempSync('../selene-reel-')
console.log(output)
function save(n,data){fs.writeFileSync(output+'/'+String(n).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'))}
console.log(await page.evaluate(()=>{
 for(let i=0;i<8;i++)frame(previous+1000/24)
 window.cast=people.filter(p=>p.visible&&p.enRoute&&p.carIdx<0&&p.status!=='В автобусе'&&p.status!=='За рулём')
 return [solarHour(center),sunlight(center),cast.length,people.filter(p=>p.visible).length,people.filter(p=>p.visible).slice(0,4).map(p=>p.status)]
}))
const test=process.argv.includes('--preview')
for(let n=0;n<288;n++){
 if(test&&n%12&&n!==287)continue
 save(n,await page.evaluate(({n,test})=>{
  const t=n/287,u=smooth(.18,1,t)
  if(!n){window.lead=cast[4]||cast[0];window.shotOrigin=globalPoint(currentCell,lead.v)}
  if(t<.36&&lead.visible)shotOrigin.lerp(globalPoint(currentCell,lead.v),1-smooth(.25,.36,t)).normalize()
  center.copy(shotOrigin)
  bearing=.36*u
  directorTilt=.40*(1-smooth(.15,.48,t))
  zoom=goal=Math.exp(Math.log(15800)*(1-u)+Math.log(.83)*u)
  dirty=true
  frame(previous+(test?150:1000/24))
  return drawShot()
 },{n,test}))
}
}finally{await browser.close()}
})()