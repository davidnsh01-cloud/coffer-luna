const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const way=vm.runInNewContext(fs.readFileSync('src/wayfinder.js','utf8')+'\nWayfinder',{StreetUnits:{metres:1,local:n=>n}})
const from={x:0,z:0,yaw:0}
const cue=(points,yaw=0)=>way.turn(points.map(([x,z])=>({x,z})),{...from,yaw},true)
assert.equal(cue([[0,0],[0,20],[15,20]]).key,'left')
assert.equal(cue([[0,0],[0,20],[-15,20]]).key,'right')
assert.equal(cue([[0,0],[0,20],[-15,20]]).lead,20)
assert.equal(cue([[0,0],[0,0],[0,2],[0,5],[.3,6],[.9,6.8],[1.7,7.2],[7,7.3]]).key,'left')
assert.equal(cue([[0,0],[0,14],[-1,20],[0,26],[0,51]]).key,'straight')
assert.equal(cue([[0,0],[0,-25]]).key,'back')
assert.equal(cue([[0,0],[-1,-25]],Math.PI-.08).key,'straight')
assert.equal(cue([[0,0],[0,0]]).key,'end')
for(let j=1;j<=80;j++){
 const angle=j*Math.PI*.083,cs=Math.cos(angle),sn=Math.sin(angle)
 const rotate=([x,z])=>[cs*x+sn*z,cs*z-sn*x]
 for(const sign of [1,-1]){
  const result=cue([[0,0],[0,10],[sign*18,10]].map(rotate),angle)
  assert.equal(result.key,sign===1?'left':'right')
  assert.equal(result.lead,10)
 }
}
console.log('Turn cues and distances agree across both sides of the yaw wrap.')
