// The shell is built from the address only on crossing a threshold. The
// stairwell joins storeys at the return landing, half a storey above the slab.
const RoomPlans=(()=>{
 const H=2.88,pi=Math.PI
 function storeys(k,l,v,trim){
  if(k===9)return 1+(trim?.floors||[0,2,3,4,6][l])
  if(trim?.floors)return trim.floors
  if(k===1)return l===1?1:2
  if(k===14)return trim?.double?2:1
  if(k===19)return l===4?3:l===3?2:1
  if(k===27)return v===0?2+4*(l+2):v===1?[0,15,19,23,27][l]:13+4*l
  if(k===29)return 2+l
  if([25,26,28,32].includes(k))return l>2?2:1
  if([10,12,15,17,18,20,21,22,23,24].includes(k))return l===4?2:1
  return 1
 }
 function plan(k,l,floors,level,key){
  const seed=(key*719+level*107+k*113)>>>0
  const stairs=floors>1,compact=[1,2,3,5,9,16,18,19,32].includes(k)
  // A building keeps its perimeter and stair shaft on every storey.
  // The address chooses the structural bays. Tenants can repartition
  // the front space without cutting through a landing upstairs.
  const address=(key*29+k*11+l*5)>>>0,footprint=address%6
  const layout=k===1?footprint:(footprint+(level-1)*5)%6
  const large=[11,12,14,23,24,25,26,27,28,29].includes(k)
  const spread=.075*((address>>>3)%6)
  const width=(compact?4.65:large?5.97:5.29)+.102*l+spread+[0,1.14,.48,1.29,1.12,1.56][footprint]+(stairs?1.256:0)
  const depth=(compact?4.25:large?5.412:4.901)+.106*l+[0,.168,.943,.476,.966,1.13][footprint]+.064*((address>>>5)%5)
  const rightEdge=width-(stairs?2.512:0),cx=(rightEdge-width)*.5
  const hall=-depth+Math.min(2*depth-5.29,[3.231,3.376,4.381,3.636,4.068,4.185][layout]+(large?.43:0))
  const bias=[0,.616,-.496,.43,-.643,.566][layout]
  // Keep a 21 cm reveal outside each door jamb even when upper-floor
  // tenants add one or two wings to the shortest structural grid.
  // A market needs a sight line from the entrance to the till.
  const wing=layout>=4&&rightEdge-cx>5.34&&!(k===11&&level===1)
  const roomMargin=wing?Math.min(1,(rightEdge-cx-5.23)/.67):Math.min(1,Math.max(0,(rightEdge-cx-4.51)/.72))
  const divider=cx+bias*roomMargin
  const wingLeft=Math.min(-width+3.78,divider-1.884),wingRight=Math.max(rightEdge-3.94,divider+1.884)
  const foot=depth-2.186,returnZ=foot-2.324
  const scheme=([3,7,10,13,15,17,22,24,26,28,29,32].includes(k)?3:[2,19].includes(k)?2:k===14?1:seed%5)
  const area=Math.round((2*width-.16)*(2*depth-.16))
  return {k,l,level,floors,seed,stairs,scheme,width,depth,cx,hall,rightEdge,mid:rightEdge+1.256,foot,returnZ,H,
   area,divider,layout,footprint,wing,wingLeft,wingRight,style:['Классика','Альков','Анфилада','Галерея','Боковой холл','Два крыла'][layout]}
 }
 function pocketDoor(K,x,z,side){
  // The panel retreats inside the partition. Both the collision rectangle
  // and the handle track the panel, including while reversing mid-travel.
  const {spec,theme:t,animated,obstacle,action}=K
  const panel=animated('box',t.wood,x,1.071,z,1.197,2.134,.047)
  const lock=animated('soft',t.gold,x,1.059,z,.073,.298,.08)
  const mould=animated('box',t.trim,x,1.652,z,.939,.662,.051)
  const inset=animated('box',t.wall,x,1.65,z,.879,.605,.053)
  const wall=obstacle(x+side*1.097,z,1.197,.057,true)
  let f=1,open=true
  function move(){
   const centre=x+side*1.097*f
   panel.position.x=mould.position.x=inset.position.x=wall.x=centre
   lock.position.x=centre-side*.489
   wall.a=centre-wall.w*.5;wall.b=centre+wall.w*.5
  }
  move()
  K.ticks.push(dt=>{
   if(Math.abs(f-Number(open))<.0001)return
   const p=Rooms.active?.p
   if(!open&&p&&Math.abs(p.z-z)<.284&&Math.abs(p.x-x)<.832)open=true
   f=open?Math.min(1,f+dt*1.924):Math.max(0,f-dt*1.924)
   move();renderer.shadowMap.needsUpdate=true
  })
  const grip=action(x,1.212,z,()=>open?'Закрыть дверь':'Открыть дверь',r=>{
   if(open&&Math.abs(r.p.z-z)<.291&&Math.abs(r.p.x-x)<.837){r.post('Отойди от порога на шаг');return}
   open=!open
  },1.284,'door')
  grip.self=wall
 }
 function frame(K,F){
  const {spec,theme:t,box,tube,soft,ball,part,rod,sign,contact,obstacle,action,glowBox,windowPlane}=K
  const {width:W,depth:Z,hall:z,cx:X,rightEdge:R,foot,stairs,level,floors,k}=spec
  const commercial=![39,1,4,5,9,13,16,19,21,27].includes(k)
  const slab=(x,z,w,d,y=0)=>{
   box(commercial?'#d4d3c7':t.wood,x,y-.059,z,w,.118,d,commercial?'tile':'parquet')
  }
  slab(X,0,W+R,2*Z)
  box(t.milk,X,H-.061,0,W+R,.122,Z*2,'plaster')
  if(stairs){
   slab(R+1.256,(Z+foot)*.5,2.512,Z-foot)
   box(t.milk,R+1.256,H-.061,(Z+foot)*.5,2.512,.122,Z-foot,'plaster')
  }
  const wall=(c,x,mid,w,d,full=true)=>{
   box(c,x,H*.5,mid,w,H,d,'plaster')
   if(full)obstacle(x,mid,w,d,true)
   box(t.oak,x,.056,mid,w+.034,.112,d+.034,'oak')
   box(t.milk,x,H-.146,mid,w+.076,.088,d+.076)
  }
  function windowBay(x,zc,length,side,c=t.wall,high=false,curtain=true){
   const sill=high?1.293:.816,head=2.487,h=head-sill,cy=(sill+head)*.5
   function rail(c,u,y,p,w,h,d,f,shadow=true){
    if(!side)box(c,x+u,y,zc+p,w,h,d,f,shadow)
    else box(c,x+p,y,zc+u,d,h,w,f,shadow)
   }
   const span=length*.739
   for(const a of [-1,1])rail(c,a*(length+span)*.25,H*.5,0,(length-span)*.5,H,.148,'plaster')
   rail(c,0,sill*.5,0,span,sill,.148,'plaster')
   rail(c,0,(head+H)*.5,0,span,H-head,.148,'plaster')
   rail(t.oak,0,.058,.067,length,.116,.055,'oak')
   rail(t.milk,0,H-.137,.078,length,.078,.082)
   windowPlane(x-(side?.051:0),cy,zc-(side?0:.051),span+.055,h+.025,side)
   for(const a of [-1,1]){
    rail(t.trim,a*span*.5,cy,0,.083,h+.101,.187,'steel')
    rail(t.trim,0,cy+a*h*.5,0,span,.072,.165,'steel')
   }
   rail(t.milk,0,sill-.031,.036,span+.286,.078,.327,'stone')
   const panels=Math.max(2,Math.round(span/1.14))
   for(let i=1;i<panels;i++)rail(t.trim,(i/panels-.5)*span,cy,.022,.052,h,.111,'steel')
   rail(t.trim,0,head-.374,.024,span,.04,.091,'steel')
   if(curtain){
    rail(t.gold,0,head+.104,.124,span+.53,.028,.025,'steel',false)
    for(const a of [-1,1])for(let j=0;j<6;j++){
     const u=a*(span*.5+.158-.068*j),d=2.314-.056*(j%2)
     if(side)soft(j%2?t.milk:'#eddebf',x+.146+.039*(j%2),head+.106-d*.5,zc+u,.116,d,.113)
     else soft(j%2?t.milk:'#eddebf',x+u,head+.106-d*.5,zc+.141+.039*(j%2),.116,d,.112)
    }
   }else{
    rail(t.wood,0,head-.061,.121,span,.109,.138,'oak')
    for(let j=0;j<4;j++)rail(t.oak,0,head-.149-.051*j,.131,span,.029,.129,'oak',false)
   }
  }
  const trimDoor=(x,p,w,label)=>{
   const height=2.179
   for(const a of [-1,1]){
    box(t.wood,x+a*w*.5,height*.5,p,.087,height,.172,'oak')
    box(t.oak,x+a*(w+.071)*.5,height*.5,p,.026,height,.187,'oak')
   }
   box(t.wood,x,height,p,w+.141,.117,.167,'oak')
   box(t.oak,x,.008,p,w,.016,.138,'oak',false)
   if(label)sign(x,2.409,p+.081,1.142,.222,0,label)
  }
  const {divider:D,layout,kind}=spec
  const suite=kind==='home',wing=spec.wing,sepLeft=spec.wingLeft
  if(spec.custom){
   Tenant.outline(K,F,wall,windowBay)
  }else{
  // Independent entrances to service rooms. Shops and public buildings
  // can open a bay to the main hall instead of repeating a row of doors.
  for(const a of [-1,1]){
   const end=a<0?-W:R,length=Math.abs(end-D),centre=(D+end)*.5
   wall(t.wall,X+a*(R-X+.552)*.5,Z,R-X-.552,.169,false)
   const wide=!suite&&(layout===3&&a===1||layout===1&&a<0)
   const reach=wide?Math.min(1.364,(length-1.753)*.5):.628
   const door=D+a*(wide?reach+.262:layout===2?1.346:1.046)
   const jamb=(u,v,c)=>wall(c,(u+v)*.5,z,Math.abs(v-u),.128)
   jamb(end,door+a*reach,a<0?t.trim:t.wall)
   jamb(D,door-a*reach,t.wall)
   box(t.wall,door,(H+2.18)*.5,z,reach*2+.002,H-2.18,.128,'plaster')
   trimDoor(door,z,2*reach-.017,a<0?spec.left:spec.rightRoom)
   if(!wide)pocketDoor(K,door,z,a)
   else{
    // Paired pilasters and a recessed lintel frame the open gallery.
    for(const side of [-1,1]){
     const edge=door+side*reach
     box(t.wood,edge,1.116,z+.099,.107,2.22,.137,'oak')
     box(t.oak,edge,.139,z+.103,.199,.278,.189,'oak')
     box(t.oak,edge,2.112,z+.089,.224,.102,.233,'oak')
     part('box',t.wood,edge-side*.199,1.994,z+.063,.538,.059,.13,0,0,side*.785,'oak')
    }
    box(t.oak,door,2.227,z+.111,2*reach+.193,.056,.157,'oak')
   }
   windowBay(centre,-Z,length,0,t.wall,true,!commercial&&(spec.flip?a>0:a<0))
  }
  if(!suite&&(layout===2||layout===5)&&Z+z>3.554){
   // Cross-passage linking the two rear rooms.
   const span=Z+z,at=-Z+span*.638
   for(const [lo,hi] of [[-Z,at-.58],[at+.58,z]]){
    wall(t.wall,D,(lo+hi)*.5,.13,hi-lo)
    box(t.oak,D,1.093,lo===-Z?hi:lo,.185,2.186,.082,'oak')
   }
   box(t.trim,D,H-.356,at,.147,.712,1.18,'oak')
  }else wall(t.wall,D,(z-Z)*.5,.13,Z+z)
  if(wing){
   // A separate room alongside the entrance gallery, with a genuine
   // transverse opening. Preserve the crossing to the fixed staircase.
   const end=Z-1.82,off=end-.693
   wall(t.trim,sepLeft,(z+off)*.5,.135,off-z)
   wall(t.wall,sepLeft,(Z+end+.693)*.5,.135,Z-end-.693)
   box(t.trim,sepLeft,H-.354,end,.141,.708,1.386,'plaster')
   for(const a of [-1,1])box(t.wood,sepLeft,1.09,end+a*.674,.207,2.18,.077,'oak')
   if(layout===5){
    const far=spec.wingRight,u=Z-1.44
    wall(t.wall,far,(z+u-.84)*.5,.123,u-.84-z)
    box(t.wood,far,H-.213,(u-.84+Z)*.5,.169,.426,Z-u+.84,'oak')
   }
   K.tags.push([-W+1.956,Z-.681,spec.wingName||'Зал'])
  }else if((layout===1||layout===3)&&R-X>5.04){
   // Slatted half-height screen and planter frame an open alcove.
   const side=layout===1?-1:1,x=X+side*(R-X-3.954)
   const length=layout===1?1.524:1.182,at=z+length*.5
   box(t.oak,x,.422,at,.182,.844,length,'oak')
   obstacle(x,at,.182,length,true)
   for(let j=0;j<7;j++)box(t.wood,x,1.788,z+.112+j*(length-.224)/6,.065,1.938,.046,'oak')
   box(t.wood,x,H-.159,at,.213,.085,length,'oak')
  }
  windowBay(-W,(-Z+z)*.5,Z+z,1,t.wall,true,false)
  windowBay(-W,(Z+z)*.5,Z-z,1,t.wall,false,!commercial)
  if(!stairs)wall(t.wall,R,0,.157,2*Z,false)
  }
  box(t.wall,X,(H+2.149)*.5,Z,1.104,H-2.149,.17)
  const exit=level===1?'На улицу':'Лифт'
  trimDoor(X,Z,1.119)
  box(level===1?t.trim:'#495963',X,1.07,Z,1.038,2.14,.071,'oak')
  for(const a of [-1,1]){
   box(t.oak,X+a*.252,1.056,Z-.044,.471,2.01,.022,'oak')
   for(const y of [.577,1.572])box(level>1?'#617783':t.trim,X+a*.252,y,Z-.059,.406,.875,.019,level>1?'steel':'oak')
  }
  box(t.gold,X+.371,1.039,Z-.086,.068,.263,.031,'steel')
  rod(t.gold,X+.366,1.058,Z-.143,X+.197,1.058,Z-.143,.031)
  tube(t.gold,X+.366,1.058,Z-.117,.041,.069,'steel',pi*.5)
  sign(X,2.414,Z-.106,.928,.214,pi,level===1?'ВЫХОД':'ЭТАЖ  '+level,t.trim,t.milk,true)
  box(t.trim,X,.014,Z-.583,1.391,.028,.74,'linen',false)
  action(X,1.25,Z-.136,exit,r=>level===1?r.leave():r.lift(),1.509,'exit')
  // A reachable switch by the door on every floor.
  box(t.milk,X-.851,1.194,Z-.108,.124,.17,.044)
  const rocker=K.animated('box',t.trim,X-.851,1.194,Z-.14,.08,.118,.039)
  K.ticks.push(()=>rocker.rotation.x=spec.on?.21:-.21)
  action(X-.851,1.194,Z-.156,()=>spec.on?'Выключить свет':'Включить свет',s=>s.light(),1.336,'switch')
  if(spec.custom)return
  // A recessed entrance for the enfilade. Leave the switch in the
  // vestibule and preserve the full-width crossing to the stairs.
  spec.foyer=layout===2&&level===1
  if(spec.foyer){
   const run=1.61,at=Z-run
   for(const side of [-1,1]){
    const edge=X+1.344*side
    wall(t.trim,edge,Z-run*.5,.116,run)
    box(t.wood,edge,1.123,at,.172,2.246,.107,'oak')
    box(t.oak,edge-side*.082,.795,Z-.746,.062,.086,1.31,'oak')
    for(let j=0;j<5;j++)box(t.wood,edge-side*.072,.371,Z-.23-j*.29,.032,.742,.052,'oak')
   }
   box(t.trim,X,H-.355,at,2.748,.71,.133,'plaster')
   box(t.wood,X,2.177,at,2.813,.1,.184,'oak')
   sign(X,2.485,at+.081,1.431,.238,0,spec.main)
   K.tags.push([X,Z-.91,suite?'Прихожая':'Тамбур'])
  }
  // All beams and markings share the existing surface batches.
  const span=W+R,run=Z-z
  if(kind==='work'){
   for(const u of [.16,.49,.82]){
    const at=z+run*u
    box(t.ink,X,H-.199,at,span,.169,.079,'steel')
    box(t.trim,X,H-.291,at,span,.025,.144,'steel')
    for(const side of [-1,1])for(let i=0;i<3;i++)box(i%2?t.ink:t.sun,X+side*(span*.5-.139-.148*i),H-.199,at+.046,.116,.165,.013,'steel')
   }
   for(const side of [-1,1]){
    box('#dca53a',X+side*.825,.0031,(Z+z)*.5,.047,.006,run-.91,'paint',false)
    for(let i=0;i<6;i++)box('#e4b244',X+side*.924,.0031,z+.878+i*.169,.117,.006,.064,'paint',false)
   }
  }else if((suite&&[0,2,4].includes(layout))||kind==='cafe'){
   for(let i=0;i<4;i++){
    const at=z+run*(i+.5)/4
    box(t.oak,X,H-.184,at,span,.136,.11,'oak')
    box(t.wood,X,H-.256,at,span,.015,.064,'oak')
   }
  }else if(['clinic','study','office'].includes(kind)){
   for(let i=0;i<5;i++)box('#acaeab',X,H-.131,z+run*(i+.5)/5,span,.017,.033,'steel',false)
   for(let i=-3;i<=3;i++)box('#adb5ba',X+span*i/7,H-.13,(z+Z)*.5,.027,.017,run,'steel',false)
  }
  if(stairs)staircase(K,F,wall,slab)
  if(spec.k===11&&level===1){
   for(const side of [-1,1])F.pendant(X+side*.871,(z+Z)*.5-.536,true)
  }else{
   F.pendant(X-1.146,(z+Z)*.5-.173,true)
   F.pendant(X+2.295,(z+Z)*.5+.085,false,8.06)
  }
  F.pendant(X-(R-X)*.5,z-1.708,false,7.14)
  F.pendant(X+(R-X)*.5,z-1.656,false,7.32)
  F.clock(D,1.934,z+.083)
  K.tags.push([(D-W)*.5,z-1.687,spec.left],[(D+R)*.5,z-1.687,spec.rightRoom],[X,(z+Z)*.5,spec.main])
 }
 function staircase(K,F,wall,slab){
  const {spec,theme:t,box,tube,rod,ball,sign,obstacle,action,glowBox}=K
  const {width:W,depth:Z,rightEdge:R,mid,foot,returnZ:back,level,floors}=spec
  const length=foot-back,end=back-1.275
  const side=mid-R,up=level<floors,down=level>1
  // Linen and service closet behind the return wall, accessed through the
  // right-hand room. Floor and wall geometry never occupy the same aperture.
  const door=(-Z+end)*.5,d=(Z+end-1.19)*.5
  wall(t.wall,R,-Z+d*.5,.147,d)
  wall(t.wall,R,(door+.595+foot)*.5,.147,foot-door-.595)
  box(t.wall,R,(H+2.18)*.5,door,.15,H-2.18,1.19)
  for(const a of [-1,1])box(t.oak,R,1.09,door+a*.58,.191,2.18,.076,'oak')
  box(t.oak,R,2.181,door,.184,.087,1.209,'oak')
  wall(t.wall,W,0,.136,Z*2,false)
  wall(t.wall,mid,Z,2*side,.16,false)
  wall(t.wall,mid,-Z,2*side,.16,false)
  obstacle(mid,end,2*side,.14,true)
  slab(mid,door,2*side,Z+end)
  box(t.milk,mid,H-.061,door,2*side,.122,Z+end,'plaster')
  // Enclose both half-flights even when viewed from the intermediate
  // landing. The trim of the current floor must not cross the wayfinding.
  const top=up?2*H:H,low=down?-H:0,axis=(foot+end)*.5
  box(t.trim,mid,(top+low)*.5,end,2*side,top-low,.158,'plaster')
  for(const x of [R,W])box(t.wall,x,(top+low)*.5,axis,.154,top-low,foot-end+.033,'plaster')
  box(t.milk,mid,top-.068,axis,2*side,.136,foot-end+.154,'plaster')
  slab(mid,axis,2*side,foot-end+.146,low)
  if(up)box(t.wall,mid,H+1.349,foot+.041,2*side,H+.187,.143,'plaster')
  if(down)box(t.wall,mid,-1.457,foot+.041,2*side,H+.063,.143,'plaster')
  obstacle(mid,(foot+back)*.5,.091,length+.043,true)
  const lane=(x,normal,from,to,rail)=>{
   const n=8,dz=length/n,rise=(to-from)/n
   for(let j=0;j<n;j++){
    const z=foot-dz*(j+.5),y=from+rise*(j+(rise>0?1:0))
    box(t.wood,x,y-.117,z,side-.018,.234,dz+.006,'oak')
    box(t.oak,x,y-.018,z+Math.sign(rise)*(.5*dz-.021),side-.023,.037,.054,'oak')
    if(rail&&(j%2===1||j===0))tube(t.ink,mid+.045*normal,y+.44,z,.029,.921,'steel')
   }
   if(rail){
    for(const off of [.391,.95])rod(off<.4?t.ink:t.wood,mid+.048*normal,from+off,foot,mid+.048*normal,to+off,back,off<.4?.021:.062,'oak')
    rod(t.gold,x+.506*normal,from+.874,foot,x+.506*normal,to+.874,back,.042)
   }
  }
  for(const a of [-1,1]){
   const x=mid+a*side*.5,open=a<0?up:down
   if(open){
    const ht=-a*H*.5
    lane(x,a,0,ht,true)
    lane(mid-a*side*.5,-a,-a*H,ht,true)
    slab(mid,(back+end)*.5,side*2,back-end,ht)
    sign(mid,ht+1.392,end+.091,1.23,.368,0,a<0?'→   '+(level+1):(level-1)+'   ←',t.trim,t.milk,true)
    glowBox('#ffedbc',mid,ht+2.229,end+.107,.917,.047,.062)
    for(const x of [mid-.459,mid+.46])box(t.gold,x,ht+2.229,end+.118,.037,.067,.056,'steel')
    box(t.oak,mid,ht+.059,end+.088,2*side,.118,.041,'oak')
    rod(t.gold,R+.114,ht+.866,end+.168,W-.114,ht+.866,end+.168,.049)
   }else{
    box(t.trim,x,1.17,foot-.083,side-.042,2.337,.142,'plaster')
    obstacle(x,(foot+back)*.5,side-.037,length,true)
    sign(x,1.364,foot+.016,.719,.313,0,'SELENE',t.trim,t.sun)
   }
   sign(x,2.494,foot+.129,.912,.303,0,open?(a<0?'↑  '+(level+1):'↓  '+(level-1)):'ЭТАЖ  '+level,t.trim,t.milk,true)
  }
  box(t.oak,mid,2.468,foot+.006,2*side,.472,.184,'oak')
  K.bulb(mid,2.189,foot+.257,3.69,4.57)
  K.tags.push([mid,foot-.464,'↕'])
  if(level>1){
   F.art(mid+.408,1.668,Z-.134,1.169,.678,pi,level+2)
   sign(mid+.408,2.243,Z-.106,1.212,.234,pi,'ЭТАЖ  '+level+'    →',t.trim,t.milk,true)
  }
  if(floors>2){
   box(t.ink,R+.788,1.29,Z-.116,.388,.689,.073,'steel')
   sign(R+.788,1.291,Z-.156,.316,.482,pi,'↕',t.trim,t.milk,true)
   action(R+.788,1.29,Z-.181,'Выбрать этаж',s=>s.lift(),1.79,'lift')
  }
  F.shelves(mid,end-.331,1.932,1.891,spec.k===1?0:1)
  F.pendant(mid,door,0,3.3)
 }
 function describe(spec){
  const {k,level,floors}=spec
  if(spec.custom)return {main:spec.main,kind:spec.kind,left:'',rightRoom:''}
  if(k===36)return {main:'Аптечный зал',left:'Лаборатория',rightRoom:'Консультации',kind:'clinic'}
  if(k===35||k===37||k===38)return {main:k===35?'Пульт промысла':k===37?'Пульт котельной':'Диспетчерская газа',left:'Смена',rightRoom:'Склад',kind:'office'}
  if(k===33||k===34)return {main:k===33?'Торговый зал':'Магазин при АЗС',left:'Подсобка',rightRoom:'Витрина',kind:'cafe'}
  const home=k===1||k===39||k===9&&level>1||k===16&&(level>1||floors===1)
  if(home){
   // Keep the plumbing stack on the same side in a single-family home.
   const flip=((spec.seed-(k===1?level*107:0))&1)===0
   const main=k===16?'Номер '+(level*100+spec.seed%12+1):level>1&&k===1?'Кабинет':'Гостиная'
   const separate=spec.layout>=4&&spec.rightEdge-spec.cx>5.34&&!(k===1&&level>1)
    const back=separate?'Кухня':'Спальня'
    return {main,flip,left:flip?'Ванная':back,rightRoom:flip?back:'Ванная',kind:'home',separate,wingName:separate?'Спальня':'Кабинет'}
  }
  if(k===27&&level>1&&level<floors){
   const band=level%7
   if(band===2)return {main:'Галерея',left:'Архив',rightRoom:'Гостиная',kind:'gallery'}
   if(band===3)return {main:'Читальный зал',left:'Библиотека',rightRoom:'Практикум',kind:'study'}
   if(band===5)return {main:'Зимний сад',left:'Атлас',rightRoom:'Гостиная',kind:'garden'}
   if(band===6)return {main:'Кофейня',left:'Кухня',rightRoom:'Кладовая',kind:'cafe'}
  }
  if([2,3,10,12,14,15,17,19,20,21,22,23,24,28].includes(k)&&level===1)
   return {main:RoomWork.industry[k][0],left:'Мастерская',rightRoom:'Склад',kind:'work'}
  if([5,11,18].includes(k)&&level===1)
   return {main:k===11?'Торговый зал':k===18?'Кондитерская':'Кофейня',left:'Кухня',rightRoom:'Кладовая',kind:'cafe'}
  if(k===7)return {main:level===1?'Регистратура':'Отделение',left:'Палата',rightRoom:'Кабинет',kind:'clinic'}
  if([8,13].includes(k))return {main:level===1?'Читальный зал':'Аудитория '+level,left:'Библиотека',rightRoom:'Практикум',kind:'study'}
  if([25,26,28].includes(k))return {main:level===1?'Зал ожидания':'Диспетчерская',left:'Касса',rightRoom:'Зал отдыха',kind:'transit'}
  if([9,16,27].includes(k)&&level===1)return {main:'Вестибюль',left:'Консьерж',rightRoom:'Гостиная',kind:'lobby'}
  if(k===29||k===27&&level===floors)return {main:k===27?'Смотровая':'Центр полётов',left:'Архив',rightRoom:'Навигация',kind:'sky'}
  return {main:k===32?'Дежурная часть':level===1?'Приёмная':'Офис '+level,left:k===32?'Архив':'Переговорная',rightRoom:'Кабинет',kind:'office'}
 }
 function news(){
  const t=cur(),a=E.stats(t,s)
  return ['Жителей    '+E.population(t),'Казна    '+Math.round(t.cash)+'  ◈','Бюджет за день    '+(a.income>0?'+':'')+a.income+'  ◈',
   'Резерв воды    '+a.water,'Баланс поставок    '+a.trade]
 }
 function publicFloor(K,F,x,u,z){
  const {spec,theme:t,soft,box,tube,action,obstacle,contact,animated}=K
  const y=z+1.717
  if(spec.kind==='gallery'){
   F.art(x,1.649,z+.139,2.576,1.336,0,5)
   F.art(u,1.716,z+.134,2.238,1.314,0,2)
   F.rug(x,y,2.518,2.588,t.trim)
   soft(t.milk,x,.464,y,.884,.932,.884,'stone')
   box(t.gold,x,.921,y,.892,.025,.892,'steel')
   tube(t.ink,x,.961,y,.427,.073,'steel')
   tube(t.gold,x,1.315,y,.045,.716,'steel')
   K.sign(x,.674,y+.45,.564,.158,0,'Орбиты')
   // A kinetic sculpture with three independently gimballed rings.
   const rings=[t.gold,t.trim,t.accent].map((c,j)=>{
    const size=1.276-j*.297
    const ring=animated('hoop',c,x,1.671,y,size,size,size*.861)
    ring.material.shininess=81;ring.castShadow=true
    return ring
   })
   const core=animated('ball',t.gold,x,1.671,y,.337,.337,.337)
   core.material.shininess=81
   let enabled=false,angle=.427,speed=0
   K.ticks.push(dt=>{
    speed+=(+enabled-speed)*(1-Math.exp(-4.5*dt))
    angle+=speed*dt
    for(let i=0;i<rings.length;i++)rings[i].rotation.set(.64*i+angle*(.55+.24*i),angle*(i===1?-1.58:.572)+i*.711,i-.75)
   })
   action(x,1.332,y+.396,()=>enabled?'Остановить скульптуру':'Запустить скульптуру',()=>{
    enabled=!enabled
   },2.212,'sculpture')
   obstacle(x,y,1.184,1.188);contact(x,y,1.682,1.695)
   F.sofa(u,z+1.081,2.405,t.seat)
   F.lamp(u-1.667,z+1.01)
  }else{
   const plot=(x,z,side)=>{
    soft(t.stone,x,.237,z,2.714,.481,1.068,'stone')
    box(t.oak,x,.484,z,2.492,.027,.865,'oak')
    for(let i=-2;i<=2;i++){
     const h=i===side?1.448:.56+.139*((i*i+spec.level)%4)
     F.plant(x+.489*i,z+(i%2?.145:-.117),h,.494,i!==side)
    }
    obstacle(x,z,2.716,1.077);contact(x,z,3.517,1.755)
   }
   plot(x,z+1.138,1);plot(u,z+1.092,-1)
   F.rug(x,z+3.363,2.762,1.916,t.seat)
   F.sofa(x,z+2.624,2.426,t.seat)
   F.plant(u+1.11,z+3.108,1.565)
   F.plant(u+.34,z+2.961,1.078,0,true)
   F.chair(u-.941,z+2.993,-.523)
   F.art(u,1.634,z+.129,1.776,1.078)
   const tones=['#ffc36d','#c58bff','#7de4ff']
   const labels=['Закат','Сирень','Лазурь']
   const lights=[x,u].map(a=>{
    for(const s of [-1,1])tube(t.gold,a+s*.932,2.558,z+1.145,.018,.405,'steel')
    soft(t.trim,a,2.374,z+1.145,2.318,.087,.153,'steel')
    const lamp=K.bulb(a,2.262,z+1.145,4.58,3.856,tones[0])
    lamp.bulb.scale.set(2.107,.043,.096)
    lamp.bulb.position.y=2.313
    return lamp
   })
   let mode=0
   const color=new T.Color(tones[0])
   K.ticks.push(dt=>{
    for(const l of lights){
     l.light.color.lerp(color,1-Math.exp(-dt*5))
     l.bulb.material.color.copy(l.light.color).multiplyScalar(.213+l.fade*1.693)
    }
   })
   action(u,1.331,z+1.606,'Сменить подсветку',r=>{
    mode=(mode+1)%tones.length;color.set(tones[mode])
    for(const l of lights){l.on=true;spec.bulbs.set(l.key,true)}
    r.post('Зимний сад   ·   '+labels[mode],1.474)
   },2.175,'blossom')
  }
 }
 // Keep both ends of the centre aisle clear, including the recessed entry.
 // All the crates share the floor's instancing batches. Only the two fabric
 // labels need their own textures. A stall and its uprights use one collider.
 function market(K,F){
  const {spec,theme:t,box,part,ball,action,sign}=K
  const {cx,hall,depth,rightEdge,address}=spec
  const z=hall+(depth-hall)*.575,offset=Math.max(2.173,(rightEdge-cx)*.292)
  for(const side of [-1,1]){
   const x=cx+side*offset,fruit=side<0,trim=fruit?'#376554':'#9d462f'
   F.table(x,z,1.914,.889,.786)
   for(const end of [-1,1]){
    box(t.oak,x+end*.861,1.55,z-.289,.064,1.572,.064,'oak')
    box(t.wood,x,.424,z+end*.384,1.751,.531,.043,'oak')
    box(t.oak,x,.687,z+end*.393,1.799,.075,.064,'oak')
    box(t.wood,x+end*.867,.424,z,.052,.527,.752,'oak')
   }
   for(let j=0;j<11;j++){
    const u=x+(j-5)*.186,c=j%2?t.milk:trim
    part('box',c,u,2.285,z,.186,.052,1.037,.196,0,0,'linen')
    box(c,u,2.106,z+.506,.186,.174,.038,'linen')
   }
   // Keep the names below the sight line and away from the top HUD.
   box(t.oak,x,.439,z+.417,1.155,.323,.039,'oak')
   sign(x,.439,z+.439,1.118,.289,0,fruit?'Фрукты':'Выпечка',trim,'#fff1d0')
   for(const a of [-1,1])for(const b of [-1,1])ball(t.gold,x+a*.522,.439+b*.102,z+.441,.03,.03,.017)
   for(let j=-1;j<=1;j++){
    const u=x+.594*j
    box(t.oak,u,.822,z,.565,.071,.725,'oak')
    for(const b of [-1,1]){
     box(t.wood,u,.907,z+b*.347,.565,.102,.026,'oak')
     box(t.wood,u+b*.269,.907,z,.026,.104,.671,'oak')
    }
    if(fruit){
     const color=['#b8312b','#abc54e','#ed8627'][j+1]
     for(let row=-1;row<=1;row++)for(let i=-1;i<=1;i++){
      const v=u+i*.149,w=z+row*.179
      part('leaf',color,v,.942,w,.153,.169,.156,0,.321*row,0)
      if(i===j||row===-i)part('leaf','#516c28',v+.031,1.019,w,.082,.025,.047,0,row,.45)
     }
     for(const b of [-1,1])part('leaf',color,u+.071*b,1.055,z-.088*b,.15,.168,.151,0,0,0)
    }else{
     for(const b of [-1,1]){
      const v=u+b*.126
      ball(j===1?'#ac5c32':'#d38b42',v,.962,z,.24,.226,.599)
      for(let i=-1;i<=1;i++)part('leaf','#f1bd70',v,1.063-.015*i*i,z+.132*i,.142,.025,.043,0,-.424,0)
     }
    }
   }
   if(fruit){
    action(x,1.038,z+.391,E.life.work[11][0],()=>MayorDesk.job(address),1.677,'job')
   }else{
    action(x,1.038,z+.391,'Узнать условия поставки',r=>{
     const town=cur(),life=E.life
     // Unclaimed towns have no player warehouse inventory or price yet.
     if(!town.roads){
      const depot=town.lots.findIndex(([k])=>k===12)
      return r.read('Хлеб для магазина',[
       depot<0?'Для закупок нужно построить грузовой терминал.':E.types[12][0]+' № '+(depot+1),
       'Партия хлеба · '+life.pack[0]+' шт.',
       'Прими город, чтобы узнать цену и заказать хлеб для лавки.'
      ])
     }
     const v=life.source(town,E.stats(town,s),0)
     r.read('Хлеб для магазина',v?[
      E.types[town.lots[v.i][0]][0]+' № '+(v.i+1)+' · '+(v.local?'местный хлеб':'привозной хлеб'),
      'Самовывоз · '+life.pack[0]+' шт. за '+v.unit+' ◈',
      'С доставкой · '+(v.unit+1)+' ◈ за партию',
      'Свой магазин → «Закупка и цены»'
     ]:['Для поставок нужен склад с дорогой и электричеством.'])
    },1.677,'paper')
   }
  }
 }
 function fit(K,F){
  const {spec,theme:t,action,box,soft,part,rod,ball,tube,sign,obstacle,animated,ticks}=K
  const {width:W,depth:Z,hall:z,cx:X,rightEdge:R,k,kind,level,seed,stairs}=spec
  const xl=-W+1.763,xr=R-1.758,D=spec.divider,span=spec.flip?W+D:R-D
  const a=(D-W)*.5,b=(R+D)*.5,back=-Z+.655,city=nameOf(spec.id)
  const desk=(x,z,title='Сводка города')=>F.consoleDesk(x,z,title,n=>n%2?news().slice(2):[city,...news().slice(0,2)],'Сменить сводку')
  const lounge=(x=xl)=>{F.lounge(x,z+.732);F.art(x,1.764,z+.114,1.786,.928,0,level)}
  const rearOffice=(x=b)=>{
   desk(x,back+.089,k===32?'Сводка участков':'Муниципалитет')
   F.plant(x-1.398,back,1.098)
   F.shelves(x+1.429,back-.331,.804,1.092)
  }
  const reading=(x=a,laboratory=false)=>{
   F.shelves(x,back-.316,2.934,2.161)
   F.table(x,back+1.476,1.352,.729)
   F.book(x+.22,.76,back+1.482,t.trim,-.284)
   F.book(x-.202,.76,back+1.36,t.accent,.152)
   F.chair(x-.275,back+2.081,pi)
   action(x,.934,back+1.586,laboratory?'Посмотреть записи':'Открыть атлас',q=>q.read(laboratory?'Городские записи':'Атлас · '+city,news()),1.78,'paper')
  }
  const rearBreak=()=>{
   F.kitchen(a,back-.149)
   F.table(a-.12,back+1.596,1.213,.744);F.cup(a,.758,back+1.597)
   F.chair(a-1.208,back+1.61,pi*.5)
  }
  const relax=()=>{
   F.sofa(b,back+.03,1.919,t.trim)
   F.plant(b-1.572,back,1.104)
   if(kind==='garden')F.plant(b+1.34,back,1.407,0,true)
   else F.lamp(b+1.34,back)
   F.rug(b,back+1.241,2.572,1.331)
  }
  const service=()=>{
   F.cabinet(xr,z+.581,2.714,.922,.829)
   F.coffee(xr+.446,.923,z+.681)
   F.cup(xr-.046,.93,z+.816)
   F.plant(xr-1.125,z+.58,.518,.928,true)
   for(let j=0;j<4;j++)F.cup(xr+.896,.922+.039*j,z+.647,t.sun)
   const menu=k===18?['Булочка с корицей','Тарт с грушей','Хлеб на закваске']:['Эспрессо','Капучино','Чай с мятой']
   F.board(xr,1.918,z+.107,1.624,k===18?'Из печи':'Меню дня',menu)
   F.table(xr-.237,z+2.709,1.184,.781)
   F.plant(xr-.236,z+2.704,.266,.759,true)
   F.chair(xr-.237,z+2.039,.088,'cup')
   F.chair(xr-.199,z+3.464,pi-.073)
  }
  if(serviceRoom(K,F,{xl,xr,z,a,b,back,relax,rearBreak})){
   // Placed by the site-specific services team.
  }else if(kind==='home'){
   if(level===1||k===9)F.stove(-W+1.061,Z-.761)
   if(spec.separate){
    lounge(xr)
    const kitchen=spec.flip?b:a
    F.kitchen(kitchen,back-.124,2.7)
    F.table(kitchen-.14,back+1.709,1.38,.777)
    F.chair(kitchen-1.254,back+1.65,1.48)
    F.chair(kitchen+1.051,back+1.731,-1.548,seed%3?'cup':true)
    F.plant(kitchen,back+1.71,.308,.758,true)
    F.cup(kitchen-.536,.758,back+1.646,t.accent)
    F.bed(xl+.124,z+1.476)
    F.rug(xl+.082,z+1.926,2.721,2.393,t.trim)
    F.cabinet(xl-1.091,z+.471,.662,.544,.504)
    F.lamp(xl-1.091,z+.459,.553,.493)
    F.art(xl,1.822,z+.107,1.659,.893)
   }else if(k===1&&level>1){
    desk(xl,z+.694,'Домашний офис');F.art(xl,1.986,z+.109,1.421,.797)
    F.shelves(xr,z+.354,2.4,2.15)
    F.chair(xr-.816,z+1.872,-.47);F.lamp(xr+.476,z+1.652)
   }else{
    const x=spec.flip?xl:xr,f=spec.flip?-1:1
    lounge(spec.flip?xr:xl)
    F.kitchen(x,z+.53,2.614)
    F.table(x-f*.127,z+2.817,1.354,.817)
    F.chair(x-f*.31,z+3.644,pi-.138*f)
    F.chair(x+f*.958,z+2.862,-f*pi/2,seed%3?'cup':true)
    F.cup(x-f*.34,.758,z+2.933,t.accent)
    F.plant(x,z+2.657,.302,.76,true)
    F.art(x+f*.834,2.136,z+.114,.713,.532)
   }
   if(!spec.separate){
   const x=spec.flip?b:a,f=spec.flip?-1:1
   F.rug(x,back+1.24,2.745,2.018,t.trim)
   F.bed(x-f*.308,back+.509)
   F.cabinet(x+f*.981,back-.019,.624,.613,.512);F.lamp(x+f*.981,back,.62,.514)
   F.plant(x-f*1.855,back,1.107)
   }
   F.bath(spec.flip?a:b,-Z,span)
  }else if(kind==='gallery'||kind==='garden'){
   publicFloor(K,F,xl,xr,z)
   reading(a,kind==='gallery');relax()
  }else if(kind==='cafe'){
   if(k===5||k===27)lounge()
   else{
    F.shelves(xl,z+.39,2.636,2.113,k===18?2:1)
    F.cabinet(xl,z+2.086,2.303,.757,.891)
    for(let j=0;j<5;j++)for(let n=0;n<3;n++){
     const u=xl+(j-2)*.363,v=z+2.081+.223*(n-1)
     if(k===11){
      for(let m=0;m<3;m++)part('leaf',j%3===0?'#b54730':j%3===1?'#bfcd61':'#e9a044',u+.099*(m-1),.832,v,.131,.138,.143)
     }else ball(n%2?t.sun:'#c37843',u,.844,v,.309,.157,.173,0,.063)
    }
    action(xl,1.093,z+2.44,k===11?'Посмотреть поставки':'Посмотреть рецепт',s=>s.read(k===11?'Снабжение':'Хлеб на закваске',k===11?news().slice(3):['Мука  ·  500 г','Вода  ·  350 мл','Закваска  ·  100 г','Соль  ·  10 г']),1.893,'paper')
   }
   if(k!==11)service()
   else{
    market(K,F)
    F.shelves(xr,z+.274,2.618,2.234,1)
    F.cabinet(xr,z+2.133,2.48,.948,.737)
    const till=F.board(xr+.618,1.29,z+2.217,.794,'SOL',n=>n%2?news().slice(3):[city,'Открыто'],'screen')
    soft(t.ink,xr+.618,1.001,z+2.217,.663,.099,.333)
    for(let j=0;j<4;j++)F.cup(xr-.992+j*.132,.959,z+2.211,F.pick())
    action(xr+.618,1.311,z+2.46,'Проверить поставки',()=>till.next(),1.784,'screen')
   }
   rearBreak();F.shelves(b,back-.319,2.64,2.044,k===18?2:1)
   F.cabinet(b+.649,back+1.617,1.484,.861,.784)
  }else if(kind==='work'){
   RoomWork.machinery(K,F,xl+(k===24?.698:.103),z+(k===24?1.592:1.369))
   F.shelves(xr,z+.387,2.579,2.125,1)
   desk(xr-.134,z+2.676,'Статус цеха')
   F.table(a,back+.281,2.49,.849,.898)
   F.lamp(a-.957,back+.143,.902,.551)
   for(let n=0;n<4;n++)tube(t.trim,a+.189*n,.972,back+.457,.127,.149,'steel')
   F.shelves(b,back-.289,2.87,2.211,1)
   F.cabinet(b+.56,back+1.697,1.71,.78,.763)
  }else if(kind==='study'){
   F.board(xl,1.614,z+.125,2.343,k===8?'Солнечная система':'Орбитальная механика',
    ['Земля   ·   365,26 суток','Луна   ·   27,32 суток','Свет   ·   299 792 км/с'])
   for(const x of [xl,xr])for(let i=0;i<2;i++){
    const p=z+1.328+i*1.972
    F.table(x,p,1.857,.722)
    for(const a of [-1,1]){
     F.chair(x+.487*a,p+.713,pi+.096*a,a===1&&!i?'journal':true)
     F.book(x+.524*a,.761,p,F.pick(),.146*a)
    }
    action(x,.816,p+.289,'Открыть учебник',s=>s.read('Эллиптическая орбита',['У эллипса два фокуса. Солнце находится в одном из них.','У перигелия Земля движется быстрее, у афелия медленнее.']),1.484,'paper')
   }
   F.art(xr,1.579,z+.107,1.938,1.162);reading();rearOffice()
  }else if(kind==='clinic'){
   F.sofa(xl,z+.754,2.35,'#4b9291');F.plant(xl-1.398,z+.667,1.187)
   for(const [w,h] of [[.711,.207],[.198,.731]])box('#eeeede',xl,1.777,z+.114,w,h,.053)
   desk(xr,z+.79,'Регистрация')
   F.bed(a-.41,back+.623,1.225);F.cabinet(a+.695,back,.663,.892,.558)
   F.basin(a+.695,.893,back);rearOffice()
  }else{
   const sky=kind==='sky',office=kind==='office'
   if(office){
    desk(xl,z+.84,k===32?'Дежурная часть':'Городской бюджет')
    F.shelves(xr,z+.381,2.643,2.14)
    F.table(xr,z+2.36,1.837,.851)
    F.chair(xr,z+3.09,pi);F.chair(xr,z+1.602,0,'cup');F.book(xr,.757,z+2.356)
   }else{
    if(!sky)lounge()
    else{
     F.rug(xl,z+1.42,2.47,2.311,t.trim)
     const skyMap=F.board(xl,1.79,z+.134,2.413,'SELENE    /    '+level,
      n=>n%2?['Лунная орбита','Среднее расстояние   384 400 км','Период   27,32 суток']:['Солнечная орбита','Период   365,26 суток','Наклон оси   23,44°'],'screen')
     const y=z+1.503
     for(let j=0;j<3;j++){
      const q=j*pi*2/3
      rod(t.gold,xl+.552*Math.sin(q),.011,y+.552*Math.cos(q),xl,1.195,y,.041)
     }
     tube(t.milk,xl,1.344,y,.182,1.024,'steel',1.312,-.31)
     tube(t.ink,xl,1.177,y-.476,.223,.154,'steel',1.312,-.31)
     obstacle(xl,y,.825,.842);action(xl,1.416,y+.307,'Сменить орбиту',()=>skyMap.next(),1.94,'screen')
    }
    if(kind==='transit'){
     const title=k===25?'Вокзал':k===26?'Аэропорт':'Порт'
     const departures=F.board(xr,1.765,z+.121,2.477,title+'   /   '+city,['01    Касса','02    Зал ожидания','03    Зал отдыха'],'screen')
     F.sofa(xr,z+.766,2.489,t.trim)
     action(xr,1.827,z+.633,'Открыть справочную',s=>s.transit(title),2.423,'screen')
    }else desk(xr,z+.8,sky?'Центр управления':'Стойка регистрации')
   }
   if(kind==='lobby'||kind==='transit'){desk(a,back+.18,'Справочная');relax()}
   else{reading(a,true);rearOffice()}
  }
  // Trim the transverse walls on the gallery side. Keep the whole doorway
  // and the crossing in front of the stairs clear of furniture.
  if(spec.wing){
   const wall=spec.wingLeft,span=Z-2.513-z,mid=z+span*.5
   const count=span>4.2?3:2,step=(span-.48)/count
   for(let j=0;j<count;j++){
    const u=mid+(j-.5*(count-1))*step
    F.art(wall+.094,1.634,u,Math.min(1.18,step*.84),j%2?.875:1.024,pi/2,3+j+(seed%4))
   }
   box(t.oak,wall+.085,.816,mid,.069,.044,span,'oak')
   box(t.wood,wall+.073,.389,mid,.017,.766,span,'oak')
   for(let j=0;j<=count*3;j++)box(t.oak,wall+.092,.392,z+(span-.03)*j/(count*3),.026,.756,.024,'oak')
   if(spec.layout===5){
    const end=Z-2.28,offset=spec.wingRight
    for(let j of [-1,1])F.art(offset-.088,1.582,(z+end)*.5+j*.644,1.082,.813,-pi/2,3+(j>0))
    box(t.oak,offset-.077,.858,(z+end)*.5,.06,.049,end-z,'oak')
   }
  }
  if(['home','lobby','transit','office','study','clinic','cafe'].includes(kind)){
   const len=Math.min(Z-z-2.02,4.43)
   F.rug(X,Z-1.097-len*.5,1.24,len,seed%2?t.trim:t.seat)
  }
  // Address-specific furnishing without narrowing the arrival path.
  if(spec.layout===2||spec.layout===3){
   const u=X-2.414
   F.cabinet(u,Z-.323,1.534,.729,.409)
   F.book(u-.391,.733,Z-.343,t.trim,-.113)
   F.book(u-.377,.773,Z-.34,t.accent,.084)
   F.plant(u+.421,Z-.364,.436,.733,true)
  }else if(spec.layout===1||spec.layout===5){
   const u=X+2.142
   F.rug(u,Z-1.061,1.137,1.568,t.accent)
   for(let j=0;j<5;j++)box(t.oak,u+(j-2)*.218,.561,Z-.096,.061,1.121,.048,'oak')
   box(t.wood,u,1.143,Z-.177,1.19,.065,.317,'oak')
   F.plant(u+.307,Z-.205,.352,1.18,true)
  }
  F.plant(-W+.535,Z-.572,.998)
  F.plant(R-.465,Z-.612,.987)
  if(kind!=='work'&&kind!=='clinic')F.featureWall(R,z,kind,k===11)
  F.art(X-2.458,1.663,Z-.122,1.313,.826,pi,1)
  if(!stairs)F.art(X+2.362,1.616,Z-.133,1.224,.762,pi,2)
 }
 function build(spec){
  Object.assign(spec,describe(spec))
  const K=RoomKit.create(spec)
  try{
   const F=roomFurniture(K)
   frame(K,F)
   if(spec.custom)Tenant.furniture(K,F)
   else{fit(K,F);roomHost(K);Tenant.workstation(K)}
   K.finish()
   return K
  }catch(error){K.dispose();throw error}
 }
 return {storeys,plan,build,news,describe}
})()
