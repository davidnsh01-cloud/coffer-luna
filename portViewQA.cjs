// A launch is rendered from the parcel that the municipal budget actually bought.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs')
const [city='10025',out,game='Selene.html',mode='wide']=process.argv.slice(2),mobile=mode==='mobile'
run(async({page,init})=>{
 await init(+city)
 if(out)fs.mkdirSync(out,{recursive:true})
 const deal=await page.evaluate(async()=>{
  const t=cur(),cash=t.cash,plan=E.padQuote(t,s)
  if(!plan||!await act('spaceSite',plan.n,plan.cost))throw Error('site '+JSON.stringify(plan))
  rebuild(plan.n)
  const linked=E.electricity(cur(),s).served[plan.n],spent=cash-cur().cash
  if(!await act('expedition','assemble',[1,1,0])||!await act('expedition','start',{auto:true,target:'moon'}))throw Error('launch failed '+cur().cash)
  const m=cur().mission
  window.padCanvas=document.createElement('canvas')
  document.body.append(padCanvas);padCanvas.style.cssText='position:fixed;display:block!important;inset:0;width:100vw;height:100vh;z-index:300'
  tickCity(1)
  return {expected:plan.cost,spent,n:plan.n,start:m.launchSite,linked,home:m.homeId}
 })
 console.log(deal);assert.equal(deal.expected,deal.spent);assert(deal.linked);assert.equal(deal.n,deal.start);assert.equal(deal.home,+city)
 for(const distance of [0,24,145,580,1490,6800,22000]){
  const {data,...state}=await page.evaluate(([distance,capture])=>{
   const m=cur().mission
   for(let n=0;n<2000&&(m.height||0)<distance&&m.phase==='out';n++)E.runFlights(s,.1)
   for(let j=0;j<4;j++)Flight3D.render(m,padCanvas,.1)
   const a=LaunchGround.current
   return {n:a?.n,height:m.height,phase:m.phase,dx:a&&a.root.position.x+a.p.x*StreetUnits.metres,city:a?.links.length,land:!!a?.links.some(l=>l.tag==='land'),traffic:!!a?.links.some(l=>l.tag==='traffic'),approaches:a?.approaches?.length,forest:a?.forestCount,data:capture&&padCanvas.toDataURL('image/jpeg',.94).split(',')[1]}
  },[distance,!!out])
  console.log(JSON.stringify(state))
  if(data)fs.writeFileSync(path.join(out,'port'+city+'-'+distance+'-'+mode+'.jpg'),Buffer.from(data,'base64'))
  if(distance<2000){assert.equal(state.n,deal.n);assert(state.city>6&&state.land);if(distance<25){assert(Math.abs(state.dx)<30);assert(Number.isFinite(state.forest)&&Number.isFinite(state.approaches))}}
  else assert.equal(state.n,undefined)
  if(distance)assert(state.height>=distance)
 }
 assert(await page.evaluate(()=>{Flight3D.dispose();padCanvas.remove();tickCity(2);return !LaunchGround.current&&!!current()?.buildings}))
},{game,mobile,...(mobile?{}:{width:1064,height:666})}).catch(e=>{console.error(e);process.exitCode=1})
