// Positions use one inertial ecliptic frame. One unit in the light and
// occultation calculations is the mean radius of Earth. Display units are
// converted separately for the existing compressed game map.
function makeSolarFrame(T,space){
 const tau=2*Math.PI,rad=Math.PI/180,day=720,yearDays=365.25,monthDays=27.32166
 const obliquity=23.44*rad,spinRate=tau*(1+1/yearDays)/day
 const earthE=.01671,moonE=.0549,inclination=5.145*rad
 const earthKm=6371,AU=149597870.7/earthKm,sunRadius=695700/earthKm
 const lunarA=384400/earthKm,moonRadius=1737.4/earthKm
 const vec=(...a)=>new T.Vector3(...a)
 const north=vec(0,Math.sign(space.EARTH.omega),0)
 const start=space.planetPos('earth',0),toSun=vec(-start.x,0,start.y).normalize()
 const axis=north.clone().multiplyScalar(Math.cos(obliquity)).addScaledVector(toSun,-Math.sin(obliquity)).normalize()
 const noon=-148.6646685765*rad
 const meridian=toSun.clone().projectOnPlane(axis).normalize()
 const z=meridian.clone().applyAxisAngle(axis,-noon)
 const x=vec().crossVectors(axis,z).normalize()
 const initial=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,axis,z))
 const body=new T.Quaternion(),inverse=new T.Quaternion(),ray=vec()
 // Elliptical anomaly. Iterate on a wrapped argument and restore completed
 // turns so orientation remains continuous across the cut at +/-pi.
 function kepler(mean,e){
  const M=mean-Math.round(mean/tau)*tau
  let E=M
  for(let i=0;i<6;i++){
   const step=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E))
   E-=step
   if(Math.abs(step)<2e-14)break
  }
  return {E,nu:Math.atan2(Math.sqrt(1-e*e)*Math.sin(E),Math.cos(E)-e)+(mean-M),r:1-e*Math.cos(E)}
 }
 // Epoch at northern winter solstice, perihelion 13 solar days later.
 const annual=tau/yearDays,monthly=tau/monthDays
 const origin=kepler(-13*annual,earthE).nu
 const peri=toSun.clone().negate().applyAxisAngle(north,-origin)
 const earth=vec(),earthAU=vec(),star=vec(),moon=vec(),satellite=vec()
 const node=vec(),pole=vec(),lunarPeri=vec(),lunarSpin=new T.Quaternion()
 const starBody=vec(),moonBody=vec(),sunAtMoon=vec()
 const basis=new T.Matrix4(),u=vec(),v=vec()
 // The fictional epoch places a new moon at an ascending node near
 // perigee. Every subsequent conjunction is determined by the two orbits.
 const alignDay=9.5,apsidal=tau/(8.85*yearDays),regression=tau/(18.6*yearDays)
 const node0=peri.clone().negate().applyAxisAngle(north,kepler((alignDay-13)*annual,earthE).nu)
 const f={alignment:{value:0},day,yearDays,monthDays,axis,north,body,ray,toSun,spinRate,earthE,moonE,inclination,earthKm,AU,sunRadius,lunarA,moonRadius,
  earth,earthAU,peri,star,starBody,moon,moonBody,sunAtMoon,satellite,node,pole,lunarPeri,lunarSpin,at,visibility,lunarVisibility,cover,kepler,alignDay,
  seconds:NaN,orbitTime:0,meanTime:0,moonTime:0}
 function at(seconds){
  if(seconds===f.seconds)return f
  if(!Number.isFinite(seconds))throw Error('Invalid orbital time')
  const d=seconds/day,age=d-alignDay
  const orbit=kepler(annual*(d-13),earthE)
  earthAU.copy(peri).applyAxisAngle(north,orbit.nu%tau).multiplyScalar(orbit.r)
  earth.copy(earthAU).multiplyScalar(AU)
  toSun.copy(earth).normalize().negate();star.copy(earth).negate()
  f.seconds=seconds;f.distance=orbit.r
  f.meanTime=annual*d/Math.abs(space.EARTH.omega)
  f.orbitTime=(orbit.nu-origin)/Math.abs(space.EARTH.omega)
  f.moonTime=monthly*d/Math.abs(space.MOON.omega)
  body.setFromAxisAngle(axis,(spinRate*seconds)%tau).multiply(initial)
  inverse.copy(body).invert()
  ray.copy(toSun).applyQuaternion(inverse).normalize()
  starBody.copy(star).applyQuaternion(inverse)
  // The nodes regress while the line of apsides advances.
  const M=(monthly-apsidal)*age,orbitL=kepler(M,moonE)
  node.copy(node0).applyAxisAngle(north,(-age*regression)%tau)
  pole.copy(north).applyAxisAngle(node,inclination)
  lunarPeri.copy(node).applyAxisAngle(pole,((apsidal+regression)*age)%tau)
  satellite.copy(lunarPeri).applyAxisAngle(pole,orbitL.nu%tau).multiplyScalar(orbitL.r)
  moon.copy(satellite).multiplyScalar(lunarA)
  moonBody.copy(moon).applyQuaternion(inverse)
  sunAtMoon.copy(star).sub(moon).normalize()
  // Tidal locking uses the mean angle. Its difference from true anomaly
  // yields optical libration instead of arbitrary spin towards the camera.
  v.copy(lunarPeri).negate().applyAxisAngle(pole,M%tau)
  u.crossVectors(pole,v).normalize()
  lunarSpin.setFromRotationMatrix(basis.makeBasis(u,pole,v))
  f.moonDistance=lunarA*orbitL.r
  f.illumination=Math.max(0,Math.min(1,.5-.5*sunAtMoon.dot(moon)/f.moonDistance))
  f.elongation=u.copy(moon).normalize().dot(toSun)
  f.waxing=u.crossVectors(toSun,moon).dot(north)>0
  const along=toSun.dot(moon)
  f.offset=v.copy(moon).addScaledVector(toSun,-along).length()
  f.canSolar=along>0&&f.offset<1.63
  f.canLunar=along<0&&f.offset<1.64
  f.alignment.value=Number(f.canSolar)
  return f
 }
 // Overlap of two apparent circular discs. Radii and separation use
 // small-angle tangents. The shader below uses the same construction.
 function cover(a,b,d){
  if(d>=a+b)return 0
  if(d<=Math.abs(a-b))return Math.min(1,b*b/(a*a))
  const h=(d*d+a*a-b*b)/(2*d),c=Math.sqrt(Math.max(0,a*a-h*h))
  return (a*a*Math.atan2(c,h)+b*b*Math.atan2(c,d-h)-d*c)/(Math.PI*a*a)
 }
 function visible(starVector,occluder,r){
  const sd=starVector.length(),od=occluder.length()
  const gap=starVector.multiplyScalar(1/sd).distanceTo(occluder.multiplyScalar(1/od))
  return 1-cover(sunRadius/sd,r/od,gap)
 }
 function visibility(normal){
  return f.canSolar?visible(u.copy(starBody).sub(normal),v.copy(moonBody).sub(normal),moonRadius):1
 }
 function lunarVisibility(normal){
  if(!f.canLunar)return 1
  v.copy(moon).negate().addScaledVector(normal,-moonRadius)
  return visible(u.copy(star).add(v),v,1)
 }
 return at(0)
}
if(typeof module!=='undefined'&&module.exports)module.exports=makeSolarFrame

