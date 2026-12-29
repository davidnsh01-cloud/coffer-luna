const WorldAudio=(()=>{
const STORE_KEY='cw-sound-mute'
const supported=typeof window!=='undefined'&&!!(window.AudioContext||window.webkitAudioContext)
let foley=null,ctx=null,master=null,ambGain=null,ambFilter=null,ambSrc=null,muted=false
let nextBirdMs=0,nextHornMs=0
try{muted=localStorage.getItem(STORE_KEY)==='1'}catch{}
function syncBtn(){
let b=typeof document!=='undefined'&&document.querySelector('#soundBtn')
if(!b)return
b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="M3 9h4l5-4v14l-5-4H3zM'+(!supported||muted?'16 9l6 6m0-6-6 6':'16 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>'
b.disabled=!supported
b.title=!supported?'В этом браузере нет звука':muted?'Звук выключен (M)':'Звук включён (M)'
b.setAttribute('aria-label',b.title)
b.classList.toggle('muted',!supported||muted)}
// Touch users can receive pointerdown before activation. Keep a cheap
// capture listener for the release, subsequent gestures and interruptions.
let installed=false,attemptAt=-Infinity
function install(){
 if(installed)return
 installed=true
 const gesture=()=>{if(!muted&&ctx?.state!=='running')unlock()}
 for(const type of ['pointerdown','pointerup','touchend','keydown','click'])
  window.addEventListener(type,gesture,{capture:true,passive:true})
 document.addEventListener('visibilitychange',visibility)
 window.addEventListener('pageshow',visibility)
 window.addEventListener('pagehide',()=>{if(master)master.gain.setTargetAtTime(0,ctx.currentTime,.02)})
}
function resume(){
 if(!ctx||muted||document.hidden||ctx.state==='running'||ctx.state==='closed')return
 // Safari may report interrupted after returning from a call. The next
 // actual tap must be able to retry even if the previous promise hangs.
 const c=ctx
 attemptAt=performance.now()
 try{c.resume().catch(()=>{})}catch{}
}
function unlock(){
 if(muted||document.hidden||typeof window==='undefined')return
 if(ctx?.state==='closed'){ctx=master=foley=null}
 if(ctx){resume();return}
 if(navigator.userActivation?.hasBeenActive===false)return
 const AC=window.AudioContext||window.webkitAudioContext
 if(!AC)return
 try{
ctx=new AC()
resume()
master=ctx.createGain();master.gain.value=muted?0:.8;master.connect(ctx.destination)
let len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),ch=buf.getChannelData(0),last=0
for(let i=0;i<len;i++){let w=Math.random()*2-1;last=(last+.028*w)/1.028;ch[i]=last*2.2}
ambSrc=ctx.createBufferSource();ambSrc.buffer=buf;ambSrc.loop=true
ambFilter=ctx.createBiquadFilter();ambFilter.type='lowpass';ambFilter.frequency.value=240;ambFilter.Q.value=.65
ambGain=ctx.createGain();ambGain.gain.value=0
ambSrc.connect(ambFilter);ambFilter.connect(ambGain);ambGain.connect(master)
ambSrc.start(0)
foley=streetFoley(ctx,master)
// Start a one-frame silent buffer during the gesture. Ambient gain is
// then driven by the game even if no more buttons are pressed.
const prime=ctx.createBufferSource()
prime.buffer=ctx.createBuffer(1,1,ctx.sampleRate);prime.connect(master);prime.start()
}catch{ctx?.close().catch(()=>{});ctx=master=foley=null}}
function visibility(){
 if(!ctx||!master)return
 const awake=!document.hidden&&!muted
 if(awake)resume()
 master.gain.setTargetAtTime(awake?.8:0,ctx.currentTime,.036)
 if(!awake){foley?.stopPreview();foley?.update(true)}
}
function chirp(){
if(!ctx||!master)return
let now=ctx.currentTime
for(let k=0;k<2;k++){
let o=ctx.createOscillator(),g=ctx.createGain(),t=now+k*.11
let f0=2300+Math.random()*550
o.type='sine';o.frequency.setValueAtTime(f0,t)
o.frequency.exponentialRampToValueAtTime(f0*1.45,t+.04)
o.frequency.exponentialRampToValueAtTime(f0*.95,t+.08)
g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.014,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.085)
o.connect(g);g.connect(master);o.start(t);o.stop(t+.09)}}
function softHorn(){
if(!ctx||!master)return
let now=ctx.currentTime,flt=ctx.createBiquadFilter()
flt.type='lowpass';flt.frequency.value=900;flt.connect(master)
for(let f of [370,466]){
let o=ctx.createOscillator(),g=ctx.createGain()
o.type='triangle';o.frequency.setValueAtTime(f,now)
g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.009,now+.02);g.gain.exponentialRampToValueAtTime(.0001,now+.14)
o.connect(g);g.connect(flt);o.start(now);o.stop(now+.15)}}
function update(zoom,light,isOcean,paused,weather=''){
if(!ctx||!ambGain||!ambFilter)return
if(ctx.state!=='running'){
 if(!muted&&!document.hidden&&performance.now()-attemptAt>2400)resume()
 return
}
let now=ctx.currentTime,ms=performance.now()
let inFlight=typeof dlg!=='undefined'&&dlg?.open&&typeof flightPage!=='undefined'&&flightPage
const quiet=muted||document.hidden||inFlight
if(foley)foley.update(quiet,light,zoom)
if(quiet){
ambGain.gain.setTargetAtTime(0,now,.18);return}
let targetGain=0,targetFreq=210
if(zoom<8){targetFreq=155;targetGain=.007}
else if(zoom<95){targetFreq=isOcean?245:310;targetGain=isOcean?.011:.006}
else{targetFreq=isOcean?275:370+light*145;targetGain=(paused?.0025:.007)*(.55+.45*light)}
if(weather==='rain'){targetFreq=1450+Math.sin(now*.37)*190;targetGain=.014+.002*Math.sin(now*.82)}
if(weather==='snow'){targetFreq=215;targetGain=.004+.0015*Math.sin(now*.67)}
if(weather==='firefly'&&ms>nextBirdMs&&!paused){nextBirdMs=ms+4200+Math.random()*6400
for(let i=0;i<4;i++){let o=ctx.createOscillator(),g=ctx.createGain(),at=now+i*.093
o.frequency.value=3350+i*13;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.003,at+.012);g.gain.linearRampToValueAtTime(0,at+.055)
o.connect(g);g.connect(master);o.start(at);o.stop(at+.06)}}
ambFilter.frequency.setTargetAtTime(targetFreq,now,.35)
ambGain.gain.setTargetAtTime(targetGain,now,.3)
if(zoom>=115&&!paused&&!isOcean&&!Rooms.active&&!StreetPlay.state){
if(!nextBirdMs)nextBirdMs=ms+4000+Math.random()*5000
if(!nextHornMs)nextHornMs=ms+9000+Math.random()*8000
if(!weather&&light>.42&&ms>nextBirdMs){chirp();nextBirdMs=ms+7500+Math.random()*8500}
if(zoom>=145&&light>.25&&ms>nextHornMs){softHorn();nextHornMs=ms+16000+Math.random()*16000}}}
function play(kind='click',impact){
if(muted||document.hidden)return
if(!ctx)unlock()
if(!ctx||!master)return
try{
if(ctx.state!=='running')resume()
if(foley?.play(kind,impact))return
let now=ctx.currentTime
const tone=(f0,f1,dur,type='sine',vol=.06,delay=0)=>{
let o=ctx.createOscillator(),g=ctx.createGain()
o.type=type;o.frequency.setValueAtTime(f0,now+delay)
if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),now+delay+dur)
g.gain.setValueAtTime(.0001,now+delay)
g.gain.exponentialRampToValueAtTime(vol,now+delay+.012)
g.gain.exponentialRampToValueAtTime(.0001,now+delay+dur)
o.connect(g);g.connect(master);o.start(now+delay);o.stop(now+delay+dur+.02)}
if(kind==='build'){tone(240,380,.09,'triangle',.065,0);tone(480,520,.12,'sine',.05,.05)}
else if(kind==='upgrade'){tone(360,540,.11,'triangle',.06,0);tone(540,760,.14,'sine',.05,.07)}
else if(kind==='remove'){tone(220,95,.14,'sawtooth',.045,0)}
else if(kind==='road'){tone(180,260,.07,'triangle',.045,0)}
else if(kind==='coin'){tone(740,980,.08,'sine',.05,0);tone(980,1320,.11,'sine',.04,.06)}
else if(kind==='level'){tone(440,554,.12,'triangle',.06,0);tone(554,659,.12,'triangle',.05,.08);tone(659,880,.2,'sine',.055,.16)}
else if(kind==='launch'){tone(95,38,.45,'sawtooth',.075,0);tone(220,520,.32,'triangle',.05,.06)}
else if(kind==='alert'){tone(520,420,.1,'square',.03,0);tone(520,420,.1,'square',.03,.14)}
else{tone(440,510,.045,'sine',.03,0)}
}catch{}}
function preview(key){
 if(muted||document.hidden)return false
 unlock()
 return foley?.preview(key)??false
}
function isMuted(){return muted}
function toggleMute(){
if(!supported)return true
muted=!muted
try{localStorage.setItem(STORE_KEY,muted?'1':'0')}catch{}
if(!muted)unlock()
visibility()
syncBtn()
return muted}
return {install,unlock,update,play,preview,supported,stopPreview:()=>foley?.stopPreview(),isMuted,toggleMute,syncBtn,get status(){return !supported?'unavailable':muted?'muted':ctx?.state||'waiting'},get state(){return foley?.state}}})()
