const assert=require('node:assert/strict'),run=require('./transitHarness.cjs')
const [out,origin='13022',device='desktop']=process.argv.slice(2),mobile=device==='mobile'
run(async({init,page,save})=>{
 await init(+origin)
 const open=async()=>{
  await page.evaluate(()=>{
   flight=null;dlg.close();panel();setAsideHidden(false)
   document.body.classList.remove('filming')
  })
  const click=async selector=>mobile?page.tap(selector,{timeout:7500}):page.click(selector,{timeout:7500})
  await click('#waterMenu')
  assert.ok(await page.evaluate(()=>dlg.scrollWidth<=dlg.clientWidth+2))
  return click
 }
 const initial=await page.evaluate(()=>{
  const t=cur();t.cash=1250;t.day=7
  return {coast:shoreIndex(currentCell),lake:currentCell.hasLake,river:currentCell.hasRiver}
 })
 console.log(initial)
 for(const selector of ['#fishBuild','#fishBuild','#beachBuild','#beachBuild']){
  const click=await open()
  await click(selector)
  await page.waitForFunction(()=>!dlg.open,null,{timeout:5000})
 }
 const info=await page.evaluate(()=>{
  const d=current(),t=cur(),a=E.stats(t,s)
  dlg.close();flight=null;hideMark();selected=-1
  document.body.classList.add('filming')
  if(!d.buildings)buildModels(d)
  window.bankShot=(type,night)=>{
   const q=d.banks[type]
   cameraAt(d,q.at(0,-.27),{aim:q.out,angle:.21,tilt:.41,anchor:.136,z:mobile?1690:3150,night})
   tickCity(4)
  }
  bankShot('beach',false)
  return {beach:t.beach,fish:t.fishery,cash:t.cash,guests:a.tourism.visitors,catch:a.fishery.catchToday,
   score:Object.values(d.banks).map(q=>q.score),models:d.bankLife.map(o=>o.people.kit[0].count)}
 })
 console.log(info)
 assert.equal(info.cash,985);assert.equal(info.fish,2);assert.equal(info.beach,2)
 if(out)for(const [name,type,night] of [['beach','beach',false],['fish','fish',false],['evening','beach',true]]){
  await page.evaluate(args=>bankShot(...args),[type,night]);await save(name+'.jpg',2)
 }
 const click=await open()
 if(out)await page.screenshot({path:out+'/card.png'})
 assert.ok(info.score.length===2&&info.models[1]>10)
},{mobile,out,width:mobile?390:1400,height:840}).catch(e=>{console.error(e);process.exitCode=1})
