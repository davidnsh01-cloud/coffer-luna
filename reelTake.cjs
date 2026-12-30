if(process.argv[2]==='--landing'){require('./landingQA.cjs');return}
if(process.argv[2]==='--city-launch'){require('./cityAscentQA.cjs');return}
if(process.argv[2]==='--lunar'){require('./lunarTake.cjs');return}
if(process.argv[2]==='--drive-check'){require('./driveTake.cjs');return}
if(process.argv[2]==='--current'){require('./currentTake.cjs');return}
if(process.argv[2]==='--habitat'){require('./habitatTake.cjs');return}
if(process.argv[2]==='--city-review'){require('./transitTake.cjs');return}
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:720,height:1280}})
page.on('console',m=>{if(m.type()==='error'||m.text().startsWith('flock'))console.log(m.text().slice(-350))});page.on('pageerror',e=>console.error(e.message))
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
const total=984
for(let n=0;n<total;n++){
 if(test&&n%12&&n!==total-1)continue
 const {data,legend}=await page.evaluate(({n,test})=>{
  const t=n/48
  if(!n){
   if(!cast.length)throw Error("No pedestrians for take");window.lead=cast[0];for(let j=0;j<60;j++)frame(previous+1000/48);window.initialHeading=lead.heading
   // Follow briefly, then lock the final pavement point through the arc.
   directorAnchor=lead.v.clone().applyMatrix4(current().root.matrix)
   window.shotOrigin=directorAnchor.clone()
   moonClock=77;lastActivity=Infinity
   directorSky=new THREE.Quaternion()
   window.snowCover={value:0}
   window.wetCover={value:0}
   scene.traverse(obj=>{
    const mat=obj.material
    if(!mat?.isMeshLambertMaterial||mat.userData.winter)return
    mat.userData.winter=true
    const old=mat.onBeforeCompile,cacheKey=mat.customProgramCacheKey()
    mat.customProgramCacheKey=()=>cacheKey+'-seasons'
    mat.onBeforeCompile=function(shader,renderer){
     old.call(this,shader,renderer)
     shader.uniforms.snowCover=snowCover;shader.uniforms.wetCover=wetCover
     shader.fragmentShader='uniform float snowCover,wetCover;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
      'float upward=smoothstep(.26,.92,normal.z);',
      'float snowMask=upward*smoothstep(.028,.16,diffuseColor.g);',
      'outgoingLight*=mix(vec3(1.),vec3(.48,.63,.82),wetCover);',
      'outgoingLight=mix(outgoingLight,vec3(.65,.79,.96)*(.56+.44*min(1.,outgoingLight.g*4.)),snowMask*snowCover);',
      '#include <opaque_fragment>'].join('\n'))
    }
    mat.needsUpdate=true
   })
  }
  const rain=smooth(1.7,2.35,t)*(1-smooth(3.15,3.85,t)),snow=smooth(3.35,4.3,t)*(1-smooth(5.65,6.7,t))
  wetCover.value=rain;snowCover.value=snow
  window.seleneWeatherCue={mode:t<3.6?'rain':'snow',weight:t<3.6?rain*3.4:snow*1.65}
  const street=smooth(.65,5.92,t),out=smooth(4.85,10.1,t),atlas=smooth(10.45,18,t)
  zoom=goal=14800*Math.pow(630/14800,street)*Math.pow(.49/630,out)*Math.pow(.000327/.49,atlas)
  directorTilt=.45*(1-smooth(.7,3.65,t))
  if(t<1.65){
   const pos=lead.v.clone().applyMatrix4(current().root.matrix)
   directorAnchor.addScaledVector(pos.clone().sub(shotOrigin),1-smooth(.5,1.65,t))
   shotOrigin.copy(pos)
  }
  center.copy(directorAnchor).normalize()
  bearing=.38*smooth(2.55,5.9,t)*(1-smooth(5.9,9.7,t))
  // Compose the distant backdrop independently. Never steer the globe towards the star.
  const orbit=Space.planetPos('earth',systemTime)
  const yaw=pi/2+Math.atan2(orbit.y,orbit.x)+.115
  directorSky.setFromEuler(new THREE.Euler(-.196-.57*smooth(11.6,17.8,t),yaw,0,'YXZ'))
  dirty=true
  frame(previous+(test?155:1000/48))
  if(!test&&t<2){
   if(n){
    const speed=48*Math.hypot(lead.v.x-lastWalk.x,lead.v.z-lastWalk.z)
    if(Math.abs(speed-lead.walkSpeed)>.002)throw Error('Opening speed '+n+' '+speed)
   }
   window.lastWalk=lead.v.clone()
  }
  if(t<2.45){
   const hero=lead.v.clone().applyMatrix4(current().root.matrix).project(cam)
   if(!lead.visible||Math.abs(hero.x)>.56||Math.abs(hero.y)>.64)throw Error('Lost pedestrian '+n)
  }
  if(t<1.5&&Math.abs(lead.heading-initialHeading)>.22)throw Error('Opening turn '+n);
  const marker=directorAnchor.clone().project(skyVisible()?atlasCam:cam)
  const error=Math.hypot(marker.x*360,marker.y*640)
  if(zoom>.15&&error>.1)throw Error('Street drift '+n+' '+error)
  if(zoom>.15)window.maxError=Math.max(window.maxError||0,error)
  if(t>18&&Math.abs(new THREE.Euler().setFromQuaternion(mapFrame,'YXZ').z)>.002)throw Error('Camera roll')
  let legend=chartHits.filter(o=>o.b.id!=='moon').map(({x,y,r,b})=>[b.id,Math.round(x),Math.round(y),Math.round(r),b.name,b.color])
  if(t>=14){
   window.minRadius??=new Map()
   for(const [id,,,r] of legend){
    const min=Math.min(minRadius.get(id)??r,r)
    if(r>min+1)throw Error('Atlas radius increased: '+id+' '+min+' -> '+r+' at '+n)
    minRadius.set(id,min)
   }
  }
  return {data:drawShot(),legend}
 },{n,test})
 save(n,data)
 fs.appendFileSync(output+'/bodies.jsonl',JSON.stringify([n,legend])+'\n')
}
console.log('Maximum anchor error (px)',await page.evaluate(()=>window.maxError))
}finally{await browser.close()}
})()