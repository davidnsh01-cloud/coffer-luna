const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const [out,device]=process.argv.slice(2),mobile=device==='mobile'
run(async({page,init})=>{
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e.message)))
 const save=async name=>{if(out&&out!=='-')await page.screenshot({path:out+'/'+name+'.jpg',quality:86})}
 const click=async sel=>{const b=page.locator(sel).first();await b.click({timeout:4000})}
 const step=()=>page.evaluate(()=>tickCity(3))
 await init(47084)
 const fixture=await page.evaluate(()=>{
  document.body.classList.remove('filming')
  dlg.close();setAsideHidden(true);planMenu()
  const d=current(),t=cur()
  const edge=d.edges.find(([a,b])=>t.roads[E.link(a.num,b.num)]&&a.distanceTo(b)>2&&a.length()<9&&!E.impact(t,E.proposal(t,a.num,b.num,0)).lost.length)
  if(!edge)throw Error('missing edge')
  const [a,b]=edge
  window.showStreet=()=>{
   const d=current(),v=globalPoint(d.c,mix(d.nodes[a.num],d.nodes[b.num],.5))
   flight=null;center.copy(v);zoom=goal=920;dirty=true;tickCity(4)
   return screenPos(v)
  }
  return {key:E.link(a.num,b.num),pop:t.pop,start:t.cash}
 })
 await save('works')
 await click('#stripRoad')
 const [x,y]=await page.evaluate(()=>showStreet())
 if(mobile)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y)
 await save('strip')
 await click('#confirmStrip')
 assert.equal(await page.evaluate(key=>cur().roads[key],fixture.key),undefined)
 await click('#repave3')
 assert.equal(await page.evaluate(key=>cur().roads[key],fixture.key),3)
 await click('#editor button')
 await click('#planRail')
 await save('station')
 await click('.suggestStation')
 await click('#confirmStation')
 await page.waitForSelector('#railSearch',{timeout:4000})
 await save('targets')
 await click('button[data-to]')
 await save('estimated')
 await click('#confirmTrack')
 await page.waitForSelector('.testRide',{timeout:4000})
 await save('active')
 const line=await page.evaluate(()=>{
  const p=Regional.lines.find(l=>l.project)
  if(!p)return {}
  return {shifts:p.shifts.length,legs:p.parts.length,key:p.project,i:p.a.i,from:p.a.id,to:p.b.id,cash:cur().cash,store:JSON.parse(localStorage.getItem(key)).railLines[p.project]?.from}
 })
 console.log(fixture,line)
 assert.ok(line.shifts>=2&&line.legs>=2&&line.cash<fixture.start&&line.store===47084)
 await click('.testRide')
 await page.evaluate(()=>{for(let i=0;i<12;i++)tickCity(1,1000/24,1)})
 assert.equal(await page.evaluate(()=>document.body.classList.contains('trainRide')),true)
 await save('travel')
 await page.evaluate(i=>{Departures.reset();activate(byId.get(47084));flight=null;Works.rail(i)},line.i)
 await click('.closeProject')
 await click('#confirmClosure')
 await step()
 assert.equal(await page.evaluate(()=>Regional.lines.some(l=>l.project)),false)
 assert.deepEqual(errors,[])
},{mobile,width:mobile?390:1280,height:mobile?844:826}).catch(e=>{console.error(e);process.exitCode=1})
