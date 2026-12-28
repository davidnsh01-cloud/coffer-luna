// Listening preferences live on this device, separate from city saves.
const StreetMix=(()=>{
 const values={car:85,feet:82,outside:80},key='cw-street-levels'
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
 return {connect,change,read:k=>values[k]}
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
 let traffic=null,passRange=0,nextGrit=0,roomCue=0,nextBee=0
 const events={step:0,land:0}
 const state={events,channels,samples}
 const buses=StreetMix.connect(ctx,master)
 const outside=new Set(['grove','drizzle','wind','shore','pass','wheels','room'])
 // Short, filtered early reflection. One shared send regardless of speed,
 // lane count or population. No feedback tail after leaving a tunnel.
 const echo=ctx.createDelay(.12),wall=ctx.createBiquadFilter(),wetSend=ctx.createGain()
 echo.delayTime.value=.066;wall.type='lowpass';wall.frequency.value=1860
 wetSend.gain.value=0
 for(const bus of [buses.feet,buses.car])bus.connect(echo)
 echo.connect(wall);wall.connect(wetSend);wetSend.connect(master)
 for(const key in bank){
  const s=atob(bank[key]),data=new Uint8Array(s.length)
  for(let i=0;i<s.length;i++)data[i]=s.charCodeAt(i)
  ctx.decodeAudioData(data.buffer).then(b=>{samples[key]=b}).catch(()=>{})
 }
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
   if(vol<=0||!source)return
   const g=ctx.createGain(),eq=ctx.createBiquadFilter(),p=pan(where),node=ctx.createBufferSource()
   eq.type=type;eq.frequency.value=frequency;eq.Q.value=.666
   g.gain.value=0;node.buffer=source;node.loop=true;node.playbackRate.value=rate
   node.connect(eq);eq.connect(g);bind(g,p,outside.has(key)?buses.outside:buses.car);node.start(0,Math.random()*source.duration)
   ch={g,p,eq,node};channels.set(key,ch)
  }
  set(ch.g.gain,vol,lag);set(ch.eq.frequency,frequency);set(ch.node.playbackRate,rate,.119)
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
   case 'starter':one('ignition',.32,.078,1,buses.car);break
   case 'cab':
    if(!autoCut('open',.49,-.47,1.04))burst(600,.14,.105,0,-.46,'bandpass',.81,buses.car)
    break
   case 'latch':
    autoCut('shut',.61,-.44,.98)
    tap(106,43,.073,.202,.095,-.28,'sine',buses.car)
    break
   case 'parking':tap(935,890,.046,.082,0,0,'sine',buses.car);break
   case 'scrape':
    burst(2350,.075,.265,0,side,'bandpass',1.24,buses.car)
    burst(780,.058,.33,.03,side,'bandpass',2.6,buses.car)
    tap(920,541,.011,.29,.01,side,'triangle',buses.car)
    break
   case 'wreck':
    autoCut('crash',.48+.25*strength,side,1.04-.18*strength)
    tap(85,29,.12,.46,0,side*.57,'sine',buses.car)
    // A handful of short high-frequency transients after the initial thud.
    for(let j=0;j<5;j++)burst(3350+(j*937)%1921,.028*strength,.09,.065+.031*j,side*(1-.12*j),'highpass',.85,buses.car)
    break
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
    autoCut('tap',.33+.4*strength,side,1.08-.21*strength)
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
  const x=(stepNo%2?1:-1)*.15,v=gain*(.94+.11*Math.random())
  const n=(stepNo++ + Math.floor(Math.random()*3)*2)%6
  const soft=['grass','forest','sand','dirt','snow'].includes(surface)
  const wood=surface==='plank',snow=surface==='snow',tile=surface==='tile',metal=surface==='metal'
  const pitch=(.95+.11*Math.random())*(hard?.87:wood?.96:tile?1.13:1)
  const bus=buses.feet
  const main=cut(.462*n,.362,(soft?.125:metal?.24:.335)*v,pitch,x,bus)
  if(soft)cut(2.772+.591*n,.491,(snow?.302:surface==='dirt'?.132:.216)*v,pitch*(snow?.82:1.11),x,bus)
  if(hard||wood||!main)tap(wood?178:119,hard?41:74,v*.057,.161,.048,x,'sine',bus)
  if(metal){tap(237,110,.052*v,.25,.057,x,'triangle',bus);tap(468,352,.018*v,.19,.066,-x,'sine',bus)}
  if(tile||wood)cut(.462*n,.362,.046*v,pitch,-x,bus,.065)
  if(snow||surface==='dirt'||wet>.16&&!wood&&!tile)
   burst(snow?2926:2345,v*(snow?.084:.085*wet+.027),.231,.064,x,'bandpass',1.23,bus)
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
 function car(s,wet){
  const f=s.chassis
  if(!f||!s.driving||s.transition)return
  const speed=Math.abs(s.speed)*StreetUnits.metres,gravel=!['road','curb'].includes(f.surface)
  const open=s.windows||s.chase,accel=clip(f.load||0)
  const motor=MayorDesk.empty()?0:1,rpm=f.rpm||832
  const load=accel*clip((rpm-1070)/1840)
  state.rpm=motor*rpm;state.gear=f.range+1||1
  const cab=open?1.19:1
  bed('motor',samples.motor,motor*(.245-.116*load),clip(rpm/1150,.69,3.63),open?3000:1420,0,'lowpass',.063)
  bed('crank',samples.coast,motor*(.126+.058*accel),clip(rpm/1430,.68,3.46),928,0,'lowpass',.074)
  bed('pull',samples.throttle,motor*cab*(.285*load+.026*clip(speed/14)),clip(rpm/3510,.54,1.64),open?5160:2340,.032,'lowpass',.058)
  bed('induction',noise,motor*(.005+.037*load),1,122+rpm*.128,0,'bandpass')
  bed('rolling',noise,clip(speed/10)*(.056+.074*wet+(gravel?.076:0)),1,gravel?371:740+speed*15,.061,'bandpass')
  if(wet>.05)bed('spray',noise,.043*clip(speed/6)*wet,1,3187,-.113,'bandpass')
  if(f.skid>.02)bed('slip',noise,Math.min(.138,f.skid*.143),1,882+speed*37,0,'bandpass',.046)
  if(gravel&&ctx.currentTime>nextGrit&&speed>1.86){
   burst(790+900*Math.random(),.044,.072,0,Math.random()-.5,'bandpass',.81,buses.car)
   nextGrit=ctx.currentTime+.109+Math.random()*.263
  }
  if(open)bed('air',noise,clip(speed/13)*.103,1,280+speed*28)
 }
 function nearby(s,p,through,wet){
  let nearest=2.9,v=null,pos
  for(const u of s.d.fleet?.vehicles||[]){
   const q=u.pose?.local
   if(!q||u.parked||u.indoor||u.speed<.016)continue
   const r=(q.x-p.x)**2+(q.z-p.z)**2
   if(r<nearest*nearest){nearest=Math.sqrt(r);v=u;pos=q}
  }
  if(v){
   const side=(-(pos.x-p.x)*Math.cos(p.yaw)+(pos.z-p.z)*Math.sin(p.yaw))/(nearest+.035)
   const passing=traffic===v?clip((passRange-nearest)*.436,-.089,.089):0
   const gain=(1-nearest/2.9)**2*through
   const pitch=clip(.862+Math.abs(v.speed)*.71+passing,.75,2.41)
   bed('pass',samples.motor,gain*.328,pitch,v.kind==='truck'?567:1548,side)
   bed('wheels',noise,gain*(.031+wet*.029),1,1100+v.speed*461,side,'bandpass')
  }
  traffic=v;passRange=nearest
 }
 function update(muted,light){
  const now=ctx.currentTime,s=StreetPlay.state,r=Rooms.active
  if(!muted&&s?.ready)walker(s,r,Climate.state.wet)
  if(!muted&&now>=lastTime&&now-lastTime<.053)return
  lastTime=now;progress++;state.rpm=0
  state.tunnel=muted||r||!s?.ready?0:clip(s.roof||0)
  set(wetSend.gain,state.tunnel*(s?.driving&&!s.windows&&!s.chase?.149:.307),.14)
  if(muted||!s?.ready||!s.player||!s.district){previous=null;sweep();return}
  const d=s.d,p=s.driving&&s.car?s.car:s.player
  const {wind,rain,wet}=Climate.state
  const through=(r?.097:s.driving&&!s.windows&&!s.chase?.237:1)*(dlg.open?.46:1)
  const outside=r?1088:s.driving&&!s.windows&&!s.chase?1566:14882
  const near=d.beachGap?.(p.x,p.z)??Infinity
  let range=d.lake?Math.max(0,(d.lake.distance(p.x,p.z)-1)*d.lake.rx):Infinity
  if(d.waterLine)for(let j=0;j<d.waterLine.length;j+=2){
   const point=d.waterLine[j]
   range=Math.min(range,Math.hypot(point.x-p.x,point.z-p.z)-(d.channelWidths?.[j]||.62))
  }
  const stream=clip(1-Math.min(near,range)/4.916)
  state.stream=stream;state.through=through;state.seated=!!r?.sitting
  const grove=s.district.terrain.wooded(p.x,p.z),day=clip(light*1.46)
  bed('shore',samples.shore,.58*stream*stream*through,near<range?.865:1.085,outside)
  bed('grove',samples.grove,(grove?.267:.119)*day*through*(1-.849*rain),.896+.162*wind,outside)
  bed('drizzle',samples.drizzle,(r?.132:.414*through)*rain,.931+wind*.131,outside)
  bed('wind',noise,(.035+.141*wind*wind)*through,1,162+wind*551,Math.sin(now*.54)*.34,'lowpass')
  if(r){
   if(r.spec.on)bed('room',noise,.016,1,412)
   if(r.k===5&&now>roomCue){
    tap(2293,2196,.004,.134,.003,-.426)
    burst(961,.014,.586,.117,-.573);roomCue=now+5+Math.random()*12
   }
  }else{
   if(day<.21&&!d.c.snow&&rain<.1&&now>nextBee&&grove){
    const x=Math.random()*1.6-.8
    for(let j=0;j<3;j++)burst(3361+85*Math.random(),.037*through,.089,j*.103,x,'bandpass',15)
    nextBee=now+2.27+Math.random()*4.4
   }
   car(s,wet);nearby(s,p,through,wet)
  }
  sweep()
 }
 return {play,update,state}
}
