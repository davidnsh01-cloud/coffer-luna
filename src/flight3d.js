const FlightAudio=(()=>{
let ctx=null,master=null,engGain=null,engFilter=null,subGain=null,windGain=null,muted=false,inited=false
const cl=(v,a,b)=>Math.max(a,Math.min(b,v))
function init(){
if(inited||typeof window==='undefined')return
let AC=window.AudioContext||window.webkitAudioContext
if(!AC)return
try{
ctx=new AC()
master=ctx.createGain();master.gain.value=muted?0:.85;master.connect(ctx.destination)
let sr=ctx.sampleRate,len=sr*2,buf=ctx.createBuffer(1,len,sr),data=buf.getChannelData(0),last=0
for(let i=0;i<len;i++){let w=Math.random()*2-1;last=(last+.08*w)/1.08;data[i]=last*3.4}
let src=ctx.createBufferSource();src.buffer=buf;src.loop=true
engFilter=ctx.createBiquadFilter();engFilter.type='lowpass';engFilter.frequency.value=400
engGain=ctx.createGain();engGain.gain.value=0
src.connect(engFilter);engFilter.connect(engGain);engGain.connect(master);src.start()
let sub=ctx.createOscillator();sub.type='triangle';sub.frequency.value=54
subGain=ctx.createGain();subGain.gain.value=0
sub.connect(subGain);subGain.connect(master);sub.start()
let wBuf=ctx.createBuffer(1,sr,sr),wd=wBuf.getChannelData(0)
for(let i=0;i<sr;i++)wd[i]=Math.random()*2-1
let wSrc=ctx.createBufferSource();wSrc.buffer=wBuf;wSrc.loop=true
let wf=ctx.createBiquadFilter();wf.type='bandpass';wf.frequency.value=540;wf.Q.value=1.4
windGain=ctx.createGain();windGain.gain.value=0
wSrc.connect(wf);wf.connect(windGain);windGain.connect(master);wSrc.start()
inited=true}catch{}}
function unlock(){init();if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{})}
function update(m,alt,spd,b){
if(!ctx||!inited)return
let t=ctx.currentTime
if(muted||!m||!['out','back'].includes(m.phase)){
engGain.gain.setTargetAtTime(0,t,.04);subGain.gain.setTargetAtTime(0,t,.04);windGain.gain.setTargetAtTime(0,t,.04);return}
let atmo=(b?.atm||0)>0?cl(1-alt/b.atm,0,1):0,burn=cl(m.burn||0,0,1)
engFilter.frequency.setTargetAtTime(160+atmo*1500+burn*320,t,.05)
engGain.gain.setTargetAtTime(burn*(.12+.14*atmo),t,.04)
subGain.gain.setTargetAtTime(burn*.14,t,.04)
windGain.gain.setTargetAtTime(atmo*Math.min(1,(spd*spd)/90000)*.11,t,.05)}
function playStage(){
unlock();if(!ctx||muted)return
try{
let t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain()
o.type='sine';o.frequency.setValueAtTime(135,t);o.frequency.exponentialRampToValueAtTime(34,t+.18)
g.gain.setValueAtTime(.32,t);g.gain.exponentialRampToValueAtTime(.001,t+.2)
o.connect(g);g.connect(master);o.start(t);o.stop(t+.21)}catch{}}
function playChute(){
unlock();if(!ctx||muted)return
try{
let t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain()
o.type='triangle';o.frequency.setValueAtTime(280,t);o.frequency.exponentialRampToValueAtTime(85,t+.25)
g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.26)
o.connect(g);g.connect(master);o.start(t);o.stop(t+.27)}catch{}}
function playToggle(on=true){
unlock();if(!ctx||muted)return
try{
let t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain()
o.type='sine';o.frequency.setValueAtTime(on?720:460,t)
g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.055)
o.connect(g);g.connect(master);o.start(t);o.stop(t+.06)}catch{}}
function stop(){if(!ctx||!inited)return;let t=ctx.currentTime;engGain.gain.setTargetAtTime(0,t,.02);subGain.gain.setTargetAtTime(0,t,.02);windGain.gain.setTargetAtTime(0,t,.02)}
function toggleMute(){muted=!muted;if(master&&ctx)master.gain.setTargetAtTime(muted?0:.85,ctx.currentTime,.03);return muted}
return {unlock,update,playStage,playChute,playToggle,toggleMute,isMuted:()=>muted,stop}
})()

