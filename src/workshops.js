// Three bakehouses. Bread cools on wooden trays in front of the actual shop
// windows. The entrance stays on the clear strip to the public footpath.
DistrictPlans.register(18,['Хлебная лавка','Пекарня с мансардой','Кондитерская','Дом пекаря'],d=>{
 const {l,A,B,C,v,deck,full,plus,small,ink,cream,porcelain,chalk,edge,wood,copper,red,teal,steel,deep,oct,
  box,ball,add,disc,shade,pool,drum,tube,glow,beam,place,detail,plant,pane,door,awning,roof,hipped,arch,
  flat,bulb,cap,gable,ring,brick,sign,base,bed,pot,post,tree,ivy,paving,rail,bench,lampAt,flower,pi}=d
 const trim=A?'#4b3024':B?'#542e27':'#194750',paint=A?'#ead29f':B?'#f3ba72':'#dcf0e7'
 const tiles=A?'#274651':B?'#394257':'#166674',c=A?'#a34226':B?'#962c2c':'#ce5e25'
 const title=['MUGI','FARINE','LOAF'][v]
 const F=.182,w=small?1.117:1.37,depth=small?.836:.975,b=F-depth,z=(b+F)/2
 const eave=small?.704:l===2?.863:full?1.29:1.127
 base(B?'#d3ad8d':A?'#baad98':'#bbbcb4',false)
 paving(0,.637,.244,.602,B?'#fde0ab':'#e8d7b9')
 shade(0,.066,z+.03,w*1.57,depth*1.8)
 box(cream,0,.121,z,w+.064,.114,depth+.056)
 box(paint,0,(eave+.122)/2,z,w,eave-.122,depth)
 box(trim,0,.199,F,w,.137,.029)
 for(let s of [-1,1]){
  const x=s*w*.5
  box(trim,x,.128,z,.035,.115,depth+.018)
  box(trim,x,eave*.5+.051,F,.049,eave-.104,.062)
  place(x,0,z,s*pi/2,()=>{
   if(B)arch(-.019,.251,.009,.283,.372,2)
   else pane(-.038,.378,.009,.493,.234,A?5:3,2,2,trim)
   box(wood,-.035,.224,.035,.54,.039,.084)
   if(!small)plant(.021,.236,.088,.395,s+1)
   if(plus){
    pane(-.043,eave-.208,.01,.544,.237,A?5:3,2,1,trim)
    if(B)for(let side of [-1,1])box(tiles,-.044+side*.347,eave-.203,.016,.104,.27,.033)
   }
   if(C)detail(()=>{for(let i=0;i<16;i++)box(wood,(i-7.5)*depth/16,.166,.019,.027,.089,.018)})
   for(let a of [-1,1])tube(B?copper:trim,a*(depth*.5-.03),eave*.5+.042,.028,.016,eave-.08)
  })
 }
 place(0,0,b,pi,()=>{
  door(.138,deck,0,.215,.373,trim,0)
  for(let r of [-1,1])pane(r*(w*.5-.192),.346,.011,.221,.236,2,2,1,trim)
  box(trim,0,.52,.064,w+.017,.037,.142,.174)
  if(plus)for(let j=-1;j<=1;j++)pane(j*.39,eave-.247,.008,.247,.243,2,2,j?0:2,trim)
  if(plus)for(let j of [-1,1]){
   plant(j*.39,eave-.518,.081,.272,j>0?3:1)
   for(let s of [-1,1])box(tiles,j*.39+s*.161,eave-.245,.025,.052,.281,.032)
  }
  if(full)plant(.476,deck,.084,.246)
  if(!small){
   box(trim,-.436,.132,.099,.346,.136,.151)
   for(let j=0;j<3;j++)box(wood,-.436,.089+.048*j,.179,.349,.024,.014)
   for(let j=-1;j<=1;j++)loaf(-.436+j*.102,.203,.097,.637)
   glow('#ffd08b',.138,.494,.093,.141,.013,.027)
   pool(.138,.067,.117,.317,.189)
  }
 })
 // Recessed display windows with racks, buns, glazed wheat loaves and warm pendants.
 function loaf(x,y,z,size=1,color='#da7926'){
  const original=size
  size=Math.min(size,2.44*d.metric.mx)
  y-=(original-size)*.039
  add(color,sphere,x,y,z,.074*size,.041*size,.042*size,0,.053,0)
  for(let j=-1;j<=1;j++)box('#ffe19d',x+.031*j*size,y+size*(.03-.004*Math.abs(j)),z,.009*size,.008,.042*size,0,-.36,.13*j)
 }
 function tray(x,y,z,width,n,col){
  box('#86512e',x,y,z,width,.021,.143)
  for(let s of [-1,1])box('#db9551',x,y+.017,z+s*.069,width-.006,.029,.012)
  for(let j=0;j<n;j++)loaf(x+width*((j+.5)/n-.5),y+.04,z,(width/n)*6.25,j%2?'#e79f43':col)
 }
 const frontW=(w-.471)/2
 for(let s of [-1,1]){
  const x=s*(.174+frontW*.5)
  pane(x,.39,F+.012,frontW,.306,A?3:2,1,2,trim)
  for(let j=0;j<2;j++){
   const y=.243+j*.082
   box(wood,x,y,F+.068,frontW+.036,.018,.115)
   detail(()=>{
    const count=Math.max(3,Math.floor(frontW*d.metric.sx/.449))
    for(let i=0;i<count;i++){
     const n=x+frontW*((i+.5)/count-.5),size=(i%3===0?2.16:2.39)*d.metric.mx
     loaf(n,y+.009+.04*size,F+.089,size,j?'#e29c4b':'#a45319')
    }
   })
  }
  for(let i of [-1,1]){
   tube(trim,x+i*.084,.525,F+.075,.004,.094)
   ball('#ffc46b',x+i*.084,.481,F+.073,.032,.022)
   glow('#ffed9e',x+i*.084,.47,F+.073,.034,.022,.026)
  }
  shade(x,.065,F+.147,.6,.471)
  pool(x,.071,F+.147,.57,.45)
 }
 door(0,deck,F+.032,.259,.443,trim)
 box(trim,0,.547,F+.05,.283,.044,.08)
 // Signature baked pretzel and wheat sign, not a decal.
 function crest(x,y,z,r){
  disc(trim,x,y,z,r+.017,.048)
  disc(cream,x,y,z+.026,r+.004,.021)
  disc(c,x,y,z+.039,r-.009,.013)
  if(B){
   for(let s of [-1,1]){
    add('#ffbf50',ring,x+s*r*.255,y+r*.03,z+.063,r*.292,r*.371,r*.207,0,0,-s*.69)
    beam('#f6bc4c',x+s*r*.55,y-r*.169,z+.067,x-s*r*.271,y-r*.40,z+.067,.014)
   }
  }else{
   beam(chalk,x,y-r*.68,z+.053,x,y+r*.59,z+.053,.012)
   for(let i=0;i<3;i++)for(let s of [-1,1])add('#ffc85c',sphere,x+r*s*.179,y+r*(i*.286-.272),z+.057,r*.118,r*.255,.014,0,0,-s*.72)
  }
 }
 if(A){
  const h=small?.219:.298
  for(let s of [-1,1])for(let i=0;i<2;i++)box(wood,s*(w*.5-.067-i*.029),.393,F+.045,.014,.427,.022)
  hipped(0,eave,z,w+.237,depth+.159,h,tiles,trim)
  for(let i=-6;i<=6;i++){
   const u=i*(w+.198)/13
   beam('#41616a',u,eave+.011,F+.071,u*.445,eave+h+.012,z+depth*.071,.024,.022)
  }
  if(!small){
   const y=plus?eave-.229:eave-.124,dh=plus?.268:.132
   pane(0,y,F+.018,w-.309,dh,8,2,2,trim)
   for(let i of [-1,1])box(trim,i*.534,y,F+.06,.048,dh+.055,.074)
   box(trim,0,eave-.038,F+.088,w+.186,.053,.124)
   if(plus){
    box(wood,0,y-.159,F+.103,w-.166,.049,.23)
    rail(0,y-.137,F+.207,w-.211,12,trim)
    if(full)for(let s of [-1,1])plant(.393*s,y-.134,F+.191,.235,s+1)
   }
  }
  awning(0,.66,F+.043,w+.12,.268,tiles,tiles,13)
  for(let j=-2;j<=2;j++){
   box(j===0?'#c5672c':c,.099*j,.504,F+.312,.093,.139,.015)
   box(cream,.099*j,.464,F+.322,.073,.01,.009)
  }
  sign(title,0,.662,F+.178,.434,.133,trim)
  for(let s of [-1,1]){
   const u=s*(w*.5-.052)
   tube(ink,u,.501,.476,.009,.157)
   add('#ff6424',sphere,u,.436,.476,.057,.097,.057,0,0,0,bulb)
   for(let i of [-1,1])tube(ink,u,.436+i*.083,.476,.039,.022)
   for(let i=-1;i<=1;i++)tube('#bd3925',u,.436+i*.031,.476,.055,.009)
   pool(u,.07,.489,.51,.51)
  }
  if(full){
   box(paint,0,eave+h+.063,z,.674,.241,.429)
   pane(0,eave+h+.081,z+.213,.58,.133,6,1,2,trim)
   hipped(0,eave+h+.198,z,.83,.575,.149,tiles,trim)
   crest(0,eave+h+.131,z+.293,.116)
  }
 }else if(B){
  const h=small?.28:.437
  hipped(0,eave,z,w+.146,depth+.152,h,tiles,cream)
  for(let t of [0,.055])box(cream,0,eave-.021+t,z,w+.144,.035,depth+.131)
  for(let j of [-1,1]){
   const x=j*w*.325
   box(cream,x,.398,F+.051,.061,.473,.083)
   box(cream,x,.16,F+.065,.088,.173,.084)
   if(!small){
    box(cream,x,eave+.152,F-.121,.247,.302,.248)
    pane(x,eave+.143,F+.008,.175,.202,2,2,2,trim)
    roof(x,eave+.285,F-.137,.317,.398,.101,tiles,cream,false)
   }
  }
  if(plus){
   for(let j of [-1,0,1]){
    const x=j*.428
    arch(x,.792,F+.008,.251,full?.398:.29,j===0?2:1)
    if(full)plant(x,.71,F+.145,.283,j+1)
   }
   box(cream,0,.707,F+.101,1.32,.048,.217)
   rail(0,.729,F+.208,1.233,14,ink)
  }
  awning(0,.572,F+.051,w+.006,.271,c,'#fff2c7',13)
  sign(title,0,.623,F+.189,.685,.106,'#553328','#f5cc75')
  crest(0,eave+.135,F+.029,small?.107:.143)
  for(let s of [-1,1])lampAt(s*(w*.5+.01),.396,.266)
  if(full)ivy(-.609,1.317,.269,.53)
 }else{
  const x=-.194,cw=w-.371
  roof(x,eave,z,cw+.099,depth+.184,.387,tiles,paint)
  box(wood,w*.5-.156,eave-.018,z,.39,.071,depth+.143,.071)
  if(!small){
   for(let j=0;j<9;j++)box('#c98d53',.313+j*.046,eave*.5+.329,F+.028,.022,eave-.651,.037)
   if(plus)pane(x,eave-.207,F+.013,cw-.143,.271,4,2,2,trim)
   else pane(x,eave-.117,F+.013,cw-.156,.121,5,1,2,trim)
   if(full){
    box(tiles,x,.738,F+.074,cw-.019,.049,.196)
    plant(x,.773,F+.126,.521,0)
   }
  }
  crest(x,eave+.114,F+.077,.119)
  for(let j=0;j<10;j++)box(wood,-w*.5+.028+j*(w-.041)/9,.558,F+.126,.027,.033,.284,.18)
  box(tiles,0,.591,F+.139,w+.057,.036,.309,.18)
  sign(title,.18,.676,F+.242,.475,.141,trim)
  awning(-w*.25,.551,F+.033,w*.47,.222,'#e38434','#fad764',7)
 }
 // The oven chimney moves back as the second floor is added.
 const chimneyH=eave+(full?.678:small?.334:.515)
 const cx=w*.5-.126,cz=b+.247
 brick(cx,chimneyH*.5,cz,.163,chimneyH,.184)
 for(let j of [0,1])box(cream,cx,chimneyH-.084+j*.091,cz,.192,.029,.216)
 for(let s of [-1,1])tube(trim,cx+s*.042,chimneyH+.052,cz,.033,.091)
 // Terrace, crates and price board.
 if(C){
  // A surfside bakery serves from a wheeled barrow and keeps herbs on a trellis.
  bed(-.768,.633,.29,.528,'#7b9347')
  for(let i=0;i<3;i++)pot(-.77,.097,.47+i*.152,.062,i)
  for(let a of [-1,1])box(edge,-.81,.387,.621+a*.202,.019,.63,.019)
  for(let i=0;i<5;i++)box(wood,-.807,.28+.1*i,.623,.019,.016,.449)
  for(let i of [-1,1])ivy(-.784,.671,.609+i*.152,.312)
 }else{
  bed(-.721,.617,.379,.583,'#72923c')
  tree(-.741,.658,B?.826:.817)
  flower(-.692,.116,.81,.091,2)
 }
 if(!small)post(.846,.722,.434)
 // This cart is a piece of furniture. Only its location belongs to the
 // parcel. Wheel contact, pin, loaves and the baker's arms all use metres.
 const u=-.378,cartZ=.54,{mx,my}=d.metric,crew=StreetLife.crew(d)
 const stroke=(t,h=12)=>{
  if(h<5.2||h>19.4)return 0
  const a=(t+v*4.39)%32,p=a<13?a:a-16
  const working=(a<13||a>=16&&a<22)?d.ramp(0,1.24,p)*(1-d.ramp(a<13?9:4,a<13?11:6,p)):0
  return working*(.5-.5*Math.cos((a<13?4.2:5.6)*p))
 }
 const grip=(t,h)=>{
  const f=stroke(t,h)
  return {z:.417+.153*f,y:1.009-.027*f}
 }
 place(u,deck,cartZ,0,()=>{
  d.solid('counter',0,.45,0,1.77,.90,.80)
  shade(0,.009,0,2.19,1.14)
  box('#784830',0,.806,0,1.74,.116,.79)
  box('#e5af70',0,.882,0,1.77,.036,.8)
  for(const s of [-1,1]){
   for(const a of [-1,1])box(trim,s*.68,C?.516:.386,a*.283,.083,C?.524:.772,.087)
   box(wood,s*.68,.312,0,.1,.116,.627)
   if(C){
    drum(ink,s*.68,.24,0,.037,.79,pi/2)
    for(const a of [-1,1]){
     disc(ink,s*.68,.24,.351*a,.239,.073)
     disc(wood,s*.68,.24,.394*a,.198,.017)
     disc(cream,s*.68,.24,.415*a,.053,.051)
     for(let j=0;j<4;j++)box('#d19860',s*.68,.24,.404*a,.364,.022,.009,0,0,j*pi/4)
    }
   }
   for(let i=0;i<(plus?3:2);i++){
    const x=.47+.025*(i%2),z=-.245+i*.238
    ball(s<0?'#aa5428':'#da8b3d',x*s,.973,z,.158,.082,.093)
    for(let j=-1;j<=1;j++)box('#ffd591',x*s+j*.066,1.05-.009*Math.abs(j),z,.022,.009,.089,0,-.39,-.16*j)
   }
   if(A){
    tube(trim,s*.82,1.51,-.28,.029,1.614)
    box('#ac4b30',s*.429,2.326,0,.87,.059,.98,.152)
    for(let i=0;i<4;i++)box(cream,s*(.111+i*.216),2.36,0,.088,.016,.977,.152)
   }
  }
  box(wood,0,.39,0,1.392,.057,.64)
  if(plus)for(let j=0;j<3;j++){
   box('#bd7841',j*.38-.38,.497,.075,.346,.165,.397)
   for(let s of [-1,1])box('#e2aa69',j*.38-.38,.505+.052*s,.281,.353,.034,.02)
  }
  d.motion((m,t,j,h)=>{
   const f=stroke(t,h)
   return m.makeScale(.97+.17*f,1-.34*f,.82+.32*f).setPosition(0,.922,-.109+.018*f)
  },()=>ball('#ffdb98',0,0,0,.191,.056,.161),'dough')
  d.motion((m,t,j,h)=>{
   const q=grip(t,h)
   return m.makeRotationX((q.z-.417)*24).setPosition(0,q.y,q.z-.60)
  },()=>{
   drum('#a86435',0,0,0,.041,.327,0,pi/2)
   for(const s of [-1,1])drum(wood,s*.213,0,0,.018,.106,0,pi/2)
  },'rolling pin')
 },mx,my)
 crew.hours(5.2,19.4,()=>{
  crew.person(u,deck,cartZ-.60*mx,0,porcelain,{apron:c,size:1.015,toque:true,skin:'#d28e55',
   grip,look:t=>.47*d.ramp(.32,.88,Math.cos(.447*t)),nod:t=>.065+.093*stroke(t)})
  if(plus)crew.person(u+.062,deck,cartZ+1.18*mx,-2.96,A?teal:B?'#557580':'#ce562d',
   {bag:'#ad613f',hairdo:2,greet:.47,nod:t=>.163*Math.cos(.844*t),look:t=>.44*Math.sin(t*.733)})
 },'bakery staff')
 for(let s of [-1,1])box(wood,.276,.167,.529+s*.045,.148,.208,.016,-s*.368)
 box('#24302b',.276,.171,.583,.119,.143,.013,-.368)
 for(let i=0;i<3;i++)box(chalk,.276,.196-i*.028,.582+i*.011,.089-i*.015,.008,.011,-.368)
 pot(.52,deck,.539,.07,B?1:3)
 pool(0,.083,.604,.717,.55)
 if(full){
  place(.399+.79*mx,deck,.793,0,()=>{
   d.solid('table',0,.373,0,.776,.746,.776)
   drum(wood,0,.724,0,.431,.044)
   tube(ink,0,.36,0,.058,.702)
   drum(ink,0,.016,0,.246,.032)
   drum(chalk,.089,.798,0,.054,.103)
   drum('#6c3518',.089,.85,0,.044,.004)
   ball('#d8974f',-.127,.799,.077,.129,.062,.083)
  },mx,my)
  bench(.399,deck,.793,pi*.5,.192,[7,20])
  crew.hours(7,20,()=>crew.person(.411,deck+.034,.788,pi*.5,'#864537',{size:.927,seated:true,hairdo:1,gesture:t=>d.ramp(.18,.98,Math.sin(.73*t)),look:t=>-.57*Math.sin(.385*t)}))
 }else pot(.602,deck,.801,.076,3)
 if(plus)for(let s of [-1,1])pot(s*.83,deck,-.552,.068,3)
 return Math.max(chimneyH+.106,eave+(full&&A?.69:.462))
})

