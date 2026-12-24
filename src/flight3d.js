const FlightAudio=(()=>{
let ctx=null,master=null,comp=null,engGain=null,engFilter=null,subGain=null,subFilter=null,windGain=null,rcsGain=null,lfoGain=null
let muted=false,inited=false,noiseBuf=null

const cl=(v,a,b)=>Math.max(a,Math.min(b,v))

function makeSeamlessNoise(sr,sec,type){
let len=Math.floor(sr*sec),buf=ctx.createBuffer(1,len,sr),d=buf.getChannelData(0)
if(type==='brown'){
let b=0
for(let i=0;i<len;i++){
let w=Math.random()*2-1
b=b*.985+w*.09
d[i]=b}
}else if(type==='pink'){
let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0
for(let i=0;i<len;i++){
let w=Math.random()*2-1
b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852
b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898
d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.14
b6=w*.115926}
}else{
for(let i=0;i<len;i++)d[i]=Math.random()*2-1}
// Remove DC offset and crossfade loop boundary to eliminate loop clicks
let mean=0;for(let i=0;i<len;i++)mean+=d[i];mean/=len
for(let i=0;i<len;i++)d[i]-=mean
let fade=Math.min(2048,Math.floor(len*.08)),tmp=new Float32Array(fade)
for(let i=0;i<fade;i++)tmp[i]=d[i]
for(let i=0;i<fade;i++){let t=i/fade;d[i]=d[len-fade+i]*(1-t)+tmp[i]*t}
// Normalize to peak 0.62 so nothing can ever clip
let pk=0;for(let i=0;i<len;i++)if(Math.abs(d[i])>pk)pk=Math.abs(d[i])
let norm=pk>1e-4?.62/pk:1
for(let i=0;i<len;i++)d[i]*=norm
return buf}

function init(){
if(inited||typeof window==='undefined')return
let AC=window.AudioContext||window.webkitAudioContext
if(!AC)return
try{
ctx=new AC()
comp=ctx.createDynamicsCompressor()
comp.threshold.value=-14;comp.knee.value=12;comp.ratio.value=4;comp.attack.value=.005;comp.release.value=.15
master=ctx.createGain();master.gain.value=muted?0:.75
master.connect(comp);comp.connect(ctx.destination)

let sr=ctx.sampleRate
let brownBuf=makeSeamlessNoise(sr,2.6,'brown')
let pinkBuf=makeSeamlessNoise(sr,2.4,'pink')
noiseBuf=makeSeamlessNoise(sr,1.6,'white')

// Low rumble channel (filtered brown noise, zero buzzy oscillators)
let subSrc=ctx.createBufferSource();subSrc.buffer=brownBuf;subSrc.loop=true
subFilter=ctx.createBiquadFilter();subFilter.type='lowpass';subFilter.frequency.value=105;subFilter.Q.value=.7
subGain=ctx.createGain();subGain.gain.value=0
subSrc.connect(subFilter);subFilter.connect(subGain);subGain.connect(master);subSrc.start()

// Main thrust crackle / jet roar channel (bandpassed pink noise + subtle 7.5 Hz thrust ripple)
let engSrc=ctx.createBufferSource();engSrc.buffer=pinkBuf;engSrc.loop=true
engFilter=ctx.createBiquadFilter();engFilter.type='bandpass';engFilter.frequency.value=320;engFilter.Q.value=.65
engGain=ctx.createGain();engGain.gain.value=0
let lfo=ctx.createOscillator();lfo.type='sine';lfo.frequency.value=7.5
lfoGain=ctx.createGain();lfoGain.gain.value=.022
lfo.connect(lfoGain);lfoGain.connect(engGain.gain)
engSrc.connect(engFilter);engFilter.connect(engGain);engGain.connect(master);engSrc.start();lfo.start()

// Max-Q aerodynamic wind rush
let wSrc=ctx.createBufferSource();wSrc.buffer=noiseBuf;wSrc.loop=true
let wf=ctx.createBiquadFilter();wf.type='bandpass';wf.frequency.value=740;wf.Q.value=1.1
windGain=ctx.createGain();windGain.gain.value=0
wSrc.connect(wf);wf.connect(windGain);windGain.connect(master);wSrc.start()

// Cold-gas RCS thruster hiss
let rSrc=ctx.createBufferSource();rSrc.buffer=noiseBuf;rSrc.loop=true
let rf=ctx.createBiquadFilter();rf.type='highpass';rf.frequency.value=2600
rcsGain=ctx.createGain();rcsGain.gain.value=0
rSrc.connect(rf);rf.connect(rcsGain);rcsGain.connect(master);rSrc.start()

inited=true}catch{}}

function unlock(){init();if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{})}

function update(m,alt,spd,b){
if(!ctx||!inited)return
let t=ctx.currentTime
if(muted||!m||!['out','back'].includes(m.phase)){
subGain.gain.setTargetAtTime(0,t,.05)
engGain.gain.setTargetAtTime(0,t,.05)
windGain.gain.setTargetAtTime(0,t,.05)
rcsGain.gain.setTargetAtTime(0,t,.04)
lfoGain.gain.setTargetAtTime(0,t,.04);return}
let atmo=(b?.atm||0)>0?cl(1-alt/b.atm,0,1):0,burn=cl(m.burn||0,0,1)
subFilter.frequency.setTargetAtTime(85+burn*75+atmo*25,t,.07)
subGain.gain.setTargetAtTime(burn*(.18+.12*atmo),t,.06)
engFilter.frequency.setTargetAtTime(110+atmo*440+burn*160,t,.07)
engGain.gain.setTargetAtTime(burn*(.04+.15*atmo),t,.06)
lfoGain.gain.setTargetAtTime(burn*.02*(.3+.7*atmo),t,.06)
windGain.gain.setTargetAtTime(atmo*Math.min(1,(spd*spd)/130000)*.095,t,.07)
let rcsActive=!m.auto&&m.sub!=='pad'&&((m.turn||0)||(m.pitchIn||0)||(m.rollIn||0))?1:0
rcsGain.gain.setTargetAtTime(rcsActive*.032,t,.03)}

function playStage(){
unlock();if(!ctx||muted||!noiseBuf)return
try{
let t=ctx.currentTime
let s1=ctx.createBufferSource();s1.buffer=noiseBuf
let f1=ctx.createBiquadFilter();f1.type='lowpass';f1.frequency.setValueAtTime(240,t);f1.frequency.exponentialRampToValueAtTime(65,t+.18)
let g1=ctx.createGain();g1.gain.setValueAtTime(.24,t);g1.gain.exponentialRampToValueAtTime(.001,t+.19)
s1.connect(f1);f1.connect(g1);g1.connect(master);s1.start(t);s1.stop(t+.2)
let s2=ctx.createBufferSource();s2.buffer=noiseBuf
let f2=ctx.createBiquadFilter();f2.type='bandpass';f2.frequency.value=520;f2.Q.value=2.4
let g2=ctx.createGain();g2.gain.setValueAtTime(.14,t);g2.gain.exponentialRampToValueAtTime(.001,t+.09)
s2.connect(f2);f2.connect(g2);g2.connect(master);s2.start(t);s2.stop(t+.1)}catch{}}

function playChute(){
unlock();if(!ctx||muted||!noiseBuf)return
try{
let t=ctx.currentTime,s=ctx.createBufferSource();s.buffer=noiseBuf
let f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(280,t);f.frequency.exponentialRampToValueAtTime(920,t+.26);f.Q.value=1.2
let g=ctx.createGain();g.gain.setValueAtTime(.02,t);g.gain.linearRampToValueAtTime(.2,t+.06);g.gain.exponentialRampToValueAtTime(.001,t+.29)
s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+.3)}catch{}}

function playToggle(on=true){
unlock();if(!ctx||muted||!noiseBuf)return
try{
let t=ctx.currentTime,s=ctx.createBufferSource();s.buffer=noiseBuf
let f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=on?1400:950;f.Q.value=3.2
let g=ctx.createGain();g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.025)
s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+.03)}catch{}}

function stop(){
if(!ctx||!inited)return;let t=ctx.currentTime
subGain.gain.setTargetAtTime(0,t,.03);engGain.gain.setTargetAtTime(0,t,.03)
windGain.gain.setTargetAtTime(0,t,.03);rcsGain.gain.setTargetAtTime(0,t,.03);lfoGain.gain.setTargetAtTime(0,t,.02)}

function toggleMute(){muted=!muted;if(master&&ctx)master.gain.setTargetAtTime(muted?0:.75,ctx.currentTime,.03);return muted}
return {unlock,update,playStage,playChute,playToggle,toggleMute,isMuted:()=>muted,stop}
})()

const Flight3D=(()=>{
const T=THREE,tau=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v))
let renderer=null,scene=null,cam=null,sun=null,amb=null,engLight=null,fog=null
let skyStars=null,planetMesh=null,atmoMesh=null,planetBodyKind=''
let terrainGroup=null,terrainMesh=null,padGroup=null,cloudGroup=null,terrainBodyKind=''
let shipFrame=null,shipGroup=null,shipSig='',shipMeta=null
let debrisMap=new Map(),puffs=[],lastDebrisCount=0,lastDebrisTime=-1,exhaustAcc=0
let camYaw=.32,camPitch=.16,camDist=34,camDistCur=34,lastW=0,lastH=0,lastDpr=0
let planetTextures={},terrainTextures={},glowTex=null,smokeTex=null,cloudTex=null,earthCloudTex=null,metalTex=null,metalDarkTex=null,concreteTex=null
const MAP_SCALE=1e-5,MAX_TRAJ_PTS=220
let mapScene=null,mapCam=null,mapEarth=null,mapMoon=null,mapMoonSoi=null,mapMoonOrbit=null
let mapBodies=new Map(),mapSunGlow=null,atlasStar=null
// Phones get the cheaper sky and star paths.
const lowPower=typeof navigator!=='undefined'&&(navigator.maxTouchPoints>0||!!globalThis.matchMedia?.('(pointer:coarse)')?.matches)
// The atlas draws the star smaller than its mission radius. Space.SUN.r and every orbit stay as they are.
const SUN_DRAW=.5
// The nebula ribbon lies along the circle SKY_DIP radians below the orbital plane, where the opening camera looks.
// SKY_TURN is its longitude offset, in thirds of a turn.
const SKY_DIP=.25,SKY_TURN=.245
let mapSky=null
let mapTrajLine=null,mapTrajPos=null
let mapEncSoi=null,mapEncDot=null,mapApDot=null,mapPeDot=null,mapTliRing=null
let mapYaw=Math.PI-.32,mapPitch=.28,mapDist=12.5,mapDistCur=12.5,mapTarget=new T.Vector3(),mapTargetCur=new T.Vector3(),mapFocusLast='',mapSnap=true
const _mP1=new T.Vector3(),_mP2=new T.Vector3(),_mProj=new T.Vector3(),_qInvEarth=new T.Quaternion()
const _mR=new T.Vector3(),_mV=new T.Vector3(),_mH=new T.Vector3(),_mE=new T.Vector3(),_mPH=new T.Vector3(),_mQH=new T.Vector3()
let ringTextures={}

// Reusable scratch math objects (zero per-frame heap churn)
const _bgDark=new T.Color(0x04070d),_bgEarth=new T.Color(0x5ea2e8),_bgMars=new T.Color(0x8e4c34),_bgWork=new T.Color()
const _vU=new T.Vector3(),_vN=new T.Vector3(),_vE=new T.Vector3(),_vRefZ=new T.Vector3(0,0,1),_vRefX=new T.Vector3(1,0,0)
const _vThr=new T.Vector3(),_vVel=new T.Vector3(),_mBasis=new T.Matrix4()
const _qFrame=new T.Quaternion(),_qFrameInv=new T.Quaternion(),_qCraft=new T.Quaternion(),_qLocal=new T.Quaternion()
const _qHome=new T.Quaternion(),_qPlanetSpin=new T.Quaternion(),_ePlanet=new T.Euler(0,0,0,'XYZ'),_vUpY=new T.Vector3(0,1,0),_vHome=new T.Vector3(),_vSunLocal=new T.Vector3()
let homeCellId=null,homeLocalR=1

function getGlowTex(){
if(glowTex)return glowTex
if(typeof document==='undefined')return null
let c=document.createElement('canvas');c.width=128;c.height=128
let g=c.getContext('2d'),gr=g.createRadialGradient(64,64,2,64,64,62)
gr.addColorStop(0,'rgba(255,255,255,1)')
gr.addColorStop(.22,'rgba(255,235,175,.85)')
gr.addColorStop(.55,'rgba(255,140,48,.32)')
gr.addColorStop(1,'rgba(255,90,10,0)')
g.fillStyle=gr;g.fillRect(0,0,128,128)
glowTex=new T.CanvasTexture(c);glowTex.colorSpace=T.SRGBColorSpace
return glowTex}

function getSmokeTex(){
if(smokeTex)return smokeTex
if(typeof document==='undefined')return null
let c=document.createElement('canvas');c.width=128;c.height=128
let g=c.getContext('2d')
for(let [cx,cy,r,al] of [[64,64,46,.55],[48,58,34,.4],[78,60,32,.38],[60,78,34,.38],[64,46,30,.35]]){
let gr=g.createRadialGradient(cx,cy,2,cx,cy,r)
gr.addColorStop(0,`rgba(255,255,255,${al})`);gr.addColorStop(.55,`rgba(235,240,248,${al*.45})`);gr.addColorStop(1,'rgba(220,228,238,0)')
g.fillStyle=gr;g.beginPath();g.arc(cx,cy,r,0,tau);g.fill()}
smokeTex=new T.CanvasTexture(c);smokeTex.colorSpace=T.SRGBColorSpace
return smokeTex}

function getCloudTex(){
if(cloudTex)return cloudTex
if(typeof document==='undefined')return null
let c=document.createElement('canvas');c.width=256;c.height=128
let g=c.getContext('2d')
for(let [cx,cy,rx,ry,al] of [[128,68,90,34,.58],[82,72,58,28,.45],[172,72,60,28,.45],[118,50,52,26,.5],[146,56,48,25,.42]]){
let gr=g.createRadialGradient(cx,cy,4,cx,cy,rx)
gr.addColorStop(0,`rgba(255,255,255,${al})`);gr.addColorStop(.6,`rgba(240,247,255,${al*.4})`);gr.addColorStop(1,'rgba(235,245,255,0)')
g.save();g.translate(cx,cy);g.scale(1,ry/rx);g.fillStyle=gr;g.beginPath();g.arc(0,0,rx,0,tau);g.fill();g.restore()}
cloudTex=new T.CanvasTexture(c);cloudTex.colorSpace=T.SRGBColorSpace
return cloudTex}

function makeMetalPanelTex(dark=false){
let k=dark?'dark':'light'
if(k==='light'&&metalTex)return metalTex
if(k==='dark'&&metalDarkTex)return metalDarkTex
if(typeof document==='undefined')return null
let c=document.createElement('canvas');c.width=512;c.height=512
let g=c.getContext('2d')
let gr=g.createLinearGradient(0,0,512,0)
if(dark){gr.addColorStop(0,'#8d96a2');gr.addColorStop(.3,'#c5ced8');gr.addColorStop(.5,'#e2e8f0');gr.addColorStop(.75,'#aab4c0');gr.addColorStop(1,'#848d99')}
else{gr.addColorStop(0,'#b8c2ce');gr.addColorStop(.28,'#eef4fa');gr.addColorStop(.48,'#ffffff');gr.addColorStop(.75,'#d4dde7');gr.addColorStop(1,'#adb7c4')}
g.fillStyle=gr;g.fillRect(0,0,512,512)
g.strokeStyle=dark?'rgba(25,32,42,.35)':'rgba(40,54,72,.22)';g.lineWidth=2
for(let y=64;y<512;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke()}
for(let x=128;x<512;x+=128){g.beginPath();g.moveTo(x,0);g.lineTo(x,512);g.stroke()}
g.fillStyle=dark?'rgba(235,244,255,.22)':'rgba(255,255,255,.45)'
for(let y=8;y<512;y+=64)for(let x=16;x<512;x+=32)g.fillRect(x,y,2,2)
let tex=new T.CanvasTexture(c);tex.wrapS=T.RepeatWrapping;tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace
return k==='dark'?(metalDarkTex=tex):(metalTex=tex)}

function makeConcreteTex(){
if(concreteTex)return concreteTex
if(typeof document==='undefined')return null
let c=document.createElement('canvas');c.width=512;c.height=512
let g=c.getContext('2d'),hVal=(x,y,s)=>{let n=Math.sin(x*12.9898+y*78.233+s)*43758.5453;return n-Math.floor(n)}
g.fillStyle='#6c7480';g.fillRect(0,0,512,512)
for(let i=0;i<900;i++){
let v=Math.round(92+hVal(i,1,3)*34)
g.fillStyle=`rgba(${v},${v+4},${v+8},.24)`;g.fillRect(hVal(i,2,7)*512,hVal(i,3,11)*512,4+hVal(i,4,5)*12,4+hVal(i,5,9)*12)}
g.strokeStyle='rgba(36,42,50,.48)';g.lineWidth=2
for(let p=0;p<512;p+=64){g.beginPath();g.moveTo(p,0);g.lineTo(p,512);g.moveTo(0,p);g.lineTo(512,p);g.stroke()}
g.strokeStyle='rgba(218,226,236,.16)';g.lineWidth=1
for(let p=2;p<512;p+=64){g.beginPath();g.moveTo(p,0);g.lineTo(p,512);g.moveTo(0,p);g.lineTo(512,p);g.stroke()}
for(let i=0;i<17000;i++){
g.fillStyle=i%2?'#17202a24':'#ffffff20';g.fillRect(hVal(i,1,1)*512,hVal(i,2,3)*512,1.5,1)}
for(let x=0;x<512;x+=64)for(let y=0;y<512;y+=64){
g.fillStyle='#151a2477';for(let dx of [5,59])for(let dy of [5,59])g.fillRect(x+dx,y+dy,2,2)}
concreteTex=new T.CanvasTexture(c);concreteTex.wrapS=T.RepeatWrapping;concreteTex.wrapT=T.RepeatWrapping;concreteTex.repeat.set(6,6);concreteTex.colorSpace=T.SRGBColorSpace
return concreteTex}