const Flight3D=(()=>{
const T=THREE,tau=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v))
let renderer=null,scene=null,cam=null,sun=null,amb=null,engLight=null
let skyStars=null,planetMesh=null,atmoMesh=null,planetBodyKind=''
let terrainGroup=null,terrainMesh=null,padGroup=null,terrainBodyKind=''
let shipFrame=null,shipGroup=null,shipSig='',shipMeta=null
let debrisMap=new Map(),puffs=[],lastDebrisCount=0,lastDebrisTime=-1
let camYaw=.28,camPitch=.14,camDist=40,planetTextures={}

function getMats(){
if(getMats.c)return getMats.c
return getMats.c={
metal:new T.MeshStandardMaterial({color:0xdbe3ec,metalness:.55,roughness:.36}),
metalDark:new T.MeshStandardMaterial({color:0x4b535e,metalness:.6,roughness:.45}),
shroud:new T.MeshStandardMaterial({color:0xaeb8c4,metalness:.58,roughness:.38}),
pod:new T.MeshStandardMaterial({color:0x59606b,metalness:.45,roughness:.42}),
nozzle:new T.MeshStandardMaterial({color:0x2e343d,metalness:.75,roughness:.32}),
amber:new T.MeshStandardMaterial({color:0xf7b948,metalness:.4,roughness:.4}),
glass:new T.MeshStandardMaterial({color:0x55ccf2,emissive:0x174860,roughness:.15,metalness:.3}),
drillOn:new T.MeshStandardMaterial({color:0x53d4ab,roughness:.45}),
drillOff:new T.MeshStandardMaterial({color:0xe59c3c,roughness:.45}),
flameOut:new T.MeshBasicMaterial({color:0xff8f34,transparent:true,opacity:.86,depthWrite:false}),
flameIn:new T.MeshBasicMaterial({color:0xfff6cf,transparent:true,opacity:.94,depthWrite:false}),
plasma:new T.MeshBasicMaterial({color:0xff6e2e,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}),
chuteRed:new T.MeshStandardMaterial({color:0xeb5e3d,roughness:.75,side:T.DoubleSide}),
chuteWhite:new T.MeshStandardMaterial({color:0xf4f7fb,roughness:.75,side:T.DoubleSide}),
cord:new T.LineBasicMaterial({color:0xdbe5f0,transparent:true,opacity:.85})}}

