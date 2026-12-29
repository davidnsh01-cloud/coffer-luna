const run=require('./transitHarness.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const [mode='desktop',out,game='Selene.html']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init})=>{
 await init(125140,true,13)
 const use=async(sel,position)=>{
  const a=typeof sel==='string'?page.locator(sel):sel
  try{await a[mobile?'tap':'click']({timeout:5500,position})}
  catch(error){console.log(String(sel),await page.evaluate(()=>[dlg.open,dlg.innerText.slice(-210),StreetPlay.state?.message,$('#walkRoute').textContent]));throw error}
 }
 const cd=k=>use('dialog [data-cd="'+k+'"]'),back=()=>use('dialog .cdHead button:first-child'),close=()=>use('dialog .cdHead .close')
 const photo=async key=>{
  if(!out)return
  fs.mkdirSync(out,{recursive:true})
  await page.waitForTimeout(275)
  await page.screenshot({path:out+'/'+mode+'-'+key+'.jpg',quality:95})
 }
 const street=async(i=-1)=>page.evaluate(i=>{
  for(let n=0;n<90;n++){
   const l=StreetPlay.state
   if(!l)return 'map'
   if(!l.ready||l.d!==current()||current().inProgress||n%12===0)tickCity(1)
   else StreetPlay.step(.052)
   if(l.ready&&(i===-1||Rooms.active?.g.index===i)&&l.d===current()&&!current().inProgress){
    StreetPlay.step(.18);tickCity(3)
    return i===-1?'ready':Rooms.active?.spec.address
   }
  }
  return StreetPlay.state?.message
 },i)
 await page.evaluate(()=>{document.body.classList.remove('filming');setAsideHidden(true);if(dlg.open)dlg.close();tickCity(3)})
 // Buy an existing flat, then change the room while inside it.
 await use('#civicLaunch')
 await cd('home')
 await cd('flat0')
 await cd('visit')
 assert.equal(await street(0),0)
 if(mobile)await use('#walkMayor')
 else await page.keyboard.press('b')
 await cd('home');await cd('flat0');await cd('buyFlat')
 assert.equal(await page.evaluate(()=>me().mayor.wallet),24)
 assert.equal(await street(0),0)
 const orig=await page.evaluate(()=>cur().properties[0].plan)
 await cd('design');await cd('tab1')
 assert.equal(await page.locator('[data-cd^="size"]').count(),0)
 await cd('tab3')
 assert.equal(await page.locator('.cdExample').count(),4)
 await cd('pattern2');await cd('mirror')
 assert.equal(await page.locator('[data-cd="apply"]').isEnabled(),true)
 assert.equal(await page.locator('[data-cell="0-5"].object').count(),1)
 const fits=await page.evaluate(()=>[...document.querySelectorAll('dialog .cdExample :is(b,span)')].every(v=>v.scrollWidth<=v.clientWidth+1&&v.getBoundingClientRect().right<=v.parentNode.getBoundingClientRect().right+1))
 assert.ok(fits,'Project labels must fit inside their cards')
 assert.match(await page.locator('.cdCost').textContent(),/останется/)
 await photo('projects')
 await cd('restore')
 assert.equal(await page.locator('[data-cd="apply"]').isEnabled(),false)
 assert.equal(await page.evaluate(()=>me().mayor.wallet),24)
 await cd('tab2');await cd('finish'+(orig.finish+1)%4)
 await cd('tab0');await cd('fern');await use('[data-cell="0-0"]')
 await photo('furnish')
 await cd('apply');await close()
 assert.equal(await street(0),0)
 const changes=await page.evaluate(()=>{
  const q=cur().properties[0],r=Rooms.active
  return {data:q.plan,rev:q.rev,custom:r.spec.custom,wall:r.K.points.some(v=>v.role==='seat'),money:me().mayor.wallet}
 })
 assert.equal(changes.rev,2)
 assert.ok(changes.money<21)
 assert.deepEqual(changes.custom,changes.data)
 assert.equal(changes.data.finish,(orig.finish+1)%4)
 assert.equal(changes.data.items.length,orig.items.length+1)
 assert.ok(changes.wall)
 console.log('flat',changes.rev,changes.money,changes.data.items.at(-1))
 await photo('myflat')
 await page.evaluate(()=>{StreetPlay.close();tickCity(4)})
 await use('#civicLaunch')
 await cd('pipe')
 const choose=async(i)=>{
  await page.locator('.cdSelect').selectOption(String(i))
 }
 const status=c=>page.evaluate(c=>E.stats(cur(),s).utilities.service[c].served[0],c)
 for(const c of [0,1,2,3]){
  await cd('service'+c)
  if(c>=2){
   await cd('build'+(c===2?37:38));await cd('construct')
   if(await page.locator('[data-cd="power"]').count())await cd('power')
   await back()
   await photo('pipes'+c)
  }
  await choose(0)
  if(await status(c)){
   await cd('pipeApply');assert.ok(!await status(c))
  }
  await choose(0);await cd('pipeApply')
  assert.ok(await status(c))
  console.log('served',c,await page.evaluate(()=>cur().cash))
 }
 // Click an actual pipe span on the gas layer. Other conduits stay connected.
 const span=async mode=>{
  await cd('mode'+mode)
  await use('[aria-label="Все дома"]')
  const pts=await page.evaluate(mode=>{
   const t=cur(),g=E.groundMap(t),cv=$('.cdDiagram')
   const W=cv.width/2,H=cv.height/2
   const xy=t.lots.flatMap(([k],i)=>k&&!isPark(k)?[g.lots[i].v]:[])
   const xs=xy.map(v=>v.x),zs=xy.map(v=>v.z)
   const x=Math.min(...xs),z=Math.min(...zs),r=Math.max(...xs),d=Math.max(...zs)
   const s=Math.min(W/(r-x+7),H/(d-z+7))
   const coord=n=>({x:W/2+(g.nodes[n].x-(x+r)/2)*s,y:H/2+(g.nodes[n].z-(z+d)/2)*s})
   const choices=Object.entries(t.mains.links).filter(([edge,b])=>b&8)
   for(const [edge] of choices){
    const ends=edge.split('/').map(Number).map(coord)
    if(ends.every(p=>p.x>6&&p.y>7&&p.y<H-8&&p.x<W-60)){window.testSpan=ends;break}
   }
   return mode==='cut'?window.oldSpan=window.testSpan:window.oldSpan
  },mode)
  assert.ok(pts)
  for(const p of pts)await use('.cdDiagram',p)
  await photo('pipe-'+mode);await cd('pipeApply')
 }
 await span('cut')
 assert.ok(!await status(3))
 for(const c of [0,1,2])assert.ok(await status(c))
 await span('pair')
 assert.ok(await status(3))
 console.log('All four utilities, per-home tap and independent pipe removal OK')
},{mobile,out,game}).catch(e=>{console.error(e.stack);process.exitCode=1})
