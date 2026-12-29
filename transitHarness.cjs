// Local regression helper. Real standalone SELENE, isolated profiles, no user data.
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
module.exports=async function run(test,options={}){
 const {mobile=false,width=mobile?390:1056,height=mobile?844:818,game='Selene.html',out,density=1}=options
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:density,hasTouch:mobile,isMobile:mobile})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,700))})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,700))}})
  await page.goto(pathToFileURL(path.resolve(game)).href)
  await page.waitForSelector('nav svg',{state:'attached',timeout:70000})
  const init=async(id,claim=true,startHour=null)=>{
   const solar=await page.evaluate(async([id,claim,startHour])=>{
    activate(byId.get(id));center.copy(currentCell.v);bearing=0
    if(claim)await act('claim',null,0)
    flight=null;center.copy(currentCell.v);zoom=goal=304;dirty=true;setAsideHidden(true);rate=0
    document.body.classList.add('filming')
    // Set the hour before the first fleet is planned, including any
    // students already waiting at a stop when construction starts.
    if(startHour!=null)for(let j=0;j<720;j+=3){
     s.solarSeconds=j;updateSun()
     if((solarHour(center)-startHour+24)%24<.12)return j
    }
    return null
   },[id,claim,startHour])
   await page.waitForFunction(id=>current()?.c.id===id&&current().fleet&&current().buildings&&!current().inProgress,id,{timeout:65000})
   await page.waitForTimeout(580)
   await page.evaluate(solar=>{
    const raf=requestAnimationFrame
    window.requestAnimationFrame=fn=>fn===frame?0:raf(fn)
    window.captureTime=night=>{
     const samples=[]
     for(let j=0;j<720;j+=4){s.solarSeconds=j;updateSun();samples.push([j,sunlight(center),solarHour(center)])}
     s.solarSeconds=(night?samples.sort((a,b)=>a[1]-b[1])[0]:samples.find(([,light,h])=>light>.88&&h>13&&h<17)||samples.sort((a,b)=>b[1]-a[1])[0])[0]
     updateSun()
    }
    window.cameraAt=(d,pos,opts={})=>{
     const {angle=.4,tilt=.24,z=2130,anchor=.4,aim=V(0,0,1),night=false}=opts
     center.copy(globalPoint(d.c,pos))
     right.crossVectors(center,aim.clone().normalize().transformDirection(d.root.matrix).applyAxisAngle(center,angle)).normalize()
     previousNormal.copy(center);lastBearing=bearing
     directorAnchor=surface(pos,anchor).applyMatrix4(d.root.matrix)
     directorTilt=tilt
     zoom=goal=z;d.born=d.bldBorn=0
     if(night!=null)captureTime(night)
    }
    window.tickCity=(n=1,dt=1000/24,speed=0)=>{for(let i=0;i<n;i++){rate=speed;dirty=true;frame(previous+dt)}}
    if(solar==null)captureTime(false)
    else{s.solarSeconds=solar;updateSun()}
   },solar)
  }
  const save=async(name,steps=2,speed=0)=>{
   if(!out)throw Error('Supply review directory')
   const file=path.join(out,name);fs.mkdirSync(path.dirname(file),{recursive:true})
   const img=await page.evaluate(([n,speed,jpeg])=>{
    tickCity(n,1000/24,speed)
    return cv.toDataURL(jpeg?'image/jpeg':'image/png',.96).split(',')[1]
   },[steps,speed,name.endsWith('.jpg')])
   fs.writeFileSync(file,Buffer.from(img,'base64'))
  }
  await test({page,init,save})
  if(errors.length)throw Error(errors[0])
 }finally{await browser.close()}
}

// Pass to page.evaluate. Only the aim and keys are scripted. A bridge
// checkpoint stops on the real span so the second leg resumes in place.
module.exports.walkRoute=function({limit=2600,bridge=false,traffic=false}={}){
 const l=StreetPlay.state,p=l.player,dist=q=>Math.hypot(q.x-p.x,q.z-p.z),keys=new Set()
 const send=(code,down)=>{if(down===keys.has(code))return;document.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}));if(down)keys.add(code);else keys.delete(code)}
 let n=0,still=0,total=0,stop,overWater=0,kerb=0
 for(;n<limit;n++){
  const g=l.guidance
  if(g?.failed){stop='failed';break}
  if(!g||g.work){send('KeyW',false);StreetPlay.step(.04);continue}
  if(g.active||g.title==='К двери'){
   stop=g.title
   p.yaw=Math.atan2(g.marker.x-p.x,g.marker.z-p.z)
   break
  }
  const q=g.path?.find(q=>dist(q)>.037)||g.goal
  if(!q){stop='no goal';break}
  p.yaw=Math.atan2(q.x-p.x,q.z-p.z)
  const old={x:p.x,z:p.z}
  if(traffic&&n%2===0)animatePeople(.1,StreetPlay.localEye()||cam)
  send('KeyW',true);send('ShiftLeft',g.metres>9&&dist(q)>.16)
  StreetPlay.step(.05)
  total+=dist(old)
  if(dist(old)<.0006)still++;else still=0
  if(waterGap(l.d,p.x,p.z,.9)<0){
   overWater++
   if(l.district.contact(p.x,p.z).kind==='curb')kerb++
   if(bridge&&overWater===18){stop='bridge';break}
  }
  if(still>27){stop='blocked';break}
 }
 for(const k of keys)send(k,false)
 for(let i=0;i<6;i++)StreetPlay.step(.04)
 return {n,stop,overWater,kerb,metres:Math.round(total*StreetUnits.metres),next:l.guidance?.path?.[0],p}
}