function makePlanetTex(kind){
if(planetTextures[kind])return planetTextures[kind]
if(typeof document==='undefined')return null
let c=document.createElement('canvas');c.width=512;c.height=256
let g=c.getContext('2d')
let hVal=(x,y,s)=>{let n=Math.sin(x*12.9898+y*78.233+s)*43758.5453;return n-Math.floor(n)}
if(kind==='earth'){
g.fillStyle='#1d5fa3';g.fillRect(0,0,512,256)
for(let i=0;i<90;i++){
let cx=hVal(i,1,3)*512,cy=36+hVal(i,2,7)*184,rx=18+hVal(i,3,11)*46,ry=12+hVal(i,4,13)*26
g.fillStyle=i%3?'#3b7f48':i%2?'#4f9354':'#948b58'
g.beginPath();g.ellipse(cx,cy,rx,ry,hVal(i,5,9)*3,0,tau);g.fill()}
g.fillStyle='#eef6ff';g.fillRect(0,0,512,18);g.fillRect(0,238,512,18)
g.fillStyle='rgba(255,255,255,.32)'
for(let i=0;i<55;i++){g.beginPath();g.ellipse(hVal(i,8,1)*512,hVal(i,9,2)*256,22+hVal(i,6,4)*38,5+hVal(i,7,5)*9,0,0,tau);g.fill()}
}else if(kind==='mars'){
g.fillStyle='#b65633';g.fillRect(0,0,512,256)
for(let i=0;i<110;i++){
let cx=hVal(i,1,5)*512,cy=24+hVal(i,2,6)*208,r=8+hVal(i,3,8)*32
g.fillStyle=i%3?'#8f3e24':i%2?'#cf6c44':'#692d1b'
g.beginPath();g.arc(cx,cy,r,0,tau);g.fill()}
for(let i=0;i<45;i++){
let cx=hVal(i,4,2)*512,cy=24+hVal(i,5,4)*208,r=3+hVal(i,6,7)*12
g.strokeStyle='rgba(240,150,110,.35)';g.lineWidth=1.5;g.beginPath();g.arc(cx,cy,r,0,tau);g.stroke()}
g.fillStyle='#f4ebe6';g.fillRect(0,0,512,12);g.fillRect(0,244,512,12)
}else{
g.fillStyle='#787e88';g.fillRect(0,0,512,256)
for(let i=0;i<50;i++){g.fillStyle='#5c626d';g.beginPath();g.arc(hVal(i,1,9)*512,hVal(i,2,8)*256,14+hVal(i,3,7)*34,0,tau);g.fill()}
for(let i=0;i<130;i++){
let cx=hVal(i,4,6)*512,cy=hVal(i,5,3)*256,r=2+hVal(i,6,2)*12
g.fillStyle='rgba(42,46,54,.45)';g.beginPath();g.arc(cx,cy,r,0,tau);g.fill()
g.strokeStyle='rgba(220,228,238,.28)';g.lineWidth=1.2;g.stroke()}}
let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
return planetTextures[kind]=tex}

