const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:720,height:1280}})
page.on('pageerror',e=>console.error(e.message))
await page.goto(pathToFileURL('Selene.html').href)
await page.waitForSelector('nav svg',{timeout:35000})
await page.evaluate(async()=>{
activate(byId.get(21016));center.copy(currentCell.v);bearing=0;await act('claim',null,0);const town=cur()
 for(let [i,b] of town.lots.entries())if([1,4,5,6,9,11,16].includes(b[0]))b[1]=1+(i*7%3)
 rebuild()
 flight=null;center.copy(currentCell.v);zoom=goal=350;dirty=true;setAsideHidden(true);rate=0;for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(solarHour(center)>13&&solarHour(center)<17&&sunlight(center)>.89)break}document.body.classList.add('filming')})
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
const total=540
for(let n=0;n<total;n++){
 if(test&&n%12&&n!==total-1)continue
 const {data,legend}=await page.evaluate(({n,test})=>{
  const t=n/24
  if(!n){
   if(!cast.length)throw Error("No pedestrians for take");window.lead=cast[0];window.shotOrigin=globalPoint(currentCell,lead.v)
   moonClock=77
   window.pivot=new THREE.Quaternion()
   window.skyLock=null;lastActivity=Infinity
  }
  if(t<3.9&&lead.visible)shotOrigin.lerp(globalPoint(currentCell,lead.v),1-smooth(2,3.9,t)).normalize()
  const street=smooth(.45,6.2,t),out=smooth(5.15,11.7,t),atlas=smooth(12,20.5,t)
  zoom=goal=11800*Math.pow(630/11800,street)*Math.pow(.49/630,out)*Math.pow(.000456/.49,atlas)
  directorTilt=.38*(1-smooth(2,5.5,t))
  if(t<7.65){
    center.copy(shotOrigin)
    bearing=.17*street
  }else{
    if(!skyLock)window.skyLock=cam.quaternion.clone()
    const orbit=Space.planetPos('earth',systemTime)
    const yaw=pi/2+Math.atan2(orbit.y,orbit.x)+.115
    const widen=smooth(14,19.8,t)
    const skyPose=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.196-.384*widen,yaw+.32*widen,1.49*widen,'YXZ'))
    pivot.copy(globeToMap).invert().multiply(skyPose)
    const q=skyLock.clone().slerp(pivot,smooth(7.65,11.64,t))
    center.set(0,0,1).applyQuaternion(q)
    right.set(1,0,0).applyQuaternion(q)
    previousNormal=center.clone();lastBearing=bearing
  }
  dirty=true
  frame(previous+(test?155:1000/24))
  let legend=chartHits.filter(o=>o.b.id!=='moon').map(({x,y,r,b})=>[b.id,Math.round(x),Math.round(y),Math.round(r),b.name,b.color])
  return {data:drawShot(),legend}
 },{n,test})
 save(n,data)
 fs.appendFileSync(output+'/bodies.jsonl',JSON.stringify([n,legend])+'\n')
}
}finally{await browser.close()}
})()