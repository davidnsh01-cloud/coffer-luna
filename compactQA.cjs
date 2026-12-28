// Emulated coarse pointer at compact, portrait, landscape and tablet sizes.
// Verify the live DOM hit targets and projection of the selected power lot.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const [out,game='Selene.html']=process.argv.slice(2)
const sizes=[[320,568],[360,640],[393,852],[430,932],[568,320],[844,390],[740,420],[812,600],[1024,768]]
run(async({page,init})=>{
 await init(10025,true,14)
 const lot=await page.evaluate(async()=>{
  document.body.classList.remove('filming')
  const t=cur(),net=E.network(t),pow=E.electricity(t,s),d=current()
  const n=d.lots.flatMap((l,i)=>!t.lots[i][0]&&net.access[i]&&E.serviceFit(t,i)&&l.cell.every(u=>pow.circuit[u.num]==null)?[i]:[]).sort((i,j)=>d.lots[i].v.length()-d.lots[j].v.length())[0]
  if(!await act('build',n,1))throw Error('build')
  panel();setAsideHidden(true);tickCity(3)
  const missing=E.electricity(cur(),s).off.length
  if(!missing||$('#cityPulse span:nth-child(4) b')?.textContent!==String(missing))throw Error('Stale grid count after building')
  return n
 })
 if(out)fs.mkdirSync(out,{recursive:true})
 let errors=[]
 const shot=async name=>out&&page.screenshot({path:path.join(out,name+'.jpg'),quality:90})
 const resize=async([width,height])=>{
  await page.setViewportSize({width,height});await page.waitForTimeout(129)
  await page.evaluate(()=>tickCity(2))
 }
 async function targets(size,label,list){
  const bad=await page.evaluate(list=>list.flatMap(selector=>{
   const el=$(selector),rect=el?.getBoundingClientRect()
   if(!rect||!rect.width||!rect.height)return [selector+' hidden']
   const top=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)
   if(!el.contains(top))return [selector+' covered by '+(top?.id||top?.tagName||'edge')]
   if(rect.x<-.5||rect.y<-.5||rect.bottom>innerHeight+.5||rect.right>innerWidth+.5||el.scrollWidth-el.clientWidth>5)return [selector+' overflow']
   return []
  }),list)
  console.log(size.join('×'),label,...bad)
  if(bad.length)errors.push([size.join('x'),label,...bad])
  if(bad.length||[320,568,844,812].includes(size[0]))await shot(label+size.join('x'))
 }
 for(const size of sizes){
  await resize(size)
  await targets(size,'main',['#powerNav','#cityHall','#streetEnter',...(size[0]<=445?['#clock','#cityPulse','#cityPulse span:nth-child(4)','#streetGuide']:[])])
  const overlap=await page.evaluate(()=>{
   const panels=['#clock','#cityPulse','#streetGuide'].map(q=>$(q).getBoundingClientRect()).filter(r=>r.height&&r.width)
   return panels.some((a,i)=>panels.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))
  })
  if(overlap)errors.push([size.join('x'),'clock and city indicators overlap'])
  await page.tap(size[0]<=445?'#cityPulse span:nth-child(4)':'#powerNav',{timeout:4000})
  await page.evaluate(()=>{if(flight){flight.t=0;flight.duration=1}tickCity(3)})
  await page.tap('#gridLocate',{timeout:4000})
  const test=await page.evaluate(n=>{
   if(flight){flight.t=0;flight.duration=1}tickCity(4)
   const d=current(),v=surface(d.lots[n]._spot||d.lots[n].v,.127).applyMatrix4(d.root.matrix).project(cam)
   const x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2,el=document.elementFromPoint(x,y)
   return {x,y,top:el?.id||el?.tagName,clear:el===cv,overflow:$('#gridDesk').scrollWidth-$('#gridDesk').clientWidth}
  },lot)
  if(!test.clear||test.overflow>2){console.log(test);errors.push([size.join('x'),'target',test.top,test.overflow])}
  await page.locator('#gridApply').scrollIntoViewIfNeeded()
  await targets(size,'power',['#gridApply','.gdCancel'])
  await page.evaluate(()=>{endTool();tickCity(2)})
 }
 await page.tap('#streetEnter',{timeout:4900})
 await page.evaluate(()=>tickCity(7))
 for(const size of sizes){
  await resize(size)
  await targets(size,'walk',['#walkPad','#walkJump','#walkLeave','#walkQuality'])
 }
 assert.deepEqual(errors,[])
},{game,mobile:true}).catch(e=>{console.error(e);process.exitCode=1})