function buildRocketGroup(parts,opts={}){
let P=E.partById||{},CELL=E.CELL_M||.85,M=getMats()
let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9,chutePt=null
for(let it of parts){let d=P[it[0]];if(!d)continue;minX=Math.min(minX,it[1]);maxX=Math.max(maxX,it[1]+d.w);minY=Math.min(minY,it[2]);maxY=Math.max(maxY,it[2]+d.h);if(it[0]==='chute')chutePt=it}
if(!isFinite(minX))return null
let cx=(minX+maxX)*.5,cy=opts.pivotY!=null?opts.pivotY:(minY+maxY)*.5
let grp=new T.Group(),engines=[],legs=[]
let to3d=(gx,gy,w,h)=>[(gx+w*.5-cx)*CELL,-(gy+h*.5-cy)*CELL]

for(let item of parts){
let [id,gx,gy]=item,def=P[id];if(!def)continue
let w=def.w*CELL,h=def.h*CELL,r=w*.5,[px,py]=to3d(gx,gy,def.w,def.h)
if(id==='pod'){
let body=new T.Mesh(new T.CylinderGeometry(r*.38,r*.98,h*.84,20),M.pod);body.position.set(px,py+h*.08,0);grp.add(body)
let cap=new T.Mesh(new T.CylinderGeometry(r*.24,r*.38,h*.1,16),M.metal);cap.position.set(px,py+h*.48,0);grp.add(cap)
let hs=new T.Mesh(new T.CylinderGeometry(r,r*.96,h*.16,20),M.nozzle);hs.position.set(px,py-h*.42,0);grp.add(hs)
let win=new T.Mesh(new T.BoxGeometry(w*.28,h*.22,r*.2),M.glass);win.position.set(px,py+h*.1,r*.66);grp.add(win)
}else if(id==='chute'){
let body=new T.Mesh(new T.CylinderGeometry(r*.36,r*.84,h*.8,16),M.metal);body.position.set(px,py+h*.1,0);grp.add(body)
let rim=new T.Mesh(new T.CylinderGeometry(r*.86,r*.86,h*.2,16),M.nozzle);rim.position.set(px,py-h*.4,0);grp.add(rim)
}else if(id==='cone'){
let cone=new T.Mesh(new T.ConeGeometry(r*.98,h,20),M.metal);cone.position.set(px,py,0);grp.add(cone)
let rim=new T.Mesh(new T.CylinderGeometry(r*1.01,r*1.01,h*.14,20),M.metalDark);rim.position.set(px,py-h*.43,0);grp.add(rim)
}else if(def.cat==='tanks'){
let tank=new T.Mesh(new T.CylinderGeometry(r*.98,r*.98,h,22),M.metal);tank.position.set(px,py,0);grp.add(tank)
for(let off of [-h*.48,h*.48]){let ring=new T.Mesh(new T.CylinderGeometry(r*1.01,r*1.01,Math.max(.08,CELL*.12),22),M.metalDark);ring.position.set(px,py+off,0);grp.add(ring)}
if(id==='t_hd'||id==='t_xl'){let band=new T.Mesh(new T.CylinderGeometry(r*1.01,r*1.01,h*.1,22),M.nozzle);band.position.set(px,py+h*.36,0);grp.add(band)}
}else if(id==='sep_2'||id==='sep_4'){
let ring=new T.Mesh(new T.CylinderGeometry(r*1.02,r*1.02,h,22),M.shroud);ring.position.set(px,py,0);grp.add(ring)
let band=new T.Mesh(new T.CylinderGeometry(r*1.04,r*1.04,h*.22,22),M.nozzle);band.position.set(px,py,0);grp.add(band)
}else if(id==='sep_r'){
let clampM=new T.Mesh(new T.BoxGeometry(w*1.12,h*.2,CELL*.42),M.nozzle);clampM.position.set(px,py+h*.28,0);grp.add(clampM)
let clampB=clampM.clone();clampB.position.set(px,py-h*.28,0);grp.add(clampB)
let bar=new T.Mesh(new T.BoxGeometry(w*.72,h*.28,CELL*.36),M.amber);bar.position.set(px,py,0);grp.add(bar)
}else if(id==='legs'){
let left=(gx+def.w*.5-cx)<0,hinge=new T.Group(),hx=px+(left?w*.22:-w*.22),hy=py-h*.42
hinge.position.set(hx,hy,0)
let legBox=new T.Mesh(new T.BoxGeometry(w*.34,h*.88,w*.34),M.metalDark);legBox.position.set(px,py,0);grp.add(legBox)
let strut=new T.Mesh(new T.CylinderGeometry(CELL*.08,CELL*.06,h*1.12,8),M.metal);strut.position.set(0,h*.48,0);hinge.add(strut)
let foot=new T.Mesh(new T.BoxGeometry(CELL*.42,CELL*.1,CELL*.42),M.nozzle);foot.position.set(0,h*1.05,0);hinge.add(foot)
grp.add(hinge);legs.push({pivot:hinge,left,h})
}else if(id==='drill_s'||id==='drill_l'){
let boxM=new T.Mesh(new T.CylinderGeometry(r*.92,r*.92,h*.74,16),M.metalDark);boxM.position.set(px,py+h*.12,0);grp.add(boxM)
let stripe=new T.Mesh(new T.CylinderGeometry(r*.95,r*.95,h*.2,16),id==='drill_l'?M.drillOff:M.drillOn);stripe.position.set(px,py+h*.22,0);grp.add(stripe)
let aug=new T.Mesh(new T.ConeGeometry(CELL*.28,h*.45,10),M.metal);aug.rotation.x=Math.PI;aug.position.set(px,py-h*.45,0);grp.add(aug)
}else if(def.cat==='engines'){
let topY=py+h*.35,pivot=new T.Group();pivot.position.set(px,topY,0)
let collar=new T.Mesh(new T.CylinderGeometry(r*.72,r*.78,h*.22,16),M.metalDark);collar.position.set(0,-h*.1,0);pivot.add(collar)
let makeBell=(bx,bw)=>{
let bGeo=new T.CylinderGeometry(bw*.26,bw*.48,h*.78,16,1,false)
let bell=new T.Mesh(bGeo,M.nozzle);bell.position.set(bx,-h*.54,0);pivot.add(bell)
let fg=new T.Group(),flOut=new T.Mesh(new T.ConeGeometry(bw*.46,h*2.6,12),M.flameOut),flIn=new T.Mesh(new T.ConeGeometry(bw*.22,h*1.5,10),M.flameIn)
flOut.rotation.x=Math.PI;flOut.position.set(0,-h*1.3,0);flIn.rotation.x=Math.PI;flIn.position.set(0,-h*.75,0)
fg.add(flOut,flIn);fg.position.set(bx,-h*.92,0);fg.visible=false;pivot.add(fg);return fg}
let flames=id==='e_heavy'?[makeBell(-w*.22,w*.44),makeBell(w*.22,w*.44)]:[makeBell(0,w*(id==='e_tiny'?.56:.76))]
grp.add(pivot);engines.push({pivot,flames,key:id+':'+gx+':'+gy})}}

for(let sep of parts){
if(sep[0]!=='sep_2'&&sep[0]!=='sep_4')continue
let sDef=P[sep[0]],sx1=sep[1],sx2=sx1+sDef.w,sy1=sep[2],eng=null
for(let p of parts){let ed=P[p[0]];if(ed?.cat==='engines'&&p[2]+ed.h===sy1&&Math.min(p[1]+ed.w,sx2)>Math.max(p[1],sx1)){eng=p;break}}
if(!eng)continue
let shH=(sy1-eng[2])*CELL,[px,py]=to3d(sx1,eng[2],sDef.w,sy1-eng[2])
let sleeve=new T.Mesh(new T.CylinderGeometry(sDef.w*CELL*.5*1.015,sDef.w*CELL*.5*1.015,shH,22),M.shroud)
sleeve.position.set(px,py,0);grp.add(sleeve)}

let chuteGrp=new T.Group(),chY=-(chutePt?chutePt[2]:minY-cy)*CELL+CELL*.2
chuteGrp.position.set(0,chY,0);chuteGrp.visible=false
let dome=new T.Mesh(new T.SphereGeometry(3.2,16,10,0,tau,0,Math.PI*.52),M.chuteRed)
dome.position.y=7;chuteGrp.add(dome)
let band=new T.Mesh(new T.SphereGeometry(3.22,16,8,0,tau,0,Math.PI*.24),M.chuteWhite);band.position.y=7;chuteGrp.add(band)
for(let [lx,lz] of [[-2.5,0],[2.5,0],[0,-2.5],[0,2.5]]){
let lg=new T.BufferGeometry().setFromPoints([new T.Vector3(0,0,0),new T.Vector3(lx,7,lz)])
chuteGrp.add(new T.Line(lg,M.cord))}
grp.add(chuteGrp)

let plasmaCone=new T.Mesh(new T.ConeGeometry((maxX-minX)*CELL*.95,(maxY-minY)*CELL*.7,18,1,true),M.plasma)
plasmaCone.rotation.x=Math.PI;plasmaCone.position.set(0,-(maxY-cy)*CELL+.8,0);grp.add(plasmaCone)
return {grp,engines,legs,chuteGrp,plasmaCone,cx,cy,minY,maxY}}

