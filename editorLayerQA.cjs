// Close a service map while a neighbour is being meshed. The terrain
// generator can yield on a phone between allocating and marking sidewalks.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
run(async({page,init})=>{
 await init(10026)
 const result=await page.evaluate(()=>{
  const home=currentCell,peer=home.near.find(c=>c.r>=0)
  const measure=d=>[d.footways?.segments.length,d.footways?.arcs.length]
  const before=measure(current())
  function forget(c){if(cache.has(c.id))drop(cache.get(c.id))}
  forget(peer)
  const normal=measure(district(peer))
  forget(peer)
  const open=()=>{tool={op:'service',k:8,id:home.id};lens='school'}
  const close=()=>{lens='';tool=null}
  open()
  const during=measure(district(peer))
  forget(home)
  const job=districtSteps(home)
  let yields=0,state
  do{state=job.next();if(!state.done)yields++}while(!state.done)
  if(!state.value||state.value.footways!==null)throw Error('Missing education overlay')
  forget(home)
  const interrupted=districtSteps(home)
  for(let i=0;i<yields;i++){
   if(interrupted.next().done)throw Error('Generator ended early')
  }
  close()
  const stale=drain(interrupted)
  if(stale||cache.has(home.id))throw Error('Old map published after editor closed')
  const after=measure(district(home))
  forget(home)
  const pending=districtSteps(home)
  pending.next()
  open()
  if(drain(pending)||cache.has(home.id))throw Error('Plain tile replaced active service map')
  close()
  const restored=measure(district(home))
  tickCity(2)
  return {before,after,restored,normal,during,yields}
 })
 console.log(JSON.stringify(result))
 assert.ok(result.yields>1&&result.before.every(Boolean)&&result.normal.every(Boolean))
 assert.deepEqual(result.before,result.after)
 assert.deepEqual(result.before,result.restored)
 assert.deepEqual(result.normal,result.during)
},{mobile:true}).catch(e=>{console.error(e);process.exitCode=1})