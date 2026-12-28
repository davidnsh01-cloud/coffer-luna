// Municipal policing is a staffed public service. Routine patrols use the
// street fleet, including the cruiser parked inside a clear forecourt bay.
DistrictPlans.register(32,['Полицейский пост','Районный участок','Патрульный отдел','Управление полиции'],d=>{
 const {l,A,B,C,deck,plus,full,small,pi,ink,steel,deep,silver,chalk,yellow,wood,
  add,box,disc,drum,tube,ball,glow,shade,place,pane,door,base,brick,detail,retain,beam,
  sign,rail,plant,pot,bench,paving,post,clock,hipped,roof,arch,cap,oct,bulb,fence,
  lampAt,extractor,motion,ramp}=d
 const blue=A?'#123b5c':B?'#1b405f':'#18375b',sky=A?'#24658a':B?'#457785':'#34639a'
 const trim=A?'#e8dbbb':B?'#efd0a3':'#e4e9eb',wall=A?'#ece6d0':B?'#994d37':'#b6c4ce'
 const gold='#f4b844',stone=B?'#a58167':'#8597a2'
 const face=.108,depth=small?.821:.925,w=small?1.34:1.558,h=.492+(l-1)*.352,cz=face-depth*.5
 base(B?'#b5a18d':'#a3aaa9',false)
 function badge(x,y,z,s=1){
  place(x,y,z,0,()=>{
   disc(blue,0,0,0,.102*s,.034)
   disc(gold,0,0,.018,.087*s,.015)
   disc('#236196',0,0,.028,.072*s,.011)
   for(let i=0;i<3;i++)box('#ffde89',0,0,.037,.024*s,.119*s,.012,0,0,i*pi/3)
   disc(gold,0,0,.049,.027*s,.011)
  })
 }
 const body=(x,y,z,a,b,c)=>B?brick(x,y,z,a,b,c):box(wall,x,y,z,a,b,c)
 // The public desk projects from the two wings. Preserve a clear walking
 // corridor on its centreline in every variant, including the covered porch.
 body(0,deck+h*.5,cz,w,h,depth)
 box(stone,0,deck+.045,cz,w+.034,.091,depth+.023)
 box(blue,0,deck+.427,cz,w+.053,.058,depth+.054)
 for(let s of [-1,1]){
  const x=s*(small?.421:.497)
  if(B)arch(x,deck+.106,face+.021,.251,.275,2,blue,trim)
  else{
   pane(x,deck+.238,face+.026,small?.351:.401,.258,3,2,2,blue)
   box(blue,x,deck+.091,face+.044,small?.408:.451,.036,.082)
   if(A)for(let n=0;n<4;n++)box(wood,x+(n-1.5)*.08,.311,face+.064,.012,.238,.012)
  }
  // Framed side windows, with projecting masonry or fins at the corners.
  place(s*w*.5,0,cz,s*pi/2,()=>{
   for(let j=0;j<l;j++){
    const y=deck+.239+j*.352+(j?.045:0)
    for(let n=0;n<2;n++){
     const x=(2*n-1)*.186
     pane(x,y,.011,.255,.191,2,1,(n+j+1)%3,blue)
     box(trim,x,y-.114,.019,.309,.021,.069)
     if(B)box(trim,x,y+.114,.018,.311,.034,.048)
    }
   }
   for(let i of [-1,1])box(trim,i*(depth*.5-.048),deck+h*.5,.013,.057,h,.05)
   if(C)for(let n=-1;n<=1;n++)box(blue,n*.347,deck+h*.5,.027,.036,h,.071)
  })
  box(trim,s*(w*.5-.041),deck+h*.5,face+.025,.064,h,.061)
  box(blue,s*.175,deck+.183,face+.075,.032,.369,.153)
 }
 door(0,deck,face+.062,.241,.329,blue)
 box(blue,0,deck+.388,face+.129,.537,.062,.293)
 box(trim,0,deck+.417,face+.128,.558,.018,.309)
 sign('POLICE',0,deck+.427,face+.277,.419,.108,blue,'#dfae4a')
 glow('#ffdd93',0,deck+.351,face+.169,.303,.012,.099)
 for(let s of [-1,1]){
  box(blue,s*.241,deck+.184,face+.242,.026,.368,.029)
  box(stone,s*.241,deck+.044,face+.242,.051,.094,.056)
 }
 for(let i=1;i<l;i++){
  const y=deck+.454+i*.352
  box(trim,0,y-.327,cz,w+.066,.039,depth+.067)
  if(C){
   pane(0,y-.155,face+.029,1.291,.224,9,1,i%2,blue)
   for(let j=-3;j<=3;j++)box(sky,j*.204,y-.155,face+.071,.024,.282,.095)
  }else{
   for(const j of [-1,0,1]){
    const x=j*.476
    if(B&&i===l-1)arch(x,y-.272,face+.017,.273,.247,(j+i+1)%3,blue,trim)
    else{
     pane(x,y-.15,face+.017,.343,.218,3,1,(i+j+1)%3,blue)
     box(trim,x,y-.275,face+.045,.388,.027,.089)
    }
   }
   if(A)rail(0,y-.277,face+.102,1.419,11,wood)
  }
 }
 // The rear has its own staff entrance, services and cabling.
 place(0,0,face-depth,pi,()=>{
  box(blue,-.321,deck+.169,.019,.23,.339,.042)
  pane(-.321,deck+.224,.043,.159,.107,2,1,0)
  for(let j=0;j<l;j++)pane(j?-.341:.277,deck+.236+j*.352,.017,.335,.167,3,1,j%2,ink)
  for(let j=1;j<l;j++)pane(.351,deck+.236+j*.352,.017,.335,.167,3,1,j%2,ink)
  for(const x of [-.551,.534])tube(silver,x,deck+h*.5,.039,.017,h)
  lampAt(0,deck+.354,0)
 })
 const top=deck+h
 if(A){
  hipped(0,top,cz,w+.207,depth+.179,.207,blue,sky)
  for(let n=-4;n<=4;n++)box(wood,n*.156,top-.04,face+.03,.036,.056,.129)
  badge(0,top+.065,face+.063,.76)
  // Red community post lantern, distinct from a traffic light.
  tube(blue,-.788,.343,.354,.018,.561)
  tube(blue,-.788,.099,.354,.038,.081)
  add('#ff4524',oct,-.788,.67,.354,.061,.096,.061,0,0,0,bulb)
  tube(blue,-.788,.728,.354,.07,.023)
 }else if(B){
  hipped(0,top,cz,w+.134,depth+.115,.229,'#344852',trim)
  brick(0,top+.017,face-.029,.351,.342,.281)
  roof(0,top+.185,face-.029,.422,.368,.122,blue,trim,false)
  clock(0,top+.041,face+.129,.102)
  if(plus)for(const x of [-.537,.537]){
   brick(x,top+.077,cz-.13,.117,.312,.116)
   box(trim,x,top+.23,cz-.13,.159,.037,.146)
  }
 }else{
  box(blue,0,top,cz,w+.133,.093,depth+.134)
  box(trim,0,top+.046,cz,w+.083,.027,depth+.081)
  box(steel,0,top+.061,cz,w-.057,.015,depth-.05)
  box(blue,-w*.358,top+.094,face-.054,.293,.344,.203)
  badge(-w*.358,top+.12,face+.069)
  if(plus)for(let j=0;j<2;j++)extractor(.256+j*.27,top+.174,cz-.141,silver)
 }
 if(plus){
  const x=A?-.527:B?.64:-.53,y=top+(C?.082:.095)
  box(stone,x,y+.072,cz,.131,.148,.118)
  tube(silver,x,y+.323,cz,.016,.509)
  for(let j=0;j<3;j++){
   const r=.151-j*.032,Y=y+.292+j*.086
   box(ink,x,Y,cz,r*2,.013,.012)
   for(let s of [-1,1])tube(silver,x+s*r,Y,cz,.009,.095)
  }
  if(full)glow('#eb5129',x,y+.586,cz,.031,.033,.031)
 }
 // Mark only usable vehicle entrances. A tight corner instead receives a
 // rack of community bicycles, not a car permanently marooned on a lawn.
 if(d.features?.variant==='patrol'){
  box('#505967',.635,deck+.006,.566,.522,.013,.749)
  for(const s of [-1,1]){
   box('#ede2b2',.635+.228*s,deck+.014,.574,.013,.005,.698)
   box(ink,.635+s*.108,deck+.032,.248,.148,.042,.049)
   box(gold,.635+s*.108,deck+.034,.248,.069,.044,.05)
  }
 }else{
  bedForCycles()
 }
 function bedForCycles(){
  d.bed(.61,.287,.44,.233)
  plant(.621,deck+.034,.28,.362,l%3)
  paving(.617,.627,.489,.486,'#a39785')
  box(blue,.619,.107,.478,.434,.035,.046)
  for(const s of [-1,1])place(.619+s*.101,deck+.012,.652,pi/2,()=>{
   const frame=s>0?sky:gold
   for(const x of [-.133,.133]){
    d.hoop(ink,x,.081,0,.074,.158,0)
    disc(silver,x,.081,0,.014,.028)
    beam(steel,x-.061,.081,0,x+.061,.081,0,.006)
    beam(steel,x,.019,0,x,.142,0,.006)
    beam(frame,x,.081,0,x+.041,.204,0,.017)
    beam(frame,x,.081,0,0,.119,0,.014)
    box(ink,x+.04,.208,0,x<0?.072:.016,.016,x<0?.036:.116)
   }
   beam(frame,-.099,.178,0,.155,.178,0,.014)
   beam(frame,-.099,.178,0,0,.119,0,.017)
   shade(0,.007,0,.437,.126)
  })
 }
 paving(-.479,.546,.564,.644,'#b4a897')
 bench(-.509,deck+.006,.244,0,.356)
 if(!small)plant(-.526,deck+.004,.864,.448,l%3)
 if(plus)post(-.833,.756,.443,blue)
 else pot(-.829,deck,.798,.108,l)
 if(full){
  fence(-.527,deck,.925,.679,6,blue,.115)
  pot(.837,deck,.144,.075,2)
 }
 // The neighbourhood officer walks over to read the daily board, looks
 // up to call in, waits for a reply and returns to the desk.
 place(-.826,deck,.493,pi/2,()=>{
  for(const s of [-1,1])box(ink,s*.122,.153,0,.016,.306,.026)
  box(blue,0,.23,0,.306,.225,.044)
  box('#7db2bb',0,.226,.023,.274,.193,.006)
  box(blue,0,.351,0,.362,.037,.118)
  for(let i=0;i<3;i++){
   box(i%2?'#dec780':chalk,(i-1)*.084,.235,.031,.071,.116,.009)
   for(let n=0;n<3;n++)box(ink,(i-1)*.084,.266-n*.021,.037,.051,.006,.004)
  }
 })
 const beat=t=>t%29,go=t=>ramp(0,4,t)-ramp(16,20,t)
 const walking=t=>(t<4||t>16&&t<20)?Math.sin(go(t)*pi*6):0
 motion((m,t)=>{
  const a=beat(t),f=go(a),r=ramp(4.1,5.7,a)-ramp(13.7,15.5,a)
  const yaw=-1.56+r*1.81+pi*(ramp(15,16,a)-ramp(20.4,21.8,a))
  return m.makeRotationY(yaw).setPosition(-.308-.339*f,deck+.015+.004*Math.abs(walking(a)),.512)
 },()=>{
  const skin=A?'#da935d':B?'#efbb83':'#a86347'
  shade(0,.003,0,.194,.135)
  for(const s of [-1,1]){
   motion((m,t)=>m.makeRotationX(-s*.473*walking(beat(t))).setPosition(s*.022,.096,0),()=>{
    box(ink,0,-.04,0,.034,.083,.042)
    box(deep,0,-.083,.011,.036,.027,.063)
   },'stride')
   motion((m,t)=>{
    const a=beat(t),radio=s<0?(ramp(6,7,a)-ramp(11,12,a)+ramp(23,23.8,a)-ramp(26,27,a)):0
    return m.makeRotationX(.23+.31*s*walking(a)-2.22*radio).setPosition(s*.054,.159,0)
   },()=>{
    box(blue,0,-.036,0,.028,.081,.037)
    box(gold,0,-.024,0,.029,.013,.038)
    ball(skin,0,-.082,0,.017)
    if(s<0){
     box(ink,0,-.083,.019,.032,.052,.023)
     box(silver,0,-.114,.019,.006,.028,.006)
    }
   },'radio')
  }
  box(sky,0,.132,0,.084,.078,.063)
  box(ink,0,.109,0,.091,.023,.067)
  box(gold,-.019,.15,.034,.022,.02,.009)
  ball(skin,0,.201,0,.042,.044,.043)
  box(deep,0,.201,.036,.051,.009,.012)
  tube(blue,0,.234,0,.051,.031)
  box(deep,0,.222,.04,.074,.013,.049)
  box(gold,0,.236,.049,.024,.012,.009)
 },'precinct')
 return top+(plus?.688:B?.372:.309)
})