function buildTerrain(kind){
if(!terrainGroup){terrainGroup=new T.Group();scene.add(terrainGroup)}
while(terrainGroup.children.length)terrainGroup.remove(terrainGroup.children[0])
let col=kind==='mars'?0x9c492c:kind==='moon'?0x737882:0x3b7843
let geo=new T.PlaneGeometry(2400,2400,44,44);geo.rotateX(-Math.PI/2)
let pos=geo.attributes.position
for(let i=0;i<pos.count;i++){
let x=pos.getX(i),z=pos.getZ(i),d=Math.hypot(x,z)
let h=Math.sin(x*.018)*Math.cos(z*.018)*(kind==='mars'?16:kind==='moon'?14:11)+Math.sin(x*.05+z*.04)*(kind==='earth'?2.5:4)
if(kind==='earth'&&d<65)h*=cl((d-24)/41,0,1)
pos.setY(i,h)}
geo.computeVertexNormals()
terrainMesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,roughness:.92,metalness:.02}))
terrainGroup.add(terrainMesh)
if(kind==='earth'){
padGroup=new T.Group()
let pad=new T.Mesh(new T.BoxGeometry(24,1.6,24),new T.MeshStandardMaterial({color:0x666d78,roughness:.85}))
pad.position.y=-.6;padGroup.add(pad)
let tower=new T.Mesh(new T.BoxGeometry(3.2,26,3.2),new T.MeshStandardMaterial({color:0xb84638,roughness:.6,metalness:.4}))
tower.position.set(-10,12,0);padGroup.add(tower)
let arm=new T.Mesh(new T.BoxGeometry(8,.7,1),new T.MeshStandardMaterial({color:0xcad2dc}))
arm.position.set(-5.5,16,0);padGroup.add(arm)
terrainGroup.add(padGroup)}
terrainBodyKind=kind}

