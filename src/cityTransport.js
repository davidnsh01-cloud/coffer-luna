// Transport buildings. Rolling stock belongs to the route, and the local
// concourse, passengers and departure signal follow that same timetable.
const trainShedGlass=new T.MeshLambertMaterial({transparent:true,opacity:.27,depthWrite:false,flatShading:true})
DistrictPlans.register(25,['Полустанок','Железнодорожная станция','Пассажирский вокзал','Центральный вокзал'],d=>{
 const {A,B,C,l,small,plus,full,ink,deep,cream,wood,steel,red,silver,copper,teal,yellow,deck,pi,porcelain,
  add,box,panel,drum,disc,tube,glow,ball,shade,pool,place,beam,detail,base,brick,cap,metal,bulb,ring,half,
  ramp,motion,arch,door,pane,roof,hipped,awning,plant,lampAt,fence,bench,post,tree,flower,ivy,clock,sign}=d
 const c=A?'#1c6865':B?'#275243':'#246484',trim=A?'#773b2a':B?'#672e22':'#1e384d',stripe=A?'#ee562e':B?'#b64029':'#f39624'
 const x=-.368,F=.297,z=-.259,w=1.01,H=[.841,1.056,1.277,1.504][l-1]
 const railX=.557
 const wall=(x,y,z,w,h,r)=>B?brick(x,y,z,w,h,r):box(A?'#edd7af':'#e6e2cf',x,y,z,w,h,r)
 base(B?'#bcaa93':'#a5a9a9',false)
 // Ticket hall, with an actual opening for boarding.
 shade(x,.064,z,1.665,1.99)
 // Keep the platform walkable on both sides of the central staircase.
 // StreetEntry builds the missing strip from the lowered soil to the sill.
 const cut=StreetEntry.platformOpening(d.metric)
 function deckSlab(a,b,front){
  if(b>a)d.platform('#c8bda6',(a+b)*.5,.113,(front-.777)*.5,b-a,.104,front+.777)
 }
 deckSlab(-.9335,cut.left,.901)
 deckSlab(cut.left,cut.right,cut.back)
 deckSlab(cut.right,.3035,.901)
 for(let i=0;i<13;i++)box(i%2?'#fad36a':'#fff0b0',.257,.169,-.76+.129*i,.036,.01,.094)
 wall(x,(H+.504)/2,z,w,H-.504,1.112)
 wall(-.617,.337,z,.508,.356,1.112)
 wall(.062,.337,z,.144,.355,1.112)
 wall(-.198,.337,-.602,.376,.355,.428)
 box(deep,-.18,.339,-.365,.363,.351,.052)
 box(trim,-.181,.509,F+.022,.438,.069,.053)
 for(let s of [-1,1]){
  const a=-.187+s*.178
  box(trim,a,.329,F+.021,.036,.346,.06)
  box(cream,a,.231,F+.03,.059,.137,.072)
 }
 glow('#ffdc83',-.187,.458,F-.022,.249,.021,.104)
 pool(-.187,.169,.448,.684,.61)
 StreetEntry.sliding(d,-.187,.165,F,.303,.313,c,true,{
  face:F+.027,sill:.165,depth:.48,priority:8,width:1.97,role:'ticket hall door',
  rush:j=>Number(j?.board||j?.doors||0)
 })
 pane(-.611,.364,F+.015,.328,.169,3,1,2,trim)
 box(wood,-.621,.261,F+.051,.411,.047,.127)
 for(let i of [-1,1])glow('#ffd684',-.629+i*.102,.391,.35,.109,.019,.018)
 for(let side of [-1,1]){
  place(x+side*.506,0,z,side*pi/2,()=>{
   for(let j of [-1,0,1]){
    if(B&&plus)arch(.344*j,.262,0,.203,H-.374,2,c)
    else{
     pane(.334*j,.349,.009,.221,.188,2,2,2,trim)
     if(!small)pane(.332*j,H-.167,.009,.222,.187,2,2,1)
     else pane(.334*j,.647,.012,.216,.11,2,1,1)
    }
   }
   if(full&&side===-1)for(let i=0;i<3;i++)plant((i-1)*.306,.116,.051,.264,i)
  })
 }
 place(x,0,-.821,pi,()=>{
  for(let j of [-1,1])pane(j*.309,.322,.011,.223,.218,2,2,2)
  door(0,deck,.02,.201,.367,trim,1)
  if(plus)pane(0,H-.249,0,.801,.227,7,2,1)
  if(!small){
   box(c,0,.481,.086,.436,.037,.139,.089)
   glow('#ffd68c',0,.457,.129,.279,.014,.028)
   for(let j of [-1,1]){
    box(c,j*.441,.337,.044,.043,.521,.087)
    if(plus)plant(j*.306,.135,.068,.186,j+1)
    if(full)beam(trim,j*.164,.337,.038,j*.164,.459,.136,.018)
   }
   if(full)sign(A?'KAZE':B?'CENTRAL':'UNION',0,.711,.042,.451,.117,c)
  }
 })
 panel(c,x,.556,F+.096,w+.079,.053,.191,.072)
 for(let i of [-1,1])beam(trim,x+i*.419,.354,.323,x+i*.419,.531,.471,.026)
 sign(A?'KAZE':B?'CENTRAL':'UNION',x,.59,.482,.62,.111,c)
  // A high clerestory and a station clock remain legible above the train
  // on the local halt as well as on the larger passenger concourses.
  if(small){
   if(!B){
    pane(x,.72,F+.019,.808,.133,7,1,1,trim)
    box(trim,x,.819,F+.039,1.016,.036,.065)
   }
   if(A){
    box(cream,x,H+.062,.095,.295,.293,.319)
    hipped(x,H+.207,.095,.371,.392,.144,c,trim)
    clock(x,H+.103,.269,.111)
    for(const j of [-1,1]){
     tube(ink,x+.417*j,.48,.445,.014,.117)
     glow('#ffce76',x+.417*j,.412,.445,.063,.094,.066)
    }
   }else if(C)clock(x,H+.058,.372,.101)
   plant(-.678,.171,.644,.307,2)
   lampAt(-.829,.387,.722)
  }
 if(A){
  hipped(x,H,z,1.131,1.23,.278,c,trim)
  for(let a of [-1,1])box(trim,x+.463*a,H*.5+.09,F+.022,.049,H-.112,.066)
  if(!small){
   pane(x,H-.149,F+.021,.817,.203,8,2,2,trim)
   for(let s of [-1,1])plant(x+.311*s,H-.258,.375,.181,s+1)
  }
  if(plus){
   for(let j=0;j<9;j++)box(trim,x+(j-4)*.103,.717,.373,.034,.236,.053)
   box(wood,x,.717,.395,.957,.031,.077)
   box(cream,x,H+.255,-.233,.487,.259,.511)
   hipped(x,H+.399,-.233,.641,.671,.158,c)
   clock(x,H+.255,.046,.129)
   if(full){
    pane(x,.853,F+.063,.791,.166,6,1,1,c)
    for(let j=-2;j<=2;j++){
     const u=x+j*.162
     tube(ink,u,.51,.52,.009,.13)
     add('#ea5225',sphere,u,.441,.52,.041,.067,.044,0,0,0,bulb)
     tube(ink,u,.389,.52,.031,.015)
    }
   }
  }
 }else if(B){
  roof(x,H,z,1.108,1.247,.336,c,cream)
  for(let s of [-1,1]){
   const u=x+s*.317
   if(!small)arch(u,plus?.633:.591,.35,.191,H-(plus?.698:.621),2,c)
   brick(x+s*.448,H/2+.059,.336,.073,H-.112,.112)
   box(cream,x+s*.449,H-.029,.349,.117,.061,.122)
   beam(cream,x+s*.557,H,.374,x,H+.361,.374,.046)
  }
  const crown=H+(plus?.436:.112)
  if(plus){
   brick(x,H+.021,.231,.377,.93,.403)
   pane(x,H-.128,.442,.195,.345,2,3,2)
   for(let j of [-1,1])box(cream,x+.169*j,H+.021,.445,.029,.941,.034)
   box(cream,x,crown+.068,.249,.449,.087,.479)
   hipped(x,crown+.115,.249,.496,.527,.239,c)
   tube(copper,x,crown+.419,.249,.014,.158)
   ball('#ffe285',x,crown+.476,.249,.043)
   if(full){ivy(-.781,1.112,.414,.393);ivy(-.827,1.239,.41,.651)}
  }
  clock(x,crown-(plus?.142:.011),plus?.457:.395,plus?.144:.103)
 }else{
  panel(c,x,H,z,1.079,.112,1.205)
  if(!small)pane(x,H-.181,F+.018,.819,.216,6,1,1)
  for(let s of [-1,1]){
   panel(trim,x+s*.411,H*.5+.061,.315,.068,H-.07,.076)
   if(plus)for(let i=0;i<4;i++)box(stripe,x+s*(.231+.042*i),H*.5+.276,.362,.018,H-.566,.066)
  }
  if(plus){
   for(let i=0;i<3;i++)box(porcelain,x,H+.105+i*.076,.063,.591-i*.111,.089,.614-i*.077)
   pane(x,.849,F+.024,.412,.312,4,2,2,trim)
   clock(x,H+.062,.382,.147)
   if(full){
    panel(c,x,H+.395,.071,.231,.331,.232)
    tube(steel,x,H+.678,.068,.018,.296)
    for(let j=0;j<3;j++)panel(silver,x,H+.332+j*.081,.077,.274,.029,.238)
    glow('#ff7a52',x,H+.834,.068,.043,.051,.049)
   }
  }
 }
 // Glass train shed and terminal track with rail stops.
 for(let i=0;i<15;i++)box('#63402e',railX,.089,-.827+.119*i,.414,.048,.052)
 for(let s of [-1,1]){
  panel(steel,railX+s*.139,.127,.004,.028,.051,1.783)
  box(ink,railX+s*.138,.177,.866,.071,.14,.055,-.31)
  box(stripe,railX+s*.094,.247,.863,.172,.046,.051)
 }
 for(let i=0;i<4;i++)box(cream,railX+(i-1.5)*.082,.249,.89,.047,.044,.006)
 for(let j of [-1,1]){
  const u=railX+j*.294
  for(let i=0;i<3;i++){
   const w=-.768+i*.404
   box(c,u,.363,w,.037,.549,.042)
   box(ink,u,.184,w,.061,.181,.062)
   beam(c,u,.454,w,u-j*.129,.61,w,.025)
  }
  panel(c,u,.62,-.398,.061,.046,1.005)
 }
 // Both tracks and rolling stock can now extend beyond the lot. In dense
 // blocks Railway adds a recessed black lining here for the tunnel mouth.
 place(railX,0,-.886,pi,()=>{
  for(let s of [-1,1]){
   box(c,s*.254,.318,.021,.035,.476,.049)
   for(let i=0;i<3;i++)box(i%2?ink:stripe,s*.253,.15+.053*i,.048,.037,.048,.012)
  }
  box(c,0,.566,.025,.568,.043,.066)
  if(!small)for(let i of [-1,1])glow('#ffb842',i*.203,.618,.034,.076,.026,.029)
 })
 // Thin glazed vaults leave the boarding door legible at city zoom.
 const canopy=(x,y,z,w,h,r,pitch)=>add('#86cbdf',cube,x,y,z,w,h,r,0,0,pitch,trainShedGlass)
 if(B){
  for(let j=0;j<8;j++){
   const a=pi*(j+.5)/8,X=railX+.321*Math.cos(a),Y=.616+.248*Math.sin(a)
   const slope=Math.atan2(.248*Math.cos(a),-.321*Math.sin(a))
   canopy(X,Y,-.499,.098+.027*Math.sin(a),.017,.782,slope)
   for(let i of [-1,1])box(c,X,Y,-.499+i*.379,.138,.035,.033,0,0,slope)
   if(j===1||j===6)panel(c,X,Y,-.499,.014,.025,.766,0,0,slope)
  }
  panel(trim,railX,.874,-.499,.046,.022,.788)
 }else{
  const pitch=A?.107:-.115
  for(let j of [-1,1]){
   canopy(railX+j*.164,.661+j*pitch*.164,-.501,.317,.015,.776,pitch)
   panel(c,railX+j*.343,.659+j*pitch*.343,-.501,.064,.061,.811,pitch)
  }
  panel(c,railX,.667,-.501,.027,.032,.802,pitch)
  for(let i of [-1,0,1])box(c,railX,.669,-.501+i*.39,.756,i?.049:.023,i?.048:.016,0,0,pitch)
 }
 for(let s of [-1,1])glow('#ffe4ac',railX+s*.204,.589,-.129,.131,.019,.063)
 if(!small){
  box(ink,.876,.383,.414,.024,.603,.022)
  box(ink,.875,.63,.426,.11,.201,.107)
  disc('#38201f',.875,.668,.481,.034,.028)
  disc('#113735',.875,.593,.481,.034,.028)
 }
 d.continuous=true
 if(!small)for(let go of [0,1]){
  motion((m,t,j)=>{
   const a=j?.green?1:0
   const r=(go?a:1-a)*.029+.003
   return m.makeScale(r,r,.019).setPosition(.875,.668-.075*go,.507)
  },()=>add(go?'#53ff9a':'#ff4634',sphere,0,0,0,1,1,1,0,0,0,bulb))
 }
 const walk=j=>j?.step||0
 const passengers=StreetLife.crew(d)
 motion((m,t,j)=>{
  const a=walk(j),onboard=ramp(.768,.915,a)
  // Board only once the near pair of doors has opened completely.
  const x=-.183+.732*ramp(.317,1,a),z=.063+.494*ramp(0,.452,a)+((j?.doorZ||.387)-.557)*ramp(.465,.704,a)
  const turn=pi*.5*ramp(.295,.517,a)+.49*Math.sin(pi*ramp(.456,.714,a))
  const step=Math.abs(Math.sin(a*pi*13))
  const visible=1-.999*ramp(.931,.99,a)
  return m.makeRotationY(turn).scale(V(visible,visible,visible)).setPosition(x,.165+.091*onboard+.009*step,z)
 },()=>{
  const coat=A?'#c23523':B?'#e99225':'#138e85'
  // Match the passengers in the hall. Use timetable progress rather than
  // wall time for the gait, including when the simulation is paused.
  passengers.person(0,0,0,0,coat,{
   size:.987,hat:coat,bag:'#834428',trousers:ink,
   stride:(t,j)=>walk(j)*1.287,
   step:(t,j)=>ramp(.002,.031,walk(j))*(1-ramp(.921,.986,walk(j)))
  })
 },'traveller')
 if(!small){
  bench(-.554,.166,.448,0,.363,[0,24])
  passengers.person(-.563,.205,.459,.553,A?'#257a83':B?'#a04c38':'#436598',{
   seated:true,size:.92,carry:'#ddaa5f',hairdo:2,
   look:(t,j)=>j?.green?.861:j?.step>.12?.586:Math.sin(.431*t)*.17,
   nod:t=>.14+.146*Math.cos(t*.819)
  })
  box('#b96f36',-.364,.23,.533,.101,.121,.059)
  for(const s of [-1,1])box(ink,-.364+.026*s,.229,.533,.009,.128,.064)
  box(wood,-.364,.301,.533,.059,.014,.032)
  post(.824,.816,.575,trim)
 }
 if(plus){
  flower(-.812,.167,.819,.096,2)
  plant(-.532,.166,.794,.305,A?0:3)
  lampAt(.089,.404,.341)
  post(-.859,.625,.461,trim,.168)
 }
 if(full)for(let j=0;j<2;j++){
  box(j?trim:wood,.124,.225,.728+j*.089,.131,.12,.089)
  box('#f9ca83',.124,.25,.728+j*.089,.137,.023,.092)
 }
 return Math.max(.942,H+(B&&plus?.987:C&&full?.876:A&&plus?.618:.449))
})
DistrictPlans.register(26,['Аэродром','Аэровокзал','Региональный аэропорт','Международный аэропорт'],d=>{
 const {A,B,C,l,small,plus,full,deck,steel,ink,cream,porcelain,red,silver,teal,wood,yellow,copper,deep,pi,
  box,ball,tube,disc,drum,panel,glow,add,shade,pool,beam,place,detail,metal,bulb,cap,oct,ring,taper,
  base,pane,arch,door,sign,plant,rail,worker,post,ladder,clock,turbine,motion,ramp}=d
 const c=A?'#b43e2c':B?'#236459':'#176598',stripe=A?'#2d6572':B?'#a7723c':'#f08325',paint=B?'#eacea2':'#e6edec'
 const X=-.254,Z=-.51,H=small?.472:l===2?.708:l===3?.913:1.128,F=-.193
 const ux=.622,uz=-.464
 base('#9c9b91',false)
 shade(0,.063,Z,2.632,1.347)
 shade(-.113,.065,.388,1.898,1.032)
 for(let i=-2;i<=2;i++){
  box('#777773',i*.368,.061,.38,.007,.002,1.084)
  box('#80817b',0,.062,.383+i*.254,1.84,.002,.005)
 }
 for(let i=0;i<7;i++)box(cream,-.483+i*.071,.066,.826,.046,.007,.091)
 // Gates and shaded check-in gallery. All sides of the terminal have windows.
 box(paint,X,.253,Z,1.228,.398,.644)
 box(ink,X,.143,F,1.218,.165,.038)
 box(c,X,.453,Z,1.314,.049,.734)
 if(!small)box(paint,X,(.437+H)/2,Z,1.224,H-.437,.654)
 for(let s of [-1,1]){
  const u=X+s*.374
  pane(u,.297,F+.015,.376,.212,4,2,2)
  place(X+s*.619,0,Z,s*pi*.5,()=>{
   pane(0,.284,0,.479,.184,4,1,1)
   if(plus)pane(0,H-.152,0,.527,.188,5,1,1)
  })
  for(let i of [-1,1])box(steel,u+i*.205,.278,F+.067,.029,.347,.038)
  glow('#ffdd8a',u,.424,F+.042,.288,.019,.039)
  if(plus)plant(u,.098,F+.087,.31,s+2)
 }
 door(X,deck,F+.026,.259,.306,ink)
 pool(X,.074,F+.152,.799,.432)
 place(X,0,Z-.33,pi,()=>{
  pane(0,.281,0,.997,.187,8,2,1)
  if(plus)for(let s of [-1,1])pane(s*.286,H-.157,.001,.487,.153,4,1,2)
  if(!small){
   panel(c,0,.412,.041,1.198,.04,.098)
   for(let i of [-1,1]){
    tube(steel,i*.558,.064+H*.427,.038,.016,H*.854)
    if(full)d.extractor(.362*i,.679,.006)
   }
   if(full){
    for(let j of [-1,1])beam(steel,.48*j,.548,.024,.17*j,.548,.024,.015)
    sign('AIR',0,.656,.034,.294,.115,c)
   }
  }
  if(full)for(let j=0;j<4;j++){
   box(steel,-.41+j*.259,.135,.066,.2,.129,.096)
   for(let k=0;k<3;k++)box(ink,-.41+j*.259,.098+k*.043,.119,.169,.014,.014)
  }
 })
 if(A){
  if(!small)pane(X,H-.127,F+.019,1.079,.159,9,1,1)
  if(plus){
   pane(X,.584,F+.044,1.062,.185,8,2,2)
   box(c,X,.471,F+.107,1.269,.029,.214)
   rail(X,.493,F+.198,1.161,12,ink)
  }
  panel(ink,X,H+.038,Z,1.346,.061,.769)
  for(let j=-5;j<=5;j++)box(c,X+j*.118,H+.078,Z,.026,.023,.755)
  if(full){
   panel(c,X,H+.172,Z,.741,.216,.428)
   pane(X,H+.196,Z+.215,.629,.129,5,1,2)
   panel(ink,X,H+.314,Z,.847,.049,.518)
   rail(X,H+.355,Z+.221,.773,8,silver)
  }
 }else if(B){
  for(let j of [-1,1]){
   const x=X+j*.413
   if(!small)arch(x,.472,F+.029,.194,H-.462,2,ink)
   if(plus)for(let i=0;i<3;i++)box(c,x,H-.362+.027*i,F+.069,.285,.012,.027)
  }
  const crown=H+.164
  box(cream,X,crown*.5+.041,Z+.011,.437,crown-.078,.706)
  if(plus)pane(X,.606,F+.061,.253,.646,3,3,2,c)
  else pane(X,.283,F+.061,.256,.283,3,2,2,c)
  box(c,X,H+.054,Z,1.334,.059,.729)
  for(let j=0;j<3;j++)panel(c,X,crown+.083*j,Z,.562-j*.122,.086,.615-j*.121)
  for(let j of [-1,1])for(let i=0;i<3;i++)box(cream,X+j*(.15+.026*i),crown*.5+.064,F+.094,.016,crown-.054,.051)
  clock(X,crown-.08,F+.135,.111)
 }else{
  if(!small)pane(X,H-.145,F+.034,1.157,.192,10,1,1)
  if(plus)pane(X,.578,F+.043,1.134,.192,10,1,2)
  for(let s of [-1,1]){
   box(steel,X+s*.333,H+.08,Z,.719,.06,.821,0,0,s*.215)
   box(paint,X+s*.333,H+.085,F+.11,.719,.077,.043,0,0,s*.215)
   for(let j=0;j<5;j++)box(c,X+s*.333,H+.114,Z-.318+j*.156,.674,.027,.016,0,0,s*.215)
   beam(stripe,X+s*.24,.129,F+.083,X+s*.567,H+.079,F+.096,.037)
  }
 }
 if(plus&&!B){
  const center=(H-.213+.664)*.5
  box(A?'#e4bc88':stripe,X,center,F+.071,1.293,.074,.063)
  for(let j=0;j<11;j++)box(A?ink:cream,X+(j-5)*.107,center,F+.111,.075,.037,.023)
  for(let s of [-1,1])box(steel,X+s*.604,H*.5+.101,F+.034,.039,H-.149,.054)
 }
 if(full&&A)for(let j of [-1,1]){
  panel(steel,X+.513*j,H+.108,-.39,.154,.123,.21)
  for(let i=0;i<3;i++)box(deep,X+.513*j,H+.078+i*.035,-.28,.111,.014,.019)
 }
 if(full&&C){
  box(stripe,X,H+.063,Z,.241,.092,.351)
  for(let i=0;i<5;i++)box(silver,X,H+.117,-.632+i*.062,.209,.029,.029)
 }
 panel(ink,X,.409,F+.072,.563,.027,.199)
 sign(A?'SORA':B?'AERO':'VIA',X,.45,F+.147,.483,.126,c)
 // This is the city ticket desk. The control tower, runway, service
 // personnel and regional aircraft belong exclusively to the airfield.
 const gateH=H+(plus?.144:.093)
 box(paint,ux,.055+gateH*.5,uz,.492,gateH,.737)
 box(stripe,ux,.092,uz,.509,.082,.757)
 for(let j=0;j<(small?1:plus?3:2);j++){
  const y=.276+j*.318
  pane(ux,y,uz+.373,.387,.206,3,2,1)
  place(ux+.25,0,uz,pi*.5,()=>pane(0,y,0,.598,.203,4,2,1))
  place(ux,0,uz-.373,pi,()=>pane(0,y,0,.374,.192,4,1,2))
  panel(c,ux+.257,y+.112,uz,.073,.036,.725)
 }
 panel(c,ux,gateH+.082,uz,.594,.082,.791)
 panel(cream,ux,gateH+.134,uz,.607,.028,.813)
 for(let j of [-1,1])panel(stripe,ux+j*.207,.058+gateH*.5,uz+.392,.036,gateH,.053)
 if(!small){
  for(let i of [-1,1]){
   box(steel,ux,gateH+.203,uz+.174*i,.369,.107,.247)
   for(let j=-2;j<=2;j++)box(ink,ux+.062*j,gateH+.261,uz+.174*i,.029,.011,.182)
  }
 }
 if(full){
  tube(steel,.85,gateH+.262,uz+.365,.014,.334)
  glow('#ff7259',.85,gateH+.448,uz+.365,.039,.043,.041)
 }
 // Covered transfer stop, route board and baggage drop.
 box(steel,.593,.085,.404,.549,.057,.826)
 box(ink,.592,.221,.012,.442,.236,.082)
 box(stripe,.592,.361,.019,.475,.046,.125)
 for(let j of [-1,1]){
  tube(steel,.59+.202*j,.304,.04,.014,.419)
  tube(steel,.59+.202*j,.304,.711,.014,.419)
  panel(c,.59+.109*j,.526,.371,.248,.044,.847,0,0,-.132*j)
  glow('#ffd19b',.59+.109*j,.491,.386,.023,.016,.413)
 }
 for(let j=0;j<6;j++)box(j%2?ink:steel,.586+.039*(j-2.5),.139,.329,.024,.026,.589)
 for(let j=0;j<2;j++){
  motion((m,t)=>{
   const u=((t+5*j)%10)/10,q=ramp(.156,.824,u)
   const show=.039+.961*(ramp(.013,.141,u)-ramp(.775,.908,u))
   return m.makeScale(show,show,show).setPosition(.578,.15,.529-.527*q)
  },()=>{
   box(j?stripe:'#a45339',0,.049,0,.102,.092,.083)
   box(cream,0,.05,0,.016,.096,.089)
   box(ink,0,.104,0,.044,.017,.023)
  },'baggage')
 }
 worker(.399,.119,.525,.984,true)
 box(ink,.186,.19,.523,.063,.237,.058)
 box(c,.186,.349,.52,.18,.187,.081)
 for(let i=0;i<3;i++)box(i===2?'#ff904d':'#feefbb',.188,.397-i*.048,.567,.122,.019,.014)
 d.bench(-.672,deck,.463,-pi*.42,.341)
 if(!small){
  d.flower(-.747,deck,.805,.138,1)
  d.flower(-.759,deck,.173,.145,3)
  post(.855,.851,.577,ink)
 }
 if(plus){
  shade(-.469,.071,.482,.495,.261)
  worker(-.478,deck,.47,1.895,false)
  plant(.08,.077,.173,.414,2)
 }
 return Math.max(H+(B?.541:.488),gateH+(full?.484:.319))
})
DistrictPlans.register(28,['Портовый склад','Таможенный терминал','Контейнерный порт','Морские ворота'],d=>{
 const {A,B,C,l,small,plus,full,deck,ink,deep,steel,silver,cream,porcelain,wood,teal,red,yellow,copper,pi,
  box,panel,drum,disc,ball,tube,add,glow,pool,shade,beam,place,detail,cap,ring,metal,bulb,oct,taper,base,brick,
  hipped,roof,rail,post,door,pane,arch,plant,sign,warning,ladder,worker,guard,bollard,motion,ramp,hoop}=d
 const frame=A?'#ba4326':B?'#1f5659':'#d68a21',paint=A?'#286879':B?'#ac573a':'#2c526c',cargo=A?'#e48528':B?'#318693':'#ca4430'
 const X=-.343,U=.333,Z=.383,F=-.053,high=small?.659:l===2?.814:plus&&!full?1.042:1.247,H=small?.886:l===2?1.091:plus&&!full?1.321:1.517
 const wall=(x,y,z,w,h,d)=>B?brick(x,y,z,w,h,d):box(paint,x,y,z,w,h,d)
 base('#999992',false)
 shade(0,.065,-.356,2.47,1.787)
 for(let s of [-1,1]){
  const u=s<0?X:U
  shade(u,.069,.176,.633,1.774)
  for(let j of [-1,1]){
   box(s<0?'#e8d9ba':'#454849',u+j*.2,.065,.246,.021,.008,1.361)
   if(s>0)panel(silver,u+j*.115,.081,-.018,.019,.028,1.603)
  }
  for(let j=0;j<4;j++)box('#ffba46',u-.149+j*.093,.071,.902,.057,.009,.053,0,-.357)
  glow('#f8dfa2',u,.513,F+.018,.31,.018,.054)
  pool(u,.083,F+.049,.623,.692)
  for(let j of [-1,1])warning(u+j*.246,.304,-.045,.402)
 }
 // Leave both dock doors hollow right to the rear bulkhead.
 for(let u of [-.715,0,.715]){
  wall(u,.287,-.456,u===0?.197:.286,.463,.814)
  box(ink,u,.166,F+.014,u===0?.188:.267,.19,.024)
  if(u!==0)box(cream,u,.329,F+.022,.137,.084,.028)
 }
 door(0,deck,F+.057,.185,.364,ink,1)
 box(deep,0,.313,-.842,1.686,.506,.082)
 wall(0,(high+.515)*.5,-.456,1.716,high-.514,.814)
 box(ink,0,.531,F+.014,1.735,.041,.038)
 for(let i of [-1,1])place(.864*i,0,-.461,pi*.5*i,()=>{
  if(B)arch(.012,.213,.006,.295,.337,2)
  else pane(0,.369,.006,.504,.171,4,2,1)
  if(plus)pane(.023,high-.181,.009,.531,.204,4,2,2)
  for(let j=0;j<6;j++)box(steel,-.307+j*.122,.126,.022,.077,.053,.034)
 })
 place(0,0,-.86,pi,()=>{
  door(0,deck,.018,.25,.369,ink,1)
  panel(frame,0,.471,.078,.361,.036,.104,.085)
  glow('#ffdb8c',0,.446,.102,.216,.015,.026)
  if(!small)sign(A?'MINATO':B?'HAVEN':'DOCK',0,.615,.042,.381,.096,frame)
  for(let s of [-1,1]){
   pane(.491*s,.336,.028,.463,.193,4,2,2)
   if(plus)pane(.435*s,high-.216,.008,.566,.208,5,2,0)
   box(frame,s*.744,.311,.046,.038,.442,.058)
   for(let i=0;i<3;i++)box(i%2?ink:yellow,s*.744,.126+i*.046,.078,.04,.043,.012)
   panel(silver,s*.49,.221,.06,.476,.027,.074)
   if(plus){
    tube(silver,s*.799,high*.5+.041,.034,.022,high-.092)
    if(full)d.extractor(s*.53,.733,.017,cream)
   }
  }
 })
 if(!small){
  for(let i=0;i<3;i++)pane((i-1)*.506,high-.127,F+.013,.412,.168,3,1,1)
  if(plus)for(let i=0;i<2;i++){
   if(B)arch((i-.5)*.811,.617,F+.052,.192,.263,2)
   else pane((i-.5)*.806,.677,F+.013,.734,.137,6,1,2)
  }
 }
 function container(x,y,z,c){
  box(c,x,y+.103,z,.279,.206,.444)
  for(let s of [-1,1]){
   box(ink,x+s*.129,y+.104,z+.223,.014,.207,.012)
   box(ink,x+s*.063,y+.104,z+.225,.011,.166,.011)
   box(silver,x+s*.062,y+.067,z+.233,.039,.009,.007)
   for(let j=0;j<6;j++)box(c,x+s*.141,y+.102,z-.188+.076*j,.017,.179,.027)
   for(let i=0;i<=1;i++)box(steel,x+s*.137,y+.009+i*.191,z,.013,.017,.462)
  }
  box(cream,x-.091,y+.143,z+.232,.038,.049,.006)
 }
 if(A){
  box(ink,0,high,-.454,1.792,.07,.867)
  for(let i=-9;i<=9;i++)panel('#245166',i*.089,high+.044,-.449,.024,.019,.837)
  if(!small)place(-.534,high+.049,-.437,pi*.5,()=>{
   container(-.162,0,0,'#c64125');container(.162,0,0,'#2b7382')
   if(full)container(.162,.219,0,'#e69129')
  })
  if(plus){
   box(cream,.306,high+.214,-.501,.818,.372,.489)
   pane(.312,high+.235,-.251,.682,.196,6,2,1)
   panel(frame,.309,high+.431,-.508,.88,.061,.553)
   sign('MINATO',.194,high+.568,-.198,.519,.149,frame)
   if(full){tube(ink,.555,high+.638,-.491,.019,.371);glow('#ff6a34',.555,high+.84,-.491,.043,.058,.038)}
  }
 }else if(B){
  for(let i of [-1,1])roof(.436*i,high,-.461,.892,.898,.321,frame,cream)
  for(let i of [-1,1]){
   disc(ink,i*.436,high+.095,.011,.091,.054)
   disc('#8ad8dc',i*.436,high+.095,.04,.067,.022)
   for(let j of [0,1])box(cream,i*.436,high+.095,.056,.132,.014,.011,0,0,j*pi/2)
  }
  if(plus){
   const h=high+(full?.782:.541),x=-.596
   drum(cream,x,high+.267,-.57,.19,full?.754:.521)
   for(let j=0;j<(full?2:1);j++)drum(red,x,high+.239+j*.236,-.57,.197,.117)
   drum(ink,x,h-.145,-.57,.241,.061)
   drum(cream,x,h-.062,-.57,.118,.138)
   add('#ffdda1',oct,x,h+.068,-.57,.136,.154,.136,0,0,0,bulb)
   for(let j=0;j<6;j++)tube(ink,x+.139*Math.sin(j*pi/3),h+.067,-.57+.139*Math.cos(j*pi/3),.011,.189)
   add(frame,cone,x,h+.237,-.57,.21,.172,.21)
   tube(copper,x,h+.311,-.57,.014,.136)
   ball('#ffca73',x,h+.393,-.57,.036)
   hoop(ink,x,h+.008,-.57,.228,.195)
   for(let j=0;j<9;j++)tube(ink,x+.227*Math.sin(j*pi*2/9),h-.069,-.57+.227*Math.cos(j*pi*2/9),.008,.166)
  }
 }else{
  panel(ink,0,high,-.46,1.801,.073,.886)
  if(!small){
   panel(cream,.323,high+.067,-.427,.982,.063,.709)
   box(steel,.327,high+.233,-.427,.888,.283,.629)
   pane(.329,high+.239,-.102,.814,.18,7,1,1)
   for(let s of [-1,1])place(.33+s*.442,0,-.418,s*pi*.5,()=>pane(0,high+.226,.015,.519,.174,4,1,1))
   panel(porcelain,.323,high+.39,-.424,1.014,.052,.723)
   if(plus)rail(.329,high+.413,-.097,.91,8,yellow)
  }
  if(plus){
   for(let j=0;j<3;j++)d.turbine(-.51,high+.041,-.219-j*.227)
   if(full){
    box(steel,.521,high+.573,-.463,.091,.334,.096)
    motion((m,t)=>m.makeRotationY(t*1.283).setPosition(.521,high+.776,-.463),()=>panel(cream,0,0,0,.413,.049,.111))
    glow('#ff5744',.521,high+.839,-.463,.033,.071,.047)
   }
  }
 }
 // Rail-mounted spreader between the road tractor and the warehouse cart.
 for(let s of [-1,1]){
  const u=.731*s
  panel(ink,u,.126,Z,.189,.114,.46)
  for(let j of [-1,1]){
   beam(frame,u,.174,Z+j*.203,u,H,Z+j*.042,.063,.067)
   box(yellow,u,.167,Z+j*.206,.196,.041,.037)
   beam(frame,u,.413,Z+j*.17,u,.638,Z-j*.13,.031)
  }
  beam(frame,u,H-.326,Z,u-s*.252,H,Z,.064)
  if(!small)ladder(u,deck+.116,Z+.208,H-.229,.091,frame)
 }
 for(let s of [-1,1])panel(frame,0,H,Z+s*.171,1.741,.117,.098)
 if(!small)for(let i=0;i<13;i++)box(i%2?cream:ink,(i-6)*.122,H,Z+.228,.052,.079,.014,0,0,.64)
 if(plus){
  rail(0,H+.071,Z+.218,1.72,14,B?ink:yellow)
  box(ink,.703,H+.189,Z,.292,.359,.313)
  pane(.705,H+.212,Z+.161,.225,.178,2,1,2)
  panel(frame,.701,H+.384,Z,.349,.057,.384)
 }
 const level=.216,drop=.168,lift=small?.134:.263
 d.orders=true
 const z0=-.529,len=Z-z0
 const input=j=>j.feed-ramp(7.344,10.316,j.finish)
 const output=j=>ramp(.331,3.521,j.start)-j.leave
 motion((m,t,j)=>m.makeTranslation(X,0,z0+len*input(j)),()=>{
  box(ink,0,.157,.091,.226,.083,.684)
  panel(steel,0,.211,0,.314,.019,.473)
  box(A?'#f7eee2':B?'#b43927':'#228ba1',0,.229,.381,.263,.183,.212)
  box('#22465a',0,.324,.387,.242,.086,.192)
  box(cream,0,.382,.381,.263,.036,.216)
  box(ink,0,.154,.486,.298,.048,.03)
  for(let s of [-1,1]){
   for(let a of [-.169,-.031,.373])drum(ink,s*.117,.128,a,.062,.046,0,pi*.5)
   glow('#ffe5b0',s*.083,.216,.491,.066,.041,.016)
  }
 },'tractor')
 motion((m,t,j)=>m.makeTranslation(U,0,z0+len*output(j)),()=>{
  panel(steel,0,.146,0,.317,.039,.528)
  for(let s of [-1,1])for(let a of [-1,1])drum(ink,s*.122,.116,.196*a,.034,.03,0,pi*.5)
 },'dolly')
 const loadY=j=>level+(drop-level)*j.transfer+lift*j.lift
 motion((m,t,j)=>m.makeTranslation(X+(U-X)*j.transfer,loadY(j),z0+len*(j.feed-j.leave)),()=>container(0,0,0,cargo),'container')
 const home=U+.119
 motion((m,t,j)=>m.makeTranslation(home+(X+(U-X)*j.transfer-home)*j.reach,0,Z),()=>{
  const grip=j=>(1-j.catch)*(H-.168)+j.catch*(loadY(j)+.239)
  box(ink,0,H,0,.254,.12,.336)
  box(silver,0,H+.069,0,.234,.049,.361)
  motion((m,t,j)=>m.makeScale(1,H-.064-grip(j),1).setPosition(0,(H-.064+grip(j))/2,0),()=>{
   for(let i of [-1,1])for(let a of [-1,1])box(ink,i*.089,0,a*.138,.012,1,.012)
  })
  motion((m,t,j)=>m.makeTranslation(0,grip(j),0),()=>{
   panel(yellow,0,0,0,.226,.044,.437)
   for(let a of [-1,1])box(ink,0,-.022,a*.199,.272,.022,.033)
  },'spreader')
 })
 for(let u of [-.86,-.572,.551,.857])bollard(u,.806)
 if(!small)worker(.013,deck,.779,.69,true)
 if(full)post(.821,.019,.623)
 return high+(B&&plus?full?1.239:1.022:full?.927:plus?.734:.466)
})
// The first ocean triangle goes from zone 0 at the edge to .76 at its
// centre. Even the highest tide and the widest sand stop before .18.
// Orient the entire berth to the coastline, independent of the city grid.
function berthFrame(d,j){
 const a=d.poly[j],b=d.poly[(j+1)%d.poly.length],span=a.distanceTo(b)
 const tangent=b.clone().sub(a).normalize(),out=V(-tangent.z,0,tangent.x)
 if(out.dot(a)<0)out.negate()
 const ocean=localPoint(d.c,d.c.near[j].v),dist=ocean.clone().sub(a).dot(out)
 const size=Math.min(2.3,span*.028),edge=mix(a,b,.648)
 const shift=Math.max(.8*size,.247*dist-2.29*size)
 const v=edge.clone().addScaledVector(out,shift)
 return {size,out,v,edge,approach:shift/size}
}

