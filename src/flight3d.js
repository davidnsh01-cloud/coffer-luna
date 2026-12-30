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
const rcsActive=m.rcs?Math.min(1,Math.max(...m.rcs.hold)/.099):
 !m.auto&&m.sub!=='pad'&&(m.turn||m.pitchIn||m.rollIn)?1:0
rcsGain.gain.setTargetAtTime(rcsActive*.069,t,rcsActive?.009:.036)}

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
let launchSky=null,skyStars=null,planetMesh=null,atmoMesh=null,planetBodyKind=''
let terrainGroup=null,terrainMesh=null,padGroup=null,cloudGroup=null,terrainBodyKind=''
let shipFrame=null,shipGroup=null,shipSig='',shipMeta=null
let debrisMap=new Map(),puffs=[],lastDebrisCount=0,lastDebrisTime=-1,exhaustAcc=0
let camYaw=.32,camPitch=.16,camDist=34,camDistCur=34,portView=.34,portRange=86,lastW=0,lastH=0,lastDpr=0
let planetTextures={},terrainTextures={},glowTex=null,smokeTex=null,cloudTex=null,earthCloudTex=null,metalTex=null,metalDarkTex=null,concreteTex=null
const MAP_SCALE=1e-5,MAX_TRAJ_PTS=220
let mapScene=null,mapCam=null,mapStars=null,mapEarth=null,mapMoon=null,mapMoonSoi=null,mapMoonOrbit=null
let mapBodies=new Map(),mapSunGlow=null,atlasStar=null
let mapTrajLine=null,mapTrajGeo=null,mapTrajPos=null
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
let homeCellId=null,homeLocalR=1,homeAnchor=null,terrainSite='',portCamera=false,freeCamera=false,nozzleView=false,padView=false
const warmSun=new T.Color(0xffc080),highSun=new T.Color(0xfff6e0),blueDusk=new T.Color(0x0b1731)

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

// Feather both the angular edges and the end of the plume. UV.y is
// reversed on the downward-facing cones relative to the expansion nozzle.
function plume(color,opacity,vacuum=false){
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{ink:{value:new T.Color(color)},alpha:{value:opacity},flip:{value:vacuum?1:0}},
  vertexShader:`varying vec3 facing,pos;
   varying vec2 st;
   void main(){
    facing=normalMatrix*normal;
    vec4 p=modelViewMatrix*vec4(position,1.);
    pos=p.xyz;st=uv;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`varying vec3 facing,pos;
   varying vec2 st;
   uniform vec3 ink;uniform float alpha,flip;
   void main(){
    float u=mix(st.y,1.-st.y,flip);
    float limb=smoothstep(.02,.762,abs(dot(normalize(facing),normalize(pos))));
    float glow=pow(max(0.,1.-smoothstep(.013,1.,u)),1.6);
    float jets=.86+.14*sin(u*31.+2.*sin(st.x*18.84956));
    gl_FragColor=vec4(ink,alpha*limb*glow*jets);
    #include <colorspace_fragment>
   }`
 })
}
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
flameOut:plume(0xff7f24,.62),
flameMid:plume(0xffcb66,.78),
flameCore:plume(0xfff9e6,.98),
flameVac:plume(0x71afff,.544,true),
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
  kind==='venus'?[[188,144,68],[224,178,94],[150,112,52]]:
  kind==='rock'?[[134,124,114],[164,152,140],[98,90,84]]:
  [[129,145,130],[150,157,132],[95,120,113]]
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

// Build the same procedural textures off the UI thread. Keep the fallback
// identical for file browsers without OffscreenCanvas / blob worker support.
let loadingSkins
function warmSkins(){
 if(loadingSkins)return loadingSkins
 if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'||!OffscreenCanvas.prototype.transferToImageBitmap)return Promise.resolve()
 const pending=['moon','rock','mars','venus','jupiter','saturn','uranus','neptune'].filter(k=>!planetTextures[k])
 if(!pending.length)return Promise.resolve()
 const body='const cl=(v,a,b)=>Math.max(a,Math.min(b,v));\n'+worldSkin.toString()+';onmessage=({data:k})=>{const bitmap=worldSkin(k,true);postMessage([k,bitmap],[bitmap])}'
 function load(){
  return new Promise(resolve=>{
   let worker,stopped=false,timer
   const done=()=>{if(stopped)return;stopped=true;clearTimeout(timer);worker?.terminate();resolve()}
   try{
    const url=URL.createObjectURL(new Blob([body],{type:'text/javascript'}))
    try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
    const next=()=>{if(!pending.length)done();else worker.postMessage(pending.shift())}
    worker.onmessage=({data:[kind,bmp]})=>{
     try{
      if(!planetTextures[kind]){
       // A real canvas retains the normal Three.js flipY and sRGB handling.
       const c=document.createElement('canvas')
       c.width=bmp.width;c.height=bmp.height;c.getContext('2d').drawImage(bmp,0,0)
       const tex=new T.CanvasTexture(c)
       tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping
       tex.userData.rocky=['rock','mars','moon'].includes(kind);tex.userData.lunar=kind==='moon'
       planetTextures[kind]=tex
      }
     }finally{bmp.close();next()}
    }
    worker.onerror=e=>{e.preventDefault();done()}
    timer=setTimeout(done,12000);next()
   }catch{done()}
  })
 }
 return loadingSkins=Promise.all(Array.from({length:navigator.hardwareConcurrency>=6?2:1},load))
}
function worldSkin(kind,worker=false){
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
function canvas(w,h){if(worker)return new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true});let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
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
const smoothBand=(v,a,w)=>Math.max(0,1-Math.abs(v-a)/w)
let storm=kind==='jupiter'||kind==='neptune',cy=kind==='jupiter'?306:204
for(let y=0;y<512;y++)for(let x=0;x<1024;x++){
let i=(y*1024+x)*4,a=sample(x,y),b=sample(x*3,y*3),t=.48+a*1.75+b*.44
if(gas){
let dx=(x-365)/74,dy=(y-cy+7*a+4*b+4*dx)/29,r=Math.sqrt(dx*dx+dy*dy)
let sw=storm?Math.exp(-r*r*.8):0
const turbulence=sample(x+Math.floor(74*a),y*5+Math.floor(25*b))
let v=y+(kind==='venus'?98:22)*a+5*b+sw*(dy*26+dx*9)+3*turbulence
let stripe=Math.sin(v*.128+2*Math.sin(v*.046))*.21+Math.sin(v*.39)*.08+Math.cos(v*.065)*.12
t=.57+stripe*(kind==='uranus'?.37:kind==='venus'?.6:1)+a*.69+b*.27
if(storm&&r<1.5)t+=(1-r/1.5)*(.234*Math.sin(15*r+8*a+Math.atan2(dy,dx)*2)+.42*b-.61)
if(kind==='saturn')t=.58+(t-.58)*.62+.063*Math.sin(v*1.86)+.082*turbulence
if(kind==='uranus')t=.53+(t-.5)*.62+.23*Math.pow(Math.abs(y-256)/256,3)
if(kind==='neptune')t+=.24*smoothBand(v,169,7)+.18*smoothBand(v,345,4)-.074
if(kind==='jupiter')t+=.043*Math.sin(v*1.87)+.189*turbulence
if(kind==='venus')t+=.139*Math.sin(.072*v+3*a+Math.sin(x*Math.PI/128))
}else{
 t=Math.round(t*21)/21+.45*b
 if(kind==='mars'){
  const canyon=Math.abs(y-269-19*a-7*b-9*Math.sin(x*.044))
  t-=.36*Math.max(0,1-canyon/6)*Math.max(0,1-Math.abs(x-382)/155)
  t-=.19*Math.max(0,1-Math.hypot(x-526,y-211)/64)
 }
}
let polar=Math.abs(y-256)/256
t=cl(t,0,.999)*4
let k=Math.floor(t),f=t-k,ice=kind==='mars'?cl((polar+.2*a-.83)*14,0,1):0
for(let j=0;j<3;j++)d[i+j]=((1-f)*colors[k][j]+f*colors[k+1][j])*(1-ice)+ice*(240+j*6)
d[i+3]=255}
g.putImageData(out,0,0)
// Lunara. Old lava plains cross the noisy highlands. Make a height
// field for each impact, then light the crater walls at a grazing angle.
// Longitude wraps and the stamps shrink with latitude on the sphere.
if(kind==='moon'){
 const inv=1/512,cos=Math.cos,sin=Math.sin,pi=Math.PI
 const shade=new Float32Array(1024*512)
 for(let y=0;y<512;y++)for(let x=0;x<1024;x++){
  const i=y*1024+x
  const warp=sample(x*2,y*2),broad=sample(x+Math.round(warp*27),y)
  const detail=sample(x*5,y*5),grain=sample(x*12,y*12)
  const plains=cl((-.014-broad+.024*detail)*9,0,1)
  shade[i]=174+19*broad+39*warp+34*detail+23*grain+16*(rand()-.5)-56*plains
 }
 for(let k=0;k<7800;k++){
  const large=k<60,cy=Math.round(256+Math.asin(1-2*rand())*154)
  const cx=rand()*1024,r=large?7+rand()**2*20:.58+rand()**7*5.3
  const s=Math.max(.18,sin(pi*cy*inv)),rim=large?.076:.14
  const bright=.42+rand()*.72,extent=large&&k%7===0?2.74:1.36
  const phase=rand()*pi*2
  for(let y=Math.max(0,Math.floor(cy-r*extent));y<=Math.min(511,cy+r*extent);y++){
   const v=(y-cy)/r
   for(let ix=Math.floor(cx-r*extent/s);ix<=cx+r*extent/s;ix++){
    const u=(ix-cx)*s/r,x=ix&1023,b=y*1024+x
    const dist=Math.sqrt(u*u+v*v),d=dist*(1+sample(x*9,y*9)*.17)
    if(d>extent)continue
    const sunward=(u*.88-v*.47)/(dist+.001)
    const slope=cl(1-Math.abs(d-.735)/.225,0,1)
    const crown=Math.max(0,1-Math.abs(1-d)/rim)
    const outer=cl(1-Math.abs(1.1-d)/.21,0,1)
    let l=(sunward*62-13)*slope+crown*26+(5-sunward*21)*outer-(d<.82?14:0)
    if(large&&d<.21)l+=(.21-d)*137
    if(extent>2&&d>1){
     const a=Math.atan2(v,u)
     l+=Math.pow(Math.max(0,cos(18*a+phase)),9)*(1+sin(a*59))*(extent-d)*10
    }
    shade[b]+=l*bright
   }
  }
 }
 for(let i=0;i<shade.length;i++){
  const u=4*i,l=shade[i]
  d[u]=l*1.008;d[u+1]=l;d[u+2]=l*.98+6
 }
 g.putImageData(out,0,0)
}else if(!gas)for(let i=0;i<(kind==='mars'?85:460);i++){
let r=1+Math.pow(rand(),5)*19,x=rand()*1024,y=30+rand()*452
for(let u of [x,x-1024,x+1024]){
if(u+r<0||u-r>1024)continue
let grad=g.createRadialGradient(u,y,0,u,y,r)
;['#211c3030','#1c102865','#fff4ca80','#ffffff00'].forEach((c,j)=>grad.addColorStop([0,.65,.81,1][j],c))
g.fillStyle=grad;g.fillRect(u-r,y-r,r*2,r*2)}}
if(worker)return g.canvas.transferToImageBitmap()
let tex=new T.CanvasTexture(g.canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping
tex.userData.rocky=!gas;tex.userData.lunar=kind==='moon'
return tex}
function worldModel(tex){
let rocky=tex.userData.rocky
let geo=new T.SphereGeometry(1,128,80)
if(rocky){
let pos=geo.attributes.position
for(let i=0;i<pos.count;i++){
let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
let h=.004*Math.sin(x*17+y*11)*Math.cos(z*23-y*18)+.002*Math.sin(z*53+x*39)
pos.setXYZ(i,x*(1+h),y*(1+h),z*(1+h))}
geo.computeVertexNormals()}
if(tex.userData.lunar){
 const material=new T.MeshStandardMaterial({map:tex,color:0xe8e5e3,roughness:1,bumpMap:tex,bumpScale:.0024,emissiveMap:tex,emissive:0x23283a})
 return new T.Mesh(geo,material)
}
return new T.Mesh(geo,new T.MeshStandardMaterial({map:tex,roughness:.93,emissiveMap:tex,emissive:0x464964,...(rocky?{bumpMap:tex,bumpScale:.003,flatShading:true}:{})}))}
function solarModel(radius){
let mat=new T.ShaderMaterial({uniforms:{phase:{value:0}},vertexShader:`
varying vec3 v,n,eye;
void main(){v=normal;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);eye=-p.xyz;gl_Position=projectionMatrix*p;}`,
fragmentShader:`
varying vec3 v,n,eye;uniform float phase;
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 p){
vec3 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec3 d=vec3(1,0,0);
return mix(mix(mix(hash(a),hash(a+d),f.x),mix(hash(a+d.yxz),hash(a+vec3(1,1,0)),f.x),f.y),
mix(mix(hash(a+d.yzx),hash(a+vec3(1,0,1)),f.x),mix(hash(a+vec3(0,1,1)),hash(a+1.),f.x),f.y),f.z);}
void main(){
vec3 p=normalize(v);float mu=max(0.,dot(normalize(n),normalize(eye)));
float warp=noise(p*5.+phase*.06);
vec3 q=p*13.+warp*2.8;
float k=noise(q)*.42+noise(q*3.2-phase*.16)*.27+noise(q*10.)*.21+noise(q*29.)*.1;
float lanes=abs(noise(q*7.+phase*.08)-.5);
k+=.054*smoothstep(.12,.42,lanes)-.159*smoothstep(.72,.87,warp);
float heat=smoothstep(.18,.72,k+.21*mu);
vec3 col=mix(vec3(1.,.22,.015),vec3(1.,.79,.2),heat);
col=mix(col,vec3(1.,.995,.85),smoothstep(.49,.89,k+.31*mu));
col*=.85+.15*sqrt(mu);
col+=vec3(.237,.398,.19)*pow(1.-mu,6.);
gl_FragColor=vec4(col,1.);}`})
let m=new T.Mesh(new T.SphereGeometry(radius,128,80),mat)
m.onBeforeRender=()=>{mat.uniforms.phase.value=performance.now()*.001}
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
vec3 ghost(vec2 v,float size){
 float r=length(v)/size;
 vec3 band=(vec3(r)-vec3(.97,1.,1.035))*18.;
 return .12*(1.-smoothstep(.8,1.,r))+exp(-band*band)*.55;
}
void main(){
 vec2 p=screen*vec2(aspect,1.),q=p-source;
 float r=length(q),s=max(.045,radius);
 float light=sqrt(openDisk),partial=4.*openDisk*(1.-openDisk);
 float glint=partial*partial*(1.-openDisk)*1.65;
 vec2 v=p-edge;
 vec3 warm=vec3(1.,.65,.29);
 vec3 c=warm*(.15*glare(q/(1.5*s))+.065*glare(q/(4.*s)))*light;
 c+=vec3(1.,.88,.63)*(.26*exp(-abs(r-radius)*18./s)*smoothstep(.83,1.,openDisk))*light;
 float line=blade(q,.0028)+.35*blade(q,.012);
 c+=vec3(.55,.72,1.)*line*.34*light;
 c+=vec3(1.,.88,.68)*glint*(1.28*glare(v/.027)+.42*glare(v/.09)+1.2*blade(v,.004));
 mat2 turn=mat2(.5,.866,-.866,.5);
 c+=warm*.64*glint*(blade(turn*v,.003)+blade(v*turn,.003));
 float axis=smoothstep(.025,.35,length(source))*light;
 vec3 lens=vec3(.18,.68,1.)*ghost(p+.87*source,.16)*.32;
 lens+=vec3(.21,1.,.71)*ghost(p+.36*source,.067)*.39;
 lens+=vec3(1.,.45,.18)*ghost(p-.73*source,.093)*.24;
 lens+=vec3(.24,.6,1.)*glare((p+source*.68)/.038)*.42;
 lens+=vec3(1.,.74,.42)*glare((p-source*.42)/.016)*.51;
 lens+=ghost(p+source*1.28,.42)*vec3(.095,.05,.03)*smoothstep(.3,1.,length(p));
 // Keep the transparent WebGL canvas premultiplied, including faint bloom.
 vec3 rgb=clamp((c+.72*axis*lens)*power,0.,1.);
 gl_FragColor=vec4(rgb,max(rgb.r,max(rgb.g,rgb.b)));
}`})
let plane=new T.Mesh(new T.PlaneGeometry(2,2),glass);plane.frustumCulled=false;glassScene.add(plane)
// Evaluate the halo continuously. Normal source-over keeps alpha linear
// over the transparent star field, even at very low intensities.
let corona=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.NormalBlending,
uniforms:{intensity:{value:1},phase:{value:0}},
vertexShader:`varying vec2 offset;
void main(){
 offset=position.xy*8.;
 vec4 eye=modelViewMatrix*vec4(0.,0.,0.,1.);
 eye.xy+=position.xy*length(modelMatrix[0].xyz);
 gl_Position=projectionMatrix*eye;
}`,fragmentShader:`varying vec2 offset;uniform float intensity,phase;
void main(){
 float r=length(offset);
 if(r>=4.)discard;
 float s=max(0.,r-1.),a=atan(offset.y,offset.x)+phase;
 float flow=.5+.20*cos(a*11.+s)+.15*sin(a*23.-s*1.4)+.09*cos(a*63.+sin(7.*a)*3.);
 float ray=pow(abs(cos(3.*a+.23)),64.);
 float haze=.53*exp(-s*6.)+(.15+.20*flow*flow+.19*ray)*exp(-s*1.8);
 float alpha=haze*(1.-smoothstep(1.5,3.95,r))*intensity;
 gl_FragColor=vec4(1.,.59+.13*flow,.27,alpha);
}`})
mapSunGlow=new T.Mesh(new T.PlaneGeometry(1,1),corona)
mapScene.add(mapSunGlow)
return local=>{
let p=new T.Vector3().project(mapCam),d=mapCam.position.length(),sr=E.SUN.r*MAP_SCALE
let focal=mapCam.projectionMatrix.elements[5],aspect=mapCam.aspect
let depth=mapCam.matrixWorldInverse.elements[14]*-1
let radius=sr*focal/Math.max(sr,depth),fraction=1,largest=0
let source=u.source.value.set(p.x*aspect,p.y)
u.aspect.value=aspect;u.radius.value=radius;u.edge.value.copy(source)
let power=cl((1.28-Math.max(Math.abs(p.x),Math.abs(p.y)))*2.4,0,1)*cl((d-60)/110,0,1)*cl(2500/d,0,1)
if(p.z>1||p.z< -1||depth<=0)power=0
if(power>0)for(let [id,{mesh,def}] of [...mapBodies,['moon',{mesh:mapMoon,def:E.MOON}]]){
let v=mesh.position.clone().project(mapCam)
if(v.z>=p.z||v.z< -1)continue
let x=v.x,y=v.y,r=def.r*MAP_SCALE*focal/(-mesh.position.clone().applyMatrix4(mapCam.matrixWorldInverse).z)
if(local&&(id==='earth'||id==='moon'))({x,y,r}=local(id))
let dx=(p.x-x)*aspect,dy=p.y-y,h=Math.hypot(dx,dy)
let visible=exposedDisk(h/radius,r/radius)
fraction*=visible
if(1-visible>largest&&h>1e-6){
largest=1-visible;u.edge.value.set(x*aspect+dx*r/h,y+dy*r/h)}}
u.openDisk.value=fraction;u.power.value=power
glassScene.visible=power*fraction>.00001
mapSunGlow.scale.setScalar(sr*8);corona.uniforms.phase.value=.012*performance.now()*.001
corona.uniforms.intensity.value=.26+.74*Math.sqrt(fraction)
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
let gr=g.createRadialGradient(0,0,2,0,0,rx)
gr.addColorStop(0,`rgba(255,255,255,${al})`);gr.addColorStop(.6,`rgba(240,248,255,${al*.45})`);gr.addColorStop(1,'rgba(240,248,255,0)')
g.save();g.translate(cx,cy);g.scale(1,ry/rx);g.fillStyle=gr;g.beginPath();g.arc(0,0,rx,0,tau);g.fill();g.restore()}
earthCloudTex=new T.CanvasTexture(c);earthCloudTex.colorSpace=T.SRGBColorSpace;earthCloudTex.wrapS=T.RepeatWrapping
return earthCloudTex}