function getMats(){
if(getMats.c)return getMats.c
let mTex=makeMetalPanelTex(false),dTex=makeMetalPanelTex(true)
return getMats.c={
metal:new T.MeshStandardMaterial({map:mTex,color:0xe4ecf4,metalness:.52,roughness:.36}),
metalDark:new T.MeshStandardMaterial({map:dTex,color:0x606975,metalness:.58,roughness:.44}),
shroud:new T.MeshStandardMaterial({map:mTex,color:0xb8c2ce,metalness:.55,roughness:.38}),
pod:new T.MeshStandardMaterial({map:dTex,color:0x6e7682,metalness:.46,roughness:.42}),
nozzle:new T.MeshStandardMaterial({color:0x2b313a,metalness:.75,roughness:.3}),
amber:new T.MeshStandardMaterial({color:0xf7b948,metalness:.4,roughness:.4}),
glass:new T.MeshStandardMaterial({color:0x55ccf2,emissive:0x174860,roughness:.15,metalness:.3}),
drillOn:new T.MeshStandardMaterial({color:0x53d4ab,roughness:.45}),
drillOff:new T.MeshStandardMaterial({color:0xe59c3c,roughness:.45}),
throat:new T.MeshBasicMaterial({color:0xffdd88,blending:T.AdditiveBlending,transparent:true,opacity:.95,depthWrite:false}),
flameOut:new T.MeshBasicMaterial({color:0xff7f24,blending:T.AdditiveBlending,transparent:true,opacity:.52,depthWrite:false}),
flameMid:new T.MeshBasicMaterial({color:0xffcb66,blending:T.AdditiveBlending,transparent:true,opacity:.72,depthWrite:false}),
flameCore:new T.MeshBasicMaterial({color:0xfff9e6,blending:T.AdditiveBlending,transparent:true,opacity:.92,depthWrite:false}),
flameVac:new T.MeshBasicMaterial({color:0x9ebcff,blending:T.AdditiveBlending,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide}),
plasma:new T.MeshBasicMaterial({color:0xff6e2e,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),
chuteRed:new T.MeshStandardMaterial({color:0xeb5e3d,roughness:.75,side:T.DoubleSide}),
chuteWhite:new T.MeshStandardMaterial({color:0xf4f7fb,roughness:.75,side:T.DoubleSide}),
cord:new T.LineBasicMaterial({color:0xdbe5f0,transparent:true,opacity:.85})}}

function makeLandscapeTex(kind){
let k='land_'+kind
if(terrainTextures[k])return terrainTextures[k]
if(typeof document==='undefined')return null
let c=document.createElement('canvas');c.width=256;c.height=256
let g=c.getContext('2d');if(!g?.createImageData)return null
let img=g.createImageData(256,256),d=img.data
let h2=(x,y,s)=>{let n=Math.sin((x&255)*12.9898+(y&255)*78.233+s)*43758.5453;return n-Math.floor(n)}
let per=(x,y,kPeriod,s)=>{
let fx=x*kPeriod,fy=y*kPeriod,ix=Math.floor(fx),iy=Math.floor(fy),ax=fx-ix,ay=fy-iy
ax=ax*ax*(3-2*ax);ay=ay*ay*(3-2*ay)
let x0=(ix%kPeriod+kPeriod)%kPeriod,x1=(x0+1)%kPeriod,y0=(iy%kPeriod+kPeriod)%kPeriod,y1=(y0+1)%kPeriod
let a=h2(x0,y0,s),b=h2(x1,y0,s),c0=h2(x0,y1,s),d0=h2(x1,y1,s)
return (a*(1-ax)+b*ax)*(1-ay)+(c0*(1-ax)+d0*ax)*ay}
let pal=kind==='mars'?[[162,74,42],[204,108,68],[122,52,28]]:
  kind==='moon'?[[120,126,136],[152,158,168],[88,94,104]]:
  kind==='venus'?[[188,144,68],[224,178,94],[150,112,52]]:
  kind==='rock'?[[134,124,114],[164,152,140],[98,90,84]]:
  [[96,144,82],[124,166,98],[70,114,66]]
for(let j=0;j<256;j++)for(let i=0;i<256;i++){
let u=i/256,v=j/256
let n=per(u,v,8,3)*.45+per(u,v,16,7)*.3+per(u,v,32,11)*.16+per(u,v,64,19)*.09
let idx=(j*256+i)*4,t=cl((n-.25)*1.7,0,1),grain=(h2(i,j,29)-.5)*16
let r,gr,b
if(t<.5){let f=t*2;r=pal[2][0]*(1-f)+pal[0][0]*f;gr=pal[2][1]*(1-f)+pal[0][1]*f;b=pal[2][2]*(1-f)+pal[0][2]*f}
else{let f=(t-.5)*2;r=pal[0][0]*(1-f)+pal[1][0]*f;gr=pal[0][1]*(1-f)+pal[1][1]*f;b=pal[0][2]*(1-f)+pal[1][2]*f}
d[idx]=cl(Math.round(r+grain),0,255);d[idx+1]=cl(Math.round(gr+grain),0,255);d[idx+2]=cl(Math.round(b+grain),0,255);d[idx+3]=255}
g.putImageData(img,0,0)
let tex=new T.CanvasTexture(c);tex.wrapS=T.RepeatWrapping;tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace
return terrainTextures[k]=tex}

function worldSkin(kind){
const ramps={
rock:['302c3c','594958','927669','c39e81','ead4b0'],
moon:['252b40','495067','788399','abb4c4','eee9dd'],
mars:['552335','873835','bc5030','e58248','ffd9a3'],
venus:['844632','c57037','eba542','ffda84','fff5cd'],
jupiter:['804036','b36343','e29b69','f6cb99','fff1d8'],
saturn:['906953','c29367','dbb982','f1d698','fff1cf'],
uranus:['116082','208ba7','51c8d1','89e4df','d4fff1'],
neptune:['101d61','1c3ca1','286bdb','4ea6ff','bdeaff']}
let colors=(ramps[kind]||ramps.rock).map(h=>h.match(/../g).map(x=>parseInt(x,16)))
let seed=kind.split('').reduce((n,c)=>n*31+c.charCodeAt(0),19)>>>0
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
let g=canvas(1024,512),n=canvas(1024,512)
// Periodic octaves with a repeated border for a continuous longitude seam.
for(let i=0;i<7;i++){
let w=8<<i,h=w/2,q=canvas(w+2,h+2),im=q.createImageData(w+2,h+2)
for(let y=0;y<h+2;y++)for(let x=0;x<w+2;x++){
let j=(y*(w+2)+x)*4
im.data[j]=x<w?rand()*255:im.data[j-w*4];im.data[j+3]=255}
q.putImageData(im,0,0);n.globalAlpha=i?Math.pow(.66,i)*.53:1
n.drawImage(q.canvas,-1024/w,0,1024+2048/w,512)}
let noise=n.getImageData(0,0,1024,512).data
let sample=(x,y)=>noise[(((y&511)<<10)+(x&1023))*4]/255-.5
let gas=!['rock','mars','moon'].includes(kind),out=g.createImageData(1024,512),d=out.data
let storm=kind==='jupiter'||kind==='neptune',cy=kind==='jupiter'?306:204
for(let y=0;y<512;y++)for(let x=0;x<1024;x++){
let i=(y*1024+x)*4,a=sample(x,y),b=sample(x*3,y*3),t=.48+a*1.75+b*.44
if(gas){
let dx=(x-365)/74,dy=(y-cy+7*a+4*b+4*dx)/29,r=Math.sqrt(dx*dx+dy*dy)
let sw=storm?Math.exp(-r*r*.8):0
let v=y+(kind==='venus'?98:22)*a+5*b+sw*(dy*26+dx*9)
let stripe=Math.sin(v*.128+2*Math.sin(v*.046))*.21+Math.sin(v*.39)*.08+Math.cos(v*.065)*.12
t=.57+stripe*(kind==='uranus'?.37:kind==='venus'?.6:1)+a*.69+b*.27
if(storm&&r<1.5)t+=(1-r/1.5)*(.18*Math.sin(13*r+8*a+Math.atan2(dy,dx)*2)+.42*b-.58)
}else t=Math.round(t*15)/15+.45*b
let polar=Math.abs(y-256)/256
t=cl(t,0,.999)*4
let k=Math.floor(t),f=t-k,ice=kind==='mars'?cl((polar+.2*a-.83)*14,0,1):0
for(let j=0;j<3;j++)d[i+j]=((1-f)*colors[k][j]+f*colors[k+1][j])*(1-ice)+ice*(240+j*6)
d[i+3]=255}
g.putImageData(out,0,0)
if(!gas)for(let i=0;i<(kind==='mars'?85:460);i++){
let r=1+Math.pow(rand(),5)*19,x=rand()*1024,y=30+rand()*452
for(let u of [x,x-1024,x+1024]){
if(u+r<0||u-r>1024)continue
let grad=g.createRadialGradient(u,y,0,u,y,r)
;['#211c3030','#1c102865','#fff4ca80','#ffffff00'].forEach((c,j)=>grad.addColorStop([0,.65,.81,1][j],c))
g.fillStyle=grad;g.fillRect(u-r,y-r,r*2,r*2)}}
let tex=new T.CanvasTexture(g.canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping
tex.userData.rocky=!gas
return tex}
function worldModel(tex,selfLit=false){
let rocky=tex.userData.rocky
let geo=new T.SphereGeometry(1,128,80)
if(rocky){
let pos=geo.attributes.position
for(let i=0;i<pos.count;i++){
let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
let h=.004*Math.sin(x*17+y*11)*Math.cos(z*23-y*18)+.002*Math.sin(z*53+x*39)
pos.setXYZ(i,x*(1+h),y*(1+h),z*(1+h))}
geo.computeVertexNormals()}
// On the system map the star alone lights a world, so it has a day side and a night side.
// A cold floor of its own colours keeps the night side readable against the sky. The close flight view keeps its self-lit look.
return new T.Mesh(geo,new T.MeshStandardMaterial({map:tex,roughness:.93,emissiveMap:tex,emissive:selfLit?0x777b8e:0x45547a,...(rocky?{bumpMap:tex,bumpScale:.003,flatShading:true}:{})}))}
// The star's own clock. It runs in real time, whether or not the orbits are paused. A capture can pin it.
const starClock=()=>globalThis.seleneSunClock??performance.now()*.001
// Radius in device pixels of a sphere of `size` world units at the place of `obj`, as `camera` draws it into `output`.
const _diskAt=new T.Vector3(),_diskBuf=new T.Vector2()
function diskPixels(obj,size,output,camera){
const lens=camera.projectionMatrix.elements[5],depth=-_diskAt.setFromMatrixPosition(obj.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z
return size*lens*output.getDrawingBufferSize(_diskBuf).y*.5/(camera.isPerspectiveCamera?Math.max(size,depth):1)}
const SOLAR_NOISE=`
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 p){
vec3 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec3 d=vec3(1,0,0);
return mix(mix(mix(hash(a),hash(a+d),f.x),mix(hash(a+d.yxz),hash(a+vec3(1,1,0)),f.x),f.y),
mix(mix(hash(a+d.yzx),hash(a+vec3(1,0,1)),f.x),mix(hash(a+vec3(0,1,1)),hash(a+1.),f.x),f.y),f.z);}`
// A self-lit sphere with a procedural photosphere: white-hot centre, gold, then deep orange at the limb,
// convection cells that boil, a few spot groups and brighter patches, all turning slowly about the pole.
// Detail follows the size on screen. `grain` is the disk radius in device pixels: below about 20 only the
// limb gradient is left, cells come in above that, fine cells and spots once the disk is large.
function solarModel(radius){
let mat=new T.ShaderMaterial({uniforms:{clock:{value:0},grain:{value:60}},vertexShader:`
varying vec3 v,n,eye;
void main(){v=normal;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);eye=-p.xyz;gl_Position=projectionMatrix*p;}`,
fragmentShader:`
varying vec3 v,n,eye;uniform float clock,grain;
${SOLAR_NOISE}
vec3 hash3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
// 1 inside a convection cell, 0 in the dark lane between two cells. The cell centres wander with time.
float cells(vec3 p,float t){
 vec3 a=floor(p),f=fract(p);float near=8.,next=8.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){
  vec3 g=vec3(float(i),float(j),float(k)),r=g+.5+.4*sin(t+6.2831*hash3(a+g))-f;
  float d=dot(r,r);
  if(d<near){next=near;near=d;}else if(d<next)next=d;}
 return smoothstep(0.,.5,sqrt(next)-sqrt(near));}
// A spot group at c on the unit sphere: one dark core and two smaller ones beside it. Returns the distance to the
// nearest core in units of its size, so 0 is the middle of a spot and 1 its outer edge.
float group(vec3 q,vec3 c,float size){
 vec3 e=normalize(cross(c,vec3(.3,1.,.2))),f=cross(c,e);
 vec2 uv=vec2(dot(q-c,e),dot(q-c,f))/size;
 float d=min(length(uv),min(length(uv-vec2(1.7,.5))*1.8,length(uv+vec2(1.3,1.))*2.4));
 return dot(q,c)>0.?d:9.;}
vec3 ramp(float t){
 vec3 c=mix(vec3(.46,.06,.01),vec3(.93,.26,.03),smoothstep(.10,.38,t));
 c=mix(c,vec3(1.,.52,.07),smoothstep(.36,.58,t));
 c=mix(c,vec3(1.,.78,.26),smoothstep(.56,.78,t));
 c=mix(c,vec3(1.,.94,.66),smoothstep(.76,1.,t));
 return mix(c,vec3(1.,1.,.93),smoothstep(1.,1.25,t));}
void main(){
 vec3 p=normalize(v);float mu=max(0.,dot(normalize(n),normalize(eye)));
 float turn=clock*.011,cs=cos(turn),sn=sin(turn);
 vec3 q=vec3(p.x*cs-p.z*sn,p.y,p.x*sn+p.z*cs);
 float coarse=smoothstep(20.,46.,grain),fine=smoothstep(60.,130.,grain),marks=smoothstep(24.,56.,grain);
 // Limb darkening carries the volume: the heat falls from the centre to the rim.
 // A small disk stays hotter to its edge, so at a distance it reads as a light and not as an orange ball.
 float far=1.-smoothstep(26.,58.,grain);
 float heat=mix(.36+.74*pow(mu,1.4),.68+.56*mu,far);
 // Large slow mottling, then the cells.
 float m=.6*noise(q*2.3+vec3(0.,clock*.021,0.))+.4*noise(q*5.3-vec3(clock*.034,0.,0.));
 heat*=.86+.28*m;
 float g=cells(q*9.+m*.8,clock*.5);
 ${lowPower?'':'g=mix(g,cells(q*5.3+1.9,clock*.36),.35);'}
 heat*=mix(1.,.83+.21*g,coarse);
 ${lowPower?'':'heat*=mix(1.,.87+.17*cells(q*21.+3.7,clock*.8),fine*(.35+.65*mu));'}
 // Four small spot groups ride round with the surface, so one or two are in view at a time.
 float d=min(min(group(q,vec3(.56,.31,.77),.068),group(q,vec3(-.71,-.27,.65),.052)),min(group(q,vec3(-.36,.35,-.86),.06),group(q,vec3(.76,-.21,-.61),.047)));
 heat+=marks*.07*(1.-smoothstep(1.,3.2,d));
 // A thin hot line right at the limb, at least a pixel and a half wide.
 float rim=(1.-sqrt(max(0.,1.-mu*mu)))*grain;
 heat+=.2*(1.-smoothstep(0.,max(1.5,.035*grain),rim));
 vec3 col=ramp(heat);
 col=mix(col,vec3(.66,.27,.05),marks*.75*(1.-smoothstep(.62,1.,d)));
 col=mix(col,vec3(.24,.07,.02),marks*.9*(1.-smoothstep(.22,.56,d)));
 // Fading out, the star is added to the sky and melts from the rim inwards. It never turns into a dark disk.
 gl_FragColor=vec4(col,1.);}`})
// The disk is small on screen most of the time. A dense sphere there is all sub-pixel triangles, and each of them
// runs the surface shader for a whole pixel block, so the mesh is kept coarse.
let m=new T.Mesh(new T.SphereGeometry(radius,lowPower?40:64,lowPower?26:40),mat)
m.onBeforeRender=(output,scene,camera)=>{
mat.uniforms.clock.value=starClock()
mat.uniforms.grain.value=diskPixels(m,radius*m.matrixWorld.getMaxScaleOnAxis(),output,camera)}
return m}
// Fraction of a unit solar disk not occulted by a disk of radius r.
function exposedDisk(d,r){
if(d>=1+r)return 1
if(d<=Math.abs(1-r))return r>=1?0:1-r*r
let a=cl((d*d+1-r*r)/(2*d),-1,1),b=cl((d-a)/r,-1,1)
return cl(1-(Math.acos(a)+r*r*Math.acos(b)-d*Math.sqrt(1-a*a))/Math.PI,0,1)}
let glassScene,glassCam
function drawGlass(output){
if(!glassScene?.visible)return
let clear=output.autoClear
try{output.autoClear=false;output.render(glassScene,glassCam)}finally{output.autoClear=clear}}
function solarOptics(){
glassScene=new T.Scene();glassCam=new T.Camera()
let u={source:{value:new T.Vector2()},aspect:{value:1},radius:{value:0},openDisk:{value:1},power:{value:1},edge:{value:new T.Vector2()}}
let glass=new T.ShaderMaterial({uniforms:u,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,depthWrite:false,depthTest:false,
vertexShader:`varying vec2 screen;void main(){screen=position.xy;gl_Position=vec4(screen,0.,1.);}`,
fragmentShader:`
varying vec2 screen;
uniform vec2 source,edge;
uniform float aspect,radius,openDisk,power;
float glare(vec2 v){return 1./(1.+dot(v,v));}
float blade(vec2 v,float w){return exp(-abs(v.y)/w-abs(v.x)*3.7);}
void main(){
 vec2 p=screen*vec2(aspect,1.),q=p-source;
 float s=max(.03,radius);
 float light=sqrt(openDisk),partial=4.*openDisk*(1.-openDisk);
 float glint=partial*partial*(1.-openDisk)*1.65;
 vec2 v=p-edge;
 vec3 warm=vec3(1.,.7,.38);
 // One soft veil over the frame, bodies included. No ghost rings, no streak.
 vec3 c=warm*(.07*glare(q/(2.4*s))+.05*glare(q/(7.*s)))*light;
 // Diamond ring while a body is uncovering the star.
 c+=vec3(1.,.9,.72)*glint*(1.28*glare(v/.027)+.42*glare(v/.09)+.7*blade(v,.004));
 mat2 turn=mat2(.5,.866,-.866,.5);
 c+=warm*.4*glint*(blade(turn*v,.003)+blade(v*turn,.003));
 // The pass is additive over an opaque sky, alpha only matters on the flight canvas.
 // A little noise breaks the steps of the veil on the dark sky.
 vec3 rgb=clamp(c*power+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,0.,1.);
 gl_FragColor=vec4(rgb,max(rgb.r,max(rgb.g,rgb.b)));
}`})
let plane=new T.Mesh(new T.PlaneGeometry(2,2),glass);plane.frustumCulled=false;glassScene.add(plane)
// Light around the star, in units of the drawn disk radius, added to the frame. From the limb outwards: a thin hot
// rim, a tight gold glow, a wider orange one, and streamers of uneven length that drift. The quad stands just in
// front of the sphere, so a soft bloom also falls on the middle of the disk. Up close two plasma arcs lift off the limb.
// Everything is gone by the edge of the quad.
let corona=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
uniforms:{intensity:{value:1},clock:{value:0},span:{value:16},grain:{value:60}},
vertexShader:`varying vec2 offset;uniform float span;
void main(){
 // Away from the middle of the frame a sphere is drawn as an ellipse. The quad therefore faces the star along the
 // line of sight and not the screen: a circle on it is a cone round that line, as the outline of the sphere is, so
 // the mask, the rim and the glow keep to the true limb anywhere in the frame.
 vec3 c=(modelViewMatrix*vec4(0.,0.,0.,1.)).xyz;
 float far=length(c),size=length(modelMatrix[0].xyz),ball=size/span;
 vec3 back=-c/far,ex=normalize(cross(vec3(0.,1.,0.),back)),ey=cross(back,ex);
 // The outline is where the sight line touches the sphere, a little nearer than its centre.
 offset=position.xy*span*sqrt(max(0.,1.-ball*ball/(far*far)));
 // Drawn just in front of the sphere, shrunk towards the eye so that it covers the same part of the frame.
 vec3 p=(c+(ex*position.x+ey*position.y)*size)*(1.-min(ball*1.03,far*.5)/far);
 gl_Position=projectionMatrix*vec4(p,1.);
}`,fragmentShader:`varying vec2 offset;uniform float intensity,clock,span,grain;
${SOLAR_NOISE}
// A loop of plasma standing on the limb at angle ang: w is its half-width along the limb, h its height.
float arc(vec2 p,float ang,float w,float h,float thick){
 float c=cos(ang),s=sin(ang);vec2 q=vec2(c*p.x+s*p.y-.985,c*p.y-s*p.x);
 float d=abs(length(vec2(q.y/w,q.x/h))-1.)*min(w,h),up=q.x/h;
 return (exp(-d/thick)+.22*exp(-d/(thick*5.)))*smoothstep(-.03,.08,up)*(1.-.5*smoothstep(0.,1.,up));}
void main(){
 float r=length(offset),edge=span*.5;
 if(r>=edge)discard;
 float s=r-1.,o=max(0.,s),a=atan(offset.y,offset.x),t=clock;
 vec2 dir=offset/max(r,1e-4);
 // Broad lobes decide how far the light reaches in each direction. Finer strands bend a little as they leave.
 float lobe=noise(vec3(dir*1.3+7.,t*.03)),reach=.4+3.2*lobe*lobe;
 float bent=a+.2*o*(lobe-.5)+.12*sin(o*1.1+lobe*9.);
 vec2 way=vec2(cos(bent),sin(bent));
 float strand=noise(vec3(way*4.3,t*.05-o*.2+3.));
 ${lowPower?'':'strand*=.75+.5*noise(vec3(way*9.5,o*.45-t*.08));'}
 float stream=(.18+1.5*lobe*lobe)*(.3+1.25*strand)*exp(-o/reach);
 // A small disk gets a tighter, stronger glow, so it still reads as a light and not as a dot.
 float small=1.-smoothstep(14.,58.,grain);
 float tight=(.34+.5*small)*exp(-o*3.3),wide=(.26+.2*small)*exp(-o*.7);
 vec3 gold=vec3(1.,.86,.52),orange=vec3(1.,.52,.17),ember=vec3(.92,.30,.10);
 vec3 c=mix(vec3(1.,.66,.28),gold,small)*tight+mix(orange,ember,smoothstep(1.,5.,o))*wide;
 c+=mix(gold,orange,smoothstep(0.,2.2,o))*.34*stream;
 // The rim line is at least a pixel and a half wide.
 float line=max(1.5/grain,.011);
 c+=vec3(1.,.42,.12)*.45*exp(-o/line);
 // None of this falls on the disk: light added to its orange limb would clip to a yellow ring. The last pixel inside
 // the outline is half sky, because the edge of the sphere is smoothed, so it gets red alone: it fills the dull gap
 // and cannot turn the limb yellow.
 c=mix(vec3(.6,.06,0.)*smoothstep(-1.5/grain,-.5/grain,s),c,smoothstep(-.5*line,.5*line,s));
 // Bloom over the disk: the centre burns towards white.
 c+=vec3(1.,.93,.78)*(.17+.2*small)*pow(max(0.,1.-r*r),1.3);
 float loops=smoothstep(20.,46.,grain);
 if(loops>0.){
  float breath=1.+.07*sin(t*.31);
  c+=loops*vec3(1.,.46,.16)*(.8*arc(offset,.83,.12,.36*breath,max(line*.55,.007))+.7*arc(offset,3.62,.08,.11/breath,max(line*.5,.006)));}
 // Where the layers add up past full brightness the colour keeps its hue, so the rim stays orange and does not clip to yellow.
 c/=max(1.,max(c.r,c.g));
 c*=(1.-smoothstep(edge*.45,edge,r))*intensity;
 // A little noise breaks the steps of the long gradient on the dark sky.
 c+=(hash(vec3(gl_FragCoord.xy,1.7))-.5)/255.;
 gl_FragColor=vec4(max(c,0.),1.);
}`})
mapSunGlow=new T.Mesh(new T.PlaneGeometry(1,1),corona)
mapSunGlow.onBeforeRender=(output,scene,camera)=>{
corona.uniforms.clock.value=starClock()
corona.uniforms.grain.value=diskPixels(mapSunGlow,mapSunGlow.scale.x/corona.uniforms.span.value,output,camera)}
mapScene.add(mapSunGlow)
// The star is drawn wherever atlasStar stands: at the centre of the map, or where overview() has moved it for the frame.
return (local,drawn,span=lowPower?12:16,gain=1)=>{
let at=atlasStar.position,p=at.clone().project(mapCam),d=mapCam.position.length(),sr=drawn||E.SUN.r*MAP_SCALE
let focal=mapCam.projectionMatrix.elements[5],aspect=mapCam.aspect
let depth=-at.clone().applyMatrix4(mapCam.matrixWorldInverse).z
let radius=sr*focal/Math.max(sr,depth),fraction=1,largest=0
let source=u.source.value.set(p.x*aspect,p.y)
u.aspect.value=aspect;u.radius.value=radius;u.edge.value.copy(source)
let power=cl((1.28-Math.max(Math.abs(p.x),Math.abs(p.y)))*2.4,0,1)*cl((d-60)/110,0,1)*cl(2500/d,0,1)
if(p.z>1||p.z< -1||depth<=0)power=0
if(power>0)for(let [id,{mesh,def}] of [...mapBodies,['moon',{mesh:mapMoon,def:E.MOON}]]){
let v=mesh.position.clone().project(mapCam)
// The live globe is drawn over the sky at its own size, so it hides the star whenever they overlap on screen.
if(!(local&&id==='earth')&&(v.z>=p.z||v.z< -1))continue
let x=v.x,y=v.y,r=def.r*MAP_SCALE*focal/(-mesh.position.clone().applyMatrix4(mapCam.matrixWorldInverse).z)
if(local&&(id==='earth'||id==='moon'))({x,y,r}=local(id))
let dx=(p.x-x)*aspect,dy=p.y-y,h=Math.hypot(dx,dy)
let visible=exposedDisk(h/radius,r/radius)
fraction*=visible
if(1-visible>largest&&h>1e-6){
largest=1-visible;u.edge.value.set(x*aspect+dx*r/h,y+dy*r/h)}}
u.openDisk.value=fraction;u.power.value=power*gain
glassScene.visible=power*fraction>.00001
corona.uniforms.span.value=span
mapSunGlow.position.copy(at);mapSunGlow.scale.setScalar(sr*span);mapSunGlow.visible=gain>.004
corona.uniforms.intensity.value=(.26+.74*Math.sqrt(fraction))*gain
}}
let updateOptics
function makePlanetTex(kind){
if(kind!=="earth"&&typeof document!=="undefined")return planetTextures[kind]??(planetTextures[kind]=worldSkin(kind))
if(planetTextures[kind])return planetTextures[kind]
if(typeof document==='undefined')return null
let c=document.createElement('canvas');c.width=1024;c.height=512
let g=c.getContext('2d'),hVal=(x,y,s)=>{let n=Math.sin(x*12.9898+y*78.233+s)*43758.5453;return n-Math.floor(n)}
if(kind==='earth'){
let gr=g.createLinearGradient(0,0,0,512)
gr.addColorStop(0,'#17508c');gr.addColorStop(.5,'#1e64ad');gr.addColorStop(1,'#16487d')
g.fillStyle=gr;g.fillRect(0,0,1024,512)
for(let i=0;i<140;i++){
let cx=hVal(i,1,3)*1024,cy=60+hVal(i,2,7)*392,rx=28+hVal(i,3,11)*85,ry=18+hVal(i,4,13)*48
g.fillStyle=i%4===0?'#8c8754':i%2?'#397c46':'#4d9152'
g.beginPath();g.ellipse(cx,cy,rx,ry,hVal(i,5,9)*3,0,tau);g.fill()}
g.fillStyle='rgba(236,246,255,.58)';g.fillRect(0,0,1024,20);g.fillRect(0,492,1024,20)
}
let gas=['jupiter','saturn','uranus','neptune'].includes(kind)
let pixels=g.getImageData(0,0,1024,512),data=pixels.data,src=data.slice()
for(let x=0;x<1024;x++){
let wave=Math.sin(x*tau/1024*4)+.38*Math.sin(x*tau/1024*13)
for(let y=0;y<512;y++){
let u=x*4+y*4096,v=u+4096*Math.round(wave*(gas?4:1)*Math.sin(y*.048))
let light=1+(hVal(x,y,17)-.5)*(gas?.03:.12)+.045*Math.sin((y+wave*4)*.36)
for(let k=0;k<3;k++)data[u+k]=(src[v+k]??src[u+k])*light}}
g.putImageData(pixels,0,0)
let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
return planetTextures[kind]=tex}

function makeRingTex(kind){
if(ringTextures[kind])return ringTextures[kind]
if(typeof document==='undefined')return null
let c=document.createElement('canvas');c.width=256;c.height=16
let g=c.getContext('2d')
let gr=g.createLinearGradient(0,0,256,0)
if(kind==='uranus'){
gr.addColorStop(0,'rgba(140,228,242,0)');gr.addColorStop(.25,'rgba(155,232,245,.32)');gr.addColorStop(.5,'rgba(120,210,228,.08)');gr.addColorStop(.78,'rgba(165,240,250,.38)');gr.addColorStop(1,'rgba(140,228,242,0)')
}else{
gr.addColorStop(0,'rgba(235,212,168,0)');gr.addColorStop(.18,'rgba(218,188,136,.52)');gr.addColorStop(.44,'rgba(244,224,182,.82)');gr.addColorStop(.56,'rgba(240,215,170,.72)');gr.addColorStop(.62,'rgba(40,34,26,.08)');gr.addColorStop(.68,'rgba(228,200,152,.65)');gr.addColorStop(.92,'rgba(204,174,126,.35)');gr.addColorStop(1,'rgba(235,212,168,0)')}
g.fillStyle=gr;g.fillRect(0,0,256,16)
for(let i=0;i<256;i++){g.globalCompositeOperation="source-atop";g.fillStyle=i%13===0?"#30203177":i%3===0?"#ffffff32":"#43201614";g.fillRect(i,0,1,16)}
let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
return ringTextures[kind]=tex}

function makePlanetRing(innerR,outerR,kind,tilt=.42){
let geo=new T.RingGeometry(innerR,outerR,192,1)
let pos=geo.attributes.position,uv=geo.attributes.uv
for(let i=0;i<pos.count;i++){
let rx=pos.getX(i),ry=pos.getY(i),r=Math.hypot(rx,ry)
uv.setXY(i,cl((r-innerR)/Math.max(.001,outerR-innerR),0,1),.5)}
let tex=makeRingTex(kind)
let m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,color:tex?0xffffff:(kind==='uranus'?0x9ce8f5:0xe6cca0),transparent:true,opacity:.92,side:T.DoubleSide,depthWrite:false}))
m.rotation.x=Math.PI*.5+tilt
return m}