// Existing waterfront anchor and ship berth. This part belongs to the coast
// even if the player picked an inland lot for customs and the sorting hall.
// Coast lamps cast circular pools on the jetty. The dark contact patches
// below the ship and pilings use the same instanced material in daylight.
const quayLight=new T.PlaneGeometry()
quayLight.userData.cityEffect=new T.ShaderMaterial({
 uniforms:{night:glazingNight},transparent:true,depthWrite:false,
 vertexShader:`varying vec2 st;varying vec3 tint;
 void main(){
  st=2.*uv-1.;tint=instanceColor;
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }`,
 fragmentShader:`varying vec2 st;varying vec3 tint;uniform float night;
 void main(){
  float q=max(0.,1.-dot(st,st));
  bool shadow=tint.r<.016;
  gl_FragColor=vec4(tint,q*q*(shadow?.47:night*.38));
  #include <colorspace_fragment>
 }`
})
// Unit plan in the horizontal plane, extruded upwards around the waterline.
const shipHull=(()=>{
 const points=[[-.416,-.5],[.416,-.5],[.5,-.479],[.5,.348],[.437,.406],[.24,.476],[.05,.5],[-.05,.5],[-.24,.476],[-.437,.406],[-.5,.348],[-.5,-.479]]
 const outline=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
 return new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false}).translate(0,0,-.5).rotateX(-Math.PI/2)
})()
function harbourQuay(build,l,v,approach){
 const hull=['#273f57','#284e54','#1a426d'][v],crane=['#be4226','#386266','#db7b18'][v]
 const dark='#263444',steel='#657685',silver='#b6c6cc',gold='#ffba38',white='#ffefcb',red='#c54126',pine='#366c6b'
 const b=(c,x,y,z,w,h,d,g)=>build(c,x,y,z+3.1,w,h,d,g)
 const rod=(c,x,y,z,r,h)=>b(c,x,y,z,r,h,r,cyl)
 const brace=(c,x,y,X,Y,z,r)=>{b(c,(x+X)*.5,(y+Y)*.5,z,Math.hypot(X-x,Y-y),r,r).rotation.z=Math.atan2(Y-y,X-x)}
 const len=approach+3.37,start=1.32-len
 function pool(x,y,z,w,d,c='#ffb965'){
  build(c,x,y,z,w,d,.02,quayLight).rotation.x=-Math.PI/2
 }
 pool(2.166,.019,5.387,2.536,5.69,'#072333')
 pool(.099,.02,4.631,4.5,9.592,'#062034')
 build('#887965',0,.07,1.32-len/2,1.68,.506,len)
 for(let i=0;i<len-1;i+=.682)build('#f5dc94',0,.328,start+.54+i,.039,.016,.342)
 // Shore gate. The approach lands on a low stepped apron with a separate
 // goods ramp, waiting shelter, tide marker, entry lights and lift barrier.
 const g=(c,x,y,z,w,h,d,geo)=>build(c,x,y,start+z,w,h,d,geo)
 g('#93897a',0,.085,-.344,3.307,.459,.716)
 g('#c8bda8',0,.314,-.344,3.297,.018,.713)
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   const t=.252-.071*i
   g('#c3b5a1',s*1.098,(t-.098)/2,-.786-i*.167,1.079,t+.098,.17)
   g(white,s*1.098,t,-.846-i*.167,1.071,.011,.028)
  }
  for(let z of [-.134,-.53]){
   g(dark,s*1.582,.488,z,.052,.369,.052)
   g(gold,s*1.582,.543,z,.057,.086,.054)
  }
  g(steel,s*1.582,.672,-.337,.042,.047,.442)
  g(dark,s*.561,.508,-.558,.125,.392,.123)
  g(s>0?lamp:lampCool,s*.561,.71,-.558,.083,.106,.081)
 }
 // Pitch the ramp down to the sand. A solid plinth fills the sides.
 const slope=Math.atan2(.352,1.1)
 g('#7b756d',0,.088,-1.285,1.095,.154,1.171).rotation.x=-slope
 for(let j of [-1,1])g(white,.494*j,.172,-1.276,.045,.021,1.15).rotation.x=-slope
 for(let i=0;i<4;i++)g('#f1ce72',0,.284-.049*i,-.932-.154*i,.653,.013,.058).rotation.x=-slope
 // A compact timber port office and an open direction board.
 g(white,-1.149,.675,-.334,.632,.673,.56)
 g(hull,-1.149,.793,-.334,.649,.246,.572)
 for(let s of [-1,1])for(let k of [-1,1])g(white,-1.149+s*.304,.794,-.334+k*.265,.043,.269,.04)
 g(crane,-1.149,1.047,-.334,.791,.087,.718)
 g(white,-1.149,1.108,-.334,.737,.044,.67)
 g(lamp,-1.149,.973,-.038,.442,.036,.021)
 g(hull,-1.149,.455,-.047,.589,.16,.031)
 for(let n=0;n<5;n++)g(white,-1.347+n*.1,.463,-.029,.043,.031,.018)
 if(l>=2){
  g(steel,-1.362,1.356,-.483,.021,.49,.026)
  g(crane,-1.212,1.498,-.483,.291,.169,.025)
  g(gold,-1.273,1.495,-.483,.086,.047,.031)
  g(white,0,.59,-.558,1.034,.064,.049)
  for(let j=-2;j<=2;j++)g(red,.212*j,.59,-.558,.097,.066,.053)
  pool(-.698,.341,start-.213,1.931,1.659)
 }
 if(l>=3){
  g(hull,1.127,.695,-.361,.727,.647,.072)
  g(white,1.127,.785,-.318,.608,.369,.017)
  for(let i=0;i<3;i++){
   g('#377d8b',1.081,.693+.093*i,-.3,.427-.079*i,.041,.025)
   g(crane,1.346,.693+.093*i,-.3,.073,.041,.025)
  }
  for(let s of [-1,1])g(steel,1.128+s*.318,.433,-.31,.036,.221,.034)
  g(lampCool,1.126,1.034,-.311,.463,.037,.065)
  g(crane,1.126,1.089,-.329,.821,.069,.258)
 }
 b('#686968',0,-.149,1.399,2.493,.994,6.618)
 b('#ada393',0,.353,1.371,2.458,.067,6.62)
 for(let side of [-1,1]){
  build(white,side*.747,.332,1.32-len/2,.047,.031,len-.145)
  build(steel,side*.814,.491,1.32-len/2,.035,.041,len-.16)
  const n=Math.ceil(len/1.036)
  for(let i=0;i<=n;i++)build(dark,side*.814,.31,start+.09+i*(len-.18)/n,.053,.39,.063)
  for(let j=0;j<=6;j++){
   const a=-1.72+j*1.033
   b(dark,side*1.214,.135,a,.121,.618,.216)
   rod(dark,side*1.092,.467,a,.064,.191)
   rod(gold,side*1.092,.571,a,.098,.052)
   if(j<6)b(white,side*1.176,.396,a+.515,.046,.021,.623)
  }
 }
 for(let j=0;j<7;j++)b(gold,-.759+j*.25,.397,4.491,.137,.023,.152).rotation.y=-.475
 function container(x,y,z,w,h,d,c){
  b(c,x,y+h*.5,z,w,h,d)
  for(let s of [-1,1]){
   b(steel,x+s*(w/2-.036),y+h*.5,z+d*.5,.032,h,.039)
   b(silver,x+s*.091,y+h*.5,z+d*.5+.012,.019,h*.8,.027)
  }
  for(let n=0;n<5;n++)b(c,x+w*((n+.5)/5-.5),y+h,z,.061,.025,d)
  b(white,x-w*.27,y+h*.7,z+d*.5+.026,w*.163,.071,.016)
 }
 for(let i=0;i<3+l;i++)container(i%2?.474:-.486,.394+(i>=6?.51:0),-1.342+Math.floor((i%6)/2)*.68,.892,.484,.594,[red,hull,'#258f83',gold,'#9d4231',pine][i%6])
 // Low bollards illuminate the gangway. The lighthouse, cab and
 // wheelhouse follow the same night uniform as the terminal windows.
 for(let side of [-1,1]){
  for(let i=0;i<3;i++){
   const z=start+.319+i*(len-.81)*.5,x=side*.806
   build(dark,x,.647,z,.052,.576,.052)
   build(lamp,x,.938,z,.103,.169,.103)
   build(hull,x,1.052,z,.151,.06,.151)
   pool(x*.619,.347,z,1.302,2.854)
  }
  const x=side*1.088
  b(steel,x,.912,.883,.032,1.082,.032,cyl)
  b(dark,x,1.48,.883,.249,.085,.149)
  b(lampCool,x,1.421,.883,.223,.042,.133)
  pool(x*.733,.405,3.983,1.683,2.31,'#bde5fe')
 }
 // Mooring posts and a scale gantry with a catwalk, cabin and grab.
 const h=2.485+l*.168
 for(let s of [-1,1]){
  const z=1.931+s*.362
  b(dark,.62,.519,z,.921,.263,.278)
  for(let j of [-1,1]){
   brace(crane,.619+.379*j,.643,.629+.156*j,h-.111,z,.146)
   brace(crane,.619-.347*j,.799,.629+.247*j,h*.717,z,.074)
  }
  b(crane,1.351,h,z,2.933,.175,.115)
  if(l>1)for(let j=0;j<9;j++)brace(crane,-.087+j*.321,h+.093,.236+j*.321,h+.342,z,.051)
  if(l>1)b(crane,1.351,h+.346,z,2.949,.074,.079)
 }
 for(let s of [-1,1]){
  const z=1.931+s*.362
  for(let x of [.025,2.646]){
   b(dark,x,h-.137,z,.225,.132,.144)
   b(lampCool,x,h-.175,z,.209,.076,.154)
   b(lamp2,x,h+(l===1?.135:.412),z,.068,.104,.069)
  }
  b(white,1.38,h,z+s*.061,2.638,.046,.019)
  for(let i=0;i<4;i++)b(lamp,1.09+.377*i,h,z+s*.079,.139,.024,.025)
 }
 pool(.19,.409,5.714,2.213,2.423)
 pool(2.147,l>=3?1.63:1.091,5.996,1.036,1.79,'#ffdb91')
 b(dark,.561,h-.226,1.927,.568,.264,.83)
 b(white,.877,h-.498,1.981,.561,.549,.526)
 b('#234659',.877,h-.449,1.981,.581,.261,.547)
 for(let x of [.758,1.003])b(lamp,x,h-.451,2.264,.189,.172,.024)
 b(crane,.877,h-.219,1.981,.649,.081,.641)
 b(steel,2.094,h,1.939,.414,.279,.792)
 for(let s of [-1,1])rod(dark,2.094+s*.132,h-.47,1.941,.019,.787)
 b(gold,2.094,h-.844,1.938,.842,.113,.361)
 // Keel extends below the waterline. The bow, wheelhouse and deck cargo
 // stay entirely separate from the ship-to-shore bridge.
 const X=2.147
 // Three waterline courses share one continuous bow and rounded transom.
 b(red,X,-.213,2.371,1.308,.787,4.282,shipHull)
 b(hull,X,.252,2.371,1.338,.345,4.303,shipHull)
 b(white,X,.432,2.371,1.364,.076,4.321,shipHull)
 b('#a29e8a',X,.474,2.371,1.291,.019,4.222,shipHull)
 for(let s of [-1,1]){
  b(hull,X+s*.163,.509,3.974,.077,.105,.133)
  rod(dark,X+s*.163,.58,3.974,.059,.067)
  b(white,X+s*.455,.557,4.1,.031,.031,.724).rotation.y=-s*.69
  rod(white,X+s*.452,.518,4.096,.016,.104)
  b(white,X+s*.141,.557,4.414,.031,.031,.334).rotation.y=-s*1.173
 }
 function line(x,z,u,w){
  const a=V(x,.619,z),d=V(u,.579,w).sub(a),cor=a.addScaledVector(d,.5)
  b('#dbb672',cor.x,cor.y,cor.z,.014,d.length(),.014,cyl).quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
 }
 line(X-.165,3.974,1.092,4.478)
 line(X-.573,.469,1.092,.346)
 for(let k=0;k<4;k++){
  const z=.731+.911*k
  b(dark,1.314,.228,z,.089,.304,.193)
  b(steel,1.314,.228,z,.092,.058,.2)
 }
 for(let s of [-1,1]){
  for(let j=0;j<7;j++)rod(white,X+s*.631,.554,.471+j*.566,.017,.212)
  b(white,X+s*.631,.659,2.181,.032,.028,3.487)
  for(let j=0;j<5;j++)b('#ffefaf',X+s*.667,.262,.58+j*.673,.036,.068,.098)
  rod(dark,X+s*.442,.657,.626,.094,.483)
  rod(red,X+s*.442,.877,.625,.106,.124)
 }
 b(white,X,.738,.944,1.107,.568,.88)
 b(hull,X,1.079,.964,1.119,.214,.933)
 for(let i=0;i<5;i++)b('#a8eefc',X+(i-2)*.201,1.091,1.437,.169,.154,.029)
 b(white,X,1.221,.971,1.205,.082,.981)
 b(lamp,X,1.295,.926,.237,.078,.113)
 for(let s of [-1,1])b(lamp2,X+s*.596,1.27,.979,.058,.077,.073)
 rod(steel,X,1.565,.891,.026,.674)
 b(white,X,1.788,.891,.464,.046,.074)
 b(red,X+.109,1.973,.891,.238,.143,.029)
 for(let i=0;i<3;i++){
  const c=[gold,pine,red][(i+v)%3]
  container(X,.486,1.872+i*.821,1.032,.586,.759,c)
  if(i>0&&l>=3)container(X,1.085,1.872+i*.821,1.031,.524,.753,i===1?pine:hull)
 }
 if(l>=3){
  const y=1.355
  b(white,-.572,.821,3.456,.786,.881,.802)
  b(hull,-.572,1.117,3.456,.797,.213,.827)
  for(let x of [-.795,-.572,-.349])b(lamp,x,1.133,3.876,.166,.117,.023)
  pool(-.579,.405,7.018,1.571,1.351)
  b(crane,-.572,1.305,3.456,.887,.107,.91)
  if(l>=4){
   rod(white,-.579,y+.352,3.451,.169,.741)
   for(let k=0;k<2;k++)rod(red,-.579,y+.168+k*.31,3.451,.177,.13)
   rod(dark,-.579,y+.73,3.451,.245,.076)
   rod('#ffefaf',-.579,y+.884,3.451,.143,.251)
   b(crane,-.579,y+1.08,3.451,.24,.174,.24,cone)
  }
 }
}
