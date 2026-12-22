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
   if(!cast.length)throw Error("No pedestrians for take");window.lead=cast[0]
   // Freeze the pavement under the first step, not the moving resident.
   directorAnchor=lead.v.clone().applyMatrix4(current().root.matrix)
   window.shotOrigin=directorAnchor.clone().normalize()
   moonClock=77;lastActivity=Infinity
   directorSky=new THREE.Quaternion()
  }
  const street=smooth(.18,5.8,t),out=smooth(4.85,10.1,t),atlas=smooth(13,20,t)
  zoom=goal=11500*Math.pow(630/11500,street)*Math.pow(.49/630,out)*Math.pow(.000327/.49,atlas)
  directorTilt=.38*(1-smooth(2,5.5,t))
  center.copy(shotOrigin);bearing=0
  // Compose the distant backdrop independently. Never steer the globe towards the star.
  const orbit=Space.planetPos('earth',systemTime)
  const yaw=pi/2+Math.atan2(orbit.y,orbit.x)+.115
  directorSky.setFromEuler(new THREE.Euler(-.196-.57*smooth(14,19.8,t),yaw,0,'YXZ'))
  dirty=true
  frame(previous+(test?155:1000/24))
  const marker=directorAnchor.clone().project(skyVisible()?atlasCam:cam)
  const error=Math.hypot(marker.x*360,marker.y*640)
  if(zoom>.15&&error>.1)throw Error('Street drift '+n+' '+error)
  if(zoom>.15)window.maxError=Math.max(window.maxError||0,error)
  if(t>20&&Math.abs(new THREE.Euler().setFromQuaternion(mapFrame,'YXZ').z)>.002)throw Error('Camera roll')
  let legend=chartHits.filter(o=>o.b.id!=='moon').map(({x,y,r,b})=>[b.id,Math.round(x),Math.round(y),Math.round(r),b.name,b.color])
  return {data:drawShot(),legend}
 },{n,test})
 save(n,data)
 fs.appendFileSync(output+'/bodies.jsonl',JSON.stringify([n,legend])+'\n')
}
console.log('Maximum anchor error (px)',await page.evaluate(()=>window.maxError))
}finally{await browser.close()}
})()