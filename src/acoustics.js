// One listener, independent of the size of the simulated population.
// The recording bank is in the standalone file, and is decoded only
// after the first user gesture. One nearby passing car gets a voice.
function streetFoley(ctx,master){
 const bank=/*FOLEY*/,samples={},channels=new Map(),clip=(x,l=0,h=1)=>Math.max(l,Math.min(h,x))
 const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 const n=noise.getChannelData(0)
 for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1
 let progress=0,lastTime=-2,lastStep=-1,stepNo=0,nextWalk=0,jumped=false,previous=null
 let impact=0,traffic=null,passRange=0,nextGrit=0,roomCue=0,nextBee=0
 const events={step:0,land:0}
 const state={events,channels,samples}
 for(const key in bank){
  const s=atob(bank[key]),data=new Uint8Array(s.length)
  for(let i=0;i<s.length;i++)data[i]=s.charCodeAt(i)
  ctx.decodeAudioData(data.buffer).then(b=>{samples[key]=b}).catch(()=>{})
 }
 function bind(gain,p){
  if(p){gain.connect(p);p.connect(master)}else gain.connect(master)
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
   node.connect(eq);eq.connect(g);bind(g,p);node.start(0,Math.random()*source.duration)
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
 function burst(hz,vol,length,delay=0,x=0,mode='bandpass',q=.81){
  const t=ctx.currentTime+delay,b=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
  b.buffer=noise;f.type=mode;f.frequency.value=hz;f.Q.value=q
  g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.014,length*.13))
  g.gain.exponentialRampToValueAtTime(.00001,t+length)
  b.connect(f);f.connect(g);bind(g,pan(x));b.start(t,Math.random()*.55);b.stop(t+length+.002)
 }
 function tap(hz,end,vol,length,delay=0,x=0,kind='sine'){
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain()
  o.type=kind;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+length)
  g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(vol,t+.004)
  g.gain.exponentialRampToValueAtTime(.00001,t+length)
  o.connect(g);bind(g,pan(x));o.start(t);o.stop(t+length+.001)
 }
 function one(name,vol,delay=0,rate=1){
  if(!samples[name])return
  const b=ctx.createBufferSource(),g=ctx.createGain()
  b.buffer=samples[name];g.gain.value=vol;b.playbackRate.value=rate;b.connect(g);g.connect(master)
  b.start(ctx.currentTime+delay)
 }
 function play(k){
  switch(k){
   case 'starter':one('ignition',.37);break
   case 'cab':burst(540,.13,.116,0,.49);tap(700,232,.038,.093,0,.45);burst(232,.152,.45,.071,.56);break
   case 'latch':tap(139,44,.117,.31);burst(277,.24,.213,.009,-.61);burst(1245,.08,.071,.052,-.52);break
   case 'glass':burst(768,.056,.479);tap(272,381,.012,.624,0,-.62,'triangle');burst(431,.089,.088,.552);break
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
   case 'bump':burst(419,.212,.302);tap(126,39,.127,.268);break
   case 'gas':burst(2653,.074,.624);burst(909,.064,.339,.168);tap(433,171,.055,.083,.454);break
   case 'jump':burst(1562,.075,.183);tap(116,191,.021,.103);break
   default:return false
  }
  events[k]=(events[k]||0)+1
  return true
 }
 function shoe(surface,gain,wet,hard){
  const x=(stepNo++%2?1:-1)*.177,v=gain*(.89+.21*Math.random()),w=.9+.22*Math.random()
  const crunch=['grass','forest','sand','dirt','snow'].includes(surface)
  const inside=surface==='plank'||surface==='tile'
  const dry=surface==='snow',wood=surface==='plank'
  tap((wood?186:hard?116:146)*w,hard?39:59,(crunch?.036:.058)*v,wood?.222:.144,0,x)
  burst((crunch?944:wood?708:1397)*w,(crunch?.065:.097)*v,.12,0,x)
  burst((dry?3332:crunch?2796:1774)*w,(crunch?.077:.043)*v,crunch?.268:.174,.038,x)
  if(inside){
   tap(wood?232:497,wood?156:442,.017*v,.097,.027,-x)
   burst(870,.025*v,.171,.076,-x)
  }else if(dry||surface==='forest'||surface==='dirt'){
   for(let i=0;i<3;i++)burst(1404+Math.random()*2300,v*.049,.077,.025+i*.024,x,'bandpass',1.86)
  }else if(wet>.22){
   burst(3238,wet*.079*v,.336,.012,-x)
   tap(787,1464,.009*wet,.076,.062,x)
  }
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
   const kind=r?[1,9,13,33,39].includes(r.k)?'plank':'tile':s.district.contact(s.player.x,s.player.z).kind
   shoe(kind,thump?1.58:running?1.18:r?.69:.88,wet,thump)
   lastStep=dist;nextWalk=ms+.125
  }
 }
 function car(s,wet){
  const f=s.chassis
  if(!f||!s.driving||s.transition)return
  const speed=Math.abs(s.speed)*StreetUnits.metres,gravel=!['road','curb'].includes(f.surface)
  const open=s.windows||s.chase,accel=clip(Math.abs(f.ax||0)*.19)
  const motor=MayorDesk.empty()?0:1
  const gear=speed<7?1:speed<13?.557:speed<21?.357:.258
  const rpm=830+speed*gear*337+accel*431
  const pitch=clip(rpm/1150,.687,3.65)
  state.rpm=motor*rpm
  bed('motor',samples.motor,motor*(.228+accel*.113+Math.min(.16,speed*.011)),pitch,1891,0,'lowpass',.116)
  bed('induction',noise,motor*(.007+.047*accel),1,167*pitch,0,'bandpass')
  bed('rolling',noise,clip(speed/10)*(.056+.074*wet+(gravel?.076:0)),1,gravel?371:740+speed*15,.061,'bandpass')
  if(wet>.05)bed('spray',noise,.043*clip(speed/6)*wet,1,3187,-.113,'bandpass')
  if(f.skid>.02)bed('slip',noise,Math.min(.138,f.skid*.143),1,882+speed*37,0,'bandpass',.046)
  if(f.hit&&f.impact>1.1&&ctx.currentTime>impact){play('bump');impact=ctx.currentTime+.72}
  if(gravel&&ctx.currentTime>nextGrit&&speed>1.86){
   burst(790+900*Math.random(),.044,.072,0,Math.random()-.5)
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