function makeFresnelHalo(r,g,b,mult,radius=1.078){
return new T.Mesh(new T.SphereGeometry(radius,64,40),new T.ShaderMaterial({
side:T.BackSide,transparent:true,depthWrite:false,
vertexShader:'varying vec3 v;void main(){v=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 v;void main(){gl_FragColor=vec4(${r},${g},${b},smoothstep(.0,.35,-v.z)*${mult});}`}))}

function makeSeleneCragTex(){
if(typeof cragMap!=='undefined'&&cragMap?.image?.data){
let tex=new T.DataTexture(cragMap.image.data,cragMap.image.width,cragMap.image.height)
tex.wrapS=tex.wrapT=T.RepeatWrapping
tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
return tex}
let fallback=new T.DataTexture(new Uint8Array([128,128,128,255, 140,128,120,255, 118,128,136,255, 128,128,128,255]),2,2)
fallback.wrapS=fallback.wrapT=T.RepeatWrapping;fallback.needsUpdate=true;return fallback}

// Flight terrain and weather are lit in planet coordinates. At low
// altitudes the camera can be *inside* the shell, so its silhouette uses
// the ray's impact parameter, not the z component of a vertex normal.
function flightWeather(uSun,uCrags,uFlight){
 const shell=new T.Group()
 const haze=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.BackSide,uniforms:{sunDir:uSun,flight:uFlight},
  vertexShader:`varying vec3 viewP,centre,light;
   uniform vec3 sunDir;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    float invR=1./length(modelViewMatrix[0].xyz);
    viewP=p.xyz*invR;centre=modelViewMatrix[3].xyz*invR;
    light=mat3(modelViewMatrix)*sunDir*invR;gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`varying vec3 viewP,centre,light;uniform float flight;
   void main(){
    vec3 ray=normalize(viewP);
    float nearest=max(0.,dot(ray,centre));
    float h=max(0.,length(centre-nearest*ray)-1.);
    float a=exp(-h*105.)*(1.-smoothstep(.022,.047,h));
    // Use the tangent, not the far wall of the atmosphere, to find
    // the illuminated arc. Keep a faint airglow on the night side.
    float lit=smoothstep(-.38,.24,dot(normalize(nearest*ray-centre),light));
    vec3 scatter=mix(vec3(.033,.16,.42),mix(vec3(.037,.21,.59),vec3(.51,.81,1.),a*a),lit);
    gl_FragColor=vec4(scatter,a*flight*(.259+.686*lit));
    #include <colorspace_fragment>
   }`
 })
 const cloud=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{sunDir:uSun,grain:uCrags,flight:uFlight},
  vertexShader:`varying vec3 pos;
   void main(){
    pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec3 pos;
   uniform vec3 sunDir;uniform sampler2D grain;uniform float flight;
   ${airNoiseGLSL}
   void main(){
    vec3 n=normalize(pos);
    vec3 p=n*vec3(15.,22.,15.);
    float wind=noise(p*.47);
    p+=vec3(1.09,-1.47,.95)*wind;
    p.y+=.62*sin(n.x*8.+n.z*5.);
    float large=noise(p);
    float band=noise(p*2.21+.48*large);
    float small=noise(p*5.5+.42*band);
    vec2 q=vec2(atan(n.z,n.x)*.159154943+.5,asin(clamp(n.y,-1.,1.))*.318309886+.5);
    float edge=texture2D(grain,q*vec2(42.,21.)+.17*wind+.036*small).r;
    float f=.49*large+.23*band+.172*small+.108*edge;
    float deck=smoothstep(.524,.693,f);
    float sun=smoothstep(-.18,.28,dot(n,sunDir));
    vec3 c=mix(vec3(.55,.716,.841),vec3(1.),.64*deck+.36*small);
    gl_FragColor=vec4(c*(.033+.967*sun),deck*(.18+.52*sun)*flight);
    #include <colorspace_fragment>
   }`
 })
 shell.add(new T.Mesh(new T.SphereGeometry(1.047,128,80),haze))
 const veil=new T.Mesh(new T.SphereGeometry(1.005,168,96),cloud)
 shell.add(veil)
 return {shell,veil}
}

// One batched, depth-tested point at each settlement. The same centre
// and uplift as the terrain keep lights attached during the scale change.
function nightTowns(sunDir,flight,relief){
 const p=[],power=[]
 for(const c of cells){
  if(c.r<0)continue
  const k=1+(c.massif||0)*relief+.00012,v=c.v
  p.push(v.x*k,v.y*k,v.z*k)
  const town=s.towns?.[c.id],hub=E.hub(c.id)
  const density=town?Math.min(1,town.lots.filter(([kind])=>kind).length/70):hub?.85:.14
  const seed=Math.imul(c.id+1,2654435761)>>>0
  power.push(.16+density*(.32+.52*(seed/4294967296)))
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('power',new T.Float32BufferAttribute(power,1))
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{sunDir,flight},
  vertexShader:`
   uniform vec3 sunDir;uniform float flight;attribute float power;
   varying float intensity;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    vec3 normal=normalize(position);
    float viewCos=dot(normalize(mat3(modelViewMatrix)*normal),normalize(-p.xyz));
    float dark=1.-smoothstep(-.31,-.025,dot(normal,sunDir));
    float arc=length(modelViewMatrix[0].xyz)/max(1.,length(modelViewMatrix[3].xyz));
    intensity=dark*power*flight*smoothstep(.08,.39,viewCos)*smoothstep(.065,.29,arc);
    gl_PointSize=2.16+power*4.13;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying float intensity;
   void main(){
    vec2 p=gl_PointCoord-.5;
    float r=dot(p,p);
    gl_FragColor=vec4(vec3(1.,.668,.31),intensity*(.52*exp(-19.*r)+.65*exp(-86.*r)));
    #include <colorspace_fragment>
   }`
 })
 const points=new T.Points(geo,mat)
 points.name='SELENE • Night towns'
 return points
}
function buildSeleneGlobeGroup(opts={}){
let grp=new T.Group(),relief=opts.reliefScale??.008,uFlight={value:0},uClear={value:1},uHaze={value:new T.Color()}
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
// 64 is the ocean flag in the atlas, never terrain elevation.
if(stVal<0||upVal>1)upVal=0
let disp=1+Math.max(0,upVal)*relief
pArr[i]=px*disp;pArr[i+1]=py*disp;pArr[i+2]=pz*disp
nArr[i]=px/len;nArr[i+1]=py/len;nArr[i+2]=pz/len
setArr[vi]=stVal;uplArr[vi]=upVal}
// Sea-level vertices must also coincide on the inland side of a beach.
if(typeof cells!=='undefined')for(const c of cells){
 if(c.r<0||!c.near.some(n=>n.r<0))continue
 for(let j=0;j<c.pts.length;j++)for(let e=0;e<2;e++)if(c.pts[(j+e)%c.pts.length].cells.some(n=>n.r<0)){
  const i=(c.first+3*j+1+e)*3
  pArr[i]=srcP[i]*invR;pArr[i+1]=srcP[i+1]*invR;pArr[i+2]=srcP[i+2]*invR
 }
}
let geo=new T.BufferGeometry()
geo.setAttribute('position',new T.BufferAttribute(pArr,3))
geo.setAttribute('normal',new T.BufferAttribute(nArr,3))
geo.setAttribute('color',new T.BufferAttribute(cArr,3))
geo.setAttribute('settlement',new T.BufferAttribute(setArr,1))
geo.setAttribute('uplift',new T.BufferAttribute(uplArr,1))
let gMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
gMat.customProgramCacheKey=()=>'selene_planet_v2'
gMat.onBeforeCompile=sh=>{
sh.uniforms.tide=uTide;sh.uniforms.lightSpot=uSpot;sh.uniforms.fadeMap=uFade;sh.uniforms.crags=uCrags
sh.uniforms.sunDir=uSun;sh.uniforms.nightFloor=uNight;sh.uniforms.flight=uFlight;sh.uniforms.landClear=uClear;sh.uniforms.skyHaze=uHaze
sh.vertexShader='attribute float settlement,uplift; varying float zone,alt; varying vec3 loc,eyeLocal;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nzone=settlement;alt=uplift;loc=position;eyeLocal=-(mat3(modelViewMatrix)*position+modelViewMatrix[3].xyz)*mat3(modelViewMatrix);')
sh.fragmentShader='varying float zone,alt; varying vec3 loc,eyeLocal;uniform float fadeMap,tide,nightFloor,flight,landClear;uniform vec3 lightSpot,sunDir,skyHaze;uniform sampler2D crags;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
if(zone>-.5){
vec3 n=normalize(loc);
vec2 uv=vec2(atan(n.z,n.x)*.159154943+.5,asin(clamp(n.y,-1.,1.))*.318309886+.5)*vec2(92.,46.);
vec3 tex=texture2D(crags,uv).rgb;
float ht=alt*(.17+tex.r*1.04)*(1.-smoothstep(.4,.94,zone+.25*(tex.r-.5))*.52);
vec3 terrainColor=mix(vec3(.17,.39,.18),vec3(.044,.20,.144),smoothstep(.025,.29,ht+tex.b*.1));
terrainColor=mix(terrainColor,vec3(.249,.296,.322),smoothstep(.25,.53,ht));
terrainColor=mix(terrainColor,vec3(.89,.95,1.),smoothstep(.60,.79,ht+tex.b*.052));
terrainColor*=.32+1.16*tex.g+.19*tex.b;
terrainColor=mix(terrainColor,vec3(.51,.44,.24),.44*(1.-smoothstep(.12,.38,ht))*(1.-smoothstep(.11,.5,abs(n.y)))*smoothstep(.45,.7,tex.r));
terrainColor=mix(terrainColor,vec3(.77,.867,.968),smoothstep(.82,.91,abs(n.y)+.072*(tex.g-.5)));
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
float incidence=smoothstep(-.185,.295,dot(normalize(loc),sunDir));
diffuseColor.rgb*=mix(nightFloor,1.,incidence);
float path=1.-abs(dot(normalize(eyeLocal),normalize(loc)));
float mist=flight*(.088+.798*pow(path,3.4));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.692,.999)*(.021+.95*incidence),mist);
diffuseColor.rgb=mix(skyHaze,diffuseColor.rgb,landClear);
`)}
grp.add(new T.Mesh(geo,gMat))
grp.userData.geo=geo
if(!opts.natural&&typeof shore!=='undefined'&&shore?.geometry?.attributes?.position){
let sp=shore.geometry.attributes.position.array,sArr=new Float32Array(sp.length),sK=1.0018*invR
for(let i=0;i<sp.length;i++)sArr[i]=sp[i]*sK
let sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sArr,3))
let shM=new T.LineSegments(sg,new T.LineBasicMaterial({color:0x9cffff,transparent:true,opacity:.6,depthWrite:false}))
grp.add(shM);grp.userData.coasts=shM}
if(!opts.natural&&typeof national!=='undefined'&&national?.geometry?.attributes?.position){
let np=national.geometry.attributes.position.array,nArrB=new Float32Array(np.length),nK=1.0024*invR
for(let i=0;i<np.length;i++)nArrB[i]=np[i]*nK
let ng=new T.BufferGeometry();ng.setAttribute('position',new T.BufferAttribute(nArrB,3))
let natM=new T.LineSegments(ng,new T.LineBasicMaterial({color:0xfff0c6,transparent:true,opacity:.22,depthWrite:false}))
grp.add(natM);grp.userData.borders=natM}
if(!opts.natural&&typeof dots!=='undefined'&&dots?.length){
let dArr=new Float32Array(dots.length),dK=1.0045*invR
for(let i=0;i<dots.length;i++)dArr[i]=dots[i]*dK
let dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dArr,3))
let pinM=new T.Points(dg,new T.PointsMaterial({color:0xffedbd,size:opts.pinSize||1.5,sizeAttenuation:false,transparent:true,opacity:opts.pinOp??.34,depthWrite:false}))
grp.add(pinM);grp.userData.pins=pinM}
grp.userData.isSelene=true
}else{
let tex=makePlanetTex('earth')
grp.add(new T.Mesh(new T.SphereGeometry(1,64,48),new T.MeshLambertMaterial({map:tex,color:tex?0xffffff:0x4a90d9})))}
grp.userData.uniforms={tide:uTide,lightSpot:uSpot,fadeMap:uFade,sunDir:uSun,nightFloor:uNight,crags:uCrags,landClear:uClear,skyHaze:uHaze}
if(opts.natural){
 const weather=flightWeather(uSun,uCrags,uFlight)
 if(typeof cells!=='undefined')grp.add(nightTowns(uSun,uFlight,relief))
 grp.add(weather.shell);grp.userData.clouds=weather.veil;grp.userData.flight=uFlight
}else{
let cTex=makeEarthCloudTex()
let cloudM=new T.Mesh(new T.SphereGeometry(1.022,48,32),new T.MeshLambertMaterial({map:cTex,color:0xffffff,transparent:true,opacity:cTex?.24:0,depthWrite:false}))
if(!cTex)cloudM.visible=false
grp.add(cloudM);grp.userData.clouds=cloudM
grp.add(makeFresnelHalo('.32','.7','.98','.7',1.059))
}
return grp}

