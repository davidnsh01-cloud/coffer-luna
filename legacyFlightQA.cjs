// A launch serialized by c938f476 before there were independent fuel
// channels. The last tick of this small launcher's first stage matters
// to the timing of the transfer. Never rebuild its stages from prices.
const assert=require('node:assert/strict'),S=require('./src/space.js')
const bp=[['chute',-1,-1,-1],['pod',-1,0,-1],['t_sm',-1,2,-1],['e_orb',-1,4,-1],
 ['sep_2',-1,6,-1],['t_lg',-1,7,-1],['e_main',-1,11,-1]]
const old={
 cfg:{bp},target:'moon',capacity:0,hasChute:true,hasLegs:false,payloadParts:bp.slice(0,2),
 phase:'out',sub:'pad',body:'earth',x:0,y:315000.5,z:0,vx:0,vy:0,vz:0,angle:Math.PI/2,
 q:[0,0,0,1],sasQ:[0,0,0,1],wx:0,wy:0,wz:0,omega:0,gimbal:0,gimbalPitch:0,
 moi:219.65243807649486,comY:7.4074427480916025,leverArm:4.753673664122137,
 halfLen:5.95,dragRef:3.9899999999999998,legsOpen:false,engineOn:true,throttleSet:1,
 debris:[],throttle:0,actualBurn:0,turn:0,pitchIn:0,rollIn:0,cmdPitch:0,cmdYaw:0,cmdRoll:0,
 sas:'off',auto:true,warp:1,chute:0,payloadDry:1.7,
 stages:[
  {id:'s2',dry:4.35,fuel:14,maxFuel:14,thrust:580,isp:299.99999999999994,boosters:0,parts:bp.slice(4)},
  {id:'s1',dry:1.6500000000000001,fuel:4.5,maxFuel:4.5,thrust:150,isp:345.00000000000006,boosters:0,parts:bp.slice(2,4)}
 ],
 stageIdx:0,milestones:{},time:0,age:0,cargo:0,ore:0,progress:0,fuel:18.5,maxFuel:18.5,
 dvLeft:5131.44312013226,massNow:26.2,twrNow:2.145983927388283,qDyn:0,gForce:1,
 vEsc:2484.747120728436,speed:0,height:0,burn:0,heat:0,path:[[0,315000.5]],bank:0,encT:-1,enc:null
}
let s={towns:[{mission:old,lots:[[29,1]],xp:0,minerals:[0,0]}]}
for(let j=0;j<3600;j++){
 const m=s.towns[0].mission
 if(m.phase==='done')break
 if(m.phase==='landed'){
  assert.equal(m.body,'moon')
  S.launchReturn(m)
 }
 S.runFlights(s,j%2?.97:.31)
 if(j%127===10)s=JSON.parse(JSON.stringify(s))
}
const {mission:m,xp}=s.towns[0]
assert.equal(m.phase,'done',m.reason)
assert.ok(m.milestones.landed&&m.chute===3&&m.impactSpeed<8)
assert.equal(xp,35)
assert.deepEqual(m.cfg.bp,bp)
console.log('Legacy launch returned',m.time,m.impactSpeed)