// Two dispatch doors and a weighbridge. The truck stands in the marked bay,
// entirely clear of the cross roller and of the path along the pavement.
DistrictPlans.register(12,['Пункт выдачи грузов','Сортировочный склад','Распределительный центр','Грузовой терминал'],d=>{
 const {A,B,C,l,small,plus,full,ink,cream,porcelain,wood,steel,red,copper,teal,silver,deep,yellow,deck,pi,edge,
  box,drum,tube,ball,shade,pool,panel,add,disc,base,brick,beam,glow,motion,detail,place,glass,door,pane,arch,sign,
  plant,ivy,worker,rail,warning,crate,pallet,clock,ladder,turbine,guard,lampAt,roof,awning,post,tree,van,bollard}=d
 const skin=A?'#f6e1ac':B?'#bf5a3c':'#305f78',paint=A?'#b53826':B?'#215549':'#f08a22',stripe=B?'#f3c995':'#ffefc3'
 const high=small?.713:l===2?.936:plus&&!full?1.136:1.306
 const left=-.423,right=.121,mid=(right+left)/2,z=.528,F=.085,back=-.754
 const wall=(x,y,z,w,h,b)=>B?brick(x,y,z,w,h,b):box(skin,x,y,z,w,h,b)
 base(B?'#beaa94':'#979b9c',false)
 shade(0,.065,-.211,2.38,1.72)
 detail(()=>{
  for(let n=-3;n<=3;n++)box('#79736c',n*.267,.062,.49,.006,.003,.814)
  for(let j=0;j<3;j++)box('#75736b',0,.062,.323+j*.263,1.878,.004,.005)
  for(let side of [-1,1])box(stripe,.651+side*.203,.065,.567,.016,.007,.669)
  for(let j=0;j<6;j++)box(yellow,-.485+j*.142,.067,.755,.068,.009,.051,0,-.47)
 })
 // Recessed two-lane opening with real moving shutters.
 wall(-.119,(.513+high)*.5,-.334,1.439,high-.513,.838)
 for(let x of [-.718,mid,.412]){
  wall(x,.287,-.334,.206,.453,.84)
  box(ink,x,.147,F+.009,.213,.177,.043)
  if(!B)warning(x-.034,.294,F+.038,.412)
  else for(let s of [-1,1])box(cream,x+s*.076,.303,F+.014,.025,.463,.049)
 }
 wall(-.122,.291,-.696,1.419,.458,.111)
 box(ink,-.119,.534,F+.032,1.447,.057,.063)
 d.orders=true
 for(let side of [-1,1]){
  const x=side<0?left:right
  box(ink,x,.097,.016,.322,.081,1.255)
  for(let s of [-1,1])box(skin,x+s*.135,.145,-.029,.026,.081,1.104)
  for(let j=0;j<19;j++)drum(silver,x,.153,-.392+.046*j,.021,.236,0,pi/2)
  for(let s of [-1,1])box(steel,x+s*.149,.313,-.16,.019,.395,.109)
  motion((m,t,j)=>{
   const a=(side<0?j.doorIn:j.doorOut)*.92
   return m.makeScale(1,1-a,1).setPosition(x,.344+.171*a,-.167)
  },()=>{
   box('#33444d',0,0,0,.285,.341,.027)
   for(let j=-3;j<=3;j++)box(steel,0,j*.046,.019,.287,.008,.009)
   box(yellow,0,-.153,.019,.282,.018,.022)
  },side<0?'receivingDoor':'shippingDoor')
  glow('#ffcc62',x,.492,F-.025,.212,.021,.041)
  pool(x,.074,.18,.616,.663)
  for(let s of [-1,1])glow(s<0?'#f78f31':'#a1ed80',x+s*.035,.535,F+.066,.044,.02,.012)
  drum(ink,x,.127,z,.161,.061)
  drum(steel,x,.162,z,.153,.024)
  for(let s of [-1,1])box(yellow,x+s*.135,.178,z,.013,.007,.11)
 }
 for(let j=-2;j<=2;j++)drum(silver,mid+.044*j,.155,z,.021,.234,pi/2)
 for(let s of [-1,1])box(ink,mid,.122,z+s*.114,.267,.064,.026)
 for(let s of [-1,1])box(ink,mid+s*.092,.088,z,.029,.074,.139)
 motion((m,t,j)=>m.makeTranslation(left+(right-left)*j.transfer,.175,-.443+(z+.443)*(j.feed-j.leave)),()=>{
  box('#995323',0,.013,0,.222,.026,.201)
  for(let s of [-1,1]){
   box('#d39348',s*.051,.075,0,.095,.102,.184)
   box('#ffe2a4',s*.051,.127,0,.026,.009,.181)
  }
  box('#eed1a1',0,.108,.093,.072,.027,.004)
  box('#99552e',0,.134,0,.194,.014,.176)
  box('#d89543',0,.182,0,.136,.091,.142)
  box(cream,0,.185,.008,.032,.095,.137)
 },'parcel')
 // Scanner over the check scale.
 for(let s of [-1,1])box(paint,mid,.276,z+s*.148,.038,.396,.025)
 panel(paint,mid,.478,z,.127,.051,.334)
 glow('#67fcf4',mid,.45,z,.091,.013,.197)
 for(let j=-1;j<=1;j++)glow(j===0?'#ffe298':'#a2dfa2',mid+j*.027,.478,z+.171,.014,.021,.009)
 tube(ink,mid,.153,.718,.016,.173)
 panel(ink,mid,.271,.717,.119,.086,.056)
 pane(mid,.268,.751,.083,.051,2,1,1)
 // Dispatch office and canopy tie the two halls together.
 const H=small?.613:high+.101
 wall(.636,(deck+H)*.5,-.328,.409,H-deck,.869)
 door(.692,deck,.111,.212,.349,paint)
 place(.844,0,-.326,pi/2,()=>{
  pane(0,.324,.006,.569,.23,4,2,1,ink)
  if(!small)pane(-.034,H-.182,.006,.529,.225,4,2,2)
  if(plus)plant(.05,.383,.066,.412,1)
 })
 place(-.835,0,-.302,-pi/2,()=>{
  if(B)for(let i of [-1,1])arch(.196*i,.201,0,.213,.427,2)
  else pane(.018,.38,0,.572,.205,4,2,2)
  if(plus)pane(.051,high-.182,0,.524,.221,5,1,0)
 })
 place(0,0,back,pi,()=>{
  for(let j=-1;j<=1;j++){
   const x=.491*j
   if(!j)door(x,deck,0,.306,.391,ink,0)
   else pane(x,.341,0,.27,.216,3,2,j>0?2:0)
   if(plus)pane(x,high-.217,0,.319,.221,4,2)
  }
  if(!small)for(let i=0;i<2;i++)crate(-.489+i*.208,deck,.093)
  for(let j of [-1,1]){
   lampAt(j*.281,.333,.002)
   tube(steel,j*.706,high*.472,.049,.023,high-.114)
   for(let i of [0,1])tube(ink,j*.706,high*(.261+.437*i),.049,.029,.023)
   if(plus)beam(ink,j*.243,.427,.054,j*.243,.548,.167,.019)
  }
  panel(paint,0,.578,.093,.612,.051,.188,.091)
  if(full){
   d.extractor(.418,.723,.025,cream)
   for(let j=0;j<4;j++)panel(steel,-.411,.683+j*.038,.031,.324,.021,.045)
   box(ink,.416,.109,.12,.224,.071,.163)
   for(let j of [-1,1])glow('#f9c153',.416+j*.073,.112,.204,.031,.021,.012)
  }
 })
 panel(paint,mid,.569,F+.121,1.371,.045,.325,.102)
 for(let i=-7;i<=7;i++)panel(stripe,mid+i*.089,.568,.364,.014,.035,.015)
 for(let j of [-1,1])beam(ink,mid+.608*j,.327,.113,mid+.608*j,.527,.301,.027)
 if(A){
  box(paint,-.124,high,-.33,1.529,.081,.936)
  for(let j=0;j<12;j++)box('#81392b',-.782+j*.119,high+.048,-.327,.019,.032,.902)
  if(!small){
   pane(mid,high-.182,F+.017,1.109,.208,8,2,2)
   if(plus)rail(mid,high-.306,F+.116,1.237,8,ink)
  }
  box(paint,.625,H,-.31,.543,.09,.95)
  if(plus){
   box(cream,.584,H+.163,-.392,.421,.274,.443)
   pane(.585,H+.183,-.166,.334,.166,3,1,1)
   box(paint,.584,H+.309,-.395,.493,.056,.541)
   turbine(-.535,high+.051,-.49)
   turbine(-.246,high+.051,-.49)
  }
  if(full){
   for(let j of [-1,1])tube(ink,-.212+j*.273,high+.186,-.05,.014,.389)
   sign('HATO',-.212,high+.297,-.052,.791,.269,paint)
   for(let j=0;j<3;j++)glow('#ffe382',-.405+j*.173,high+.427,.019,.085,.014,.058)
  }
 }else if(B){
  for(let j of [-1,1]){
   const x=mid+j*.338
   roof(x,high,-.322,.714,.969,.248,paint,cream)
   if(!small)arch(x,.637,.147,.439,high-.477,2,ink)
   else pane(x,high+.065,.127,.192,.089,3,1,2)
  }
  box(cream,.633,H,-.334,.462,.076,.918)
  roof(.631,H+.029,plus?-.578:-.319,.536,plus?.409:.916,.171,paint,cream)
  if(plus){
   const h=H+.416
   brick(.61,H+.19,-.08,.385,.501,.403)
   clock(.61,h-.134,.142,.13)
   box(cream,.61,h+.071,-.074,.437,.061,.45)
   d.hipped(.61,h+.109,-.074,.473,.487,.257,paint)
   if(full){tube(copper,.611,h+.456,-.074,.014,.201);ball('#fac77a',.61,h+.562,-.074,.036)}
  }
  if(full){ivy(-.774,high,.171,.809);ivy(.337,high,.136,.488)}
 }else{
  for(let i=0;i<2;i++){
   const x=mid+(i-.5)*.697
   add(skin,d.tooth,x,high,-.31,.698,.218,.846)
   box('#214352',x,high+.13,-.318,.758,.053,.908,0,0,.303)
   place(x+.349,0,-.311,pi/2,()=>pane(0,high+.101,0,.746,.132,6,1,2))
  }
  if(!small){
   pane(mid,high-.159,.092,1.16,.206,8,1,1)
   for(let s of [-1,1])box(paint,mid+s*.629,high-.23,.11,.044,.435,.075)
  }
  panel(steel,.64,H,-.316,.476,.091,.934)
  if(plus){
   box(paint,.61,H+.068,-.239,.559,.095,.61)
   box(silver,.61,H+.234,-.243,.504,.243,.549)
   pane(.61,H+.219,.042,.413,.148,4,1,1)
   panel(paint,.61,H+.373,-.24,.584,.071,.63)
   ladder(.371,.119,.172,high-.137,.082,yellow)
   if(full){rail(.611,H+.405,.053,.532,5,yellow);turbine(.591,H+.408,-.218)}
  }
 }
 if(!B){
  // Banded glazing and brise-soleil make the upper cargo gallery readable.
  if(plus){
   const y=.738,h=high-.927
   for(let i=0;i<3;i++){
    const u=-.616+i*.331
    pane(u,y+h*.25,.099,.277,Math.min(.205,h*.691),3,1,i===0?2:1)
    panel(paint,u,y+h*.25+.111,.143,.301,.019,.102,.21)
   }
   for(let i=0;i<7;i++)panel(stripe,.191,y-.054+i*.023,.113,.132,.013,.019)
   panel(steel,mid,high-.322,.152,1.216,.032,.14)
   panel(paint,mid,high-.347,.215,1.209,.024,.023)
   if(A)for(let j of [-1,1]){
    panel(steel,mid+j*.447,high-.309,.226,.254,.045,.078)
    plant(mid+j*.447,high-.287,.22,.249,j+1)
   }
   if(C){
    for(let s of [-1,1])tube(silver,-.777+s*.025,.664,.168,.013,1.083)
    for(let j=0;j<4;j++)box(ink,-.78,.372+j*.163,.182,.101,.018,.021)
    for(let j=0;j<2;j++)panel(steel,.815,.726+j*.081,.136,.032,.023,.079)
   }
  }
  for(let s of [-1,1]){
   box(paint,s*.834,high*.5,-.737,.049,high-.074,.06)
   box(steel,s*.835,.183,-.738,.061,.23,.071)
   tube(silver,s*.863,.306,-.697,.018,.477)
  }
  detail(()=>{
   for(let j=0;j<13;j++){
    const z=-.653+j*.059
    box(A?'#dac287':'#1b475a',.844,.124,z,.023,.123,.018)
   }
  })
  if(C&&full)for(let j=0;j<2;j++){
   const u=-.634+j*.684
   panel('#213949',u,high+.219,-.308,.379,.025,.657,0,0,.303)
   for(let i=0;i<5;i++)panel('#416995',u,high+.237,-.553+i*.121,.35,.016,.108,0,0,.303)
  }
 }else{
  for(let x of [-.829,-.149,.532]){
   box('#a54929',x,high*.5+.041,.133,.067,high-.068,.085)
   for(let y of [.14,.492,high+.009])box(cream,x,y,.155,.085,.046,.077)
  }
  if(full){
   for(let i=0;i<2;i++)box('#934728',.638,H+.029+i*.384,.139,.325,.013,.018)
   for(let j=0;j<2;j++)plant(-.769+.21*j,deck,.842,.193,j)
   place(.855,0,-.334,pi/2,()=>awning(0,.496,.016,.654,.101,paint,paint,8))
  }
 }
 if(!A||!full)sign(B?'RELAIS':A?'HATO':'FREIGHT',mid,.627,.342,.639,.119,paint)
 if(!small){
  if(!B)pane(.626,H-.189,.121,.282,.209,3,2,1)
  else pane(.626,H-.249,.121,.24,.18,2,2,2)
  van(.675,.531)
 }else{
  pallet(.629,.53,.366,.337)
  for(let s of [-1,1])crate(.629+s*.087,.127,.538,.146,.127,.164)
  crate(.619,.272,.536)
 }
 if(full){
  worker(-.759,deck,.649,1.807,true)
  if(!B){bollard(-.828,.864);bollard(-.569,.864)}
  post(.865,.841,.482)
 }else worker(-.76,deck,.681,1.771)
 if(plus){
  for(let j=0;j<3;j++)crate(-.783,deck+.118*j,.309,.159,.108,.169)
  if(!B)lampAt(.367,.384,.182)
 }
 return B&&plus?H+(full?1.026:.811):Math.max(high+.34,H+(plus?.572:.282))
})
