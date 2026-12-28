const run=require('./transitHarness.cjs'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs')
const [mode='mobile',out,game='Selene.html',town='10025']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init})=>{
 const shot=async n=>{if(out){fs.mkdirSync(out,{recursive:true});await page.screenshot({path:path.join(out,n+'-'+mode+'.jpg'),quality:94})}}
 const hit=async s=>page.locator(s).first()[mobile?'tap':'click']({timeout:18000})
 await init(+town)
 await page.evaluate(()=>{document.body.classList.remove('filming');panel();setAsideHidden(true);tickCity(2)})
 if(mobile&&!await page.locator('nav .spaceNav').isVisible())await hit('#navMore')
 await hit('nav .spaceNav');await shot('launchQuote');await hit('#newSpaceport')
 await page.waitForSelector('#sfsLaunchBtn',{timeout:18000})
 await page.evaluate(()=>tickCity(2))
 await shot('launchVab')
 await hit('#sfsLaunchBtn');await page.waitForSelector('#flight3dCanvas',{timeout:18000})
 for(const [name,height] of [['pad',0],['view',145]]){
  if(height)await hit(mobile?'#padIgnition':'#autoBtn')
  const state=await page.evaluate(height=>{
   const m=cur().mission
   for(let k=0;k<800&&m.height<height;k++)E.runFlights(s,.1)
   tickCity(4,65,1)
   return {sub:m.sub,location:LaunchGround.current?.n,site:m.launchSite,sandbox:flightPage?.sandbox,alt:m.height,city:nameOf(id),label:$('#sfsMetaTL')?.textContent}
  },height)
  await shot('launch'+name)
  console.log(state);assert.equal(state.sandbox,false);assert(state.site>=0&&state.site===state.location);assert(state.label.includes(state.city));if(height)assert(state.alt>=height)
 }
 await page.evaluate(()=>{dlg.close();tickCity(2)})
 await page.waitForTimeout(180)
 assert(await page.evaluate(()=>{tickCity(1);return !LaunchGround.current&&!dlg.open&&!!current()?.buildings}))
},{mobile,...(mobile?{}:{width:1270,height:800}),game}).catch(e=>{console.error(e);process.exitCode=1})
