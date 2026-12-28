// Houses and apartment blocks. Small movements are driven by local time,
// the same wind phase as the neighbouring houses, and a per-lot offset.
function neighbourhoodCat(d,x,y,z,angle,size=1){
 const {u,box,shade,place,motion,add}=d,fur=['#955536','#db904a','#555565'][u]
 const sock='#ffedcf',stripe=['#613a32','#9f542e','#343348'][u]
 const wool=neighbourhoodCat.form??=new T.SphereGeometry(1,handheld?7:10,handheld?5:7)
 const oval=(c,x,y,z,w,h,l,rx=0,ry=0,rz=0)=>add(c,wool,x,y,z,w,h,l,rx,ry,rz)
 place(x,y,z,angle,()=>{
  shade(0,.003,0,.582,.341)
  oval(fur,.024,.092,0,.188,.096,.113)
  oval(fur,.102,.078,.044,.098,.078,.084)
  oval(sock,-.103,.066,.054,.082,.064,.079)
  for(const a of [-1,1]){
   oval(sock,-.126+.05*a,.025,.104,.047,.025,.035)
   oval(stripe,.024+.038*a,.158,.004,.017,.032,.087,0,.088*a,.114*a)
  }
  // A lifted chin and a slow turn toward someone sharing the bench.
  const catPitch=new T.Matrix4()
  const alert=(t,near)=>Math.max(near,smooth(.68,.99,Math.cos(.46*t+u)))
  motion((m,t,j,h,away,near=0)=>m.makeRotationY(.59*alert(t,near)*Math.sin(t*1.41)*(1-near)-near*Math.sign(x)*1.136)
    .multiply(catPitch.makeRotationX(.244-.546*alert(t,near))).setPosition(-.118,.123+.065*alert(t,near),.054),()=>{
   oval(fur,0,0,0,.074,.065,.061)
   for(const a of [-1,1]){
    add(fur,cone,a*.046,.057,-.009,.032,.075,.027,0,0,-a*.312)
    add('#d4887d',cone,a*.046,.059,.003,.02,.053,.019,0,0,-a*.312)
    oval(stripe,a*.024,.043,.041,.006,.019,.008,.107,0,-.164*a)
    oval('#202431',a*.028,.005,.055,.012,.012,.008)
    oval('#c2d889',a*.028,.005,.060,.009,.009,.005)
    oval('#1e2230',a*.028,.005,.064,.004,.009,.003)
    oval('#fff6e9',a*.028-.002,.009,.067,.0023,.0022,.001)
    oval(sock,a*.013,-.018,.055,.023,.017,.013)
    for(const k of [-1,1])box('#ecd3b6',a*.055,-.017+.007*k,.065,.073,.00125,.0014,0,a*.105,k*.131*a)
   }
   oval('#6d333c',0,-.009,.068,.009,.005,.005)
  },'cat')
  motion((m,t,j,h,away,near=0)=>m.makeRotationY(-.24+.29*Math.sin(2.4*t)*(.18+.82*alert(t,near))).setPosition(.156,.053,-.018),()=>{
   for(let i=0;i<6;i++){
    const a=-.51+.51*i
    oval(i===5?sock:i%2?stripe:fur,.074*Math.cos(a),.006*Math.sin(i*.69),.047+.098*Math.sin(a),.027,.026,.038,0,-a)
   }
  },'tail')
 },d.metric.mx*size,d.metric.my*size)
}
StreetLife.culture(1,d=>{
 const {l,v,u,h,A,B,C,features:{family:yard},detail,panel,ball,box,disc,shade,tube,beam,glow,flower,
        ink,cream,wood,motion,pi,place,drain,canopy,person,hours}=d
 const dark=['#513a33','#674232','#2e444d'][v],accent=[['#196061','#6b4233','#3d5558'],['#256768','#793639','#355178'],['#1b625c','#c57139','#344f60']][v][u]
 const brass='#e6ad57',light=B?'#fff4d8':'#e2d1ae'
 const low=l===1,form=d.features.form
 // Recessed entry, high fanlight and kick plate. Fascia adds the actual parcel number.
 StreetEntry.swing(d,0,.161,.474,.255,.572,accent,
   {house:true,frame:dark,role:'porch door',depth:.297,priority:9})
 glow('#ffc66b',0,.625,.568,.166,.014,.029)
 if(d.features.winter)return
 if(low&&yard!==2){
  box(dark,0,.649,.541,.47,.039,.267)
  for(const s of [-1,1])beam(wood,s*.186,.542,.451,s*.186,.635,.65,.021)
 }
 for(const s of [-1,1]){
  drain(s*.755,B&&!low?1.434:.806,.408,dark)
  for(const j of [-1,1]){
   const x=s*.447+j*.223
   if(B){
    box(accent,x,.474,.445,.059,.377,.038)
    for(let n=0;n<6;n++)box(dark,x,.34+n*.054,.468,.061,.012,.017,.32)
   }else if(A)box(dark,x,.47,.447,.021,.398,.039)
  }
  if(A){
   for(let j=0;j<7;j++)box(wood,s*.448+(j-3)*.072,.704,.443,.036,.132,.06)
   box(dark,s*.446,.64,.471,.514,.024,.031)
  }else if(C){
   for(let n=0;n<4;n++)box(wood,s*(.287+n*.103),.22,.446,.093,.086,.067)
   box(accent,s*.443,.683,.46,.423,.041,.129)
  }
  if(C&&low&&!form)box(cream,s*.814,1.003,-.145,.047,.132,1.381)
  for(let j=-1;j<=1;j++){
   const z=-.182+j*.352
   box(accent,s*.732,.466,z,.019,.317,.014)
   box(light,s*.751,.291,z,.107,.042,.288)
   box(dark,s*.74,.656,z,.059,.029,.279)
  }
  if(B&&!low){
   box(cream,s*.744,1.345,-.198,.065,.032,.388)
   for(let n=0;n<4;n++){
    box(accent,s*.745,.957+n*.076,.084,.04,.061,.119)
    box(accent,s*.745,.957+n*.076,-.466,.04,.061,.119)
   }
  }
 }
 // Hand-laid ridge covers and contrasting crown moulding. A sheltered
 // reading nook or a planted trellis on the flat roof instead of shingles.
 if(low&&form){
  // Accents under the alternative roof profiles. The original attic,
  // chimney cap and roof terrace belong only on their matching shells.
  if(B)for(let x of [-.456,.456]){
   box(accent,x,.727,.49,.415,.037,.164,.144)
   for(let u of [-1,1])box(dark,x+.169*u,.689,.484,.025,.071,.082)
  }
 }else if(low&&!C){
  const slope=B?.536:.303,top=.838+.834*Math.tan(slope)
  for(const s of [-1,1]){
   for(let a of [-1,1])box(dark,s*.413,.841+.421*Math.tan(slope),-.143+a*.752,.876/Math.cos(slope),.078,.042,0,0,-s*slope)
  }
  if(B){
   disc(accent,0,.97,.412,.102,.034)
   disc(cream,0,.97,.432,.082,.02)
   disc(ink,0,.97,.447,.069,.017)
   for(let j=0;j<2;j++)box(cream,0,.97,.462,.152,.016,.013,0,0,j*pi/2)
   box(light,-.447,1.409,-.46,.198,.062,.203)
   box(ink,-.447,1.444,-.46,.099,.013,.114)
  }else{
   for(let i=-4;i<=4;i++)box(wood,i*.078,.851,.412,.029,.143-.014*Math.abs(i),.062)
   box(dark,0,.832,.444,.891,.033,.058)
  }
 }else if(C&&low){
  box(accent,.081,.979,.527,1.479,.091,.033)
  for(let i=0;i<8;i++)flower(-.638+i*.062,1.104,.263-.109*(i%3),.055,(u+i)%4)
  for(let k=0;k<3;k++)box('#ebb783',.356,.974,.417-k*.147,.529,.046,.124)
  tube(wood,.467,1.031,.14,.023,.171)
  tube(cream,.467,1.119,.14,.111,.023)
  for(let n of [-1,1]){
   box(accent,.463,1.059,.143+n*.154,.127,.043,.106)
   box(accent,.463,1.12,.143+n*.206,.129,.127,.032)
  }
  d.fence(0,.965,-.773,1.598,12,ink,.171)
 }else if(B){
  for(const side of [-1,1]){
   for(let j=0;j<8;j++){
    const z=side*(.054+j*.096)
    box(dark,.857,1.928-Math.abs(z)*.71,-.17+z,.043,.048,.126,side*.62)
    box(dark,-.857,1.928-Math.abs(z)*.71,-.17+z,.043,.048,.126,side*.62)
   }
  }
  for(let s of [-1,1])tube('#98492b',.493+s*.05,2.236,-.386,.031,.081)
  if(l>2)bloomLine(.688,1.099)
 }else if(A){
  bloomLine(.591,1.118)
  for(let n=0;n<6;n++)box(accent,-.49+n*.126,1.309,.369,.117,.071,.046)
 }else{
  for(let n=0;n<7;n++)box(accent,-.63+n*.142,1.432,.406,.061,.045,.133)
  for(let x of [-.695,.301])box(accent,x,1.15,.339,.041,.556,.072)
 }
 function bloomLine(end,y){
  for(let i=0;i<4;i++)flower(-end+i*.076,y+.012,B?.758:.57,.058,u+i)
 }
 // A shaded wall, two planted windows at the back and a moving awning.
 const zBack=low?-.771:B?-.768:A?-.745:-.761
 place(0,0,zBack,pi,()=>{
  for(const s of [-1,1]){
   box(accent,s*.37,.296,.027,.465,.044,.084)
   for(let j=0;j<4;j++)ball('#62923e',s*.37+(j-1.5)*.1,.344,.042,.065,.048,.048)
   if(low||!C)box(dark,s*.37,.47,.014,.019,.318,.022)
  }
  if(l>1)box(dark,A?0:C?.19:0,.865,.032,A?1.15:C?.912:1.372,.042,.071)
  canopy(!low&&C?.191:(u===1?.364:-.364),low?.697:1.349,.026,.491,.135,accent,light,.33*u+.1,59)
 })
 // One planter below each window. The soil sits 94 cm above the
 // garden, whatever the floor height. Its legs and collision share a base.
 for(const j of [-1,1]){
  const {mx,my,sx}=d.metric,w=Math.min(2.37,.34*sx)
  // Type C has a timber panel proud of the wall below the sill.
  place(j*.454,.05,(C?.488:.447)+.244*mx,0,()=>{
   d.solid('planter',0,.471,0,w,.942,.412)
   box(wood,0,.805,0,w,.258,.394)
   box('#664a37',0,.939,0,w-.051,.021,.362)
   for(const a of [-1,1]){
    box(accent,0,.906,a*.197,w+.053,.044,.044)
    box(ink,a*(w*.5-.139),.355,0,.062,.71,.152)
    box(dark,a*(w*.5-.139),.678,0,.086,.061,.418)
    box(ink,a*(w*.5-.139),.024,0,.115,.048,.331)
   }
   for(let n=0;n<5;n++)flower((n-2)*w*.184,.945,.018*Math.sin(n*4),.288,n+u+(j+1)/2,true)
   shade(0,.009,0,w*1.09,.721)
  },mx,my)
 }
 detail(()=>{
  // Wall lamps and two planted borders.
  for(const s of [-1,1]){
   const x=s*.225
   box(ink,x,.559,.463,.042,.124,.031)
   box(brass,x,.581,.502,.061,.016,.071)
   glow('#ffce81',x,.543,.507,.041,.06,.045)
   box(ink,x,.507,.506,.055,.012,.057)
  }
  // Cats curl up on the bench or the sun-warmed coping next to the gate.
  const seat=yard===0
  if(seat)neighbourhoodCat(d,.58+.558*d.metric.mx,.05+.46*d.metric.my,.808,.216,1)
  else{
   const side=yard===3?-1:1
   box('#b5967d',side*.408,.076,.785,.177,.058,.115)
   neighbourhoodCat(d,side*.408,.106,.785,side*.39,.949)
  }
  for(let i=0;i<4;i++){
   const s=yard===3?-1:1
   flower(s*(.364+i*.136),.049,.919,.054,i+u)
   if(i<3)flower(-s*(.32+i*.21),.049,.94,.061,i+u+1)
  }
  if(l>=3)for(let sign of [-1,1])glow('#ffe5a2',sign*.238,.335,.917,.051,.038,.047)
  if(l>1&&A)for(let s of [-1,1]){
   box(wood,s*.699,.769,.683,.061,.046,.054)
   tube(ink,s*.696,.652,.678,.006,.189)
   motion((m,t)=>m.makeRotationZ(.213*Math.sin(3.46*t)).setPosition(s*.696,.571,.678),()=>{
    ball('#d66f44',0,-.067,0,.039,.081,.038)
    box('#ffe8ab',0,-.155,0,.026,.112,.011)
   },'chime')
  }
 })
 if(C&&!low&&l===2)hours(7,19,()=>{
  person(.619,.956,.015,pi,accent,{size:.92,seated:true,carry:light,look:t=>Math.cos(t*.74)*.19})
 })
 return Math.max(h,B?h+.075:h)
})