const discGLSL=`
float discVisibility(vec3 star,vec3 occ,float radius){
 float da=length(star),db=length(occ);
 float d=length(star/da-occ/db)*1000.;
 float a=109197.928/da,b=radius*1000./db;
 if(d>=a+b)return 1.;
 if(d<=abs(a-b))return max(0.,1.-b*b/(a*a));
 float x=(d*d+a*a-b*b)/max(.000001,2.*d);
 float y=sqrt(max(0.,a*a-x*x));
 float area=a*a*atan(y,x)+b*b*atan(y,d-x)-d*y;
 return clamp(1.-area/(3.14159265*a*a),0.,1.);
}
`
const earthShadowGLSL=discGLSL+`
uniform vec3 starPosition,moonPosition;
uniform float canSolar;
float directFraction(vec3 at){
 if(canSolar<.5)return 1.;
 return discVisibility(starPosition-at,moonPosition-at,.27270444);
}
`
// Linear radiance before the renderer's sRGB transform. mu is the
// sine of the Sun's elevation above the local tangent plane.
// The minimum altitude which still sees the Sun is R*(sec(depression)-1).
// Approximate the remaining column with a thin exponential atmosphere.
const surfaceLightGLSL=`
float dayColumn(float mu, float ratio) {
 float below=min(0.,mu);
 float h=inversesqrt(max(.001,1.-below*below))-1.;
 return exp(-h*ratio);
}
vec3 incidentLight(float mu) {
 float direct=max(mu,0.);
 // A longer slant path extinguishes the direct beam at low elevations.
 float air=1./sqrt(direct*direct+.0025);
 vec3 beam=direct*exp(vec3(-.043,-.072,-.112)*(air-1.));
 // Short wavelengths dominate the ambient sky. Two scattering heights
 // retain soft twilight on the night side without painting a contour.
 float blueSky=.047*dayColumn(mu,770.)+.008*dayColumn(mu,163.)
               +.108*direct/(direct+.22);
 return vec3(.003,.006,.015)+beam*1.16+vec3(.44,.68,1.)*blueSky;
}
`

