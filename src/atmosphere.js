const CityAtmosphere=(()=>{
let fxCanvas=null,fxCtx=null,w=0,h=0,dpr=1,drops=[],cloudMesh=null,cloudData=[]
let lastEvTry=0,evState=null
function initDrops(){
drops=[]
for(let i=0;i<96;i++)drops.push({x:Math.random(),y:Math.random(),s:.55+Math.random()*.85,p:Math.random()*tau})}
function resize(width,height){
fxCanvas=typeof document!=='undefined'?document.querySelector('#weatherFx'):null
if(!fxCanvas)return
w=width;h=height;dpr=Math.min(devicePixelRatio||1,1.5)
fxCanvas.width=Math.max(1,Math.round(w*dpr));fxCanvas.height=Math.max(1,Math.round(h*dpr))
fxCtx=fxCanvas.getContext('2d')}
function ensureClouds(sceneObj){
if(cloudMesh||!sceneObj)return
let N=140,mat=new T.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.38,depthWrite:false})
cloudMesh=new T.InstancedMesh(sphere,mat,N);cloudMesh.frustumCulled=false;cloudMesh.castShadow=false;cloudMesh.receiveShadow=false
sceneObj.add(cloudMesh)
let _m=new T.Matrix4(),_q=new T.Quaternion(),_p=new T.Vector3(),_s=new T.Vector3(),_u=new T.Vector3()
cloudData=[]
for(let c=0;c<28;c++){
let y=1-2*(c+.5)/28,r=Math.sqrt(1-y*y),lon=c*2.39996
let base=new T.Vector3(r*Math.cos(lon),y,r*Math.sin(lon)).normalize()
let east=new T.Vector3(base.z,0,-base.x);if(east.lengthSq()<1e-4)east.set(1,0,0);east.normalize()
let north=new T.Vector3().crossVectors(base,east).normalize()
let spd=(.004+(c%5)*.0015)*(c%2?1:-1)
for(let k=0;k<5;k++){
let ang=k*1.256+(c*.3),dist=(k?18+((c+k)%4)*10:0),sx=26+((c+k*3)%4)*11,sy=6+((c+k)%3)*2,sz=18+((c*2+k)%4)*8
let pos=base.clone().multiplyScalar(R+22+(k%2)*3).addScaledVector(east,Math.cos(ang)*dist).addScaledVector(north,Math.sin(ang)*dist)
_u.copy(pos).normalize();_q.setFromUnitVectors(up,_u);_s.set(sx,sy,sz);_m.compose(pos,_q,_s)
cloudMesh.setMatrixAt(c*5+k,_m)
cloudData.push({pos,east,spd,q:_q.clone(),s:_s.clone()})}}
cloudMesh.instanceMatrix.needsUpdate=true}
function disposeFxGroup(tile){
if(!tile||!tile._fx)return
let g=tile._fx.group
if(g){
g.removeFromParent()
g.traverse(o=>{if(o.isInstancedMesh){o.material?.dispose?.();o.dispose?.()}else if(o.geometry&&![cube,cone,cyl,sphere].includes(o.geometry)){o.geometry.dispose();o.material?.dispose?.()}else if(o.material&&typeof o.material.dispose==='function'){o.material.dispose()}})}
tile._fx=null}
function onDrop(tile){disposeFxGroup(tile)}
function buildTileFx(tile,town){
disposeFxGroup(tile)
if(!tile||!tile.root)return
let fxGroup=group(tile.root),step=tile.step||.4
let roadPts=[]
if(tile._roadAdj){
let idx=0
for(let [n,adj] of tile._roadAdj.entries()){
if(adj.length>=2&&idx++%2===0){roadPts.push(n);if(roadPts.length>=72)break}}}
let lampPole=null,lampGlow=null
if(roadPts.length){
lampPole=new T.InstancedMesh(cyl,new T.MeshLambertMaterial({color:0x2e3946}),roadPts.length)
lampGlow=new T.InstancedMesh(sphere,new T.MeshBasicMaterial({color:0xffe49e}),roadPts.length)
lampPole.frustumCulled=false;lampGlow.frustumCulled=false
let _m=new T.Matrix4(),_q=new T.Quaternion(),_p=new T.Vector3(),_s=new T.Vector3()
for(let [i,v] of roadPts.entries()){
let adj=tile._roadAdj.get(v),nb=adj[0]?.[0],ox=.09*step,oz=.09*step
if(nb){let dx=nb.x-v.x,dz=nb.z-v.z,ln=Math.hypot(dx,dz)||1;ox=-dz/ln*step*.13;oz=dx/ln*step*.13}
let p=surface(V(v.x+ox,0,v.z+oz),.045)
_p.set(p.x,p.y+.17,p.z);_s.set(.026,.34,.026);_m.compose(_p,_q,_s);lampPole.setMatrixAt(i,_m)
_p.set(p.x,p.y+.35,p.z);_s.set(.055,.055,.055);_m.compose(_p,_q,_s);lampGlow.setMatrixAt(i,_m)}
lampPole.instanceMatrix.needsUpdate=true;lampGlow.instanceMatrix.needsUpdate=true
fxGroup.add(lampPole,lampGlow)}
let stacks=[]
for(let [i,lot] of tile.ps.entries()){
let [k,l]=town.lots[i]||[0,0]
if(k===10||k===20||k===24){
let sp=surface(lot.v,.42+(l*.14));stacks.push({x:sp.x,y:sp.y,z:sp.z,off:i*.73})
if(stacks.length>=12)break}}
let smokeMesh=null,smokeCount=stacks.length*4
if(smokeCount){
smokeMesh=new T.InstancedMesh(sphere,new T.MeshBasicMaterial({color:0xdce5ef,transparent:true,opacity:.36,depthWrite:false}),smokeCount)
smokeMesh.frustumCulled=false;fxGroup.add(smokeMesh)}
let seaNeighbors=tile.c.near.filter(n=>n.r<0),ships=[],shipMesh=null,cabinMesh=null
if(seaNeighbors.length){
let sc=seaNeighbors[0],centerSea=localPoint(tile.c,sc.v),nShips=Math.min(4,1+seaNeighbors.length)
let colList=['#e05f4a','#4d8bc7','#e8c55a','#69b89c']
shipMesh=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),nShips);shipMesh.frustumCulled=false
cabinMesh=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color:0xf6fbff}),nShips);cabinMesh.frustumCulled=false
for(let i=0;i<nShips;i++){
shipMesh.setColorAt(i,new T.Color(colList[i%colList.length]))
ships.push({cx:centerSea.x*(.75+.08*i),cz:centerSea.z*(.75+.08*i),rx:step*(2.2+i*.85),rz:step*(1.6+i*.7),ang:i*1.7,spd:.16+(i%3)*.05})}
if(shipMesh.instanceColor)shipMesh.instanceColor.needsUpdate=true
fxGroup.add(shipMesh,cabinMesh)}
let beaconMat=new T.MeshBasicMaterial({color:0xffd35a,transparent:true,opacity:.75})
let beacon=new T.Mesh(sphere,beaconMat);beacon.visible=false;fxGroup.add(beacon)
tile._fx={group:fxGroup,sig:tile.signature,lampPole,lampGlow,stacks,smokeMesh,ships,shipMesh,cabinMesh,beacon,beaconMat}}
function updateWeather(dt,zoom,hour,day,cell,skyVis,dlgOpen){
if(!fxCtx||!fxCanvas)return
fxCtx.clearRect(0,0,fxCanvas.width,fxCanvas.height)
if(zoom<62||skyVis||dlgOpen||!cell||cell.r<0)return
let season=Math.floor((Math.max(1,day)-1)/6)%4
let mode=season===3||cell.snow?'snow':(season===2||(season===0&&(day+cell.id)%3===0))?'rain':(hour>=19.5||hour<5)?'firefly':''
if(!mode)return
if(!drops.length)initDrops()
let alpha=smooth(62,145,zoom)*(mode==='firefly'?.72:.62)
fxCtx.save();fxCtx.scale(dpr,dpr)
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
for(let [i,d] of drops.slice(0,26).entries()){
d.p+=dt*2.4;d.y-=dt*.015*d.s;d.x+=dt*.015*Math.cos(d.p)
if(d.y<0){d.y=1;d.x=Math.random()}
let pulse=.35+.65*Math.abs(Math.sin(d.p+i))
fxCtx.fillStyle=`rgba(255,228,125,${alpha*pulse*.75})`
fxCtx.beginPath();fxCtx.arc(d.x*w,d.y*h,1.8,0,tau);fxCtx.fill()}}
fxCtx.restore()}
function update(dt,zoom,hour,light,town,cell,tile,skyVis,dlgOpen,simTime){
if(typeof scene!=='undefined')ensureClouds(scene)
if(cloudMesh){
let cVis=!skyVis&&zoom>=1.5&&zoom<=200
cloudMesh.visible=cVis
if(cVis){
let fade=smooth(1.5,4.8,zoom)*(1-smooth(85,195,zoom))
cloudMesh.material.opacity=.36*fade
cloudMesh.rotation.y+=dt*.0045}}
let day=town?.day||1
updateWeather(dt,zoom,hour,day,cell,skyVis,dlgOpen)
if(!tile||!town||cell.r<0||zoom<50){return}
if(!tile._fx||tile._fx.sig!==tile.signature)buildTileFx(tile,town)
let fx=tile._fx;if(!fx||!fx.group)return
fx.group.visible=zoom>55
let _m=new T.Matrix4(),_q=new T.Quaternion(),_p=new T.Vector3(),_s=new T.Vector3()
if(fx.lampPole&&fx.lampGlow){
let lVis=zoom>120
fx.lampPole.visible=lVis
fx.lampGlow.visible=lVis&&light<.48}
if(fx.smokeMesh&&fx.stacks.length){
fx.smokeMesh.visible=zoom>110
if(fx.smokeMesh.visible){
let idx=0,tRun=simTime||0
for(let st of fx.stacks){
for(let k=0;k<4;k++){
let age=((tRun*.35+st.off+k*.25)%1),r=.048+.12*age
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
town.lots.forEach(([k],i)=>{if(k===5||k===6||k===11)festLots.push(i);if(k)anyLots.push(i)})
if(festLots.length&&Math.random()<.65){
let idx=festLots[Math.floor(Math.random()*festLots.length)]
evState={id:tile.c.id,kind:'festival',lot:idx,label:'🎉 Фестиваль в городе',col:0xffe26b,end:now+16000}}
else if(anyLots.length){
let idx=anyLots[Math.floor(Math.random()*anyLots.length)]
evState={id:tile.c.id,kind:'service',lot:idx,label:'🚨 Выезд городских служб',col:0xff6d5a,end:now+14000}}}
if(evState&&evState.id===tile.c.id&&now<evState.end&&zoom>115){
let p=tile.ps[evState.lot]
if(p){
let sp=surface(p.v,.45+Math.sin(now*.007)*.14)
fx.beacon.visible=true;fx.beacon.position.copy(sp)
fx.beacon.scale.setScalar(.18+.06*Math.sin(now*.01))
fx.beaconMat.color.setHex(evState.col)}
}else{fx.beacon.visible=false;if(evState&&now>=evState.end)evState=null}}}
function activeEvent(){return evState&&performance.now()<evState.end?evState:null}
return {resize,update,onDrop,activeEvent}})()
