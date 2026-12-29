const Colony3D=(()=>{
const BODIES=['moon','p1','p2','mars']
const PALETTE={
moon:{sky:0x050914,g1:'#7d8694',g2:'#545c68',sunCol:0xfff5db,orb:'#4e91c4'},
p1:{sky:0x1a0806,g1:'#8e5a4a',g2:'#4f2b22',sunCol:0xffd2a6,orb:null},
p2:{sky:0x1a1308,g1:'#c99c5b',g2:'#8f6232',sunCol:0xfff1c9,orb:null},
mars:{sky:0x170908,g1:'#b86545',g2:'#7d3c28',sunCol:0xffe2c2,orb:null}}
let sandboxCols={},activeBody='moon',selectedMod='hab',removeMode=false
let ren=null,sc=null,cam3=null,ray3=null,animId=0,rootGroup=null,modGroup=null,hoverMesh=null,hoverMat=null
let spinParts=[],shuttleRef=null,shuttleAnim=0,yaw=.65,pitch=.58,dist=17.5,hoverCell=null,ptrs=new Map(),dragMoved=0

function terHeight(x,z,seedNum){
let r=Math.hypot(x,z)
let flat=Math.max(0,Math.min(1,(r-7.2)/5.5))
let h=Math.sin(x*.33+seedNum)*Math.cos(z*.31-seedNum)*.55+.25*Math.sin(x*.75-z*.65)
let c1=Math.hypot(x-9,z+7),c2=Math.hypot(x+10,z-8),c3=Math.hypot(x+8,z+9)
let crater=(Math.exp(-c1*c1*.12)-.7*Math.exp(-c1*c1*.32))+(Math.exp(-c2*c2*.1)-.6*Math.exp(-c2*c2*.28))+.8*(Math.exp(-c3*c3*.14)-.6*Math.exp(-c3*c3*.4))
return flat*(h+crater*1.15)}

function disposeRenderer(){
if(animId){cancelAnimationFrame(animId);animId=0}
if(sc){sc.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}})}
if(ren){ren.dispose();ren=null}
sc=cam3=ray3=rootGroup=modGroup=hoverMesh=hoverMat=shuttleRef=null;spinParts=[];ptrs.clear()}

