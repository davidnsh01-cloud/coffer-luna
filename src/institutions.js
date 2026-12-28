// Commercial towers & healthcare. The podium, courtyards and roof plant
// share the plot scale used by the original lobbies and ambulance gates.
StreetLife.culture(4,d=>{
 const {A,B,C,l,u,v,h,features:{top,floors,unit},box,panel,beam,tube,disc,ball,cream,chalk,wood,ink,detail,
  pi,glow,sliding,brick,person,flower,place,pot,bench,clock,sign,shade,motion,hours,pool,drain,water}=d
 const rim=['#a38456','#ebb06a','#287574'][v],frame=['#1b303a','#87482f','#d8e4dc'][v]
 const brass='#e2b76a',midnight='#173749'
 sliding(0,.071,C?.321:.397,.342,.381,midnight)
 panel(frame,0,.518,.463,.629,.061,.341)
 sign(['AXIS','AURUM','VIA'][v],0,.537,.637,.371,.092,midnight,rim)
 glow('#ffe9b0',0,.477,.602,.406,.014,.039)
 pool(0,.079,.608,1.16,.739)
 for(const s of [-1,1]){
  const x=s*.289
  box(rim,x,.277,.564,.031,.429,.039)
  box(frame,x,.105,.564,.068,.091,.078)
  for(let j=0;j<4;j++)flower(s*(.481+j*.106),.148,.83,.065,j+v)
  box(frame,s*.489,.094,.617,.079,.052,.275)
  tube(rim,s*.487,.171,.546,.021,.174)
  ball('#ffdea7',s*.487,.274,.546,.026)
 }
 if(A){
  // Bronze fins are concentrated on the perimeter, leaving a broad glazed
  // face and a visible express lift next to the highest occupied floor.
  for(let j=0;j<floors;j++){
   const y=.058+unit*j
   panel(frame,.041,y+.006,-.221,1.248,.037,1.091)
   panel('#587b80',.038,y+.042,.309,1.187,.018,.044)
   if(j%2===0&&j>0){
    box(rim,.42,y+.064,.352,.411,.082,.101)
    for(let n=0;n<5;n++)ball(n%2?'#67983a':'#8baf49',.279+n*.071,y+.122,.357,.056,.071,.049)
   }
   for(let s of [-1,1])box(rim,.038+s*.537,y+.187,-.748,.027,.356,.048)
   for(let n=0;n<3;n++){
    box('#473b2b',.671,y+.188,-.668+n*.133,.038,.349,.031)
    box(rim,.687,y+.188,-.668+n*.133,.026,.344,.026)
   }
  }
  for(let n=0;n<4;n++)box(rim,.458+n*.061,top*.5,.321,.016,top-.008,.038)
  box(midnight,-.571,top*.5,.368,.211,top,.034)
  for(let s of [-1,1])box(brass,-.571+s*.114,top*.5,.39,.019,top+.012,.078)
  box(frame,-.574,top+.122,.226,.341,.255,.391)
  box(rim,-.574,top+.262,.212,.381,.041,.436)
  d.pane(-.574,top+.133,.426,.227,.124,2,1,2,midnight)
  // A floor is selected per trip. Pause in the lobby and at the destination,
  // with a lit cab and display instead of a continuously oscillating block.
  function cabin(t,hour=10){
   if(hour<6||hour>21.5)return 0
   const leg=13+floors,loop=Math.floor(t/leg),f=t/leg-loop
   const n=1+((loop*5+u+2)%Math.max(1,floors-1))
   return n*unit*(smooth(.185,.413,f)-smooth(.616,.867,f))
  }
  motion((m,t,j,hour)=>m.makeTranslation(-.571,.115+cabin(t,hour),.411),()=>{
   box('#507880',0,.109,0,.193,.242,.079)
   d.pane(0,.132,.048,.152,.16,2,1,2,frame)
   for(const y of [.007,.231])box(rim,0,y,.023,.198,.041,.081)
   glow('#ffb34e',0,.208,.076,.123,.009,.015)
  },'lift')
  for(let x of [-.114,.191]){
   motion((m,t)=>m.makeRotationY(4.79*t).setPosition(x,top+.219,-.371),()=>{
    for(let n=0;n<3;n++)panel('#84989b',0,0,0,.142,.014,.019,0,n*pi/3)
   },'fan')
  }
  panel(rim,.058,top+.062,.274,1.252,.094,.094)
  for(let n=0;n<8;n++)flower(-.379+n*.127,top+.105,.272,.072,n+u)
  for(let s of [-1,1])box(frame,.04+s*.597,top+.047,-.192,.077,.118,.917)
  panel(frame,.465,top+.091,-.292,.244,.152,.537)
  for(let j=0;j<4;j++)panel(rim,.464,top+.177,-.482+j*.123,.177,.023,.026)
 }else if(B){
  const crown=l>=3?2:l-1,n=floors-crown,e=.058+n*unit
  for(let s of [-1,1]){
   for(let j=0;j<n;j++){
    const y=.058+j*unit
    for(let a of [-1,1])box('#ce9153',s*.578,y+.186,-.209+a*.516,.103,.351,.055)
    for(let k=0;k<3;k++)box(frame,s*.663,y+.051+k*.111,.23,.051,.084,.154)
    for(let k=0;k<2;k++)box(rim,s*.676,y+.21,-.316+k*.256,.061,.331,.014)
    if(j>0&&s>0)box('#ffdaa2',0,y,-.208,1.346,.043,1.069)
   }
   for(let j=0;j<3;j++)box(j%2?'#f6d498':'#753f2f',s*(.607+j*.029),e+.029+j*.046,.301,.028,.223,.096)
   drain(s*.687,e,-.636,rim)
  }
  for(let j=0;j<3;j++)panel(j===1?frame:rim,0,e+j*.039,-.203,1.416-j*.047,.038,1.117-j*.024)
  // Fluted entrance and a working clock on the central pier.
  brick(0,(e+.566)*.5,.34,.529,e-.451,.131)
  for(let s of [-1,1]){
   panel('#efc080',s*.247,(e+.544)*.5,.419,.043,e-.421,.061)
   for(let j=0;j<2;j++)box(brass,s*(.212+.031*j),.278,.477,.022,.386,.052)
  }
  for(let j=1;j<n-1;j++)d.arch(0,.096+j*unit,.419,.226,.266,1,frame,cream)
  panel(midnight,0,e-.13,.423,.348,.322,.067)
  clock(0,e-.13,.463,.138)
  if(l<3){
   box('#54776e',0,h+.051,-.196,.424,.108,.369)
   for(let j=0;j<3;j++)box(j%2?rim:frame,0,h+.11+j*.038,-.196,.404-j*.089,.038,.33-j*.075)
  }else{
   for(let j=0;j<4;j++)box(j%2?brass:'#336455',0,h-.381+j*.064,-.208,.461-j*.051,.056,.399-j*.036)
   glow('#ffe19e',0,h-.019,-.159,.054,.069,.06)
  }
  for(let k=-2;k<=2;k++)box(rim,k*.139,e+.116,-.709,.027,.174,.035)
 }else{
  for(let s of [-1,1]){
   const count=s<0?floors:floors-1,cap=.104+unit*count,x=.464*s,z=s<0?-.238:-.22
   for(let j=0;j<count;j++){
    const y=.059+j*unit
    box('#f3ecdd',x,y+.011,z,.659,.052,.985)
    box(rim,x,y+.033,z+.493,.667,.019,.027)
    for(let n=-1;n<=1;n++)box(wood,x+n*.123,y+.197,z-.466,.033,.319,.035)
    if(j%2===(s>0?0:1)){
     box(rim,x+s*.107,y+.043,z+.512,.351,.059,.113)
     for(let n=-1;n<=1;n++)ball(n%2?'#42784c':'#719c4c',x+s*.103+n*.088,y+.111,z+.512,.071,.064,.054)
    }
   }
   for(let j=-1;j<=1;j++)box('#8fabbc',x+j*.143,cap+.229,-.221,.009,.009,.835,-.209)
   for(let j=-2;j<=2;j++)box('#8fabbc',x,cap+.229+j*.031,-.221+j*.147,.579,.009,.012)
   for(let j=-1;j<=1;j++)box('#518e85',s*.778,.059+unit*count*.5,-.31+.181*j,.049,unit*count,.028)
  }
  const end=.103+(floors-1)*unit
  box('#26454d',0,(.272+end)*.5,-.31,.363,end-.272,.449)
  if(l<3)for(let j=1;j<floors-1;j++)d.pane(0,.228+unit*j,-.072,.257,.303,2,2,1,ink)
  for(let j=0;j<3;j++){
   box(wood,0,.675+j*.095,-.548,.368,.037,.054)
   if(l>1)ball('#7bb456',.027*j,.725+j*.095,-.558,.119,.061,.063)
  }
  for(let s of [-1,1])box(frame,s*.179,end*.5+.068,.088,.038,end-.117,.043)
  if(l>2)for(let j=-2;j<=2;j++)flower(j*.089,.243+unit*(floors-2.91),.082,.059,j+4)
  // A wind vane between the solar wings.
  tube(ink,0,end+.192,-.212,.011,.389)
  d.flag(0,end+.31,-.212,rim,.142)
 }
 detail(()=>{
  const x=B?.668:.617
  bench(-.245,.063,.85,-.23,.237,[7.1,20.67])
  if(!B)d.bike(.729,.07,-.056,pi*.5,midnight)
  else pot(x,.057,.412,.077,2)
  for(let i=0;i<2;i++){
   box(wood,.341,.093,.725+i*.076,.134,.035,.062)
   for(let k=0;k<2;k++)ball(k?'#477c39':'#94a944',.373-k*.056,.143,.728+i*.073,.045)
  }
 })
 hours(7.1,20.67,()=>{
  person(.183,.076,.72,-1.638,'#425677',{size:.998,greet:.683,carry:cream,look:t=>.234*Math.sin(.4*t+.13)})
  person(-.237,.087,.827,.456,'#bf6038',{size:.947,seated:true,bag:midnight,hairdo:2,gesture:t=>.174+.749*Math.max(0,Math.sin(t*.94))})
 })
 return Math.max(h,A?top+.293:B&&l<3?h+.237:h)
})

