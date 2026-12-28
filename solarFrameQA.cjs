// Offline geometry regression. No renderer or wall clock is involved.
const assert=require('node:assert/strict')
const T=require('./src/three.js'),Space=require('./src/space.js')
const sun=require('./src/solar.js')(T,Space)
const V=(...p)=>new T.Vector3(...p)
const rad=Math.PI/180,day=sun.day,year=day*sun.yearDays,eps=1e-9
const near=(x,y,e=eps)=>assert.ok(Math.abs(x-y)<e, x+' != '+y)
const start=sun.toSun.clone(),axis=sun.axis.clone(),winter=sun.ray.clone()
const decl=Math.sin(23.44*rad)
near(sun.day,720)
near(sun.yearDays,365.25)
near(axis.angleTo(sun.north),23.44*rad)
near(Math.atan2(winter.x,winter.z)/rad,-148.6646685765,1e-6)
const noon=winter.clone().setY(0).normalize()
// Seasons divide ecliptic longitude, not elapsed time, into quarters.
for(let i=0;i<=4;i++){
 let lo=0,hi=year
 for(let n=0;n<51;n++){
  const m=(lo+hi)/2
  if(sun.at(m).orbitTime*Math.abs(Space.EARTH.omega)<i*Math.PI/2)lo=m;else hi=m
 }
 sun.at((lo+hi)/2)
 near(sun.ray.y,-decl*Math.cos(i*Math.PI/2))
 near(sun.toSun.dot(start),Math.cos(i*Math.PI/2))
}
near(sun.at(day*13).distance,1-sun.earthE)
near(sun.at(day*13+year/2).distance,1+sun.earthE)
function swept(t){
 const a=sun.at(t-.01).earthAU.clone()
 return a.cross(sun.at(t+.01).earthAU).length()
}
near(swept(day*13)/swept(day*13+year/2),1,1e-6)
for(const e of [sun.earthE,sun.moonE])for(let i=-300;i<=300;i++){
 const m=i*.43623,{E}=sun.kepler(m,e)
 near(Math.sin(E-e*Math.sin(E)-m),0)
}
const event=require('./src/solar.js').event
const solar=event(sun,0,false),eclipse=event(sun,0,true)
assert.ok(solar.total&&eclipse.total)
sun.at(solar.peak*day)
near(sun.visibility(solar.normal),0)
near(sun.visibility(solar.normal.clone().applyAxisAngle(V(0,1,0),1)),1)
near(sun.illumination,0,.00001)
near(sun.moonDistance,sun.lunarA*(1-sun.moonE),1e-6)
sun.at(eclipse.peak*day)
near(sun.lunarVisibility(sun.moon.clone().normalize().negate()),0)
assert.ok(sun.illumination>.9999)
const full=sun.at(day*(solar.peak+14.77))
assert.ok(full.illumination>.99&&!full.canLunar)
const synodic=1/(1/sun.monthDays-1/sun.yearDays)
near(synodic,29.53059,.0002)
let poleMax=0
for(let i=0;i<=300;i++){
 sun.at(day*(solar.peak+i*.1))
 poleMax=Math.max(poleMax,Math.abs(sun.moon.dot(sun.north)/sun.moonDistance))
 assert.ok(V(0,0,1).applyQuaternion(sun.lunarSpin).dot(sun.moon)/sun.moonDistance<-.99)
}
near(poleMax,Math.sin(5.145*rad),.0001)
const direction=t=>sun.at(t).ray.clone()
assert.ok(noon.dot(direction(day/2))<-.91)
assert.ok(noon.dot(direction(day))>.91)
assert.ok(direction(day-.01).angleTo(direction(day+.01))<.0002)
assert.ok(direction(day-.01).angleTo(direction(day+.01))>.00015)
near(sun.at(day*sun.monthDays).moonTime*Math.abs(Space.MOON.omega),2*Math.PI)
const circumpolar=V(0,Math.sin(72*rad),Math.cos(72*rad))
for(let t=0;t<day;t+=6){
 assert.ok(circumpolar.dot(direction(t))<0)
 assert.ok(circumpolar.dot(direction(year/2+t))>0)
}
let worst=0
for(let j=0;j<511;j++){
 const t=j*year/251.36
 const {ray,body,orbitTime}=sun.at(t)
 near(ray.length(),1)
 near(V(0,1,0).applyQuaternion(body).distanceTo(axis),0)
 const earth=Space.planetPos('earth',orbitTime)
 const real=V(-earth.x,0,earth.y).normalize()
 near(real.distanceTo(ray.clone().applyQuaternion(body)),0)
 const old=ray.clone()
 // The subsolar meridian travels west. Local noon is slightly variable.
 const next=direction(t+1)
 const shift=Math.atan2(next.x*old.z-next.z*old.x,old.x*next.x+old.z*next.z)/rad
 assert.ok(shift<0)
 worst=Math.max(worst,Math.abs(shift+360/day))
}
assert.ok(worst<.00024)
console.log('Kepler, phases, eclipses, libration, polar day/night, seasons, inverse frame OK. Peak rate error',worst)
