// Design review only. Run node carDesignQA.cjs <existing output directory>.
const fs=require('fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:940,height:940}})
 page.on('pageerror',e=>console.error(e.message))
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 await page.evaluate(async()=>{
 activate(byId.get(10026));center.copy(currentCell.v);bearing=0;await act('claim',null,0)
 flight=null;center.copy(currentCell.v);zoom=goal=350;dirty=true;setAsideHidden(true);rate=0
 for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(solarHour(center)>13&&solarHour(center)<17&&sunlight(center)>.89)break}
 document.body.classList.add('filming')})
 await page.waitForFunction(()=>current()?.fleet)

 await page.evaluate(()=>{
 const old=requestAnimationFrame;window.requestAnimationFrame=fn=>fn===frame?0:old(fn)
 const create=streetCafe
 streetCafe=(p,l,i)=>create(p,l,window.design??i)
 })
 const checks=await page.evaluate(()=>{
 const d=current()
 let arrivals=0
 for(const p of d.fleet.people)for(const [k,path] of p.paths.entries()){
  const lot=d.lots[p.agenda[k+1]]
  if(lot?.k!==5||!path?._meta.totalLen)continue
  const lane=sidewalk(path._meta,d.step,p.sideSign),door=cafePoint(d,lot,0,.68)
  if(Math.hypot(lane.x[lane.n]-door.x,lane.z[lane.n]-door.z)>.001)throw Error('Cafe entrance mismatch')
  arrivals++
 }
 const pose=V(0,0,0);pose.f=V(0,0,1);pose.r=V(1,0,0)
 const v={pose,w:.14,l:.29},old=occupancy.get(0)
 const q=V(0,0,.53)
 occupancy.set(0,new Map([[{pedestrian:true},q]]))
 const crossing=pedestrianRoom(v);q.x=.4
 const clear=pedestrianRoom(v)
 if(old)occupancy.set(0,old);else occupancy.delete(0)
 if(!(crossing>0&&crossing<.3&&clear===Infinity))throw Error('Yield check')
 return {arrivals,crossing,connected:d.ps.filter(p=>p.k===5&&p.front).length}
 })
 console.log(checks)
 for(const name of process.argv.slice(3).length?process.argv.slice(3):['A','B','C','rear','night','street']){
 const data=await page.evaluate(name=>{
 const d=current(),lots=d.ps.filter(p=>p.k===5).sort((a,b)=>b._spotSetback-a._spotSetback)
 const q=name==='street'?lots.find(p=>p.front)||lots[0]:lots[0],pos=q._spot
 window.design=Math.max(0,'ABC'.indexOf(name))
 rebuild(-1,true)
 if(name==='street')for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(sunlight(currentCell.v)>.89)break}
 if(name==='night')for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(sunlight(currentCell.v)<.04)break}
 center.copy(globalPoint(currentCell,pos))
 const aim=q.facePoint.clone().sub(pos).normalize().transformDirection(d.root.matrix).applyAxisAngle(center,name==='rear'?2.59:.46)
 right.crossVectors(center,aim).normalize();previousNormal.copy(center);lastBearing=bearing
 directorAnchor=surface(pos,q.h*.47).applyMatrix4(d.root.matrix)
 zoom=goal=name==='street'?2160:3780;directorTilt=.31;d.born=d.bldBorn=0
 for(let i=0;i<5;i++){dirty=true;frame(previous+32)}
 return [q.h,cv.toDataURL()]
 },name)
 console.log(name,data[0]);fs.writeFileSync(process.argv[2]+'/Cafe-'+name+'.png',Buffer.from(data[1].split(',')[1],'base64'))
 }
 }finally{await browser.close()}
})()
