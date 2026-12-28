const WorldAudio=(()=>{
const STORE_KEY='cw-sound-mute'
let foley=null,ctx=null,master=null,ambGain=null,ambFilter=null,ambSrc=null,muted=false
let nextBirdMs=0,nextHornMs=0
try{muted=localStorage.getItem(STORE_KEY)==='1'}catch{}
function syncBtn(){
let b=typeof document!=='undefined'&&document.querySelector('#soundBtn')
if(!b)return
b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="M3 9h4l5-4v14l-5-4H3zM'+(muted?'16 9l6 6m0-6-6 6':'16 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>'
b.title=muted?'Звук выключен (M)':'Звук включён (M)'
b.setAttribute('aria-label',b.title)
b.classList.toggle('muted',muted)}
function unlock(){
if(ctx?.state==='suspended'&&navigator.userActivation?.hasBeenActive!==false)ctx.resume().catch(()=>{})
if(ctx||typeof window==='undefined'||navigator.userActivation?.hasBeenActive===false)return
let AC=window.AudioContext||window.webkitAudioContext
if(!AC)return
try{
ctx=new AC()
if(ctx.state==='suspended')ctx.resume().catch(()=>{})
master=ctx.createGain();master.gain.value=muted?0:.8;master.connect(ctx.destination)
let len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),ch=buf.getChannelData(0),last=0
for(let i=0;i<len;i++){let w=Math.random()*2-1;last=(last+.028*w)/1.028;ch[i]=last*2.2}
ambSrc=ctx.createBufferSource();ambSrc.buffer=buf;ambSrc.loop=true
ambFilter=ctx.createBiquadFilter();ambFilter.type='lowpass';ambFilter.frequency.value=240;ambFilter.Q.value=.65
ambGain=ctx.createGain();ambGain.gain.value=0
ambSrc.connect(ambFilter);ambFilter.connect(ambGain);ambGain.connect(master)
ambSrc.start(0)
foley=streetFoley(ctx,master)
document.addEventListener('visibilitychange',visibility)
}catch{ctx=null}}
function visibility(){
 if(!ctx||!master)return
 const awake=!document.hidden&&!muted
 master.gain.setTargetAtTime(awake?.8:0,ctx.currentTime,.036)
 if(!awake)foley?.update(true)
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
if(ctx.state==='suspended')return
let now=ctx.currentTime,ms=performance.now()
let inFlight=typeof dlg!=='undefined'&&dlg?.open&&typeof flightPage!=='undefined'&&flightPage
const quiet=muted||document.hidden||inFlight
if(foley)foley.update(quiet,light,zoom)
if(quiet){
ambGain.gain.setTargetAtTime(0,now,.18);return}
if(ctx.state==='suspended')ctx.resume().catch(()=>{})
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
if(ctx.state==='suspended')ctx.resume().catch(()=>{})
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
function isMuted(){return muted}
function toggleMute(){
muted=!muted
try{localStorage.setItem(STORE_KEY,muted?'1':'0')}catch{}
if(!muted)unlock()
visibility()
syncBtn()
return muted}
return {unlock,update,play,isMuted,toggleMute,syncBtn,get state(){return foley?.state}}})()
