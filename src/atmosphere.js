const CityAtmosphere=(()=>{
let weatherMode='',windClock=0,fxCanvas=null,fxCtx=null,w=0,h=0,dpr=1,drops=[],cloudMesh=null,cloudTick=0
let lastEvTry=0,evState=null,sharedGlowGeo=null,sharedGlowMat=null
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
grd.addColorStop(0,'rgba(255,221,158,.81)');grd.addColorStop(.38,'rgba(255,172,81,.36)');grd.addColorStop(.74,'rgba(216,102,20,.08)');grd.addColorStop(1,'rgba(170,68,10,0)')
g.fillStyle=grd;g.fillRect(0,0,128,128)
let tex=new T.CanvasTexture(cv)
sharedGlowGeo=new T.PlaneGeometry(1,1);sharedGlowGeo.rotateX(-Math.PI/2)
sharedGlowMat=new T.MeshBasicMaterial({map:tex,color:0xffffff,transparent:true,opacity:.76,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})}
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
StreetLamps.drop(tile._fx)
if(tile._fx.lampPool&&tile._fx.lampPool.material!==sharedGlowMat)tile._fx.lampPool.material.map.dispose()
g.removeFromParent()
g.traverse(o=>{if(o.isInstancedMesh){if(o.material&&o.material!==sharedGlowMat)o.material.dispose();o.dispose?.()}else if(o.geometry&&![cube,cone,cyl,sphere,sharedGlowGeo].includes(o.geometry)){o.geometry.dispose();o.material?.dispose?.()}else if(o.material&&o.material!==sharedGlowMat&&typeof o.material.dispose==='function'){o.material.dispose()}})}
tile._fx=null}
function onDrop(tile){disposeFxGroup(tile)}
// Bake the ground projection for each lamp into one atlas for the active town.
// Each occluder removes only its own lamp's light, never the light from neighbours.
function lampShadows(d,fx){
 const pool=fx.lampPool,lights=fx.lampLocalPts,n=Math.ceil(Math.sqrt(lights.length))
 const size=Math.min(handheld?48:96,Math.floor(1536/n)),span=d.step*.99
 const cv=document.createElement('canvas');cv.width=cv.height=n*size
 const g=cv.getContext('2d'),blockers=[]
 for(const lot of d.ps)if(lot.k&&!isPark(lot.k)&&lot._spot){
  const v=lot._spot,r=d.step*plotScale(lot.k)*(lot._spotSetback??1)*.84
  blockers.push({x:v.x,z:v.z,r,angle:Math.atan2(lot.facePoint.x-v.x,lot.facePoint.z-v.z)})
 }
 for(const v of d.perches||[])blockers.push({x:v.x,z:v.z,r:.105})
 for(const v of d.lampShrubs||[])blockers.push({x:v.x,z:v.z,r:v.r*.79,shrub:true})
 let projections=0
 for(const [i,l] of lights.entries()){
  pool.getMatrixAt(i,_m)
  const x=_m.elements[12],z=_m.elements[14]
  g.save();g.translate((i%n+.5)*size,(Math.floor(i/n)+.5)*size)
  g.scale(size/span,size/span)
  g.beginPath();g.rect(-span/2,-span/2,span,span);g.clip()
  const glow=g.createRadialGradient(0,0,0,0,0,span*.49)
  for(const [t,col] of [[0,'#ffedb7c4'],[.19,'#ffd28e9e'],[.48,'#ffad6262'],[.72,'#e7844129'],[.91,'#c8672508'],[1,'#c1641900']])glow.addColorStop(t,col)
  g.fillStyle=glow;g.fillRect(-span/2,-span/2,span,span)
  g.translate(l.x-x,l.z-z);g.globalCompositeOperation='destination-out'
  for(const b of blockers){
   const dx=b.x-l.x,dz=b.z-l.z,r=b.r,dist=Math.hypot(dx,dz)
   if(dist<r||dist>span*.62+r)continue
   const box=b.angle!=null,pts=[]
   for(let j=0;j<(box?4:8);j++){
    const a=box?Math.PI*.25-b.angle+j*Math.PI/2:j*Math.PI/4
    const radius=box?r*Math.SQRT2:r
    pts.push([dx+radius*Math.cos(a),dz+radius*Math.sin(a)])
   }
   const f=b.shrub?1+Math.min(1.7,r*5):1+span/dist
   // Fill projected silhouette including its base.
   g.beginPath()
   const hull=pts.concat(pts.map(([u,v])=>[u*f,v*f])).sort((a,b)=>a[0]-b[0]||a[1]-b[1])
   const half=points=>{
    const out=[]
    for(const c of points){
     while(out.length>1){
      const a=out.at(-2),b=out.at(-1)
      if((b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0]))break
      out.pop()
     }
     out.push(c)
    }
    out.pop();return out
   }
   for(const [u,v] of half(hull).concat(half(hull.reverse())))g.lineTo(u,v)
   g.closePath();g.fillStyle=box?'#000000eb':b.shrub?'#000000ab':'#000000c5';g.shadowColor='rgba(0,0,0,.88)';g.shadowBlur=box?1.8:2.8;g.fill();projections++
  }
  g.restore()
 }
 const map=new T.CanvasTexture(cv);map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const mat=sharedGlowMat.clone();mat.map=map;mat.color.setRGB(1,.638,.315)
 mat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nfloat cells='+n+'.0; float id=float(gl_InstanceID); vMapUv=(vMapUv+vec2(mod(id,cells),cells-1.0-floor(id/cells)))/cells;')
  StreetLamps.shade(shader,fx)
 }
 mat.customProgramCacheKey=()=>'streetLamp'+n
 if(pool.material!==sharedGlowMat){pool.material.map.dispose();pool.material.dispose()}
 pool.material=mat;fx.shadowCount=projections;fx.shadowPlants=d.lampShrubs?.length||0
}
// One reusable mesh for cast iron, brass trim and an arched swan neck.
// Keep the diffuser separate from the metal so it can dim at dawn.
let lanternBody,lanternGlass
function lantern(){
 if(lanternBody)return
 const positions=[],normals=[],colors=[],iron='#293e49',brass='#c58d4a',green='#3c6562'
 function part(geometry,hue){
  const g=geometry.index?geometry.toNonIndexed():geometry
  const col=new T.Color(hue)
  positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array)
  for(let i=0;i<g.attributes.position.count;i++)colors.push(col.r,col.g,col.b)
  geometry.dispose();if(geometry!==g)g.dispose()
 }
 // Preserve the surveyed arm reach and light origin. Only the foundry
 // profiles change. The base is 42 cm across and the glass is 47 cm.
 const radial=.46
 const ring=(y,z,a,b,h,c=iron)=>part(new T.CylinderGeometry(a*radial,b*radial,h,12).translate(0,y,z),c)
 ring(.012,0,.036,.041,.024)
 ring(.071,0,.022,.031,.097,green)
 ring(.124,0,.025,.026,.012,brass)
 ring(.294,0,.011,.017,.33)
 ring(.414,0,.017,.017,.014,brass)
 ring(.449,0,.019,.022,.024,green)
 ring(.477,0,.006,.016,.031,brass)
 const arc=(pts,r,c)=>part(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([z,y])=>V(0,y,z))),9,r*radial,7,false),c)
 arc([[0,.45],[.036,.485],[.104,.511],[.158,.49],[.164,.461]],.009,iron)
 arc([[0,.367],[.046,.409],[.074,.47],[.115,.502]],.005,green)
 ring(.456,.164,.016,.024,.019,brass)
 ring(.432,.164,.022,.074,.033,green)
 ring(.413,.164,.073,.072,.009,brass)
 ring(.363,.164,.039,.031,.011,iron)
 ring(.353,.164,.019,.007,.012,brass)
 for(let x of [-1,1])for(let z of [-1,1])part(new T.CylinderGeometry(.0016,.0016,.051,5).translate(.027*radial*x,.388,.164+.027*radial*z),iron)
 lanternBody=new T.BufferGeometry()
 for(const [name,data] of [['position',positions],['normal',normals],['color',colors]])lanternBody.setAttribute(name,new T.Float32BufferAttribute(data,3))
 lanternGlass=new T.CylinderGeometry(.045*radial,.034*radial,.046,12)
}
function buildTileFx(tile,town){
disposeFxGroup(tile)
if(!tile||!tile.root)return
ensureGlow()
let fxGroup=group(tile.root),step=tile.step||.4
const built=tile.ps.filter(lot=>lot.k)
let roadPts=[],lampLocalPts=[],minSep=(step*.76)**2,segIdx=0
if(tile.edges&&tile._streets){
for(let [a,b,main] of tile.edges){
if(main)continue
let key=E.link(a.num,b.num),lv=tile._streets[key]
if(!lv||lv<1||tile._ruralHwEdges?.has(key))continue
let powered=true
if(tile.power){
 const hot=tile._hotWires??=new Set(tile.power.live)
 powered=!!(hot.has(a.num)||hot.has(b.num)||a.neighbors?.some(v=>hot.has(v.num))||b.neighbors?.some(v=>hot.has(v.num)))
}
a=tile.roadCenters.get(a)||a;b=tile.roadCenters.get(b)||b
let len=a.distanceTo(b)
if(len<step*.45)continue
let mx=(a.x+b.x)*.5,mz=(a.z+b.z)*.5
let nx=-(b.z-a.z)/len,nz=(b.x-a.x)/len
let verge=(lv===1?step*.112:roadHalf(step,lv)+step*walkRatio)+.063
let side0=(segIdx++%2?1:-1),chosen=null
for(const offset of [0,.17,-.17,.29,-.29]){
if(chosen)break
for(let side of [side0,-side0]){
let px=mx+nx*side*verge+(b.x-a.x)*offset,pz=mz+nz*side*verge+(b.z-a.z)*offset
if(built.some(lot=>{
 const o=lot._spot||lot.v,r=step*plotScale(lot.k)*lot._spotSetback+.045
 const yaw=lot.facePoint?Math.atan2(lot.facePoint.x-o.x,lot.facePoint.z-o.z):0
 const dx=px-o.x,dz=pz-o.z
 return Math.max(Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw)),Math.abs(dx*Math.sin(yaw)+dz*Math.cos(yaw)))<r
}))continue
if(tile.clearSpace&&(!tile.clearSpace(px,pz,.045)||deckLift(tile,px,pz)>.01))continue
if(tile.carGates?.some(g=>segPointDist(g.mouth.x,g.mouth.z,g.end.x,g.end.z,px,pz)<.276))continue
if(tile.signalLamps?.some(({base})=>(base.x-px)**2+(base.z-pz)**2<.076))continue
if(tile.onGrounds?.(px,pz,.036))continue
if(roadPts.some(q=>(q.x-px)**2+(q.z-pz)**2<minSep))continue
chosen={x:px,z:pz,ux:-nx*side,uz:-nz*side,powered};break}}
if(chosen){roadPts.push(chosen);if(roadPts.length>=260)break}}}
let lampPole=null,lampGlow=null,lampPool=null
if(roadPts.length){
// The physical lamp posts remain obstacles when a feeder trips. Only
// powered glass, light pools and shadows enter the lighting tables.
roadPts.sort((a,b)=>Number(b.powered)-Number(a.powered))
const activeCount=roadPts.reduce((n,p)=>n+Number(p.powered),0)
lantern()
lampPole=new T.InstancedMesh(lanternBody,StreetLamps.lit(new T.MeshLambertMaterial({vertexColors:true})),roadPts.length)
lampPole.castShadow=lampPole.receiveShadow=true
lampGlow=new T.InstancedMesh(lanternGlass,new T.MeshLambertMaterial({color:0xf5e6c0,emissive:0xffcc71}),roadPts.length)
lampGlow.count=activeCount
const dark=activeCount<roadPts.length?new T.InstancedMesh(lanternGlass,new T.MeshLambertMaterial({color:0x66808c}),roadPts.length-activeCount):null
if(dark){dark.frustumCulled=false;fxGroup.add(dark)}
lampPool=activeCount&&sharedGlowGeo?new T.InstancedMesh(sharedGlowGeo,sharedGlowMat,activeCount):null
lampPole.frustumCulled=lampGlow.frustumCulled=false
if(lampPool)lampPool.frustumCulled=false
for(let [i,v] of roadPts.entries()){
let {ux,uz}=v,armAng=Math.atan2(ux,uz)
let p=surface(V(v.x,0,v.z),.001)
if(v.powered)lampLocalPts.push({x:p.x+ux*.164,y:p.y+.388,z:p.z+uz*.164})
_q.setFromAxisAngle(up,armAng);_s.setScalar(1)
_m.compose(p,_q,_s);lampPole.setMatrixAt(i,_m)
_p.set(p.x+ux*.164,p.y+.388,p.z+uz*.164)
_m.compose(_p,_q,_s);if(!v.powered){dark.setMatrixAt(i-activeCount,_m);continue}lampGlow.setMatrixAt(i,_m)
if(lampPool){_p.copy(surface(V(v.x+ux*step*.09,0,v.z+uz*step*.09),StreetGrade.walk+.003));_q.setFromUnitVectors(up,_u.set(_p.x,R,_p.z).normalize());_s.set(step*.99,1,step*.99);_m.compose(_p,_q,_s);lampPool.setMatrixAt(i,_m)}}
lampPole.instanceMatrix.needsUpdate=true;lampGlow.instanceMatrix.needsUpdate=true
fxGroup.add(lampPole,lampGlow)
if(lampPool){lampPool.instanceMatrix.needsUpdate=true;fxGroup.add(lampPool)
// Camera-facing bloom, depth tested against houses and trees.
const bloom=sharedGlowMat.clone()
bloom.onBeforeCompile=sh=>{
 sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',`
  vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
  float haloScale=length(modelViewMatrix[0].xyz);
  mvPosition.xy+=vec2(position.x,-position.z)*(.53*haloScale);
  mvPosition.z+=.042*haloScale;
  gl_Position=projectionMatrix*mvPosition;
 `)
}
bloom.customProgramCacheKey=()=>'avenue-bloom'
let halos=new T.InstancedMesh(sharedGlowGeo,bloom,activeCount)
halos.frustumCulled=false
for(let [j,p] of lampLocalPts.entries()){
_p.set(p.x,p.y,p.z);_q.identity();_s.setScalar(1);_m.compose(_p,_q,_s);halos.setMatrixAt(j,_m)}
fxGroup.add(halos);lampPool.userData.halos=halos}}
let winLots=[]
for(let [i,lot] of tile.ps.entries()){
let k=town.lots[i]?.[0]||0
if(k>0&&tile.power?.served[i]!==false&&![3,6,15,19,29,30,31].includes(k)){winLots.push({point:k===5&&lot.facePoint?cafePoint(tile,lot,0,.96):lot._spot||lot.v,cafe:k===5});if(winLots.length>=240)break}}
let winPool=null
if(winLots.length&&sharedGlowGeo){
winPool=new T.InstancedMesh(sharedGlowGeo,sharedGlowMat,winLots.length)
winPool.frustumCulled=false;_q.identity()
for(let [i,lv] of winLots.entries()){
let p=surface(lv.point,lv.cafe?.105:.066);_p.copy(p);_q.setFromUnitVectors(up,_u.set(p.x,R,p.z).normalize());_s.set(step*.98,1,step*.98);winPool.setColorAt(i,lv.cafe?_c.setRGB(1.45,.76,.31):_c.setRGB(.63,.47,.29));_m.compose(_p,_q,_s);winPool.setMatrixAt(i,_m)}
winPool.instanceMatrix.needsUpdate=true;fxGroup.add(winPool)}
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
tile._fx={group:fxGroup,sig:tile.signature,roadPts,lampLocalPts,lampPole,lampGlow,lampPool,winPool,ships,shipMesh,cabinMesh}}
function updateWeather(dt,zoom,hour,day,cell,skyVis,dlgOpen){
weatherMode='';windClock+=dt;if(!fxCtx||!fxCanvas)return
if(zoom<62||skyVis||dlgOpen||!cell||cell.r<0){if(!fxCanvas.hidden){fxCtx.clearRect(0,0,fxCanvas.width,fxCanvas.height);fxCanvas.hidden=true}return}
let mode=Climate.state.mode
const cue=globalThis.seleneWeatherCue
weatherMode=mode
if(StreetPlay.state&&mode!=='firefly')mode=''
let wind=Math.sin(windClock*.36+cell.id)*.034+Math.sin(windClock*.85)*.012
if(!mode){if(!fxCanvas.hidden){fxCtx.clearRect(0,0,fxCanvas.width,fxCanvas.height);fxCanvas.hidden=true}return}
fxCanvas.hidden=false
fxCtx.clearRect(0,0,fxCanvas.width,fxCanvas.height)
if(!drops.length)initDrops()
if(cue&&drops.length===72){const first=drops;initDrops();drops.push(...first)}
let alpha=(mode==='firefly'?cue?.weight??1:Math.max(Climate.state.rain,Climate.state.snow))*smooth(62,145,zoom)*(mode==='firefly'?.72:.665)
if(mode==='snow'){
fxCtx.fillStyle=`rgba(242,249,255,${alpha*.78})`
for(let d of drops){
d.y+=dt*(.08+.06*d.s);d.x+=dt*(wind+.018*Math.sin(d.p+d.y*12))
if(d.y>1){d.y=0;d.x=Math.random()}
if(d.x<0)d.x+=1;if(d.x>1)d.x-=1
fxCtx.beginPath();fxCtx.arc(d.x*w,d.y*h,1.2+d.s*1.2,0,tau);fxCtx.fill()}}
else if(mode==='rain'){
fxCtx.strokeStyle=`rgba(182,216,255,${alpha*.44})`;fxCtx.lineWidth=1.1
fxCtx.beginPath()
for(let d of drops){
d.y+=dt*(.65+.35*d.s);d.x-=dt*(.095-wind)
if(d.y>1){d.y=0;d.x=Math.random()}
if(d.x<0)d.x+=1
let px=d.x*w,py=d.y*h
fxCtx.moveTo(px,py);fxCtx.lineTo(px-3+wind*28,py+10*d.s)}
fxCtx.stroke()}
else if(mode==='firefly'){
for(let [i,d] of drops.slice(0,22).entries()){
d.p+=dt*2.4;d.y-=dt*.015*d.s;d.x+=dt*.015*Math.cos(d.p)
if(d.y<0){d.y=1;d.x=Math.random()}
let pulse=.35+.65*Math.abs(Math.sin(d.p+i))
fxCtx.fillStyle=`rgba(255,228,125,${alpha*pulse*.75})`
fxCtx.beginPath();fxCtx.arc(d.x*w,d.y*h,1.8,0,tau);fxCtx.fill()}}}
function lightFixtures(d,tile,fx,nightStrength,linearPool,zoom){
if(fx.lampGlow)fx.lampGlow.material.emissiveIntensity=.05+nightStrength*2.17
if(fx.lampPool){
 fx.lampPool.userData.halos.material.opacity=nightStrength*(linearPool?.47:.66)
 fx.lampPool.userData.halos.visible=fx.lampPool.visible=nightStrength>.01
 if(d===tile&&nightStrength>.01&&zoom>170&&fx.shadowPlants!==(d.lampShrubs?.length||0))lampShadows(d,fx)
 if(fx.lampPool.material!==sharedGlowMat)fx.lampPool.material.opacity=nightStrength*(linearPool?.204:.512)
}
if(fx.winPool)fx.winPool.visible=nightStrength>.01&&zoom<328
}
// Only touch the visible lamps. A window capture must not advance weather,
// trigger events, allocate another district, or tick local vehicles.
function windowLight(d,day){
 const level=1-smooth(.06,.7,day)
 if(d._fx)lightFixtures(d,d,d._fx,level,true,1580)
 if(sharedGlowMat)sharedGlowMat.opacity=level*.477
 StreetLamps.update(d,level,1580)
}
function update(dt,zoom,hour,light,town,cell,tile,skyVis,dlgOpen,simTime){
if(typeof scene!=='undefined'){ensureClouds(scene)}
if(cloudMesh){
let cVis=!skyVis&&zoom>=1.5&&zoom<=200
cloudMesh.visible=cVis
if(cVis&&(++cloudTick&1)){
let fade=smooth(1.5,4.8,zoom)*(1-smooth(85,195,zoom))
cloudMesh.material.opacity=.36*fade
cloudMesh.rotation.y+=dt*.009}}
let nightStrength=(1-smooth(.06,.7,light))*smooth(76,145,zoom)
let day=town?.day||1
updateWeather(dt,zoom,hour,day,cell,skyVis,dlgOpen)
Climate.street(tile,StreetPlay.state,dt,light)
// Every visible district shares the same dusk curve. Lighting never follows the camera.
let budget=1
// Additive pools used to blend after sRGB encoding. In the linear
// close-up buffer, keep the shadow projection subtle enough to see asphalt.
const linearPool=typeof StreetLens!=='undefined'&&StreetLens.active&&zoom>=332
for(let d of cache.values()){
if(!d.root.visible)continue
if(zoom>88&&d.buildings?.visible&&!d.inProgress&&!d._fx&&(d===tile||budget>0)){
buildTileFx(d,d===tile&&town?town:townOf(d.c.id));budget--}
let fx=d._fx;if(!fx)continue
fx.group.visible=zoom>88&&!!d.buildings?.visible
lightFixtures(d,tile,fx,nightStrength,linearPool,zoom)
if(d!==tile)for(let m of [fx.shipMesh,fx.cabinMesh])if(m)m.visible=false}
if(sharedGlowMat)sharedGlowMat.opacity=nightStrength*(linearPool?.477:.95)
StreetLamps.update(tile,nightStrength,zoom)
if(!tile?._fx||!town||cell.r<0||zoom<88)return
let fx=tile._fx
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
if(zoom>125&&performance.now()-lastEvTry>90000){
lastEvTry=performance.now()
let lot=town.lots.findIndex(([k])=>[6,30,31].includes(k))
if(lot>=0&&town.pop>=100)evState={id:tile.c.id,kind:'festival',lot,label:'Праздник в парке · участок № '+(lot+1),end:lastEvTry+16000}}}
function activeEvent(){return evState&&performance.now()<evState.end?evState:null}
return {buildTileFx,resize,update,windowLight,onDrop,activeEvent,weather:()=>weatherMode}})()