// The three hospitals use different construction: curved timber screens,
// masonry courtyards, and a ribbon of blue sunshades around the wards.
StreetLife.culture(7,d=>{
 const {A,B,C,v,h,l,u,features:{top,floors,unit},pi,ink,wood,cream,chalk,box,disc,tube,beam,panel,glow,ball,
  shade,pool,place,detail,sliding,person,sign,flower,drain,bench,water,hours,motion,add}=d
 const mark=['#137770','#247260','#177780'][v],blue=['#35524b','#98604b','#33658d'][v],bay=l>=3
 const enter=B?0:.086,front=B?.032:C?.055:.047
 sliding(enter,.072,.168,.308,.323,'#305154')
 sign('MED',enter,.414,.513,.218,.068,mark,cream)
 for(let j=-2;j<=2;j++){
  box(blue,enter+.098*j,.451,.336,.042,.018,.223)
  glow('#ffefbc',enter+.098*j,.39,.421,.026,.017,.059)
 }
 for(let side of [-1,1]){
  box(mark,enter+side*.248,.238,.473,.037,.338,.034)
  box(chalk,enter+side*.248,.103,.473,.057,.084,.062)
 }
 pool(enter,.076,.453,.68,.842)
 const y=top+.065
 // Keep the centre of the helipad and the full ambulance clearance free.
 for(let s of [-1,1]){
  if(C&&l===4&&s>0)continue
  const x=s*(B?.651:.51)
  for(let i=0;i<2;i++)box('#839995',x-.044+.088*i,y+.042,-.608,.039,.052,.161)
  motion((m,t)=>m.makeRotationY(4.03*t).setPosition(x,y+.155,-.477),()=>{
   for(let j=0;j<3;j++)box('#98acac',0,0,0,.121,.016,.017,0,j*pi/3)
  },'ward fan')
 }
 if(B){
  for(let s of [-1,1]){
   const z=(s===1&&bay?-.199:l===1?.067:.258)
   const x=s*.664
   for(let n=0;n<floors;n++){
    const p=.062+n*unit
    for(let j of [-1,1]){
     box('#ad6b4a',x+j*.202,p+unit*.5,z+.015,.052,unit,.067)
     box('#aa6948',s*.897,p+unit*.5,-.71+j*.05,.041,unit,.048)
    }
    box(blue,x,p+.044,z+.014,.421,.069,.051)
    box('#f4b675',x,p+.115,z+.061,.419,.031,.069)
    for(let j=-1;j<=1;j++)box(wood,x+j*.109,p+.235,z+.028,.019,.187,.031)
    if(n>0){
     for(let j=-1;j<=1;j++)ball(j%2?'#619047':'#81a542',x+j*.097,p+.162,z+.076,.084,.061,.046)
    }
    for(let j of [0,1])box(blue,s*.875,p+.042,-.522+j*.247,.053,.069,.253)
   }
   // Two copper-roofed wards flank the slightly recessed central pavilion.
   d.hipped(x,y+.013,(-.812+z)*.5,.507,.812+z+.077,.212,'#367869',cream)
   for(let j=0;j<2;j++)box(blue,x+(j-.5)*.27,y+.039,z+.031,.03,.071,.052)
   drain(x+s*.231,top,z,blue)
  }
  box(blue,0,y+.039,.027,.942,.077,.113)
  for(let i=0;i<5;i++)box('#c8835c',-.349+i*.175,y-.012,.047,.052,.12,.069)
  d.pane(0,.725,.066,.579,.376,4,2,1,blue)
  for(let n=2;n<floors;n++){
   const a=.058+n*unit
   box(cream,0,a+.039,.057,.742,.061,.086)
   for(let k=-2;k<=2;k++)box(wood,.152*k,a+.221,.064,.027,.322,.052)
  }
  if(l>=2){
   box(blue,0,y+.15,-.641,.752,.184,.163)
   for(let j=0;j<7;j++)box(cream,(j-3)*.101,y+.179,-.553,.041,.097,.034)
  }
 }else{
  const x=A?-.547:-.462,z=A?-.178:-.057,r=A?.323:.366
  const z0=A?z+(l===1?.923:1.251)/2-r:z
  for(let n=0;n<floors;n++){
   const base=.062+unit*n
   const dx=A?.116:.045,dz=A?-.369:-.37,rd=A?.415:.427,span=A?.3555:.431
   for(let i=0;i<13;i++){
    const a=pi*(i/12),xp=dx+span+rd*Math.sin(a),zp=dz+rd*Math.cos(a)
    if(i%2===0||C)box(A?'#b0764f':chalk,xp,base+unit*.517,zp,.026,unit-.038,.04,0,a)
    box(blue,dx+span+(rd+.017)*Math.sin(a),base+.056,dz+(rd+.017)*Math.cos(a),.117,.041,.046,0,a)
   }
   for(let i=0;i<13;i++){
    const a=pi*(i/12-.5),si=Math.sin(a),co=Math.cos(a)
    box(A?'#ba784d':'#599ebb',x+(r+.025)*si,base+.027,z0+(r+.025)*co,.092,.043,.053,0,a)
    if(A||i%2===1)box(A?'#90563d':chalk,x+(r+.018)*si,base+unit*.5,z0+(r+.018)*co,.023,unit*.958,.043,0,a)
   }
   for(let k=-1;k<=1;k++)box(blue,.228+k*.13,base+.255,front+.011,.019,.243,.029)
  }
  const pitch=A?.253:.15
  for(let j=0;j<(A?7:9);j++){
   const a=-1.05+j*pitch
   ball(j%2?'#4d7a38':'#7d9d45',x+.242*Math.sin(a),y+.047,z0+.238*Math.cos(a),.084,.061,.067)
   detail(()=>ball(j%2?'#d379a1':'#ffc04e',x+.263*Math.sin(a),y+.097,z0+.246*Math.cos(a),.038))
  }
  if(C&&l===4){
   // Night approach identifiers at the ends of the helipad.
   for(let j=0;j<8;j++)glow('#ffeea2',.294+.382*Math.sin(j*pi/4),y+.149,-.356+.382*Math.cos(j*pi/4),.019,.019,.025)
  }else{
   for(let i=0;i<5;i++){
    const x=.246+.098*i
    box(chalk,x,y+.119,-.119,.022,.178,.039)
    box(A?'#a26746':'#44768c',x,y+.215,-.157,.076,.048,.272,.126)
   }
  }
 }
 // A covered ambulance transfer walk. Posts sit outside the tyre track.
 if(bay){
  for(let j=0;j<5;j++)box('#95c2c1',.44+.095*j,.569,.319,.069,.032,.683)
  for(let s of [-1,1]){
   for(let n=0;n<3;n++)box(n%2?chalk:mark,.635+s*.25,.165+n*.116,.665,.055,.071,.016)
  }
  sign('SOS',.633,.515,.74,.246,.063,mark,cream)
  pool(.635,.081,.64,.452,.638)
 }else{
  bench(.518,.053,.534,-.443,.326)
  potAt(.589,.249)
 }
 function potAt(x,z){d.pot(x,.064,z,.079,u)}
 for(let i=0;i<4;i++)flower(-.718+i*.114,.164,.837,.065,i+u)
 box(wood,-.488,.089,.677,.325,.051,.116)
 for(let j=0;j<3;j++)ball(j%2?'#518d4f':'#88a348',-.591+j*.105,.153,.679,.082,.101,.071)
 detail(()=>{
  const x=-.821,z=.85
  tube('#5b7279',x,.185,z,.016,.263)
  box(chalk,x,.338,z,.167,.154,.045)
  for(let n=0;n<2;n++)box(mark,x,.337,z+.024,n?.121:.033,n?.033:.121,.012)
  box(blue,-.218,.112,.848,.109,.081,.114)
  for(let j=-1;j<=1;j++)tube('#508044',-.218+j*.023,.203,.849,.008,.131)
  ball('#f5eee6',-.218,.265,.849,.046,.041,.041)
 })
 hours(7,21.4,()=>{
  // A nurse meets a visitor. The wheelchair, rims, footrests and handles
  // share the seated visitor's axes. Leave the marked path unobstructed.
  const x=bay?-.332:.54,z=bay?.558:.698
  const yaw=bay?-.149:-.38
  place(x,.071,z,yaw,()=>{
   for(let s of [-1,1]){
    add(ink,shopTyre,.063*s,.077,0,.073,.073,.062,0,pi/2)
    for(let n=0;n<3;n++)box('#b1c0be',.064*s,.077,0,.009,.126,.009,n*pi/3)
    box(ink,.054*s,.114,-.047,.012,.204,.013)
    beam('#52646d',.054*s,.21,-.044,.054*s,.21,-.104,.014)
    ball(ink,.048*s,.031,.092,.019)
   }
   box(mark,0,.109,0,.129,.028,.103)
   box(mark,0,.157,-.064,.133,.109,.028)
   box(ink,0,.055,.089,.103,.013,.063)
   person(0,.046,.009,0,'#c36c48',{seated:true,size:.935,hair:'#e8dbc9',look:t=>.384*Math.sin(.627*t)})
  })
  const nx=bay?-.514:.338,nz=bay?.554:.697
  person(nx,.067,nz,1.7,mark,{size:1.008,greet:nx<0?1.01:-.85,hat:chalk,carry:cream,look:t=>.198*Math.sin(.91*t),
   gesture:t=>.418*smooth(.05,.7,Math.cos(1.202*t))})
 })
 return Math.max(h,top+(B?.319:.307))
})