function disposeObjTree(g){
if(!g)return
g.userData?.uniforms?.crags?.value?.dispose()
g.traverse(obj=>{
if(obj.geometry)try{obj.geometry.dispose()}catch{}
if(obj.material){let mats=Array.isArray(obj.material)?obj.material:[obj.material];for(let mt of mats)try{mt.dispose()}catch{}}})}

function disposeGroupGeos(g){
if(!g)return
g.traverse(obj=>{if(obj.material?.userData?.rocketTransient)obj.material.dispose();if(obj.geometry&&!obj.isSprite)try{obj.geometry.dispose()}catch{}})}

function buildRocketGroup(parts,opts={}){
 return RocketArt.build(parts,opts,getMats(),getGlowTex())
}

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

function buildTerrain(kind,port){
terrainSite=port?.key||''
if(!terrainGroup){terrainGroup=new T.Group();scene.add(terrainGroup)}
terrainGroup.userData={}
disposeGroupGeos(terrainGroup)
while(terrainGroup.children.length)terrainGroup.remove(terrainGroup.children[0])
// Both landing targets use continuous globes with no second ground below.
if(kind==='moon'||kind==='mars'){terrainMesh=padGroup=cloudGroup=null;terrainBodyKind=kind;return}
let bKind=(E.bodyOf?E.bodyOf(kind).kind:null)||kind
if(port){
 const mat=LaunchGround.soil(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),port)
 terrainMesh=new T.Mesh(LaunchGround.surroundings(port),mat)
 terrainGroup.add(terrainMesh)
}else{
let tex=makeLandscapeTex(bKind)

// 14 km curved radial Polar Terrain Dome (dense detail at pad, rolling mountains to horizon)
const plain=bKind==='earth',RINGS=plain?84:handheld?96:134,SEGS=plain?112:handheld?160:232,R_MAX=14000
let vCnt=1+RINGS*SEGS,posArr=new Float32Array(vCnt*3),colArr=new Float32Array(vCnt*3),uvArr=new Float32Array(vCnt*2),idx=[]
let cLow=new T.Color(bKind==='mars'?0xb55a36:bKind==='venus'?0xcba058:bKind==='rock'?0x8b8178:0xa8bc90)
let cMid=new T.Color(bKind==='mars'?0x8c3c20:bKind==='venus'?0x9f763c:bKind==='rock'?0x6b635b:0x688b6a)
let cRock=new T.Color(bKind==='mars'?0x622918:bKind==='moon'?0x50555e:0x8a929a)
let cSnow=new T.Color(0xeef5ff),cTmp=new T.Color()
const foot=-.45
posArr[0]=0;posArr[1]=foot;posArr[2]=0;uvArr[0]=0;uvArr[1]=0
colArr[0]=cLow.r;colArr[1]=cLow.g;colArr[2]=cLow.b
let v=1
for(let ri=1;ri<=RINGS;ri++){
let rad=R_MAX*Math.pow(ri/RINGS,bKind==='earth'?1.88:3.2)
for(let si=0;si<SEGS;si++){
let a=(si/SEGS)*tau,x=Math.cos(a)*rad,z=Math.sin(a)*rad
let {elev,y}=terElevAt(x,z,bKind)
posArr[v*3]=x;posArr[v*3+1]=y;posArr[v*3+2]=z
const tile=plain?145:19+18*Math.log1p(rad/75)
uvArr[v*2]=x/tile;uvArr[v*2+1]=z/tile
if(bKind==='earth'){
if(elev>245)cTmp.copy(cRock).lerp(cSnow,cl((elev-245)/95,0,1))
else if(elev>125)cTmp.copy(cMid).lerp(cRock,cl((elev-125)/120,0,1))
else cTmp.copy(cLow).lerp(cMid,cl((elev-10)/115+.45+.27*Math.cos(.021*x+.007*z)+.17*Math.sin(.031*z-.005*x),0,1))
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
const dust=bKind!=='earth'&&!E.bodyOf(kind).gas&&kind!=='sun'
const surface=dust?new T.MeshPhongMaterial({map:tex,bumpMap:tex,bumpScale:.045,specular:0x080807,shininess:8,vertexColors:true})
 :new T.MeshLambertMaterial({map:tex,vertexColors:true})
terrainMesh=new T.Mesh(geo,surface)
terrainMesh.name='Local terrain';terrainMesh.receiveShadow=dust
terrainGroup.add(terrainMesh)
// Rock instances share the surface palette and only exist off the launch site.
if(kind!=='earth'&&!E.bodyOf(kind).gas&&kind!=='sun'){
// One instanced draw for gravel and boulders. Displace equal positions
// equally so the joined faces keep the silhouette watertight.
const geoRock=new T.IcosahedronGeometry(1,1),p=geoRock.attributes.position
for(let i=0;i<p.count;i++){
 const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
 const s=1+.13*Math.sin(5*x+7*z)*Math.cos(6*y-3*x)+.09*Math.sin(4*y-6*z)
 p.setXYZ(i,(x+.14*y)*s,y*s,(z-.11*x)*s)
}
geoRock.computeVertexNormals()
const rock=new T.InstancedMesh(geoRock,new T.MeshLambertMaterial(),640)
rock.castShadow=rock.receiveShadow=true
const pt=new T.Object3D()
for(let i=0;i<rock.count;i++){
 const angle=i*2.39996,rad=4.4+435*(i/rock.count)**2.41
 const x=Math.cos(angle)*rad,z=Math.sin(angle)*rad
 const size=.057+(.52+.48*Math.sin(i*46))**4*Math.min(rad*.063,.5+rad*.009)
 pt.position.set(x,terElevAt(x,z,bKind).y-size*.13,z)
 pt.rotation.set(.39*Math.sin(i*.7),angle,.29*Math.sin(i))
 pt.scale.set(size*1.42,size*(kind==='p2'?1.35:.71),size)
 pt.updateMatrix()
 rock.setMatrixAt(i,pt.matrix)
 rock.setColorAt(i,cTmp.copy(cMid).lerp(cLow,(i%12)/12).multiplyScalar(.24+(i%7)*.078))
}
terrainGroup.add(rock)}
}

if(kind==='earth'){
padGroup=null
if(!port){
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
let sec=new T.Mesh(new T.BoxGeometry(2.1,5.4,2.1),seg%2?twMatWht:twMatRed)
sec.position.set(-11,2.7+seg*5.4,0);padGroup.add(sec)}
let arm=new T.Mesh(new T.BoxGeometry(7,.75,1.2),twMatWht);arm.position.set(-6,18,0);padGroup.add(arm)
let swing=new T.Mesh(new T.BoxGeometry(6.8,.55,.9),twMatRed);swing.position.set(-6.5,11,0);padGroup.add(swing)
const arms=new T.Group()
arms.position.x=-10
for(const o of [arm,swing]){o.position.x+=10;arms.add(o)}
padGroup.add(arms);padGroup.userData.arms=arms
let topBc=new T.Mesh(new T.SphereGeometry(.42,8,8),beaconMat);topBc.position.set(-11,33.1,0);padGroup.add(topBc);beacons.push(topBc)

// 4 corner lightning protection masts with glowing aviation beacons
for(let mx of [-31,31])for(let mz of [-30,26]){
let mast=new T.Mesh(new T.CylinderGeometry(.104,.21,42,8),twMatWht);mast.position.set(mx,20.8,mz);padGroup.add(mast)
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
// A small set of interlocking, asymmetric boughs. One crown draw covers
// the forest beyond the perimeter and stays out of the runway corridor.
const forestCount=handheld?1350:2700,stems=[],needles=[]
const hashes=(i,k)=>{const f=Math.sin(i*12.919+k*412.67)*13112.43;return f-Math.floor(f)}
const matrix=new T.Object3D(),palette=[]
for(let i=0;i<forestCount;i++){
 const c=i%139,a=hashes(c,1)*tau,r=168+hashes(c,2)*900
 const spread=14+hashes(c,6)*98
 const x=Math.cos(a)*r+spread*(hashes(i,7)-.5),z=Math.sin(a)*r+spread*(hashes(i,8)-.5)
 if(x>14&&x<391&&z>-153&&z<58||Math.abs(x)<112&&Math.abs(z)<112)continue
 const y=terElevAt(x,z,'earth').y-.66
 const size=6.8+hashes(i,3)*12.5
 matrix.position.set(x,y,z)
 matrix.rotation.set(.013,hashes(i,5)*tau,.07*(hashes(i,4)-.5))
 matrix.scale.set(size*(.78+hashes(i,18)*.46),size,size);matrix.updateMatrix()
 needles.push(matrix.matrix.clone())
 if(r<454)stems.push(matrix.matrix.clone())
 palette.push(new T.Color(0x1e3937).lerp(new T.Color(0x53734d),hashes(c,23)*.98).multiplyScalar(.59+hashes(i,58)*.63))
}
const trunk=new T.CylinderGeometry(.012,.023,.43,6).translate(0,.195,0)
const trunks=new T.InstancedMesh(trunk,new T.MeshLambertMaterial({color:0x443b36}),stems.length)
stems.forEach((m,i)=>trunks.setMatrixAt(i,m));padGroup.add(trunks)
const verts=[],colors=[]
const leaf=(a,b,c,l)=>{for(const v of [a,b,c]){verts.push(...v);colors.push(l,l,l*.94)}}
for(let layer=0;layer<5;layer++){
 const y=.15+layer*.147,r=.21-layer*.032
 const tip=[0,Math.min(1,y+.43),0],stop=(layer<3?10:8),base=[]
 for(let j=0;j<stop;j++){
  const a=(j+layer*.84)*tau/stop,rad=r*(j%2?.73:1.08)
  base.push([Math.cos(a)*rad,y+hashes(j,layer+1)*.084,Math.sin(a)*rad])
 }
 for(let j=0;j<stop;j++)leaf(base[j],tip,base[(j+1)%stop],.79+layer*.081+hashes(j,layer+14)*.18)
}
const crown=new T.BufferGeometry()
crown.setAttribute('position',new T.Float32BufferAttribute(verts,3))
crown.setAttribute('color',new T.Float32BufferAttribute(colors,3))
crown.computeVertexNormals()
const canopy=new T.InstancedMesh(crown,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),needles.length)
needles.forEach((m,i)=>{canopy.setMatrixAt(i,m);canopy.setColorAt(i,palette[i])})
padGroup.add(canopy)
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
for(let y of [11.6,18.7]){
 function tie(x,j,w,h){
  const obj=new T.Mesh(new T.BoxGeometry(w,h,.086),hazMat)
  obj.position.set(x,j,side*.55);arms.add(obj)
 }
 tie(4,y,6.8,.1)
 for(let i=0;i<7;i++)tie(1+i,y-.21,.08,.54)
}
for(let i=0;i<6;i++){
 const y=i*5.4+5.1
 beam(hazMat,-11,y,side*2.21,4.52,.097,.075)
 for(let j=0;j<5;j++)beam(twMatWht,-13+j,y-.36,side*2.21,.056,.76,.056)
}}
// Pad service rails, floodlights and equipment cabinets.
const lights=new T.MeshStandardMaterial({color:0xfaf8fb,emissive:0xffeba7,emissiveIntensity:0})
const bloom=new T.SpriteMaterial({map:getGlowTex(),color:0xfffce6,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
padGroup.userData.flood={lights,bloom}
for(let side of [-1,1]){
for(let z of [-15,15]){
beam(steelDark,side*13,2.35,z,.18,4.7,.18)
beam(steelDark,side*13,4.76,z,1.62,.48,.28)
for(let j=-1;j<=1;j++)beam(lights,side*13+j*.48,4.78,z-Math.sign(z)*.18,.36,.33,.11)
const glow=new T.Sprite(bloom);glow.position.set(side*13,4.78,z-Math.sign(z)*.43)
glow.scale.set(6.3,4.2,1);padGroup.add(glow)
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
padGroup.traverse(o=>{
 if(!o.isMesh||o===canopy||o===trunks)return
 o.receiveShadow=true
 if(o.material!==hazMat&&o.material!==beaconMat&&o!==apron&&o!==runway)o.castShadow=true
})
padGroup.userData.beacons=beacons
terrainGroup.add(padGroup)}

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

// The photographic backdrop is already embedded for the solar chart.
// Project it on the celestial sphere with a mirrored seam. Pinpoint stars
// are separate so flight still has a sky before the image has decoded.
let starCloud=null,companion=null,portrait=false,padKey=null,padRim=null
const skyBearing=new T.Quaternion().setFromEuler(new T.Euler(.32,-.86,.56))
function nightVault(){
 const geo=new T.BufferGeometry(),count=3850
 const vertices=new Float32Array(count*3),colors=new Float32Array(count*3)
 let seed=9728
 const next=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)>>>0)/4294967296
 for(let i=0;i<count;i++){
  const u=next()*2-1,th=next()*tau,sr=Math.sqrt(1-u*u),r=125000
  vertices[i*3]=r*sr*Math.cos(th);vertices[i*3+1]=r*u;vertices[i*3+2]=r*sr*Math.sin(th)
  const c=.032+.83*next()**8,a=next()
  colors[i*3]=c*(.65+.35*a);colors[i*3+1]=c*.86;colors[i*3+2]=c*(1-.46*a*a)
 }
 geo.setAttribute('position',new T.BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.BufferAttribute(colors,3))
 skyStars=new T.Points(geo,new T.PointsMaterial({vertexColors:true,size:190,sizeAttenuation:true,transparent:true,blending:T.AdditiveBlending,fog:false,depthWrite:false}))
 skyStars.renderOrder=-29
 scene.add(skyStars)
}
function drawSky(m){
 skyStars.quaternion.copy(_qFrameInv)
 const img=document.getElementById('sky')
 if(!starCloud&&img?.complete&&img.naturalWidth){
  // The DOM image is scaled to the phone's viewport. Upload a texture
  // of known intrinsic size, independent of CSS and screen orientation.
  const source=document.createElement('canvas')
  source.width=source.height=handheld?1024:1536
  const ctx=source.getContext('2d')
  ctx.drawImage(img,0,0,source.width,source.height)
  // The atlas is square. Darken its polar caps before projection.
  const cap=ctx.createLinearGradient(0,0,0,source.height)
  for(const [t,a] of [[0,1],[.065,.97],[.18,.18],[.26,0],[.74,0],[.82,.18],[.935,.97],[1,1]])cap.addColorStop(t,'rgba(0,0,0,'+a+')')
  ctx.fillStyle=cap;ctx.fillRect(0,0,source.width,source.height)
  const map=new T.CanvasTexture(source)
  map.colorSpace=T.SRGBColorSpace;map.wrapS=T.MirroredRepeatWrapping
  map.repeat.set(2,1);map.needsUpdate=true
  const mat=new T.MeshBasicMaterial({map,side:T.BackSide,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending})
  starCloud=new T.Mesh(new T.SphereGeometry(182000,56,28),mat)
  starCloud.renderOrder=-30
  scene.add(starCloud)
 }
 if(starCloud){
  starCloud.material.opacity=.56*skyStars.material.opacity*smooth(0,1,skyStars.material.opacity)
  starCloud.visible=starCloud.material.opacity>.002
  starCloud.quaternion.copy(_qFrameInv).multiply(skyBearing)
 }
 const luna=m.body==='moon'
 if(!luna&&(m.body!=='earth'||m.height<15000)){
  if(companion)companion.visible=false
  return
 }
 // Express line of sight and angular size in the same local frame as the
 // ship. Distance is compressed outside the active sphere of influence.
 if(!companion){
  if(luna)companion=makeHome()
  else{
   companion=LunarSurface.create(makePlanetTex('moon'),handheld)
  }
  scene.add(companion)
 }
 const moon=E.lunarBody(m.time),sign=luna?-1:1
 const p=companion.position.set(sign*moon.x-m.x,sign*moon.y-m.y,-(m.z||0))
 const range=p.length(),size=(luna?E.EARTH:E.MOON).r/range
 p.applyQuaternion(_qFrameInv).setLength(94000)
 companion.scale.setScalar(94000*size)
 companion.visible=true
 if(luna){
  const u=companion.userData.uniforms
  u.sunDir.value.copy(solarRay);u.lightSpot.value.copy(solarRay)
  companion.userData.flight.value=1;u.landClear.value=1
  companion.quaternion.setFromAxisAngle(_vRefZ,-surfaceSpin(m)).multiply(_qHome).premultiply(_qFrameInv)
 }else LunarSurface.align(companion,m,moon.angle,_qFrameInv,false,range,94000/range)
}
function makeHome(){return buildSeleneGlobeGroup({natural:true,reliefScale:.004,nightFloor:.04,fadeMap:1})}
function canPose(m){
 if(!m||m.body!=='moon'||!['landed','drill','loaded'].includes(m.phase))return false
 const l=E.lunarBody(m.time)
 return -(m.x*(l.x+m.x)+m.y*(l.y+m.y)+(m.z||0)**2)>0
}
function frameHome(){portrait=!portrait;padView=nozzleView=freeCamera=false;focusY=null;return portrait}
function engineView(enabled){
 if(enabled!=null){padView=portrait=freeCamera=false;nozzleView=!!enabled;focusY=null}
 return nozzleView
}
function gearView(enabled){
 if(enabled!=null){nozzleView=portrait=freeCamera=false;padView=!!enabled;focusY=null}
 return padView
}
// Approach the footpads smoothly. The last metre is filmed from ground
// level, so a suspension stroke actually moves the hull in the image.
function inspectSuspension(m,at,below,radar,w,h){
 const f=1-smooth(1.4,37,radar)
 if(!f)return
 const narrow=1-smooth(.63,1.25,w/h),floor=-below-(radar<=0?radar:1.12*-Math.expm1(-radar/1.12))
 const legX=shipMeta.legs[0]?.dim.reach||1.6
 const x=narrow*(.98+legX*.46)
 const range=8.28+(Math.max(5.55,3.57*h/w)-8.28)*narrow
 const az=.935-.56*narrow
 // A little more headroom in portrait retains the pressure barrel.
 const target=1.33+.08*narrow
 const offset=.84+.13*narrow
 cam.position.lerp(_trackedAxis.set(x+range*Math.sin(az),floor+offset,range*Math.cos(az)),f)
 at.lerp(_trackedAxis.set(x,floor+target,0),f)
 cam.lookAt(at)
}
function inspectEngines(m,belowCom,w,h,cell,alt){
 const current=m.stages[m.stageIdx],stage=current?.parallel?m.stages[m.stageIdx+1]:current
 const part=stage?.parts?.find(p=>Space.PART_BY_ID[p[0]]?.thrust)
 if(!part||m.capsule||!['out','back'].includes(m.phase)){engineView(false);return}
 const d=Space.PART_BY_ID[part[0]],jet=(d.solid?1.15:d.h)*cell
 const y=(m.comY-part[2]-d.h)*cell+jet*.19
 // Bolt the camera to the airframe, not to a swivelling bell. The
 // projected offset of a rim now measures the real actuator travel.
 const range=Math.max(3.05,jet*2.2,d.w*cell*1.33/Math.min(1,w/h))
 const target=_autoAt.set(0,y,0).applyQuaternion(_qLocal)
 cam.position.set(.19*range,-.178*range,.966*range).applyQuaternion(_qLocal).add(target)
 cam.position.y=Math.max(cam.position.y,.68-alt-belowCom)
 cam.up.set(0,1,0).applyQuaternion(_qLocal)
 cam.lookAt(target)
}
function groundPhoto(span,belowCom,radius,w,h,clean,progress){
 const p=companion.position
 const alt=Math.asin(cl(p.y/p.length(),0,1))
 const pitch=Math.max(.19,alt*.5-.017)
 const half=cl(Math.max(.58,alt-pitch+.246),.55,.99)
 const az=Math.atan2(-p.x,-p.z)+Math.min(.34,w/h*.44)*(1-.87*smooth(0,1,progress))
 const range=Math.max((span-1)*1.18,radius*1.42/(Math.tan(half)*w/h))
 const ux=Math.sin(az),uz=Math.cos(az),y=1.08-belowCom
 cam.position.set(ux*range,y,uz*range)
 cam.lookAt(0,y+range*Math.tan(pitch),0)
 cam.fov=(half*360/Math.PI)*(clean?1:w/h<.84?1.23:1.12)
 cam.updateProjectionMatrix()
}

function init(canvas){
if(!canvas||renderer)return
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}catch{return}
scene=new T.Scene();cam=new T.PerspectiveCamera(48,1,.25,260000)
fog=new T.FogExp2(0x74aee8,.00009)
sun=new T.DirectionalLight(0xfff3ce,2.0);sun.position.set(160,180,200);scene.add(sun)
amb=new T.HemisphereLight(0xfbfdff,0x7d92b8,1.45);scene.add(amb)
engLight=new T.PointLight(0xff9c42,0,120);scene.add(engLight)
padKey=new T.PointLight(0xffe5be,0,78,2)
padRim=new T.PointLight(0xb6dfff,0,68,2)
scene.add(padKey,padRim)
nightVault()
launchSky=makeStreetSky();scene.add(launchSky.dome)
shipFrame=new T.Group();scene.add(shipFrame)
puffs=[]
let sTex=getSmokeTex()
for(let i=0;i<80;i++){
let pm=new T.SpriteMaterial({map:sTex,color:0xe8eef5,transparent:true,opacity:0,depthWrite:false})
let m=new T.Sprite(pm);m.visible=false;scene.add(m);puffs.push({m,vx:0,vy:0,vz:0,life:0,max:1,s0:1,grow:2.8,op0:.42})}}

function surfaceSpin(m){return m.sub==='pad'?0:((m.time-(m.liftTime||0))*(m.spin||0))%tau}
function updateHomeQuat(launchId){
let curId=launchId??(typeof id!=='undefined'?id:null)
const a=LaunchGround.anchor?.id===curId?LaunchGround.anchor:null
if(curId===homeCellId&&a===homeAnchor)return
homeCellId=curId;homeAnchor=a
if(a){_vHome.copy(a.normal);_qHome.copy(a.q);computeHomeLocalR(planetMesh?.userData.geo);return}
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
const exchange=kind==='earth'&&planetBodyKind==='moon'||kind==='moon'&&planetBodyKind==='earth'
if(exchange){
 const old=planetMesh
 planetMesh=companion;companion=old
 if(planetMesh)planetMesh.visible=true
}else{
 if(companion){disposeObjTree(companion);scene.remove(companion);companion=null}
 if(planetMesh){disposeObjTree(planetMesh);scene.remove(planetMesh);planetMesh=null}
}
if(atmoMesh){disposeObjTree(atmoMesh);scene.remove(atmoMesh);atmoMesh=null}
let bDef=E.bodyOf?E.bodyOf(kind):E.EARTH
let texKind=bDef.kind||kind
if(kind==='earth'){
planetMesh??=makeHome()
computeHomeLocalR(planetMesh.userData?.geo)
planetMesh.quaternion.copy(_qHome)
if(!planetMesh.parent)scene.add(planetMesh)
}else if(!planetMesh&&(kind==='moon'||kind==='mars')){
 const ground=kind==='mars'?LunarSurface.ochria:LunarSurface
 planetMesh=ground.create(makePlanetTex(kind),handheld);scene.add(planetMesh)
}else if(!planetMesh){
let grp=new T.Group()
if(kind==='sun'){
grp.add(solarModel(1))
}else{
let tex=makePlanetTex(texKind)
let sph=worldModel(tex)
sph.rotation.z=Math.PI*.5;grp.add(sph)
if(bDef.ring)grp.add(makePlanetRing(bDef.ring[0],bDef.ring[1],texKind,bDef.ringTilt??.42))}
planetMesh=grp;scene.add(planetMesh)}
if(bDef.halo){
let [hr,hg,hb]=bDef.halo.split(',')
atmoMesh=makeFresnelHalo(hr,hg,hb,'.6',1.075);scene.add(atmoMesh)}
planetBodyKind=kind}

function spawnPuff(x,y,z,vx,vy,vz,col,s0,life,grow=2.8,op0=.42){
let p=puffs.find(v=>v.life<=0);if(!p)return
p.anchor=null;p.life=p.max=life;p.s0=s0;p.vx=vx;p.vy=vy;p.vz=vz;p.grow=grow;p.op0=op0
p.m.position.set(x,y,z);p.m.material.color.setHex(col);p.m.visible=true;p.m.scale.setScalar(s0);return p}

const _autoAxis=new T.Vector3(),_autoAt=new T.Vector3(),_trackedAxis=new T.Vector3()
const _poseFrom=new T.Quaternion(),_poseTo=new T.Quaternion()
let focusY=null,lastTime=-1,padInsets=0
function resetCamera(){padView=nozzleView=portrait=freeCamera=portCamera=false;focusY=null;lastTime=-1}
function orbit(dx,dy){padView=nozzleView=portrait=false;freeCamera=true;camYaw+=dx*.008;camPitch=cl(camPitch+dy*.007,-1.1,1.2)}
function zoomBy(f){padView=nozzleView=portrait=false;freeCamera=true;camDist=cl(camDist/f,3.25,360)}

function render(m,canvas,dt=.033){
// Sub-frame motion for the external camera. Physics, telemetry, commands
// and saves always keep the last complete guidance step.
let subFrame=0
if(m.phase==='drill'&&m.bank>0){
 // The auger and the surface camera move continuously between 10 Hz
 // mining ticks. The first sample establishes the exact site rate.
 const d=Math.min(m.bank,.1),perSecond=m.age>0?m.progress/m.age:1/(m.ore?14:9)
 m={...m,age:m.age+d,time:m.time+(m.gear?.settled?0:d),progress:cl((m.age+d)*perSecond,0,1)}
}
const cruise=m.rcs&&m.auto&&m.warp>1&&!m.burn
if(m.auto&&!m.gear?.lifting&&m.sub!=='contact'&&m.bank>0&&(m.warp===1||cruise)&&m.sub!=='pad'&&(m.phase==='out'||m.phase==='back')){
 // At 25x one ballistic step spans 1.25 simulation seconds. Carry the
 // local curvature through that fraction of a step, including in demo
 // playback, without changing the authoritative mission or warp.
 const d=Math.min(m.bank,cruise?Math.min(1.6,m.warp/20):.05),mz=m.z||0
 const radius=Math.hypot(m.x,m.y,mz)
 const g=cruise?-.5*Space.bodyOf(m.body).mu*d*d/(radius**3):0
 const x=m.x*(1+g)+m.vx*d,y=m.y*(1+g)+m.vy*d,z=mz*(1+g)+(m.vz||0)*d
 subFrame=d
 m={...m,x,y,z,time:m.time+d,height:Math.max(0,m.height+Math.hypot(x,y,z)-radius)}
}
const pose=m.previousPose
if(!m.gear?.lifting&&m.sub!=='contact'&&pose?.step>0&&pose.stage===m.stageIdx&&m.q&&(m.warp===1||cruise)&&['out','back'].includes(m.phase)){
 // The integrator can step more slowly than a phone display. Follow
 // the short arc between samples, including a wrap through ±pi.
 const f=m.warp===1&&pose.step>.08?1:cl((m.bank||0)/pose.step,0,1)
 m={...m,q:_poseFrom.fromArray(pose.q).slerp(_poseTo.fromArray(m.q),f).toArray(),
  gimbal:pose.yaw+(m.gimbal-pose.yaw)*f,gimbalPitch:pose.pitch+(m.gimbalPitch-pose.pitch)*f}
}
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
const port=LaunchGround.resolve(scene,m,alt)
const earth=m.body==='earth'
const transfer=Space.lunarTransfer(m),roll=transfer?.roll||0
if(earth)updateHomeQuat(m.homeId)
const day=earth?sunlight(_vHome):1
let atmoFrac=b.atm>0?cl(1-alt/b.atm,0,1):0
_bgWork.copy(_bgDark)
if(earth){
 _bgWork.lerp(blueDusk,atmoFrac).lerp(_bgEarth,atmoFrac*atmoFrac*atmoFrac*day*.97)
 sun.position.copy(solarRay).applyQuaternion(_qHome).multiplyScalar(380)
 sun.color.copy(warmSun).lerp(highSun,day)
 sun.intensity=2.42*(1-atmoFrac*(1-day))
 amb.intensity=.42+1.37*day+.8*(1-day)*smooth(2800,16700,alt)
 if(transfer){
  const f=transfer.blend
  sun.position.lerp(_autoAt.set(160,180,200).applyAxisAngle(_vRefZ,roll),f)
  sun.intensity+=(2-sun.intensity)*f;amb.intensity+=(1.45-amb.intensity)*f
 }
}else{
 sun.position.set(160,180,200);sun.color.copy(highSun);sun.intensity=2;amb.intensity=1.45
}
if(m.body==='moon'){
 // A single long lighting arc, settled well before any local detail becomes visible.
 const low=1-smooth(41000,225000,alt)
 sun.position.set(160-348*low,180-78*low,200-108*low)
 sun.intensity+=low*1.77;amb.intensity-=low*.82
}
if(m.body==='mars'){
 const dust=1-smooth(7600,46000,alt)
 sun.position.set(160-359*dust,180-81*dust,200-95*dust)
 sun.intensity+=dust*1.47;amb.intensity-=dust*.62
 _bgWork.lerp(_bgMars,atmoFrac*.72)
}
else if(!earth&&b.atm>0&&b.color)_bgWork.lerp(new T.Color(b.color),atmoFrac*.55)
renderer.setClearColor(_bgWork,1)
if(skyStars)skyStars.material.opacity=b.atm>0?cl(1-atmoFrac*(.28+.98*day),0,1):1
if(fog&&b.atm>0&&alt<6800){
fog.color.copy(_bgWork);fog.density=(m.body==='mars'?.0001:.000085)*cl(1-alt/6800,0,1);scene.fog=fog
}else scene.fog=null

let visParts=[...(m.payloadParts||[]),...m.stages.slice(m.stageIdx).flatMap(st=>st.parts||[])]
if(!visParts.length){let d=E.design(m.cfg);visParts=[...d.payloadParts,...d.stages.slice(m.stageIdx).flatMap(st=>st.parts||[])]}
let sig=visParts.map(p=>p.join(',')).join('|')+'|'+!!m.fairingOpen+'|'+(m.rcs?.revision??'old')
if(sig!==shipSig){
if(shipGroup){disposeGroupGeos(shipGroup);shipFrame.remove(shipGroup)}
shipMeta=buildRocketGroup(visParts,{fairingOpen:!!m.fairingOpen,mount:m.rcs?.mount})
shipGroup=shipMeta?.grp||new T.Group();shipFrame.add(shipGroup);shipSig=sig}
if(!shipMeta)return false
if(shipMeta&&shipGroup){
let comOff=((m.comY??shipMeta.baseCy)-shipMeta.baseCy)*CELL
shipGroup.position.set(m.physics?shipMeta.cx*CELL-m.comX:0,comOff,m.physics?shipMeta.cz*CELL-m.comZ:0)}

let burnKeys=new Set(),curSt=m.stages[m.stageIdx],nextSt=m.stages[m.stageIdx+1]
let pKey=it=>{let d=E.partById?.[it[0]];return it[0]+':'+it[1]+':'+it[2]+':'+(it.length>=4&&it[3]!=null?it[3]:-((d?.w||2)*.5))}
for(let it of (curSt?.parts||[]))burnKeys.add(pKey(it))
if(curSt?.boosters>0&&nextSt)for(let it of (nextSt.parts||[]))burnKeys.add(pKey(it))
let vac=m.body==='moon'||alt>(m.body==='mars'?9000:16000),burn=m.burn||0,nowMs=window.cineMS??performance.now()
if(shipMeta){
RocketArt.fireJets(shipMeta.jets,['out','back'].includes(m.phase)?m.rcs:null,m.time,subFrame)
for(let eg of shipMeta.engines){
const online=burnKeys.has(eg.key)
RocketArt.steer(eg,online?(m.gimbal||0):0,online?(m.gimbalPitch||0):0)
const engine=curSt?.parallel?(curSt.parts.some(p=>pKey(p)===eg.key)?m.boostBurn:m.mainBurn):burn
let active=online&&(engine??burn)>.002
for(let fl of eg.flames){
fl.fg.visible=active
if(active){
let flk=.94+.09*Math.sin(nowMs*.045)+.05*Math.cos(nowMs*.11)
let thr=cl(engine??burn,0,1)
fl.sheath.visible=!vac;fl.mid.visible=!vac;fl.vacCone.visible=vac
const jetWidth=.77+.23*Math.sqrt(thr)
fl.fg.scale.set(jetWidth,flk*(.038+1.16*Math.sqrt(thr)),jetWidth)
fl.core.scale.x=fl.core.scale.z=vac?1.29:1
for(let di=0;di<fl.diamonds.length;di++){
let d=fl.diamonds[di];d.visible=!vac
if(!vac){let pulse=1+.14*Math.sin(nowMs*.06-di*1.4);d.material.opacity=cl((.85-di*.2)*thr,0,1);d.scale.setScalar(fl.b*2.45*pulse*(.65+.45*thr))}}}}}
for(const {bit,reach} of shipMeta.drills){
 bit.visible=m.phase==='drill'
 if(bit.visible){
  bit.scale.y=reach*smooth(0,.136,m.progress)*(1-smooth(.87,1,m.progress))
  bit.rotation.y=m.age*11
 }
}
shipMeta.chuteGrp.visible=(m.chute||0)>=2
if(shipMeta.chuteGrp.visible){let cs=m.physics?Math.sqrt(m.inflation||0):m.chute>=3?1:.51;shipMeta.chuteGrp.scale.setScalar(cs)
shipMeta.chuteGrp.rotation.z=Math.sin(m.time*1.46)*.028}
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
if(shipMeta.legs.length){
 const normal=_autoAt.set(0,1,0).applyQuaternion(_qCraft.copy(_qLocal).invert())
 for(const leg of shipMeta.legs){
  const pose=m.gear?.bare?null:m.gear?.pads.find(p=>p.part===leg.pin.parent.userData.partIdx)
  const locked=m.phase==='landed'||m.phase==='drill'||m.phase==='loaded'
  const demand=m.legsOpen?1:0
  leg.unfold=m.deployment!=null?smooth(0,1,m.deployment):leg.unfold+(demand-leg.unfold)*(locked?1:Math.min(1,dt*8))
  RocketArt.poseLeg(leg,leg.unfold,pose?.stroke||0,pose?.stroke>0?normal:null)
 }
}
engLight.intensity=burn*16;engLight.position.set(0,-Math.max(1,((shipMeta?.maxY||0)-(m.comY||0))*CELL-.12),2).applyQuaternion(_qLocal)

// Keep the real curved Selene / Moon / Mars sphere continuously visible from 0 m up to deep space
ensurePlanet(m.body,m.homeId);drawSky(m)
let belowCom=shipMeta?Math.max(1,(shipMeta.maxY-(m.comY??shipMeta.baseCy))*CELL):4
// The eye rides the hull. Signed sub-datum motion is distinct from
// the non-negative altitude shown by the radar altimeter.
const supported=m.gear?.touched&&!m.gear.released
const sit=supported?m.gear.h:alt
const footClear=Space.LEG_CLEARANCE*(m.gear?.bare?0:m.physics&&m.body!=='earth'?
 (m.hasLegs?smooth(0,1,m.deployment||0):0):1)
let useDome=!b.gas&&!b.star
const rock=m.body==='moon'?LunarSurface:m.body==='mars'?LunarSurface.ochria:null
if(planetMesh){
let showSphere=rock!=null||!useDome||alt>=(earth?210:1800)
planetMesh.visible=showSphere
if(atmoMesh)atmoMesh.visible=showSphere
if(showSphere){
// While a local terrain mesh is fading, the sphere must remain *behind*
 // it. Compressing only the sphere into the far plane would put the
 // continental map in front of the streets at roughly 1.9 km altitude.
const compact=Math.min(1,55000/Math.max(1,b.r+alt))
const sc=rock?Math.min(1,(m.body==='moon'?94000:b.r+27000)/(b.r+alt)):useDome?1+(compact-1)*smooth(6400,24000,alt):compact
const rVis=Math.max(4,b.r*sc)
if(earth){
 // Preserve the angular radius across depth compression. Keep the
 // launch datum behind the hills until the local scene has faded.
 const clearance=520*(1-smooth(6000,18400,alt))
 planetMesh.position.set(0,-sc*(b.r*homeLocalR+alt+belowCom+clearance),0)
}else if(rock){
 planetMesh.position.set(0,-(b.r+sit+belowCom+footClear)*sc,0)
}else{
 const gap=useDome?cl(1-(alt-1800)/3000,0,1)*1600:0
 planetMesh.position.set(0,-rVis-alt*sc-belowCom-gap,0)
}
planetMesh.scale.setScalar(rVis)
if(planetMesh.userData?.isSelene){
let dLon=wrapPi(radAng-Math.PI*.5+surfaceSpin(m)),dLat=cl(mz/b.r,-1.4,1.4)
_ePlanet.set(-dLat,0,-dLon,'XYZ')
_qPlanetSpin.setFromEuler(_ePlanet)
planetMesh.quaternion.copy(_qPlanetSpin).multiply(_qHome)
let u=planetMesh.userData.uniforms
if(u){
u.sunDir.value.copy(solarRay);u.lightSpot.value.copy(solarRay)
u.tide.value+=dt*.75
u.fadeMap.value=1;u.landClear.value=smooth(310,6350,alt)}
}else{
if(rock){
 if(alt<3200)rock.dress(planetMesh,handheld)
  rock.align(planetMesh,m,m.body==='moon'?E.lunarBody(m.time).angle:0,_qFrameInv,true,alt,sc)
}
else planetMesh.rotation.y=radAng}
if(planetMesh.userData?.flight)planetMesh.userData.flight.value=smooth(2900,10500,alt)
if(planetMesh.userData?.clouds)planetMesh.userData.clouds.rotation.y=m.time*.000013
if(atmoMesh){atmoMesh.scale.setScalar(rVis+(b.atm||0)*sc);atmoMesh.position.copy(planetMesh.position)}}}

if(terrainBodyKind!==m.body||port&&terrainSite!==port.key)buildTerrain(m.body,port)
if(terrainGroup){
let showTer=!rock&&useDome&&alt<7400
terrainGroup.visible=showTer
if(showTer){
let hDist=wrapPi(radAng-Math.PI*.5+(m.body==='earth'?surfaceSpin(m):0))*b.r,zDist=-mz
// The local patch represents the landing region. Its origin is the
// arrival longitude, not a fixed point on the launch planet.
if(!earth){
 const site=terrainGroup.userData
 if(site.lon==null){site.lon=radAng;site.z=mz}
 hDist=wrapPi(radAng-site.lon)*b.r
 zDist=site.z-mz
 // Keep the final few metres free of rocks on a manual approach.
 const limit=1+188*smooth(0,180,alt)
 const scale=Math.min(1,limit/Math.max(.001,Math.hypot(hDist,zDist)))
 hDist*=scale;zDist*=scale
}
const dx=cl(hDist,-1200,1200),dz=cl(zDist,-1200,1200)
const offset=earth?0:terElevAt(-dx,-dz,b.kind||m.body).y+.45
terrainGroup.position.set(dx,-sit-belowCom-offset+(!earth?Space.LEG_CLEARANCE-footClear:0),dz)
let terFade=cl(1-(alt-2600)/3400,0,1)
if(terrainMesh?.material){
let mat=terrainMesh.material,needTrans=terFade<.995
if(mat.userData.slide)mat.userData.slide.value.copy(terrainGroup.position)
if(mat.transparent!==needTrans){mat.transparent=needTrans;mat.depthWrite=!needTrans;mat.needsUpdate=true}
mat.opacity=terFade}
if(padGroup){
padGroup.visible=!port&&alt<4200&&Math.hypot(hDist,zDist)<1200
if(padGroup.userData?.arms){
 const turn=smooth(.01,28,alt)*1.42
 padGroup.userData.arms.rotation.y=turn
}
if(padGroup.userData.flood){
 const {lights,bloom}=padGroup.userData.flood
 bloom.opacity=(1-day)*.84;lights.emissiveIntensity=1.7*(1-day)
}
if(padGroup.userData?.beacons?.length){
let blink=.55+.45*Math.sin(nowMs*.006)
for(let bc of padGroup.userData.beacons)bc.visible=blink>.45}}}}

// Two pooled light sources, irrespective of the number of lamps.
const power=earth&&m.phase==='out'&&(!!port||padGroup?.visible)?(1-day)*(1-smooth(30,66,alt)):0
padKey.intensity=power*1450;padRim.intensity=power*2250
if(power){
 padKey.position.set(13,6-alt-belowCom,15)
 padRim.position.set(-13,19-alt-belowCom,-11)
}
if(port)LaunchGround.show(port,m,terrainGroup,day,dt)
const nearPad=(!!port||padGroup?.visible)&&day>.1&&alt<(port?790:320)
const surfaceShadow=!earth&&useDome&&alt<85
if(nearPad||surfaceShadow){
 const r=surfaceShadow?Math.round(27+alt*.75):Math.round(108+alt*.41),light=sun.shadow
 light.mapSize.set(handheld?768:1536,handheld?768:1536)
 light.normalBias=surfaceShadow?.024:.1;light.bias=surfaceShadow?-.000026:-.00025;light.radius=2
 Object.assign(light.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:surfaceShadow?635:1100})
 light.camera.updateProjectionMatrix()
 if(surfaceShadow)sun.target.position.set(0,-alt-belowCom,0)
 else sun.target.position.copy(terrainGroup.position)
 sun.target.updateMatrixWorld()
 sun.position.add(sun.target.position)
}else{sun.target.position.set(0,0,0);sun.target.updateMatrixWorld()}
renderer.shadowMap.enabled=sun.castShadow=nearPad||surfaceShadow
if(shipGroup&&shipGroup.userData.surfaceShadow!==(surfaceShadow||nearPad)){
 shipGroup.userData.surfaceShadow=surfaceShadow||nearPad
 shipGroup.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=surfaceShadow||nearPad})
}
renderer.shadowMap.type=T.PCFShadowMap
// Pooled debris in local horizon space
for(let [idx,db] of (m.debris||[]).entries()){
let dEnt=debrisMap.get(idx)
let dbSig=db.parts.map(p=>p.join(',')).join('|')+'|'+[db.half,db.cap,db.fairingOpen,db.nozzle].join('/')
if(!dEnt||dEnt.sig!==dbSig){
if(dEnt){disposeGroupGeos(dEnt.grp);scene.remove(dEnt.grp)}
let bm=buildRocketGroup(db.parts,{debris:true,nozzle:db.nozzle,half:db.half,cap:db.cap,shoulder:db.shoulder,fairingOpen:db.fairingOpen})
dEnt={sig:dbSig,grp:bm?.grp||new T.Group()};scene.add(dEnt.grp);debrisMap.set(idx,dEnt)}
let dxW=db.x+db.vx*subFrame-m.x,dyW=db.y+db.vy*subFrame-m.y,dzW=(db.z||0)+(db.vz||0)*subFrame-mz
let px=dxW*_vE.x+dyW*_vE.y+dzW*_vE.z,py=dxW*_vU.x+dyW*_vU.y+dzW*_vU.z,pz=dxW*_vN.x+dyW*_vN.y+dzW*_vN.z
dEnt.grp.visible=true;dEnt.grp.position.set(px,py,pz)
if(db.q){
 dEnt.grp.quaternion.fromArray(db.q).premultiply(_qFrameInv)
 const turn=db.omega*(db.age+subFrame)
 if(db.rollAxis===0)dEnt.grp.rotateX(turn)
 else dEnt.grp.rotateZ(turn)
}else dEnt.grp.rotation.z=db.angle-radAng}
for(let [k,v] of debrisMap.entries()){if(k>=(m.debris?.length||0)){disposeGroupGeos(v.grp);scene.remove(v.grp);debrisMap.delete(k)}}

// Do not carry a local exhaust cloud through a time jump or to
// another sphere of influence during fast coast.
if(lastTime>=0&&Math.abs(m.time-lastTime)>3){
 for(const p of puffs){p.life=0;p.m.visible=false}
 lastDebrisCount=m.debris?.length||0
}
exhaustAcc+=dt
const gy=m.gimbal||0,gp=m.gimbalPitch||0
_vThr.set(Math.sin(gy),-Math.cos(gy)*Math.cos(gp),-Math.cos(gy)*Math.sin(gp)).applyQuaternion(_qLocal).normalize()
_vVel.set(m.vx*_vE.x+m.vy*_vE.y+mvz*_vE.z,m.vx*_vU.x+m.vy*_vU.y+mvz*_vU.z,m.vx*_vN.x+m.vy*_vN.y+mvz*_vN.z)
if(burn>.08&&alt<43&&exhaustAcc>.028&&b.atm){
let col=m.body==='mars'?0xd47652:0xf0f5fb
const strength=1-smooth(3,43,alt)
for(let j=0;j<(earth?4:2);j++){
 const a=(Math.random()+j)*Math.PI*.5,speed=(earth?13:6)+Math.random()*9
 const puff=spawnPuff(Math.sin(a)*1.3,-belowCom-alt+.38,Math.cos(a)*1.3,Math.sin(a)*speed,1.45+Math.random()*3,Math.cos(a)*speed,col,earth?3+Math.random()*2.8:1.3+Math.random()*2.3,earth?1.82:1.18,earth?3.54:3.1,strength*(earth?.68:.32))
 if(puff)puff.anchor=alt+belowCom
}
exhaustAcc=0
}else if(burn>.15&&alt>=43&&alt<18000&&!vac&&exhaustAcc>.045){
let exX=_vThr.x*(belowCom+2.2),exY=_vThr.y*(belowCom+2.2),exZ=_vThr.z*(belowCom+2.2)
spawnPuff(exX,exY,exZ,_vThr.x*32-_vVel.x*.25+(Math.random()-.5)*4,_vThr.y*32-_vVel.y*.25+(Math.random()-.5)*4,_vThr.z*32-_vVel.z*.25+(Math.random()-.5)*4,0xf5f8fc,1.4,.95,2.6,.3)
exhaustAcc=0}
if(!m.rcs&&!m.auto&&m.sub!=='pad'&&((m.turn||0)||(m.pitchIn||0)||(m.rollIn||0))&&Math.random()<.35){
spawnPuff((Math.random()-.5)*2,2.5,(Math.random()-.5)*2,(Math.random()-.5)*8,(Math.random()-.5)*4,(Math.random()-.5)*8,0xdff2ff,.45,.32,2.2,.25)}

let dc=m.debris?.length||0
if(dc>lastDebrisCount&&Math.abs(m.time-lastDebrisTime)>.2&&m.debris?.at(-1)?.age<.48){
for(let i=0;i<10;i++)spawnPuff((Math.random()-.5)*2.5,0,(Math.random()-.5)*2.5,(Math.random()-.5)*14,(Math.random()-.5)*14,(Math.random()-.5)*14,0xf0f6ff,1.5,.7,2.8,.48)
lastDebrisTime=m.time}
lastDebrisCount=dc
for(let p of puffs){
if(p.life<=0){p.m.visible=false;continue}
if(p.anchor!=null){p.m.position.y+=p.anchor-alt-belowCom;p.anchor=alt+belowCom}
p.life-=dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt
let k=1-p.life/p.max
p.m.scale.setScalar(p.s0*(1+k*p.grow));p.m.material.opacity=Math.max(0,(p.life/p.max)*p.op0)}

// Fit both end planes in the camera frustum. A vertical craft, a craft
// lying on the horizon and an open parachute occupy very different spans
// on a narrow screen. Aim at the centre of the surviving *geometry*.
// Flight dynamics continue to use the instantaneous centre of mass.
const active=['out','back'].includes(m.phase),chute=(m.chute||0)>=2
const canopy=chute?shipMeta.chuteGrp.scale.y:0
const span=(shipMeta.maxY-shipMeta.minY)*CELL
const upright=shipFrame.quaternion
const aim=_autoAxis.set(0,1,0).applyQuaternion(upright)
const flare=chute?canopy*15.93:0
const L=(span+flare)*.5
// Start widening the view *before* automatic leg deployment. At high
// playback speed all four feet can extend in eight display frames.
const anticipating=m.auto&&(m.body==='moon'||m.body==='mars')&&m.sub==='descent'&&shipMeta.legs.length?
 1-smooth(2520,4920,alt):0
const deployed=Math.max(anticipating,m.deployment==null?Number(!!m.legsOpen):smooth(0,1,m.deployment))
const folded=shipMeta.radius||1
const radius=Math.max(folded+Math.max(0,3.05-folded)*deployed,canopy*(shipMeta.multi?8.27:5.99))
const target=shipMeta.baseCy-flare*.5/CELL
const follow=focusY==null||!active||m.sub==='pad'||Math.abs(m.time-lastTime)>20
const released=m.milestones?.landerSeparation
const separation=released!=null&&m.phase==='out'?m.time-released:100
const ease=follow?1:1-Math.exp(-dt*(separation<4?.08+1.91*smooth(.24,2.6,separation):6))
focusY=follow?target:focusY+(target-focusY)*ease
const focusOffset=((m.comY??shipMeta.baseCy)-focusY)*CELL
const narrow=w/h<.84
const clean=typeof cleanFlight!=='undefined'&&cleanFlight
const controlled=active&&!m.auto&&!m.capsule
const climbing=earth&&m.phase==='out'&&alt<21000
// The manual controls disappear when AUTO is pressed. Keep one framing
// rectangle for both modes through vertical flight, including the pad.
// Otherwise the rocket moves down by half the height of the controls.
const liftoff=earth&&m.phase==='out'&&!chute?1-(transfer?.blend||0):0
const verticalHold=climbing&&!chute?smooth(.63,.976,aim.y)*(1-smooth(1550,10500,alt)):0
const topPad=narrow?Math.min(h*.17,136):Math.min(h*.095,56)
const lowPad=narrow?Math.min(h*.245,191):Math.min(h*.19,132)
const hudTop=narrow?Math.min(h*.21,154):0
const hudBottom=!active?(narrow?Math.min(190,h*.29):72):
 controlled?Math.min(h*.33,narrow?264:153):narrow?86:28
// H hides the panel immediately. Defer the extra zoom until the stack
// tilts, so the bells cannot slide down during a vertical climb.
const insets=clean?0:1
if(follow||!climbing)padInsets=insets
const bars=insets+(padInsets-insets)*(climbing?1-smooth(1450,8200,alt):0)
const top=bars*(hudTop+(topPad-hudTop)*verticalHold)
const bottom=bars*(hudBottom+(lowPad-hudBottom)*verticalHold)
if(portrait&&!canPose(m))portrait=false
if(!portrait&&cam.fov!==48){cam.fov=48;cam.updateProjectionMatrix()}
const neutral=(bottom-top)*.5
let dh=neutral
if(!freeCamera){
 let az=.34,elevation=.16,range=0
 const horizon=Math.acos(cl(b.r/Math.max(1,b.r+alt),0,1))
 if(liftoff>0){
  if(port){
   portCamera=true
   portRange=Math.max(port.half*2.71,span*1.61)
   // Move into the launch corridor only after clearing the tower.
   portView=port.view+wrapPi(port.bearing-port.view)*smooth(24,224,alt)
  }
  const turn=smooth(290,4900,alt)
  if(portCamera)az=portView+wrapPi(.34-portView)*turn
  az+=.14*smooth(8000,110000,alt)
  range=(portCamera?portRange:span*1.46)*(1-turn)
  // No cut from looking up to looking down. A single tangent angle
  // keeps the limb moving away from the vehicle as distance increases.
  // The ground observation merges with the true tangent at 1.5 km.
  const risen=Math.max(0,alt-.5)
  const initial=portCamera?.278:.16
  const low=(initial+.193)*180/(180+risen)-.193
  const radius=b.r*homeLocalR
  const tangent=Math.acos(cl(b.r/(radius+alt+belowCom+520*(1-smooth(6000,18400,alt))),0,1))
  const limit=Math.acos(cl(b.r/(radius+1624),0,1))+.193-(initial+.193)*180/1270
  const gap=limit+.012*smooth(970,3910,alt)+.023*smooth(1210,10500,alt)+(.314-limit-.035)*Math.max(0,alt-1100)/(alt+37000)
  // Smooth minimum of two increasing angular separations. Interpolating
  // the pitch angles themselves overshoots when the local hills fade.
  const local=tangent-low,overlap=Math.max(0,.025-Math.abs(gap-local))
  elevation=tangent-Math.min(gap,local)+overlap*overlap/.1
  if(transfer){
   const limb=Math.acos(cl(Space.MOON.r/transfer.range,0,1))
   elevation+=(cl(limb-.272,.216,1.24)-elevation)*transfer.blend
   az+=(.16+.2*smooth(9000,195000,transfer.range-Space.MOON.r)-az)*transfer.blend
  }
 }else if((m.body==='moon'||m.body==='mars')&&alt<15000){
  const high=smooth(1400,15000,alt)
  const wide=smooth(90,5700,alt)
  const far=.16+.2*smooth(9000,195000,alt)
  az=(.39+.19*wide)*(1-high)+far*high
  elevation=(.155+.31*smooth(4,560,alt)-.18*wide)*(1-high)+cl(horizon-.272,.216,1.24)*high
  range=span*(1.82+.26*wide)*(1-high)
 }else if(alt<4500&&(!earth||m.phase==='back')){
  const wide=smooth(90,4500,alt)
  az=.39+.26*wide
  elevation=.155+.33*smooth(4,470,alt)-.28*wide
  range=chute?0:span*(1.85+wide*.36)
 }else{
  const t=smooth(8000,110000,alt)
  az=.34+.14*t
  // Keep the orbiting craft clear of the limb. Align the leading
  // sightline with the Moon before the local coordinate change.
  elevation=cl(horizon-.142,.23,1.34)
  const lunar=(m.body==='moon'||m.body==='mars')&&m.phase==='out'
  if(transfer||lunar){
   const range=transfer?.range||b.r+alt,f=transfer?.blend??1
   const targetR=transfer?Space.MOON.r:b.r
   const limb=Math.acos(cl(targetR/range,0,1))
   elevation+=(cl(limb-.272,.216,1.24)-elevation)*f
   az+=(.16+.2*smooth(9000,195000,range-targetR)-az)*f
  }
 }
 const k=follow?1:1-Math.exp(-dt*(alt<3200?6:2.4))
 camYaw+=wrapPi(az-camYaw)*k
 // Delaying only the camera while the planet moves at 250× produces
 // an apparent closing motion when the filter finally catches up.
 const tracking=liftoff*smooth(740,1560,alt)
 camPitch+=(elevation-camPitch)*(k+(1-k)*tracking)
 const yawS=Math.sin(camYaw),yawC=Math.cos(camYaw),upS=Math.sin(camPitch),upC=Math.cos(camPitch)
 const viewAxis=_trackedAxis.copy(aim).applyAxisAngle(_vRefZ,-roll)
 const horizontal=viewAxis.x*yawC-viewAxis.z*yawS
 const forward=viewAxis.x*yawS+viewAxis.z*yawC
 const vertical=viewAxis.y*upC-forward*upS,depth=upC*forward+viewAxis.y*upS
 const tan=Math.tan(cam.fov*Math.PI/360)
 const safeW=tan*w/h*(.865+bars*((narrow?.799:.91)-.865))
 const safeH=tan*Math.max(.32,(h-top-bottom)/h)*(.82+.04*bars)
 const ahead=Math.abs(depth)
 const half=L+Math.abs(target-focusY)*CELL
 const room=(projection,view)=>half*(Math.abs(projection)/view+ahead)
   +radius*Math.sqrt(Math.max(0,1+1/(view*view)-Math.pow(Math.abs(projection)/view-ahead,2)))
 const pad=chute?1:1+.14*deployed
 const fit=Math.max(room(horizontal,safeW),room(vertical,safeH))
 let distance=Math.max(range,fit*pad,active?span*1.24:span*1.65)
 if(verticalHold>0){
  // Perspective shortens the nose-to-centre distance as the tracking
  // camera looks up. Compensate the projected tip, not just the pivot.
  // L cos(p) / (d - L sin(p)) is its height on the unit projection plane.
  const steady=cl(Math.max(portCamera?portRange:0,span*1.46,
   L*(1/safeH+.23)+radius*.67,L*.35+radius*Math.hypot(1,1/safeW)),6.25,360)
  distance+=(steady-distance)*verticalHold
  const startPitch=portCamera ? .278 : .16
  const low=(startPitch+.193)*180/(180+Math.max(0,alt-.5))-.193
  const pitch=camPitch+(low-camPitch)*smooth(750,1190,alt)
  const rise=cl((startPitch-pitch)/(startPitch+.193),0,1)
  const correction=h/(2*tan)*L*(1/steady-Math.cos(pitch)/(steady-L*Math.sin(pitch)))
  const level=bars*(lowPad-topPad)*.5+correction+(rise-.5)*.092*(h-bars*(topPad+lowPad))
  dh+=verticalHold*(level-neutral)
 }
 // Keep the gained screen height through the gravity turn. Returning
 // to a centred shot while still vertical reads as another descent.
 if(liftoff>verticalHold&&alt>1000){
  const level=.082*h+bars*((lowPad-topPad)*.5+.071*(h-topPad-lowPad)-.082*h)
  dh+=(liftoff-verticalHold)*smooth(1000,1550,alt)*(level-neutral)
 }
 camDist=cl(distance,6.25,360)
 // A stage moving towards the camera must not be cropped while the
 // camera catches up. Ease in after separation and out of close-up.
 camDistCur=follow?camDist:Math.max(fit*.94*(1-verticalHold),camDistCur+(camDist-camDistCur)*ease)
}else camDistCur+=(camDist-camDistCur)*Math.min(1,dt*10)
if(freeCamera&&cam.view?.fullWidth===w&&cam.view.fullHeight===h)dh=cam.view.offsetY
if(cam.view?.fullWidth!==w||cam.view?.fullHeight!==h||cam.view?.offsetY!==dh)cam.setViewOffset(w,h,0,dh,w,h)
lastTime=m.time
const rumble=burn*atmoFrac*.019+(m.heat||0)*.024
const sx=rumble*Math.sin(nowMs*.047),sy=rumble*Math.cos(nowMs*.061)
const at=_autoAt.copy(aim).multiplyScalar(focusOffset)
if(supported&&!freeCamera&&!portrait&&!nozzleView)at.y-=sit
cam.position.set(Math.sin(camYaw)*Math.cos(camPitch)*camDistCur+sx,Math.sin(camPitch)*camDistCur+sy,Math.cos(camYaw)*Math.cos(camPitch)*camDistCur).applyAxisAngle(_vRefZ,roll).add(at)
cam.up.set(-Math.sin(roll),Math.cos(roll),0)
if(alt<220)cam.position.y=Math.max(cam.position.y,-alt-belowCom+1.1)
cam.lookAt(at)
if(nozzleView)inspectEngines(m,belowCom,w,h,CELL,alt)
if(padView&&(m.body==='moon'||m.body==='mars')&&m.hasLegs)inspectSuspension(m,at,belowCom+footClear,sit,w,h)
if(portrait&&companion)groundPhoto(span,belowCom,radius,w,h,clean,m.progress||0)
// Increase precision on the far terrain as the launch pad recedes.
// Return to a short near plane for the VAB and close manual camera.
const nearClip=!nozzleView&&earth&&alt>95&&camDistCur>28?Math.min(9,camDistCur*.154):.25
if(Math.abs(nearClip-cam.near)>.05){cam.near=nearClip;cam.updateProjectionMatrix()}
launchSky.dome.visible=earth&&alt<21000
if(launchSky.dome.visible){
 launchSky.update(cam,day)
 const u=launchSky.dome.material.uniforms
 u.sunVec.value.applyQuaternion(_qHome)
 u.moonVec.value.copy(ephemeris.moonBody).applyQuaternion(_qHome).normalize()
 u.haze.value.lerp(_bgWork,smooth(500,13000,alt))
 u.vacuum.value=smooth(1400,21000,alt)
 u.dip.value=Math.acos(b.r/(b.r+alt))
 u.time.value=m.time
 if(scene.fog)fog.color.copy(u.haze.value)
 planetMesh?.userData?.uniforms?.skyHaze?.value.copy(u.haze.value).multiplyScalar(1-u.vacuum.value)
}
renderer.render(scene,cam);return true}

function toMapVec(sx,sy,sz,out){
return out.set((sx||0)*MAP_SCALE,(sz||0)*MAP_SCALE,-(sy||0)*MAP_SCALE)}

function makeCircleLine(radius,segs,color,opacity){
let pts=[]
for(let i=0;i<segs;i++){let a=(i/segs)*tau;pts.push(new T.Vector3(Math.cos(a)*radius,0,Math.sin(a)*radius))}
let geo=new T.BufferGeometry().setFromPoints(pts)
return new T.LineLoop(geo,new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false}))}

