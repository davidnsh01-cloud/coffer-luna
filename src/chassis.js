// Two axle bicycle dynamics. Forward is local +Z, left is local +X.
// A district is stored in plot coordinates. Use the same conversion for
// the rendered scene, SI forces, survey areas, and the pedestrian.
// One unit in Three's street scene remains 7.5 physical metres.
const StreetUnits=(()=>{
 const scale=1.5,metres=7.5*scale
 const local=length=>length/metres
 const speed=v=>Math.round(Math.abs(v)*metres*3.6)
 const gears=['D1','D2','D3','D4','D5']
 const gear=(v,frame)=>v<local(-.04)?'R':v>local(.04)?gears[frame.range||0]:'P'
 // Roadster mesh is authored in body space. Keep the axles, cabin,
 // headlamps and collision hull in the same coordinate system.
 // Length stays constant. The tyre shoulders and arches (not the
 // nominal width of the centre box) define the widest rigid surface.
 const body=.775,cross=local(1.805)/.2368
 const radius=.040*cross
 const eye=1.60,signal=local(3.32)/.4295
 // A vertical drawing unit is independent of the horizontal site fit.
 // These pitches follow the storey spacing of each authored facade.
 const pitch=Object.freeze({1:5.20,2:7.55,4:6.75,5:5.65,7:7.55,8:9.25,9:6.88,11:5.80,13:7.75,16:6.98})
 const levels=(type,size,ratio)=>pitch[type]&&size>0?local(pitch[type]):size*ratio
 // A lower roof is shared by the side glass, the panels and driver's eye.
 const cabin=y=>y-.181*Math.max(0,y-.111)
 const car=Object.freeze({body,cross,radius,cabin,w:.2368*cross,l:.466*body,axle:.147*body,track:.097*cross})
 return Object.freeze({scale,metres,local,speed,gear,car,eye,signal,levels})
})()
const DrivePhysics=(()=>{
 const {car,metres:meters}=StreetUnits,base=2*car.axle*meters,front=base*.46,rear=base-front,g=9.81
 // Polar moment per unit mass scales with the square of the wheelbase.
 const yawInertia=1.42*(StreetUnits.scale*car.body)**2
 const max=(x,a,b)=>Math.max(a,Math.min(b,x))
 const grip={
  road:{name:'Асфальт',mu:1.03,drag:.111,bog:0},
  curb:{name:'Тротуар',mu:.88,drag:.22,bog:.012},
  dirt:{name:'Грунт',mu:.71,drag:.36,bog:.049},
  grass:{name:'Трава',mu:.59,drag:.65,bog:.102},
  forest:{name:'Лес',mu:.56,drag:.91,bog:.147},
  sand:{name:'Песок',mu:.47,drag:1.04,bog:.19},
  snow:{name:'Снег',mu:.35,drag:.43,bog:.08}
 }
 const wheels=[1,-1].flatMap(z=>[1,-1].map(x=>[car.track*x,car.axle*z]))
 function sample(d,c,frame){
  const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw),t=frame.tyres
  let drag=0,bog=0,rough=0
  for(let i=0;i<4;i++){
   const [a,b]=wheels[i],q=t[i]
   q.x=c.x+a*cs+b*sn;q.z=c.z-a*sn+b*cs
   d.contact(q.x,q.z,q)
   const m=grip[q.kind]
   q.mu=m.mu
   drag+=m.drag;bog+=m.bog;rough+=1-m.mu
  }
  // The wheel heights include the district's curved base. Keep it in
  // the body's orientation, but a level road on the planet must not
  // accelerate or bank the car towards the edge of a map cell.
  frame.levelPitch=d.radius?-Math.atan2(c.x*sn+c.z*cs,d.radius):0
  frame.levelRoll=d.radius?-Math.atan2(c.x*cs-c.z*sn,d.radius):0
  frame.frontMu=(t[0].mu+t[1].mu)*.5
  frame.rearMu=(t[2].mu+t[3].mu)*.5
  frame.rollDrag=drag*.25;frame.bog=bog*.25;frame.rough=max(rough*.25,0,1)
  frame.height=(t[0].y+t[1].y+t[2].y+t[3].y)*.25+.0006
  frame.grade=Math.atan2(t[0].y+t[1].y-t[2].y-t[3].y,4*car.axle)
  frame.bank=Math.atan2(t[0].y+t[2].y-t[1].y-t[3].y,4*car.track)
  frame.surface=t[0].kind===t[1].kind?t[0].kind:t[2].kind===t[3].kind?t[2].kind:t[0].kind
  frame.label=grip[frame.surface].name
 }
 function create(d,c){
  const frame={tyres:wheels.map(()=>({})),pitchV:0,rollV:0,heaveV:0,lat:0,omega:0,ax:0,ay:0,shock:0,
   lock:0,skid:0,hit:'',impact:0,brake:false,reverseDelay:0,distance:0,terrainHits:0}
  sample(d,c,frame)
  frame.y=frame.height;frame.pitch=frame.grade;frame.roll=frame.bank
  return frame
 }
 function spring(obj,k,v,dest,freq,damp,h){
  // Implicit damped spring. Stable over low browser frame rates.
  const speed=(obj[v]+h*freq*freq*(dest-obj[k]))/(1+h*(2*damp*freq+h*freq*freq))
  obj[v]=speed;obj[k]+=h*speed
 }
 function suspension(f,h){
  const pitch=max(f.grade+f.ax*.004,-.67,.67),roll=max(f.bank+f.ay*.0058,-.66,.66)
  spring(f,'pitch','pitchV',pitch,16,.74,h)
  spring(f,'roll','rollV',roll,17,.69,h)
  if(f.y-f.height>.025&&f.heaveV>-.47){
   f.heaveV-=g/meters*h;f.y+=f.heaveV*h
  }else spring(f,'y','heaveV',f.height,26,.64,h)
  if(f.y<f.height-.012){
   f.y=f.height-.012;f.heaveV=Math.max(0,-.22*f.heaveV)
  }
  f.shock*=Math.exp(-h*6.4)
  f.lock=Math.max(0,f.lock-h)
 }
 // The road speed sets the range. Separate up/down thresholds stop a
 // small crest or a momentary lift from hunting between two gears.
 const up=[8.6,15.6,23.3,31.6],ratio=[516,297,202,151,123]
 function powertrain(f,h,v,input){
  const speed=Math.abs(v)
  let n=f.range||0
  f.shifting=Math.max(0,(f.shifting||0)-h)
  if(v<0)n=0
  else if(!f.shifting){
   if(speed>up[n])n++
   else if(n&&speed<up[n-1]*.77)n--
  }
  if(n!==(f.range||0))f.shifting=.245
  f.range=n
  const opening=Math.abs(input)*(f.shifting>0?.24:1)
  f.load=(f.load||0)+(opening-(f.load||0))*(1-Math.exp(-h*11))
  const revs=max(Math.max(832+644*f.load,speed*ratio[n]+246*f.load),810,5650)
  f.rpm=(f.rpm||832)+(revs-(f.rpm||832))*(1-Math.exp(-h*13))
 }
 function step(s,h,throttle,turn,brake,hand){
  const d=s.district,c=s.car,f=s.chassis
  let v=s.speed*meters,vy=f.lat,w=f.omega
  const speed=Math.abs(v),steerLimit=.625/(1+.0026*v*v+.018*speed)
  const target=turn*steerLimit
  s.steer+=max((target-s.steer)*(1-Math.exp(-h*(turn?9.2:12))),-h*2.9,h*2.9)
  if(Math.abs(s.steer)<.00001)s.steer=0
  const delta=s.steer,sn=Math.sin(delta),cs=Math.cos(delta)
  // Each axle can use only the traction left after braking. The rear
  // handbrake lowers side grip and permits a short, controllable slide.
  // Direction changes go through a short, observable stop. Releasing
  // the arrow clears the intent, so braking cannot queue a later launch.
  const opposing=throttle*v<0
  if(opposing)f.reverseDelay=.185
  else f.reverseDelay=throttle?Math.max(0,f.reverseDelay-h):0
  const holding=!!(throttle&&f.reverseDelay>0&&!opposing)
  f.brake=!!(brake||hand||opposing||holding)
  const frontLoad=max(.54-.011*f.ax,.42,.67)
  const frontMax=g*frontLoad*f.frontMu*(brake?.59:opposing?.81:1)
  const rearMax=g*(1-frontLoad)*f.rearMu*(hand?.21:brake?.57:1)
  const frontSpeed=vy+front*w
  const sa=Math.atan2(cs*frontSpeed-sn*v,Math.max(.85,Math.abs(cs*v+sn*frontSpeed)))
  const sb=Math.atan2(vy-rear*w,Math.max(.85,speed))
  const fy1=-frontMax*Math.tanh(sa*53/frontMax)
  const fy2=-rearMax*Math.tanh(sb*62/rearMax)
  const traction=(f.frontMu+f.rearMu)*.5
  // Partial damage limits performance but always leaves a way home.
  const damage=max((s.damage||0)/100,0,1)
  // Preserve the short-throw city response. Taller ratios progressively
  // reduce drivetrain drag above 50 km/h, where the old car ran out of push.
  const highway=max((speed-14)/10,0,1)
  const resistance=f.rollDrag+(.0047-.00354*highway)*v*v+f.bog*(speed+.096*v*v)
  const power=throttle>0?6.39/(1+(.053-.016*highway)*speed)*(1-.44*damage):3.36
  const input=brake||opposing||holding?0:throttle
  powertrain(f,h,v,input)
  let thrust=input*Math.min(power,traction*g*.87)
  const decel=brake||opposing||holding?g*traction*.99:hand?4.55*traction:0
  const gripLoss=sn*fy1-vy*w
  thrust-=g*Math.sin(max(f.grade-f.levelPitch,-.61,.61))
  let next=v+(thrust-gripLoss)*h
  next=Math.sign(next)*Math.max(0,Math.abs(next)-(resistance+decel)*h)
  if((brake||!input||hand)&&speed<.12&&Math.abs(thrust)<1.42)next=0
  if(holding||opposing&&(v*next<=0||Math.abs(next)<.045)||brake&&speed<.045)next=0
  if(f.lock>0&&Math.sign(input)===f.into)next=0
  // Allow coasting down to the damaged limit after a state update.
  const limit=39-23*damage
  next=max(next,-6.3,Math.max(limit,v-4.8*h))
  const lateral=fy1*cs+fy2
  const dynamic=max((speed-1.3)/2.65,0,1)
  const lowRate=next*Math.tan(delta)/base
  let omega=w+h*(fy1*cs*front-fy2*rear)/yawInertia
  omega=lowRate+(omega-lowRate)*dynamic
  omega=max(omega,-2.28,2.28)
  const lowSide=rear*lowRate
  let side=vy+h*(lateral-omega*next-g*Math.sin(max(f.bank-f.levelRoll,-.6,.6))*.36)
  side=lowSide+(side-lowSide)*dynamic
  side=max(side,-speed*.67,speed*.67)
  if(Math.abs(next)<.03){side=0;omega=0}
  f.ax+=(max((next-v)/h,-11,8)-f.ax)*(1-Math.exp(-h*13))
  f.ay+=(max(lateral,-11,11)-f.ay)*(1-Math.exp(-h*13))
  const fwd=next*h/meters,across=side*h/meters,angle=c.yaw+omega*h*.5
  const dx=Math.sin(angle)*fwd+Math.cos(angle)*across,dz=Math.cos(angle)*fwd-Math.sin(angle)*across
  const x=c.x+dx,z=c.z+dz,yaw=c.yaw+omega*h
  const oldY=f.height,oldKind=f.surface
  let hit=''
  if(Math.abs(fwd)+Math.abs(across)>1e-9){
   hit=d.barrier(x,z,yaw,c)
   if(!hit){
    const candidate={x,z,yaw}
    sample(d,candidate,f)
    if(Math.abs(f.height-oldY)>.066||Math.abs(f.grade)>.715||Math.abs(f.bank)>.78){
     hit='slope';sample(d,c,f)
    }
   }
   if(hit){
    f.collisionSpeed=Math.hypot(next,side)
    f.into=Math.sign(next);f.lock=.117
    f.impact=f.collisionSpeed
    const contact=d.barrier.contact
    f.strike=null
    if(contact&&!contact.person){
     const impact=typeof module==='undefined'?CarImpact:require('./impact.js')
     f.strike=impact.event(contact,car,meters,yaw,next,side,omega)
    }
    if(f.strike){
     const kick=Math.min(1,Math.abs(f.strike.km)/72)
     f.pitchV-=1.43*kick*contact.nz
     f.rollV+=kick*(contact.nx*1.5+contact.x*.56)
    }
    f.shock=Math.min(1,speed*.096)
    f.ax=-Math.sign(next)*Math.min(8,speed*1.6)
    next=side=omega=0
   }else{
    Object.assign(c,{x,z,yaw});s.advance+=fwd
    const ds=Math.hypot(fwd,across)
    s.mileage+=ds;f.distance+=ds*meters
    if(oldKind!==f.surface)f.terrainHits++
   }
  }
  f.hit=hit
  f.skid=max((Math.max(Math.abs(sa),Math.abs(sb))-.13)*3,0,1)*max((speed-2)/4,0,1)
  f.lat=side;f.omega=omega;s.speed=next/meters
  suspension(f,h)
 }
 function pause(s){
  if(s.chassis)Object.assign(s.chassis,{lat:0,omega:0,ax:0,ay:0,brake:false,skid:0,lock:0,reverseDelay:0,range:0,load:0,shifting:0,rpm:832})
 }
 return {step,create,suspension,pause,meters,wheels,grip,car}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=DrivePhysics
