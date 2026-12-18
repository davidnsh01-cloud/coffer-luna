const WorldAudio=(()=>{
const STORE_KEY='cw-sound-mute'
let ctx=null,master=null,ambGain=null,ambFilter=null,ambSrc=null,muted=false
try{muted=localStorage.getItem(STORE_KEY)==='1'}catch{}
function syncBtn(){
let b=typeof document!=='undefined'&&document.querySelector('#soundBtn')
if(!b)return
b.textContent=muted?'🔇':'🔊'
b.title=muted?'Звук выключен (M)':'Звук включён (M)'
b.setAttribute('aria-label',b.title)
b.classList.toggle('muted',muted)}
function unlock(){
if(ctx||typeof window==='undefined')return
let AC=window.AudioContext||window.webkitAudioContext
if(!AC)return
try{
ctx=new AC()
if(ctx.state==='suspended')ctx.resume().catch(()=>{})
master=ctx.createGain();master.gain.value=muted?0:.8;master.connect(ctx.destination)
let len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),ch=buf.getChannelData(0),last=0
for(let i=0;i<len;i++){let w=Math.random()*2-1;last=(last+.028*w)/1.028;ch[i]=last*2.2}
ambSrc=ctx.createBufferSource();ambSrc.buffer=buf;ambSrc.loop=true
ambFilter=ctx.createBiquadFilter();ambFilter.type='lowpass';ambFilter.frequency.value=260;ambFilter.Q.value=.65
ambGain=ctx.createGain();ambGain.gain.value=0
ambSrc.connect(ambFilter);ambFilter.connect(ambGain);ambGain.connect(master)
ambSrc.start(0)
}catch{ctx=null}}
function update(zoom,light,isOcean,paused){
if(!ctx||!ambGain||!ambFilter)return
let now=ctx.currentTime
let inFlight=typeof dlg!=='undefined'&&dlg?.open&&typeof flightPage!=='undefined'&&flightPage
if(muted||document.hidden||inFlight){
ambGain.gain.setTargetAtTime(0,now,.18);return}
if(ctx.state==='suspended')ctx.resume().catch(()=>{})
let targetGain=0,targetFreq=220
if(zoom<8){targetFreq=165;targetGain=.014}
else if(zoom<95){targetFreq=isOcean?255:340;targetGain=isOcean?.024:.018}
else{targetFreq=isOcean?295:420+light*190;targetGain=(paused?.009:.026)*(.55+.45*light)}
ambFilter.frequency.setTargetAtTime(targetFreq,now,.35)
ambGain.gain.setTargetAtTime(targetGain,now,.3)}
function play(kind='click'){
if(muted)return
if(!ctx)unlock()
if(!ctx||!master)return
try{
if(ctx.state==='suspended')ctx.resume().catch(()=>{})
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
if(master&&ctx)master.gain.setTargetAtTime(muted?0:.8,ctx.currentTime,.05)
syncBtn()
return muted}
return {unlock,update,play,isMuted,toggleMute,syncBtn}})()
