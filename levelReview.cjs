// Design review only. Run node houseReview.cjs <existing output directory>.
const fs=require('fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:560,height:560}})
 page.on('pageerror',e=>console.error(e.message))
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 await page.evaluate(async()=>{
 activate(byId.get(10026));center.copy(currentCell.v);bearing=0;await act('claim',null,0)
 flight=null;center.copy(currentCell.v);zoom=goal=350;dirty=true;setAsideHidden(true);rate=0
 for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(solarHour(center)>13&&solarHour(center)<17&&sunlight(center)>.89)break}
 document.body.classList.add('filming')})
 await page.waitForFunction(()=>current()?.fleet)

 await page.waitForTimeout(1900)
 await page.evaluate(()=>{
 const old=requestAnimationFrame;window.requestAnimationFrame=fn=>fn===frame?0:old(fn)
 const cafe=streetCafe,house=customHouse,tower=residence
 window.sample={idx:-1}
 streetCafe=(p,l,i,v,r)=>i===sample.idx?cafe(p,sample.level,i,sample.style,r):cafe(p,l,i,v,r)
 customHouse=(p,l,i,c)=>i===sample.idx?house(p,sample.level,i,c,sample.style):house(p,l,i,c)
 residence=(p,l,i,v,r)=>i===sample.idx?tower(p,sample.level,i,sample.style,r):tower(p,l,i,v,r)
 })
 for(const kind of [5,1,9]){
 const data=await page.evaluate(kind=>{
 s.solarSeconds=window.noon??=s.solarSeconds;updateSun()
 const d=current(),lot=d.ps.filter(p=>p.k===kind&&p.front).sort((a,b)=>b._spotSetback-a._spotSetback)[0]
 sample.idx=d.ps.indexOf(lot)
 const pos=lot._spot
 center.copy(globalPoint(currentCell,pos))
 const aim=lot.facePoint.clone().sub(pos).normalize().transformDirection(d.root.matrix).applyAxisAngle(center,.46)
 right.crossVectors(center,aim).normalize();previousNormal.copy(center);lastBearing=bearing
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d'),w=560
 sheet.width=w*4;sheet.height=w*3
 let sizes=[]
 for(let style=0;style<3;style++)for(let level=1;level<=4;level++){
  Object.assign(sample,{style,level})
  rebuild(-1,true)
  directorAnchor=surface(pos,lot.h*.47).applyMatrix4(d.root.matrix)
  zoom=goal=kind===5?3370:kind===1?3950:1770
  directorTilt=kind===9?.18:.26;d.born=d.bldBorn=0
  for(let i=0;i<3;i++){dirty=true;frame(previous+32)}
  const x=(level-1)*w,y=style*w
  ctx.drawImage(cv,x,y,w,w)
  ctx.fillStyle='#142130';ctx.fillRect(x+10,y+10,74,36)
  ctx.fillStyle='#fff';ctx.font='bold 21px Arial';ctx.fillText('ABC'[style]+' - '+level,x+21,y+36)
  if(!Number.isFinite(lot.h)||lot.h<=0)throw Error('Invalid building height')
  sizes.push(+lot.h.toFixed(2))
 }
 const row=document.createElement('canvas'),rc=row.getContext('2d')
 row.width=w*3;row.height=w
 for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(sunlight(currentCell.v)<.065)break}
 for(let style=0;style<3;style++){
  Object.assign(sample,{style,level:4})
  rebuild(-1,true);d.bldBorn=0
  directorAnchor=surface(pos,lot.h*.47).applyMatrix4(d.root.matrix)
  for(let i=0;i<4;i++){dirty=true;frame(previous+32)}
  rc.drawImage(cv,style*w,0,w,w)
 }
 return [sizes,sheet.toDataURL(),row.toDataURL()]
 },kind)
 fs.writeFileSync(process.argv[2]+'/Night-'+kind+'.png',Buffer.from(data[2].split(',')[1],'base64'))
 console.log(kind,data[0]);fs.writeFileSync(process.argv[2]+'/Levels-'+kind+'.png',Buffer.from(data[1].split(',')[1],'base64'))
 }
 }finally{await browser.close()}
})()