function init(canvas){
if(!canvas||renderer)return
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}catch{return}
scene=new T.Scene();cam=new T.PerspectiveCamera(48,1,.25,260000)
sun=new T.DirectionalLight(0xfff6e8,2.2);sun.position.set(160,120,220);scene.add(sun)
amb=new T.HemisphereLight(0xaad6ff,0x2a3648,1.15);scene.add(amb)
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
let pGeo=new T.IcosahedronGeometry(1,0)
for(let i=0;i<90;i++){
let pm=new T.MeshBasicMaterial({color:0xe8eef5,transparent:true,opacity:0,depthWrite:false})
let m=new T.Mesh(pGeo,pm);m.visible=false;scene.add(m);puffs.push({m,vx:0,vy:0,vz:0,life:0,max:1,s0:1})}}

function ensurePlanet(kind){
if(planetMesh&&planetBodyKind===kind)return
if(planetMesh){scene.remove(planetMesh);planetMesh=null}
if(atmoMesh){scene.remove(atmoMesh);atmoMesh=null}
let tex=makePlanetTex(kind)
let pMat=new T.MeshStandardMaterial({map:tex,color:tex?0xffffff:(kind==='mars'?0xc75c38:kind==='moon'?0x888f9a:0x4a90d9),roughness:.88,metalness:.05})
planetMesh=new T.Mesh(new T.SphereGeometry(1,48,32),pMat);scene.add(planetMesh)
if(kind==='earth'||kind==='mars'){
let aCol=kind==='mars'?0xf09260:0x74bfff
atmoMesh=new T.Mesh(new T.SphereGeometry(1,40,28),new T.MeshBasicMaterial({color:aCol,transparent:true,opacity:kind==='mars'?.14:.22,side:T.BackSide,depthWrite:false}))
scene.add(atmoMesh)}
planetBodyKind=kind}

function spawnPuff(x,y,z,vx,vy,vz,col,s0,life){
let p=puffs.find(v=>v.life<=0);if(!p)return
p.life=p.max=life;p.s0=s0;p.vx=vx;p.vy=vy;p.vz=vz
p.m.position.set(x,y,z);p.m.material.color.setHex(col);p.m.visible=true;p.m.scale.setScalar(s0)}

