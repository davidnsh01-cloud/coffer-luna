// Design review only. Run node turnReview.cjs <existing output directory>.
const fs=require('fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:800,height:580}})
 page.on('pageerror',e=>console.error(e.message))
 await page.goto(pathToFileURL('Selene.html').href)
 await page.waitForSelector('nav svg',{timeout:35000})
 await page.evaluate(async()=>{
 activate(byId.get(10026));center.copy(currentCell.v);bearing=0;await act('claim',null,0)
 flight=null;center.copy(currentCell.v);zoom=goal=350;dirty=true;setAsideHidden(true);rate=0
 for(let j=0;j<720;j+=3){s.solarSeconds=j;updateSun();if(solarHour(center)>13&&solarHour(center)<17&&sunlight(center)>.89)break}
 document.body.classList.add('filming')})
 await page.waitForFunction(()=>current()?.fleet)
 const output=process.argv[2];fs.mkdirSync(output,{recursive:true})
 const info=await page.evaluate(()=>{
 const old=requestAnimationFrame;window.requestAnimationFrame=fn=>fn===frame?0:old(fn)
 const d=current(),ctl=[...new Set(d.controls.values())].find(c=>c.heads.length===4&&c.heads.every(h=>h.len>1.8))
 const arms=[...d._roadAdj].filter(([v])=>d.controls.get(v)===ctl).flatMap(([v,links])=>links.map(([u,lv])=>({u,v,lv,h:gateFor(ctl,d.roadCenters.get(u))}))).filter(a=>a.h)
 const cars=d.fleet.vehicles.filter(v=>v.w===.14)
 const cast=[],chosen=new Set()
 function extend(u,v){
  const first=[u]
  for(let i=0;i<5;i++){
   const dir=u.clone().sub(v).normalize()
   const opts=d._roadAdj.get(u).filter(([x])=>x!==v&&!first.includes(x)&&x.distanceTo(u)>.4)
   const next=opts.sort(([a],[b])=>b.clone().sub(u).normalize().dot(dir)-a.clone().sub(u).normalize().dot(dir))[0]?.[0]
   if(!next)break
   first.push(next);v=u;u=next
  }
  return first
 }
 simTime=1600-ctl.id*2.37+3.1
 for(const [j,a] of arms.slice(0,1).entries()){
  const other=arms.find(b=>b!==a&&Math.abs(a.h.dir.dot(b.h.dir))<.32)
  if(!other)continue
  const path=curvedTrip(d,[...extend(a.u,a.v).reverse(),a.v,...extend(other.u,a.v)])
  const m=buildPathMeta(path,d._streets),gate=localStops(d,m).find(g=>g.ctl===ctl)
  if(!gate)continue
  for(let k=0;k<1;k++){
   const design=['taxi','truck','service','bus'][(j+k)%4],variant=k
   const [w,l]=({bus:[.19,.42],service:[.19,.38],taxi:[.14,.29],truck:[.17,.37]})[design]
   const car={...cars[0],kind:design==='taxi'?'car':design,design,variant,w,l,identity:"district"+(cast.length+1),finish:null}
   if(!car)break
   const start=gate.at-.56-k*Math.min(.64,(gate.at-.28)/2)
   if(start<=.1)continue
   const finish=passengerLook(car)
   chosen.add(finish.name)
   Object.assign(car,{meta:m,leg:0,loops:[m],s:start,pose:null,wait:0,speed:.68,yaw:null,parked:false,ownerIdx:-1,reverseLeft:0,pauseUntil:0,scan:null})
   cast.push(car)
  }
 }
 d.fleet.vehicles=cast
 const pos=ctl.v
 center.copy(globalPoint(currentCell,pos));directorAnchor=surface(pos,.07).applyMatrix4(d.root.matrix)
 d.born=d.bldBorn=0
 zoom=goal=1700;directorTilt=.06
 for(let i=0;i<4;i++){dirty=true;frame(previous+34)}
 rate=1
 return [cast.map(v=>v.finish),Array.from(chosen)]
 })
 console.log(info);if(info[1].length!==1)throw Error("Missing body style")
 fs.writeFileSync(output+"/track","")
 for(let i=0;i<Number(process.argv[3]||155);i++){
 const shot=await page.evaluate(i=>{

 zoom=goal=5050;bearing=0;dirty=true
 frame(previous+1000/30)
 const v=current().fleet.vehicles[0];return [v.s,v.pose?.yaw,v.pose?.local.x,v.pose?.local.z,cv.toDataURL('image/jpeg',.965)]
 },i)
 fs.appendFileSync(output+"/track",JSON.stringify(shot.slice(0,4))+"\n");if(shot[4])fs.writeFileSync(output+'/'+String(i).padStart(4,'0')+'.jpg',Buffer.from(shot[4].split(',')[1],'base64'))
 if(i%36===0)console.log(i)
 }
 }finally{await browser.close()}
})()
