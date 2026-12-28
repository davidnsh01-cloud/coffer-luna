// Verify the shared wet edge in the geometry actually sent to WebGL.
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
run(async({page})=>{
 const r=await page.evaluate(all=>{
  const rows=land.filter(c=>c.river?.mouth)
  const focus=[69133,43029,12074,90021,28007,133009]
  const result={coasts:rows.length,tested:0,ends:0,maxWidthChange:0,problems:[],wetLots:[],backwards:[],pins:0}
  const initial=globe.geometry.attributes.uplift
  for(const c of rows){
   const sea=c.down,j=sea.near.indexOf(c),key=sea.first+j*3
   if(j<0||sea.r>=0||initial.getX(key)!==0||initial.getX(key+1)!==-initial.getX(key+2)||initial.getX(key+2)<2)result.problems.push([c.id,'ocean'])
   result.pins++
   if(!all&&!focus.includes(c.id)&&result.pins%29!==2)continue
   const d=district(c),{position,flowUV}=d.mouth.geometry.attributes
   result.tested++
   if(d.waterLine.length!==49||position.count!==48*24||flowUV?.itemSize!==3)result.problems.push([c.id,'tail'])
   const a=localPoint(c,sea.pts[j]),b=localPoint(c,sea.pts[(j+1)%sea.pts.length])
   const exit=mix(a,b,.5),side=b.clone().sub(a).normalize()
   const outward=V(side.z,0,-side.x);if(outward.dot(exit)<0)outward.negate()
   const w=d.channelWidths[48],q=c.down.pts[j].distanceTo(c.down.pts[(j+1)%sea.pts.length])*R*.5/w
   if(Math.abs(q-initial.getX(key+2))>.0005)result.problems.push([c.id,'mismatched width'])
   for(const i of [47*24+2,48*24-1]){
    const p=V().fromBufferAttribute(position,i).sub(exit)
    if(!Number.isFinite(p.x+p.y+p.z)||p.dot(outward)<.26||p.dot(outward)>.69||Math.abs(Math.abs(p.dot(side))/w-1.147)>.013)result.problems.push([c.id,'mouth',p.dot(outward),w,p.dot(side)])
    if(Math.abs(flowUV.getZ(i)-.46)>.002||flowUV.getY(i)!==1||flowUV.getZ(i-1)>.01)result.problems.push([c.id,'shore feather',i,flowUV.getZ(i),flowUV.getZ(i-1)])
    result.ends++
   }
   for(let i=37;i<48;i++){
    const u=d.waterLine[i],v=d.waterLine[i+1]
    const turn=v.clone().sub(u).normalize().dot(u.clone().sub(d.waterLine[i-1]).normalize())
    if(turn<-.15)result.backwards.push([c.id,i,+turn.toFixed(3)])
    result.maxWidthChange=Math.max(result.maxWidthChange,Math.abs(d.channelWidths[i]-d.channelWidths[i+1]))
   }
   for(const [i,p]of d.ps.entries())if(p.k&&p._spot){
    const gap=waterGap(d,p._spot.x,p._spot.z,d.step)
    if(gap<.24*d.step*Math.SQRT2+.113)result.wetLots.push([c.id,i,p.k,+gap.toFixed(4)])
   }
   drop(d)
  }
  return result
 },process.argv.includes('--all'))
 console.log(JSON.stringify(r))
 assert.ok(r.coasts>200&&r.pins===r.coasts&&r.tested>=12&&r.ends===2*r.tested)
 assert.ok(r.maxWidthChange<.22001)
 for(const key of ['problems','wetLots','backwards'])assert.deepEqual(r[key],[])
}).catch(e=>{console.error(e);process.exitCode=1})