function buildModuleMesh(mod,accentHex){
let g=new T.Group(),kind=mod.kind
const box=(w,h,l,c,x=0,y=0,z=0)=>{let m=new T.Mesh(new T.BoxGeometry(w,h,l),new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);g.add(m);return m}
const cylM=(r1,r2,h,c,x=0,y=0,z=0,segN=12)=>{let m=new T.Mesh(new T.CylinderGeometry(r1,r2,h,segN),new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);g.add(m);return m}
const sph=(r,c,x=0,y=0,z=0,op=1)=>{let mat=op<1?new T.MeshLambertMaterial({color:c,transparent:true,opacity:op}):new T.MeshLambertMaterial({color:c});let m=new T.Mesh(new T.SphereGeometry(r,14,10),mat);m.position.set(x,y,z);g.add(m);return m}
box(1.56,.12,1.56,'#4d5a6b',0,.06,0)
if(kind==='hab'){
cylM(.62,.68,.2,accentHex||'#d6e4f0',0,.22,0,12)
sph(.56,'#8de5f7',0,.34,0,.48)
sph(.32,'#ffe7a8',0,.32,0,1)
box(.34,.22,.46,'#b7c7d9',0,.22,.62)
}else if(kind==='solar'){
cylM(.09,.12,.68,'#9cb0c4',0,.46,0,8)
let wing1=box(1.38,.05,.62,'#2157a8',0,.82,0);wing1.rotation.x=.38
let frame=box(1.42,.03,.66,'#dce8f5',0,.80,0);frame.rotation.x=.38
}else if(kind==='reactor'){
cylM(.55,.64,.36,'#3f4c5e',0,.30,0,8)
for(let a=0;a<4;a++){let fin=box(.14,.58,.86,'#7d90a6',0,.46,0);fin.rotation.y=a*Math.PI/4}
let core=new T.Mesh(new T.OctahedronGeometry(.26,0),new T.MeshBasicMaterial({color:'#62f5d2'}))
core.position.set(0,.78,0);g.add(core);spinParts.push({m:core,spd:1.6,axis:'y'})
}else if(kind==='drill'){
box(.95,.18,.95,'#5e6b7c',0,.21,0)
for(let [px,pz] of [[-.36,-.36],[.36,-.36],[0,.4]]){let leg=box(.08,.96,.08,'#d4a24c',px,.58,pz);leg.rotation.z=px*.35;leg.rotation.x=-pz*.35}
let aug=cylM(.09,.03,.82,'#cfdce8',0,.52,0,8);spinParts.push({m:aug,spd:4.8,axis:'y'})
let lampM=new T.Mesh(new T.SphereGeometry(.07,8,6),new T.MeshBasicMaterial({color:'#ffba42'}));lampM.position.set(0,1.08,0);g.add(lampM)
}else if(kind==='isru'){
for(let sx of [-.34,.34]){
cylM(.22,.22,.72,'#e2ebf5',sx,.54,0,12)
sph(.22,'#e2ebf5',sx,.90,0)
cylM(.24,.24,.06,'#e88b45',sx,.38,0,12)}
box(.86,.26,.32,'#627892',0,.25,-.36)
}else if(kind==='port'){
cylM(.72,.78,.14,'#344354',0,.19,0,8)
cylM(.54,.54,.03,'#f5c451',0,.27,0,8)
for(let [bx,bz] of [[-.52,-.52],[.52,-.52],[-.52,.52],[.52,.52]]){
let bc=new T.Mesh(new T.SphereGeometry(.06,8,6),new T.MeshBasicMaterial({color:'#62f5c0'}));bc.position.set(bx,.28,bz);g.add(bc)}
let sh=new T.Group()
let b1=new T.Mesh(new T.ConeGeometry(.20,.65,8),new T.MeshLambertMaterial({color:'#eef5fc'}));b1.position.y=.62;sh.add(b1)
let b2=new T.Mesh(new T.CylinderGeometry(.20,.22,.24,8),new T.MeshLambertMaterial({color:'#43556b'}));b2.position.y=.22;sh.add(b2)
for(let sx of [-.22,.22]){let fin=new T.Mesh(new T.BoxGeometry(.05,.24,.18),new T.MeshLambertMaterial({color:'#e8684b'}));fin.position.set(sx,.20,0);sh.add(fin)}
sh.position.set(0,.28,0);g.add(sh);shuttleRef=sh}
g.position.set(mod.gx*2,0,mod.gz*2)
return g}

function initScene(canvas,bodyId){
disposeRenderer()
let pal=PALETTE[bodyId]||PALETTE.moon
ren=new T.WebGLRenderer({canvas,antialias:true})
ren.setPixelRatio(Math.min(devicePixelRatio||1,2))
ren.setClearColor(pal.sky,1)
sc=new T.Scene()
cam3=new T.PerspectiveCamera(44,Math.max(1,canvas.clientWidth)/Math.max(1,canvas.clientHeight),.2,180)
ray3=new T.Raycaster()
sc.add(new T.HemisphereLight(0xd9ecff,0x2a2433,.95))
let sunL=new T.DirectionalLight(pal.sunCol,1.55);sunL.position.set(16,22,12);sc.add(sunL)
let bIdx=BODIES.indexOf(bodyId);let seedNum=(bIdx>=0?bIdx+1:1)*3.17
let geo=new T.PlaneGeometry(38,38,52,52);geo.rotateX(-Math.PI/2)
let pos=geo.attributes.position,cols=[],c1=new T.Color(pal.g1),c2=new T.Color(pal.g2)
for(let i=0;i<pos.count;i++){
let x=pos.getX(i),z=pos.getZ(i),h=terHeight(x,z,seedNum)
pos.setY(i,h)
let col=c1.clone().lerp(c2,Math.min(1,Math.max(0,.45-h*.35+((i*17)%11)*.02)))
cols.push(col.r,col.g,col.b)}
geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals()
let ter=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}))
sc.add(ter)
let grid=new T.GridHelper(14,7,0x6dc7e8,0x345170);grid.position.y=.02;sc.add(grid)
hoverMat=new T.MeshBasicMaterial({color:0x62f5c0,transparent:true,opacity:.35,side:T.DoubleSide})
hoverMesh=new T.Mesh(new T.PlaneGeometry(1.88,1.88),hoverMat);hoverMesh.rotation.x=-Math.PI/2;hoverMesh.position.y=.04;hoverMesh.visible=false;sc.add(hoverMesh)
let stArr=[]
for(let i=0;i<360;i++){
let th=((i*7919)%3600)/3600*Math.PI*2,ph=Math.acos(2*((i*104729)%1000)/1000-1),rr=85
stArr.push(rr*Math.sin(ph)*Math.cos(th),Math.abs(rr*Math.cos(ph))+4,rr*Math.sin(ph)*Math.sin(th))}
let stGeo=new T.BufferGeometry();stGeo.setAttribute('position',new T.Float32BufferAttribute(stArr,3))
sc.add(new T.Points(stGeo,new T.PointsMaterial({color:0xeaf4ff,size:.55})))
if(pal.orb){
let orb=new T.Mesh(new T.SphereGeometry(5.6,24,18),new T.MeshLambertMaterial({color:pal.orb,emissive:'#1d5885',emissiveIntensity:.65}))
orb.position.set(-18,12,-48);sc.add(orb)}
rootGroup=new T.Group();sc.add(rootGroup)
modGroup=new T.Group();rootGroup.add(modGroup)}