function orbit(dx,dy){camYaw+=dx*.008;camPitch=cl(camPitch+dy*.007,-1.1,1.2)}
function zoomBy(f){camDist=cl(camDist/f,12,260)}

function render(m,canvas,dt=.033){
if(!renderer&&canvas)init(canvas)
if(!renderer||!canvas)return false
let rect=canvas.getBoundingClientRect(),w=Math.max(240,Math.round(rect.width)),h=Math.max(200,Math.round(rect.height))
let dpr=Math.min(typeof devicePixelRatio!=='undefined'?devicePixelRatio:1,2)
renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)
cam.aspect=w/h;cam.updateProjectionMatrix()

let b=E.bodyOf?E.bodyOf(m.body):(m.body==='moon'?E.MOON:E.EARTH),CELL=E.CELL_M||.85
let alt=Math.max(0,m.height||0),radAng=Math.atan2(m.y,m.x)
let atmoFrac=b.atm>0?cl(1-alt/b.atm,0,1):0
let bgHex=m.body==='earth'?new T.Color(0x04070d).lerp(new T.Color(0x5ea2e8),atmoFrac*.92):m.body==='mars'?new T.Color(0x04070d).lerp(new T.Color(0x8c4a32),atmoFrac*.72):new T.Color(0x04070d)
renderer.setClearColor(bgHex,1)
if(skyStars)skyStars.material.opacity=b.atm>0?cl(1-atmoFrac*1.2,.05,1):1

let visParts=[...(m.payloadParts||[]),...m.stages.slice(m.stageIdx).flatMap(st=>st.parts||[])]
if(!visParts.length){let d=E.design(m.cfg);visParts=[...d.payloadParts,...d.stages.slice(m.stageIdx).flatMap(st=>st.parts||[])]}
let sig=visParts.map(p=>p.join(',')).join('|')+'|'+(m.comY||0).toFixed(2)
if(sig!==shipSig){
if(shipGroup)shipFrame.remove(shipGroup)
shipMeta=buildRocketGroup(visParts,{pivotY:m.comY})
shipGroup=shipMeta?.grp||new T.Group();shipFrame.add(shipGroup);shipSig=sig}

let burnKeys=new Set(),curSt=m.stages[m.stageIdx],nextSt=m.stages[m.stageIdx+1]
for(let it of (curSt?.parts||[]))burnKeys.add(it[0]+':'+it[1]+':'+it[2])
if(curSt?.boosters>0&&nextSt)for(let it of (nextSt.parts||[]))burnKeys.add(it[0]+':'+it[1]+':'+it[2])
let vac=m.body==='moon'||alt>18000,burn=m.burn||0
if(shipMeta){
for(let eg of shipMeta.engines){
eg.pivot.rotation.z=m.gimbal||0
let active=burn>.01&&burnKeys.has(eg.key)
for(let fl of eg.flames){
fl.visible=active
if(active){let flk=.9+.18*Math.sin(performance.now()*.06),lat=vac?1.35:1;fl.scale.set(lat*(.75+.4*burn),flk*(.65+.6*burn),lat*(.75+.4*burn))}}}
for(let lg of shipMeta.legs){
let targ=m.legsOpen?(lg.left?1.08:-1.08):0
lg.pivot.rotation.z+=(targ-lg.pivot.rotation.z)*Math.min(1,dt*8)}
shipMeta.chuteGrp.visible=(m.chute||0)>=2
if(shipMeta.chuteGrp.visible){let cs=m.chute>=3?1.25:.6;shipMeta.chuteGrp.scale.setScalar(cs)}
shipMeta.plasmaCone.material.opacity=cl((m.heat||0)*.72,0,.72)}

shipFrame.rotation.z=m.angle-radAng
engLight.intensity=burn*3.2;engLight.position.set(0,-4,3)