function bindSolarLight(sh,f){
 sh.uniforms.starPosition={value:f.starBody}
 sh.uniforms.moonPosition={value:f.moonBody}
 sh.uniforms.canSolar=f.alignment
}
function lightMoon(mesh,f,view){
 const u=mesh.material.uniforms
 u.sunward.value.copy(f.sunAtMoon).applyQuaternion(view)
 u.earth.value.copy(f.moon).negate().applyQuaternion(view)
 u.solar.value.copy(f.star).sub(f.moon).applyQuaternion(view)
 u.shadow.value=Number(f.canLunar)
}

// Search conjunctions instead of running eclipses on a fixed timer. The
// Earth-fixed observer is chosen on the centre line of totality at maximum.
function nextOccultation(f,from,lunar){
 const start=from/f.day
 let best
 for(let i=0;i<9000;i++){
  const day=start+i/6
  f.at(day*f.day)
  if((lunar?1:-1)*f.elongation>=0||f.offset>1.86)continue
  let lo=day-.12,hi=day+.12
  for(let j=0;j<32;j++){
   const a=lo+(hi-lo)/3,b=hi-(hi-lo)/3
   if(f.at(a*f.day).offset<f.at(b*f.day).offset)hi=b;else lo=a
  }
  const peak=(lo+hi)*.5
  f.at(peak*f.day)
  if(peak<start||f.offset>1.3)continue
  let normal=null,total=false
  if(lunar){
   total=f.offset+f.moonRadius<1-(f.sunRadius-1)*f.moonDistance/f.earth.length()
  }else{
   const dir=f.star.clone().sub(f.moon).normalize()
   const point=f.moon.clone().addScaledVector(dir,-dir.dot(f.moon))
   if(point.lengthSq()>1)continue
   point.addScaledVector(dir,Math.sqrt(1-point.lengthSq()))
   normal=point.applyQuaternion(f.body.clone().invert()).normalize()
   total=f.visibility(normal)<1e-5
  }
  const event={peak,normal,total,offset:f.offset}
  if(total)return event
  if(!best||event.offset<best.offset)best=event
  i+=48
 }
 return best
}
if(typeof module!=='undefined'&&module.exports)module.exports.event=nextOccultation
