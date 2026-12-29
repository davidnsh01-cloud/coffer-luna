// Listening preferences live on this device, separate from city saves.
const StreetMix=(()=>{
 const defaults={car:85,feet:82,outside:80},values={...defaults},key='cw-street-levels'
 const nodes={}
 function change(k,n,save=true){
  if(!Object.hasOwn(values,k)||!Number.isFinite(n))return
  values[k]=Math.max(0,Math.min(100,Math.round(n)))
  if(nodes[k])nodes[k].gain.setTargetAtTime(values[k]/100,nodes[k].context.currentTime,.026)
  if(save)try{localStorage.setItem(key,JSON.stringify(values))}catch{}
 }
 try{for(const [k,v] of Object.entries(JSON.parse(localStorage.getItem(key)||'{}')))change(k,v,false)}catch{}
 function connect(ctx,out){
  for(const k of Object.keys(values)){
   const node=ctx.createGain();node.gain.value=values[k]/100;node.connect(out);nodes[k]=node
  }
  return nodes
 }
 return {connect,change,read:k=>values[k],reset:()=>{for(const k in defaults)change(k,defaults[k])}}
})()
// One listener, independent of the size of the simulated population.
// The recording bank is in the standalone file, and is decoded only
// after the first user gesture. One nearby passing car gets a voice.
function streetFoley(ctx,master){
 const bank=/*FOLEY*/,samples={},channels=new Map(),clip=(x,l=0,h=1)=>Math.max(l,Math.min(h,x))
 const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 const n=noise.getChannelData(0)
 for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1
 let progress=0,lastTime=-2,lastStep=-1,stepNo=0,nextWalk=0,jumped=false,previous=null
 let traffic=null,passRange=0,passTime=0,nextGrit=0,roomCue=0,nextBee=0
 const events={step:0,land:0}
 const state={events,channels,samples}
 const buses=StreetMix.connect(ctx,master)
 const outside=new Set(['grove','dusk','drizzle','wind','shore','pass','haul','wheels','room'])
 // The roadSounds sprite has 100 ms of wrapped audio at each end of a
 // region. Keep one shared buffer and loop inside it, even at 48 kHz.
 const bands={
  cruise:[.1,1.52],rev:[1.82,1.6],pave:[3.62,2.88],leaf:[6.7,2.58],sand:[9.48,2.39],
  grit:[12.07,2.64],snow:[14.91,2.25],scuff:[17.36,2.33],dusk:[19.89,5.41]
 }
 const contacts=[
  // recording, level, playback rate, in-cabin cutoff
  ['pave',.114,1,1710],['leaf',.182,1.04,2360],['sand',.144,.92,1790],
  ['grit',.189,1.13,2630],['snow',.151,.76,1870]
 ]
 const patch=kind=>kind==='sand'?2:kind==='snow'?4:kind==='dirt'?3:kind==='forest'||kind==='grass'?1:0
 const counts=new Uint8Array(contacts.length),sides=new Int8Array(contacts.length)
 state.tyres=counts
 const choice=[0,1]
 // A non-looping slice, tapered at both ends, for shoes, body contact
 // and short moving debris. Keep all of these under their own bus.
 function texture(name,volume,pitch,time,side,out,delay=0,offset=Math.random()){
  const source=samples.roadSounds
  if(!source||!volume)return
  const [begin,length]=bands[name],at=ctx.currentTime+delay
  const node=ctx.createBufferSource(),g=ctx.createGain()
  node.buffer=source;node.playbackRate.value=pitch
  g.gain.setValueAtTime(0,at)
  g.gain.linearRampToValueAtTime(volume,at+Math.min(.028,time*.22))
  g.gain.exponentialRampToValueAtTime(.00001,at+time)
  node.connect(g);bind(g,pan(side),out)
  node.start(at,begin+offset*Math.max(0,length-time*pitch))
  node.stop(at+time+.002)
 }
 // Short, filtered early reflection. One shared send regardless of speed,
 // lane count or population. No feedback tail after leaving a tunnel.
 const echo=ctx.createDelay(.12),wall=ctx.createBiquadFilter(),wetSend=ctx.createGain()
 echo.delayTime.value=.066;wall.type='lowpass';wall.frequency.value=1860
 wetSend.gain.value=0
 for(const bus of [buses.feet,buses.car])bus.connect(echo)
 echo.connect(wall);wall.connect(wetSend);wetSend.connect(master)
 const decoded=Promise.all(Object.keys(bank).map(key=>{
  const s=atob(bank[key]),data=new Uint8Array(s.length)
  for(let i=0;i<s.length;i++)data[i]=s.charCodeAt(i)
  return ctx.decodeAudioData(data.buffer).then(b=>{samples[key]=b}).catch(()=>{})
 }))
 function bind(gain,p,out=master){
  if(p){gain.connect(p);p.connect(out)}else gain.connect(out)
 }
 function pan(where){
  if(!ctx.createStereoPanner)return null
  const p=ctx.createStereoPanner();p.pan.value=clip(where,-1,1);return p
 }
 // Per-parameter tolerance keeps the native automation queues short.
 function set(param,val,lag=.073){
  if(param&&Math.abs((param._aim??-5000)-val)>.0001){
   param._aim=val;param.setTargetAtTime(val,ctx.currentTime,lag)
  }
 }
 function bed(key,source,vol,rate=1,frequency=16000,where=0,type='lowpass',lag=.141){
  let ch=channels.get(key)
  if(!ch){
   const range=typeof source==='string'?bands[source]:null
   if(range)source=samples.roadSounds
   if(vol<=0||!source)return
   const g=ctx.createGain(),eq=ctx.createBiquadFilter(),p=pan(where),node=ctx.createBufferSource()
   eq.type=type;eq.frequency.value=frequency;eq.Q.value=.666
   g.gain.value=0;node.buffer=source;node.loop=true;node.playbackRate.value=rate
   node.connect(eq);eq.connect(g);bind(g,p,outside.has(key)?buses.outside:buses.car)
   if(range){
    node.loopStart=range[0];node.loopEnd=range[0]+range[1]
    node.start(0,range[0]+Math.random()*range[1])
   }else node.start(0,Math.random()*source.duration)
   ch={g,p,eq,node};channels.set(key,ch)
  }
  set(ch.g.gain,vol,lag);set(ch.eq.frequency,frequency);set(ch.node.playbackRate,rate,Math.min(.089,lag))
  set(ch.p?.pan,clip(where,-.96,.96))
  ch.time=progress;ch.vol=vol
  if(vol>0)ch.quiet=null
 }
 function sweep(){
  for(const [key,ch] of channels){
   if(ch.time!==progress){set(ch.g.gain,0,.105);ch.vol=0}
   if(ch.vol>.0001)continue
   ch.quiet??=ctx.currentTime
   if(ctx.currentTime-ch.quiet<1.3)continue
   ch.node.stop();ch.node.disconnect();ch.eq.disconnect();ch.g.disconnect();ch.p?.disconnect()
   channels.delete(key)
  }
 }
 function burst(hz,vol,length,delay=0,x=0,mode='bandpass',q=.81,out=master){
  const t=ctx.currentTime+delay,b=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
  b.buffer=noise;f.type=mode;f.frequency.value=hz;f.Q.value=q
  g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.014,length*.13))
  g.gain.exponentialRampToValueAtTime(.00001,t+length)
  b.connect(f);f.connect(g);bind(g,pan(x),out);b.start(t,Math.random()*.55);b.stop(t+length+.002)
 }
 function tap(hz,end,vol,length,delay=0,x=0,kind='sine',out=master){
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain()
  o.type=kind;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+length)
  g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(vol,t+.004)
  g.gain.exponentialRampToValueAtTime(.00001,t+length)
  o.connect(g);bind(g,pan(x),out);o.start(t);o.stop(t+length+.001)
 }
 function one(name,vol,delay=0,rate=1,out=master){
  if(!samples[name])return
  const b=ctx.createBufferSource(),g=ctx.createGain()
  b.buffer=samples[name];g.gain.value=vol;b.playbackRate.value=rate;b.connect(g);g.connect(out)
  b.start(ctx.currentTime+delay)
 }
 // Sprite offsets in seconds. The six pairs are cut from distinct takes.
 const doorCuts={open:[6.318,.681],shut:[7.099,.579],tap:[7.778,.816],crash:[8.694,1.446]}
 function cut(start,length,gain,rate,x,out,delay=0){
  if(!samples.streets)return false
  const b=ctx.createBufferSource(),g=ctx.createGain(),time=ctx.currentTime+delay
  b.buffer=samples.streets;b.playbackRate.value=rate
  g.gain.value=gain;b.connect(g);bind(g,pan(x),out)
  b.start(time,start,length);return true
 }
 function autoCut(k,gain,x,rate=1){
  const [t,len]=doorCuts[k]
  return cut(t,len,gain,rate,x,buses.car)
 }
 function play(k,impact){
  // Local +X is the left wing. Use the same strike as the body panels.
  const side=-(impact?.x||0)*.00076
  const strength=clip(Math.abs(impact?.km||0)/105,0,1)
  switch(k){
   case 'horn':{
    const t=ctx.currentTime
    // Offset the two diaphragms slightly. Keep the sound on the car bus.
    for(const hz of [405,512]){
     const start=t+(hz===405?0:.016),o=ctx.createOscillator(),g=ctx.createGain(),filter=ctx.createBiquadFilter()
     o.type='sawtooth';o.frequency.setValueAtTime(hz*.948,start)
     o.frequency.linearRampToValueAtTime(hz,start+.028);o.frequency.linearRampToValueAtTime(hz*.99,start+.22)
     filter.type='lowpass';filter.frequency.value=1930
     g.gain.setValueAtTime(.00001,start);g.gain.linearRampToValueAtTime(.083,start+.016)
     g.gain.linearRampToValueAtTime(.069,start+.164);g.gain.exponentialRampToValueAtTime(.00001,start+.252)
     o.connect(filter);filter.connect(g);g.connect(buses.car);o.start(start);o.stop(start+.26)
    }
    burst(1220,.032,.067,0,0,'bandpass',.94,buses.car)
    break
   }
   case 'starter':one('ignition',.32,.078,1,buses.car);break
   case 'cab':
    if(!autoCut('open',.49,-.47,1.04))burst(600,.14,.105,0,-.46,'bandpass',.81,buses.car)
    break
   case 'latch':
    autoCut('shut',.61,-.44,.98)
    tap(106,43,.073,.202,.095,-.28,'sine',buses.car)
    break
   case 'parking':tap(935,890,.046,.082,0,0,'sine',buses.car);break
   case 'scrape':{
    const force=clip(.31+strength*5)
    texture('scuff',force*.36,.89+.25*strength,.34+strength*.9,side,buses.car)
    burst(1360,.048*force,.242,.035,side,'bandpass',2.9,buses.car)
    tap(1002,584,.008*force,.276,.018,side,'triangle',buses.car)
    break
   }
   case 'wreck':{
    const weight=.47+.49*strength,rate=1.09-.199*strength
    autoCut('crash',weight*.722,side,rate)
    tap(91,30,weight*.175,.463,0,side*.57,'sine',buses.car)
    // Let loose trim rattle after the panel, then scatter glass from
    // the contact side towards the centre as the crash gets harder.
    texture('scuff',.22*strength,.692,.622,side,buses.car,.032)
    cut(8.055,.463,.179*strength,.744,-side*.41,buses.car,.292)
    if(strength>.665)for(let j=0;j<3;j++){
     const p=side*(1-j*.33)+.219*(Math.random()-.5)
     texture('grit',.13*strength,1.88+.17*j,.275,p,buses.car,.22+j*.147)
     tap(3080+919*j,2772+718*j,.007*strength,.106,.213+j*.109,p,'sine',buses.car)
    }
    break
   }
   case 'service':autoCut('open',.27,-.2,1.41);one('ignition',.22,.47,1,buses.car);break
   case 'glass':
    burst(768,.056,.479,0,-.56,'bandpass',.81,buses.car)
    tap(272,381,.012,.624,0,-.62,'triangle',buses.car)
    burst(431,.089,.088,.552,-.56,'bandpass',.81,buses.car)
    break
   case 'door':tap(348,102,.072,.166);burst(2447,.089,.097,.028,.31);burst(469,.084,.23,.107);tap(738,481,.006,.26,.109,-.34);break
   case 'sit':burst(1368,.047,.31);tap(187,75,.023,.202,.083);break
   case 'switch':burst(3641,.097,.046);tap(670,192,.036,.053,.029);break
   case 'paper':burst(3900,.043,.259);burst(2571,.044,.267,.117,-.2);break
   case 'cup':tap(1620,1600,.018,.192);tap(3407,3288,.009,.176,.007);burst(892,.034,.314,.226);break
   case 'lift':tap(1022,1017,.026,.484);burst(489,.033,.671,.094);break
   case 'stepJob':burst(605,.123,.124);tap(366,287,.038,.078,.014);break
   case 'crate':burst(598,.118,.381);tap(125,62,.081,.235,.034);burst(2214,.069,.112,.128);break
   case 'till':burst(1824,.061,.112);tap(925,919,.031,.16,.018);tap(2577,2511,.013,.31,.022);tap(109,74,.053,.153,.133);break
   case 'radio':burst(1391,.033,.862,0,-.21);tap(821,566,.011,.165,.142);burst(2312,.035,.264,.512);one('shore',.096,.584,1.214);break
   case 'bump':
    autoCut('tap',.27+.65*strength,side,1.113-.389*strength)
    if(strength>.23)texture('scuff',.407*strength,.813,.185+strength*.381,side,buses.car,.04)
    tap(126,39,.076+.06*strength,.268,0,side*.75,'sine',buses.car)
    break
   case 'gas':burst(2653,.074,.624);burst(909,.064,.339,.168);tap(433,171,.055,.083,.454);break
   case 'jump':burst(1562,.051,.183,0,0,'bandpass',.81,buses.feet);break
   default:return false
  }
  events[k]=(events[k]||0)+1
  return true
 }
 function shoe(surface,gain,wet,hard){
  const side=(stepNo%2?1:-1)*.138,v=gain*(.94+.105*Math.random())
  // Alternate left and right. Avoid picking the previous sample of the
  // same shoe on every other stride.
  const foot=stepNo++%2
  choice[foot]=(choice[foot]+1+Math.floor(Math.random()*2))%3
  const n=foot+choice[foot]*2,bus=buses.feet
  const wood=surface==='plank',tile=surface==='tile',metal=surface==='metal'
  const i=patch(surface),pitch=(.945+.113*Math.random())*(hard?.87:wood?.925:tile?1.1:1)
  const [name,,tempo]=contacts[i]
  const level=[.395,.16,.127,.234,.112][i]
  const main=cut(.462*n,.362,(metal?.253:level)*v,pitch,side,bus)
  if(i===1||i===4){
   cut(2.772+.591*n,.491,(i===4?.128:.183)*v,pitch*(i===4?.78:1.09),side,bus)
  }
  // Toe scuffs trail the pressure of the heel. Sand, gravel and compact
  // snow have different tails even when the boots themselves are the same.
  if(!tile&&!metal&&!wood){
   texture(name,[.119,.166,.261,.211,.196][i]*v,pitch*tempo,[.149,.243,.312,.205,.291][i],side,bus,.049)
   if(i===2||i===3||i===4)texture(name,.11*v,pitch*(i===4?1.56:1.19),.203,side,bus,.126)
   if(wet>.075&&i!==4)texture('leaf',v*wet*.16,pitch*1.62,.215,side,bus,.065)
  }
  if(hard||wood||!main)tap(wood?178:119,hard?41:74,v*.057,.161,.037,side,'sine',bus)
  if(hard)texture(name,.163*v,.76,.292,-side,bus,.056)
  if(metal){tap(237,110,.052*v,.25,.057,side,'triangle',bus);tap(468,352,.018*v,.19,.066,-side,'sine',bus)}
  if(tile||wood)cut(.462*n,.362,.061*v,pitch,-side,bus,.054)
  events[hard?'land':'step']++;state.surface=surface
 }
 function walker(s,r,wet){
  const dist=r?r.travel:s.steps*.5,ms=ctx.currentTime,air=!!(r?r.p.hop:s.jump)
  const where=r||s.player
  if(previous!==where||s.driving||s.transition||s.crossing||s.rest||r?.sitting||!Number.isFinite(dist)){
   jumped=false;lastStep=dist;previous=where;nextWalk=ms;return
  }
  const thump=jumped&&!air
  jumped=air
  if(air||dist<lastStep||dlg.open){lastStep=dist;return}
  const running=!r&&StreetUnits.metres*Math.hypot(s.forward,s.strafe)>3
  if(thump||ms>=nextWalk&&dist-lastStep>=(running?1.16:r?.695:.792)){
   const kind=s.onCar&&!r?'metal':r?[1,9,13,33,39].includes(r.k)?'plank':'tile':s.district.contact(s.player.x,s.player.z).kind
   shoe(kind,thump?1.58:running?1.18:r?.69:.88,wet,thump)
   lastStep=dist;nextWalk=ms+.125
  }
 }
 // Four points of contact. Use the same wheel order and material names
 // as DrivePhysics. A tyre on the verge should be audible on that side.
 function road(f,speed,wet,open){
  counts.fill(0);sides.fill(0)
  for(let j=0;j<4;j++){
   const i=patch(f.tyres?.[j]?.kind||f.surface)
   counts[i]++;sides[i]+=j%2?1:-1
  }
  const moving=clip(speed/3),pace=clip(speed/26)
  const roll=moving*(.37+.76*Math.sqrt(pace))*(open?1.39:1)
  if(!roll)return
  const slip=clip(f.skid||0)
  // Chassis transmission stays centred. Weight the contact patches by
  // power, smoothing gain changes when individual wheels cross a kerb.
  bed('rolling',noise,roll*(.023+.018*pace),1,117+speed*4,0,'lowpass',.067)
  for(let i=0;i<contacts.length;i++){
   if(!counts[i])continue
   const [name,level,rate,cutoff]=contacts[i],side=.63*sides[i]/counts[i]
   const gain=(1+slip*.88)*roll*level*Math.sqrt(counts[i]/4)
   bed(name,name,gain,rate*(.653+.606*pace+.061*slip),open?cutoff*2.9:cutoff,side,'lowpass',.068)
  }
  if(wet>.025)bed('spray',samples.drizzle,roll*wet*(.206+.087*pace),1.12+.23*pace,open?1300:2450,-.066,'highpass')
  if(slip>.02&&counts[0])bed('slip',noise,.122*slip*counts[0]/4,1,897+speed*31,0,'bandpass',.046)
  if(counts[3]&&ctx.currentTime>nextGrit&&speed>1.86){
   const side=clip(sides[3]/counts[3]+Math.random()-.5,-.95,.95)
   texture('grit',roll*.149,1.22+.44*Math.random(),.139,side,buses.car)
   nextGrit=ctx.currentTime+(.134+Math.random()*.25)/(1+pace)
  }
  if(open)bed('air',noise,clip(speed/24)*.085,1,290+speed*22)
 }
 function car(s,wet){
  const f=s.chassis
  if(!f||!s.driving||s.transition)return
  const speed=Math.abs(s.speed)*StreetUnits.metres,open=s.windows||s.chase
  road(f,speed,wet,open)
  state.gear=f.range+1||1
  // Keep tyre noise when coasting with an empty tank.
  if(MayorDesk.empty())return
  const rpm=f.rpm||832,load=clip(f.load||0),pull=load*clip((rpm-925)/1290)
  state.rpm=rpm
  // Match sample playback to crankshaft speed, not to the speedometer.
  // Three adjacent power bands avoid pitching an idling car up by 5x.
  const blend=clip((rpm-1375)/1110),fast=clip((rpm-3090)/1120)
  const low=Math.sqrt(1-blend),mid=Math.sqrt(blend*(1-.953*fast)),top=Math.sqrt(fast)
  const gain=(open?1.19:1)*(.211+.152*pull+.053*load)
  const cut=(open?3570:1430)+1010*pull
  bed('motor',samples.motor,.281*low,clip(rpm/1165,.67,2.2),cut,0,'lowpass',.046)
  bed('crank',samples.coast,(.093+.05*load)*(low+.47*mid),clip(rpm/1420,.629,2.84),812,0,'lowpass',.065)
  bed('cruise','cruise',mid*gain,clip(rpm/3000,.41,1.89),cut,.019,'lowpass',.043)
  bed('rev','rev',top*gain,clip(rpm/4200,.71,1.38),cut*1.2,.025,'lowpass',.043)
  bed('pull',samples.throttle,load*(.061*mid+.093*top),clip(rpm/3435,.42,1.65),cut*1.62,.037,'lowpass',.053)
  bed('induction',noise,.032*pull,1,189+rpm*.126,0,'bandpass',.071)
  if(f.shifting>0&&!state.shift&&speed>3.5){
   texture('pave',.092,.72,.242,-.077,buses.car)
   tap(109,64,.023,.127,.056,-.037,'sine',buses.car)
  }
  state.shift=f.shifting>0
 }
 // Listen to the nearest pair of visible feet, using the same change of
 // supporting foot as the animation. A stopped or hidden person is silent.
 let walkerNear=null,rightFoot=false,nextFoot=0
 function localSteps(s,p,through,yaw){
  const now=ctx.currentTime,reach=7.5/StreetUnits.metres
  let best=reach*reach,found=null
  if(!s.driving||s.windows||s.chase)for(const u of s.d.fleet?.people||[]){
   if(!u.visible||!u.v||!u.leftFoot&&!u.rightFoot)continue
   const square=(u.v.x-p.x)**2+(u.v.z-p.z)**2
   if(square<best){best=square;found=u}
  }
  const foot=found?.gait>=1
  if(found&&found===walkerNear&&foot!==rightFoot&&now>=nextFoot){
   const v=found.v,d=Math.sqrt(best)
   const side=(-(v.x-p.x)*Math.cos(yaw)+(v.z-p.z)*Math.sin(yaw))/(d+.059)
   const gain=.167*through*(1-d/reach)**2
   const i=patch(s.district.contact(v.x,v.z).kind)
   const n=Math.floor(Math.random()*3)*2+Number(foot)
   if(cut(n*.462,.362,i?gain*.57:gain,.949+Math.random()*.164,side,buses.outside))events.neighbour=(events.neighbour||0)+1
   if(i)texture(contacts[i][0],gain*.72,1.15,.224,side,buses.outside,.043)
   nextFoot=now+.181
  }
  walkerNear=found;rightFoot=foot
 }
 function nearby(s,p,through,wet,yaw){
  localSteps(s,p,through,yaw)
  let nearest=2.9,v=null,pos
  for(const u of s.d.fleet?.vehicles||[]){
   const q=u.pose?.local
   if(!q||u.parked||u.indoor||u.speed<.016)continue
   const r=(q.x-p.x)**2+(q.z-p.z)**2
   if(r<nearest*nearest){nearest=Math.sqrt(r);v=u;pos=q}
  }
  if(v){
   const side=(-(pos.x-p.x)*Math.cos(yaw)+(pos.z-p.z)*Math.sin(yaw))/(nearest+.035)
   const dt=ctx.currentTime-passTime
   const approach=traffic===v&&dt>0&&dt<.4?(passRange-nearest)*StreetUnits.metres/dt:0
   const passing=clip(approach/343,-.094,.094),gain=(1-nearest/2.9)**2*through
   const truck=v.kind==='truck',pitch=clip(.867+Math.abs(v.speed)*.69,.78,2.04)*(1+passing)
   bed(truck?'haul':'pass',truck?samples.coast:samples.motor,gain*(truck?.176:.274),truck?pitch*.81:pitch,truck?704:1602,side)
   bed('wheels','pave',gain*(.097+wet*.085),.81+.29*pitch,2970,side)
  }
  passTime=ctx.currentTime
  traffic=v;passRange=nearest
 }
 function update(muted,light){
  const now=ctx.currentTime,s=StreetPlay.state,r=Rooms.active
  if(!muted&&s?.ready)walker(s,r,Climate.state.wet)
  if(!muted&&now>=lastTime&&now-lastTime<.053)return
  lastTime=now;progress++;state.rpm=0
  if(!s?.driving||s.transition||muted){counts.fill(0);state.shift=false}
  state.tunnel=muted||r||!s?.ready?0:clip(s.roof||0)
  set(wetSend.gain,state.tunnel*(s?.driving&&!s.windows&&!s.chase?.149:.307),.14)
  if(muted||!s?.ready||!s.player||!s.district){previous=traffic=walkerNear=null;sweep();return}
  const d=s.d,p=s.driving&&s.car?s.car:s.player
  const {wind,rain,wet}=Climate.state
  const through=(r?.097:s.driving&&!s.windows&&!s.chase?.237:1)*(dlg.open?.46:1)
  const outside=r?1088:s.driving&&!s.windows&&!s.chase?1566:14882
  const yaw=p.yaw+(s.driving?s.glance||0:0)
  const near=d.beachGap?.(p.x,p.z)??Infinity
  let range=d.lake?Math.max(0,(d.lake.distance(p.x,p.z)-1)*d.lake.rx):Infinity
  let bank=d.lake?.center
  if(d.waterLine)for(let j=0;j<d.waterLine.length;j+=2){
   const point=d.waterLine[j]
   const gap=Math.hypot(point.x-p.x,point.z-p.z)-(d.channelWidths?.[j]||.62)
   if(gap<range){range=gap;bank=point}
  }
  const stream=clip(1-Math.min(near,range)/4.916)
  state.stream=stream;state.through=through;state.seated=!!r?.sitting
  const grove=s.district.terrain.wooded(p.x,p.z),day=clip(light*1.46)
  const shelter=through*(1-state.tunnel*.86)
  const breeze=Math.sin(now*.23+p.z*.31)*.29
  if(stream>0){
   const x=Math.cos(yaw),z=Math.sin(yaw)
   // Compare distances at the two sides of the listener on coastlines.
   // Inland use the nearest river point or the centre of the lake.
   let direction=0
   if(near<range)direction=(d.beachGap(p.x+x*.09,p.z-z*.09)-d.beachGap(p.x-x*.09,p.z+z*.09))/.18
   else if(bank)direction=(-(bank.x-p.x)*x+(bank.z-p.z)*z)/(.12+Math.hypot(bank.x-p.x,bank.z-p.z))
   bed('shore',samples.shore,.54*stream*stream*shelter,near<range?.865:1.085,outside,direction*.45)
  }
  bed('dusk','dusk',(.063+.075*(1-day)+wind*.036)*shelter,.859+.17*wind,outside,breeze)
  bed('grove',samples.grove,(grove?.357:.208)*day*shelter*(1-.849*rain),.883+.17*wind,outside,-breeze)
  bed('drizzle',samples.drizzle,(r?.132:.414*shelter)*rain,.931+wind*.131,outside)
  bed('wind',noise,(.023+.094*wind*wind)*shelter,1,162+wind*551,Math.sin(now*.54)*.34,'lowpass')
  if(r){
   traffic=walkerNear=null
   if(r.spec.on)bed('room',noise,.016,1,412)
   if(r.k===5&&now>roomCue){
    tap(2293,2196,.004,.134,.003,-.426)
    burst(961,.014,.586,.117,-.573);roomCue=now+5+Math.random()*12
   }
  }else{
   if(day<.21&&!d.c.snow&&rain<.1&&now>nextBee&&(grove||stream>.12)&&state.tunnel<.1){
    const x=Math.random()*1.6-.8
    for(let j=0;j<4;j++)burst(3370+80*Math.random(),.042*shelter,.103,j*.109,x,'bandpass',19)
    nextBee=now+2.27+Math.random()*4.4
   }
   car(s,wet);nearby(s,p,through,wet,yaw)
  }
  sweep()
 }
 // Sound check in the city panel. Only one example can play at a time.
 // Route it through the very same gain as the corresponding live channel.
 let audition=null,ticket=0
 function stopPreview(){
  ticket++
  if(!audition)return
  const {node,g}=audition,now=ctx.currentTime
  g.gain.cancelScheduledValues(now)
  g.gain.setTargetAtTime(0,now,.009)
  node.stop(now+.045)
  audition=null
 }
 async function preview(key){
  stopPreview()
  const current=ticket
  await decoded
  const car=key==='car',foot=key==='feet'
  const source=car?samples.roadSounds:foot?samples.streets:samples.grove
  if(current!==ticket||!buses[key]||!source||ctx.state!=='running')return false
  const node=ctx.createBufferSource(),g=ctx.createGain(),start=ctx.currentTime
  const duration=car?1.62:foot?1.384:2.23,level=car?.294:foot?.355:.353
  node.buffer=source;node.connect(g);g.connect(buses[key])
  if(car){
   node.loop=true;node.loopStart=bands.cruise[0];node.loopEnd=node.loopStart+bands.cruise[1]
   node.playbackRate.setValueAtTime(.562,start)
   node.playbackRate.linearRampToValueAtTime(1.27,start+1.24)
   node.playbackRate.linearRampToValueAtTime(.94,start+duration)
  }
  g.gain.setValueAtTime(0,start)
  g.gain.linearRampToValueAtTime(level,start+(foot?.013:.116))
  g.gain.setValueAtTime(level,start+duration-(foot?.063:.229))
  g.gain.linearRampToValueAtTime(0,start+duration)
  audition={node,g}
  return new Promise(done=>{
   node.onended=()=>{
    if(audition?.node===node)audition=null
    node.disconnect();g.disconnect();done(true)
   }
   node.start(start,car?bands.cruise[0]:foot?0:5.1)
   node.stop(start+duration)
  })
 }
 return {play,update,state,preview,stopPreview}
}
