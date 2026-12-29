// Assembly hall. Static lighting on architectural panels keeps the scene
// affordable on a phone. Only visible bays behind the vehicle are drawn.
const Vab3D=(()=>{
 const T=THREE,C=Space.CELL_M,pi=Math.PI,tau=pi*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v))
 const ray=new T.Raycaster(),cursor=new T.Vector2(),plane=new T.Plane(),hit=new T.Vector3()
 let renderer,scene,cam,hall,arcade,platform,ship,markers,focus,axis,ghost
 let bays=[],textures=[],materials=[],motion=[],lightRed,lightMint,dpr=0
 let sig='',modelKey='',key='',yaw=.26,pitch=.115,zoom=1,pan=0,distance=0,centre=0,w=0,h=0,moving=true
 const keep=m=>(materials.push(m),m)
 const lamp=color=>keep(new T.MeshBasicMaterial({color}))
 const alloy=(color,metalness=.3)=>keep(new T.MeshStandardMaterial({color,metalness,roughness:.56}))
 function texture(width,height,draw){
  const c=document.createElement('canvas')
  c.width=width;c.height=height;draw(c.getContext('2d'),width,height)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.push(t);return t
 }
 function bayTexture(type){
  return texture(512,2048,(g,w,h)=>{
   const rect=(color,x,y,a,b)=>{g.fillStyle=color;g.fillRect(x,y,a,b)}
   const bg=g.createLinearGradient(0,0,w,0)
   for(const [x,c] of [[0,'#162234'],[.16,'#2e3e51'],[.37,'#405063'],[.6,'#3a4d61'],[1,'#172533']])bg.addColorStop(x,c)
   rect(bg,0,0,w,h)
   for(let i=0;i<h;i+=8){
    rect('#10223377',0,i,w,2);rect('#a1b9c429',0,i+2,w,1)
   }
   const shine=g.createLinearGradient(0,0,w,0)
   for(const [x,c] of [[0,'#263e50'],[.18,'#9bbec8'],[.7,'#83aec6'],[1,'#163144']])shine.addColorStop(x,c)
   for(let i=0;i<8;i++){
    const y=i*256
    rect('#10192b',0,y,w,17);rect('#5b7085',0,y+17,w,5);rect('#1e2c3b',0,y+22,w,8)
    rect('#172233',0,y+216,w,32);rect('#52677a',0,y+216,w,3)
    rect('#efae54',37,y+224,80,5)
    if((i+type)%3===1||type===1&&i<3){
     rect('#142030',36,y+45,440,148)
     rect(shine,43,y+51,426,135)
     for(let k=0;k<6;k++){
      const x=43+k*71
      rect((k+i)%4===1?'#86aac6b0':'#253e5455',x,y+51,70,135)
      rect('#18263c',x,y+51,7,135)
      rect('#e1f9ff55',x+8,y+51,2,135)
     }
     rect('#1e3445',43,y+109,426,8)
     const halo=g.createRadialGradient(236,y+99,1,246,y+99,220)
     halo.addColorStop(0,'#acecff3d');halo.addColorStop(1,'#7dc6fb00')
     rect(halo,0,y-10,w,265)
    }else if(type===1&&i===5||type===2&&i===2){
     rect('#203549',35,y+51,442,144)
     rect('#7994a9',35,y+51,7,144)
     g.fillStyle='#8299ad';g.font='900 104px Arial';g.fillText('0'+(type+1),70,y+160)
     g.font='bold 26px Arial';g.fillStyle='#a0b3c8';g.fillText('S E L E N E',238,y+115)
     rect('#dfad60',241,y+136,142,8)
    }else{
     rect('#22374b',57,y+48,40,143)
     rect('#7892a0',58,y+48,3,143)
     for(let j=0;j<22;j++)rect('#13243a',365,y+63+j*5,79,2)
    }
    if(i===7){
     rect('#1e2c3d',170,y+130,188,129);rect('#273945',181,y+135,164,122)
     rect('#0c1b2e',261,y+135,5,122);rect('#95e4dc',241,y+117,46,7)
     for(let j=0;j<2;j++)rect('#a0bcc8',201+80*j,y+169,45,30)
    }
   }
   for(const u of [5,462]){
    rect('#112335',u,0,42,h);rect('#788e9d',u+4,0,4,h);rect('#394e62',u+11,0,20,h)
    for(let i=0;i<8;i++){
     rect('#0d2434',u+13,i*256+23,15,179)
     rect('#a7d9eb',u+17,i*256+28,7,172)
    }
   }
  })
 }
 function floorTexture(){
  const t=texture(1024,1024,(g,w,h)=>{
   g.fillStyle='#253749';g.fillRect(0,0,w,h)
   for(let u=0;u<w;u+=256)for(let v=0;v<h;v+=256){
    g.strokeStyle='#182536';g.lineWidth=3;g.strokeRect(u,v,256,256)
    g.strokeStyle='#465a6c';g.lineWidth=1;g.strokeRect(u+2,v+2,252,252)
    for(const x of [14,242])for(const y of [14,242]){
     g.fillStyle='#122433';g.fillRect(u+x-3,v+y-2,6,5)
    }
   }
   for(let i=0;i<2;i++){
    g.fillStyle='#daa756';g.fillRect(16,0,5,h)
    g.fillStyle='#162536';g.fillRect(42,0,27,h)
    for(let j=0;j<256;j++){g.fillStyle='#3d5165';g.fillRect(45,4*j,21,1)}
    g.translate(w,0);g.rotate(pi*.5)
   }
  })
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(52,52)
  return t
 }
 function model(parent,geometry,mat,x,y,z){
  const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);parent.add(o);return o
 }
 // Only the sections behind the ship are visible. Batch rails and
 // work lights per section without losing individual section culling.
 function batchBoxes(group){
  const buckets=new Map(),m=new T.Matrix4()
  for(const item of group.children)if(item.geometry?.isBoxGeometry||item.geometry?.type==='BoxGeometry'){
   if(!buckets.has(item.material))buckets.set(item.material,[])
   buckets.get(item.material).push(item)
  }
  for(const [mat,bucket] of buckets){
   if(bucket.length<2)continue
   const inst=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,bucket.length)
   for(const [i,item] of bucket.entries()){
    const {width,height,depth}=item.geometry.parameters
    item.updateMatrix()
    m.copy(item.matrix).scale(new T.Vector3(width,height,depth))
    inst.setMatrixAt(i,m)
    item.removeFromParent();item.geometry.dispose()
   }
   group.add(inst)
  }
 }
 function architecture(){
  hall=new T.Group();scene.add(hall)
  const floor=keep(new T.MeshStandardMaterial({map:floorTexture(),roughness:.65,metalness:.4}))
  const steel=alloy(0x374b64),dark=alloy(0x15202e),brass=alloy(0xb8792c)
  const white=lamp(0xd8fbff),amber=lamp(0xf2ac58)
  model(hall,new T.PlaneGeometry(824,824),floor,0,0,0).rotation.x=-pi/2
  const wall=[0,1,2].map(i=>keep(new T.MeshBasicMaterial({map:bayTexture(i)})))
  // Eight 6 m levels per panel. Upper tier is for oversize stacks.
  const n=16,R=28,width=2*R*Math.tan(pi/n)
  arcade=new T.Group();hall.add(arcade)
  // Overhead girders and skylights close the roof in a low-angle view.
  const lid=model(arcade,new T.CircleGeometry(R+1,48),dark,0,95.8,0)
  lid.rotation.x=pi/2
  for(let k=-4;k<=4;k++){
   const x=6*k,len=2*Math.sqrt(R*R-x*x)
   model(arcade,new T.BoxGeometry(.62,1.26,len),steel,x,95,0)
   for(let s of [-1,1])model(arcade,new T.BoxGeometry(.31,.09,len*.34),white,x,94.29,s*len*.25)
  }
  batchBoxes(arcade)
  for(let j=0;j<n;j++){
   const bay=new T.Group(),a=tau*j/n
   bay.rotation.y=a;bay.userData.az=a;arcade.add(bay);bays.push(bay)
   const rail=(x,y,z,w,h,d,m=steel)=>model(bay,new T.BoxGeometry(w,h,d),m,x,y,z-R)
   for(let k=0;k<2;k++)model(bay,new T.PlaneGeometry(width+.04,48),wall[j%3],0,24+k*48,-R)
   rail(width/2,48,.31,.65,96,.75,dark)
   rail(width/2,48,.73,.41,96,.14,steel)
   for(let k=1;k<=6;k++){
    let y=k*12+.15
    rail(0,y,.92,width-.72,.32,1.74,dark)
    rail(0,y+1.05,1.76,width-.7,.057,.066,brass)
    rail(width/2,y-5,.86,.106,6.7,.066,white)
    rail(0,y-.17,1.74,4,.09,.083,k%2===0?amber:white)
   }
   batchBoxes(bay)
  }
  platform=new T.Group();hall.add(platform)
  for(const [a,b,y,thick,m] of [[6.75,7,.125,.25,dark],[6.18,6.75,.32,.14,steel],[6.16,6.16,.405,.045,amber],[6.16,6.16,.483,.11,dark],[5.88,6.16,.628,.18,steel],[5.82,5.82,.732,.028,dark]]){
   model(platform,new T.CylinderGeometry(a,b,thick,96),m,0,y,0)
  }
  for(const [r,s,m] of [[5.34,5.47,amber],[4.88,4.955,steel],[2.9,3,steel],[7.52,7.61,brass]]){
   model(platform,new T.RingGeometry(r,s,112),m,0,r>7?.018:.751,0).rotation.x=-pi/2
  }
  const grad=texture(256,256,g=>{
   const c=g.createRadialGradient(128,128,26,128,128,126)
   c.addColorStop(0,'#00040b');c.addColorStop(.65,'#00071291');c.addColorStop(1,'#00132200')
   g.fillStyle=c;g.fillRect(0,0,256,256)
  })
  const shade=keep(new T.MeshBasicMaterial({map:grad,transparent:true,depthWrite:false}))
  model(platform,new T.PlaneGeometry(11.4,11.4),shade,0,.759,0).rotation.x=-pi/2
  for(let i=0;i<24;i++){
   const a=i*tau/24
   const o=model(platform,new T.BoxGeometry(.64,.085,.23),i%3?steel:white,Math.sin(a)*5.51,.761,Math.cos(a)*5.51)
   o.rotation.y=a
  }
  batchBoxes(platform)
 }
 function init(canvas){
  if(!canvas||renderer)return
  try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}catch{return}
  scene=new T.Scene();scene.background=new T.Color(0x122032);scene.fog=new T.FogExp2(0x14263b,.006)
  cam=new T.PerspectiveCamera(35,1,.084,1040)
  scene.add(new T.HemisphereLight(0xcce7ff,0x435672,1.38))
  for(const [color,power,X,Y,Z] of [[0xffecd1,2.16,15,17,18],[0x8dc6ff,1.98,-14,12,-17],[0xadcaff,.57,-14,6,8]]){
   const light=new T.DirectionalLight(color,power)
   light.position.set(X,Y,Z);scene.add(light)
  }
  architecture()
  const beam=color=>keep(new T.LineBasicMaterial({color,depthTest:false,transparent:true,opacity:.86}))
  lightRed=beam(0xff836e);lightMint=beam(0x68ffd2)
  ghost=keep(new T.MeshBasicMaterial({color:0x7df7cf,transparent:true,opacity:.42,depthWrite:false}))
  markers=new T.Group();scene.add(markers)
  const dot=(geometry,color)=>{
   const o=model(markers,geometry,keep(new T.MeshBasicMaterial({color,depthTest:false,transparent:true})),0,0,0)
   o.renderOrder=96;return o
  }
  focus=dot(new T.SphereGeometry(.34,20,14),0xffc24e)
  axis=dot(new T.ConeGeometry(.27,.72,16),0xff79ba)
  axis.rotation.x=pi
 }
 function orbit(dx,dy){
  yaw+=dx*.007
  pitch=cl(pitch+dy*.006,-.38,.85)
 }
 function zoomBy(f){zoom=cl(zoom*f,.52,5)}
 function panBy(dy){pan=cl(pan+dy*Math.max(.01,distance*.67/Math.max(h,1)),-52,52)}
 function resetView(bp,keep=false){
  pan=0;zoom=1
  if(!keep){yaw=.26;pitch=.115;distance=0}
 }
 function frame(st,width,height,dt){
  const ratio=Math.min(window.devicePixelRatio||1,navigator.maxTouchPoints?1.65:2)
  if(w!==width||h!==height||dpr!==ratio){
   w=width;h=height;dpr=ratio
   renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);distance=0
  }
  const {left=0,right=0,top=0,bottom=0}=st.insets||{}
  const xw=Math.max(w-left-right,128),yh=Math.max(h-top-bottom,110)
  const size=Space.extent(st.bp),r=Math.max(size.radius,st.cutaway&&size.cover?size.cover.width*1.42:0)*C
  const tower=Math.max(6,size.height+1),scale=Math.max(tower*h/yh,(2*r+1)*h/xw)
  const goal=cl(scale*1.78/zoom,Math.max(2.7,r*1.36),270)
  const y=pan-(size.top+size.bottom)*C/2-.37
  const k=distance?Math.min(1,1-Math.exp(-dt*14)):1
  distance+=(goal-distance)*k
  centre+=(y-centre)*k
  moving=Math.abs(goal-distance)>.005||Math.abs(centre-y)>.005
  if(!moving){distance=goal;centre=y}
  cam.setViewOffset(w,h,(right-left)/2,(bottom-top)/2,w,h)
  // Keep the lens out of the floor on orbit and after zooming.
  const floor=-size.bottom*C-.76
  const py=Math.max(centre+Math.sin(pitch)*distance,floor+.89)
  cam.position.set(Math.sin(yaw)*Math.cos(pitch)*distance,py,Math.cos(yaw)*Math.cos(pitch)*distance)
  cam.lookAt(0,Math.max(centre,floor+.23),0)
  scene.fog.density=.38/(distance+18)
  hall.position.y=floor
  // Fit the far wall to the complete lens, including the part behind
  // the drawers. A wide phone sees past the ends of a fixed 28 m set.
  // Keep the floor, launch table and vehicle at their metric scale.
  const wide=Math.max(1,distance*Math.tan(cam.fov*pi/360)*w/h*1.12/28)
  const high=Math.max(1,Math.sqrt(wide),(centre-floor+distance*.37)/90)
  arcade.scale.set(wide,high,wide)
  platform.scale.x=platform.scale.z=cl((Math.max(size.radius*C,1.15)+1.27)/5.32,.47,2.28)
  for(const bay of bays)bay.visible=Math.cos(bay.userData.az-yaw)>-.23
 }
 function cast(clientX,clientY,canvas){
  if(!cam||!canvas)return false
  const r=canvas.getBoundingClientRect()
  cursor.set((clientX-r.left)*2/r.width-1,1-(clientY-r.top)*2/r.height)
  ray.setFromCamera(cursor,cam)
  return Math.abs(cursor.x)<=1&&Math.abs(cursor.y)<=1
 }
 function screenToGrid(X,Y,canvas,id){
  if(!cast(X,Y,canvas))return {inside:false}
  const d=E.partById[id]||E.partById.t_lg
  plane.normal.set(Math.sin(yaw),0,Math.cos(yaw))
  if(!ray.ray.intersectPlane(plane,hit))return {inside:false}
  return {inside:true,gx:hit.x/C-d.w/2,gz:hit.z/C-d.w/2,gy:-hit.y/C-d.h/2}
 }
 function hitPart(X,Y,canvas,bp){
  if(!ship||!cast(X,Y,canvas))return -1
  for(const h of ray.intersectObjects(ship.children,true)){
   let i=-1
   for(let p=h.object;p;p=p.parent){
    if(!p.visible){i=-1;break}
    if(p.userData.partIdx!=null)i=p.userData.partIdx
   }
   if(i>=0&&i<bp.length)return i
  }
  return -1
 }
 function discard(o){
  if(!o)return
  o.traverse(p=>{
   p.geometry?.dispose()
   if(p.isInstancedMesh)p.dispose()
  })
  o.removeFromParent()
 }
 function render(canvas,st,dt=.033){
  if(renderer&&renderer.domElement!==canvas)dispose()
  init(canvas)
  if(!renderer)return false
  const bp=st.bp,preview=st.preview||[],model=bp.map(p=>p.join()).join('|')+'|'+preview.join(',')
  const ids=model+'|'+!!st.cutaway
  const frameTime=cl(dt||1/60,.001,.1)
  frame(st,Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight),frameTime)
  if(sig!==ids){
   // Keep each leaf's actual position when reversing the cutaway, even
   // mid-motion. The new assembly can have a different motor shroud.
   const split=ship&&modelKey===model
   const leaves=new Map()
   if(split)for(const node of ship.children)for(const c of node.children){
    if(c.name.endsWith(' fairing'))leaves.set(node.userData.partIdx+c.name,c.position.clone())
   }
   discard(ship);sig=ids;modelKey=model;key='';motion=[]
   ship=Flight3D.buildRocketGroup(bp,{editor:true,cutaway:st.cutaway,pivotX:0,pivotY:0,pivotZ:0})?.grp||new T.Group()
   for(const node of ship.children){
    const i=node.userData.partIdx
    if(i===undefined)continue
    if(preview.includes(i))node.traverse(o=>{if(o.isMesh)o.material=ghost})
    else if(split){
     for(const c of node.children){
      const prev=leaves.get(i+c.name)
      if(prev)motion.push({node:c,start:c.position.clone(),dir:prev.sub(c.position),t:0})
     }
    }else if(st.join?.includes(i)){
     const d=E.partById[bp[i][0]]
     const place=(o,dir)=>motion.push({node:o,start:o.position.clone(),dir,t:0})
     if(d.isFairing){
      // The two halves close around the payload from opposite sides.
      for(const c of node.children)if(c.name.endsWith(' fairing')){
       place(c,new T.Vector3((c.name.startsWith('Port')?-1:1)*d.cover*C*.72,0,0))
      }
     }else{
      const delta=node.position.clone();delta.y=0
      if(delta.lengthSq()<.01){
       if(d.isChute)delta.set(0,1.3,0)
       else delta.set(1,.027,-.3).normalize().multiplyScalar(Math.min(4.81,1.85+d.w*C*.75))
      }else delta.normalize().multiplyScalar(2.92)
      place(node,delta)
     }
    }
   }
   scene.add(ship)
  }
  for(const f of motion){
   f.t=Math.min(1,f.t+frameTime*2.56)
   const u=f.t*f.t*(3-2*f.t)
   f.node.position.copy(f.start).addScaledVector(f.dir,1-u)
   if(f.t<1)moving=true
  }
  const markerKey=st.selectedIdx+'|'+[...st.bad].join()
  if(markerKey!==key){
   for(const o of [...markers.children])if(o.isLineSegments)discard(o)
   for(let i=0;i<bp.length;i++){
    const bad=st.bad.has(i)
    if(!bad&&st.selectedIdx!==i)continue
    const {def:d,gx,gy,gz}=Space.pack(bp[i])
    const size=d.w*C+.095
    const geo=new T.BoxGeometry(size,d.h*C+.095,size)
    const line=new T.LineSegments(new T.EdgesGeometry(geo),bad?lightRed:lightMint)
    geo.dispose()
    line.position.set((gx+d.w/2)*C,-(gy+d.h/2)*C,(gz+d.w/2)*C)
    line.renderOrder=92;markers.add(line)
   }
   key=markerKey
  }
  focus.visible=axis.visible=!!st.showCoM
  if(st.showCoM){focus.position.y=-st.comY*C;axis.position.y=-st.thrustY*C}
  renderer.render(scene,cam)
  return true
 }
 function dispose(){
  discard(scene)
  for(const mat of materials)mat.dispose()
  for(const tx of textures)tx.dispose()
  renderer?.dispose()
  renderer=scene=cam=hall=arcade=platform=ship=markers=lightMint=lightRed=ghost=axis=focus=null
  sig=key=modelKey='';distance=dpr=w=h=0;materials=[];textures=[];bays=[];motion=[]
 }
 return {init,render,orbit,zoomBy,panBy,resetView,screenToGrid,hitPart,dispose,busy:()=>moving}
})()