function initMapScene(){
if(mapScene)return
mapScene=new T.Scene()
mapCam=new T.PerspectiveCamera(44,1,.12,95000)
mapScene.add(new T.HemisphereLight(0xd8e8ff,0x2a3b58,.82))
let sunPt=new T.PointLight(0xfff6e0,2.35,0,0);sunPt.position.set(0,0,0);mapScene.add(sunPt)

let sg=new T.BufferGeometry(),pts=new Float32Array(1800*3)
let skySeed=7921
const sampleSky=()=>((skySeed=Math.imul(skySeed,1664525)+1013904223>>>0)/4294967296)
for(let i=0;i<1800;i++){
let u=sampleSky()*2-1,th=sampleSky()*tau,sr=Math.sqrt(1-u*u),R=65000
pts[i*3]=R*sr*Math.cos(th);pts[i*3+1]=R*u;pts[i*3+2]=R*sr*Math.sin(th)}
sg.setAttribute('position',new T.BufferAttribute(pts,3))
for(let layer=0;layer<3;layer++){
let positions=[],colors=[]
for(let i=0;i<2400;i++){
let theta=i*2.399963+layer,u=Math.sin(i*24.17+layer)*.09+Math.sin(i*7.3)*.045
let radius=33000+layer*11000+sampleSky()*9300
positions.push(radius*Math.cos(theta),radius*(u+.32*Math.sin(theta)),radius*Math.sin(theta))
colors.push(i%7?.55:1,.72,i%7?1:.62)}
let field=new T.BufferGeometry()
field.setAttribute('position',new T.Float32BufferAttribute(positions,3));field.setAttribute('color',new T.Float32BufferAttribute(colors,3))
mapScene.add(new T.Points(field,new T.PointsMaterial({vertexColors:true,size:1.45-layer*.21,sizeAttenuation:false,transparent:true,opacity:.26,depthWrite:false,blending:T.AdditiveBlending})))}
mapStars=new T.Points(sg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying float spectrum;
 void main(){
  spectrum=fract(float(gl_VertexID)*.754877666);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  gl_PointSize=1.34+5.7*pow(spectrum,7.);
 }`,
 fragmentShader:`varying float spectrum;
 void main(){
  float r=length(gl_PointCoord-.5);
  vec3 tint=mix(vec3(1.,.77,.53),vec3(.61,.81,1.),fract(9.*spectrum));
  gl_FragColor=vec4(tint,exp(-65.*r*r)+.243*exp(-15.*r*r));
 }`}))
mapScene.add(mapStars)

// Central Star (Солярис)
let sunR=(E.SUN?.r||2600000)*MAP_SCALE
atlasStar=solarModel(sunR);mapScene.add(atlasStar)
updateOptics=solarOptics()

// All 8 Solar System planets around Солярис in real orbital order & relative distances
mapBodies.clear()
let planets=E.PLANETS||[E.EARTH,E.MARS]
for(let p of planets){
let orbR=p.orbitR*MAP_SCALE
let orbLine=makeCircleLine(orbR,240,new T.Color(p.color||'#8aa8d4').getHex(),.28)
mapScene.add(orbLine)
let mesh
if(p.id==='earth'){
mesh=buildSeleneGlobeGroup({pinSize:1.5,pinOp:.35,reliefScale:.008,nightFloor:.34,fadeMap:0})
mapEarth=mesh
}else{
let grp=new T.Group(),tex=makePlanetTex(p.kind||'rock')
let sph=worldModel(tex)
grp.add(sph)
if(p.halo){let [hr,hg,hb]=p.halo.split(',');grp.add(makeFresnelHalo(hr,hg,hb,'.56',1.09))}
if(p.ring){grp.add(makePlanetRing(p.ring[0],p.ring[1],p.kind||'saturn',p.ringTilt??.42))}
mesh=grp}
mesh.scale.setScalar(p.r*MAP_SCALE);mapScene.add(mesh)
let soiGrp=new T.Group(),sCol=new T.Color(p.color||'#8ab4e8').getHex()
soiGrp.add(makeCircleLine(p.soi*MAP_SCALE,72,sCol,.32))
soiGrp.add(new T.Mesh(new T.SphereGeometry(p.soi*MAP_SCALE,24,16),new T.MeshBasicMaterial({color:sCol,transparent:true,opacity:.04,depthWrite:false,side:T.DoubleSide})))
mapScene.add(soiGrp)
mapBodies.set(p.id,{def:p,mesh,soi:soiGrp,orbit:orbLine})}

// Лунара orbiting Селена (3rd planet)
mapMoonOrbit=makeCircleLine(E.MOON.orbitR*MAP_SCALE,160,0x9cb8dc,.36)
mapScene.add(mapMoonOrbit)
let moonTex=makePlanetTex('moon')
mapMoon=worldModel(moonTex)
mapMoon.scale.setScalar(E.MOON.r*MAP_SCALE);mapScene.add(mapMoon)
mapMoonSoi=new T.Group()
mapMoonSoi.add(makeCircleLine(E.MOON.soi*MAP_SCALE,72,0xa8c4e8,.34))
mapMoonSoi.add(new T.Mesh(new T.SphereGeometry(E.MOON.soi*MAP_SCALE,24,16),new T.MeshBasicMaterial({color:0x88b4e8,transparent:true,opacity:.045,depthWrite:false,side:T.DoubleSide})))
mapScene.add(mapMoonSoi)

mapTrajGeo=new T.BufferGeometry()
mapTrajPos=new Float32Array(MAX_TRAJ_PTS*3)
mapTrajGeo.setAttribute('position',new T.BufferAttribute(mapTrajPos,3))
mapTrajGeo.setDrawRange(0,0)
mapTrajLine=new T.Line(mapTrajGeo,new T.LineBasicMaterial({color:0xb8e2ff,transparent:true,opacity:.92}))
mapTrajLine.frustumCulled=false;mapScene.add(mapTrajLine)

let mkDot=(col)=>new T.Mesh(new T.SphereGeometry(1,14,10),new T.MeshBasicMaterial({color:col}))
mapApDot=mkDot(0x8be4ff);mapPeDot=mkDot(0xffd97d);mapEncDot=mkDot(0xffe184)
mapTliRing=makeCircleLine(1,32,0xffde7a,.9)
mapEncSoi=makeCircleLine(1,64,0xffd273,.55)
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
ent.orbit.scale.setScalar(1);ent.orbit.position.set(0,0,0);ent.orbit.quaternion.identity()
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
if(mapMoonOrbit){toMapVec(earthP.x,earthP.y,0,_mP2);mapMoonOrbit.position.copy(_mP2);mapMoonOrbit.scale.setScalar(1);mapMoonOrbit.quaternion.identity()}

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

if(mapTrajLine?.material)mapTrajLine.material.color.setHex(bound?0x7ce8ff:0xffd67a)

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

mapTrajGeo.setDrawRange(0,ptCount)
mapTrajGeo.attributes.position.needsUpdate=true
mapTrajLine.visible=ptCount>1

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
mapCam.updateMatrixWorld();updateOptics()
renderer.render(mapScene,mapCam);drawGlass(renderer)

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
if(launchSky){disposeObjTree(launchSky.dome);launchSky=null}
if(starCloud){starCloud.material.map.dispose();disposeObjTree(starCloud);starCloud=null}
if(skyStars){disposeObjTree(skyStars);skyStars=null}
if(companion){disposeObjTree(companion);companion=null}
padKey=padRim=null
LaunchGround.release();resetCamera();homeAnchor=null;terrainSite='';camYaw=.32;camPitch=.16;camDist=camDistCur=34
if(terrainGroup){disposeGroupGeos(terrainGroup);terrainGroup=null}
if(shipGroup){disposeGroupGeos(shipGroup);shipGroup=null}
if(planetMesh){disposeObjTree(planetMesh);planetMesh=null}
if(atmoMesh){disposeObjTree(atmoMesh);atmoMesh=null}
for(let v of debrisMap.values())disposeGroupGeos(v.grp)
debrisMap.clear()
if(glassScene){disposeObjTree(glassScene);glassScene=null}
if(mapScene){disposeObjTree(mapScene);mapScene=null}
mapCam=null;mapStars=null;mapEarth=null;mapMoon=null;mapMoonSoi=null;mapMoonOrbit=null
mapBodies.clear();mapSunGlow=null
mapTrajLine=null;mapTrajGeo=null;mapTrajPos=null
mapEncSoi=null;mapEncDot=null;mapApDot=null;mapPeDot=null;mapTliRing=null;mapFocusLast='';mapSnap=true;homeCellId=null
if(sun?.shadow?.map)sun.shadow.dispose()
if(renderer){try{renderer.dispose()}catch{};renderer=null}
terrainMesh=padGroup=null;scene=null;cam=null;fog=null;shipFrame=null;shipSig='';shipMeta=null;planetBodyKind='';terrainBodyKind='';cloudGroup=null;puffs=[];lastW=lastH=lastDpr=0}

let scopeRenderer
function observe(body,unlocked){
initMapScene()
let model=(body.id==='moon'?mapMoon:mapBodies.get(body.id).mesh).clone()
let stage=new T.Scene(),eye=new T.PerspectiveCamera(32,1,.1,40)
scopeRenderer??=new T.WebGLRenderer({alpha:true,antialias:true})
let out=scopeRenderer
out.setSize(unlocked?640:112,unlocked?640:112,false)
model.position.set(0,0,0);model.scale.setScalar(1);model.visible=true
let key=new T.DirectionalLight(0xfff6de,2.6)
key.position.set(-3,1.4,1.7)
stage.add(model,key,new T.HemisphereLight(0xbad9ff,0x483444,.59))
let canvas=out.domElement,angle=0,pitch=.13,magnification=1
return {canvas,draw(ms){
model.rotation.set(pitch,angle+ms*(body.id==="moon"?.00017:.00009),0,'YXZ')
eye.position.z=(body.ring?9.2:5.4)/magnification
out.render(stage,eye)},move(x,y){if(unlocked){angle+=x*.012;pitch=cl(pitch+y*.01,-1.46,1.46)}},zoom(v){magnification=v}}}

function mapEllipse(ring,a,e,p,q,scale){
 const z=new T.Vector3().crossVectors(q,p).normalize()
 ring.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(p,q.clone().negate(),z))
 ring.position.copy(p).multiplyScalar(-e*a*scale*MAP_SCALE)
 ring.scale.set(scale,scale,scale*Math.sqrt(1-e*e))
}
function overview(output,time,distance,yaw,pitch,ratio,fade=1,local,lunarTime=time,frameQ,sky){
initMapScene()
let earth=E.planetPos('earth',time),moon=E.lunarBody(lunarTime)
if(sky){earth.x=sky.earthAU.x*E.EARTH.orbitR;earth.y=-sky.earthAU.z*E.EARTH.orbitR}
let focus=toMapVec(earth.x,earth.y,0,new T.Vector3()).multiplyScalar(1-T.MathUtils.smoothstep(distance,420,2220))
for(let [id,ent] of mapBodies){
// At whole-system scale, expand the inner rings so their disks remain legible.
// Ease the log spacing without expanding inner orbits faster than the pullback.
const u=cl(Math.log(distance/2220)/Math.log(48000/2220),0,1),edge=.10
const blend=(u<edge?u*u/(2*edge):u>1-edge?1-edge-(1-u)**2/(2*edge):u-edge/2)/(1-edge)
const spread=Math.pow(30.05/ent.def.au,.62*blend)
ent.orbit.scale.setScalar(spread)
// Display distances are compressed, but the phases use one ephemeris.
if(id==='earth'&&sky)mapEllipse(ent.orbit,ent.def.orbitR,sky.earthE,sky.peri,sky.north,spread)
let p=id==='earth'?earth:E.planetPos(id,sky?sky.meanTime:time)
toMapVec(p.x,p.y,0,ent.mesh.position).multiplyScalar(spread);ent.soi.visible=false
ent.mesh.rotation.set(0,id==='earth'?time*tau/86400:time*tau/50000,0)
ent.orbit.visible=true}
toMapVec(moon.x,moon.y,0,mapMoon.position).add(mapEarth.position)
mapMoon.rotation.y=moon.angle;mapMoonOrbit.position.copy(mapEarth.position);mapMoonOrbit.visible=distance<500;mapMoonSoi.visible=false
if(sky){
 mapMoon.position.copy(sky.satellite).multiplyScalar(E.MOON.orbitR*MAP_SCALE).add(mapEarth.position)
 mapEllipse(mapMoonOrbit,E.MOON.orbitR,sky.moonE,sky.lunarPeri,sky.pole,1)
 mapMoonOrbit.position.add(mapEarth.position)
}
for(let m of [mapTrajLine,mapEncSoi,mapEncDot,mapApDot,mapPeDot,mapTliRing])if(m)m.visible=false
pitch=cl(pitch,.08,1.32)
mapCam.aspect=ratio;mapCam.near=Math.max(.1,distance*.001);mapCam.far=140000;mapCam.updateProjectionMatrix()
mapCam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance).add(focus)
mapCam.up.set(0,1,0);mapCam.lookAt(focus)
if(frameQ){mapCam.quaternion.copy(frameQ);mapCam.position.set(0,0,distance).applyQuaternion(frameQ).add(focus)}
mapCam.updateMatrixWorld()
// The main view supplies its own live planet and moon in a second pass.
let restore=[]
function temporarily(obj,key,value){restore.push([obj,key,obj[key]]);obj[key]=value}
temporarily(mapEarth,'visible',false)
temporarily(mapMoon,'visible',false)
for(let obj of mapScene.children)if(obj===mapMoonOrbit||obj.isLineLoop){
let mat=obj.material
temporarily(mat,'opacity',mat.opacity*fade*(obj===mapMoonOrbit?cl((500-distance)/200,0,1):1))}
// The overview keeps disks readable without changing mission sizes or orbits.
const scaled=[],sizes=new Map(),focalPx=innerHeight*mapCam.projectionMatrix.elements[5]*.5
// A fixed screen-space floor, never a growing multiplier at the end of the zoom.
const viewport=cl(Math.min(innerWidth/650,innerHeight/800),.58,1)
function readable(body,mesh,pixels){
 const base=body.r*MAP_SCALE
 const z=-mesh.position.clone().applyMatrix4(mapCam.matrixWorldInverse).z
 const floor=pixels*viewport*Math.max(0,z)/focalPx
 const size=(base**4+floor**4)**.25
 sizes.set(body.id,size)
 if(size<=base||mesh===mapEarth)return
 const original=mesh.scale.clone()
 mesh.scale.multiplyScalar(size/base)
 scaled.push([mesh,original])
}
for(const {def,mesh} of mapBodies.values())readable(def,mesh,def.gas?10:6)
readable(E.SUN,atlasStar,18)
try{
 updateOptics(local)
 mapSunGlow.scale.multiplyScalar(sizes.get('sun')/(E.SUN.r*MAP_SCALE))
 output.render(mapScene,mapCam)
}finally{for(const [mesh,scale] of scaled)mesh.scale.copy(scale);for(let [obj,key,v] of restore)obj[key]=v}
return [...mapBodies.values()].map(e=>[e.def,e.mesh]).concat([[E.MOON,mapMoon],[E.SUN,new T.Object3D()]]).map(([b,m])=>{
let p=m.position.clone().project(mapCam)
return {b,x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2,r:(sizes.get(b.id)||b.r*MAP_SCALE)*innerHeight*mapCam.projectionMatrix.elements[5]/(-2*m.position.clone().applyMatrix4(mapCam.matrixWorldInverse).z),depth:p.z}})}
return {resetCamera,frameHome,canPose,gearView,engineView,warmSkins,observe,solarModel,drawGlass,resetOrbit,overview,init,render,renderMap,orbit,zoomBy,mapOrbit,mapZoomBy,setMapFocus,buildRocketGroup,dispose}
})()