function rebuildModules(col,bodyId){
if(!modGroup||!rootGroup)return
rootGroup.remove(modGroup)
modGroup.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}})
modGroup=new T.Group();rootGroup.add(modGroup);spinParts=[];shuttleRef=null
if(!col)return
let pal=PALETTE[bodyId]||PALETTE.moon
for(let m of col.modules||[])modGroup.add(buildModuleMesh(m,pal.g1))}

function getColony(bodyId,isSandbox){
if(isSandbox)return sandboxCols[bodyId]||null
return typeof s!=='undefined'&&s.colonies?s.colonies[bodyId]||null:null}

function syncCamera(){
if(!cam3||!ren)return
let cvEl=ren.domElement,w=Math.max(240,cvEl.clientWidth),h=Math.max(180,cvEl.clientHeight)
if(cvEl.width!==Math.round(w*ren.getPixelRatio())||cvEl.height!==Math.round(h*ren.getPixelRatio()))ren.setSize(w,h,false)
cam3.aspect=w/h;cam3.updateProjectionMatrix()
cam3.position.set(dist*Math.cos(pitch)*Math.sin(yaw),dist*Math.sin(pitch),dist*Math.cos(pitch)*Math.cos(yaw))
cam3.lookAt(0,.4,0)}

function open(initialBody='moon',forceSandbox=false){
activeBody=BODIES.includes(initialBody)?initialBody:'moon'
let canOwn=typeof own==='function'&&own()&&!forceSandbox
let isSandbox=!canOwn
if(typeof MayorOnboarding!=='undefined')MayorOnboarding.mark('space')
box('Космические колонии (3D)','<div id=colonyDeck></div>')
let deck=document.querySelector('#colonyDeck')
let renderDeck=()=>{
let col=getColony(activeBody,isSandbox)
let st=col?E.colonyStats(col,activeBody):null
let bodyDef=Space.BODY_BY_ID?.[activeBody]||{name:activeBody,au:1}
let cashTxt=isSandbox?'Песочница (бесплатно)':((typeof cur==='function'?cur().cash:0)+' ◈')
let bHtml=BODIES.map(bid=>{
let b=Space.BODY_BY_ID?.[bid],has=!!getColony(bid,isSandbox)
return `<button type=button class="pillBtn colBodyBtn ${bid===activeBody?'on':''}" data-body="${bid}">${has?'● ':'○ '}${b?.name||bid}</button>`}).join('')
const stores=c=>'⛏ '+(c.storage.ore||0)+' руды · '+(c.storage.he3||0)+' He-3 · '+(c.storage.fuel||0)+' топл.'
let stHtml=(col?`<span>⚡ ${st.power>=0?'+':''}${st.power}</span><span>👩‍🚀 ${st.crew}</span><span class=colSupply>${stores(col)}</span>`:`<span>${bodyDef.name} ·</span>`)+`<span class=colCash>${cashTxt}</span>`
let dockHtml=''
if(!col){
let tNow=!isSandbox&&typeof cur==='function'?cur():null
let landedHere=tNow?.mission&&['landed','loaded'].includes(tNow.mission.phase)&&(tNow.mission.body||'moon')===activeBody
let fCost=isSandbox||landedHere&&activeBody==='moon'?0:180
dockHtml=`<button type=button id=colFoundBtn class="pillBtn action" style="flex:1 1 auto;padding:11px">🚀 Основать аванпост · ${bodyDef.name} (${fCost?fCost+' ◈':'бесплатно'})</button>`
}else{
dockHtml=Object.entries(E.COLONY_MODULES).map(([mk,md])=>`<button type=button class="colModBtn ${!removeMode&&selectedMod===mk?'on':''}" data-mod="${mk}"><b>${md.name} · ${isSandbox?0:md.cost} ◈</b><span>⚡ ${md.solar?Math.round(md.power*st.solarFactor):md.power} · ${md.desc}</span></button>`).join('')
+`<button type=button class="colModBtn ${removeMode?'on':''}" id=colRemoveMode><b>🧹 Снос / осмотр</b><span>Вернуть 50% стоимости модуля</span></button>`}
deck.innerHTML=`<div id=colonyTop><div id=colonyBodies>${bHtml}</div><div id=colonyStats class=sfsReadout>${stHtml}${col?` <button type=button id=colShipBtn class="pillBtn action" style="margin-left:6px">🚀 Отправить груз</button>`:''}</div></div><div id=colonyStage><canvas id=colonyCanvas></canvas><div id=colonyHint>${col?(removeMode?'Нажми на построенный модуль, чтобы разобрать':'Выбери модуль внизу и нажми на свободную клетку сетки 7×7'):'Основай первый жилой купол и солнечную ферму на поверхности'}</div></div><div id=colonyDock>${dockHtml}</div>`
const counters=deck.querySelector('#colonyStats')
const spec=JSON.stringify(col?.modules)
counters.sync=op=>{
 if(isSandbox||op==='colony')return
 const latest=getColony(activeBody,false)
 if(spec!==JSON.stringify(latest?.modules)){renderDeck();return}
 counters.querySelector('.colCash').textContent=cur().cash+' ◈'
 if(latest)counters.querySelector('.colSupply').textContent=stores(latest)
}
let cvEl=document.querySelector('#colonyCanvas')
initScene(cvEl,activeBody)
rebuildModules(col,activeBody)
deck.querySelectorAll('.colBodyBtn').forEach(b=>{b.onclick=()=>{activeBody=b.dataset.body;renderDeck()}})
deck.querySelectorAll('[data-mod]').forEach(b=>{b.onclick=()=>{removeMode=false;selectedMod=b.dataset.mod;renderDeck()}})
let rmB=document.querySelector('#colRemoveMode');if(rmB)rmB.onclick=()=>{removeMode=!removeMode;renderDeck()}
let fBtn=document.querySelector('#colFoundBtn')
if(fBtn)fBtn.onclick=async()=>{
if(isSandbox){sandboxCols[activeBody]={body:activeBody,owner:'sandbox',modules:[{gx:0,gz:0,kind:'hab'},{gx:1,gz:0,kind:'solar'}],storage:{ore:8,he3:3,fuel:5},totalShipped:0};if(typeof WorldAudio!=='undefined')WorldAudio.play('build');renderDeck();return}
if(await act('colony','found',activeBody)){note('Аванпост основан · '+bodyDef.name);renderDeck()}}
let shBtn=document.querySelector('#colShipBtn')
if(shBtn)shBtn.onclick=async()=>{
if(isSandbox){let c0=sandboxCols[activeBody];if(c0){c0.storage.ore=0;c0.storage.he3=0;shuttleAnim=1;if(typeof WorldAudio!=='undefined')WorldAudio.play('launch');note('Грузовой челнок отправлен на Селену!');setTimeout(renderDeck,450)}return}
if(await act('colony','ship',activeBody)){shuttleAnim=1;if(typeof WorldAudio!=='undefined')WorldAudio.play('launch');note('Груз колонии доставлен на Селену!');renderDeck()}}
const pickCell=(clientX,clientY)=>{
if(!cam3||!ray3||!cvEl)return null
let r=cvEl.getBoundingClientRect()
ray3.setFromCamera({x:((clientX-r.left)/r.width)*2-1,y:1-((clientY-r.top)/r.height)*2},cam3)
let hit=new T.Vector3()
if(!ray3.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),hit))return null
let gx=Math.round(hit.x/2),gz=Math.round(hit.z/2)
if(gx<-3||gx>3||gz<-3||gz>3)return null
return {gx,gz}}
cvEl.onpointerdown=e=>{cvEl.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);dragMoved=0}
cvEl.onpointermove=e=>{
if(ptrs.has(e.pointerId)){
let [px,py]=ptrs.get(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY])
let dx=e.clientX-px,dy=e.clientY-py;dragMoved+=Math.hypot(dx,dy)
if(dragMoved>4){yaw-=dx*.008;pitch=Math.max(.22,Math.min(1.42,pitch+dy*.007));return}}
let cell=pickCell(e.clientX,e.clientY),cNow=getColony(activeBody,isSandbox)
hoverCell=cell
if(hoverMesh&&cell&&cNow){
let occ=cNow.modules.some(m=>m.gx===cell.gx&&m.gz===cell.gz)
hoverMesh.visible=true;hoverMesh.position.set(cell.gx*2,.04,cell.gz*2)
hoverMat.color.setHex(removeMode?(occ?0xff6d5a:0x4a5b70):(occ?0xff6d5a:0x62f5c0))
}else if(hoverMesh)hoverMesh.visible=false}
cvEl.onpointerup=async e=>{
if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId)
if(dragMoved>6)return
let cell=pickCell(e.clientX,e.clientY),cNow=getColony(activeBody,isSandbox)
if(!cell||!cNow)return
let occ=cNow.modules.some(m=>m.gx===cell.gx&&m.gz===cell.gz)
if(removeMode){
if(!occ)return
if(isSandbox){if(cNow.modules.length<=1)return note('Нельзя удалить последний модуль');cNow.modules=cNow.modules.filter(m=>!(m.gx===cell.gx&&m.gz===cell.gz));if(typeof WorldAudio!=='undefined')WorldAudio.play('remove');renderDeck();return}
if(await act('colony','remove',{body:activeBody,gx:cell.gx,gz:cell.gz}))renderDeck()
}else{
if(occ)return note('Клетка уже занята')
if(isSandbox){cNow.modules.push({gx:cell.gx,gz:cell.gz,kind:selectedMod});cNow.storage.ore+=4;cNow.storage.he3+=1;if(typeof WorldAudio!=='undefined')WorldAudio.play('build');renderDeck();return}
if(await act('colony','build',{body:activeBody,gx:cell.gx,gz:cell.gz,kind:selectedMod}))renderDeck()}}
cvEl.onwheel=e=>{e.preventDefault();dist=Math.max(8,Math.min(28,dist*Math.exp(e.deltaY*.001)))}
let prevT=performance.now()
const loop=now=>{
if(!document.querySelector('#colonyCanvas')){disposeRenderer();return}
animId=requestAnimationFrame(loop)
let dt=Math.min(.08,(now-prevT)/1000);prevT=now
for(let sp of spinParts)sp.m.rotation[sp.axis]+=dt*sp.spd
if(shuttleRef){
if(shuttleAnim>0){shuttleAnim=Math.max(0,shuttleAnim-dt*.32);let lift=Math.sin((1-shuttleAnim)*Math.PI)*9;shuttleRef.position.y=.28+lift}
else shuttleRef.position.y=.28}
syncCamera()
ren.render(sc,cam3)}
animId=requestAnimationFrame(loop)}
renderDeck()}

if(typeof dlg!=='undefined'){
dlg.addEventListener('close',()=>{if(!dlg.open){disposeRenderer();dlg.querySelector('#colonyCanvas')?.remove()}})}
return {open,dispose:disposeRenderer,BODIES}})()
function openColony(bodyId='moon',sandbox=false){Colony3D.open(bodyId,sandbox)}
