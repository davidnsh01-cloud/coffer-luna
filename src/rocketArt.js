// SELENE launch vehicles. The editor, pad, vacuum scene and separated
// assemblies share the same graded surfaces, datum planes and paint.
const RocketArt=(()=>{
 const T=THREE,pi=Math.PI,tau=pi*2
 const skins=new Map()
 const material=(color,metalness=.24,roughness=.46,options={})=>new T.MeshStandardMaterial({color,metalness,roughness,...options})
 const paint={
  pearl:material(0xeff3fa,.13,.32),chalk:material(0xbfcddb,.24,.53),silver:material(0xb8c4d1,.5,.31),
  frame:material(0x425269,.39,.44),ink:material(0x17263a,.28,.37),rubber:material(0x0e1727,.07,.67),
  copper:material(0xd28241,.44,.34),gold:material(0xffac35,.28,.33),orange:material(0xec5c23,.12,.39),
  blue:material(0x126fa0,.24,.31),sky:material(0x74dfea,.33,.29,{emissive:0x144055}),
  glass:material(0x245785,.37,.13,{emissive:0x0e233d}),bell:material(0x3b465a,.53,.4,{side:T.DoubleSide}),
  liner:material(0xe9f0f9,.12,.41,{side:T.DoubleSide}),shield:material(0x3a302e,.12,.77),
  signal:new T.MeshBasicMaterial({color:0xa9f3ff}),seal:material(0x141922,.1,.79,{side:T.DoubleSide})
 }
 // Cylinder u=0 faces aft. Print a single, correctly oriented logotype and
 // the crescent on each flank. Stripe pitch stays constant on long tanks.
 function skin(d,kind,aspect){
  const k=kind+'/'+d.id+(kind==='shroud'?'/'+Math.min(6,Math.round(aspect*6)):'')
  if(skins.has(k))return skins.get(k)
  const c=document.createElement('canvas'),w=c.width=1024
  const h=c.height=Math.max(192,Math.min(1024,Math.round(w*aspect)))
  const g=c.getContext('2d'),booster=kind==='side',hot=kind==='solid',support=kind==='skirt'
  const accent=hot?'#e06b2b':booster?'#1da3bd':'#efa83a'
  const dark='#1c2c41',base=support?'#9aa9b9':booster?'#cfdae1':'#ecf1f5'
  const band=(y,height,color)=>{g.fillStyle=color;g.fillRect(0,y*h,w,Math.max(1,height*h))}
  band(0,1,base)
  for(let i=0;i<24;i++){
   const u=w*i/24
   g.fillStyle=i%2?'#4b50640a':'#ffffff0c';g.fillRect(u,0,w/24,h)
   g.fillStyle='#1b354328';g.fillRect(u,0,1,h);g.fillStyle='#ffffffb3';g.fillRect(u+1,0,1,h)
  }
  for(const y of [.04,.055,.9,.96]){
   band(y,.001,'#40536466')
   for(let i=0;i<64;i++){g.fillStyle='#2c405b80';g.fillRect(i*16,y*h+3,2,2)}
  }
  if(kind==='shroud'){
   band(.043,.006,'#18314b')
   band(.865,.046,dark);band(.911,.011,'#2ba6bb')
   for(const u of [w*.5,w*.075,w*.925]){
    g.save();g.translate(u,h*.41)
    const r=Math.min(82,h*.152)
    g.scale(r,r)
    g.fillStyle='#243c57';g.beginPath();g.arc(0,0,1,0,tau);g.fill()
    g.fillStyle=base;g.beginPath();g.arc(.36,-.28,.86,0,tau);g.fill()
    g.rotate(-.49)
    g.strokeStyle='#1892ad';g.lineWidth=.085
    g.beginPath();g.ellipse(.02,.13,1.3,.31,0,.32,pi*1.16);g.stroke()
    g.fillStyle=accent;g.beginPath();g.arc(.52,-.38,.24,0,tau);g.fill()
    g.restore()
    if(u===w*.5){
     g.fillStyle=dark;g.textAlign='center';g.textBaseline='middle'
     g.font='900 '+Math.round(r*.46)+'px Arial';g.fillText('S E L E N E',u,h*.69,r*3.25)
    }
   }
  }else if(support){
   for(let i=0;i<88;i++){g.fillStyle='#5c6e849e';g.fillRect(w*i/88,0,3,h)}
   band(.028,.14,dark);band(.83,.08,dark);band(.91,.04,accent)
  }else{
   const slim=aspect<.39
   band(.055,.064,dark);band(.121,.018,accent);band(.90,.025,dark)
   for(let i=0;i<12;i++){
    const u=i*w/12
    g.fillStyle=dark
    if(i%3===1)g.fillRect(u,h*.812,w/12,h*.097)
    if(i%3===2){
     g.fillStyle='#44556a';g.fillRect(u-16,h*.68,32,13)
     g.fillStyle='#bcc9cf';g.fillRect(u-14,h*.68+2,28,9)
     for(let j=0;j<4;j++){g.fillStyle='#314157';g.fillRect(u-11+6*j,h*.68+3,4,7)}
    }
   }
   for(const u of [w*.5,w*.25,w*.75,w*.089,w*.91]){
    g.fillStyle=dark;g.fillRect(u-10,h*.055,20,h*.13)
    g.fillStyle=accent;g.fillRect(u-6,h*.11,12,h*.07)
   }
   for(const u of [w*.5,w*.082,w*.92]){
    g.save();g.translate(u,h*(slim?.455:.321))
    const r=Math.min(43,h*.086)
    g.fillStyle=dark;g.beginPath();g.arc(0,0,r,0,tau);g.fill()
    g.fillStyle=base;g.beginPath();g.arc(r*.38,-r*.27,r*.81,0,tau);g.fill()
    g.fillStyle=accent;g.beginPath();g.arc(r*.62,-r*.12,r*.28,0,tau);g.fill()
    if(!slim){
     g.translate(0,h*.26)
     g.fillStyle=dark;g.textAlign='center';g.textBaseline='middle'
     g.rotate(-pi/2)
     g.font='900 '+Math.round(Math.min(63,h*.079))+'px Arial'
     g.fillText(hot?'S  /  R':booster?'S  /  L':'SELENE',0,0,h*.35)
    }
    g.restore()
   }
   for(const u of [w*.245,w*.742]){
    g.fillStyle=dark;g.fillRect(u-20,h*.29,40,7)
    g.fillStyle=accent;g.fillRect(u-20,h*.29+10,29,5)
    g.fillStyle='#556778';g.fillRect(u-16,h*.54,32,22);g.fillStyle='#d9e3ee';g.fillRect(u-14,h*.54+2,28,18)
    g.fillStyle=dark;g.font='bold 12px Arial';g.textAlign='center';g.fillText('S'+d.w,u,h*.54+15)
   }
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const result=material(0xffffff,.14,.43,{map})
  skins.set(k,result)
  return result
 }
 function add(root,geometry,m,x=0,y=0,z=0){
  const o=new T.Mesh(geometry,m);o.position.set(x,y,z);root.add(o);return o
 }
 function tube(root,top,base,h,y,m,n=40,x=0,z=0,open=false,angle=tau){
  return add(root,new T.CylinderGeometry(top,base,h,n,1,open,-pi,angle),m,x,y,z)
 }
 function box(root,w,h,l,x,y,z,m){return add(root,new T.BoxGeometry(w,h,l),m,x,y,z)}
 function form(root,profile,m,start=0,angle=tau,steps=44){
  const path=profile.map(([x,y])=>new T.Vector2(Math.max(.0001,x),y))
  return add(root,new T.LatheGeometry(path,steps,start,angle),m)
 }
 function collar(root,r,y,t,m,n=40){
  return tube(root,r,r,t,y,m,n)
 }
 function strip(root,r,a,y,width,h,depth,m){
  const node=box(root,width,h,depth,Math.sin(a)*r,y,Math.cos(a)*r,m)
  node.rotation.y=a;return node
 }
 function rod(root,from,to,r,m,n=8){
  const a=new T.Vector3(...from),b=new T.Vector3(...to)
  const o=tube(root,r,r,a.distanceTo(b),0,m,n)
  o.position.lerpVectors(a,b,.5)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
  return o
 }
 // Merge the static trim at build time. Keep transforms for folding legs,
 // nozzle gimbals, covers and individual part selection independent.
 function weld(root){
  const sets=new Map()
  for(const o of root.children)if(o.isMesh&&!o.material.transparent&&!o.name){
   const m=o.material
   if(!sets.has(m))sets.set(m,[])
   sets.get(m).push(o)
  }
  for(const [m,nodes] of sets)if(nodes.length>=2){
   const pos=[],norm=[],uv=[],index=[]
   for(const o of nodes){
    o.updateMatrix()
    const g=o.geometry.applyMatrix4(o.matrix),offset=pos.length/3
    const count=g.index?.count||g.attributes.position.count
    for(let i=0;i<count;i++)index.push(offset+(g.index?g.index.getX(i):i))
    pos.push(...g.attributes.position.array);norm.push(...g.attributes.normal.array);uv.push(...g.attributes.uv.array)
    root.remove(o);g.dispose()
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index)
   add(root,geo,m)
  }
 }
 function fins(pn,w,h,d){
  const a=new T.Shape(),large=d.fin>1
  a.moveTo(-w*.53,-h*.48);a.lineTo(w*.49,-h*(large?.43:.34));a.lineTo(w*.49,-h*.166)
  a.lineTo(-w*.36,h*.48);a.lineTo(-w*.53,h*.49);a.closePath()
  const g=new T.ExtrudeGeometry(a,{depth:.065,bevelSegments:2,steps:1,bevelSize:.024,bevelThickness:.022})
  g.translate(0,0,-.0325)
  add(pn,g,large?paint.ink:paint.pearl)
  box(pn,w*.06,h*(large?.26:.17),.122,w*.471,-h*(large?.295:.252),0,paint.orange)
  box(pn,w*.137,h*.894,.175,-w*.463,0,0,paint.frame)
  for(const i of [-1,1])box(pn,w*.174,.065,.19,-w*.438,i*h*.35,0,paint.gold)
 }
 function motor(pn,r,h,def,key,M,glow,engines,opts){
  const top=h*.5,t=top-h*.19
  tube(pn,r,r*.91,h*.124,top-h*.062,paint.frame)
  collar(pn,r*1.009,top-h*.046,Math.min(.058,h*.08),paint.chalk)
  tube(pn,r*.91,r*.79,h*.076,top-h*.162,paint.ink)
  for(let i=0;i<12;i++)strip(pn,r*.914,i*tau/12,top-h*.109,r*.078,h*.092,r*.062,paint.copper)
  const n=def.bells,mid=n===5||n===9||n===1,outer=n-Number(mid)
  const radius=r*({1:.83,2:.421,3:.411,4:.373,5:.306,9:.248}[n]||.36)
  const live=!opts.editor&&!opts.debris
  for(let j=0;j<n;j++){
   const a=outer?tau*j/outer+(outer===4?pi/4:pi/2):0
   const spread=j===outer?0:r*(n===2?.46:n===3?.51:n===4?.55:n===5?.625:.683)
   const x=Math.sin(a)*spread,z=Math.cos(a)*spread,L=h*.79,b=radius
   // Each chamber has a separate trunnion. Fixed feed plates stay put
   // even at full deflection of the outer bells in a nine-engine cluster.
   const pivot=new T.Group(),rams=[]
   pivot.name='bell:'+key+':'+j
   pivot.position.set(x,t,z);pn.add(pivot)
   tube(pn,b*.59,b*.52,L*.085,t-L*.024,paint.silver,20,x,z)
   tube(pn,b*.47,b*.47,L*.044,t-L*.071,paint.rubber,20,x,z)
   tube(pivot,b*.42,b*.29,L*.265,-L*.11,paint.copper,16)
   tube(pivot,b*.52,b*.51,L*.078,-L*.113,paint.silver,16)
   for(const angle of [a+.78,a-.78]){
    const u=Math.cos(angle)*b,v=Math.sin(angle)*b,w=Math.min(.046,b*.077)
    const anchor=[u*.78,-L*.02,v*.78],neck=[u*.39,-L*.291,v*.39]
    const bar=rod(pivot,anchor,neck,w,paint.silver)
    if(live){
     // Keep the feed end attached to the fixed plate. Extend the rod
     // to follow the neck in the rotating bell's local coordinates.
     bar.name='piston'
     const start=new T.Vector3(...anchor),end=new T.Vector3(...neck)
     rams.push({bar,start,end,rest:start.distanceTo(end)})
    }
    tube(pn,w*1.55,w*1.42,w*1.75,t-L*.014,paint.gold,10,x+anchor[0],z+anchor[2])
   }
   const steps=n>3?24:48
   // Follow the same circular sections for the shell and its bands.
   // A lower-sided, partially embedded lip used to shimmer on camera.
   form(pivot,[[b,-L],[b*.98,-L*.91],[b*.81,-L*.62],[b*.46,-L*.34],[b*.283,-L*.266],[b*.27,-L*.204]],paint.bell,0,tau,steps)
   const band=(at,r,s,h,m)=>tube(pivot,b*r,b*s,L*h,-L*at,m,steps,0,0,true)
   band(.979,.998,1.014,.051,paint.copper)
   band(.946,.999,1.005,.014,paint.silver)
   band(.58,.742,.79,.032,paint.frame)
   band(.295,.395,.427,.048,paint.seal)
   for(let k=0;k<3;k++)band(.375+.051*k,.502+.064*k,.54+.064*k,.026,paint.copper)
   for(let k=0;k<5;k++)band(.66+k*.052,.841+k*.0305,.848+k*.0305,.008,paint.frame)
   if(n<=4)for(let k=0;k<4;k++){
    const c=Math.cos(k*pi*.5+.49),s=Math.sin(k*pi*.5+.49)
    rod(pivot,[b*.39*c,-L*.136,b*.39*s],[b*.305*c,-L*.266,b*.305*s],b*.038,paint.frame)
   }
   weld(pivot)
   if(!live)continue
   const fg=new T.Group(),length=Math.max(.8,L,b*1.26)
   const throat=add(fg,new T.CircleGeometry(b*.968,steps),M.throat)
   throat.rotation.x=pi*.5
   const jet=(wide,len,m)=>{
    const a=add(fg,new T.ConeGeometry(wide*b,len*length,18,1,true),m)
    a.rotation.x=pi;a.position.y=-len*length/2;return a
   }
   const sheath=jet(1.14,4.8,M.flameOut),midJet=jet(.94,3.35,M.flameMid),core=jet(.66,2.34,M.flameCore)
   const vacCone=tube(fg,b*.938,b*3.48,length*6.45,-length*3.225,M.flameVac,steps,0,0,true)
   vacCone.visible=false
   const diamonds=[]
   if(glow)for(let i=0;i<(n>4?1:3);i++){
    const mat=new T.SpriteMaterial({map:glow,color:def.solid?0xffbf69:0xffe8c8,blending:T.AdditiveBlending,transparent:true,opacity:.76-i*.2,depthWrite:false})
    mat.userData.rocketTransient=true
    const s=new T.Sprite(mat)
    s.position.y=-length*(.56+i*.71);s.scale.setScalar(b*2.19);fg.add(s);diamonds.push(s)
   }
   fg.position.y=-L;fg.visible=false;pivot.add(fg)
   const flames=[{fg,sheath,mid:midJet,core,vacCone,diamonds,b}]
   engines.push({pivot,flames,key,rams})
  }
 }
 function leg(pn,w,h,gy,def,maxY,C,legs){
  const dim=Space.strutGeometry(def,gy,maxY)
  const pivot=new T.Group(),pin=new T.Group()
  pin.position.set(dim.pivot,dim.hinge,0)
  pn.add(pin);pin.add(pivot)
  for(const s of [-1,1]){
   box(pn,w*.48,h*.106,w*.34,-w*.32,h*.326*s,0,paint.ink)
   box(pn,w*.46,h*.055,w*.347,-w*.32,h*.316*s,0,paint.gold)
  }
  box(pn,w*.26,h*.91,w*.32,-w*.41,0,0,paint.chalk)
  tube(pn,.104,.104,.38,dim.hinge,paint.frame,16,dim.pivot).rotation.x=pi/2
  // Fixed pressure barrel with a sliding chrome ram. The painted gauge
  // bands actually disappear into the gland as the vehicle takes weight.
  const barrel=dim.folded*.69
  tube(pivot,.105,.114,barrel,barrel*.5,paint.chalk,16)
  collar(pivot,.123,barrel*.27,.29,paint.ink,16)
  for(const y of [.082,barrel*.46,barrel-.053])collar(pivot,.128,y,.065,paint.gold,16)
  collar(pivot,.105,barrel+.018,.081,paint.frame,16)
  const slider=new T.Group()
  pivot.add(slider)
  tube(slider,.068,.074,1,.5,paint.silver,14)
  const tip=new T.Group()
  tip.position.y=dim.folded;pivot.add(tip)
  const gauge=Math.min(dim.folded-.12,Math.hypot(dim.down,dim.reach)-barrel-.07)
  for(let j=0;j<5;j++)collar(tip,.077,-gauge+.074*j,.037,j%2?paint.ink:paint.orange,14)
  tube(tip,.091,.072,.31,-.23,paint.frame,16)
  collar(tip,.099,-.35,.056,paint.copper,16)
  // The braces are pinned independently to the two sides of the hardpoint.
  const braces=[]
  for(const s of [-1,1]){
   const anchor=new T.Vector3(-.084,h*.36,.19*s)
   const bar=tube(pin,.032,.046,1,.5,paint.frame,8)
   braces.push({anchor,bar})
  }
  const foot=tube(tip,C*.21,C*.35,dim.pad,0,paint.copper,28)
  foot.name='Landing foot'
  collar(foot,.30,-dim.pad*.32,.036,paint.ink,28)
  collar(foot,.151,dim.pad*.60,.041,paint.silver,20)
  tube(foot,.068,.122,.096,dim.pad,paint.frame,14)
  for(let j=0;j<6;j++)strip(foot,.17,j*pi/3,0,.032,.113,.15,paint.gold)
  weld(pivot);weld(foot);weld(tip)
  const strut={dim,pin,pivot,slider,tip,foot,barrel,braces,unfold:0}
  legs.push(strut)
  poseLeg(strut,0,0)
 }
 const endLeg=new T.Vector3(),along=new T.Vector3(),padUp=new T.Vector3()
 function poseLeg(lg,unfold,stroke,normal=null){
  const {dim,pin,pivot,barrel,slider,foot,tip}=lg
  const down=dim.down-stroke,angle=-Math.atan2(dim.reach,-down)*unfold
  const length=dim.folded+(Math.hypot(dim.reach,down)-dim.folded)*unfold
  pivot.rotation.z=angle
  slider.position.y=barrel*.93;slider.scale.y=length-slider.position.y
  tip.position.y=length
  endLeg.set(-Math.sin(angle)*length,Math.cos(angle)*length,0)
  for(const {anchor,bar} of lg.braces){
   along.copy(endLeg).multiplyScalar(.79).sub(anchor)
   bar.position.copy(anchor).addScaledVector(along,.5)
   bar.scale.y=along.length()
   bar.quaternion.setFromUnitVectors(up,along.normalize())
  }
  padUp.copy(normal||up)
  if(normal)padUp.applyAxisAngle(up,-pin.parent.rotation.y)
  padUp.applyAxisAngle(legZ,-angle)
  foot.quaternion.setFromUnitVectors(up,padUp)
 }
 const legZ=new T.Vector3(0,0,1)
 // Pressure hull panels are drawn in shell coordinates. The two
 // hatches stay in register with the front and rear curved windows.
 function cabinLivery(){
  if(skins.has('crew'))return skins.get('crew')
  const canvas=document.createElement('canvas')
  canvas.width=1152;canvas.height=320
  const g=canvas.getContext('2d')
  const box=(x,y,w,h,c,r=0)=>{
   g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)
   g.fillStyle=c;g.fill()
  }
  const base='#e6ecf2',dark='#1d354b',alloy='#8c9fac',warm='#db8428'
  box(0,0,1152,320,base)
  for(let k=0;k<24;k++){
   const x=k*48
   box(x,0,48,320,k%2?'#ffffff18':'#4e647411')
   box(x,0,1,320,'#23395428')
  }
  for(const y of [17,63,215,292]){
   box(0,y,1152,1,'#41536d77')
   for(let x=3;x<1152;x+=12)box(x,y+3,1.6,1.6,'#3f537f77')
  }
  for(let j=0;j<=6;j++){
   g.save();g.translate(192*j,0)
   if(j%3===0){
    box(-65,75,130,211,dark,28)
    box(-62,78,124,205,alloy,26)
    box(-59,81,118,199,'#f1f4f6',23)
    for(let i of [118,206]){
     box(-70,i,19,23,alloy,4);box(-69,i+7,16,9,base,2)
    }
    box(33,206,15,34,dark,4);box(38,211,6,24,warm,2)
    box(-43,211,47,8,warm);box(-43,224,41,3,dark);box(-43,231,27,2,dark)
    box(-18,263,36,6,dark,2)
   }else{
    g.beginPath();g.arc(0,216,20,0,tau);g.fillStyle=dark;g.fill()
    g.beginPath();g.arc(7,210,17,0,tau);g.fillStyle=base;g.fill()
    g.beginPath();g.arc(12,224,6,0,tau);g.fillStyle=warm;g.fill()
    g.textAlign='center';g.font='900 14px Arial';g.fillStyle=dark;g.fillText('S E L E N E',0,259)
   }
   for(const side of [-1,1]){
    box(side*83-6,46,12,35,alloy,3)
    box(side*83-5,54,10,14,dark,2)
    box(side*83-3,58,6,6,warm,1)
   }
   g.restore()
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const result=material(0xffffff,.16,.35,{map})
  skins.set('crew',result)
  return result
 }
 function capsule(pn,r,h){
  const H=h*.5
  tube(pn,r*.992,r*.992,h*.163,-H+h*.0815,paint.ink,60)
  collar(pn,r*1.002,-H+h*.085,h*.028,paint.copper,60)
  collar(pn,r,-H+h*.139,h*.02,paint.frame,60)
  tube(pn,r*.436,r,h*.74,h*.029,cabinLivery(),60)
  tube(pn,r*.396,r*.436,h*.06,h*.429,paint.chalk,60)
  tube(pn,r*.4,r*.405,h*.042,H-h*.021,paint.silver,60)
  const shell=y=>r*(1-.564*(y+.341)/.74)
  for(let j=0;j<6;j++){
   const a=j*pi/3
   // Concentric tapered arcs prevent the glass from floating above
   // the skin, or cutting into the hull at the edges of a flat panel.
   const pane=(y,v,arc,offset,m)=>{
    const shape=new T.CylinderGeometry(shell(y+v/2)+offset,shell(y-v/2)+offset,v*h,10,1,true,a-arc*.5,arc)
    add(pn,shape,m,0,y*h)
   }
   pane(.082,.168,.64,.008,paint.ink)
   pane(.082,.146,.592,.013,paint.silver)
   pane(.082,.124,.548,.018,paint.glass)
   pane(.127,.011,.492,.021,paint.sky)
   strip(pn,r*.969,a+pi/6,h*-.292,r*.121,h*.076,.041,paint.frame).rotateX(-.365)
   strip(pn,r*.985,a+pi/6,h*-.292,r*.081,h*.049,.027,paint.rubber).rotateX(-.365)
  }
 }
 function shield(pn,r,h,heavy){
  tube(pn,r*.99,r,h*.108,h*.446,paint.ink)
  tube(pn,r*.99,r,h*.35,h*.217,paint.chalk)
  for(let j=0;j<24;j++)strip(pn,r*.995,j*pi/12,h*.197,r*.095,h*.238,.026,paint.silver)
  tube(pn,r*1.018,r*1.018,h*.086,0,heavy?paint.gold:paint.copper)
  form(pn,[[.001,-h*.499],[r*.75,-h*.49],[r*.95,-h*.32],[r*1.017,-h*.164],[r*1.017,-h*.043]],paint.shield)
  for(let i=0;i<5;i++)collar(pn,r*(.15+.146*i),-h*(.496-.004*i),h*.007,paint.rubber)
 }
 function ogive(pn,r,h,y,m,angle=tau,start=0){
  const pts=[]
  for(let j=0;j<=14;j++){
   const v=j/14
   pts.push([r*Math.sqrt(Math.max(0,1-v*v))*(1-.34*v*v),y+h*v])
  }
  return form(pn,pts,m,start,angle)
 }
 function shroud(pn,cover,opts,h,C){
  const R=cover.width*C*.5,tip=opts.cap??cover.top,shoulder=opts.shoulder??cover.shoulder
  const base=h*.5,L=(cover.base-shoulder)*C,H=(shoulder-tip)*C
  const mates=opts.half?[opts.half]:[-1,1]
  for(const sign of mates){
   const skinRoot=new T.Group()
   skinRoot.name=sign>0?'Starboard fairing':'Port fairing'
   const a=sign>0?.002:pi+.002
   pn.add(skinRoot)
   if(opts.cutaway)skinRoot.position.x=sign*R*1.74
   const coat=paint.liner
   const skinMat=skin(cover.d,'shroud',L/(tau*R))
   skinMat.side=T.DoubleSide
   const shell=form(skinRoot,[[R,base],[R,base+L]],skinMat,a,pi-.004,32)
   const uv=shell.geometry.attributes.uv
   for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)*.5+(sign>0?.5:0))
   ogive(skinRoot,R,H,base+L,coat,pi-.004,a)
   for(const [y,f,m] of [[.032,.05,paint.ink],[.102,.014,paint.gold],[.86,.016,paint.silver]]){
    const yy=base+L*y
    form(skinRoot,[[R*1.005,yy],[R*1.005,yy+f*L]],m,a,pi,26)
   }
   for(const t of [a+.008,a+pi-.013])strip(skinRoot,R,t,base+L*.49,.018,L*.98,.018,paint.frame)
   for(const t of [.54,1.89]){
    const angle=sign*t
    strip(skinRoot,R*.998,angle,base+L*.644,.22,.225,.017,paint.chalk)
    strip(skinRoot,R*1.003,angle,base+L*.644,.17,.175,.024,paint.ink)
    strip(skinRoot,R*1.012,angle,base+L*.66,.157,.113,.019,paint.blue)
   }
   weld(skinRoot)
  }
 }
 function survey(pn,d,r,h,gy,maxY,C,drills,opts){
  tube(pn,r*.998,r*.998,h,0,paint.frame)
  for(const sign of [-1,1])collar(pn,r*1.008,h*.447*sign,h*.099,paint.chalk)
  for(let i=0;i<12;i++){
   const theta=i*pi/6
   strip(pn,r*.981,theta,0,r*.393,h*.58,.065,i%3===0?paint.copper:paint.gold)
   strip(pn,r*1.008,theta,-h*.202,r*.31,.035,.05,paint.ink)
  }
  collar(pn,r*1.005,h*.348,h*.04,paint.signal)
  if(opts.editor||opts.debris)return
  const bit=new T.Group(),reach=(maxY-gy-d.h*.5)*C+.5
  tube(bit,.05,.06,1,-.5,paint.silver,10)
  tube(bit,.107,.099,.07,-.928,paint.ink,16)
  tube(bit,.102,.009,.046,-.977,paint.gold,16)
  bit.position.set(r*.953,0,r*.953);bit.visible=false;pn.add(bit)
  const rail=new T.Group();rail.rotation.y=pi/4;pn.add(rail)
  box(rail,.21,.17,r*.49,0,0,r*1.16,paint.frame)
  drills.push({bit,reach})
 }
 function parachute(group,multi,M){
  const cords=[],count=multi?3:1,canopyRadius=multi?3.82:5.65,span=multi?4.2:0
  for(let i=0;i<count;i++){
   const a=i*tau/count+.27,node=new T.Group()
   node.position.set(Math.sin(a)*span,multi?11.2:10.35,Math.cos(a)*span)
   if(multi)node.rotateY(a).rotateX(.255)
   group.add(node)
   for(let j=0;j<16;j++){
    const from=tau*j/16
    const seg=new T.SphereGeometry(canopyRadius,4,10,from,tau/16,.085,pi*.505)
    const pos=seg.attributes.position
    for(let v=0;v<pos.count;v++){
     const curve=1+Math.sin(pi*(v%5)*.25)*.043
     pos.setXYZ(v,pos.getX(v)*curve,pos.getY(v)*.796,pos.getZ(v)*curve)
    }
    seg.computeVertexNormals()
    add(node,seg,j%4===0?M.chuteWhite:M.chuteRed)
    const p=new T.Vector3(-Math.cos(from)*canopyRadius,-.32,Math.sin(from)*canopyRadius).applyQuaternion(node.quaternion).add(node.position)
    cords.push(0,0,0,p.x,p.y,p.z)
   }
   weld(node)
  }
  const lines=new T.BufferGeometry()
  lines.setAttribute('position',new T.Float32BufferAttribute(cords,3))
  group.add(new T.LineSegments(lines,M.cord))
 }
 // The housing is welded once. Each outlet has its own jet axis.
 // Project a widening sheet along that local axis so that even the
 // near edge of a plume stays attached to the throat while rolling.
 function jetMaterial(){
  const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   uniforms:{strength:{value:0},clock:{value:0}},
   vertexShader:`
    varying vec2 p;
    void main(){
     vec3 mouth=(modelViewMatrix*vec4(0.,0.,0.,1.)).xyz;
     vec3 flow=modelViewMatrix[1].xyz;
     vec3 across=cross(flow,-mouth);
     across/=max(.001,length(across));
     float along=uv.y;
     p=vec2(uv.x*2.-1.,along);
     vec3 v=mouth+flow*along+across*p.x*(.081+along*.393)*length(modelViewMatrix[0].xyz);
     gl_Position=projectionMatrix*vec4(v,1.);
    }`,
   fragmentShader:`
    varying vec2 p;uniform float strength,clock;
    void main(){
     float t=p.y,x=p.x;
     float wind=sin(22.*t-clock*39.+x*4.)+.53*sin(47.*t-clock*51.-x*5.);
     x+=wind*.056*t;
     float soft=exp(-3.2*x*x)*(1.-smoothstep(.44,1.,abs(x)));
     float core=exp(-12.*x*x-4.4*t);
     float vapor=soft*(1.-smoothstep(.089,1.,t))*(.92+wind*.112);
     vec3 light=mix(vec3(.20,.63,1.),vec3(.91,.99,1.),smoothstep(.22,1.,vapor));
     gl_FragColor=vec4(light,min(1.,vapor*.95+core)*strength);
     #include <colorspace_fragment>
    }`
  })
  m.forceSinglePass=true;m.userData.rocketTransient=true
  return m
 }
 function reactionPack(grp,mount,cx,cy,cz,C,glow,editor){
  const jets=[],Y=new T.Vector3(0,1,0)
  let metal
  const unit=Math.min(1.27,.81+mount.span*.043)
  function fitting(obj,origin,axis,along){
   obj.position.copy(origin).addScaledVector(axis,along)
   obj.quaternion.setFromUnitVectors(Y,axis)
   return obj
  }
  function port(axis,sign,slot,origin,dir){
   const u=unit
   fitting(tube(metal,.046*u,.057*u,.072*u,0,paint.copper,12),origin,dir,.032*u)
   fitting(tube(metal,.081*u,.043*u,.094*u,0,paint.frame,14),origin,dir,.112*u)
   fitting(tube(metal,.084*u,.081*u,.021*u,0,paint.silver,14),origin,dir,.161*u)
   fitting(tube(metal,.068*u,.068*u,.003*u,0,paint.rubber,14),origin,dir,.174*u)
   if(editor)return
   const out=fitting(new T.Group(),origin,dir,.179*u)
   out.name='rcs:'+axis+':'+sign+':'+slot
   out.visible=false;grp.add(out)
   const jet=add(out,new T.PlaneGeometry(1,1),jetMaterial())
   jet.frustumCulled=false;jet.renderOrder=26
   const pin=new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,color:0xb7eaff,transparent:true,depthWrite:false}))
   pin.material.userData.rocketTransient=true;pin.renderOrder=27
   pin.position.y=.094;out.add(pin)
   jets.push({axis,sign,slot,out,jet,pin,unit})
  }
  for(const [slot,ring] of [mount.a,mount.tail].entries()){
   if(editor){
    // The ring joins with its host module, even during a drag preview.
    const item=editor.find(p=>(p.def.crew||p.def.fuel&&!p.def.solid)&&
     Math.abs(p.gx+p.def.w/2)<.1&&Math.abs(p.gz+p.def.w/2)<.1&&
     p.gy<=ring.y&&p.gy+p.def.h+.06>=ring.y)
    if(!item)continue
    const host=grp.children.find(node=>node.userData.partIdx===item.i)
    if(!host)continue
    metal=new T.Group();host.add(metal)
    metal.position.copy(host.position).negate()
   }else if(!metal){metal=new T.Group();grp.add(metal)}
   metal.name='RCS · manifolds'
   const height=(cy-ring.y)*C,rad=ring.r*C
   for(const side of [-1,1])for(const horizontal of [true,false]){
    const dir=new T.Vector3(horizontal?side:0,0,horizontal?0:side)
    const p=new T.Vector3(-cx*C,height,-cz*C).addScaledVector(dir,rad+.018*unit)
    fitting(box(metal,.316*unit,.232*unit,.292*unit,0,0,0,paint.ink),p,dir,-.034*unit)
    fitting(box(metal,.268*unit,.041*unit,.248*unit,0,0,0,paint.silver),p,dir,.088*unit)
    const lip=p.clone().addScaledVector(dir,.105*unit)
    const sign=side*(slot?-1:1)
    port(horizontal?2:0,horizontal?sign:-sign,slot,lip,dir)
    if(horizontal&&!slot){
     for(const z of [-1,1]){
      const d=new T.Vector3(0,0,z)
      port(1,side*z,side,p.clone().addScaledVector(dir,-.018*unit).addScaledVector(d,.145*unit),d)
     }
    }
   }
   if(editor)weld(metal)
  }
  if(!editor)weld(metal)
  return jets
 }
 function fireJets(jets,r,time,sub){
  for(const {axis,sign,out,jet,pin,unit} of jets){
   const remain=r&&r.flash[axis]===sign?r.hold[axis]-sub:0
   out.visible=remain>0
   if(!out.visible)continue
   const f=Math.min(1,remain/.092),strength=f*f*(3-2*f)
   const age=time+axis*.3
   const len=(1.91+unit*.86)*(.89+.106*Math.sin(age*45)+.34*(1-f))
   jet.scale.set(unit*(1.29+.36*(1-f)),len,1)
   const u=jet.material.uniforms
   u.strength.value=strength;u.clock.value=age%40
   pin.material.opacity=.91*strength;pin.scale.setScalar((.84+.067*Math.cos(age*54))*unit)
  }
 }
 function build(parts,opts,M,glow){
  const P=E.partById,C=E.CELL_M,shape=Space.extent(parts)
  if(!parts.length)return null
  let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity
  let minY=opts.half?opts.cap:!opts.fairingOpen?shape.top:Infinity,maxY=opts.half?shape.cover?.base:shape.bottom
  const items=parts.map(Space.pack)
  for(const {gx,gy,gz,def} of items){
   minX=Math.min(minX,gx);maxX=Math.max(maxX,gx+def.w)
   minZ=Math.min(minZ,gz);maxZ=Math.max(maxZ,gz+def.w)
   minY=Math.min(minY,gy)
  }
  const cx=opts.pivotX??(minX+maxX)*.5,cy=opts.pivotY??(minY+maxY)*.5,cz=opts.pivotZ??(minZ+maxZ)*.5
  const grp=new T.Group(),engines=[],legs=[],drills=[],chuteGrp=new T.Group()
  const centre=items.find(p=>p.def.crew)
  const ax=centre?centre.gx+centre.def.w/2:0,az=centre?centre.gz+centre.def.w/2:0
  grp.name='SELENE • Vehicle'
  for(const part of items){
   const {i,id,gx,gy,gz,def:d}=part,w=d.w*C,r=w/2,h=d.h*C
   const x=gx+d.w*.5,z=gz+d.w*.5,side=Math.hypot(x-ax,z-az)>.05
   const top=h/2,base=-top,pn=new T.Group(),key=id+':'+gx+':'+gy+':'+gz
   pn.position.set((x-cx)*C,(cy-gy-d.h*.5)*C,(z-cz)*C)
   pn.userData.partIdx=i;pn.userData.part=id;pn.name=d.name;grp.add(pn)
   if(d.radial)pn.rotation.y=Math.atan2(az-z,x-ax)
   if(!opts.half&&items.some(p=>p.def.isShield&&p.gy+p.def.h===gy&&Math.abs(p.gx+p.def.w/2-x)<.01&&Math.abs(p.gz+p.def.w/2-z)<.01)){
    // Nest the curved heat shield inside the upper lip of the service
    // module. The capsule keeps only its heat shield after release.
    const rim=C*.41
    tube(pn,C*1.032,C,rim,top+rim*.5,paint.frame,48,0,0,true)
    collar(pn,C*1.037,top+rim*.93,C*.04,paint.copper)
    for(let a=0;a<8;a++)strip(pn,C*1.013,a*pi/4,top+rim*.44,.077,rim*.72,.052,paint.silver)
   }
   if(d.crew)capsule(pn,r,h)
   else if(d.isChute){
    const R=d.bottom*C*.5
    collar(pn,R,base+h*.126,h*.252,paint.ink)
    collar(pn,R*1.01,base+h*.18,h*.053,paint.orange)
    ogive(pn,R,h*.75,base+h*.25,paint.pearl)
    if(!opts.editor&&!opts.debris){
     chuteGrp.position.copy(pn.position);chuteGrp.position.y+=top
     parachute(chuteGrp,id==='chute_xl',M)
    }
   }else if(d.isShield)shield(pn,r,h,d.ablation>1)
   else if(d.isFairing){
    if(!opts.half){
     const open=opts.fairingOpen||opts.cutaway
     tube(pn,r,r,h*.4,-h*.3,paint.pearl)
     collar(pn,r*1.01,base+h*.19,h*.09,paint.ink)
     collar(pn,r*1.008,base+h*.289,h*.046,paint.gold)
     if(d.isSep){
      tube(pn,r*.92,r,h*.52,top-h*.34,paint.frame,40,0,0,true)
      collar(pn,r*.939,top-h*.04,h*.08,paint.ink)
      // The adapter supports the thrust frame, leaving the nozzle clear.
      const engine=items.find(p=>p.def.thrust&&p.gy+p.def.h===gy&&Math.abs(p.gx+p.def.w/2-x)<.01&&Math.abs(p.gz+p.def.w/2-z)<.01)||(opts.nozzle&&{def:P[opts.nozzle]})
      if(engine){
       const hTop=top+engine.def.h*C*.88,ri=d.top*C*.488
       for(let k=0;k<10;k++){
        const a=k*tau/10,b=a+pi/10
        rod(pn,[r*.88*Math.cos(a),top,r*.88*Math.sin(a)],[ri*Math.cos(b),hTop,ri*Math.sin(b)],.053,k%2?paint.chalk:paint.copper)
       }
      }
     }else tube(pn,(open?d.top:d.cover)*C*.5,r,h*.6,top-h*.30,paint.chalk)
    }
    if(!opts.fairingOpen)shroud(pn,shape.cover,opts,h,C)
   }else if(d.isCone){
    collar(pn,r,base+h*.06,h*.12,paint.ink)
    ogive(pn,r,h*.88,base+h*.12,paint.pearl)
   }else if(d.adapter){
    const a=d.top*C*.5,b=d.bottom*C*.5
    tube(pn,a,b,h,0,paint.pearl)
    const n=24
    for(let k=0;k<n;k++){
     const u=Math.cos(tau*k/n),v=Math.sin(tau*k/n)
     rod(pn,[u*a,top-.016,v*a],[u*b,base+.016,v*b],.026,k%6?paint.chalk:paint.frame)
    }
    collar(pn,a*1.018,top-.028,.056,paint.frame)
    collar(pn,b*1.008,base+.03,.06,paint.ink)
   }else if(d.cat==='tanks'||d.solid){
    const nozzle=d.solid?1.15*C:0,nose=d.solid?1.72*C:0,H=h-nozzle-nose,y=(nozzle-nose)/2
    const skinMat=skin(d,d.solid?'solid':side?'side':'core',H/(tau*r))
    tube(pn,r,r,H,y,skinMat)
    for(const off of [-1,1])collar(pn,r*1.006,y+(H/2-.02)*off,.04,paint.silver)
    for(const theta of [-1.28,1.85]){
     strip(pn,r,theta,y,.086,H*.983,.077,paint.chalk)
     for(const a of [-1,1])strip(pn,r+.03,theta,y+a*H*.358,.118,.096,.074,paint.frame)
    }
    if(d.solid){
     ogive(pn,r,nose,top-nose,paint.pearl)
     const section=new T.Group()
     section.position.y=base+nozzle*.5
     motor(section,r,nozzle,d,key,M,glow,engines,opts)
     pn.add(section)
    }
   }else if(d.isSep){
    if(opts.nozzle&&P[opts.nozzle]){
     const engine=P[opts.nozzle],length=engine.h*C
     tube(pn,r,r,length,top+length*.5,skin(engine,'skirt',length/(tau*r)),40,0,0,true)
     tube(pn,r*.987,r*.987,length,top+length*.5,paint.seal,40,0,0,true)
     collar(pn,r*1.006,top+length-.017,.034,paint.chalk)
    }
    tube(pn,r,r,h,0,paint.ink)
    collar(pn,r*1.008,top-h*.128,h*.125,paint.chalk)
    collar(pn,r*1.009,base+h*.109,h*.17,paint.silver)
    collar(pn,r*1.013,-h*.145,h*.073,paint.gold)
    for(let j=0;j<d.w*4;j++){
     const a=tau*j/(d.w*4)
     strip(pn,r,a,h*.11,r*.128,h*.29,.051,j%2?paint.chalk:paint.frame)
    }
   }else if(d.isRadialSep){
    box(pn,w*.58,h*.57,w*.366,0,0,0,paint.ink)
    for(const s of [-1,1]){
     box(pn,w*1.055,h*.15,w*.36,0,h*.298*s,0,paint.frame)
     box(pn,w*.52,h*.104,w*.39,0,h*.298*s,0,paint.gold)
     rod(pn,[-w*.49,h*.344*s,0],[w*.5,h*.082*s,0],w*.068,paint.silver)
    }
   }else if(d.isLegs)leg(pn,w,h,gy,d,maxY,C,legs)
   else if(d.fin)fins(pn,w,h,d)
   else if(d.isDrill)survey(pn,d,r,h,gy,maxY,C,drills,opts)
   else if(d.thrust){
    const covered=items.find(p=>p.def.isSep&&!p.def.isFairing&&p.gy===gy+d.h&&Math.abs(p.gx+p.def.w/2-x)<.001&&Math.abs(p.gz+p.def.w/2-z)<.001)
    if(!covered||opts.cutaway)motor(pn,r,h,d,key,M,glow,engines,opts)
    if(covered&&!opts.cutaway){
     const half=covered.def.w*C*.5
     tube(pn,r,half,h,0,skin(d,'skirt',h/(tau*r)))
     collar(pn,r*1.006,top-.017,.034,paint.chalk)
    }
   }
   weld(pn)
   pn.traverse(o=>{o.userData.partIdx=i})
  }
  chuteGrp.visible=false;grp.add(chuteGrp)
  const plasmaCone=add(grp,new T.ConeGeometry(Math.max(maxX-minX,maxZ-minZ)*C*.825,Math.max(2.7,(maxY-minY)*C*1.24),28,1,true),M.plasma)
  plasmaCone.rotation.x=pi;plasmaCone.position.y=-(maxY-cy)*C+(maxY-minY)*C*.56;plasmaCone.visible=false
  const mount=opts.mount||(opts.editor&&centre&&Space.rcsLayout(parts,opts.cutaway))
  const jets=mount?reactionPack(grp,mount,cx,cy,cz,C,glow,opts.editor?items:null):[]
  return {grp,engines,legs,drills,jets,chuteGrp,plasmaCone,cx,cy,cz,baseCy:cy,minY,maxY,
   radius:Math.max(maxX-minX,maxZ-minZ,opts.fairingOpen?0:shape.cover?.width||0)*C/2,
   multi:parts.some(p=>p[0]==='chute_xl')}
 }
 const inverted=new T.Quaternion(),start=new T.Vector3(),up=new T.Vector3(0,1,0)
 function steer(eg,yaw,pitch){
  const {pivot,rams}=eg
  if(pivot.rotation.z===yaw&&pivot.rotation.x===pitch)return
  pivot.rotation.set(pitch,0,yaw)
  inverted.copy(pivot.quaternion).invert()
  for(const arm of rams){
   const from=start.copy(arm.start).applyQuaternion(inverted)
   arm.bar.position.lerpVectors(from,arm.end,.5)
   arm.bar.scale.y=from.distanceTo(arm.end)/arm.rest
   arm.bar.quaternion.setFromUnitVectors(up,from.sub(arm.end).negate().normalize())
  }
 }
 return {build,steer,fireJets,poseLeg}
})()
