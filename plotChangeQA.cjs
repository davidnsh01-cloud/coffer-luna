// A clinic can be dismantled or downgraded while the ambulance waits.
// The same parking space cannot be remembered through a change of use.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(55060)
 const data=await page.evaluate(async()=>{
  const index=5,t=cur()
  t.cash=2e6;t.peak=77000;s.pool=500
  // The small-town seed can now start with all its homes occupied.
  // Give the families on the test site somewhere to move first.
  if(t.lots[index][0]===1){
   const other=t.lots.findIndex(([k,l],i)=>i!==index&&k===1&&l<4)
   if(other<0||!await act('build',other,1))throw Error('replacement housing')
  }
  const place=async(k,l)=>{
   if(t.lots[index][0]&&t.lots[index][0]!==k&&!await act('remove',index))throw Error('failed to clear '+$('#note').textContent)
   for(let n=0;n<l;n++)if(!await act('build',index,k))throw Error('cannot build '+k+' / '+n+' '+$('#note').textContent)
   tickCity(4)
  }
  const apron=()=>current().fleet.vehicles.filter(v=>v.identity.endsWith('ambulance/'+index)&&!v.parked)
  const parked=()=>apron().filter(v=>v.visitPose)
  const result=[]
  await place(7,3)
  result.push(parked().length)
  rebuild()
  tickCity(4)
  result.push(parked().length)
  await place(7,1)
  result.push(parked().length)
  await place(11,4)
  result.push(apron().length)
  await place(14,3)
  result.push(apron().length)
  result.push(current().fleet.vehicles.filter(v=>v.depot===index&&v.visitPose).length)
  return result
 })
 console.log(JSON.stringify(data))
 assert.deepEqual(data,[1,1,1,0,0,2])
},{mobile:process.argv.includes('mobile')}).catch(e=>{console.error(e);process.exitCode=1})