function makeEarthCloudTex(){
if(earthCloudTex)return earthCloudTex
if(typeof document==='undefined')return null
let c=document.createElement('canvas');c.width=1024;c.height=512
let g=c.getContext('2d'),hVal=(x,y,s)=>{let n=Math.sin(x*12.9898+y*78.233+s)*43758.5453;return n-Math.floor(n)}
g.clearRect(0,0,1024,512)
for(let i=0;i<150;i++){
let cx=hVal(i,1,3)*1024,cy=34+hVal(i,2,7)*444,rx=28+hVal(i,3,11)*92,ry=6+hVal(i,4,13)*18
let al=.12+hVal(i,5,17)*.22
let gr=g.createRadialGradient(cx,cy,2,cx,cy,rx)
gr.addColorStop(0,`rgba(255,255,255,${al})`);gr.addColorStop(.6,`rgba(240,248,255,${al*.45})`);gr.addColorStop(1,'rgba(240,248,255,0)')
g.save();g.translate(cx,cy);g.scale(1,ry/rx);g.fillStyle=gr;g.beginPath();g.arc(0,0,rx,0,tau);g.fill();g.restore()}
earthCloudTex=new T.CanvasTexture(c);earthCloudTex.colorSpace=T.SRGBColorSpace;earthCloudTex.wrapS=T.RepeatWrapping
return earthCloudTex}