// Guest houses: garden inn, city hotel and stepped seaside resort.
// Each room has a second frontage so the model works from the rear.
StreetLife.culture(16,d=>{
 const {A,B,C,l,u,v,h,features:{top,floors,unit},pi,wood,ink,cream,box,tube,beam,ball,glow,disc,shade,
  pool,place,person,motion,hours,detail,sign,pane,flower,pot,sliding,drain,water}=d
 const trim=['#69412a','#9a3636','#226177'][v],dark=['#194039','#313b51','#206879'][v]
 const gold='#edb75b',moss='#527330',pink='#f67e99',linen='#fff0d7'
 sliding(0,.076,.479,.283,.346,dark)
 const sz=A?.765:B?.739:.731,sy=A?.415:B?.408:.449
 d.label('HOTEL',0,sy,sz+.038,.427,.114)
 pool(0,.086,.726,.872,.582)
 for(let s of [-1,1]){
  glow('#ffe3aa',s*.197,sy-.066,sz-.053,.039,.018,.038)
  box(gold,s*.198,.106,.795,.019,.034,.309)
  for(let j=0;j<3;j++)flower(s*(.564+.144*j),.147,.863,.054,j+u)
 }
 // Staff stationed beside the portico. The middle of the path is open
 // for check-in, including when a tray or luggage cart is present.
 const staffX=A&&l>1?.413:B&&l>2?-.364:.411
 hours(6.8,22.86,()=>{
  person(staffX,.07,.751,staffX<0?.809:-.805,trim,{greet:staffX<0?.877:-.877,hat:B?trim:cream,apron:A?cream:trim,size:.978,
   look:t=>.482*Math.sin(.754*t),gesture:t=>.236*smooth(.43,.95,Math.sin(.662*t))})
 },'concierge')
 if(B&&l>2){
  box('#16656e',.516,.333,.742,.148,.071,.109)
  box(cream,.548,.34,.798,.066,.024,.009)
  for(const s of [-1,1])box(wood,.54+s*.052,.223,.789,.016,.138,.016)
 }else{
  const x=A&&l>1?-.289:-.37
  for(let s of [-1,1])disc(ink,x+s*.052,.095,.772,.027,.026)
  box(u===0?'#428486':'#a95734',x,.174,.765,.15,.143,.083)
  for(let side of [-1,1])box(gold,x+side*.04,.176,.81,.014,.132,.017)
  box(cream,x,.201,.819,.042,.026,.018)
  for(let s of [-1,1])box(ink,x+.038*s,.278,.749,.012,.092,.014)
  box(ink,x,.316,.749,.088,.014,.012)
 }
 for(let n=0;n<floors;n++){
  const y=.07+n*unit,w=A?1.48-n*.125:1.58,front=C?.39-n*.194:.39
  place(0,0,-.792,pi,()=>{
   const c=A?wood:B?cream:dark
   for(let k=-1;k<=1;k++){
    const x=w*k*.303
    pane(x,y+.237,.019,w*.201,.263,2,2,(n+k+u)%3===0?2:1,c)
    box(c,x,y+.089,.033,w*.229,.036,.077)
    if((n+u+k)%2===0){
     box(wood,x,y+.099,.087,w*.182,.061,.052)
     for(let i=0;i<3;i++)ball(i%2?'#8cab46':moss,x+(i-1)*.076,y+.155,.089,.066,.048,.048)
    }
    if(C&&k<0)d.condenser(x+.223,y+.35,.063,.164)
   }
   for(let s of [-1,1])box(c,s*(w*.5-.062),y+unit*.491,.048,.042,unit,.056)
   if(!A)box(linen,0,y+unit-.025,.039,w+.088,.037,.076)
  })
  for(let side of [-1,1]){
   const x=side*.49
   if(B){
    for(let i=0;i<3;i++){
     box(cream,side*.759,y+.145+.123*i,.401,.089,.081,.077)
     box(wood,x+(i-1)*.084,y+.214,.584,.014,.252,.023)
    }
    if(n>0){
     box(ink,x,y+.161,.667,.353,.017,.025)
     for(let j=-2;j<=2;j++)box(ink,x+j*.079,y+.109,.666,.012,.117,.015)
     box(cream,x,y+.045,.626,.411,.045,.173)
     detail(()=>flower(x,y+.089,.63,.08,u+n))
    }else box(cream,x,y+.076,.62,.428,.082,.15)
   }else if(A){
    const corner=side*(w/2-.046)
    box(trim,corner,y+.443,.541,.129,.034,.112)
    for(let k=0;k<3;k++)box(wood,corner-.038*side*k,y+.374-.033*k,.547,.071,.033,.065)
    box(dark,side*(w*.49),y+.438,-.149,.069,.035,1.231)
    if(n>0&&side===1)box(wood,0,y+.137,.532,w-.046,.037,.139)
   }else{
    box(dark,side*.743,y+.086,front+.074,.066,.092,.081)
    box(wood,side*.736,y+.396,front+.043,.081,.081,.122)
    if(n>0){
     box('#7c5b3f',side*.661,y+.183,front+.374,.217,.094,.079)
     for(let i=-1;i<=1;i++)ball(i%2?moss:pink,side*.661+i*.063,y+.253,front+.381,.062,.068,.056)
    }
   }
  }
 }
 if(A){
  // Timber lanterns, ridge tiles and slatted fascia.
  for(let n=0;n<floors;n++){
   const w=1.48-n*.125,y=.07+unit*(n+1)
   box(trim,0,y-.064,.58,w+.034,.042,.065)
   for(let i=-6;i<=6;i++)box(wood,i*w*.073,y-.098,.591,.027,.044,.071)
   for(let s of [-1,1]){
    box(gold,s*(w*.452),y-.062,.622,.044,.046,.026)
    if(n>0)box(trim,s*(w*.451),y-.327,.598,.042,.454,.047)
   }
  }
  if(l===1){
   box(trim,0,top+.204,-.149,.665,.296,.401)
   d.pane(0,top+.263,.063,.557,.124,4,1,2,trim)
   d.add('#22675e',sweptEaves,0,top+.411,-.151,.907,.18,.66)
   box(trim,0,top+.511,-.144,.44,.028,.089)
  }
  for(let s of [-1,1]){
   const x=.584*s
   tube(ink,x,.272,.619,.013,.424)
   d.add('#f1a350',d.oct,x,.415,.619,.046,.152,.046,0,0,0,d.bulb)
   for(const z of [.34,.496])tube(trim,x,z,.619,.064,.027)
  }
  if(l>1){
   water(-.475,.166,.722,.089)
   beam(wood,-.636,.202,.683,-.475,.33,.694,.024)
   for(let n=0;n<3;n++){
    motion((m,t)=>m.makeTranslation(-.474,.323-.153*((t*1.44+n*.333)%1)**2,.696),
     ()=>ball('#ace4ea',0,0,0,.009,.026,.009),'bamboo fountain')
   }
  }
 }else if(B){
  // A skylit mansard and brass fittings continue round the service side.
  box('#162734',0,top+.476,-.114,.793,.037,.741)
  for(let i=-2;i<=2;i++){
   panelSkylight(i*.147,top+.49,-.135)
  }
  function panelSkylight(x,y,z){
   box('#4d6b81',x,y,z,.127,.034,.608)
   box('#7899ae',x,y+.021,z-.055,.119,.014,.024)
  }
  for(let s of [-1,1]){
   tube(gold,s*.754,top*.5,.434,.017,top)
   if(l===1){
    const x=s*.442
    box(cream,x,top+.153,.492,.278,.268,.24)
    pane(x,top+.156,.621,.202,.182,2,2,1,dark)
    d.hipped(x,top+.289,.47,.363,.37,.117,dark,cream)
   }
  }
  for(let k=-2;k<=2;k++)ball(gold,k*.083,.563-.019*Math.abs(k),.738,.019)
  for(let s of [-1,1])tube(gold,s*.246,.163,.885,.019,.187)
  if(l>=2){
   const x=.906,y=.341+(floors-1)*unit
   tube(ink,x,y,-.189,.011,.398)
   d.flag(.656,y+.111,-.19,trim,.253)
  }
 }else{
  const z=.39-(floors-1)*.194
  // A pergola, shaded sunbeds and blue mosaic work on the open roof.
  if(l<4){
   for(let side of [-1,1])for(let f of [-1,1]){
    box(wood,-.319+side*.311,top+.274,-.343+f*.246,.038,.363,.04)
    box(dark,-.319+side*.311,top+.117,-.343+f*.246,.079,.039,.069)
   }
   for(let j=0;j<10;j++)box(wood,-.672+j*.077,top+.451,-.348,.049,.052,.633)
   for(let s of [-1,1])box(cream,-.32,top+.407,-.34+s*.242,.759,.039,.056)
   box('#22acc1',-.331,top+.153,-.323,.498,.103,.275)
   box(linen,-.331,top+.233,-.444,.483,.117,.044)
   for(let n=0;n<3;n++)box(n%2?'#e67a45':dark,-.494+n*.156,top+.253,-.392,.115,.099,.053,.26)
   tube(wood,.127,top+.178,-.317,.018,.161)
   tube(cream,.127,top+.256,-.317,.098,.017)
   box(wood,.506,top+.144,-.37,.24,.081,.503)
   box(linen,.506,top+.196,-.369,.219,.027,.469)
   box('#2c9fac',.506,top+.222,-.496,.219,.028,.168)
   d.fence(0,top+.089,z+.163,1.536,12,'#55889b',.133)
   if(l>1)for(let n=-2;n<=2;n++)flower(-.35+n*.116,top+.469,-.535,.087,u+n+2)
  }else{
   d.add('#18bbc6',cube,-.194,top+.094,-.21,.96,.038,.619,0,0,0,d.poolMat)
   for(let j=0;j<3;j++)box('#8ae1db',-.546,top+.115,-.21+j*.084,.246-j*.049,.006,.076)
   motion((m,t)=>m.makeRotationZ(.061*Math.sin(2.43*t)).setPosition(-.25+.185*Math.sin(.385*t),top+.128+.004*Math.sin(3*t),-.245+.086*Math.cos(.432*t)),()=>{
    d.add(cream,shopTyre,0,0,0,.117,.117,.153,pi/2)
    for(let j=0;j<4;j++)box('#e56535',.117*Math.sin(pi*.5*j),0,.117*Math.cos(pi*.5*j),.078,.03,.03,0,j*pi/2)
   },'pool ring')
  }
  for(let s of [-1,1]){
   for(let n=0;n<4;n++)ball(n%2?'#5e8f32':'#95ae42',s*.712,top+.201,-.686+.092*n,.065,.087,.056)
  }
  if(l>1)hours(8,20,()=>{
   person(-.673,.133+unit,.462,.55,cream,{carry:'#df9c4c',seated:true,hairdo:1,look:t=>.335*Math.sin(.532*t)})
  },'balcony')
 }
 if(B||C)for(let side of [-1,1])drain(side*.722,top,-.817,dark)
 return Math.max(h,A&&l===1?top+.536:C&&l<4?top+.574:h)
})