StreetLife.culture(9,d=>{
 const {l,v,u,h,A,B,C,features:{floors,top},ink,cream,wood,chalk,detail,box,disc,ball,beam,tube,panel,shade,sign,
        pi,glow,pot,motion,place,person,hours,canopy,condenser,extractor,flower,drain}=d
 const metal=['#335456','#303342','#1b464e'][v],plaster=B?'#fde9c8':chalk,colour=['#25796b','#9d4632','#277599'][v]
 const fabric=[['#9ed3ca','#e5bb59','#657582'],['#c56544','#6d92a2','#d69256'],['#fff4df','#37918d','#eeb55c']][v]
 // Lobby, intercom and mail slots.
 for(let s of [-1,1]){
  box(plaster,s*.19,.29,.599,.058,.445,.07)
  box(wood,s*.097,.312,.608,.012,.371,.018)
  box('#d4953b',s*.033,.294,.642,.023,.102,.021)
  for(let j=0;j<4;j++)box(wood,s*(.32+j*.094),.33,.608,.025,.41,.039)
  for(let j=0;j<6;j++){
   const x=s*(.37+j*.071),z=.784+u*.024
   ball(j%2?'#5c9640':'#87b346',x,.217,z,.055,.063,.066)
   detail(()=>ball(j%2?'#fa8a70':'#ffe5ba',x,.263,z,.023,.022,.019))
  }
  if(B)for(let j=0;j<3;j++)box(plaster,s*.733,.188+j*.124,.708,.1,.035,.032)
  else for(let j=0;j<4;j++)box(metal,s*.752,.327,.167+j*.067,.114,.451,.039)
 }
 sign(['14','83','36'][u],0,.563,.935,.13,.062,metal,plaster)
 panel('#a6a486',-.215,.29,.725,.075,.094,.021)
 for(let j=-1;j<=1;j++)box(ink,-.214,.284+j*.02,.739,.049,.007,.016)
 d.sliding(0,.124,.599,.303,.369,metal)
 place(0,0,-.753,pi,()=>{
  for(let s of [-1,1]){
   d.pane(s*.479,.333,.012,.381,.282,3,2,1,metal)
   box(wood,s*.479,.163,.051,.421,.059,.119)
   for(let n=0;n<3;n++)ball(n%2?'#7fa346':'#456834',s*.479+(n-1)*.098,.246,.056,.079,.091,.078)
   drain(s*.719,.571,.043,metal)
  }
  box(cream,0,.294,.021,.362,.468,.054)
  d.pane(0,.287,.054,.306,.41,2,2,1,ink)
  box(colour,0,.52,.101,.488,.057,.248)
  glow('#ffc150',0,.482,.131,.265,.019,.031)
  d.pool(0,.076,.125,.552,.317)
 })
 // Custom parapets and balcony fittings. The right edge follows each
 // individual setback on the stepped buildings.
 for(let j=0;j<floors;j++){
  const y=.622+.44*j,step=C?Math.max(0,j-Math.max(1,floors-4))*.14:0
  const w=1.548-step,mid=-step*.46,side=A?-1:j%2?1:-1,bw=C?w+.1:B?.782:.805,bx=C?mid:side*.366
  if(A){
   for(let n=0;n<4;n++)box(wood,.144+n*.089,y+.227,.588,.021,.367,.092)
   box(wood,.332,y+.04,.581,.64,.063,.119)
   for(let i=0;i<3;i++)ball(i%2?'#87ad57':'#458255',.126+i*.136,y+.105,.591,.096,.063,.064)
  }
  if(B)for(let sign of [-1,1]){
   for(let n of [0,1,2])box(plaster,sign*.75,y+.095+n*.123,.517,n%2?.058:.093,.088,.073)
   box(plaster,sign*.761,y+.071,.457,.081,.136,.153)
   box(wood,-side*(sign*.183+.364),y+.215,.543,.019,.267,.019)
  }
  if(C){
   box(metal,mid,y+.04,.801,w+.106,.039,.025)
   for(let side of [-1,1])box(plaster,mid+side*bw*.469,y+.139,.661,.073,.206,.225)
   const end=mid+.34*w
   box(wood,end,y+.106,.669,w*.183,.087,.113)
   for(let n=0;n<3;n++)ball(n%2?'#599754':'#8ab047',end+(n-1)*.063,y+.211,.674,.069,.118,.072)
   if(step>.1)box(wood,mid+w*.5+.014,y+.216,.452,.054,.403,.132)
  }
  const back=mid+(u%2?1:-1)*w*.246
  box(metal,back,y+.041,-.789,w*.429,.05,.159)
  box(ink,back,y+.161,-.852,w*.426,.015,.017)
  for(let i=-3;i<=3;i++)box(ink,back+w*.066*i,y+.106,-.851,.013,.117,.016)
  if((j+u)%3===0){
   // A clothesline fastened at both ends. The free edges move in a breeze.
   tube(metal,back-.218,y+.214,-.839,.011,.274)
   tube(metal,back+.218,y+.214,-.839,.011,.274)
   box(metal,back,y+.324,-.842,.435,.009,.009)
   for(let n=0;n<3;n++){
    const x=back+(n-1)*.126
    motion((m,t)=>m.makeRotationX(.18+.137*Math.sin(2.01*t+n*1.417)).setPosition(x,y+.322,-.846),()=>{
     const dz=n===0?.083:.069
     box(fabric[(u+n)%3],0,-dz,0,.102,2*dz,.014)
     box(cream,0,-1.72*dz,-.009,.1,.019,.006)
    },'washing')
    box(wood,x+.024,y+.322,-.844,.012,.033,.022)
   }
  }else{
   place(back,y,-.783,pi,()=>condenser(-.102,.162,0))
   if(u>0)pot(back-.167,y+.073,-.794,.061,u+j)
  }
  if((j+u)%2===1){
   const width=C?.599:.54
   canopy(C?mid-.26:bx,y+.38,.542,width,.253,colour,cream,.22*j,93)
  }else if(j===0||j===floors-1){
   box(B?wood:plaster,bx,y+.186,.811,.311,.088,.074)
   for(let n=0;n<4;n++){
    const x=bx-.111+n*.073
    ball(n%2?'#43673e':'#709945',x,y+.246,.817,.06,.05,.049)
    ball(n%2?'#eb7869':'#efda87',x,y+.281,.826,.028)
   }
  }
  detail(()=>{
   if((j+u)%3===1){
    // A shallow swag under the balcony above, with ceramic shades.
    for(let n=0;n<6;n++){
     const x=bx+(n-2.5)*.105,drop=.048*(1-((n-2.5)/2.5)**2)
     box(ink,x,y+.379-drop,.756,.11,.007,.008,0,0,(n-2.5)*.13)
     glow(n%2?'#ffc15b':'#ffe6af',x,y+.354-drop,.754,.028,.038,.028)
    }
   }
   if(j===0||j===floors-1)for(let s of [-1,1]){
    box(metal,bx+s*bw*.457,y+.144,.667,.017,.019,.2)
    box(metal,bx+s*bw*.461,y+.219,.657,.023,.02,.232)
   }
   if(!C){
    const x=-side*.365
    const z=.567
    box(wood,x,y+.071,z,.431,.074,.087)
    for(let n=0;n<4;n++)ball(n%2?'#577f35':'#90b349',x+(n-1.5)*.106,y+.126,z,.064,.054,.058)
   }
   if(j===0||floors>3&&j===2){
    hours(7.7,20.8,()=>{
     const x=bx-.206
     person(x,y+.089,.667,.35,fabric[j%3],{size:.935,seated:true,nod:t=>.193+.174*Math.sin(t*.834+j),greet:-.456,carry:B?'#9d4f32':cream,hairdo:(u+j)%3,look:t=>.481*Math.sin(t*.697+j)})
    })
   }
   for(const side of [-1,1])box(ink,mid+side*(w*.5+.017),y+.231,.303,.041,.262,.015)
  })
 }
 drain(-.789,top,-.67,metal)
 if(l===1){
  for(let s of [-1,1]){
   const z=-.134+.662*s
   box(cream,0,top+.078,z,1.651,.076,.037)
  }
  for(let i=0;i<3;i++){
   const x=.128+i*.188
   box(B?'#e6d3ae':'#589196',x,top+.123,-.177,.167,.034,.657,.203)
   box('#346279',x,top+.146,-.171,.154,.015,.641,.203)
  }
  for(let j=0;j<8;j++)box(wood,-.606+j*.079,top+.106,.35,.056,.067,.158)
 }else if(B){
  for(let x of [-.536,0,.536]){
   box(wood,x,top+.176,.518,.017,.145,.019)
   box(plaster,x,top+.232,.518,.189,.012,.019)
  }
  for(let n of [-1,1])box(plaster,n*.852,top+.028,-.12,.043,.076,1.431)
  if(l<4)box(plaster,.59,top+.6,-.311,.227,.052,.194)
 }else{
  const mid=C?-.19:0
  d.fence(mid,top+.089,.608,C?1.142:1.572,12,metal,.141)
  d.fence(mid,top+.089,-.687,C?1.142:1.572,12,metal,.141)
  paneRoof(mid,top)
  for(let n=0;n<3;n++)flower(mid+.332,top+.226,-.387+n*.374,.099,u+n)
  if(!C)box(wood,.678,top+.112,-.016,.101,.053,1.249)
  else if(l>1){
   tube(metal,-.34,top+.153,.327,.018,.178)
   tube(cream,-.34,top+.241,.327,.154,.017)
   for(let i of [-1,1])box(wood,-.34+i*.196,top+.177,.327,.119,.117,.116)
  }
  function paneRoof(x,y){
   d.pane(x-.216,y+.218,.065,.157,.212,1,2,2,metal)
   glow('#ffcf79',x-.216,y+.337,.097,.112,.018,.027)
  }
 }
 detail(()=>{
  if(u!==2)neighbourhoodCat(d,.892,.277,.423,pi*.5,.973)
  if(floors>=4)for(let n=0;n<3;n++){
   box(fabric[n],-.885,.327,.498-n*.121,.123,.092,.105)
   box(cream,-.817,.361,.498-n*.121,.013,.019,.067)
  }
 })
 return h
})