function makeFresnelHalo(r,g,b,mult,radius=1.078,sunlit=false){
// On the system map the star sits at the origin, so the air glows only on the day limb.
return new T.Mesh(new T.SphereGeometry(radius,64,40),new T.ShaderMaterial({
side:T.BackSide,transparent:true,depthWrite:false,
vertexShader:'varying vec3 v;varying float day;void main(){v=normalMatrix*normal;'+(sunlit?'vec3 c=modelMatrix[3].xyz;day=dot(c,c)>1e-6?dot(normalize(mat3(modelMatrix)*normal),-normalize(c)):1.;':'day=1.;')+'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 v;varying float day;void main(){gl_FragColor=vec4(${r},${g},${b},smoothstep(.0,.35,-v.z)*${mult}*(.06+.94*smoothstep(-.3,.45,day)));}`}))}

function makeSeleneCragTex(){
if(typeof cragMap!=='undefined'&&cragMap?.image?.data){
let tex=new T.DataTexture(cragMap.image.data,cragMap.image.width,cragMap.image.height)
tex.wrapS=tex.wrapT=T.RepeatWrapping
tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
return tex}
let fallback=new T.DataTexture(new Uint8Array([128,128,128,255, 140,128,120,255, 118,128,136,255, 128,128,128,255]),2,2)
fallback.wrapS=fallback.wrapT=T.RepeatWrapping;fallback.needsUpdate=true;return fallback}

function buildSeleneGlobeGroup(opts={}){
let grp=new T.Group(),relief=opts.reliefScale??.008
let uTide={value:0},uFade={value:opts.fadeMap??0},uSpot={value:new T.Vector3(0,0,1)},uSun={value:new T.Vector3(.55,.45,.7).normalize()},uNight={value:opts.nightFloor??.34},uCrags={value:makeSeleneCragTex()}
if(typeof globe!=='undefined'&&globe?.geometry?.attributes?.position&&globe?.geometry?.attributes?.color){
let rSrc=(typeof R==='number'&&R>100)?R:4000,invR=1/rSrc
let srcP=globe.geometry.attributes.position.array,srcC=globe.geometry.attributes.color.array
let srcSet=globe.geometry.attributes.settlement?.array,srcUpl=globe.geometry.attributes.uplift?.array
let vCount=(srcP.length/3)|0
let pArr=new Float32Array(srcP.length),cArr=new Float32Array(srcC),nArr=new Float32Array(srcP.length)
let setArr=new Float32Array(vCount),uplArr=new Float32Array(vCount)
for(let vi=0;vi<vCount;vi++){
let i=vi*3,px=srcP[i]*invR,py=srcP[i+1]*invR,pz=srcP[i+2]*invR,len=Math.hypot(px,py,pz)||1
let stVal=srcSet?srcSet[vi]:-1,upVal=srcUpl?srcUpl[vi]:0
let disp=1+Math.max(0,upVal)*relief
pArr[i]=px*disp;pArr[i+1]=py*disp;pArr[i+2]=pz*disp
nArr[i]=px/len;nArr[i+1]=py/len;nArr[i+2]=pz/len
setArr[vi]=stVal;uplArr[vi]=upVal}
let geo=new T.BufferGeometry()
geo.setAttribute('position',new T.BufferAttribute(pArr,3))
geo.setAttribute('normal',new T.BufferAttribute(nArr,3))
geo.setAttribute('color',new T.BufferAttribute(cArr,3))
geo.setAttribute('settlement',new T.BufferAttribute(setArr,1))
geo.setAttribute('uplift',new T.BufferAttribute(uplArr,1))
let gMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
gMat.customProgramCacheKey=()=>'selene_planet_v1'
gMat.onBeforeCompile=sh=>{
sh.uniforms.tide=uTide;sh.uniforms.lightSpot=uSpot;sh.uniforms.fadeMap=uFade;sh.uniforms.crags=uCrags
sh.uniforms.sunDir=uSun;sh.uniforms.nightFloor=uNight
sh.vertexShader='attribute float settlement,uplift; varying float zone,alt; varying vec3 loc;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nzone=settlement;alt=uplift;loc=position;')
sh.fragmentShader='varying float zone,alt; varying vec3 loc;uniform float fadeMap,tide,nightFloor;uniform vec3 lightSpot,sunDir;uniform sampler2D crags;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
if(zone>=0.){
vec3 n=normalize(loc);
vec2 uv=vec2(atan(n.z,n.x)*.159154943+.5,asin(clamp(n.y,-1.,1.))*.318309886+.5)*vec2(92.,46.);
vec3 tex=texture2D(crags,uv).rgb;
float ht=alt*(.17+tex.r*1.04)*(1.-smoothstep(.4,.94,zone+.25*(tex.r-.5))*.52);
vec3 terrainColor=mix(vec3(.17,.39,.18),vec3(.044,.20,.144),smoothstep(.025,.29,ht+tex.b*.1));
terrainColor=mix(terrainColor,vec3(.249,.296,.322),smoothstep(.25,.53,ht));
terrainColor=mix(terrainColor,vec3(.89,.95,1.),smoothstep(.60,.79,ht+tex.b*.052));
terrainColor*=.32+1.16*tex.g+.19*tex.b;
terrainColor=mix(terrainColor,vec3(.56,.51,.32),smoothstep(.8,.99,zone)*.58);
diffuseColor.rgb=mix(diffuseColor.rgb,terrainColor,max(fadeMap,smoothstep(.13,.54,ht)*.94));
}else{
vec3 normalW=normalize(loc);
vec2 oceanUV=vec2(atan(normalW.z,normalW.x)/6.2831853+.5,asin(clamp(normalW.y,-1.,1.))/3.1415926+.5)*vec2(130.,65.);
float t=tide;
vec3 seaNoise=texture2D(crags,oceanUV*.53).rgb;
vec2 surfaceUV=oceanUV*2.4+seaNoise.rg*.018;
float rough=texture2D(crags,surfaceUV+vec2(t*.003,-t*.007)).r;
vec3 curl=texture2D(crags,surfaceUV*vec2(1.4,2.7)+vec2(t*.011,t*.009)+rough*.012).rgb;
float swell=texture2D(crags,surfaceUV*vec2(3.4,10.)-vec2(t*.021,t*.008)).g;
float coastNoise=texture2D(crags,oceanUV*1.6).r;
float d=-zone-1.-(.008+.134*pow(seaNoise.r,2.)+.021*coastNoise+.005*sin(tide*1.3+rough*6.));
float depth=max(0.,d)*(.85+.28*seaNoise.b);
vec3 cobalt=vec3(.004,.038,.137),azure=vec3(.003,.202,.409),lagoon=vec3(.027,.585,.628),sand=vec3(.42,.86,.69);
vec3 water=mix(sand,lagoon,smoothstep(.0,.16,depth));
water=mix(water,azure,smoothstep(.08,.72,depth));
water=mix(water,cobalt,smoothstep(.5,2.65,depth));
water*=.79+seaNoise.r*.35+.15*(curl.g-.5);
float line=d*40.-t*1.64+rough*2.7+curl.r*1.46;
float wash=(1.-smoothstep(.01,.17,d))*(.28+.72*smoothstep(.5,1.,sin(line)));
water=mix(water,vec3(.81,1.,.94),wash*(.38+.62*curl.b));
float spark=smoothstep(.63,.89,.47*curl.g+.53*swell);
float bands=sin(d*101.+rough*7.+t*2.4);
water+=vec3(.12,.22,.19)*smoothstep(.54,1.,bands)*smoothstep(.39,.79,curl.b)*(1.-smoothstep(.01,.42,d));
float glint=pow(max(0.,dot(normalW,lightSpot)),68.);
water+=vec3(.63,.94,1.)*(spark*(.26+.7*glint)+glint*(.11+.4*curl.g));
vec3 beach=mix(vec3(.94,.77,.48),vec3(.63,.53,.33),smoothstep(-.038,.0,d));
beach*=.95+.11*curl.b;
diffuseColor.rgb=mix(beach,water,smoothstep(-.007,.006,d));
}
diffuseColor.rgb*=mix(nightFloor,1.,smoothstep(-.22,.36,dot(normalize(loc),sunDir)));
`)}
grp.add(new T.Mesh(geo,gMat))
grp.userData.geo=geo
if(typeof shore!=='undefined'&&shore?.geometry?.attributes?.position){
let sp=shore.geometry.attributes.position.array,sArr=new Float32Array(sp.length),sK=1.0018*invR
for(let i=0;i<sp.length;i++)sArr[i]=sp[i]*sK
let sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sArr,3))
let shM=new T.LineSegments(sg,new T.LineBasicMaterial({color:0x9cffff,transparent:true,opacity:.6,depthWrite:false}))
grp.add(shM);grp.userData.coasts=shM}
if(typeof national!=='undefined'&&national?.geometry?.attributes?.position){
let np=national.geometry.attributes.position.array,nArrB=new Float32Array(np.length),nK=1.0024*invR
for(let i=0;i<np.length;i++)nArrB[i]=np[i]*nK
let ng=new T.BufferGeometry();ng.setAttribute('position',new T.BufferAttribute(nArrB,3))
let natM=new T.LineSegments(ng,new T.LineBasicMaterial({color:0xfff0c6,transparent:true,opacity:.22,depthWrite:false}))
grp.add(natM);grp.userData.borders=natM}
if(typeof dots!=='undefined'&&dots?.length){
let dArr=new Float32Array(dots.length),dK=1.0045*invR
for(let i=0;i<dots.length;i++)dArr[i]=dots[i]*dK
let dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dArr,3))
let pinM=new T.Points(dg,new T.PointsMaterial({color:0xffedbd,size:opts.pinSize||1.5,sizeAttenuation:false,transparent:true,opacity:opts.pinOp??.34,depthWrite:false}))
grp.add(pinM);grp.userData.pins=pinM}
grp.userData.isSelene=true
}else{
let tex=makePlanetTex('earth')
grp.add(new T.Mesh(new T.SphereGeometry(1,64,48),new T.MeshLambertMaterial({map:tex,color:tex?0xffffff:0x4a90d9})))}
grp.userData.uniforms={tide:uTide,lightSpot:uSpot,fadeMap:uFade,sunDir:uSun,nightFloor:uNight,crags:uCrags}
let cTex=makeEarthCloudTex()
let cloudM=new T.Mesh(new T.SphereGeometry(1.022,48,32),new T.MeshLambertMaterial({map:cTex,color:0xffffff,transparent:true,opacity:cTex?.24:0,depthWrite:false}))
if(!cTex)cloudM.visible=false
grp.add(cloudM);grp.userData.clouds=cloudM
grp.add(makeFresnelHalo('.32','.7','.98','.7',1.059))
return grp}

function disposeObjTree(g){
if(!g)return
g.traverse(obj=>{
if(obj.geometry)try{obj.geometry.dispose()}catch{}
if(obj.material){let mats=Array.isArray(obj.material)?obj.material:[obj.material];for(let mt of mats)try{mt.dispose()}catch{}}})}

function disposeGroupGeos(g){
if(!g)return
g.traverse(obj=>{if(obj.geometry)try{obj.geometry.dispose()}catch{}})}

function buildRocketGroup(parts,opts={}){
let P=E.partById||{},CELL=E.CELL_M||.85,M=getMats(),gTex=getGlowTex()
let getGz=(it,d)=>it.length>=4&&it[3]!=null?it[3]:-(d.w*.5)
let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9,minZ=1e9,maxZ=-1e9,chutePt=null
for(let it of parts){let d=P[it[0]];if(!d)continue;let gz=getGz(it,d);minX=Math.min(minX,it[1]);maxX=Math.max(maxX,it[1]+d.w);minY=Math.min(minY,it[2]);maxY=Math.max(maxY,it[2]+d.h);minZ=Math.min(minZ,gz);maxZ=Math.max(maxZ,gz+d.w);if(it[0]==='chute')chutePt=it}
if(!isFinite(minX))return null
let cx=opts.pivotX!=null?opts.pivotX:(minX+maxX)*.5,cy=opts.pivotY!=null?opts.pivotY:(minY+maxY)*.5,cz=opts.pivotZ!=null?opts.pivotZ:(minZ+maxZ)*.5
let grp=new T.Group(),engines=[],legs=[]
let to3d=(gx,gy,gz,w,h)=>[(gx+w*.5-cx)*CELL,-(gy+h*.5-cy)*CELL,(gz+w*.5-cz)*CELL]
let addPartNode=(idx,px,py,pz)=>{let pn=new T.Group();pn.position.set(px,py,pz);pn.userData.partIdx=idx;grp.add(pn);return pn}

for(let idx=0;idx<parts.length;idx++){
let item=parts[idx],id=item[0],gx=item[1],gy=item[2],def=P[id];if(!def)continue
let gz=getGz(item,def),w=def.w*CELL,h=def.h*CELL,r=w*.5,[px,py,pz]=to3d(gx,gy,gz,def.w,def.h)
let pn=addPartNode(idx,px,py,pz)
if(id==='pod'){
let body=new T.Mesh(new T.CylinderGeometry(r*.38,r*.98,h*.84,20),M.pod);body.position.set(0,h*.08,0);pn.add(body)
let cap=new T.Mesh(new T.CylinderGeometry(r*.24,r*.38,h*.1,16),M.metal);cap.position.set(0,h*.48,0);pn.add(cap)
let hs=new T.Mesh(new T.CylinderGeometry(r,r*.96,h*.16,20),M.nozzle);hs.position.set(0,-h*.42,0);pn.add(hs)
let win=new T.Mesh(new T.BoxGeometry(w*.28,h*.22,r*.2),M.glass);win.position.set(0,h*.1,r*.66);pn.add(win)
}else if(id==='chute'){
let body=new T.Mesh(new T.CylinderGeometry(r*.36,r*.84,h*.8,16),M.metal);body.position.set(0,h*.1,0);pn.add(body)
let rim=new T.Mesh(new T.CylinderGeometry(r*.86,r*.86,h*.2,16),M.nozzle);rim.position.set(0,-h*.4,0);pn.add(rim)
}else if(id==='cone'){
let cone=new T.Mesh(new T.ConeGeometry(r*.98,h,20),M.metal);pn.add(cone)
let rim=new T.Mesh(new T.CylinderGeometry(r*1.01,r*1.01,h*.14,20),M.metalDark);rim.position.set(0,-h*.43,0);pn.add(rim)
}else if(def.cat==='tanks'){
if(!M.livery){
let c=document.createElement('canvas');c.width=1024;c.height=512
let ctx=c.getContext('2d');ctx.drawImage(M.metal.map.image,0,0,1024,512)
ctx.fillStyle='#163345';ctx.fillRect(0,60,1024,36);ctx.fillRect(0,445,1024,13)
ctx.fillStyle='#00a58c';ctx.fillRect(0,96,1024,11)
for(let i=0;i<16;i++){ctx.fillStyle=i%2?'#253442':'#f2f5fc';ctx.fillRect(64*i,385,64,58)}
ctx.fillStyle='#173349';ctx.textAlign='center';ctx.font='bold 46px Arial'
for(let x of [0,256,512,768])ctx.fillText('SELENE',x,198)
let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
M.livery=new T.MeshStandardMaterial({map,roughness:.38,metalness:.24})}
let tank=new T.Mesh(new T.CylinderGeometry(r*.98,r*.98,h,28),M.livery);pn.add(tank)
for(let x of [-1,1]){let line=new T.Mesh(new T.CylinderGeometry(.042,.042,h,6),M.metalDark);line.position.x=x*r;pn.add(line)}
for(let off of [-h*.48,h*.48]){let ring=new T.Mesh(new T.CylinderGeometry(r*1.01,r*1.01,Math.max(.08,CELL*.12),22),M.metalDark);ring.position.set(0,off,0);pn.add(ring)}
if(id==='t_hd'||id==='t_xl'){let band=new T.Mesh(new T.CylinderGeometry(r*1.01,r*1.01,h*.1,22),M.nozzle);band.position.set(0,h*.36,0);pn.add(band)}
}else if(id==='sep_2'||id==='sep_4'){
let ring=new T.Mesh(new T.CylinderGeometry(r*1.02,r*1.02,h,22),M.shroud);pn.add(ring)
let band=new T.Mesh(new T.CylinderGeometry(r*1.04,r*1.04,h*.22,22),M.nozzle);pn.add(band)
}else if(id==='sep_r'){
if(Math.abs(pz)>Math.abs(px))pn.rotation.y=pz>=0?-Math.PI*.5:Math.PI*.5
let clampM=new T.Mesh(new T.BoxGeometry(w*1.12,h*.2,CELL*.42),M.nozzle);clampM.position.set(0,h*.28,0);pn.add(clampM)
let clampB=clampM.clone();clampB.position.set(0,-h*.28,0);pn.add(clampB)
let bar=new T.Mesh(new T.BoxGeometry(w*.72,h*.28,CELL*.36),M.amber);pn.add(bar)
}else if(id==='legs'){
let outYaw=Math.hypot(px,pz)>.01?Math.atan2(-pz,px):((gx+def.w*.5-cx)<0?Math.PI:0)
pn.rotation.y=outYaw
for(let sign of [-1,1]){
let bracket=new T.Mesh(new T.BoxGeometry(w*.47,h*.105,w*.29),M.amber)
bracket.position.set(-w*.32,h*.29*sign,0);pn.add(bracket)}
let hinge=new T.Group();hinge.position.set(-w*.22,-h*.42,0)
let legBox=new T.Mesh(new T.BoxGeometry(w*.34,h*.88,w*.34),M.metalDark);pn.add(legBox)
let strut=new T.Mesh(new T.CylinderGeometry(CELL*.08,CELL*.06,h*1.12,8),M.metal);strut.position.set(0,h*.48,0);hinge.add(strut)
let foot=new T.Mesh(new T.BoxGeometry(CELL*.42,CELL*.1,CELL*.42),M.nozzle);foot.position.set(0,h*1.05,0);hinge.add(foot)
pn.add(hinge);legs.push({pivot:hinge,left:false,h})
}else if(id==='drill_s'||id==='drill_l'){
let boxM=new T.Mesh(new T.CylinderGeometry(r*.92,r*.92,h*.74,16),M.metalDark);boxM.position.set(0,h*.12,0);pn.add(boxM)
let stripe=new T.Mesh(new T.CylinderGeometry(r*.95,r*.95,h*.2,16),id==='drill_l'?M.drillOff:M.drillOn);stripe.position.set(0,h*.22,0);pn.add(stripe)
let adapter=new T.Mesh(new T.CylinderGeometry(r*.92,r*.82,h*.27,24),M.shroud)
adapter.position.y=-h*.37;pn.add(adapter)
for(let j=0;j<8;j++){
let rib=new T.Mesh(new T.BoxGeometry(.062,h*.26,.062),M.amber)
rib.position.set(Math.cos(j*Math.PI/4)*r*.88,-h*.37,Math.sin(j*Math.PI/4)*r*.88);pn.add(rib)}
let aug=new T.Mesh(new T.ConeGeometry(CELL*.28,h*.45,10),M.metal);aug.rotation.x=Math.PI;aug.position.set(0,-h*.45,0);pn.add(aug)
}else if(def.cat==='engines'){
let topY=h*.35,pivot=new T.Group();pivot.position.set(0,topY,0)
let collar=new T.Mesh(new T.CylinderGeometry(r*.72,r*.78,h*.22,16),M.metalDark);collar.position.set(0,-h*.1,0);pivot.add(collar)
let makeBell=(bx,bw)=>{
let bGeo=new T.CylinderGeometry(bw*.26,bw*.48,h*.78,16,1,false)
let bell=new T.Mesh(bGeo,M.nozzle);bell.position.set(bx,-h*.54,0);pivot.add(bell);let lip=new T.Mesh(new T.CylinderGeometry(bw*.479,bw*.49,h*.045,16),M.amber);lip.position.set(bx,-h*.91,0);pivot.add(lip)
let fg=new T.Group()
let throat=new T.Mesh(new T.CircleGeometry(bw*.42,14),M.throat);throat.rotation.x=Math.PI*.5;throat.position.set(0,-h*.02,0);fg.add(throat)
let sheath=new T.Mesh(new T.ConeGeometry(bw*.58,h*3.6,14,1,true),M.flameOut);sheath.rotation.x=Math.PI;sheath.position.set(0,-h*1.8,0);fg.add(sheath)
let mid=new T.Mesh(new T.ConeGeometry(bw*.36,h*2.5,12,1,true),M.flameMid);mid.rotation.x=Math.PI;mid.position.set(0,-h*1.25,0);fg.add(mid)
let core=new T.Mesh(new T.ConeGeometry(bw*.2,h*1.45,10),M.flameCore);core.rotation.x=Math.PI;core.position.set(0,-h*.72,0);fg.add(core)
let vacCone=new T.Mesh(new T.CylinderGeometry(bw*.42,bw*1.35,h*4.4,16,1,true),M.flameVac);vacCone.position.set(0,-h*2.2,0);vacCone.visible=false;fg.add(vacCone)
let diamonds=[]
if(gTex){
for(let di of [0,1,2]){
let dm=new T.Sprite(new T.SpriteMaterial({map:gTex,color:0xffe5aa,blending:T.AdditiveBlending,transparent:true,opacity:.88-di*.22,depthWrite:false}))
dm.position.set(0,-h*(.68+di*.72),0);let s=bw*(1.15-di*.22);dm.scale.set(s,s*1.25,1);fg.add(dm);diamonds.push(dm)}}
fg.position.set(bx,-h*.92,0);fg.visible=false;pivot.add(fg)
return {fg,sheath,mid,core,vacCone,diamonds}}
let flames=id==='e_heavy'?[makeBell(-w*.22,w*.44),makeBell(w*.22,w*.44)]:[makeBell(0,w*(id==='e_tiny'?.56:.76))]
pn.add(pivot);engines.push({pivot,flames,key:id+':'+gx+':'+gy+':'+gz})}
pn.traverse(o=>{o.userData.partIdx=idx})}

for(let sep of parts){
if(sep[0]!=='sep_2'&&sep[0]!=='sep_4')continue
let sDef=P[sep[0]],sx1=sep[1],sx2=sx1+sDef.w,sy1=sep[2],sz1=getGz(sep,sDef),sz2=sz1+sDef.w,eng=null
for(let p of parts){let ed=P[p[0]];if(!ed||ed.cat!=='engines')continue;let pz1=getGz(p,ed);if(p[2]+ed.h===sy1&&Math.min(p[1]+ed.w,sx2)>Math.max(p[1],sx1)&&Math.min(pz1+ed.w,sz2)>Math.max(pz1,sz1)){eng=p;break}}
if(!eng)continue
let shH=(sy1-eng[2])*CELL,[px,py,pz]=to3d(sx1,eng[2],sz1,sDef.w,sy1-eng[2])
let sleeve=new T.Mesh(new T.CylinderGeometry(sDef.w*CELL*.5*1.015,sDef.w*CELL*.5*1.015,shH,22),M.shroud)
sleeve.position.set(px,py,pz);grp.add(sleeve)}

let chuteGrp=new T.Group(),chZ=chutePt?(getGz(chutePt,P[chutePt[0]]||{w:2})+1-cz)*CELL:0
let chY=(cy-(chutePt?chutePt[2]:minY))*CELL
chuteGrp.position.set(chutePt?(chutePt[1]+1-cx)*CELL:0,chY,chZ);chuteGrp.visible=false
let dome=new T.Mesh(new T.SphereGeometry(3.2,16,10,0,tau,0,Math.PI*.52),M.chuteRed)
dome.position.y=7;chuteGrp.add(dome)
let band=new T.Mesh(new T.SphereGeometry(3.22,16,8,0,tau,0,Math.PI*.24),M.chuteWhite);band.position.y=7;chuteGrp.add(band)
for(let [lx,lz] of [[-2.5,0],[2.5,0],[0,-2.5],[0,2.5]]){
let lg=new T.BufferGeometry().setFromPoints([new T.Vector3(0,0,0),new T.Vector3(lx*1.28,7,lz*1.28)])
chuteGrp.add(new T.Line(lg,M.cord))}
grp.add(chuteGrp)

let plasmaCone=new T.Mesh(new T.ConeGeometry(Math.max(maxX-minX,maxZ-minZ)*CELL*.95,(maxY-minY)*CELL*.7,18,1,true),M.plasma)
plasmaCone.rotation.x=Math.PI;plasmaCone.position.set(0,-(maxY-cy)*CELL+.8,0);grp.add(plasmaCone)
return {grp,engines,legs,chuteGrp,plasmaCone,cx,cy,baseCy:cy,minY,maxY}}

function terElevAt(x,z,kind){
let r=Math.hypot(x,z),f=cl((r-210)/360,0,1)
f=f*f*(3-2*f)
let h=Math.sin(x*.00085)*Math.cos(z*.0008)*135+Math.sin(x*.0022+z*.0018)*56+Math.cos(x*.0052-z*.0044)*18
let mtn=cl((r-1500)/3000,0,1)*Math.pow(Math.max(0,Math.sin(x*.00062+1.05)*Math.cos(z*.0007-.55)),2)*440
let elev=(kind==='earth'?(Math.max(-16,h*.78)+mtn):(h*.92+mtn*.65))*f
if(kind!=='earth'){
let mask=cl((r-36)/125,0,1)
if(kind==='mars')elev+=mask*(Math.pow(Math.max(0,Math.sin(.009*x+.004*z)*Math.cos(.007*z)),.36)*85+10*Math.sin(.035*z+.009*x))
else if(kind==='venus'){let d=Math.hypot(x+560,z-730);elev+=mask*260*Math.exp(-(((d-130)/250)**2))}
else for(let [u,v,w] of [[-230,-140,100],[120,195,80],[680,-480,310],[-800,420,245],[1500,2120,720]]){
let t=Math.hypot(x-u,z-v)/w
elev+=w*(.17*Math.exp(-(((t-1)*6)**2))-.28*Math.max(0,1-t*t))*mask}}
return {elev,y:-.45+elev-(r*r)/175000}}

function buildTerrain(kind){
if(!terrainGroup){terrainGroup=new T.Group();scene.add(terrainGroup)}
disposeGroupGeos(terrainGroup)
while(terrainGroup.children.length)terrainGroup.remove(terrainGroup.children[0])
let bKind=(E.bodyOf?E.bodyOf(kind).kind:null)||kind
let tex=makeLandscapeTex(bKind)

// 14 km curved radial Polar Terrain Dome (dense detail at pad, rolling mountains to horizon)
const RINGS=84,SEGS=112,R_MAX=14000
let vCnt=1+RINGS*SEGS,posArr=new Float32Array(vCnt*3),colArr=new Float32Array(vCnt*3),uvArr=new Float32Array(vCnt*2),idx=[]
let cLow=new T.Color(bKind==='mars'?0xb55a36:bKind==='moon'?0x808690:bKind==='venus'?0xcba058:bKind==='rock'?0x8b8178:0xa6cf8e)
let cMid=new T.Color(bKind==='mars'?0x8c3c20:bKind==='moon'?0x686e78:bKind==='venus'?0x9f763c:bKind==='rock'?0x6b635b:0x63945d)
let cRock=new T.Color(bKind==='mars'?0x622918:bKind==='moon'?0x50555e:0x8a929a)
let cSnow=new T.Color(0xeef5ff),cTmp=new T.Color()
posArr[0]=0;posArr[1]=-.45;posArr[2]=0;uvArr[0]=0;uvArr[1]=0
colArr[0]=cLow.r;colArr[1]=cLow.g;colArr[2]=cLow.b
let v=1
for(let ri=1;ri<=RINGS;ri++){
let rad=R_MAX*Math.pow(ri/RINGS,1.88)
for(let si=0;si<SEGS;si++){
let a=(si/SEGS)*tau,x=Math.cos(a)*rad,z=Math.sin(a)*rad
let {elev,y}=terElevAt(x,z,bKind)
posArr[v*3]=x;posArr[v*3+1]=y;posArr[v*3+2]=z
uvArr[v*2]=x/145;uvArr[v*2+1]=z/145
if(bKind==='earth'){
if(elev>245)cTmp.copy(cRock).lerp(cSnow,cl((elev-245)/95,0,1))
else if(elev>125)cTmp.copy(cMid).lerp(cRock,cl((elev-125)/120,0,1))
else cTmp.copy(cLow).lerp(cMid,cl((elev-10)/115,0,1))
}else{
cTmp.copy(cLow).lerp(elev>140?cRock:cMid,cl(Math.abs(elev)/180,0,1))}
colArr[v*3]=cTmp.r;colArr[v*3+1]=cTmp.g;colArr[v*3+2]=cTmp.b
v++}}
for(let si=0;si<SEGS;si++)idx.push(0,1+((si+1)%SEGS),1+si)
for(let ri=1;ri<RINGS;ri++){
let r0=1+(ri-1)*SEGS,r1=1+ri*SEGS
for(let si=0;si<SEGS;si++){
let n=(si+1)%SEGS
idx.push(r0+si,r0+n,r1+si, r0+n,r1+n,r1+si)}}
let geo=new T.BufferGeometry()
geo.setAttribute('position',new T.BufferAttribute(posArr,3))
geo.setAttribute('color',new T.BufferAttribute(colArr,3))
geo.setAttribute('uv',new T.BufferAttribute(uvArr,2))
geo.setIndex(idx);geo.computeVertexNormals()
terrainMesh=new T.Mesh(geo,new T.MeshLambertMaterial({map:tex,color:0xffffff,vertexColors:true,transparent:false,depthWrite:true,opacity:1}))
terrainGroup.add(terrainMesh)
if(kind!=='earth'&&!E.bodyOf(kind).gas&&kind!=='sun'){
let rock=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial({flatShading:true}),540)
let pt=new T.Object3D()
for(let i=0;i<rock.count;i++){
let angle=i*2.39996,rad=12+430*(i/rock.count)**1.9,x=Math.cos(angle)*rad,z=Math.sin(angle)*rad,size=.23+(1+Math.sin(i*46))**3*(.19+rad*.003)
pt.position.set(x,terElevAt(x,z,bKind).y,z);pt.rotation.set(.07*i,angle,.2*Math.sin(i));pt.scale.set(size*1.4,size*(kind==='p2'?1.8:.72),size)
pt.updateMatrix();rock.setMatrixAt(i,pt.matrix);rock.setColorAt(i,cTmp.copy(cMid).lerp(cLow,(i%12)/12).multiplyScalar(.65+(i%7)*.1))}
terrainGroup.add(rock)}

if(kind==='earth'){
padGroup=new T.Group()
let cTex=makeConcreteTex(),dTex=makeMetalPanelTex(true)
let concMat=new T.MeshStandardMaterial({map:cTex,color:0xc8d0da,roughness:.88,metalness:.06})
let roadMat=new T.MeshStandardMaterial({map:cTex,color:0x9aa2ad,roughness:.92,metalness:.04})
let pedMat=new T.MeshStandardMaterial({map:dTex,color:0xb2bac6,roughness:.76,metalness:.18})
let hazMat=new T.MeshStandardMaterial({color:0xebb438,roughness:.55})
let vabWall=new T.MeshStandardMaterial({map:dTex,color:0xdce4ee,roughness:.72,metalness:.18})
let vabDoor=new T.MeshStandardMaterial({color:0x222934,roughness:.82,metalness:.25})
let tankMat=new T.MeshStandardMaterial({color:0xf2f6fa,roughness:.42,metalness:.22})
let twMatRed=new T.MeshStandardMaterial({color:0xc44b38,roughness:.58,metalness:.35})
let twMatWht=new T.MeshStandardMaterial({color:0xe8eef5,roughness:.52,metalness:.3})
let steelDark=new T.MeshStandardMaterial({color:0x2a313b,roughness:.72,metalness:.45})
let beaconMat=new T.MeshBasicMaterial({color:0xff4433})
let glassMat=new T.MeshStandardMaterial({color:0x4dc5f0,emissive:0x1b5a78,roughness:.18,metalness:.35})

// Layered non-coplanar cosmodrome slabs (strict >=0.08m vertical separation -> zero Z-fighting)
let runway=new T.Mesh(new T.BoxGeometry(240,.14,22),new T.MeshStandardMaterial({color:0x323842,roughness:.92}))
runway.position.set(170,-.39,-118);padGroup.add(runway)
for(let rx=75;rx<=265;rx+=20){
let dash=new T.Mesh(new T.BoxGeometry(9,.04,1.2),twMatWht);dash.position.set(rx,-.30,-118);padGroup.add(dash)}

let crawler=new T.Mesh(new T.BoxGeometry(132,.18,14),roadMat)
crawler.position.set(96,-.35,0);padGroup.add(crawler)

let apron=new T.Mesh(new T.BoxGeometry(84,.24,84),concMat)
apron.position.set(0,-.28,0);padGroup.add(apron)
for(let [hx,hz,hw,hd] of [[0,-40.8,82,1.6],[0,40.8,82,1.6],[-40.8,0,1.6,80],[40.8,0,1.6,80]]){
let hb=new T.Mesh(new T.BoxGeometry(hw,.04,hd),hazMat);hb.position.set(hx,-.14,hz);padGroup.add(hb)}

// Launch pedestal flush at y=0 under engine nozzles
let ped=new T.Mesh(new T.BoxGeometry(24,.18,24),pedMat)
ped.position.set(0,-.09,0);padGroup.add(ped)
let trench=new T.Mesh(new T.BoxGeometry(9,.22,28),steelDark)
trench.position.set(0,-.06,0);padGroup.add(trench)

// Umbilical launch tower + access bridge + top beacon
let beacons=[]
for(let seg=0;seg<6;seg++){
let sec=new T.Mesh(new T.BoxGeometry(1.5,5.4,1.5),seg%2?twMatWht:twMatRed)
sec.position.set(-11,2.7+seg*5.4,0);padGroup.add(sec)}
let truss=new T.Mesh(new T.BoxGeometry(4.2,32.6,4.2),new T.MeshStandardMaterial({color:0x667485,wireframe:true}))
truss.position.set(-11,16.3,0);truss.geometry.dispose();truss.material.dispose()
let arm=new T.Mesh(new T.BoxGeometry(8.5,.75,1.2),twMatWht);arm.position.set(-6,18,0);padGroup.add(arm)
let swing=new T.Mesh(new T.BoxGeometry(6.8,.55,.9),twMatRed);swing.position.set(-6.5,11,0);padGroup.add(swing)
let topBc=new T.Mesh(new T.SphereGeometry(.42,8,8),beaconMat);topBc.position.set(-11,33.1,0);padGroup.add(topBc);beacons.push(topBc)

// 4 corner lightning protection masts with glowing aviation beacons
for(let mx of [-26,26])for(let mz of [-26,26]){
let mast=new T.Mesh(new T.CylinderGeometry(.22,.55,42,8),twMatWht);mast.position.set(mx,20.8,mz);padGroup.add(mast)
let bc=new T.Mesh(new T.SphereGeometry(.38,8,8),beaconMat);bc.position.set(mx,42,mz);padGroup.add(bc);beacons.push(bc)}

// VAB High-Bay at end of crawlerway
let vab=new T.Mesh(new T.BoxGeometry(44,44,38),vabWall);vab.position.set(172,21.6,0);padGroup.add(vab)
let vabStripe=new T.Mesh(new T.BoxGeometry(44.4,5.5,38.4),steelDark);vabStripe.position.set(172,38,0);padGroup.add(vabStripe)
let vabBay=new T.Mesh(new T.BoxGeometry(1.4,34,20),vabDoor);vabBay.position.set(150.2,16.8,0);padGroup.add(vabBay)

// Cryogenic LOX / LH2 fuel farm + piping
for(let tz of [-26,-40]){
let tank=new T.Mesh(new T.SphereGeometry(6.8,20,14),tankMat);tank.position.set(-48,7.2,tz);padGroup.add(tank)
let stand=new T.Mesh(new T.CylinderGeometry(3.8,4.6,5.5,12),steelDark);stand.position.set(-48,2.5,tz);padGroup.add(stand)}
let pipe=new T.Mesh(new T.CylinderGeometry(.45,.45,36,8),twMatWht);pipe.rotation.z=Math.PI*.5;pipe.position.set(-28,.45,-30);padGroup.add(pipe)

// Tracking station dome & mission control bunker
let bunker=new T.Mesh(new T.BoxGeometry(22,7,14),vabWall);bunker.position.set(52,3.2,-54);padGroup.add(bunker)
let win=new T.Mesh(new T.BoxGeometry(16,2.2,14.3),glassMat);win.position.set(52,4.6,-54);padGroup.add(win)
let dome=new T.Mesh(new T.SphereGeometry(5.8,18,12),tankMat);dome.position.set(34,5.4,-54);padGroup.add(dome)

// Grounded pine tree clusters on rolling terrain outside the cosmodrome perimeter
let trunkMat=new T.MeshStandardMaterial({color:0x4b3526,roughness:.95})
let leafMat=new T.MeshStandardMaterial({color:0x2d5e34,roughness:.9})
let hVal=(x,y,s)=>{let n=Math.sin(x*12.9898+y*78.233+s)*43758.5453;return n-Math.floor(n)}
for(let ti=0;ti<52;ti++){
let ang=hVal(ti,1,5)*tau,rad=118+hVal(ti,2,9)*460,tx=Math.cos(ang)*rad,tz=Math.sin(ang)*rad
if((tx>22&&Math.abs(tz)<56)||(tx>-20&&Math.abs(tz+118)<32))continue
let ty=terElevAt(tx,tz,'earth').y,scT=.85+hVal(ti,3,13)*.75
let tr=new T.Mesh(new T.CylinderGeometry(.35*scT,.5*scT,3.4*scT,6),trunkMat);tr.position.set(tx,ty+1.7*scT,tz);padGroup.add(tr)
let cn1=new T.Mesh(new T.ConeGeometry(3.2*scT,7.5*scT,7),leafMat);cn1.position.set(tx,ty+6.2*scT,tz);padGroup.add(cn1)
let cn2=new T.Mesh(new T.ConeGeometry(2.3*scT,6.0*scT,7),leafMat);cn2.position.set(tx,ty+9.8*scT,tz);padGroup.add(cn2)}
// Batch repeated structural members and paint by material.
let batches=new Map()
function beam(mat,x,y,z,w,h,d,roll=0,yaw=0){
let obj=new T.Object3D();obj.position.set(x,y,z);obj.rotation.set(0,yaw,roll,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix()
if(!batches.has(mat))batches.set(mat,[])
batches.get(mat).push(obj.matrix)}
for(let side of [-1,1]){
for(let z of [-2,2])beam(steelDark,-11+side*2,16.3,z,.23,32.6,.23)
for(let i=0;i<12;i++){
let y=1.35+i*2.7,mat=i%4<2?twMatRed:twMatWht,rot=(i%2?1:-1)*.977
beam(mat,-11,y,side*2, .23,4.87,.23,rot)
beam(mat,-11+2*side,y,0,.23,4.87,.23,rot,Math.PI/2)
beam(steelDark,-11,y+1.29,side*2,4.3,.15,.25)
if(i%2)beam(steelDark,-11,y+1.34,0,4.65,.11,4.65)}
for(let i=0;i<24;i++){
beam(i%2?hazMat:steelDark,side*5.3,.04,i-11.5,1.56,.06,.88,0,-.38)
beam(steelDark,0,.075,i-11.5,8.9,.055,.18)}
for(let i=0;i<13;i++)beam(twMatWht,side*20,-.105,3*i-18,.22,.05,1.8)
for(let i=0;i<9;i++)beam(glassMat,152+5*i,31,19.1*side,4,1.6,.4)
if(side===1)for(let i=0;i<16;i++)beam(steelDark,149.34,2*i+1,0,.18,.085,20)
for(let y of [11.6,18.7])beam(hazMat,-7,y,side*.55,7.5,.1,.1)
for(let i=0;i<8;i++)beam(hazMat,-10+i,18.52,side*.55,.08,.65,.08)}
// Pad service rails, floodlights and equipment cabinets.
for(let side of [-1,1]){
for(let z of [-15,15]){
beam(steelDark,side*13,2.35,z,.18,4.7,.18)
beam(steelDark,side*13,4.76,z,1.62,.48,.28)
for(let j=-1;j<=1;j++)beam(twMatWht,side*13+j*.48,4.78,z-Math.sign(z)*.18,.36,.33,.11)
beam(twMatRed,side*13,.62,z,.73,1.24,.73)}
for(let j=0;j<=9;j++)beam(hazMat,side*8,.41,j*1.3+2,.075,.86,.075)
beam(twMatWht,side*8,.84,7.85,.09,.09,11.8)
beam(steelDark,side*8,.46,7.85,.06,.06,11.8)
for(let j=0;j<4;j++){
beam(twMatWht,side*10,.57,-j*1.2-5,1,1.14,1)
beam(steelDark,side*10,1.17,-j*1.2-5,1.06,.10,1.06)}}
for(let z of [-26,-40])for(let y of [5.6,8.8]){
let belt=new T.Mesh(new T.TorusGeometry(6.65,.16,6,32),steelDark);belt.rotation.x=Math.PI/2;belt.position.set(-48,y,z);padGroup.add(belt)}
for(let i=0;i<16;i++)beam(steelDark,-48+i*2.5,.25,-30,.3,1,2.3)
for(let [mat,list] of batches){
let mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,list.length)
list.forEach((m,i)=>mesh.setMatrixAt(i,m));padGroup.add(mesh)}
for(let mat of [trunkMat,leafMat]){
let trees=padGroup.children.filter(obj=>obj.material===mat)
let mesh=new T.InstancedMesh(mat===leafMat?new T.ConeGeometry(1,1,7):new T.CylinderGeometry(.7,1,1,6),mat,trees.length)
trees.forEach((tree,i)=>{
let p=tree.geometry.parameters,r=p.radius||p.radiusBottom;tree.scale.set(r,p.height,r);tree.updateMatrix();mesh.setMatrixAt(i,tree.matrix)
tree.removeFromParent();tree.geometry.dispose()});padGroup.add(mesh)}
padGroup.userData.beacons=beacons
terrainGroup.add(padGroup)

cloudGroup=new T.Group()
let cldTex=getCloudTex()
if(cldTex){
for(let i=0;i<22;i++){
let a=i*2.39996,rad=360+(i*137)%2400
let sp=new T.Sprite(new T.SpriteMaterial({map:cldTex,color:0xffffff,transparent:true,opacity:.48,depthWrite:false}))
sp.position.set(Math.cos(a)*rad,1800+(i%5)*600,Math.sin(a)*rad)
let w=440+(i%4)*180;sp.scale.set(w,w*.48,1);cloudGroup.add(sp)}}
terrainGroup.add(cloudGroup)
}else{padGroup=null;cloudGroup=null}
terrainBodyKind=kind}

function init(canvas){
if(!canvas||renderer)return
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}catch{return}
scene=new T.Scene();cam=new T.PerspectiveCamera(48,1,.25,260000)
fog=new T.FogExp2(0x74aee8,.00009)
sun=new T.DirectionalLight(0xfff3ce,2.0);sun.position.set(160,180,200);scene.add(sun)
amb=new T.HemisphereLight(0xfbfdff,0x7d92b8,1.45);scene.add(amb)
engLight=new T.PointLight(0xff9c42,0,120);scene.add(engLight)
let sg=new T.BufferGeometry(),pts=new Float32Array(1200*3)
for(let i=0;i<1200;i++){
let u=Math.random()*2-1,th=Math.random()*tau,sr=Math.sqrt(1-u*u),R=120000
pts[i*3]=R*sr*Math.cos(th);pts[i*3+1]=R*u;pts[i*3+2]=R*sr*Math.sin(th)}
sg.setAttribute('position',new T.BufferAttribute(pts,3))
skyStars=new T.Points(sg,new T.PointsMaterial({color:0xf2f7ff,size:240,sizeAttenuation:true,transparent:true,opacity:1}))
scene.add(skyStars)
shipFrame=new T.Group();scene.add(shipFrame)
puffs=[]
let sTex=getSmokeTex()
for(let i=0;i<80;i++){
let pm=new T.SpriteMaterial({map:sTex,color:0xe8eef5,transparent:true,opacity:0,depthWrite:false})
let m=new T.Sprite(pm);m.visible=false;scene.add(m);puffs.push({m,vx:0,vy:0,vz:0,life:0,max:1,s0:1,grow:2.8,op0:.42})}}

function surfaceSpin(m){return m.sub==='pad'?0:((m.time-(m.liftTime||0))*tau/86400)%tau}
function updateHomeQuat(launchId){
let curId=launchId??(typeof id!=='undefined'?id:null)
if(curId===homeCellId)return
homeCellId=curId
let hc=(typeof byId!=='undefined'&&curId!=null&&byId.get(curId))||(typeof currentCell!=='undefined'&&currentCell)||(typeof land!=='undefined'&&land[0])
if(hc?.v){
_vHome.set(hc.v.x,hc.v.y,hc.v.z).normalize();_qHome.setFromUnitVectors(_vHome,_vUpY)
}else{_vHome.set(0,1,0);_qHome.identity()}
homeLocalR=1}

function computeHomeLocalR(geo){
if(!geo?.attributes?.position){homeLocalR=1;return}
let arr=geo.attributes.position.array,maxR=1
for(let i=0;i<arr.length;i+=3){
let x=arr[i],y=arr[i+1],z=arr[i+2],l=Math.hypot(x,y,z)||1
if((x*_vHome.x+y*_vHome.y+z*_vHome.z)/l>.996)maxR=Math.max(maxR,l)}
homeLocalR=maxR}

function ensurePlanet(kind,launchId){
if(kind==='earth')updateHomeQuat(launchId)
if(planetMesh&&planetBodyKind===kind)return
if(planetMesh){disposeObjTree(planetMesh);scene.remove(planetMesh);planetMesh=null}
if(atmoMesh){disposeObjTree(atmoMesh);scene.remove(atmoMesh);atmoMesh=null}
let bDef=E.bodyOf?E.bodyOf(kind):E.EARTH
let texKind=bDef.kind||kind
if(kind==='earth'){
planetMesh=buildSeleneGlobeGroup({pinSize:1.4,pinOp:.22,reliefScale:.004,nightFloor:.94,fadeMap:.38})
computeHomeLocalR(planetMesh.userData?.geo)
planetMesh.quaternion.copy(_qHome)
scene.add(planetMesh)
}else{
let grp=new T.Group()
if(kind==='sun'){
grp.add(solarModel(1))
}else{
let tex=makePlanetTex(texKind)
let sph=worldModel(tex,true)
sph.rotation.z=Math.PI*.5;grp.add(sph)
if(bDef.ring)grp.add(makePlanetRing(bDef.ring[0],bDef.ring[1],texKind,bDef.ringTilt??.42))}
planetMesh=grp;scene.add(planetMesh)
if(bDef.halo){
let [hr,hg,hb]=bDef.halo.split(',')
atmoMesh=makeFresnelHalo(hr,hg,hb,'.6',1.075);scene.add(atmoMesh)}}
planetBodyKind=kind}

function spawnPuff(x,y,z,vx,vy,vz,col,s0,life,grow=2.8,op0=.42){
let p=puffs.find(v=>v.life<=0);if(!p)return
p.life=p.max=life;p.s0=s0;p.vx=vx;p.vy=vy;p.vz=vz;p.grow=grow;p.op0=op0
p.m.position.set(x,y,z);p.m.material.color.setHex(col);p.m.visible=true;p.m.scale.setScalar(s0)}

function orbit(dx,dy){camYaw+=dx*.008;camPitch=cl(camPitch+dy*.007,-1.1,1.2)}
function zoomBy(f){camDist=cl(camDist/f,12,260)}

function render(m,canvas,dt=.033){
if(renderer&&canvas&&renderer.domElement!==canvas)dispose()
if(!renderer&&canvas)init(canvas)
if(!renderer||!canvas)return false
let rect=canvas.getBoundingClientRect(),w=Math.max(240,Math.round(rect.width)),h=Math.max(200,Math.round(rect.height))
let dpr=Math.min(typeof devicePixelRatio!=='undefined'?devicePixelRatio:1,typeof mobileDpr==="number"&&navigator.maxTouchPoints>0?Math.min(1.5,mobileDpr):1.5)
if(w!==lastW||h!==lastH||dpr!==lastDpr){
lastW=w;lastH=h;lastDpr=dpr
renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)
cam.aspect=w/h;cam.updateProjectionMatrix()}

let b=E.bodyOf?E.bodyOf(m.body):(m.body==='moon'?E.MOON:E.EARTH),CELL=E.CELL_M||.85
let alt=Math.max(0,m.height||0),radAng=Math.atan2(m.y,m.x)
let atmoFrac=b.atm>0?cl(1-alt/b.atm,0,1):0
_bgWork.copy(_bgDark)
if(m.body==='earth')_bgWork.lerp(_bgEarth,atmoFrac*.92)
else if(m.body==='mars')_bgWork.lerp(_bgMars,atmoFrac*.72)
else if(b.atm>0&&b.color)_bgWork.lerp(new T.Color(b.color),atmoFrac*.55)
renderer.setClearColor(_bgWork,1)
if(skyStars)skyStars.material.opacity=b.atm>0?cl(1-atmoFrac*1.25,.04,1):1
if(fog&&b.atm>0&&alt<6800){
fog.color.copy(_bgWork);fog.density=(m.body==='mars'?.0001:.000085)*cl(1-alt/6800,0,1);scene.fog=fog
}else scene.fog=null

let visParts=[...(m.payloadParts||[]),...m.stages.slice(m.stageIdx).flatMap(st=>st.parts||[])]
if(!visParts.length){let d=E.design(m.cfg);visParts=[...d.payloadParts,...d.stages.slice(m.stageIdx).flatMap(st=>st.parts||[])]}
let sig=visParts.map(p=>p.join(',')).join('|')
if(sig!==shipSig){
if(shipGroup){disposeGroupGeos(shipGroup);shipFrame.remove(shipGroup)}
shipMeta=buildRocketGroup(visParts,{})
shipGroup=shipMeta?.grp||new T.Group();shipFrame.add(shipGroup);shipSig=sig}
if(shipMeta&&shipGroup){
let comOff=((m.comY??shipMeta.baseCy)-shipMeta.baseCy)*CELL
shipGroup.position.y=comOff}

let burnKeys=new Set(),curSt=m.stages[m.stageIdx],nextSt=m.stages[m.stageIdx+1]
let pKey=it=>{let d=E.partById?.[it[0]];return it[0]+':'+it[1]+':'+it[2]+':'+(it.length>=4&&it[3]!=null?it[3]:-((d?.w||2)*.5))}
for(let it of (curSt?.parts||[]))burnKeys.add(pKey(it))
if(curSt?.boosters>0&&nextSt)for(let it of (nextSt.parts||[]))burnKeys.add(pKey(it))
let vac=m.body==='moon'||alt>(m.body==='mars'?9000:16000),burn=m.burn||0,nowMs=performance.now()
if(shipMeta){
for(let eg of shipMeta.engines){
eg.pivot.rotation.z=m.gimbal||0
eg.pivot.rotation.x=m.gimbalPitch||0
let active=burn>.01&&burnKeys.has(eg.key)
for(let fl of eg.flames){
fl.fg.visible=active
if(active){
let flk=.94+.09*Math.sin(nowMs*.045)+.05*Math.cos(nowMs*.11)
let thr=cl(burn,0,1),lat=vac?1.45:1
fl.sheath.visible=!vac;fl.mid.visible=!vac;fl.vacCone.visible=vac
fl.fg.scale.set(lat*(.75+.35*thr),flk*(.55+.65*thr),lat*(.75+.35*thr))
for(let di=0;di<fl.diamonds.length;di++){
let d=fl.diamonds[di];d.visible=!vac
if(!vac){let pulse=1+.14*Math.sin(nowMs*.06-di*1.4);d.material.opacity=cl((.85-di*.2)*thr,0,1);d.scale.setScalar(.8*pulse*(.65+.45*thr))}}}}}
for(let lg of shipMeta.legs){
let targ=m.legsOpen?-1.08:0
lg.pivot.rotation.z+=(targ-lg.pivot.rotation.z)*Math.min(1,dt*8)}
shipMeta.chuteGrp.visible=(m.chute||0)>=2
if(shipMeta.chuteGrp.visible){let cs=m.chute>=3?1.25:.6;shipMeta.chuteGrp.scale.setScalar(cs)}
let showPlasma=(m.speed||0)>650&&(m.heat||0)>.18
shipMeta.plasmaCone.visible=showPlasma
shipMeta.plasmaCone.material.opacity=showPlasma?cl(((m.heat||0)-.18)*.85,0,.72):0}

// Build local planet horizon frame [E, U, N] from 3D world position (m.x, m.y, m.z)
let mz=m.z||0,mvz=m.vz||0
_vU.set(m.x,m.y,mz);if(_vU.lengthSq()<1)_vU.set(0,1,0);else _vU.normalize()
let ref=Math.abs(_vU.dot(_vRefZ))>.96?_vRefX:_vRefZ
_vE.crossVectors(_vU,ref).normalize()
_vN.crossVectors(_vE,_vU).normalize()
_mBasis.makeBasis(_vE,_vU,_vN)
_qFrame.setFromRotationMatrix(_mBasis)
_qFrameInv.copy(_qFrame).invert()
if(m.q)_qCraft.set(m.q[0],m.q[1],m.q[2],m.q[3]);else _qCraft.setFromAxisAngle(_vRefZ,(m.angle||Math.PI*.5)-Math.PI*.5)
_qLocal.copy(_qFrameInv).multiply(_qCraft)
shipFrame.quaternion.copy(_qLocal)
engLight.intensity=burn*2.8;engLight.position.set(0,-4,3)

// Keep the real curved Selene / Moon / Mars sphere continuously visible from 0 m up to deep space
ensurePlanet(m.body,m.homeId)
let belowCom=shipMeta?Math.max(1,(shipMeta.maxY-(m.comY??shipMeta.baseCy))*CELL):4
let useDome=!b.gas&&!b.star
if(planetMesh){
let showSphere=!useDome||alt>=1800
planetMesh.visible=showSphere
if(atmoMesh)atmoMesh.visible=showSphere
if(showSphere){
let maxD=55000,sc=Math.min(1,maxD/Math.max(1,b.r+alt))
let rVis=Math.max(4,b.r*sc),surfGap=useDome?cl(1-(alt-1800)/3000,0,1)*1600:0
let effR=planetMesh.userData?.isSelene?rVis*homeLocalR:rVis
planetMesh.scale.setScalar(rVis);planetMesh.position.set(0,-effR-alt*sc-belowCom-surfGap,0)
if(planetMesh.userData?.isSelene){
let dLon=wrapPi(radAng-Math.PI*.5+surfaceSpin(m)),dLat=cl(mz/b.r,-1.4,1.4)
_ePlanet.set(-dLat,0,-dLon,'XYZ')
_qPlanetSpin.setFromEuler(_ePlanet)
planetMesh.quaternion.copy(_qPlanetSpin).multiply(_qHome)
let u=planetMesh.userData.uniforms
if(u){
u.tide.value+=dt*.75
u.fadeMap.value=cl((1-alt/14000)*.52,0,.52)}
}else{
planetMesh.rotation.y=radAng}
if(planetMesh.userData?.clouds)planetMesh.userData.clouds.rotation.y=m.time*.000013
if(atmoMesh){atmoMesh.scale.setScalar(rVis+(b.atm||0)*sc);atmoMesh.position.copy(planetMesh.position)}}}

if(terrainBodyKind!==m.body)buildTerrain(m.body)
if(terrainGroup){
let showTer=useDome&&alt<7400
terrainGroup.visible=showTer
if(showTer){
let hDist=wrapPi(radAng-Math.PI*.5+(m.body==='earth'?surfaceSpin(m):0))*b.r,zDist=-mz
terrainGroup.position.set(cl(hDist,-1200,1200),-alt-belowCom,cl(zDist,-1200,1200))
let terFade=cl(1-(alt-2600)/3400,0,1)
if(terrainMesh?.material){
let mat=terrainMesh.material,needTrans=terFade<.995
if(mat.transparent!==needTrans){mat.transparent=needTrans;mat.depthWrite=!needTrans;mat.needsUpdate=true}
mat.opacity=terFade}
if(padGroup){
padGroup.visible=alt<4200&&Math.hypot(hDist,zDist)<1200
if(padGroup.userData?.beacons?.length){
let blink=.55+.45*Math.sin(nowMs*.006)
for(let bc of padGroup.userData.beacons)bc.visible=blink>.45}}}}

// Pooled debris in local horizon space
for(let [idx,db] of (m.debris||[]).entries()){
let dEnt=debrisMap.get(idx)
let dbSig=db.parts.map(p=>p.join(',')).join('|')
if(!dEnt||dEnt.sig!==dbSig){
if(dEnt){disposeGroupGeos(dEnt.grp);scene.remove(dEnt.grp)}
let bm=buildRocketGroup(db.parts,{})
dEnt={sig:dbSig,grp:bm?.grp||new T.Group()};scene.add(dEnt.grp);debrisMap.set(idx,dEnt)}
let dxW=db.x-m.x,dyW=db.y-m.y,dzW=(db.z||0)-mz
let px=dxW*_vE.x+dyW*_vE.y+dzW*_vE.z,py=dxW*_vU.x+dyW*_vU.y+dzW*_vU.z,pz=dxW*_vN.x+dyW*_vN.y+dzW*_vN.z
dEnt.grp.visible=true;dEnt.grp.position.set(px,py,pz);dEnt.grp.rotation.z=db.angle-radAng}
for(let [k,v] of debrisMap.entries()){if(k>=(m.debris?.length||0)){disposeGroupGeos(v.grp);scene.remove(v.grp);debrisMap.delete(k)}}

// Soft sprite smoke: launchpad steam, exhaust contrail, staging burst, RCS puffs
exhaustAcc+=dt
_vThr.set(0,-1,0).applyQuaternion(_qLocal).normalize()
_vVel.set(m.vx*_vE.x+m.vy*_vE.y+mvz*_vE.z,m.vx*_vU.x+m.vy*_vU.y+mvz*_vU.z,m.vx*_vN.x+m.vy*_vN.y+mvz*_vN.z)
if(burn>.08&&alt<220&&exhaustAcc>.028){
let col=m.body==='mars'?0xd47652:m.body==='moon'?0x989fa8:0xf0f5fb
spawnPuff((Math.random()-.5)*3.5,-belowCom+.6,(Math.random()-.5)*3.5,(Math.random()-.5)*22,1.5+Math.random()*5,(Math.random()-.5)*22,col,2.6+Math.random()*2.2,1.05,3.4,.44)
exhaustAcc=0
}else if(burn>.15&&alt>=220&&alt<18000&&!vac&&exhaustAcc>.045){
let exX=_vThr.x*(belowCom+2.2),exY=_vThr.y*(belowCom+2.2),exZ=_vThr.z*(belowCom+2.2)
spawnPuff(exX,exY,exZ,_vThr.x*32-_vVel.x*.25+(Math.random()-.5)*4,_vThr.y*32-_vVel.y*.25+(Math.random()-.5)*4,_vThr.z*32-_vVel.z*.25+(Math.random()-.5)*4,0xf5f8fc,1.4,.95,2.6,.3)
exhaustAcc=0}
if(!m.auto&&m.sub!=='pad'&&((m.turn||0)||(m.pitchIn||0)||(m.rollIn||0))&&Math.random()<.35){
spawnPuff((Math.random()-.5)*2,2.5,(Math.random()-.5)*2,(Math.random()-.5)*8,(Math.random()-.5)*4,(Math.random()-.5)*8,0xdff2ff,.45,.32,2.2,.25)}

let dc=m.debris?.length||0
if(dc>lastDebrisCount&&Math.abs(m.time-lastDebrisTime)>.2){
for(let i=0;i<10;i++)spawnPuff((Math.random()-.5)*2.5,0,(Math.random()-.5)*2.5,(Math.random()-.5)*14,(Math.random()-.5)*14,(Math.random()-.5)*14,0xf0f6ff,1.5,.7,2.8,.48)
lastDebrisTime=m.time}
lastDebrisCount=dc
for(let p of puffs){
if(p.life<=0){p.m.visible=false;continue}
p.life-=dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt
let k=1-p.life/p.max
p.m.scale.setScalar(p.s0*(1+k*p.grow));p.m.material.opacity=Math.max(0,(p.life/p.max)*p.op0)}

// Smooth camera distance interpolation + ultra-subtle bounded liftoff micro-rumble (zero violent shake)
camDistCur+=(camDist-camDistCur)*Math.min(1,dt*10)
let rumble=(burn*atmoFrac*.025+(m.heat||0)*.03)
let sx=rumble*Math.sin(nowMs*.047),sy=rumble*Math.cos(nowMs*.061)
cam.position.set(Math.sin(camYaw)*Math.cos(camPitch)*camDistCur+sx,Math.sin(camPitch)*camDistCur+sy,Math.cos(camYaw)*Math.cos(camPitch)*camDistCur)
cam.lookAt(0,0,0)
renderer.render(scene,cam);return true}

function toMapVec(sx,sy,sz,out){
return out.set((sx||0)*MAP_SCALE,(sz||0)*MAP_SCALE,-(sy||0)*MAP_SCALE)}

// Orbits, spheres of influence and flight paths are ribbons built in screen space: a thin core inside a soft halo,
// added to the sky, so they keep their width in CSS pixels on any display.
// A ring is brightest just behind its body, in the body's own colour, and thins to a faint thread for the rest of the
// turn. Its near half is stronger than its far half. It fades where it would only read as a straight bar: seen
// edge-on, far beyond the look point, or bent less than the screen can show. It also dies out in the glare of the star.
// The two views set orbitReach (the scale of the look) and orbitGraze (how soon a ring thins when seen edge-on).
// calm lowers the trails on the flight map, where the lines are an instrument under the labels.
const orbitReach={value:1e9},orbitGraze={value:.1}
const orbitLens={view:{value:new T.Vector2(1,1)},px:{value:1},clock:{value:0},calm:{value:1},star:{value:new T.Vector3(0,0,-1)}}
const _orbP=new T.Vector3(),_orbE=new T.Euler()
// How overview() turned the camera away from the pose it was handed.
const atlasTwist=new T.Quaternion()
const ORBIT_VS=`attribute vec3 along;attribute vec2 mark;
uniform vec2 view;uniform float px,wide,size,head,reach,graze,calm;uniform vec4 look;uniform vec3 kind;
varying float turn,side,span,keep,front;
void main(){
 turn=mark.x;side=mark.y;
 vec4 w=modelMatrix*vec4(position,1.),c=projectionMatrix*viewMatrix*w,t=projectionMatrix*viewMatrix*vec4(mat3(modelMatrix)*along,0.);
 // Direction of the curve on screen, from the derivative of the projection. There is no division, so it also
 // holds for points behind the camera and the strip needs no cut at the near plane.
 vec2 dir=(t.xy*c.w-c.xy*t.w)*view;float len=length(dir);dir=len>0.?dir/len:vec2(1.,0.);
 vec3 eye=cameraPosition-w.xyz;float away=length(eye);
 // +1 at the point of the ring nearest to the camera, -1 at the farthest.
 float depth=size>0.?clamp(((viewMatrix*w).z-(viewMatrix*vec4(modelMatrix[3].xyz,1.)).z)/size,-1.,1.):1.;
 front=smoothstep(-1.,1.,depth);
 // size*projection/far is the radius of the arc on screen, in screen heights. The distance is the nearer of the
 // vertex and the ring centre: the far side of a ring too large for the frame is a flat, near-straight line
 // and fades with the rest.
 keep=mix(1.,smoothstep(.02,.02+2.2*graze,abs(eye.y)/away)*(1.-smoothstep(4.,14.,away/reach))*(1.-smoothstep(.6,1.5,size*projectionMatrix[1][1]*.5/min(away,length((viewMatrix*vec4(modelMatrix[3].xyz,1.)).xyz)))),kind.x);
 // The ribbon swells behind the body and on the near half.
 span=wide*(1.+.45*calm*look.y*exp(-fract((head-turn)/6.2831853)/look.z))*(1.-kind.z*.36*(1.-front));
 gl_Position=c;gl_Position.xy+=vec2(-dir.y,dir.x)*side*span*px*2./view*c.w;
}`
const ORBIT_FS=`uniform vec3 tint,cool,star,kind;uniform vec4 look,form;uniform float opacity,head,px,clock,flow,wide,calm,through;
varying float turn,side,span,keep,front;
float hash(float n){return fract(sin(n*91.17)*43758.5453);}
void main(){
 float u=fract((head-turn)/6.2831853),tail=exp(-u/look.z),trail=calm*look.y*(.8*tail+.2*exp(-u/(look.z*4.)));
 // Distance from the centre line in CSS pixels. The core never gets thinner than the display can draw without crawling.
 float d=abs(side)*span,cw=max(form.x*span/wide,.72/px),hw=span/2.4;
 float core=exp(-d*d/(cw*cw)),halo=form.z*exp(-d*d/(hw*hw));
 float deep=1.-kind.z*(1.-front);
 vec3 c=(cool*look.x*deep+(tint*trail+calm*look.y*.14*tail*tail*tail)*(.5+.5*deep))*(core+halo);
 if(form.w>0.){
  // Radians of the turn per CSS pixel, from the screen derivative.
  float g=max(length(vec2(dFdx(turn),dFdy(turn))),1e-9)*px;
  if(kind.y>1.5){
   // Dust: dots at a steady pitch on screen. Two octaves cross-fade, so the count doubles without a jump.
   float k=log2(6.2831853/(g*11.)),n=exp2(floor(k)),m=0.;
   for(int j=0;j<2;j++){
    float nn=j==0?n:n*2.,cell=(turn-flow)*nn/6.2831853,r=hash(mod(floor(cell),nn)+nn),a=(fract(cell)-.5)*6.2831853/(nn*g);
    m+=(j==0?1.:fract(k))*(.35+.65*r)*exp(-(a*a+d*d)/(cw*cw*1.6));}
   c=(cool*look.x*deep+tint*trail*(.5+.5*deep))*(m*2.2+halo*.6);
  }else{
  // Beads at a fixed number per turn. gap is their spacing on screen in CSS pixels.
  float gap=6.2831853/(form.w*g);
  float cell=turn*form.w/6.2831853-flow,id=mod(floor(cell),form.w),a=(fract(cell)-.5)*gap,r=hash(id+1.);
  if(kind.y>.5){
   // Dotted line: the dots merge back into a plain line where they would crowd closer than the eye can separate.
   float bead=exp(-a*a/(cw*cw*2.2))*min(2.4,gap/(cw*2.6));
   c*=mix(1.,bead,smoothstep(3.5,7.,gap));
  }else{
   // Sparse motes that drift the way the body moves.
   float mote=step(.6,r)*exp(-(a*a+d*d)/(2.2*cw*cw+.8))*smoothstep(9.,20.,gap)*(.55+.45*sin(clock*(.7+r)+r*40.));
   c+=mix(tint,vec3(1.),.4)*look.w*mote*(.3+.7*tail+look.x);
  }}
 }
 // Where the layers add up past full brightness the colour keeps its hue: the head of a trail is not a white bar.
 c/=max(1.,max(c.r,max(c.g,c.b)));
 // through is the share of the star's glare a line is spared.
 float glare=star.z>0.?mix(smoothstep(star.z,star.z*2.4,length(gl_FragCoord.xy-star.xy)),1.,through):1.;
 gl_FragColor=vec4(c*(opacity*keep*glare*(1.-smoothstep(.86,1.,abs(side)))),1.);
}`
// Where the star is on screen and how large it is drawn, for the glare rule. The star sits at the origin of the map.
function orbitSight(output,camera){
let v=orbitLens.view.value
output.getDrawingBufferSize(v);orbitLens.px.value=output.getPixelRatio();orbitLens.clock.value=performance.now()*.001%4096
let z=-_orbP.set(0,0,0).applyMatrix4(camera.matrixWorldInverse).z
_orbP.set(0,0,0).project(camera)
orbitLens.star.value.set((_orbP.x+1)*v.x/2,(_orbP.y+1)*v.y/2,atlasStar?.visible&&z>0?E.SUN.r*MAP_SCALE*atlasStar.scale.x*camera.projectionMatrix.elements[5]*v.y/(2*z):-1)}
// look: thread level, trail gain, trail length in turns, mote gain. form: core px, halo px, halo gain, beads per turn.
// kind: ring rules on, dotted, near-far contrast. through: the share of the star's glare the line is spared. With the
// whole system on a phone the home ring lies inside that glare, and it is the one ring that has to be found.
const ORBIT_LOOKS={
planet:{look:[.12,.95,.1,.55],form:[.85,3.2,.3,48],kind:[1,0,.55],drift:.11,mix:.35},
home:{look:[.3,1,.11,.8],form:[1,3.8,.4,48],kind:[1,0,.45],drift:.11,mix:1,through:.75},
moon:{look:[.16,.7,.1,0],form:[.8,2.8,.26,0],kind:[1,0,.5],mix:.5},
soi:{look:[.42,0,1e3,0],form:[.8,2.4,.2,96],kind:[1,1,0],mix:1},
mark:{look:[.85,0,1e3,0],form:[.95,2.8,.34,0],kind:[0,0,0],mix:1},
meet:{look:[.6,0,1e3,0],form:[.9,2.6,.28,64],kind:[0,1,0],mix:1},
path:{look:[.8,0,1e3,.9],form:[1.1,3.6,.42,40],kind:[0,0,0],drift:.45,mix:1}}
function orbitRibbon(geo,style,color,radius,body,centre){
let s=ORBIT_LOOKS[style]
// A handheld screen is small and dense: there the glow round a trail is a third narrower and a third weaker.
let slim=lowPower&&s.look[1]>0?.67:1,form=[s.form[0],s.form[1]*slim,s.form[2]*slim,s.form[3]]
// The shader writes display values, so colours are stored as sRGB. The trail colour is the body's own, a little richer.
let tint=new T.Color(color).convertLinearToSRGB(),hsl={};tint.getHSL(hsl);tint.setHSL(hsl.h,Math.min(1,hsl.s*1.2+.1),cl(hsl.l,.56,.7))
let u={tint:{value:tint},cool:{value:new T.Color(0x9fb6e6).convertLinearToSRGB().lerp(tint,s.mix)},look:{value:new T.Vector4(...s.look)},form:{value:new T.Vector4(...form)},kind:{value:new T.Vector3(...s.kind)},
flow:{value:0},wide:{value:form[1]*2.4},through:{value:s.through||0},size:{value:0},head:{value:0},opacity:{value:1},reach:orbitReach,graze:orbitGraze,...orbitLens}
let mat=new T.ShaderMaterial({uniforms:u,vertexShader:ORBIT_VS,fragmentShader:ORBIT_FS,transparent:true,depthWrite:false,side:T.DoubleSide,extensions:{derivatives:true},
// The line is screened over the frame and not added to it: on black the two are the same, and across the nebula a
// trail keeps its own colour where the sum would be white.
blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcColorFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
// `opacity` stays a plain property for the callers.
Object.defineProperty(mat,'opacity',{get:()=>u.opacity.value,set:v=>{u.opacity.value=v}})
let line=new T.Mesh(geo,mat);line.userData.orbit=true;line.frustumCulled=false
// Bodies move towards a growing map angle (their mean motion is negative in mission axes).
line.onBeforeRender=(output,_,camera)=>{
 orbitSight(output,camera)
 // How far the beads have run. It is wrapped here at a whole number of beads (of turns, for dust), where the
 // pattern repeats, so the motes never jump: the shader's own clock wraps every 68 minutes.
 let run=performance.now()*.001*(s.drift||0);u.flow.value=s.kind[1]>1.5?run*.01%tau:form[3]?run%form[3]:run%4096
 let e=line.matrixWorld.elements;u.size.value=radius*Math.hypot(e[0],e[1],e[2])
 if(body){let b=body(),c=centre?centre():null;u.head.value=Math.atan2(b.z-(c?c.z:0),b.x-(c?c.x:0))}}
return line}
// A ring in the orbital plane. `body` returns the position of the body that rides it, `centre` of what it circles.
function makeOrbitLine(radius,segs,color,style,body,centre){
let pos=[],along=[],mark=[],index=[]
for(let i=0;i<=segs;i++){
 let a=(i/segs)*tau,x=Math.cos(a),z=Math.sin(a)
 pos.push(x*radius,0,z*radius,x*radius,0,z*radius);along.push(-z,0,x,-z,0,x);mark.push(a,1,a,-1)
 if(i<segs)index.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}
let geo=new T.BufferGeometry()
geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('along',new T.Float32BufferAttribute(along,3));geo.setAttribute('mark',new T.Float32BufferAttribute(mark,2));geo.setIndex(index)
return orbitRibbon(geo,style,color,radius,body,centre)}
function makeCircleLine(radius,segs,color,style='soi'){return makeOrbitLine(radius,Math.max(segs,96),color,style)}
// A ribbon through up to `max` points that change every frame. set(points,count) takes xyz triples.
function makePathLine(max,color){
let pos=new Float32Array(max*6),along=new Float32Array(max*6),mark=new Float32Array(max*4),index=[]
for(let i=0;i<max;i++){mark[i*4+1]=1;mark[i*4+3]=-1;if(i<max-1)index.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}
let geo=new T.BufferGeometry()
geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('along',new T.BufferAttribute(along,3));geo.setAttribute('mark',new T.BufferAttribute(mark,2));geo.setIndex(index)
geo.setDrawRange(0,0)
let line=orbitRibbon(geo,'path',color,0)
line.userData.set=(p,n)=>{
 for(let i=0;i<n;i++){
  let a=Math.max(0,i-1)*3,b=Math.min(n-1,i+1)*3,x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],l=Math.hypot(x,y,z)||1,k=i*6
  for(let j=0;j<2;j++,k+=3){pos[k]=p[i*3];pos[k+1]=p[i*3+1];pos[k+2]=p[i*3+2];along[k]=x/l;along[k+1]=y/l;along[k+2]=z/l}
  mark[i*4]=mark[i*4+2]=tau*i/Math.max(1,n-1)}
 for(let a of Object.values(geo.attributes))a.needsUpdate=true
 geo.setDrawRange(0,Math.max(0,n-1)*6);line.visible=n>1}
line.userData.tint=hex=>{line.material.uniforms.tint.value.setHex(hex).convertLinearToSRGB();line.material.uniforms.cool.value.copy(line.material.uniforms.tint.value)}
return line}

// The nebula is one equirectangular panorama, 2048x1024 JPEG without stars, embedded so the game stays one file.
const SKY_NEBULA='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAQACAADAREAAhEBAxEB/8QAGwABAAMBAQEBAAAAAAAAAAAAAAECAwQFBgf/xAA4EAACAgEEAQQBAwMDBAMAAQUAAQIRAwQSITFBEyJRYQUycYEUQpEjUqEGFbHBM2LRQ5I0U3KC/8QAGQEBAQEBAQEAAAAAAAAAAAAAAAECAwQF/8QAJREBAQEBAAMBAAMBAAMBAQEAAAERAgMSITETQVEEFCJhMnFC/9oADAMBAAIRAxEAPwD8EOqAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAgFAgFAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAgAAAAoEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAIBQAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAgkoAQQCgBIEAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARRIEAKAkABAEgAAAAAAARQAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgBIAAAAgCQIAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKAAAQAAAAUCCSgAAAAAAAAAAAAAAAKBAAggAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACiQAEEAAAAkoAAAACACAACAUCAAAAAAAAAAAAAAAAAAAAAAAAACiQAAAAAAAIAUBIAAUCAAAAABQAAAAAAAAACABAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFACQIAkAAAAAAAAAAAAAABQEAAAAAAAEAAAAFAAQAAAAAAAAJKAAAAAAABQAABgAAAAAAAAAAAAAAAAAAAAIAEeABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB4KADwBIAAAAAAAAoAAAAgAAAAABAACQAACCCSiAFAAAAgACgAAAAFASAAAAAAAUAAE0UQAAkCCAAAAAAAAAAkqAUCAVBAIAAABAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQIBQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUSBAEgAAAAUAAAiBVAARIACAAUIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAE0UAgBAUAEAAUCAAAACgQSioFAABBFCAAIAAAAAgAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUCAAAFAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAElAAAAAABQAkqBAAAAFATRQoBRBAAABAAigAAAKAQCgAAAIAAAAAAAAAAAKAAAAAATRQCBQIIAkAAAgKACAAAFACyXBUKAMCpKoQCgQCAAAAAAEACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoEAAAKAAgFEgQQCgAIBQAECigQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKFASAAAABQAAACAkqAAgkCSoAAHgBQEUQAqAIAEAAVQIAAAUCAAKAAAAgAAAAoAAAAABJQCJAgoEAKUAAAAAACAJAAACRRZLkCaKKtEFSIBUgQQAAAAQAAAABBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoASAAACgAAAAAAAAAAABAAAAAEEAAAAACgQCgQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAEgAAAAUAAAgAAAAAAAAAAACCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUSAAAAAAAUCAAAAAAEAADAACCSiAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJKIAkAAAgCQIIAAAAAAAAAAAAFAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABPkoggAAJKIAkCABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH/9k='
let skyPicture=null
// Where the live globe covers the sky in the coming overview frame: centre and radius on screen.
// The atlas reports it through overview, which it already calls.
const skyGlobe=new T.Vector3()
overview.skyFocus=(x,y,r)=>{skyGlobe.set(x,y,r)}
// Sky dome and stars at infinity in one frame of reference: they turn with the planets and never slide.
function makeSky(){
let tex=new T.Texture();tex.generateMipmaps=false;tex.minFilter=tex.magFilter=T.LinearFilter;tex.wrapS=T.RepeatWrapping
let u={sky:{value:tex},gain:{value:1},ready:{value:0},laps:{value:3},cut:{value:new T.Vector2(.05,.4)},focus:{value:new T.Vector3()},sun:{value:new T.Vector4(0,0,1,0)}}
// The picture is decoded once and shared by every sky built later.
if(typeof Image!=='undefined'){
 if(!skyPicture){skyPicture=new Image();skyPicture.src=SKY_NEBULA}
 const show=()=>{tex.image=skyPicture;tex.needsUpdate=true;u.ready.value=1}
 // If the picture cannot be decoded the sky stays plain, and the next sky built tries again.
 if(skyPicture.complete&&skyPicture.naturalWidth)show();else{let waiting=skyPicture;waiting.addEventListener('load',show,{once:true});waiting.addEventListener('error',()=>{if(skyPicture===waiting)skyPicture=null},{once:true})}}
let dome=new T.Mesh(new T.BoxGeometry(2,2,2),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthTest:false,depthWrite:false,
vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;gl_Position.z=gl_Position.w*.9999;}',
fragmentShader:`uniform sampler2D sky;uniform float gain,ready,laps;uniform vec2 cut;uniform vec3 focus;uniform vec4 sun;varying vec3 ray;
void main(){
 vec3 d=normalize(ray);
 // The panorama goes \`laps\` times round the sky at that fraction of its size: three times in a wide frame, five in a
 // tall one, which sees a narrow strip of sky. The ribbon stays narrow and most of the sky stays black.
 float x=fract(atan(d.z,d.x)*laps/6.2831853+${SKY_TURN.toFixed(4)}),lat=asin(clamp(d.y,-1.,1.));
 // The ribbon climbs across the panorama. The shear lays it along one circle of latitude, so it is in view from any side of the system.
 float y=(lat+${SKY_DIP.toFixed(4)})*laps/3.1415927+.5+.46*(x-.5);
 // Only the light above the panorama's own background is added, so the poles and the seams stay plain sky.
 vec3 gas=max(texture2D(sky,vec2(x,clamp(y,0.,1.))).rgb-vec3(.02,.02,.066),0.)*smoothstep(.5,.455,abs(x-.5));
 // The faint outer haze is pressed down, the bright core is kept.
 gas*=smoothstep(cut.x,cut.y,max(gas.r,max(gas.g,gas.b)))*vec3(.84,.96,1.08);
 // Right around the live globe the gas steps back, so the planet is not competing with the ribbon behind it.
 gas*=mix(.3,1.,smoothstep(1.,2.,length(gl_FragCoord.xy-focus.xy)/max(focus.z,.001)));
 // It steps back round the star as well, out to a few disks: a bright knot of the ribbon beside the disk would burn
 // to white there and bury the star's own streamers. sun is the way to the star and the angle its disk covers.
 gas*=mix(.16,1.,smoothstep(1.,6.5,acos(clamp(dot(d,sun.xyz),-1.,1.))/max(sun.w,1e-5)));
 vec3 c=vec3(.008,.011,.028)+gas*gain*ready;
 // Break up 8-bit banding in the dark gradients.
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;
 gl_FragColor=vec4(c,1.);
}`}))
dome.frustumCulled=false;dome.renderOrder=-20
// The dome frames itself as it is drawn: a tall view gets the narrower ribbon, and the globe's place, given in
// CSS pixels from the top left, is spent by this one frame.
dome.onBeforeRender=(out,stage,eye)=>{let px=out.getPixelRatio(),tall=eye.aspect<.78;u.laps.value=tall?5:3;u.cut.value.set(tall?.15:.05,tall?.55:.4)
u.focus.value.set(skyGlobe.x*px,out.domElement.height-skyGlobe.y*px,skyGlobe.z*px);skyGlobe.z=0}
let count=lowPower?14000:26000,pos=[],col=[],size=[],seed=20261223
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
let v=new T.Vector3()
for(let i=0;i<count;i++){
 // Rejection sampling crowds two thirds of the stars towards the ribbon.
 for(let k=0;k<12;k++){let y=rnd()*2-1,a=rnd()*tau,r=Math.sqrt(1-y*y);v.set(r*Math.cos(a),y,r*Math.sin(a));let lat=Math.asin(y)+SKY_DIP;if(i%3===0||rnd()<Math.exp(-lat*lat*9))break}
 // Most stars are faint dust. Fewer than one in a hundred gets a halo.
 let big=rnd()>.992?.45+.55*rnd():Math.pow(rnd(),6)*.3,warm=rnd()
 pos.push(v.x,v.y,v.z);size.push(1+big*3.4,.16+.5*Math.pow(rnd(),2)+big,rnd()*tau)
 col.push(...(warm<.62?[.78,.87,1]:warm<.86?[1,.97,.92]:warm<.96?[1,.86,.66]:[1,.7,.52]))}
let geo=new T.BufferGeometry()
geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('tone',new T.Float32BufferAttribute(col,3));geo.setAttribute('star',new T.Float32BufferAttribute(size,3))
let su={px:{value:1},clock:{value:0},gain:{value:1},sunWay:{value:new T.Vector3(0,0,1)},sunWide:{value:0}}
let stars=new T.Points(geo,new T.ShaderMaterial({uniforms:su,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
vertexShader:`attribute vec3 tone,star;uniform float px,clock,gain,sunWide;uniform vec3 sunWay;varying vec4 ink;varying float wide;
void main(){
 gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;gl_Position.z=gl_Position.w*.9999;
 wide=smoothstep(2.2,4.4,star.x);
 // The sprite is larger than the visible core, so small stars stay round at any pixel ratio.
 gl_PointSize=(2.6+star.x*(1.5+3.*wide))*px;
 // Stars drown in the glare around the star of the system.
 float glare=smoothstep(sunWide*1.4,sunWide*7.,acos(clamp(dot(position,sunWay),-1.,1.)));
 ink=vec4(tone,min(1.,star.y)*gain*glare*(.88+.12*sin(clock*(.6+star.z*.2)+star.z*40.)));
}`,fragmentShader:`varying vec4 ink;varying float wide;
void main(){
 float r=length(gl_PointCoord-.5)*2.;
 float core=exp(-r*r*mix(5.,26.,wide)),halo=wide*.2*exp(-r*r*3.2);
 gl_FragColor=vec4(ink.rgb,ink.a*(core+halo)*(1.-smoothstep(.8,1.,r)));
}`}))
stars.frustumCulled=false;stars.renderOrder=-19
let grp=new T.Group();grp.add(dome,stars)
grp.userData.tex=tex
// sunSize is the drawn radius of the star in map units, sunAt the place it is drawn at when that is not the origin of the map.
grp.userData.use=(output,gain,sunSize,sunAt)=>{u.gain.value=gain;su.gain.value=.6+.4*gain;su.px.value=output.getPixelRatio();su.clock.value=performance.now()*.001
let way=su.sunWay.value.copy(sunAt||atlasStar.position).sub(mapCam.position),far=Math.max(way.length(),1e-6);way.multiplyScalar(1/far);su.sunWide.value=Math.atan(sunSize/far)
u.sun.value.set(way.x,way.y,way.z,su.sunWide.value)}
return grp}

function initMapScene(){
if(mapScene)return
mapScene=new T.Scene()
mapCam=new T.PerspectiveCamera(44,1,.12,95000)
// Only the star lights the system. Night sides get a weak cold fill here and a floor of their own colours in worldModel.
mapScene.add(new T.AmbientLight(0x7f9be0,.34))
let sunPt=new T.PointLight(0xfff4e2,3.3,0,0);sunPt.position.set(0,0,0);mapScene.add(sunPt)
mapSky=makeSky();mapScene.add(mapSky)

// Central Star (Солярис)
let sunR=(E.SUN?.r||2600000)*MAP_SCALE
atlasStar=solarModel(sunR);mapScene.add(atlasStar)
updateOptics=solarOptics()

// All 8 Solar System planets around Солярис in real orbital order & relative distances
mapBodies.clear()
let planets=E.PLANETS||[E.EARTH,E.MARS]
for(let p of planets){
let orbR=p.orbitR*MAP_SCALE
let mesh
let orbLine=makeOrbitLine(orbR,240,p.id==='earth'?0x8ae0bd:p.color||'#8aa8d4',p.id==='earth'?'home':'planet',()=>mesh.position)
mapScene.add(orbLine)
if(p.id==='earth'){
mesh=buildSeleneGlobeGroup({pinSize:1.5,pinOp:.35,reliefScale:.008,nightFloor:.34,fadeMap:0})
mapEarth=mesh
}else{
let grp=new T.Group(),tex=makePlanetTex(p.kind||'rock')
let sph=worldModel(tex)
grp.add(sph)
if(p.halo){let [hr,hg,hb]=p.halo.split(',');grp.add(makeFresnelHalo(hr,hg,hb,'.56',1.09,true))}
if(p.ring){grp.add(makePlanetRing(p.ring[0],p.ring[1],p.kind||'saturn',p.ringTilt??.42))}
mesh=grp}
mesh.scale.setScalar(p.r*MAP_SCALE);mapScene.add(mesh)
let soiGrp=new T.Group(),sCol=new T.Color(p.color||'#8ab4e8').getHex()
soiGrp.add(makeCircleLine(p.soi*MAP_SCALE,72,sCol))
soiGrp.add(new T.Mesh(new T.SphereGeometry(p.soi*MAP_SCALE,24,16),new T.MeshBasicMaterial({color:sCol,transparent:true,opacity:.04,depthWrite:false,side:T.DoubleSide})))
mapScene.add(soiGrp)
mapBodies.set(p.id,{def:p,mesh,soi:soiGrp,orbit:orbLine})}

// Лунара orbiting Селена (3rd planet)
mapMoonOrbit=makeOrbitLine(E.MOON.orbitR*MAP_SCALE,160,0xb9c6de,'moon',()=>mapMoon.position,()=>mapEarth.position)
mapScene.add(mapMoonOrbit)
let moonTex=makePlanetTex('moon')
mapMoon=worldModel(moonTex)
mapMoon.scale.setScalar(E.MOON.r*MAP_SCALE);mapScene.add(mapMoon)
mapMoonSoi=new T.Group()
mapMoonSoi.add(makeCircleLine(E.MOON.soi*MAP_SCALE,72,0xa8c4e8))
mapMoonSoi.add(new T.Mesh(new T.SphereGeometry(E.MOON.soi*MAP_SCALE,24,16),new T.MeshBasicMaterial({color:0x88b4e8,transparent:true,opacity:.045,depthWrite:false,side:T.DoubleSide})))
mapScene.add(mapMoonSoi)

mapTrajPos=new Float32Array(MAX_TRAJ_PTS*3)
mapTrajLine=makePathLine(MAX_TRAJ_PTS,0x7ce8ff);mapScene.add(mapTrajLine)

let mkDot=(col)=>new T.Mesh(new T.SphereGeometry(1,14,10),new T.MeshBasicMaterial({color:col}))
mapApDot=mkDot(0x8be4ff);mapPeDot=mkDot(0xffd97d);mapEncDot=mkDot(0xffe184)
mapTliRing=makeCircleLine(1,32,0xffde7a,'mark')
mapEncSoi=makeCircleLine(1,64,0xffd273,'meet')
for(let obj of [mapApDot,mapPeDot,mapEncDot,mapTliRing,mapEncSoi]){obj.visible=false;mapScene.add(obj)}}

function resetOrbit(){mapYaw=Math.PI-.32;mapPitch=.28;mapFocusLast="";mapSnap=true}
function mapOrbit(dx,dy){mapYaw+=dx*.008;mapPitch=cl(mapPitch+dy*.007,-1.48,1.48)}
function mapZoomBy(f){mapDist=cl(mapDist/f,1.5,26000)}
function setMapFocus(focus){
mapFocusLast=focus;mapSnap=true
if(focus==='sun')mapDist=1450
else if(focus==='ship')mapDist=9.5
else if(focus==='moon')mapDist=6.5
else{let bd=E.bodyOf?E.bodyOf(focus):null;mapDist=bd?cl(bd.r*MAP_SCALE*4.2,6.5,85):12.5}}

function renderMap(m,canvas,opts={},dt=.033){
if(renderer&&canvas&&renderer.domElement!==canvas)dispose()
if(!renderer&&canvas)init(canvas)
if(!renderer||!canvas||!m)return false
initMapScene()
let rect=canvas.getBoundingClientRect(),w=Math.max(240,Math.round(rect.width)),h=Math.max(200,Math.round(rect.height))
let dpr=Math.min(typeof devicePixelRatio!=='undefined'?devicePixelRatio:1,typeof mobileDpr==="number"&&navigator.maxTouchPoints>0?Math.min(1.5,mobileDpr):1.5)
if(w!==lastW||h!==lastH||dpr!==lastDpr){
lastW=w;lastH=h;lastDpr=dpr
renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)}

renderer.setClearColor(0x040710,1)
let planetPosFn=E.planetPos||((id,t)=>id==='moon'?E.lunarBody(t):id==='mars'?(E.marsBody?E.marsBody(t):{x:5200000,y:0,vx:0,vy:0}):{x:0,y:0,vx:0,vy:0})
let earthP=planetPosFn('earth',m.time),moonRel=E.lunarBody(m.time)
for(let [pid,ent] of mapBodies.entries()){
ent.orbit.scale.setScalar(1)
let pp=planetPosFn(pid,m.time)
toMapVec(pp.x,pp.y,0,_mP1)
ent.mesh.position.copy(_mP1);ent.soi.position.copy(_mP1)
if(pid==='earth'){
updateHomeQuat(m.homeId)
ent.mesh.quaternion.setFromAxisAngle(_vUpY,-surfaceSpin(m)).multiply(_qPlanetSpin.setFromAxisAngle(_mP2.set(1,0,0),-Math.PI/2)).multiply(_qHome)
if(ent.mesh.userData?.clouds)ent.mesh.userData.clouds.rotation.y=m.time*.000013
}else ent.mesh.rotation.y=m.time*tau/(ent.def.gas?36000:92000)}

toMapVec(earthP.x+moonRel.x,earthP.y+moonRel.y,0,_mP1)
if(mapMoon){mapMoon.position.copy(_mP1);mapMoon.rotation.y=moonRel.angle}
if(mapMoonSoi)mapMoonSoi.position.copy(_mP1)
if(mapMoonOrbit){toMapVec(earthP.x,earthP.y,0,_mP2);mapMoonOrbit.position.copy(_mP2)}

let originHelio=m.body==='sun'?{x:0,y:0,vx:0,vy:0}:planetPosFn(m.body,m.time)
let b=E.bodyOf?E.bodyOf(m.body):E.EARTH
let mz=m.z||0,mvz=m.vz||0
let shipHx=originHelio.x+m.x,shipHy=originHelio.y+m.y,shipHz=mz

let focus=opts.focus||'earth'
if(focus!==mapFocusLast)setMapFocus(focus)
let focDef=E.bodyOf?E.bodyOf(focus):null
let minD=focus==='sun'?72:focus==='ship'?1.5:(focDef?Math.max(1.5,focDef.r*MAP_SCALE*1.45):4.2)
if(opts.restricted&&focDef){minD=Math.max(minD,focDef.r*MAP_SCALE*28);mapDistCur=Math.max(mapDistCur,minD)}
mapDist=cl(mapDist,minD,26000)

if(focus==='ship'&&m.body==='earth'&&(m.height||0)<50000){
let lift=cl((m.height||0)/50000,0,1);lift=lift*lift*(3-2*lift)
mapDist=Math.max(mapDist,5.1-3.6*lift)
mapTarget.copy(mapEarth.position).lerp(toMapVec(shipHx,shipHy,shipHz,_mP2),lift)
}else if(focus==='sun')mapTarget.set(0,0,0)
else if(focus==='ship')toMapVec(shipHx,shipHy,shipHz,mapTarget)
else{let fp=planetPosFn(focus,m.time);toMapVec(fp.x,fp.y,0,mapTarget)}

let kSmooth=(dt>0&&!mapSnap)?Math.min(1,dt*14):1
mapSnap=false
mapTargetCur.lerp(mapTarget,m.sub==='pad'?1:kSmooth)
mapDistCur+=(mapDist-mapDistCur)*kSmooth
let needNear=cl(mapDistCur*.0018,.08,12),needFar=Math.max(95000,mapDistCur*5+30000)
if(mapCam.aspect!==w/h||Math.abs(needNear-mapCam.near)>mapCam.near*.15||Math.abs(needFar-mapCam.far)>mapCam.far*.15){
mapCam.aspect=w/h;mapCam.near=needNear;mapCam.far=needFar;mapCam.updateProjectionMatrix()}
let cp=Math.cos(mapPitch)
mapCam.position.set(mapTargetCur.x+Math.sin(mapYaw)*cp*mapDistCur,mapTargetCur.y+Math.sin(mapPitch)*mapDistCur,mapTargetCur.z+Math.cos(mapYaw)*cp*mapDistCur)
// Move along the viewing ray to the outer intersection of each safety shell.
let rayDir=mapCam.position.clone().sub(mapTargetCur).normalize()
function keepOutside(origin,radius){
let rel=mapTargetCur.clone().sub(origin),along=rel.dot(rayDir),shell=radius*1.045+needNear*2
let disc=along*along-rel.lengthSq()+shell*shell
if(disc<=0)return
let edge=Math.sqrt(disc)-along
if(edge>mapDistCur&&mapCam.position.distanceToSquared(origin)<shell*shell)mapCam.position.copy(mapTargetCur).addScaledVector(rayDir,edge)}
for(let ent of mapBodies.values())keepOutside(ent.mesh.position,ent.def.r*MAP_SCALE)
keepOutside(mapMoon.position,E.MOON.r*MAP_SCALE);keepOutside(new T.Vector3(),E.SUN.r*MAP_SCALE)
mapCam.lookAt(mapTargetCur)
mapCam.updateMatrixWorld(true)

// Sunlit shader update + zoom-adaptive hex/city details on Селена
if(mapEarth){
let dE=mapCam.position.distanceTo(mapEarth.position)
if(mapEarth.userData?.pins){let pOp=cl((12-dE)/6.5,0,.45);mapEarth.userData.pins.visible=pOp>.02;mapEarth.userData.pins.material.opacity=pOp}
if(mapEarth.userData?.borders){let bOp=cl((18-dE)/10,0,.25);mapEarth.userData.borders.visible=bOp>.02;mapEarth.userData.borders.material.opacity=bOp}
if(mapEarth.userData?.coasts){let cOp=dE<22?.68:dE<140?.34:.14;mapEarth.userData.coasts.visible=dE<240;mapEarth.userData.coasts.material.opacity=cOp}
let u=mapEarth.userData?.uniforms
if(u){
u.tide.value+=dt*.5
_vSunLocal.copy(mapEarth.position).negate()
if(_vSunLocal.lengthSq()<1e-6)_vSunLocal.set(0,0,1);else _vSunLocal.normalize()
_qInvEarth.copy(mapEarth.quaternion).invert()
_vSunLocal.applyQuaternion(_qInvEarth).normalize()
u.sunDir.value.copy(_vSunLocal);u.lightSpot.value.copy(_vSunLocal)}}

// True 3D conic orbital curve around active SOI body (handles vertical, suborbital, elliptical, inclined, and hyperbolic escape)
let ox=originHelio.x,oy=originHelio.y
let bodyOrb=E.orbitInfo(m.x,m.y,m.vx,m.vy,b.mu,b.r,mz,mvz)
let maxConic=m.body==='sun'?(E.PLANETS?E.PLANETS[E.PLANETS.length-1].orbitR*1.2:1e9):((b.soi||4400000)*1.12)
_mR.set(m.x,m.y,mz);_mV.set(m.vx,m.vy,mvz)
_mH.crossVectors(_mR,_mV)
let rMag=_mR.length(),v2=_mV.lengthSq(),hMag=_mH.length(),rSafe=Math.max(1,rMag)
let energy=v2*.5-b.mu/rSafe,bound=energy<-1e-6,p=(hMag*hMag)/b.mu
let ptCount=0,apWorld=null,peWorld=null

mapTrajLine?.userData.tint(bound?0x7ce8ff:0xffd67a)

if(bound&&rMag>10){
let a=Math.max(rMag*.5,-b.mu/(2*energy))
let dot=_mR.dot(_mV),k=v2-b.mu/rSafe
_mE.set((k*m.x-dot*m.vx)/b.mu,(k*m.y-dot*m.vy)/b.mu,(k*mz-dot*mvz)/b.mu)
let e=_mE.length(),rp=hMag>1e-3?p/(1+e):0,ra=Math.max(rMag,a*(1+e))
let peAlt=rp-b.r,apAlt=ra-b.r
if(hMag>10&&e<.999999){
_mH.divideScalar(hMag)
if(e>1e-4)_mPH.copy(_mE).divideScalar(e);else _mPH.copy(_mR).divideScalar(rMag)
_mQH.crossVectors(_mH,_mPH)
let subOrb=peAlt<-200,bSqrt=Math.sqrt(Math.max(0,1-e*e)),steps=MAX_TRAJ_PTS-2
for(let i=0;i<=steps;i++){
let EAnom=(i/steps)*tau,bx=a*(Math.cos(EAnom)-e),by=a*bSqrt*Math.sin(EAnom)
let rx=bx*_mPH.x+by*_mQH.x,ry=bx*_mPH.y+by*_mQH.y,rz=bx*_mPH.z+by*_mQH.z
let rad=Math.hypot(rx,ry,rz)
if(subOrb&&rad<b.r*.96)continue
toMapVec(ox+rx,oy+ry,rz,_mP1)
mapTrajPos[ptCount*3]=_mP1.x;mapTrajPos[ptCount*3+1]=_mP1.y;mapTrajPos[ptCount*3+2]=_mP1.z;ptCount++}
if(apAlt>50&&apAlt<maxConic*2)apWorld=[ox-ra*_mPH.x,oy-ra*_mPH.y,-ra*_mPH.z,apAlt]
if(peAlt>0||(peAlt>-b.r*.4&&apAlt>20000))peWorld=[ox+rp*_mPH.x,oy+rp*_mPH.y,rp*_mPH.z,peAlt]
}else if(ra>b.r+50){
_mPH.copy(_mR).divideScalar(rMag)
let r0=Math.max(b.r,rMag*.98),segs=28
for(let i=0;i<=segs;i++){
let rad=r0+(ra-r0)*(i/segs)
toMapVec(ox+rad*_mPH.x,oy+rad*_mPH.y,rad*_mPH.z,_mP1)
mapTrajPos[ptCount*3]=_mP1.x;mapTrajPos[ptCount*3+1]=_mP1.y;mapTrajPos[ptCount*3+2]=_mP1.z;ptCount++}
if(apAlt<maxConic*2)apWorld=[ox+ra*_mPH.x,oy+ra*_mPH.y,ra*_mPH.z,apAlt]}
}else if(rMag>10){
if(hMag>10){
let dot=_mR.dot(_mV),k=v2-b.mu/rSafe
_mE.set((k*m.x-dot*m.vx)/b.mu,(k*m.y-dot*m.vy)/b.mu,(k*mz-dot*mvz)/b.mu)
let e=_mE.length()
_mH.divideScalar(hMag)
if(e>1e-4)_mPH.copy(_mE).divideScalar(e);else _mPH.copy(_mR).divideScalar(rMag)
_mQH.crossVectors(_mH,_mPH)
let limit=Math.acos(cl((p/maxConic-1)/Math.max(1e-5,e),-.999,1))*.985
let steps=MAX_TRAJ_PTS-2
for(let i=0;i<=steps;i++){
let nu=-limit+2*limit*i/steps,denom=1+e*Math.cos(nu);if(denom<=1e-4)continue
let rad=p/denom;if(rad<b.r*.96||rad>maxConic*1.05)continue
let cNu=Math.cos(nu),sNu=Math.sin(nu)
toMapVec(ox+rad*(cNu*_mPH.x+sNu*_mQH.x),oy+rad*(cNu*_mPH.y+sNu*_mQH.y),rad*(cNu*_mPH.z+sNu*_mQH.z),_mP1)
mapTrajPos[ptCount*3]=_mP1.x;mapTrajPos[ptCount*3+1]=_mP1.y;mapTrajPos[ptCount*3+2]=_mP1.z;ptCount++}
let rp=p/Math.max(1e-5,1+e),peAlt=rp-b.r
if(peAlt>0)peWorld=[ox+rp*_mPH.x,oy+rp*_mPH.y,rp*_mPH.z,peAlt]
}else{
_mPH.copy(_mR).divideScalar(rMag)
let rEnd=Math.min(maxConic,rMag+(b.soi||4400000)),segs=24
for(let i=0;i<=segs;i++){
let rad=rMag+(rEnd-rMag)*(i/segs)
toMapVec(ox+rad*_mPH.x,oy+rad*_mPH.y,rad*_mPH.z,_mP1)
mapTrajPos[ptCount*3]=_mP1.x;mapTrajPos[ptCount*3+1]=_mP1.y;mapTrajPos[ptCount*3+2]=_mP1.z;ptCount++}}}

mapTrajLine.userData.set(mapTrajPos,ptCount)

let distToCam=v=>Math.max(1,mapCam.position.distanceTo(v))
let dotScale=v=>cl(distToCam(v)*.0085,.03,18)
let fmtAltFn=opts.fmtAlt||(v=>Math.abs(v)>=10000?(v/1000).toFixed(1)+' км':Math.round(v)+' м')

if(mapPeDot){
mapPeDot.visible=!!peWorld
if(peWorld){toMapVec(peWorld[0],peWorld[1],peWorld[2],mapPeDot.position);mapPeDot.scale.setScalar(dotScale(mapPeDot.position))}}
if(mapApDot){
mapApDot.visible=!!apWorld
if(apWorld){toMapVec(apWorld[0],apWorld[1],apWorld[2],mapApDot.position);mapApDot.scale.setScalar(dotScale(mapApDot.position))}}

let enc=opts.enc
if(mapEncDot&&mapEncSoi){
let showEnc=(m.body==='earth'||m.body==='sun')&&!!enc?.hit
mapEncDot.visible=showEnc;mapEncSoi.visible=showEnc
if(showEnc){
let tb=E.bodyOf(enc.target||'moon')
let mx=m.body==='earth'?earthP.x+enc.moonX:enc.moonX,my=m.body==='earth'?earthP.y+enc.moonY:enc.moonY
let sx=m.body==='earth'?earthP.x+enc.x:enc.x,sy=m.body==='earth'?earthP.y+enc.y:enc.y
toMapVec(mx,my,0,mapEncSoi.position);mapEncSoi.scale.setScalar((tb.soi||370000)*MAP_SCALE)
toMapVec(sx,sy,0,mapEncDot.position);mapEncDot.scale.setScalar(dotScale(mapEncDot.position)*1.2)}}

let showTli=m.body==='earth'&&!!m.milestones?.leo&&!m.milestones?.tli&&(m.target||'moon')==='moon'
if(mapTliRing){
mapTliRing.visible=showTli
if(showTli){
let winAng=moonRel.angle+1.78
toMapVec(earthP.x+bodyOrb.r*Math.cos(winAng),earthP.y+bodyOrb.r*Math.sin(winAng),0,mapTliRing.position)
mapTliRing.scale.setScalar(dotScale(mapTliRing.position)*2.2)}}

toMapVec(shipHx,shipHy,shipHz,_mP1)
if(mapCam.view?.enabled)mapCam.clearViewOffset()
mapCam.updateMatrixWorld()
// On the flight map the star keeps its mission size, but never less than a 9 px disk, so it stays in sight from the outer orbits.
let starBase=E.SUN.r*MAP_SCALE,starSize=Math.max(starBase,9*mapCam.position.length()*Math.tan(22*Math.PI/180)/(h*.5))
atlasStar.scale.setScalar(starSize/starBase)
try{
updateOptics(null,starSize);mapSky.userData.use(renderer,.5,starSize);orbitReach.value=1e9;orbitGraze.value=.015;orbitLens.calm.value=.5
renderer.render(mapScene,mapCam);drawGlass(renderer)
}finally{atlasStar.scale.setScalar(1)}

// Project 3D positions into clean 2D screen coordinates for crisp HUD labels
let projScr=(vx,vy,vz)=>{
_mProj.set(vx,vy,vz).project(mapCam)
if(_mProj.z<-1||_mProj.z>1)return null
let sx=(_mProj.x*.5+.5)*w,sy=(-_mProj.y*.5+.5)*h
if(sx<-80||sx>w+80||sy<-50||sy>h+50)return null
return [sx,sy]}

let labels=[]
let addLbl=(pos,text,color,oxPx=7,oyPx=3)=>{let s=projScr(pos.x,pos.y,pos.z);if(s)labels.push({x:s[0]+oxPx,y:s[1]+oyPx,text,color})}
let sunScr=projScr(0,0,0)
if(sunScr){
let sPx=(E.SUN.r*MAP_SCALE/Math.max(1,mapCam.position.length()))/Math.tan(22*Math.PI/180)*(h*.5)
labels.push({x:sunScr[0],y:sunScr[1]+cl(sPx+12,18,h*.42),text:E.SUN.name,color:'#ffe48e',center:true})}

for(let [pid,ent] of mapBodies.entries()){
let p=ent.def,dPl=distToCam(ent.mesh.position),pScr=projScr(ent.mesh.position.x,ent.mesh.position.y,ent.mesh.position.z)
ent.soi.visible=dPl<(p.soi*MAP_SCALE*14)
if(!pScr)continue
let pPx=(p.r*MAP_SCALE/dPl)/Math.tan(22*Math.PI/180)*(h*.5)
if(pPx<1.25&&pid!==focus&&pid!==m.body&&mapDistCur<80)continue
let lblTxt=pPx<8?`${p.name} (${p.au.toFixed(2)} а.е.)`:p.name
let dotObj=pPx<6?{x:pScr[0],y:pScr[1],col:p.color}:null
if(pid==='earth')labels.push({x:pScr[0],y:pScr[1]+cl(pPx+14,16,h*.44),text:lblTxt,color:'#dce9f8',center:true,dot:dotObj})
else labels.push({x:pScr[0]+Math.max(10,pPx+6),y:pScr[1]-6,text:lblTxt,color:p.color||'#dce9f8',dot:dotObj})}

if(mapMoon&&mapEarth){
let dMoon=distToCam(mapMoon.position),dEarth=distToCam(mapEarth.position)
let showMoonLbl=dEarth<420||focus==='moon'||m.body==='earth'||m.body==='moon'
if(mapMoonOrbit)mapMoonOrbit.visible=showMoonLbl
if(mapMoonSoi)mapMoonSoi.visible=dMoon<E.MOON.soi*MAP_SCALE*14
if(showMoonLbl){
let moonScr=projScr(mapMoon.position.x,mapMoon.position.y,mapMoon.position.z)
if(moonScr)labels.push({x:moonScr[0]+10,y:moonScr[1]-8,text:E.MOON.name,color:'#dce9f8'})}}

if(peWorld&&mapPeDot.visible)addLbl(mapPeDot.position,'Pe '+fmtAltFn(peWorld[3]),'#ffd97d')
if(apWorld&&mapApDot.visible)addLbl(mapApDot.position,'Ap '+fmtAltFn(apWorld[3]),'#a8e4ff')
if(mapEncDot?.visible&&enc?.hit)addLbl(mapEncDot.position,'Встреча · Pe '+fmtAltFn(enc.lunarOrbit.pe),'#ffe184',8,-5)
if(mapTliRing?.visible)addLbl(mapTliRing.position,'Окно '+E.MOON.name,'#ffde7a',9,4)

// A parked vessel is a surface landmark. Project the launch normal through
// the actual rendered planet transform even when the camera changes focus.
let onPad=m.sub==='pad'&&m.body==='earth'&&mapEarth
if(onPad){
_mP1.copy(_vHome).applyQuaternion(mapEarth.quaternion).multiplyScalar(mapEarth.scale.x*(1+.5/E.EARTH.r)).add(mapEarth.position)
if(_mP2.copy(mapCam.position).sub(_mP1).dot(_mProj.copy(_mP1).sub(mapEarth.position))<0)return {labels,shipScr:null}}
let shipScr=null,sScr=projScr(_mP1.x,_mP1.y,_mP1.z)
if(sScr){
let dir=(typeof Space!=='undefined'&&Space.qRot&&m.q)?Space.qRot(m.q,0,1,0):[Math.cos(m.angle||Math.PI*.5),Math.sin(m.angle||Math.PI*.5),0]
toMapVec(shipHx+dir[0]*25000,shipHy+dir[1]*25000,shipHz+dir[2]*25000,_mP2)
let tScr=projScr(_mP2.x,_mP2.y,_mP2.z)
let ang=tScr?Math.atan2(tScr[0]-sScr[0],-(tScr[1]-sScr[1])):(-(m.angle||0)+Math.PI*.5)
shipScr={x:sScr[0],y:sScr[1],angle:onPad?0:ang,onPad:!!onPad}}

return {labels,shipScr}}

function dispose(){
if(terrainGroup){disposeGroupGeos(terrainGroup);terrainGroup=null}
if(shipGroup){disposeGroupGeos(shipGroup);shipGroup=null}
if(planetMesh){disposeObjTree(planetMesh);planetMesh=null}
if(atmoMesh){disposeObjTree(atmoMesh);atmoMesh=null}
for(let v of debrisMap.values())disposeGroupGeos(v.grp)
debrisMap.clear()
if(glassScene){disposeObjTree(glassScene);glassScene=null}
if(mapScene){mapSky?.userData.tex.dispose();disposeObjTree(mapScene);mapScene=null}
mapCam=null;mapEarth=null;mapMoon=null;mapMoonSoi=null;mapMoonOrbit=null
mapBodies.clear();mapSunGlow=null;mapSky=null
mapTrajLine=null;mapTrajPos=null
mapEncSoi=null;mapEncDot=null;mapApDot=null;mapPeDot=null;mapTliRing=null;mapFocusLast='';mapSnap=true;homeCellId=null
if(renderer){try{renderer.dispose()}catch{};renderer=null}
terrainMesh=padGroup=null;scene=null;cam=null;fog=null;shipFrame=null;shipSig='';shipMeta=null;planetBodyKind='';terrainBodyKind='';cloudGroup=null;puffs=[];lastW=lastH=lastDpr=0}

let scopeRenderer,scopeLit=new WeakMap()
function observe(body,unlocked){
initMapScene()
let model=(body.id==='moon'?mapMoon:mapBodies.get(body.id).mesh).clone()
let stage=new T.Scene(),eye=new T.PerspectiveCamera(32,1,.1,40)
scopeRenderer??=new T.WebGLRenderer({alpha:true,antialias:true})
let out=scopeRenderer
out.setSize(unlocked?640:112,unlocked?640:112,false)
model.position.set(0,0,0);model.scale.setScalar(1);model.visible=true
// The archive portrait keeps its even self-lit look: the map copy is lit by the star alone.
model.traverse(m=>{let own=m.material;if(!own?.isMeshStandardMaterial)return;let lit=scopeLit.get(own);if(!lit){lit=own.clone();lit.emissiveMap=lit.map;lit.emissive.set(0x777b8e);scopeLit.set(own,lit)}m.material=lit})
let key=new T.DirectionalLight(0xfff6de,2.6)
key.position.set(-3,1.4,1.7)
stage.add(model,key,new T.HemisphereLight(0xbad9ff,0x483444,.59))
let canvas=out.domElement,angle=0,pitch=.13,magnification=1
return {canvas,draw(ms){
model.rotation.set(pitch,angle+ms*(body.id==="moon"?.00017:.00009),0,'YXZ')
eye.position.z=(body.ring?9.2:5.4)/magnification
out.render(stage,eye)},move(x,y){if(unlocked){angle+=x*.012;pitch=cl(pitch+y*.01,-1.46,1.46)}},zoom(v){magnification=v}}}

// `inset` is how many times the live globe is magnified over the sky drawn around it. Up close the sky camera
// stands further back than the globe suggests, so the star and the day side share the frame.
function overview(output,time,distance,yaw,pitch,ratio,fade=1,local,lunarTime=time,frameQ,inset=1){
initMapScene()
let earth=E.planetPos('earth',time),moon=E.lunarBody(lunarTime),close=distance/inset
// From the planet to the whole system the view does three things: it lets go of the planet for the star, it rolls
// level, and on a tall screen it climbs. All three ride one eased measure of the pull-back, five octaves long, so the
// star crosses the frame in one sweep. It begins when the moon's ring has faded (500) and the globe is a dot.
const settle=T.MathUtils.smoothstep(Math.log(close),Math.log(500),Math.log(16000))
let focus=toMapVec(earth.x,earth.y,0,new T.Vector3()).multiplyScalar(1-settle)
for(let [id,ent] of mapBodies){
// At whole-system scale, expand the inner rings so their disks remain legible.
let blend=cl(Math.log(distance/2200)/Math.log(10),0,1)
let spread=Math.pow(30.05/ent.def.au,.62*blend*blend*(3-2*blend))
ent.orbit.scale.setScalar(spread)
// Compress outer periods only in the visual atlas.
let p=E.planetPos(id,time*ent.def.au)
toMapVec(p.x,p.y,0,ent.mesh.position).multiplyScalar(spread);ent.soi.visible=false
ent.mesh.rotation.set(0,id==='earth'?time*tau/86400:time*tau/50000,0)
ent.orbit.visible=true}
toMapVec(moon.x,moon.y,0,mapMoon.position).add(mapEarth.position)
mapMoon.rotation.y=moon.angle;mapMoonOrbit.position.copy(mapEarth.position);mapMoonOrbit.visible=close<500;mapMoonSoi.visible=false
for(let m of [mapTrajLine,mapEncSoi,mapEncDot,mapApDot,mapPeDot,mapTliRing])if(m)m.visible=false
pitch=cl(pitch,.08,1.32)
mapCam.aspect=ratio;mapCam.near=Math.max(.1,distance*.001);mapCam.far=140000;mapCam.updateProjectionMatrix()
mapCam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance).add(focus)
mapCam.up.set(0,1,0);mapCam.lookAt(focus)
atlasTwist.identity();orbitLens.calm.value=1
if(frameQ){
 // The opening pose rolls the frame to set the star beside the globe. The live globe and moon are drawn in that
 // rolled frame, so the roll stays while they can be made out. Then it eases out and the system lies level, whatever
 // pose it was entered from. A portrait frame also looks from higher up, so the rings open into the height of the screen.
 let e=_orbE.setFromQuaternion(frameQ,'YXZ'),level=settle
 e.z*=1-level;e.x=Math.max(e.x-.3*level*cl((1-ratio)*2.5,0,1),Math.min(e.x,-1.32))
 mapCam.quaternion.setFromEuler(e);mapCam.position.set(0,0,distance).applyQuaternion(mapCam.quaternion).add(focus)
 // What was changed, in the frame of the incoming pose: a drag has to turn the levelled view, not the rolled one.
 atlasTwist.copy(frameQ).invert().multiply(mapCam.quaternion)}
// The sky is centred on the live globe, wherever the interface has put it.
if(local&&inset>1.001){let e=local('earth');mapCam.setViewOffset(innerWidth,innerHeight,-e.x*innerWidth/2,e.y*innerHeight/2,innerWidth,innerHeight)}
else if(mapCam.view?.enabled)mapCam.clearViewOffset()
mapCam.updateMatrixWorld()
// The main view supplies its own live planet and moon in a second pass.
let restore=[]
function temporarily(obj,key,value){restore.push([obj,key,obj[key]]);obj[key]=value}
temporarily(mapEarth,'visible',false)
temporarily(mapMoon,'visible',false)
for(let obj of mapScene.children)if(obj.userData.orbit||obj.isLineLoop){
let mat=obj.material
temporarily(mat,'opacity',mat.opacity*fade*(obj===mapMoonOrbit?cl((500-close)/200,0,1):1))}
// The overview keeps disks readable without changing mission sizes or orbits.
const scaled=[],sizes=new Map(),focalPx=innerHeight*mapCam.projectionMatrix.elements[5]*.5
const detail=T.MathUtils.smoothstep(distance,2300,22000)*Math.min(1,innerWidth/650,innerHeight/800)
function readable(body,mesh,pixels){
 const base=body.r*MAP_SCALE
 const z=-mesh.position.clone().applyMatrix4(mapCam.matrixWorldInverse).z
 // A world whose ring is drawn is never less than a 2.5 px disk, or the head of its trail would lead nothing.
 const size=Math.max(base,Math.max(2.5*fade,pixels*(globalThis.seleneAtlasScale && !body.star ? globalThis.seleneAtlasScale : 1)*detail)*z/focalPx)
 sizes.set(body.id,size)
 if(size<=base||mesh===mapEarth)return
 const original=mesh.scale.clone()
 mesh.scale.multiplyScalar(size/base)
 scaled.push([mesh,original])
}
for(const {def,mesh} of mapBodies.values())readable(def,mesh,def.gas?18:11)
// The star is drawn at SUN_DRAW of its mission radius, and never smaller than a readable disk: 13 px of radius,
// up to 28 px once the whole system is in view. Beside the magnified globe it keeps a share of the globe's radius,
// a larger one on a tall screen, where the globe itself is small. In a low frame, a phone on its side, the globe is
// small as well: there the star keeps 26 px, enough for its surface to show, until the globe itself has shrunk to 40.
const base=E.SUN.r*MAP_SCALE,starZ=-atlasStar.position.clone().applyMatrix4(mapCam.matrixWorldInverse).z
const globe=local&&inset>1.001?local('earth'):null,tall=innerWidth<innerHeight*.78
const ball=globe?globe.r*innerHeight*.5:0,beside=globe?Math.min(tall?42:46,tall?Math.max(14,.32*ball):Math.max(Math.min(26,.65*ball),.25*ball)):0
// The far sky camera would put a star that is really behind the viewer next to a fully lit globe.
// As the view turns onto the day side the star shrinks and dies away.
const toEye=new T.Vector3(0,0,1).applyQuaternion(mapCam.quaternion),toStar=atlasStar.position.clone().sub(mapEarth.position).normalize()
const turned=globe?1-T.MathUtils.smoothstep(toStar.dot(toEye),.5,.8)*cl((inset-1)*4,0,1):1
// It fades by size alone: the disk stays opaque and bright while it shrinks to a point, and below a pixel or so it is
// not drawn at all. Nothing is blended, so no dark or see-through disk can be left behind on the sky.
const shown=T.MathUtils.smoothstep(turned,.04,.8)
const size=Math.max(base*SUN_DRAW,Math.max(13+15*detail,beside)*starZ/focalPx)*Math.max(shown,1e-3)
sizes.set('sun',size);scaled.push([atlasStar,atlasStar.scale.clone()]);atlasStar.scale.multiplyScalar(size/base)
temporarily(atlasStar,'visible',shown>.04)
// The sky camera stands further back than the magnified globe suggests, so a growing globe would cover a star that
// is really far off to one side. The star keeps clear of the globe's rim, unless its true place at the globe's own
// scale is behind the globe. It moves along its own direction from the globe, so the lit side still faces it.
const starAt=atlasStar.position.clone()
if(globe&&starZ>0){
 const lens=mapCam.projectionMatrix.elements[5],p=starAt.clone().project(mapCam)
 const x=(p.x-globe.x)*mapCam.aspect,y=p.y-globe.y,off=Math.hypot(x,y),ahead=-toStar.dot(toEye)
 const real=ahead>1e-3?lens*Math.sqrt(Math.max(0,1-ahead*ahead))/ahead:Infinity
 const clear=Math.min(real,globe.r+1.9*size*lens/starZ)
 if(off<clear&&off>1e-5){
  const push=(clear/off-1)*starZ/lens
  starAt.addScaledVector(new T.Vector3(1,0,0).applyQuaternion(mapCam.quaternion),x*push).addScaledVector(new T.Vector3(0,1,0).applyQuaternion(mapCam.quaternion),y*push)}}
// The lunar ring is drawn at the globe's own magnification, so it stays under the live moon.
scaled.push([mapMoonOrbit,mapMoonOrbit.scale.clone()]);mapMoonOrbit.scale.setScalar(inset)
try{
 // At whole-system scale the enlarged disk needs less glow, or it swallows the inner planets.
 atlasStar.position.copy(starAt)
 updateOptics(local,sizes.get('sun'),undefined,shown>.04?(1-.2*detail)*shown:0);orbitReach.value=distance;orbitGraze.value=.1
 // The nebula steps back as the whole system comes into view, so the bodies and labels carry the frame.
 mapSky.userData.use(output,1-.35*T.MathUtils.smoothstep(Math.log(distance),Math.log(2500),Math.log(30000)),sizes.get('sun')*shown,starAt)
 output.render(mapScene,mapCam)
}finally{atlasStar.position.set(0,0,0);mapSunGlow.position.set(0,0,0);for(const [mesh,scale] of scaled)mesh.scale.copy(scale);for(let [obj,key,v] of restore)obj[key]=v}
const starMark=new T.Object3D();starMark.position.copy(starAt)
return [...mapBodies.values()].map(e=>[e.def,e.mesh]).concat([[E.MOON,mapMoon],[E.SUN,starMark]]).map(([b,m])=>{
let p=m.position.clone().project(mapCam)
return {b,x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2,r:(sizes.get(b.id)||b.r*MAP_SCALE)*innerHeight*mapCam.projectionMatrix.elements[5]/(-2*m.position.clone().applyMatrix4(mapCam.matrixWorldInverse).z),depth:p.z}})}
return {observe,drawGlass,resetOrbit,overview,atlasTwist:()=>atlasTwist,init,render,renderMap,orbit,zoomBy,mapOrbit,mapZoomBy,setMapFocus,buildRocketGroup,dispose}
})()

const Vab3D=(()=>{
const T=THREE,tau=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),snapHalf=v=>Math.round(v*2)*.5
let renderer=null,scene=null,cam=null,hangar=null,gridV=null,gridV2=null,centerLine=null,pedestal=null
let rocketGroup=null,rocketSig='',ghostGroup=null,ghostSig='',boxGroup=null,boxSig='',comMarker=null,cotMarker=null
let camYaw=.36,camPitch=.14,camDist=24,camDistCur=24,targetY=-5,targetYCur=-5
let lastW=0,lastH=0,lastDpr=0,floorTex=null
const raycaster=new T.Raycaster(),ndc=new T.Vector2(),planeZ=new T.Plane(new T.Vector3(0,0,1),0),planeX=new T.Plane(new T.Vector3(1,0,0),0),hitPt=new T.Vector3(),nrmMat=new T.Matrix3(),wNrm=new T.Vector3()

function makeHangarFloorTex(){
if(floorTex)return floorTex
if(typeof document==='undefined')return null
let c=document.createElement('canvas');c.width=512;c.height=512
let g=c.getContext('2d')
g.fillStyle='#1b2535';g.fillRect(0,0,512,512)
g.strokeStyle='rgba(140,180,225,.14)';g.lineWidth=2
for(let i=0;i<=512;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i,512);g.moveTo(0,i);g.lineTo(512,i);g.stroke()}
g.strokeStyle='rgba(246,196,74,.22)';g.lineWidth=4
g.strokeRect(8,8,496,496)
floorTex=new T.CanvasTexture(c);floorTex.wrapS=T.RepeatWrapping;floorTex.wrapT=T.RepeatWrapping;floorTex.repeat.set(8,8);floorTex.colorSpace=T.SRGBColorSpace
return floorTex}

function disposeObj(g){
if(!g)return
g.traverse(o=>{if(o.geometry)try{o.geometry.dispose()}catch{}})}

function init(canvas){
if(!canvas||renderer)return
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}catch{return}
scene=new T.Scene();scene.background=new T.Color(0x0f1929);scene.fog=new T.FogExp2(0x0f1929,.007)
cam=new T.PerspectiveCamera(42,1,.2,400)
let hemi=new T.HemisphereLight(0xbbe0ff,0x1c2838,1.25);scene.add(hemi)
let key=new T.DirectionalLight(0xfff4e0,2.1);key.position.set(18,26,24);scene.add(key)
let rim=new T.DirectionalLight(0x6ebaff,.85);rim.position.set(-20,10,-16);scene.add(rim)

hangar=new T.Group();scene.add(hangar)
let fTex=makeHangarFloorTex()
let floor=new T.Mesh(new T.PlaneGeometry(140,140),new T.MeshStandardMaterial({map:fTex,color:fTex?0xffffff:0x1b2535,roughness:.88,metalness:.1}))
floor.rotation.x=-Math.PI*.5;hangar.add(floor)
let ring=new T.Mesh(new T.RingGeometry(4.8,5.5,40),new T.MeshBasicMaterial({color:0xf4b942,side:T.DoubleSide,transparent:true,opacity:.65}))
ring.rotation.x=-Math.PI*.5;ring.position.y=.03;hangar.add(ring)
pedestal=new T.Mesh(new T.CylinderGeometry(4.6,5.1,.7,32),new T.MeshStandardMaterial({color:0x324256,roughness:.7,metalness:.3}))
pedestal.position.y=.35;hangar.add(pedestal)

let colMat=new T.MeshStandardMaterial({color:0x233146,roughness:.7,metalness:.35})
let beamMat=new T.MeshStandardMaterial({color:0x3c4d66,roughness:.55,metalness:.45})
for(let sx of [-24,24])for(let sz of [-24,-8,8,24]){
let col=new T.Mesh(new T.BoxGeometry(1.4,48,1.4),colMat);col.position.set(sx,24,sz);hangar.add(col)}
for(let sz of [-22,-4,14]){
let bm=new T.Mesh(new T.BoxGeometry(50,1.1,1.1),beamMat);bm.position.set(0,38,sz);hangar.add(bm)}

let strips=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xa4e8fa}),32)
for(let i=0;i<32;i++){
let p=new T.Object3D();p.position.set(i%2?23.25:-23.25,4+Math.floor(i/8)*7,-24+16*(Math.floor(i/2)%4));p.scale.set(.12,4,.3);p.updateMatrix();strips.setMatrixAt(i,p.matrix)}
hangar.add(strips)
let CELL=E.CELL_M||.85
gridV=new T.GridHelper(24*CELL,24,0x64b5f6,0x4c82b8)
gridV.rotation.x=Math.PI*.5
gridV.material.transparent=true;gridV.material.opacity=.14
scene.add(gridV)
gridV2=new T.GridHelper(24*CELL,24,0x64b5f6,0x4c82b8)
gridV2.rotation.z=Math.PI*.5
gridV2.material.transparent=true;gridV2.material.opacity=.1
scene.add(gridV2)
let clGeo=new T.BufferGeometry().setFromPoints([new T.Vector3(0,-40,0),new T.Vector3(0,40,0)])
centerLine=new T.Line(clGeo,new T.LineBasicMaterial({color:0x62e5b4,transparent:true,opacity:.48}))
scene.add(centerLine)

boxGroup=new T.Group();scene.add(boxGroup)
comMarker=new T.Group()
let cmSph=new T.Mesh(new T.SphereGeometry(.46,16,12),new T.MeshBasicMaterial({color:0xffd24a,depthTest:false}))
cmSph.renderOrder=999;comMarker.add(cmSph);comMarker.visible=false;scene.add(comMarker)
cotMarker=new T.Group()
let ctCone=new T.Mesh(new T.ConeGeometry(.38,.95,12),new T.MeshBasicMaterial({color:0xf25cff,depthTest:false}))
ctCone.rotation.x=Math.PI;ctCone.position.y=-.5;ctCone.renderOrder=999;cotMarker.add(ctCone);cotMarker.visible=false;scene.add(cotMarker)}

function orbit(dx,dy){camYaw+=dx*.008;camPitch=cl(camPitch+dy*.007,-.55,.95)}
function zoomBy(f){camDist=cl(camDist/f,9,68)}
function panBy(dy){targetY=cl(targetY+dy*.04,-32,12)}

function resetView(bp){
let P=E.partById||{},CELL=E.CELL_M||.85,minY=1e9,maxY=-1e9
for(let it of bp||[]){let d=P[it[0]];if(!d)continue;minY=Math.min(minY,it[2]);maxY=Math.max(maxY,it[2]+d.h)}
if(!isFinite(minY)){minY=-2;maxY=14}
targetY=targetYCur=-((minY+maxY)*.5)*CELL
camDist=camDistCur=cl((maxY-minY)*CELL*1.55+6,14,44)
camYaw=.34;camPitch=.14}

function syncCamera(w,h,leftOffPx){
let dpr=Math.min(typeof devicePixelRatio!=='undefined'?devicePixelRatio:1,typeof mobileDpr==="number"&&navigator.maxTouchPoints>0?Math.min(1.5,mobileDpr):1.5)
if(w!==lastW||h!==lastH||dpr!==lastDpr){
lastW=w;lastH=h;lastDpr=dpr
renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)}
cam.aspect=w/h
if(leftOffPx>0)cam.setViewOffset(w,h,-leftOffPx*.5,0,w,h)
else cam.clearViewOffset()
cam.updateProjectionMatrix()
cam.position.set(Math.sin(camYaw)*Math.cos(camPitch)*camDistCur,targetYCur+Math.sin(camPitch)*camDistCur,Math.cos(camYaw)*Math.cos(camPitch)*camDistCur)
cam.lookAt(0,targetYCur,0)}

function findPartIdx(obj){
let cur=obj
while(cur){if(cur.userData&&cur.userData.partIdx!=null)return cur.userData.partIdx;cur=cur.parent}
return -1}

function raycastFrom(clientX,clientY,canvas){
if(!cam||!canvas)return null
let r=canvas.getBoundingClientRect()
if(r.width<20||r.height<20)return null
let inside=clientX>=r.left&&clientX<=r.right&&clientY>=r.top&&clientY<=r.bottom
ndc.set(((clientX-r.left)/r.width)*2-1,-((clientY-r.top)/r.height)*2+1)
raycaster.setFromCamera(ndc,cam)
return {inside}}

function screenToGrid(clientX,clientY,canvas,partId,bp){
let P=E.partById||{},CELL=E.CELL_M||.85,def=P[partId]||{w:2,h:2}
let rc=raycastFrom(clientX,clientY,canvas)
if(!rc)return {gx:0,gy:0,gz:-def.w*.5,inside:false}
// 1. Try true 3D surface raycast onto placed rocket meshes (attach to ANY side ±X, ±Y, ±Z)
if(rocketGroup&&bp?.length){
let hits=raycaster.intersectObjects(rocketGroup.children,true)
for(let h of hits){
let idx=findPartIdx(h.object)
if(idx<0||idx>=bp.length)continue
let p=bp[idx],pd=P[p[0]];if(!pd)continue
let px=p[1],py=p[2],pz=p.length>=4&&p[3]!=null?p[3]:-pd.w*.5
wNrm.set(0,0,1)
if(h.face){nrmMat.getNormalMatrix(h.object.matrixWorld);wNrm.copy(h.face.normal).applyMatrix3(nrmMat).normalize()}
let ax=Math.abs(wNrm.x),ay=Math.abs(wNrm.y),az=Math.abs(wNrm.z)
let gx,gy,gz
if(ay>=ax&&ay>=az&&ay>.58){
// Top (+Y) or bottom (-Y) face -> align flush axially and center on X/Z
gx=px+(pd.w-def.w)*.5
gz=pz+(pd.w-def.w)*.5
gy=wNrm.y>0?py-def.h:py+pd.h
}else if(ax>=az){
// Left/Right side face (±X) -> flush on X, snap Y to hit height, center on parent Z
gx=wNrm.x>=0?px+pd.w:px-def.w
gy=Math.round(-h.point.y/CELL-def.h*.5)
gz=pz+(pd.w-def.w)*.5
}else{
// Front/Back side face (±Z) -> flush on Z, snap Y to hit height, center on parent X
gz=wNrm.z>=0?pz+pd.w:pz-def.w
gy=Math.round(-h.point.y/CELL-def.h*.5)
gx=px+(pd.w-def.w)*.5}
return {gx:cl(snapHalf(gx),-10,10-def.w),gy:cl(Math.round(gy),-10,28-def.h),gz:cl(snapHalf(gz),-10,10-def.w),inside:rc.inside}}}
// 2. Fallback to principal vertical build plane facing the camera (Z=0 or X=0)
let useZ=Math.abs(Math.cos(camYaw))>=Math.abs(Math.sin(camYaw))
let pl=useZ?planeZ:planeX
if(Math.abs(useZ?raycaster.ray.direction.z:raycaster.ray.direction.x)<.05)return {gx:0,gy:0,gz:-def.w*.5,inside:false}
let res=raycaster.ray.intersectPlane(pl,hitPt)
if(!res)return {gx:0,gy:0,gz:-def.w*.5,inside:false}
let gy=Math.round(-hitPt.y/CELL-def.h*.5)
let gx=useZ?Math.round(hitPt.x/CELL-def.w*.5):-def.w*.5
let gz=useZ?-def.w*.5:Math.round(hitPt.z/CELL-def.w*.5)
return {gx:cl(snapHalf(gx),-10,10-def.w),gy:cl(gy,-10,28-def.h),gz:cl(snapHalf(gz),-10,10-def.w),inside:rc.inside}}

function hitPart(clientX,clientY,canvas,bp){
if(!rocketGroup||!bp?.length)return -1
let rc=raycastFrom(clientX,clientY,canvas)
if(!rc)return -1
let hits=raycaster.intersectObjects(rocketGroup.children,true)
for(let h of hits){let idx=findPartIdx(h.object);if(idx>=0&&idx<bp.length)return idx}
return -1}

function render(canvas,st,dt=.033){
if(renderer&&canvas&&renderer.domElement!==canvas)dispose()
if(!renderer&&canvas)init(canvas)
if(!renderer||!canvas)return false
let rect=canvas.getBoundingClientRect(),w=Math.max(240,Math.round(rect.width)),h=Math.max(200,Math.round(rect.height))
camDistCur+=(camDist-camDistCur)*Math.min(1,dt*14)
targetYCur+=(targetY-targetYCur)*Math.min(1,dt*14)
syncCamera(w,h,st.leftOff||0)

let P=E.partById||{},CELL=E.CELL_M||.85,bp=st.bp||[]
let maxPartY=12
for(let it of bp){let d=P[it[0]];if(d)maxPartY=Math.max(maxPartY,it[2]+d.h)}
if(hangar)hangar.position.y=-(maxPartY+.8)*CELL
let gyGrid=Math.round(-targetYCur/(CELL*2))*(CELL*2)-((maxPartY+12)*.01)
if(gridV)gridV.position.set(0,gyGrid,0)
if(gridV2)gridV2.position.set(0,gyGrid,0)

let sig=bp.map(p=>p.join(',')).join('|')
if(sig!==rocketSig){
if(rocketGroup){disposeObj(rocketGroup);scene.remove(rocketGroup)}
let built=Flight3D.buildRocketGroup(bp,{pivotX:0,pivotY:0,pivotZ:0})
rocketGroup=built?.grp||new T.Group();scene.add(rocketGroup);rocketSig=sig;boxSig=''}

// Selection & invalid wireframe boxes (cached)
let badList=[],sel=st.selectedIdx
for(let i=0;i<bp.length;i++)if(st.discSet?.has(i)||st.ovSet?.has(i))badList.push(i)
let bSig=sel+'|'+badList.join(',')
if(bSig!==boxSig){
disposeObj(boxGroup);while(boxGroup.children.length)boxGroup.remove(boxGroup.children[0])
for(let i=0;i<bp.length;i++){
let isBad=st.discSet?.has(i)||st.ovSet?.has(i),isSel=i===sel
if(!isBad&&!isSel)continue
let item=bp[i],d=P[item[0]];if(!d)continue
let gz=item.length>=4&&item[3]!=null?item[3]:-d.w*.5
let bx=new T.BoxGeometry(d.w*CELL+.1,d.h*CELL+.1,d.w*CELL+.1)
let edges=new T.EdgesGeometry(bx);bx.dispose()
let line=new T.LineSegments(edges,new T.LineBasicMaterial({color:isBad?0xff5c5c:0x62e5b4}))
line.position.set((item[1]+d.w*.5)*CELL,-(item[2]+d.h*.5)*CELL,(gz+d.w*.5)*CELL)
boxGroup.add(line)}
boxSig=bSig}

// Translucent 3D placement ghost supporting 1x / 2x / 4x radial placements
let hv=st.hover,hvList=hv?.list||[]
let hSig=hv?`${hv.id}:${hv.bad?1:0}:${hvList.length}`:''
if(hSig!==ghostSig){
if(ghostGroup){disposeObj(ghostGroup);scene.remove(ghostGroup);ghostGroup=null}
if(hv&&P[hv.id]&&hvList.length){
ghostGroup=new T.Group()
let d=P[hv.id],gMat=new T.MeshBasicMaterial({color:hv.bad?0xff6565:0x62e5b4,transparent:true,opacity:.45,depthWrite:false})
for(let item of hvList){
let b=Flight3D.buildRocketGroup([[hv.id,0,0,-d.w*.5]],{pivotX:0,pivotY:0,pivotZ:0})
if(!b?.grp)continue
b.grp.traverse(o=>{if(o.isMesh)o.material=gMat})
b.grp.position.set(item[1]*CELL,-item[2]*CELL,(item[3]+d.w*.5)*CELL);ghostGroup.add(b.grp)}
scene.add(ghostGroup)}
ghostSig=hSig
}else if(ghostGroup&&hv&&hvList.length){
let d=P[hv.id]
for(let k=0;k<hvList.length&&k<ghostGroup.children.length;k++){
let item=hvList[k];ghostGroup.children[k].position.set(item[1]*CELL,-item[2]*CELL,(item[3]+d.w*.5)*CELL)}}

if(comMarker){comMarker.visible=!!st.showCoM&&st.comY!=null;if(comMarker.visible)comMarker.position.set(0,-st.comY*CELL,1.2)}
if(cotMarker){cotMarker.visible=!!st.showCoM&&st.thrustY!=null;if(cotMarker.visible)cotMarker.position.set(0,-st.thrustY*CELL,1.2)}

renderer.render(scene,cam);return true}

function dispose(){
if(rocketGroup){disposeObj(rocketGroup);rocketGroup=null}
if(ghostGroup){disposeObj(ghostGroup);ghostGroup=null}
if(boxGroup){disposeObj(boxGroup);boxGroup=null}
if(hangar){disposeObj(hangar);hangar=null}
if(renderer){try{renderer.dispose()}catch{};renderer=null}
scene=null;cam=null;gridV=null;gridV2=null;centerLine=null;pedestal=null;comMarker=null;cotMarker=null;rocketSig='';ghostSig='';boxSig='';lastW=lastH=lastDpr=0}

return {init,render,orbit,zoomBy,panBy,resetView,screenToGrid,hitPart,dispose}
})()
