const CityAtmosphere=(()=>{
let fxCanvas=null,fxCtx=null,w=0,h=0,dpr=1,drops=[],cloudMesh=null,cloudTick=0
let lastEvTry=0,evState=null,sharedGlowGeo=null,sharedGlowMat=null,pointLights=[]
const _m=new T.Matrix4(),_q=new T.Quaternion(),_p=new T.Vector3(),_s=new T.Vector3(),_u=new T.Vector3(),_c=new T.Color()

function initDrops(){
drops=[]
for(let i=0;i<72;i++)drops.push({x:Math.random(),y:Math.random(),s:.55+Math.random()*.85,p:Math.random()*tau})}
function resize(width,height){
fxCanvas=typeof document!=='undefined'?document.querySelector('#weatherFx'):null
if(!fxCanvas)return
w=width;h=height;dpr=1
fxCanvas.width=Math.max(1,w);fxCanvas.height=Math.max(1,h)
fxCtx=fxCanvas.getContext('2d')}
function ensureGlow(){
if(sharedGlowGeo||typeof document==='undefined')return
let cv=document.createElement('canvas');cv.width=128;cv.height=128
let g=cv.getContext('2d'),grd=g.createRadialGradient(64,64,2,64,64,64)
grd.addColorStop(0,'rgba(255,198,92,.48)');grd.addColorStop(.38,'rgba(255,148,42,.24)');grd.addColorStop(.74,'rgba(216,102,20,.08)');grd.addColorStop(1,'rgba(170,68,10,0)')
g.fillStyle=grd;g.fillRect(0,0,128,128)
let tex=new T.CanvasTexture(cv)
sharedGlowGeo=new T.PlaneGeometry(1,1);sharedGlowGeo.rotateX(-Math.PI/2)
sharedGlowMat=new T.MeshBasicMaterial({map:tex,color:0xffffff,transparent:true,opacity:.76,blending:T.NormalBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})}
function ensurePointLights(sceneObj){
if(pointLights.length||!sceneObj)return
for(let i=0;i<4;i++){
let pl=new T.PointLight(0xff9e3b,0,11.2,1.55)
sceneObj.add(pl);pointLights.push(pl)}}
function ensureClouds(sceneObj){
if(cloudMesh||!sceneObj)return
let N=60,mat=new T.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.36,depthWrite:false})
cloudMesh=new T.InstancedMesh(sphere,mat,N);cloudMesh.frustumCulled=false;cloudMesh.castShadow=false;cloudMesh.receiveShadow=false
sceneObj.add(cloudMesh)
for(let c=0;c<15;c++){
let y=1-2*(c+.5)/15,r=Math.sqrt(1-y*y),lon=c*2.39996
let base=new T.Vector3(r*Math.cos(lon),y,r*Math.sin(lon)).normalize()
let east=new T.Vector3(base.z,0,-base.x);if(east.lengthSq()<1e-4)east.set(1,0,0);east.normalize()
let north=new T.Vector3().crossVectors(base,east).normalize()
for(let k=0;k<4;k++){
let ang=k*1.57+(c*.4),dist=(k?20+((c+k)%4)*10:0),sx=28+((c+k*3)%4)*11,sy=6+((c+k)%3)*2,sz=20+((c*2+k)%4)*9
let pos=base.clone().multiplyScalar(R+22+(k%2)*3).addScaledVector(east,Math.cos(ang)*dist).addScaledVector(north,Math.sin(ang)*dist)
_u.copy(pos).normalize();_q.setFromUnitVectors(up,_u);_s.set(sx,sy,sz);_m.compose(pos,_q,_s)
cloudMesh.setMatrixAt(c*4+k,_m)}}
cloudMesh.instanceMatrix.needsUpdate=true}
function disposeFxGroup(tile){
if(!tile||!tile._fx)return
let g=tile._fx.group
if(g){
g.removeFromParent()
g.traverse(o=>{if(o.isInstancedMesh){if(o.material&&o.material!==sharedGlowMat)o.material.dispose();o.dispose?.()}else if(o.geometry&&![cube,cone,cyl,sphere,sharedGlowGeo].includes(o.geometry)){o.geometry.dispose();o.material?.dispose?.()}else if(o.material&&o.material!==sharedGlowMat&&typeof o.material.dispose==='function'){o.material.dispose()}})}
tile._fx=null}
function onDrop(tile){disposeFxGroup(tile)}
function buildTileFx(tile,town){
disposeFxGroup(tile)
if(!tile||!tile.root)return
ensureGlow()
let fxGroup=group(tile.root),step=tile.step||.4
let roadPts=[],lampLocalPts=[],minSep=(step*.92)**2,segIdx=0
if(tile.edges&&tile._streets){
for(let [a,b,main] of tile.edges){
if(main)continue
let key=E.link(a.num,b.num),lv=tile._streets[key]
if(!lv||lv<2||tile._ruralHwEdges?.has(key))continue
let len=a.distanceTo(b)
if(len<step*.45)continue
let mx=(a.x+b.x)*.5,mz=(a.z+b.z)*.5
let nx=-(b.z-a.z)/len,nz=(b.x-a.x)/len
let halfW=step*(lv===3?.148:.125),verge=halfW+step*.05
let side0=(segIdx++%2?1:-1),chosen=null
for(let side of [side0,-side0]){
let px=mx+nx*side*verge,pz=mz+nz*side*verge
if(tile.clearSpace&&!tile.clearSpace(px,pz,.045))continue
if(roadPts.some(q=>(q.x-px)**2+(q.z-pz)**2<minSep))continue
chosen={x:px,z:pz,ux:-nx*side,uz:-nz*side};break}
if(chosen){roadPts.push(chosen);if(roadPts.length>=260)break}}}
let lampPole=null,lampArm=null,lampGlow=null,lampPool=null
if(roadPts.length){
lampPole=new T.InstancedMesh(cyl,new T.MeshLambertMaterial({color:0x24303c}),roadPts.length)
lampArm=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color:0x24303c}),roadPts.length)
lampGlow=new T.InstancedMesh(sphere,new T.MeshBasicMaterial({color:0xffcf6e}),roadPts.length)
lampPool=sharedGlowGeo?new T.InstancedMesh(sharedGlowGeo,sharedGlowMat,roadPts.length):null
lampPole.frustumCulled=lampArm.frustumCulled=lampGlow.frustumCulled=false
if(lampPool)lampPool.frustumCulled=false
for(let [i,v] of roadPts.entries()){
let {ux,uz}=v,armAng=Math.atan2(ux,uz)
let p=surface(V(v.x,0,v.z),.045)
lampLocalPts.push({x:p.x+ux*.06,y:p.y+.42,z:p.z+uz*.06})
_q.identity()
_p.set(p.x,p.y+.18,p.z);_s.set(.022,.36,.022);_m.compose(_p,_q,_s);lampPole.setMatrixAt(i,_m)
_q.setFromAxisAngle(up,armAng)
_p.set(p.x+ux*.04,p.y+.36,p.z+uz*.04);_s.set(.018,.018,.09);_m.compose(_p,_q,_s);lampArm.setMatrixAt(i,_m)
_q.identity()
_p.set(p.x+ux*.075,p.y+.34,p.z+uz*.075);_s.set(.055,.048,.055);_m.compose(_p,_q,_s);lampGlow.setMatrixAt(i,_m)
if(lampPool){_p.set(p.x+ux*.06,p.y+.032,p.z+uz*.06);_s.set(step*.54,1,step*.54);_m.compose(_p,_q,_s);lampPool.setMatrixAt(i,_m)}}
lampPole.instanceMatrix.needsUpdate=true;lampArm.instanceMatrix.needsUpdate=true;lampGlow.instanceMatrix.needsUpdate=true
fxGroup.add(lampPole,lampArm,lampGlow)
if(lampPool){lampPool.instanceMatrix.needsUpdate=true;fxGroup.add(lampPool)}}
let winLots=[]
for(let [i,lot] of tile.ps.entries()){
let k=town.lots[i]?.[0]||0
if(k>0&&![3,6,15,19,29,30,31].includes(k)){winLots.push(lot._spot||lot.v);if(winLots.length>=240)break}}
let winPool=null
if(winLots.length&&sharedGlowGeo){
winPool=new T.InstancedMesh(sharedGlowGeo,sharedGlowMat,winLots.length)
winPool.frustumCulled=false;_q.identity()
for(let [i,lv] of winLots.entries()){
let p=surface(lv,.022);_p.set(p.x,p.y+.045,p.z);_s.set(step*.42,1,step*.42);_m.compose(_p,_q,_s);winPool.setMatrixAt(i,_m)}
winPool.instanceMatrix.needsUpdate=true;fxGroup.add(winPool)}
let stacks=[]
for(let [i,lot] of tile.ps.entries()){
let [k,l]=town.lots[i]||[0,0]
if(k===10||k===20||k===24){
let sp=surface(lot._spot||lot.v,.42+(l*.14));stacks.push({x:sp.x,y:sp.y,z:sp.z,off:i*.73})
if(stacks.length>=10)break}}
let smokeMesh=null,smokeCount=stacks.length*3
if(smokeCount){
smokeMesh=new T.InstancedMesh(sphere,new T.MeshBasicMaterial({color:0xdce5ef,transparent:true,opacity:.34,depthWrite:false}),smokeCount)
smokeMesh.frustumCulled=false;fxGroup.add(smokeMesh)}
let seaNeighbors=tile.c.near.filter(n=>n.r<0),ships=[],shipMesh=null,cabinMesh=null
if(seaNeighbors.length){
let sc=seaNeighbors[0],centerSea=localPoint(tile.c,sc.v),nShips=Math.min(4,1+seaNeighbors.length)
let colList=['#e05f4a','#4d8bc7','#e8c55a','#69b89c']
shipMesh=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),nShips);shipMesh.frustumCulled=false
cabinMesh=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color:0xf6fbff}),nShips);cabinMesh.frustumCulled=false
for(let i=0;i<nShips;i++){
shipMesh.setColorAt(i,_c.set(colList[i%colList.length]))
ships.push({cx:centerSea.x*(.75+.08*i),cz:centerSea.z*(.75+.08*i),rx:step*(2.2+i*.85),rz:step*(1.6+i*.7),ang:i*1.7,spd:.16+(i%3)*.05})}
if(shipMesh.instanceColor)shipMesh.instanceColor.needsUpdate=true
fxGroup.add(shipMesh,cabinMesh)}
let beaconMat=new T.MeshBasicMaterial({color:0xffd35a,transparent:true,opacity:.75})
let beacon=new T.Mesh(sphere,beaconMat);beacon.visible=false;fxGroup.add(beacon)
tile._fx={group:fxGroup,sig:tile.signature,lampLocalPts,lampPole,lampArm,lampGlow,lampPool,winPool,stacks,smokeMesh,ships,shipMesh,cabinMesh,beacon,beaconMat}}
function updateWeather(dt,zoom,hour,day,cell,skyVis,dlgOpen){
if(!fxCtx||!fxCanvas)return
if(zoom<62||skyVis||dlgOpen||!cell||cell.r<0){if(!fxCanvas.hidden){fxCtx.clearRect(0,0,fxCanvas.width,fxCanvas.height);fxCanvas.hidden=true}return}
let season=Math.floor((Math.max(1,day)-1)/6)%4
let mode=season===3||cell.snow?'snow':(season===2||(season===0&&(day+cell.id)%3===0))?'rain':(hour>=19.5||hour<5)?'firefly':''
if(!mode){if(!fxCanvas.hidden){fxCtx.clearRect(0,0,fxCanvas.width,fxCanvas.height);fxCanvas.hidden=true}return}
fxCanvas.hidden=false
fxCtx.clearRect(0,0,fxCanvas.width,fxCanvas.height)
if(!drops.length)initDrops()
let alpha=smooth(62,145,zoom)*(mode==='firefly'?.72:.62)
if(mode==='snow'){
fxCtx.fillStyle=`rgba(242,249,255,${alpha*.78})`
for(let d of drops){
d.y+=dt*(.08+.06*d.s);d.x+=dt*.018*Math.sin(d.p+d.y*12)
if(d.y>1){d.y=0;d.x=Math.random()}
if(d.x<0)d.x+=1;if(d.x>1)d.x-=1
fxCtx.beginPath();fxCtx.arc(d.x*w,d.y*h,1.2+d.s*1.2,0,tau);fxCtx.fill()}}
else if(mode==='rain'){
fxCtx.strokeStyle=`rgba(182,216,255,${alpha*.44})`;fxCtx.lineWidth=1.1
fxCtx.beginPath()
for(let d of drops){
d.y+=dt*(.65+.35*d.s);d.x-=dt*.12
if(d.y>1){d.y=0;d.x=Math.random()}
if(d.x<0)d.x+=1
let px=d.x*w,py=d.y*h
fxCtx.moveTo(px,py);fxCtx.lineTo(px-4,py+14)}
fxCtx.stroke()}
else if(mode==='firefly'){
for(let [i,d] of drops.slice(0,22).entries()){
d.p+=dt*2.4;d.y-=dt*.015*d.s;d.x+=dt*.015*Math.cos(d.p)
if(d.y<0){d.y=1;d.x=Math.random()}
let pulse=.35+.65*Math.abs(Math.sin(d.p+i))
fxCtx.fillStyle=`rgba(255,228,125,${alpha*pulse*.75})`
fxCtx.beginPath();fxCtx.arc(d.x*w,d.y*h,1.8,0,tau);fxCtx.fill()}}}
function update(dt,zoom,hour,light,town,cell,tile,skyVis,dlgOpen,simTime){
if(typeof scene!=='undefined'){ensureClouds(scene);ensurePointLights(scene)}
if(cloudMesh){
let cVis=!skyVis&&zoom>=1.5&&zoom<=200
cloudMesh.visible=cVis
if(cVis&&(++cloudTick&1)){
let fade=smooth(1.5,4.8,zoom)*(1-smooth(85,195,zoom))
cloudMesh.material.opacity=.36*fade
cloudMesh.rotation.y+=dt*.009}}
let nightStrength=smooth(.56,.08,light)*smooth(115,200,zoom)
let lps=tile?._fx?.lampLocalPts
if(nightStrength<.01||skyVis||cell?.r<0||!tile?.root||!lps?.length){
for(let pl of pointLights)pl.intensity=0
}else{
let loc=localPoint(cell,center),step=tile.step||2.5,maxDist=Math.max(12,step*4.5),maxD2=maxDist*maxDist,minSep2=(step*1.4)**2
let near=[]
for(let lp of lps){let d2=(lp.x-loc.x)**2+(lp.z-loc.z)**2;if(d2<=maxD2)near.push({x:lp.x,y:lp.y,z:lp.z,d2})}
near.sort((a,b)=>a.d2-b.d2)
let picked=[]
for(let lp of near){
if(!picked.some(q=>(q.x-lp.x)**2+(q.z-lp.z)**2<minSep2)){picked.push(lp);if(picked.length>=4)break}}
tile.root.updateWorldMatrix(true,false)
for(let [pi,pl] of pointLights.entries()){
let lp=picked[pi]
if(!lp){pl.intensity=0;continue}
_p.set(lp.x,lp.y+.9,lp.z).applyMatrix4(tile.root.matrixWorld)
pl.position.copy(_p)
pl.intensity=nightStrength*2.85*(1-smooth(.35,1,Math.sqrt(lp.d2)/maxDist))}}
let day=town?.day||1
updateWeather(dt,zoom,hour,day,cell,skyVis,dlgOpen)
if(!tile||!town||cell.r<0||zoom<50){return}
if(!tile._fx||tile._fx.sig!==tile.signature)buildTileFx(tile,town)
let fx=tile._fx;if(!fx||!fx.group)return
fx.group.visible=zoom>55
let dark=light<.52,lVis=zoom>120
if(fx.lampPole&&fx.lampGlow){
fx.lampPole.visible=lVis
if(fx.lampArm)fx.lampArm.visible=lVis
fx.lampGlow.visible=lVis&&dark}
if(fx.lampPool)fx.lampPool.visible=lVis&&dark
if(fx.winPool)fx.winPool.visible=lVis&&dark
if(sharedGlowMat&&lVis&&dark){
sharedGlowMat.opacity=.22+.58*smooth(.54,.08,light)}
if(fx.smokeMesh&&fx.stacks.length){
fx.smokeMesh.visible=zoom>115
if(fx.smokeMesh.visible){
let idx=0,tRun=simTime||0;_q.identity()
for(let st of fx.stacks){
for(let k=0;k<3;k++){
let age=((tRun*.35+st.off+k*.333)%1),r=.048+.11*age
_p.set(st.x+age*.26,st.y+age*.72,st.z+Math.sin(age*5+st.off)*.07)
_s.set(r,r*.78,r);_m.compose(_p,_q,_s);fx.smokeMesh.setMatrixAt(idx++,_m)}}
fx.smokeMesh.instanceMatrix.needsUpdate=true}}
if(fx.shipMesh&&fx.cabinMesh&&fx.ships.length){
let sVis=zoom>52&&zoom<440
fx.shipMesh.visible=fx.cabinMesh.visible=sVis
if(sVis){
for(let [i,sh] of fx.ships.entries()){
sh.ang+=dt*sh.spd*(typeof rate!=='undefined'&&rate===0?0:1)
let x=sh.cx+Math.cos(sh.ang)*sh.rx,z=sh.cz+Math.sin(sh.ang)*sh.rz
let tx=-Math.sin(sh.ang)*sh.rx,tz=Math.cos(sh.ang)*sh.rz
let p=surface(V(x,0,z),.055)
_q.setFromAxisAngle(up,Math.atan2(tx,tz))
_p.set(p.x,p.y+.05,p.z);_s.set(.24,.09,.56);_m.compose(_p,_q,_s);fx.shipMesh.setMatrixAt(i,_m)
_p.set(p.x,p.y+.115,p.z);_s.set(.16,.075,.24);_m.compose(_p,_q,_s);fx.cabinMesh.setMatrixAt(i,_m)}
fx.shipMesh.instanceMatrix.needsUpdate=true;fx.cabinMesh.instanceMatrix.needsUpdate=true}}
if(fx.beacon){
let now=performance.now()
if(zoom>125&&now-lastEvTry>38000&&(!evState||now>evState.end||evState.id!==tile.c.id)){
lastEvTry=now
let festLots=[],anyLots=[]
town.lots.forEach(([k],i)=>{if(k===5||k===6||k===11||k===30||k===31)festLots.push(i);if(k)anyLots.push(i)})
if(festLots.length&&Math.random()<.65){
let idx=festLots[Math.floor(Math.random()*festLots.length)]
evState={id:tile.c.id,kind:'festival',lot:idx,label:'🎉 Фестиваль в городе',col:0xffe26b,end:now+16000}}
else if(anyLots.length){
let idx=anyLots[Math.floor(Math.random()*anyLots.length)]
evState={id:tile.c.id,kind:'service',lot:idx,label:'🚨 Выезд городских служб',col:0xff6d5a,end:now+14000}}}
if(evState&&evState.id===tile.c.id&&now<evState.end&&zoom>115){
let p=tile.ps[evState.lot]
if(p){
let sp=surface(p._spot||p.v,.45+Math.sin(now*.007)*.14)
fx.beacon.visible=true;fx.beacon.position.copy(sp)
fx.beacon.scale.setScalar(.18+.06*Math.sin(now*.01))
fx.beaconMat.color.setHex(evState.col)}
}else{fx.beacon.visible=false;if(evState&&now>=evState.end)evState=null}}}
function activeEvent(){return evState&&performance.now()<evState.end?evState:null}
return {resize,update,onDrop,activeEvent}})()