ensurePlanet(m.body)
let maxD=55000,sc=Math.min(1,maxD/Math.max(1,b.r+alt))
let rVis=Math.max(4,b.r*sc),dVis=(b.r+alt)*sc
let belowCom=shipMeta?Math.max(1,(shipMeta.maxY-shipMeta.cy)*CELL):4
if(planetMesh){planetMesh.scale.setScalar(rVis);planetMesh.position.set(0,-dVis-belowCom*sc,0);planetMesh.rotation.y=radAng}
if(atmoMesh){atmoMesh.scale.setScalar(rVis+(b.atm||0)*sc);atmoMesh.position.copy(planetMesh.position)}

if(terrainBodyKind!==m.body)buildTerrain(m.body)
if(terrainGroup){
terrainGroup.visible=alt<8000
if(terrainGroup.visible){terrainGroup.position.set(0,-alt-belowCom,0)}}

for(let [idx,db] of (m.debris||[]).entries()){
let dEnt=debrisMap.get(idx)
let dbSig=db.parts.map(p=>p.join(',')).join('|')
if(!dEnt||dEnt.sig!==dbSig){
if(dEnt)scene.remove(dEnt.grp)
let bm=buildRocketGroup(db.parts,{})
dEnt={sig:dbSig,grp:bm?.grp||new T.Group()};scene.add(dEnt.grp);debrisMap.set(idx,dEnt)}
let ux=Math.cos(radAng),uy=Math.sin(radAng),tx=-uy,ty=ux
let dxW=db.x-m.x,dyW=db.y-m.y,rightM=dxW*tx+dyW*ty,upM=dxW*ux+dyW*uy
dEnt.grp.visible=true;dEnt.grp.position.set(-rightM,upM,0);dEnt.grp.rotation.z=db.angle-radAng}
for(let [k,v] of debrisMap.entries()){if(k>=(m.debris?.length||0)){scene.remove(v.grp);debrisMap.delete(k)}}

if(burn>.08&&alt<140){
let col=m.body==='mars'?0xd47652:m.body==='moon'?0x989fa8:0xe8eef5
for(let i=0;i<2;i++)spawnPuff((Math.random()-.5)*4,-belowCom+1,(Math.random()-.5)*4,(Math.random()-.5)*18,2+Math.random()*6,(Math.random()-.5)*18,col,2.2+Math.random()*2.5,.85)}
let dc=m.debris?.length||0
if(dc>lastDebrisCount&&Math.abs(m.time-lastDebrisTime)>.2){
for(let i=0;i<10;i++)spawnPuff((Math.random()-.5)*3,0,(Math.random()-.5)*3,(Math.random()-.5)*14,(Math.random()-.5)*14,(Math.random()-.5)*14,0xf0f6ff,1.6,.65)
lastDebrisTime=m.time}
lastDebrisCount=dc
for(let p of puffs){
if(p.life<=0){p.m.visible=false;continue}
p.life-=dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt
let k=1-p.life/p.max
p.m.scale.setScalar(p.s0*(1+k*3.2));p.m.material.opacity=Math.max(0,(p.life/p.max)*.55)}

let shake=(burn*atmoFrac*.35+(m.heat||0)*.25)
let sx=shake?(Math.random()-.5)*shake:0,sy=shake?(Math.random()-.5)*shake:0
cam.position.set(Math.sin(camYaw)*Math.cos(camPitch)*camDist+sx,Math.sin(camPitch)*camDist+sy,Math.cos(camYaw)*Math.cos(camPitch)*camDist)
cam.lookAt(0,0,0)
renderer.render(scene,cam);return true}

function dispose(){
if(renderer){try{renderer.dispose()}catch{};renderer=null}
scene=null;cam=null;shipFrame=null;shipGroup=null;shipSig='';planetMesh=null;atmoMesh=null;terrainGroup=null;debrisMap.clear();puffs=[]}

return {init,render,orbit,zoomBy,buildRocketGroup,dispose}
})()
