const isPark=k=>k===6||k===30||k===31
function nationalStyle(c){
let r=c.r,style=(7*r+Math.floor(r/9))%6,hue=(r*.6180339+.022)%1
let paint=(h,s,l)=>'#'+new T.Color().setHSL(h%1,s,l,T.SRGBColorSpace).getHexString()
return {style,wall:paint(.03+(r%22)*.005,.38+(r%3)*.09,.75+r%5*.033),trim:paint(hue,.50,.39),tile:paint((hue+.14)%1,.45,.44),field:paint(.17+(r%17)*.012,.34,.50+r%4*.05)}
}
// Keep the centre of the path clear. Yard details stay inside the setback.
const bikeRim=new T.TorusGeometry(.088,.0072,6,24)
function gardenBench(p,x,y,z,cedar,iron,turn=0){
 const sx=StreetUnits.local(1)/p.scale.x,sy=StreetUnits.local(1)/p.scale.y
 const g=group(p,x,y,z)
 g.scale.set(sx,sy,sx);g.rotation.y=turn
 yardFixture(p,'bench',x,y+.23*sy,z,1.804*sx,.46*sy,.554*sx,turn)
 for(const a of [-1,1]){
  for(const s of [-1,1]){
   shape(g,iron,a*.688,.202,s*.163,.055,.414,.062)
   shape(g,iron,a*.688,.011,s*.163,.094,.038,.105)
  }
  shape(g,iron,a*.688,.358,0,.072,.071,.495)
  shape(g,iron,a*.688,.603,-.225,.05,.59,.047).rotation.x=-.151
  shape(g,iron,a*.832,.625,0,.046,.053,.468)
  shape(g,iron,a*.832,.532,.178,.041,.219,.044)
 }
 for(let j=-1;j<=1;j++)shape(g,cedar,0,.432,j*.161,1.804,.056,.147)
 for(let j=0;j<=1;j++)shape(g,cedar,0,.641+.169*j,-.23-.027*j,1.804,.136,.041).rotation.x=-.151
}
function frontGarden(p,i){
 const b=(...a)=>shape(p,...a),cedar='#a46240',iron='#30434c',paper='#ffebca'
 const side=i%2?-1:1,post=side*.267,red=i%3?'#934337':'#326677'
 yardFixture(p,'post',post,.127,.894,.047,.16,.05)
 // Letter slot, cap and flag at waist height, measured from the soil.
 b(cedar,post,.107,.894,.014,.121,.014)
 b(iron,post,.058,.894,.019,.021,.019)
 b(iron,post,.16,.894,.072,.005,.071)
 b(red,post,.183,.894,.068,.041,.069)
 b(iron,post,.206,.894,.075,.005,.078)
 b(iron,post,.188,.929,.05,.006,.0022)
 b(paper,post,.193,.931,.052,.003,.006)
 b('#ad9d7d',post+.035,.203,.893,.003,.047,.003)
 b('#d85b40',post+.035,.222,.901,.003,.012,.018)
 if(i%3===0){
  yardFixture(p,'fence',side*.65,.101,.949,.481,.119,.022)
  for(let x of [.42,.65,.88])b(cedar,side*x,.115,.949,.02,.14,.021)
  for(let y of [.091,.154])b('#d1aa82',side*.65,y,.949,.481,.014,.018)
 }else if(i%3===1){
  yardFixture(p,'bike',-.421,.097,.801,.199,.126,.041,-.071)
  const bike=group(p,-.421,.047,.801)
  bike.scale.set(.43,.468,.43)
  bike.rotation.y=-.071
  const pipe=(x1,y1,x2,y2,w,tint=iron,z=.008)=>{
   const dx=x2-x1,dy=y2-y1
   shape(bike,tint,(x1+x2)*.5,(y1+y2)*.5,z,Math.hypot(dx,dy),w,w).rotation.z=Math.atan2(dy,dx)
  }
  for(const x of [-.158,.158]){
   shape(bike,'#252d33',x,.096,0,1,1,1,bikeRim)
   for(let i=0;i<6;i++)shape(bike,'#96a1a0',x,.096,0,.165,.00164,.0016).rotation.z=i*Math.PI/6
   shape(bike,iron,x,.096,0,.011,.011,.024)
  }
  const paint='#bc5938'
  pipe(-.158,.096,-.044,.193,.007,paint)
  pipe(-.158,.096,-.014,.083,.007)
  pipe(-.014,.083,-.057,.229,.009)
  pipe(-.014,.083,.109,.179,.011,paint)
  pipe(-.047,.19,.101,.207,.01,paint)
  pipe(.158,.096,.081,.256,.01)
  pipe(-.088,.236,-.021,.234,.015,'#302927')
  pipe(.081,.256,.105,.262,.008)
  pipe(-.014,.083,.003,.046,.005,iron,.019)
  shape(bike,iron,.104,.263,0,.009,.009,.139)
  for(const z of [-.056,.056])shape(bike,'#513a30',.104,.263,z,.011,.011,.036)
  shape(bike,iron,.003,.046,.026,.024,.006,.015)
  shape(bike,iron,-.078,.032,-.014,.006,.077,.006).rotation.z=-.33
 }else{
  gardenBench(p,side*.58,.05,.807,cedar,iron)
 }
}
function customHouse(p,l,i,c,v=cafeStyle(c)){
  const b=(...args)=>shape(p,...args)
  const seed=Math.floor(stoneHash(c.r,i,c.i)*65536)
  const yard=seed%4,tone=(seed>>3)%4
  const coast=p.finish?.coast&&!c.snow
  const form=l===1?coast&&tone!==2?4:[0,1,2,3,0][p.finish?.detail??0]:0
  p.trimPlan={family:yard,form}
  const oak=['#995434','#99542d','#bc8052'][v],dark='#293947'
  const wall=c.snow?['#92473a','#a36d45','#597174','#854232','#ceaf83'][seed%5]:[['#fff0d3','#ebdac0','#d7e5df','#f6dfcf'],['#ffe3bb','#f4c49f','#fff1d6','#e6c7b6'],['#f5eee1','#c8d5d9','#ebe1cd','#d4e5dc']][v][tone]
  const tile=c.snow?'#e6eff4':[['#304956','#425568','#425e55','#69463e'],['#b94529','#8c4335','#476379','#cb6842'],['#2e464d','#48505b','#284356','#5a554a']][v][(seed>>5)%4]
  const green=['#286353','#38557a','#814035','#326868'][(c.r+tone)%4]
  Finishes.define(p,wall,tile,green,oak)
  const dry=c._arid>.55,compact=handheld||p.scale.x<.6
  const bush=(x,y,z,r,c)=>b(c,x,y,z,r,r*.85,r,sphere)
  const lampion=(x,y,z)=>{
   b(dark,x,y+.092,z,.059,.023,.059,cyl)
   b(lamp2,x,y,z,.055,.16,.055,cyl)
   b(dark,x,y-.09,z,.053,.018,.053,cyl)
  }
  const box=(x,y,z,w)=>{
   b(oak,x,y,z,w,.084,.108)
   for(let j=0;j<5;j+=compact?2:1){
    const t=x+w*(j-2)*.18
    bush(t,y+.055,z,.036,j%2?'#4e8236':'#709442')
    bush(t,y+.082,z+.017,.007,j%2?'#f96853':'#ffda88')
   }
  }
  // The perimeter of the masonry follows the house itself. The garden
  // belongs to the continuous street terrain and needs no raised tile.
  b('#998974',0,.061,-.169,1.436,.164,1.164)
  b('#bba98e',0,.131,-.169,1.449,.014,1.174)
  // Deep reveal. The brass-handled door is hinged in the shared
  // animation batch, so a resident can cross the sill before it shuts.
  b(wall,0,.478,-.309,1.44,.68,.892)
  b(wall,0,.707,.276,1.44,.222,.278)
  b('#272130',0,.372,.149,.297,.458,.022)
  b(oak,0,.589,.459,.325,.034,.093)
  b('#bc9770',0,.15,.295,.263,.018,.296)
  for(const s of [-1,1]){
   b(wall,s*.43,.367,.276,.58,.458,.278)
   b(oak,s*.145,.373,.444,.032,.456,.089)
  }
  // The landing and solid risers are fitted to the finished door.
  function windowBay(x,y,z,w,h,lit){
   const face=y<.8||v===1?.419:v===0?.336:.329
   glazing(p,x,y,face,w,h,0,lit)
   for(let j of [-1,1])b(dark,x+j*w*.19,y,face+.006,.012,h,.01)
   b(dark,x,y+h*.245,face+.006,w,.013,.011)
   b(wall,x,y-h/2-.018,face+.008,w+.032,.024,.044)
  }
  for(const s of [-1,1]){
   windowBay(s*.447,.46,.433,.361,.322,s===1)
   b(oak,s*.702,.477,.439,.055,.69,.072)
   for(let j=0;j<3;j++){

    glazing(p,s*.724,.48,-.534+j*.352,.229,.34,s*Math.PI/2,j===1)
   }
   for(let j=0;j<6;j++)b(oak,s*.936,.126,-.82+j*.31,.026,.16,.026)
   for(let j=0;j<2;j++)b(oak,s*.936,.093+j*.076,-.061,.023,.022,1.64)
  }
  const low=l===1
  if(c.snow)return SnowWorld.cabin(p,c,l,i,v,wall,oak,green,tone)
  if(low){
   b(dark,0,.81,-.14,1.695,.052,1.455)
   if(form===4)Verandas.coastalRoof(p,tile,v,tone)
   else if(form)Finishes.cottage(p,v,form,wall,tile,oak,green,dark)
   else if(v===2){
    b(wall,0,.875,-.14,1.68,.087,1.44)
    b('#5e8543',0,.927,-.14,1.57,.03,1.32)
    for(let n=0;n<4;n++)b(oak,-.64+n*.143,1.09,-.13,.062,.053,1.23)
    for(let z of [-.69,.425])b(oak,-.428,1.007,z,.508,.167,.041)
    box(.399,1.01,-.48,.544)
   }else{
    const slope=v===1?.536:.303
    Finishes.gable(p,wall,0,.821,-.754,.761,.815*Math.tan(slope),1.167)
    for(let side of [-1,1]){
     b(tile,side*.417,.838+.417*Math.tan(slope),-.143,.86/Math.cos(slope),.083,1.475).rotation.z=-side*slope
     // A single triangular end closes the attic, below the roof surface.
     if(!compact)for(let n=0;n<7;n++){
      const x=.09+n*.112
      b(tile,side*x,.838+.835*Math.tan(slope)+.044/Math.cos(slope)-x*Math.tan(slope),-.143,.026,.011,1.482).rotation.z=-side*slope
     }
    }
    b(dark,0,.886+.835*Math.tan(slope),-.142,.101,.089,1.526)
    if(v===1)b('#a6503b',-.447,1.164,-.46,.156,.493,.151)
    else for(const x of [-.235,.235])lampion(x,.569,.61)
   }
  }else if(v===0){
   b(oak,0,.766,-.112,1.64,.094,1.45)
   b(tile,0,.818,-.112,1.78,.075,1.54)
   b(wall,0,1.127,-.2,1.284,.553,1.064)
   windowBay(-.175,1.129,.34,.738,.327,true)
   for(let i=0;i<6;i++)b(oak,.26+i*.068,1.126,.38,.037,.527,.082)
   for(let j=0;j<2;j++)b(tile,0,1.186,-.73+j*.622,1.375,.068,.044)
   for(let s of [-1,1]){
    b(tile,0,1.527,-.2+s*.331,1.58,.084,.75).rotation.x=s*.392
    for(let j=-6;j<=6;j++)b('#49616a',j*.119,1.57,-.2+s*.331,.024,.027,.745).rotation.x=s*.392
    lampion(s*.232,.58,.586)
    for(let j=0;j<5;j++)b(oak,s*.65,1.116,-.605+j*.201,.044,.51,.034)
   }
   for(let j=0;j<6;j++)b(oak,0,1.409+j*.04,-.2,1.304,.04,1.084-j*.176)
   b(dark,0,1.708,-.2,1.68,.086,.116)
   b(oak,-.147,.905,.425,.976,.058,.267)
   for(let j=0;j<9;j++)b(oak,-.584+j*.111,1.01,.55,.023,.226,.023)
   b(dark,-.145,1.12,.55,.98,.032,.042)
  }else if(v===1){
   b(wall,0,1.115,-.17,1.44,.634,1.17)
   b(oak,0,.81,-.17,1.52,.069,1.26)
   for(let s of [-1,1]){
    windowBay(s*.374,1.142,.436,.322,.386,s<0)
    for(let j of [-1,1])b(green,s*.374+j*.244,1.146,.481,.104,.453,.045)
    box(s*.374,.903,.552,.446)
    b(tile,0,1.653,-.17+s*.344,1.69,.095,.893).rotation.x=s*.62
    for(let j=0;j<6;j++)b(tile,0,1.913-j*.084,-.17+s*(.03+j*.116),1.689,.034,.072).rotation.x=s*.62

   }
   for(let j=0;j<10;j++)b(wall,0,1.438+j*.041,-.17,1.439,.043,1.14-j*.116)
   for(let side of [-1,1]){

    glazing(p,side*.724,1.163,-.183,.32,.382,side*Math.PI/2,true)
    b(oak,side*.73,1.163,-.183,.022,.36,.019)
    b(oak,side*.73,1.163,-.183,.023,.022,.323)
    b(oak,side*.737,1.44,-.17,.045,.052,1.14)
   }
   b(tile,0,1.929,-.17,1.748,.09,.112)
   b('#a54630',.493,1.854,-.386,.209,.65,.191)
   b(wall,.493,2.174,-.386,.254,.068,.233)
   for(let j=-3;j<=3;j++)b(j%2?green:wall,j*.089,.715,.564,.09,.045,.33).rotation.x=.3
   lampion(-.217,.536,.549)
  }else{
   b(dark,0,.787,-.13,1.655,.107,1.384)
   b(oak,-.196,1.124,-.212,1.044,.61,1.073)
   windowBay(-.193,1.12,.34,.855,.422,true)
   b(wall,-.175,1.469,-.169,1.199,.118,1.282)
   b(dark,-.175,1.543,-.169,1.12,.04,1.184)
   if((i+c.r)%4===0){
    b('#668649',-.175,1.578,-.169,1.05,.042,1.112)
    for(let j=0;j<3;j++)box(-.409,1.64,-.52+j*.32,.443)
    for(let j=0;j<5;j++)b(oak,.092,1.614,-.54+j*.206,.341,.042,.187)
   }else if((i+c.r)%4===1){
    b(wall,-.162,1.635,-.24,.798,.169,.682)
    for(let j=0;j<3;j++)b('#508297',-.396+j*.232,1.729,-.24,.212,.033,.557)
   }else for(let j=0;j<3;j++)b('#335475',-.503+j*.333,1.619,-.307,.31,.048,.696).rotation.x=.134
   for(let j=0;j<7;j++)b(oak,.384+j*.056,.529,.519,.033,.709,.052)
   b(wall,.572,.849,-.09,.633,.106,1.345)
   for(let j=0;j<5;j++)b(dark,.833,1.052,-.706+j*.303,.025,.333,.025)
   b(dark,.833,1.221,-.104,.036,.033,1.253)

   glazing(p,.33,1.16,-.25,.554,.435,Math.PI/2)
   b(wall,.339,1.16,-.25,.029,.473,.027)
   b(oak,.599,1.018,-.238,.027,.249,.027,cyl)
   b(oak,.599,1.146,-.238,.159,.031,.159,cyl)
   b(lamp,.599,1.207,-.238,.036,.079,.036,cyl)
   for(let z of [-.507,.034]){
    b(green,.604,.989,z,.241,.095,.157)
    b(green,.604,1.085,z+(z<0?-.073:.073),.241,.177,.036)
   }
   box(.602,.956,.486,.462)
   b(lamp,0,.725,.518,1.361,.027,.029)
  }
  // A path down the centre remains clear in all four garden layouts.
  frontGarden(p,[2,4,6,5][yard])
  b('#517747',0,.142,-.892,1.84,.192,.123)
  for(let s of [-1,1]){
   glazing(p,s*.369,.471,-.759,.427,.329,pi,s===1)
   if(!low&&v===1)glazing(p,s*.38,1.143,-.759,.376,.343,pi,s<0)
   if(!low&&v===0)glazing(p,s*.31,1.134,-.737,.423,.32,pi,s>0)
  }
  if(!low&&v===2)glazing(p,-.19,1.12,-.752,.78,.33,pi,true)
  if(l>=2||yard===2){
   b(oak,0,.66,.565,.572,.042,.276)
   for(let s of [-1,1])b(oak,s*.251,.389,.669,.033,.522,.035)
  }
  if(l>=3){
   for(let side of [-1,1]){
    b('#547844',side*.897,.187,-.262,.147,.265,.973)
    b(oak,side*.232,.19,.913,.049,.26,.052)
   }
   if(v===2){
    b(dark,.552,1.337,-.368,.035,.862,.036,cyl)
    b(tone%2?green:oak,.552,1.774,-.368,.307,.137,.307,cone)
   }
  }
  if(l===4){
   b(oak,0,.774,.68,.666,.044,.352)
   for(let j=-3;j<=3;j++)b(tile,j*.101,.825,.683,.056,.064,.396)
   for(let s of [-1,1])b(lamp,s*.241,.732,.776,.042,.031,.047)
  }
  if(l>=3&&v===1){
   b(wall,0,.847,.587,1.37,.064,.345)
   for(let j=-5;j<=5;j++)b(dark,j*.13,.959,.745,.018,.215,.022)
   b(green,0,1.073,.743,1.35,.033,.044)
  }
  if(l===4&&v===0){
   b(oak,.198,1.691,.061,.58,.371,.474)
   glazing(p,.198,1.724,.303,.476,.201,0,true)
   for(let j=-1;j<=1;j++)b(oak,.198+j*.129,1.714,.315,.022,.236,.018)
   b(tile,.198,1.892,.065,.726,.072,.632)
   b(tile,.198,1.966,.065,.517,.079,.456)
  }
  if(l===4&&v===1){
   b(wall,.315,1.66,.255,.338,.301,.272)
   glazing(p,.315,1.674,.396,.241,.19,0,true)
   b(tile,.315,1.825,.228,.427,.063,.489).rotation.x=.236
  }
  if(l===4&&v===2){
   for(let s of [-1,1])b(oak,.802,1.363,-.115+s*.538,.034,.903,.034)
   for(let j=0;j<7;j++)b(oak,.561,1.844,-.658+j*.18,.63,.065,.086)
   b(oak,.805,1.803,-.118,.042,.047,1.22)
   b(wall,.314,1.565,-.118,.065,.49,1.143)
  }
  if(l>=3&&v!==2){
   for(let j=0;j<2;j++)b('#344d66',-.32+j*.37,v===1?1.741:1.644,v===1?-.542:.09,.337,.038,.494).rotation.x=v===1?-.62:.392
  }
  if(l===4)for(let s of [-1,1])lampion(s*.84,.28,.90)
  if(yard===3){
   b('#9c5e39',.58,.12,.767,.244,.18,.229)
   bush(.58,.27,.767,.151,'#377558')
   bush(.58,.424,.767,.113,'#689447')
  }
  if(yard===2){
   for(let j=0;j<4;j++)b('#68863c',.47+.119*j,.13,.736,.088,.162,.107,sphere)
  }
  const side=yard===1?1:-1
  const crown=compact?9:17,tall=.84+.29*((seed>>9)%7)/6
  const colors=c.snow?['#adc9c7','#eaf1f5','#619080']:dry?['#8f9f42','#b6bf55','#708742']:[
   ['#df7191','#ffb0bc','#bf496e'],['#578537','#a7bc45','#739237'],['#296450','#74a456','#468447'],['#da793b','#ffb650','#ae5029']
  ][yard===3?3:yard===0?v:1]
  if(coast)Verandas.gardenPalm(p,side*.806,.743,tall+.117,seed*.013)
  else{
  b('#694832',side*.786,.417*tall,.685,.025,.751*tall,.025,cyl).userData.supportKind='tree'
  if(!compact)for(let j=0;j<5;j++){
   const a=j*2.4
   const limb=b('#714936',side*.786+.075*Math.sin(a),.601*tall+.012*j,.685+.075*Math.cos(a),.016,.338*tall,.016,cyl)
   limb.quaternion.setFromUnitVectors(up,V(.151*Math.sin(a),.295*tall,.151*Math.cos(a)).normalize())
  }
  for(let j=0;j<crown;j++){
   const t=j*2.4,r=.166*Math.sqrt(j/crown)
   bush(side*.762+r*Math.sin(t),(.961-r*1.31+.075*Math.sin(j*7))*tall,.694+r*Math.cos(t),compact?.148:.127,colors[j%3])
  }
   }
  if(!low&&v===0){
   for(const sign of [-1,1])glazing(p,sign*.646,1.116,-.19,.755,.338,sign*pi/2,sign===1)
  }
  if(!low&&v===1&&(tone%2||l===4)){
   b(wall,-.32,1.654,.254,.38,.319,.286)
   glazing(p,-.32,1.674,.403,.257,.196,0,true)
   b(tile,-.32,1.825,.228,.486,.063,.489).rotation.x=.236
  }
  return form===4?1.155+.052*(tone%3)+(tone%2?.175:0):low?[1.19,1.416,1.16][v]:l===4?[2.01,2.208,1.88][v]:[1.76,2.208,1.76][v]
}
// Continuous 3D value field, sampled in planet coordinates.
const blend=(a,b,t)=>a+(b-a)*t
function crest(x,y,z){
let warp=granite(x*.039,y*.039,z*.039)*10
x+=warp;y-=warp*.65;z+=warp*.48
let a=1-Math.abs(2*granite(x*.054,y*.054,z*.054)-1),b=1-Math.abs(2*granite(x*.115,y*.115,z*.115)-1),c=granite(x*.23,y*.23,z*.23)
return .06+.94*(.48*a*a+.29*a*b+.16*c+.07*granite(x*.51,y*.51,z*.51))}
// Corner samples and border pass widths are shared by the adjoining territories.
function summit(p){
if(p.strength==null){
let m=Math.max(...p.cells.map(v=>v.massif))
p.strength=p.cells.some(c=>c.r<0)?0:Math.min(1,.07+1.25*m)*Math.min(1,...p.cells.map(c=>(1-E.extent(c.id))*4.8))}
return p.strength}
function biomeColors(cell){
if(cell._biomeCols)return cell._biomeCols
let {trop,arid,boreal,cold}=climateOf(cell)
let light=new T.Color('#aacd77'),dark=new T.Color('#498f61')
light.lerp(new T.Color('#7ec278'),trop*.85);dark.lerp(new T.Color('#38835f'),trop*.85)
light.lerp(new T.Color('#dcc77b'),arid*.82);dark.lerp(new T.Color('#a39154'),arid*.82)
light.lerp(new T.Color('#7ca388'),boreal*.82);dark.lerp(new T.Color('#416f5f'),boreal*.82)
light.lerp(new T.Color('#e4eff5'),cold*.92);dark.lerp(new T.Color('#c6d9e5'),cold*.92)
cell._cold=cold;cell._arid=arid
return cell._biomeCols=[light,dark]}
function cornerBiome(p){
if(p._biomeCols)return p._biomeCols
let l=new T.Color(0,0,0),d=new T.Color(0,0,0),n=0
for(let u of p.cells)if(u.r>=0){let [ul,ud]=biomeColors(u);l.r+=ul.r;l.g+=ul.g;l.b+=ul.b;d.r+=ud.r;d.g+=ud.g;d.b+=ud.b;n++}
if(n){l.multiplyScalar(1/n);d.multiplyScalar(1/n)}
return p._biomeCols=[l,d]}
function blendedMeadow(c,poly,v){
let X=c.v.x*R+c.east.x*v.x+c.south.x*v.z,Y=c.v.y*R+c.east.y*v.x+c.south.y*v.z,Z=c.v.z*R+c.east.z*v.x+c.south.z*v.z
let u=R/Math.hypot(X,Y,Z);X*=u;Y*=u;Z*=u
let f=Math.max(.12,Math.min(.88,.5+.52*(granite(X*.075,Y*.075,Z*.075)-.5)+.28*(granite(X*.21,Y*.21,Z*.21)-.5)))
let [ownL,ownD]=biomeColors(c)
if(v.x*v.x+v.z*v.z<1e-8)return ownL.clone().lerp(ownD,f)
let bestJ=0,bestScore=-Infinity,bw1=0,bw2=0,nP=poly.length
for(let j=0;j<nP;j++){
let a=poly[j],b=poly[(j+1)%nP],det=a.x*b.z-a.z*b.x
if(Math.abs(det)<1e-8)continue
let w1=(v.x*b.z-v.z*b.x)/det,w2=(a.x*v.z-a.z*v.x)/det,sc=Math.min(w1,w2)
if(sc>bestScore){bestScore=sc;bestJ=j;bw1=w1;bw2=w2}}
let w0=Math.max(0,1-(bw1+bw2)),eW=1-smooth(0,.62,w0),s=bw1+bw2
let cL=ownL.clone(),cD=ownD.clone()
if(eW>1e-4&&s>1e-6){
let k1=Math.max(0,bw1/s),k2=Math.max(0,bw2/s),sum=k1+k2||1;k1/=sum;k2/=sum
let [jL,jD]=cornerBiome(c.pts[bestJ]),[kL,kD]=cornerBiome(c.pts[(bestJ+1)%nP])
let bL=new T.Color(jL.r*k1+kL.r*k2,jL.g*k1+kL.g*k2,jL.b*k1+kL.b*k2)
let bD=new T.Color(jD.r*k1+kD.r*k2,jD.g*k1+kD.g*k2,jD.b*k1+kD.b*k2)
cL.lerp(bL,eW);cD.lerp(bD,eW)}
return cL.lerp(cD,f)}
function shoreIndex(c){return c.near.findIndex(n=>n.r<0)}
function lakeIndex(c){return c.hasLake?Math.floor(c.i/4)%c.near.length:-1}
// Fit a seeded lake in the rural fan. Use one metric in terrain, vegetation and road passes.
function fitLake(d,town){
 const first=lakeIndex(d.c)
 if(first<0)return null
 const seed=d.c.i,phase=stoneHash(seed,45,11)*tau,lobes=3+Math.floor(stoneHash(seed,8,2)*4)
 const aspect=.39+.53*stoneHash(seed,13,9)
 const occupied=[]
 for(const [i,p] of d.ps.entries())if(town.lots[i]?.[0]||town.fields?.[i]||town.sites?.[i]||town.zones?.[i]){
  occupied.push([p.v,Math.max(d.step*.8,...p.cell.map(q=>q.distanceTo(p.v)))+.32])
 }
 let best=null,score=0
 for(let n=0;n<d.poly.length;n++){
  const j=(first+n)%d.poly.length,k=(j+1)%d.poly.length
  const corners=[d.city[j],d.city[k],d.poly[k],d.poly[j]]
  const axis=d.poly[k].clone().sub(d.poly[j]).normalize()
  for(const u of [.5,.31,.69])for(const v of [.52,.68,.39]){
   const center=shorePoint(d,j,u,v)
   let r=Infinity
   for(let h=0;h<4;h++){
    const a=corners[h],b=corners[(h+1)%4],normal=V(b.z-a.z,0,a.x-b.x).normalize()
    const cos=axis.dot(normal)
    r=Math.min(r,(Math.abs(center.clone().sub(a).dot(normal))-.22)/Math.hypot(cos,aspect*Math.sqrt(Math.max(0,1-cos*cos))))
   }
   for(const [p,margin] of occupied){
    const dx=p.x-center.x,dz=p.z-center.z,L=Math.hypot(dx,dz)
    if(L>r+margin)continue
    const cos=(axis.x*dx+axis.z*dz)/(L||1)
    r=Math.min(r,(L-margin)/Math.hypot(cos,aspect*Math.sqrt(Math.max(0,1-cos*cos))))
   }
   const rank=r*(n===0?1.32:1)
   if(r<.85||rank<=score)continue
   score=rank
   const rx=r*(.61+.102*stoneHash(seed,6,9)),rz=rx*aspect
   best={center,axis,rx,rz,phase,lobes,j}
  }
 }
 if(!best)return null
 const {center,axis,rx,rz}=best
 best.distance=(x,z)=>{
  x-=center.x;z-=center.z
  const u=(x*axis.x+z*axis.z)/rx,v=(z*axis.x-x*axis.z)/rz
  const a=Math.atan2(v,u)
  return Math.hypot(u,v)*(1+(.043+.071*Math.abs(Math.sin(phase)))*Math.sin(lobes*a+phase)+.081*Math.cos(2*a-phase)+.032*Math.sin(7*a+phase))
 }
 return best
}
function channelRadius(river,i){
 const {width,source,mouth}=river,t=i/48
 let w=width*(.82+.18*t+.055*Math.sin(i*.62))
 if(!source)w=blend(1.53,w,smooth(0,7,i))
 if(!mouth)w=blend(w,1.53,smooth(41,48,i))
 if(source)w*=blend(.62+.74*Math.exp(-(i*i)/23),1,smooth(9,36,i))
 if(mouth)w*=1+1.1*smooth(.84,1.26,t)
 return w
}
function waterGap(d,x,z,reach=0){
 const l=d.lake
 let gap=l?(l.distance(x,z)-1.12)*l.rz*.72:Infinity
 if(d.waterSegments)for(const e of d.waterSegments){
  if(x<e.x0-reach||x>e.x1+reach||z<e.z0-reach||z>e.z1+reach)continue
  const dx=x-e.a.x,dz=z-e.a.z,t=Math.min(1,Math.max(0,(dx*e.dx+dz*e.dz)*e.inv))
  gap=Math.min(gap,Math.hypot(dx-t*e.dx,dz-t*e.dz)-blend(e.r0,e.r1,t))
 }
 return gap
}
function shoreClear(d,x,z,r=0){return waterGap(d,x,z)>r+.085}
// A shared gate can lower the deck even in the middle of a river.
// At these ends waterGap alone cannot predict the ramp curvature.
function atRamp(d,x,z,pad){
 for(const g of d.rampGates||[]){
  const dist=(x-g.x)**2+(z-g.z)**2
  if(dist<(g.end+pad)**2&&dist>Math.max(0,g.radius-pad)**2)return true
 }
 return false
}
function deckLift(d,x,z){
 if(!d.lake&&!d.channel)return 0
 const gap=waterGap(d,x,z)
 if(gap>=2.52&&!d.rampGates?.length)return 0
 // Match the height at a shared boundary even when only one side
 // contains a lake. A river crossing the same edge carries the deck.
 let lift=1-smooth(.62,2.52,gap)
 for(const gate of d.rampGates||[]){
  const dist2=(x-gate.x)**2+(z-gate.z)**2
  if(dist2>=gate.end**2)continue
  const t=smooth(gate.radius,gate.end,Math.sqrt(dist2))
  lift=gate.raised?1-(1-lift)*t:lift*t
 }
 return .32*lift
}
function* countryRing(tile,band,P,C,meadow,streets,syncNeighbors=true,allowPass=true){
tile._meadow=meadow
streets=streets||tile._streets||{}
tile._streets=streets
let town=tile.rehearsal||townOf(tile.c.id),{c,poly,city}=tile,nP=poly.length
let half=Math.max(64,Math.ceil(Math.max(...poly.map(p=>p.length()))*.5)+3),stride=2*half
let clearGrid=new Float32Array(stride*stride).fill(1)
function clearAt(v,inR,outR,grid=clearGrid){
let cx=v.x*.5+half,cz=v.z*.5+half,r=Math.ceil(outR*.5),inR2=inR*inR,outR2=outR*outR
let x0=Math.max(0,Math.floor(cx-r)),x1=Math.min(stride-1,Math.ceil(cx+r))
let z0=Math.max(0,Math.floor(cz-r)),z1=Math.min(stride-1,Math.ceil(cz+r))
for(let iz=z0;iz<=z1;iz++){let dz=(iz-cz)*2,dz2=dz*dz,row=iz*stride
for(let ix=x0;ix<=x1;ix++){let dx=(ix-cx)*2,d2=dx*dx+dz2;if(d2>=outR2)continue
let s=d2<=inR2?0:smooth(inR,outR,Math.sqrt(d2)),val=s*s;if(val<grid[row+ix])grid[row+ix]=val}}}
let edgeLim=poly.map((p,j)=>{let b=poly[(j+1)%nP],dx=b.x-p.x,dz=b.z-p.z,len=Math.hypot(dx,dz)||1;return [dz/len,-dx/len,(dz*p.x-dx*p.z)/len]})
function distToPolyBorder(vx,vz){
let md=Infinity;for(let [nx,nz,d] of edgeLim){let dist=d-(nx*vx+nz*vz);if(dist<md)md=dist}return Math.max(0,md)}
let polyMaxR=Math.max(...poly.map(p=>p.length())),axis=c.v,east=c.east,south=c.south
let editor=tool?.id===c.id,ownBorderClears=[]
function pushBorderClear(wx,wy,wz,inR,outR){
for(let s of ownBorderClears){
if((wx-s[0])**2+(wy-s[1])**2+(wz-s[2])**2<2.56&&s[3]>=inR-.05&&s[4]>=outR-.05)return}
ownBorderClears.push([wx,wy,wz,inR,outR])}
function addClear(v,inR,outR){
clearAt(v,inR,outR)
if(distToPolyBorder(v.x,v.z)<outR+2){
let X=axis.x*R+east.x*v.x+south.x*v.z,Y=axis.y*R+east.y*v.x+south.y*v.z,Z=axis.z*R+east.z*v.x+south.z*v.z
let u=R/Math.hypot(X,Y,Z);pushBorderClear(X*u,Y*u,Z*u,inR,outR)}}
if(editor){
clearGrid.fill(0)
ownBorderClears=[[c.origin.x,c.origin.y,c.origin.z,polyMaxR+1,polyMaxR+14]]
}else{
let clearInner=tile.step*.85,clearOuter=tile.step*1.9+14
tile.lots.forEach((p,i)=>{if(town.lots[i][0]||town.zones[i]||town.sites?.[i])addClear(p.v,clearInner,clearOuter)})
let seenNodes=new Set(),ruralSet=tile._ruralHwEdges
for(let [a,b,main] of tile.edges)if(!main&&streets[E.link(a.num,b.num)]&&!(ruralSet?.has(E.link(a.num,b.num)))){
if(!seenNodes.has(a)){seenNodes.add(a);addClear(a,2.4,12)}
if(!seenNodes.has(b)){seenNodes.add(b);addClear(b,2.4,12)}
addClear(mix(a,b,.5),2.4,12)}
let shoulder=Math.max(4.8,polyMaxR*.075+tile.step*.15)
for(let path of (tile.smoothHighways||tile.highways||[])){
for(let hi=0;hi<path.length;hi++){
addClear(path[hi],shoulder,shoulder+10)
if(hi>0){let d=path[hi-1].distanceTo(path[hi]),segs=Math.ceil(d/3.5);for(let s=1;s<segs;s++)addClear(mix(path[hi-1],path[hi],s/segs),shoulder,shoulder+10)}}}}
if(tile.channel)for(let v of tile.channel)addClear(v,9,13)
// A border sync only reconciles the outer slopes. Neighbours must not
// choose a different road, remove an accepted tunnel or add a new one.
const decided=tile._roadPass!==undefined
let crossing=decided?tile._roadPass:editor||tile.channel||!allowPass?null:ridgeCrossing(tile)
const localMask=crossing&&!decided?clearGrid.slice():null
// Determine geological continuity before an adjacent railway cut. Apply
// its actual clearing again to the finished slope, including the raised
// flanks. Survey the resulting mesh for real crown clearance below.
const works=crossing&&tile.grading?.length?new Float32Array(stride*stride).fill(1):null
if(tile.grading)for(const [v,w,r] of tile.grading){
 addClear(v,w,r)
 if(works)clearAt(v,w,r,works)
}
c._borderClears=ownBorderClears
c._clearSig=(editor?'E':'N')+':'+ownBorderClears.length+':'+ownBorderClears.reduce((acc,s)=>acc+Math.round(s[0]+s[1]+s[2]+s[4]*10),0)
let allEdgeSpheres=[...ownBorderClears]
tile._seenSigs=c.near.map(n=>n.r>=0?(n._clearSig||''):'')
for(let n of c.near){
if(n.r<0||!n._borderClears)continue
for(let sp of n._borderClears){
allEdgeSpheres.push(sp)
let lx=sp[0]*east.x+sp[1]*east.y+sp[2]*east.z,lz=sp[0]*south.x+sp[1]*south.y+sp[2]*south.z
clearAt({x:lx,z:lz},sp[3],sp[4])}}
function sampleClear(x,z,grid=clearGrid){
if(editor)return 0
let gx=Math.max(0,Math.min(stride-1.001,x*.5+half)),gz=Math.max(0,Math.min(stride-1.001,z*.5+half))
let ix=gx|0,iz=gz|0,fx=gx-ix,fz=gz-iz,row=iz*stride+ix
let a=blend(grid[row],grid[row+1],fx),b=blend(grid[row+stride],grid[row+stride+1],fx)
return blend(a,b,fz)}
function sampleClearExact(X,Y,Z){
let g=1
for(let i=0;i<allEdgeSpheres.length;i++){
let sp=allEdgeSpheres[i],d=Math.hypot(X-sp[0],Y-sp[1],Z-sp[2])
if(d>=sp[4])continue
if(d<=sp[3])return 0
let v=smooth(sp[3],sp[4],d);if(v<g)g=v}
return g}


let obstacle=crossing&&ridgeObstacles(tile,town,crossing),original=localMask?[]:null,localHeights=localMask?[]:null
let extent=E.extent(c.id),strength=c.pts.map(summit),alpine=Math.max(...strength,c.massif)>.44
let seed=(c.i+43)*311,random=()=>((seed=seed*16807%2147483647)/2147483647)
let coldF=c._cold||0,aridF=c._arid||0
let [ownL,ownD]=biomeColors(c)
const lake=tile.lake,shores=tile._shores
let basinData=[],county=[],state=[],pos=[],rgb=[],idx=[],effHs=[],pines=[],rocks=[],cols=24
let rows=Math.min(18,Math.max(6,Math.ceil(poly[0].length()*(1-extent)*(alpine?.78:.52))))
for(let j=0;j<nP;j++){
let k=(j+1)%nP,a=poly[j],b=poly[k],u=city[j],v=city[k]
let coast=c.near[j].r<0,[jL,jD]=cornerBiome(c.pts[j]),[kL,kD]=cornerBiome(c.pts[k])
let waterKind=j===lake?.j?2:0
for(let l=0;l<=rows;l++){
if(l%4===0)yield
let r=l/rows,eW=1-smooth(0,.62,1-r)
for(let i=0;i<=cols;i++){
let t=i/cols,x=blend(blend(u.x,a.x,r),blend(v.x,b.x,r),t),z=blend(blend(u.z,a.z,r),blend(v.z,b.z,r),t)
let X,Y,Z
if(l===rows){
let pa=c.pts[j],pb=c.pts[k]
X=blend(pa.x,pb.x,t);Y=blend(pa.y,pb.y,t);Z=blend(pa.z,pb.z,t)
}else{X=axis.x*R+east.x*x+south.x*z;Y=axis.y*R+east.y*x+south.y*z;Z=axis.z*R+east.z*x+south.z*z}
let unit=R/Math.hypot(X,Y,Z)
X*=unit;Y*=unit;Z*=unit
let grain=granite(X*.122,Y*.122,Z*.122),broad=granite(X*.032,Y*.032,Z*.032),detail=granite(X*.47,Y*.47,Z*.47)
let gate=l===rows?sampleClearExact(X,Y,Z):sampleClear(x,z)
let initialGate=localMask?sampleClear(x,z,localMask):gate,keepRidge=0
const gap=shores.length?tile.beachGap(x,z):Infinity
const beach=1-smooth(1,7,gap+2.3*(grain-.5))
basinData.push(t,r,waterKind||WaterSkin.shoreGap(gap))
let bank=0
if(waterKind){
 let dist=lake.distance(x,z)
 bank=1-smooth(1.16,1.62,dist)
}
if(crossing&&l>0&&l<rows&&!tile.channel){
let {axis:dir,mid,half}=crossing,dx=x-mid.x,dz=z-mid.z
let along=Math.abs(dx*dir.x+dz*dir.z),across=Math.abs(dx*dir.z-dz*dir.x)
// Preserve the original ridge across the road, tapering only near the approaches.
let width=half+Math.min(10,across*.67)
if(along<width&&across<32){
let keep=(1-smooth(.55,1,along/width))*(1-smooth(21,32,across))
keepRidge=keep*obstacle(x,z)*smooth(0,3,rows-l)
gate=Math.max(gate,works?keepRidge*sampleClear(x,z,works):keepRidge)}}
let mass=blend(strength[j],strength[k],smooth(0,1,t))
let rise=blend(c.massif,mass,smooth(.05,.94,r)),foot=smooth(0,.66+grain*.28,r)
let height=(.45+rise*12.5)*crest(X,Y,Z)*foot*(.15+1.06*broad)*(.53+.89*granite(X*.014,Y*.014,Z*.014))
if(coast)height*=1-smooth(.68,1,r)
if(bank)height*=1-bank
if(localMask){
 original.push(height*initialGate)
 localHeights.push(height*Math.max(initialGate,keepRidge)*(1-Math.max(bank,beach)))
}
height*=gate
let shoreMask=beach
// At a lake outlet the ice or soil lip must sit below the asphalt
// even when the connecting town requires a level ramp.
let shoreH=bank>0&&tile.rampGates?.some(g=>(g.x-x)**2+(g.z-z)**2<(g.end+4.9)**2) ? .0004 : .009
let effH=blend(height-.045*(1-smooth(0,.22,height)),shoreH,Math.max(bank,shoreMask))
if(tile._extraCut?.has(effHs.length))effH=Math.min(effH,tile._extraCut.get(effHs.length))
effHs.push(effH)
let n=pos.length/3,y
if(l===rows){
let worldR=R+effH+.075,px=X/R*worldR,py=Y/R*worldR,pz=Z/R*worldR
x=px*east.x+py*east.y+pz*east.z
y=px*axis.x+py*axis.y+pz*axis.z-R
z=px*south.x+py*south.y+pz*south.z
// Overlap the coarse globe edge with the sand mesh, below the river.
if(coast){
 const delta=.24/Math.hypot(x,z)
 y-=(x*x+z*z)*delta/R
 x*=1+delta;z*=1+delta
}
}else{
let rad=blend(1,unit*(1+(effH+.075)/R),smooth(.1,.9,r))
y=effH+.075+R*(unit-1)*(1+(effH+.075)/R);x*=rad;z*=rad}
pos.push(x,y,z);if(l===rows&&!coast&&c.i<c.near[j].i&&i%2===1){let border=c.r===c.near[j].r?county:state;border.push(pos[n*3-3],pos[n*3-2]+.065,pos[n*3-1],x,y+.065,z)}
let pine=smooth(.29,.71,grain*.6+broad*.4)
let mF=Math.max(.12,Math.min(.88,.5+.52*(granite(X*.075,Y*.075,Z*.075)-.5)+.28*(granite(X*.21,Y*.21,Z*.21)-.5)))
let fCol=blend(mF,Math.max(.12,Math.min(.88,.5+.52*(grain-.5)+.28*(detail-.5))),smooth(.25,1.2,height))
let k1=1-t,k2=t
let cLr=blend(ownL.r,jL.r*k1+kL.r*k2,eW),cLg=blend(ownL.g,jL.g*k1+kL.g*k2,eW),cLb=blend(ownL.b,jL.b*k1+kL.b*k2,eW)
let cDr=blend(ownD.r,jD.r*k1+kD.r*k2,eW),cDg=blend(ownD.g,jD.g*k1+kD.g*k2,eW),cDb=blend(ownD.b,jD.b*k1+kD.b*k2,eW)
let mr=blend(cLr,cDr,fCol),mg=blend(cLg,cDg,fCol),mb=blend(cLb,cDb,fCol)
let dfMult=coldF>.5?.96:.76,fw=(1-coldF)*(1-aridF*.7)*(.28+.42*pine)
let dfr=blend(mr*dfMult,.1725,fw),dfg=blend(mg*dfMult,.3804,fw),dfb=blend(mb*dfMult,.3020,fw)
let fh=smooth(.75,2.35,height)*(.45+.55*smooth(.10,.65,r))
let gr=blend(mr,dfr,fh),gg=blend(mg,dfg,fh),gb=blend(mb,dfb,fh)
let line=5.45+.83*grain+1.1*detail-Math.abs(axis.y)*3.1-smooth(.70,.86,Math.abs(axis.y))*3.5
let stW=smooth(1.5,3.2,height+.85*detail)*(1-coldF*.45)
gr=blend(gr,.502,stW);gg=blend(gg,.522,stW);gb=blend(gb,.557,stW)
let chW=smooth(2.8,4.6,height)
gr=blend(gr,.702,chW);gg=blend(gg,.706,chW);gb=blend(gb,.714,chW)
let icW=smooth(line-.45,line+.35,height)
gr=blend(gr,.953,icW);gg=blend(gg,.984,icW);gb=blend(gb,1,icW)
if(coast){let csW=smooth(.83,.99,r)*(1-coldF*.7);gr=blend(gr,.902,csW);gg=blend(gg,.831,csW);gb=blend(gb,.600,csW)}
let gMul=blend(1,.94+.12*detail+.06*(broad-.5),smooth(.65,2.0,height)),mbW=1-smooth(.55,1.85,height)
rgb.push(blend(gr*gMul,mr,mbW),blend(gg*gMul,mg,mbW),blend(gb*gMul,mb,mbW))
if(l&&i){
let m=n-cols-1
if((l+i)%2)idx.push(m-1,m,n,m-1,n,n-1)
else idx.push(m-1,m,n-1,n-1,m,n)
if(i<cols&&l<rows){
// Keep each tree's jitter and species independent of removals at another border.
seed=1+((Math.imul(c.i+43,73856093)^Math.imul(n+1,19349663))>>>0)%2147483645
let grove=smooth(.34,.68,granite(X*.055+7,Y*.055-3,Z*.055+11)*.62+granite(X*.16,Y*.16,Z*.16)*.38)
let edgeFade=smooth(.11,.41,gate)
let prob=(.43+.94*grove)*edgeFade*(1-smooth(1.55,2.85,height))*(1-aridF*.65)
if(!bank&&!shoreMask&&gate>.12&&height<2.75&&random()<prob&&pines.length<(handheld?950:1450)){
let fu=.08+random()*.84,fv=.08+random()*.84,i00=(m-1)*3,i01=m*3,i10=(n-1)*3,i11=n*3
let tx=forestPoint(pos,i00,i01,i10,i11,fu,fv,(l+i)%2,0)
let ty=forestPoint(pos,i00,i01,i10,i11,fu,fv,(l+i)%2,1)
let tz=forestPoint(pos,i00,i01,i10,i11,fu,fv,(l+i)%2,2)
let species=coldF>.55||height>line-1.5?6+Math.floor(random()*2):aridF>.45?8:height<1.35&&random()<.52?3+Math.floor(random()*3):Math.floor(random()*3)
pines.push([tx,ty,tz,.56+random()*.78,species])
}else if(!bank&&!shoreMask&&gate>.35&&height>1.55&&height<line+.35&&random()<.042){
let fu=.12+random()*.76,fv=.12+random()*.76,i00=(m-1)*3,i01=m*3,i10=(n-1)*3,i11=n*3
let rx=forestPoint(pos,i00,i01,i10,i11,fu,fv,(l+i)%2,0)
let ry=forestPoint(pos,i00,i01,i10,i11,fu,fv,(l+i)%2,1)
let rz=forestPoint(pos,i00,i01,i10,i11,fu,fv,(l+i)%2,2)
rocks.push([rx,ry,rz,.14+.42*random()])}}}}}}
if(localMask&&!continuousRidge(crossing,tile.step,pos,idx,localHeights,original)){
yield* countryRing(tile,band,P,C,meadow,streets,syncNeighbors,false);return}
let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.userData.edgeSamples=cols;geom.setAttribute("basinUV",new T.Float32BufferAttribute(basinData,3));geom.setIndex(idx);geom.computeVertexNormals()
let normals=geom.attributes.normal.array,ptsPerFace=(rows+1)*(cols+1)
for(let j=0;j<nP;j++){
let pj=(j+nP-1)%nP
for(let l=0;l<=rows;l++){
let ia=(j*ptsPerFace+l*(cols+1))*3,ib=(pj*ptsPerFace+l*(cols+1)+cols)*3
let nx=normals[ia]+normals[ib],ny=normals[ia+1]+normals[ib+1],nz=normals[ia+2]+normals[ib+2],ln=Math.hypot(nx,ny,nz)||1
normals[ia]=normals[ib]=nx/ln;normals[ia+1]=normals[ib+1]=ny/ln;normals[ia+2]=normals[ib+2]=nz/ln}}
function borderH(px,py,pz,massVal){
let len=Math.hypot(px,py,pz)||1,u=R/len;px*=u;py*=u;pz*=u
let broad=granite(px*.032,py*.032,pz*.032),g=sampleClearExact(px,py,pz)
let h=(.45+massVal*12.5)*crest(px,py,pz)*g*(.15+1.06*broad)*(.53+.89*granite(px*.014,py*.014,pz*.014))
return h-.045*(1-smooth(0,.22,h))}
let eps=.7
for(let j=0;j<nP;j++){
if(c.near[j].r<0)continue
let pa=c.pts[j],pb=c.pts[(j+1)%nP]
for(let i=0;i<=cols;i++){
let t=i/cols,massVal=blend(strength[j],strength[(j+1)%nP],smooth(0,1,t))
let px=blend(pa.x,pb.x,t),py=blend(pa.y,pb.y,t),pz=blend(pa.z,pb.z,t)
let u=R/(Math.hypot(px,py,pz)||1);px*=u;py*=u;pz*=u
let dhe=(borderH(px+east.x*eps,py+east.y*eps,pz+east.z*eps,massVal)-borderH(px-east.x*eps,py-east.y*eps,pz-east.z*eps,massVal))/(2*eps)
let dhs=(borderH(px+south.x*eps,py+south.y*eps,pz+south.z*eps,massVal)-borderH(px-south.x*eps,py-south.y*eps,pz-south.z*eps,massVal))/(2*eps)
let nx=-dhe,ny=1,nz=-dhs,ln=Math.hypot(nx,ny,nz)||1,vi=(j*ptsPerFace+rows*(cols+1)+i)*3
normals[vi]=nx/ln;normals[vi+1]=ny/ln;normals[vi+2]=nz/ln}}
for(let i=0;i<normals.length;i+=3){
let h=Math.max(0,effHs[i/3]),upW=1-smooth(.08,.70,h)
if(upW>1e-4){let nx=blend(normals[i],0,upW),ny=blend(normals[i+1],1,upW),nz=blend(normals[i+2],0,upW),ln=Math.hypot(nx,ny,nz)||1;normals[i]=nx/ln;normals[i+1]=ny/ln;normals[i+2]=nz/ln}}
geom.attributes.normal.needsUpdate=true
for(let i=0;i<rgb.length;i+=3){
let y=Math.abs(normals[i+1]),hMask=smooth(.65,1.8,Math.max(0,effHs[i/3])),cliff=smooth(.22,.72,1-y)*hMask,ao=1-(1-y)*.06*hMask
rgb[i]=blend(rgb[i],.28,cliff*.35)*ao
rgb[i+1]=blend(rgb[i+1],.30,cliff*.35)*ao
rgb[i+2]=blend(rgb[i+2],.34,cliff*.35)*ao}
geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
// Validate against the actual triangles before replacing the live mesh.
// Rejected candidates never get one visible frame or a stale collider.
if(!decided){
 let result=crossing&&MountainRoad.survey(tile,crossing,geom)
 if(result){
  const extra=MountainRoad.approaches(tile,result,geom)
  if(extra.size){
   if(!tile._extraCut){
    tile._extraCut=extra;geom.dispose()
    yield* countryRing(tile,band,P,C,meadow,streets,syncNeighbors,true)
    return
   }
   result=null
  }
 }
 tile._roadPass=result
 if(crossing&&!tile._roadPass){geom.dispose();yield* countryRing(tile,band,P,C,meadow,streets,syncNeighbors,false);return}
}
if(tile.range){dispose(tile.range);tile.range=null}
if(tile.fringe){tile.fringe.forEach(o=>dispose(o));tile.fringe=null}
tile.fringe=[lines(tile.root,county,0xfff8d5,.38),lines(tile.root,state,0xffc537,.87)];
let range=tile.range=new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:true}));range.material.forceSinglePass=true;range.receiveShadow=true;rockDetail(range.material,lake,!!tile.c.snow,tile);StreetLamps.lit(range.material,true);tile.root.add(range);range.renderOrder=-5;MountainRoad.attach(tile)
// Publish the plants with their final terrain. A yielded job can span
// several frames while the old hillside is still visible and walkable.
tile.pines=pines;tile.rocks=rocks
if(syncNeighbors){
for(let [j,n] of c.near.entries()){
if(n.r<0)continue
let nt=cache.get(n.id);if(!nt||!nt._meadow)continue
let ni=n.near.indexOf(c)
if(nt._seenSigs?.[ni]!==c._clearSig){
nt._needsSync=true
if(nt.root?.visible&&!jobsQueue.some(([jc,jk])=>jc===n&&jk===2))jobsQueue.push([n,2])}}}}
const woodMat=new T.MeshStandardMaterial({color:0xffffff,flatShading:true})
// Clearance uses final pavement and fillets, not the original cadastral edges.
function plotScale(k){return .24}
// Model plans declare doors and props relative to a local yard datum.
// Set that datum on the terrain, also for animations and approach paths.
// Sculpted parks have their own walkable, curved surface.
// Sample one of the two actual triangles instead of the bilinear patch
// spanning their corners. The diagonal alternates on successive rows.
function forestPoint(q,a,b,c,d,u,v,diagonal,k){
 if(diagonal)return u>v?q[a+k]*(1-u)+q[b+k]*(u-v)+q[d+k]*v:q[a+k]*(1-v)+q[c+k]*(v-u)+q[d+k]*u
 return u+v<1?q[a+k]*(1-u-v)+q[b+k]*u+q[c+k]*v:q[d+k]*(u+v-1)+q[b+k]*(1-v)+q[c+k]*(1-u)
}
function siteLevel(k,rise){
 if(!k)return -.001
 if(isPark(k))return .009-.066*rise
 const yard=k===1||k===2||k===5?.05:k===9?.064:k===11?.057:
   k===4||k===7||k===8||k===13||k===14||k===16?.049:.061
 return .001-yard*rise
}
function siteRise(k,size){
 return StreetUnits.levels(k,size,storeyScale(k))
}
function storeyScale(k){
 switch(k){
  case 1:return .918
  case 4:return 1.034
  case 7:return 1.155
  case 8:case 13:return 1.162
  case 9:return .97
  case 11:return 1.105
  case 27:return .944
  case 29:return 1.20
  default:return 13/12
 }
}
function projectFront(pt,a,b,grid){
 const axis=b.clone().sub(a)
 const t=pt.clone().sub(a).dot(axis)/(axis.lengthSq()||1)
 const q=mix(a,b,t)
 const angle=Math.atan2(q.x-pt.x,q.z-pt.z),delta=angle-grid
 const snap=grid+Math.round(delta/(pi/2))*pi/2
 if(Math.abs(snap-angle)<.135)return pt.clone().addScaledVector(V(Math.sin(snap),0,Math.cos(snap)),q.distanceTo(pt))
 return q
}
// Separate retail access from the footpath to the shop entrance.
function retailBay(d,p){
 if(!p.facePoint||!p.frontA||!p.frontB)return
 const c=p._spot||p.v,f=p.facePoint.clone().sub(c).normalize(),r=V(f.z,0,-f.x)
 const a=p.frontA,b=p.frontB,edge=b.clone().sub(a),len=edge.length()
 const size=d.step*plotScale(11)*(p._spotSetback??p.setback??p.fit??1)
 for(const count of [4,3,2,1])for(const side of [1,-1]){
  const half=.15*count+.025
  const center=c.clone().addScaledVector(r,side*(size+half+.03)).addScaledVector(f,count>1?-.21:.045)
  const t=center.clone().sub(a).dot(edge)/(len*len||1)
  if(Math.min(t,1-t)*len<.58)continue
  const mouth=mix(a,b,t),axis=mouth.clone().sub(center),depth=axis.length()
  if(depth<1.04||axis.normalize().dot(f)<.991)continue
  const across=V(axis.z,0,-axis.x),slots=[]
  for(let i=0;i<count;i++){
   const x=side*.30*(i-(count-1)/2)
   const stall=center.clone().addScaledVector(across,x)
   let ok=true
   for(let s=-.27;s<=depth-.43;s+=.075){
    const q=stall.clone().addScaledVector(axis,s)
    if(s<.24&&!d.clearSpace(q.x,q.z,.15)){ok=false;break}
    for(const j of [-1,1]){
     const corner=q.clone().addScaledVector(across,j*.175)
     if(!insideLot(p,corner)||!shoreClear(d,corner.x,corner.z,.05)||Math.abs(corner.sub(c).dot(r))<size){ok=false;break}
    }
    if(!ok)break
   }
   if(!ok)break
   slots.push({stall,x,axis})
  }
  if(slots.length!==count)continue
  for(const {stall} of slots)d.addPavement(stall.clone().addScaledVector(axis,-.27),stall.clone().addScaledVector(axis,depth-.39),.18)
  const lv=d._streets?.[E.link(a.num,b.num)]||2
  const stop=Math.max(.235,depth-roadHalf(d.step,lv)-d.step*walkRatio-.035)
  return {center,mouth,axis,depth,side,half,slots,stop}
 }
}
function paintRetailBay(root,bay){
 const {center,axis,side,depth,slots,half}=bay,o=surface(center,StreetGrade.road-.013)
 const lot=group(root,o.x,o.y,o.z);lot.rotation.y=Math.atan2(axis.x,axis.z)
 const end=bay.stop??depth-.58
 shape(lot,'#68686a',0,0,(end-.27)/2,2*half,.026,end+.27)
 for(const edge of [-1,1])shape(lot,'#c4baa6',edge*(half-.012),.015,(end-.27)/2,.015,.017,end+.27)
 for(const slot of slots){
 const g=group(lot,slot.x,0,0)
 const b=(...args)=>shape(g,...args),white='#fff4d4',metal='#394450'
 for(const x of [-.145,.145])b(white,x,.015,.008,.011,.004,.451)
 b(white,0,.015,-.213,.295,.004,.012)
 b(metal,0,.031,-.181,.218,.036,.042)
 for(const x of [-.065,.065])b('#ffbd41',x,.05,-.181,.052,.005,.043)
 if(slot!==slots.at(-1))continue
 const x=side*.123
 for(let j=0;j<3;j++)b('#efce77',side*.157,.024,.046+j*.098,.012,.001,.051)
 for(let j=0;j<2;j++){
  const u=side*(-.101+j*.084)
  b('#a9754b',u,.066,-.234,.079,.089,.068)
  for(let k=-1;k<=1;k++)b(k?'#679342':'#9abb43',u+k*.02,.113,-.23,.026,k?.034:.05,.031,sphere)
  b('#ff8974',u,.164,-.23,.014,.014,.014,sphere)
 }
 b(metal,x,.188,-.238,.014,.375,.014)
 b(metal,x,.449,-.22,.144,.019,.067)
 b(lamp,x,.438,-.203,.121,.009,.028)
 b(white,x,.362,-.236,.141,.156,.016)
 b('#20599b',x,.362,-.226,.129,.144,.008)
 for(const [u,y,w,h] of [[-.026,0,.017,.096],[0,.04,.06,.016],[.024,.018,.017,.051],[0,-.005,.06,.015]])b(white,x+u,.362+y,-.22,w,h,.006)
 }
}
// When the council has filled a ring of blocks the only spare sites with
// front doors may be on undersized corners. Grow a few local streets from
// existing streets, along actual free parcel edges. Never invent a road in
// a player's plan or charge their budget for drawing one.
function councilFrontages(d,t,connected,missing){
 const vacant=new Map(),used=new Set()
 for(const p of d.ps)if(p.k)used.add(p.cell)
 for(const [i,p] of d.cadastralLots.entries()){
  if(used.has(p.cell)||t.lots[i]?.[0]||t.fields?.[i]||t.sites?.[i]||t.zones?.[i]||t.wards?.[i])continue
  const {cell,v}=p
  if(!shoreClear(d,v.x,v.z,d.step*.42))continue
  for(const [j,u] of cell.entries()){
   const k=E.link(u.num,cell[(j+1)%cell.length].num)
   if(!vacant.has(k))vacant.set(k,[])
   vacant.get(k).push(p)
  }
 }
 const active=new Map(),busy=new Set(),fresh=new Set()
 for(const node of connected)active.set(node,d._roadAdj.get(node).map(([v])=>v))
 // A short extension of an existing urban exit is also a frontage.
 // Branch before its rural bend or seam and include both through arms.
 for(const route of d.highways){
  let end=-1
  for(let j=0;j<route.length;j++)if(connected.has(route[j]))end=j
  for(let j=end+1;j<route.length;j++){
   const node=route[j]
   if(end<0||j>end+3||j+2>=route.length||!shoreClear(d,node.x,node.z,d.step*.53)){
    busy.add(node);continue
   }
   active.set(node,[route[j-1],route[j+1]])
  }
 }
 const options=[]
 for(const [a,b,main] of d.edges){
  if(main||busy.has(a)||busy.has(b))continue
  const key=E.link(a.num,b.num),free=vacant.get(key),length=a.distanceTo(b)/d.step
  if(!free||length<.41||length>1.8||d._streets[key])continue
  if([a,mix(a,b,.5),b].some(v=>!shoreClear(d,v.x,v.z,d.step*.48)))continue
  options.push({a,b,key,free,length})
 }
 const roads={...d._streets}
 const depth=new Map()
 let tail,added=0
 while(fresh.size<Math.ceil(missing*1.16)+1&&added<missing*2+4){
  let best=-Infinity,next
  for(const {a,b,key,free,length} of options){
   if(active.has(a)===active.has(b))continue
   const [from,to]=active.has(a)?[a,b]:[b,a],arms=active.get(from)
   if(arms.length>=4)continue
   const dir=to.clone().sub(from).normalize()
   const angles=arms.map(v=>v.clone().sub(from).normalize().dot(dir))
   if(Math.max(...angles)>.44)continue
   const gain=free.filter(p=>!fresh.has(p)).length
   const straight=-Math.min(...angles)
   // Favour the short frontage of a long, narrow parcel. A
   // cross street would leave too little depth behind its pavement.
   const space=free.reduce((n,p)=>n+Math.min(1,Math.max(0,
    (segPointDist(a.x,a.z,b.x,b.z,p.v.x,p.v.z)/d.step-.37)*9)),0)
   const score=space*2.9+gain*1.65+straight+(from===tail&&straight>.84?1.4:0)
     -Math.abs(length-1)-.115*to.length()/d.step-1.8*Math.max(0,(depth.get(from)||0)-2)
   if(score>best){best=score;next={from,to,free,key}}
  }
  if(!next)break
  const {from,to,free,key}=next
  active.get(from).push(to);active.set(to,[from])
  depth.set(to,(depth.get(from)||0)+1)
  roads[key]=2;tail=to;added++
  for(const p of free)fresh.add(p)
 }
 return added?roads:null
}
// A saved street plan can run out of full-size corner sites. An inner
// courtyard may use a short public path to a clear kerb. Reserve it
// before laying out gardens, stalls and garages, without changing roads.
function fitCourts(d,t,needed,connected,fitPlot){
 const {step,ps}=d,fronts=[],sites=[],keep=[]
 for(const [i,p] of ps.entries()){
  if(p.k)keep.push([p._spot,step*.24*Math.SQRT2,p])
  else if(t.fields?.[i]||t.sites?.[i]||t.wards?.[i]||t.zones?.[i])
   keep.push([p.v,Math.max(...p.cell.map(v=>v.distanceTo(p.v)))])
  else sites.push(i)
 }
 for(const node of connected){
  const a=d.roadCenters.get(node)||node
  const links=d._roadAdj.get(node)
  if(links.length===1)fronts.push({a,b:a,node,point:a})
  for(const [v] of links)if(node.num<v.num){
   const b=d.roadCenters.get(v)||v
   if(a.distanceTo(b)<step*.52)continue
   fronts.push({a,b,node,point:mix(a,b,.5)})
  }
 }
 const free=(a,b)=>keep.every(([c,r])=>
  segPointDist(a.x,a.z,b.x,b.z,c.x,c.z)>=r+step*.066)
 const options=[]
 // In an occupied block try the exact square of the neighbouring
 // foundation. Two paved public approaches can have a common end.
 const corridor=(a,b)=>keep.every(([c,r,p])=>{
  if(p==='path')return c.distanceToSquared(a)>(step*.413)**2
  if(segPointDist(a.x,a.z,b.x,b.z,c.x,c.z)>=r+step*.066)return true
  if(!p?.facePoint)return false
  const f=p.facePoint.clone().sub(c).normalize(),n=V(f.z,0,-f.x)
  const A=a.clone().sub(c),B=b.clone().sub(c),radius=step*.298
  for(const axis of [f,n]){
   const l=A.dot(axis),h=B.dot(axis)
   if(Math.min(l,h)>radius||Math.max(l,h)<-radius)return true
  }
  const line=V(a.z-b.z,0,b.x-a.x)
  return Math.abs(A.dot(line))>radius*(Math.abs(line.dot(f))+Math.abs(line.dot(n)))
 })
 // Try the midpoint first, then other parts of a long kerb if a
 // planned courtyard entrance is screened by neighbouring buildings.
 function survey(extra){
  const clear=extra?corridor:free
  const addresses=extra?fronts.concat(Array.from(connected,node=>{
   const a=d.roadCenters.get(node)||node
   return {node,a,b:a,point:a}
  }).filter(o=>d._roadAdj.get(o.node)?.length===2)):fronts
  for(const edge of addresses){
   const {a,b,point}=edge
   edge.targets=!extra||a===b?[point]:[point,...[.24,.76,.36,.64,.13,.87].map(u=>mix(a,b,u))]
  }
  for(const j of sites)for(const {a,b,node,point:mid,targets} of addresses){
   const p=ps[j]
   if(p.k)break
   if(extra&&p.v.distanceToSquared(mid)>(step*3.3)**2)continue
   for(const point of targets){
    if(p.v.distanceToSquared(point)>(step*(extra?2.79:2.23))**2||!clear(p.v,point))continue
    const q={...p,front:point,frontNode:node,frontA:point,frontB:point}
    fitPlot(q,true)
    if(q._spotSetback<1)continue
    const dir=q.facePoint.clone().sub(q._spot).normalize()
    let end=point
    if(a!==b){
     const edge=b.clone().sub(a),n=V(-dir.z,0,dir.x)
     const length=edge.length()
     edge.multiplyScalar(1/length)
     if(Math.abs(n.dot(edge))<.57)continue
     const x=q._spot.clone().sub(a).dot(n)/n.dot(edge)
     if(Math.min(x,length-x)<step*(extra?.116:.205))continue
     end=a.clone().addScaledVector(edge,x)
    }else if(q.facePoint.distanceTo(end)>.11*step)continue
    const length=end.distanceTo(q._spot)
    if(length>step*(extra?2.6:2.08)||!clear(q._spot,end))continue
    let ok=true
    for(let u=0;u<=1;u+=.025){
     const c=mix(q._spot,end,u)
     if(!shoreClear(d,c.x,c.z,step*.08)||
        length*(1-u)>step*(extra?.42:.35)&&!d.freeOfRoads(c.x,c.z,step*(extra?.058:.066))){ok=false;break}
    }
    if(!ok)continue
    if(a!==b)q.facePoint=end
    q.front=end;q.frontA=a;q.frontB=b;q.gate=node;q.court=true
    options.push({q,j,length,clear})
   }
  }
 }
 survey(false)
 let expanded=false
 for(const i of needed){
  const p=ps[i]
  let min=Infinity,choice
  for(;;){
   for(const o of options){
    if(o.used||!o.clear(o.q._spot,o.q.front))continue
    const cost=o.length+o.q.v.distanceTo(p.v)*.15
    if(cost<min){min=cost;choice=o}
   }
   if(choice||expanded)break
   expanded=true;survey(true)
  }
  if(!choice)break
  const {q,j}=choice
  for(const o of options)if(o.j===j)o.used=true
  // Release the old address when its building gets a new court.
  // The next path can now cross ground cleared by this relocation.
  const old=keep.findIndex(([v])=>v===p._spot)
  if(old!==-1)keep.splice(old,1)
  expanded=false
  q.k=p.k;q.movedFrom=j
  keep.push([q._spot,step*.24*Math.SQRT2,q])
  for(let u=0;u<=1;u+=.1)keep.push([mix(q._spot,q.front,u),step*.068,'path'])
  p.k=0;p._spot=p.facePoint=p._spotSetback=null
  ps[i]=q;ps[j]=p
 }
}
// A fire appliance needs a straight kerb in front of its actual bay.
// A pedestrian corner or a shared underground entry cannot substitute
// for the exit. Keep the logical address, just as for ordinary infill.
function reserveServiceFronts(d,t,connected,fitPlot,usable){
 const {step,ps}=d
 function suitable(p){
  const a=p.frontA,b=p.frontB
  if(!a||!b||a===b||p.court||!p.front||!connected.has(p.frontNode))return false
  const len=a.distanceTo(b)
  if(len<.92||!lotRoadAnchor(d,p,d._roadAdj)?.edge)return false
  const dir=b.clone().sub(a).multiplyScalar(1/len)
  const at=p._spot.clone().sub(a).dot(dir)
  const axis=p.facePoint.clone().sub(p._spot).normalize()
  return Math.min(at,len-at)>.235&&Math.abs(axis.dot(dir))<.43
 }
 for(const [i,p] of ps.entries()){
  if(!(p.k===14||p.k===7&&t.lots[i]?.[1]>=3)||!p.front||suitable(p))continue
  let best=Infinity,slot=-1
  for(const [j,q] of ps.entries()){
   if(q.k||!q.front||q.frontA===q.frontB||!connected.has(q.frontNode))continue
   if(t.sites?.[j]||t.wards?.[j]||t.zones?.[j]||t.fields?.[j])continue
   const dist=q.v.distanceToSquared(p.v)
   if(dist>=best)continue
   if(!q._spot||q._spotSetback<1)fitPlot(q,true)
   if(q._spotSetback<1||!suitable(q)||!usable(q))continue
   best=dist;slot=j
  }
  // Built-out blocks can exchange a pedestrian address with the depot.
  if(slot<0)for(const [j,q] of ps.entries()){
   if(![1,4,5,8,9,16,18].includes(q.k)||q._spotSetback<1)continue
   if(t.sites?.[j]||t.wards?.[j]||t.zones?.[j]||!suitable(q)||!usable(q))continue
   const dist=q.v.distanceToSquared(p.v)
   if(dist<best){best=dist;slot=j}
  }
  if(slot<0)continue
  const q=ps[slot]
  ps[i]={...q,k:p.k,gate:q.frontNode,movedFrom:q.movedFrom??slot}
  ps[slot]={...p,k:q.k,gate:p.frontNode,movedFrom:p.movedFrom??i}
  if(!q.k)ps[slot]._spot=ps[slot].facePoint=ps[slot]._spotSetback=null
 }
}
// Synchronous planning is still used for editor previews.
function indexPavement(d,t){return drain(pavementSteps(d,t,false))}
function* pavementSteps(d,t,streaming){
const gridYaw=-d.c.i*2.404-E.layout(d.c.id)*.35
let grid=new Map(),unit=Math.max(1,d.step*1.4),cell=x=>Math.floor(x/unit),key=(x,z)=>x*65536+z
function add(a,b,width){
let pad=width+unit,r=[a,b,width]
for(let i=cell(Math.min(a.x,b.x)-pad);i<=cell(Math.max(a.x,b.x)+pad);i++)
for(let j=cell(Math.min(a.z,b.z)-pad);j<=cell(Math.max(a.z,b.z)+pad);j++){
let k=key(i,j);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(r)}}
for(let [a,b,main] of d.edges)if(!main){
let k=E.link(a.num,b.num),lv=d._streets[k]
if(lv&&!d._ruralHwEdges.has(k))add(d.roadCenters.get(a)||a,d.roadCenters.get(b)||b,lv>1?roadHalf(d.step,lv)+d.step*walkRatio:d.step*.112)
if(t.walk?.[k])add(a,b,d.step*.055)}

for(let path of [...d.turns.values(),...d.smoothHighways])if(path)for(let i=1;i<path.length;i++)add(path[i-1],path[i],roadHalf(d.step,3)+d.step*walkRatio)
// Fit the oriented lot footprint against every kerb and corner arc.
function fitPlot(p,infill=false){
const verge=infill?.014:.04,margin=infill?.01:.03
// A turn of the building changes its support along each normal, not
// the nearest point of the kerb. Resolve each segment once per position.
const bounds=[],walls=[]
if(p.cell?.length>=3)for(let j=0;j<p.cell.length;j++){
 const a=p.cell[j],b=p.cell[(j+1)%p.cell.length]
 const dx=b.x-a.x,dz=b.z-a.z,len=Math.sqrt(dx*dx+dz*dz)
 if(len>1e-6)walls.push(a.x,a.z,-dz/len,dx/len)
}
let prev,base,limitAtPoint,count
function evalSpot(pt,rotation=0){
 if(pt!==prev){
  prev=pt;count=0
  const front=p.front&&projectFront(pt,p.frontA,p.frontB,gridYaw)
  base=front?Math.atan2(front.x-pt.x,front.z-pt.z):gridYaw
  // Circumscribed radius also covers foundation corners facing a bend.
  limitAtPoint=d.step*.55
  if(d.waterSegments||d.lake)limitAtPoint=Math.min(limitAtPoint,(waterGap(d,pt.x,pt.z,d.step)-.115)/Math.SQRT2)
  for(let i=0;i<walls.length;i+=4){
   const nx=walls[i+2],nz=walls[i+3]
   bounds[count++]=nx;bounds[count++]=nz
   bounds[count++]=Math.abs((pt.x-walls[i])*nx+(pt.z-walls[i+1])*nz)-margin
  }
  const nearby=grid.get(key(cell(pt.x),cell(pt.z)))||[]
  for(let i=0;i<nearby.length;i++){
   const [u,v,w]=nearby[i],dx=v.x-u.x,dz=v.z-u.z,sq=dx*dx+dz*dz
   if(sq<1e-12)continue
   const t=Math.max(0,Math.min(1,((pt.x-u.x)*dx+(pt.z-u.z)*dz)/sq))
   const X=pt.x-u.x-t*dx,Z=pt.z-u.z-t*dz,L=Math.sqrt(X*X+Z*Z)
   const gap=L-w-verge
   if(gap>limitAtPoint*Math.SQRT2)continue
   bounds[count++]=X/(L||1);bounds[count++]=Z/(L||1);bounds[count++]=gap
  }
 }
 const co=Math.cos(base+rotation),si=Math.sin(base+rotation)
 let lim=limitAtPoint
 for(let i=0;i<count;i+=3){
  const X=bounds[i],Z=bounds[i+1],gap=bounds[i+2]
  const proj=Math.max(1,Math.abs(X*co-Z*si)+Math.abs(X*si+Z*co))
  lim=Math.min(lim,gap/proj)
 }
 return lim
}
let limit=evalSpot(p.v)
p.setback=Math.min(p.fit??1,Math.max(.01,limit/(d.step*(p.k===1?.32:.38))))
let spot=p.v,spotLim=limit
if(p.cell?.length>=3){
let cx=0,cz=0;for(let q of p.cell){cx+=q.x;cz+=q.z};cx/=p.cell.length;cz/=p.cell.length
let ctr=V(cx,0,cz),cands=[ctr,mix(p.v,ctr,.5)]
for(let q of p.cell){cands.push(mix(ctr,q,.28));cands.push(mix(ctr,q,.52))}
for(let cand of cands){
if(!insideLot(p,cand))continue
let lim=evalSpot(cand)
if(lim>spotLim){spotLim=lim;spot=cand}}
// 2-step 8-direction local search toward the widest interior point
for(let rad of [d.step*.12,d.step*.05,d.step*.025]){
let base=spot
for(let dir=0;dir<8;dir++){
let ang=dir*Math.PI/4,cand=V(base.x+Math.cos(ang)*rad,0,base.z+Math.sin(ang)*rad)
if(!insideLot(p,cand))continue
let lim=evalSpot(cand)
if(lim>spotLim){spotLim=lim;spot=cand}}}}
// A constrained site may have its long edge at an angle to its frontage.
let rotation=0
const target=d.step*plotScale(p.k)
if(spotLim<target){
 const yaw=infill?[0,.036,-.036,.072,-.072,.108,-.108,.144,-.144,.18,-.18,.216,-.216,.252,-.252,.288,-.288]:[0,-.14,.14,-.28,.28,-.07,.07,-.21,.21]
 for(const rad of infill?[.08,.04,.02,.01,.005,.0025,.00125]:[.088,.044,.022,.011,.0055,.00275]){
  const base=spot
  for(let dir=0;dir<=8;dir++){
   const ang=dir*pi/4,pt=dir===8?base:V(base.x+Math.cos(ang)*d.step*rad,0,base.z+Math.sin(ang)*d.step*rad)
   if(!insideLot(p,pt))continue
   for(const r of yaw){
    const lim=evalSpot(pt,r)
    if(lim>spotLim+Math.abs(r-rotation)*.035){spot=pt;spotLim=lim;rotation=r}
    if(spotLim>=target)break
   }
   if(spotLim>=target)break
  }
  if(spotLim>=target)break
 }
}
p._spot=spot
p.facePoint=p.front?projectFront(spot,p.frontA,p.frontB,gridYaw):spot.clone().add(V(Math.sin(gridYaw),0,Math.cos(gridYaw)))
if(rotation)p.facePoint.sub(spot).applyAxisAngle(up,rotation).add(spot)
let denom=target
let minSb=.025
let maxSb=1
p._spotSetback=Math.min(maxSb,Math.max(minSb,spotLim/denom))}
// Keep the logical building index, exchanging only the physical parcels.
d.cadastralLots=d.lots.slice()
const waiting=[],spare=[]
const seen=new Set()
let connected=new Set()
for(const start of d._roadAdj.keys()){
 if(seen.has(start))continue
 const group=new Set([start])
 for(const v of group){
  seen.add(v)
  for(const [w] of d._roadAdj.get(v))group.add(w)
 }
 if(group.size>connected.size)connected=group
}
function usable(q){
 if(!connected.has(q.frontNode))return false
 for(let n=0;n<=10;n++){
  const pt=mix(q._spot,q.front,n/10)
  if(!shoreClear(d,pt.x,pt.z,d.step*.07))return false
 }
 return true
}
for(const [i,p] of d.ps.entries()){
 if(p.k){
  fitPlot(p)
  if(p._spotSetback<1)waiting.push(i)
 }else if(p.front&&!t.fields?.[i]&&!t.sites?.[i]&&!t.zones?.[i]&&!t.wards?.[i])spare.push(i)
}
const corners=new Map(),compact=new Map()
// An interior lot may have a better side than its original street.
// Survey every attached frontage. A tight infill keeps positive wall
// and kerb margins. Only the landscaping border gets narrower.
function infill(q){
 if(compact.has(q))return compact.get(q)
 const options=q.front?[{...q}]:[]
 for(const [j,u] of q.cell.entries()){
  if(!connected.has(u))continue
  const v=q.cell[(j+1)%q.cell.length]
  if(!d._roadAdj.get(u).some(([w])=>v===w))continue
  const a=d.roadCenters.get(u)||u,b=d.roadCenters.get(v)||v
  if(a===q.frontA&&b===q.frontB||a.distanceTo(b)<d.step*.16)continue
  options.push({...q,frontNode:u,front:mix(u,v,.5),frontA:a,frontB:b})
 }
 for(const candidate of options){
  fitPlot(candidate,true)
  if(candidate._spotSetback<1||!usable(candidate))continue
  compact.set(q,candidate)
  return candidate
 }
 compact.set(q,null)
}
const missing=[]
if(streaming)yield
waiting.sort((a,b)=>d.ps[a]._spotSetback-d.ps[b]._spotSetback)
for(const i of waiting){
 const p=d.ps[i]
 let best=Infinity,choice=-1,cornerPlot
 for(const j of spare){
  const q=d.ps[j]
  if(q.k||!connected.has(q.frontNode))continue
  const dist=p.v.distanceToSquared(q.v)
  if(dist>=best)continue
  if(!q._spot)fitPlot(q)
  if(q._spotSetback<1||!usable(q))continue
  best=dist;choice=j
 }
 // Corner plots can connect to a junction by a short path inside their cell.
 if(choice<0)for(const [j,q] of d.ps.entries()){
  if(q.k||t.fields?.[j]||t.sites?.[j]||t.zones?.[j]||t.wards?.[j])continue
  const dist=p.v.distanceToSquared(q.v)
  if(dist>=best)continue
  if(!corners.has(q)){
   corners.set(q,null)
   for(const node of q.cell){
    if(!connected.has(node))continue
    const v=d.roadCenters.get(node)||node
    const corner={...q,frontNode:node,front:v.clone(),frontA:v,frontB:v}
    fitPlot(corner)
    if(corner._spotSetback<1||!usable(corner))continue
    corners.set(q,corner)
    break
   }
  }
  if(corners.get(q)){best=dist;choice=j;cornerPlot=corners.get(q)}
 }
 if(choice<0){
  const own=infill(p)
  if(own){Object.assign(p,own);continue}
  for(const j of spare){
   const q=d.ps[j]
   if(q.k)continue
   const dist=p.v.distanceToSquared(q.v)
   if(dist>=best)continue
   const candidate=infill(q)
   if(candidate){best=dist;choice=j;cornerPlot=candidate}
  }
 }
 if(choice<0){missing.push(i);continue}
 const q=cornerPlot||d.ps[choice]
 q.k=p.k;q.movedFrom=choice
 q.gate=q.frontNode
 p.k=0;p._spot=p.facePoint=p._spotSetback=null
 d.ps[i]=q;d.ps[choice]=p
}
if(missing.length&&!t.roads&&(d.replanned||0)<3){
 d.moreStreets=councilFrontages(d,t,connected,missing.length)
 if(d.moreStreets)return
}
d.addPavement=add;d.freeOfRoads=(x,z,r)=>!(grid.get(key(cell(x),cell(z)))||[]).some(([a,b,w])=>segPointDist(a.x,a.z,b.x,b.z,x,z)<=w+r)
if(missing.length)fitCourts(d,t,missing,connected,fitPlot)
d.clearSpace=(x,z,r)=>shoreClear(d,x,z,r)&&d.freeOfRoads(x,z,r)
reserveServiceFronts(d,t,connected,fitPlot,usable)
if(streaming)yield
yield* CivicLand.plan(d,t,connected,fitPlot,usable,(c,r)=>{
 const found=new Set()
 for(let x=cell(c.x-r);x<=cell(c.x+r);x++)for(let z=cell(c.z-r);z<=cell(c.z+r);z++){
  const part=grid.get(key(x,z))
  if(part)for(const a of part)found.add(a)
 }
 return found
},streaming)
if(streaming)yield
for(const j of spare){
 const p=d.ps[j]
 if(!p.k)p._spot=p.facePoint=p._spotSetback=null
}
for(let p of d.lots)if(p.k&&p.front)add(p._spot||p.v,p.k===14&&p.facePoint||p.front,d.step*(p.k===14?.155:.07))
d.naturalSpace=(x,z,r)=>!MountainRoad.cleared(d.pass,x,z,r)&&d.clearSpace(x,z,r)&&!d.onGrounds(x,z,r)

for(const p of d.lots)p.bay=p.court!=null?null:p.k===34?MotorCabin.apron(d,p):[4,7,11,33].includes(p.k)?retailBay(d,p):null
// Reserve the approach to a side entrance before fitting a motor bay.
// The facade is allowed to rotate towards the street grid, even when
// its projection falls beyond a corner. Turn the walk at the actual
// garden gate and take it to the finite edge of the rendered street.
for(const p of d.lots)if(p.k&&p.front){
 p.walkEnd=p.walkGate=null
 const a=p.frontA,b=p.frontB,v=p.facePoint
 if(!a||!b||!v)continue
 const center=p._spot||p.v,gate=districtGate(d,p)
 if(!gate?.x&&segPointDist(a.x,a.z,b.x,b.z,v.x,v.z)<d.step*.062)continue
 const out=gate?gate.point.clone().addScaledVector(gate.dir,gate.run):
  center.clone().lerp(v,Math.min(.92,d.step*.246/(center.distanceTo(v)||1)))
 const edge=b.clone().sub(a),len=edge.length()
 const margin=Math.min(.42,d.step*.085/(len||1))
 const t=out.clone().sub(a).dot(edge)/(len*len||1)
 p.walkEnd=mix(a,b,Math.max(margin,Math.min(1-margin,t)))
 p.walkGate=out
 add(center,out,d.step*.067)
 add(out,p.walkEnd,d.step*.067)
}
if(streaming)yield
MotorAccess.plan(d,t)
if(streaming)yield
// The rendered walk ends at the projected facade axis, which can be
// well away from the middle of the cadastral frontage. Keep it clear.
for(const p of d.lots)if(p.k&&p.front&&p.facePoint&&!p.walkGate)
 add(p._spot||p.v,p.facePoint,d.step*.067)
d.safeTree=(g,x,z,r)=>{
let a=g.rotation.y,s=g.scale.x,X=(g.plotOrigin||g.position).x+s*(x*Math.cos(a)+z*Math.sin(a)),Z=(g.plotOrigin||g.position).z+s*(z*Math.cos(a)-x*Math.sin(a))
if(!d.naturalSpace(X,Z,s*r*.47+.055))return false
if(Botany.collides(d.deadwood||[],X,Z,s*r*.06)||Botany.collides(d.plotTimber||[],X,Z,s*r*.06))return false
if(g.plotOrigin&&d.streetTrunks)d.streetTrunks.push({x:X,z:Z,r:Math.max(.018,s*r*.033)})
if(g.plotOrigin&&d.perches)d.perches.push(V(X,g.plotOrigin.y+s*r*.83,Z))
return true}}
function continuousRidge(pass,step,pos,idx,heights,original){
let {axis,mid,half}=pass,reach=Math.max(14,half*2.1,step*4.5)
let count=heights.length,root=new Int32Array(count).fill(-1),flags=new Uint8Array(count)
let minCover=Math.max(.95,step*.42)
for(let i=0;i<count;i++){
if(heights[i]<minCover)continue
let x=pos[i*3]-mid.x,z=pos[i*3+2]-mid.z
let along=x*axis.x+z*axis.z,across=x*axis.z-z*axis.x
if(Math.abs(along)>half*.85+Math.abs(across)*.45)continue
root[i]=i
if(Math.hypot(along,across)<Math.max(1.9,step*.75)&&heights[i]>minCover*1.65)flags[i]|=1
// Both flanks must reach existing high ground outside the road cut.
if(Math.abs(across)>=reach&&original[i]>=minCover)flags[i]|=across<0?2:4
}
function find(a){while(root[a]!==a){root[a]=root[root[a]];a=root[a]}return a}
function link(a,b){
if(root[a]<0||root[b]<0)return false
a=find(a);b=find(b);root[b]=a;flags[a]|=flags[b];return flags[a]===7}
for(let i=0;i<idx.length;i+=3){
let a=idx[i],b=idx[i+1],c=idx[i+2]
if(link(a,b)||link(b,c)||link(c,a))return true}
return false}
function ridgeObstacles(tile,town,pass){
let list=[],margin=tile.step*.85+1.65
function add(a,b,leg=false){
if(a===pass.a&&b===pass.b)return
// The two adjoining highway segments need a clear approach, not the
// setback of an occupied parcel. Keep other roads and sites protected.
const pad=leg&&(b===pass.a||a===pass.b)?Math.max(tile.step*.85,roadHalf(tile.step,2)+2.42):margin
if(segPointDist(a.x,a.z,b.x,b.z,pass.mid.x,pass.mid.z)<36+pad)list.push([a,b,pad])}
for(let path of tile.exits)if(path)for(let i=1;i<path.length;i++)add(path[i-1],path[i],true)
for(let [a,b,main] of tile.edges)if(!main&&tile._streets[E.link(a.num,b.num)]&&!tile._ruralHwEdges.has(E.link(a.num,b.num)))add(a,b)
tile.lots.forEach((p,i)=>{if(town.lots[i]?.[0]||town.zones[i]||town.sites?.[i])add(p.v,p.v)})
return (x,z)=>{
let limit=1
for(let [a,b,pad] of list){
let gap=segPointDist(a.x,a.z,b.x,b.z,x,z)
if(gap<pad+2)limit=Math.min(limit,smooth(pad,pad+2,gap))}
return limit}}
function ridgeCrossing(tile){
let {c,step,poly,city}=tile
if(!(c.high||c.massif>.39))return null;let town=townOf(c.id)
let best=null
for(let tail of tile.exits)if(tail&&!tail.shortcut)for(let i=1;i<tail.length;i++){
let a=tail[i-1],b=tail[i],len=a.distanceTo(b)
if(len<step*3.2||len<7)continue
let axis=b.clone().sub(a).normalize()
for(let f of [.5,.37,.63]){
let mid=mix(a,b,f),half=Math.min(len*Math.min(f,1-f)*.83,step*2.8)
if(half<3||half<step*1.15)continue
let boundary=points=>Math.min(...points.map((p,j)=>{let q=points[(j+1)%points.length];return segPointDist(p.x,p.z,q.x,q.z,mid.x,mid.z)}))
let inside=boundary(city),outside=boundary(poly)
half=Math.min(half,inside-.4,outside-1);if(half<Math.max(2.6,step*.94)||insideLot({cell:city},mid)||tile.lots.some((l,i)=>(town.lots[i]?.[0]||town.zones[i]||town.sites?.[i])&&l.v.distanceTo(mid)<half+step*.75))continue
if(tile.exits.some(other=>other&&other!==tail&&other.some((q,j)=>j&&q!==b&&segPointDist(other[j-1].x,other[j-1].z,q.x,q.z,mid.x,mid.z)<half+step*.45)))continue
if(tile.grading?.length){
 const front=mid.clone().addScaledVector(axis,-half),back=mid.clone().addScaledVector(axis,half)
 if(tile.grading.some(([p,r])=>segPointDist(front.x,front.z,back.x,back.z,p.x,p.z)<r+.82))continue
}
let v=c.origin.clone().addScaledVector(c.east,mid.x).addScaledVector(c.south,mid.z).normalize().multiplyScalar(R)
let h=(.45+c.massif*12.5)*crest(v.x,v.y,v.z)*smooth(0,.8,inside/(inside+outside))*(.15+1.06*granite(v.x*.032,v.y*.032,v.z*.032))*(.53+.89*granite(v.x*.014,v.y*.014,v.z*.014))
if(h>step*.42&&(!best||h*half>best.score))best={a,b,axis,mid,half,score:h*half}
}}
return best}




// Trunk caps are buried by the canopy and ground.
const mobileLeaves=new T.MeshLambertMaterial({flatShading:true})
const timber=new T.CylinderGeometry(1,1,1,12).rotateZ(pi/2)
// Weathered stone. Each contour has its own shelf and skew. Indexed rings
// share normals, and the flattened underside sits below the sampled soil.
function crag(seed){
 const n=typeof navigator!=='undefined'&&navigator.maxTouchPoints?15:22,p=[],idx=[]
 const high=seed>1,profile=high?
  [[-.58,.61],[-.32,.88],[-.05,.98],[.23,.927],[.39,.89],[.62,.73],[.749,.45],[.811,.21]]:
  [[-.61,.49],[-.36,.85],[-.027,.966],[.124,.991],[.243,.89],[.42,.81],[.575,.672],[.655,.313]]
 for(let j=0;j<profile.length;j++)for(let i=0;i<n;i++){
  const [y,width]=profile[j],a=i*2*Math.PI/n+.049*Math.sin(j*2.2+seed),x=Math.cos(a),z=Math.sin(a)
  const chip=Math.cos(3*a+seed)+.57*Math.sin(5*a+seed)+.31*Math.cos(8*a-.26*j)
  const pinch=Math.max(0,Math.cos(2*a+seed)*.71+.29*Math.sin(7*a)-.516)
  const f=width*(.977+.051*chip-.144*pinch+.021*Math.cos(j*4+5*a))
  const shift=y*(high?.128:-.167)
  const h=y+.052*Math.sin(2*a+seed+.18*j)*width+f*(x*.093-z*.144)+.021*chip*width
  p.push(f*x+shift,h,f*z+.044*Math.sin(y*5+seed)-.042*y)
  if(j){
   const u=(j-1)*n+i,v=(j-1)*n+(i+1)%n
   idx.push(u,u+n,v,v,u+n,v+n)
  }
 }
 const k=p.length/3
 p.push(0,-.62,0,high?.09:-.123,high?.828:.673,-.032)
 for(let i=0;i<n;i++){
  const j=(i+1)%n
  idx.push(k,i,j,k+1,k-n+j,k-n+i)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setIndex(idx);g.computeVertexNormals();g.userData.crag=true
 return g
}
const flint=crag(.36),schist=crag(1.967)
const stoneFinish=StreetLamps.lit(SurfaceKit.apply(new T.MeshLambertMaterial(),'outcrops',sh=>{
 const vary='varying vec3 mineralPt,stoneAxis,stoneX,stoneY;\n'
 sh.vertexShader=vary+sh.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  // Keep the mineral layers fixed to the rock at all viewing angles.
  mineralPt=position;
  mat3 stoneFrame=normalMatrix;
  #ifdef USE_INSTANCING
   stoneFrame*=mat3(instanceMatrix);
   mineralPt.xz+=mod(instanceMatrix[3].xz,8.);
  #endif
  stoneAxis=normal;stoneX=normalize(stoneFrame[0]);stoneY=normalize(stoneFrame[1]);
 `)
 sh.fragmentShader=vary+sh.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec3 axis=normalize(stoneAxis);
  vec3 wt=axis*axis; wt*=wt; wt/=max(.0001,wt.x+wt.y+wt.z);
  vec3 st=vec3(mineralPt.x,mineralPt.y*.77,mineralPt.z);
  vec4 bed=texture2D(filmGrain,st.zy*.439)*wt.x+texture2D(filmGrain,st.xz*.439)*wt.y+texture2D(filmGrain,st.xy*.439)*wt.z-.5;
  vec2 bands=vec2(st.x*.91+st.z*.56,st.y*1.55+st.x*.153-st.z*.186);
  vec4 chips=texture2D(filmGrain,bands*.91+bed.r*.104)-.5;
  float crust=smoothstep(.13,.36,bed.r+.38*chips.r+.12*axis.y-.077*st.y);
  float seam=abs(bed.r+.27*chips.r-.091);
  float quartz=(1.-smoothstep(.004,.022,seam))*(.23+.63*smoothstep(.04,.21,chips.r));
  float shelf=smoothstep(.006,.047,abs(sin(bands.y*17.5+bed.r*4.1+chips.r*.94)));
  vec3 granite=mix(vec3(.765,.831,.869),vec3(1.113,1.016,.927),smoothstep(-.18,.18,bed.r+chips.r*.57));
  granite*=.969+.97*bed.r+.42*chips.r+.52*bed.g+.413*chips.g+.081*shelf;
  granite+=vec3(.181,.157,.146)*quartz;
  granite=mix(granite,vec3(.493,.597,.286)*(.8+bed.a+.76*chips.r),crust*.68);
  diffuseColor.rgb*=clamp(granite,vec3(.31),vec3(1.56))*(.53+.47*smoothstep(-.031,.393,mineralPt.y));
 `).replace('#include <normal_fragment_maps>',`
  #include <normal_fragment_maps>
  vec3 pits=vec3(bed.b*wt.y+bed.a*wt.z,bed.a*(wt.x+wt.z),bed.b*wt.x+bed.a*wt.y);
  normal=normalize(normal+mat3(stoneX,stoneY,cross(stoneX,stoneY))*(.33*pits+.138*vec3(chips.ba,bed.g)));
 `)
}))
function buildWoods(tile){
tile.forestTrunks=[];tile.boulders=[];tile.deadwood=[]
const beds=Botany.floorPlan(tile)
if(tile.woodsGroup){dispose(tile.woodsGroup);tile.woodsGroup=null}
let wg=group(tile.root);tile.woodsGroup=wg
const floorY=groundSampler(tile)
let tips=['#488a67','#5da074','#72ab74']
let oaks=['#44824d','#5a9652','#366e4c'],hlOaks=['#79b360','#8bc267','#66a158','#d49a47','#e5adc2']
let flowerCols=['#f5dc6e','#ec9ec2','#f2f6ff','#9cb7f5']
let cylL=[],stems=[],understory=[],flowers=[],sphL=[],rockL=[],chips=[],logL=[],broad=[],needled=[],snowPines=[],silver=[]
let snowTile=!!tile.c.snow,aridTile=(tile.c._arid||0)>.55
// The conifers here reach 15 m. Ground cover must keep its own scale
// whether it grows under a young oak or under the tallest spruce.
function groundCover(x,y,z,turn,leaves,petals){
 const k=stoneHash(Math.floor(x*41),Math.floor(z*43),23)
 const radius=StreetUnits.local(.42+.46*k),h=StreetUnits.local((petals?.35:.49)+k*.27)
 understory.push([x,y,z,radius,h,radius*.862,turn,leaves])
 if(petals)flowers.push([x,y,z,radius*.69,h*1.115,radius*.611,turn,petals])
}
const overflight=tile.c.near.flatMap(n=>n.airspace?[n.airspace.map(p=>localPoint(tile.c,p))]:[])
for(let [x,y,z,h,j] of tile.pines){
if(tile.beachGap(x,z)<6+h||!tile.naturalSpace(x,z,h*.41+.08))continue
if(overflight.some(([a,b])=>segPointDist(a.x,a.z,b.x,b.z,x,z)<1.17+h*.39))continue
let hs=stoneHash(Math.floor(x*13),Math.floor(z*13),37)
let hs2=stoneHash(Math.floor(x*19),Math.floor(z*19),71)
if(hs2>.694&&tile.naturalSpace(x+.56*h,z-.39*h,.49*h)){
 let bx=x+.56*h,bz=z-.39*h,by=floorY(bx,bz,y)
 const yaw=hs*9,dx=.39*h*Math.cos(yaw),dz=-.39*h*Math.sin(yaw)
 // A fallen trunk rests on its own patch. Replace a suspended log at
 // a cliff edge with a cluster of individually grounded stones.
 if(hs>.652&&!aridTile&&beds.clear(bx,bz,h*.482)&&Math.abs(floorY(bx+dx,bz+dz,by)-by)<h*.048&&Math.abs(floorY(bx-dx,bz-dz,by)-by)<h*.048){
  beds.note(bx,bz,.41*h);tile.deadwood.push(Botany.ellipse(bx,bz,.417*h,.098*h,yaw))
  logL.push([bx,by+.058*h,bz,.81*h,.104*h,.104*h,yaw,'#6b412a'])
  cylL.push([bx+.12*h*Math.cos(yaw),by+.173*h,bz-.12*h*Math.sin(yaw),.035*h,.164*h,.035*h,0,'#815439'])
  sphL.push([bx-.17*h*Math.cos(yaw),by+.139*h,bz+.17*h*Math.sin(yaw),.155*h,.034*h,.062*h,yaw,snowTile?'#dceaf4':'#799038'])
  for(let sign of [-1,1])logL.push([bx+sign*.41*h*Math.cos(yaw),by+.058*h,bz-sign*.41*h*Math.sin(yaw),.018*h,.086*h,.086*h,yaw,'#cca06c'])
 }else{
  for(let n=0;n<3;n++){
   let radius=(.09+.07*(n%2))*h
   const xx=bx+(n-1)*.18*h,zz=bz+.13*h*(n%2)
   if(!beds.clear(xx,zz,radius))continue
   const w=radius*1.18
   chips.push([xx,floorY(xx,zz,by)+.16*radius,zz,w,radius,radius*.91,hs*4,snowTile?'#b0bec6':hs>.36?'#83918a':'#968470'])
   tile.boulders.push(Botany.ellipse(xx,zz,w*.883,radius*.813,hs*4))}
 }}
if(j<6&&!snowTile&&!aridTile&&hs2<.22&&tile.naturalSpace(x-.48*h,z+.25*h,.31*h)){
for(let r=0;r<3;r++){
let bx=x+(-.62+r*.13)*h,bz=z+(.2+.1*(r%2))*h
const by=floorY(bx,bz,y)
groundCover(bx,by,bz,r+hs*7,hlOaks[r],flowerCols[(j+r)%4])}}
if(j<6&&hs>.44){
let xo=x+.46*h,zo=z+.28*h
if(tile.naturalSpace(xo,zo,h*.28)){
const yo=floorY(xo,zo,y)
if(snowTile)sphL.push([xo,yo+.089*h,zo,.198*h,.121*h,.173*h,0,'#dae8f5'])
else groundCover(xo,yo,zo,hs*6,aridTile?'#adad68':hs>.78?'#75aa47':'#437848',
 !aridTile&&hs2>.68?flowerCols[(j+Math.floor(hs*10))%4]:null)}}
tile.forestTrunks.push({x,z,r:(snowTile?.055:.031)*h})
if(snowTile){
 const slim=hs<.22,scale=h*(slim?.953:.862+.22*hs2)
 ;(slim?silver:snowPines).push([x,y,z,scale,h,scale,hs*6,'#ffffff'])
 if(hs2>.37)sphL.push([x,y+.01*h,z,h*.32,h*.092,h*.425,hs*6,'#d4e4f4'])
 continue
}
stems.push([x,y,z,h,h,h,hs*6,(j>=3&&j<=5||j===8)&&hs2<.28?'#dfd9c3':hs<.4?'#664739':'#825636'])
if(j>=3&&j<=5||j===8){
 const slim=hs2<.28,r=h*(slim?.265:j===8?.39:.366)

 broad.push([x,y+h*(slim?.77:.59),z,r,h*(slim?.59:j===8?.25:.41),r,hs*6,j===8?'#96a64f':hlOaks[j-3]])
 sphL.push([x,y+.54*h,z,r*.72,h*.29,r*.72,hs*6,oaks[j%3]])
}else{
 // Narrow spires on some stems, deeper skirts on the older trees.
 const rw=.298+.141*hs2,foot=.079+.127*hs
 needled.push([x,y+foot*h,z,rw*h,h*(1.11-foot),rw*h*(.90+.145*hs),hs*6,j>=6?'#aabfb0':tips[j%3]])
}
if(!snowTile&&!aridTile&&hs<.24){
let fx=x-.32*h,fz=z+.29*h
if(tile.naturalSpace(fx,fz,.18)){
const fy=floorY(fx,fz,y)
groundCover(fx,fy,fz,hs*7,'#57965e',flowerCols[j%4])}}}
for(let [x,y,z,r] of tile.rocks){
if(!tile.naturalSpace(x,z,r))continue
const hs=stoneHash(Math.floor(x*11),Math.floor(z*11),19)
const stone=(X,Z,w,h,depth,turn,tint,base)=>{
 const level=floorY(X,Z,base)
 tile.boulders.push({x:X,z:Z,r:w*.919,short:depth*.927,sn:Math.sin(turn),cs:Math.cos(turn)})
 ;(w<r||hs<.43?chips:rockL).push([X,level+.061*h,Z,w,h,depth,turn,tint])
}
stone(x,z,r,r*(.525+.382*hs),r*.837,x,hs<.33?'#a79d88':hs>.702?'#7a8584':'#90928c',y)
if(hs>.45&&tile.naturalSpace(x+r*.72,z+r*.42,r*.58))
 stone(x+r*.72,z+r*.42,r*.58,r*.457,r*.49,x+1,'#969188',y)
}
let _m=new T.Matrix4(),_q=new T.Quaternion(),_p=new T.Vector3(),_s=new T.Vector3(),_c=new T.Color(),_y=new T.Vector3(0,1,0)
for(let [geo,arr] of [[Botany.bole,stems],[cyl,cylL],[gardenShape('woodruff'),understory],[gardenShape('wildflower'),flowers],[sphere,sphL],[flint,rockL],[schist,chips],[timber,logL],[oakLeaves,broad],[firLeaves,needled],...(snowTile?[[SnowWorld.forestModel(),snowPines],[SnowWorld.forestModel(true),silver]]:[])]){
if(!arr.length)continue
let im=new T.InstancedMesh(geo,geo.userData.crag?stoneFinish:geo.userData.species?gardenMat:geo.attributes.color?foliageMat:handheld?mobileLeaves:woodMat,arr.length);im.castShadow=!!geo.userData.crag;im.receiveShadow=true
for(let i=0;i<arr.length;i++){
let a=arr[i];_p.set(a[0],a[1],a[2]);_s.set(a[3],a[4],a[5])
if(a[6])_q.setFromAxisAngle(_y,a[6]);else _q.identity()
_m.compose(_p,_q,_s);im.setMatrixAt(i,_m);im.setColorAt(i,_c.set(a[7]))}
im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true
wg.add(im)}}


function blockWorld(){
let W=354,H=178,P=[],C=[],L=[],lights=[],rows=[],prev=land[0],blocks=group(scene)
let point=(x,y,h)=>{let a=x/W*tau,b=pi*(y/H-.5);return V(Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)).multiplyScalar(R+h)}
for(let y=0;y<H;y++){
let row=[]
for(let x=0;x<W;x++){
let d=point(x+.5,y+.5,0).normalize()
for(let n=0;n<48;n++){let q=prev;for(let c of prev.near)if(d.dot(c.v)>d.dot(q.v))q=c;if(prev===q)break;prev=q}
let c=prev,h=c.r<0?2:22+Math.floor(c.relief*9)*22
let tone=c.r<0?new T.Color('#082762').lerp(new T.Color('#23ccd0'),c.near.some(n=>n.r>=0)?.88:Math.exp((c.h-sea)*3.8)*.49):palette[c.colorIndex].clone().lerp(new T.Color(c.snow?'#f4f8ff':c.high?'#766e6a':'#82c887'),c.snow?.82:c.high?.49:.13)
if(c.r>=0&&c.flow>22)tone.lerp(new T.Color('#4dcbc3'),.35)
if(c.r>=0&&c.near.some(n=>n.r<0))tone.lerp(new T.Color(0xf6d590),.47)
if(c.r>=0)tone.multiplyScalar((.96+.055*Math.sin(x*73+y*5)+.045*Math.cos((x+y)*.3))*.943)
if(c.r>=0&&!c.snow&&!c.high&&stoneHash(x,y,531)<(c.flow>12?.49:.115)){
 const n=1+Math.floor(stoneHash(x,y,863)**3*6)
 for(let k=0;k<n;k++)lights.push(...point(x+.17+.66*stoneHash(x,y,k+17),y+.17+.66*stoneHash(x,y,k+48),h+1).toArray())
}
row.push({c,h,tone})}
rows.push(row)}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
let {c,h,tone}=rows[y][x],a=point(x,y,h),b=point(x+1,y,h),d=point(x+1,y+1,h),f=point(x,y+1,h)
tri(a,b,d,tone,P,C);tri(a,d,f,tone,P,C)
for(let [n,u,v] of [[rows[y][(x+1)%W],b,d],[rows[y+1]?.[x],d,f]]){
if(!n)continue
if(c.r!==n.c.r&&c.r>=0&&n.c.r>=0)seg(L,u.clone().setLength(R+Math.max(h,n.h)+2),v.clone().setLength(R+Math.max(h,n.h)+2))
if(n.h===h)continue
let m=u.clone().setLength(R+n.h),k=v.clone().setLength(R+n.h),wall=new T.Color(Math.min(h,n.h)<10?0xcb995e:0x526568)
tri(u,v,k,wall,P,C);tri(u,k,m,wall,P,C)}}
const overview={value:1},grid=new T.BufferGeometry()
grid.setAttribute('position',new T.Float32BufferAttribute(lights,3))
const cities=new T.Points(grid,new T.ShaderMaterial({
 transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 uniforms:{overview,source:{value:V()}},
 vertexShader:`uniform vec3 source;uniform float overview;varying float power;
 void main(){
  vec3 n=normalize(position);
  power=(1.-smoothstep(-.23,.04,dot(n,source)))*smoothstep(0.,.29,(normalMatrix*n).z)*overview;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  gl_PointSize=clamp(projectionMatrix[1][1]*12800.,1.,5.);
 }`,
 fragmentShader:`varying float power;
 void main(){
  float r=length(gl_PointCoord-.5)*2.;
  gl_FragColor=vec4(1.,.677,.292,power*(1.-smoothstep(0.,1.,r))*.69);
 }`
}))
cities.renderOrder=2;blocks.add(cities)
let tiles=mesh(blocks,P,C)
Skywatch.globe(tiles,cities)
tiles.material.onBeforeCompile=sh=>{
bindSolarLight(sh,ephemeris)
sh.uniforms.tide=tide;sh.uniforms.lightSpot=lightSpot;sh.uniforms.crags={value:cragMap};sh.uniforms.source={value:solarRay};sh.uniforms.overview=overview
sh.vertexShader='varying vec3 spherePoint;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nspherePoint=position;')
sh.fragmentShader=earthShadowGLSL+surfaceLightGLSL+'uniform vec3 source;uniform float overview;varying vec3 spherePoint;uniform sampler2D crags;uniform float tide;uniform vec3 lightSpot;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
vec3 normalG=normalize(spherePoint);
float cosine=clamp(dot(normalG,source),-1.,1.);
float eyeCos=clamp((viewMatrix*vec4(normalG,0.)).z,0.,1.);
vec2 atlasUV=vec2(atan(normalG.z,normalG.x)/6.2831853,asin(clamp(normalG.y,-1.,1.))/3.1415926);
vec3 wisps=texture2D(crags,atlasUV*vec2(7.,5.)+vec2(tide*.00041,0.)).rgb;
float vapor=wisps.g*.67+texture2D(crags,atlasUV*vec2(21.,17.)+wisps.rg*.28).b*.33;
float clouds=smoothstep(.57,.81,vapor)*.57*overview;
vec3 glint=vec3(0.);
if(length(spherePoint)<${(R+5).toFixed(5)}){
 vec2 uv=vec2(atan(normalG.z,normalG.x),asin(clamp(normalG.y,-1.,1.)))*2.5;
 vec3 ripple=texture2D(crags,uv+vec2(tide*.004,tide*.009)).rgb;
 float facet=max(0.,dot(normalG,lightSpot));
 float fresnel=.022+.86*pow(1.-eyeCos,5.);
 float specular=pow(facet,118.)*fresnel*smoothstep(0.,.19,cosine);
 glint=vec3(.85,.938,1.)*(2.4+7.2*ripple.g)*specular;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.0018,.054,.173),.25)*(.88+.24*ripple.r);
}else{
 float ridge=smoothstep(35.,140.,length(spherePoint)-${R.toFixed(5)});
 vec3 terrain=mix(vec3(.068,.246,.117),vec3(.484,.369,.195),smoothstep(.22,.73,wisps.r));
 terrain=mix(terrain,vec3(.232,.214,.192),ridge);
 terrain=mix(terrain,vec3(.87,.928,1.),max(smoothstep(.71,.85,abs(normalG.y)),smoothstep(122.,185.,length(spherePoint)-${R.toFixed(5)})));
 diffuseColor.rgb=mix(diffuseColor.rgb,terrain*(.58+.77*wisps.b),.825*overview);
}
// Cloud tops see a little farther over the geometric horizon than sea level.
vec3 ground=diffuseColor.rgb*incidentLight(cosine)+glint;
vec3 highCloud=vec3(.9,.95,1.)*incidentLight(min(1.,cosine+.041));
vec3 radiance=mix(ground,highCloud,clouds);
float tangent=pow(1.-eyeCos,3.);
float litAir=dayColumn(cosine,146.)*(.16+.84*smoothstep(0.,.55,cosine));
vec3 airGlow=vec3(.00057,.00143,.0044)+tangent*vec3(.008,.021,.058)
            +litAir*(vec3(.0021,.0098,.025)+vec3(.079,.301,.657)*tangent);
float beamVisible=directFraction(normalG);
float solarPower=23481.07/max(1.,length(starPosition));
float shadow=mix(1.,.01+.99*beamVisible,smoothstep(-.05,.08,cosine));
diffuseColor.rgb=(radiance+airGlow)*shadow*mix(1.,solarPower*solarPower,smoothstep(.0,.16,cosine));
`)}
let edges=lines(blocks,L,0xffefd5,.92)
edges.material.onBeforeCompile=sh=>{
 sh.uniforms.source={value:solarRay}
 sh.vertexShader='uniform vec3 source; varying float daySide;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n daySide=smoothstep(-.032,.28,dot(normalize(position),source));')
 sh.fragmentShader='varying float daySide;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=daySide;\n#include <opaque_fragment>')
}
return z=>{overview.value=1-smooth(1.04,2.43,z);cities.material.uniforms.source.value=solarRay;blocks.visible=z<4.3;tiles.material.transparent=true;let alpha=1-smooth(2.55,4.25,z);tiles.material.opacity=alpha;edges.material.opacity=(.84-.703*overview.value)*alpha
if(z<3){national.visible=false;shore.visible=false}}}

function residence(p,l,i,v=i%3,region=0){
  const variant=(i+region)%3
  // The entrance lobby is a storey in its own right. The roof garden
  // sits above two, three, four or six inhabited floors.
  const floors=[0,2,3,4,6][l]
  p.trimPlan={floors,top:.622+floors*.44}
  const detail=!handheld&&p.scale.x>.68
  const b=(...args)=>shape(p,...args),milk='#f6e6cc',iron='#293b48',cedar='#ad6540',leaf='#5d8c46'
  const wall=[['#ddcbbb','#ddd9c8','#d0dfdc'],['#bc6143','#d88b59','#e6bb90'],['#eff3ed','#c8dce4','#f3e4d5']][v][variant]
  const trim=[['#216b68','#345d66','#3f6c55'],['#31516a','#67463c','#425751'],['#487073','#3f526f','#61715c']][v][variant]
  Finishes.define(p,wall,null,trim,cedar)
  b('#807967',0,.024,-.088,1.59,.092,1.31)
  b(iron,0,.324,-.088,1.6,.528,1.322)
  const planter=(x,y,z,w)=>{
   b(milk,x,y,z,w,.086,.137)
   for(let j=-1;j<=1;j++)b(j?leaf:'#82af4d',x+j*w*.3,y+.101,z,w*.218,.098,.085,sphere)
  }
  for(let sign of [-1,1]){
   glazing(p,sign*.467,.338,.58,.483,.377,0,true)
   b(milk,sign*.735,.33,.63,.093,.55,.14)
   planter(sign*.553,.143,.826,.523)
   b(iron,sign*.219,.354,.691,.036,.556,.042)
   b(lamp,sign*.231,.404,.744,.052,.136,.032)
  }
  glazing(p,0,.289,.58,.33,.426,0,true)
  b(trim,0,.567,.686,1.799,.086,.486)
  b(lamp,0,.526,.894,.755,.028,.018)
  // Keep the front walk free. Use the narrow side yards for seating and low planting.
  for(let side of [-1,1]){
   b(leaf,side*.89,.144,-.452,.124,.163,.841)
   b(iron,side*.879,.161,.352,.117,.172,.493)
   b(cedar,side*.879,.254,.352,.164,.038,.531)
   b(cedar,side*.948,.319,.352,.032,.16,.531)
   if(l>=2){
    b(iron,side*.908,.301,.825,.032,.501,.031)
    b(lamp,side*.908,.558,.825,.057,.071,.057,sphere)
    b(trim,side*.908,.631,.825,.076,.027,.076,cyl)
   }
   if(l>=3){
    b(cedar,side*.89,.49,-.539,.045,.863,.045,cyl)
    for(let j=0;j<5;j++)b(j%2?leaf:'#7f9c46',side*.894,.675+j*.104,-.547,j%2?.146:.131,.171,j%2?.205:.19,sphere)
   }
  }
  b(lamp,0,.512,.837,.474,.034,.059)
  for(let j=0;j<floors;j++){
   const y=.622+j*.44,step=v===2?Math.max(0,j-Math.max(1,floors-4))*.14:0
   const w=1.548-step,mid=-step*.46
   b(wall,mid,y+.212,-.1,w,.436,1.232)
   b(v===1?milk:trim,mid,y,-.098,w+.072,.048,1.297)
   for(let k=0;k<4;k++){
    let x=mid+(k-1.5)*w*.238
    for(const side of [-1,1])glazing(p,x,y+.231,side*.621-.1,w*.179,.269,side>0?0:Math.PI,stoneHash(i+j,k+region,side+4)>.54)
    b(iron,x,y+.212,.53,.014,.267,.012)
    const roll=stoneHash(i+region,k,j+8)
    if(roll>.28){
     const fabric=['#eadabc','#b1c7bc','#c9806b','#f2e9d7'][(i+j+k)%4]
     const width=w*(roll>.82?.066:.034)
     for(const sign of [-1,1])b(fabric,x+sign*(w*.088-width/2),y+.232,.529,width,.248,.008)
    }
   }
   for(let side of [-1,1]){
    for(let k=0;k<3;k++)glazing(p,mid+side*(w/2+.006),y+.218,-.496+k*.393,.266,.262,side*Math.PI/2,k===j%3)
   }
   let side=v===0?-1:j%2?1:-1,bw=v===2?w+.1:v===1?.782:.805
   const bx=v===2?mid:side*.366
   b(milk,bx,y+.036,.647,bw,.056,.291)
   b(iron,bx,y+.218,.779,bw,.024,.026)
   for(let k=0;k<7;k++)b(v===0?cedar:iron,bx+bw*(k-3)/6,y+.133,.778,.02,.183,.022)
   const room=(j+i+variant)%4
   if(room===0||room===3){
    planter(bx+.14,y+.109,.675,.328)
    if(detail)for(let f=0;f<3;f++)b(f%2?'#ef7669':'#ffd279',bx+.047+f*.087,y+.276,.684,.035,.035,.033,sphere)
   }else{
    b(cedar,bx+.209,y+.128,.64,.121,.122,.118)
    b(room===1?'#368064':'#9aaa4e',bx+.209,y+.264,.64,.087,.112,.082,sphere)
   }
   if(detail||j%2===0){
    b(room%2?trim:'#ca7447',bx-.209,y+.113,.65,.155,.08,.13)
    b(room%2?trim:'#ca7447',bx-.209,y+.193,.594,.155,.13,.032)
    if(detail){
     b(iron,bx-.053,y+.132,.67,.013,.146,.013,cyl)
     b(cedar,bx-.053,y+.197,.67,.084,.018,.084,cyl)
    }
   }
   if((j+i)%2===0){
    const ac=mid+w*.5
    b(milk,ac+.05,y+.111,-.303,.113,.161,.185)
    b(iron,ac+.111,y+.11,-.303,.058,.013,.058,cyl).rotation.z=Math.PI/2
    b(iron,ac+.024,y+.219,-.403,.027,.435,.028)
   }
   if(v===0&&l>=3)for(let k=0;k<5;k++)b(trim,.506+k*.06,y+.218,.602,.031,.442,.123)
   if(v===1)for(let k=0;k<2;k++)b(milk,-side*(.182+k*.366),y+.397,.553,.312,.045,.11)
   if(step>0)planter(.84-step,y+.092,-.174,.146)
  }
  const top=.622+floors*.44
  if(l===1){
   b(trim,0,top,-.1,1.692,.096,1.39)
   b(milk,-.32,top+.126,-.212,.627,.208,.54)
   for(let j=0;j<4;j++)b(iron,-.32,top+.237,-.409+j*.128,.52,.031,.066)
   return top+.26
  }
  if(v===1){
   for(let s of [-1,1])b(trim,0,top+.156,-.108+s*.346,1.765,.069,.795).rotation.x=s*.39
   for(let x of [-.533,0,.533]){
    b(milk,x,top+.169,.379,.305,.247,.252)
    glazing(p,x,top+.18,.51,.211,.145,0,true)
    b(iron,x,top+.31,.379,.363,.048,.337)
   }
   b(wall,.59,top+.336,-.309,.173,.526,.146)
  }else{
   const mid=v===2?-.19:0
   b(milk,mid,top,-.056,v===2?1.262:1.715,.09,1.471)
   b(leaf,mid,top+.053,-.056,v===2?1.15:1.582,.048,1.371)
   b(trim,mid-.211,top+.205,-.215,.534,.273,.546)
   b(iron,mid-.211,top+.352,-.215,.592,.065,.616)
   for(let j=0;j<3;j++)planter(mid+.274,top+.136,-.394+j*.382,.35)
   if(v===0&&l>=3)for(const x of [-.745,-.05]){
    b(cedar,x,top+.236,.486,.052,.357,.052)
    b(cedar,x,top+.236,-.067,.052,.357,.052)
   }
   if(v===0&&l>=3)for(let j=0;j<6;j++)b(cedar,-.745+j*.139,top+.422,.209,.079,.065,.605)
  }
  if(l===4){
   for(const s of [-1,1]){
    b(iron,(v===2?-.164:0)+s*(v===2?.49:.593),top+.33,-.438,.034,.644,.034)
    b(lamp,(v===2?-.164:0)+s*(v===2?.49:.593),top+.646,-.438,.047,.048,.047,sphere)
   }
   b(trim,0,top+.684,-.438,1.34,.054,.478)
   for(let j=-2;j<=2;j++)b('#304c68',j*.245,top+.747,-.431,.228,.046,.462).rotation.x=.12
  }
  return top+(l===4?.8:v===1?.61:.47)
 }
function zoneMenu(n){
let t=cur()
box('Зонирование','<p>Отметь район вокруг участка № '+(n+1)+'. До шести ближайших пустых участков. Разметка стоит 18 ◈. Жители застраивают при наличии спроса. Дом строится один день, офис или завод — два.</p>')
let ids=current().lots.map((p,i)=>[i,p.v.distanceTo(current().lots[n].v)]).filter(([i,d])=>!t.zones[i]&&!t.lots[i][0]&&d<current().step*2.3).sort((a,b)=>a[1]-b[1]).slice(0,6).map(a=>a[0])
for(let [k,name,rule] of [[1,'Жилая','Если свободно меньше 12 мест'],[11,'Торговая','Свыше 95 жителей на уровень рынка или 65 при высоком спросе у предпринимателей'],[10,'Промышленная','Если запас деталей ниже 30'],[4,'Деловая','Если осталось менее 10 вакансий']]){
btn(dlg,'<div>'+name+' · '+ids.length+'<br><span class=muted>'+rule+'</span></div>',async()=>{if(await act('zone',ids,k)){dlg.close();rebuild();note('Разметка района завершена')}}).disabled=!ids.length||t.cash<18}}
function workplaces(){
let t=cur(),net=E.network(t),work=E.hiring(t,net),ps=E.peopleOf(t)
let seeking=ps.filter((p,i)=>E.jobSeeker(p,work[i]??-1)).length
let local=work.filter(Number.isInteger).length
let incoming=Object.values(t.incoming||{}).reduce((sum,n)=>sum+n,0)
let open=E.stats(t,s).jobs-local-incoming
box('Рынок труда','<p>'+Math.max(0,open)+' вакансий · '+seeking+' ищут работу. Предприятия нанимают сотрудников по всему городу. Нехватка кадров снижает выпуск товаров.</p>')
E.types.forEach(([label,cost,slots],k)=>{
if(!slots)return
let count=work.filter(i=>t.lots[i][0]===k).length,total=0
t.lots.forEach(([type,l],i)=>{if(k===type&&net.access[i]&&!E.closed(t,i)){total+=l*slots;count+=t.incoming?.[i]||0}})
if(!total)return
btn(dlg,'<div>'+label+'<br><span class=muted>'+jobs[k]+'</span></div><b>'+count+' / '+total+'</b>',()=>{let i=t.lots.findIndex(x=>x[0]===k);if(!current())district(currentCell);if(!people.length)spawnPeople();residents(i)})})}


const hues=['#94f7cc','#ffb190','#c0abff','#ffd669','#86d4ff','#ff99c5']
let presence=[],networkReady=false,airways=[],routeKey='',namePins=document.createElement('div')
namePins.id='pilots';document.body.append(namePins)
const playerName=u=>s.players[u]?.nick||'Мэр '+(Object.keys(s.players).indexOf(u)+1)
const playerColor=u=>hues[Object.keys(s.players).indexOf(u)%hues.length]
const connected=u=>online?presence.includes(u):u===uid
const airKey=(a,b)=>[a,b].sort((a,b)=>a-b).join(':')
function demoWorld(){
if(online||Object.keys(s.players).length)return
let picks=[V(-.62,.25,1),V(.7,.34,1)]
let base=byId.get(0);picks.forEach((p,i)=>{
let aim=base.v.clone().addScaledVector(base.east,p.x).addScaledVector(base.south,-p.y).normalize()
let v=land.reduce((a,b)=>a.v.dot(aim)>b.v.dot(aim)?a:b)
let user='npc'+i
E.act(s,user,{op:'claim',id:v.id,k:0});s.players[user].nick=i?'Мира':'Лео';s.players[user].bot=true})
let a=s.players.npc0.ids[0],b=s.players.npc1.ids[0]
s.air={[airKey(a,b)]:{from:a,to:b}}}
function jet(){
let g=group(scene)
shape(g,'#fafcff',0,0,0,.125,.115,1.06,sphere)
for(let z of [-1,1]){
let wing=shape(g,'#e5fcff',z*.34,0,-.03,.75,.035,.18);wing.rotation.y=.35*z
shape(g,'#ff873e',z*.14,0,-.76,.32,.04,.13).rotation.y=.3*z
shape(g,'#4d6991',z*.23,-.083,.06,.075,.075,.19,sphere)}
shape(g,'#ff9047',0,.094,-.73,.043,.25,.17)
return g}
function updateFlights(){
let key=Regional.revision
if(key===routeKey)return
routeKey=key
for(let o of airways){dispose(o.line);o.jet.removeFromParent()}
airways=[]
// Use the actual timetable, direction and border checkpoints. Legacy
// air aid routes and shipping remain valid without a municipal station.
const services=Regional.lines.filter(l=>!l.b.charter)
const items=services.map(service=>({from:service.a.id,to:service.b.id,mode:service.mode,service}))
const known=new Set(items.map(({from,to,mode})=>mode+'/'+airKey(from,to)))
for(const entry of [...Object.values(s.air||{}),...Object.values(s.cargo||{})]){
 const kind=entry.mode??1,tag=kind+'/'+airKey(entry.from,entry.to)
 if(!known.has(tag)){items.push(entry);known.add(tag)}
}
for(let {from,to,mode=1,line:via,service} of items){
let a=byId.get(from).v,b=byId.get(to).v,axis=V().crossVectors(a,b).normalize(),angle=a.angleTo(b)
let points=service?.points||via?.map(i=>cells[i].v)
if(service?.points)angle=service.length/R
let at=t=>{
 t=Math.min(1,Math.max(0,t))
 if(service?.parts){
  const s=service.length*t
  const leg=service.parts.find(v=>v.hi>=s)||service.parts.at(-1)
  return mix(leg.from,leg.to,(s-leg.lo)/(leg.hi-leg.lo)).normalize().multiplyScalar(R+3)
 }
 if(points?.length>1){let u=t*(points.length-1),i=Math.min(points.length-2,Math.floor(u));return mix(points[i],points[i+1],u-i).normalize().multiplyScalar(R+3)}
 return a.clone().applyAxisAngle(axis,t*angle).multiplyScalar(R+1+(mode===1?Math.min(830,R*angle*.196)*Math.sin(pi*t):2))
}
let arr=[],steps=Math.max(96,via?.length*3||0);for(let j=0;j<steps;j++)seg(arr,at(j/steps),at((j+1)/steps))
let line=lines(scene,arr,service?.source==='halt'||service?.source==='local'?0x7cdbc5:0xffde89,.93)
let vehicle=mode===1?jet():group(scene)
if(mode===0){for(let z of [-.46,0,.46]){shape(vehicle,'#f5bd4b',0,.1,z,.19,.2,.42);shape(vehicle,'#325675',0,.12,z,.2,.075,.37)}}
if(mode===2){shape(vehicle,'#125579',0,0,0,.4,.17,1);shape(vehicle,cream,0,.16,-.31,.32,.23,.22);for(let z of [0,.24])shape(vehicle,roof,0,.14,z,.34,.11,.2)}
airways.push({line,jet:vehicle,at,axis,angle,from,to,mode,service})}}
function renderNetwork(){
updateFlights()
for(let [i,o] of airways.entries()){
 const detail=o.service?(o.mode?44:49):58
 o.line.visible=zoom<detail
 if(zoom>=detail||o.mode===0&&!o.service){o.jet.visible=false;continue}
 const timing=o.service&&Regional.phase(o.service,Regional.time())
 const t=timing?timing.fraction:(.19+ticker/16+i*.31)%1,v=o.at(t),g=o.jet
 const dir=timing?.dir||1
 const tangent=o.at(t+.003*dir).sub(o.at(t-.003*dir))
 g.position.copy(v);g.up.copy(v).normalize();g.lookAt(v.clone().add(tangent));g.scale.setScalar(Math.min(23/scale,R*o.angle*.07))
 g.visible=v.dot(center)>0||zoom<2}
let list=Object.keys(s.players),key=list.map(u=>playerName(u)+s.players[u].ids.join(',')+connected(u)).join('|')
if(key!==namePins.dataset.key){
namePins.dataset.key=key;namePins.innerHTML=''
for(let u of list)for(let i of s.players[u].ids){
let el=btn(namePins,'',()=>travel(i,190));el.dataset.town=i;el.style.setProperty('--tint',playerColor(u));el.title=title(i)
el.textContent=(s.players[u].bot?'ИИ  ':connected(u)?'●  ':'○  ')+playerName(u)}}
let used=[]
for(let el of namePins.children){
let v=byId.get(+el.dataset.town).v,[x,y]=screenPos(v)
el.hidden=(zoom<1.1&&Math.abs(x-dx)<125&&Math.abs(y-dy)<42)||zoom>180||v.dot(center)<.12||x<8||x>innerWidth-8||y<90||y>innerHeight-50
if(el.hidden)continue
let y0=y
while(used.some(a=>Math.abs(x-a[0])<99&&Math.abs(y-a[1])<29))y-=30
used.push([x,y]);el.style.left=x+'px';el.style.top=y+'px';el.style.setProperty('--length',y0-y+13+'px')}}
function players(){
box('Игроки','<p>'+(online?'Общий мир · активность за последние 20 секунд.':'Соло · Лео и Мира показывают пример воздушного маршрута.')+'</p>')
if(me()){
dlg.insertAdjacentHTML('beforeend','<input maxlength=18 id=nick placeholder="Имя на карте">')
$('#nick').value=playerName(uid)
btn(dlg,'Сохранить имя',async()=>{if(await send({op:'nickname',id:me().ids[0],n:$('#nick').value.trim()}))players()})}
for(let u in s.players){
let p=s.players[u]
dlg.insertAdjacentHTML('beforeend','<h3 style="color:'+playerColor(u)+'">'+playerName(u)+' · '+(p.bot?'ИИ':connected(u)?'в сети':'офлайн')+'</h3>')
for(let i of p.ids){
btn(dlg,title(i)+'<b>'+E.population(s.towns[i])+' чел.'+' ↗</b>',()=>travel(i,180))}}
if(!Object.keys(s.players).length)dlg.insertAdjacentHTML('beforeend','<p>Возьми управление первым городом, чтобы появиться на карте.</p>')}
function requireTown(){if(currentCell.r<0||!own()){if(me())mine();else if(currentCell.r<0)note('Выбери город на суше');else claim();return false}return true}
function skills(){
if(!requireTown())return
let t=cur(),lv=E.tier(t)
box('Развитие','<p>'+nameOf(id)+' · уровень '+lv+' из 5 · '+t.xp+' опыта. '+(lv<5?'Следующая отметка — '+[25,65,130,220][lv-1]+'.':'Максимум.')+'</p><p>Стройка +5, улучшение +9, задача или линия +12, первая сделка дня +4. Новый уровень открывает одну постоянную специализацию.</p>')
let order=E.cityOrder(t),last=t.lastOrder
let chain={1:[2,18,12],4:[19,20,21,12],7:[22,23,24,12]}[order.item]
dlg.insertAdjacentHTML('beforeend','<div class="cell">Заказ на '+order.left+' дн.<b>'+E.resources[order.item]+' · до '+order.units*order.price+' ◈/день</b>'+order.units+' ед. по '+order.price+' ◈ · отгрузка излишков со склада. Оплата в следующем бюджете.'+(last?'<br>Вчера · '+last.delivered+' ед. на '+last.delivered*last.price+' ◈':'')+'</div>')
for(let k of chain){
let n=t.lots.findIndex(l=>l[0]===k)
btn(dlg,E.types[k][0]+'<b>'+(n<0?'Построить':'Ур. '+t.lots[n][1])+'</b>',()=>{
if(n<0){dlg.close();planMenu();return}
if(!current())district(currentCell);lot(n)})}
let choices=['Полив · +5 еды за уровень фермы','Турбины · +6 энергии за уровень станции','Социальная программа · +8 счастья','Логистика · +11 монет за наземную линию']
choices.forEach((v,i)=>btn(dlg,(t.skills.includes(i)?'✓ ':'')+v,async()=>{if(await act('skill',i))skills()}).disabled=t.skills.includes(i)||lv<=t.skills.length+1)
btn(dlg,'Фестиваль · +14 опыта',async()=>{if(await act('invest'))skills()})
dlg.insertAdjacentHTML('beforeend','<p>Фестиваль требует 10 зерна, 6 деталей и 5 текстиля.</p>')
btn(dlg,'Задания города →',quests)}
// Keep a live book only for the currently mounted window. Local ticks
// and server polls share send(). A later callback must never reopen it.
function watchTrade(other){
 const bar=$('#tradeStatus'),city=id
 const stamp=()=>{
  const t=cur(),peer=s.towns[other],key=other==null?null:airKey(id,other)
  return JSON.stringify([t.day,t.cash,t.treasury?.seq,t.goods,t.output,t.inbound,
   other==null?Object.keys(s.towns).map(i=>[i,playerName(E.owner(s,i)),!!s.air?.[airKey(id,i)],s.cargo?.[airKey(id,i)]?.mode,t.routes?.includes(+i)])
    :[peer?.goods,t.visits[other]?.days,t.orders.includes(other),!!s.air?.[key],s.cargo?.[key]?.mode,t.routes?.includes(other)]])
 }
 const start=stamp()
 bar.sync=()=>{
  if(id!==city||!own()){dlg.close();return}
  if(stamp()===start)return
  const scroll=dlg.scrollTop,focus=document.activeElement?.dataset.tradeAction
  if(other==null||!s.towns[other])market()
  else partner(other)
  if(focus)dlg.querySelector('[data-trade-action="'+focus+'"]')?.focus({preventScroll:true})
  dlg.scrollTop=scroll
 }
}
function tradeStatus(t,heading,other){
 const rows=new Map()
 for(const p of t.inbound||[]){
  if(other!=null&&p.from!==other)continue
  const key=[p.from,p.k,p.due].join('/')
  if(!rows.has(key))rows.set(key,{...p,qty:0})
  rows.get(key).qty+=p.qty
 }
 const list=[...rows.values()].sort((a,b)=>a.due-b.due).map(p=>'<div class="tradeParcel"><span>'+E.goods[p.k]+' × '+p.qty+(other==null?'<small>'+nameOf(p.from)+'</small>':'')+'</span><strong>День '+p.due+'</strong></div>').join('')
 return '<section id="tradeStatus"><div><span>'+heading+'</span><strong>'+t.cash+' ◈</strong></div><small>Городская казна · День '+t.day+'</small>'+
  (list?'<section aria-live="polite"><small>В пути</small>'+list+'</section>':'')+'</section>'
}
function market(){
 if(!requireTown())return
 const t=cur(),prod=E.rate(t)
 box('Торговая палата',tradeStatus(t,nameOf(id))+'<div class="goods">'+E.goods.map((g,i)=>'<div>'+g+'<strong>'+t.goods[i]+'</strong>'+(prod[i]>0?'+':'')+prod[i]+' в день</div>').join('')+'</div><p>Зерно дают фермы, детали — заводы со сталью, текстиль — офисы и рынки. На складе по 100 мест для каждого товара. Заказанные партии уже занимают место.</p>')
 btn(dlg,'Производство и грузовые линии',logistics,'action').dataset.tradeAction='logistics'
 for(const i of Object.keys(s.towns).map(Number))if(i!==id){
  const key=airKey(id,i),mode=s.cargo?.[key]?.mode
  const label=mode===2?'Морская линия':s.air?.[key]||mode===1?'✈ Рейс':mode===0?'Поезд':t.routes?.includes(i)?'Трасса':'Связаться'
  btn(dlg,'<div>'+nameOf(i)+'<br><span class=muted>'+playerName(E.owner(s,i))+'</span></div><b>'+label+'</b>',()=>partner(i)).dataset.tradeAction='to'+i
 }
 btn(dlg,'Соседние города ↗',neighborsMenu).dataset.tradeAction='neighbors'
 btn(dlg,'Энергосеть и железная дорога',union).dataset.tradeAction='union'
 watchTrade()
}
function partner(i){
 const t=cur(),b=s.towns[i],air=s.air?.[airKey(id,i)],direct=t.routes?.includes(i),adjacent=currentCell.near.includes(byId.get(i)),regular=t.orders.includes(i)
 const days=(t.visits[i]?.days||[]).filter(d=>d>t.day-7)
 const link=air?'Авиалиния открыта.':'Помоги в три разных дня за неделю, чтобы открыть рейс. '+days.length+' / 3'+(days.includes(t.day)?' · Сегодня учтено':'')
 box(nameOf(i),tradeStatus(t,nameOf(id),i)+'<p>'+playerName(E.owner(s,i))+' · '+nation(rOf(i))+'<br>'+link+'</p>')
 const panel=$('#tradeStatus')
 function action(label,op,k){
  const button=btn(dlg,label,async()=>{
   if(!panel.isConnected||!dlg.open||button.disabled)return
   button.disabled=true
   try{await act(op,i,k)}finally{if(panel.isConnected)button.disabled=false}
  })
  button.dataset.tradeAction=op+(k?.item??'')
  return button
 }
 action('Отправить 20 ◈','aid').disabled=t.cash<20
 action(regular?'Отключить ежедневную помощь':'Включить помощь · 20 ◈ в день','order')
 if(adjacent&&!direct)action('Открыть трассу · '+E.laneCost(t)+' ◈','route')
 if(air||direct){
  const offers=E.goods.map((g,k)=>E.importOffer(s,t,i,k))
  const {via,due}=offers[0].order
  const route={sea:'Морем',rail:'Поездом',air:'Самолётом',road:'По трассе'}[via]
  dlg.insertAdjacentHTML('beforeend','<section class="tradeETA"><strong>Купить 5 ед.</strong><span>'+route+' · день '+due+'</span></section>')
  E.goods.forEach((g,k)=>{
   const {order,reason,free}=offers[k]
   const button=action('<span>'+g+'<small>'+(reason||'В продаже '+b.goods[k]+' · мест '+free)+'</small></span><b>'+order.cost+' ◈</b>','trade',order)
   button.className='tradeItem'
   button.disabled=!!reason
  })
 }
 if(air)btn(dlg,'Показать рейс ✈',()=>{dlg.close();let a=byId.get(id).v,b=byId.get(i).v;fly(mix(a,b,.5).normalize(),Math.min(130,1.5/a.angleTo(b)))}).dataset.tradeAction='view'
 btn(dlg,'← Все партнёры',market).dataset.tradeAction='all'
 watchTrade(i)
}
function addUI(){
demoWorld()
let bar=$('nav')
btn(bar,'Торговля',market)
btn(bar,'Рост',skills)
btn(bar,'Космос',()=>typeof spaceProgram==='function'&&spaceProgram(!own()),'spaceNav')
btn(bar,'Казна',openTreasury,'reserveNav')
btn(bar,'Студия',openStudio,'studioNav')

bar.setAttribute('aria-label','Управление городом')
const glyphs=["M3 21V8l6-3v16M9 21V3l8 3v15M17 11h4v10M2 21h20M12 8h1m-1 4h1m-1 4h1","M4 21V4h3v17M2 21h7M2 7h20l-4-3H4M15 7v6m-2 0h4v4h-4zM4 9l3 3-3 3 3 3","M15 20v-1a6 6 0 0 0-12 0v1M9 4a3.5 3.5 0 1 0 .01 7A3.5 3.5 0 0 0 9 4M16 5a3 3 0 0 1 0 6m1 3q5 1 5 6","M3 7h17l-4-4M21 17H4l4 4","M3 18l6-7 4 4 8-10m-6 0h6v6","M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14ZM17 3v5m-2.5-2.5h5","M20 8V6H5a2 2 0 0 1 0-4h12v4M3 4v14q0 2 2 2h15V8M21 10h-5a3 3 0 0 0 0 6h5zM16 13h.2","M3 6h13v12H3zM16 10l5-3v10l-5-3z"]
Array.from(bar.children).forEach((button,i)=>{
let label=button.textContent.replace(/^[^А-ЯA-Z]+/u,'')
button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="'+glyphs[i]+'"/></svg><span>'+label+'</span>'
button.addEventListener('click',()=>{bar.querySelector('.chosen')?.classList.remove('chosen');button.classList.add('chosen')})})
dlg.addEventListener('close',()=>{if(!dlg.open)bar.querySelector('.chosen')?.classList.remove('chosen')})
$('#mode').onclick=players
let c=$('header div');if(c)c.innerHTML='<span style="color:#95e7cf">Selene</span>'}


const {cells,land,groups,byId,sea,catchments}=planet(T),R=E.mapRadius,up=V(0,1,0),seaColor=0x0e4067
const handheld=navigator.maxTouchPoints>0||window.matchMedia?.("(pointer:coarse)")?.matches
const renderer=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,18000),ray=new T.Raycaster()
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const sun=new T.DirectionalLight(0xfff3ce,2),amb=new T.HemisphereLight(0xfbfdff,0xb7bffa,1.8)
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-37,right:37,top:37,bottom:-37,near:1,far:170});sun.shadow.normalBias=.026;sun.shadow.mapSize.setScalar(handheld?768:1536)
scene.add(sun,amb,sun.target)
// Three installs new WebGL caches on restoration. Detach the listeners
// held by live meshes *while the old context is lost*. Otherwise the next
// roadside rebuild tries to free the old terrain's buffers on the new GL.
// The scene graph, CPU arrays, texture sources and vehicle stay intact.
let graphicsPaused=false
cv.addEventListener('webglcontextlost',event=>{
 event.preventDefault()
 graphicsPaused=true
 const resources=new Set(),materials=new Set()
 function collect(o){
  if(o.isInstancedMesh)resources.add(o)
  if(o.geometry)resources.add(o.geometry)
  if(o.material){
   if(Array.isArray(o.material))for(const m of o.material)materials.add(m)
   else materials.add(o.material)
  }
  if(o.shadow?.map)resources.add(o.shadow.map)
 }
 scene.traverse(collect)
 const room=Rooms.active
 if(room){
  room.K?.scene.traverse(collect)
  for(const rt of room.views)resources.add(rt)
  room.retake=true
 }
 for(const mat of materials){
  if(!mat)continue
  resources.add(mat)
  for(const value of Object.values(mat))if(value?.isTexture)resources.add(value)
  if(mat.uniforms)for(const u of Object.values(mat.uniforms))if(u?.value?.isTexture)resources.add(u.value)
 }
 for(const res of resources)res?.dispose()
 StreetLens.reset()
})
cv.addEventListener('webglcontextrestored',()=>{
 graphicsPaused=false
 renderer.shadowMap.needsUpdate=true
 previous=performance.now()
 dirty=true;wakeWorld()
})
let zoom=1,goal=1,bearing=0,tilt=0,dx=0,dy=0,scale=1,mobile=false,center=byId.get(0).v.clone(),right=V(),north=V(),target=V(),flight=null,dirty=true,currentCell=byId.get(0),ghosts=new Map(),cache=new Map(),people=[],stamp=0,ticking=false,layer=0,auto=true
function townOf(i){if(s.towns[i])return s.towns[i]
if(ghosts.get(i)?.council?.round!==E.councilRound(s,i)){if(ghosts.size>90)ghosts.delete(ghosts.keys().next().value);ghosts.set(i,E.councilTown(s,i))}return ghosts.get(i)}
const current=()=>cache.get(id)
const mix=(a,b,t)=>a.clone().lerp(b,t),smooth=(a,b,v)=>{let t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
function mesh(parent,arr,cols,lit=false){
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
let m=new T.Mesh(g,new (lit?T.MeshLambertMaterial:T.MeshBasicMaterial)({vertexColors:true,side:T.DoubleSide}));if(lit)g.computeVertexNormals()
m.receiveShadow=lit;parent.add(m);return m}
function lines(parent,arr,color,opacity=1){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));let m=new T.LineSegments(g,new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false}));parent.add(m);return m}
function contactLayer(root,points,rgba){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 const shadow=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false}))
 shadow.material.forceSinglePass=true;shadow.renderOrder=-2;root.add(shadow)
 return shadow
}
const palette=['#65d68d','#f2ae57','#4bb8ba','#9dabeb','#f1886a','#b1d469','#e6cd70','#c698cf','#65d9b7','#57b4e7','#a3c57e','#efafae'].map(c=>new T.Color(c))
for(let [r,list] of groups.entries()){
let used=new Set(list.flatMap(c=>c.near.map(n=>n.colorIndex))),idx=(r*7+3)%12
for(let j=0;used.has(idx)&&j<12;j++)idx=(idx+5)%12
for(let c of list)c.colorIndex=idx}
const tide={value:0},lightSpot={value:V(0,0,1)}
function seaFloor(c){return c.r>=0?0:c.near.some(n=>n.r>=0)?.76:1.23+Math.min(2.7,(sea-c.h)*2)}
function edgeDepth(p){return p.cells.some(c=>c.r>=0)?0:p.cells.reduce((a,b)=>a+seaFloor(b)/3,0)}
const heights=[],feature=[],terrain=[],colors=[],borders=[],coasts=[],municipal=[],links=[],dots=[]
function tri(a,b,c,tint,P=terrain,C=colors){P.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);for(let i=0;i<3;i++)C.push(tint.r,tint.g,tint.b)}
function seg(arr,a,b){arr.push(a.x,a.y,a.z,b.x,b.y,b.z)}
for(let c of cells){
let {r,v,pts,near}=c,origin=v.clone().multiplyScalar(R)
c.origin=origin;c.first=terrain.length/3
let color=r<0?new T.Color(seaColor).lerp(new T.Color('#4fbbc2'),Math.exp((c.h-sea)*6)*.83):palette[c.colorIndex].clone().multiplyScalar(.86+Math.min(.2,c.h*.15)+rand()*.09)
if(r>=0){let tone=new T.Color(Math.abs(v.y)>.79?0xdde8e8:c.h>1.0?0x487c61:Math.abs(v.y)<.22?0x349577:0xc0ce84);color.lerp(c.snow?new T.Color(0xf5f8ff):tone,c.snow?.8:.23)}for(let j=0;j<pts.length;j++){
let a=pts[j],b=pts[(j+1)%pts.length],n=near[j]
if(r<0)heights.push(64,64,64);else heights.push(c.massif,a.cells.reduce((s,v)=>s+v.massif,0)/3,b.cells.reduce((s,v)=>s+v.massif,0)/3);
feature.push(r>=0?1:-1-seaFloor(c),r>=0?0:-1-edgeDepth(a),r>=0?0:-1-edgeDepth(b));tri(origin,a.clone().multiplyScalar(R),b.clone().multiplyScalar(R),color)
if(r>=0){
seg(n.r<0?coasts:n.r!==r?borders:municipal,a.clone().multiplyScalar(R+.19),b.clone().multiplyScalar(R+.19))
if(n.r>=0&&n.i>c.i&&c.roadLinks?.has(n.id))seg(links,v.clone().multiplyScalar(R+.28),n.v.clone().multiplyScalar(R+.28))}}
if(r>=0)dots.push(...v.clone().multiplyScalar(R+.4).toArray())}
let globe=mesh(scene,terrain,colors),national=lines(scene,borders,0xfff0c6),shore=lines(scene,coasts,0x9cffff),local=lines(scene,municipal,0xfffeed),roads=lines(scene,links,0xf8ebbd)
terrain.length=colors.length=0
globe.geometry.setAttribute('settlement',new T.Float32BufferAttribute(feature,1))
feature.length=0
const fadeMap={value:0}
let pastureMap
function terrainAtlas(){
const n=512,h=new Float32Array(n*n),data=new Uint8Array(n*n*4)
function periodic(x,y,k){
let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
a=a*a*(3-2*a);b=b*b*(3-2*b)
return blend(blend(stoneHash(i&(k-1),j&(k-1),k),stoneHash((i+1)&(k-1),j&(k-1),k),a),blend(stoneHash(i&(k-1),(j+1)&(k-1),k),stoneHash((i+1)&(k-1),(j+1)&(k-1),k),a),b)}
for(let j=0;j<n;j++)for(let i=0;i<n;i++){
let x=i/n,y=j/n,l=i+j*n
let X=x+.091*periodic(x*8,y*8,8),Y=y+.073*periodic(x*4,y*4,4)
let power=.54,r=0
for(let k=8;k<=256;k*=2){
let q=periodic(X*k+4.12,Y*k+7.9,k)
r+=power*(1-Math.abs(q*2-1));power*=.51}
h[l]=r;data[l*4]=Math.min(255,248*r)
data[l*4+2]=255*(.58*periodic(x*64,y*64,64)+.42*stoneHash(i,j,3));data[l*4+3]=255}
for(let j=0;j<n;j++)for(let i=0;i<n;i++){
let x=h[((i+1)%n)+j*n]-h[((i+n-1)%n)+j*n],y=h[i+((j+1)%n)*n]-h[i+((j+n-1)%n)*n]
data[(i+j*n)*4+1]=Math.min(255,Math.max(0,127+480*(x-y*.66)))}
let atlas=new T.DataTexture(data,n,n);atlas.wrapS=atlas.wrapT=T.RepeatWrapping;atlas.magFilter=T.LinearFilter;atlas.minFilter=T.LinearMipMapLinearFilter;atlas.generateMipmaps=true;atlas.needsUpdate=true
pastureMap=fieldAtlas(periodic,n)
return atlas}
const cragMap=terrainAtlas()
globe.geometry.setAttribute('uplift',new T.Float32BufferAttribute(heights,1))
globe.material.onBeforeCompile=sh=>{
sh.uniforms.solarRay={value:solarRay}
WaterSkin.weather(sh)
sh.uniforms.coves=Banks.coves;sh.uniforms.tide=tide;sh.uniforms.lightSpot=lightSpot;sh.uniforms.fadeMap=fadeMap;sh.uniforms.crags={value:cragMap}
sh.vertexShader='attribute float settlement,uplift; varying float zone,alt; varying vec3 loc;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nzone=settlement;alt=uplift;loc=position;')
bindSolarLight(sh,ephemeris)
sh.fragmentShader=earthShadowGLSL+surfaceLightGLSL+'uniform vec3 solarRay;uniform vec3 coves[2];varying float zone,alt; varying vec3 loc;uniform float fadeMap,tide;uniform vec3 lightSpot;uniform sampler2D crags;\n'+WaterSkin.library+'\n'+sh.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
if(zone>=0.){
vec3 n=normalize(loc);
vec2 uv=vec2(atan(n.z,n.x)*.159154943+.5,asin(n.y)*.318309886+.5)*vec2(92.,46.);
vec3 tex=texture2D(crags,uv).rgb;
float ht=alt*(.17+tex.r*1.04)*(1.-smoothstep(.4,.94,zone+.25*(tex.r-.5))*.52);
vec3 terrainColor=mix(vec3(.17,.39,.18),vec3(.044,.20,.144),smoothstep(.025,.29,ht+tex.b*.1));
terrainColor=mix(terrainColor,vec3(.249,.296,.322),smoothstep(.25,.53,ht));
terrainColor=mix(terrainColor,vec3(.89,.95,1.),smoothstep(.60,.79,ht+tex.b*.052));
terrainColor*=.32+1.16*tex.g+.19*tex.b;
terrainColor=mix(terrainColor,vec3(.84,.91,.96),smoothstep(.70,.86,abs(n.y))*.78);
terrainColor=mix(terrainColor,vec3(.56,.51,.32),smoothstep(.8,.99,zone)*.58);
diffuseColor.rgb=mix(diffuseColor.rgb,terrainColor,max(fadeMap,smoothstep(.13,.54,ht)*.94));
}else {
vec3 normalW=normalize(loc);
vec2 oceanUV=vec2(atan(normalW.z,normalW.x)/6.2831853+.5,asin(clamp(normalW.y,-1.,1.))/3.1415926+.5)*vec2(130.,65.);
float t=tide;
vec3 seaNoise=texture2D(crags,oceanUV*.53).rgb;
vec2 surfaceUV=oceanUV*2.4+seaNoise.rg*.018;
float rough=texture2D(crags,surfaceUV+vec2(t*.003,-t*.007)).r;
vec3 curl=texture2D(crags,surfaceUV*vec2(1.4,2.7)+vec2(t*.011,t*.009)+rough*.012).rgb;
float swell=texture2D(crags,surfaceUV*vec2(3.4,10.)-vec2(t*.021,t*.008)).g;
float coastNoise=texture2D(crags,oceanUV*1.6).r;
float d=-zone-1.-(.008+.134*pow(seaNoise.r,2.)+.021*coastNoise+.005*sin(tide*1.3+rough*6.));
if(fadeMap>.9){
 float nearCove=min(distance(normalW*${R.toFixed(5)},coves[0]),distance(normalW*${R.toFixed(5)},coves[1]));
 d=mix(d,max(d,-zone-1.-.004),1.-smoothstep(1.61,4.81,nearCove));
}
float depth=max(0.,d)*(.85+.28*seaNoise.b);
vec3 cobalt=vec3(.003,.043,.176),azure=vec3(.002,.259,.514),lagoon=vec3(.024,.655,.619),sand=vec3(.42,.86,.69);
vec3 water=mix(sand,lagoon,smoothstep(.0,.16,depth));
water=mix(water,azure,smoothstep(.08,.72,depth));
water=mix(water,cobalt,smoothstep(.5,2.65,depth));
water*=.79+seaNoise.r*.35+.15*(curl.g-.5);
float line=d*40.-t*1.64+rough*2.7+curl.r*1.46;
float wash=(1.-smoothstep(.01,.17,d))*(.28+.72*smoothstep(.5,1.,sin(line)));
water=mix(water,vec3(.81,1.,.94),wash*(.38+.62*curl.b));
float spark=smoothstep(.63,.89,.47*curl.g+.53*swell);
float bands=sin(d*101.+rough*7.+t*2.4);
water+=vec3(.12,.22,.19)*smoothstep(.54,1.,bands)*smoothstep(.39,.79,curl.b)*(1.-smoothstep(.01,.42,d));
float glint=pow(max(0.,dot(normalW,lightSpot)),68.);
water+=vec3(.63,.94,1.)*(spark*(.26+.7*glint)+glint*(.11+.4*curl.g));
vec3 beach=mix(vec3(.94,.77,.48),vec3(.63,.53,.33),smoothstep(-.038,.0,d));
beach*=.95+.11*curl.b;
diffuseColor.rgb=mix(beach,water,smoothstep(-.007,.006,d));
${WaterSkin.atSea}
}
float incidence=clamp(dot(normalize(loc),solarRay),-1.,1.);
vec3 twilight=incidentLight(incidence);
// District ground receives local lighting, but the water and wet sand
// remain part of the unlit globe when the camera reaches a ship.
vec3 coast=mix(vec3(.039,.071,.145),vec3(1.),smoothstep(-.19,.32,incidence));
float umbra=directFraction(normalize(loc));
diffuseColor.rgb*=mix(twilight,coast,fadeMap)*mix(1.,.025+.975*umbra,smoothstep(-.05,.08,incidence));
`)}
function mountainRange(){
 const L=[]
 for(const chain of catchments){
  const end=chain.at(-1)
  let entry
  for(let [index,c] of chain.entries()){
   const j=c.near.indexOf(c.down),exit=mix(c.pts[j],c.pts[(j+1)%c.pts.length],.5).normalize()
   const b=localPoint(c,exit),a=entry?localPoint(c,entry):b.clone().multiplyScalar(-.62)
   const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),perp=V(-dz/len,0,dx/len)
   const middle=mix(a,b,.5),sign=middle.dot(perp)<0?-1:1
   const bend=sign*Math.max(0,b.length()*.44-Math.abs(middle.dot(perp)))
   const path=[]
   for(let i=0;i<=48;i++){
    const t=i/48,curve=Math.sin(Math.PI*t)
    let v=mix(a,b,t).addScaledVector(perp,curve*(bend+len*.047*Math.sin(t*11+c.i)))
    path.push(v)
    if(i&&i%4===0)seg(L,globalPoint(c,path[i-4]).multiplyScalar(R+1),globalPoint(c,v).multiplyScalar(R+1))
   }
   c.river={path,previous:chain[index-1]?.i,source:index===0,mouth:c===end,start:entry,end:exit,width:1.25+Math.min(1.35,Math.sqrt(c.flow)*.22)}
   if(c.river.mouth)WaterSkin.open(c)
   entry=exit
  }
 }
 const r=lines(scene,L,0x50bbd7,.86)
 return z=>{r.visible=z>2.55&&z<56;r.material.opacity=smooth(2.55,4.3,z)*(1-smooth(25,56,z))}}
function groundDetail(mat,winter=false,district=null){
mat.customProgramCacheKey=()=>'selene_ground_v16'
mat.onBeforeCompile=sh=>{
SnowWorld.boundary(sh,district,winter)
StreetAtlas.bind(sh)
sh.uniforms.stoneMap={value:SurfaceKit.texture()};sh.uniforms.grassTex={value:pastureMap};sh.uniforms.crags={value:cragMap};sh.uniforms.solarRay={value:solarRay}
sh.uniforms.aggregateMap={value:SurfaceKit.paving()};sh.uniforms.pondTime=tide
Climate.bind(sh);Object.assign(sh.uniforms,SurfaceKit.envUniforms)
sh.vertexShader='attribute vec3 street;varying vec3 groundEast,groundSouth;varying vec2 roadPoint;varying vec3 roadUV;varying vec3 wPos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngroundEast=normalize(normalMatrix[0]);groundSouth=normalize(normalMatrix[2]);roadPoint=position.xz;roadUV=street;wPos=(modelMatrix*vec4(position,1.)).xyz/length(modelMatrix[0].xyz);')
sh.fragmentShader=Climate.wetLibrary+SurfaceKit.envCode+'uniform float pondTime;uniform sampler2D aggregateMap;varying vec3 groundEast,groundSouth;varying vec2 roadPoint;varying vec3 roadUV;varying vec3 wPos;uniform sampler2D crags,grassTex,stoneMap;uniform vec3 solarRay;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
vec3 upD=normalize(wPos);
vec3 bw=pow(abs(upD),vec3(4.));
bw/=max(bw.x+bw.y+bw.z,1e-4);
float gA=texture2D(crags,wPos.xz*.048).b*bw.y+texture2D(crags,wPos.xy*.048).b*bw.z+texture2D(crags,wPos.zy*.048).b*bw.x;
float gB=texture2D(crags,wPos.xz*.16).b*bw.y+texture2D(crags,wPos.xy*.16).b*bw.z+texture2D(crags,wPos.zy*.16).b*bw.x;
bool fieldMask=roadUV.z<.5;
vec3 upField=upD;
${meadowShader}
// Map a small set of surface types in the existing pavement batch.
// fwidth fades mortar joints before they can alias in a distant view.
float kind=roadUV.z;
vec4 aggregate=texture2D(stoneMap,roadPoint*1.54)-.5;
vec4 weathering=texture2D(stoneMap,roadPoint*.32)-.5;
float fine=1.-smoothstep(.007,.044,max(fwidth(roadPoint.x),fwidth(roadPoint.y)));
float paintMask=smoothstep(.46,.76,diffuseColor.r)*smoothstep(.47,.76,diffuseColor.g);
float polish=0.;
vec2 roughSlope=.103*aggregate.ba;
if(kind>6.5){
 // A shallow bed, still deeper water and wind ripples use the same
 // filtered stone textures as the street. Ice keeps a quiet surface.
 float shore=smoothstep(.73,1.,roadUV.x+.131*weathering.r+.034*aggregate.b);
 float wave=sin(21.*roadPoint.x+33.*roadPoint.y+1.63*pondTime+weathering.g*9.)
           +sin(36.*roadPoint.x-52.*roadPoint.y+pondTime+aggregate.b*3.);
 float wind=(1.-shore)*(1.-roadUV.y)*fine;
 vec3 bed=mix(vec3(.014,.135,.153),vec3(.084,.286,.235),smoothstep(.18,.91,roadUV.x+.218*weathering.r));
 vec3 shallows=mix(bed,vec3(.19,.176,.084)+.23*aggregate.rrr,shore);
 diffuseColor.rgb=mix(shallows,diffuseColor.rgb,roadUV.y)*(.977+.23*weathering.g+.052*wave*wind);
 roughSlope=.027*aggregate.ba+.071*wind*vec2(wave,weathering.r*1.6);
 polish=(1.-.74*shore)*(.88-.3*roadUV.y);
}else if(kind>.5){
 vec4 concrete=texture2D(aggregateMap,roadPoint*7.29)-.5;
 vec2 uv=roadUV.xy;
 float footprint=max(fwidth(uv.x),fwidth(uv.y));
 if(kind>4.5){
  vec2 stud=fract(uv/.018)-.5;
  diffuseColor.rgb*=1.+(1.-smoothstep(.003,.012,footprint))*(.21-.48*smoothstep(.22,.32,length(stud)));
 }else if(kind<1.5){
  // Two wheel paths per lane, compacted bitumen and occasional larger
  // grains. Everything in road units, with derivative-filtered markings.
  float pitch=.177;
  float strip=abs(fract((uv.y+aggregate.r*.003)/pitch)-.5);
  float wear=(1.-step(1.15,kind))*(1.-smoothstep(.041,.289,strip))*(1.-smoothstep(.025,.142,footprint));
  vec4 chips=texture2D(aggregateMap,roadPoint*4.26+.051*weathering.rg)-.5;
  float grit=.52*aggregate.g+.318*aggregate.r+.48*weathering.r+.156*(grain-.5);
  float specks=smoothstep(.164,.359,concrete.r)*.203;
  // Subtle dark binder and occasional lighter chips, all world locked.
  vec3 stone=mix(vec3(.937,.963,1.01),vec3(1.08,1.014,.948),clamp(.55+weathering.g+chips.r,0.,1.));
  diffuseColor.rgb*=stone*(1.+grit+fine*(.885*concrete.r+.61*chips.r+specks)-.13*wear);
  diffuseColor.rgb+=vec3(.007,.006,.005)*smoothstep(.07,.255,weathering.r);
  roughSlope=concrete.ba*.233+aggregate.ba*.084;
  polish=(.74+.41*wear+aggregate.r*.23)*(1.-smoothstep(.025,.125,footprint));
 }else{
  // Metric slabs with a staggered joint, sand in the recess, a soft
  // chamfer lit on the side facing the sun, and weathered slab corners.
  vec2 cell=kind<2.5?vec2(.079,.04):kind<3.5?vec2(.047,.024):vec2(.058,.032);
  vec2 q=(uv+concrete.ba*.00028+aggregate.rg*.00034)/cell;
  q.x+=.5*mod(floor(q.y),2.);
  vec2 inset=min(fract(q),1.-fract(q))*cell;
  float seam=min(inset.x,inset.y);
  float aa=max(.00013,footprint*.57);
  float detail=1.-smoothstep(.0048,.024,footprint);
  vec2 slab=floor(q);
  float tone=fract(52.982*fract(dot(slab,vec2(.06711056,.00583715))));
  float gap=1.-smoothstep(.00047-aa,.00049+aa,seam);
  float bevel=(1.-smoothstep(.00047,.00171+aa,seam))*(1.-gap);
  float corner=1.-smoothstep(.0,.005+aa,length(inset));
  float edge=dot(sign(vec2(.5)-fract(q)),step(inset,inset.yx));
  float stain=1.-smoothstep(.0,.0056+aa,seam);
  float pigment=(tone-.5)*.159-.489*gap+.157*edge*bevel-.073*stain-.122*corner;
  diffuseColor.rgb*=1.+detail*pigment+.202*aggregate.r+.206*weathering.r+fine*(.27*aggregate.g+.61*concrete.g);
  diffuseColor.rgb*=mix(vec3(.929,.971,1.016),vec3(.995,.99,.944),tone);
  diffuseColor.rgb+=vec3(.012,.009,.005)*detail*smoothstep(.09,.32,concrete.r);
  roughSlope=vec2(concrete.ba)*.129+aggregate.ba*.072;
 }
}else if(paintMask>.01){
 diffuseColor.rgb*=1.-paintMask*(.088+.127*weathering.r+.13*aggregate.r+.211*aggregate.g+fine*.127*smoothstep(.13,.33,aggregate.g));
}
float skyExposure=kind>6.5?0.:1.;
${Climate.film}
float snowMix=snowCover(roadPoint)*skyExposure;
if(snowMix>.001){
 vec3 dryRoad=diffuseColor.rgb;
 vec2 drySlope=roughSlope;
 float dryGloss=polish;
 ${SnowWorld.street}
 diffuseColor.rgb=mix(dryRoad,diffuseColor.rgb,snowMix);
 polish=mix(dryGloss,polish,snowMix);
 roughSlope=mix(drySlope,roughSlope,snowMix);
}
`).replace('#include <normal_fragment_maps>',`
 #include <normal_fragment_maps>
 normal=normalize(normal+(roughSlope.x*groundEast+roughSlope.y*groundSouth)*fine*(.77+.36*closeTextures));
`).replace('#include <opaque_fragment>',`
 if(polish>.01){
  vec3 toEye=normalize(vViewPosition);
  float grazing=pow(1.-clamp(abs(dot(toEye,normal)),0.,1.),4.);
  float day=smoothstep(-.085,.197,dot(upD,solarRay));
  float glimmer=pow(max(0.,dot(reflect(-toEye,normal),mat3(viewMatrix)*solarRay)),78.);
  float mask=polish*(.83+.24*aggregate.r+.39*weathering.r);
  outgoingLight+=vec3(.66,.798,1.)*mask*grazing*(.003+.026*day);
  outgoingLight+=mask*glimmer*day*vec3(.253,.167,.101);
 }
 ${Climate.mirror}
 `+WaterSkin.beach('roadUV.z')).replace('#include <dithering_fragment>',`
 #include <dithering_fragment>
 if(wetCapture>.5)gl_FragColor.a=1.-.83*lensFilm;`)}}
function rockDetail(mat,lake,winter=false,district=null){
mat.customProgramCacheKey=()=>'selene_rock_v16'
mat.onBeforeCompile=sh=>{
SnowWorld.boundary(sh,district,winter)
StreetAtlas.bind(sh)
sh.uniforms.stoneMap={value:SurfaceKit.texture()};sh.uniforms.grassTex={value:pastureMap};sh.uniforms.crags={value:cragMap};sh.uniforms.solarRay={value:solarRay}
sh.uniforms.tide=tide;sh.uniforms.lightSpot=lightSpot
WaterSkin.weather(sh)
sh.uniforms.sandNight=glazingNight;sh.uniforms.lakeCapture=Climate.props.wetCapture
sh.uniforms.lakeBox={value:lake?new T.Vector4(lake.center.x,lake.center.z,lake.rx,lake.rz):new T.Vector4(0,0,1,1)}
sh.uniforms.lakeShape={value:lake?new T.Vector4(lake.axis.x,lake.axis.z,lake.phase,lake.lobes):new T.Vector4()}
sh.vertexShader='attribute vec3 basinUV;varying float basinScale;varying vec3 basin;varying vec3 hill,wPos,vNormalW;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbasin=basinUV;hill=position;basinScale=length(modelMatrix[0].xyz);\nwPos=(modelMatrix*vec4(position,1.)).xyz/basinScale;\nvNormalW=normalize(mat3(modelMatrix)*normal);')
sh.fragmentShader='uniform float tide;uniform vec3 lightSpot;uniform float sandNight,lakeCapture;uniform vec4 lakeShape,lakeBox;varying float basinScale;varying vec3 basin;varying vec3 hill,wPos,vNormalW;uniform sampler2D crags,grassTex,stoneMap;uniform vec3 solarRay;\n'+WaterSkin.library+'\n'+sh.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
vec3 upDir=normalize(wPos);
vec3 sNorm=normalize(vNormalW);
if(dot(sNorm,upDir)<0.)sNorm=-sNorm;
vec3 bw=pow(abs(sNorm),vec3(4.));
bw/=max(bw.x+bw.y+bw.z,1e-4);
float gA=texture2D(crags,wPos.xz*.048).b*bw.y+texture2D(crags,wPos.xy*.048).b*bw.z+texture2D(crags,wPos.zy*.048).b*bw.x;
float gB=texture2D(crags,wPos.xz*.16).b*bw.y+texture2D(crags,wPos.xy*.16).b*bw.z+texture2D(crags,wPos.zy*.16).b*bw.x;
vec3 untextured=diffuseColor.rgb;
bool fieldMask=true;
vec3 upField=sNorm;
${meadowShader}
vec3 a=texture2D(crags,wPos.xz*.016).rgb*bw.y+texture2D(crags,wPos.xy*.016).rgb*bw.z+texture2D(crags,wPos.zy*.016).rgb*bw.x;
vec3 b=texture2D(crags,wPos.xz*.072).rgb*bw.y+texture2D(crags,wPos.xy*.072).rgb*bw.z+texture2D(crags,wPos.zy*.072).rgb*bw.x;
vec3 d=texture2D(crags,wPos.xz*.24).rgb*bw.y+texture2D(crags,wPos.xy*.24).rgb*bw.z+texture2D(crags,wPos.zy*.24).rgb*bw.x;
float v=hill.y+.5*dot(hill.xz,hill.xz)/${R.toFixed(5)};
float slope=1.-clamp(dot(sNorm,upDir),0.,1.);
float rockEdge=v+1.35*(a.r-.5)+.55*(b.r-.5)+slope*4.2;
float scree=smoothstep(1.15,2.35,rockEdge);
float rock=smoothstep(1.95,3.25,rockEdge);
float strata=.5+.5*sin(v*3.6+a.r*7.2+b.r*2.4);
float relief=clamp(.5+(a.g-.5)*1.25+(b.g-.5)*.75+(d.g-.5)*.45,0.,1.);
vec3 alpineTint=mix(vec3(.90,.94,1.04),vec3(1.08,1.05,.98),relief);
float latShift=abs(upDir.y)*2.8+smoothstep(.68,.84,abs(upDir.y))*3.6;
float edge=v+latShift+1.45*(a.r-.45)+.78*b.r+.3*(d.r-.5)-slope*1.65;
vec3 col=mix(diffuseColor.rgb,untextured,smoothstep(.35,2.4,v+slope*2.));
vec3 screeTone=mix(vec3(.38,.43,.39),vec3(.50,.52,.49),a.b);
vec3 rockTone=mix(vec3(.23,.27,.32),vec3(.56,.58,.61),clamp(.22+.46*a.r+.24*strata+.22*(d.r-.5),0.,1.));
col=mix(col,screeTone,scree*.55*(1.-rock));
col=mix(col,rockTone,rock*(1.-smoothstep(5.5,6.8,edge)*.72)*.88);
float snowCap=smoothstep(5.55,6.35,edge)*(1.-smoothstep(.38,.68,slope));
vec3 snowTone=mix(vec3(.80,.87,.94),vec3(.95,.98,1.),relief);
col=mix(col,snowTone,snowCap*.82);
vec3 alpineCol=col*alpineTint*(.94+.12*a.b+.08*b.b+.24*rock*(d.g-.5));
float mtnBlend=smoothstep(.72,2.15,v+slope*2.8);
// Bedding dips across the face of the ridge. Sheltered hollows
// retain snow below the crest, wind-scoured ribs expose the rock.
if(mtnBlend>.01){
 float exposure=clamp(.57+.84*(relief-.5)+.51*(b.b-.5),0.,1.);
 float line=v*3.79+dot(hill.xz,vec2(.22,.34))+3.16*a.r+1.75*b.r+.78*d.r;
 float brk=.5+.5*sin(line+.87*sin(line*.475));
 float fracture=(1.-smoothstep(.022,.23,brk))*(1.-smoothstep(.44,2.4,fwidth(line)));
 float stone=scree*(1.-snowCap);
 float ravine=smoothstep(.49,.95,1.-exposure)*(.26+.74*scree);
 vec3 sunlight=mix(vec3(.79,.853,.99),vec3(1.13,1.06,.973),exposure);
 alpineCol*=mix(vec3(1.),sunlight,stone*.87)*(1.-stone*fracture*.185-ravine*.207);
 float shelter=smoothstep(4.46,5.88,edge+(1.-exposure)*.83-.56*slope);
 float residue=shelter*(1.-snowCap)*(1.-smoothstep(.215,.5,slope));
 alpineCol=mix(alpineCol,mix(vec3(.52,.665,.802),snowTone,exposure),residue*(.22+.62*(1.-exposure)));
 float haze=smoothstep(32.,132.,length(vViewPosition))*.22;
 alpineCol=mix(alpineCol,vec3(.379,.474,.576),haze);
}
diffuseColor.rgb=mix(col,alpineCol,mtnBlend);
float snowMix=snowCover(hill.xz);
if(snowMix>.001){
 vec3 dryHills=diffuseColor.rgb;
 ${SnowWorld.ridge}
 diffuseColor.rgb=mix(dryHills,diffuseColor.rgb,snowMix);
}
// Interpolate sector coordinates across the terrain, keeping banks sharp at street zoom.
// Dry sand is blended after direct light, against the adjacent ocean.
float lakeMask=0.;
if(basin.z>.5){
 vec2 q=hill.xz-lakeBox.xy;
 vec2 p=vec2(dot(q,lakeShape.xy),dot(q,vec2(-lakeShape.y,lakeShape.x)))/lakeBox.zw;
 float angle=atan(p.y,p.x+1e-7),phase=lakeShape.z;
 float distWater=length(p)*(1.+(.043+.071*abs(sin(phase)))*sin(lakeShape.w*angle+phase)+.081*cos(2.*angle-phase)+.032*sin(7.*angle+phase));
 ${WaterSkin.atLake}
}
`).replace('#include <opaque_fragment>',WaterSkin.beach('basin.z')).replace('#include <dithering_fragment>',`
 #include <dithering_fragment>
 if(lakeCapture>.5&&lakeMask>.001)gl_FragColor.a=1.-lakeMask;
`)}}


let dg=new T.BufferGeometry();dg.setAttribute('position',new T.Float32BufferAttribute(dots,3))
let pins=new T.Points(dg,new T.PointsMaterial({color:0xffedbd,sizeAttenuation:false,size:3,transparent:true,depthWrite:false}));scene.add(pins)
let halo=new T.Mesh(new T.SphereGeometry(R*1.084,112,72),new T.ShaderMaterial({
 side:T.BackSide,transparent:true,depthWrite:false,uniforms:{raySun:{value:V()}},
 vertexShader:`varying vec3 v;void main(){v=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v;uniform vec3 raySun;
 void main(){
  float mu=dot(v.xy/max(.0001,length(v.xy)),(viewMatrix*vec4(raySun,0.)).xy);
  float daylight=smoothstep(-.133,.48,mu);
  vec3 hue=mix(vec3(.116,.255,.54),vec3(.255,.696,1.),daylight);
  gl_FragColor=vec4(hue,pow(clamp(-v.z/.39,0.,1.),3.65)*(.136+.634*daylight));
 }`
}));scene.add(halo)
function clip(poly,x,z,d){
let out=[],a=poly.at(-1);if(!a)return out
let f=a.x*x+a.z*z-d
for(let b of poly){let h=b.x*x+b.z*z-d;if((f<=0)!=(h<=0))out.push(mix(a,b,f/(f-h)));if(h<=0)out.push(b);a=b;f=h}return out}
function localPoint(c,v){let k=R/v.dot(c.v);return V(k*v.dot(c.east),0,k*v.dot(c.south))}
function globalPoint(c,v){return c.origin.clone().addScaledVector(c.east,v.x).addScaledVector(c.south,v.z).normalize()}
function surface(p,y=0){return V(p.x,y+.075-(p.x*p.x+p.z*p.z)/(2*R),p.z)}
// Precompute the exact same parcels and starter roads as the server. Only
// numeric references cross the worker boundary (the live graph is cyclic).
function makeStreetWorker(){
self.onmessage=({data:{c,lots,round}})=>{
for(let v of [c.v,c.east,c.south,...c.pts])Object.setPrototypeOf(v,THREE.Vector3.prototype)
let d=streetMap(THREE,Engine,c),starter=lots?Engine.starter({lots},Engine.streetGraph(d)):null
let ids=p=>p.map(n=>n.num??[n.x,n.z])
postMessage({id:c.id,round,step:d.step,coreNodes:d.coreNodes,coreLots:d.coreLots,poly:ids(d.poly),city:ids(d.city),starter,
nodes:d.nodes.map(n=>[n.x,n.z,...ids(n.neighbors)]),lots:d.lots.map(p=>[p.v.x,p.v.z,p.order,p.trim,p.fit,...ids(p.cell)]),
edges:d.edges.filter(e=>!e[2]).map(([a,b])=>[a.num,b.num]),highways:d.highways.map(ids),optional:d.optional.map(ids)})}}
let prepared=new Map(),streetWorker=null,pendingStreet=null,workerFailed=false
function primeStreets(c){
if(!c||c.r<0||workerFailed||pendingStreet!=null||prepared.has(c.id)||cache.has(c.id))return
function fallback(err){console.error(err?.message||err);streetWorker?.terminate();pendingStreet=null;streetWorker=null;workerFailed=true}
try{
if(!streetWorker){
// Reuse the self-contained bundle; file:// and GitHub Pages need no imports.
let source=Array.from(document.scripts).filter(el=>el.hasAttribute('data-sim')).map(el=>el.textContent).join('\n;\n')
let url=URL.createObjectURL(new Blob([source,'\n;(',makeStreetWorker.toString(),')()'],{type:'text/javascript'}))
streetWorker=new Worker(url);URL.revokeObjectURL(url)
streetWorker.onerror=fallback
streetWorker.onmessage=({data})=>{
pendingStreet=null
if(!cache.has(data.id))prepared.set(data.id,data)
if(prepared.size>24)prepared.delete(prepared.keys().next().value)
primeStreets(jobsQueue.find(([p,k])=>!k&&!prepared.has(p.id)&&!cache.has(p.id))?.[0])}}
pendingStreet=c.id
let {id,i,r,v,east,south,pts,roadLinks}=c
streetWorker.postMessage({round:E.councilRound(s,id),c:{id,i,r,v:v.clone(),east:east.clone(),south:south.clone(),pts:pts.map(p=>p.clone()),roadLinks,near:c.near.map(({id,i,r})=>({id,i,r}))},lots:s.towns[id]?null:townOf(id).lots})
}catch(err){fallback(err)}}
function takeStreets(c){
let data=prepared.get(c.id)
if(!data)return streetMap(T,E,c)
prepared.delete(c.id)
let nodes=data.nodes.map(([x,z],num)=>Object.assign(V(x,0,z),{num}))
let decode=a=>a.map(n=>typeof n==='number'?nodes[n]:V(n[0],0,n[1]))
nodes.forEach((p,i)=>p.neighbors=decode(data.nodes[i].slice(2)))
let ps=data.lots.map(([x,z,order,trim,fit,...ids])=>({v:V(x,0,z),order,trim,fit,cell:decode(ids),gate:nodes[ids[0]]}))
let edges=data.edges.map(decode),highways=data.highways.map(decode)
for(let path of highways)for(let j=1;j<path.length;j++)edges.push([path[j-1],path[j],true])
return {c,coreNodes:data.coreNodes,coreLots:data.coreLots,nodes,ps,lots:ps,edges,highways,optional:data.optional.map(decode),poly:decode(data.poly),city:decode(data.city),step:data.step,buildings:null,starter:data.starter,starterRound:data.round}}


function drain(iter){let r;do{r=iter.next()}while(!r.done);return r.value}
function district(c){return cache.get(c.id)||drain(districtSteps(c))}
function* districtSteps(c,streets=null,round=0,streaming=false,rehearsal=null){
let town=rehearsal||townOf(c.id),tile=E.groundMap(town,rehearsal?undefined:takeStreets(c))
if(rehearsal)tile.rehearsal=town
if(streets){tile.starter=streets;tile.starterRound=town.council?.round;tile.replanned=round}
for(let [j,n] of c.near.entries())if(town.routes?.includes(n.id)&&tile.optional[j]){let path=tile.highways[j]=tile.optional[j];tile.edges.push([path.at(-2),path.at(-1),true])}
let root=group(scene,...c.origin.toArray());root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(c.east,c.v,c.south))
tile.root=root
root.visible=false
let initial=signature(town)
fitRiver(tile,town)
// A paint job yields between land, kerbs and road markings. A map layer
// can close while another district is half-built. Use one view throughout,
// never the selected city's service colours for its neighbours.
const editor=!rehearsal&&tool?.id===c.id&&!GridDesk.active?tool:null
const work=paint(tile,town,editor,editor?lens:'',streaming)
if(!streaming)yield* work
else while(!work.next().done){const saved=seed;yield;seed=saved}
if(tile.moreStreets){
 dispose(root)
 if(!rehearsal&&(cache.has(c.id)||initial!==signature(townOf(c.id)))){dirty=true;return cache.get(c.id)}
 return yield* districtSteps(c,tile.moreStreets,round+1,streaming,rehearsal)
}
estuary(tile)
if(rehearsal){root.removeFromParent();return tile}
if(cache.has(c.id)||initial!==signature(townOf(c.id))){dispose(root);dirty=true;return cache.get(c.id)}
cache.set(c.id,tile);connectNearby(tile);root.visible=zoom>32;syncTileRoutes(tile);return tile}
function route(a,b){
if(a===b)return [a]
let q=[a],from=new Map([[a,null]])
for(let i=0;i<q.length;i++){let u=q[i];if(u===b)break
for(let v of u.neighbors)if(!from.has(v)){from.set(v,u);q.push(v)}}
if(!from.has(b))return [a,b]
let path=[];for(let v=b;v;v=from.get(v))path.unshift(v);return path}
function segPointDist(ax,az,bx,bz,px,pz){
let dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz
let t=l2>1e-8?Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/l2)):0
return Math.hypot(px-(ax+dx*t),pz-(az+dz*t))}
function simplifySafe(pts,tol,obstacles,clearR,addition){
if(pts.length<3)return pts.map(p=>p.clone())
function dp(i0,i1){
if(i1-i0<=1)return [i0,i1]
let ax=pts[i0].x,az=pts[i0].z,bx=pts[i1].x,bz=pts[i1].z
let maxD=-1,maxIdx=-1
for(let k=i0+1;k<i1;k++){let d=segPointDist(ax,az,bx,bz,pts[k].x,pts[k].z);if(d>maxD){maxD=d;maxIdx=k}}
let blocked=false
if(clearR>0)for(let o of obstacles){
 if(segPointDist(ax,az,bx,bz,o.x,o.z)>=clearR)continue
 // A new building behind the fixed junction cannot obstruct the
 // outgoing chord. Subdividing it would shift the entire rural road.
 if(!i0&&(o.x-ax)*(bx-ax)+(o.z-az)*(bz-az)<=0&&addition(o))continue
 blocked=true;break
}
if(!blocked&&maxD<=tol)return [i0,i1]
let sp=(maxIdx>i0&&maxIdx<i1)?maxIdx:Math.floor((i0+i1)/2)
let left=dp(i0,sp),right=dp(sp,i1)
return [...left.slice(0,-1),...right]}
return dp(0,pts.length-1).map(i=>pts[i].clone())}
function filletPolyline(pts,maxR,segs=4){
if(pts.length<3)return pts.map(p=>p.clone())
let out=[pts[0].clone()]
for(let k=1;k<pts.length-1;k++){
let a=pts[k-1],p=pts[k],b=pts[k+1],d1=a.distanceTo(p),d2=p.distanceTo(b)
if(d1<1e-4||d2<1e-4)continue
let dot=((p.x-a.x)*(b.x-p.x)+(p.z-a.z)*(b.z-p.z))/(d1*d2)
if(dot>.992){out.push(p.clone());continue}
let r=Math.min(maxR,d1*.36,d2*.36)
let S=p.clone().lerp(a,r/d1),E=p.clone().lerp(b,r/d2)
out.push(S)
for(let s=1;s<=segs;s++){let t=s/segs,mt=1-t
out.push(V(mt*mt*S.x+2*mt*t*p.x+t*t*E.x,0,mt*mt*S.z+2*mt*t*p.z+t*t*E.z))}}
out.push(pts.at(-1).clone());return out}
// A small deflection on every chord can add up to a hairpin within
// one wheelbase. Round the actual centre line shared by the mesh,
// kerbs, bridges and drivers. Leave the city entrance and border fixed.
function relaxHighway(tail,step,obstacles){
 if(tail.length<3)return false
 const d=[0]
 for(let i=1;i<tail.length;i++)d.push(d[i-1]+tail[i].distanceTo(tail[i-1]))
 const length=d.at(-1)
 if(length<1.66)return false
 function at(s){
  let i=1
  while(i<d.length-1&&d[i]<s)i++
  return mix(tail[i-1],tail[i],(s-d[i-1])/Math.max(1e-7,d[i]-d[i-1]))
 }
 let worst=.48,mid
 for(let k=1;k<tail.length-1;k++){
  const s=d[k],p=tail[k]
  if(s<1.55||length-s<.09)continue
  const turn=r=>p.clone().sub(at(s-r)).normalize().dot(at(s+r).sub(p).normalize())
  // A short S can be almost straight over the longer interval.
  const score=Math.min(turn(.15)+.035,turn(.26),turn(.5)+.32)
  if(score<worst){worst=score;mid=s}
 }
 if(mid==null)return false
 const gap=(a,b,p)=>segPointDist(a.x,a.z,b.x,b.z,p.x,p.z)
 // Keep a full pavement on the inside of the arc. A tight switchback
 // may need a longer approach than an ordinary elbow.
 const width=roadHalf(step,2)+step*walkRatio
 let best,room=0
 for(const radius of [.96,1.33,1.88,2.4,.62,.34]){
  const lo=Math.max(1.08,mid-radius),hi=Math.min(length-.044,mid+radius)
  const a=at(lo),b=at(hi)
  if(a.distanceTo(b)<(hi-lo)*.262)continue
  const u=a.clone().sub(at(lo-.035)).normalize(),v=at(hi+.035).sub(b).normalize()
  const handle=.38+.146*smooth(-.78,-.08,u.dot(v))
  const curve=new T.CubicBezierCurve3(a,a.clone().addScaledVector(u,handle*(mid-lo)),
   b.clone().addScaledVector(v,handle*(mid-hi)),b)
  const path=curve.getPoints(Math.max(6,Math.ceil((hi-lo)/.105)))
  const from=d.findIndex(x=>x>lo-.035),to=d.findIndex(x=>x>hi+.035)
  if(from<1||to<0)continue
  let min=Infinity
  for(let i=1;i<path.length-1;i++){
   const x=path[i-1],p=path[i],z=path[i+1]
   const area=Math.abs((p.x-x.x)*(z.z-x.z)-(p.z-x.z)*(z.x-x.x))
   if(area>1e-8)min=Math.min(min,p.distanceTo(x)*p.distanceTo(z)*x.distanceTo(z)/(2*area))
  }
  if(min<=room)continue
  // Do not cut across a lot on the inside of the turn.
  if(obstacles.some(o=>{
   if(o.distanceToSquared(tail[from])>49)return false
   let limit=step*.448
   for(let k=from;k<=to;k++)limit=Math.min(limit,gap(tail[k-1],tail[k],o))
   return path.some((q,k)=>k&&gap(path[k-1],q,o)<limit-.004)
  }))continue
  best={from,to,path};room=min
  if(min>width*1.18)break
 }
 if(!best)return false
 tail.splice(best.from,best.to-best.from,...best.path)
 return true
}
// Reconstruct the shared gate in one frame even for an independently
// generated or cached neighbour. Keep a straight approach on both sides.
function sharedGate(c,j){
let n=c.near[j],owner=c.i<n.i?c:n,k=owner===c?j:n.near.indexOf(c)
let seed=Math.sin(Math.min(c.i+11,n.i+11)*217.13+Math.max(c.i+11,n.i+11)*91.7)*43182.328
let point=mix(owner.pts[k],owner.pts[(k+1)%owner.pts.length],.19+.62*(seed-Math.floor(seed))).normalize()
return localPoint(c,point)}
// The planet is fictional. This cluster of capitals around Sarlia shares a palette.
const terracottaCountries=new Set([3,8,21,43,48,55,69,86,93,109,117,119,120,129,135,153,154,179,208])
function cafeStyle(c){
 return cityStyle(c.r)==='C'?1:nationalStyle(c).style>=3?0:2
}
function cityStyle(region){return terracottaCountries.has(region)?'C':'B'}
const streetPalette={
 B:{road:'#414853',walk:'#bfb4a6',stone:'#e3dbca',edge:'#837e77',accent:'#d7a64e'},
 C:{road:'#5c697d',walk:'#eacd9f',stone:'#ffe6bd',edge:'#ae8568',accent:'#cc795a'}
}
const streetHalf=[0,.083,.095,.1175],walkRatio=.073
// The city grid can compress in small counties. Keep enough asphalt for
// the wheelbase of a bus at a painted bend, without resizing a vehicle.
const roadUnit=step=>Math.max(step,3.06)
const roadHalf=(step,lv)=>streetHalf[lv]*(lv===1?step:roadUnit(step))
// Resolve the remaining narrow forks against the approaching streets.
// Only clip raised street furniture. Retain the full flush paving layer,
// curb edges and their texture coordinates outside the running lanes.
function trimKerbs(tails,fallback,P,C,uv,limit,tints){
 if(!tails.length)return uv
 const index=new Map(),cell=x=>Math.floor(x/2)
 for(const {tail,bend,width:w=fallback,inner} of tails)for(let i=1;i<tail.length;i++){
  const a=tail[i-1],b=tail[i],len=a.distanceTo(b)
  if(len<.0001)continue
  const x=(b.x-a.x)/len,z=(b.z-a.z)/len
  // A two-arm exit already owns the arc and the final width transition.
  // Stop the rectangular clip at its tangent. Retain the full clipping
  // apron on multi-arm junctions and separated parallel approaches.
  const end=inner?w:w*.61
  const overrun=i===1&&bend?-Math.min(len*.23,w*.73):end
  const planes=[[x,z,x*a.x+z*a.z-overrun],[ -x,-z,-x*b.x-z*b.z-end],[z,-x,z*a.x-x*a.z-w],[-z,x,-z*a.x+x*a.z-w]]
  // Round off the corners of the lane envelope. A square overhang
  // would notch the outside of the neighbouring curved sidewalk.
  for(const [v,sign] of [[a,1],[b,-1]])for(const side of [-1,1]){
   const u=(sign*x+side*z)*Math.SQRT1_2,k=(sign*z-side*x)*Math.SQRT1_2
   planes.push([u,k,u*v.x+k*v.z-w*(inner?1:.88)])
  }
  // Bounds also include the square ends. A bend can graze a bucket
  // outside the endpoint circle while its outer kerb crosses the lane.
  const piece={planes,inner:inner??0},pad=w*1.4
  for(let u=cell(Math.min(a.x,b.x)-pad);u<=cell(Math.max(a.x,b.x)+pad);u++){
   for(let v=cell(Math.min(a.z,b.z)-pad);v<=cell(Math.max(a.z,b.z)+pad);v++){
    const k=u*65536+v
    if(!index.has(k))index.set(k,[])
    index.get(k).push(piece)
   }
  }
 }
 const extra=[],road=new Set(tints.map(x=>x.r))
 function subtract(poly,planes,out){
  // A wide triangle can span an entire turn with both its corners and
  // centroid on dry land. Reject only against a separating half-plane.
  for(const [nx,nz,b] of planes)if(poly.every(p=>nx*p[0]+nz*p[2]<=b+1e-8)){
   out.push(poly);return
  }
  let inside=poly
  for(const [nx,nz,b] of planes){
   let v=inside.at(-1),u=nx*v[0]+nz*v[2]-b
   const next=[],outside=[]
   for(const p of inside){
    const q=nx*p[0]+nz*p[2]-b
    if((q<0)!==(u<0)){
     const t=u/(u-q),edge=v.map((x,j)=>x+(p[j]-x)*t)
     next.push(edge);outside.push(edge)
    }
    if(q<0)outside.push(p)
    else next.push(p)
    u=q;v=p
   }
   if(outside.length>2)out.push(outside)
   inside=next
   if(inside.length<3)return
  }
 }
 const touched=new Set()
 for(let i=0;i<limit;i+=9){
  if(!road.has(C[i])||!tints.some(c=>c.r===C[i]&&c.g===C[i+1]&&c.b===C[i+2]))continue
  const h=P[i+1]-.075+(P[i]*P[i]+P[i+2]*P[i+2])/(2*R)
  if(h<.045||h>.065)continue
  const xmin=cell(Math.min(P[i],P[i+3],P[i+6])),xmax=cell(Math.max(P[i],P[i+3],P[i+6]))
  const zmin=cell(Math.min(P[i+2],P[i+5],P[i+8])),zmax=cell(Math.max(P[i+2],P[i+5],P[i+8]))
  let polys=null
  touched.clear()
  for(let x=xmin;x<=xmax;x++)for(let z=zmin;z<=zmax;z++){
   const nearby=index.get(x*65536+z)
   if(!nearby)continue
   for(const piece of nearby){
    // Reject by a separating line before allocating fragments. On an
    // ordinary bend leave the intentional radius alone. A narrow fork,
    // or another road running over it, must still retain the lane.
    const {planes,inner}=piece
    let outside=false
    for(let j=0;j<planes.length;j++){
     const plane=planes[j],a=plane[0],b=plane[1],h=plane[2]+inner
     if(a*P[i]+b*P[i+2]<=h&&a*P[i+3]+b*P[i+5]<=h&&a*P[i+6]+b*P[i+8]<=h){
      outside=true;break
     }
    }
    if(outside)continue
    if(touched.has(piece))continue
    touched.add(piece)
    if(!polys)polys=[[i,i+3,i+6].map(j=>[P[j],P[j+1],P[j+2],uv[j],uv[j+1],uv[j+2]])]
    const out=[]
    for(const poly of polys)subtract(poly,piece.planes,out)
    polys=out
   }
  }
  if(!polys)continue
  let offset=i
  for(const poly of polys)for(let j=2;j<poly.length;j++){
   for(const p of [poly[0],poly[j-1],poly[j]]){
    if(offset<i+9){
     for(let a=0;a<3;a++){P[offset]=p[a];uv[offset++]=p[a+3]}
    }else{
     P.push(p[0],p[1],p[2]);extra.push(p[3],p[4],p[5]);C.push(C[i],C[i+1],C[i+2])
    }
   }
  }
  if(offset===i)P.fill(0,i,i+9)
 }
 if(!extra.length)return uv
 const result=new Float32Array(uv.length+extra.length)
 result.set(uv);result.set(extra,uv.length)
 return result
}
function* paint(tile,town,tool,lens='',streaming=false){
tile.cityStyle=cityStyle(tile.c.r)
const roadFaces=[],clayFaces=[],capFaces=[],walkFaces=[],pads=new T.Color(streetPalette[tile.cityStyle].accent)
let {root,ps,edges,step,c}=tile,P=[],C=[],ln=[],strip=[],acc=[],hedge=[],signs=[]
let green=biomeColors(c).map(x=>x.clone())
let h=town.roads?E.network(town):null
let starterRoads=h?null:(tile.starterRound===town.council?.round&&tile.starter)||E.starter(town,E.streetGraph(tile))
if(h){tile.lots.forEach((p,i)=>{if(h.access[i])p.gate=tile.nodes[h.gates[i]]})
if(lens)Object.assign(h,E.stats(town,s))}
let field=new T.Color('#e0c57b'),asphalt=new T.Color('#596978'),sidewalk=new T.Color('#d4ccb6'),dirt=new T.Color('#d1c295')
seed=c.i+227
function band(a,b,width,y,col,uv=0,distance=0){
// Match the tyre height field on both sides of a curved bridge ramp.
// Split only the transition, keeping the flat deck and ordinary roads
// coarse. Carry slab UVs across every subdivision in both directions.
const l2=a.distanceToSquared(b)
const wet=y>=.026&&(tile.channel||tile.lake)
const x0=(a.x+b.x)*.5,z0=(a.z+b.z)*.5
const radius=wet ? .5*(Math.sqrt(l2)+width):0
const atGate=wet&&atRamp(tile,x0,z0,radius)
let split=l2>16||atGate&&l2>.0049
if(!split&&l2>.0169&&wet){
 const gap=waterGap(tile,x0,z0,radius+2.53)
 split=gap<2.56+radius&&gap>.56-radius
}
if(split){
 const mid=mix(a,b,.5)
 band(a,mid,width,y,col,uv,distance)
 band(mid,b,width,y,col,uv,distance+Math.sqrt(l2)*.5)
 return
}
// Sample the ramp across the roadway too. A single wide chord can pierce the asphalt.
if(wet&&width>(atGate?.078:.151)&&y<=.06&&col!==clay){
 const gap=waterGap(tile,x0,z0)
 if(atGate||gap<2.8+width&&gap>.32-width){
  const shift=V(b.z-a.z,0,a.x-b.x).normalize().multiplyScalar(width/4)
  band(a.clone().add(shift),b.clone().add(shift),width/2,y,col,uv,distance)
  band(a.clone().sub(shift),b.clone().sub(shift),width/2,y,col,uv+width/2,distance)
  return
 }
}
let n=V(b.z-a.z,0,a.x-b.x).normalize().multiplyScalar(width/2)
let x=surface(a.clone().add(n),y),w=surface(a.clone().sub(n),y),v=surface(b.clone().sub(n),y),u=surface(b.clone().add(n),y)
tri(x,w,v,col,P,C);tri(x,v,u,col,P,C)
if(col===clay)clayFaces.push([P.length-18,P.length])
else if(col===kerb||col===paveColor||col===pads){
 const k=col===kerb?(tile.cityStyle==='C'?3:2):col===pads?5:1
 roadFaces.push([P.length/3-6,distance+Math.sqrt(l2),width,k,uv,distance])
}}
function meadow(v){return blendedMeadow(c,tile.poly,v)}
const clay=new T.Color('#bb7058')
let streets=town.roads||starterRoads,kerb=new T.Color(streetPalette[tile.cityStyle].walk),paveColor=new T.Color(streetPalette[tile.cityStyle].road),ivory=new T.Color('#fff9df'),verge=new T.Color('#79a571')
tile.exits=[];tile.turns=new Map()
let builtNodes=new Set([tile.lots[0]?.gate]),splitNodes=new Set(),obstacles=[],degMap=new Map(),hwUse=new Map(),ruralHwEdges=new Set(),smoothTails=[],smoothHighways=[]
for(let [a,b,main] of edges)if(!main&&streets[E.link(a.num,b.num)]){degMap.set(a,(degMap.get(a)||0)+1);degMap.set(b,(degMap.get(b)||0)+1)}
for(let [n,cnt] of degMap)if(cnt>=3)builtNodes.add(n)
for(let i=0;i<tile.lots.length;i++)if(town.lots[i]?.[0]||town.zones[i]||town.sites?.[i]){obstacles.push(tile.lots[i].v);for(let nv of tile.lots[i].cell)builtNodes.add(nv)}
// Respect the original junction clearances. Only an occupied parcel
// added later can change the alignment during a live build.
let originalLots
function addition(o){
 if(!town.roads&&!town.council?.round)return false
 const i=tile.lots.findIndex(l=>l.v===o)
 if(i<0)return false
 originalLots??=E.town(c.id).lots
 return !originalLots[i]?.[0]
}
for(let hw of tile.highways||[])for(let nv of hw)hwUse.set(nv,(hwUse.get(nv)||0)+1)
for(let j=0;j<(tile.highways||[]).length;j++){
let hw=tile.highways[j]
if(!hw||hw.length<2){smoothHighways.push([]);continue}
let splitIdx=0
for(let k=0;k<hw.length-1;k++)if(builtNodes.has(hw[k])||(hwUse.get(hw[k])||0)>=2)splitIdx=k
// The final graph vertex also has a through arm to the other city.
 // That arm isn't in degMap. If a street branches here the inbound
 // section belongs to both car and walking graphs, all the way to it.
 const boundary=hw.length-2
 if(degMap.get(hw[boundary])>=2)splitIdx=boundary
 splitNodes.add(hw[splitIdx])
let ruralRaw=hw.slice(splitIdx)
let gate=sharedGate(c,j)
ruralRaw[ruralRaw.length-1]=gate
let simp=ruralRaw.length>=3?simplifySafe(ruralRaw,step*1.45,obstacles,step*.65,addition):ruralRaw.map(p=>p.clone())
let tail=simp.length>=3?filletPolyline(simp,step*1.65,4):simp
let rawKeys=[]
for(let k=splitIdx;k<hw.length-2;k++){let key=E.link(hw[k].num,hw[k+1].num);ruralHwEdges.add(key);rawKeys.push(key)}
tail[0]=hw[splitIdx]
if(rawKeys.every(key=>streets[key]))tile.exits[j]=tail
smoothHighways.push([...hw.slice(0,splitIdx),...tail])
smoothTails.push({tail,rawKeys,j,splitIdx})}
tile.smoothHighways=smoothHighways;tile._ruralHwEdges=ruralHwEdges
// Plan the water before laying out bridge approaches. The mountain mesh
// must wait until the *last* fillet, council extension and road grading.
tile._meadow=meadow;tile._streets=streets
tile.lake=fitLake(tile,town)
const shores=tile._shores=tile.poly.flatMap((p,j)=>c.near[j].r<0?[[p,tile.poly[(j+1)%tile.poly.length]]]:[])
tile.beachGap=(x,z)=>{
 let dist=Infinity
 for(const [a,b] of shores)dist=Math.min(dist,segPointDist(a.x,a.z,b.x,b.z,x,z))
 return dist
}
yield
tile.rampGates=[]
if(tile.channel||tile.lake)for(const {tail,j} of smoothTails){
 const g=tail.at(-1),gap=waterGap(tile,g.x,g.z)
 if(gap>=5)continue
 const raised=waterAtGate(tile,j,g)
 const radius=Math.min(step*.2,Math.max(.21,gap-.45))
 tile.rampGates.push({x:g.x,z:g.z,raised,radius,end:raised?1.85:Math.max(radius+1.46,Math.min(gap+.08,radius+1.65))})
}

let crossings=new Map(),urbanAdj=new Map(),edgeTrim=new Map()
for(let [a,b,main] of edges)if(!main&&streets[E.link(a.num,b.num)])for(let n of [a,b])crossings.set(n,(crossings.get(n)||0)+1)
tile._crossings=crossings
for(let [a,b,main] of edges){
if(main)continue
let key=E.link(a.num,b.num),lv=streets[key]
if(!lv||ruralHwEdges.has(key))continue
if(!urbanAdj.has(a))urbanAdj.set(a,[]);if(!urbanAdj.has(b))urbanAdj.set(b,[])
urbanAdj.get(a).push([b,lv,key]);urbanAdj.get(b).push([a,lv,key])}
for(let [v,list] of urbanAdj){
if(list.length!==2||splitNodes.has(v))continue
let [[u,lv1,k1],[w,lv2,k2]]=list
if(lv1!==lv2||lv1<2)continue
let d1=u.distanceTo(v),d2=v.distanceTo(w);if(d1<1e-4||d2<1e-4)continue
let dot=((v.x-u.x)*(w.x-v.x)+(v.z-u.z)*(w.z-v.z))/(d1*d2)
if(dot>.992)continue
let trim=Math.min(step*.28,d1*.22,d2*.22)
let S=v.clone().lerp(u,trim/d1),E=v.clone().lerp(w,trim/d2)
edgeTrim.set(k1+':'+v.num,S);edgeTrim.set(k2+':'+v.num,E)
let arc=filletPolyline([S,v,E],trim,3);for(const pt of arc)pt.roadLevel=lv1;tile.turns.set(v,arc)}
const caps=new Map()
function round(v,r,y,col){
if(v.num!=null&&(col===kerb||col===clay||col===paveColor)){
 const id=v.num+'/'+y
 if((caps.get(id)||0)>=r)return
 caps.set(id,r)
}
const sides=24
if((tile.channel||tile.lake)&&r>.22&&(col===kerb||col===paveColor)){
 const gap=waterGap(tile,v.x,v.z)
 const atGate=atRamp(tile,v.x,v.z,r)
 if(atGate||gap<2.52+r&&gap>.62-r){
  const rings=Math.ceil(r/(atGate?.064:.115)),first=P.length
  const point=(i,j)=>surface(V(v.x+r*j/rings*Math.cos(i*tau/sides),0,v.z+r*j/rings*Math.sin(i*tau/sides)),y)
  for(let i=1;i<=sides;i++)for(let j=1;j<=rings;j++){
   const a=point(i-1,j),b=point(i,j),c=point(i-1,j-1)
   tri(c,b,a,col,P,C)
   if(j>1)tri(c,point(i,j-1),b,col,P,C)
  }
  if(col===paveColor)capFaces.push([first,P.length])
  return
 }
}
if(col===clay)clayFaces.push([P.length,P.length+sides*9])
if(col===paveColor)capFaces.push([P.length,P.length+sides*9])
let c=surface(v,y),a=surface(V(v.x+r,0,v.z),y)
for(let i=1;i<=sides;i++){let b=surface(V(v.x+r*Math.cos(i*tau/sides),0,v.z+r*Math.sin(i*tau/sides)),y);tri(c,b,a,col,P,C);a=b}}
function dashedCenter(pts,w,y,col,openings){
 // Lay out whole stripes by distance, then split at the bend samples.
 // Never restart a dash, or leave a single white dot at the tile seam.
 const edges=[]
 let total=0
 for(let k=1;k<pts.length;k++){
  const a=pts[k-1],b=pts[k],len=a.distanceTo(b)
  if(len<.0001)continue
  edges.push({a,b,len,at:total})
  total+=len
 }
 const unit=step*.24,dash=Math.min(total,unit*.46)
 if(dash<unit*.23)return
 const count=1+Math.floor((total-dash)/unit+.19)
 const period=count>1?Math.min(unit*1.08,(total-dash)/(count-1)):unit
 const first=Math.max(0,(total-dash-period*(count-1))/2)
 let j=0
 for(let i=0;i<count;i++){
  const start=first+i*period,end=start+dash
  while(j<edges.length&&edges[j].at+edges[j].len<=start)j++
  const mark=[]
  for(let k=j;k<edges.length&&edges[k].at<end;k++){
   const {a,b,len,at}=edges[k]
   const lo=Math.max(start-at,0),hi=Math.min(end-at,len)
   if(hi-lo<.0001)continue
   const from=mix(a,b,lo/len),to=mix(a,b,hi/len)
   if(openings?.some(p=>segPointDist(from.x,from.z,to.x,to.z,p.x,p.z)<step*.14)){mark.length=0;break}
   mark.push([from,to])
  }
  for(const [from,to] of mark)band(from,to,w,y,col)
 }
}
// Draw raised walks in the pavement batch. Keep street simulation coordinates intact.
const iron=new T.Color('#37404b'),rim=new T.Color('#777878'),brick=clay
const profile=streetPalette[tile.cityStyle],european=tile.cityStyle==='C'
const stone=new T.Color(profile.stone),shade=new T.Color(profile.edge),accent=new T.Color(profile.accent)
const roadWidth=lv=>2*roadHalf(step,lv),walk=step*walkRatio
// Rendering clusters are independent of pedestrian and vehicle graph IDs.
// Coalesce close pairs even when both ends are intersections or both are bends.
const parent=new Map()
function rootOf(v){while(parent.has(v))v=parent.get(v);return v}
for(const [v,links] of urbanAdj)for(const [u,level] of links){
 if(level<2||v.num>=u.num||v.distanceTo(u)>=step*(splitNodes.has(v)||splitNodes.has(u)?.205:.16))continue
 const a=rootOf(v),b=rootOf(u)
 if(a===b)continue
 // Keep one fixed highway anchor per cluster, including short feeder stubs.
 if(splitNodes.has(a)&&splitNodes.has(b))continue
 if(splitNodes.has(b))parent.set(a,b)
 else parent.set(b,a)
}
// Two independent bends on opposite parcels can occupy one intersection.
// Weld only the visual footprint. Do not invent a routing edge or change lot IDs.
const reach=step*.267,buckets=new Map()
for(const [v,links] of urbanAdj){
 if(splitNodes.has(v)||links.length<2||links.some(([,lv])=>lv<2))continue
 const x=Math.floor(v.x/reach),z=Math.floor(v.z/reach)
 for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
  for(const u of buckets.get(i+','+j)||[]){
   if(u.distanceTo(v)>=reach||rootOf(u)===rootOf(v))continue
   const other=urbanAdj.get(u)
   const arterial=links.length===2&&other.length===2&&
    (links.some(([,lv])=>lv===3)||other.some(([,lv])=>lv===3))
   if(!arterial&&u.distanceTo(v)>=step*.205)continue
   if(links.some(([a])=>other.some(([b])=>rootOf(a)===rootOf(b))))continue
   parent.set(rootOf(v),rootOf(u))
  }
 }
 const key=x+','+z
 if(!buckets.has(key))buckets.set(key,[])
 buckets.get(key).push(v)
}
const clusters=new Map(),renderNodes=tile.roadCenters=new Map()
for(const v of urbanAdj.keys()){
 const root=rootOf(v)
 if(!clusters.has(root))clusters.set(root,[])
 clusters.get(root).push(v)
}
for(const group of clusters.values()){
 const major=group.filter(v=>crossings.get(v)>=3)
 const gateways=group.filter(v=>splitNodes.has(v))
 const refs=gateways.length?[gateways[0]]:major.length?major:group
 const center=refs.length===1?refs[0]:refs.reduce((sum,v)=>sum.add(v),V()).multiplyScalar(1/refs.length)
 if(center.num==null)center.num=group[0].num
 for(const v of group)renderNodes.set(v,center)
}
// Each district draws only its own half of the shared cadastral border.
// Move visual junctions as a unit; graph vertices and saved lot ids stay put.
const insetRoad=new Map()
for(const [v,center] of renderNodes){
 if(!insetRoad.has(center)){
  const q=center.clone(),pad=roadHalf(step,3)+step*(walkRatio+.012)
  for(let pass=0;pass<2;pass++)for(let j=0;j<tile.poly.length;j++){
   const a=tile.poly[j],b=tile.poly[(j+1)%tile.poly.length],x=b.z-a.z,z=a.x-b.x
   const len=Math.hypot(x,z)||1,gap=((a.x-q.x)*x+(a.z-q.z)*z)/len
   if(gap<pad){q.x-=x*(pad-gap)/len;q.z-=z*(pad-gap)/len}
  }
  insetRoad.set(center,q.distanceToSquared(center)>1e-10?Object.assign(q,{num:center.num}):center)
 }
 renderNodes.set(v,insetRoad.get(center))
}
const visual=v=>renderNodes.get(v)||v
// Pushing a vertex off the cadastral border can collapse the last
// few centimetres of an edge. Merge in painted space as well, otherwise
// the front and rear axles sample opposite turns on that single remnant.
const pins=new Set(Array.from(splitNodes,visual)),welds=new Map()
function welded(q){while(welds.has(q))q=welds.get(q);return q}
// Welding can turn a short diagonal into a loop between two live
// intersections. Collapse only sharp, short links; straight frontage
// edges still carry their own doors and signal keys.
const rays=new Map()
for(const [node,links] of urbanAdj)for(const [target,lv] of links)if(lv>1){
 const a=visual(node),b=visual(target)
 if(a===b)continue
 if(!rays.has(a))rays.set(a,[])
 rays.get(a).push(b)
}
function acute(a,b){
 const dir=b.clone().sub(a).normalize()
 return rays.get(a)?.some(u=>u!==b&&u.clone().sub(a).normalize().dot(dir)>-.29)
}
for(const [node,links] of urbanAdj)for(const [target,lv] of links){
 if(lv<2||node.num>target.num)continue
 const a=welded(visual(node)),b=welded(visual(target))
 if(a===b)continue
 const dist=a.distanceTo(b)
 // A tiny chord can separate two exits of a single intersection.
 // Keep both link keys and use one visual centre for the junction.
 if(pins.has(a)&&pins.has(b)&&dist>=step*.10)continue
 const elbow=rays.get(a)?.length>=3||rays.get(b)?.length>=3
 if(dist>step*.261||dist>step*(elbow?.182:.11)&&!acute(a,b)&&!acute(b,a))continue
 if(pins.has(b)||!pins.has(a)&&rays.get(b)?.length>rays.get(a)?.length)welds.set(a,b)
 else welds.set(b,a)
}
// The front of a close dead end may be less than one lane from an
// independent cap or junction. Draw one common apron at that location.
const ends=Array.from(rays.keys()).filter(n=>rays.get(n).length===1&&!pins.has(n))
for(const node of ends){
 if(welded(node)!==node)continue
 const aim=rays.get(node)[0]
 let best=null,dist=step*.225
 for(const v of rays.keys()){
  const b=welded(v)
  if(b===node||b===welded(aim))continue
  const r=node.distanceTo(b)
  if(r>=dist||b.distanceTo(aim)<step*.29)continue
  if(rays.get(b)?.some(q=>q===aim))continue
  dist=r;best=b
 }
 if(best)welds.set(node,best)
}
if(welds.size)for(const [node,q] of renderNodes)renderNodes.set(node,welded(q))
// Remove a rural lead which doubles back along the first city edge.
// Both directions now use the same turning point, also for traffic.
for(const {tail} of smoothTails){
 const q=visual(tail[0]),next=tail[1]
 if(!next||q.distanceTo(next)<step*.35)continue
 const dir=next.clone().sub(q).normalize()
 // A short elbow followed by a cul-de-sac can sit directly beneath
 // the highway. Let the two share the same end of the boulevard.
 const city=rays.get(q)||[]
 if(city.length===2&&city.some(v=>welded(v).clone().sub(q).normalize().dot(dir)<-.94)){
  for(const tip of city){
   const b=welded(tip),nextStreet=rays.get(b)
   if(pins.has(b)||!nextStreet||nextStreet.length!==2||b.distanceTo(q)>step*.42)continue
   if(b.distanceTo(q)>step*.19&&b.clone().sub(q).normalize().dot(dir)>-.963)continue
   const c=nextStreet.map(welded).find(v=>v!==q)
   if(!c||pins.has(c)||rays.get(c)?.length!==1||c.distanceTo(next)>.74*q.distanceTo(next))continue
   if(c.distanceTo(q)>step*1.12||c.clone().sub(q).normalize().dot(dir)<.94)continue
   for(const [node,v] of renderNodes)if(v===q||v===b)renderNodes.set(node,c)
   pins.delete(q);pins.add(c)
   break
  }
  if(visual(tail[0])!==q)continue
 }
 const candidates=(rays.get(q)||[]).map(welded).filter(b=>b!==q&&!pins.has(b)&&
  b.distanceTo(q)<step*.68&&b.distanceTo(next)<q.distanceTo(next)&&b.clone().sub(q).normalize().dot(dir)>.948)
 if(!candidates.length)continue
 const n=candidates.sort((a,b)=>b.distanceTo(q)-a.distanceTo(q))[0]
 for(const [node,b] of renderNodes)if(b===q)renderNodes.set(node,n)
 pins.delete(q);pins.add(n)
}
for(const item of smoothTails){
 const {tail,j,splitIdx}=item
 // A tiny four-sided block at the border may have its two frontage
 // streets and the highway all leaving in the same direction. Square
 // the empty block with the gate before fitting the approach curve.
 const corner=visual(tail[0]),sides=rays.get(corner)
 if(sides?.length===2){
  const [a,b]=sides.map(visual).sort((a,b)=>a.distanceToSquared(corner)-b.distanceToSquared(corner))
  const opposite=v=>rays.get(v)?.length===2?rays.get(v).find(w=>w!==corner):null
  const p=opposite(a)
  if(p&&p===opposite(b)&&a!==b&&!pins.has(a)&&!pins.has(b)&&
     a.clone().sub(corner).normalize().dot(b.clone().sub(corner).normalize())>.92){
   const gate=tail.at(-1),edge=tile.poly[(j+1)%tile.poly.length].clone().sub(tile.poly[j])
   const normal=V(-edge.z,0,edge.x).normalize()
   if(normal.dot(gate)>0)normal.negate()
   const delta=p.clone().sub(gate),depth=delta.dot(normal),pad=step*.27
   const side=delta.addScaledVector(normal,-depth)
   const q=gate.clone().addScaledVector(normal,pad),u=gate.clone().addScaledVector(normal,depth)
   const v=q.clone().add(side)
   const valid=depth>pad+step*.49&&side.length()>step*.56&&corner.distanceTo(q)<step*.87&&
     obstacles.every(o=>{
      // Plots already occupied by the old carriageway must be
      // reassigned by fitCourts either way. Preserve clear plots.
      const near=([f,t])=>segPointDist(f.x,f.z,t.x,t.z,o.x,o.z)<step*.49
      return ![[q,u],[u,p],[p,v],[v,q]].some(near)||
       [[corner,a],[a,p],[p,b],[b,corner]].some(near)
     })&&
     [q,u,v].every(p=>tile.poly.every((a,i)=>{
      const b=tile.poly[(i+1)%tile.poly.length],x=b.z-a.z,z=a.x-b.x
      return (a.x-p.x)*x+(a.z-p.z)*z>step*.193*Math.hypot(x,z)
     }))
   if(valid){
    for(const [old,to] of [[corner,q],[a,u],[b,v]]){
     to.num=old.num
     for(const [id,w] of renderNodes)if(w===old)renderNodes.set(id,to)
    }
    pins.delete(corner);pins.add(q)
    tail.splice(1,Infinity,gate)
   }
  }
 }
 const start=tail[0]=visual(tail[0])
 // Insetting the exit can leave the original fillet behind its new origin.
 // Remove folded samples without moving the shared gate or cutting through lots.
 while(tail.length>2){
  const [,p,q]=tail,dir=p.clone().sub(start),next=q.clone().sub(p)
  if(dir.length()>step*.145&&dir.dot(next)>=0&&start.distanceTo(q)>step*.18)break
  if(obstacles.some(o=>segPointDist(start.x,start.z,q.x,q.z,o.x,o.z)<Math.min(step*.6,
   segPointDist(start.x,start.z,p.x,p.z,o.x,o.z),segPointDist(p.x,p.z,q.x,q.z,o.x,o.z))-.001))break
  tail.splice(1,1)
 }
 // Approach the common border along its normal on both sides. Ease into
 // the lead instead of adding a hard elbow immediately before the seam.
 // The actual Voronoi edge can be skewed relative to the line of
 // population centres. Use the same border normal on either side.
 const gate=tail.at(-1),edge=tile.poly[(j+1)%tile.poly.length].clone().sub(tile.poly[j])
 const inward=V(-edge.z,0,edge.x).normalize()
 if(inward.dot(gate)>0)inward.negate()
 // A clipped street may finish closer to the border than its last
 // control point. Collapse the folded end rather than driving it twice.
 for(let i=tail.length-2;i>0;){
  const a=tail[i-1],b=tail[i],c=tail[i+1],u=b.clone().sub(a),v=c.clone().sub(b)
  if(u.dot(v)>-.22*u.length()*v.length()&&u.length()>.014&&v.length()>.014){i--;continue}
  if(a.distanceToSquared(c)<1e-6||u.dot(v)<-.94*u.length()*v.length()||obstacles.every(o=>segPointDist(a.x,a.z,c.x,c.z,o.x,o.z)>=Math.min(step*.59,
   segPointDist(a.x,a.z,b.x,b.z,o.x,o.z),segPointDist(b.x,b.z,c.x,c.z,o.x,o.z))-.001)){
   tail.splice(i,1);i=Math.min(i,tail.length-2)
  }else i--
 }
 let k=tail.length-2
 while(k>0&&tail[k].distanceTo(gate)<step*.42)k--
  // A rounded control point can run almost parallel to the border or
  // even slip past it. Rejoin from the last point with enough depth,
  // before the two districts double back onto the same piece of road.
  if(k>0&&tail[k].clone().sub(gate).dot(inward)<=step*.1){
   while(k>0&&tail[k].clone().sub(gate).dot(inward)<step*.49)k--
  }
 const prev=tail[k],depth=prev.clone().sub(gate).dot(inward)
 // Keep room for the vehicle's wheelbase before bending to the shared
 // tangent. Closely spaced control points here can reverse the steering.
 const span=prev.distanceTo(gate),skew=depth<span*.72
 const length=depth>step*(k===0?.165:.1)?
  Math.min(step*.48,depth*.55,k===0?depth-step*.151:depth):0
 // For a skewed crossing leave a tangent inside the end cap so the
 // two front axles do not follow opposing arcs on the border.
 const lastDir=tail.at(-2).clone().sub(gate).normalize()
 const nose=(skew||lastDir.dot(inward)<.85)&&span>.61?Math.min(.44,span*.292):0
 if(length>0||nose){
  const reach=Math.max(nose,length)
  const lead=gate.clone().addScaledVector(inward,reach)
  const safe=obstacles.every(o=>segPointDist(prev.x,prev.z,lead.x,lead.z,o.x,o.z)>=
   Math.min(step*.56,segPointDist(prev.x,prev.z,gate.x,gate.z,o.x,o.z))-.001)
  if(!safe&&nose)lead.copy(gate).addScaledVector(inward,nose)
  if(safe||nose){
   if(k===0)item.approach=inward
   // When a clipped border removed the outer half of a bend, its
   // preceding sample can itself be the apex. Round that join too.
   const roundPrev=k>0&&prev.clone().sub(tail[k-1]).normalize().dot(lead.clone().sub(prev).normalize())<.5
   const points=roundPrev?[tail[k-1],prev,lead,gate]:[prev,lead,gate]
   const curve=filletPolyline(points,step*.35,5)
   tail.splice(roundPrev?k:k+1,Infinity,...curve.slice(1,-1),gate)
  }
 }
 smoothHighways[j].splice(splitIdx,Infinity,...tail)
}
if(streaming)yield
// Two short branches meeting at a hairpin can leave less room than a
// turning vehicle even on a wide street. Pull the shared corner back
// into the disk with the two neighbouring centres as its diameter.
// Translate only the visual centre, never the saved graph or street ids.
// On small districts a street can run parallel to the border only one
// sidewalk away. Give the turn a real radius all the way to the seam.
// The last short tangent is shared with the neighbouring road.
function entryArc(from,normal,gate,arm){
 const depth=from.clone().sub(gate).dot(normal)
 if(depth>1.08||depth<.49)return null
 const center=gate.clone().addScaledVector(normal,depth)
 const lateral=center.distanceTo(from)
 const u=center.clone().sub(from).normalize()
 const steer=arm?.dot(u)??0,keep=steer<-.84?.074:.5
 const radius=Math.min(depth-.047,lateral-keep)
 if(radius<.445||lateral<depth*.92)return null
 const arc=steer<-.84&&steer>-.995&&lateral<depth*1.84
 const near=arc?from.clone().addScaledVector(arm,-keep):center.clone().addScaledVector(u,-radius)
 const far=center.clone().addScaledVector(normal,-radius)
 for(const p of obstacles){
  if(segPointDist(from.x,from.z,near.x,near.z,p.x,p.z)<Math.min(step*.455,
   segPointDist(from.x,from.z,gate.x,gate.z,p.x,p.z))-.001)return null
 }
 const out=[from,near]
 // Cubic handles align with the incoming avenue and the shared gate.
 const handle=arc?near.distanceTo(far)*.39:radius*.552285
 const a=arc?near.clone().addScaledVector(arm,-handle):near.clone().addScaledVector(u,handle)
 const b=far.clone().addScaledVector(normal,handle)
 for(let j=1;j<8;j++){
  const t=j/8,s=1-t
  out.push(near.clone().multiplyScalar(s*s*s).addScaledVector(a,3*s*s*t).addScaledVector(b,3*s*t*t).addScaledVector(far,t*t*t))
 }
 out.push(far,gate)
 return out
}
function easeCorners(){
 const fans=new Map()
 function add(v,node,lv,exit=null){
  const q=visual(v)
  if(!fans.has(q))fans.set(q,[])
  fans.get(q).push({v,node,lv,exit})
 }
 for(const [v,links] of urbanAdj)for(const [to,lv] of links)if(lv>=2&&visual(v)!==visual(to))add(v,to,lv)
 for(const item of smoothTails){
  if(item.tail.length>1)add(tile.highways[item.j][item.splitIdx],item.tail[1],2,item)
 }
 let any=true
 for(let pass=0;pass<4&&any;pass++){
  any=false
  for(const pair of fans.values()){
   if(pair.length!==2)continue
   const [left,right]=pair
   if(left.exit&&right.exit)continue
   const center=visual(left.v),a=left.exit?left.node:visual(left.node),b=right.exit?right.node:visual(right.node)
   const x=a.distanceTo(center),y=b.distanceTo(center),chord=a.distanceTo(b)
   if(chord<.05||x*y<1e-6)continue
   const dot=(x*x+y*y-chord*chord)/(2*x*y),short=Math.min(x,y)
   if(dot<.283&&(short>.9||dot<-.39)&&(short>.56||dot<-.75))continue
   const mid=mix(a,b,.5),distance=mid.distanceTo(center)
   if(distance<.05)continue
   const reach=Math.max(0,Math.min(chord*.465,chord*.5-.39))
   const point=mix(mid,center,Math.min(.69,reach/distance))
   // Keep the approach long enough for a crosswalk on the adjacent
   // junction when easing a tight second bend.
   for(const p of [a,b])if(fans.get(p)?.length>=3&&p.distanceTo(point)<step*.23&&p.distanceTo(center)>step*.23){
    const q=p===a?b:a
    const segment=q.clone().sub(p),len=segment.length()
    if(len>step*.61){
     const axis=segment.normalize()
     const t=point.clone().sub(p).dot(axis)
     const offset=point.clone().sub(p).addScaledVector(axis,-t)
     if(offset.length()>.004)offset.setLength(Math.min(len*.384,step*.268))
     point.copy(p).addScaledVector(axis,Math.min(len*.43,step*.214)).add(offset)
    }else point.lerp(q,Math.min(.42,(step*.246-p.distanceTo(point))/Math.max(.1,q.distanceTo(point))))
   }
   const pad=roadHalf(step,3)+step*walkRatio
   for(let i=0;i<tile.poly.length;i++){
    const u=tile.poly[i],w=tile.poly[(i+1)%tile.poly.length],dx=w.z-u.z,dz=u.x-w.x
    const len=Math.hypot(dx,dz)||1
    const gap=((u.x-point.x)*dx+(u.z-point.z)*dz)/len
    if(gap<pad){point.x-=dx*(pad-gap)/len;point.z-=dz*(pad-gap)/len}
   }
   if(point.distanceTo(center)<.011)continue
   point.num=center.num
   for(const [node,p] of renderNodes)if(p===center)renderNodes.set(node,point)
   const rural=left.exit?left:right.exit?right:null
   if(rural){
    const {tail,j,splitIdx,approach}=rural.exit
    tail[0]=point
    // Moving a cramped junction past the original tangent can fold the
    // first curve back across itself. Refit it to the new centre.
    if(approach){
     const gate=tail.at(-1),depth=point.clone().sub(gate).dot(approach)
     const lead=gate.clone().addScaledVector(approach,Math.max(.16,Math.min(.41,depth*.39)))
     const curve=filletPolyline([point,lead,gate],step*.35,5)
     tail.splice(1,Infinity,...curve.slice(1,-1),gate)
     rural.node=tail[1]
    }
    smoothHighways[j].splice(splitIdx,Infinity,...tail)
   }
   any=true
  }
 }
 Footways.unfold(tile,fans,renderNodes,visual,obstacles,smoothTails,smoothHighways)
 // One tangent across municipal borders. The final approach is fitted
 // once both urban corners are known, so smoothing the kerb cannot push
 // a junction or a house sideways.
 for(const link of fans.values())for(const branch of link){
  if(!branch.exit)continue
  const {tail,j,splitIdx,approach}=branch.exit
  if(!approach)continue
  const pos=tail[0],gate=tail.at(-1)
  const arm=link.length===2?link.find(t=>!t.exit):null
  const arrive=arm&&visual(arm.node).clone().sub(pos).normalize()
  // The link can lie directly over the first metres of an existing
  // street. Make a single T on the perpendicular to the border.
  if(link.length>=3){
   const others=link.filter(t=>t.exit&&t!==branch).map(t=>t.exit)
   const depth=pos.clone().sub(gate).dot(approach)
   const point=gate.clone().addScaledVector(approach,depth)
   const turn=point.clone().sub(pos),legs=link.filter(t=>!t.exit).map(t=>visual(t.node))
   const along=turn.length()
   if(depth>.49&&depth<1.04&&along>.20&&along<step*.59&&
    others.every(({tail:r})=>r.length>2&&pos.distanceTo(r[1])>step&&
     r[1].clone().sub(pos).normalize().dot(turn)<-.26*along)&&
    legs.some(v=>v.distanceTo(pos)>along+step*.4&&v.clone().sub(pos).normalize().dot(turn)>.975*along)&&
    legs.every(v=>v.distanceTo(point)>step*.277&&obstacles.every(o=>
     segPointDist(v.x,v.z,point.x,point.z,o.x,o.z)>=Math.min(step*.55,segPointDist(v.x,v.z,pos.x,pos.z,o.x,o.z))-.001))){
    point.num=pos.num
    for(const [node,p] of renderNodes)if(p===pos)renderNodes.set(node,point)
    pins.delete(pos);pins.add(point)
    for(const {tail:r,j,splitIdx} of others)r[0]=smoothHighways[j][splitIdx]=point
    tail.splice(0,Infinity,point,gate)
    smoothHighways[j].splice(splitIdx,Infinity,...tail)
    continue
   }
  }
  // A first bend directly against the border may make a second,
  // opposite kink before the gate. Slide the apex onto the tangent
  // bisector, keeping the neighbouring district's endpoint fixed.
  if(arm&&arrive&&arm.lv===3&&pos.distanceTo(gate)<step*.57&&
    arrive.dot(tail[1].clone().sub(pos).normalize())>-.917){
   const v=visual(arm.node),l=gate.distanceTo(v),point=gate.clone().lerp(v,.47)
   const depth=point.clone().sub(gate).dot(approach)
   // Straightening the last bend must not turn the previous avenue
   // into a hairpin. Preserve the stripe clearance for both bus ends.
   const clear=(urbanAdj.get(arm.node)||[]).every(([other,lv])=>{
    const q=visual(other)
    if(q===pos||q===v||lv<2)return true
    const along=q.clone().sub(v).normalize(),to=p=>along.dot(p.clone().sub(v).normalize())
    return to(point)<=Math.max(.261,to(pos)+.003)
   })
   if(clear&&l>step*.56&&depth>step*.223&&point.distanceTo(pos)<step*.331&&
    approach.dot(v.clone().sub(gate).normalize())>.63&&
    (!tile.lake&&!tile.channel||waterGap(tile,point.x,point.z)>step*.48)&&
    obstacles.every(o=>segPointDist(point.x,point.z,v.x,v.z,o.x,o.z)>=Math.min(step*.525,
     segPointDist(pos.x,pos.z,v.x,v.z,o.x,o.z))-.001&&
     segPointDist(point.x,point.z,gate.x,gate.z,o.x,o.z)>=Math.min(step*.525,
     segPointDist(pos.x,pos.z,gate.x,gate.z,o.x,o.z))-.001)){
    const lead=gate.clone().addScaledVector(approach,Math.min(.51,depth*.427))
    point.num=pos.num
    for(const [node,p] of renderNodes)if(p===pos)renderNodes.set(node,point)
    pins.delete(pos);pins.add(point)
    const line=filletPolyline([point,lead,gate],step*.37,7)
    tail.splice(0,Infinity,point,...line.slice(1,-1),gate)
    smoothHighways[j].splice(splitIdx,Infinity,...tail)
    continue
   }
  }
  const smooth=entryArc(pos,approach,gate,arrive)
  if(!smooth)continue
  const diff=smooth[1].clone().sub(pos).normalize()
  if(arrive&&arrive.dot(diff)>.20)continue
  tail.splice(1,Infinity,...smooth.slice(1))
  smoothHighways[j].splice(splitIdx,Infinity,...tail)
 }
}
easeCorners()
for(const {tail,j,splitIdx} of smoothTails)if(relaxHighway(tail,step,obstacles))
 smoothHighways[j].splice(splitIdx,Infinity,...tail)
// A simplified rural curve can touch the cap of an otherwise independent
// dead end. Join its kerbs to the THROUGH road, preserving the original
// path keys for saves, instead of drawing an oval sidewalk over a lane.
const laybys=[]
const loose=new Map()
for(const [v,links] of urbanAdj){
 const p=visual(v)
 for(const [u,lv] of links)if(lv>=2&&visual(u)!==p){
  if(!loose.has(p))loose.set(p,[])
  loose.get(p).push(visual(u))
 }
}
// A short connector between a junction and the end of a town
// sometimes fits inside the junction itself. Carry the approach to
// the same vertex so the zebra and centre line have one stop point.
for(const {tail,j,splitIdx} of smoothTails){
 const [p,a]=tail,link=loose.get(p)
 if(!a||link?.length!==1||tail.length<3||smoothTails.some(o=>o.tail!==tail&&o.tail[0]===p))continue
 const hub=link[0],fan=loose.get(hub)
 if(!fan||fan.length<3||pins.has(hub)||hub.distanceTo(p)>.25)continue
 if(p.clone().sub(hub).normalize().dot(a.clone().sub(p).normalize())<.89)continue
 for(const [node,r] of renderNodes)if(r===p)renderNodes.set(node,hub)
 tail[0]=smoothHighways[j][splitIdx]=hub
 pins.delete(p);pins.add(hub)
 loose.delete(p)
}
for(const [p,links] of loose){
 if(links.length!==1||pins.has(p))continue
 const spur=links[0].clone().sub(p).normalize()
 let nearest=null,gap=step*.242
 for(const item of smoothTails){
  const tail=item.tail
  if(tail[0]===p||!tail[1])continue
  for(let k=1;k<tail.length;k++){
   const a=tail[k-1],b=tail[k],len=a.distanceTo(b)
   if(len<.0001)continue
   const axis=b.clone().sub(a).multiplyScalar(1/len)
   const t=p.clone().sub(a).dot(axis)
   if(t<0||t>len||Math.abs(spur.dot(axis))>.866)continue
   const q=a.clone().addScaledVector(axis,t),dist=p.distanceTo(q)
   if(dist>=gap||q.distanceTo(tail[0])<step*.42||q.distanceTo(tail.at(-1))<step*.11)continue
   if(q.distanceTo(links[0])<step*.32||laybys.some(j=>q.distanceTo(j.v)<step*.41))continue
   gap=dist;nearest={v:q,axis,item}
  }
 }
 if(!nearest)continue
 const {v,item}=nearest
 if(v.distanceToSquared(links[0])>p.distanceToSquared(links[0])&&
   obstacles.some(q=>segPointDist(v.x,v.z,p.x,p.z,q.x,q.z)<step*.42))continue
 v.num=p.num
 for(const [node,q] of renderNodes)if(q===p)renderNodes.set(node,v)
 ;(item.openings??=[]).push(v);laybys.push(nearest)
}
tile.sideLinks=laybys.map(({v})=>v)
for(const [v,arc] of tile.turns){
 const [[u],[w]]=urbanAdj.get(v)
 const a=visual(u),b=visual(w),mid=visual(v)

 if(a===mid||b===mid){
  for(const p of arc)p.renderAt=mid;continue
 }
 const left=mix(mid,a,Math.min(.22,step*.118/mid.distanceTo(a)))
 const right=mix(mid,b,Math.min(.22,step*.118/mid.distanceTo(b)))
 arc.forEach((p,i)=>{
  const t=i/(arc.length-1)
  p.renderAt=mix(mix(left,mid,t),mix(mid,right,t),t)
 })
}
if(streaming)yield
const walkLevels=tile.walkLevels=new Map()
const arms=new Map(),cuts=new Map(),insets=new Map(),bendCuts=new Map()
tile.markedBends=bendCuts
const footways=tile.footways=lens?null:{arcs:[],segments:[]}
const tapers=new Map()
const tightForks=new Map()
for(const [v,links] of urbanAdj){
 const root=visual(v)
 if(!arms.has(root))arms.set(root,[])
 for(const [u,lv,key] of links){
  const dest=visual(u)
  if(dest===root)continue
  walkLevels.set(E.link(root.num,dest.num),lv)
  const dir=dest.clone().sub(root).normalize()
  arms.get(root).push({key,dest,dir,lv,h:roadWidth(lv)/2,len:root.distanceTo(dest),angle:Math.atan2(dir.z,dir.x)})
 }
}
function isJunction(v){return (arms.get(v)?.length||0)>=3}
function cutId(v,key,side){return v.num+'/'+key+'/'+side}
function cut(v,key,side){return cuts.get(cutId(v,key,side))||0}
// Close the outside edge right down to the soil. A shallow battered
// return avoids a second floating strip when viewed from a garden.
function backCurb(a,b){
 const x=surface(a,.059),y=surface(b,.059)
 const u=surface(a,-.002),v=surface(b,-.002)
 tri(x,y,v,shade,P,C);tri(x,v,u,shade,P,C)
}
function curb(a,b,out,lo=.046,hi=.062){
 const p=surface(a,lo),q=surface(b,lo),r=surface(b,hi),s=surface(a,hi)
 tri(p,q,r,shade,P,C);tri(p,r,s,shade,P,C)
 const v=a.clone().addScaledVector(out,step*.008),w=b.clone().addScaledVector(out,step*.008)
 tri(s,r,surface(w,hi),stone,P,C);tri(s,surface(w,hi),surface(v,hi),stone,P,C)
}

function boulevard(a,b,lv,key){
const aa=visual(a),bb=visual(b)
a=visual(a);b=visual(b)
if(a===b)return
const len=aa.distanceTo(bb),width=roadWidth(lv),half=width/2
const load=(town.traffic?.[spurSource.get(key)||key]||0)/((lv===3?90:48)*(town.fund?.[2]||100)/100)
const color=lens==='traffic'?new T.Color(load>1?'#e85746':load>.55?'#fdb839':'#1fb993'):lv===1?dirt:paveColor
const narrow=roadHalf(step,2),drop=half-narrow
const lead=tapers.get(aa)||0,tail=tapers.get(bb)||0
const taper=lead||tail
const dir=bb.clone().sub(aa).normalize(),perp=V(dir.z,0,-dir.x)
const at=(s,t=0)=>aa.clone().addScaledVector(dir,s).addScaledVector(perp,t)
function shoulder(offset,h,col){
 const lo=lead,hi=len-tail,r=half+offset
 band(at(lo),at(hi),r*2,h,col)
 for(const [s,t] of [[0,lo],[len,hi]])if(s!==t){
  const edge=(x,n)=>surface(at(x,n*(r-(x===s?drop:0))),h)
  const a=edge(s,1),b=edge(s,-1),c=edge(t,-1),d=edge(t,1)
  tri(a,b,c,col,P,C);tri(a,c,d,col,P,C)
  if(col===kerb||col===paveColor)roadFaces.push([P.length/3-6,Math.abs(s-t),r*2,col===kerb?(european?3:2):1,0])
 }
}
if(lv>1){
 // Pull the hidden foundation under the thinner side of a taper.
 // Its square corner must not protrude beyond the visible tiled arc.
 const tangent=(a,b)=>{
  const list=arms.get(a)
  if(lens||lv!==3||list?.length!==2||!list.some(u=>u.bend))return a
  return mix(a,b,Math.min(.22,step*.078/len))
 }
 if(taper)shoulder(walk,.031,kerb)
 else band(tangent(aa,bb),tangent(bb,aa),width+walk*2,.031,kerb)
 for(const p of [aa,bb]){
  const through=arms.get(p)
  const base=through?.length===2&&through.some(k=>k.bend)?Math.min(half,roadHalf(step,2)):half
  round(p,base+walk,.031,kerb)
  if(arms.get(p)?.length===1){
   const dir=p.clone().sub(p===aa?bb:aa).normalize(),angle=Math.atan2(dir.z,dir.x)
   for(let i=0;i<16;i++){
    const point=(k,r)=>surface(p.clone().add(V(Math.cos(angle-pi/2+k*pi/16)*r,0,Math.sin(angle-pi/2+k*pi/16)*r)),.059)
    const start=P.length
    tri(point(i,half),point(i,half+walk),point(i+1,half+walk),kerb,P,C)
    tri(point(i,half),point(i+1,half+walk),point(i+1,half),kerb,P,C)
    walkFaces.push([start,i*pi*half/16,(i+1)*pi*half/16,walk])
    backCurb(point(i,half+walk),point(i+1,half+walk))
   }
  }
 }
}
if(taper)shoulder(0,.047,color)
else band(aa,bb,width,.047,color)
for(const p of [aa,bb])round(p,tapers.has(p)?narrow:half,.047,color)
if(lv===1||lens||len<1e-5)return
const stripe=(s,e,t,w,h,c)=>{if(e>s+.002)band(at(s,t),at(e,t),w,h,c)}
const marks=[],gates=[]
footways.segments.push({a,b,dir,key,half,marks:gates,taper:taper?[lead,tail,drop]:null,cap:[a,b].map(v=>arms.get(v)?.length===1),
 cuts:[-1,1].flatMap(side=>[cut(a,key,side),cut(b,key,-side)])})
// Preserve even the short connector beside a junction in the footway graph.
if(len<step*.10)return
// Each approach owns a single paint boundary, shared by the brick apron,
// crossing, stop bar and centre line. No centre paint on very short links.
const shared=isJunction(a)&&isJunction(b)&&len<step*.54
function approach(node,sign){
 if(!isJunction(node))return bendCuts.get(node)||0
 const base=sign===1?0:len
 const clearance=Math.max(cut(node,key,1),cut(node,key,-1),step*.125)
 const room=len*(isJunction(sign===1?b:a)?.5:.66)
 const cross=clearance+step*.072<room&&(!shared||node.num===Math.min(a.num,b.num))
 const end=Math.min(room,clearance+step*(cross?.076:.008))
 if(european){
  // Facing junctions with no full link between them form one square.
  // Meet on the same cross-section, retaining the real walk/stop cuts.
  band(node,shared?at(len*.5):at(base+sign*end),width,.051,brick)
  round(node,half,.051,brick)
 }
 if(!cross)return end+step*.04
 const center=base+sign*(clearance+step*.04)
 marks.push(center);gates.push([center,node])
 for(let i=-2;i<=2;i++)stripe(center-step*.026,center+step*.026,i*width*.164,width*.092,.056,ivory)
 if(room>end+step*.043&&!shared){
  const line=base+sign*(end+step*.016)
  stripe(line-step*.004,line+step*.004,sign*width*.39/2,width*.39,.057,ivory)
 }
 return end+step*.034
}
const low=approach(a,1),high=len-approach(b,-1)
if(!shared&&(high-low>step*.115||lv===3&&high>low&&(bendCuts.has(a)||bendCuts.has(b)))){
 if(lv===3){
  for(const side of [-1,1])stripe(low,high,side*step*.006,step*.0038,.055,ivory)
 }else{
  const count=Math.max(1,Math.round((high-low)/(step*.20)))
  for(let i=0;i<count;i++)stripe(low+(i+.23)*(high-low)/count,low+(i+.77)*(high-low)/count,0,step*.006,.055,ivory)
 }
}
// Short approaches share a flush apron instead of cutting through a neighbour.
for(const side of [-1,1]){
 const out=perp.clone().multiplyScalar(side)
 const from=cut(a,key,side),to=len-cut(b,key,-side)
 if(to-from<.016)continue
 const edge=side*half
  let lo=from,hi=to
  if(taper){
   for(const [s,t,d] of [[from,lead,1],[to,len-tail,-1]]){
    if((t-s)*d<.002)continue
    const p=at(s,edge-side*drop),q=at(t,edge)
    const a=surface(p,.059),b=surface(p.clone().addScaledVector(out,walk),.059)
    const c=surface(q.clone().addScaledVector(out,walk),.059),e=surface(q,.059)
    tri(a,b,c,kerb,P,C);tri(a,c,e,kerb,P,C)
    walkFaces.push([P.length-18,0,p.distanceTo(q),walk])
    backCurb(b,c)
    curb(p,q,out)
    if(d===1)lo=t
    else hi=t
   }
  }
  let cursor=lo
  const tiles=(l,r)=>{
   if(r-l<=.002)return
   stripe(l,r,edge+side*walk/2,walk,.059,kerb)
   curb(at(l,edge),at(r,edge),out)
  }
  if(hi>lo)backCurb(at(lo,edge+side*walk),at(hi,edge+side*walk))
  for(const s of marks.sort((a,b)=>a-b)){
   const l=s-step*.033,r=s+step*.033
   if(l<cursor||r>hi)continue
   tiles(cursor,l)
   // Sloped tactile paving is flush at the zebra. There is no full-height
   // walk beneath this opening and the back of the slab remains continuous.
   const u=surface(at(l,edge),.0565),v=surface(at(r,edge),.0565)
   const x=surface(at(l,edge+side*walk*.59),.059),y=surface(at(r,edge+side*walk*.59),.059)
   tri(u,x,y,pads,P,C);tri(u,y,v,pads,P,C)
   walkFaces.push([P.length-18,0,r-l,walk*.59,5])
   stripe(l,r,edge+side*walk*.795,walk*.41,.059,kerb)
   tri(u,x,surface(at(l,edge),.059),shade,P,C)
   tri(v,y,surface(at(r,edge),.059),shade,P,C)
   cursor=r
  }
  tiles(cursor,hi)
  if(european&&to-from>step*.48&&isJunction(a)&&isJunction(b))stripe(step*.012+(insets.get(cutId(a,key,side))||from),len-step*.012-(insets.get(cutId(b,key,-side))||len-to),edge+side*(walk-step*.004),step*.006,.061,accent)
 if(high-low>step*.29&&to-from>step*.42){
  const s=low+(high-low)*.64,t=edge-side*.017*step
  stripe(s-.018*step,s+.018*step,t,.023*step,.054,iron)
  for(let k=-1;k<=1;k++)stripe(s+(k*.009-.0015)*step,s+(k*.009+.0015)*step,t,.019*step,.056,rim)
 }
}
if(high-low>step*.24&&(a.num+b.num)%3===0){
 const mid=at(low+.37*(high-low),width*.235)
 round(mid,step*.027,.054,rim);round(mid,step*.022,.056,iron)
 for(let i=-1;i<=1;i++)stripe(low+.37*(high-low)-.014*step,low+.37*(high-low)+.014*step,width*.235+i*.008*step,.002*step,.058,rim)
}
}
// Consecutive rays share a single curb contour, including the straight
// sidewalk across the back of a T. Clip the straight strips to its ends.
function joinWalks(){
 for(const list of arms.values())if(list.length>=2)list.sort((a,b)=>a.angle-b.angle)
 // A short link can have a wide corner at one end and a nearly straight
 // kerb at the other. Reserve the actual opposing mitre before rejecting
 // the join, otherwise a whole pedestrian branch can be cut off.
 function reach(a,side,need){
  const usual=a.len*.48
  if(!a.dest||need<=usual)return usual
  const list=arms.get(a.dest)
  if(!list||list.length<2)return a.len*.966
  const i=list.findIndex(q=>q.key===a.key)
  if(i<0)return usual
  const b=list[(i+side+list.length)%list.length]
  if(b.lv<2)return usual
  const gap=(side*(b.angle-list[i].angle)+tau)%tau
  const dist=gap<pi-.16?(b.h+a.h*Math.cos(gap))/Math.max(.01,Math.sin(gap)):0
  const radius=step*(list.length===2?.077:.042)
  const reserve=Math.min(usual,Math.max(0,dist)+radius)
  return Math.max(usual,a.len-.017-reserve)
 }
 for(const [v,list] of arms){
  if(list.length<2)continue
  const taper=list.length===2&&list.some(a=>a.bend)&&list.some(a=>a.lv===3)
  if(taper||list.length===2&&list[0].lv===3&&list[1].lv===3){
   // End both solid lines on the tangent beyond the bend, before the
   // first dash of the narrower road, even at a change of road class.
   const [a,b]=list,r=Math.min(a.len*.21,b.len*.21,step*.16)
   bendCuts.set(v,r)
   const start=v.clone().addScaledVector(a.dir,r),end=v.clone().addScaledVector(b.dir,r)
   for(const side of [-1,1]){
    let prev=null
    const steps=taper?13:6
    for(let i=0;i<=steps;i++){
     const f=i/steps,x=mix(start,v,f),y=mix(v,end,f),mid=mix(x,y,f)
     const n=V(y.z-x.z,0,x.x-y.x).normalize()
     const left=surface(mid.clone().addScaledVector(n,step*(side*.006-.0019)),.055)
     const right=surface(mid.clone().addScaledVector(n,step*(side*.006+.0019)),.055)
     if(prev){tri(prev.left,prev.right,right,ivory,P,C);tri(prev.left,right,left,ivory,P,C)}
     prev={left,right}
    }
   }
  }
  for(let i=0;i<list.length;i++){
   const a=list[i],b=list[(i+1)%list.length]
   if(a.lv<2||b.lv<2)continue
   const gap=(b.angle-a.angle+tau)%tau
   // On sharp forks the outside of the ribbon extends past the other
   // kerb even when the two inside radii meet precisely. Clip both
   // sides to the actual lane width, keeping the original UVs.
   if(gap<1.24)for(const arm of [a,b])if(arm.dest){
    tightForks.set(arm.key,{tail:[v,arm.dest],width:arm.h-.003})
   }
   const n=V(-a.dir.z,0,a.dir.x),m=V(b.dir.z,0,-b.dir.x)
   const start=v.clone().addScaledVector(n,a.h),end=v.clone().addScaledVector(m,b.h)
   const cosine=Math.cos(gap),sin=Math.sin(gap)
   const inside=gap<pi-.16
   const da=inside?(b.h+a.h*cosine)/Math.max(.01,sin):0
   const db=inside?(a.h+b.h*cosine)/Math.max(.01,sin):0
   const radius=step*(list.length===2?.077:.042)
   // Do not fold a raised sidewalk back through the adjacent arm of an acute fork.
   const aMax=reach(a,-1,da),bMax=reach(b,1,db)
   if(inside&&(da>aMax||db>bMax)){
    cuts.set(cutId(v,a.key,-1),Math.min(a.len,Math.max(0,da)+radius))
    cuts.set(cutId(v,b.key,1),Math.min(b.len,Math.max(0,db)+radius))
    continue
   }
   const ease=gap>=pi?step*.151:0
   const ca=Math.min(aMax,Math.max(0,da)+Math.max(radius,a.h<b.h?ease:0))
   const cb=Math.min(bMax,Math.max(0,db)+Math.max(radius,b.h<a.h?ease:0))
   cuts.set(cutId(v,a.key,-1),ca);cuts.set(cutId(v,b.key,1),cb)
   const outer=inside?walk/Math.tan(gap/2):0
   insets.set(cutId(v,a.key,-1),Math.max(ca,da+outer))
   insets.set(cutId(v,b.key,1),Math.max(cb,db+outer))
   const p=start.clone().addScaledVector(a.dir,ca),q=end.clone().addScaledVector(b.dir,cb)
   const tip=inside?start.clone().addScaledVector(a.dir,Math.min(da,ca)):mix(start,end,.5)
   if(gap>pi+.16){
    const depth=(a.bend||b.bend)&&-sin>.42?Math.max(0,(b.h+a.h*cosine)/-sin):a.h*Math.tan((gap-pi)/2)
    const extension=Math.min(a.h*1.6,depth)
    tip.copy(start).addScaledVector(a.dir,-extension)
   }
   const round=gap>pi+2.128||gap>=pi&&Math.abs(a.h-b.h)>.015
   const count=round?16:Math.abs(gap-pi)<.18?2:8
   const arc={v,keyA:a.key,keyB:b.key,p,q,n,m,tip,steps:count}
   if(round)arc.round=[gap-pi,a.h,b.h,ca,cb]
   footways.arcs.push(arc)
   let prev=p,prevN=n,arcLength=0
   for(let j=1;j<=count;j++){
    const f=j/count,knot=round?Footways.radial(arc,f):null
    const next=knot?knot.x:mix(mix(p,tip,f),mix(tip,q,f),f)
    const normal=knot?knot.n:mix(n,m,f).normalize()
    const col=european&&isJunction(v)?brick:paveColor
    const h=col===brick?.052:.048
    tri(surface(v,h),surface(next,h),surface(prev,h),col,P,C)
    const corners=col===brick?clayFaces:capFaces
    corners.push([P.length-9,P.length])
    function ribbon(lo,hi,y,c){
     const x=surface(prev.clone().addScaledVector(prevN,lo),y),w=surface(prev.clone().addScaledVector(prevN,hi),y)
     const u=surface(next.clone().addScaledVector(normal,lo),y),z=surface(next.clone().addScaledVector(normal,hi),y)
     tri(x,w,z,c,P,C);tri(x,z,u,c,P,C)
    }
    ribbon(0,walk,.059,kerb)
    walkFaces.push([P.length-18,arcLength,arcLength+=prev.distanceTo(next),walk])
    backCurb(prev.clone().addScaledVector(prevN,walk),next.clone().addScaledVector(normal,walk))
    ribbon(0,step*.008,.062,stone)

    const x=surface(prev,.062),y=surface(next,.062)
    tri(x,y,surface(prev,.046),shade,P,C);tri(y,surface(next,.046),surface(prev,.046),shade,P,C)
    prev=next;prevN=normal
   }
  }
 }
}
// A highway can begin by following an existing avenue towards its
// previous node. Split only the visible edge at the real divergence.
// The cadastral key, frontage, saved streets and speed remain intact.
const spurs=new Map(),spurSource=new Map()
for(const [i,item] of smoothTails.entries()){
 const {tail,j,splitIdx}=item
 if(tail.length<3||item.openings?.length)continue
 const at=visual(tail[0]),list=arms.get(at),gate=tail.at(-1)
 if(!list||list.length===1)continue
 for(const arm of list){
  const {key,dest,lv,dir}=arm
  if(lv<2||spurs.has(key)||!dest||tapers.has(dest))continue
  const limit=gate.clone().sub(at).dot(dir)
  if(limit<step*.34||limit>arm.len-step*.34)continue
  const q=at.clone().addScaledVector(dir,limit)
  const left=tail[1].distanceTo(at)
  if(left>.92*arm.len||left>limit+.22||
    arm.len-left<tail[1].distanceTo(dest)-.12||q.distanceTo(tail[1])>step*.38)continue
  const width=q.distanceTo(gate)
  if(width<step*.17||width>step*.51)continue
  const face=tail.at(-2).clone().sub(gate).normalize()
  if(face.dot(q.clone().sub(gate))<width*.916)continue
  const back=arms.get(dest)?.find(a=>a.key===key&&a.dest===at)
  if(!back)continue
  q.num=-1001-i
  const second=key+'~'+i
  spurs.set(key,{q,at,dest,second});spurSource.set(second,key)
  arms.set(q,[{...back,dest:at,len:limit},{...arm,key:second,len:arm.len-limit}])
  back.key=second;back.dest=q;back.len-=limit
  arm.dest=q;arm.len=limit
  walkLevels.set(E.link(at.num,q.num),lv)
  walkLevels.set(E.link(q.num,dest.num),lv)
  tail.splice(1,Infinity,q,gate)
  smoothHighways[j].splice(splitIdx,Infinity,...tail)
  item.tail=[q,gate]
  break
 }
}
// Give the first highway segment an arm in the same contour as the town.
for(const [i,item] of smoothTails.entries()){
 const [u,v]=item.tail,node=visual(u),list=arms.get(node)
 if(!list||!v||u.distanceTo(v)<1e-5)continue
 const dir=v.clone().sub(node).normalize()
 const overlap=list.find(a=>a.dir.dot(dir)>.98)
 if(overlap){
  item.skip=Math.min(overlap.len,node.distanceTo(v))+step*.14
  continue
 }
 item.bend=list.length===1&&list[0].lv>=2&&list[0].dir.dot(dir)<.42
 // Narrow the avenue before the highway starts. On a short lead there
 // isn't room to change width at the bend without a square kerb.
 if(item.bend&&list[0].lv===3&&list[0].dir.dot(dir)<-.91&&list[0].len>step*.48&&
   node.distanceTo(v)<step*.32&&(!tile.channel&&!tile.lake||waterGap(tile,node.x,node.z)>4)){
  list[0].h=roadHalf(step,2)
  tapers.set(node,Math.min(list[0].len*.32,step*.32))
 }
 item.key='exit'+i
 list.push({bend:item.bend,key:item.key,dir,lv:2,h:roadHalf(step,2),len:node.distanceTo(v),angle:Math.atan2(dir.z,dir.x)})
}
for(const {v,axis} of laybys){
 const list=arms.get(v)
 if(!list)continue
 for(const side of [-1,1]){
  const dir=axis.clone().multiplyScalar(side)
  list.push({key:'through'+side,dir,lv:2,h:roadHalf(step,2),len:step*.7,angle:Math.atan2(dir.z,dir.x)})
 }
}
if(streaming)yield
if(!lens)joinWalks()
// One controller per rendered junction. Group opposing approaches, including diagonal streets.
tile.controls=new Map()
const installed=new Set(),membersAt=new Map()
for(const [u,v] of renderNodes){
 if(!membersAt.has(v))membersAt.set(v,[])
 membersAt.get(v).push(u)
}
for(const [v,list] of arms){
 if(list.length<3)continue
 if(v.num<=-1001)continue
 const members=membersAt.get(v)||[v]
 const manual=members.find(u=>town.signals?.[u.num])
 if(!manual&&(members.some(u=>town.signalOff?.[u.num])||list.some(a=>a.lv<2||a.len<step*.39)||
    list.length===3&&!list.some(a=>a.lv===3)))continue
 if(!manual&&[...installed].some(c=>c.v.distanceTo(v)<step*.96))continue
 const main=list.reduce((a,b)=>a.lv>=b.lv?a:b)
 const ctl={v,id:(manual||v).num,mode:manual?town.signals[manual.num]:1,heads:[]}
 for(const arm of list){
  const clearance=Math.max(cut(v,arm.key,1),cut(v,arm.key,-1),step*.125)
  const stop=Math.min(arm.len*.49,clearance+step*.092)
  const axis=Math.abs(main.dir.dot(arm.dir))>.71
  ctl.heads.push({...arm,stop,axis})
 }
 if(ctl.heads.every(h=>h.axis))continue
 // A merged bend becomes a signalized junction. Keep its actual node in traffic paths.
 for(const u of members)tile.turns.delete(u)
 installed.add(ctl)
 for(const u of members)tile.controls.set(u,ctl)
 tile.controls.set(v,ctl)
}
let roadAdj=new Map(),walkAdj=new Map()
for(let [a,b,main] of edges){
if(main)continue
let key=E.link(a.num,b.num),lv=streets[key]
if(lv&&!ruralHwEdges.has(key)){
if(!roadAdj.has(a))roadAdj.set(a,[]);if(!roadAdj.has(b))roadAdj.set(b,[])
roadAdj.get(a).push([b,lv,key]);roadAdj.get(b).push([a,lv,key])}
if(lv||town.walk?.[key]){
if(!walkAdj.has(a))walkAdj.set(a,[]);if(!walkAdj.has(b))walkAdj.set(b,[])
walkAdj.get(a).push([b,lv||1,key]);walkAdj.get(b).push([a,lv||1,key])}}
tile._roadAdj=roadAdj;tile._walkAdj=walkAdj;tile._edgeTrim=edgeTrim
for(const [i,p] of ps.entries()){
 p.k=town.lots[i]?.[0];p.front=null;p._spot=null;p.facePoint=null;p._spotSetback=null
 p.frontA=p.frontB=p.frontNode=null
 let best=Infinity
 for(let j=0;j<p.cell.length;j++){
  const u=p.cell[j],w=p.cell[(j+1)%p.cell.length]
  if(!streets[E.link(u.num,w.num)])continue
  const a=visual(u),b=visual(w),len=a.distanceTo(b)
  if(len<step*.05)continue
  const score=mix(a,b,.5).distanceTo(p.v)-.28*len+Math.max(0,step*.48-len)
  if(score>=best)continue
  best=score
  p.front=mix(u,w,.5)
  p.frontA=a;p.frontB=b;p.frontNode=ruralHwEdges.has(E.link(u.num,w.num))?null:u
 }
 // At a cul-de-sac the street can touch just one corner of a lot.
 // The routing vertex stays cadastral. Align the path, door and crops
 // with the actual rendered nose, including nodes merged after inset.
 if(p.k&&!p.front){
  for(const node of p.cell){
   if(!roadAdj.has(node))continue
   const v=visual(node),r=p.v.distanceToSquared(v)
   if(r>=best)continue
   best=r;p.frontNode=node;p.frontA=p.frontB=v;p.front=v.clone()
  }
 }
}
if(streaming)yield
yield* pavementSteps(tile,town,streaming)
if(tile.moreStreets)return
Regional.plan(tile,town)
Banks.survey(tile,town)
yield* countryRing(tile,null,null,null,meadow,streets)
// Reserve the same clear strips for landscaping and drawing.
tile.footpaths=[];tile.farmLinks=[]
if(!lens&&!tool){
 const trail=new T.Color('#c4ac80'),rimPath=new T.Color('#958865')
 const busy=ps.filter(p=>p.k)
 function free(a,b,r,except){
  for(const p of busy){
   if(p===except)continue
   const o=p._spot||p.v
   if(segPointDist(a.x,a.z,b.x,b.z,o.x,o.z)<(p.publicRadius||step*plotScale(p.k)*p._spotSetback*1.42)+r)return false
  }
  for(let i=0;i<=10;i++){
   const q=mix(a,b,i/10)
   if(!shoreClear(tile,q.x,q.z,r))return false
  }
  return true
 }
 // A bypass can leave an entire farm spur detached from the rendered highway.
 const reached=new Set(),farmNodes=new Set()
 for(const p of busy)if(p.k===2)for(const v of p.cell)if(roadAdj.has(v))farmNodes.add(v)
 for(const node of farmNodes){
  if(reached.has(node))continue
  const queue=[node];reached.add(node)
  for(const v of queue)for(const [w] of roadAdj.get(v)||[])if(!reached.has(w)){queue.push(w);reached.add(w)}
  if(queue.some(v=>splitNodes.has(v))||queue.length>12)continue
  let best=step*2.7,pair
  for(const v of queue)for(const {tail} of smoothTails)for(let i=1;i<tail.length;i++){
   const a=tail[i-1],b=tail[i],axis=b.clone().sub(a)
   const f=Math.max(0,Math.min(1,v.clone().sub(a).dot(axis)/(axis.lengthSq()||1)))
   const q=mix(a,b,f),len=q.distanceTo(v)
   if(len>=best||!free(v,q,step*.09))continue
   best=len;pair=[v,q]
  }
  if(pair&&best>step*.12){
   const [a,b]=pair
   band(a,b,step*.186,.033,kerb);band(a,b,step*.151,.049,paveColor)
   round(a,step*.078,.049,paveColor)
   tile.addPavement(a,b,step*.102);tile.farmLinks.push(pair)
  }
 }
 // Unpaved shortcuts on shared cadastral boundaries, between two streets.
 const done=new Set()
 for(const p of busy){
  if(p.k===2)continue
  for(let j=0;j<p.cell.length;j++){
   const u=p.cell[j],v=p.cell[(j+1)%p.cell.length],key=E.link(u.num,v.num)
   if(done.has(key)||streets[key]||town.walk?.[key]||!roadAdj.has(u)||!roadAdj.has(v))continue
   done.add(key)
   const a=visual(u),b=visual(v)
   if(a.distanceTo(b)<step*.57||stoneHash(u.num,v.num,c.i)>.55||!free(a,b,step*.04))continue
   const mid=mix(a,b,.5),side=V(b.z-a.z,0,a.x-b.x).normalize()
   mid.addScaledVector(side,step*.022)
   for(const [x,y] of [[a,mid],[mid,b]]){
    band(x,y,step*.075,.014,rimPath);band(x,y,step*.062,.017,trail)
    tile.addPavement(x,y,step*.042)
   }
   tile.footpaths.push([a,b])
  }
 }
}
for(let [i,p] of ps.entries()){
if(i%96===0){let oldSeed=seed;yield;seed=oldSeed}
if(!h&&p.movedFrom==null){let gNode=p.cell.find((v,idx)=>streets[E.link(v.num,p.cell[(idx+1)%p.cell.length].num)])||p.cell.find(v=>roadAdj.has(v));if(gNode)p.gate=gNode}
let k=town.lots[i]?.[0],farmCol=field.clone().lerp(meadow(p.v),Math.min(1,(c._cold||0)*.34+.73)),color=k===2?farmCol:k&&!isPark(k)?sidewalk:green[Math.floor(rand()*2)]
let natural=tool?.op!=='ward'&&k!==2&&!town.zones[i]&&!lens&&tool?.op!=='paint'
if(k===1||isPark(k))color=meadow(p.v).lerp(verge,.36)
else if(k&&k!==2)color=new T.Color('#b9bdaf')
if(town.zones[i])color=meadow(p.v).lerp(new T.Color(zoneColors[town.zones[i]]),tool?.op==='paint'?.85:.42)
if(tool?.op==='ward')color=new T.Color(wardColors[town.wards?.[i]||0])
let sv=p._spot||p.v,sfit=p._spotSetback??p.fit??1

if(k&&p.front){
 const w=step*(k===1?.064:isPark(k)?.054:.105)
 const approach=p.walkGate||p.facePoint||p.front
 const axis=approach.clone().sub(sv).setY(0)
 const door=sv.clone().addScaledVector(axis,Math.min(.83,(doorDepth[k]?.[0]??.42)*step*plotScale(k)*sfit/Math.max(.01,axis.length())))
 if(k===34&&p.bay?.fuel){
  const {axis,mouth}=p.bay,apron=sv.clone().addScaledVector(axis,step*plotScale(k)*sfit*.915)
  const onto=mouth.clone().lerp(approach,.71)
  band(apron,onto,Math.min(.78,1.236*step*plotScale(k)*sfit),.014,paveColor)
 }else band(door,approach,w,isPark(k)?.009:.006,kerb)
 if(p.walkGate){
  round(p.walkGate,w/2,.018,kerb)
  band(p.walkGate,p.walkEnd,w,.021,kerb)
 }
}

if(h&&!k&&tool?.op==='field'&&!town.zones[i]&&!town.sites?.[i])color=new T.Color(h.access[i]?'#a9ce87':'#8d9b96');if(h&&!k&&tool?.op==='paint'&&!town.zones[i]&&i<tile.lots.length)color=new T.Color(h.wet[i]?'#8de4d2':'#727f83');if(lens&&lens!=='traffic'&&h)color=tint(town,h,i,lens)||color;p.k=k;let center=surface(p.v)
for(let h=0;h<p.cell.length;h++){let a=p.cell[h],b=p.cell[(h+1)%p.cell.length]
if(natural){for(let v of [p.v,a,b]){P.push(...surface(v).toArray());let tone=meadow(v);C.push(tone.r,tone.g,tone.b)}}
else tri(center,surface(a),surface(b),color,P,C)
if(tool?.id===c.id&&i<tile.lots.length&&a!==b&&!k)seg(ln,surface(a,.015),surface(b,.015))}
if(h&&tool?.id===c.id&&tool.op==='road'&&i<tile.lots.length)for(let v of p.cell){let r=step*.042;band(v.clone().add(V(-r,0,0)),v.clone().add(V(r,0,0)),2*r,.09,new T.Color('#ffeb95'))}

if(!k&&tool?.op==='paint'&&i<tile.lots.length){let d=step*.086
for(let a of [V(d,0,0),V(0,0,d)])seg(signs,surface(p.v.clone().sub(a),.025),surface(p.v.clone().add(a),.025))}
}
yield
for(let [a,b,main] of edges){if(main&&b.num==null){
if(smoothTails.length)continue
let hw=.42,len=a.distanceTo(b)
band(a,b,hw+.16,.026,kerb);round(a,hw*.5+.08,.026,kerb);round(b,hw*.5+.08,.026,kerb)
band(a,b,hw,.047,paveColor);round(a,hw*.5,.047,paveColor);round(b,hw*.5,.047,paveColor)
if(len>step*.32&&!lens){let n=Math.max(1,Math.round(len/step*5));for(let j=1;j<n;j++)band(mix(a,b,(j-.21)/n),mix(a,b,(j+.21)/n),.026,.054,ivory)}
continue}
if(main)continue
let key=E.link(a.num,b.num),lv=streets[key]
if(town.walk?.[key])band(a,b,step*.063,.041,new T.Color(lens==='traffic'?'#69ecff':'#f3d9ac'))
if(lv&&!ruralHwEdges.has(key)){
 const spur=spurs.get(key)
 if(spur){
  boulevard(spur.at,spur.q,lv,key)
  boulevard(spur.q,spur.dest,lv,spur.second)
 }else boulevard(a,b,lv,key)
}
if(lens==='wet'&&lv>=2)seg(strip,surface(a,.06),surface(b,.06))
}

const shoulderFaces=[]
for(let {tail,rawKeys,key,openings,skip=0} of smoothTails){
if(tail.length<2)continue
let maxLoad=0;for(let rk of rawKeys)maxLoad=Math.max(maxLoad,(town.traffic?.[rk]||0)/(90*(town.fund?.[2]||100)/100))
let width=roadHalf(step,2)*2,kW=width+2*walk,col=lens==='traffic'?new T.Color(maxLoad>1?'#e85746':maxLoad>.55?'#fdb839':'#1fb993'):paveColor
const shoulder=P.length
for(let k=1;k<tail.length;k++){
let a=tail[k-1],b=tail[k];if(a.distanceTo(b)<1e-4)continue
band(a,b,kW,.026,kerb);band(a,b,width,.047,col)
round(a,kW*.5,.026,kerb);round(a,width*.5,.047,col)
if(k===tail.length-1){round(b,kW*.5,.026,kerb);round(b,width*.5,.047,col)}}
shoulderFaces.push([shoulder,P.length,tail[1].clone().sub(tail[0]).normalize()])
if(!lens){
 let start=tail[0],rest=tail
 if(key){
  const node=visual(start),dir=tail[1].clone().sub(node).normalize()
   // Continue both raised curbs from the actual fillet tangents.
   // Drop them onto the tiled shoulder before the first rural curve.
   const exits=arms.get(node)
   if(exits?.length===2&&exits.some(leg=>leg.bend&&leg.key===key)){
    const half=width/2
    let stop=Math.min(tail[1].distanceTo(node)-step*.1,step*.74)
    for(const p of openings||[])stop=Math.min(stop,p.distanceTo(node)-step*.23)
    for(const side of [-1,1]){
     const start=cut(node,key,side),length=stop-start
     if(start<.001||length<.2)continue
     const out=V(dir.z*side,0,-dir.x*side)
     const point=(t,w,h)=>surface(node.clone().addScaledVector(dir,start+t*length).addScaledVector(out,half+w),h)
     const n=Math.max(3,Math.ceil(length/.28))
     const section=t=>{
      const eased=smooth(.09,1,t),h=.059-.031*eased
      const lip=step*.008*(1-eased)
      const top=Math.max(h+.003,.0475)
      return [point(t,0,h),point(t,walk,h),point(t,0,top),point(t,lip,top),point(t,0,.046)]
     }
     let a=section(0)
     for(let j=1;j<=n;j++){
      const b=section(j/n)
      tri(a[0],a[1],b[1],kerb,P,C);tri(a[0],b[1],b[0],kerb,P,C)
      walkFaces.push([P.length-18,length*(j-1)/n,length*j/n,walk])
      tri(a[2],a[3],b[3],stone,P,C);tri(a[2],b[3],b[2],stone,P,C)
      tri(a[2],b[2],a[4],shade,P,C);tri(b[2],b[4],a[4],shade,P,C)
      a=b
     }
    }
   }
  const trim=Math.max(cut(node,key,1),cut(node,key,-1),step*.135)
  const end=Math.min(tail[1].distanceTo(node),trim+step*.09)
  start=node.clone().addScaledVector(dir,end)
  if(european&&isJunction(node))band(node,start,width,.051,brick)
  if(isJunction(node)&&end-trim>step*.075){
   const mid=node.clone().addScaledVector(dir,trim+step*.04),n=V(dir.z,0,-dir.x)
   // Cross the approach at its painted stripe, even when the highway
   // has no cadastral sidewalk edge of its own.
   const target=Object.assign(tail[1].clone(),{num:-1-Number(key.slice(4))})
   footways.segments.push({a:node,b:target,dir,key,half:width/2,cap:[false,false],
    cuts:[cut(node,key,-1),0,cut(node,key,1),0],marks:[[trim+step*.04,node]]})
   for(let j=-2;j<=2;j++){
    const p=mid.clone().addScaledVector(n,j*width*.164)
    band(p.clone().addScaledVector(dir,-step*.026),p.clone().addScaledVector(dir,step*.026),width*.092,.056,ivory)
   }
  }
  skip=trim+step*.09
 }
 // Consume the full setback even if a short fillet has several samples inside it.
 if(skip){
  let i=1
  for(;i<tail.length;i++){
   const len=tail[i-1].distanceTo(tail[i])
   if(len>skip)break
   skip-=len
  }
  rest=i===tail.length?[]:[mix(tail[i-1],tail[i],skip/tail[i-1].distanceTo(tail[i])),...tail.slice(i)]
 }
 // End paint before the opposite district starts its own dash pattern.
 let margin=step*.115
 while(rest.length>1){
  const a=rest.at(-2),b=rest.at(-1),len=a.distanceTo(b)
  if(len>margin){rest=[...rest.slice(0,-1),mix(b,a,margin/len)];break}
  margin-=len;rest=rest.slice(0,-1)
 }
 dashedCenter(rest,step*.009,.054,ivory,openings)
}}
for(let [node,count] of crossings)if(count>=3&&tool?.op==='signal'){
let tone=new T.Color(['#ffecaa','#72f4c5','#ffaf57'][town.signals?.[node.num]||0])
round(node,step*.069,.065,paveColor);round(node,step*.043,.069,tone)}
// The terrain shader already paints sand. A raised coast ribbon would
// cross river mouths and be lifted again by the road deck pass.
// Sample the shared shoreline along each span. Keep the deck at traffic height.
const structureStart=P.length
// One translucent surface per district, above lake/river water and below the deck.
const shadePos=[],shadeRGBA=[]
function deckShade(a,b,normal,half,opacity){
 const n=Math.max(1,Math.ceil(a.distanceTo(b)/1.2))
 const row=t=>{
  const p=mix(a,b,t),fade=Math.min(1,smooth(0,.18,t*n),smooth(0,.18,(1-t)*n))
  return [-1.4,-.92,.92,1.4].map((k,j)=>{
   const q=p.clone().addScaledVector(normal,k*half)
   q.x+=.12;q.z+=.19
   return [surface(q,.041),j===0||j===3?0:opacity*fade]
  })
 }
 let prev=row(0)
 for(let i=0;i<=n+1;i++){
  const next=row(i===0?.16/n:i===n+1?1:i===n?1-.16/n:i/n)
  for(let j=0;j<3;j++)for(const [v,alpha] of [prev[j],prev[j+1],next[j],next[j],prev[j+1],next[j+1]]){
   shadePos.push(v.x,v.y,v.z);shadeRGBA.push(.008,.025,.048,alpha)
  }
  prev=next
 }
}
tile.bridges=[]
// Only rendered spans of railing are solid. Side roads can clip one side
// of a bridge without clipping the other. Keep those gaps navigable.
tile.bridgeGuards=[]
function guard(u,v,w){
 const dx=v.x-u.x,dz=v.z-u.z,len=Math.hypot(dx,dz)
 if(len<.00001)return
 tile.bridgeGuards.push({x:(u.x+v.x)/2,z:(u.z+v.z)/2,ux:dx/len,uz:dz/len,w,h:len/2})
}
const carriageways=[]
if(tile.channel||tile.lake){
 for(const [u,links] of urbanAdj)for(const [v,lv] of links)if(u.num<v.num&&visual(u)!==visual(v))carriageways.push([visual(u),visual(v),roadWidth(lv)/2])
 for(const {tail} of smoothTails)for(let i=1;i<tail.length;i++)carriageways.push([tail[i-1],tail[i],roadHalf(step,2)])
}
const deckEdge=new T.Color('#b6aca0'),rail=new T.Color('#344254'),cap=new T.Color('#e3ce9c')
function bridge(a,b,width,before,after){
 if(!tile.lake&&!tile.channel)return
 const len=a.distanceTo(b)
 if(len<.0001)return
 const n=Math.max(2,Math.ceil(len/.125)),dir=b.clone().sub(a).normalize(),side=V(dir.z,0,-dir.x)
 let first=-1
 for(let i=0;i<=n+1;i++){
  const p=mix(a,b,i/n)
  if(i<=n&&!shoreClear(tile,p.x,p.z,width*.5+walk+.075)){
   if(first<0)first=i
   continue
  }
  if(first<0)continue
  const lo=Math.max(0,first-1)/n,hi=Math.min(n,i)/n
  let A=mix(a,b,lo),B=mix(a,b,hi)
  first=-1
  if(A.distanceToSquared(B)<1e-7)continue
  tile.bridges.push([A,B])
  deckShade(A,B,side,width*.5+walk,.46)
  // Keep the full deck, but exclude the shared intersection from railings and arches.
  const inset=p=>{
   const list=arms.get(p)
   if(!list||list.length===2)return 0
   return list.length>2?step*.285:step*.13
  }
  const start=Math.max(lo*len,inset(a)),end=Math.min(hi*len,len-inset(b))
  if(end-start<.24)continue
  A=mix(a,b,start/len);B=mix(a,b,end/len)
  // Paired tied arches above the existing traffic deck.
  const length=A.distanceTo(B)
  const clearEnd=p=>!arms.has(p)||waterGap(tile,p.x,p.z)>width*.5+walk||arms.get(p).length===2&&arms.get(p)[0].dir.dot(arms.get(p)[1].dir)<-.94
  if(clearEnd(a)&&clearEnd(b)&&length>Math.max(1.48,step*.61)&&waterGap(tile,(A.x+B.x)/2,(A.z+B.z)/2)<0){
   const paint=new T.Color('#b54e32'),highlight=new T.Color('#ee9460'),steel=new T.Color('#394f60'),stonePier=new T.Color('#b6b5aa')
   function beam(a,b,w,col){
    const tangent=b.clone().sub(a).normalize()
    const n=V().crossVectors(tangent,Math.abs(tangent.y)>.94?dir:up).normalize().multiplyScalar(w*.5)
    const m=V().crossVectors(tangent,n).normalize().multiplyScalar(w*.5)
    const ends=[a,b].map(p=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>p.clone().addScaledVector(n,u).addScaledVector(m,v)))
    for(let i=0;i<4;i++){
     const j=(i+1)%4
     tri(ends[0][i],ends[0][j],ends[1][j],col,P,C)
     tri(ends[0][i],ends[1][j],ends[1][i],col,P,C)
    }
    for(const e of ends){tri(e[0],e[1],e[2],col,P,C);tri(e[2],e[3],e[0],col,P,C)}
   }
   const half=width*.5+walk-.035
   // A road can join a bridge obliquely before its topological end.
   // Clip the arch as a pair, leaving the traffic deck continuous.
   // A .265 square pier fits in a circle of radius .188. Include a
   // small sampling margin and reserve the whole width of each lane.
   const nearby=carriageways.filter(([x,y,r])=>!(x===a&&y===b||x===b&&y===a)&&
    Math.min(x.x,y.x)-r-.20<=Math.max(A.x,B.x)+half&&Math.max(x.x,y.x)+r+.20>=Math.min(A.x,B.x)-half&&
    Math.min(x.z,y.z)-r-.20<=Math.max(A.z,B.z)+half&&Math.max(x.z,y.z)+r+.20>=Math.min(A.z,B.z)-half)
   let lo=0,hi=1
   if(nearby.length){
    const n=Math.ceil(length/.09)
    let begin=0
    hi=0
    for(let i=0;i<=n;i++){
     const q=mix(A,B,i/n)
     const blocked=nearby.some(([x,y,r])=>
      segPointDist(x.x,x.z,y.x,y.z,q.x+side.x*half,q.z+side.z*half)<r+.2||
      segPointDist(x.x,x.z,y.x,y.z,q.x-side.x*half,q.z-side.z*half)<r+.2)
     if(blocked){begin=i+1;continue}
     if((i-begin)/n>hi-lo){lo=begin/n;hi=i/n}
    }
   }
   const run=length*(hi-lo),count=run>1.48?Math.ceil(run/5.6):0
   const span=run/(count||1)
   for(let j=0;j<count;j++){
    const at=(i,sign,y)=>surface(mix(A,B,lo+(hi-lo)*(j+i/12)/count).addScaledVector(side,sign*half),y)
    const height=i=>.209+Math.min(1.02,span*.253)*Math.sin(pi*i/12)
    for(const sign of [-1,1]){
     for(let i=0;i<=12;i++){
      const p=at(i,sign,height(i))
      if(i<12)beam(p,at(i+1,sign,height(i+1)),.085,paint)
      if(i>0&&i<12&&i%2===0)beam(at(i,sign,.084),p,.031,steel)
      // Adjacent arches share one pier. Meet the cap at its lower
      // face instead of drawing two coplanar surfaces over the joint.
      if(i===0||i===12&&j===count-1){
       const pier=at(i,sign,0)
       tile.bridgeGuards.push({x:pier.x,z:pier.z,ux:dir.x,uz:dir.z,w:.1325,h:.1325})
       beam(at(i,sign,-1.1),at(i,sign,-.216),.306,new T.Color('#536665'))
       beam(at(i,sign,-.216),at(i,sign,.225),.265,stonePier)
       beam(at(i,sign,-.222),at(i,sign,-.18),.315,new T.Color('#91938a'))
       if(waterGap(tile,pier.x,pier.z)<-.18){
        // Broken surface glints mark the waterline, independent of deck lift.
        const point=(k,r)=>surface(V(pier.x+r*Math.cos(k*tau/32),0,pier.z+r*Math.sin(k*tau/32)),.046)
        for(let k=0;k<32;k++){
         if((k+3*j)%9<3)continue
         const r=.233+.018*Math.sin(k*.8+j)
         const line=[point(k,r),point(k,r+.012),point(k+1,r+.012),point(k+1,r)]
         for(const idx of [0,1,2,0,2,3]){
          shadePos.push(...line[idx].toArray());shadeRGBA.push(.66,.93,1,.48)
         }
        }
       }
       deckShade(pier.clone().addScaledVector(dir,-.36),pier.clone().addScaledVector(dir,.36),side,.23,.44)
       beam(at(i,sign,.225),at(i,sign,.285),.265,steel)
       beam(at(i,sign,.285),at(i,sign,.355),.138,cap)
      }
     }
     beam(at(0,sign,.087),at(12,sign,.087),.107,steel)
     guard(at(0,sign,0),at(12,sign,0),.0535)
    }
    if(span>2.65)for(const i of [4,8])beam(at(i,-1,height(i)),at(i,1,height(i)),.057,highlight)
   }
  }

  // A shared miter keeps parapets continuous at bends in a sampled highway.
  function offset(p,other,fwd){
   if(!other){
    const links=arms.get(p)
    if(links?.length!==2)return side
    const next=links.find(e=>e.dir.dot(dir)*fwd>-.985)
    if(!next)return side
    other=p.clone().add(next.dir)
   }
   const tangent=other.clone().sub(p).normalize().multiplyScalar(fwd)
   const n=V(tangent.z,0,-tangent.x).add(side).normalize()
   return n.multiplyScalar(1/Math.max(.7,n.dot(side)))
  }
  const left=start===0?offset(a,before,-1):side,right=end===len?offset(b,after,1):side
  const tint=new T.Color('#746e63')
  for(const sign of [-1,1]){
   const from=A.clone().addScaledVector(left,sign*(width*.5+walk-.038)),to=B.clone().addScaledVector(right,sign*(width*.5+walk-.038))
   // Clip the two parapets independently, including side roads at highway joins.
   const nearby=carriageways.filter(([x,y,r])=>!(x===a&&y===b||x===b&&y===a)&&
    Math.min(x.x,y.x)-r-.16<=Math.max(from.x,to.x)&&Math.max(x.x,y.x)+r+.16>=Math.min(from.x,to.x)&&
    Math.min(x.z,y.z)-r-.16<=Math.max(from.z,to.z)&&Math.max(x.z,y.z)+r+.16>=Math.min(from.z,to.z))
   const N=Math.max(1,Math.ceil(from.distanceTo(to)/.075))
   let begin=-1
   for(let h=0;h<=N;h++){
    if(h<N){
     const q=mix(from,to,(h+.5)/N)
     if(!nearby.some(([x,y,r])=>segPointDist(x.x,x.z,y.x,y.z,q.x,q.z)<r+.115)){
      if(begin<0)begin=h
      continue
     }
    }
    if(begin<0)continue
    const u=mix(from,to,begin/N),v=mix(from,to,h/N)
    begin=-1
    if(u.distanceTo(v)<.12)continue
   const outerA=u.clone().addScaledVector(left,sign*.066),outerB=v.clone().addScaledVector(right,sign*.066)
   const bottomA=surface(outerA,-.085),bottomB=surface(outerB,-.085)
   tri(bottomA,bottomB,surface(outerB,.077),tint,P,C)
   tri(bottomA,surface(outerB,.077),surface(outerA,.077),tint,P,C)
   band(u,v,.135,.077,deckEdge)
   band(u,v,.035,.137,rail)
   band(u,v,.048,.212,rail)
   guard(u,v,.024)
   const steps=Math.max(1,Math.ceil(u.distanceTo(v)/.55))
   for(let k=0;k<=steps;k++){
    if(k===steps&&hi===1&&after)continue
    const j=mix(u,v,k/steps),end=k===0&&(!before||lo>0)||k===steps&&(!after||hi<1)
    if(end||k%4===2){
     const x=j.clone().addScaledVector(side,sign*.026)
     round(x,.092,.098,tint);round(x,.078,.104,deckEdge)
    }
    const l=j.clone().addScaledVector(dir,-.034),r=j.clone().addScaledVector(dir,.034)
    for(const axis of [side,dir]){
     const x=j.clone().addScaledVector(axis,-.035),y=j.clone().addScaledVector(axis,.035)
     tri(surface(x,.06),surface(y,.06),surface(y,.217),rail,P,C)
     tri(surface(x,.06),surface(y,.217),surface(x,.217),rail,P,C)
    }
    band(l,r,.084,.219,end?cap:deckEdge)
   }
   }
  }
 }
}
if(!lens){
 if(!smoothTails.length)for(const [a,b,main] of edges)if(main&&b.num==null)bridge(a,b,.42)
 for(const {tail} of smoothTails)for(let k=1;k<tail.length;k++)bridge(tail[k-1],tail[k],roadHalf(step,2)*2,tail[k-2],tail[k+1])
 for(const [a,links] of urbanAdj)for(const [b,lv] of links)if(a.num<b.num)bridge(visual(a),visual(b),roadWidth(lv))
}
if(shadePos.length)tile.bridgeShade=contactLayer(root,shadePos,shadeRGBA)
let streetUV=new Float32Array(P.length)
for(const [i,l,w,k,u,s=0] of roadFaces)streetUV.set([s,u,k,s,u+w,k,l,u+w,k,s,u,k,l,u+w,k,l,u,k],i*3)
// Use one tile grid across each approach, including the round caps.
// Identical UVs on the overlapping foundation triangles prevent shimmer.
for(const [begin,end,dir] of shoulderFaces)for(let i=begin;i<end;i+=3){
 const x=P[i],z=P[i+2],h=P[i+1]-.075+(x*x+z*z)/(2*R)
 if(h>.037)continue
 streetUV[i]=x*dir.x+z*dir.z
 streetUV[i+1]=z*dir.x-x*dir.z
 streetUV[i+2]=european?3:2
}
for(const [i,s,l,w,tag] of walkFaces){
 const k=tag||(european?3:2)
 streetUV.set([s,0,k,s,w,k,l,w,k,s,0,k,l,w,k,l,0,k],i)
}
for(const [start,end] of clayFaces)for(let i=start;i<end;i+=3){
 streetUV[i]=P[i];streetUV[i+1]=P[i+2];streetUV[i+2]=4
}
// Carry aggregate across the full junction. Overlapping sectors all
// share terrain coordinates, without lane-specific tyre marks.
for(const [start,end] of capFaces)for(let i=start;i<end;i+=3){
 streetUV[i]=P[i];streetUV[i+1]=P[i+2];streetUV[i+2]=1.25
}
// A neighbouring bend can overlap a street even if it isn't connected
// to it in the graph. Keep the middle of every live road clear. The full
// subtraction applies only to triangles intruding into the running lane.
if(!lens)for(const {a,b,half,key} of footways.segments)if(!key.startsWith('exit')&&!tightForks.has(key)){
 // Preserve the actual rounded kerb behind a lane end. This guard
 // covers the carriageway centre, not the square around the fillet.
 const width=half-.041
 tightForks.set(key,{tail:[a,b],width,inner:width-.18})
}
streetUV=trimKerbs([...smoothTails,...tightForks.values()],roadHalf(step,2)-.003,P,C,streetUV,structureStart,[kerb,stone,shade,accent,pads])
StreetGrade.settle(tile,P,structureStart)
WaterSkin.dunes(tile,streetUV,P)
tile.pavement=mesh(root,P,C,true)
tile.pavement.geometry.setAttribute('street',new T.BufferAttribute(streetUV,3))
groundDetail(tile.pavement.material,!!tile.c.snow&&!tool&&!lens,tool||lens?null:tile);MountainRoad.shade(tile);StreetLamps.lit(tile.pavement.material,true);tile.pavement.material.transparent=true;tile.pavement.material.forceSinglePass=true;tile.pavement.renderOrder=-4
tile.details=[lines(root,ln,0x346841,.33),lines(root,strip,0xffebae,.88),lines(root,signs,0xfffeed,.78)]
tile.signs=tile.details.at(-1);tile.details[0].material.opacity=.11
tile.dot=group(root);tile.dot.visible=zoom<=66
let blocks=[],tints=[]
for(let i=0;i<tile.lots.length;i++){
let {v}=ps[i],[k,l]=town.lots[i]
if(!k)continue
let color=new T.Color((k===30?0x2f8f53:k===31?0x36a374:[0,0xe29763,0xeab75e,0xd6e9eb,0x487398,0xffbd6e,0x378c56,0xffeee7,0xde8157][k])??0x859ea6),w=step*.28
let [a,b,d,f]=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([x,z])=>surface(V(v.x+w*x,0,v.z+w*z),.068))
tri(a,b,d,color,blocks,tints);tri(d,f,a,color,blocks,tints)}
tile.hint=mesh(tile.dot,blocks,tints);tile.hint.material.transparent=true;tile.hint.material.forceSinglePass=true;tile.born=performance.now()
tile.root.updateMatrix()
trafficRevision++
tile.signature=signature(town)}
function shorePoint(d,j,u,r){
 const k=(j+1)%d.poly.length
 return mix(mix(d.city[j],d.city[k],u),mix(d.poly[j],d.poly[k],u),r)
}
// Both districts use the same crossing of their boundary, even if loaded separately.
const riverSeams=new Map()
function riverSeam(upstream,downstream){
 if(riverSeams.has(upstream.id))return riverSeams.get(upstream.id)
 const k=upstream.near.indexOf(downstream),a=upstream.pts[k],b=upstream.pts[(k+1)%upstream.pts.length]
 const span=a.distanceTo(b)*R
 const choices=[{point:upstream.river.end,cost:0}]
 for(let j=1;j<=12&&j*.8<span*.5-3;j++)for(const side of [-1,1])
  choices.push({point:mix(a,b,.5+side*j*.8/span).normalize(),cost:j*.4})
 for(const c of [upstream,downstream]){
  const t=townOf(c.id),map=streetMap(T,E,c),roads=t.roads||E.starter(t,E.streetGraph(map))
  const axis=localPoint(c,(c===upstream?downstream:upstream).v).normalize().negate()
  const sites=map.ps.filter((p,i)=>t.lots[i]?.[0]||t.sites?.[i])
  const links=map.edges.filter(([u,v,m])=>m||roads[E.link(u.num,v.num)])
  for(const q of choices){
   const start=localPoint(c,q.point)
   // Prefer a corridor continuing around the same side of the developed core.
   const target=c.river.path[c===upstream?34:14]
   q.cost+=1.8*target.distanceTo(start)
   for(let h=0;h<7;h++){
    const v=start.clone().addScaledVector(axis,h)
    if(h&&!insideLot({cell:map.poly},v)){q.cost+=100;break}
    for(const p of sites)q.cost+=Math.max(0,3.3-p.v.distanceTo(v))**2
    for(const [u,w] of links)q.cost+=3*Math.max(0,2.6-segPointDist(u.x,u.z,w.x,w.z,v.x,v.z))**2
   }
  }
 }
 const point=choices.sort((a,b)=>a.cost-b.cost)[0].point
 riverSeams.set(upstream.id,point)
 return point
}
function waterAtGate(d,j,gate){
 const c=d.c,n=c.near[j],stream=c.river
 if(!stream)return false
 const joint=!stream.source&&cells[stream.previous]===n?d.riverStart:
  !stream.mouth&&c.down===n?d.riverEnd:null
 return !!joint&&gate.distanceTo(localPoint(c,joint))<2.42
}
function fitRiver(d,t){
 const river=d.c.river
 if(!river)return
 const lots=d.lots.filter((p,i)=>t.lots[i]?.[0]||t.fields?.[i]||t.sites?.[i])
 d.riverStart=river.source?null:riverSeam(cells[river.previous],d.c)
 d.riverEnd=river.mouth?river.end:riverSeam(d.c,d.c.down)
 const startDelta=d.riverStart?localPoint(d.c,d.riverStart).sub(river.path[0]):V(0,0,0)
 const endDelta=localPoint(d.c,d.riverEnd).sub(river.path[48])
 const basePath=river.path.map((v,i)=>v.clone().addScaledVector(startDelta,1-smooth(0,24,i)).addScaledVector(endDelta,smooth(24,48,i)))
 const a=basePath[0],b=basePath.at(-1),len=a.distanceTo(b)
 const normal=V(b.z-a.z,0,a.x-b.x).normalize()
 const radius=d.step*.94+river.width
 // Prefer crossings on straight runs, away from intersections and dead ends.
 const degree=new Map(),roads=t.roads||d.starter||E.starter(t,E.streetGraph(d))
 for(const [u,v,main] of d.edges)if(!main&&roads[E.link(u.num,v.num)]){
  for(const node of [u,v])degree.set(node,(degree.get(node)||0)+1)
 }
 const avoid=[...degree].filter(([,n])=>n!==2).map(([v])=>v)
 // Leave a dry shoulder where an adjacent district has no river.
 const approaches=[]
 for(const [j,route] of d.highways.entries()){
  if(!route?.length)continue
  const gate=sharedGate(d.c,j)
  if(!waterAtGate(d,j,gate))approaches.push(gate)
 }
 const firstDir=new Map()
 for(const [a,b,main] of d.edges)if(!main&&roads[E.link(a.num,b.num)]){
  for(const [u,v] of [[a,b],[b,a]])if(degree.get(u)===2){
   const f=v.clone().sub(u).normalize()
   if(firstDir.has(u)&&firstDir.get(u).dot(f)>-.84)avoid.push(u)
   firstDir.set(u,f)
  }
 }
 const clearance=river.width+d.step*.46
 let score=Infinity
 for(let n=0;n<25;n++){
  let offset=n===0?0:(n%2?1:-1)*Math.ceil(n/2)*len*.056
  let path=basePath.map((v,i)=>v.clone().addScaledVector(normal,offset*(river.source?Math.cos(pi*i/96):Math.sin(pi*i/48))))
 // Enter the shared edge perpendicular to the boundary on both sides.
 for(let start of [true,false]){
  if(start&&river.source)continue
  const neighbour=start?cells[river.previous]:d.c.down
  const index=start?0:48,dir=start?1:-1
  const inward=localPoint(d.c,neighbour.v).normalize().negate()
  const edge=path[index],distance=edge.distanceTo(path[index+dir*9])
  for(let k=1;k<9;k++){
   const p=path[index+dir*k]
   const v=edge.clone().addScaledVector(inward,k*Math.min(distance/9,len/48))
   p.lerp(v,1-smooth(.02,.72,k/9))
  }
 }
  let cost=n*.0001
  for(let i=river.source?0:1;i<48&&cost<score;i++){
   const v=path[i]
   if(!insideLot({cell:d.poly},v)){cost=Infinity;break}
   for(const node of avoid){
    const dx=node.x-v.x,dz=node.z-v.z
    if(Math.abs(dx)<clearance&&Math.abs(dz)<clearance)cost+=.43*Math.max(0,clearance*clearance-dx*dx-dz*dz)
   }
   for(let p of lots){
    if(Math.abs(v.x-p.v.x)>radius||Math.abs(v.z-p.v.z)>radius)continue
    cost+=Math.max(0,radius*radius-v.distanceToSquared(p.v))
   }
  }
  if(cost<score){score=cost;d.channel=path}
  if(score===0)break
 }
 d.channel??=basePath.map(v=>v.clone())
 // Smooth the approach, pin the two bank tangents to the shared border.
 for(let pass=0;pass<3;pass++){
  const path=d.channel
  d.channel=path.map((v,i)=>!i||i===48?v:mix(v,mix(path[i-1],path[i+1],.5),.44))
 }
 for(const i of [0,48]){
  if(i===0&&river.source)continue
  const neighbour=i===0?cells[river.previous]:d.c.down
  const step=i===0?1:-1,axis=localPoint(d.c,neighbour.v).normalize().negate()
  const v=d.channel[i],last=d.channel[i+step*9],span=v.distanceTo(last)
  const p1=v.clone().addScaledVector(axis,span*.49)
  const p2=last.clone().addScaledVector(last.clone().sub(d.channel[i+step*10]).normalize(),span*.28)
  for(let k=1;k<9;k++){
   const t=k/9
   const mid=mix(p1,p2,t)
   d.channel[i+step*k]=mix(mix(mix(v,p1,t),mid,t),mix(mid,mix(p2,last,t),t),t)
  }
 }
 d.waterLine=d.channel.slice()
 // The sea fan takes over at the shore. Never grow a river strip across it.
 // Move inland rows away from occupied sites while preserving shared seams.
 for(let pass=0;pass<12;pass++){
  const prev=d.waterLine.slice()
  for(let i=river.source?0:3;i<46;i++){
   const v=prev[i],axis=prev[i+1].clone().sub(prev[Math.max(0,i-1)]).normalize()
   const side=V(axis.z,0,-axis.x)
   let shift=0
   for(const p of lots){
    const dx=v.x-p.v.x,dz=v.z-p.v.z,limit=d.step*.73+.69
    if(Math.abs(dx)>limit||Math.abs(dz)>limit)continue
    const dist=Math.hypot(dx,dz)
    if(dist<limit)shift+=(limit-dist)*Math.sign(dx*side.x+dz*side.z)
   }
   if(!shift&&!pass)continue
   const relax=i?mix(prev[i-1],prev[i+1],.5).sub(v).dot(side):0
   const q=v.clone().addScaledVector(side,Math.max(-.32,Math.min(.32,.68*shift+.32*relax)))
   if(q.distanceTo(prev[i+1])>.25&&(!i||q.distanceTo(prev[i-1])>.25)&&insideLot({cell:d.poly},q))d.channel[i]=d.waterLine[i]=q
  }
 }
 // Route across the whole district, keeping the common boundary rows fixed.
 const segments=[]
 for(const [u,v,main] of d.edges)if(main||roads[E.link(u.num,v.num)]){
  const h=u.distanceTo(v)
  if(h>.01)segments.push({u,v,x:(v.x-u.x)/h,z:(v.z-u.z)/h})
 }
 // Keep the spring pool and its first reach off streets and occupied plots.
 if(river.source){
  const base=d.channel[0],axis=d.channel[2].clone().sub(base).normalize()
  let best=Infinity,spring=base
  for(let x=-6;x<=6;x++)for(let z=-6;z<=6;z++){
   const q=base.clone().add(V(x,0,z))
   if(!insideLot({cell:d.poly},q))continue
   let cost=x*x+z*z
   for(const [u,v] of d.poly.map((u,j)=>[u,d.poly[(j+1)%d.poly.length]]))
    cost+=100*Math.max(0,3-segPointDist(u.x,u.z,v.x,v.z,q.x,q.z))**2
   for(const e of segments)cost+=70*Math.max(0,4-segPointDist(e.u.x,e.u.z,e.v.x,e.v.z,q.x,q.z))**2
   for(const p of lots)cost+=30*Math.max(0,4.2-q.distanceTo(p.v))**2
   if(cost<best){best=cost;spring=q}
  }
  d.waterLine[0]=d.channel[0]=spring
  d.waterLine[1]=d.channel[1]=spring.clone().addScaledVector(axis,.7)
 }
 const stride=Math.max(.82,d.step*.32),start=d.channel[1],finish=d.channel[47]
 const nodes=new Map(),heap=[]
 function insert(v,cost,prev){
  v.cost=cost;v.prev=prev
  const item={v,cost,rank:cost+v.pt.distanceTo(finish)}
  let i=heap.length
  while(i&&heap[(i-1)>>1].rank>item.rank){heap[i]=heap[(i-1)>>1];i=(i-1)>>1}
  heap[i]=item
 }
 function pop(){
  const top=heap[0],last=heap.pop()
  if(heap.length){
   let i=0
   while(i*2+1<heap.length){
    let j=i*2+1
    if(j+1<heap.length&&heap[j+1].rank<heap[j].rank)j++
    if(heap[j].rank>=last.rank)break
    heap[i]=heap[j];i=j
   }
   heap[i]=last
  }
  return top
 }
 function node(x,z){
  const key=x*4096+z
  if(nodes.has(key))return nodes.get(key)
  const pt=V(start.x+x*stride,0,start.z+z*stride)
  if(!insideLot({cell:d.poly},pt)){nodes.set(key,null);return null}
  let w=1,xx=0,xz=0,zz=0
  for(const p of lots)w+=3*Math.max(0,3.1-pt.distanceTo(p.v))**2
  for(const p of avoid)w+=(river.source?55:35)*Math.max(0,(river.source?3.05:2.65)-pt.distanceTo(p))**2
  for(const p of approaches)w+=50*Math.max(0,3.24-pt.distanceTo(p))**2
  for(const e of segments){
   const gap=(river.source?2.67:2.35)-segPointDist(e.u.x,e.u.z,e.v.x,e.v.z,pt.x,pt.z)
   if(gap<=0)continue
   const k=Math.min(1,gap)*(river.source?40:24)
   w+=Math.min(1,gap)*1.4
   xx+=k*e.x*e.x;xz+=k*e.x*e.z;zz+=k*e.z*e.z
  }
  for(let j=0;j<d.poly.length;j++){
   const u=d.poly[j],v=d.poly[(j+1)%d.poly.length]
   w+=9*Math.max(0,1.95-segPointDist(u.x,u.z,v.x,v.z,pt.x,pt.z))**2
  }
  const n={x,z,pt,w,xx,xz,zz,cost:Infinity}
  nodes.set(key,n);return n
 }
 const origin=node(0,0)
 if(origin)insert(origin,0,null)
 while(heap.length){
  const {v,cost}=pop()
  if(cost>v.cost)continue
  if(v.pt.distanceTo(finish)<stride*1.2){
   const path=[d.channel[48],finish]
   for(let p=v;p;p=p.prev)path.push(p.pt)
   path.push(d.channel[0])
   path.reverse()
   for(let pass=0;pass<5;pass++){
    const old=path.slice()
    for(let i=2;i<path.length-2;i++)path[i]=mix(old[i],mix(old[i-1],old[i+1],.5),.5)
   }
   const distances=[0]
   for(let i=1;i<path.length;i++)distances.push(distances[i-1]+path[i].distanceTo(path[i-1]))
   for(let i=2,j=2;i<47;i++){
    const s=blend(distances[1],distances.at(-2),(i-1)/46)
    while(j<path.length-2&&distances[j]<s)j++
    d.waterLine[i]=d.channel[i]=mix(path[j-1],path[j],(s-distances[j-1])/Math.max(.00001,distances[j]-distances[j-1]))
   }
   break
  }
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
   if(!x&&!z)continue
   const n=node(v.x+x,v.z+z)
   if(!n||n.cost<=cost)continue
   const h=Math.hypot(x,z),turn=v.prev?1-((v.x-v.prev.x)*x+(v.z-v.prev.z)*z)/(h*Math.hypot(v.x-v.prev.x,v.z-v.prev.z)):0
   const cross=(n.xx*x*x+2*n.xz*x*z+n.zz*z*z)/(h*h)
   const total=cost+stride*h*(n.w+cross)+turn*2
   if(total<n.cost)insert(n,total,v)
  }
 }
 if(river.mouth)WaterSkin.approach(d,lots,segments)
 d.channelWidths=d.waterLine.map((v,i)=>{
  let w=channelRadius(river,i)
  if(i>=48&&!river.mouth||i===0&&!river.source)return w
  for(const p of lots){
   const gap=v.distanceTo(p.v)-d.step*.67
   if(gap<w)w=Math.max(.56,gap)
  }
  for(const p of approaches)w=Math.min(w,Math.max(.56,p.distanceTo(v)-1.17))
  return w
 })
 // Limit contraction to a gradual taper while keeping the two border rows fixed.
 for(let i=1;i<=(river.mouth?48:47);i++)d.channelWidths[i]=Math.min(d.channelWidths[i],d.channelWidths[i-1]+.22)
 for(let i=47;i>0;i--)d.channelWidths[i]=Math.min(d.channelWidths[i],d.channelWidths[i+1]+.22)
 d.waterSegments=d.waterLine.slice(1).map((b,i)=>{
  const a=d.waterLine[i],dx=b.x-a.x,dz=b.z-a.z,r0=d.channelWidths[i],r1=d.channelWidths[i+1],pad=Math.max(r0,r1)+4
  return {a,dx,dz,r0,r1,inv:1/Math.max(1e-10,dx*dx+dz*dz),x0:Math.min(a.x,b.x)-pad,x1:Math.max(a.x,b.x)+pad,z0:Math.min(a.z,b.z)-pad,z1:Math.max(a.z,b.z)+pad}
 })

}
function estuary(d){if(d.c.river)WaterSkin.stream(d)}
function waterfront(d,t,m){
 Banks.build(d,t,m)
 const j=shoreIndex(d.c)
 if(j<0)return
 const port=t.lots.some(b=>b[0]===28)
 if(!t.beach&&!port)return
 const span=d.poly[j].distanceTo(d.poly[(j+1)%d.poly.length])
 function site(u,frame){
  const v=frame?.v||shorePoint(d,j,u,.965),p=group(m,...surface(v,.037).toArray())
  const out=frame?.out||shorePoint(d,j,u,1).sub(shorePoint(d,j,u,0)).normalize()
  p.rotation.y=Math.atan2(out.x,out.z)
  p.scale.setScalar(Math.min(2.3,span*.028))
  return (c,x,y,z,w,h,l,g)=>shape(p,c,x,y,z,w,h,l,g)
 }
 if(port){
  const level=t.lots.reduce((h,[k,l])=>k===28?Math.max(h,l||1):h,1)
  const f=berthFrame(d,j)
  d.portBounds=new T.Box3().setFromPoints([f.edge,f.v.clone().addScaledVector(f.out,8*f.size)]).expandByScalar(4*f.size+1)
  harbourQuay(site(.648,f),level,cafeStyle(d.c),f.approach)
 }
}
function waterView(c,place){
 dlg.close();setAsideHidden(true)
 const d=district(c),j=shoreIndex(c),lake=j<0
 const bank=d.banks?.[place]
 if(bank){fly(globalPoint(c,bank.at(0,-.28)),mobile?2410:2860);return}
 if(place==='port'&&!lake){
  const f=berthFrame(d,j)
  fly(globalPoint(c,f.v.addScaledVector(f.out,3*f.size)),Math.min(800,702/f.size))
  return
 }
 const v=place==='lake'&&d.lake?d.lake.center:place==='river'&&c.river?d.channel[26]:shorePoint(d,lake?lakeIndex(c):j,place==='beach'?.18:.5,lake?.53:place==='river'?.61:.92)
 fly(globalPoint(c,v),place==='river'?96:lake?260:550)
}
function seasideMenu(){
 const c=currentCell,t=cur(),level=t.beach||0,a=E.stats(t,s),mine=own()
 const coast=shoreIndex(c)>=0
 box(coast?'Морская набережная':c.river?'Речная набережная':'Лесное озеро','<p>'+nameOf(id)+' · '+(coast?'Здесь можно открыть пляж и обустроить грузовую пристань.':'Пресная вода на окраине города.')+'</p>')
 if(!coast&&c.hasLake)btn(dlg,'Показать озеро',()=>waterView(c,'lake'),'slim')
 if(c.river)btn(dlg,c.river.mouth?'Показать устье реки':'Показать реку',()=>waterView(c,'river'))
 if(level||coast)btn(dlg,level?'Показать пляж':'Показать берег',()=>waterView(c,'beach'))
 if(t.fishery)btn(dlg,'К рыбацкому причалу ↗',()=>waterView(c,'fish'),'slim')
 if(!mine&&!E.owner(s,id))return btn(dlg,'Взять управление',claim,'action')
 if(!mine)return
 const f=a.fishery,n=t.fishery||0
 const info=!f?'Рыбаки передают улов в магазины, кафе и на склады. В ящике 12 порций.':f.quality<55?'Лов приостановлен до восстановления чистоты воды до 55%.':a.power<0?'Для охлаждения улова нужно электричество.':f.stock===f.capacity?'Хранилище заполнено. Нужны работающие магазины, кафе или склады.':!f.catchToday?'Зимний перерыв. Расширь угодья для круглогодичного лова.':'Сегодня ожидается '+f.catchToday+' ящ. рыбы.'
 dlg.insertAdjacentHTML('beforeend','<section class="voice"><small>Рыболовные угодья · '+n+' / 2</small><p>'+info+'</p>'+(f?'<div>Чистота '+f.quality+'% · Запас '+f.stock+' / '+f.capacity+' ящ.<br>Выловлено '+(t.fishTotal||0)+' ящ. · Доставлено за прошлый день '+(t.lastCatch?.delivered||0)+' ящ.</div>':'')+'</section>')
 if(n<2)btn(dlg,n?'Расширить угодья · 95 ◈ · 2 ◈/день':'Открыть угодья · 60 ◈ · 1 ◈/день',async()=>{
  if(await act('fishery',n,0)){rebuild();waterView(c,'fish');note(n?'Хранилище расширено':'Рыболовные угодья открыты')}
 },'slim').id='fishBuild'
 const names=['Спуск к воде','Спасательный пост','Оживлённая набережная','Купальный сезон']
 const tasks=['Начнём с деревянного настила и ограждения у воды.','Перед открытием нужны вышка, буйки и места отдыха. При гостях счастье вырастет на 4.','Доберёмся до кафе по променаду. Сначала городу нужно работающее кафе.','Променад открыт. Проверь, хватает ли городу энергии и рабочих мест.']
 dlg.insertAdjacentHTML('beforeend','<section class="voice">'+portrait(2)+'<small>Берег · '+level+' / 3</small><h3>'+names[level]+'</h3><p>'+tasks[level]+'</p><div>Казна '+t.cash+' ◈'+'</div></section>')
  if(a.tourism){
  let v=a.tourism
  let issue=v.quality<55?'Жители жалуются на грязную воду. Купание закрыто до 55%.':a.power<0?'Пляж без электричества.':!v.visitors?'Сейчас холодный сезон.':'Пляж открыт'
  dlg.insertAdjacentHTML('beforeend','<section class="voice"><small>'+['Весна','Лето','Осень','Зима'][v.season]+' · '+(v.warm?'тёплый берег':'прохладный берег')+'</small><h3>'+issue+'</h3><p>Чистота '+v.quality+'% · Прогноз '+v.visitors+' посещений за день<br>Выручка '+v.revenue+' ◈ · Расход 2 ◈ · Итог '+v.net+' ◈</p><div>'+(t.beachAward?'✓ Чистый берег':'Цель · '+(t.beachVisits||0)+' / 50 посещений · чистота от 80%')+'</div><progress value="'+(t.beachVisits||0)+'" max="50"></progress></section>')
  if(!t.beachAward&&t.beachVisits>=50&&v.quality>=80)btn(dlg,'Чистый берег · +20 науки',async()=>{if(await act('beachAward'))seasideMenu()},'action')
  if(v.quality<100)btn(dlg,'Очистка стоков · повысить чистоту',()=>guideBuilding(17))
  btn(dlg,'Отель · +8 мест за уровень',()=>guideBuilding(16))
  btn(dlg,'Обновить показатели',seasideMenu,'slim')
 }
 if(level<3){
  if(level===2&&!a.levels[5])btn(dlg,'Найти место для кафе',()=>guideBuilding(5),'action')
  else btn(dlg,['Построить настил · 35 ◈','Открыть пляж · 75 ◈','Построить променад · 90 ◈'][level],async()=>{
   if(await act(coast?'seaside':'bank',level,0)){rebuild();waterView(c,'beach');note(['Спуск к воде готов','Пляж построен','Променад открыт'][level])}
  },'action').id='beachBuild'
 }
 if(!coast)return
 dlg.insertAdjacentHTML('beforeend','<p>Морской груз · доставлено '+(t.seaDelivered||0)+' ед. · в пути '+(t.inbound||[]).filter(x=>x.sea).reduce((sum,x)=>sum+x.qty,0)+' ед.</p>')
 if(a.levels[28]){
  btn(dlg,'К причалу',()=>waterView(c,'port'))
  btn(dlg,'Открыть линию между портами',logistics)
  for(let route of Object.values(s.cargo||{}))if(route.mode===2&&[route.from,route.to].includes(id)){
   let other=route.from===id?route.to:route.from
   btn(dlg,'Заказать груз · '+nameOf(other),()=>partner(other))
  }
 }else if(E.locked(t,28))dlg.insertAdjacentHTML('beforeend','<p>Морской порт откроется при 1 000 жителей. Сейчас '+E.population(t)+'.</p>')
 else btn(dlg,'Морской порт · выбрать участок',()=>guideBuilding(28))
}
function cropRows(tile,town,m){
 if(!Object.keys(town.fields).length)return
 const beds=group(m)
 for(const key in town.fields){
  const parcel=tile.lots[key],origin=parcel.v,size=tile.step*.24
  const p=group(beds,...surface(origin,siteLevel(0,size)).toArray())
  p.hothouses=tile.hothouses
  p.rotation.y=-tile.c.i*1.7
  p.scale.setScalar(size)
  p.snow=!!tile.c.snow
  p.fieldPlot=farmRowPlan(tile,parcel,origin,p.rotation.y,size,size,true)
  plantFarmRows(p,+key%3===0?1:0)
 }
 batch(beds)
 if(beds.children.length)beds.name='cropRows'
 else m.remove(beds)
}
function signature(t){
 // A scaffold is the same mesh on every construction day. The first tick
 // allocating an empty project map must not evict the whole visible town.
 const sites=t.sites?Object.keys(t.sites).filter(i=>t.sites[i]):[]
 const view=tool?.id===t.id&&!GridDesk.active?[tool.op,tool.k,lens,lens?t.day:0]:null
 const realty=t.properties?Object.entries(t.properties).map(([n,p])=>[n,p.kind,p.rev,p.style]):null
 return JSON.stringify([t.lots,realty,t.beach,t.fishery,t.fields,t.zones,t.roads,t.walk,t.cuts,sites,t.wards,t.signals,t.signalOff,t.routes,Regional.sig(t.id),view])
}
function dispose(o){o.removeFromParent();o.traverse(m=>{if(m.isInstancedMesh)m.dispose();else if(m.geometry&&![cube,cone,cyl,sphere].includes(m.geometry)){m.geometry.dispose();m.material.dispose()}})}
// Shared low-poly clumps. Local x/z footprint stays within a unit circle.
const gardenShapes=new Map()
function gardenShape(kind){
 if(gardenShapes.has(kind))return gardenShapes.get(kind)
 const pos=[],rgb=[],shoots=[]
 let seq=0
 const roll=()=>stoneHash(++seq,18,32)
 function face(a,b,c,col,light=1){
  pos.push(...a,...b,...c)
  const tint=new T.Color(col).multiplyScalar(light)
  for(let i=0;i<3;i++)rgb.push(tint.r,tint.g,tint.b)
 }
 function mound(x,y,z,r,h,col){
  // Two rings and a recessed base keep berries, flower centres and snow
  // caps rounded when seen from underneath or at eye level.
  const n=handheld?5:7,a=[],b=[]
  for(let i=0;i<n;i++){
   const t=i*tau/n,w=r*(.884+.116*roll())
   a.push([x+w*Math.cos(t),y+h*.32,z+w*Math.sin(t)])
   b.push([x+w*.814*Math.cos(t),y+h*(.712+.092*roll()),z+w*.814*Math.sin(t)])
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   face(a[i],a[j],[x,y,z],col,.56)
   face(a[i],b[i],a[j],col,.736)
   face(a[j],b[i],b[j],col,.93)
   face(b[j],b[i],[x,y+h,z],col,1.16)
  }
 }
 function leaf(x,y,z,a,w,h,d,col){
  const dx=Math.cos(a),dz=Math.sin(a)
  const l=[x+dz*w+dx*d*.43,y+.54*h,z-dx*w+dz*d*.43]
  const r=[x-dz*w+dx*d*.43,y+.54*h,z+dx*w+dz*d*.43]
  face([x,y,z],l,r,col,.65)
  face(r,l,[x+dx*d,y+h,z+dz*d],col,1.16)
 }
 if(Botany.cultivar(kind,face,mound,leaf,roll,shoots)){/* supplied by the regional nursery */}else if(kind==='palm'){
  // A central rib and two combs of separate, folded leaflets on each frond.
  const n=handheld?13:17,teeth=handheld?4:6
  for(let i=0;i<n;i++){
   const a=i*2.4,c=Math.cos(a),s=Math.sin(a),f=i/n
   const span=.88+.18*roll()-.26*f*f,rise=.39+.62*f
   const point=(t,w,fall=0)=>[span*t*c-w*s,rise*t+(.64-.13*f)*t*(1-t)-.53*t*t+fall,span*t*s+w*c]
   const tone=['#326e45','#478441','#80a942','#a9bd46'][Math.floor(f*4)]
   const end=point(1,0)
   for(let j=0;j<teeth;j++){
    const u=j/teeth,v=(j+1)/teeth,b=point(u,0),e=point(v,0)
    for(const side of [-1,1]){
     const outer=point(Math.min(1,u+.24),side*(.094+.124*Math.sin(3*u))*(1-u*.42),-.052-u*.045)
     const back=point(Math.min(1,v+.12),side*(.094+.124*Math.sin(3*v))*(1-v*.6),-.072-v*.046)
     face(b,e,outer,tone,.8+.34*roll())
     face(e,outer,back,tone,.78+.39*roll())
    }
    if(j===teeth-1)face(b,end,point(1.07,.017,-.06),tone)
   }
  }
 }else if(kind==='agave'||kind==='yucca'){
  const yucca=kind==='yucca',n=handheld?19:29
  for(let i=0;i<n;i++){
   const t=i/n,a=i*2.399,dx=Math.cos(a),dz=Math.sin(a),d=(.92-t*.75)*(.86+.25*roll()),h=.18+t*(yucca?1.12:.83)
   const v=(u,w,y)=>[u*d*dx-w*dz,y,u*d*dz+w*dx]
   const start=v(0,0,-.05),mid=v(.49,0,h*.39),tip=v(1,0,h)
   const col=yucca?(i%3?'#82953f':'#b4b642'):['#356960','#44897b','#5fac83','#98c483'][Math.floor(t*4)]
   for(const s of [-1,1]){
    const edge=v(.44,s*(yucca?.064:.128),h*.45),lip=v(.72,s*(yucca?.036:.078),h*.689)
    face(start,mid,edge,col,.57+.2*roll());face(edge,mid,lip,col,.8+.2*roll());face(mid,lip,tip,col,1+.3*roll())
   }
  }
  if(yucca)for(let i=0;i<5;i++){
   const a=i*2.4,x=.22*Math.cos(a),z=.22*Math.sin(a),h=1+.59*roll()
   leaf(0,0,0,a,.032,h,.22,'#778536')
   mound(x,h-.04,z,.09,.33,i%2?'#f58d44':'#ffcb54')
  }
 }else if(kind==='rush'){
  for(let i=0;i<(handheld?10:19);i++){
   const a=i*2.4,h=.6+.93*roll(),x=.32*Math.cos(a),z=.32*Math.sin(a)
   leaf(x,-.04,z,a,.058,h,.33,i%3?'#6c9136':'#c0bf55')
   if(i%4===1)mound(x+.303*Math.cos(a),h-.067,z+.303*Math.sin(a),.066,.304,'#995133')
  }
 }else if(kind==='fern'){
  // Each leaf curves along its midrib. Alternate pinnae point towards
  // the tip, becoming both shorter and lighter as the frond unfurls.
  const n=handheld?6:9,pairs=handheld?4:6
  for(let i=0;i<n;i++){
   const az=i*2.4,dx=Math.cos(az),dz=Math.sin(az),radius=.8-.45*i/n+.15*roll(),rise=.48+.7*i/n
   const p=(f,w,dh=0)=>[dx*radius*f-w*dz,rise*f+.93*f*(1-f)+dh,dz*radius*f+w*dx]
   const tone=['#315f38','#4e803d','#6d9e43','#85ab4c'][Math.floor(4*i/n)]
   face(p(0,-.028),p(0,.028),p(.46,0),'#5c8434')
   for(let j=0;j<pairs;j++){
    const u=.19+j*.755/pairs,end=u+.71/pairs,root=p(u,0)
    face(p(u,-.014),p(u,.014),p(end+.05,0),'#bcc965')
    for(const side of [-1,1]){
     const l=(.139+.04*roll())*(1-.64*u*u)*side
     const tip=p(u+.182,l,.018),mid=p(u+.066,l*.52,.034)
     face(root,mid,p(end,0),tone,.77+.37*u);face(mid,tip,p(end,0),tone,.86+.42*u)
    }
   }
  }
 }else if(kind==='bells'){
  // Nodding clusters of bellflowers with a pale folded corolla.
  for(let i=0;i<14;i++)leaf(0,0,0,i*2.4,.078,.32+.25*roll(),.36+.34*roll(),i%2?'#688941':'#426938')
  for(let i=0;i<(handheld?4:7);i++){
   const a=2.4*i,dx=Math.cos(a),dz=Math.sin(a),h=.69+.52*roll(),x=dx*.43,z=dz*.43
   const cap=[x,h,z],elbow=[x*.69,h+.04,z*.69]
   face([x*.11-.017,0,z*.11],[x*.11+.017,0,z*.11],elbow,'#547c37')
   face(elbow,[x*.73,h+.067,z*.73],cap,'#83a348')
   for(let j=0;j<5;j++){
    const pt=(k,r,y)=>[x+dx*.056+Math.cos(k*tau/5)*r,h-y,z+dz*.056+Math.sin(k*tau/5)*r]
    const b=pt(j,.077,.108),c=pt(j+1,.077,.108)
    face(cap,b,c,i%2?'#6964ba':'#9385d4',.84+.33*roll())
    face(b,pt(j+.5,.129,.138),c,i%2?'#c8bbef':'#a6b7f6')
   }
  }
 }else if(kind==='straw'){
  for(let i=0;i<(handheld?20:38);i++){
   const a=i*2.4,t=roll(),h=.27+t*.75,x=.23*Math.cos(a),z=.23*Math.sin(a)
   leaf(x,0,z,a,.054,h,.53*(1-t)+.12,i%3?'#adaa4d':'#e0b44e')
   if(i%6===1)mound(x+(.53*(1-t)+.12)*Math.cos(a),h-.07,z+(.53*(1-t)+.12)*Math.sin(a),.052,.21,'#ecc87d')
  }
 }else{
  for(let i=0;i<17;i++){
   const a=i*2.4,t=.42*Math.sqrt(roll())
   leaf(Math.cos(a)*t,-.03,Math.sin(a)*t,a,.063,.19+.33*roll(),.29+.179*roll(),['#699143','#89a749','#578332','#4d7528'][i%4])
  }
  for(let i=0;i<(kind==='lilac'?10:6);i++){
   const a=i*2.4,x=.56*Math.cos(a)*Math.sqrt(i/(kind==='lilac'?13:5)),z=.56*Math.sin(a)*Math.sqrt(i/(kind==='lilac'?13:5)),h=(kind==='lilac'?1:.64)+roll()*.42
   const base=[x*.63,-.03,z*.63],mid=[x*.8,h*.57,z*.86]
   const off=(v,k)=>[v[0]+.018*Math.cos(k),v[1],v[2]+.018*Math.sin(k)]
   for(let j=0;j<2;j++){
    const u=a+1.57*j
    face(off(base,u),off(base,u+pi),off(mid,u),'#406632')
    face(off(mid,u+pi),off(mid,u),off(base,u+pi),'#557932')
    face(off(mid,u),off(mid,u+pi),[x,h,z],'#63933b')
   }
   leaf(...mid,a,.055,.146,.117,'#739349')
   if(kind==='lilac'){
    for(let j=0;j<(handheld?4:7);j++){
     const b=j*2.4+i,r=.071-j*.006,dx=Math.cos(b),dz=Math.sin(b),v=h-.13+j*(handheld?.091:.055)
     const tip=[x+dx*r*1.68,v+.096,z+dz*r*1.68],left=[x-r*dz,v+.038,z+r*dx],right=[x+r*dz,v+.038,z-r*dx]
     face([x,v-.044,z],left,tip,j<3?'#754eac':'#ac77d8');face([x,v-.044,z],tip,right,j<3?'#9662c4':'#d8a2ed')
     face(left,right,tip,'#dcbee9')
    }
   }else{
    for(let j=0;j<6;j++){
     const b=j*tau/6,dx=Math.cos(b),dz=Math.sin(b)
     const tip=[x+.173*dx,h+.048+.042*roll(),z+.173*dz]
     const w=kind==='poppy'?.108:.066
     const l=[x+.117*dx-w*dz,h+.024,z+.117*dz+w*dx],r=[x+.117*dx+w*dz,h+.024,z+.117*dz-w*dx]
     const petal=kind==='poppy'?'#ff5635':kind==='cornflower'?'#7788f5':kind==='daisy'?'#fffae2':'#ffbc0a'
     face([x,h,z],l,r,petal,.825);face(r,l,tip,petal,1.214)
    }
    mound(x,h-.014,z,.073,.085,kind==='poppy'?'#492320':'#ed8c18')
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
 if(shoots.length)g.userData.shoots=shoots
 g.userData.species=kind;gardenShapes.set(kind,g);return g
}
const soilGeo=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2)
// Contact shadows can only darken the lit terrain. A coloured overlay in
// screen space stayed sunlit under each clump long after the sun went down.
const soilMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,0.,.37*(1.-smoothstep(.08,1.,length(v))));}`
})
const washes={soil:soilMat}
const gardenMat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
gardenMat.onBeforeCompile=sh=>{
 sh.uniforms.gardenTime=tide
 sh.vertexShader='uniform float gardenTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 transformed.x+=.048*position.y*position.y*sin(gardenTime*1.8+instanceMatrix[3].x*1.4+instanceMatrix[3].z); `)
}
for(const [surface,texture] of [[cityMaterial,'stone'],[woodMat,'wood'],[foliageMat,'leaves'],[gardenMat,'leaves'],[mobileLeaves,'wood']])StreetLamps.lit(SurfaceKit.detail(surface,texture))
NearNature.tactile(gardenMat)
// Build the next district's planting in spare slices on the approach.
// Publish geometry and obstacles together, never a half-built garden.
function growGardens(d,budget=Infinity){
 if(d.gardens)return
 if(d.gardenTask?.owner!==d.buildings)d.gardenTask={owner:d.buildings,iter:gardenSteps(d)}
 const end=performance.now()+budget
 do{
  if(d.gardenTask.iter.next().done){d.gardenTask=null;return}
 }while(performance.now()<end)
}
function* gardenSteps(d){
 const town=d.rehearsal||townOf(d.c.id),root=new T.Group(),step=d.step
 const stones=[],shrubs=[]
 if(!town)return
 const snow=!!d.c.snow,dry=!snow&&d.c._arid>.55,coast=!snow&&!d.c.high&&d.c.near.some(n=>n.r<0)
 d.gardenStones??=[]
 let watered=false
 const batches=new Map(),placed=[],matrix=new T.Matrix4(),scaleV=V(),rotation=new T.Quaternion()
 function plant(kind,x,z,r,angle,tone,source=kind){
  if(d.banks&&Object.values(d.banks).some(q=>Math.hypot(q.p.x-x,q.p.z-z)<2.02+r))return
  if(kind==='rose'||kind==='juniper'||kind==='spirea'||kind==='dogwood')source='bush'
  if(snow&&kind!=='soil'&&source!=='bank'){
   if(source==='bush')kind=tone<.39?'rowan':'juniperSnow'
   else if(kind!=='stone')return
  }else if(coast&&source==='bush'&&kind!=='soil'&&tone<.46)kind=tone<.24?'heliconia':'canna'
  else if(dry&&source!=='bank'&&kind!=='soil'){
   if(source==='bush')kind=(watered||coast)&&tone<.58?(tone<.33?'heliconia':tone<.49?'canna':'rose'):tone<.23?'sage':tone<.54?'oleander':tone<.75?'agave':tone<.93?'yucca':'stone'
   else if(!watered&&kind!=='stone')kind=tone<.09?'stone':tone<.55?'straw':tone<.74?'gold':tone<.88?'grass':'poppy'
  }
  if(kind!=='soil'&&kind!=='stone'&&source==='bush')r=Math.min(r,StreetUnits.local((kind==='heliconia'?1.17:.784)+tone*.303))
  if(kind!=='soil'&&kind!=='stone'&&source==='bush')shrubs.push({x,z,r})
  if(dry&&kind==='soil')r*=1.08
  const span=step*((dry||snow||coast||handheld)?9:7)
  if(dry&&source!=='bank'&&source!=='bush')source=source==='stone'?'grass':source==='grass'?source:'flower'
  const key=kind+source+':'+Math.floor(x/span)+':'+Math.floor(z/span)
  if(!batches.has(key))batches.set(key,{kind,source,batch:[]})
  const y=surface(V(x,0,z),kind==='soil'?.007:.0035).y
  rotation.setFromAxisAngle(up,angle)
  const meadow=['lilac','daisy','poppy','cornflower','gold','grass','sedge','straw','bells','fern','lavender','rudbeckia'].includes(kind)
  const height=meadow?Math.min(r,StreetUnits.local(kind==='lilac'?.435:kind==='grass'?.388:.61)):r
  const width=meadow?Math.min(r,StreetUnits.local(kind==='fern'?.798:.516)):r
  const rock=kind==='stone'
  const habit=source==='bush'&&kind!=='soil'&&!rock
  const variety=habit?stoneHash(Math.floor(211*x),Math.floor(193*z),31):.5
  const stretch=habit?.721+.612*variety:1
  matrix.compose(V(x,y,z),rotation,scaleV.set(width,height*(rock?.51+.273*tone:.86+.25*tone)*stretch,width*(rock?.758:habit?1.127-variety*.364:1)))
  if(rock)stones.push(Botany.rockFoot(matrix))
  batches.get(key).batch.push([matrix.clone(),rock?new T.Color(tone>.54?'#afa28d':'#878b83'):new T.Color().setRGB(.758+.34*tone+.115*variety,.792+.224*tone+.095*variety,.661+.467*tone+.194*(1-variety))])
  if(kind!=='soil'){
   placed.push([x,z,r])
   plant('soil',x,z,width*(source==='bush'?1.15:1.19),angle,tone,source)
  }
 }
 for(const [i,p] of d.ps.entries()){
  if(i%3===2)yield
  const k=town.lots[i]?.[0]
  watered=dry&&!!k&&stoneHash(i,d.c.i,39)<.78
  const fringe=!p.front&&!k&&stoneHash(i,d.c.i,37)<(handheld?.63:.90)
  if((!p.front&&!fringe)||town.fields?.[i]||town.sites?.[i]||town.zones?.[i]||k===2||isPark(k))continue
  let seq=0
  const rand=()=>stoneHash(d.c.i,i,++seq),v=p._spot||p.v
  const approach=p.facePoint||p.front
  const yaw=k&&approach?Math.atan2(approach.x-v.x,approach.z-v.z):0,co=Math.cos(yaw),si=Math.sin(yaw)
  const extent=k?step*plotScale(k)*(p._spotSetback??p.setback??p.fit??1):0
  const start=placed.length
  function fits(x,z,r){
   const dx=x-v.x,dz=z-v.z
   if(k&&Math.max(Math.abs(dx*co-dz*si),Math.abs(dx*si+dz*co))<extent+.91*r)return false
   if(!insideLot(p,{x,z})||!d.naturalSpace(x,z,r+.012))return false
   if(p.front&&segPointDist(v.x,v.z,p.front.x,p.front.z,x,z)<step*.075+r)return false
   let a=p.cell.at(-1)
   for(const b of p.cell){
    const u=d.roadCenters.get(a)||a,w=d.roadCenters.get(b)||b
    const lv=d._streets[E.link(a.num,b.num)]
    if(segPointDist(a.x,a.z,b.x,b.z,x,z)<r+.025)return false
    if(lv&&segPointDist(u.x,u.z,w.x,w.z,x,z)<(roadHalf(step,lv)+step*walkRatio)+r+.023)return false
    a=b
   }
   for(let j=start;j<placed.length;j++){
    const [u,w,s]=placed[j]
    if((u-x)**2+(w-z)**2<(.69*(s+r))**2)return false
   }
   return true
  }
  const flowers=['daisy','gold','lilac','poppy','cornflower','fern','bells','lavender','rudbeckia','sedge']
  const palette=Math.floor(stoneHash(i,d.c.i,81)*flowers.length)
  const spots=[]
  for(let j=0;j<(snow?fringe?8:28:fringe?34:k?175:82);j++){
   const n=Math.floor(rand()*p.cell.length)
   const q=mix(p.v,mix(p.cell[n],p.cell[(n+1)%p.cell.length],rand()),Math.sqrt(rand()))
   if(fits(q.x,q.z,.075))spots.push(q)
  }
  let bushes=0,blooms=0
  for(const size of (snow?[.206,.173,.117]:[.217,.183,.148,.118,.096,.078])){
   for(const {x,z} of spots){
    if(placed.length-start>=(fringe?(handheld?10:15):handheld?19:27))break
    const bush=size>.18||(!bushes&&size>.14)
    if(bush&&bushes>=(k?2:5))break
    const r=size*(.95+.13*rand())
    if(!fits(x,z,r))continue
    let kind='grass'
    if(snow&&!bush)continue
    if(bush){
     const dice=stoneHash(i,d.c.i,313+bushes++)
     kind=dice<.26?'bush':dice<.46?'juniper':dice<.649?'rose':dice<.82?'spirea':'dogwood'
    }
    else if(size>.09&&(blooms<2||rand()<.63))kind=flowers[(palette+(blooms++%2))%flowers.length]
    else if(rand()<.075)kind='stone'
    plant(kind,x,z,r,rand()*tau,rand())
    if(!snow&&(bush||kind==='daisy'||kind==='lilac')){
     for(let j=0;j<5;j++){
      const a=rand()*tau,t=r+.08+rand()*.10,u=x+t*Math.cos(a),w=z+t*Math.sin(a)
      const radius=.066+.05*rand()
      if(fits(u,w,radius))plant(j===0&&bush?flowers[palette]:j<2&&!bush?kind:'grass',u,w,radius,a,rand())
     }
    }
   }
  }
 }
 if(!snow)WaterSkin.fringe(d,plant)
 for(const {kind,source,batch} of batches.values()){
  const mesh=new T.InstancedMesh(kind==='stone'?flint:washes[kind]?soilGeo:gardenShape(kind),kind==='stone'?stoneFinish:washes[kind]||gardenMat,batch.length)
  mesh.castShadow=kind==='stone';mesh.name=kind==='stone'?'stone':source;mesh.userData.plant=kind;mesh.userData.soil=!!washes[kind];mesh.receiveShadow=!washes[kind]
  batch.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  root.add(mesh)
 }
 d.gardenStones.push(...stones);(d.lampShrubs??=[]).push(...shrubs)
 d.buildings.add(root);d.gardens=root
}


// Test a conservative disk around each 0.28 x 0.20 planting cell. Runs are split at
// the house, shore, gate, and all rendered footpaths, including diagonal driveways.
function farmRowPlan(d,lot,origin,yaw,size,rise,full=false){
 const co=Math.cos(yaw),si=Math.sin(yaw),rows=[]
 const point=(x,z)=>V(origin.x+size*(co*x+si*z),0,origin.z+size*(co*z-si*x))
 const allowed=(x,z)=>{
  if(!full&&Math.abs(x)<1.07&&Math.abs(z)<1.08)return false
  const q=point(x,z)
  if(!d.naturalSpace(q.x,q.z,.21*size+.018))return false
  for(let j=0;j<lot.cell.length;j++){
   const a=lot.cell[j],b=lot.cell[(j+1)%lot.cell.length],dx=b.x-a.x,dz=b.z-a.z
   if(dx*(q.z-a.z)-dz*(q.x-a.x)<.18*size*Math.hypot(dx,dz))return false
  }
  return true
 }
 let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity
 for(const a of lot.cell){
  const x=((a.x-origin.x)*co-(a.z-origin.z)*si)/size
  const z=((a.x-origin.x)*si+(a.z-origin.z)*co)/size
  minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z)
 }
 for(let j=Math.ceil(minX/.28);j<=Math.floor(maxX/.28);j++){
  const x=j*.28
  let start=null
  for(let k=Math.ceil(minZ/.2);k<=Math.floor(maxZ/.2)+1;k++){
   const ok=k<=Math.floor(maxZ/.2)&&allowed(x,k*.2)
   if(ok&&start===null)start=k
   if(!ok&&start!==null){
    for(let a=start;a+2<k;a+=12){
     const n=Math.min(12,k-a),z=(a+(n-1)*.5)*.2
     const y=surface(point(x,z),.023).y
     rows.push({x,z,n,col:Math.abs(j),y:(y-surface(origin,full?siteLevel(0,rise):siteLevel(lot.k,rise)).y)/rise,tilt:Math.atan((surface(point(x,z-.5)).y-surface(point(x,z+.5)).y)/rise)})
    }
    start=null
   }
  }
 }
 return rows
}
// All signals share the same curved hoods. Lenses face oncoming traffic
// and use one instanced draw including the radial falloff at night.
const signalVisor=(()=>{
 const vertices=[]
 for(let j=0;j<10;j++){
  const lip=(n,front)=>{
   const a=(n/10-.5)*3.27
   return [Math.sin(a),Math.cos(a),front?.34+.66*Math.cos(a):0]
  }
  vertices.push(...lip(j,0),...lip(j,1),...lip(j+1,1),...lip(j,0),...lip(j+1,1),...lip(j+1,0))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.computeVertexNormals()
 // A thin rolled lip is visible both from the kerb and from the lane.
 const idx=[]
 for(let j=0;j<vertices.length/3;j+=3)idx.push(j,j+1,j+2,j+2,j+1,j)
 return g.setIndex(idx)
})()
const signalFace=new T.PlaneGeometry(1,1)
function trafficLightMaterial(){
 return new T.ShaderMaterial({
  uniforms:{night:glazingNight},transparent:true,depthWrite:false,
  vertexShader:`varying vec2 v;varying vec3 tint;
   void main(){
    tint=instanceColor;v=(uv-.5)*4.6;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec2 v;varying vec3 tint;uniform float night;
   void main(){
    float r=length(v),core=1.-smoothstep(.91,1.,r);
    float power=step(.32,max(tint.r,tint.g));
    float halo=power*(.033+.29*night)*exp(-2.43*max(0.,r-.98))*(1.-smoothstep(1.9,2.26,r));
    float fac=.91-.145*r*r+.27*exp(-7.*dot(v-vec2(-.29,.38),v-vec2(-.29,.38)));
    float beads=1.-smoothstep(.19,.41,length(fract(v*6.5)-.5));
    fac+=beads*.27*(1.-smoothstep(.04,.19,fwidth(v.x)));
    vec3 col=tint*mix(1.,fac,core)*(1.+power*(.39+.96*night));
    col+=vec3(.13,.18,.19)*core*smoothstep(.16,.96,v.y)*(.55+.3*power);
    gl_FragColor=vec4(col,max(halo,core));
    #include <colorspace_fragment>
   }`
 })
}
// A stop line remains attached to its traffic phase. Fit the mast on the
// verge of the surveyed carriageway, including tight turns and rural tails.
function signalFoot(tile,origin,dir,h,stop){
 const shoulder=V(dir.z,0,-dir.x),base=origin.clone().addScaledVector(dir,stop-.065)
   .addScaledVector(shoulder,h+tile.step*(walkRatio-.006))
 function clear(p){
  const on=(a,b,w)=>segPointDist(a.x,a.z,b.x,b.z,p.x,p.z)<w+.043
  for(const {a,b,half} of tile.footways?.segments||[])if(on(a,b,half))return false
  for(const path of tile.turns.values())if(path)for(let i=1;i<path.length;i++)
   if(on(path[i-1],path[i],roadHalf(tile.step,path[i].roadLevel||3)))return false
  for(const path of tile.exits)if(path)for(let i=1;i<path.length;i++)
   if(on(path[i-1],path[i],roadHalf(tile.step,2)))return false
  return true
 }
 if(clear(base))return base
 for(const shift of [0,.105,-.105,.21,-.21,.36,-.36,.52,.71,.94,1.22])
  for(const side of [0,.07,-.071,.15,.24,.34]){
   const p=base.clone().addScaledVector(dir,shift).addScaledVector(shoulder,side)
   if(clear(p)&&!tile.onGrounds(p.x,p.z,.046)&&shoreClear(tile,p.x,p.z,.03)&&
      !tile.signalLamps.some(o=>o.base.distanceToSquared(p)<.01))return p
  }
 return base
}
const signalScale=StreetUnits.signal
function signalPost(post){
 post.scale.setScalar(signalScale)
 const steel='#475361',edge='#18212a',shell='#243039',silver='#b2b9ad'
 const rod=(c,y,r,h)=>shape(post,c,0,y,0,r,h,r,cyl)
 rod(steel,.167,.0086,.334)
 rod(edge,.024,.016,.047)
 rod('#737975',.005,.021,.01)
 for(const y of [.045,.054,.276,.298])rod('#8d978e',y,.01,.005)
 shape(post,edge,0,.297,.006,.017,.012,.036)
 shape(post,steel,0,.356,0,.012,.126,.012)
 for(let s of [-1,1]){
  shape(post,'#758088',0,.36+s*.047,.008,.019,.009,.025)
  shape(post,'#62727c',s*.026,.36,.019,.002,.123,.011)
 }
 shape(post,edge,0,.36,.022,.052,.139,.027)
 shape(post,'#aab3a8',0,.36,.035,.049,.136,.002)
 shape(post,shell,0,.36,.037,.046,.133,.004)
 for(let j=0;j<3;j++){
  const y=.403-j*.043
  shape(post,edge,0,y,.04,.019,.006,.019,cyl).rotation.x=pi/2
  shape(post,'#131c24',0,y,.043,.017,.0026,.017,cyl).rotation.x=pi/2
  shape(post,'#232d32',0,y,.043,.0195,.0195,.024,signalVisor)
 }
 // Pedestrian call box, with one enamel instruction strip.
 shape(post,'#daa13f',0,.138,.013,.021,.033,.014)
 shape(post,edge,0,.136,.021,.006,.005,.006,cyl).rotation.x=pi/2
 shape(post,silver,0,.148,.021,.014,.004,.001)
}
function buildModels(tile){drain(modelSteps(tile))}
function* modelSteps(tile,streaming=false){
// Only the hidden work-in-progress group can span frames. Preserve the
// local placement sequence across visits to other towns' generators.
function* pauseModels(){const saved=seed;yield;seed=saved}
tile.approachHeight=null
GridArt.prepare(tile,tile.rehearsal||townOf(tile.c.id))
tile._hotWires=null
tile.gridCode=JSON.stringify(tile.wireTown?.electric?.lines)
tile.parkBeds=null;tile.pathLights=[];tile.hothouses=[];tile.parkSeats=[];tile.gardenStones=[]
tile.fireDoors=new Map();tile.streetTrunks=[];tile.parkSurface=null;tile.parkObstacles=[];tile.gardens=null;tile.gardenTask=null;tile.flues=[];tile.works=[];tile.factoryBatches=[];tile.lampShrubs=[];tile.perches=[];tile.fallenTrees=[];tile.plotTimber=[];tile.palms=[];tile.verandas=0
let town=tile.rehearsal||townOf(tile.c.id),m=group(tile.root),{step}=tile;tile.buildings=m;tile.bldBorn=performance.now();seed=tile.c.i+113
if(!tile.woodsGroup)buildWoods(tile)
if(tile.popGroup){dispose(tile.popGroup);tile.popGroup=null}
if(tile.popRing){dispose(tile.popRing);tile.popRing=null;tile.popRingMat=null}
tile.signalLamps=[]
if(streaming)yield* pauseModels()
for(const ctl of new Set(tile.controls.values()))for(const head of ctl.heads){
 const {dir,h,stop}=head
 const q=signalFoot(tile,ctl.v,dir,h,stop)
 const base=surface(q,StreetGrade.walk-.001+deckLift(tile,q.x,q.z)),post=group(m,...base.toArray())
 post.rotation.y=Math.atan2(dir.x,dir.z)
 signalPost(post)
 tile.signalLamps.push({ctl,head,base})
}
for(let [i,parcel] of tile.ps.entries()){
if(streaming?i%3===0:i%40===39)yield* pauseModels()
let [k,l]=town.lots[i]||[0,0],v=k?(parcel._spot||parcel.v):parcel.v
if(town.fields?.[i])continue
let isPop=k>0&&tile._focusLot===i
let sFactor=parcel._spotSetback??parcel.setback??parcel.fit??1
let size=step*plotScale(k)*sFactor*(parcel.civicScale||1)
// Street-scale storeys. Shape and capacity belong to the model; a tower
// no longer gets an extra 32% vertical stretch on top of its floor count.
let rise=siteRise(k,size)
let surf=surface(v,siteLevel(k,rise))
let p
if(isPop){tile.popGroup=group(tile.root,surf.x,surf.y,surf.z);p=group(tile.popGroup,0,0,0)}
else p=group(m,surf.x,surf.y,surf.z)
p.snow=!!tile.c.snow;p.plotOrigin=surf;p.safeTree=tile.safeTree;p.scale.set(size,rise,size);p.rotation.y=parcel.facePoint?Math.atan2(parcel.facePoint.x-v.x,parcel.facePoint.z-v.z):-tile.c.i*2.4
if(isPop){
tile.popBorn=-1
let rg=new T.RingGeometry(size*.72,size*1.08,28);rg.rotateX(-Math.PI/2)
tile.popRingMat=new T.MeshBasicMaterial({color:0xffe47a,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false})
tile.popRing=new T.Mesh(rg,tile.popRingMat);tile.popRing.position.copy(surface(v,.08));tile.root.add(tile.popRing)}
if(!k&&town.sites?.[i]){
p.position.y=surface(v).y
for(let x of [-.76,.76])for(let z of [-.65,.65])shape(p,'#f5ba5b',x,.61,z,.06,1.22,.06)
for(let h of [.26,.68,1.1])shape(p,'#e8dfcd',0,h,0,1.64,.064,1.41)
shape(p,'#db9042',-.82,1.2,0,.09,2.4,.09);shape(p,'#f9be5f',-.39,2.38,0,1.74,.1,.11)
continue}
if(k){
 l=Math.max(1,Math.min(4,Number(l)||1))
 if([4,7,11,33].includes(k)&&parcel.bay)paintRetailBay(m,parcel.bay)
 if(k===7&&parcel.medical)MotorAccess.ambulanceRamp(p,parcel.medical)
 if(k===32){
  if(parcel.patrol)MotorAccess.ambulanceRamp(p,parcel.patrol)
  p.commons={variant:parcel.patrol?'patrol':'bikes'}
 }
 if(k===2)p.hothouses=tile.hothouses
 if(k===2)p.fieldPlot=parcel.fieldPlot=farmRowPlan(tile,parcel,v,p.rotation.y,size,rise)
 if(k===14&&parcel.frontA&&parcel.facePoint){
  const key=E.link(parcel.frontA.num,parcel.frontB.num)
  const edge=roadHalf(step,tile._streets?.[key]||2)+step*walkRatio
  const end=(parcel.facePoint.distanceTo(v)-edge+.03)/size
  if(end>.955){
   const dz=end-.942,drop=.066-(StreetGrade.lip-siteLevel(k,rise))/rise
   const apron=shape(p,'#cfc3ac',0,.056-drop/2,.942+dz/2,1.16,.02,Math.hypot(dz,drop))
   apron.rotation.x=Math.atan2(drop,dz)
  }
 }
 if(k===13)p.gardens=farmRowPlan(tile,parcel,v,p.rotation.y,size,rise)
 if(isPark(k))p.commons=Parkland.build(tile,parcel,p,k,l,i)
 parcel.h=building(tile,p,k,l,i,isPop)*rise
 if(p.finish)Verandas.furnish(tile,p,k,l,i)
 if(tile.c.snow)SnowWorld.scenery(tile,p,k)
 if(tile.power?.served[i]===false)GridArt.shed(p)
 parcel.shell=isPark(k)?null:streetShell(p)
 if(p.shutters)tile.fireDoors.set(i,p.shutters)
}
else{
if(!parcel.front&&!town.zones?.[i]&&i>62&&stoneHash(tile.c.i,i,98)<.109&&tile.naturalSpace(v.x,v.z,step*.23)&&tile.beachGap(v.x,v.z)>=6+step*.55&&shoreClear(tile,v.x,v.z,step*.56)){
 const fallen=group(p);fallen.rotation.y=6*stoneHash(tile.c.i,i,33)
 const girth=.76+.4*stoneHash(i,tile.c.i,3)
 fallen.scale.set(.62+.52*stoneHash(i,tile.c.i,73),girth,girth)
 const yaw=p.rotation.y+fallen.rotation.y
 const bark=stoneHash(i,tile.c.i,42)<.45&&!tile.c.snow&&!Botany.collides(tile.deadwood,v.x,v.z,size*.61)&&
  !tile.forestTrunks.some(t=>(t.x-v.x)**2+(t.z-v.z)**2<(size*.56+t.r)**2)
 if(bark){
  tile.fallenTrees.push(v);tile.plotTimber.push(Botany.ellipse(v.x,v.z,.474*size*fallen.scale.x,.094*size*girth,yaw))
  for(const angle of [.36,1.12,2.1])shape(fallen,'#493724',0,.085+.088*Math.sin(angle),.088*Math.cos(angle),.012,.88,.012,cyl).rotation.z=pi/2
  for(const sign of [-1,1])shape(fallen,'#96572f',.471*sign,.086,0,.039,.009,.039,cyl).rotation.z=pi/2
  shape(fallen,'#728c35',-.17,.177,0,.156,.036,.076,sphere)
  shape(fallen,'#60402c',.18,.134,.069,.032,.226,.031,cyl).rotation.x=.94
  shape(fallen,'#67432e',0,.086,0,.094,.92,.094,cyl).rotation.z=pi/2
  for(const sign of [-1,1])shape(fallen,'#d7ab72',.462*sign,.086,0,.072,.012,.072,cyl).rotation.z=pi/2
  shape(fallen,'#815035',-.21,.19,0,.033,.16,.033,cyl).rotation.z=.62
 }
 for(let j=0;j<3;j++){
  const w=.08+.095*stoneHash(i,j,91)
  const x=j*.21-.18,z=.22+.12*(j%2)
  shape(fallen,['#8d8874','#a7a28a','#777e68'][j],x,.009,z,w,w*.79,w*.76,j===1?flint:schist)
 }
 // Reserve this parcel for its grounded stones and log.
 continue
}
const wild=!parcel.front&&!town.zones?.[i]&&!town.sites?.[i]&&i>=22&&tile.naturalSpace(v.x,v.z,step*.13)
const patch=granite(v.x*.105,v.z*.105,tile.c.i*.034)
let a=wild&&stoneHash(i,tile.c.i,47)<.74+.25*smooth(.25,.62,patch)?(patch>.46?3:2):0
if(tile.beachGap(v.x,v.z)<6+step*.55||!shoreClear(tile,v.x,v.z,step*.56))continue
if(tile.c._arid>.55&&!tile.c.snow&&!tile.c.high){
 if(a||(!town.lots[i]?.[0]&&parcel.front&&!town.fields?.[i]&&!town.sites?.[i]&&!town.zones?.[i]&&stoneHash(i,tile.c.i,48)<.47)){
  for(let j=0;j<Math.max(1,a-1);j++){
   const x=j*1.12,z=-j*.74,h=1.15+.93*stoneHash(i,j,tile.c.i)
   if(!tile.safeTree(p,x,z,h))continue
   const phase=stoneHash(i,j,11)*tau,oak=(i+j)%3===0
   const stem=group(p,x,0,z);stem.rotation.y=phase
   if(!oak){
    tile.palms.push(v)
    const lean=h*(.058+.159*stoneHash(j,i,177))
    for(let t=0;t<4;t++){
     const u=t*.25,x0=lean*u*u,x1=lean*(u+.25)**2,w=.025*h*(1.21-.65*u)
     shape(stem,t%2?'#99633c':'#ab7651',(x0+x1)/2,h*(u+.125),0,w,h*.26,w,cyl).rotation.z=-Math.atan2(x1-x0,h*.25)
     shape(stem,'#70513a',x1,h*(u+.24),0,w*1.056,.029*h,w*1.056,cyl)
    }
    shape(stem,'#855634',lean,h*.98,0,.065*h,.061*h,.065*h,sphere)
    for(let n=0;n<5;n++)shape(stem,n%2?'#c99e3d':'#b66526',lean+.063*h*Math.cos(2.4*n),h*(.949+.006*n),.049*h*Math.sin(2.4*n),.016*h,.023*h,.018*h,sphere)
    const spread=h*(.509+.254*stoneHash(i,j,47))
    shape(stem,'#ffffff',lean,h,0,spread,h*(.51+.36*stoneHash(i,j,120)),spread,gardenShape('palm')).rotation.y=phase*3
    if(stoneHash(i,j,180)>.38){
     const tall=.14+.11*stoneHash(i,j,177)
     shape(stem,'#ffffff',-.052,-.002,.128,tall,.71*tall,tall,gardenShape(i%2?'canna':'heliconia')).rotation.y=phase
    }
   }else{
    shape(stem,'#795133',0,h*.3,0,.053*h,h*.6,.056*h,cyl)
    for(let b=0;b<5;b++){
     const fork=group(stem,0,h*(.37+.043*b),0);fork.rotation.y=b*2.4
     shape(fork,'#805433',h*.158,h*.162,0,.024*h,h*.465,.026*h,cyl).rotation.z=-.78
     const r=(.28+.102*stoneHash(j,b,i))*h
     shape(fork,['#87a44d','#95a73f','#69883a','#abb849','#96a842'][b],.306*h,.355*h,0,r,h*(.16+.02*(b%3)),r,oakLeaves)
     shape(fork,'#627b38',.28*h,.296*h,0,r*.68,.125*h,r*.68,sphere)
    }
    shape(stem,'#acb945',0,h*.95,0,.34*h,.17*h,.36*h,oakLeaves)
   }
  }
 }
}else if(tile.c.snow){
 const trees=a||(!parcel.front&&i>22&&stoneHash(tile.c.i,i,391)<.22?1:0)
 for(let j=0;j<trees;j++){
  const angle=i+j*2.1,w=.18+.45*j
  tree(p,Math.cos(angle)*w,Math.sin(angle)*w,.83+stoneHash(j,i,22)*.87)
 }
}else if(tile.c.high){for(let j=0;j<a;j++){let x=(rand()-.5)*2.2,z=(rand()-.5)*2.2,h=.98+rand()*1.1;if(!tile.safeTree(p,x,z,h))continue;fir(p,x,z,h,6*stoneHash(i,j,7))}}else if(a){
let grove=granite(v.x*.096,v.z*.096,tile.c.i*.02)
let count=grove>.42?a+(handheld?1:3):a
for(let j=0;j<count;j++){
let angle=j*2.4+i,r=.19+Math.sqrt(j)*.53
tree(p,Math.cos(angle)*r,Math.sin(angle)*r,.78+rand()*1.06)}}}}
if(streaming)yield* pauseModels()
// Preserve movable doors outside the static city batch.
const shutters=[]
for(const root of [m,tile.popGroup])if(root)for(const model of root.children)if(model.shutters){
 const holder=new T.Group()
 holder.position.copy(model.position);holder.rotation.copy(model.rotation);holder.scale.copy(model.scale)
 for(const door of model.shutters)holder.add(door)
 shutters.push([root,holder])
}
tile.approachHeight=null
tile.blockBounds=tile.portBounds=null
MotorAccess.build(tile,m)
waterfront(tile,town,m);if(tile.c.snow)SnowWorld.roadside(tile,m)
if(streaming)yield* pauseModels()
batch(m,tile)
if(streaming)yield* pauseModels()
// Retain the static sets before attaching moving doors, lamps and industry.
tile.staticScenery=m.children.filter(m=>m.isInstancedMesh)
if(town.fields)cropRows(tile,town,m);if(tile.popGroup)batch(tile.popGroup,tile);for(const [root,g] of shutters)root.add(g)
Parkland.finish(tile,m)
if(streaming)yield* pauseModels()
Industry.finish(tile,m,tile.popGroup)
if(streaming)yield* pauseModels()
MotorAccess.shutters(tile,m)
GridArt.build(tile)
tile.signalLED=null
if(tile.signalLamps.length){
 const leds=tile.signalLED=new T.InstancedMesh(signalFace,trafficLightMaterial(),tile.signalLamps.length*3)
 const matrix=new T.Matrix4()
 for(const [i,{head,base}] of tile.signalLamps.entries())for(let j=0;j<3;j++){
  const q=base.clone().addScaledVector(head.dir,.0449*signalScale);q.y+=(.403-j*.043)*signalScale
  matrix.makeRotationY(Math.atan2(head.dir.x,head.dir.z)).scale(V(.0676*signalScale,.0676*signalScale,1))
  leds.setMatrixAt(i*3+j,matrix.setPosition(q))
 }
 m.add(leds);updateSignals(tile)
}
tile.dot.visible=false}
// Retain progress, not meshes, across editor rebuilds and day boundaries.
const savedWalkers=new Map(),savedFleet=new Map(),savedLinks=new Map()
function remember(map,key,value,limit){
map.delete(key);map.set(key,value)
if(map.size>limit)map.delete(map.keys().next().value)}
function samePath(a,b){return a?.pts.length===b?.pts.length&&a.pts.every((p,i)=>p.distanceToSquared(b.pts[i])<1e-7)}
// Unplanned cross-border streets must also participate in the vehicle graph.
function connectNearby(tile){
for(let neighbor of tile.c.near){
let other=cache.get(neighbor.id);if(!other)continue
let [a,b]=tile.c.id<neighbor.id?[tile,other]:[other,tile]
let i=a.c.near.indexOf(b.c),j=b.c.near.indexOf(a.c)
if(a.exits[i]||b.exits[j]||i<0||j<0)continue
let span=Math.min(a.step,b.step),limit=span*3.3,normal=a.c.v.clone().sub(b.c.v).normalize()
function candidates(d,idx){
let edge=d.poly[idx],end=d.poly[(idx+1)%d.poly.length],out=[]
for(let [v,links] of d._roadAdj){
if(segPointDist(edge.x,edge.z,end.x,end.z,v.x,v.z)>limit)continue
let world=globalPoint(d.c,v)
out.push({v,world,offset:world.dot(normal)*R})}
return out}
let A=candidates(a,i),B=candidates(b,j),best=limit,choice
for(let u of A)for(let v of B){
let length=u.world.distanceTo(v.world)*R
if(length>=best||length<.05||u.offset*v.offset>0)continue
let mid=mix(u.world,v.world,u.offset/(u.offset-v.offset)).normalize()
let left=localPoint(a.c,mid),right=localPoint(b.c,mid)
function obstructed(d,p,q){
 for(let j=0;j<=12;j++){
  const a=mix(p,q,j/12)
  if(!shoreClear(d,a.x,a.z,d.step*.18))return true
  if(a.distanceTo(p)>d.step*.42&&!d.clearSpace(a.x,a.z,d.step*.17))return true
 }
 return d.lots.some((l,i)=>{
  if(!l.k&&!townOf(d.c.id).fields?.[i])return false
  const c=l._spot||l.v
  if(segPointDist(p.x,p.z,q.x,q.z,c.x,c.z)<d.step*.515)return true
  if(l.k===2||townOf(d.c.id).fields?.[i])return l.cell.some((a,j)=>{
   const b=l.cell[(j+1)%l.cell.length]
   return segPointDist(p.x,p.z,q.x,q.z,a.x,a.z)<d.step*.18||segPointDist(a.x,a.z,b.x,b.z,q.x,q.z)<d.step*.18
  })
  return false
 })}
if(obstructed(a,u.v,left)||obstructed(b,v.v,right))continue
choice=[[a,i,u.v,left],[b,j,v.v,right]];best=length}
if(!choice)continue
for(let [d,k,start,end] of choice){
start=d.roadCenters.get(start)||start
let path=[start,end],P=[],C=[],width=roadHalf(d.step,2)*2
path.shortcut=true
const origin=d.roadCenters.get(start)||start,dist=origin.distanceTo(end)
const along=t=>mix(origin,end,t/dist)
function ribbon(w,y,color,lo=0,hi=dist){
 if(hi<=lo)return
 const n=V(end.z-origin.z,0,origin.x-end.x).normalize().multiplyScalar(w/2),c=new T.Color(color)
 const section=t=>[1,-1].map(sign=>{
  const q=along(t).addScaledVector(n,sign)
  return surface(q,(typeof y==='function'?y(t):y)+deckLift(d,q.x,q.z))
 })
 let [u,v]=section(lo)
 const count=Math.ceil((hi-lo)/.18)
 for(let j=1;j<=count;j++){
  const [z,x]=section(blend(lo,hi,j/count))
  tri(u,v,x,c,P,C);tri(x,z,u,c,P,C)
  u=z;v=x
 }
}
// The link is added after the old stop cap. Open the asphalt above its rim.
ribbon(width+2*d.step*walkRatio,StreetGrade.road-.001,'#d8d1be')
ribbon(width,t=>StreetGrade.link(d.step,t),'#444e5c')
for(let s=d.step*.23;s<dist;s+=d.step*.24)ribbon(d.step*.009,t=>StreetGrade.link(d.step,t)+.00125,'#fff9df',s,Math.min(dist,s+d.step*.11))
let road=mesh(d.root,P,C,true)
d.exits[k]=path;d.smoothHighways[k]=path
d.shortcuts??=new Map();d.shortcuts.set(k,road)
d._needsSync=true;d.addPavement(start,end,width*.5+span*walkRatio)
if(d.woodsGroup)buildWoods(d)}
trafficRevision++}}
function drop(tile){
if(tile.airport?.station?.location&&tile.c.airspace)delete tile.c.airspace
if(typeof CityAtmosphere!=='undefined')CityAtmosphere.onDrop(tile)
for(let k of tile.shortcuts?.keys()||[]){
let n=cache.get(tile.c.near[k].id),j=n?.c.near.indexOf(tile.c),road=n?.shortcuts?.get(j)
if(road){dispose(road);n.shortcuts.delete(j);n.exits[j]=null;n.smoothHighways[j]=[]}}

tile.signalLED?.material.dispose()
if(tile.fleet){
remember(savedWalkers,tile.c.id,tile.fleet.people.filter(p=>p.visible),6)
remember(savedFleet,tile.c.id,tile.fleet.vehicles,6)
if(crowd===tile.fleet.crowd){crowd=null;vehicles=[];people=[];crowdTileId=-1}
StreetPeople.release(tile.fleet.avatar)
for(let m of [tile.fleet.body,tile.fleet.lights,tile.fleet.avatar]){m.dispose();m.material.dispose()}
tile.fleet.crowd.removeFromParent();tile.fleet=null}
for(let lk of [...worldLinkSeeded])if(lk.startsWith(tile.c.id+'/')||lk.endsWith('/'+tile.c.id))worldLinkSeeded.delete(lk)
trafficRevision++;worldVehicles=worldVehicles.filter(v=>{
if(!v.meta.ids.includes(tile.c.id))return true
remember(savedLinks,v.key,{meta:v.meta,s:v.s,dir:v.dir,speed:v.speed,wait:v.wait},192)
return false})
dispose(tile.root);cache.delete(tile.c.id)}
function rebuild(focusLot=-1,onlyLevel=false){
// An unpriced disconnection can change the power badge without touching
// cash, population or the simulation clock. Refresh on the next frame.
guideStamp='';guideCheck=0
Regional.sync()
let tile=current()
if(onlyLevel&&![7,14].includes(cur().lots[focusLot]?.[0])&&tile?.buildings&&!tile.inProgress&&zoom>66){
tile.signature=signature(cur())
dispose(tile.buildings);tile._focusLot=focusLot
tile.signalLED?.material.dispose()
buildModels(tile);tile._focusLot=-1;tile.bldBorn=0
if(tile._fx)tile._fx.sig=tile.signature
dirty=true;return}
if(tile)drop(tile)
if(zoom>30){
 const d=district(byId.get(id))
 // A new view can fade in. The same visible street never fades away
 // during a handover, resurfacing or a change to a municipal service.
 if(tile||focusLot>=0)d.born=0
 if(focusLot>=0)d._focusLot=focusLot
 if(zoom>62)buildModels(d)
 if(tile||focusLot>=0){d.bldBorn=0;d._focusLot=-1}
 crowdTileId=-1
 if(zoom>105)spawnPeople()
}
dirty=true}

let streetCam=false
let crowdTileId=-1,crowd=null,vehicles=[],avatar=null,carBodyMesh=null,carLightMesh=null,mark=null,simTime=0
let worldCrowd=null,worldCarBody=null,worldCarLight=null,worldVehicles=[],worldLinkSeeded=new Set()
const MAX_WORLD_V=512
function hideMark(){if(mark){dispose(mark);mark=null}}
function highlight(n){
hideMark();let p=current()?.lots[n];if(!p)return
const arr=[],edge=CivicLand.outline(p)
for(const [j,v] of edge.entries())seg(arr,surface(v,.16),surface(edge[(j+1)%edge.length],.16))
mark=lines(current().root,arr,0xffed67)
}
function lotRoadAnchor(d,lot,adj){
if(!lot||!adj||!adj.size)return null
if(lot.front){
for(let j=0;j<lot.cell.length;j++){
let a=lot.cell[j],b=lot.cell[(j+1)%lot.cell.length]
if(adj.get(a)?.some(([v])=>v===b)&&a.distanceTo(b)>1e-4){
let mid=mix(a,b,.5)
if(mid.distanceToSquared(lot.front)<1e-4)return {edge:[a,b],node:a}}}}
if(lot.gate&&adj.has(lot.gate))return {edge:null,node:lot.gate}
let cNode=lot.cell?.find(n=>adj.has(n));if(cNode)return {edge:null,node:cNode}
return null}
function roadRoute(adj,aNode,bNode){
if(!adj||!aNode||!bNode)return null
if(aNode===bNode)return [aNode]
if(!adj.has(aNode)||!adj.has(bNode))return null
let trees=adj.trees??=new Map(),prev=trees.get(aNode)
if(!prev){
prev=new Map()
let dist=new Map([[aNode,0]]),q=[[0,aNode]]
while(q.length){
let bi=0;for(let i=1;i<q.length;i++)if(q[i][0]<q[bi][0])bi=i
let [curD,u]=q.splice(bi,1)[0]
if(curD>dist.get(u))continue
for(let [v,lv] of adj.get(u)){
let w=u.distanceTo(v)/(lv===3?1.75:lv===2?1.2:0.85),nd=curD+w
if(nd<(dist.get(v)??Infinity)){dist.set(v,nd);prev.set(v,u);q.push([nd,v])}}}
remember(trees,aNode,prev,36)}
if(!prev.has(bNode))return null
let path=[];for(let v=bNode;v;v=prev.get(v))path.unshift(v)
return path}
function buildGaragePath(lotA,lotB,roadNodes,d=null){
if(!roadNodes||!roadNodes.length)return null
let out=[]
if(lotA&&!isPark(lotA.k)){
let g0=lotA.v.clone();g0.garage=lotA;g0.drive=true;g0.renderAt=lotA._spot;out.push(g0)
if(lotA.front){let f0=lotA.front.clone();f0.drive=true;f0.renderAt=lotA.frontA?mix(lotA.frontA,lotA.frontB,.5):f0.clone();out.push(f0)}}
let sIdx=0,eIdx=roadNodes.length-1
if(lotA?.front&&!isPark(lotA.k)&&roadNodes.length>=2){
let i=lotA.cell.findIndex((a,k)=>mix(a,lotA.cell[(k+1)%lotA.cell.length],.5).distanceToSquared(lotA.front)<1e-4)
if(i>=0){let ea=lotA.cell[i],eb=lotA.cell[(i+1)%lotA.cell.length]
if((roadNodes[0]===ea&&roadNodes[1]===eb)||(roadNodes[0]===eb&&roadNodes[1]===ea))sIdx=1}}
if(lotB?.front&&!isPark(lotB.k)&&roadNodes.length-sIdx>=2){
let i=lotB.cell.findIndex((a,k)=>mix(a,lotB.cell[(k+1)%lotB.cell.length],.5).distanceToSquared(lotB.front)<1e-4)
if(i>=0){let ea=lotB.cell[i],eb=lotB.cell[(i+1)%lotB.cell.length]
let p1=roadNodes[eIdx],p2=roadNodes[eIdx-1]
if((p1===ea&&p2===eb)||(p1===eb&&p2===ea))eIdx--}}
for(let i=sIdx;i<=eIdx;i++)out.push(roadNodes[i])
if(lotB&&!isPark(lotB.k)){
if(lotB.front){let f1=lotB.front.clone();f1.drive=true;f1.renderAt=lotB.frontA?mix(lotB.frontA,lotB.frontB,.5):f1.clone();out.push(f1)}
let g1=lotB.v.clone();g1.garage=lotB;g1.drive=true;g1.renderAt=lotB._spot;out.push(g1)}
return out}
function buildPathMeta(pts,streets){
if(!pts||pts.length<2)return {totalLen:0,dist:[0],dirX:[0],dirZ:[1],segLen:[0],keys:[''],lvs:[2],nodeNums:[pts?.[0]?.num??-1],drives:[false]}
let dist=[0],dirX=[],dirZ=[],segLen=[],keys=[],lvs=[],drives=[],nodeNums=pts.map(p=>p.num??-1)
for(let i=1;i<pts.length;i++){
let a=pts[i-1],b=pts[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)
dist.push(dist.at(-1)+(len||1e-4))
segLen.push(len||1e-4);dirX.push(len>1e-5?dx/len:0);dirZ.push(len>1e-5?dz/len:1)
let drv=!!(a.drive&&b.drive)
let k=(a.num!=null&&b.num!=null)?E.link(a.num,b.num):''
drives.push(drv);keys.push(k);lvs.push(drv?1:(streets?.[k]||a.roadLevel||b.roadLevel||2))}
const garages=[drives[0]&&pts[0].garage,drives.at(-1)&&pts.at(-1).garage]
return {garages,throats:[dist[1],dist.at(-2)],pts,totalLen:dist.at(-1),dist,dirX,dirZ,segLen,keys,lvs,nodeNums,drives}}
function samplePath(meta,s,dir=1){
let tot=meta.totalLen
if(tot<1e-4)return {x:meta.pts?.[0]?.x||0,z:meta.pts?.[0]?.z||0,tx:0,tz:1,segIdx:0,nextNodeNum:-1,distToNext:99,edgeKey:'',edgeProg:0,segLen:1,lv:2,dirTag:1,drive:false}
s=Math.max(0,Math.min(tot,s))
let dist=meta.dist,i=1;while(i<dist.length-1&&dist[i]<s)i++
let si=i-1,f=(s-dist[si])/(meta.segLen[si]||1),a=meta.pts[si],b=meta.pts[i]
let x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f
let tx=meta.dirX[si]*dir,tz=meta.dirZ[si]*dir
let nextNodeNum=dir>0?meta.nodeNums[i]:meta.nodeNums[si]
let distToNext=dir>0?(dist[i]-s):(s-dist[si])
let aNum=meta.nodeNums[si],bNum=meta.nodeNums[i]
let dirTag=aNum<=bNum?dir:-dir
return {x,z,tx,tz,segIdx:si,nextNodeNum,distToNext,edgeKey:meta.keys[si],edgeProg:dir>0?(s-dist[si]):(dist[i]-s),segLen:meta.segLen[si],lv:meta.lvs[si],dirTag,drive:meta.drives[si]}}
function buildWorldMeta(pts3d,hwIdx=-1){
let dist=[0],segLen=[],dirs=[]
for(let k=1;k<pts3d.length;k++){
let a=pts3d[k-1],b=pts3d[k],len=a.distanceTo(b)||1e-4
dist.push(dist.at(-1)+len);segLen.push(len)
dirs.push(b.clone().sub(a).multiplyScalar(1/len))}
return {pts:pts3d,dist,segLen,dirs,totalLen:dist.at(-1),hwIdx}}
function sampleWorldPath(meta,s,dir=1){
let tot=meta.totalLen
if(tot<1e-4){let p=meta.pts[0];return {x:p.x,y:p.y,z:p.z,fx:0,fy:0,fz:1,segIdx:0}}
s=Math.max(0,Math.min(tot,s))
let dist=meta.dist,i=1;while(i<dist.length-1&&dist[i]<s)i++
let si=i-1,f=(s-dist[si])/(meta.segLen[si]||1),a=meta.pts[si],b=meta.pts[i],d=meta.dirs[si]
return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f,fx:d.x*dir,fy:d.y*dir,fz:d.z*dir,segIdx:si}}
// Keep one paved vertex per turn. Lane and sidewalk fillets use different
// radii, offsetting a pre-rounded or collapsed corner a second time can reverse it.
function curvedTrip(d,path){
 const out=[]
 for(const v of path){
  const p=renderedAxis(d,v)
  if(!out.length||p.distanceToSquared(out.at(-1))>1e-8)out.push(p)
 }
 return out
}
function garage(d,a,b){return MotorAccess.route(d,a,b)}
// Every link owns one continuous driveway-to-driveway track. No vehicle is
// transferred or reversed at a municipal boundary.
function feeder(d,j){
let tail=d.exits[j]
if(!tail||!tail.length)return null
let hub=tail[0],adj=d._roadAdj
if(!adj.has(hub))hub=Array.from(adj.keys()).find(v=>renderedAxis(d,v)===tail[0])
if(!hub)return null
let choices=d.lots.filter(p=>p.carGate&&p.k&&!isPark(p.k)&&p.k!==2)
let shift=(d.c.i+j*7)%Math.max(1,choices.length);choices.push(...choices.splice(0,shift))
// Prefer a depot whose approach doesn't double back at the city edge.
// The edge can be a short connector into a fork, not a long tangent.
let selected,best=-1
for(const p of choices){
 const nodes=roadRoute(adj,p.carGate.edge.a,hub)
 if(!nodes)continue
 const street=MotorAccess.feederRoute(d,p,nodes)
 if(!street)continue
 const route=street.map(v=>renderedAxis(d,v))
 // Avoid choosing a driveway whose apron starts immediately at
 // the border. It should have room to join the traffic first.
 const reach=route.length===3?route[2].distanceTo(route[1]):2
 let quality=reach<.84 ? .992 : 1
 for(let k=2;k<route.length;k++){
  const v=route[k],a=route[k-1],b=route[k+1]||tail[1]
  if(d.markedBends.has(v))continue
  const u=Math.hypot(v.x-a.x,v.z-a.z),w=Math.hypot(v.x-b.x,v.z-b.z)
  const dot=((v.x-a.x)*(b.x-v.x)+(v.z-a.z)*(b.z-v.z))/(u*w||1)
  const fork=k===route.length-1
  if(dot>(fork ? .08 : -.29))continue
  const radius=Math.min(u,w)*.467*Math.sqrt(Math.max(0,(1+dot)/(1-dot)))
  quality=Math.min(quality,radius/(fork ? .295 : .242),(1+dot)/.124)
 }
 if(reach<.913&&quality<.992)quality*=.86
 if(quality>best){selected={p,street,route};best=quality}
 if(quality>=1)break
}
if(!selected)return null
let {p,street,route}=selected
// The highway can share part of the last street before peeling off.
// The painter omits the overlapping strip. Arrive at the actual fork
// instead of visiting the junction beyond it and making a U-turn.
if(tail.length>2&&route.length>2){
 const v=route.at(-1),a=route.at(-2),b=tail[1]
 const s=a.distanceTo(v)-b.distanceTo(v)
 if(s>.55&&s>b.distanceTo(a)-.12){
  const gate=tail.at(-1),axis=v.clone().sub(a).normalize()
  const run=gate.clone().sub(a).dot(axis)
  const q=a.clone().addScaledVector(axis,run)
  if(run>.54&&q.distanceTo(b)<d.step*.38&&q.distanceTo(gate)<d.step*.51&&q.distanceTo(gate)>.28){
   route[route.length-1]=q
   street=street.slice(0,-1).concat(q)
   tail=[q,gate]
   best=1
  }
 }
}
// Coming from the opposite street the split is one junction farther
// down the road. Keep the car on its urban lane through that turn too.
if(tail[1]?.num<=-1001){
 route.push(tail[1])
 street=street.concat(tail[1])
 tail=tail.slice(1)
}
route=route.concat(tail.slice(1))
const samples=[]
for(let k=1;k<route.length;k++){
let a=route[k-1],b=route[k],n=Math.max(1,Math.ceil(a.distanceTo(b)/((d.lake||d.waterSegments?.length) ? .30 : 5)))
if(k===2)samples.entry=samples.length
if(k===street.length)samples.hub=samples.length
if(k>1){
 const ctl=d.controls.get(a)
 if(ctl)for(const dir of [1,-1]){
  const head=gateFor(ctl,route[k-1-dir])
  if(head)(samples.gates??=[]).push({ctl,head,dir,index:samples.length})
 }
}
for(let i=0;i<n;i++)samples.push(mix(a,b,i/n))}
samples.push(route.at(-1))
const result=samples.map(v=>surface(v,StreetGrade.road+.001+deckLift(d,v.x,v.z)).applyMatrix4(d.root.matrix))
result.lot=p;result.entry=samples.entry??1
result.feed=StreetMotion.feed(d,street.concat(tail.slice(1,3)),tail[0].distanceTo(tail[1]))
const b=street.length-1,approach=route[b].clone().sub(route[b-1]).normalize()
const road=route[b+1].clone().sub(route[b])
const length=road.length(),dir=road.normalize()
const elbow=route[b+2]&&length<.754&&dir.dot(route[b+2].clone().sub(route[b+1]).normalize())<.64
// The connector may already start with a rendered fillet. Its
// first chord can end while the inside lane is still rotating.
const entry=dir.dot(approach),shortBend=length<.693&&entry<.26
result.feed.tight=best<.992||!!elbow||shortBend
// When a very short link follows a square bend, the rear axle needs
// space to leave that bend. A hairpin on either side instead needs
// the longer continuous arc through both turns.
if(shortBend&&entry>-.29&&b>2){
 const bend=route[b-1].clone().sub(route[b-2]).normalize().dot(approach)
 if(bend>-.29&&bend<.39)result.feed.run=Math.max(.51,route[b].distanceTo(route[b-1])*.49)
}
result.feed.reversal=entry<-.89&&length>1.41
result.gates=samples.gates||[];result.hub=samples.hub??samples.length-1
return result}
function linkTrack(a,i,b,j){
let left=feeder(a,i),right=feeder(b,j)
if(!left||!right)return null
let last=left.at(-1),other=right.at(-1)
if(last.distanceTo(other)>.08)return null
last.lerp(other,.5)
let path=left.concat(right.reverse().slice(1)),meta=buildWorldMeta(path)
meta.garages=[left.lot,right.lot]
meta.feeds=[left.feed,right.feed]
meta.throats=[meta.dist[left.entry],meta.dist[path.length-1-right.entry]]
meta.stops=[]
for(const side of [left,right])for(const g of side.gates){
 const dir=side===left?g.dir:-g.dir,index=side===left?g.index:path.length-1-g.index
 meta.stops.push({...g,dir,scale:1,at:meta.dist[index]-dir*g.head.stop})
}
meta.ruralStart=meta.dist[left.hub];meta.ruralEnd=meta.dist[path.length-1-right.hub]
meta.seam=meta.dist[left.length-1];meta.ids=[a.c.id,b.c.id]
if(left.feed.tight||right.feed.tight)StreetMotion.splice(meta,roadUnit(Math.min(a.step,b.step)))
return meta}
let trafficRevision=0,lastTrafficRevision=-1
function syncWorldTraffic(){
if(!worldCrowd){
worldCrowd=new T.Group();scene.add(worldCrowd)
worldCarBody=new T.InstancedMesh(cube,StreetLamps.lit(SurfaceKit.detail(new T.MeshLambertMaterial(),'transit')),MAX_WORLD_V*CAR_PARTS);worldCarBody.frustumCulled=false;worldCarBody.castShadow=false;worldCrowd.add(worldCarBody)
worldCarLight=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),MAX_WORLD_V*2);worldCarLight.frustumCulled=false;worldCrowd.add(worldCarLight)}
worldCrowd.visible=true
if(lastTrafficRevision===trafficRevision)return
lastTrafficRevision=trafficRevision
let live=new Set()
for(let d of cache.values())for(let [i,exit] of d.exits.entries()){
if(!exit)continue
let a=d.c.id,b=d.c.near[i].id
if(b<=a)continue
let nb=cache.get(b),j=nb?.c.near.indexOf(d.c)
if(!nb?.exits[j])continue
let lk=a+'/'+b
live.add(lk)
if(worldLinkSeeded.has(lk))continue
let meta=linkTrack(d,i,nb,j)
worldLinkSeeded.add(lk)
if(!meta)continue
let count=Math.min(6,Math.max(2,Math.ceil(meta.totalLen/38)))
for(let k=0;k<count;k++){
let dir=k%2?1:-1,seed=a+b+k,semi=seed%4===0,speed=semi?2.35:2.85
let key=lk+':'+k,prev=savedLinks.get(key),resume=prev&&samePath(meta,prev.meta)
savedLinks.delete(key)
worldVehicles.push({key,lk,meta,s:resume?prev.s:dir>0?0:meta.totalLen,dir:resume?prev.dir:dir,wait:resume?prev.wait:Math.floor(k/2)*2.4,speed:resume?prev.speed:0,baseSpeed:speed,col:['#f6ede0','#d65a4a','#5a9fd4','#f2d16b'][seed%4],topCol:glass,...(semi?{kind:'truck',w:.164,h:.14,l:.36}:{kind:'car',...cityCar}),step:roadUnit(Math.min(d.step,nb.step))})}}
worldVehicles=worldVehicles.filter(v=>live.has(v.lk))
if(worldVehicles.length*CAR_PARTS>worldCarBody.instanceMatrix.count){
function grow(mesh){
let next=new T.InstancedMesh(cube,mesh.material,worldVehicles.length*(mesh===worldCarBody?CAR_PARTS:2))
next.frustumCulled=false;mesh.removeFromParent();mesh.dispose();worldCrowd.add(next);return next}
worldCarBody=grow(worldCarBody);worldCarLight=grow(worldCarLight)}}


function signalState(c,h,t){
 const phase=(t+c.id*2.37)%16,split=c.mode===2?8:6
 // A one second all-red interval lets the last turning car leave the box.
 const start=h.axis?0:split+2,end=h.axis?split:14
 return phase>=start&&phase<end?2:phase>=end&&phase<end+1?1:0
}
function updateSignals(d){
 if(!d.signalLED)return
 let changed=false
 for(const [i,l] of d.signalLamps.entries()){
  const phase=signalState(l.ctl,l.head,simTime)
  if(phase===l.phase)continue
  l.phase=phase;changed=true
  for(let j=0;j<3;j++)d.signalLED.setColorAt(i*3+j,color.set(j===phase?[0xff2620,0xffac16,0x14ee85][phase]:[0x421d21,0x39311d,0x112f28][j]))
 }
 if(changed)d.signalLED.instanceColor.needsUpdate=true
}
function gateFor(ctl,from){
 const dir=from.clone().sub(ctl.v)
 if(dir.lengthSq()<1e-6)return null
 return ctl.heads.reduce((a,b)=>a.dir.dot(dir)>b.dir.dot(dir)?a:b)
}
function localStops(d,m){
 if(m.stopMap===d.controls)return m.stops
 m.stopMap=d.controls;m.stops=[]
 for(let i=1;i<m.pts.length-1;i++){
  const ctl=d.controls.get(renderedAxis(d,m.pts[i]))
  if(!ctl)continue
  const from=renderedAxis(d,m.pts[i-1]),head=gateFor(ctl,from)
  if(!head)continue
  const scale=m.segLen[i-1]/from.distanceTo(ctl.v)
  m.stops.push({ctl,head,at:m.dist[i]-head.stop*scale,scale,dir:1})
 }
 return m.stops
}
function signalRoom(v,stops,dir){
 let room=Infinity
 for(const g of stops){
  if(g.dir!==dir)continue
  const gap=(g.at-v.s)*dir-(v.l*.52+.035)*g.scale
  if(gap<-.00001||gap>2.2)continue
  const state=signalState(g.ctl,g.head,simTime)
  if(state===0||state===1&&gap>v.speed*.32||state===1&&gap<.002)room=Math.min(room,Math.max(0,gap))
 }
 return room
}
function spawnPeople(defer=false,d=current()){
if(!d)return
// Only publish complete fleets. A partial batch may be suspended while panning.
let task=d.preparingFleet??=planFleet(d,cur())
let end=performance.now()+2.5
do{
let result=task.next()
if(result.done){d.preparingFleet=null;return}
}while(!defer||performance.now()<end)}
// Rebuilding a district replaces the lot and shutter objects, even when
// their coordinates are unchanged. Reservations must use the live keys.
function bindGarage(v,d){
 if(v.garageRequest)v.garageRequest=v.meta.garages[v.dir<0?1:0]||null
 if(v.pose?.garage)v.pose.garage=d.ps[v.pose.garage.index]?.carGate
 if(v.indoor){
  const gate=d.ps[v.indoor.gate.index]?.carGate
  v.indoor=gate?{gate,since:v.indoor.since}:null
 }
}
// Finish an obsolete run only if its remaining entrances still exist.
// The old route may be shared with other vehicles. Copy its endpoints
// instead of modifying another driver's track or animating a dead shutter.
function resumeDelivery(v,d){
 const m=v.meta,start=m.pts[0].portal,end=m.pts.at(-1).portal
 const stale=g=>g?.index!=null&&g!==d.ps[g.index]?.carGate
 if(!stale(start)&&!stale(end))return true
 // A superseded departure wholly behind the shutter has not entered
 // traffic. Its replacement will use the new schedule and the same bay.
 if(!v.s&&!v.visitPose&&v.pose?.sill===-1&&v.pose.mouth>v.l*.5)return false
 const pts=m.pts.slice()
 for(const g of new Set([start,end])){
  if(!stale(g))continue
  const live=d.ps[g.index]?.carGate
  if(!live||live.stall.distanceToSquared(g.stall)>.004||live.mouth.distanceToSquared(g.mouth)>.004){
   // A demolished garage behind us is irrelevant once the car is clear.
   if(g===start&&g!==end&&v.s>m.throats[0]+v.l)continue
   return false
  }
  for(let i=0;i<pts.length;i++)if(pts[i].portal===g)
   pts[i]=MotorAccess.point(live.lot,!!pts[i].garage)
 }
 const meta=buildPathMeta(pts,d._streets)
 const seg=samplePath(m,v.s).segIdx
 const fraction=Math.max(0,Math.min(1,(v.s-m.dist[seg])/(m.segLen[seg]||1)))
 v.s=meta.dist[seg]+fraction*meta.segLen[seg]
 v.meta=meta;v.loops=v.loops.slice();v.loops[v.leg]=meta
 if(v.pose){v.pose=lanePose(v,d,v.s);v.pose.s=v.s}
 bindGarage(v,d)
 return true
}
function* planFleet(d,t){
let people=[],vehicles=[],avatar,carBodyMesh,carLightMesh,crowd
let old=d.fleet,prior=new Map((savedFleet.get(d.c.id)||[]).map(v=>[v.identity,v]))
savedFleet.delete(d.c.id)
if(old){
for(let v of old.vehicles)prior.set(v.identity,v)
old.crowd.removeFromParent()
StreetPeople.release(old.avatar)
for(let m of [old.body,old.lights,old.avatar]){m.dispose();m.material.dispose()}}

let streets=d._streets
let beds=[],work=[],fun=[],serv=[],net=E.network(t)
t.lots.forEach(([k,l],i)=>{if(!net.access[i])return;let a=E.types[k];for(let j=0;j<a[3]*l;j++)beds.push(i);for(let j=0;j<a[2]*l;j++)work.push(i);if(k===5||isPark(k))fun.push(i);if([3,7,14,15,17].includes(k))serv.push([i,k])})
if(!old)yield
work=E.hiring(t,net);let roadPathCache=new Map(),walkPathCache=new Map()
let roadAdj=d._roadAdj,walkAdj=d._walkAdj
const pavement=d.footways?{source:d.footways,controls:d.controls,step:d.step,lots:d.lots,c:d.c}:null
function roadTrip(a,b){
let k=a+'/'+b
if(roadPathCache.has(k))return roadPathCache.get(k)
let out=garage(d,d.lots[a],d.lots[b])
if(out)out._meta=buildPathMeta(out,streets)
roadPathCache.set(k,out);return out}
const workGates=new Map()
function publicGate(lot){
 if(isPark(lot.k)&&!lot.green)Parkland.layout(d,lot)
 if(!workGates.has(lot))workGates.set(lot,districtGate(d,lot))
 return workGates.get(lot)
}
function parkEntry(lot){
 if(isPark(lot.k))return parkPoint(d,lot,0)
 return lot.k===5?cafePoint(d,lot,0,.68):lot._spot||lot.v
}
function pedTrip(a,b){
let k=a+'/'+b
if(walkPathCache.has(k))return walkPathCache.get(k)
let A=d.lots[a],B=d.lots[b],aa=lotRoadAnchor(d,A,walkAdj),bb=lotRoadAnchor(d,B,walkAdj)
let nodes=aa&&bb?roadRoute(walkAdj,aa.node,bb.node):null
let pA=parkEntry(A),pB=parkEntry(B),path=[pA]
if(a!==b&&nodes){
if(A.front&&B.front&&A.front.distanceToSquared(B.front)<.00001)path=[pA,A.front,pB]
else{
let gp=buildGaragePath({...A,v:pA,k:0},{...B,v:pB,k:0},nodes)
if(gp){
 // Use the rendered axis before offsetting the walk, so a hidden kink
 // cannot leave a pair of ghost bends in the pedestrian route.
 const points=[]
 for(const v of gp){
  const center=v.drive&&!v.garage&&v.renderAt?Object.assign(v.renderAt.clone(),{drive:true}):d.roadCenters?.get(v)||v
  if(points.at(-1)!==center)points.push(center)
 }
 path=curvedTrip(d,points)
}}}
path.walk=true
path._meta=buildPathMeta(path,streets)
// Preserve logical trip lengths: destinations, school buses and car ownership
// use those values. Only the visible walking line ends at the public entrance.
if(path.length>1){
 const ga=publicGate(A),gb=publicGate(B)
 if(ga||gb)path._meta.gates=[ga,gb]
 if(pavement&&a!==b)path._meta.pavement={layout:pavement,from:A,to:B}
}
if(d.walkLevels)path._meta.keys.forEach((key,i)=>{
 const level=d.walkLevels.get(key)
 if(level)path._meta.lvs[i]=level
})
path.minutes=path._meta.totalLen/d.step;walkPathCache.set(k,path);return path}
// Rebuild a route against the current parcels. Addresses survive a replan,
// but their entrance, sidewalk and even their street may all have changed.
// Retain the walker on a shared stretch. At a relocated gate start on the
// corresponding part of the new walk, subject to the normal occupancy test.
function resumeWalk(p,prev,leg,path){
 const earlier=prev.paths[leg],prior=earlier._meta,next=path._meta
 p.paths[leg]=path
 const same=earlier.length===path.length&&earlier.every((q,j)=>q.distanceToSquared(path[j])<1e-7)
 if(!prev.enRoute||!prev.walkLane||prev.simS<0||!next.totalLen)return same
 if(same&&prior.pavement?.layout.source===next.pavement?.layout.source)return true
 const lane=sidewalk(next,d.step,prev.sideSign)
 const here=sidewalkPoint(lane,Math.min(lane.length,prev.simS))
 if(Math.hypot(here.x-prev.v.x,here.z-prev.v.z)<.072&&prev.simS<=lane.length)return true
 p.simS=lane.length*Math.max(0,Math.min(1,prev.simS/Math.max(.001,prev.walkLane.length)))
 let best=.106**2,near=false
 for(let j=1;j<=lane.n;j++){
  const x=lane.x[j-1],z=lane.z[j-1],dx=lane.x[j]-x,dz=lane.z[j]-z
  const u=Math.max(0,Math.min(1,((prev.v.x-x)*dx+(prev.v.z-z)*dz)/(dx*dx+dz*dz||1)))
  const gap=(prev.v.x-x-u*dx)**2+(prev.v.z-z-u*dz)**2
  if(gap>=best)continue
  best=gap;near=true;p.simS=lane.dist[j-1]+u*(lane.dist[j]-lane.dist[j-1])
 }
 return near
}
// Select a reachable local destination using walking time, seats and the daily routine.
let patrons=new Map(),facilities=d.lots.map((_,i)=>i).filter(i=>net.access[i]&&[5,6,7,8,11,13,30,31].includes(t.lots[i][0]))
let visitCache=new Map()
function choose(home,kinds){
let key=home+'-'+kinds.join(',')
if(!visitCache.has(key)){
let picks=facilities.filter(i=>kinds.includes(t.lots[i][0])).map(i=>{
let trip=pedTrip(home,i)
return [i,trip._meta.totalLen>0?trip.minutes:Infinity]})
visitCache.set(key,picks.filter(p=>isFinite(p[1])))}
let target=home,min=Infinity
for(let [i,m] of visitCache.get(key)){
let score=m+(patrons.get(i)||0)*.35/t.lots[i][1]
if(score<min){target=i;min=score}}
patrons.set(target,(patrons.get(target)||0)+1);return target}
let oldPeds=new Map((old?.people||savedWalkers.get(d.c.id)||[]).map(p=>[p.personKey,p]))
savedWalkers.delete(d.c.id)
const schoolRuns=new Map()
const filling=MotorCabin.manifest(t),customerList=new Set()
for(const [i,tickets] of filling)if(d.lots[i]?.bay)for(const n of tickets){customerList.add(n);break}
let carDrivers=[],streetMod=Math.max(1,Math.ceil(t.pop/24))
for(let i=0;i<t.pop;i++){
if(!old&&i%5===0)yield
let person=t.families?.[i],serial=person?.identity??i,home=person?.home>=0&&net.access[person.home]&&E.types[t.lots[person.home][0]][3]?person.home:beds[i]??0,job=person&&!E.canWork(person)?undefined:work[i]??person?.remote?.stop
let age=person?.age??30,day=t.day||0,rest=(day+serial)%7===0,care=age>60&&(day+serial)%4===0
const errand=E.life.errand(t,person,net)
let shopping=!!errand
let main=rest?choose(home,[6,30,31,5]):job??choose(home,age<6?[6,30,31]:age<16?[8]:age<23?[8,13]:[6,30,31,5])
// Use actual age and course data. Never replace a scheduled work trip.
const learning=(age>=6&&age<18||person?.course>0)&&facilities.some(j=>t.lots[j][0]===8)
if(learning&&(rest||job==null)){
 const target=choose(home,[8])
 if(target!==home)main=target
}
let park=shopping?errand.i:choose(home,care?[7]:(day+serial)%3?[6,30,31]:[5,11]),j=main
if(learning&&!shopping&&!rest&&job!=null&&t.lots[job][0]!==8)park=choose(home,[8])
let meeting=person?.meeting
if(meeting!=null&&net.access[meeting]&&isPark(t.lots[meeting]?.[0])&&!care){park=meeting;shopping=false}
const fuelTrip=person?.heating?.collect&&E.types[t.lots[home][0]][3]&&!d.power?.served[home]&&t.lots[person.heating.source]?.[0]===19&&net.access[person.heating.source]
if(fuelTrip){park=person.heating.source;shopping=false}
if(!pedTrip(home,main)._meta.totalLen)j=main=home
if(!pedTrip(main,park)._meta.totalLen||!pedTrip(park,home)._meta.totalLen){park=home;shopping=false}
let agenda=[home,main,park,home]
let pk=t.lots[park][0]
let visit=fuelTrip&&pk===19?'За дровами':shopping?errand.title:isPark(pk)?(park===meeting?'Встреча в парке':'В парке'):({5:'В кафе',7:'В клинике',11:'На рынке'})[pk]||'Дома'
let activity=main===home?'Дома':!rest&&job!=null?'На работе':[8,13].includes(t.lots[main][0])?'На занятиях':'На прогулке'

let paths=[pedTrip(home,j),pedTrip(j,park),pedTrip(park,home)]
let p={personKey:(person?.origin??d.c.id)+'/'+serial,serial,home,job,park,agenda,activity,visit,name:residentName(person||{identity:serial,origin:d.c.id})+(i>=288?' '+(1+Math.floor(i/288)):''),shopping,role:E.workStatus(person)||(person?.remote?'Работа · '+nameOf(person.remote.id):job==null?'Ищет работу':jobs[t.lots[job][0]]),paths,v:V(),walkSpeed:.119+(i%7)*.005,sideSign:i%2?1:-1,meetSlot:park===meeting?person?.meetSlot:undefined,shiftOff:park===meeting?0:((serial*2.71)%8.4)-3.6,showStreet:i<24||(i%streetMod===0),simS:-1,phaseId:-9,carIdx:-1,status:'Дома'}
p.errand=shopping&&park===errand?.i?errand:null
if(p.errand)p.showStreet=true
p.fuelTrip=fuelTrip&&pk===19
if(p.fuelTrip)p.showStreet=true
p.look=residentLook(person||{identity:serial,origin:d.c.id})
p.child=age<13;p.age=age
p.pupil=age>=6&&age<18&&(t.lots[main]?.[0]===8&&(rest||job==null)||t.lots[park]?.[0]===8)
if(learning&&t.lots[park]?.[0]===8)p.visit='На занятиях'
if(p.pupil){
 p.look.accessory=2
 p.look.coat=['#324666','#32675b','#8d4146'][serial%3]
 p.shiftOff=(serial%7)*.13-.43
 p.showStreet=true
 // One pickup per school, two school routes per visible district.
 // Short journeys remain on foot. Both legs use the normal traffic graph.
 if((rest||job==null)&&t.lots[main]?.[0]===8&&paths[0]._meta.totalLen>d.step*2&&(!schoolRuns.has(main)&&schoolRuns.size<2||schoolRuns.get(main)===home)){
  const there=roadTrip(home,main),back=roadTrip(main,home)
  if(there&&back&&there._meta.totalLen>d.step){
   schoolRuns.set(main,home)
   p.shuttle={prefix:'school/'+home+'/'+main+'/',start:home,end:main,to:pedTrip(home,home),last:pedTrip(main,main),phase:'start'}
  }
 }
}
let prev=oldPeds.get(p.personKey)
let line=E.canWork(person)&&t.lines?.[person?.bus]
if(!p.shuttle&&line&&!line.suspended&&main===job&&net.access[line.i]&&net.access[line.j]){
p.shuttle={prefix:'bus/'+line.i+'/'+line.j+'/',start:line.i,end:line.j,to:pedTrip(home,line.i),last:pedTrip(line.j,job),phase:'start'}
let second=t.lines?.[person.transfer]
if(second&&!second.suspended)p.shuttle.next={prefix:'bus/'+second.i+'/'+second.j+'/',start:second.i,end:second.j,to:pedTrip(line.j,second.i),last:pedTrip(second.j,job),phase:'walk',dist:0}}
if(prev?.shuttle&&p.shuttle&&prev.home===home){
 const prior=prev.shuttle
 // A new school can change the route number while a child waits at the
 // same kerb. Carry the queue position, never the previous bus identity.
 const waiting=(prior.phase==='walk'||prior.phase==='wait')&&prior.start===p.shuttle.start
 const riding=(prior.phase==='ride'||prior.phase==='exit')&&prior.prefix===p.shuttle.prefix&&prev.agenda[1]===main
 if(waiting||riding){
  Object.assign(p.shuttle,{phase:prior.phase,coach:riding?prior.coach:undefined,dist:prior.dist})
  p.initialized=true;p.phaseId=0;p.enRoute=true
 }else if(prior.phase==='done'&&prev.phaseId===0&&prev.agenda[1]===main&&(prev.passage||prev.indoor===main)){
  p.shuttle.phase='done'
 }
}

// A new day can replace the fleet during an overtaking step or a
// conversation. Retain the actual stance, not just the path distance.
// Re-evaluate subsequent destinations against the new timetable.
const guest=prev?.visible&&prev.carIdx>=0&&prev.seatedAt!=null
const cycle=guest?prev.agenda.indexOf(prev.seatedAt,1)-1:prev?.phaseId
const attending=prev?.visible&&(prev.carIdx<0||guest)&&cycle>=0&&cycle<=2
const sameTrip=guest&&prev.agenda.every((n,j)=>n===p.agenda[j])
if(attending){
 const leg=cycle
 const a=prev.agenda[leg],b=prev.agenda[leg+1]
 if(p.enRoute||t.lots[a]?.[0]&&t.lots[b]?.[0]){
  let retain=true
  if(!p.enRoute){
   // Continuing a trip can replace either end of an earlier leg in
   // today's timetable. Keep both adjoining routes on that address.
   if((leg===0&&(p.agenda[0]!==a||p.agenda[1]!==b))||(leg===1&&p.agenda[1]!==a))p.shuttle=null
   p.agenda[leg]=a;p.agenda[leg+1]=b
   const line=pedTrip(a,b)
   // While returning to the park entrance, the next destination is
   // already committed, even though the main leg has not started.
   if(leg===0&&prev.stroll&&isPark(t.lots[b][0])&&t.lots[prev.agenda[2]]?.[0]){
    p.park=p.agenda[2]=prev.agenda[2]
    p.visit=prev.visit;p.shopping=prev.shopping;p.errand=prev.errand;p.meetSlot=prev.meetSlot
   }
   for(let j=0;j<p.paths.length;j++)if(j!==leg)p.paths[j]=pedTrip(p.agenda[j],p.agenda[j+1])
   if(leg===1){
    p.park=b;p.visit=prev.visit;p.meetSlot=prev.meetSlot;p.shopping=prev.shopping;p.errand=prev.errand
   }else if(!leg)p.activity=prev.activity
   p.initialized=true;p.enRoute=prev.enRoute;p.simS=prev.simS;p.phaseId=leg
   retain=resumeWalk(p,prev,leg,line)
  }
  p.sideSign=prev.sideSign;p.shiftOff=prev.shiftOff;p.walkSpeed=prev.walkSpeed
  if(retain){
   p.visible=true;p.v.copy(prev.v);p.lastSeen=simTime
   for(const key of ['travelX','travelZ','place','seatedAt','stroll','benchUntil',
    'sit','seatHeight','heading','pass','gait','bob','finished','queueBack','leftFoot','rightFoot','settle'])p[key]=prev[key]
   p.clearance=prev.clearance?.clone()
   const trip=prev.parkTrip
   if(trip&&d.lots[prev.seatedAt]?.green===trip.garden&&(!trip.seat||trip.seat.guest===prev)){
    p.parkTrip=trip
    if(trip.seat)trip.seat.guest=p
   }
   if(prev.passage?.lot&&d.lots[prev.passage.i]===prev.passage.lot)p.passage=prev.passage
  }else if(p.enRoute){
   p.showStreet=true;p.simS=Math.max(0,p.simS)
   if(!p.paths[leg]._meta.totalLen)p.enRoute=false
  }
 }
}
if(!attending&&prev?.indoor!=null&&simTime<prev.insideUntil&&p.agenda[prev.phaseId+1]===prev.indoor){
 p.indoor=prev.indoor;p.insideUntil=prev.insideUntil;p.phaseId=prev.phaseId;p.initialized=true;p.finished=prev.finished
}
const licensed=!person||E.life.motorist(person)
if(!p.fuelTrip&&!customerList.has(i)&&age>=18&&licensed&&person?.vehicle?.fuel!==0&&person?.bus==null&&(!attending||sameTrip)&&(paths[0]._meta.totalLen>d.step*3.2||p.errand?.kind==='fuel')&&carDrivers.length<Math.min(6,Math.max(2,Math.round(t.pop/43))))carDrivers.push(i)
people.push(p)}
if(following>=people.length)following=-1
let seenRun=new Set(),truckN=0
for(let run of [...(t.runs||[])].sort((a,b)=>Number(b.i===t.unloaded?.i&&b.r===1)-Number(a.i===t.unloaded?.i&&a.r===1))){
if(run.r<0)continue
if(truckN>=4)break
let rk=run.i+'>'+run.j
if(seenRun.has(rk))continue
let path=garage(d,d.lots[run.i],d.lots[run.j])
if(!path||path.length<2)continue
let fwd=buildPathMeta(path,streets),rev=buildPathMeta(path.slice().reverse(),streets)
if(fwd.totalLen<.5)continue
seenRun.add(rk)
let cargoCol=['#ffba3a','#ffebaf','#ba8141','#ae7348','#924c37','#888888','#bfd7e2','#3087bf','#624579'][run.r]||'#ffba3a'
vehicles.push({kind:'truck',cargo:run.r,identity:'truck'+run.i+'/'+run.j+'/'+run.r,loops:[fwd,rev],leg:0,meta:fwd,s:0,wait:truckN*1.35,dir:1,speed:1.7,col:run.r===1?'#258e82':cargoCol,topCol:run.r===1?'#fff3cb':cream,w:.17,h:.13,l:.37,braking:false,ownerIdx:-1});truckN++}
for(let [idx,line] of (t.lines||[]).entries()){
if(line.suspended||!net.access[line.i]||!net.access[line.j])continue
let fwd=roadTrip(line.i,line.j),back=roadTrip(line.j,line.i)
let nodes=line.path?.map(n=>d.nodes[n])
if(nodes?.length>1&&nodes.every((v,i)=>v&&(!i||d._roadAdj.get(v)?.some(([w])=>w===nodes[i-1])))&&d.lots[line.i].cell.includes(nodes[0])&&d.lots[line.j].cell.includes(nodes.at(-1))){
let path=MotorAccess.busRoute(d,d.lots[line.i],d.lots[line.j],nodes)
if(path?.length>1){fwd={_meta:buildPathMeta(path,streets)};back={_meta:buildPathMeta(path.slice().reverse(),streets)}}}
if(!fwd||!back)continue
let loops=[fwd._meta,back._meta]
for(let n=0;n<line.size;n++)vehicles.push({kind:'bus',identity:'bus/'+line.i+'/'+line.j+'/'+n,loops,leg:n,meta:loops[n],s:0,wait:n*.8,dir:1,speed:1.45,col:['#16c8bb','#f7aa3b','#a38bf6'][idx],topCol:'#203554',w:.19,h:.15,l:.42,braking:false,ownerIdx:-1})}
// A child already on another walk can finish it before switching
// schools. Allocate a coach only for routes with an actual rider.
for(const [lot,home] of schoolRuns){
 const prefix='school/'+home+'/'+lot+'/'
 if(!people.some(p=>p.shuttle?.prefix===prefix))schoolRuns.delete(lot)
}
if(schoolRuns.size&&pavement){
 const arrivals=Footways.dropOffs(pavement,Array.from(schoolRuns.keys(),i=>d.lots[i]))
 for(const p of people)if(p.shuttle?.prefix.startsWith('school/'))p.shuttle.dropOff=arrivals.get(d.lots[p.shuttle.end])
}
for(const [schoolLot,home] of schoolRuns){
 const loops=[roadTrip(home,schoolLot)._meta,roadTrip(schoolLot,home)._meta]
 vehicles.push({kind:'bus',schoolBus:true,variant:0,identity:'school/'+home+'/'+schoolLot+'/0',loops,leg:0,meta:loops[0],s:0,wait:1.6,dir:1,speed:0,col:'#ffb52c',topCol:'#fff4c8',w:.19,h:.15,l:.42,braking:false,ownerIdx:-1})
}
for(let [ci,pi] of carDrivers.entries()){
if(!old&&ci%6===0)yield
let p=people[pi],c0=roadTrip(p.home,p.agenda[1]),c1=roadTrip(p.agenda[1],p.park),c2=roadTrip(p.park,p.home)
let loops=null
if(c0&&c1&&c2)loops=[c0._meta,c1._meta,c2._meta]
else if(c0&&p.park===p.home){let cRet=roadTrip(p.agenda[1],p.home);if(cRet)loops=[c0._meta,cRet._meta]}
if(!loops)continue
p.carIdx=vehicles.length
let meta=loops[0]
vehicles.push({kind:'car',identity:'car'+p.personKey,driverLook:p.look,driverKey:p.personKey,ownerPaint:t.families?.[pi]?.vehicle?.paint,loops,leg:0,meta,s:0,wait:ci*.95,dir:1,speed:1.8,col:['#a6d4dc','#e35b4a','#fff2dc','#f0c965','#6ab0d6','#b7a5e8'][ci%6],topCol:glass,...cityCar,braking:false,ownerIdx:pi})}
// A bounded number of customer trips use the normal lane and signal solver.
// A parked shopper or a driver already out in traffic stays in
// that car across roster changes. Never replace the occupant of a
// moving car with a resident visible on a footpath or park bench.
const riding=new Map()
for(const car of prior.values())if(car.customer&&!car.retiring&&car.guestIdx>=0&&(car.pose||car.visitPose||car.leg))riding.set(car.driverKey,car.identity)
let visits=0
for(const [idx,shop] of [...d.lots.entries()].filter(([,p])=>p.bay).sort((a,b)=>b[1].k-a[1].k)){
 if(!shop.bay||!net.access[idx]||visits>=6)continue
 const fuelStop=shop.k===34,orders=filling.get(idx)
 if(fuelStop&&!orders?.size||shop.k===33&&!t.properties?.[idx]?.open)continue
 const patrons=fuelStop?Array.from(orders):shop.k===33?t.properties[idx].queue.map(q=>q.n):[]
 const originOf=n=>people[n]?.home
 const hasDriver=(n,home)=>{const p=people[n],c=t.families?.[n]
  return p&&p.home===home&&p.carIdx<0&&p.retailIdx==null&&!riding.has(p.personKey)&&(fuelStop||!p.passage&&!p.enRoute&&p.seatedAt==null)&&!p.shuttle&&p.age>=18&&(!c||E.life.motorist(c)&&c.vehicle?.fuel!==0||fuelStop&&orders.has(n))
 }
 const origins=[...new Set(beds)].sort((i,j)=>d.lots[i].v.distanceToSquared(shop.v)-d.lots[j].v.distanceToSquared(shop.v))
 if(patrons.length)origins.sort((a,b)=>{
  const rank=h=>{const k=patrons.findIndex(n=>originOf(n)===h);return k<0?10000:k}
  return rank(a)-rank(b)
 })
 for(const [bayIndex,slot] of shop.bay.slots.entries()){
 if(visits>=6)break
 for(const home of origins){
   const identity='buyer/'+idx+'/'+home+'/'+bayIndex,prev=prior.get(identity)
   const ongoing=prev&&(prev.pose||prev.visitPose||prev.leg)
   const seated=ongoing?people.findIndex(p=>p.personKey===prev.driverKey&&p.carIdx<0&&p.retailIdx==null&&!p.visible):-1
   const preferred=seated>=0?seated:patrons.find(n=>hasDriver(n,home))
   const guestIdx=ongoing?seated:preferred??people.findIndex((p,n)=>hasDriver(n,home))
   if(fuelStop&&preferred==null)continue
   const path=MotorAccess.forecourt(d,d.lots[home],shop,shop.bay.mouth)
  if(!path||path.length<5)continue
  const {mouth}=shop.bay,{stall}=slot
  if(renderedAxis(d,path.at(-3)).distanceTo(mouth)<.6)continue
  path[path.length-2]=Object.assign(mouth.clone(),{drive:true,roadLevel:path.at(-2).roadLevel})
  // Separate stalls share the same pavement crossing. Reserve its full
  // throat until the last bumper clears the sweep of a neighbouring bay.
  path[path.length-1]=Object.assign(stall.clone(),{drive:true,garage:shop.bay,retail:slot})
  const meta=buildPathMeta(path,streets),back=StreetMotion.departure(d,path,streets)
  // Shopping time grows with the shop. Personal variation avoids a
  // synchronised rush back across the footway as the last bay fills.
  const stay=fuelStop?13.2:shop.k===4?36:12+3*shop.bay.slots.length+3.6*stoneHash(idx,home,bayIndex+17)
  const guest=people[guestIdx]
  if(guest)guest.retailIdx=vehicles.length
  const driverKey=guest?.personKey||'visitor/'+home+'/'+idx+'/'+bayIndex
  vehicles.push({kind:'car',design:'car',customer:true,site:idx,stay,guestIdx,fuelTrip:fuelStop,driverKey,driverLook:guest?.look||residentLook({identity:idx*7+bayIndex,origin:d.c.id}),ownerPaint:t.families?.[guestIdx]?.vehicle?.paint,identity,loops:[meta,back],leg:0,meta,s:0,wait:visits++*2.7,dir:1,speed:0,col:'#d64730',topCol:glass,...cityCar,ownerIdx:-1})
  break
 }
}
}
const servicesInTown=serv.slice(0,3)
for(const entry of serv)if(entry[1]===14&&!servicesInTown.includes(entry))servicesInTown.push(entry)
for(const entry of serv.filter(([j,k])=>k===7&&t.lots[j][1]>=3).sort(([a],[b])=>t.lots[b][1]-t.lots[a][1])){
 if(servicesInTown.length>=5)break
 if(!servicesInTown.includes(entry))servicesInTown.push(entry)
}
// District patrol is a regular road user, with no emergency priority.
const precinct=t.lots.findIndex(([k],i)=>k===32&&net.access[i])
if(precinct>=0)servicesInTown.push([precinct,32])
// Beds are individual residents, not individual garage entrances. Spread
// routine calls between addresses, keeping dispatch and school routes intact.
const houses=[...new Set(beds)],called=new Set()
const parkingAt=h=>d.lots[h]?.parkingHost||d.lots[h]
for(let [si,[lotIdx,kind]] of servicesInTown.entries()){
 let dst=beds[(si*7)%Math.max(1,beds.length)]??0
 const dispatched=kind===14||kind===7&&t.lots[lotIdx][1]>=3
 if(!dispatched){
  const start=(lotIdx*7+d.c.i+si*11)%Math.max(1,houses.length)
  for(let j=0;j<houses.length;j++){
   const home=houses[(start+j)%houses.length],bay=parkingAt(home)
   if(!bay||bay===parkingAt(lotIdx)||called.has(bay)||bay.v.distanceTo(d.lots[lotIdx].v)<d.step*1.24)continue
   dst=home;break
  }
  called.add(parkingAt(dst))
 }
 let dispatchPath,fireBays
 if(kind===14){
  const site=d.lots[lotIdx],base=site._spot||site.v,size=d.step*plotScale(14)*(site._spotSetback??site.setback??site.fit??1)
  if(site.facePoint&&site.frontA&&site.frontB){
   fireBays=[]
   const axis=site.facePoint.clone().sub(base).normalize(),right=V(axis.z,0,-axis.x)
   const edge=site.frontB.clone().sub(site.frontA),len=edge.length()
   for(let bay=0;bay<(t.lots[lotIdx][1]>=3?2:1);bay++){
    const stall=base.clone().addScaledVector(axis,-.436*size).addScaledVector(right,(bay?.276:-.276)*size)
    const foot=stall.clone().sub(site.frontA).dot(edge)/(len*len||1),margin=Math.min(.46,.45/(len||1))
    const mouth=mix(site.frontA,site.frontB,Math.max(margin,Math.min(1-margin,foot)))
    const slot={axis,x:stall.clone().sub(mouth).dot(right),lift:Math.max(0,.081*size*1.12-.027),fire:true}
    fireBays.push({mouth,stall,slot})
   }
  }
 }
 if(dispatched){
  const site=d.lots[lotIdx],bay=kind===7&&site.medical
  // Test the path from the service bay itself. The residents' shared
  // garage may be on a different street, even opposite the incident.
  const pathTo=p=>{
   if(kind===7&&!bay)return
   // The station's actual bay may be well away from the edge midpoint.
   // Route from its stop line. Never double back on a 4 cm road segment.
   if(fireBays){
    for(const gate of fireBays){
     const link=MotorAccess.forecourt(d,p,site,gate.mouth)
     if(!link||link.length<5)return
     const a=renderedAxis(d,link[1]),b=renderedAxis(d,link[2])
     const last=renderedAxis(d,link.at(-3))
     if(a.distanceTo(b)<.27||gate.mouth.distanceTo(last)<.31)return
     gate.route=link
    }
    return fireBays[0].route
   }
   const link=MotorAccess.forecourt(d,p,site,bay?.mouth)
   if(!link||link.length<5)return
   if(bay&&bay.mouth.distanceTo(renderedAxis(d,link.at(-3)))<=.46)return
   return link
  }
  const call=kind===14&&(t.fire||t.lastFire)
  if(call&&call.station===lotIdx&&t.lots[call.lot]?.[0]===call.kind){
   dst=call.lot
   const address=d.lots[dst],v=address._spot||address.v
   dispatchPath=pathTo(address)
   // Two facing gates may leave no room to turn. Stop at the nearest
   // usable kerb and retain the actual address for the crew and hose.
   if(!dispatchPath){
    const nearby=d.carGates.slice().sort((a,b)=>a.mouth.distanceToSquared(v)-b.mouth.distanceToSquared(v))
    for(const g of nearby)if(g.lot!==site&&(dispatchPath=pathTo(g.lot)))break
   }
  }else{
   const eligible=houses.slice().sort((a,b)=>site.v.distanceToSquared(d.lots[a].v)-site.v.distanceToSquared(d.lots[b].v))
   for(const h of eligible)if((dispatchPath=pathTo(d.lots[h]))){dst=h;break}
   if(!dispatchPath)dst=eligible.find(h=>garage(d,d.lots[h],site)?.length>=5)??dst
  }
 }
if(kind!==32&&(dst===lotIdx||isPark(t.lots[dst]?.[0])))continue
if(kind===14){
 const site=d.lots[lotIdx]
 if(dispatchPath&&fireBays){
  for(const [bay,{route,stall,mouth,slot}] of fireBays.entries()){
   const path=route.slice(0,-2).concat(Object.assign(mouth,{drive:true,roadLevel:route.at(-2).roadLevel}),Object.assign(stall,{drive:true,garage:site,retail:slot}))
   // Stay in front of the garage at a call. The crew and hose start at
   // the parked vehicle, above ground, never at the submerged handoff.
   const gate=path[0].portal
   if(gate){
    const stop=gate.entrance.clone().addScaledVector(gate.axis,-.226)
    path[0]=Object.assign(stop,{drive:true,garage:gate.lot,emergency:{axis:gate.axis.clone().negate()}})
    path[1]=Object.assign(gate.mouth.clone(),{drive:true,roadLevel:gate.edge.lv})
   }
   const meta=buildPathMeta(path,streets),back=StreetMotion.departure(d,path,streets)
   vehicles.push({kind:'service',station:14,depot:lotIdx,bay,address:dst,customer:true,stay:3,identity:'fire/'+lotIdx+'/'+bay,loops:[meta,back],leg:1,meta:back,s:0,wait:3,dir:1,speed:0,col:'#d43527',topCol:'#ffe8a6',w:.19,h:.125,l:.38,ownerIdx:-1})
  }
  continue
 }
}
if(kind===14)continue
// Select a connected commercial frontage first, then another address.
if(kind===32){
 const origin=parkingAt(lotIdx),site=d.lots[lotIdx],bay=site.patrol
 const routes=[]
 for(let i=0;i<d.lots.length;i++){
  const end=parkingAt(i)
  if(!end||end===origin||!net.access[i]||!d.lots[i].k||isPark(d.lots[i].k))continue
  const r=origin.v.distanceTo(end.v)/d.step
  const score=Math.min(6,r)-.12*r+([4,5,8,11,13,16,25].includes(d.lots[i].k)?2:0)
  routes.push([i,score])
 }
 routes.sort((a,b)=>b[1]-a[1])
 if(bay)for(const [i] of routes){
  const route=MotorAccess.forecourt(d,d.lots[i],site,bay.mouth)
  if(!route||route.length<5||bay.mouth.distanceTo(renderedAxis(d,route.at(-3)))<.52)continue
  dst=i;dispatchPath=route;break
 }
 if(!dispatchPath){
  const target=routes.find(([i])=>roadTrip(lotIdx,i)?._meta.totalLen>2&&roadTrip(i,lotIdx)?._meta.totalLen>2)
  if(!target)continue
  dst=target[0]
 }
}
// Medical calls and patrols have reserved aprons, not customer bays.
if(kind===32||kind===7&&t.lots[lotIdx][1]>=3){
 const patrol=kind===32,site=d.lots[lotIdx],bay=patrol?site.patrol:site.medical
 const route=dispatchPath
 if(route?.length>=5&&bay?.size>.48&&bay.mouth.distanceTo(bay.stall)>.59){
  const previous=renderedAxis(d,route.at(-3))
  if(bay.mouth.distanceTo(previous)>.46){
   route[route.length-2]=Object.assign(bay.mouth.clone(),{drive:true,roadLevel:route.at(-2).roadLevel})
   route[route.length-1]=Object.assign(bay.stall.clone(),{drive:true,garage:site,retail:bay})
   const meta=buildPathMeta(route,streets),back=StreetMotion.departure(d,route,streets)
   vehicles.push({kind:'service',station:kind,customer:true,site:lotIdx,stay:patrol?13:18,identity:(patrol?'patrol/':'ambulance/')+lotIdx,
    loops:[meta,back],leg:1,meta:back,s:0,wait:4,dir:1,speed:0,col:patrol?'#224a79':'#fff5e0',topCol:patrol?glass:'#eb4d55',w:.19,h:.125,l:.38,ownerIdx:-1})
   continue
  }
 }
}
let cFwd=roadTrip(lotIdx,dst),cRev=roadTrip(dst,lotIdx)
if(!cFwd||!cRev||cFwd._meta.totalLen<1)continue
let sCol=kind===32?'#224a79':kind===7?'#f5f7fa':kind===14?'#e04a38':'#45c4b0',tCol=kind===7?'#eb4d55':kind===14?'#ffda70':glass
vehicles.push({kind:'service',station:kind,identity:'service'+lotIdx,loops:[cFwd._meta,cRev._meta],leg:0,meta:cFwd._meta,s:0,wait:si*1.6,dir:1,speed:1.95,col:sCol,topCol:tCol,w:.19,h:.125,l:.38,braking:false,ownerIdx:-1})}
// In a walkable starter settlement there may be no commuting car and
// no long-haul contract yet. The first delivery uses two actual business
// driveways. As soon as normal invoices produce traffic it gives way.
if(!vehicles.length&&!truckN){
 const shops=[],bakers=[]
 for(const [i,[k]] of t.lots.entries())if(net.access[i]){
  if([18,12,2].includes(k))bakers.push(i)
  if([11,5,33].includes(k))shops.push(i)
 }
 bakers.sort((a,b)=>t.lots[b][0]-t.lots[a][0])
 outer:for(const i of bakers)for(const j of shops){
  const shared=d.carGates?.length===1
  const path=shared?MotorAccess.circuit(d,MotorAccess.host(d.lots[i])):garage(d,d.lots[i],d.lots[j])
  if(!path||path.length<3)continue
  const fwd=buildPathMeta(path,streets),back=shared?null:buildPathMeta(path.slice().reverse(),streets)
  if(fwd.totalLen<.74)continue
  const worker=people.find(p=>p.agenda[1]===i&&p.age>=18)
  vehicles.push({kind:'truck',cargo:t.lots[i][0]===2?0:1,identity:'grocer/'+i+'/'+j,driverLook:worker?.look,driverKey:worker?.personKey,
   loops:shared?[fwd]:[fwd,back],leg:0,meta:fwd,s:0,wait:.73,dir:1,speed:0,col:'#24796d',topCol:'#ffe5b8',w:.17,h:.13,l:.37,braking:false,ownerIdx:-1})
  break outer
 }
}
crowd=group(d.root)
avatar=new T.InstancedMesh(residentShape,StreetLamps.lit(SurfaceKit.detail(new T.MeshLambertMaterial(),'people')),Math.max(1,people.length*62));avatar.frustumCulled=false;avatar.castShadow=false;crowd.add(avatar)
for(let v of vehicles){
let prev=prior.get(v.identity)
if(!prev||!v.loops[prev.leg])continue
let m=v.loops[prev.leg]
if(!samePath(m,prev.meta))continue
// Retain the live pose and door reservation. Re-emerging mid-leg without
// a collision footprint let another driver take that space on day change.
Object.assign(v,{s:prev.s,speed:prev.speed,wait:prev.wait,visitPose:prev.visitPose,pose:prev.pose,leg:prev.leg,meta:m,
  reversing:prev.reversing,pauseUntil:prev.pauseUntil,reverseLeft:prev.reverseLeft,garageSince:prev.garageSince,
  indoor:prev.indoor,garageRequest:prev.garageRequest,stuck:prev.stuck,hold:prev.hold})
bindGarage(v,d)
if(v.depot!=null)Object.assign(v,{shutter:prev.shutter,mission:prev.mission,attack:prev.attack})
prior.delete(v.identity)}
// Finish superseded deliveries at the original door if the road still exists.
// A car at the garage exit may have a committed trip but zero lane distance.
for(const prev of prior.values()){
 if(prev.depot!=null||prev.parked)continue
 if(prev.visitPose&&prev.customer){
  // A demolished ambulance apron or shop stall is not a public parking
  // space. Preserve a waiting car only if its particular bay survives.
  // Otherwise it would remain parked inside the replacement building.
  const lot=d.lots[prev.site],point=prev.loops[0].pts.at(-1)
  const slots=prev.station===32?[lot?.patrol].filter(Boolean):prev.station===7?(lot?.medical?[lot.medical]:[]):lot?.bay?.slots
  if(!slots?.some(slot=>slot.stall.distanceToSquared(point)<.00001))continue
  // A different home can now supply the same bay. Resolve that one car,
  // rather than drawing both occupants at the same coordinates.
  if(vehicles.some(u=>u.site===prev.site&&u.loops[0].pts.at(-1).distanceToSquared(point)<.00001))continue
 }
 if(!(prev.s>0||prev.pose||prev.visitPose||prev.wait<=0&&old&&old.day!==t.day&&!prev.retiring&&!prev.schoolBus))continue
 if(!resumeDelivery(prev,d))continue
 prev.retiring=true;prev.ownerIdx=-1
 if(!prev.retiringId)prev.identity=prev.retiringId='retired:'+prev.identity
 vehicles.push(prev)
}
for(const v of vehicles)if((v.station===7||v.station===14||v.station===32)&&v.customer&&v.leg===1&&!v.s&&!v.visitPose){
 v.visitPose=lanePose({...v,meta:v.loops[0]},d,v.loops[0].totalLen)
}
let maxV=Math.max(1,vehicles.length)
carBodyMesh=new T.InstancedMesh(cube,StreetLamps.lit(SurfaceKit.detail(new T.MeshLambertMaterial(),'transit')),maxV*CAR_PARTS);carBodyMesh.frustumCulled=false;carBodyMesh.castShadow=false;crowd.add(carBodyMesh)
carLightMesh=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),maxV*2);carLightMesh.frustumCulled=false;crowd.add(carLightMesh)
carBodyMesh.count=carLightMesh.count=avatar.count=0
d.fleet={crowd,vehicles,avatar,body:carBodyMesh,lights:carLightMesh,people,day:t.day}
d.lastDay=t.day;d.customers=MotorCabin.schedule(t)
if(d===current()){
 bindFleet(d);resetTraffic();driveFleet(d,0,false);walkCity(d,people,avatar,vehicles,following)
}}
function bindFleet(d){
let f=d.fleet
crowd=f.crowd;avatar=f.avatar;carBodyMesh=f.body;carLightMesh=f.lights;vehicles=f.vehicles;people=f.people;crowdTileId=d.c.id}
function nearestRoadNode(adj,v){
if(!adj||!adj.size)return null
if(v&&adj.has(v))return v
if(!v)return adj.keys().next().value
let best=null,bestD=Infinity
for(let n of adj.keys()){let dd=n.distanceToSquared(v);if(dd<bestD){bestD=dd;best=n}}
return best}
let mt=new T.Matrix4(),qtn=new T.Quaternion(),vPos=new T.Vector3(),vScl=new T.Vector3(),vUp=new T.Vector3(),vFwd=new T.Vector3(),vLeft=new T.Vector3(),color=new T.Color(),ticker=0
function at(path,t){
if(path.length===1)return path[0].clone()
if(!path.dist){let d=[0];for(let i=1;i<path.length;i++)d.push(d[i-1]+path[i-1].distanceTo(path[i]));path.dist=d}
let dist=path.dist,x=Math.max(0,Math.min(1,t))*dist.at(-1),i=1
while(i<dist.length-1&&dist[i]<x)i++
return mix(path[i-1],path[i],(x-dist[i-1])/(dist[i]-dist[i-1]||1))}
// One shared right-of-way table for both city streets and through traffic.
// Rectangles are in planet coordinates, so adjacent tile frames need no handoff.
const occupancy=new Map(),priorityGrid=new Map()
function occupy(v,p,grid=occupancy){
let k=Math.floor(p.x)*65536+Math.floor(p.z)
if(!grid.has(k))grid.set(k,[])
grid.get(k).push([v,p])}
// Single-lane driveways are shared by local cars and both directions of world links.
// Rebuild reservations from active poses so completed trips and unloaded towns release immediately.
const drivewayUse=new Map(),exitQueue=new Map(),reverseLane=new Map()
function queueExit(v){
 const lot=v.meta.garages?.[v.dir<0?1:0]
 if(!lot||v.pose||v.parked||v.garageRequest!==lot)return
 // An engine already standing in the mouth is physically in front
 // of requests made from inside. Preserve their FIFO timestamps for
 // the first free step after it rejoins the street.
 const occupied=drivewayUse.get(lot)
 if(occupied?.atScene){exitQueue.set(lot,occupied.v);return}
 const head=exitQueue.get(lot)
 if(!head||v.garageSince<head.garageSince)exitQueue.set(lot,v)
}
function reserveDrive(v){
 const m=v.meta
 if(!m.garages||!v.pose)return
 const dir=v.dir||1,first=dir>0?0:1
 for(const i of [first,1-first]){
  const lot=m.garages[i]
  if(!lot)continue
  const gap=(m.throats[i]-v.s)*(i?1:-1)
  if(gap>(i===first?v.l*.55+(lot.slots?lot.half:0):1.15))continue
  const score=i===first?-10:v.turnIn?.active?Math.min(gap,-4):gap
  if(!drivewayUse.has(lot)||drivewayUse.get(lot).score>score)drivewayUse.set(lot,{v,score})
 }
}
function drivewayRoom(v){
 const m=v.meta
 if(!m.garages)return Infinity
 const end=v.dir<0?0:1,owner=drivewayUse.get(m.garages[end])
 if(!owner||owner.v===v)return Infinity
 const gap=(m.throats[end]-v.s)*(end?1:-1)
 // Stop before the sweep of the vehicle coming out, accounting for
 // both wheelbases. A long delivery van needs the far side of the throat.
 const stand=owner.atScene ? 1.16 : owner.score<0 ? .447+owner.v.l*.58 : .302+owner.v.l*.196
 return gap<0?Infinity:Math.max(0,gap-v.l*.55-stand)
}
function resetTraffic(){
drivewayUse.clear();exitQueue.clear()
occupancy.clear();priorityGrid.clear();reverseLane.clear()
function restore(v){
 const sign=v.dir||1
 if(v.turnIn?.active){
  const r=v.turnIn
  if(r.m===v.meta&&r.sign===sign&&(r.release-v.s)*sign>0)for(const p of r.points)occupy(v,p,reverseLane)
  else v.turnIn=null
 }
 if(v.merge?.active){
  const r=v.merge
  if(r.m===v.meta&&r.sign===sign&&(r.release-v.s)*sign>=0)for(const p of r.points)occupy(v,p,reverseLane)
  else v.merge=null
 }
 occupy(v,v.pose);reserveDrive(v)
}
StreetPlay.reserve()
for(const v of worldVehicles)if(v.pose&&v.pose.s===v.s)restore(v)
else {v.turnIn=v.merge=null;queueExit(v)}
for(const d of cache.values())if(d.fleet&&d.root.visible&&zoom>115){
 for(const v of d.fleet.vehicles)if(v.pose){
  restore(v)
 }else{
   v.turnIn=v.merge=null
   if(v.visitPose){
    occupy(v,v.visitPose)
    // A crew fighting a fire is still using the yard. Leave space
    // for the engine to pull out before a delivery can turn in.
    const gate=v.meta.garages?.[0]
    if(gate&&v.depot!=null&&!v.leg)drivewayUse.set(gate,{v,score:-11,atScene:true})
   }
   queueExit(v)
  }
 // A crossing walker occupies the same world-space grid as both fleets.
 for(const p of d.fleet.people)if(p.visible){
  const u=p.roadUser??={pedestrian:true,w:.135,l:.135,pose:V()}
  const q=u.pose
  u.waiting=u.next=null
  q.copy(p.v).applyMatrix4(d.root.matrix)
  q.f=d.c.east;q.r=d.c.south
  occupy(u,q)
 }
}
}
// Brake before the collision guard when a pedestrian occupies the lane ahead.
function pedestrianRoom(v,notify=false){
 const p=v.pose
 if(!p)return Infinity
 let room=Infinity
 const x=Math.floor(p.x),z=Math.floor(p.z)
 for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
  const set=occupancy.get(i*65536+j)
  if(!set)continue
  for(const [u,q] of set)if(u.pedestrian){
   const dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z
   const backing=p.backing||v.depot!=null&&!v.leg&&v.s>=StreetMotion.dockShift(v.meta)
   const ahead=(dx*p.f.x+dy*p.f.y+dz*p.f.z)*(backing?-1:1)
   if(ahead<=0||ahead>.95||dx*dx+dy*dy+dz*dz>1)continue
   const across=Math.abs(dx*p.r.x+dy*p.r.y+dz*p.r.z)
   if(across<v.w*.5+.072){
    const left=ahead-v.l*.5-.126
    room=Math.min(room,Math.max(0,left))
    // A resident stopped at the edge of a garage can be in the driver's
    // braking margin but beyond the collision guard. Offer an escape there
    // too. Allow someone already crossing time to finish uninterrupted.
    if(notify&&left<.01&&!u.waiting){
     if(u.ask!==v||simTime-u.asked>.26){u.ask=v;u.since=simTime}
     u.asked=simTime
     if(simTime-u.since>.54){u.waiting=v;u.next=p}
    }
   }
  }
 }
 return room
}
// When three stopped vehicles meet at a skew junction, the car
// behind the one giving way may need to yield first. Request space
// only from the immediate follower in the same lane. Each reverse
// step is still checked by advanceLane against objects and walkers.
function makeRoomBehind(lead){
 const p=lead.pose,x=Math.floor(p.x),z=Math.floor(p.z)
 let closest=.84,tail=null
 for(let a=x-1;a<=x+1;a++)for(let b=z-1;b<=z+1;b++){
  const cars=occupancy.get(a*65536+b)
  if(!cars)continue
  for(const [u,q] of cars){
   if(u===lead||!u.meta||u.pose!==q||u.speed>.09||u.merge?.active||u.turnIn?.active||q.backing||u.reverseLeft||u.pedestrian)continue
   if(p.f.dot(q.f)<.73)continue
   const d=V().subVectors(p,q),gap=d.dot(q.f)
   if(gap<.22||gap>closest||Math.abs(d.dot(q.r))>Math.min(.159,(lead.w+u.w)*.41)||d.lengthSq()>.87**2)continue
   closest=gap;tail=u
  }
 }
 if(!tail)return
 tail.reverseLeft=Math.min(.54,.94-closest)
 tail.stuck=0;tail.retryAt=simTime+4.9;tail.cooperateUntil=simTime+1.78
 lead.pauseUntil=simTime+.32
}
function blocked(v,p,grid=occupancy,forecast=false){
let x=Math.floor(p.x),z=Math.floor(p.z)
for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
let set=grid.get(i*65536+j);if(!set)continue
for(let [u,q] of set){
if(u===v||grid===occupancy&&u.pose!==q&&u.visitPose!==q||p.distanceToSquared(q)>.52)continue
// A stopped driver's forecast can extend into the other driver's
// escape path. Their actual body and any claimed driveway remain solid.
if(grid===priorityGrid&&(p.f.dot(q.f)<-.55||v.reverseLeft>0&&u.stuck>.52&&u.speed<.045))continue
if(grid===priorityGrid&&u.hold!=null&&simTime-u.hold>.65&&((v.stuck||0)>(u.stuck||0)+.15||((v.stuck||0)===(u.stuck||0)&&String(u.identity||'')>String(v.identity||''))))continue
let delta=V().subVectors(p,q),clear=false
if(u.pedestrian){
 // The walker is a disc. Use the same clearance in both directions so
 if(forecast)continue
 // that somebody waiting beside a door cannot pin the entire vehicle.
 if(Math.abs(delta.dot(p.f))>v.l*.5+.068||Math.abs(delta.dot(p.r))>v.w*.5+.068)continue
 if(v.pose&&p!==v.pose&&v.pose.distanceToSquared(q)<.224){
  u.waiting=v;u.next=p
 }
 v.stuck=0;v.reverseLeft=0;v.braking=true
 return true
}
// A creeping driver can give up part of the comfort margin.
 // Keep the full bodies apart, including when rolling backwards.
const margin=grid!==occupancy||forecast ? .024 : v.reverseLeft>0 ? .001 : v.releaseUntil>simTime ? .009 : .024
for(let axis of [p.f,p.r,q.f,q.r]){
let span=(v.l*Math.abs(axis.dot(p.f))+v.w*Math.abs(axis.dot(p.r))+u.l*Math.abs(axis.dot(q.f))+u.w*Math.abs(axis.dot(q.r)))*.5
if(Math.abs(delta.dot(axis))>span+margin){clear=true;break}}
if(!clear){
 // A driver can be inside the comfort buffer after yielding, or after a
 // player stops across the lane. Keep one physical separating axis on
 // the same side throughout the manoeuvre. Check every other neighbour.
 if(grid===occupancy&&!forecast&&v.pose&&(
    u.streetDriver&&u.speed<.05||
    !v.reverseLeft&&v.pose.f.dot(q.f)>.58&&delta.dot(v.pose.f)>.135&&delta.dot(q.f)>.135)){
  const prior=v.pose,old=V().subVectors(prior,q)
  const wid=(a,b,l,w)=>Math.abs(a.dot(b.f))*l*.5+Math.abs(a.dot(b.r))*w*.5
  let out=false
  for(const axis of [prior.f,q.f,prior.r,q.r]){
   const fixed=wid(axis,q,u.l,u.w)
   const signed=old.dot(axis),before=Math.abs(signed)-wid(axis,prior,v.l,v.w)-fixed
   if(before< -1e-6)continue
   const after=Math.sign(signed)*delta.dot(axis)-wid(axis,p,v.l,v.w)-fixed
   if(after>Math.max(0,before)+1e-7){out=true;break}
  }
  if(out)continue
 }
 // A short toot asks the driver facing a stopped player to give way.
 // advanceLane still checks the lane, pedestrians, signals and junctions.
 if(grid===occupancy&&u.streetDriver&&u.requesting&&u.speed<.05&&v.pose&&
    v.speed<.12&&!v.reverseLeft&&!(v.retryAt>simTime)&&!v.pose.backing&&
    v.depot==null&&!v.turnIn?.active&&!v.merge?.active&&v.pose.distanceToSquared(q)<.44&&
    V().subVectors(q,v.pose).dot(v.pose.f)>.1){
  v.reverseLeft=.46;v.cooperateUntil=simTime+1.8;v.retryAt=simTime+4.6
  makeRoomBehind(v)
 }
 // Two left-turning drivers can face one another before either
 // bonnet enters the box. Give the first one to stop a free exit.
 if(forecast&&v.pose&&u.pose&&u.speed<.045&&v.speed<.16&&
    (p.f.dot(q.f)<-.63||v.pose.f.dot(q.f)<.38)){
  v.facing=u.key||u.identity;v.faceTime=simTime
  if(v.facing&&u.facing===(v.key||v.identity)&&simTime-u.faceTime<.29&&
     v.stuck>.59&&u.stuck>.41&&!(v.retryAt>simTime)&&!(u.retryAt>simTime)&&
     !v.merge?.active&&!u.merge?.active&&!v.turnIn?.active&&!u.turnIn?.active&&
     !v.pose.backing&&!u.pose.backing&&!v.reverseLeft&&!u.reverseLeft){
   // In an angled merge, the car whose bonnet is looking straight
   // at the other flank can pull back. Retreating along the curved
   // outside lane first can swing the truck's tail into that bonnet.
   delta.subVectors(u.pose,v.pose)
   const a=delta.dot(v.pose.f),b=-delta.dot(u.pose.f)
   const [back,go]=b>a+.03?[u,v]:[v,u]
   back.reverseLeft=.42;back.retryAt=simTime+4.6;go.retryAt=simTime+3.8
   makeRoomBehind(back)
  }
 }
 return true
}}}
return false}
// Preserve graph distances and node IDs, sample the axis the renderer actually drew.
function renderedAxis(d,v){
 return d.roadCenters.get(v)||v.renderAt||v
}
function laneSample(d,m,s){
 const p=samplePath(m,s),i=p.segIdx
 if(!m.pts||!m.pts[i+1])return p
 const a=renderedAxis(d,m.pts[i]),b=renderedAxis(d,m.pts[i+1])
 const t=p.edgeProg/p.segLen
 p.x=blend(a.x,b.x,t);p.z=blend(a.z,b.z,t)
 const slot=a.retail||b.retail
 if(slot&&!m.egress){
  const u=a.retail?t:1-t,shift=slot.x*(u-smooth(.23,.86,u))
  p.x+=slot.axis.z*shift;p.z-=slot.axis.x*shift
 }
 return p
}
// Curves are shared by all users of the same lane and invalidated on repaint.
const steeringTrack=StreetMotion.compile,cornerSpeed=StreetMotion.speed
function lanePose(v,d,s){
let m=v.meta,p,f,r
if(d){
const track=steeringTrack(d,m)
const mid=StreetMotion.dock(track,m,s,v.l)||track.chassis(s,v.l)
const yaw=mid.yaw,x=Math.sin(yaw),z=Math.cos(yaw)
const bay=m.pts[0].retail||m.pts.at(-1).retail
let lift=0
if(bay?.lift){
 const gap=bay.start==null?(m.pts[0].retail?s:m.totalLen-s):
  (mid.x-bay.stall.x)*bay.axis.x+(mid.z-bay.stall.z)*bay.axis.z
 lift=bay.lift*(1-smooth(bay.start??.18,bay.start==null?.48:Math.max(bay.start+.086,bay.end-.022),gap))
}
const bayDoor=MotorAccess.aperture(m,s,mid,v.l)
if(bayDoor)lift+=.015*smooth(-.15,.043,bayDoor.mouth)
p=surface(V(mid.x,0,mid.z),StreetGrade.road+.001+lift+deckLift(d,mid.x,mid.z));p.local=p.clone();p.yaw=yaw
p.steer=Math.min(.69,Math.max(-.69,mid.steer||0))
if(mid.backing)p.backing=true
if(bayDoor)Object.assign(p,bayDoor)
p.applyMatrix4(d.root.matrix);f=V(x,0,z).transformDirection(d.root.matrix);r=V(z,0,-x).transformDirection(d.root.matrix)
}else{
if(m.ramps){const q=StreetMotion.ramp(v,s);if(q)return q}
const urban=StreetMotion.follow(v,s)
if(urban&&!urban.fade)return urban
// At speed on a country bend, read a little beyond each bumper.
// Change the look-ahead only past the urban steering blend. A tight
// gate still has the same two tangents as its local approach.
const rural=Math.min(s-m.ruralStart,m.ruralEnd-s)
const reach=(.17+.092*smooth(1.13,1.75,rural))*v.dir
let a=sampleWorldPath(m,s),b=sampleWorldPath(m,s+reach),c=sampleWorldPath(m,s-reach)
p=V(a.x,a.y,a.z);let n=p.clone().normalize()
// Follow the mean axle position through a bend. At a short S turn a
// centre on the raw polyline cuts sideways across the opposing lane
// even though both axles are pointing down the road. Keep the height
// at the centre sample so a bridge ramp still follows its deck.
if(b.segIdx!==c.segIdx){
 const bend=V(b.x+c.x-2*a.x,b.y+c.y-2*a.y,b.z+c.z-2*a.z)
 p.addScaledVector(bend,.25).addScaledVector(n,-.25*bend.dot(n))
}
f=V(b.x-c.x,b.y-c.y,b.z-c.z);f.addScaledVector(n,-n.dot(f)).normalize()
r=V().crossVectors(n,f).normalize()
p.addScaledVector(r,-v.step*.046*smooth(-.19,.32,Math.min(s-m.throats[0],m.throats[1]-s))).addScaledVector(n,.018)
if(urban){p.lerp(urban,1-urban.fade);f.lerp(urban.f,1-urban.fade).normalize();r.crossVectors(n,f).normalize()}}
p.f=f;p.r=r;return p}
// Reserve the entire exit before a car emerges. Incoming cars already on the
// street have priority over a vehicle still inside the garage.
function canLeaveGarage(v,d){
 const m=v.meta
 if(!m.drives[0])return true
 const stop=Math.min(m.totalLen,m.dist[1]+v.l+.48)
 const points=[]
 for(let s=0;s<stop;s+=.105){
  const p=lanePose(v,d,s)
  if(blocked(v,p)||blocked(v,p,priorityGrid)||reverseLane.size&&blocked(v,p,reverseLane))return false
  points.push(p)
 }
 for(const u of d.fleet.vehicles){
  if(u===v||!u.pose||!u.meta.drives.at(-1))continue
  if(u.meta.dist.at(-2)-u.s<1.1&&u.meta.garages[1]===m.garages[0]){
   // A service vehicle held by this very engine may be queued on
   // the opposite side of the garage. Its body, the whole exit sweep
   // and any turn reservations were tested above. Both drivers cannot
   // wait for each other just because the ramp is under 1.1 away.
   if(m.pts[0].emergency&&u.speed<.02&&drivewayUse.get(m.garages[0])?.v===v)continue
   return false
  }
 }
 for(const p of points)occupy(v,p,priorityGrid)
 return true
}
// A long driveway can take several seconds to traverse. Recheck the
// whole reverse curve at the edge of the street, then keep that space
// until the car is straight and has shifted into forward gear. This
// reservation also spans approaches in a neighbouring district.
function negotiateDrive(v,d,travel){
 const m=v.meta,shift=m.egress?.change,sign=d?1:v.dir
 function reserve(key,start,end,release){
  // After a reload or reassignment the car may already be turning.
  // Do not claim the part it has crossed. A car following at a safe
  // distance may already be there.
  start=sign>0?Math.max(start,v.s):Math.min(start,v.s)
  let r=v[key]
  if(!r||r.m!==m||r.start!==start||r.sign!==sign){
   const points=[],n=Math.max(1,Math.ceil(Math.abs(end-start)/.084))
   for(let i=0;i<=n;i++)points.push(lanePose(v,d,blend(start,end,i/n)))
   r=v[key]={m,start,sign,points,release,active:false}
  }
  for(const p of r.points)if(blocked(v,p,occupancy,true)||blocked(v,p,reverseLane)||blocked(v,p,priorityGrid))return true
  for(const p of r.points)occupy(v,p,reverseLane)
  r.active=true
  return false
 }
 if(shift!=null&&!v.merge?.active&&v.s+travel>=shift-.826&&v.s<=shift+.093&&
    reserve('merge',Math.max(0,shift-.826),Math.min(m.totalLen,shift+v.l+.392),shift+.093))return true
 // Reserve both directions of the throat, including intercity
 // vehicles. A one-frame lookahead cannot cover two facing exits.
 const first=sign<0?1:0,last=1-first
 const clamp=s=>Math.max(0,Math.min(m.totalLen,s))
 if(shift==null&&m.garages?.[first]&&!v.merge?.active){
  const gate=m.throats[first],gap=(gate-v.s)*sign
  // The front axle reaches the bend while the centre of a long van
  // is still inside. Keep the exit corridor from the first approach,
  // otherwise an arriving car can cross the sweep of its bonnet.
  const reach=.719+v.l
  if(gap<=reach+travel&&gap>=-v.l*.72&&
   reserve('merge',gate-reach*sign,clamp(gate+(v.l+.411)*sign),gate+sign*v.l*.72))return true
 }
 if(!m.garages?.[last]||v.turnIn?.active||d&&!m.drives.at(-1))return false
 const mouth=m.throats[last]
 // Two short opposing trips can each own their exit and request
 // the other's entrance. Finish merging before the early request.
 const early=d&&m.segLen.at(-2)<1.28&&m.segLen.length>3&&
  m.throats[last]-m.throats[first]>1.096+v.l*.8
 const start=mouth-sign*(early?1.096:.71)
 if((start-v.s)*sign>travel||(v.s-mouth)*sign>.39)return false
 const occupied=drivewayUse.get(m.garages[last])
 if(occupied&&occupied.v!==v&&occupied.score<0)return true
 const release=clamp(mouth+sign*.49)
 return reserve('turnIn',start,release,release)
}
function advanceLane(v,d,travel,dt){
 // Back up along the same lane only when there is a clear corridor behind.
 if(v.pose&&dt>0){
 if(v.pauseUntil>simTime){v.speed=0;return true}
 if(v.stuck>2.7&&!v.reverseLeft&&simTime>(v.retryAt||0)){
 v.reverseLeft=.55;v.retryAt=simTime+5}
 if(v.reverseLeft){
 const step=StreetMotion.travel(v,d,Math.min(v.reverseLeft,.44*dt,.045),dt,true)
 let next=v.s-(d?1:v.dir)*step
 let p=step>1e-5&&next>.01&&next<v.meta.totalLen-.01?lanePose(v,d,next):null
 if(p&&!blocked(v,p)&&!blocked(v,p,priorityGrid)&&!blocked(v,p,reverseLane)){
 v.s=p.s=next;v.pose=p;occupy(v,p);v.reverseLeft-=step
 }else v.reverseLeft=0
 v.speed=0;v.braking=true
 if(!v.reverseLeft)v.pauseUntil=simTime+.75
 return true}}

let sign=d?1:v.dir,remain=sign>0?v.meta.totalLen-v.s:v.s
if(!v.pose||v.pose.s!==v.s){
if(v.s===0||v.s===v.meta.totalLen){
 const lot=v.meta.garages?.[sign>0?0:1]
 if(lot){
  if(v.garageRequest!==lot){v.garageRequest=lot;v.garageSince=simTime}
  queueExit(v)
  if(exitQueue.get(lot)!==v){v.speed=0;return false}
 }
}
v.pose=null;let start=lanePose(v,d,v.s)
if(blocked(v,start)||blocked(v,start,priorityGrid)||reverseLane.size&&blocked(v,start,reverseLane)){v.speed=0;return false}
if(v.s===0||v.s===v.meta.totalLen){
const driveway=v.meta.garages?.[sign>0?0:1],owner=drivewayUse.get(driveway)
if(owner?.v.pose&&owner.v!==v){v.speed=0;return false}
for(let i=.23;i<Math.min(1.25,remain);i+=.23)if(blocked(v,lanePose(v,d,v.s+sign*i))||blocked(v,lanePose(v,d,v.s+sign*i),priorityGrid)){v.speed=0;return false}}
if(d&&v.s===0&&!canLeaveGarage(v,d)){v.speed=0;return false}
v.garageRequest=null;v.pose=start;start.s=v.s;occupy(v,start);reserveDrive(v)
}
// Construction and an inactive city can both leave an initial pose at
// the bay while the shared clock runs. Keep its driveway reservation and
// use the live shutter on this route, including after a fleet rebuild.
if(d&&v.pose.sill===-1&&v.pose.mouth>0){
 const gate=v.meta.pts[0].portal
 if(gate?.origin&&gate.open<.98){
  v.speed=0;v.stuck=0;v.braking=true
  return true
 }
}
// Reserve a short corridor across merging lanes before moving into it.
// Queue order stays stable until the leading car clears the conflict.
if(travel>0){
if(negotiateDrive(v,d,travel)){
 v.speed=0;v.stuck=0;v.braking=true;return true
}
if(!v.scan||v.scan.m!==v.meta||v.scan.dir!==sign||Math.abs(v.scan.s-v.s)>.105){
let scan=v.scan={m:v.meta,s:v.s,dir:sign,pts:[]}
for(let offset=.20;offset<=.44;offset+=.22)scan.pts.push(lanePose(v,d,v.s+sign*Math.min(offset,remain)))}
let path=v.scan.pts
let entering=d&&v.meta.drives.at(-1)&&v.s>=v.meta.dist.at(-2)
if(!v.merge?.active&&!v.turnIn?.active&&reverseLane.size&&path.some(p=>blocked(v,p,reverseLane))){
 v.speed=0;v.stuck=0;v.braking=true;return true
}
// A driver who has already yielded may creep forward along the
// free part of the lane. Keep that decision for a short time instead
// of stopping again after a single millimetre. All actual footprints,
// walkers, garage manoeuvres and red lights remain hard stops.
if(v.yieldBypass)v.releaseUntil=simTime+.65
const creep=dt>0&&v.releaseUntil>simTime
if(creep){travel=Math.min(travel,dt*.218);v.speed=Math.min(v.speed,.218)}
let busy=!entering&&!v.merge?.active&&!creep&&!v.turnIn?.active&&path.some(p=>blocked(v,p,occupancy,true)||blocked(v,p,priorityGrid))
if(busy){
v.hold??=simTime
v.speed=0;v.braking=true;return true
}else{
v.hold=null
for(let p of path)occupy(v,p,priorityGrid)}}
let end=Math.min(travel,remain),steps=Math.ceil(end/.085)
for(let j=0;j<steps;j++){
let next=v.s+sign*end/steps,p=lanePose(v,d,next)
if(blocked(v,p)||reverseLane.size&&blocked(v,p,reverseLane)){v.speed=0;v.braking=true;break}
v.s=p.s=next;v.pose=p;occupy(v,p)}

return true}
// Additional close-up instances share the body batch and the road tangent.
// Reserve space for trim and fallback wheels if the cylinder batch fills.
const CAR_PARTS=18
const detailMatrix=new T.Matrix4(),detailPosition=new T.Vector3()
// The city car fits the narrowest through-garage. Steering, collision
// capsules, headlamp shadows and parking all use this survey envelope.
const cityCar={w:.161,h:.122,l:.366}
// The same wheel batch receives local fleet poses and intercity world poses.
const wheels=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,12),StreetLamps.lit(new T.MeshLambertMaterial()),4096)
wheels.count=0;wheels.frustumCulled=false;scene.add(wheels)
// A broad, feathered penumbra under each moving object. This survives
// the low-power path without a depth prepass or a separate shadow map.
const contact=new T.InstancedMesh(soilGeo,new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:`varying vec2 ground;void main(){ground=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 ground;
 void main(){
  float r2=dot(ground,ground);
  float a=.31*(1.-smoothstep(.028,1.,r2))+.16*(1.-smoothstep(0.,.26,r2));
  gl_FragColor=vec4(.006,.009,.014,a);
 }`
}),1024)
contact.renderOrder=1;contact.frustumCulled=false;contact.count=0;scene.add(contact)
const jointRotation=new T.Quaternion(),jointAxis=V(1,0,0)
function axle(pos,x,y,z,w,l,side,end,root){
 const radius=Math.min(.036,w*.22)
 for(let hub of [false,true]){
  detailPosition.copy(pos).addScaledVector(x,side*w*(hub?.56:.465)).addScaledVector(y,radius).addScaledVector(z,end*l*.302)
  const r=hub?radius*.57:radius
  detailMatrix.makeBasis(z,x,y).scale(vScl.set(r,w*(hub?.028:.18),r)).setPosition(detailPosition)
  if(root)detailMatrix.premultiply(root.matrix)
  wheels.setMatrixAt(wheels.count,detailMatrix);wheels.setColorAt(wheels.count++,color.set(hub?'#b9c6c8':'#202534'))
 }
}
// Bake each body once. Paint and roof use independent instance colours.
const carPaint=['#b72d21','#d1983a','#136c73','#3569ac','#f3eee1','#86233a','#253344','#63998a','#a2adb6','#bd5d32','#694672','#316485','#879e5e','#1c3963','#984d5d','#c0ad99','#265643','#647280','#ecece8','#485152','#681020','#b3ced9','#d4d5df','#182630']
// A multiple of four keeps the resting radius exact on both axes.
const trafficTyre=new T.CylinderGeometry(1,1,1,20)
const passengerBatches=new Map(),passengerPoint=V()
// Swept, tapered spokes. Radius, lateral pitch and dish are fractions of
// the rolling radius. Keep each casting indexed in the existing wheel batch.
function castSpokes(side,radius,count,branch){
 const verts=[],faces=[]
 const ring=[[-.78,0],[.78,0],[1,-.014],[1,-.06],[-1,-.06],[-1,-.014]]
 for(let i=0;i<count;i++){
  const start=verts.length/3
  for(const [r,angle,w,rise] of [[.196,0,.071,0],[.303,.049,.067,.009],[.51,.169,.049,.018],[.652,.238,.061,-.005]]){
   const a=i*2*Math.PI/count+branch*angle*5/count,c=Math.cos(a),s=Math.sin(a)
   for(const [u,depth] of ring)verts.push(radius*side*(rise+depth),radius*(s*r+c*w*u),radius*(c*r-s*w*u))
  }
  for(let j=0;j<3;j++)for(let k=0;k<6;k++){
   const a=start+j*6+k,b=start+j*6+(k+1)%6
   if(side>0)faces.push(a,b,a+6,b,b+6,a+6)
   else faces.push(a,a+6,b,b,a+6,b+6)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(faces);g.computeVertexNormals()
 return g
}
function makePassenger(name,detailed=false,inside=detailed,taxi=false){
 const model=new T.Group(),compact=name==='A',suv=name==='C',sedan=name==='B'
 const paint=taxi?'#010203':compact?'#ee6241':suv?'#2a918b':'#5488cb',cap=taxi?'#040506':'#fff1c8'
 const trim='#202c3b',ink='#101c26',rim='#cbd3d9',tire='#171e2b',steel='#718692',gold='#ffb92c'
 const W=suv?.071:.067,L=compact?.123:suv?.145:taxi?.15:.144,r=suv?.031:.026,H=suv?.084:compact?.074:.063
 const tyre=detailed?new T.CylinderGeometry(1,1,1,handheld?24:36):trafficTyre
 const roof=H+(sedan?.042:.052),rear=compact?-L+.012:suv?-L+.014:-.109,front=sedan?.088:.078
 const rb=rear+(sedan?.044:compact?.023:.016),rf=front-(compact?.031:suv?.033:.048)
 const post=compact?-.034:sedan?-.011:-.018
 function box(c,x,y,z,w,h,l,bevel=0){
  if(inside&&bevel)return shape(model,c,x,y,z,1,1,1,SurfaceKit.roundBox(w,h,l,Math.min(bevel,Math.min(w,h,l)*.48)))
  return shape(model,c,x,y,z,w,h,l)
 }
 // The cross sections and the tyre centres are shared by both levels of
 // detail. A separate crown keeps corner normals out of the flat bonnet.
 function loft(c,rows){
  const verts=[],faces=[],n=detailed?(handheld?3:5):inside?2:1,N=4*(n+1)
  for(const [y,w,back,front,d] of rows){
   for(let corner=0;corner<4;corner++)for(let j=0;j<=n;j++){
    const a=(corner-2+j/n)*Math.PI/2
    const x=corner===0||corner===3?-w+d:w-d,z=corner<2?back+d:front-d
    verts.push(x+d*Math.cos(a),y,z+d*Math.sin(a))
   }
  }
  for(let i=N;i<verts.length/3;i++){
   const j=i%N===N-1?i-N+1:i+1
   faces.push(i-N,i,j,j,j-N,i-N)
  }
  const k=verts.length/3-N,[y,,back,nose]=rows.at(-1)
  verts.push(0,y,(back+nose)/2)
  for(let i=0;i<N;i++)faces.push(k+N,k+(i+1)%N,k+i)
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setIndex(faces);geom.computeVertexNormals()
  return shape(model,c,0,0,0,1,1,1,geom)
 }
 loft(trim,[[.016,W-.008,-L+.008,L-.008,.018],[.022,W-.002,-L+.001,L-.001,.016],[.032,W,-L,L,.014]])
 loft(paint,[[.029,W-.001,-L+.001,L-.001,.015],[.035,W,-L,L,.015],
  [H-.019,W+.001,-L,L,compact?.02:.014],[H-.01,W+.0006,-L+.0007,L-.0015,.018],
  [H-.004,W-.001,-L+.002,L-.004,compact?.023:.019],[H,W-.005,-L+.006,L-.009,.021],
  [H+.0015,W-.015,-L+.013,L-.015,.025]])
 const panes=loft('#264461',[[H,W-.006,rear,front,.015],
  [H+(roof-H)*.55,W-.0109,(rear+rb)*.5,(front+rf)*.5,.015],[roof,W-.016,rb,rf,.014]])
 if(inside){panes.windscreen=true;MotorCabin.build(model,W,H,roof,front,rear,detailed)}
 loft(cap,[[roof-.003,W-.013,rb-.004,rf+.005,.013],[roof+.002,W-.014,rb-.004,rf+.005,.014],
  [roof+.006,W-.017,rb-.003,rf+.002,.015],[roof+.009,W-.024,rb+.003,rf-.005,.014]])
 function strip(c,a,b,width,depth=width){
  const axis=b.clone().sub(a),span=axis.length(),mid=a.clone().lerp(b,.5)
  const bar=box(c,mid.x,mid.y,mid.z,width,span,depth)
  bar.quaternion.setFromUnitVectors(up,axis.normalize())
 }
 for(const s of [-1,1]){
  const side=(col,h,z,w,t,l,out=0,bevel=0)=>box(col,s*(W+out),h,z,w,t,l,bevel)
  // The belt follows the window frame down to the A pillar. The door
  // cutlines stop at the sill and turn around the wheel openings.
  side(trim,H+.001,(front+rear)/2,.004,.004,front-rear-.023,-.005)
  side(trim,(H+roof)/2,post,.005,roof-H,.008,-.0104).rotation.z=s*.19
  side(trim,.032,0,.004,.007,L*1.13,.001)
  side(rim,H-.011,post+.013,.003,.0029,.015,.002,.0012)
  side(ink,H-.006-(H-.041)/2,post,.0016,H-.041,.0013,.001)
  if(!compact)side(rim,H-.011,sedan?-.061:-.075,.003,.0029,.015,.002,.0012)
  strip(paint,V(s*(W-.007),H,front-.012),V(s*(W-.016),roof,rf-.009),.0052)
  strip(paint,V(s*(W-.007),H,rear+.011),V(s*(W-.016),roof,rb+.009),sedan?.008:.007)
  if(inside){
   strip(trim,V(s*(W-.012),H+.001,front-.003),V(s*(W-.021),roof,rf-.002),.0028)
   strip(trim,V(s*(W-.012),H+.001,rear+.003),V(s*(W-.021),roof,rb+.002),.003)
   side(rim,H+.001,(rear+front)/2,.0018,.0012,front-rear-.023,-.0031)
   side(ink,roof-.003,(rb+rf)/2,.003,.003,rf-rb-.018,-.014)
   side(steel,.036,0,.001,.0016,L*1.12,.0024)
   const edge=L*.625-r-.003
   for(const t of [-1,1]){
    const a=s*(W+.001)
    strip(ink,V(a,.035,t*edge),V(a,H-.006,t*(t===1?front-.016:Math.abs(rear)-.026)),.001,.0011)
    if(!compact||t>0)side('#2d3b43',H-.011,t>0?post+.013:sedan?-.061:-.075,.0014,.0052,.018,.0017)
   }
   const wiper=box(ink,s*.021,H+.0046,front-.004,.04,.0014,.0013);wiper.rotation.y=s*.073
   if(detailed)strip(steel,V(s*(W+.0011),H-.016,-L*.51),V(s*(W+.0011),H-.017,L*.57),.00066,.00073)
  }
  const mirror=front-.026
  side(ink,H+.003,mirror,.011,.0037,.006,-.002).rotation.z=s*.31
  side(trim,H+.005,mirror,.016,.009,.011,.005,.0039)
  side(paint,H+.007,mirror+.0016,.016,.007,.009,.005,.0032)
  if(inside){
   side('#9fb7b8',H+.005,mirror-.0057,.012,.006,.00085,.005,.0003)
   side('#ffe3a2',H+.006,mirror+.006,.009,.001,.001,.006)
  }
  if(suv){
   box(rim,s*.04,roof+.012,-.026,.006,.005,.125,.002)
   for(const z of [rb+.023,rf-.025])box(trim,.04*s,roof+.006,z,.009,.011,.016,.002)
  }
  for(const e of [-1,1]){
   const z=e*L*.625,start=model.children.length
   for(const [x,rad,depth,c] of [[W-.0055,r,.017,tire],[W+.003,r*.65,.002,inside?trim:rim],
       [W+.004,r*(inside?.49:.41),.0013,inside?'#485b69':trim],[W+.005,r*.216,.002,inside?steel:rim]]){
    const wheel=shape(model,c,s*x,r,z,rad,depth,rad,c===tire||detailed?tyre:cyl)
    wheel.rotation.z=Math.PI/2
   }
   if(inside){
    const count=compact?4:suv?5:6
    for(const t of [-1,1])shape(model,t===1?rim:'#8397a5',s*(W+.0061),r,z,1,1,1,castSpokes(s,r,count,t))
    for(const [radius,weight,tint] of [[.83,.067,tire],[.65,.035,rim]]){
     const lip=shape(model,tint,s*(W+.0048),r,z,1,1,1,new T.TorusGeometry(r*radius,r*weight,4,detailed?28:16))
     lip.rotation.y=Math.PI/2
    }
    side(ink,r,z,.0014,r*.116,r*.116,.006)
    if(detailed)for(let j=0;j<5;j++){
     const a=Math.PI*.4*j+.31
     side(rim,r+Math.cos(a)*.0039,z+Math.sin(a)*.0039,.0006,.0016,.0016,.006)
    }
   }else for(let j=0;j<5;j++){
    const t=j*Math.PI*.4
    side(rim,r+Math.cos(t)*r*.35,z+Math.sin(t)*r*.35,.002,.013,.003,.005).rotation.x=t
   }
   wheelHub(model,start,s*(W-.0055),z)
   const arch=shape(model,trim,s*(W+.003),r,z,1,1,1,new T.TorusGeometry(r+.002,.003,detailed?7:4,detailed?26:14,Math.PI))
   arch.rotation.y=Math.PI/2;arch.rimRadius=r
   if(inside){
    const lip=shape(model,suv?steel:paint,s*(W+.0034),r,z,1,1,1,new T.TorusGeometry(r+.0046,.0011,4,22,Math.PI))
    lip.rotation.y=Math.PI/2;lip.rimRadius=r
   }
  }
  // Wrap the lenses into the nose. The hatch has a circular projector,
  // the saloon a wedge, the utility body a stacked running light.
  const h=H-.016
  box(ink,s*.041,h,L-.0016,.036,.016,.008,.0038)
  box('#ffb257',s*.058,h-.003,L-.003,.005,.003,.009,.001)
  if(compact&&inside){
   for(const [i,x] of [[0,.035],[1,.0485]]){
    const size=i?.0048:.0064
    shape(model,'#597481',s*x,h,L+.0025,size,.0015,size,tyre).rotation.x=Math.PI/2
    shape(model,'#fff4d7',s*x,h,L+.00334,size*.52,.0009,size*.52,tyre).rotation.x=Math.PI/2
    shape(model,'#fff7df',s*x,h,L+.0032,1,1,1,new T.TorusGeometry(size*.91,.00068,4,18))
   }
  }else{
   box('#fff8dc',s*.041,h+.003,L+.003,.03,inside?.0023:.005,.0018).rotation.z=sedan?s*.074:0
   box('#fff8dc',s*.054,h,L+.003,.0028,.008,.0017)
   if(inside)for(let j=0;j<3;j++)box('#b7cbd3',s*(.03+.0075*j),h-.002,L+.0028,.0056,.003,.0012)
   if(suv)box('#fff3cc',s*.047,h-.0054,L+.003,.017,.0013,.0017)
  }
  box(ink,s*.048,.028,L-.0008,.021,.009,.004,.0019)
  box(rim,s*.047,.029,L+.0018,.014,.002,.0018)
  box('#481d23',s*.041,h,-L+.001,.036,.016,.008,.0034)
  box('#f3402b',s*.0405,h+.003,-L-.003,.032,.004,.002)
  box('#f3402b',s*.054,h,-L-.003,.006,.012,.002)
  if(inside){
   box('#eea553',s*.047,h-.002,-L-.003,.008,.003,.002)
   box('#e0e7e7',s*.035,h-.002,-L-.003,.011,.003,.002)
   box('#ce392d',s*.046,.027,-L,.019,.003,.003)
   shape(model,steel,s*.046,.019,-L+.003,.0043,.012,.0043,cyl).rotation.x=Math.PI/2
   shape(model,ink,s*.046,.019,-L-.0032,.0032,.001,.0032,cyl).rotation.x=Math.PI/2
  }
  if(taxi){
   side(sedan?gold:ink,H-.021,0,.002,.012,.12,.001)
   for(let n=0;n<10;n++)side(sedan?ink:gold,H-.021+(n%2?.003:-.003),n*.012-.054,.001,.006,.012,.0024)
  }
 }
 box(ink,0,H-.017,L,.046,suv?.024:.014,.005,.002)
 if(suv)for(let j=-2;j<=2;j++)box(steel,j*.008,H-.017,L+.003,.002,.018,.002)
 else for(let j=-1;j<=1;j++)box(steel,0,H-.017+j*.004,L+.003,.045,.001,.002)
 box(rim,0,H-.016,L+.004,.007,.006,.0014)
 box(trim,0,.028,L,.078,.013,.004,.0018)
 box(rim,0,.022,L+.0006,.086,.003,.004)
 box(trim,0,.037,-L,.049,.014,.005,.002)
 box(rim,0,.022,-L+.001,.088,.003,.005)
 for(const s of [-1,1]){
  const y=s>0?.031:.037
  box('#efeee2',0,y,s*(L+.003),.031,.009,.002)
  if(inside){
   box('#25486c',.013*s,y,s*(L+.0041),.0035,.008,.00045)
   for(let i=-3;i<3;i++)box('#454b50',s*(i*.0037+.0007),y,s*(L+.0041),.0018,.004,.00045)
  }
 }
 if(!sedan){
  box(paint,0,roof+.001,rb-.005,.096,.006,.014,.0026)
  box('#d22c31',0,roof-.002,rb-.011,.045,.003,.002)
 }else box(paint,0,H-.001,-L+.012,.108,.006,.011,.0023)
 if(taxi){
  box(ink,0,roof+.011,-.012,.075,.006,.034,.002)
  box(gold,0,roof+.021,-.012,.066,.017,.027,.0034)
  for(let k=-2;k<=2;k++)box(ink,k*.011,roof+.021,.002,.006,.009,.002)
 }
 return bakeVehicle(model,paint,cap,H,L,passengerFit(name,L))
}
function makeTransport(name,inside=false){
 const model=new T.Group(),kind=name.slice(0,-1),i=Number(name.at(-1))
 const primary='#010203',secondary='#040506'
 const ink='#192b40',glass='#24445d',steel='#96a9b5',white='#fff4dd',cream='#fff0bb',red='#d43636',gold='#ffb92c'
 function box(c,x,y,z,w,h,l){return shape(model,c,x,y,z,w,h,l)}
  // Chamfered cross-sections, increasing height.
 function loft(c,rows){
 const verts=[],faces=[]
 for(const [y,w,back,front,d] of rows){
 const ring=[[-w+d,back],[w-d,back],[w,back+d],[w,front-d],[w-d,front],[-w+d,front],[-w,front-d],[-w,back+d]]
 for(const [x,z] of ring)verts.push(x,y,z)
 }
 for(let i=8;i<verts.length/3;i++){
 const j=i%8===7?i-7:i+1
 faces.push(i-8,i,j,j,j-8,i-8)
 }
 const k=verts.length/3-8
 for(let i=1;i<7;i++)faces.push(k,k+i+1,k+i)
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setIndex(faces);geom.computeVertexNormals()
 const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.55,side:T.DoubleSide}))
 mesh.castShadow=true;mesh.receiveShadow=false;model.add(mesh)
 }

 function shell(c,x,y,z,w,h,l,r=.012){
 const root=loft(c,[[y-h/2,w/2,z-l/2,z+l/2,r],[y+h/2-.006,w/2,z-l/2,z+l/2,r],[y+h/2,w/2-.005,z-l/2+.005,z+l/2-.005,r]])
 model.children.at(-1).position.x=x
 }
 function wheels(w,r,axles){
 for(const s of [-1,1])for(const z of axles){
 const start=model.children.length
 for(const [x,rad,len,c] of [[w-.006,r,.024,'#141c2b'],[w+.007,r*.64,.003,steel],[w+.009,r*.41,.004,ink],[w+.012,r*.22,.004,white]])
 shape(model,c,x*s,r,z,rad,len,rad,cyl).rotation.z=Math.PI/2
 for(let j=0;j<5;j++){
 const t=j*Math.PI*.4
 box(steel,s*(w+.012),r+Math.cos(t)*r*.33,z+Math.sin(t)*r*.33,.002,.013,.003).rotation.x=t
 }
 wheelHub(model,start,s*(w-.006),z)
 }}
 function face(w,l,y,m,round=false){
 box(ink,0,y-.018,l,.93*w,.025,.005)
 for(let j=-1;j<2;j++)box(steel,0,y-.018+j*.006,l+.003,.75*w,.002,.002)
 box(steel,0,.026,l,.15,.008,.01);box(white,0,.031,l+.006,.032,.009,.002)
 for(const s of [-1,1]){
 if(round)shape(model,cream,s*w*.68,y-.013,l,.013,.005,.013,cyl).rotation.x=Math.PI/2
 else{box(ink,s*w*.71,y-.014,l,.031,.018,.006);box(cream,s*w*.71,y-.011,l+.004,.026,.008,.003)}
 box(gold,s*w*.81,y-.024,l+.004,.009,.005,.003)
 box(ink,s*(w+.006),m,l-.045,.015,.022,.012)
 box(steel,s*(w+.006),m,l-.052,.012,.017,.002)
 }}
 function lightbar(y,z){
 box(ink,0,y,z,.119,.006,.026)
 for(const s of [-1,1])box(s<0?'#197eff':'#ff343c',s*.037,y+.009,z,.043,.013,.022)
 box(white,0,y+.009,z,.029,.012,.021)
 }
 if(kind==='taxi')return makePassenger('ABC'[i],inside&&!StreetLens.lite,inside,true)
 if(kind==='bus'){
 const l=[.225,.249,.192][i],w=.094,c=primary,top=[.191,.206,.177][i]
 shell(ink,0,.041,0,.18,.036,l*2)
 shell(c,0,.072,0,w*2,.073,l*2,.018)
 shell(glass,0,(top+.095)/2,0,.185,top-.095,l*2-.005,.017)
 shell(secondary,0,top+.005,0,.188,.021,l*2,.019)
 for(const s of [-1,1]){
 box(white,s*w,.089,0,.004,.009,2*l-.032)
 const count=[6,7,5][i]
 for(let j=1;j<count;j++)box(ink,s*.092,(top+.095)/2,-l+2*l*j/count,.006,top-.094,.008)
 for(const z of [l-.061,-.044]){
 box(ink,s*.095,.108,z,.005,.143,.055)
 for(const t of [-1,1])box('#36546a',s*.098,.117,z+t*.013,.002,.103,.02)
 }
 }
 box(ink,0,top-.018,l,.144,.029,.006)
 for(let j=0;j<8;j++)box('#ffbc4c',-.047+j*.012,top-.018,l+.004,.007,j%3?.006:.012,.002)
 shell(i===2?c:steel,0,top+.024,-.051,.122,.028,.143)
 for(let j=0;j<6;j++)box(ink,0,top+.038,-.091+j*.013,.085,.002,.005)
 if(i===1)for(const s of [-1,1])box(c,s*.083,top+.021,0,.009,.019,.39)
 for(const s of [-1,1]){
  box(ink,s*.069,.053,-l,.032,.039,.006)
  box(red,s*.069,.059,-l-.004,.026,.014,.003)
  box(cream,s*.069,.046,-l-.004,.026,.005,.003)
  for(let n=0;n<4;n++)box(steel,s*.095,.069,-l*.78,.003,.003+n*.002,.041)
 }
 box(ink,0,.129,l,.006,.064,.007)
 box(white,0,.044,-l-.004,.043,.012,.003)
 face(w,l,.075,top-.037);wheels(w,.034,[-l*.63,l*.58])
 }else{
 const service=kind==='service',w=.089,l=service&&i===0?.163:.189,c=primary
 if(service&&i===0){
 shell(ink,0,.033,0,.164,.036,.321)
 shell(c,0,.068,0,.167,.063,.323)
 loft(glass,[[.096,.078,-.128,.104,.018],[.151,.062,-.102,.058,.015]])
 shell(white,0,.153,-.022,.134,.015,.172)
 for(const s of [-1,1]){
 box(secondary,s*.084,.069,0,.004,.027,.259)
 box(ink,s*.071,.124,-.023,.008,.055,.009)
 box('#f3c665',s*.087,.072,.028,.003,.022,.022).rotation.x=.785}
 lightbar(.164,0);face(.081,l,.082,.112);wheels(.081,.033,[-.105,.101])
 }else{
 const van=service&&i===1
 shell(ink,0,.038,0,.17,.036,l*2)
 shell(c,0,.084,.116,.179,.088,.148)
 loft(glass,[[.122,.087,.049,.186,.012],[.183,.079,.053,.164,.012]])
 shell(c,0,.186,.107,.173,.018,.124)
 for(const s of [-1,1]){
 box(c,s*.083,.15,.068,.011,.061,.012)
 box(steel,s*.09,.109,.081,.004,.005,.023)
 box(ink,s*.081,.042,.016,.027,.013,.053)
 }
 if(!service&&i===1){
 shell('#6a7382',0,.073,-.077,.183,.034,.223)
 for(const s of [-1,1])for(let n=0;n<3;n++)box('#d09252',s*.084,.098+n*.022,-.076,.012,.019,.215)
 for(const z of [-.172,-.074,.022])for(const s of [-1,1])box(ink,s*.092,.119,z,.005,.067,.009)
 for(let n=0;n<3;n++)box(['#994932','#d7a455','#a96538'][n],0,.128,-.15+n*.073,.145,.088,.066)
 }else if(!service&&i===2){
 shape(model,secondary,0,.14,-.074,.084,.219,.084,cyl).rotation.x=Math.PI/2
 for(const z of [-.149,-.004])shape(model,c,0,.14,z,.086,.022,.086,cyl).rotation.x=Math.PI/2
 shape(model,ink,0,.226,-.072,.026,.013,.026,cyl)
 }else{
 shell(service?c:secondary,0,.144,-.076,.185,.179,.227)
 for(const s of [-1,1]){
 if(van){
 box(secondary,s*.093,.117,-.075,.003,.018,.211)
 box(red,s*.094,.176,-.081,.003,.052,.016);box(red,s*.094,.176,-.081,.003,.016,.052)
 }else if(service){
 for(let n=0;n<2;n++)box(steel,s*.093,.134,-.13+n*.105,.004,.11,.09)
 for(let n=0;n<7;n++)box('#536173',s*.096,.092+n*.014,-.078,.002,.003,.194)
 box(secondary,s*.096,.207,-.075,.003,.014,.205)
 }else{
 box(c,s*.094,.105,-.077,.004,.023,.208)
 for(let j=0;j<3;j++)box(c,s*.094,.165,-.112+j*.033,.005,.04,.019).rotation.x=.4
 }
 }
 if(service&&!van){
 for(const s of [-1,1])box(steel,s*.033,.25,-.056,.009,.012,.282)
 for(let n=0;n<11;n++)box(white,0,.25,-.187+n*.025,.067,.007,.006)
 }
 }
 for(const s of [-1,1]){
  box(ink,s*.071,.051,-l,.032,.024,.009)
  box(red,s*.071,.053,-l-.006,.026,.014,.003)
  box(cream,s*.093,.079,-.149,.004,.007,.022)
  if(i===0&&!service){
   box(steel,s*.043,.146,-l-.001,.003,.124,.004)
   box(ink,s*.011,.141,-l-.001,.004,.025,.004)
  }
 }
 box(white,0,.047,-l-.005,.04,.011,.003)
 if(service)lightbar(.201,.112)
 face(w,l,.093,.149);wheels(w,.038,[-.121,.117])
 }
 }

 const L=kind==='bus'?[.225,.249,.192][i]:kind==='service'&&!i?.163:.189
 const H=kind==='bus'?.075:.093
 return bakeVehicle(model,primary,secondary,H,L)
}
function wheelHub(model,first,x,z){
 const hub={x,z,r:model.children[first].position.y}
 for(let i=first;i<model.children.length;i++)model.children[i].hub=hub
}
// Fit the six passenger bodies once, at bake time. The envelope includes
// fenders and hubs, but mirrors and the taxi sign stand proud. Each wheel
// uses the same metre scale on both of its radial axes before GPU rotation.
function passengerFit(name,L){
 const suv=name==='C',hatch=name==='A',W=suv?.071:.067
 const roof=suv?.1505:hatch?.135:.114
 const z=cityCar.l/(2*L+.0087)
 return {z,x:cityCar.w/(2*(W+.006)*z),y:StreetUnits.local(suv?1.64:hatch?1.50:1.43)/(roof*z),
  tyre:StreetUnits.local(suv?.346:hatch?.303:.317)/((suv?.031:.026)*z)}
}
function bakeVehicle(model,paint,accent,H,L,fit=null){
 const groups=model.children.some(m=>m.windscreen)?[[],[],[],[],[]]:[[],[],[]]
 model.traverse(o=>{
  if(!o.isMesh)return
  const hex='#'+o.material.color.getHexString()
  o.updateMatrix()
  groups[o.windscreen?3:o.rider?4:hex===paint?1:hex===accent?2:0].push(o)
 })
 const meshes=groups.map((parts,k)=>{
  const xyz=[],rgb=[],hubs=[],finish=[],faces=[],v=V()
  for(const part of parts){
   const {index,attributes:{position}}=part.geometry
   const c=part.material.color,id=c.getHex()
   const kind=k===4?MotorCabin.tint('#'+c.getHexString()):k===1||k===2?1:id===0x264461||id===0x24445d?2:Math.min(c.r,c.g,c.b)>.294?1.62:.14
   // Reuse vertices within each wheel and body panel, keeping hard
   // edges at panel boundaries and smoothing each rounded section.
   const offset=xyz.length/3
   for(let i=0;i<(index||position).count;i++)faces.push(offset+(index?index.getX(i):i))
   for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i).applyMatrix4(part.matrix)
    const hub=part.hub
    if(fit){
     v.x*=fit.x
     if(hub||part.rimRadius){
      const center=hub?.z??part.position.z
      v.y*=fit.tyre;v.z=center+(v.z-center)*fit.tyre
     }else v.y*=fit.y
    }
    xyz.push(v.x,v.y,v.z)
    hubs.push(hub?hub.x*(fit?.x??1):0,hub?.z||0,hub?hub.r*(fit?.tyre??1):0)
    finish.push(kind)
    if(!k||k>2)rgb.push(c.r,c.g,c.b)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setIndex(faces)
  geo.setAttribute('wheelHub',new T.Float32BufferAttribute(hubs,3))
  geo.setAttribute('varnish',new T.Float32BufferAttribute(finish,1))
  if(!k||k>2)geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial({vertexColors:!k||k>2}),256)
  mesh.count=0;mesh.frustumCulled=false;scene.add(mesh)
  return mesh
 })
 const turn=MotorAccess.steering(meshes)
 MotorCabin.setup(meshes)
 return {meshes,H:fit?H*fit.y:H,L,fit,turn,partCount:groups.reduce((n,g)=>n+g.length,0)}
}
function passengerLook(v){
 if(v.finish)return v.finish
 let seed=2166136261
 for(const c of String(v.key||v.identity))seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0
 const type=v.design||(!v.kind&&v.w>.15?'truck':(v.kind==='car'||!v.kind&&v.w===.14)&&seed%6===0?'taxi':v.kind)
 if(['taxi','truck','service','bus'].includes(type)){
  const i=v.variant??(type==='service'?(v.station===7?1:v.station===14?2:0):type==='truck'&&v.cargo!=null?(v.cargo===0?2:v.cargo===1?1:0):(seed>>>6)%3)
  const pick=list=>list[(seed>>>11)%list.length]
  const paint=type==='service'?pick([['#254b82','#222f4b','#227174'],['#fcf5e5','#f1f5fa','#ffe399'],['#da402b','#a52229','#ee5629']][i]):
   type==='taxi'?pick([['#ffc52d','#ff9a20','#ecbf54'],['#fff9e6','#cedee5','#f8eaca'],['#144957','#253455','#4d2e53']][i]):
   type==='bus'?pick(['#14988f','#3478bf','#db6037','#813f87','#579244','#df9226','#b83747']):carPaint[(seed>>>4)%carPaint.length]
  const roof=type==='service'?['#faf6e9','#da3032','#ffe8a6'][i]:type==='taxi'?['#21304a','#ffbb1d','#eee0b7'][i]:['#fff7dd','#d1dce5','#f7eee2','#d9e8d6'][(seed>>>20)%4]
  return v.finish={name:type+i,paint:v.schoolBus?'#ffb52c':paint,roof:v.schoolBus?'#fff4c8':roof}
 }
 const name=v.kind!=='car'&&v.w>.15?'C':'ABC'[seed%3]
 const paint=carPaint[v.ownerPaint==null?(seed>>>5)%carPaint.length:v.ownerPaint+6*((seed>>>5)%4)]
 const roof=(seed>>>13)%4
 return v.finish={name,paint,roof:roof===0?'#f7e9cd':roof===1||name==='C'&&roof===2?'#253443':paint}
}
const passengerLights=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),2048)
passengerLights.count=0;passengerLights.frustumCulled=false;scene.add(passengerLights)
function passenger(v,pos,x,y,z,root,night,brake,follow){
 // Keep the same detailed vehicle in view until the shutter closes.
 const shelter=v.pose?.garage&&v.pose.mouth>-.28
 if(!shelter&&(zoom<350||root&&root!==current()?.root)||!root&&pos.distanceToSquared(target)>2500)return false
 const look=passengerLook(v)
 const eye=StreetPlay.localEye()
 const near=eye&&(root?passengerPoint.copy(pos).applyMatrix4(root.matrix):pos).distanceToSquared(eye.position)<(handheld?4.86:13.69)
 const inside=!!near&&(look.name.length===1||look.name.startsWith('taxi'))
 const detailed=inside&&look.name.length===1&&!StreetLens.lite
 const key=look.name+(inside?(detailed?'-street':'-interior'):'')
 if(!passengerBatches.has(key))passengerBatches.set(key,look.name.length===1?makePassenger(look.name,detailed,inside):makeTransport(look.name,inside))
 const {meshes,H,L,turn,fit}=passengerBatches.get(key)
 if(meshes[0].count>=256)return false
 detailMatrix.makeBasis(x,y,z).setPosition(pos)
 const small=v.kind==='car'||look.name.startsWith('taxi')
 const zScale=small&&fit?fit.z*v.l/cityCar.l:look.name.length>1?Math.min(1,v.l/(2*L)):v.l/.29
 if(small&&fit)detailMatrix.scale(vScl.set(fit.z*v.w/cityCar.w,fit.z,zScale))
 else if(look.name.length>1)detailMatrix.scale(vScl.set(1,1,zScale))
 else if(v.w>.15)detailMatrix.scale(vScl.set(v.w/.142,1.14,zScale))
 const gate=v.pose?.back?v.pose:null
 // Accumulate path travel, including the reversing leg. A new
 // itinerary can reset v.s while the tyres remain at rest.
 if(v.rollRoute===v.meta&&v.rollS!=null&&Math.abs(v.s-v.rollS)<.55)
  v.roll=((v.roll||0)+(v.s-v.rollS)*(v.pose?.backing||v.reversing?-1:v.dir||1)/zScale)%4096
 v.rollRoute=v.meta;v.rollS=v.s
 turn.setXY(meshes[0].count,v.pose?.steer||0,v.roll||0)
 if(!meshes[0].count)turn.needsUpdate=true
 if(root)detailMatrix.premultiply(root.matrix)
 for(let j=0;j<3;j++){
  const m=meshes[j]
  m.setMatrixAt(m.count,detailMatrix)
  if(j)m.setColorAt(m.count,color.set(j===2?look.roof:follow?'#ffee48':look.paint))
  m.count++
 }
 if(inside)MotorCabin.place(meshes,v,detailMatrix)
 if(v.siren&&!(gate?.mouth>.013)&&passengerLights.count<2048){
  mt.makeScale(.066,.034,.04).setPosition(Math.sin(simTime*15)>0?.05:-.05,.222,.112).premultiply(detailMatrix)
  passengerLights.setMatrixAt(passengerLights.count,mt)
  passengerLights.setColorAt(passengerLights.count++,color.set('#ff3214'))
 }
 if(!(gate?.mouth>0)&&contact.count<contact.instanceMatrix.count){
  mt.copy(detailMatrix).scale(vScl.set(.096,1,L*1.16))
  contact.setMatrixAt(contact.count++,mt)
 }
 // Inset white reversing lamps are separate from the brake lenses.
 // Read the actual manoeuvre rather than inferring a gear from speed.
 if(v.pose&&(v.pose.backing||v.reversing)&&(!gate||gate.mouth-gate.sill*zScale*L<.012)){
  for(const side of [-1,1]){
   if(passengerLights.count>=passengerLights.instanceMatrix.count)break
   mt.makeScale(.012,.009,.006).setPosition(side*(small?.021:.039),H-.016,-L-.005).premultiply(detailMatrix)
   passengerLights.setMatrixAt(passengerLights.count,mt)
   passengerLights.setColorAt(passengerLights.count++,color.set('#f4fcff'))
  }
 }
 for(const end of [-1,1]){
  if(!night&&!(end<0&&brake)||gate&&gate.mouth+gate.sill*zScale*end*L>.012)continue
  for(const s of [-1,1]){
   if(passengerLights.count>=2048)break
   mt.makeScale(.026,.01,.006).setPosition(s*(small?.043:.063),H-.016,end*(L+.005)).premultiply(detailMatrix)
   passengerLights.setMatrixAt(passengerLights.count,mt)
   passengerLights.setColorAt(passengerLights.count++,color.set(end>0?'#fff5ce':brake?'#ff3427':'#bd2521'))
  }
 }
 return true
}
function carTrim(mesh,index,v,pos,rightAxis,normal,forward,root=null){
 const {w,h,l}=v
 if(contact.count<contact.instanceMatrix.count){
  detailPosition.copy(pos).addScaledVector(normal,.001)
  detailMatrix.makeBasis(rightAxis,normal,forward).scale(vScl.set(w*.7,1,l*.61)).setPosition(detailPosition)
  if(root)detailMatrix.premultiply(root.matrix)
  contact.setMatrixAt(contact.count++,detailMatrix)
 }
 function panel(x,y,z,width,height,length,tint){
  detailPosition.copy(pos).addScaledVector(rightAxis,x).addScaledVector(normal,y).addScaledVector(forward,z)
  detailMatrix.makeBasis(rightAxis,normal,forward).scale(vScl.set(width,height,length)).setPosition(detailPosition)
  mesh.setMatrixAt(index,detailMatrix);mesh.setColorAt(index++,color.set(tint))
 }
 const bus=v.kind==='bus',truck=v.kind==='truck',roof=h+(truck?.094:.063)
 panel(0,roof,-l*.08,w*.87,.018,l*(bus?.8:truck?.7:.42),bus?'#fff0cf':v.col)
 panel(0,h+.026,-l*.10,w*.86,.061,.014,'#253548')
 for(let side of [-1,1]){
  for(let end of [-1,1]){
   if(wheels.count+2<=wheels.instanceMatrix.count)axle(pos,rightAxis,normal,forward,w,l,side,end,root)
   else panel(side*w*.46,.029,end*l*.306,.029,.058,.056,'#202637')
  }
  panel(side*w*.31,h*.68,l*.496,w*.25,.029,.013,'#fff2c5')
  panel(side*w*.33,h*.69,-l*.496,w*.21,.031,.014,'#dc4234')
 }
 panel(0,h*.39,l*.496,w*.52,.023,.013,'#253145')
 panel(0,.033,-l*.496,w*.96,.018,.019,'#334255')
 panel(0,.054,-l*.503,w*.35,.015,.013,'#fff1c5')
 panel(0,.034,l*.498,w*.92,.014,.012,'#758294')
 if(!bus&&!truck)panel(0,h+.012,l*.203,w*.81,.022,.026,'#364c60')
 if(v.kind==='service')panel(0,roof+.018,0,w*.56,.022,.028,'#ff9638')
 return index
}
function worldLimit(v){
 const {meta,s}=v
 const open=Math.min(s-meta.ruralStart,meta.ruralEnd-s)
 const limit=blend(.81,v.baseSpeed,smooth(.25,3.8,open))
 return Math.min(limit,blend(.41,v.baseSpeed,smooth(.45,2,Math.min(s,meta.totalLen-s))))
}
// The simulation covers every resident and driver. The renderer only
// needs this frame's contiguous prefix, including moving shadows.
function streetBatch(mesh,count=mesh.count){
 mesh.count=count
 mesh.visible=count>0
 if(!count)return
 for(const a of [mesh.instanceMatrix,mesh.instanceColor])if(a){
  a.clearUpdateRanges()
  a.addUpdateRange(0,count*a.itemSize)
  a.needsUpdate=true
 }
}
function animateWorldTraffic(simDt,nightLights,camera){
syncWorldTraffic();resetTraffic()
const inside=camera&&Sight.view(null,camera)
let buckets=new Map(),bCount=0,lCount=0
for(let v of worldVehicles){
let key=v.lk+':'+v.dir
if(!buckets.has(key))buckets.set(key,[])
buckets.get(key).push(v)}
for(let list of buckets.values()){
list.sort((a,b)=>(b.s-a.s)*a.dir||a.wait-b.wait)
let ahead=null
for(let v of list){
let {meta,dir}=v
if(v.wait>0){v.wait-=simDt;continue}
let gap=ahead?(ahead.s-v.s)*dir:Infinity
const room=Math.min(pedestrianRoom(v,true),drivewayRoom(v),signalRoom(v,meta.stops||[],dir))
const limit=Math.min(worldLimit(v),StreetMotion.worldSpeed(v))
let desired=Math.min(limit,Math.max(0,(gap-.52)*1.8),Math.sqrt(2.4*room)),braking=desired<v.speed
v.speed+=(desired-v.speed)*Math.min(1,simDt*3)
let prevS=v.s
v.yieldBypass=(v.stuck||0)>1.6
v.speed=Math.min(limit,v.speed)
if(room<.001)v.speed=0
const waiting=room<.03||gap<.56&&!(v.reverseLeft&&v.cooperateUntil>simTime)
if(waiting){v.reverseLeft=0;v.stuck=0}
let ok=advanceLane(v,null,StreetMotion.travel(v,null,Math.min(room,v.speed*simDt,Math.max(0,gap-.52)),simDt),waiting?0:simDt)
let moved=ok&&Math.abs(v.s-prevS)>1e-4
if(!moved&&!waiting&&simDt>0){
v.stuck=(v.stuck||0)+simDt
if(!v.pose&&v.stuck>3.5){v.pose=null;v.hold=null;v.yieldBypass=false;v.s=dir>0?0:meta.totalLen;v.wait=2.0;v.speed=0;v.stuck=0;continue}
}else if(moved){v.stuck=0;v.hold=null;v.yieldBypass=false}
if(!ok)continue
if((v.s>=meta.totalLen-1e-7&&dir>0||v.s<=1e-7&&dir<0)&&!MotorAccess.park(v)){
v.s=dir>0?meta.totalLen:0;v.pose=null;v.dir=-dir;v.wait=1.8;v.speed=0;continue}
ahead=v
if(!meta.ids.some(id=>cache.get(id)?.root.visible))continue
if(inside&&!inside(v.pose.x,v.pose.y,v.pose.z,1.62))continue
vPos.copy(v.pose);vUp.copy(vPos).normalize();vFwd.copy(v.pose.f);vLeft.copy(v.pose.r)
if(passenger(v,vPos,vLeft,vUp,vFwd,null,nightLights,v.braking||braking,false))continue
mt.makeBasis(vLeft,vUp,vFwd)
vScl.set(v.w,v.h-.022,v.l);mt.scale(vScl)
mt.setPosition(detailPosition.copy(vPos).addScaledVector(vUp,v.h*.5+.011))
if(bCount+2<=worldCarBody.instanceMatrix.count){
worldCarBody.setMatrixAt(bCount,mt);worldCarBody.setColorAt(bCount++,color.set(v.col))
mt.makeBasis(vLeft,vUp,vFwd);vScl.set(v.w*.82,.06,v.l*(v.kind==='bus'?.82:.56));mt.scale(vScl)
let topY=v.h+.028
mt.setPosition(vPos.x+vUp.x*topY-vFwd.x*v.l*.08,vPos.y+vUp.y*topY-vFwd.y*v.l*.08,vPos.z+vUp.z*topY-vFwd.z*v.l*.08)
worldCarBody.setMatrixAt(bCount,mt);worldCarBody.setColorAt(bCount++,color.set(v.topCol))
if(zoom>520&&vPos.distanceToSquared(target)<2500)bCount=carTrim(worldCarBody,bCount,v,vPos,vLeft,vUp,vFwd)}
if(nightLights&&lCount+2<=worldCarLight.instanceMatrix.count){
mt.makeBasis(vLeft,vUp,vFwd);vScl.set(v.w*.76,.032,.04);mt.scale(vScl)
mt.setPosition(vPos.x+vUp.x*.055+vFwd.x*v.l*.51,vPos.y+vUp.y*.055+vFwd.y*v.l*.51,vPos.z+vUp.z*.055+vFwd.z*v.l*.51)
worldCarLight.setMatrixAt(lCount,mt);worldCarLight.setColorAt(lCount++,color.set('#fff3c4'))}
if((braking||(nightLights&&v.speed<.25))&&lCount+1<=worldCarLight.instanceMatrix.count){
mt.makeBasis(vLeft,vUp,vFwd);vScl.set(v.w*.76,.032,.036);mt.scale(vScl)
mt.setPosition(vPos.x+vUp.x*.06-vFwd.x*v.l*.51,vPos.y+vUp.y*.06-vFwd.y*v.l*.51,vPos.z+vUp.z*.06-vFwd.z*v.l*.51)
worldCarLight.setMatrixAt(lCount,mt);worldCarLight.setColorAt(lCount++,color.set('#ff3d47'))}}
}
streetBatch(worldCarBody,bCount);streetBatch(worldCarLight,lCount)}
// Render one local incident per loaded town. Keep the day simulation independent of camera LOD.
const flameMaterial=new T.MeshBasicMaterial({toneMapped:false})
const mistMaterial=new T.MeshLambertMaterial({flatShading:true})
function incidentParticles(parent,count,material,geo=sphere){
 const m=new T.InstancedMesh(geo,material,count)
 m.frustumCulled=false;parent.add(m)
 return m
}
function incidentView(d,t){
 const f=t.fire
 if(d.incident&&(!f||d.incident.day!==f.day||d.incident.lot!==f.lot)){
  dispose(d.incident.root);d.incident=null
 }
 if(!f||!d.ps[f.lot])return
 const lot=d.ps[f.lot],base=lot._spot||lot.v
 const truck=d.fleet.vehicles.find(v=>v.depot===f.station&&v.bay===f.bay&&v.mission===f.day)
 const attack=truck?.attack??-1
 if(!d.incident){
  const root=group(d.root),fire=group(root),smoke=group(root),crew=group(root)
  const focus=surface(base,.056+Math.max(.22,(lot.h||.42)*.79))
  fire.position.copy(focus);smoke.position.copy(focus)
  const flames=incidentParticles(fire,64,flameMaterial)
  const puffs=incidentParticles(smoke,20,mistMaterial)
  smoke.position.y+=.152
  d.incident={root,fire,smoke,crew,focus,flames,puffs,day:f.day,lot:f.lot}
 }
 const fx=d.incident
 if(!fx.announced&&d===current()){
  fx.announced=true;note('🔥 '+E.types[f.kind][0]+' · участок № '+(f.lot+1)+' · вызов депо № '+(f.station+1))
 }
 const power=1-smooth(1.4,8.9,attack)
 const matrix=new T.Matrix4(),tint=new T.Color(),q=new T.Quaternion(),scale=V(),point=V()
 const set=(m,j,x,y,z,r,h,c)=>{
  matrix.makeScale(r,h,r).setPosition(x,y,z)
  m.setMatrixAt(j,matrix);m.setColorAt(j,tint.set(c))
 }
 fx.fire.scale.setScalar(power)
 for(let j=0;j<16;j++){
  const a=j*2.4,r=.04+.146*(j%5)/4,x=r*Math.sin(a),z=r*Math.cos(a)
  const flicker=Math.sin(simTime*8+a)+.5*Math.cos(simTime*15+j)
  const h=.189+.061*flicker+.083*(1-r/.2)
  set(fx.flames,j,x,h*.61,z,.097,h,j%3?'#ff641c':'#ff3d0c')
  set(fx.flames,16+j,x*1.29,.056,z*1.29,.071,h*.67,j%3?'#ffb91e':'#fff274')
  const u=(simTime*(1.07+.12*(j%4))+.618*j)%1
  set(fx.flames,32+j,x+.066*Math.sin(5*u+a),h+.33*u,z,.057*(1-u),.128*(1-u),j%2?'#ff7f13':'#ffce22')
  set(fx.flames,48+j,x+.22*u,.23+u*.672,z+.093*Math.cos(3*u+j),.013*(1-u),.031*(1-u),'#ffd440')
 }
 for(let j=0;j<20;j++){
  const u=(simTime*.345+j*.618)%1,a=j*2.4
  const r=(.095+u*.225)*Math.sin(Math.PI*u)**.46*(.22+.78*power)
  const x=.6*u*u+(.094+.16*u)*Math.sin(a+u*3)
  set(fx.puffs,j,x,.214+u*1.27,.144*Math.cos(a+u),r,r*.93,u>.66?'#b8b5ae':u>.35?'#888486':'#585560')
 }
 for(const m of [fx.flames,fx.puffs])m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
 fx.crew.visible=attack>=0&&!!truck.visitPose&&zoom>320
 if(!fx.crew.visible)return
 if(!fx.team){
  const a=truck.visitPose.local,stop=truck.meta.pts[0]
  const toward=base.clone().sub(a);toward.y=0;toward.normalize()
  // Step out of the cab parallel to the kerb. A crew marching straight
  // at an oblique address can walk into the walls of the car lift.
  const inward=stop.emergency?.axis.clone().negate()||toward
  const side=V(inward.z,0,-inward.x),offset=toward.dot(side)
  fx.team=[-1,1].map((s,i)=>{
   const flank=Math.abs(offset)>.29?Math.sign(offset):s
   const tap=a.clone().addScaledVector(inward,s*.094).addScaledVector(side,flank*truck.w*.49)
   const pos=tap.clone().addScaledVector(side,flank*.091)
   const target=a.clone().addScaledVector(side,flank*(i?.308:.508)).addScaledVector(inward,i?.116:.061)
   const face=base.clone().sub(target);face.y=0;face.normalize()
   const g=brigadeMember(fx.crew,0,0,0,Math.atan2(face.x,face.z),i?'#efb932':'#fcf6de',true)
   batch(g)
   const hose=shape(fx.crew,'#c1984d',0,0,0,.014,1,.014,cyl)
   const stream=incidentParticles(fx.crew,13,flameMaterial,cyl)
   const spray=incidentParticles(fx.crew,14,flameMaterial)
   return {g,pos,target,tap,face,hose,stream,spray}
  })
 }
 function line(mesh,a,b,r){
  mesh.position.copy(a).lerp(b,.5)
  mesh.scale.set(r,a.distanceTo(b)+.004,r)
  mesh.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
 }
 fx.team.forEach(({g,pos,target,tap,face,hose,stream,spray},i)=>{
  g.position.copy(pos).lerp(target,smooth(0,1.1,attack))
  const nozzle=g.position.clone().addScaledVector(face,.092).add(V(0,.124,0))
  const tip=fx.focus.clone().add(V(.09*Math.sin(attack*3+i),.15,.075*Math.cos(attack*4)))
  line(hose,tap,nozzle,.012)
  let last=nozzle
  stream.count=attack<8.9?Math.max(0,Math.min(13,Math.floor((attack-1.03)/.023))):0
  spray.visible=stream.count===13
  for(let j=0;j<stream.count;j++){
   const u=(j+1)/13,next=mix(nozzle,tip,u),r=.011+.003*Math.sin(attack*15+j+i)
   next.y+=.92*u*(1-u)
   q.setFromUnitVectors(up,point.copy(next).sub(last).normalize())
   matrix.compose(point.copy(last).lerp(next,.5),q,scale.set(r,last.distanceTo(next)+.004,r))
   stream.setMatrixAt(j,matrix);stream.setColorAt(j,tint.set(j%3?'#86d5ff':'#dbfaff'))
   last=next
  }
  for(let j=0;j<14;j++){
   const u=(attack*1.93+.619*j)%1
   set(spray,j,tip.x+.24*u*Math.sin(j*7),tip.y+u*(.58-.72*u),tip.z+.233*u*Math.cos(j*7),.015,.029,'#bfefff')
  }
  for(const m of [stream,spray])if(m.count)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
 })
}
function driveFleet(d,simDt,nightLights,camera){
if(d.incident||s.towns[d.c.id]?.fire)incidentView(d,townOf(d.c.id))
const inside=camera&&Sight.view(d,camera)
let {vehicles,body:carBodyMesh,lights:carLightMesh}=d.fleet
carBodyMesh.castShadow=zoom>900&&d===current()
let t=townOf(d.c.id),crossings=d._crossings
let samples=vehicles.map(v=>samplePath(v.meta,v.s,v.dir))
let buckets=new Map()
for(let i=0;i<vehicles.length;i++){
let sp=samples[i];if(!sp.edgeKey||vehicles[i].parked||vehicles[i].wait>0)continue
let bk=sp.edgeKey+':'+sp.dirTag;if(!buckets.has(bk))buckets.set(bk,[]);buckets.get(bk).push(i)}
let bodyCount=0,lightCount=0
for(let i=0;i<vehicles.length;i++){
let v=vehicles[i];if(v.parked)continue
let sp=samples[i]
if(v.depot!=null&&!v.retiring){
 const assigned=t.fire&&t.fire.station===v.depot&&t.fire.bay===v.bay&&v.address===t.fire.lot
 if(v.leg&&v.visitPose){
  if(assigned&&v.mission!==t.fire.day){v.mission=t.fire.day;v.wait=2.6}
  if(!assigned||v.mission!==t.fire.day)v.wait=3+simDt
 }
 if(v.attack!=null){
  v.attack+=simDt
  if(v.attack>=9&&assigned&&!lock&&!v.reporting&&me()?.ids.includes(d.c.id)){
   v.reporting=true
   send({op:'extinguish',id:d.c.id,n:v.address,k:v.mission}).then(ok=>{
    v.reporting=false
    if(ok&&d===current())note('Пожар потушен · участок № '+(v.address+1))
   })
  }
  if(v.attack>=10&&(!assigned||!me()?.ids.includes(d.c.id)))v.attack=null
  else v.wait=.12+simDt
 }
 const door=d.fireDoors?.get(v.depot)?.[v.bay]
 const gap=v.leg?v.s:v.meta.totalLen-v.s
 const opening=v.leg?gap<v.meta.dist[1]+.16&&v.wait<=1.45:gap<v.meta.segLen.at(-1)+.65
 v.shutter=Math.max(0,Math.min(1,(v.shutter??(v.pose&&opening?1:0))+(opening?1:-1)*simDt*1.23))
 if(door){door.scale.y=1-.98*v.shutter;door.position.y=.079+.45*v.shutter}
 v.siren=opening||v.leg&&!v.visitPose
 if(v.leg&&!v.s&&v.shutter<.99&&v.wait<=0)v.wait=.04
}
if(v.visitPose&&v.wait>0){v.wait=Math.max(0,v.wait-simDt)}
else{
if(v.wait>0){v.wait-=simDt;continue}
if(!v.retiring&&v.schoolBus&&!v.leg&&!v.pose&&!v.s&&!d.fleet.people.some(p=>p.shuttle?.coach===v.identity&&p.shuttle.phase==='ride')){v.garageRequest=null;continue}
if(!v.retiring&&v.guestIdx>=0&&!v.leg&&!v.pose&&!v.s){
 const rider=d.fleet.people[v.guestIdx]
 // Never collect somebody mid-stride or while a door is in use.
 if(rider?.passage||rider?.enRoute||rider?.seatedAt!=null){v.garageRequest=null;continue}
}
if(!v.pose&&!v.s&&v.ownerIdx>=0){
let p=d.fleet.people[v.ownerIdx],ht=(solarHour(d.c.v)+p.shiftOff+24)%24
let slot=ht<6?-1:ht<14.5?0:ht<19?1:2
let window=v.leg===1&&v.loops.length===2?2:v.leg
if(v.leg===0?slot!==0:slot>=0&&slot<window){v.garageRequest=null;continue}}
// A driver waiting for an occupied ramp can wake on the first free
// simulation step. Keep its queue position without running the sweep.
if(!v.pose&&!v.visitPose&&!v.s&&v.garageRequest&&v.garageRequest===v.meta.garages?.[0]&&drivewayUse.has(v.garageRequest))continue
let maxSpd=sp.drive?(sp.segLen>1.4?.485:.421):Math.min(v.kind==='bus'?.78:v.kind==='truck'?.83:1.04,[.55,.79,1.04][(sp.lv||2)-1])
let roadLoad=sp.edgeKey?(t.traffic?.[sp.edgeKey]||0)/((sp.lv===3?90:48)*(t.fund?.[2]||100)/100):0
const room=Math.min(pedestrianRoom(v,true),drivewayRoom(v),signalRoom(v,localStops(d,v.meta),1))
let desired=Math.min(cornerSpeed(d,v.meta,v.s),maxSpd/(1+.42*Math.min(2,roadLoad)),Math.sqrt(2.4*room)),braking=room<.62,atSignal=room<.03
if(!sp.drive&&sp.nextNodeNum>=0&&sp.distToNext<.45&&(crossings?.get(d.nodes[sp.nextNodeNum])||0)>=3)desired*=.75
let bk=sp.edgeKey?sp.edgeKey+':'+sp.dirTag:null
if(bk){
let aheadDist=Infinity,aheadSpd=desired
for(let j of buckets.get(bk)){
if(j===i||!vehicles[j].pose)continue
let sp2=samples[j],gap=sp2.edgeProg-sp.edgeProg
if(gap>0&&gap<aheadDist){aheadDist=gap;aheadSpd=vehicles[j].speed}}
if(aheadDist<.55){desired=0;braking=true;if(!(v.reverseLeft&&v.cooperateUntil>simTime))atSignal=true}
else if(aheadDist<1.15){desired=Math.min(desired,aheadSpd);if(aheadDist<.8)braking=true}}
v.speed+=(desired-v.speed)*Math.min(1,simDt*(desired<v.speed?5.5:2.4))
if(v.speed<.02&&desired===0)v.speed=0
v.braking=braking
const fireShift=v.depot!=null&&!v.leg?StreetMotion.dockShift(v.meta):null
v.reversing=fireShift!=null&&v.s>=fireShift
if(v.reversing)v.speed=Math.min(v.speed,.379)
let prevS=v.s
v.yieldBypass=(v.stuck||0)>1.5
v.speed=Math.min(v.speed,maxSpd)
if(atSignal){v.reverseLeft=0;v.stuck=0;if(room<.001)v.speed=0}
const gear=fireShift??steeringTrack(d,v.meta).shift
const toGear=gear>v.s?gear-v.s:Infinity
if(toGear<Infinity)v.speed=Math.min(v.speed,.343,Math.max(.064,Math.sqrt(1.11*toGear)))
let ok=advanceLane(v,d,StreetMotion.travel(v,d,Math.min(room,v.speed*simDt,toGear),simDt),atSignal?0:simDt)
if(ok&&toGear<Infinity&&v.s>=gear-1e-7){
 v.speed=0;v.pauseUntil=simTime+.36;v.braking=true
}
let moved=ok&&Math.abs(v.s-prevS)>1e-4
if(!moved&&!atSignal&&simDt>0&&(v.pose||v.wait<=0)){
v.stuck=(v.stuck||0)+simDt
if(!v.visitPose&&!v.pose&&v.s===0&&v.meta.drives[0]){
 v.stuck=0
 v.wait=drivewayUse.has(v.garageRequest)?0:.18+(i%3)*.07
 continue
}
if(!v.visitPose&&!v.pose&&v.stuck>3.2){if(v.retiring){v.parked=true;continue}v.pose=null;v._pos=null;v.hold=null;v.yieldBypass=false;v.leg=(v.leg+1)%v.loops.length;v.meta=v.loops[v.leg];v.s=0;v.wait=2.0+(i%4)*.65;v.speed=0;v.stuck=0;continue}
}else if(moved){v.stuck=0;v.hold=null;v.yieldBypass=false}
if(!ok&&!v.visitPose)continue
if(ok)v.visitPose=null
if(v.s>=v.meta.totalLen-1e-7&&!MotorAccess.park(v)){
if(v.customer&&!v.leg)v.visitPose=v.pose
if(v.depot!=null&&v.leg&&!v.retiring){
 v.visitPose=v.pose
 v.attack=t.fire?.day===v.mission?0:null
}
v.pose=null;v._pos=null
if(v.retiring){v.parked=true;continue}

v.leg=(v.leg+1)%v.loops.length;v.meta=v.loops[v.leg];v.s=0;v.wait=v.customer?(v.visitPose?v.stay:11):v.schoolBus?5:v.kind==='bus'?2.4:v.kind==='service'?(v.leg?6.8:10.5):.8;v.speed=0
if(!v.visitPose)continue}
}
const display=v.pose||v.visitPose
let gp=display.local,yaw=display.yaw
if(inside&&!inside(gp.x,gp.y,gp.z,1.62)){v._pos=gp;continue}
sp.tx=Math.sin(yaw);sp.tz=Math.cos(yaw)
qtn.setFromAxisAngle(up,yaw)
let isFollow=d===current()&&v.ownerIdx>=0&&v.ownerIdx===following
if(passenger(v,gp,vLeft.set(sp.tz,0,-sp.tx),up,vFwd.set(sp.tx,0,sp.tz),d.root,nightLights,v.braking,isFollow)){v._pos=gp;continue}
vPos.set(gp.x,gp.y+v.h*.5+.011,gp.z);vScl.set(v.w,v.h-.022,v.l);mt.compose(vPos,qtn,vScl)
carBodyMesh.setMatrixAt(bodyCount,mt);carBodyMesh.setColorAt(bodyCount++,color.set(isFollow?'#ffee48':v.col))
vPos.set(gp.x-sp.tx*v.l*.08,gp.y+v.h+.028,gp.z-sp.tz*v.l*.08);vScl.set(v.w*(v.kind==='truck'?.96:.82),v.kind==='truck'?.12:.06,v.l*(v.kind==='bus'?.82:v.kind==='truck'?.69:.56));mt.compose(vPos,qtn,vScl)
carBodyMesh.setMatrixAt(bodyCount,mt);carBodyMesh.setColorAt(bodyCount++,color.set(v.topCol))
if(zoom>520&&d===current())bodyCount=carTrim(carBodyMesh,bodyCount,v,gp,vLeft.set(sp.tz,0,-sp.tx),up,vFwd.set(sp.tx,0,sp.tz),d.root)
v._pos=gp
if(nightLights){
vPos.set(gp.x+sp.tx*v.l*.51,gp.y+.055,gp.z+sp.tz*v.l*.51);vScl.set(v.w*.76,.032,.04);mt.compose(vPos,qtn,vScl)
carLightMesh.setMatrixAt(lightCount,mt);carLightMesh.setColorAt(lightCount++,color.set('#fff3c4'))}
if(v.braking||(nightLights&&v.speed<.25)){
vPos.set(gp.x-sp.tx*v.l*.51,gp.y+.06,gp.z-sp.tz*v.l*.51);vScl.set(v.w*.76,.032,.036);mt.compose(vPos,qtn,vScl)
carLightMesh.setMatrixAt(lightCount,mt);carLightMesh.setColorAt(lightCount++,color.set('#ff3d47'))}}
streetBatch(carBodyMesh,bodyCount);streetBatch(carLightMesh,lightCount)
}
function animatePeople(dt=.033,camera){
wheels.count=contact.count=passengerLights.count=0
for(const b of passengerBatches.values())for(const m of b.meshes)m.count=0
try{updateStreetLife(dt,zoom>335&&camera)}finally{
 for(const b of passengerBatches.values())for(const m of b.meshes){
  m.castShadow=zoom>900&&!m.material.transparent
  streetBatch(m)
 }
 streetBatch(passengerLights);streetBatch(contact);streetBatch(wheels)
}}
// A single local flock takes off from the nearest accepted canopy.
let flock,flightAge=10,flockZoom=0
function updateFlock(dt){
 const d=current(),leaving=dt>0&&zoom<flockZoom&&flockZoom>850
 flockZoom=zoom
 if(zoom<160||!d){if(flock)flock.visible=false;flightAge=10;return}
 if(leaving&&flightAge>=9&&d.perches?.length){
  const eye=center.clone().multiplyScalar(R).applyMatrix4(d.root.matrix.clone().invert())
  let perch,dist=25
  for(const v of d.perches){
   const l=Math.hypot(v.x-eye.x,v.z-eye.z)
   if(l>=dist)continue
   const ndc=v.clone().applyMatrix4(d.root.matrix).project(cam)
   if(Math.abs(ndc.x)<.86&&Math.abs(ndc.y)<.84){dist=l;perch=v}
  }
  if(perch&&dist<4.6){
   if(!flock){
    flock=new T.Group();scene.add(flock)
    const geo=new T.SphereGeometry(1,7,5)
    for(let i=0;i<6;i++){
     const bird=new T.Group(),mat=new T.MeshLambertMaterial({color:i%3?0x283042:0x586478})
     flock.add(bird)
     const body=new T.Mesh(geo,mat);body.scale.set(.032,.027,.084);bird.add(body)
     for(const side of [-1,1]){
      const pivot=new T.Group(),wing=new T.Mesh(geo,mat)
      wing.scale.set(.088,.009,.036);wing.position.x=side*.081;wing.rotation.y=side*.25
      pivot.add(wing);bird.add(pivot)
     }
    }
   }
   flock.matrixAutoUpdate=false
   flock.matrix.copy(d.root.matrix).multiply(new T.Matrix4().makeTranslation(perch.x,perch.y,perch.z))
   flock.matrixWorldNeedsUpdate=true
   const away=V(0,1,0).applyQuaternion(cam.quaternion).transformDirection(d.root.matrix.clone().invert())
   flock.userData.angle=Math.atan2(away.x,away.z)
   flightAge=0
  }
 }
 flightAge+=dt
 if(!flock)return
 flock.visible=flightAge<4
 if(!flock.visible)return
 flock.children.forEach((b,i)=>{
  const t=flightAge-i*.118
  b.visible=t>0
  if(t<=0)return
  const a=flock.userData.angle-.85+i*.33+t*.09,dist=t*(1.32+i*.075)
  b.position.set(Math.sin(a)*dist,(1.05+.34*(i%2))*Math.log(1+t*2),Math.cos(a)*dist)
  b.rotation.set(-.53/(1+t),a,0,'YXZ')
  b.scale.setScalar(smooth(0,.14,t)*(1-smooth(3,3.5,t)))
  const flap=.12+.71*Math.sin(t*(31+i))*(1-.77*smooth(1,2,t))
  b.children[1].rotation.z=-flap;b.children[2].rotation.z=flap
 })
}
function updateStreetLife(dt,camera){
updateFlock(rate?dt:0)
let simDt=dt*(rate===0?0:rate===1?1.0:2.0)
simTime+=simDt
let lightLvl=sunlight(streetVertical()||center),nightLights=lightLvl<.48
if(zoom>55)animateWorldTraffic(simDt,nightLights,camera)
else if(worldCrowd)worldCrowd.visible=false
for(const tile of cache.values())if(tile.root.visible&&tile.signalLED)updateSignals(tile)
for(let tile of cache.values())if(tile.fleet){
let f=tile.fleet
f.crowd.visible=zoom>115&&tile.root.visible
f.avatar.visible=f.avatar.count>0
if(f.crowd.visible){driveFleet(tile,simDt,nightLights,camera);MotorAccess.update(tile,simDt);if(tile.c!==currentCell)walkCity(tile,f.people,f.avatar,f.vehicles,-1,camera)}}
let d=current();if(!d||currentCell.r<0)return
if(d.pendingCrowd){d.pendingCrowd=false;return}
if(zoom>105&&crowdTileId!==d.c.id)spawnPeople(!d.fleet)
if(!crowd)return
crowd.visible=zoom>115;if(!crowd.visible&&following<0)return
walkCity(d,people,avatar,vehicles,following,camera)}
function parkPoint(d,lot,angle,lane=0){return Parkland.point(d,lot,angle,lane)}
// Reproject a sidestep onto the alley, not an old angle inside the crowd.
function parkAngle(c,gate,at){
 const x=gate.x-c.x,z=gate.z-c.z,u=at.x-c.x,w=at.z-c.z
 return Math.atan2(u*z-w*x,u*x+w*z)
}
// One shared bevelled octagon, including the hands, clothes and facial details.
const residentShape=(()=>{
 const points=[],indices=[]
 for(const [y,r] of [[-.5,.43],[-.32,.89],[.09,1],[.35,.88],[.5,.44]]){
  for(let i=0;i<8;i++){
   const a=(i+.5)*pi/4,k=.5*r/Math.cos(pi/8)
   points.push(k*Math.sin(a),y,k*Math.cos(a))
  }
 }
 for(let i=0;i<8;i++)for(let j=0;j<32;j+=8){
  const a=i+j,b=(i+1)%8+j
  indices.push(a,b,a+8,b,b+8,a+8)
 }
 for(let i=1;i<7;i++)indices.push(0,i+1,i,32,32+i,33+i)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices)
 g.computeVertexNormals();return g
})()
const residentRoll=V(0,0,1)
function residentFirst(p){return first[(p.identity+p.origin+5*((p.generation||1)-1))%first.length]}
function residentLook(p){
 const woman=['Аня','Оля','Фая','Соня','Ира','Эмма','Лив','Лия'].includes(residentFirst(p))
 let seed=2166136261
 for(const c of p.origin+'/'+p.identity+'/'+(p.generation||1))seed=Math.imul(seed^c.charCodeAt(0),16777619)
 function pick(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 const palette=s=>{const list=s.split(' ');return '#'+list[pick(list.length)]}
 const style=pick(8),outfit=pick(5),accessory=pick(6)
 return {woman,style,outfit,accessory,side:pick(2)?1:-1,width:.91+pick(6)*.035,
  face:.94+pick(5)*.03,brow:(pick(5)-2)*.085,
  skin:palette('ffcca0 a96140 f1ad7d 794633 d18b5d f7be96 b87550 633d32'),
  hair:palette((p.age??30)>64?'e1d6c8 928580 635b61':'322334 512e29 271f2b 98422b c18b47 67384b e5b96c 352e49'),
  coat:palette('b53c32 df912f 13635e 684a76 2d5d80 ac5961 53694e 2b3144 c46538 7ba1a4 98324b c7b384 322f35 857164 445a63 e3ddcb 85868b 396667 68483b f1c97e'),
  accent:palette('fff0cb 8ddac4 ffc554 f8c6ab f3ece2'),
  pants:palette('353049 334862 58394a 3e5352 594e60 273447 5a7385 895745'),hat:pick(9),pattern:pick(6),
  eyes:palette('4b3526 557482 2a4845 6c4524 466249 392a23 6c5037'),groom:pick(7),stature:.948+pick(12)*.01,
  tailoring:pick(5),fabric:pick(4),pace:.936+.009*pick(14),sociable:pick(5)}
}
// Each side has a different arc length. Build it once per shared street path.
// Filter abrupt road-class changes before measuring the actual walking line.
function cafePoint(d,lot,x,z){
 const base=lot._spot||lot.v,dir=lot.facePoint.clone().sub(base).normalize()
 const scale=d.step*plotScale(5)*(lot._spotSetback??1)
 return V(base.x+scale*(x*dir.z+z*dir.x),0,base.z+scale*(z*dir.z-x*dir.x))
}
// Public doors in plot space (depth, sill, lateral offset). On working
// yards the endpoint is the service gate, clear of forklifts and fire bays.
// Roof and façade changes can never change a resident's logical destinations.
const doorDepth={
 1:[.739,.05],2:[.933,.084],4:[.682,.065],5:[.867,.058],7:[.456,.067],8:[.958,.069,.768],
 9:[.89,.064],11:[.597,.065],13:[.81,.076],14:[.987,.069,.606],16:[.735,.07],
 18:[.46,.071],25:[.958,.061,-.187],27:[.84,.071],29:[.961,.08,.659]
}
function districtGate(d,lot){
 const k=lot?.k
 if(isPark(k)&&lot.green){
  const point=parkPoint(d,lot,0),dir=point.clone().sub(lot._spot||lot.v).setY(0).normalize()
  const {size,run}=lot.green
  const landing=point.y-surface(point.clone().addScaledVector(dir,run)).y
  return {point,size,dir,run,landing,floor:point.y-surface(point).y}
 }
 if(!lot?.facePoint||isPark(k)||!(Industry.has(k)||doorDepth[k]))return null
 const c=lot._spot||lot.v,dir=lot.facePoint.clone().sub(c).setY(0).normalize()
 const size=d.step*plotScale(k)*(lot._spotSetback??lot.setback??lot.fit??1)*(lot.civicScale||1)
 if(!lot.front&&lot.gate){
  const a=lot.gate.clone().sub(c),side=V(dir.z,0,-dir.x)
  if(Math.abs(a.dot(side))>Math.abs(a.dot(dir)))dir.copy(side)
  if(dir.dot(a)<0)dir.negate()
 }
 const style=d.c?cafeStyle(d.c):0
 const [z,sill,offset=0]=lot.front&&doorDepth[k]||[1.028,.051]
 const x=!lot.front?0:k===7&&style!==1?.086:k===11&&style===1?.267:offset
 const point=V(c.x+size*(x*dir.z+z*dir.x),0,c.z+size*(z*dir.z-x*dir.x))
 const rise=siteRise(k,size)
 const floor=z>1?.006:surface(c,siteLevel(k,rise)).y+sill*rise-surface(point).y
 return {point,dir,floor,run:Math.max(0,(1.018-z)*size),size,x,z}
}
function sidewalk(meta,step,sign){
 if(meta.pavement){
  if(meta.pavedLane===undefined)meta.pavedLane=Footways.route(meta)
  if(meta.pavedLane)return meta.pavedLane
 }
 if(meta.gates){
  if(!meta.walkLine){
   const line=meta.pts.slice()
   meta.gates.forEach((g,j)=>{if(g)line[j?line.length-1:0]=g.point})
   const m=meta.walkLine=buildPathMeta(line)
   m.gates=meta.gates;m.lvs=meta.lvs;m.drives=meta.drives
  }
  meta=meta.walkLine
 }
 const key=sign>0?'walkRight':'walkLeft'
 if(meta[key])return meta[key]
 const n=Math.max(2,Math.ceil(meta.totalLen/.10))
 const x=new Float64Array(n+1),z=new Float64Array(n+1),height=new Float32Array(n+1),dist=new Float64Array(n+1)
 const offset=lv=>lv===1?.096:roadHalf(step,lv)/step+walkRatio*.5
 // Fit the inner walking line to the intersection of the two offset
 // sidewalks. Rotating a fixed normal about the road centre cuts the curb.
 const bends=[]
 for(let j=1;j<meta.pts.length-1;j++){
  if(meta.nodeNums[j]<0||meta.drives[j-1]||meta.drives[j])continue
  const ux=meta.dirX[j-1],uz=meta.dirZ[j-1],vx=meta.dirX[j],vz=meta.dirZ[j]
  const cross=ux*vz-uz*vx,dot=ux*vx+uz*vz
  if(cross*sign<.14||dot<-.89)continue
  const d1=step*offset(meta.lvs[j-1])*sign,d2=step*offset(meta.lvs[j])*sign
  const back=(d2-dot*d1)/cross,ahead=(d1-dot*d2)/cross
  const before=Math.min(meta.segLen[j-1]*.49,back+step*.082)
  const after=Math.min(meta.segLen[j]*.49,ahead+step*.082)
  if(before<=back||after<=ahead)continue
  const v=meta.pts[j],cx=v.x-uz*d1-ux*back,cz=v.z+ux*d1-uz*back
  bends.push({j,lo:meta.dist[j]-before,hi:meta.dist[j]+after,cx,cz,
   ax:cx-ux*(before-back),az:cz-uz*(before-back),bx:cx+vx*(after-ahead),bz:cz+vz*(after-ahead)})
 }
 for(let i=0;i<=n;i++){
  const s=meta.totalLen*i/n,sp=samplePath(meta,s),a=samplePath(meta,s-.32),b=samplePath(meta,s+.32)
  const angle=Math.atan2(b.x-a.x,b.z-a.z)
  const ramp=smooth(0,step*.36,Math.min(s,meta.totalLen-s))
  const sw=step*(offset(a.lv)+2*offset(sp.lv)+offset(b.lv))*.25*sign*ramp
  x[i]=sp.x-Math.cos(angle)*sw;z[i]=sp.z+Math.sin(angle)*sw
  height[i]=StreetGrade.paint+(sp.lv>=2?.0089*ramp*smooth(.09,.18,Math.min(sp.edgeProg,sp.distToNext)/step):0)
 }
 for(const bend of bends){
  const {lo,hi,ax,az,bx,bz,cx,cz}=bend
  for(let i=Math.ceil(lo*n/meta.totalLen);i<=Math.floor(hi*n/meta.totalLen);i++){
   const t=(meta.totalLen*i/n-lo)/(hi-lo),q=1-t
   x[i]=q*q*ax+2*t*q*cx+t*t*bx
   z[i]=q*q*az+2*t*q*cz+t*t*bz
   height[i]=StreetGrade.lip
  }
 }
 for(const values of [x,z,height]){
  let prev=values[0]
  for(let i=1;i<n;i++){
   const cur=values[i]
   values[i]=(prev+2*cur+values[i+1])*.25;prev=cur
  }
 }
 // Keep right relative to travel, even when both directions share the same pavement.
 // Offset the finished curve so passing also works on the inside of a bend.
 const pass=Math.min(.078,Math.max(.074,step*walkRatio*.29))
 let px=x[0],pz=z[0]
 for(let i=1;i<n;i++){
  const dx=x[i+1]-px,dz=z[i+1]-pz
  px=x[i];pz=z[i]
  const scale=pass*smooth(0,.34,meta.totalLen*Math.min(i,n-i)/n)/Math.max(.001,Math.hypot(dx,dz))
  x[i]-=dz*scale;z[i]+=dx*scale
 }
 // The passing offset can push a rounded inner corner beyond the paving.
 for(const {j,lo,hi} of bends){
  if(meta.lvs[j-1]<2||meta.lvs[j]<2)continue
  for(let i=Math.max(1,Math.floor(lo*n/meta.totalLen)-1);i<=Math.min(n-1,Math.ceil(hi*n/meta.totalLen)+1);i++){
   let excess=Infinity,mx=0,mz=0
   for(const k of [j-1,j]){
    const a=meta.pts[k],dx=meta.dirX[k],dz=meta.dirZ[k]
    const t=Math.max(0,Math.min(meta.segLen[k],(x[i]-a.x)*dx+(z[i]-a.z)*dz))
    const rx=x[i]-a.x-t*dx,rz=z[i]-a.z-t*dz,len=Math.hypot(rx,rz)
    const over=len-(roadHalf(step,meta.lvs[k])+step*walkRatio)+.04
    if(over<excess){excess=over;mx=rx/(len||1);mz=rz/(len||1)}
   }
   if(excess>0){x[i]-=mx*excess;z[i]-=mz*excess}
  }
 }
 // Align the final steps with the paving, including on angled lots. Taper
 // the sidewalk offset before the doorstep and rise onto the platform.
 if(meta.gates)meta.gates.forEach((g,j)=>{
  if(!g)return
  const limit=Math.min(meta.totalLen*.48,g.run+step*.237)
  for(let h=0;h<=n/2;h++){
   const s=meta.totalLen*h/n
   if(s>=limit)break
   const i=j?n-h:h,blend=1-smooth(Math.min(g.run,limit*.8),limit,s)
   x[i]+=(g.point.x+s*g.dir.x-x[i])*blend
   z[i]+=(g.point.z+s*g.dir.z-z[i])*blend
   height[i]+=(g.floor-height[i])*smooth(0,g.size*.115,Math.max(g.size*.115,g.run)-s)
  }
 })
 for(let i=1;i<=n;i++)dist[i]=dist[i-1]+Math.hypot(x[i]-x[i-1],z[i]-z[i-1])
 return meta[key]={n,x,z,height,dist,length:dist[n]}
}
function sidewalkPoint({n,x,z,height,dist},s){
 let a=0,b=n
 while(b-a>1){const i=(a+b)>>1;if(dist[i]<s)a=i;else b=i}
 const len=dist[b]-dist[a]||1,t=(s-dist[a])/len
 const dx=x[b]-x[a],dz=z[b]-z[a]
 return {x:x[a]+t*dx,z:z[a]+t*dz,height:height[a]+t*(height[b]-height[a]),tx:dx/len,tz:dz/len}
}
function walkCity(d,people,avatar,vehicles,following,camera){
const inside=camera&&Sight.view(d,camera)
const walkEye=StreetPlay.localEye(),inStreet=walkEye&&walkEye.position.clone().applyMatrix4(d.root.matrix.clone().invert())
const treads=inStreet&&StreetPlay.state.d===d&&StreetPlay.state.district?.tread
// Distant figures retain the five-piece budget and cheap box geometry.
avatar.geometry=zoom>520&&d===current()?residentShape:cube
avatar.castShadow=zoom>900&&d===current()
avatar.winter=!!d.c.snow;StreetPeople.begin(avatar)
if(avatar.pack)for(const m of avatar.pack.kit)m.count=0
let count=0,idleSlot=new Map(),districtHour=solarHour(d.c.v)
Thresholds.begin(people)
const walkers=Footways.crowd(people)
for(let [i,p] of people.entries()){
let ht=(districtHour+24+p.shiftOff)%24,phaseId=ht<6?-1:ht<14.5?0:ht<19?1:2
// Keep a walker on the same leg through schedule changes and day rollovers.
let pedDt=Math.max(0,Math.min(.1,simTime-(p.lastSeen??simTime)))
const wasVisible=p.visible&&p.initialized,wasMoving=p.enRoute,wasS=p.simS,wasPass=p.pass,wasPhase=p.shuttle?.phase,wasDist=p.shuttle?.dist
p.grip=null
const wasStroll=p.stroll
if(wasVisible)walkers.around(p,p.v)
p.lastSeen=simTime
// Retail drivers use the same resident record, including while parked.
const errandCar=vehicles[p.retailIdx]
if(errandCar&&!errandCar.retiring&&(errandCar.pose||errandCar.visitPose||errandCar.leg)){
 const loc=errandCar.visitPose?.local||errandCar.pose?.local
 if(loc)p.v.copy(loc)
 if(p.parkTrip)Parkland.release(p)
 p.simS=-1;p.visible=false;p.passage=null;p.enRoute=false;p.seatedAt=null;p.indoor=null
 p.status=errandCar.visitPose?(errandCar.fuelTrip?'У колонки':'За покупками'):errandCar.fuelTrip&&!errandCar.leg?'Едет на АЗС':'За рулём'
 continue
}
let clockPhase=phaseId
if(p.passage&&p.passage.lot!==d.lots[p.passage.i])p.passage=null
if(p.passage)phaseId=p.passage.phase
else if(p.enRoute||p.indoor!=null&&simTime<p.insideUntil)phaseId=p.phaseId
else if(p.initialized&&p.carIdx<0){
 // A long walk can finish after the next activity or past midnight.
 // Start the next trip where the last one finished, even at 4x.
 if(p.phaseId===0&&clockPhase!==0)phaseId=1
 else if(p.phaseId===1&&clockPhase!==1)phaseId=2
 else if(p.phaseId===2&&clockPhase===1)phaseId=0
 else if(p.phaseId<0&&clockPhase>0)phaseId=0
}
let from=phaseId<0?p.home:p.agenda[phaseId],k=phaseId<0?p.home:p.agenda[phaseId+1]
let path=phaseId>=0?p.paths[phaseId]:null,meta=path?._meta
let start=[6,14.5,19][phaseId],elapsed=ht-start
let duration=meta?.totalLen?Math.min(phaseId===0?8.0:5.0,Math.max(.55,meta.totalLen/(p.walkSpeed*2.0))):0
let due=phaseId!==p.phaseId&&p.initialized
let v,moving=p.enRoute||phaseId>=0&&from!==k&&meta.totalLen>0&&(due||!p.initialized&&elapsed>=0&&elapsed<duration)&&p.finished!==phaseId,tx=0,tz=1,sitDrop=0,seatHeight=0
if(p.passage)moving=p.passage.outward
if(p.finished!==phaseId)p.finished=-1
p.status=moving?['В пути',p.shopping?'За покупками':'По делам','Возвращается домой'][phaseId]:phaseId===0?p.activity:phaseId===1?p.visit:'Дома'
p.phaseId=phaseId;if(!moving)p.simS=-1
let transitPosition=null,trip=p.shuttle
if(trip&&phaseId<0&&trip.phase==='done')trip.phase='start'
const riding=trip&&phaseId===0&&trip.phase!=='done'&&(trip.phase==='exit'||vehicles.some(b=>!b.retiring&&b.identity.startsWith(trip.prefix)))
if(riding&&trip.phase==='start'&&due&&!wasVisible&&!p.enRoute&&!p.passage)
 Thresholds.start(d,p,from,true,meta.gates?.[0])
if(riding&&!p.passage){
if(trip.phase==='start'){trip.phase='walk';trip.dist=0}
p.enRoute=true;p.initialized=true;p.showStreet=true
if(trip.phase==='ride'){
let bus=vehicles.find(b=>b.identity===trip.coach)
if(bus&&bus.leg===0&&!bus.parked&&!(bus.indoor&&trip.dropOff)){
p.v.copy(bus.pose?.local||d.lots[trip.start].v);p.visible=false;p.status='В автобусе';continue}
if(trip.next&&vehicles.some(b=>!b.retiring&&b.identity.startsWith(trip.next.prefix))){
trip=p.shuttle=trip.next
}else{trip.phase='exit';trip.dist=0}}
if(trip.phase==='walk'||trip.phase==='exit'){
let leaving=trip.phase==='exit',legPath=leaving?trip.last:trip.to
let walk
if(leaving&&trip.dropOff){
 const info=trip.dropOff._meta
 if(info.pavedLane===undefined)info.pavedLane=Footways.route(info)
 walk=info.pavedLane
 if(walk)legPath=trip.dropOff
}else if(legPath._meta.totalLen>0)walk=sidewalk(legPath._meta,d.step,p.sideSign)
let len=walk?walk.length:0
trip.dist=walk?StreetMotion.walkTo(d,p,legPath._meta,walk,trip.dist,Math.min(len,trip.dist+pedDt*p.walkSpeed)):0
if(len>0&&trip.dist<len){
let pos=walk?sidewalkPoint(walk,trip.dist):samplePath(legPath._meta,trip.dist)
transitPosition=surface(V(pos.x,0,pos.z),pos.height??StreetGrade.lip);tx=pos.tx;tz=pos.tz
p.status=leaving?(p.pupil?'От остановки до школы':'От остановки до работы'):'К остановке'}
else if(leaving){
 trip.phase='done';p.enRoute=false;p.finished=0;p.simS=-1;moving=false;p.status=p.activity
 // A bus that stops at the school has no final sidewalk segment.
 // Take the final gate from the full home-to-school walk in that case.
 Thresholds.start(d,p,k,false,legPath._meta.gates?.[1]||meta.gates?.[1])
}
else trip.phase='wait'}
if(trip.phase==='wait'){
let bus=vehicles.find(b=>!b.retiring&&b.identity.startsWith(trip.prefix)&&b.leg===0&&b.s<.3)
let stop=d.lots[trip.start]
transitPosition=StreetMotion.waitPoint(d,stop,i)
p.status=p.pupil?'Ждёт школьный автобус':'Ждёт автобус'
if(bus&&(!bus.schoolBus||bus.wait<=0)){trip.phase='ride';trip.coach=bus.identity}}
}
if(trip&&phaseId===0&&trip.phase==='done'){moving=false;p.enRoute=false;p.status=p.activity}
let driver=p.carIdx>=0?vehicles[p.carIdx]:null
if(driver?.pose){p.simS=-1;p.status='За рулём';p.v.copy(driver.pose.local);p.visible=false;continue}
if(driver){p.simS=-1;k=p.agenda[driver.leg];moving=false;p.status=['Дома',p.activity,p.visit][driver.leg]}
let lotK=d.lots[k]?.k||0,inPark=!moving&&isPark(lotK),inCafe=!moving&&lotK===5&&p.indoor!==k&&p.status==='В кафе'
let maxParkVis=(lotK===30||lotK===31)?12:8
let canWalk=moving&&(p.enRoute||p.visible||p.showStreet||i===following)
let paired=inPark&&p.meetSlot!=null&&phaseId===1&&p.park===k
const position=inPark||inCafe?walkers.seat(p,k,inPark?maxParkVis:4,paired||inPark&&i===following):-1
const gettingUp=from!==k&&moving&&wasVisible&&!p.enRoute&&p.seatedAt===from&&d.lots[from]?.k===5&&p.sit>.001
if(!inPark&&!inCafe&&!gettingUp)p.seatedAt=null
if(!inPark&&!p.stroll&&p.parkTrip)Parkland.release(p)
let canIdle=position>=0
if(!p.passage&&canWalk&&!p.enRoute&&due&&!wasVisible&&!transitPosition)
 Thresholds.start(d,p,from,true,meta?.gates?.[0])
const through=!!p.passage
p.visible=through||!!transitPosition||canWalk||canIdle||i===following&&p.indoor!==k
if(moving)p.indoor=null
p.initialized=true
if(!p.visible||!moving)p.exitPark=null
if(!p.visible){if(p.parkTrip)Parkland.release(p);p.sit=0;if(p.indoor!==k)p.v.copy(d.lots[k].v);continue}
let atDoor=false
if(through){
 const step=Thresholds.walk(d,p,pedDt,wasVisible)
 if(step.hidden){p.visible=false;p.sit=0;continue}
 atDoor=!step.queued
 v=step.v;tx=step.dir.x;tz=step.dir.z;moving=false
 }else if(gettingUp){
 // Keep the same chair until both feet bear weight. Start the return
 // trip from this position, rather than snapping back to the threshold.
 v=p.v.clone();tx=Math.sin(p.heading||0);tz=Math.cos(p.heading||0)
 moving=false;p.phaseId=phaseId-1
}else if(transitPosition){v=transitPosition;moving=trip.phase!=='wait'}else if(moving){
if(!p.enRoute&&wasVisible&&isPark(d.lots[from]?.k)&&p.stroll){
 v=Parkland.leave(d,p,from,walkers)
 if(v){
  p.phaseId=phaseId-1
  moving=false
  const dir=v.clone().sub(p.v).normalize()
  if(p.sit>.02){tx=Math.sin(p.heading||0);tz=Math.cos(p.heading||0)}
  else{tx=dir.x;tz=dir.z}
 }
}
if(!v){
const lane=sidewalk(meta,d.step,p.sideSign)
p.walkLane=lane
if(!p.enRoute){
 p.pass=0;p.queueBack=0
 // Leave an occupied cafe table via the same door as a new arrival.
 // The route clock waits for the actual walker to get back to the door.
 const at=due||wasVisible?0:Math.min(lane.n,lane.n*elapsed/duration)
 const i=Math.min(lane.n-1,Math.floor(at))
 p.simS=lane.dist[i]+(at-i)*(lane.dist[i+1]-lane.dist[i])
}else{
 const dir=sidewalkPoint(lane,p.simS)
 const lag=(dir.x+(p.clearance?.x||0)-p.v.x)*dir.tx+(dir.z+(p.clearance?.z||0)-p.v.z)*dir.tz
 let pace=walkers.pace(p,dir,pedDt)
 if(wasVisible&&lag>.047)pace=0
 const speed=wasVisible&&p.simS===0&&Math.hypot(p.v.x-dir.x,p.v.z-dir.z)>.083?0:pace
 p.simS=StreetMotion.walkTo(d,p,meta,lane,p.simS,Math.min(lane.length,p.simS+pedDt*p.walkSpeed*speed))
}
p.enRoute=p.simS<lane.length
if(!p.enRoute)p.finished=phaseId
const sp=sidewalkPoint(lane,p.simS)
tx=sp.tx;tz=sp.tz
v=surface(V(sp.x-tx*(p.queueBack||0)-tz*(p.pass||0),0,sp.z-tz*(p.queueBack||0)+tx*(p.pass||0)),sp.height+deckLift(d,sp.x,sp.z))}
}else{
let lot=d.lots[k],slot=position>=0?position:idleSlot.get(k)||0;idleSlot.set(k,slot+1)
let sv=lot._spot||lot.v
if(inPark){
 const step=Parkland.visit(d,lot,p,slot,paired,wasVisible)
 v=step.v;tx=step.tx;tz=step.tz;seatHeight=step.rest
}else if(inCafe&&position>=0){
 const side=slot%2?1:-1,sitX=side*(slot<2?.354:.607),sign=slot<2?1:-1
 const seat=cafePoint(d,lot,sitX,.77)
 const scale=siteRise(5,d.step*plotScale(5)*(lot._spotSetback??1))
 const look=cafePoint(d,lot,sitX+sign*side*.082,.972).sub(seat).normalize()
 v=seat.setY(surface(sv,siteLevel(5,scale)).y+.051*scale);tx=look.x;tz=look.z
 if(!wasVisible||p.v.distanceToSquared(v)<.00022)seatHeight=StreetUnits.local(.478)
}else if((Industry.has(lot.k)||doorDepth[lot.k])&&lot.facePoint){
 const gate=districtGate(d,lot)
 v=surface(gate.point,gate.floor);tx=-gate.dir.x;tz=-gate.dir.z
}else{
let pairIdx=slot>>1,side=slot&1,pairA=(k*1.7+pairIdx*2.3)%tau,ringR=Math.min(.48,d.step*.24)*(1+(pairIdx%2)*.45)
let cx=sv.x+Math.cos(pairA)*ringR,cz=sv.z+Math.sin(pairA)*ringR
let sep=side===0?-.11:.11,faceA=pairA+pi*.5
v=surface(V(cx+Math.cos(faceA)*sep,0,cz+Math.sin(faceA)*sep),.002)
if(d.range?.geometry)v.y=groundSampler(d)(v.x,v.z,v.y)
let lookA=side===0?faceA:faceA+pi
tx=Math.cos(lookA+Math.sin(simTime*1.2+i)*.15);tz=Math.sin(lookA+Math.sin(simTime*1.2+i)*.15)}}
// Reserve a step only after both fleets have advanced. Waiting must not
// run the walk clock forward or let a rider pass through an arriving bus.
let giveWay=false
p.yieldStep=null
p.rejoin=null;if(!moving||transitPosition)p.walkLane=null
if(v===p.v)v=p.v.clone()
p.travelX=moving?tx:0;p.travelZ=moving?tz:0
if(!p.trail)p.trail=V()
p.trail.copy(v)
const beforeYield=p.clearance?.clone()
if(StreetMotion.avoid(d,p,v,pedDt,wasVisible)){
 giveWay=true
 if(moving||transitPosition){
  if(trip&&transitPosition){trip.dist=wasDist??0;trip.phase=wasPhase==='ride'?'exit':wasPhase||'walk'}
  if(!transitPosition){p.finished=-1;p.simS=p.rejoin??(wasMoving?wasS:0);p.pass=wasPass||0;p.enRoute=true}
 }
 p.status='Пропускает транспорт'
 if(!wasVisible||StreetMotion.obstructed(d,p.v,.048)){
  p.visible=false
  continue
 }
 v=p.yieldStep||p.v.clone()
}
const accepted=walkers.place(d,p,v,pedDt,wasVisible)
if(!accepted){
 p.stroll=wasStroll
 p.clearance=beforeYield
 if(giveWay&&p.rejoin!=null)p.simS=wasMoving?wasS:0
 if(!giveWay&&transitPosition&&trip){
  trip.phase=wasPhase==='ride'?'exit':wasPhase||'walk'
  trip.dist=wasDist??0
 }
 if(!giveWay&&moving&&!transitPosition&&p.simS>=0){
  p.finished=-1;p.simS=wasMoving?wasS:p.simS;p.pass=wasPass||0;p.enRoute=true
 }
 if(!wasVisible){p.visible=false;continue}
 giveWay=true;p.yieldStep=null;v.copy(p.v)
}else if(!p.enRoute&&moving&&!transitPosition&&p.walkLane&&v.distanceToSquared(p.trail)>.005){
 p.finished=-1;p.enRoute=true
}
if(p.yieldStep&&p.clearance&&p.rejoin==null){
 p.clearance.copy(v).sub(p.v).setY(0)
 if(beforeYield)p.clearance.add(beforeYield)
}
// Stairs are evaluated after yielding and separation. The torso interpolates
// between adjacent treads while each planted shoe keeps the exact support.
if(through&&p.passage.lot.stoop&&!giveWay){
 const porch=p.passage.lot.stoop
 const y=StreetEntry.support(porch,v.x,v.z,true)
 if(y!=null)v.y=y
}
const walking=!!p.yieldStep||!giveWay&&(moving||p.status==='Гуляет по аллее'||wasVisible&&v.distanceToSquared(p.v)>.000001)
const stride=walking?Math.hypot(v.x-p.v.x,v.z-p.v.z):0
const residentUnit=StreetPeople.unit(p),stepLength=.109*residentUnit*(p.look.pace||1)
if(seatHeight)p.seatHeight=seatHeight
const facing=p.heading==null||Math.cos(p.heading-Math.atan2(tx,tz))>.83
const lower=!!seatHeight&&facing&&!giveWay
p.sit=lower?Math.min(1,(p.sit||0)+pedDt*1.89):Math.max(0,(p.sit||0)-pedDt*2.03)
const seated=smooth(0,1,p.sit)
if(seated)sitDrop=((p.seatHeight||.042)-residentUnit*.098)*seated
if(walking){
 const target=stride<1e-6?(p.heading??Math.atan2(tx,tz)):stride<.14?Math.atan2(v.x-p.v.x,v.z-p.v.z):Math.atan2(tx,tz)
 const prev=p.heading??target,turn=target-prev
 p.heading=stride>.14?target:prev+Math.max(-6*pedDt,Math.min(6*pedDt,Math.atan2(Math.sin(turn),Math.cos(turn))))
 tx=Math.sin(p.heading);tz=Math.cos(p.heading)
}else{
 // Ease into the resting direction when a walker stops in a park.
 if(p.heading!=null&&v.distanceTo(p.v)<.14){
  const delta=Math.atan2(tx,tz)-p.heading
  p.heading+=Math.max(-4*pedDt,Math.min(4*pedDt,Math.atan2(Math.sin(delta),Math.cos(delta))))
  tx=Math.sin(p.heading);tz=Math.cos(p.heading)
 }else p.heading=null
}
if(stride>.14||!walking){
 if(!walking&&p.leftFoot&&v.distanceTo(p.v)<.14)p.settle={time:0,gait:p.gait,bob:p.bob,leftFoot:p.leftFoot,rightFoot:p.rightFoot}
 p.leftFoot=p.rightFoot=null;p.gait=0
}else p.gait=((p.gait??0)+stride/stepLength)%2
// Transfer weight before the outside leg overextends on a corner.
if(walking){
 const right=p.gait>=1,anchor=right?p.rightFoot:p.leftFoot
 if(anchor?.support&&stride>0){
  const offset=(right?1:-1)*.022*residentUnit
  const distance=Math.hypot(anchor.x-v.x-offset*tz,anchor.z-v.z+offset*tx)
  const twist=Math.cos(p.heading-anchor.yaw)
  if(distance>.069*residentUnit||twist<.58)p.gait=right?0:1
 }
}
if(walking||v.distanceTo(p.v)>.14)p.settle=null
if(p.settle&&(p.settle.time+=pedDt)>=.22)p.settle=null
const rest=p.settle?1-smooth(0,.22,p.settle.time):0
p.v.copy(v)
if(inPark&&p.parkTrip?.dog&&!p.passage)Parkland.pacePet(d,p,tx,tz,walking,pedDt)
if(through){if(atDoor&&accepted&&!giveWay)Thresholds.commit(p)}
else if(!giveWay&&accepted&&wasMoving&&!p.enRoute&&p.finished===phaseId&&!driver&&!inCafe){
 const end=meta?.gates?.[1]
 const terrace=lotK===5&&phaseId===1&&p.visit==='В кафе'&&walkers.seat(p,k,4,false)>=0
 if(!terrace&&end&&Math.hypot(v.x-end.point.x,v.z-end.point.z)<.145)Thresholds.start(d,p,k,false,end)
}
const distance=inStreet?(v.x-inStreet.x)**2+(v.z-inStreet.z)**2:0
const close=zoom>520&&d===current()&&distance<96,swing=walking?Math.cos(pi*p.gait):0
// Keep solving foot contacts when offscreen, so a camera pan
// cannot interrupt a stride or alter a pedestrian's next turn.
const draw=distance<676&&(!inside||inside(v.x,v.y+.12,v.z,avatar.castShadow&&distance<56?1.28:.44))
if(draw&&close&&contact.count<contact.instanceMatrix.count){
 detailMatrix.makeScale(.085*residentUnit,1,.067*residentUnit).setPosition(v.x,v.y+.002,v.z).premultiply(d.root.matrix)
 contact.setMatrixAt(contact.count++,detailMatrix)
}
const idle=.0064+.00082*Math.sin(simTime*(1.716+(i%5)*.084)+i)
const amplitude=smooth(.032,.131,stride/Math.max(.012,pedDt))*1.0
p.energy=(p.energy??amplitude)+(amplitude-(p.energy??amplitude))*(1-Math.exp(-10*pedDt))
const bob=p.bob=walking?.0031+.0039*(1-swing*swing)*(.366+.634*p.energy):rest?idle+(p.settle.bob-idle)*rest:idle
qtn.setFromAxisAngle(up,Math.atan2(tx,tz))
function part(lx,ly,lz,w,h,l,c,pitch=0,roll=0,slot=0){
 const scale=residentUnit,ox=lx*tz+lz*tx,oz=-lx*tx+lz*tz
 vPos.set(v.x+ox*scale,v.y+ly*scale+sitDrop,v.z+oz*scale)
 vScl.set(w*scale,h*scale,l*scale)
 mt.compose(vPos,pitch||roll?jointRotation.setFromAxisAngle(roll?residentRoll:jointAxis,roll||pitch).premultiply(qtn):qtn,vScl)
 if(slot&&portrait)StreetPeople.bodyPart(avatar,slot,mt,color.set(c))
 else{avatar.setMatrixAt(count,mt);avatar.setColorAt(count++,color.set(c))}
}
function limb(x,y,z,length,width,pitch,tint){
 part(x,y-Math.cos(pitch)*length*.5,z-Math.sin(pitch)*length*.5,width,length+.012,width,tint,pitch,0,7)
}
const {woman,style,outfit,accessory,side:dir,width,face,brow,skin,hair,accent,pants}=p.look
const coat=i===following?'#ffd554':p.look.coat,near=close&&zoom>1400&&distance<17
const chest=width*(woman?.077:.084),jaw=face*(woman?.072:.076),ink='#271e30'
const occupation=p.pose=inPark&&!p.grip&&!walking&&!p.passage&&(seated>.939||(p.leisure==='seed'||p.leisure==='photo')&&!p.parkTrip?.seat)?p.leisure:
 p.fuelTrip&&phaseId===2&&moving&&!p.grip&&!p.passage?'logs':
 phaseId===2&&moving&&!p.grip&&!p.passage&&p.errand&&['medicine','bread','coffee','fruit'].includes(p.errand.kind)?p.errand.kind:
 Climate.state.rain>.263&&moving&&!inCafe&&!p.passage&&!p.grip&&!p.parkTrip?.dog&&!p.child&&p.serial%4!==0?'umbrella':null
if(p.errand&&moving&&!p.passage&&p.status!=='Пропускает транспорт')p.status=phaseId===1?p.errand.walk:phaseId===2?p.errand.back:p.status
if(p.fuelTrip&&moving)p.status=phaseId===1?'Идёт за дровами':phaseId===2?'Несёт дрова домой':p.status
// A passing glance and nod require mutual visibility. People reading,
 // negotiating a door or moving in a vehicle keep doing what they were doing.
if(inStreet&&draw&&distance<.41&&!through&&!p.grip&&!occupation&&!inCafe&&!p.parkTrip?.dog&&!StreetPlay.state?.driving){
 const dx=inStreet.x-v.x,dz=inStreet.z-v.z
 const angle=Math.atan2(dx*tz-dz*tx,dx*tx+dz*tz)
 if(distance<.125&&Math.abs(angle)<.933&&simTime>(p.nextHello??-1)&&!p.passage){
  p.greetAt=simTime;p.nextHello=simTime+8.6+i%7
 }
 const t=simTime-(p.greetAt??-6)
 const amount=smooth(0,.31,t)*(1-smooth(1.13,1.79,t))
 p.see=amount*Math.max(-.813,Math.min(.813,angle))
 p.nod=(p.look.sociable>1?1:0)*amount*Math.sin(smooth(.25,1.05,t)*pi)
}else if(p.see||p.nod){
 p.see*=Math.exp(-pedDt*8);p.nod*=Math.exp(-pedDt*8)
}
const portrait=draw&&close&&inStreet&&distance<(StreetLens.lite?5:16)&&
 StreetPeople.portrait(avatar,p,v,tx,tz,sitDrop,residentUnit,bob,coat,i,near&&distance<3.64)
if(draw&&occupation&&close){
 if(portrait)Neighbours.hands(avatar,p,v,tx,tz,sitDrop,residentUnit,bob,occupation,simTime)
 else if(zoom>905)Neighbours.simple(avatar,p,v,tx,tz,sitDrop,residentUnit,bob,occupation,simTime)
 if(occupation==='seed')Neighbours.flock(avatar,p,v,tx,tz,simTime,inStreet)
}
const natural=!!inStreet
const sleeve=portrait?chest*.413:natural?chest*.405+.004:chest*.5+.011
const dog=close&&inPark&&p.parkTrip?.dog&&!p.passage
function suit(x,y,z,w,h,l,c,roll=0){part(x,y+bob,z,w,h,l,c,0,roll)}
if(draw&&!portrait&&natural){
 const h=p.child?1.21:p.pupil?1.085:1
 suit(0,.159,0,.841*chest,outfit===2?.13:.108,.052,coat)
 suit(0,.246,.004,.039*face*h,.049*h,.043*h,skin)
 suit(0,.264,-.002,.044*face*h,.024*h,.047*h,p.child||p.look.hat===1?coat:hair)
 if(close){
  suit(0,.219,0,.021,.026,.022,skin)
  suit(0,.116,0,.82*chest,.027,.054,pants)
  suit(0,.202,0,.046,.018,.046,accent)
  if(accessory===2||p.child)suit(0,.161,-.032,.051,.081,.033,'#694731')
  if(accessory===3)suit(0,.246,.025,.032,.009,.005,ink)
 }
}else if(draw&&!portrait){
 suit(0,.154,0,chest,outfit===2?.126:.104,.064,coat)
 suit(0,.244,.003,jaw,.078,.075,skin)
 suit(0,.278,-.004,jaw+.015,style===3?.049:.036,.088,hair)
}
if(draw&&close&&!portrait&&!natural){
 suit(0,.21,0,.036,.047,.037,skin)
 suit(0,.246,-.028,jaw+.009,.063,.045,hair)
 suit(0,.2,0,chest+.009,outfit===0?.035:.022,.076,outfit===0?coat:accent)
 suit(0,.109,0,chest+.002,.036,.061,pants)
 if(outfit===1||outfit===2)suit(0,outfit===1?.121:.103,0,chest+.019,outfit===1?.028:.05,.078,coat)
 if(outfit===3)suit(0,.152,.028,.035,.084,.014,accent)
 if(outfit===4)suit(0,.182,-.027,chest+.011,.065,.056,accent)
 if(woman&&style===0){
  suit(-dir*.039,.25,-.01,.028,.071,.048,hair,-dir*.16)
  suit(dir*.035,.258,-.01,.022,.046,.049,hair)
 }
 if(style===0||woman&&style===1){
  suit(-dir*.017,.286,.027,.07,.048,.056,hair,-dir*.42)
  suit(-dir*.043,.28,.036,.037,.039,.037,hair,dir*.49)
 }
 if(woman){
  if(style===1||style===5)suit(0,.238,-.044,.092,style===1?.077:.118,.055,hair)
  if(style===2||style===6){
   suit(0,.289,-.04,.032,.03,.03,accent)
   suit(0,.303,-.052,.058,.054,.057,hair)
   if(style===6)suit(0,.257,-.069,.046,.09,.043,hair,-.16)
  }
  if(style===4){
   suit(.018,.277,.021,.054,.033,.046,hair,-.32)
   suit(-.022,.275,.014,.045,.031,.049,hair,.39)
  }
  if(style===4)for(let j=0;j<4;j++)suit(dir*(.036+j*.006),.239-j*.021,-.026+j*.013,.033-j*.003,.031,.034,j===3?accent:hair)
 }else if(style===1){
  suit(0,.28,.029,.081,.026,.044,hair,dir*.13)
  suit(dir*.032,.268,.025,.022,.039,.035,hair,dir*.4)
 }else if(style===6){
  suit(0,.295,-.036,.044,.043,.046,hair)
  suit(0,.275,.012,.077,.034,.066,hair)
 }else if(style===2)suit(0,.287,.019,.075,.039,.061,hair,dir*.23)
 if(style===3)for(let j=-1;j<=1;j++)suit(.032*j,.292-.013*Math.abs(j),0,.052,.05,.078,hair)
 if(style===7){
  suit(0,.288,-.004,.095,.05,.095,coat)
  suit(0,.273,0,.1,.019,.098,accent)
 }
 if(accessory===0||accessory===1){
  suit(0,.151,.034,.014,.13,.012,accent,dir*.64)
  suit(dir*(sleeve-.012),.111,.031,.046,.049,.039,'#30555b')
  suit(dir*(sleeve-.012),.124,.049,.047,.019,.009,'#659b91')
 }else if(accessory===2)suit(0,.151,-.045,.07,.084,.038,'#884b39')
 if(near){
  if(p.child||p.look.hat===1){
   suit(0,.294,-.007,.105,.039,.103,accent)
   suit(0,.282,.049,.095,.012,.062,coat)
   suit(0,.317,-.005,.018,.013,.018,coat)
  }else if(p.look.hat===2&&style!==3){
   suit(0,.289,0,.131,.012,.129,'#eaba70')
   suit(0,.308,0,.089,.038,.086,'#f6d594')
   suit(0,.303,0,.093,.011,.091,coat)
  }
  if(p.look.pattern===0||p.child){
   for(let j=0;j<2;j++)suit(0,.134+.028*j,0,chest+.003,.011,.068,accent)
  }else if(p.look.pattern===1){
   suit(-.018,.164,.034,.026,.023,.006,accent)
   suit(0,.156,.034,.005,.091,.006,ink)
  }
  suit(0,.241,.041,.014,.016,.019,skin)
  suit(0,.228,.038,.018,.004,.006,'#843e3c',dir*.08)
  suit(.023,.179,.032,.009,.009,.005,'#94ffda')
  if(accessory===3)suit(0,.25,.044,.021,.004,.004,ink)
  if(!woman&&style===5)suit(0,.218,.021,.062,.025,.047,hair)
 }
}
for(let m of [-1,1]){
 const x=m*(portrait?(woman?.0144:.0156):natural?.018:.022),phase=(p.gait+(m>0?1:0))%2
 // One half-cycle supports the body. Hold the sole in tile coordinates,
 // including through a change of heading. The other leg clears the pavement.
 const side=m>0?'rightFoot':'leftFoot'
 let foot=p[side]
 const step=stepLength,unit=residentUnit
 let ankleZ=0,ankleX=x,lift=0,yaw=Math.atan2(tx,tz),roll=0
 if(walking){
  const stance=phase<1
  if(!foot||foot.support!==stance){
   const reach=stance?.5-phase:-.5-(phase-1)
   // Start the swing at the last actual contact, also on curved paths.
   if(foot&&!stance)foot.support=false
   else foot=p[side]={support:stance,yaw,x:v.x+unit*x*tz+step*reach*tx,z:v.z-unit*x*tx+step*reach*tz}
  }
  const u=stance?0:phase-1
  const blend=u*u*(3-2*u)+.48*u*u*(1-u)*(1-u)
  yaw=foot.yaw+blend*Math.atan2(Math.sin(yaw-foot.yaw),Math.cos(yaw-foot.yaw))
  const fwd=step*(1.5-u)
  const fx=(foot.x-v.x)*(1-blend)+(unit*x*tz+tx*fwd)*blend
  const fz=(foot.z-v.z)*(1-blend)+(-unit*x*tx+tz*fwd)*blend
  ankleX=(fx*tz-fz*tx)/unit
  ankleZ=(fx*tx+fz*tz)/unit
  const arc=Math.sin(pi*u)**2
  lift=.012*arc*(1.22-.44*u)
  roll=arc*(.065+.29*Math.sin(2*pi*u))
  foot.poseX=ankleX;foot.poseZ=ankleZ;foot.lift=lift;foot.roll=roll;foot.angle=yaw
 }else if(rest){
  const last=p.settle[side]
  if(last){
   ankleX+=(last.poseX-x)*rest;ankleZ=last.poseZ*rest
   lift=last.lift*rest;roll=last.roll*rest
   yaw+=Math.atan2(Math.sin(last.angle-yaw),Math.cos(last.angle-yaw))*rest
  }
 }
 if(!draw)continue
 const hip=(natural?.126-.021*seated:.105)+bob,half=natural?.0616:.0535
 // Preserve contact through the outer arc of a turn. Soften knee extension.
 if(seated){
  ankleZ=blend(ankleZ,.059+.003*m,seated);ankleX+=m*.004*seated
  lift*=1-seated;roll*=1-seated
 }
 if(portrait&&treads&&!seated&&distance<6.25){
  const ax=v.x+unit*(ankleX*tz+ankleZ*tx),az=v.z+unit*(ankleZ*tz-ankleX*tx)
  const rise=(treads(ax,az,v.y)-v.y)/unit
  // The standing leg keeps its tread. Ease the free leg over each nosing.
  if(rise)lift+=Math.max(-.021,Math.min(.033,rise))*(foot?.support?1:1-.62*Math.min(1,lift/.012))
 }
 let dx=ankleX-x, dz=ankleZ, drop=hip-.0115+sitDrop/unit-lift

 // Limit the free leg during sharp changes in heading. The planted foot
 // remains anchored, including at low frame rates.
 if(!foot?.support){
  const radius=Math.sqrt(Math.max(0,(half*2+.001)**2-drop**2))
  const scale=Math.min(1,radius/(Math.hypot(dx,dz)||1))
  dx*=scale;dz*=scale
  ankleX=x+dx;ankleZ=dz
 }
 const reach=Math.hypot(dx,drop,dz)
 const bend=Math.sqrt(Math.max(.000018,half*half-reach*reach*.25))
 // Forward knee pole projected perpendicular to hip -> ankle.
 const radial=Math.hypot(dx,drop)
 const kx=dx*.5-bend*dx*dz/(reach*radial)
 const ky=-drop*.5+bend*drop*dz/(reach*radial)
 const kz=dz*.5+bend*radial/reach
 function bone(ax,ay,az,bx,by,bz,width){
  const cx=x+(ax+bx)*.5,cz=(az+bz)*.5
  vPos.set(v.x+unit*(cx*tz+cz*tx),v.y+unit*(hip+(ay+by)*.5)+sitDrop,v.z+unit*(cz*tz-cx*tx))
  vScl.set(ax-bx,ay-by,az-bz)
  const len=vScl.length()
  jointRotation.setFromUnitVectors(up,vScl.normalize()).premultiply(qtn)
  vScl.set(width*unit,(len+.009)*unit,width*unit)
  mt.compose(vPos,jointRotation,vScl)
  if(portrait)StreetPeople.bodyPart(avatar,ay===0?5:6,mt,color.set(pants))
  else{avatar.setMatrixAt(count,mt);avatar.setColorAt(count++,color.set(pants))}
 }
 if(!close){bone(0,0,0,dx,-drop,dz,.034);continue}
 bone(0,0,0,kx,ky,kz,portrait?(woman?.026:.029):natural?.032:.033)
 bone(kx,ky,kz,dx,-drop,dz,portrait?(woman?.0216:.0235):natural?.025:.029)
 // Rotate both layers around the ankle, not around separate shoe centres.
 const relative=yaw-Math.atan2(tx,tz),sn=Math.sin(relative),cs=Math.cos(relative)
 qtn.setFromAxisAngle(up,yaw)
 const c=Math.cos(roll),r=Math.sin(roll)
 const shoeZ=.006*c
 part(ankleX+sn*shoeZ,hip-drop+.006*r,ankleZ+cs*shoeZ,natural?.021:.038,.021,natural?.044:.054,natural&&outfit===2?'#503c31':ink,roll,0,8)
 if(near){
  if(foot)foot.soleIndex=count
  const soleZ=shoeZ-.008*r
  part(ankleX+sn*soleZ,hip-drop-.008*c+.006*r,ankleZ+cs*soleZ,natural?.0215:.039,.006,natural?.0445:.055,natural&&outfit===2?'#372321':'#f6e6ca',roll)
  if(portrait&&distance<1.56){
   const toe=.012*c+.005*r
   part(ankleX+sn*toe,hip-drop+.007*c+.009*r,ankleZ+cs*toe,.019,.007,.012,p.look.pattern===2?accent:'#887e71',roll)
  }
 }
 qtn.setFromAxisAngle(up,Math.atan2(tx,tz))
 if(occupation&&portrait)continue
 const speaking=!walking&&p.status==='Беседует в парке'&&m===(i%2?1:-1)&&Math.sin(simTime*1.253+((p.meetSlot??i)%2)*pi)>-.28
 const gesture=speaking?smooth(0,.74,(p.benchUntil||0)-simTime)*smooth(-.5,.8,Math.sin(simTime*2.21+i*3.08)):
  m===1&&!dog&&!p.grip&&!occupation&&!seated&&p.look.sociable===4?(p.nod||0)*.78:0
 const coffee=inCafe&&position>=0&&m===1&&seated>.51
 const pace=(simTime+3.7*i)%15
 const sip=coffee?smooth(.59,1,seated)*(smooth(1.7,2.56,pace)-smooth(3.51,4.65,pace)):0
 const arm=dog&&m===1?-.42-.074*Math.sin(p.gait*pi):(walking?Math.cos(pi*p.gait-.18)*(.52+.48*p.energy):rest?rest*Math.cos(pi*p.settle.gait-.18):0)*-m*.32-.43*gesture-seated*(.424+.042*Math.sin(simTime*1.32+i))-sip*.576
 const socketY=(portrait?.208:.189)+bob,upper=portrait?.054:.048,lower=portrait?.051:.047
 const elbow=arm-.16+.10*arm-1.12*gesture-.792*seated-.674*sip,ey=socketY-upper*Math.cos(arm),ez=-upper*Math.sin(arm)
 const handX=sleeve*m-.017*sip,handY=ey-lower*Math.cos(elbow),handZ=ez-lower*Math.sin(elbow)
 const grip=p.grip
 if(grip&&m===grip.side){
  const w=grip.weight,sx=sleeve*m,sy=socketY
  const gx=(grip.target.x-v.x)/unit,gz=(grip.target.z-v.z)/unit
  const hand=V(handX,handY,handZ).lerp(V(gx*tz-gz*tx,(grip.target.y-v.y-sitDrop)/unit,gx*tx+gz*tz),w)
  const shoulder=V(sx,sy,0),to=hand.clone().sub(shoulder)
  const reach=Math.max(.00001,to.length())
  to.divideScalar(reach)
  // A small shoulder lean covers unusually high latches. Keep both arm
  // bones bounded instead of stretching a hand through the building.
  shoulder.addScaledVector(to,Math.min(.027,Math.max(0,reach-(portrait?.104:.096))))
  const len=Math.min(portrait?.108:.1,hand.distanceTo(shoulder))
  hand.copy(shoulder).addScaledVector(to,len)
  const pole=V(.6*m,-1,-.2).projectOnPlane(to).normalize()
  const bend=shoulder.clone().lerp(hand,.51).addScaledVector(pole,Math.sqrt(Math.max(0,(portrait?.054:.05)**2-len*len*.25)))
  const segment=(a,b,r,tint)=>{
   const bx=(a.x+b.x)*.5,by=(a.y+b.y)*.5,bz=(a.z+b.z)*.5
   vPos.set(v.x+unit*(bx*tz+bz*tx),v.y+unit*by+sitDrop,v.z+unit*(bz*tz-bx*tx))
   vScl.copy(a).sub(b)
   const length=vScl.length()
   jointRotation.setFromUnitVectors(up,vScl.normalize()).premultiply(qtn)
   vScl.set(r*unit,(length+.008)*unit,r*unit)
   mt.compose(vPos,jointRotation,vScl)
   if(portrait)StreetPeople.bodyPart(avatar,7,mt,color.set(tint))
   else{avatar.setMatrixAt(count,mt);avatar.setColorAt(count++,color.set(tint))}
  }
  segment(shoulder,bend,portrait?(woman?.020:.022):natural?.025:.032,coat)
  segment(bend,hand,portrait?.017:natural?.019:.026,outfit===3?skin:coat)
  grip.index=count
  part(hand.x,hand.y,hand.z,natural?.016:.026,.026,natural?.019:.025,skin)
 }else{
  limb(sleeve*m,socketY,0,upper,portrait?(woman?.020:.022):natural?.024:.032,arm,coat)
  limb(sleeve*m,ey,ez,lower-.002,portrait?(outfit===3?.014:.017):natural?.019:.026,elbow,outfit===3?skin:coat)
  if(portrait&&distance<3.64){
   const wrist=outfit===3?skin:p.look.pattern===5?accent:coat
   part(sleeve*m-.014*sip,ey-(lower-.007)*Math.cos(elbow),ez-(lower-.007)*Math.sin(elbow),portrait?.014:.018,.008,portrait?.015:.019,wrist,elbow,0,portrait?7:0)
   part(handX-.005*m,handY+.002,handZ+.007,.007,.014,.008,skin,elbow-.36)
  }
  if(portrait&&distance<2.34){
   // A palm and loosely curled fingers follow the swinging forearm.
   const t=elbow*.83
   part(handX,handY+.002,handZ,.011,.017,.016,skin,t)
   for(let j=-1;j<=2;j++){
    const offset=(j-.5)*.00348,reach=.0086-Math.abs(offset)*.37
    part(handX-.0013*m,handY-reach*Math.cos(t)-offset*Math.sin(t),handZ-reach*Math.sin(t)+offset*Math.cos(t),.0053,.013-.0014*Math.abs(j),.00392,skin,t,.13*m)
   }
  }else part(handX,handY,handZ,natural?.013:.023,.025,natural?.016:.025,skin,natural?elbow*.72:0)
 }
 if(dog&&m===1){
  Parkland.companion(avatar,p,tx,tz,walking,vPos)
  if(p.dogPosition&&contact.count<contact.instanceMatrix.count){
   const v=p.dogPosition
   detailMatrix.makeScale(.053,1,.048).setPosition(v.x,v.y+.002,v.z).premultiply(d.root.matrix)
   contact.setMatrixAt(contact.count++,detailMatrix)
  }
 }
 if(near&&coffee){
  const x=handX-.012
  part(x,handY+.004,handZ,.034,.039,.035,'#fff0ca',-.31*sip)
  part(x,handY+.023,handZ-.006*sip,.026,.004,.027,'#6c3623',-.31*sip)
 }else if(m===1&&near&&!occupation&&!inCafe&&!p.parkTrip?.friend&&seated>.84&&i%3===1){
   // A small open book follows the hands after the reader has settled.
   for(const side of [-1,1]){
    part(side*.026,.134+bob,.078,.053,.068,.008,'#793c28',-.758)
    part(side*.026,.139+bob,.073,.047,.063,.005,'#fff0c4',-.758)
   }
  }
 if(portrait)continue
 suit(.016*m,.249,.038,.009,.013,.008,ink)
 if(woman&&(style===1||style===5||style===7))suit(.038*m,.24,-.004,.02,style===5?.099:.063,.051,hair)
 if(style===3)suit(.041*m,.256,-.012,.028,.054,.056,hair)
 if(woman&&style===3)suit(.043*m,.236,-.019,.032,.043,.044,hair)
 if(near){
  suit(jaw*.5*m,.242,0,.012,.019,.015,skin)
  suit(.016*m,.26,.037,.017,.004,.007,hair,brow*m)
  if(accessory===3){
   suit(.017*m,.249,.042,.03,.025,.004,ink)
   suit(.017*m,.249,.045,.023,.018,.003,'#87b7c4')
  }
  if(woman&&accessory===4)suit(jaw*.51*m,.23,.003,.007,.014,.008,accent)
  if(accessory===2)suit(.027*m,.161,.026,.012,.082,.014,'#884b39')
 }
}
}
StreetPeople.finish(avatar)
streetBatch(avatar,count)
if(avatar.pack)for(const m of avatar.pack.kit)streetBatch(m)}
const drawBlocks=blockWorld()
function resize(){
let w=innerWidth,h=innerHeight;mobile=w<=980||h<=590
renderer.setPixelRatio(Math.min(devicePixelRatio,StreetLens.lite?1:handheld?1.65:1.35));renderer.setSize(w,h,false)
if(typeof CityAtmosphere!=='undefined')CityAtmosphere.resize(w,h)
// The galaxy is an immutable, embedded image. The chart drawn on top
// is independent of the lifetime of any canvas or WebGL context.
dirty=true}
function camera(){
let w=innerWidth,h=innerHeight
dx=mobile?w*.49:(w+(side.hidden?0:264))/2;dy=mobile&&!side.hidden?h*.39:h*.49
// Center the whole electrical overlay in the uncovered portion of the
// display, including after rotation or a tap on the next disconnected lot.
if(GridDesk.active){
 if(w<=760&&(h>560||h>=w))dy=h*.323
 else if(w<1010)dx=(w+(h<=560?282:350))*.5
}
let inset=smooth(.14,.42,zoom)
dx=w/2+(dx-w/2)*inset;dy=h/2+(dy-h/2)*inset+h*.28*directorTilt*smooth(900,5000,zoom)
scale=Math.min((mobile?w:w-260)*.414,h*(mobile?.295:.365))*zoom/R
tilt=Math.min(1.37,.43*smooth(70,220,zoom)+.36*smooth(200,470,zoom)+(following>=0&&streetCam?.33:0)+directorTilt*smooth(300,1050,zoom))
basis()
if(directorAnchor){
 // Offset the orthographic bounds by the projected height of the street.
 dx=w*.5
 dy=h*.5+(directorAnchor.length()-R)*Math.sin(tilt)*scale
}
// In orthographic view distance has no effect on magnification. Keep
// the view-space origin close to the street so the 24-bit depth buffer
// can distinguish a window, mullion and sign only millimetres apart.
// Include the far ground under both the normal and the low tracking shot.
const streetDepth=zoom>55
const cameraRange=streetDepth?Math.min(2200,Math.max(46,26+Math.max(w,h)/scale*(.64+Math.tan(tilt)))):9000
cam.position.copy(center).multiplyScalar(R+cameraRange*Math.cos(tilt)).addScaledVector(north,-cameraRange*Math.sin(tilt))
cam.up.copy(north);cam.lookAt(target.copy(center).multiplyScalar(R))
Object.assign(cam,{left:-dx/scale,right:(w-dx)/scale,top:dy/scale,bottom:(dy-h)/scale,
 near:streetDepth?.5:zoom<4?10:6000,far:streetDepth?cameraRange*2.4:zoom<4?24000:11200})
cam.updateProjectionMatrix();cam.updateMatrixWorld()
sun.position.copy(target).addScaledVector(center,63).addScaledVector(north,-22).addScaledVector(right,-41);sun.target.position.copy(target);sun.target.updateMatrixWorld()
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false
}
function screenPos(v){let a=v.clone().multiplyScalar(R).project(cam);return [(a.x+1)*innerWidth/2,(1-a.y)*innerHeight/2]}
function ground(x,y){
ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},cam)
let a=ray.ray.intersectSphere(new T.Sphere(V(),R),V());return a?.normalize()}
function hitCell(v){
let best=currentCell,max=best.v.dot(v)
if(max<.9997)for(let c of cells){let d=c.v.dot(v);if(d>max){max=d;best=c}}
for(let t=0;t<5;t++){
let x=localPoint(best,v),idx=best.pts.findIndex((p,j)=>{
let a=localPoint(best,p),b=localPoint(best,best.pts[(j+1)%best.pts.length])
return (b.z-a.z)*(x.x-a.x)-(b.x-a.x)*(x.z-a.z)>1e-7})
if(idx<0)break;best=best.near[idx]}
return best}
function activate(c){
if(currentCell===c)return
currentCell=c;following=selected=-1;hideMark()
if(c.r>=0){region=c.r;id=c.id}
panel()
let f=c.r>=0&&current()?.fleet
if(f&&f.day===cur().day)bindFleet(current())
else{crowd=null;people=[];vehicles=[];crowdTileId=-1}}
let lastLabelsMs=0,wasZoomingFast=false,lastLabelSig=''
function labels(force=true){
$('#all').textContent=zoom>=.14&&zoom<2?'Система':'Селена'
$('#distance').textContent=zoom<.14?'Система':zoom<3?'Планета':zoom<12?'Страны':zoom<50?'Области':zoom<150?'Города':zoom<480?'Районы':'Улицы'
$('#depth').value=Math.log(zoom);$('#factor').textContent=zoom<.65?'1/'+Math.round(1/zoom):(zoom<10?zoom.toFixed(1):Math.round(zoom))+'×'
let now=performance.now()
if(!force&&now-lastLabelsMs<120)return
lastLabelsMs=now
let used=[],items=[]
function text(v,n,cls=''){
if(v.dot(center)<.42)return
let [x,y]=screenPos(v);if(x<26||x>innerWidth-26||y<68||y>innerHeight-79||(!mobile&&!side.hidden&&x<306&&y>120&&y<innerHeight-120))return
if(used.some(p=>Math.abs(x-p[0])<(zoom>6&&zoom<48?158:116)&&Math.abs(y-p[1])<(zoom>6&&zoom<48?69:38)))return
used.push([x,y]);items.push([x,y,n,cls])}
if(zoom<140&&currentCell.r>=0&&!E.owner(s,id))text(currentCell.v,nameOf(id),'pin')
if(zoom<5.5)groups.forEach((r,i)=>text(r[0].v,nation(i)))
else if(zoom<260)for(let g of groups){if(g[0].v.dot(center)<.64)continue;for(let c of g)if(c!==currentCell&&c.v.dot(center)>1-6/zoom**2)text(c.v,(ownId(c.id)?'★ ':'• ')+nameOf(c.id),ownId(c.id)?'mine':'')}
let sig=items.map(([x,y,n,cls])=>Math.round(x/2)+','+Math.round(y/2)+','+n+','+cls).join('|')
if(sig===lastLabelSig)return
lastLabelSig=sig
let el=$('#labels');el.innerHTML=''
for(let [x,y,n,cls] of items){
let b=document.createElement('span');b.style.left=x+'px';b.style.top=y+'px';b.textContent=n;b.className=cls
if(cls==='pin'){b.style.pointerEvents='none';b.style.cursor='pointer';b.onclick=()=>travel(id,260);b.onwheel=e=>wheel(Math.exp(Math.max(-.5,Math.min(.5,-e.deltaY*.0035))),dx,dy)}
el.append(b)}}
const ownId=i=>me()?.ids.includes(i)
let meshKey='',localIndex=new T.BufferAttribute(new Uint32Array(120000),1).setUsage(T.DynamicDrawUsage)
function cull(){
let depth=zoom<11?0:zoom<28?22:zoom<65?10:zoom<175?5:3
let key=depth?(currentCell.i+'_'+depth):'full'
if(meshKey===key)return
meshKey=key
if(!depth){globe.geometry.setIndex(null);globe.geometry.setDrawRange(0,Infinity);return}
let seen=new Set([currentCell]),queue=[currentCell],n=0
for(let i=0;i<depth;i++){
let next=[]
for(let c of queue){for(let j=0;j<c.pts.length*3;j++)localIndex.array[n++]=c.first+j
for(let t of c.near)if(!seen.has(t)){seen.add(t);next.push(t)}}
queue=next}
localIndex.needsUpdate=true;globe.geometry.setIndex(localIndex);globe.geometry.setDrawRange(0,n)}
let jobsQueue=[],lastTile=-1,landFocus=null
function lod(){cull();
fadeMap.value=smooth(6,32,zoom);let close=zoom>32
halo.visible=zoom<2.6;halo.material.uniforms.raySun.value=solarRay
national.material.opacity=1-smooth(55,100,zoom);shore.material.opacity=.65*(1-smooth(8,29,zoom))
local.material.opacity=.27*smooth(3,16,zoom)*(1-smooth(64,108,zoom))
roads.material.opacity=.16*smooth(9,21,zoom)*(1-smooth(30,66,zoom))
pins.material.opacity=smooth(3,13,zoom)*(1-smooth(34,70,zoom))
for(let o of [national,shore,local,roads,pins])o.visible=o.material.opacity>.005
if(zoom<=32){primeStreets(currentCell);if(currentCell.r>=0&&prepared.has(currentCell.id))primeStreets(currentCell.near.find(n=>n.r>=0&&!prepared.has(n.id)&&!cache.has(n.id)))}
drawBlocks(zoom);showLand(zoom);jobsQueue=[]
if(!close){for(let d of cache.values())d.root.visible=false;return}
let wanted=[],seen=new Set([currentCell]),front=[currentCell],depth=zoom>140?2:zoom>68?3:4
for(let n=0;n<=depth+1;n++){
let next=[]
for(let c of front){
let [x,y]=screenPos(c.v),b=75*scale
if(c.r>=0&&x>-b&&y>-b&&x<innerWidth+b&&y<innerHeight+b)wanted.push(c)
for(let p of c.near)if(!seen.has(p)){seen.add(p);next.push(p)}}
front=next}
wanted.sort((a,b)=>b.v.dot(center)-a.v.dot(center))
let max=handheld?(zoom>145?9:16):zoom<42?14:zoom<62?22:20
wanted=wanted.slice(0,max)
if(currentCell.r>=0&&!wanted.includes(currentCell))wanted.unshift(currentCell)
if(zoom>68)for(let c of currentCell.near){
 if(c.r<0||wanted.includes(c))continue
 // A parcel at the edge can be visible long after its district centre leaves the screen.
 if(currentCell.roadLinks?.has(c.id)||StreetPlay.state){wanted.push(c);continue}
 // A ship may fill the screen while both the district and its coast are out of frame.
 if(currentCell.r<0&&c.near[shoreIndex(c)]===currentCell&&(cache.get(c.id)?.portBounds||s.towns[c.id]?.lots.some(b=>b[0]===28))){wanted.push(c);continue}
 const points=c.pts.map(screenPos),pad=32*scale
 if(!points.every(([x])=>x< -pad)&&!points.every(([x])=>x>innerWidth+pad)&&
    !points.every(([,y])=>y< -pad)&&!points.every(([,y])=>y>innerHeight+pad))wanted.push(c)
}
let wantSet=new Set(wanted);viewMatrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
for(let d of cache.values()){
d.root.visible=wantSet.has(d.c)&&districtInView(d)
if(d.root.visible){
let show=zoom>66&&!!d.buildings&&!d.inProgress;d.dot.visible=zoom<=66;if(d.buildings)d.buildings.visible=show&&blocksInView(d);if(d.woodsGroup)d.woodsGroup.visible=show;d.signs.visible=zoom>290&&ownId(d.c.id)}}
if(cache.size>(handheld?28:64)){
let hidden=[...cache.values()].filter(d=>!d.root.visible).sort((a,b)=>a.c.v.dot(center)-b.c.v.dot(center))
for(let d of hidden){if(cache.size<=(handheld?28:64))break;drop(d)}}
for(let [i,c] of wanted.entries()){
let d=cache.get(c.id)
if(!d)jobsQueue.push([c,0])
else{
if(zoom>66&&i<(handheld?7:12)&&d.root.visible&&!d.buildings)jobsQueue.push([c,1])
if(d._needsSync)jobsQueue.push([c,2])}
if(zoom>66&&i<(handheld?7:12)&&!d)jobsQueue.push([c,1])}
jobsQueue.sort(([a,u],[b,v])=>(u-v)*10+(a===currentCell?-22:0)-(b===currentCell?-22:0))
primeStreets(wanted.find(c=>!cache.has(c.id)&&!prepared.has(c.id)))}
let activeJob=null
function* prepareTile(c,k,d){
const streaming=!!StreetPlay.state?.ready&&c!==currentCell
if(!k&&!d){
let tile=yield* districtSteps(c,null,0,streaming)
if(tile){tile.signs.visible=zoom>290&&ownId(c.id);if(c===currentCell)tile.pendingCrowd=true}
}else if(k===1&&d&&!d.buildings){
if(!d.woodsGroup)buildWoods(d)
yield
if(cache.get(c.id)===d&&!d.buildings){
let iter=modelSteps(d,streaming),step=iter.next()
d.inProgress=true;d.buildings.visible=false
while(!step.done){yield;step=iter.next()}
d.inProgress=false;d.bldBorn=performance.now();d.buildings.visible=zoom>66&&blocksInView(d)}
}else if(k===2&&d?._needsSync){
d._needsSync=false
yield* countryRing(d,null,null,null,d._meadow,d._streets,false)
if(d.woodsGroup)buildWoods(d)}}
// The map camera sits above the selected city. Its centre can be several
// hundred metres behind a moving driver. Stream against the real edges,
// including a crossing on foot or a reverse manoeuvre at a junction.
function streetLinks(){
 const trip=StreetPlay.state
 if(!trip?.ready||trip.d!==current()||Rooms.active)return
 const {d}=trip,p=trip.driving?trip.car:trip.player
 const look=trip.driving?(trip.speed<0?-1:1)*Math.min(12,4+Math.abs(trip.speed)*4):2.5
 const x=p.x+Math.sin(p.yaw)*look,z=p.z+Math.cos(p.yaw)*look
 const entries=[],viable=new Set([d.c])
 for(const [j,c] of d.c.near.entries()){
  if(c.r<0)continue
  const a=d.poly[j],b=d.poly[(j+1)%d.poly.length]
  const gap=segPointDist(a.x,a.z,b.x,b.z,p.x,p.z)
  const ahead=segPointDist(a.x,a.z,b.x,b.z,x,z)
  const tile=cache.get(c.id)
  if(tile)tile.streetEdge=gap<11?d.c:null
  // The perspective far plane is 36 district units. Preload ahead of
  // it, then keep the reverse view and both neighbours at a corner.
  if(Math.min(gap,ahead)>40)continue
  viable.add(c)
  entries.push({c,gap,rank:gap+.8*ahead})
 }
 // The map LOD queue covers an area centred on the municipal capital.
 // Drop requests beyond the driving horizon before spending time on
 // distant junctions, parcels and forests. Never cancel a live generator.
 for(let i=jobsQueue.length-1;i>=0;i--)if(!viable.has(jobsQueue[i][0]))jobsQueue.splice(i,1)
 for(const tile of cache.values())if(!viable.has(tile.c)){
  tile.root.visible=false;tile.streetEdge=null
 }
 entries.sort((a,b)=>a.rank-b.rank)
 let fleet=false,planting=false
 // Put the nearest ground job before any distant detailing. Leave the
 // generator's current slice intact unless the car is already at the seam.
 const priority=[]
 for(const tile of cache.values())if(tile!==d&&tile.streetIndex&&tile.streetEdge!==d.c)tile.streetIndex=null
 for(const {c,gap} of entries){
  let tile=cache.get(c.id)
  // A restored position can be less than one car length from the
  // border without any approach frames. Complete the far verge before
  // the first picture, also for a map tile with no models yet.
  if(gap<1.4&&(!tile?.buildings||tile.inProgress||!tile.gardens))tile=streetEdgeTile(c,true)
  else if(gap<5.5&&!tile?.woodsGroup)tile=streetEdgeTile(c,false)
  if(!tile){
   primeStreets(c)
   priority.push([c,0])
   continue
  }
  tile.root.visible=true;tile.dot.visible=false
  if(tile.woodsGroup)tile.woodsGroup.visible=true
  if(tile.buildings&&!tile.inProgress)tile.buildings.visible=true
  if(gap<11)tile.streetEdge=d.c
  if(!tile.buildings&&gap<35)priority.push([c,1])
  if(tile._needsSync&&gap<24)priority.push([c,2])
  if(!planting&&gap<23&&!tile.gardens&&tile.buildings&&!tile.inProgress){
   growGardens(tile,handheld?1.9:3)
   planting=true
  }
  if(!fleet&&gap<13&&!tile.fleet&&tile.buildings&&!tile.inProgress){
   spawnPeople(true,tile)
   fleet=true
  }
  if(gap<10.8&&tile.fleet&&tile.gardens&&!tile.inProgress)streetContact(tile)
 }
 for(let i=priority.length-1;i>=0;i--){
  const [c,k]=priority[i]
  if(activeJob?.c===c&&activeJob.k===k)continue
  const j=jobsQueue.findIndex(([other,kind])=>c===other&&k===kind)
  if(j>=0)jobsQueue.splice(j,1)
  jobsQueue.unshift(priority[i])
 }
 // Map exploration keeps a large working set. In a car this would hold
 // hundreds of MB of invisible meshes after just a few crossings. Keep
 // the whole first ring for U-turns and junctions. Reclaim one distant
 // district per frame, never the one a generation slice is writing to.
 const reserve=handheld?8:14
 if(cache.size>reserve){
  let farthest,score=Infinity
  for(const tile of cache.values()){
   if(tile.root.visible||tile.inProgress||tile.c===activeJob?.c||
      tile.c===d.c||d.c.near.includes(tile.c))continue
   const dot=tile.c.v.dot(d.c.v)
   if(dot<score){score=dot;farthest=tile}
  }
  if(farthest)drop(farthest)
 }
}
function streetContact(tile){
 if(!tile.streetIndex||tile.streetIndex.changed())tile.streetIndex=streetDistrict(tile)
 return tile.streetIndex
}
function streetEdgeTile(c,models){
 // A saved position or a jump straight to a gate may skip the entire
 // approach. Finish the same generator instead of building two copies.
 if(activeJob?.c===c&&(activeJob.k===0||models&&activeJob.k===1)){
  const job=activeJob;activeJob=null
  if(!job.d||job.d===cache.get(c.id))drain(job.iter)
 }
 const d=district(c)
 if(!d)return
 d.root.visible=true
 if(!models){if(!d.woodsGroup)buildWoods(d);return d}
 if(!d.buildings)drain(prepareTile(c,1,d))
 if(d.inProgress)return
 d.buildings.visible=true
 if(!d.gardens)growGardens(d)
 return d
}
function streetLanding(c){
 const d=streetEdgeTile(c,true)
 if(!d)return
 if(!d.fleet)spawnPeople(false,d)
 const index=streetContact(d)
 index.traffic()
 return {tile:d,index}
}
function processJob(dt=0,zoomingFast=false){
let until=performance.now()+(handheld?(zoomingFast?1.4:3):(zoomingFast?3.5:6))
if(!activeJob){
while(jobsQueue.length){
let [c,k]=jobsQueue[0],d=cache.get(c.id)
if(!k&&d||k===1&&d?.buildings||k===2&&!d?._needsSync){jobsQueue.shift();continue}
if(!k&&!prepared.has(c.id)&&!workerFailed){primeStreets(c);return}
if(zoomingFast&&k===2)return
jobsQueue.shift()
activeJob={c,d,k,iter:prepareTile(c,k,d)}
break}}
if(!activeJob)return
if(activeJob.d&&activeJob.d!==cache.get(activeJob.c.id)){activeJob=null;return}
do{if(activeJob.iter.next().done){activeJob=null;return}}while(performance.now()<until)}

function fly(v,z){
Departures.reset()
following=-1;zoomAt=null;flight={from:center.clone(),to:v.clone(),z0:zoom,z1:z,t:performance.now(),duration:Math.min(2100,620+center.angleTo(v)*850+Math.abs(Math.log(z/zoom))*122)};goal=z;dirty=true}
function travel(i,z=148){dlg.close();fly(byId.get(i).v,z)}
function wheel(f,x,y){
Departures.reset()
openingSelection=false
following=-1;flight=null;goal=Math.max(Math.exp(-8.3),Math.min(3600,goal*f))
if(zoom<140&&Math.hypot(x-dx,y-dy)<44){x=dx;y=dy}let hit=f>1&&goal>1.2&&zoom>1.2&&ground(x,y);zoomAt=hit?{v:hit,x,y}:null;dirty=true}
let zoomAt=null
// A stationary tile needs no matrix traversal when its entire footprint is offscreen.
let viewFrustum=new T.Frustum(),viewMatrix=new T.Matrix4(),tileMatrix=new T.Matrix4()
function blocksInView(d){
 if(!handheld||streetCam||StreetPlay.eye()||d.c===currentCell)return true
 if(!d.blockBounds){
 let bounds=new T.Box3()
 for(let p of d.ps)if(p.k)bounds.expandByPoint(p._spot||p.v)
 if(d.portBounds)bounds.union(d.portBounds)
 if(bounds.isEmpty())return true
 d.blockBounds=bounds.expandByVector(V(d.step,18,d.step))}
 tileMatrix.multiplyMatrices(viewMatrix,d.root.matrix)
 return viewFrustum.setFromProjectionMatrix(tileMatrix).intersectsBox(d.blockBounds)}
function districtInView(d){
 if(!handheld||streetCam||StreetPlay.eye()||d.c===currentCell)return true
 if(!d.viewBounds)d.viewBounds=new T.Box3().setFromPoints(d.poly).expandByVector(V(2,16,2))
 tileMatrix.multiplyMatrices(viewMatrix,d.root.matrix)
 viewFrustum.setFromProjectionMatrix(tileMatrix)
 if(d.portBounds&&viewFrustum.intersectsBox(d.portBounds))return true
 if(!viewFrustum.intersectsBox(d.viewBounds))return false
 // Test the actual district corners against the four screen edges.
 for(let i=0;i<4;i++){
 let plane=viewFrustum.planes[i],margin=3+Math.abs(plane.normal.y)*16
 if(d.poly.every(v=>plane.distanceToPoint(v)<-margin))return false}
 return true}

function animateCamera(ms,dt){
let zoomingFast=!!flight||Math.abs(Math.log(zoom/goal))>.06
if(flight){
let {from,to,z0,z1,t,duration}=flight,l=Math.max(0,Math.min(1,(ms-t)/duration)),f=smooth(0,1,l)
if(flight.airTurn){
 bearing+=flight.airTurn*(f-(flight.turned||0))
 flight.turned=f
}
let a=from.angleTo(to),axis=V().crossVectors(from,to).normalize();center.copy(from).applyAxisAngle(axis,a*f)
let mid=Math.min(z0,z1,Math.max(.9,.85/(a+.000001)))
zoom=Math.exp(l<.5?Math.log(z0)+(Math.log(mid)-Math.log(z0))*smooth(0,.5,l):Math.log(mid)+(Math.log(z1)-Math.log(mid))*smooth(.5,1,l))
if(flight.direct||a<.0004)zoom=Math.exp(Math.log(z0)*(1-f)+Math.log(z1)*f)
if(l===1){center.copy(to);zoom=z1;flight=null}dirty=true}
else if(Math.abs(Math.log(zoom/goal))>.0001){
zoom*=Math.pow(goal/zoom,1-Math.exp(-dt*10));camera()
if(zoomAt){let {v,x,y}=zoomAt;let after=ground(x,y);if(after&&after.dot(v)>.85){center.applyQuaternion(new T.Quaternion().setFromUnitVectors(after,v)).normalize();if(Math.abs(center.y)>.985){center.y=Math.sign(center.y)*.985;center.normalize()}}}
dirty=true}
if(following>=0&&people[following]&&current()){
center.lerp(globalPoint(currentCell,people[following].v),1-Math.exp(-dt*9)).normalize();dirty=true}
if(dirty){
camera();if(!openingSelection||zoom>.69||flight||touches.size){openingSelection=false;activate(hitCell(center))}lod();labels(!zoomingFast);dirty=false}
else if(!zoomingFast&&wasZoomingFast)labels(true)
wasZoomingFast=zoomingFast
if(handheld){
if(zoomingFast||touches.size>1||touches.size&&drag>8)motionUntil=ms+320
let quality=StreetLens.lite?1:ms<motionUntil?Math.min(1.35,mobileDpr):mobileDpr
if(renderer.getPixelRatio()!==Math.min(devicePixelRatio,quality))renderer.setPixelRatio(Math.min(devicePixelRatio,quality))}
streetLinks();processJob(dt,zoomingFast)}

function inspectLot(n){
let [k,l]=cur().lots[n]
box(E.types[k][0],'<p>'+title(id)+' · участок № '+(n+1)+(k?' · уровень '+l:' · свободен')+'</p>')
if(k===25&&own())btn(dlg,'Строительство линии',()=>Works.rail(n),'action')
if(k===25||k===26)Departures.card(id,n)
if(people.some(p=>p.home===n||p.job===n))btn(dlg,'Жители и работники',()=>residents(n))
if(!E.owner(s,id))btn(dlg,'Взять управление',claim,'action')}
function claim(){
if(currentCell.r<0)return note('Найди город на суше')
if(own())return
let p=me(),g=E.governor(s,region)
if(E.owner(s,id))return note('Городом уже управляет другой игрок')
box(nameOf(id),'<p>'+nation(region)+' · '+hectares(currentCell)+' га · '+E.capacity(id)+' участков. Управление откроет строительство, бюджет и задания. Карта останется на месте.</p>')
btn(dlg,'<div>Основать посёлок<br><span>32 жителя · 620 ◈ · 16 построек</span></div>',()=>get(0,'village'),'action')
dlg.insertAdjacentHTML('beforeend','<p>Начни с нескольких улиц и выбери, где появятся школа, клиника и новые кварталы. Или сохрани готовую застройку и возьми управление городом.</p>')
async function get(k,start=null){if(await act('claim',start,k)){dlg.close();rebuild();panel();dirty=true;setAsideHidden(false);fly(currentCell.v,230);note('Город под твоим управлением')}}
let plan=townOf(id).council
if(plan?.history.length)dlg.insertAdjacentHTML('beforeend','<p>ИИ-мэр · '+plan.title+'. Готовый город сохранит проекты ('+plan.history.length+') и жителей. Новый посёлок начнёт с чистого листа. Фонд ИИ в казну не переходит.</p>')
if(!p&&!g&&Object.keys(s.players).length<24)btn(dlg,'Губернатор · города одной страны',()=>get(1))
btn(dlg,(E.hub(id)?'Городской центр':'Принять посёлок')+' · '+townOf(id).pop+' жителей',()=>get(0))}
function syncAsideBtn(){
let m=$('#mobile');if(!m)return
m.hidden=!side.hidden
m.textContent=(currentCell?.r>=0&&own()?(side.querySelector('#mayor .mPage .action')?.textContent.includes('Получить')?'✓ Награда':'Сводка'):currentCell?.r<0?'Океан':'О городе')+(currentCell&&currentCell.r>=0&&innerWidth>=580?' · '+nameOf(id):'')
m.classList.toggle('fold',side.hidden)}
function setAsideHidden(hide){
side.hidden=!!hide
syncAsideBtn()
dirty=true}
function bindAsideClose(){
let cb=side.querySelector('.asideClose'),hd=side.querySelector('.asideHead')
if(cb)cb.onclick=()=>setAsideHidden(true)
if(hd){
let sy=null
hd.onpointerdown=e=>{if(!e.target.closest('.asideClose'))sy=e.clientY}
hd.onpointermove=e=>{if(sy!=null&&e.clientY-sy>36){sy=null;setAsideHidden(true)}}
hd.onpointerup=hd.onpointercancel=()=>{sy=null}}
syncAsideBtn()}
function panel(){
$('#cityHall')?.classList.remove('rewardReady')
$('#mode').textContent=online?'Сеть · '+Object.keys(s.players).length:'Соло'
if(currentCell.r<0){side.innerHTML='<div class=asideHead><div><small>Мировой океан</small><h1>Открытое море</h1></div><button type=button class=asideClose aria-label="Закрыть панель" title="Скрыть панель">✕</button></div><p>Отдаляй карту или перемещай её к суше.</p>';bindAsideClose();btn(side,'Ближайший берег',()=>{let c=land.reduce((a,b)=>a.v.dot(center)>b.v.dot(center)?a:b);travel(c.id,36)});return}
let t=cur(),a=E.stats(t,s),p=me(),delta=n=>n>0?'+'+n:n
let isOwn=own(),priv=false
let info=isOwn
?[['Казна',priv?'•••• ◈':t.cash+' ◈','gold'],['За день',priv?'••••':delta(a.income),a.income<0?'bad':'good'],['Вакансии',a.jobs-a.staff,''],['Счастье',a.health+'%',a.health<60?'bad':'good'],['Энергия',delta(a.power),a.power<0?'bad':'good'],['Еда'+(a.trade?' · '+delta(a.trade):''),delta(a.fed),a.fed<0?'bad':'good']]
:[['Жители',E.population(t),'good'],['Вакансии',a.jobs-a.staff,''],['Счастье',a.health+'%',a.health<60?'bad':'good'],['Энергия',delta(a.power),a.power<0?'bad':'good'],['Еда'+(a.trade?' · '+delta(a.trade):''),delta(a.fed),a.fed<0?'bad':'good']]
let rci=E.demand(t,a),rPct=Math.round(Math.min(100,Math.max(8,rci[1]/35*100))),cPct=Math.round(Math.min(100,Math.max(8,(rci[4]+rci[11]*.5)/45*100))),iPct=Math.round(Math.min(100,Math.max(8,(rci[10]+rci[2]*.4)/55*100)))
let tf=a.trafficFlow??96,tfCls=tf>=75?'good':tf<50?'bad':''
let rciHtml=`<div class=rciRow><div class=rciBars title="Спрос RCI: Жильё / Коммерция / Индустрия"><div class=rciCol><div class=rciTrack><div class=rciFill style="height:${rPct}%;background:#62e5b4"></div></div><span>Ж</span></div><div class=rciCol><div class=rciTrack><div class=rciFill style="height:${cPct}%;background:#5bacff"></div></div><span>К</span></div><div class=rciCol><div class=rciTrack><div class=rciFill style="height:${iPct}%;background:#ffb85c"></div></div><span>И</span></div></div><button type=button id=tfBtn class=trafficPill title="Поток дорожного движения"><span>Поток трафика</span><b class="${tfCls}">${tf}%</b></button></div>`
side.innerHTML='<div class=asideHead><div><small>'+nation(region)+' · '+(isOwn?p.region===null?'Мэр':'Губернатор':E.owner(s,id)?'Гость · 🔒':'Свободен')+'</small><h1>'+nameOf(id)+'</h1></div><button type=button class=asideClose aria-label="Закрыть панель" title="Скрыть панель">✕</button></div><span class=muted>'+E.population(t).toLocaleString('ru')+' жителей · '+(currentCell.high?'Горы':currentCell.near.some(v=>v.r<0)?'Побережье':'Равнина')+' · '+t.lots.filter(a=>!a[0]).length+' из '+t.lots.length+' свободно</span><div class=tagline><span>'+hectares(currentCell)+' га</span><span>'+urbanStyle(id)+'</span><span>'+['Весна','Лето','Осень','Зима'][Math.floor((t.day-1)/6)%4]+'</span><span>Ур. '+E.tier(t)+'</span></div><div class=bar><div style="width:'+Math.min(100,t.xp/220*100)+'%"></div></div>'+rciHtml+'<div class=grid>'+info.map(([k,v,c])=>'<div class=cell>'+k+'<b class="'+c+'">'+v+'</b></div>').join('')+'</div><p>'+(zoom<20?'Приближай колёсиком или двумя пальцами. Двойной щелчок приближает точку на карте.':a.water<=0?'Недостаточно воды. Построй водоочистку.':a.power<0?'Нужны новые ветрогенераторы.':a.fed<0?a.food<t.pop?'Расширь фермы.':'Проверь пекарню, терминал и доставку на рынок.':'Белый пунктир разделяет города. Золотые линии показывают границы стран.')+'</p>'
bindAsideClose()
if(!isOwn)Departures.button(t)
let tfB=$('#tfBtn');if(tfB)tfB.onclick=()=>{if(isOwn)edit('map','traffic','Трафик');else note('Поток транспорта в городе: '+tf+'%')}
if(isOwn){side.querySelector('p')?.remove();mayorPanel(t,a);
if(a.electric.off.length){let fault=btn($('#mayor'),'Без света · '+a.electric.off.length+' <b>Открыть сеть ↗</b>',()=>GridDesk.open(a.electric.off[0]),'gdFault');$('#mayor .mSummary')?.after(fault)}
Departures.button(t)
if(shoreIndex(currentCell)>=0||lakeIndex(currentCell)>=0||currentCell.river){
 const b=btn(side,shoreIndex(currentCell)>=0?'Пляж · река · порт ↗':currentCell.river?'Река · пляж · рыбалка ↗':'Озеро · пляж · рыбалка ↗',seasideMenu,'slim')
 b.id='waterMenu';side.querySelector('.asideHead').after(b)
}
if(mayorTab!==1)return
btn(side,'План города',planMenu,'slim action');btn(side,'Космоцентр',spaceProgram,'slim');let colN=Object.keys(s.colonies||{}).length;if(colN>0||t.lots.some(b=>b[0]===29))btn(side,'🏗 Колонии'+(colN?' ('+colN+')':''),()=>openColony('moon'),'slim');btn(side,'Службы и логистика',dashboard,'slim');btn(side,'Бюджет и налоги',budget,'slim');btn(side,'Задания · '+t.done.length+' / '+E.tasks.length,quests,'slim action')}
else if(!E.owner(s,id)){
btn(side,'Взять управление',claim,'slim action')
if(t.council)btn(side,'ИИ-мэр · '+t.council.title+' ↗',()=>councilReport(id),'slim').id='councilReport'}
else btn(side,'Мои города',mine,'slim')
if(!isOwn)if(shoreIndex(currentCell)>=0||lakeIndex(currentCell)>=0||currentCell.river){
 const b=btn(side,shoreIndex(currentCell)>=0?'Пляж · река · порт ↗':currentCell.river?'Река · пляж · рыбалка ↗':'Озеро · пляж · рыбалка ↗',seasideMenu,'slim')
 b.id='waterMenu';side.querySelector('.asideHead').after(b)
}

let evInfo=typeof CityAtmosphere!=='undefined'&&CityAtmosphere.activeEvent();if(evInfo&&evInfo.id===id){let eb=document.createElement('div');eb.className='muted';eb.style.marginTop='4px';eb.textContent=evInfo.label;side.append(eb)}
btn(side,'Соседи · '+currentCell.near.filter(n=>n.r>=0).length,neighborsMenu,'slim')}
function councilReport(city){
let t=townOf(city),a=t.council
if(!a)return
box(nameOf(city),'<div id=ecoBody><div id=ecoData></div></div>')
let el=$('#ecoData'),out=x=>el.insertAdjacentHTML('beforeend',x)
out('<small>ИИ-МЭР · '+a.history.length+' ПРОЕКТОВ</small><strong>'+a.title+'</strong><p>Сначала город обеспечивает базовые услуги. Остаток бюджета идёт на развитие выбранного направления.</p>')
for(let [label,value] of [['Жители',t.pop],['Жилые места',a.beds],['Рабочие места',a.jobs],['Фонд развития',a.fund+' ◈']])out('<div class=ecoLine><span>'+label+'</span><b>'+value+'</b></div>')
if(city!==id)btn(el,'Посмотреть город ↗',()=>travel(city,110),'slim')
else btn(el,'Условия перехода к игроку ↗',claim,'slim')
if(a.round<24)out('<p>Следующее решение через '+(9-((s.epoch||0)+city*17%9)%9)+' дн.</p>')
else out('<p>План развития завершён.</p>')
for(let p of a.history.slice().reverse()){
out('<div class="cell" style="margin:8px 0"><small>ДЕНЬ '+p.day+' · '+p.cost+' ◈</small><b>'+E.types[p.k][0]+' · ур. '+p.level+'</b>'+p.why+(p.saved?' · экономия от поставки '+p.saved+' ◈':'')+(p.growth?' · +'+p.growth+' жит.':'')+'</div>')}
dlg.scrollTop=0}
function neighborsMenu(){box('За границей города','<p>Пунктир обозначает границу муниципалитетов. Переезжай в соседний город простым движением карты.</p>')
for(let n of currentCell.near)if(n.r>=0){let from=id;btn(dlg,'<div>'+title(n.id)+'<br><span class=muted>'+E.districts[E.kindOf(n.id)]+' · еда '+E.stats(townOf(n.id),s).fed+'</span></div> ↗',()=>travel(n.id,110))
if(!s.towns[n.id])btn(dlg,'ИИ-мэр · '+townOf(n.id).council.title+' ↗',()=>councilReport(n.id),'slim')
if(own()&&s.towns[n.id]&&n.id!==from){
let b=E.stats(s.towns[n.id],s)
btn(dlg,'Помочь · '+nameOf(n.id)+' · 20 ◈<br>Счастье '+b.health+'% · энергия '+b.power,async()=>{if(id===from&&await act('aid',n.id)){note('Помощь доставлена');neighborsMenu()}}).disabled=cur().cash<20}}}
function syncTileRoutes(d){
const stamp=signature(townOf(d.c.id))
if(d.signature!==stamp){
 if(Rooms.refreshGuest(d))d.signature=stamp
 else drop(d)
 dirty=true;return
}
let key=JSON.stringify(townOf(d.c.id).routes||[])+':'+(s.pool>=150)
if(d.routeKey===key)return
d.routeKey=key;d.routes?.forEach(m=>dispose(m));d.routes=[]
for(let [j,n] of d.c.near.entries())if(townOf(d.c.id).routes?.includes(n.id)){
let arr=[],path=d.smoothHighways?.[j]||d.highways[j]
for(let i=1;i<path.length;i++)seg(arr,surface(path[i-1],.106),surface(path[i],.106))
d.routes.push(lines(d.root,arr,s.pool>=150?0x81ffff:0xffad36))}}
function syncRoutes(){Regional.sync();for(let d of cache.values())syncTileRoutes(d)}
function routesMenu(){
if(!own())return
dlg.insertAdjacentHTML('beforeend','<p>Междугородние линии. Свяжи два управляемых города через общую границу за '+E.laneCost(cur())+' ◈. Оба города получают по 9 ◈ в сутки. Излишки еды уходят туда, где дефицит. Лимит поставок 12 единиц в день, с железной дорогой 24. Получатель отдаёт одну монету за две единицы.</p>')
for(let n of currentCell.near)if(n.r>=0){
if(cur().routes?.includes(n.id))btn(dlg,'✓ '+nameOf(n.id)+' · линия открыта',()=>travel(n.id))
else if(s.towns[n.id])btn(dlg,'Соединить с '+nameOf(n.id),async()=>{if(await act('route',n.id)){syncRoutes();union()}})
else btn(dlg,nameOf(n.id)+' · свободен ↗',()=>travel(n.id))}}
function mine(){box('Мои города','<p>Все твои города получают доход каждый игровой день, пока открыта игра.</p>');for(let i of me()?.ids||[])btn(dlg,title(i)+'<b>'+s.towns[i].cash+' ◈</b>',()=>travel(i))
if(!me())btn(dlg,'Взять управление',claim)
btn(dlg,'Игроки и рейтинг',players)}
let placeIndex
const cleanPlace=v=>v.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,'')
function find(){
if(tool)endTool()
box('Поиск города','<input type=search autocomplete=off id=find aria-label="Название города" placeholder="Название города или его часть"><div id=placesCount role=status></div><div id=list></div>')
let quick=document.createElement('div');quick.className='row';$('#find').after(quick)
for(let [label,place] of [['Пляж','beach'],['Река','river'],['Озеро','lake']]){
 btn(quick,label,()=>{
 let near=land.reduce((a,c)=>((place==='lake'?lakeIndex(c):place==='river'?(c.river?.mouth?0:-1):shoreIndex(c))>=0&&(!a||a.v.dot(center)<c.v.dot(center)))?c:a,null)
 if(near)waterView(near,place)
 },'slim').id='view_'+place
}
let input=$('#find'),list=$('#list'),status=$('#placesCount'),rows=[],cursor=0,limit=0
placeIndex??=[...byId.values()].map(c=>{let name=nameOf(c.id),country=nation(c.r),kind=terrainName(c)+(shoreIndex(c)>=0?" · пляж"+(c.river?" · река":""):lakeIndex(c)>=0?" · озеро":"")
return {c,name,country,kind,key:cleanPlace(name),region:cleanPlace(country),tags:cleanPlace(kind+(E.extent(c.id)<.45?' посёлок':E.extent(c.id)>.78?' крупный':''))}})
function jump(row){if(row)travel(row.c.id,row.group?6:225)}
function more(){
list.querySelector('.morePlaces')?.remove()
let end=Math.min(rows.length,limit+35)
for(;limit<end;limit++){
let row=rows[limit],b=btn(list,'<span>'+row.name+'<small>'+row.country+'</small></span><span class=placeDetail>'+row.kind+'</span>',()=>jump(row))
if(limit===cursor)b.classList.add('selectedPlace')}
if(limit<rows.length)btn(list,'Показать ещё',more,'morePlaces')}
function filter(){
let words=input.value.toLowerCase().trim().split(/[\s,·]+/).map(cleanPlace).filter(Boolean)
let q=words.join(''),matches=[[],[],[],[],[]]
if(q==='luxembourg'||q==='luxemburg'){q='люксембург';words=[q]}
for(let row of placeIndex){
let {key,region,tags}=row
if(!q){matches[ownId(row.c.id)?0:row.c.id===id?1:2].push(row);continue}
if(key===q)matches[0].push(row)
else if(key.startsWith(q))matches[1].push(row)
else if(key.includes(q))matches[2].push(row)
else if(words.every(w=>key.includes(w)||region.includes(w)||tags.includes(w)))matches[words.includes(key)?0:4].push(row)}
if(q)groups.forEach((g,i)=>{if(cleanPlace(nation(i)).includes(q))matches[3].push({c:g[0],name:nation(i),country:'Страна',kind:g.length+' городов',group:true})})
rows=matches.flat();cursor=limit=0
status.textContent=!rows.length?'Ничего не найдено. Проверь название или введи его часть.':q?'Найдено '+rows.length+' · можно уточнить страну через пробел':'23 754 города · например, Люксембург или Люменпорт'
list.replaceChildren();more();list.scrollTop=0}
input.oninput=filter
input.onkeydown=e=>{
if(e.isComposing)return
if(e.key==='Enter'){e.preventDefault();jump(rows[cursor]);return}
if(!rows.length||!['ArrowUp','ArrowDown'].includes(e.key))return
e.preventDefault();list.children[cursor].classList.remove('selectedPlace')
cursor=Math.min(rows.length-1,Math.max(0,cursor+(e.key==='ArrowUp'?-1:1)))
if(cursor>=limit)more()
let el=list.children[cursor];el.classList.add('selectedPlace');el.scrollIntoView({block:'nearest'})}
filter();input.focus()}

function fieldGuide(){
 const t=own()?cur():null
 box('Что попробовать','<p>Выбери занятие. Начать можно прямо отсюда.</p>')
 function card(title,detail,action){
  const b=btn(dlg,'<b>'+title+' ↗</b><span>'+detail+'</span>',action,'playRoute')
  return b
 }
 const riverTown=ShoreTrip.town(currentCell)
 if(riverTown)card('Прогулка к воде · '+nameOf(riverTown.id),'Иди по бирюзовым стрелкам или часть пути проедь на машине. У берега выйди и подойди к воде.',()=>StreetPlay.shore(riverTown)).id='shoreWalk'
 card('Река, озеро и пляж','Выбери воду в поиске. От устья веди карту вглубь суши через границы городов.',find)
 if(currentCell.r>=0)card('На улицу · от первого лица',(matchMedia('(pointer:coarse)').matches?'Коснись названия города':'Нажми Y или название города')+' и выбери адрес. Золотые стрелки ведут до двери. У метки «P» можно сесть в машину.',StreetPlay.open)
 card('Луна и затмения','Выбери орбиту, фазу или затмение. Перетащи ползунок, чтобы рассмотреть момент встречи дисков.',()=>{dayTour=null;Skywatch.open()})
 if(!t){
  card('Стать мэром','Выбери свободный город. Для пляжа нужен берег. В гостевом режиме строительство закрыто.',()=>{dlg.close();openMayor()})
  return
 }
 const a=E.stats(t,s),first=MayorDesk.firstSale(a),step=E.streetChapter(t,a)
 if(first)card('Первая продажа · '+first.cta,first.text,first.run)
 else card('Лавка или АЗС','Открой своё дело. Сравни цены на доставку и самовывоз в разделе «Закупка и цены».',MayorDesk.trades)
 card('Первая улица · '+(step?step.step+1:5)+'/5','Открой просьбу. Нажми на участок и проверь, получит ли дом доступ. Затем нажми «Строить».',chapterWindow)
 card('Поля и дороги','В «Зонах» засевай землю у дороги. В «Улицах» протяни линию через поле и сравни потерю площади с обходом.',()=>{planMenu();$('#choices').children[1].click()})
 card('Жители','Выбери человека и проследи его маршрут. В дневнике останется запись о выполненной просьбе.',()=>{dlg.close();district(currentCell);if(!people.length)spawnPeople();residents()})
 card('Поставки','Проверь задержки грузов. Для морской линии нужны два действующих порта и 100 ◈. Товар заказывают в торговле.',logistics)
 if(shoreIndex(currentCell)>=0)card('Сезон у моря','Открой настил и пляж. Проверь посещения после смены дня и выполни цель по чистоте воды.',seasideMenu)
 else card('Найти берег','В этом городе нет моря. В поиске нажми «Пляж», затем открой информацию о городе.',find)
 card('Железная дорога','Построй вокзал у дороги. Выбери город, проверь стоимость двух путей и запусти поезда.',()=>Works.rail())
 card('Снести и заменить дорогу','Выбери сегмент на карте. Перед сносом проверь, у каких зданий пропадёт доступ к сетям.',()=>Works.start('strip'))
 card('Что мешает росту','В мэрии проверь жильё, еду и сети. Вкладка «Цели» показывает условия следующего этапа.',()=>{dlg.close();openMayor();mayorTab=2;panel()})
}
function info(){
 const touch=matchMedia('(pointer:coarse)').matches
 const basics=touch?[
  ['Карта','Перемещай одним пальцем. Двумя меняй масштаб и поворачивай карту. Нажми на участок, чтобы узнать, что здесь можно построить.'],
  ['Прогулка','Поверни телефон. Слева тяни стик до края для бега. Справа веди пальцем для обзора. Коснись названия города, чтобы выбрать адрес.'],
  ['За рулём','Слева повороты, справа ход вперёд и назад. Удерживай обратную стрелку, чтобы остановиться и сменить направление. Двойное касание вернёт взгляд вперёд. Нажми на спидометр для сигнала.']
 ]:[
  ['Карта','Двигай мышью с зажатой левой кнопкой. Поворачивай правой или Q и E. Колесо меняет масштаб. В соло пробел ставит игру на паузу. M управляет звуком.'],
  ['Прогулка','Мышь меняет направление взгляда. Tab переключает обзор и курсор. WASD — ходьба, Shift — бег, пробел — прыжок. E для входа и действий, B для записной книжки. Нажми Y и выбери адрес.'],
  ['За рулём','W и S управляют движением, A и D поворачивают. Пробел тормозит, V меняет камеру, C возвращает взгляд вперёд. H подаёт сигнал. R вернёт к старту.']
 ]
 const more=[
  ['Первые постройки','Стань мэром и открой «План города». Жёлтые точки отмечают перекрёстки. Выбери «С сетями» и соедини улицу со свободным участком. Выбери «Жильё» и закрась землю у дороги. Бирюзовые участки подключены к трубам.'],
  ['Работа и своё дело','Открой «Мэр» и найди работу. В записной книжке можно купить лавку или АЗС. Для первой продажи закажи товар, дождись покупателя и прими оплату. Личные деньги и казна города учитываются отдельно.'],
  ['Путь по городу','Золотые стрелки ведут к адресу. Для самовывоза сначала найди машину у метки «P». В лавке кольцо на плане этажа покажет, где забрать коробку, выложить товар и встать за кассу.'],
  ['Жители и развитие','Выбери жителя из списка и проследи его маршрут. По мере роста один житель представляет группу. В «Росте» выбери постоянное улучшение. Службы и логистика открывают финансирование, склады и повышение плотности.'],
  ['Соседние города','Мэр выбирает до двух городов в любых странах. Губернатор может развивать несколько городов одной страны. Через «Союз» открой общую энергосеть и торговые линии. Помощь в три разных дня за неделю открывает прямой авиарейс.']
 ]
 box('Как играть','<section class="quickGuide">'+basics.map(([title,detail])=>'<p><b>'+title+'</b> '+detail+'</p>').join('')+
  more.map(([title,detail])=>'<details><summary>'+title+'</summary><p>'+detail+'</p></details>').join('')+'</section>')
 const tour=btn(dlg,'Что попробовать · путеводитель ↗',fieldGuide,'action')
 tour.id='playGuide';dlg.querySelector('.row').after(tour)
 const toggle=btn(dlg,'Графика · '+StreetLens.label,()=>{
  StreetLens.toggle()
  toggle.textContent='Графика · '+StreetLens.label
 },'slim')
 toggle.id='qualityMode'
 toggle.title='Лёгкая графика уменьшает разрешение на экранах высокой плотности и убирает мелкую растительность и дополнительные эффекты света'
 if(typeof MayorOnboarding!=='undefined')btn(dlg,'Повторить обучение · Первый день мэра',()=>MayorOnboarding.reset(),'action')
}
function timeButtons(){
 const bar=$('#clock');bar.innerHTML='<span id=time></span>'
 if(online)bar.insertAdjacentHTML('beforeend','<span class=shared>Общее время</span>')
 else for(let x of [0,1,4])btn(bar,x?x+'×':'Ⅱ',()=>{rate=x;timeButtons()},x===rate?'active':'')
 dayButton=btn(bar,'',()=>{
  dayTour=dayTour!==null||!tourAvailable()?null:0
  wakeWorld();updateDayButton();dirty=true
 })
 dayButton.id='dayTour'
 Skywatch.button(bar)
 updateDayButton()
}
function displayTime(){
 const preview=dayTour!==null
 const at=preview?center:currentCell.v
 const hourHere=preview?solarHour(at):zoom>.14?localSunHour:hour
 const day=preview?'Обзор · ':me()?'День '+(online?(s.epoch||0)+1:s.towns[me().ids[0]].day)+' · ':''
 const icon=zoom>.14?(at.dot(solarRay)>0?'☼ ':'☾ '):''
 const text=day+icon+String(Math.floor(hourHere)).padStart(2,'0')+':'+String(Math.floor(hourHere%1*60)).padStart(2,'0')
 const label=$('#time')
 if(label.textContent!==text)label.textContent=text
}
let lens='',tool=null,anchor=null,trace=null,gesture=null
E.configure(i=>streetMap(T,E,byId.get(i)),byId)
if(!online)E.extendWorld(s)
const zoneColors={1:'#65ee9d',2:'#ffe568',4:'#5bacff',10:'#ff9454',11:'#d79bff'}
const layers={'':'Обычный вид',traffic:'Трафик',wet:'Вода и стоки',access:'Свет',park:'Парки',care:'Медицина',school:'Образование',smog:'Чистота',value:'Цена земли'}
function tint(t,h,i,lens){
if(!h||i>=t.lots.length)return
let v=lens==='value'?Math.min(1,E.parcel(t,i,h).price/220):lens==='smog'?+!h.smog[i]:lens==='access'?+(!!h.electric?.served[i]):lens==='wet'?+(h.wet[i]&&h.water>=0&&h.sewer>=0):+h[lens]?.[i]
return new T.Color('#e16158').lerp(new T.Color('#49ddbf'),v)}
const wardColors=['#99acaa','#95d7ad','#e8ac5f','#aab1ff'],wardNames=['Без правил','Садовый','Производственный','Торговый']
function expandDistrict(){
let t=cur(),plan=E.expansion(t)
if(!plan){note('Нет подходящей свободной земли. Можно повысить плотность или освоить соседний город.');return}
let {op,line,gain,cost,lot}=plan
box('Новый квартал','<p>'+(op==='avenue'?'Новая улица разделит свободную землю на участки.':'Дорога подключит свободные участки на окраине.')+'</p><p>Участок № '+(lot+1)+' · +'+gain+' участков · '+cost+' ◈</p>')
btn(dlg,'Проложить улицу',async()=>{
if(await act(op,line,2)){dlg.close();rebuild();setAsideHidden(true)
let p=current()?.lots[lot];if(p)fly(globalPoint(currentCell,p.v),425)
note('Дорога готова. Проверь подключение в меню «Сети».')}},'action').disabled=t.cash<cost
btn(dlg,'Вернуться к плану',planMenu)}
function planMenu(){
if(!own())return note('Сначала возьми город под управление')
let t=cur(),a=E.stats(t,s),need=E.demand(t,a)
box('Городской план','<div id="choices"></div><div class="grid" id="roads"></div><div class="grid" id="zones"></div><div class="grid" id="civic"></div><div class="grid" id="maps"></div><div class="grid" id="wards"></div><p id="explain"></p>')
let tabs=['roads','zones','civic','maps','wards'],tips=['Протяни улицу через пустую землю. Концы дойдут до границ участков. Для изменения уже существующих дорог используй узлы.','Выше число — больше спрос. Проведи кистью по подключённым участкам.','Укажи место на карте. Жёлтая обводка показывает прирост охвата. Подтверди стройку отдельной кнопкой.','Красный отмечает проблемные районы. Нажми на участок, чтобы узнать подробности.','Проведи кистью по земле и зданиям. Новое правило заменяет предыдущее. Число справа показывает площадь в участках.']
function selectTab(i){tabs.forEach((name,j)=>{$('#'+name).style.display=i===j?'grid':'none';$('#choices').children[j].classList.toggle('active',i===j)});$('#explain').textContent=tips[i]}
;['Улицы','Зоны','Службы','Карта','Районы'].forEach((label,i)=>btn($('#choices'),label,()=>selectTab(i)))
if(shoreIndex(currentCell)>=0)btn($('#roads'),'Пляж и порт',seasideMenu,'action')
btn($('#roads'),'Железная дорога',()=>Works.rail(),'action').id='planRail'
btn($('#roads'),'Электросеть',()=>GridDesk.open(),'slim').id='planPower'
btn($('#roads'),'Снести дорогу',()=>Works.start('strip'),'slim').id='stripRoad'
btn($('#roads'),'Автобусы',()=>busMenu())
btn($('#roads'),'Освоить новый квартал',expandDistrict,'action')
for(let k of [6,30,31,8,7]){let locked=E.locked(t,k);btn($('#civic'),E.types[k][0]+(locked?' · от '+E.locks[k]+' жителей':' · '+E.price(t,k,0)+' ◈'),()=>services(k)).disabled=locked}
selectTab(0)
for(let k of [1,2,3,0]){
let count=t.lots.filter((_,i)=>(t.wards?.[i]||0)===k).length
let rules=['Снять правило','Земля +10 · содержание ¼ монеты в день','Выпуск +1 за уровень · земля −10','Выручка магазина +25% с округлением вверх']
let b=btn($('#wards'),'<span>'+wardNames[k]+'<br><span class="muted">'+rules[k]+'</span></span><b>'+count+'</b>',()=>edit('ward',k,wardNames[k]))
b.style.borderLeft='4px solid '+wardColors[k]}
$('#roads').insertAdjacentHTML('beforeend','<small>Свободная прокладка · за квартал</small>')
for(let [k,name] of [[2,'Улица с сетями'],[3,'Проспект'],[1,'Грунтовка'],[4,'Пешеходная тропа']]){
let b=btn($('#roads'),'<span class="sample s'+k+'"></span><span>'+name+'</span><b>'+[0,2,3,6,1][k]+' ◈</b>',()=>edit('avenue',k,name))
b.classList.add('roadType')}
$('#roads').insertAdjacentHTML('beforeend','<details><summary>Изменить дорогу по узлам</summary><div class="grid" id="edgesList"></div></details>')
;['Бульдозер','Улица · 1','С сетями · 2','Проспект · 4','Тропа · 1'].forEach((label,i)=>btn($('#edgesList'),label,()=>edit('road',i,label)))
$('#roads').insertAdjacentHTML('beforeend','<small>Перекрёстки</small>')
;['Убрать регулировку','Светофор','Приоритет проспекта'].forEach((name,k)=>btn($('#roads'),name,()=>edit('signal',k,name)))
let crops=E.fieldSupply(t)
btn($('#zones'),'Поле · 12 ◈ за участок<br>+ '+crops.food+' еды · + '+crops.grain+' зерна в день по городу',()=>edit('field',1,'Поле · 12 ◈ за участок'),'action').id='plantFields'
btn($('#zones'),'Убрать посевы',()=>edit('field',0,'Убрать посевы'))
for(let k of [1,11,4,2,10,0]){
let label=['Стереть зону','Жильё','Агро',null,'Офисы',,,,,,'Заводы','Торговля'][k]
let b=btn($('#zones'),label+(k?' · '+need[k]:''),()=>edit('paint',k,label))
b.style.borderLeft='5px solid '+(zoneColors[k]||'#fff');if(E.locked(t,k)){b.disabled=true;b.textContent='Заводы · нужно 1 000 жителей'}}
for(let k in layers)btn($('#maps'),layers[k],()=>k==='access'?GridDesk.open():edit('map',k,layers[k]))
}
function endTool(){
if(GridDesk.active)return GridDesk.close()
if(trace){dispose(trace);trace=null}
hideMark();anchor=gesture=tool=null;lens='';$('#editor')?.remove();setAsideHidden(false)
if(current()&&currentCell.r>=0)rebuild()}
function edit(op,k,label){
dlg.close();if(tool)endTool()
if(zoom<175)travel(id,260)
tool={op,k,id};lens=op==='map'?k:op==='service'?({6:'park',30:'park',31:'park',7:'care',8:'school'})[k]:'';side.hidden=true
let bar=document.createElement('div');bar.id='editor';document.body.append(bar)
bar.innerHTML='<div><b>'+label+'</b><br><span id=hint>'+(op==='field'?'Проведи по свободной земле. Нужны дорога и агроферма.':op==='signal'?'Выбери отмеченный перекрёсток':op==='ward'?'Закрась территорию района':op==='avenue'?'Проведи линию через пустые участки':op==='road'?'Начало → конец · цена за сегмент':op==='paint'?'Проведи кистью по участкам':k==='value'?'Красный — дешевле · бирюза — дороже':'Красный — проблема · бирюза — норма')+'</span></div>'
btn(bar,'План',()=>{endTool();planMenu()});btn(bar,'Готово',endTool,'action')
if(current())rebuild()}
function insideLot(p,v){
if(p.publicLand&&CivicLand.contains(p,v))return true
let pos=false,neg=false,a=p.cell.at(-1)
for(let b of p.cell){let cross=(b.x-a.x)*(v.z-a.z)-(b.z-a.z)*(v.x-a.x);pos||=cross>1e-7;neg||=cross< -1e-7;a=b}
return !(pos&&neg)}
function sketch(d,a){
gesture.start??=a
let v=gesture.start,n=[v.x,v.z,a.x,a.z],p=E.survey(d,cur(),n,tool.k),arr=[],lots=[],verge=[]
gesture.line=p.error?null:n
if(trace)dispose(trace)
if(p.error)seg(arr,surface(v,.24),surface(a,.24))
else for(let [u,w] of p.front){
let r=V(w.z-u.z,0,u.x-w.x).normalize().multiplyScalar(d.step*.061)
for(let sign of [-1,1])seg(arr,surface(u.clone().addScaledVector(r,sign),.21),surface(w.clone().addScaledVector(r,sign),.21))}
if(p.error){
for(let i of p.protectedLots||[]){
let cell=d.lots[i].cell
cell.forEach((u,j)=>seg(lots,surface(u,.15),surface(cell[(j+1)%cell.length],.15)))}}
else{
for(let poly of p.previewGood||[])poly.forEach((u,j)=>seg(lots,surface(u,.15),surface(poly[(j+1)%poly.length],.15)))
for(let poly of p.previewVerge||[])poly.forEach((u,j)=>seg(verge,surface(u,.15),surface(poly[(j+1)%poly.length],.15)))}
trace=lines(d.root,arr,p.error?0xff604b:0xfff7c4)
if(lots.length)lines(trace,lots,p.error?0xff512c:p.connected?0x74ffed:0xffbf6a)
if(verge.length)lines(trace,verge,0x5ca86c)
$('#hint').textContent=p.error||p.cost+' ◈ · '+(p.cropLoss?'Потеря посевов −'+p.cropLoss+' м² · ':'')+(p.cut.jobs.length===0&&p.cut.edges?.length?'Улица по границе участков':'Под застройку '+p.buildable+(p.verge?' · газон '+p.verge:''))+' · '+(!p.connected?'Нет связи с центром':tool.k===4?'Только пешком':'Есть выезд')}
function preview(e){if(tool.op==='service')return testService(e)
let d=current(),v=ground(e.clientX,e.clientY)
if(!v||!d||tool.id!==id){if(gesture)gesture.line=null;return}
let a=localPoint(currentCell,v),road=tool.op==='road',list=road?d.nodes:d.lots,idx=-1,best=d.step*d.step*3
if(Works.pick(d,a))return
if(tool.op==='avenue')return sketch(d,a)
if(tool.op==='signal'){
let node=d.nodes.filter(v=>v.distanceTo(a)<d.step*.4&&v.neighbors.filter(w=>cur().roads[E.link(v.num,w.num)]).length>=3).sort((v,w)=>v.distanceTo(a)-w.distanceTo(a))[0]
gesture.pick=node?.num;return}
list.forEach((p,i)=>{let x=!road&&insideLot(p,a)?-1:(p.v||p).distanceToSquared(a);if(x<best){idx=i;best=x}})
if(idx<0)return
if(road){anchor??=idx;gesture.end=idx}
else if((tool.op==='ward'||!cur().lots[idx][0])&&gesture.lots.size<96)gesture.lots.add(idx)
let arr=[]
if(road){let proposal=E.proposal(cur(),anchor,idx,tool.k),{path}=proposal
for(let i=1;i<path.length;i++)seg(arr,surface(d.nodes[path[i-1]],.18),surface(d.nodes[path[i]],.18))
let p=d.nodes[anchor]
for(let axis of [V(.45,0,0),V(0,0,.45)])seg(arr,surface(p.clone().sub(axis),.2),surface(p.clone().add(axis),.2))
let impact=path.length>1?E.impact(cur(),proposal):{gain:[],lost:[]}
for(let [lots,color] of [[impact.gain,0x53ffd1],[impact.lost,0xff594d]]){
let outline=[]
for(let n of lots){let cell=d.lots[n].cell;cell.forEach((u,i)=>seg(outline,surface(u,.21),surface(cell[(i+1)%cell.length],.21)))}
if(outline.length)arr.overlays=(arr.overlays||[]).concat([{outline,color}])}
$('#hint').textContent=path.length<2?'Выбери конец улицы':proposal.cost+' ◈ · '+(tool.k===4?'Только пешком':('Новых участков +'+impact.gain.length))+(impact.lost.length?' · Потеряют доступ или воду '+impact.lost.length:'')}
else for(let n of gesture.lots){let cell=d.lots[n].cell;cell.forEach((u,i)=>seg(arr,surface(u,.15),surface(cell[(i+1)%cell.length],.15)))}
if(tool.op==='field')$('#hint').textContent=tool.k?'Посев · '+[...gesture.lots].filter(i=>!cur().fields?.[i]).length*12+' ◈ · отпусти для подтверждения':'Снять посевы · '+gesture.lots.size
if(trace)dispose(trace);trace=lines(d.root,arr,0xfff57d);for(let {outline,color} of arr.overlays||[])lines(trace,outline,color)}
cv.addEventListener('pointerdown',e=>{
if(!tool||tool.op==='map'||zoom<100||e.button!==0||e.shiftKey)return
if(e.pointerType==='touch'&&gesture){
let first=gesture.touch;gesture=null;anchor=null
if(trace){dispose(trace);trace=null}
if(first)touches.set(first.id,[first.x,first.y])
return}
if(touches.size)return
e.stopImmediatePropagation();cv.setPointerCapture(e.pointerId);gesture={lots:new Set(),touch:{id:e.pointerId,x:e.clientX,y:e.clientY}};preview(e)},true)
cv.addEventListener('pointermove',e=>{if(gesture?.touch){gesture.touch.x=e.clientX;gesture.touch.y=e.clientY}if(tool?.op==='service'&&tool.fixed)return;if(gesture||tool?.op==='service'&&e.pointerType==='mouse'&&!e.buttons)preview(e)},true)
cv.addEventListener('pointerup',async e=>{
if(!gesture)return
e.stopImmediatePropagation()
if(Works.finish(e))return
if(tool.op==='avenue'&&gesture.start)preview(e)
let {lots,end,line,pick}=gesture;gesture=null
if(tool.op==='signal'){if(pick==null)return note('Нажми на цветную точку в центре перекрёстка');if(await act('signal',pick,tool.k)){rebuild();side.hidden=true;note('Режим перекрёстка изменён')}return}
if(tool.op==='service'){
 testService(e)
 tool.fixed=!!tool.valid
 if(tool.fixed)$('#hint').textContent='№ '+(tool.pick+1)+' закреплён · '+$('#hint').textContent
 return
}
if(tool.op==='road'&&(end==null||anchor===end))return
let n=tool.op==='avenue'?(line||[]):tool.op==='road'?[anchor,end]:[...lots]
anchor=null;if(trace)dispose(trace);trace=null
if(id===tool.id&&n.length&&await act(tool.op,n,tool.k)){rebuild();if(tool){side.hidden=true;$('#hint').textContent=tool.op==='paint'&&tool.k?E.zoneReason(cur(),n[0],s):'Готово · казна '+cur().cash+' ◈'}}},true)
cv.addEventListener('pointercancel',()=>{gesture=null;anchor=null;if(trace){dispose(trace);trace=null}})
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&tool)endTool()})
function dashboard(){
let t=cur(),a=E.stats(t,s),ps=E.peopleOf(t),pop=E.population(t),assigned=E.hiring(t)
box(pop>=1e6?'Мировой центр':pop>=100000?'Метрополия':'Городские службы','<p>'+pop.toLocaleString('ru')+' жителей · '+t.pop+' представителей × '+E.scales[t.stage]+'. Рабочие места, жильё и ресурсы считаются на представителя. Один год проходит за 24 дня.</p><div class=grid>'+[['Без дороги',a.offline],['Перегрузки',a.jam],['Питьевая вода',a.water],['Стоки',a.sewer],['Продажи за день',t.sold+' ◈'],['Ищут работу',ps.filter((p,i)=>E.jobSeeker(p,assigned[i]??-1)).length]].map(([l,n])=>'<div class=cell>'+l+'<b>'+n+'</b></div>').join('')+'</div>')
btn(dlg,'План, дороги и слои →',planMenu,'action')
btn(dlg,'Склады и перевозки →',logistics)
for(let [n,label] of ['Энергия, вода, стоки','Охват школ и клиник','Пропускная способность улиц'].entries()){
let el=document.createElement('p');dlg.append(el);el.innerHTML=label+' · '+t.fund[n]+'%<br><input type=range min=50 max=150 step=25 value='+t.fund[n]+' style="width:100%;accent-color:#64efd1">'
let forecast=document.createElement('span');forecast.className='muted';el.append(forecast)
el.querySelector('input').oninput=e=>{
let fund=t.fund.slice();fund[n]=+e.target.value
let next=E.stats({...t,fund},s)
forecast.textContent=fund[n]+'% · '+(n===0?'Энергия '+delta(next.power)+' · вода '+delta(next.water)+' · стоки '+delta(next.sewer):n===1?'Счастье '+next.health+'%':'Перегрузки '+next.jam)+' · бюджет '+delta(next.income)+' ◈/день'}
el.querySelector('input').onchange=async e=>{if(await act('fund',n,+e.target.value))dashboard()}}
let density=E.densityPlan(t,E.stats(t,s));if(density){
dlg.insertAdjacentHTML('beforeend','<p>Для повышения плотности нужны счастье от 60%, ресурсы без дефицита, '+(120+t.stage*5)+' представителей и грузовые терминалы суммарного уровня '+(1+Math.floor(t.stage/3))+'.</p>')
btn(dlg,'Плотность ×'+E.scales[t.stage+1]+' · '+density.cost+' ◈',async()=>{if(await act('scale'))dashboard()},'action')}
for(let [n,l] of [[100,'Жильё и фермы'],[500,'Школы и клиники'],[1000,'Промышленность и порты'],[10000,'Университет'],[25000,'Аэропорт'],[50000,'Небоскрёбы'],[100000,'Метрополия'],[1000000,'Мировой центр']])dlg.insertAdjacentHTML('beforeend','<p>'+(t.peak>=n?'✓ ':'○ ')+n.toLocaleString('ru')+' · '+l+'</p>')
for(let e of t.events)dlg.insertAdjacentHTML('beforeend','<p>День '+e.day+' · Переехали '+e.count+' · '+nameOf(e.from)+' → '+nameOf(e.to)+'</p>')}
function logistics(){
let t=cur()
box('Грузовые рейсы','<p>Ферма → пекарня → терминал → рынок или кафе<br>Лес → лесопилка → мебель → терминал → рынок<br>Руда → сталь → машины или детали → терминал</p><p>Разгрузка в начале следующего дня. Нажми на рейс, чтобы открыть получателя.</p>')
dlg.insertAdjacentHTML('beforeend','<div class=grid><div class=cell>Ожидают разгрузки<b>'+(t.haul?.length||0)+'</b></div><div class=cell>Задержано пробками<b>'+(t.delays?.length||0)+'</b></div></div>')
if(t.delays?.length)btn(dlg,'Найти пробку на карте',()=>edit('map','traffic','Трафик'))
for(let x of t.runs.filter(x=>x.r>=0))btn(dlg,E.resources[x.r]+' × '+x.num+(x.minutes?' · '+x.minutes+' мин ':' ')+'<b>№ '+(x.i+1)+' → '+(x.j+1)+'</b>',()=>lot(x.j))
dlg.insertAdjacentHTML('beforeend','<p>Междугородние линии · 100 ◈. Постройте однотипные терминалы в обоих городах. Для поезда нужен общий фонд 150 ◈, для корабля — два берега.</p>')
for(let b of Object.values(s.towns))if(t!==b){let el=document.createElement('div');dlg.append(el);el.innerHTML='<p>'+nameOf(b.id)+'</p><div class=grid></div>'
;['Поезд','Рейс','Судно'].forEach((label,i)=>btn(el.lastChild,label,async()=>{if(await act('freight',b.id,i)){dlg.close();syncRoutes();fly(center,1)}}))}}
let lastActivity=performance.now(),previousNormal=null,lastBearing=0,moonClock=0
function wakeWorld(){lastActivity=performance.now()}
for(let event of ['pointerdown','pointermove','wheel','keydown','visibilitychange'])document.addEventListener(event,wakeWorld,{passive:true})
function basis(){
if(!previousNormal){right.crossVectors(up,center);if(right.lengthSq()<1e-8)right.set(1,0,0);previousNormal=V()}
else right.applyQuaternion(new T.Quaternion().setFromUnitVectors(previousNormal,center))
right.addScaledVector(center,-center.dot(right)).normalize().applyAxisAngle(center,bearing-lastBearing)
previousNormal.copy(center);lastBearing=bearing;north.crossVectors(center,right).normalize()}
// Close to the globe the observer may stay above a longitude. From
// space an idle observer instead sees the surface turn beneath the Sun.
let lastSkyTime=null,dayTour=null,dayButton
const tourDuration=24
function tourAvailable(){return zoom>=.36&&zoom<=1.75&&!flight&&!tool&&following<0&&!directorSky}
function skySeconds(){
 const live=worldSeconds()
 return dayTour!==null?live+ephemeris.day*dayTour/tourDuration:(atlasPreview??live)
}
function updateDayButton(){
 if(!dayButton)return
 const running=dayTour!==null
 dayButton.hidden=!tourAvailable()
 Skywatch.visible(!dayButton.hidden&&!running)
 const label=running?'■  Вернуться · '+Math.ceil(tourDuration-dayTour)+' с':'◐  Обзор суток'
 if(dayButton.textContent!==label){
  dayButton.textContent=label
  document.body.classList.toggle('sunTour',running)
  dayButton.setAttribute('aria-pressed',String(running))
  dayButton.title=running?'Вернуться к текущему освещению':'Показать смену дня и ночи за 24 секунды. Время города идёт как обычно.'
 }
}
function rotateObserver(angle){
 center.applyAxisAngle(up,angle).normalize()
 right.applyAxisAngle(up,angle)
 if(previousNormal)previousNormal.applyAxisAngle(up,angle)
 dirty=true
}
function advanceSky(dt){
 const moving=!document.hidden&&!dlg.open
 if(dayTour!==null){
  if(moving)dayTour+=dt
  if(!tourAvailable()||dayTour>=tourDuration){
   dayTour=null
   wakeWorld()
  }
  dirty=true
 }
 updateDayButton()
 if(zoom<.14&&orbitRate!==1){
  if(atlasPreview===null)atlasPreview=worldSeconds()
  if(orbitRate&&moving)atlasPreview+=dt*ephemeris.day
 }else if(atlasPreview!==null){
  // Undo the extra spin of the observer too, or the whole sky jumps
  // when zooming in after a fast survey of the orbital atlas.
  if(!directorSky&&!flight&&!document.body.classList.contains('filming')&&lastSkyTime!==null)
   rotateObserver((lastSkyTime-worldSeconds())*ephemeris.spinRate)
  orbitRate=1;atlasPreview=lastSkyTime=null
 }
}
function idleOrbit(ms,dt){
 const now=atlasPreview??worldSeconds()
 const delta=lastSkyTime===null?0:now-lastSkyTime
 lastSkyTime=now
 if(!delta||dayTour!==null||directorSky||document.body.classList.contains('filming')||zoom>1.55||flight||document.hidden)return
 let weight=1
 if(zoom>=.14){
  if(dlg.open||tool||touches.size||following>=0||Math.abs(goal-zoom)>.001||ms-lastActivity<12000)return
  weight=smooth(12000,14500,ms-lastActivity)
 }
 rotateObserver(-delta*ephemeris.spinRate*weight)
}
function makeLuna(){
let canvas=document.createElement('canvas');canvas.width=768;canvas.height=384
let g=canvas.getContext('2d'),img=g.createImageData(768,384)
for(let j=0;j<384;j++)for(let i=0;i<768;i++){
let a=i*pi/384,b=(j-192)*pi/384,x=Math.cos(a)*Math.cos(b),y=Math.sin(b),z=Math.sin(a)*Math.cos(b)
let maria=granite(3*x,3*y,3*z)*.74+.26*granite(8*x,8*y,8*z)
let f=73+113*smooth(.333,.56,maria)+granite(x*18,y*18,z*18)*31+stoneHash(i,j,2)*19
let p=(j*768+i)*4;img.data.set([f,f*1.01,f*1.04,255],p)}
g.putImageData(img,0,0)
for(let i=0;i<1400;i++){let x=stoneHash(i,8,9)*768,y=stoneHash(i,5,3)*384,r=1+stoneHash(i,2,7)**8*11
for(const u of [x,x-768,x+768]){
 if(u+r*4<0||u-r*4>768)continue
 const pit=g.createRadialGradient(u,y,0,u,y,r*1.22)
 for(const [t,c] of [[0,'#dce2ff3a'],[.29,'#2d314247'],[.56,'#22293e7a'],[.71,'#e9e5cd97'],[.82,'#ffffff20'],[1,'#ffffff00']])pit.addColorStop(t,c)
 g.fillStyle=pit;g.fillRect(u-1.25*r,y-1.25*r,2.5*r,2.5*r)
 if(r>10)for(let a=0;a<34;a++){
  let angle=a*2.4,span=r*(1.3+stoneHash(i,a,17)*3.4)
  g.beginPath();g.moveTo(u,y);g.lineTo(u+span*Math.cos(angle),y+span*Math.sin(angle));g.strokeStyle='#fff6da24';g.lineWidth=.6;g.stroke()
 }
}}
let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
let m=new T.Mesh(new T.SphereGeometry(1,64,40),new T.ShaderMaterial({uniforms:{atlas:{value:tex},sunward:{value:V()},solar:{value:V()},earth:{value:V()},shadow:{value:0},silhouette:{value:0}},vertexShader:'varying vec2 st;varying vec3 norm;void main(){st=uv;norm=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:discGLSL+`uniform sampler2D atlas;uniform vec3 sunward,solar,earth;uniform float shadow,silhouette;varying vec2 st;varying vec3 norm;
void main(){vec3 n=normalize(norm);vec3 col=texture2D(atlas,st).rgb;
float relief=col.g;
vec2 slope=vec2(dFdx(relief),dFdy(relief));
vec3 litNormal=normalize(n-vec3(slope,0.)*.44);
float light=dot(litNormal,sunward);
vec3 point=.27270444*n;
float lit=shadow>.5?discVisibility(solar-point,earth-point,1.):1.;
float scatter=smoothstep(.25,.9,length(cross(earth-point,sunward)));
vec3 umbra=mix(vec3(.124,.017,.005),vec3(.39,.068,.015),scatter);
vec3 flux=mix(umbra,vec3(1.42,1.405,1.37),lit);
vec3 fill=vec3(.018,.026,.043)*(.19+.81*lit);
gl_FragColor=vec4(mix(col*(fill+pow(max(0.,light),.73)*flux),vec3(.0003,.0006,.0012),silhouette),1.);
#include <colorspace_fragment>
}`}))
scene.add(m);return m}
const luna=makeLuna()
const skyChart=document.createElement('canvas'),chart=skyChart.getContext('2d')
skyChart.style.pointerEvents='none';cv.before(skyChart)
let chartPitch=.72,chartAngle=0,chartHits=[],starsFar=Array.from({length:225},(_,i)=>[(i*.75487766)%1,(i*.56984029)%1,1+i%4])
const atlasCam=cam.clone()
let orbitLabels=true
function installAtlasControls(){
 const b=btn($('footer'),'Aa',()=>{
  orbitLabels=!orbitLabels
  b.setAttribute('aria-pressed',String(orbitLabels))
  dirty=true;wakeWorld()
 })
 b.id='orbitLabels';b.title='Подписи планет'
 b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed','true')
 const speed=$('#badge')
 speed.setAttribute('role','button');speed.tabIndex=0
 speed.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();speed.click()}
 })
}
function skyVisible(){return scale*R<Math.hypot(Math.max(dx,innerWidth-dx),Math.max(dy,innerHeight-dy))*1.06}
function drawAtlas(){
if(!skyVisible()&&skyChart.hidden)return
skyChart.hidden=!skyVisible()
let g=chart,w=innerWidth,h=innerHeight,dpr=Math.min(handheld?1.75:2,devicePixelRatio,Math.sqrt(2800000/(w*h)))
if(skyChart.width!==Math.round(w*dpr)||skyChart.height!==Math.round(h*dpr)){
skyChart.width=Math.round(w*dpr);skyChart.height=Math.round(h*dpr);g.setTransform(dpr,0,0,dpr,0,0)}
g.clearRect(0,0,w,h);chartHits=[]
let far=zoom<.14
$('#badge').title=far?'Обзор орбит. Нажми для ускорения на сутки за секунду, паузы и возврата к текущему времени. Размеры и расстояния условны.':''
skyChart.style.zIndex=""
// Ease the city UI away before the orbital labels appear.
document.body.style.setProperty('--local-ui',smooth(.24,.38,zoom))
document.body.classList.toggle('atlas',far)
if(!skyVisible())return
let backdrop=$('#sky')
backdrop.style.transform='translate3d('+Math.sin(chartAngle)*w*.012+'px,'+Math.sin(chartPitch)*h*.014+'px,0) scale(1.035)'
let z=Math.max(0,Math.log(.65/zoom)),pan=smooth(2.8,6.8,z),t=systemTime
g.fillStyle='#050919';g.globalAlpha=.31*pan;g.fillRect(0,0,w,h)
for(let [u,v,l] of starsFar){
let x=((u*w+l*(center.x*8+Math.sin(chartAngle)*18+z*3))%w+w)%w,y=((v*h+l*(center.y*8+chartPitch*12))%h+h)%h
g.fillStyle=l===4?'#ffe3b9':'#bee1ff';g.globalAlpha=(.25+.14*Math.sin(ticker*.7+u*333))*l*.54
g.fillRect(x,y,l*.4,l*.4)}
g.globalAlpha=1
// Match the perspective radius to the live orthographic globe.
let fade=1-smooth(.15,.21,zoom)
let dist=Space.EARTH.r*1e-5*h/(2*Math.tan(22*pi/180)*scale*R)
// Keep the distant sky in the same direction during the local zoom.
let skyDistance=dist*(1+(zoom/.30-1)*smooth(.26,.36,zoom))
let bodies=Flight3D.overview(renderer,t,skyDistance,chartAngle,chartPitch,w/h,fade,zoom<.15?null:id=>{
if(id==='earth')return {x:2*dx/w-1,y:1-2*dy/h,r:2*scale*R/h}
let p=luna.position.clone().project(cam)
return {x:p.x,y:p.y,r:luna.visible?2*luna.scale.x*scale/h:0}},lunarTime(),mapFrame,ephemeris)
let earth=bodies.find(p=>p.b.id==='earth'),moon=bodies.find(p=>p.b.id==='moon')
let cx=dx+(earth.x-dx)*fade,cy=dy+(earth.y-dy)*fade
let unit=scale+(earth.r/R-scale)*fade
atlasCam.copy(cam)
Object.assign(atlasCam,{left:-cx/unit,right:(w-cx)/unit,top:cy/unit,bottom:(cy-h)/unit})
atlasCam.updateProjectionMatrix()
// The lunar projection is shared with turnMoon, including during UI easing.
if(zoom<.15){
luna.position.copy(center).multiplyScalar(moon.depth<earth.depth?R*1.5:-R*1.5).addScaledVector(right,(moon.x-cx)/unit).addScaledVector(north,(cy-moon.y)/unit)
luna.scale.setScalar(moon.r/unit)}
earth.x=cx;earth.y=cy;earth.r=unit*R
let lunarScreen=luna.position.clone().project(atlasCam)
moon.x=(1+lunarScreen.x)*w/2;moon.y=(1-lunarScreen.y)*h/2;moon.r=luna.scale.x*unit
g.globalAlpha=1-smooth(.15,.24,zoom)
g.font='600 12px system-ui';g.textAlign='center'
let labels=[]
for(let point of bodies.sort((a,b)=>a.depth-b.depth)){
let {x,y,r,b,depth}=point
if(depth>1||depth< -1||x<0||y<0||x>w||y>h||b.id==='moon'&&dist>500)continue
if(zoom>=.15&&(b.id==="earth"||Math.hypot(x-cx,y-cy)<unit*R))continue
chartHits.push(point)

if(b.star&&r<6){g.save();g.fillStyle="#fff3c4";g.shadowColor="#ffab47";g.shadowBlur=16;g.beginPath();g.arc(x,y,6,0,tau);g.fill();g.fill();g.restore()}
if(r<6&&b.id==='moon'){
let size=Math.max(r,b.gas?7:5),shine=g.createRadialGradient(x-size*.38,y-size*.4,0,x,y,size)
shine.addColorStop(0,'#fffbee');shine.addColorStop(.38,b.color);shine.addColorStop(1,'#172138')
g.save();g.shadowColor=b.color;g.shadowBlur=8;g.fillStyle=shine;g.beginPath();g.arc(x,y,size,0,tau);g.fill()
if(b.ring){g.strokeStyle=b.color;g.beginPath();g.ellipse(x,y,size*1.65,size*.42,-.45,0,tau);g.stroke()}g.restore()}
if(zoom<.14&&!orbitLabels)continue
const edge=g.measureText(b.name).width*.5+9
const tx=Math.max(edge,Math.min(w-edge,x))
let ty=y+Math.max(r,4)+16
for(let offset of [0,16,-34,32,-50,48,-66,64]){
let yy=ty+offset
if(yy<(mobile?101:76)||yy>h-82||labels.some(([a,c])=>Math.abs(tx-a)<75&&Math.abs(yy-c)<16))continue
labels.push([tx,yy]);g.strokeStyle='#07101f';g.lineWidth=3;g.strokeText(b.name,tx,yy);g.fillStyle='#eef6ff';g.fillText(b.name,tx,yy);break}}
g.globalAlpha=1}
const targets=[Space.MOON,...Space.PLANETS.filter(b=>b.id!=='earth')]
let logOwner='',surveyed=new Set(),lastScan=-1
function surveyLog(){
let k='selene-survey:'+location.pathname+':'+uid
if(logOwner!==k){
logOwner=k;surveyed=new Set()
try{surveyed=new Set(JSON.parse(localStorage.getItem(k)||'[]'))}catch{}}
return surveyed}
function logEncounters(ms){
if(ms-lastScan<500)return
lastScan=ms
for(let city of me()?.ids||[]){
let m=s.towns[city]?.mission
if(!m||m.phase==='lost')continue
let b=targets.find(t=>t.id===m.body)
if(!b||surveyLog().has(b.id)||!(Math.hypot(m.x,m.y,m.z||0)<=b.r*3))continue
surveyed.add(b.id)
try{localStorage.setItem(logOwner,JSON.stringify([...surveyed]))}catch{}
note('Открыт подробный обзор · '+b.name)}}
let scopeFrame=0
function telescope(body=Space.MOON){
cancelAnimationFrame(scopeFrame)
let known=surveyLog().has(body.id),index=targets.indexOf(body)
box('Обсерватория','<div class="row scopeRow"><button id="prevBody" aria-label="Предыдущий объект">‹</button><select id="targetBody" aria-label="Объект наблюдения">'+targets.map((b,i)=>'<option value="'+i+'">'+b.name+(surveyed.has(b.id)?' ✓':'')+'</option>').join('')+'</select><button id="nextBody" aria-label="Следующий объект">›</button></div><div id="ocular"><span id="scopeLabel">'+(known?'АРХИВ ЭКСПЕДИЦИИ':'ТЕЛЕСКОП')+'</span></div><label class="row">Увеличение <input type="range" id="scopeZoom" min=".65" max="'+(known?2.4:1.24)+'" step=".01" value="1"><output id="scopeFactor">1.0×</output></label><p>'+body.name+' · '+Math.round(body.r/1000)+' км · '+(body.gas?'газовый гигант':body.atm?'есть атмосфера':'без атмосферы')+'</p><p class="muted">'+(known?'Вращай модель пальцем или мышью.':'Для подробного обзора подлети на ракете своего города на высоту до '+Math.round(2*body.r/1000)+' км. Учебные полёты не учитываются.')+'</p><small>Исследовано '+surveyed.size+' из '+targets.length+' · на этом устройстве</small>')
let select=$('#targetBody');select.value=index;select.onchange=()=>telescope(targets[+select.value])
$('#prevBody').onclick=()=>telescope(targets[(index+targets.length-1)%targets.length])
$('#nextBody').onclick=()=>telescope(targets[(index+1)%targets.length])
let lens=$('#ocular'),scope=Flight3D.observe(body,known),drag=null
scope.canvas.style.filter=known?'none':'blur(1.6px) saturate(.82)'
lens.prepend(scope.canvas)
lens.onpointerdown=e=>{lens.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
lens.onpointermove=e=>{if(drag){scope.move(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY]}}
lens.onlostpointercapture=()=>drag=null
let z=$('#scopeZoom');z.oninput=()=>{scope.zoom(+z.value);$('#scopeFactor').textContent=(+z.value).toFixed(2)+'×'}
lens.onwheel=e=>{e.preventDefault();z.value=+z.value*Math.exp(-e.deltaY*.001);z.oninput()}
let prev=-100
function tick(ms){if(!dlg.open||!lens.isConnected)return
if(ms-prev>32){scope.draw(ms);prev=ms}
scopeFrame=requestAnimationFrame(tick)}
tick(performance.now())}
function skyTools(){
let brand=$('header div'),time=document.createElement('time')
time.id='realClock';time.title='Местное время устройства'
brand.append(time)
let update=()=>{let now=new Date(),t=now.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})
time.textContent='◷ '+t+' · у тебя'
let dt=dlg.querySelector(':scope >.row:first-child h2')
if(dlg.open&&dt){let tm=dt.parentNode.querySelector('time')||document.createElement('time');tm.style.cssText='font:12px system-ui;color:#a8d2ce';tm.textContent=t;dt.after(tm)}
let flightClock=$('#sfsTopLeftBtns')
if(flightClock&&!flightClock.querySelector('time'))flightClock.append(document.createElement('time'))
if(flightClock)flightClock.querySelector('time').textContent=t}
update();setInterval(update,1000)
let open=btn($('header'),'<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width="1.7"><path d="m3 12 15-9 3 6-16 6zM11 13l-5 8m5-8 5 8m-5-8v8M15 5l2.6 5.2M2 14l-1 1"/></svg>',()=>telescope());open.id='scopeBtn';open.title='Телескоп';open.setAttribute('aria-label','Телескоп')}

function chartTap(x,y){
let a=chartHits.filter(p=>Math.hypot(p.x-x,p.y-y)<Math.max(17,p.r)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]
if(!a)return
let b=a.b
box(b.name,'<p>'+ (b.star?'Звезда':b.id==='moon'?'Спутник Селены':b.gas?'Газовый гигант':b.atm?'Каменистая планета с атмосферой':'Каменистая планета без атмосферы')+'</p><p>Радиус '+Math.round(b.r/1000)+' км · '+(b.mu/b.r**2).toFixed(2)+' м/с²</p>'+(b.au?'<p>Орбита '+b.au+' а.е.</p>':''))
if(targets.some(t=>t.id===b.id))btn(dlg,'Открыть телескоп',()=>telescope(targets.find(t=>t.id===b.id)),'action')
if(!b.star&&!b.gas&&b.id!=='earth')btn(dlg,'🏗 3D-колония · '+b.name,()=>{dlg.close();openColony(b.id)},'action')
btn(dlg,'Вернуться к Селене',()=>{dlg.close();fly(center,1)},'action')}
// Local orrery clock. Never mutate a mission, city tick or server time.
let systemTime=0,orbitRate=1,atlasPreview=null
const ephemeris=makeSolarFrame(T,Space),solarAxis=ephemeris.axis,solarRay=ephemeris.ray
const globeToMap=ephemeris.body,mapFrame=new T.Quaternion()
let localSunHour=12
function worldSeconds(){return online?ticker:(s.solarSeconds??ticker)}
function speedLabel(){return 'Орбиты · '+(orbitRate===1?'сейчас':orbitRate?'обзор ×720':'обзор на паузе')}
function lunarTime(){return ephemeris.moonTime}
function solarHour(v){
return (36+12*Math.atan2(v.x*solarRay.z-v.z*solarRay.x,v.x*solarRay.x+v.z*solarRay.z)/pi)%24}
function sunlight(v){return smooth(-.19,.32,v.dot(solarRay))*Math.sqrt(ephemeris.visibility(v))}
function streetVertical(){return Rooms.active?null:StreetPlay.localEye()?.up}
function updateSun(){
ephemeris.at(skySeconds())
systemTime=ephemeris.orbitTime
const up=streetVertical()
localSunHour=solarHour(up||currentCell.v)
if(directorSky)mapFrame.copy(directorSky)
else mapFrame.copy(globeToMap).multiply(cam.quaternion)
let eul=new T.Euler().setFromQuaternion(mapFrame,'YXZ')
// Zoom only changes distance. Retain the complete local orientation, including roll.
chartAngle=eul.y
chartPitch=-eul.x
const lightDir=solarRay
sun.target.position.copy(target)
if(zoom>=135)Sight.shadow(sun.target.position,lightDir)
amb.position.copy(up||center)
sun.position.copy(sun.target.position).addScaledVector(lightDir,82)
sun.target.updateMatrixWorld()
lightSpot.value.copy(up||center).add(solarRay).normalize()}
function turnMoon(dt){
if(dt)advanceSky(dt)
updateSun();luna.visible=zoom<2.55
if(!luna.visible)return
const view=mapFrame.clone().invert()
let moonView=ephemeris.satellite.clone().multiplyScalar(Space.MOON.orbitR).applyQuaternion(view),a=moonView.x,b=-moonView.z
// Limit apparent orbital extent as the camera approaches the surface.
let rad=R*scale,focal=innerHeight/(2*Math.tan(22*pi/180))
// Below the blend the perspective projection agrees with the orbital atlas.
const raw=rad*Space.MOON.orbitR/Space.EARTH.r
const start=raw*.151/zoom, range=Math.max(start*.22,Math.min(innerHeight*.65,innerWidth*.40)-start)
const extent=raw<=start?raw:start+range*Math.tanh((raw-start)/range)
const angular=extent/Space.MOON.orbitR,projected=angular/(1+b*angular/focal)
const x=a*projected,y=moonView.y*projected
const r=projected*Space.MOON.r*(1+.53*smooth(.16,.72,zoom))*(1-smooth(1.8,2.55,zoom))
luna.position.copy(center).multiplyScalar(b<0?R*1.5:-R*1.5).addScaledVector(right,x/scale).addScaledVector(north,y/scale)
lightMoon(luna,ephemeris,view)
luna.quaternion.copy(cam.quaternion).multiply(view).multiply(ephemeris.lunarSpin)
luna.scale.setScalar(r/scale)}

const satellites=[]
function buildSatellite(j){
let g=group(scene),gold=['#ffc556','#ffd779','#fa8790','#a0f2dc'][j]
shape(g,gold,0,0,0,.71,.7,.72);shape(g,'#f0f2ff',0,.48,0,.83,.35,.83,cyl)
for(let sign of [-1,1]){
shape(g,'#dfefff',sign*1.12,0,0,1.65,.95,.10)
for(let u=0;u<4;u++)for(let v of [-1,1])shape(g,'#2861bb',sign*(.62+.36*u),v*.218,.06,.327,.397,.08)}
shape(g,'#c8deff',0,-.53,0,.09,.61,.09);shape(g,gold,0,-.84,0,.27,.27,.27,sphere)
satellites.push(g)}
let satPress=null,skyMouse=null
function satelliteAt(x,y,touch=false){
let best=null,distance=touch?31:23
satellites.forEach((g,i)=>{
if(!g.visible||g.scale.x*scale<1)return
let p=g.position.clone().project(cam),sx=(1+p.x)*innerWidth/2,sy=(1-p.y)*innerHeight/2
let d=Math.hypot(sx-x,sy-y)
if(d<distance&&p.z>=-1&&p.z<=1){distance=d;best={i,x:sx,y:sy,owner:i?s.satellites?.[i-1]?.owner:null}}})
return best}
const satFocus=document.createElement('div')
satFocus.style.cssText='position:fixed;pointer-events:none;width:52px;height:52px;border:1px solid #a2ffec;border-radius:50%;box-shadow:0 0 16px #51f4e866;transform:translate(-50%,-50%);z-index:1'
satFocus.hidden=true;document.body.append(satFocus)
cv.addEventListener('pointerleave',()=>skyMouse=null)
function hintSatellite(){
let pick=skyMouse&&!dlg.open&&satelliteAt(...skyMouse)
satFocus.hidden=!pick
if(pick){satFocus.style.left=pick.x+'px';satFocus.style.top=pick.y+'px';cv.style.cursor='pointer'}
else if(cv.style.cursor==='pointer')cv.style.removeProperty('cursor')}
function satelliteInfo(owner){
let index=owner==null?-1:(s.satellites||[]).findIndex(a=>a.owner===owner)
if(owner!=null&&index<0){spaceMenu();return}
let a=s.satellites?.[index],name=a?'Спутник · 0'+(index+1):'Рассвет'
let icon='<div style="background:radial-gradient(ellipse at center,#245785,#0a1631);border-radius:16px;padding:9px 0;text-align:center"><svg width="190" height="88" viewBox="0 0 190 88" aria-hidden="true"><g transform="rotate(-13 95 44)"><path d="M18 44H172M95 10V79" stroke="#bcd2ef" stroke-width="5"/><path d="M8 26h56v36H8zM126 26h56v36h-56z" fill="#2a61b1" stroke="#d1e7ff" stroke-width="3"/><path d="M22 26v36m14-36v36m14-36v36m90-36v36m14-36v36m14-36v36M8 44h56m62 0h56" stroke="#99c9ff"/><rect x="75" y="23" width="40" height="42" rx="6" fill="#ffc45b"/><circle cx="95" cy="44" r="12" fill="#152846" stroke="#ffecbc" stroke-width="4"/><path d="M78 7a17 11 0 0 0 34 0" fill="#e9f3ff"/></g></svg></div>'
box(name,icon+'<p style="color:#97ebcf">● На орбите · '+(a?'Спутник игрока':'Научный спутник')+'</p>')
function refresh(){
let active=(s.satellites||[]).find(v=>v.owner===owner)
let el=$('#satData')
if(!el)return
if(!active){el.textContent='Срок службы завершён';return}
let days=60-active.left
el.innerHTML='<p>Владелец · '+playerName(owner)+(owner===uid?' (вы)':'')+'<br>Место запуска · '+title(active.id)+'</p><div class="grid"><div class="cell">Осталось дней<b>'+active.left+' из 60</b></div><div class="cell">Доход за день<b>25 ◈ и 2 очка</b></div></div><p>За '+days+' дн. город получил '+days*25+' ◈ и '+days*2+' очк.</p>'}
if(a){
dlg.insertAdjacentHTML('beforeend','<div id="satData"></div>');refresh()
let timer=setInterval(()=>{if(!dlg.open||!$('#satData'))clearInterval(timer);else refresh()},1000)
btn(dlg,'Перейти в '+nameOf(a.id)+' ↗',()=>travel(a.id,195),'action')
}else dlg.insertAdjacentHTML('beforeend','<p>Постоянный спутник планеты. Летает по собственной орбите и не занимает ни одного из трёх мест для игроков.</p><p>Принадлежит научной программе Selene. Доход городам не начисляет.</p>')
btn(dlg,'Все спутники →',spaceMenu)}

function orbitals(){
let n=1+(s.satellites?.length||0)
while(satellites.length<n)buildSatellite(satellites.length)
satellites.forEach((g,i)=>{
g.visible=zoom>.32&&zoom<2.35&&i<n;if(!g.visible)return
let a=.34+i*1.87+ticker*(.047+i*.006),inc=.26+i*.83
let v=V(Math.cos(a),Math.sin(a)*Math.cos(inc),Math.sin(a)*Math.sin(inc)).applyAxisAngle(up,i*1.97)
g.position.copy(v).multiplyScalar(R*(1.19+i*.047));g.scale.setScalar((mobile?8:10)/scale*(1-smooth(1.7,2.35,zoom)))
g.quaternion.copy(cam.quaternion);g.rotateZ(.38*Math.sin(a*2+i));g.rotateX(.3);g.visible=v.dot(center)>0||v.clone().cross(center).length()*(1.19+i*.047)>1.06})
hintSatellite();{let oe=$('#orbit'),ot='◉ Орбита · '+(n-1)+'/3';if(oe.textContent!==ot)oe.textContent=ot}}
function spaceMenu(){
let list=s.satellites||[],owned=list.find(a=>a.owner===uid)
box('Низкая орбита','<p>Над планетой летает научный спутник «Рассвет». Для игроков есть три места. Один аппарат на игрока. Спутник приносит городу запуска 25 ◈ и 2 очка за сутки в течение 60 дней.</p>')
btn(dlg,'Лунная программа →',spaceProgram,'action');btn(dlg,'🏗 Планетарные колонии (3D)',()=>{dlg.close();openColony('moon')},'action');btn(dlg,'🧪 Тестовый полёт и сборка (бесплатно)',()=>spaceProgram(true),'action');btn(dlg,'Рассвет · научный спутник ↗',()=>satelliteInfo(null))
for(let i=0;i<3;i++){
let a=list[i]
if(a)btn(dlg,'Орбита 0'+(i+1)+' · '+playerName(a.owner)+' · '+nameOf(a.id)+' · '+a.left+' дн.',()=>satelliteInfo(a.owner))
else dlg.insertAdjacentHTML('beforeend','<p>○ Орбита 0'+(i+1)+' · свободна</p>')}
if(own()&&!owned&&list.length<3){
let t=cur()
btn(dlg,'Запуск · 500 очков и 2 500 ◈',async()=>{if(await act('launch')){dlg.close();fly(center,1);note('Спутник вышел на орбиту')}},'action')
dlg.insertAdjacentHTML('beforeend','<p>В городе '+(t.science||0)+' очков и '+t.cash+' ◈. Очки дают строительство, задания и развитие. Университет добавляет 5 очков за уровень в сутки.</p>')}
else if(!own()&&!owned)btn(dlg,'Выбрать город',mine)
btn(dlg,'Показать планету',()=>{dlg.close();fly(center,1)})}

const showLand=mountainRange()
// Project the full boundary onto the same tangent plane as the
// surveyor. Convert the plot area with the same scale as the street.
function hectares(c){
 if(c._hectares!=null)return c._hectares
 let a=localPoint(c,c.pts.at(-1)),area=0
 for(const v of c.pts){
  const b=localPoint(c,v)
  area+=a.x*b.z-b.x*a.z
  a=b
 }
 return c._hectares=Math.round(Math.abs(area)*.5*StreetUnits.metres**2/10000)
}
function terrainName(c){return (c.high?'Горы':c.near.some(n=>n.r<0)?'Берег':'Равнина')+' · '+urbanStyle(c.id)+' · '+hectares(c)+' га · '+E.capacity(c.id)+' уч.'}
function testService(e){
let d=current(),v=ground(e.clientX,e.clientY)
if(!d||!v||tool.id!==id)return
let near=localPoint(currentCell,v),idx=-1,best=3*d.step**2
d.lots.forEach((p,i)=>{let q=insideLot(p,near)?-1:p.v.distanceToSquared(near);if(q<best){best=q;idx=i}})
let t=cur(),k=tool.k,field=({6:'park',30:'park',31:'park',7:'care',8:'school'})[k]
if(idx===tool.pick&&tool.day===t.day&&e.type!=='pointerup')return
tool.day=t.day;tool.pick=idx;tool.valid=false;$('#place').disabled=true
if(trace){dispose(trace);trace=null}
let hint=$('#hint'),before=E.network(t)
if(idx>=0&&t.fields?.[idx]){hint.textContent='Сначала убери посевы';return}
if(idx<0||t.lots[idx][0]||!before.access[idx]){hint.textContent='Выбери свободное место у дороги';return}
if(!E.serviceFit(t,idx)){hint.textContent='Участок слишком узкий. Выбери соседний.';return}
let copy={...t,lots:t.lots.slice()};copy.lots[idx]=[k,1]
let after=E.network(copy),count=0,total=0,covered=0,arr=[]
for(let [i,p] of d.lots.entries()){
let [type,l]=t.lots[i],beds=E.types[type][3]*l
total+=beds
if(after[field][i])covered+=beds
if(i!==idx&&(!after[field][i]||before[field][i]))continue
if(beds)count++
for(let j=0;j<p.cell.length;j++)seg(arr,surface(p.cell[j],.22),surface(p.cell[(j+1)%p.cell.length],.22))}
trace=lines(d.root,arr,0xffed84);trace.material.depthTest=false;trace.renderOrder=50
highlight(idx)
hint.textContent='Новых домов в охвате +'+count+' · мест '+covered+'/'+total
if(t.request?.k===k){
 let home=t.request.home,yes=after[field][home]
 hint.textContent='Дом № '+(home+1)+(yes?' · ✓ получит доступ':' · вне охвата')+' · новых домов '+count
}
tool.valid=true;$('#place').disabled=e.type!=='pointerup'}
function services(k){
edit('service',k,E.types[k][0]+' · '+E.price(cur(),k,0)+' ◈')
let b=btn($('#editor'),'Строить',async()=>{if(!tool?.valid)return
let n=tool.pick
if(!tool.fixed)return note('Сначала нажми на участок')
if(await act('build',n,k)){endTool();if(cur().request&&E.streetRequest(cur()).ready)meetResident();else note('Готово · '+E.types[k][0])}},'action')
b.id='place';b.disabled=true;$('#hint').textContent='Нажми на участок, чтобы закрепить выбор'}
let mayorTab=0,mayorCity=-1
function residentName(p){
// Preserve surnames in older diaries. New worlds use the birth household
// (three residents), including when reconstructing a friend from an event.
const index=s.familySurnames?Math.floor(p.identity/3)*5+(p.origin||0):Math.floor(p.identity/16)
const name=residentFirst(p),surname=last[index%last.length]
return name+' '+(s.familySurnames&&surname==='Орлов'&&['Аня','Оля','Фая','Соня','Ира','Эмма','Лив','Лия'].includes(name)?'Орлова':surname)}
function eventText(e){
if(!e.peer)return e.text
let [origin,identity,generation]=e.peer.split('/').map(Number)
return e.text+' · '+residentName({origin,identity,generation})}
function lifeStory(p){
if(!own()||!p)return
let t=cur(),idx=t.families.indexOf(p)
if(idx<0)return note('Житель переехал')
let kind=E.trait(p),peer=s.towns[p.friendCity]?.families?.find(q=>E.socialKey(q)===p.friend)
box(residentName(p),'<div id=ecoBody><div id=ecoData></div></div>')
dlg.scrollTop=0
let el=$('#ecoData'),out=x=>el.insertAdjacentHTML('beforeend',x)
out('<small>ПОКОЛЕНИЕ '+(p.generation||1)+' · ВОЗРАСТ '+p.age+'</small><strong>'+E.socialTraits[kind]+'</strong><p>'+['Чаще встречается с друзьями в парке.','Ищет доступное жильё, пока копит на своё.','Учится вдвое быстрее рядом со школой.','Раз в пять дней получает дополнительный опыт за самостоятельную работу.'][kind]+'</p>')
out('<div class=cell>Личная цель<b>'+E.aspirations[kind]+'</b>'+(p.fulfilled?'Выполнено · день '+p.fulfilled:'В процессе')+'</div>')
for(let [i,f] of Object.entries(t.business||{}))if(f.owner===E.socialKey(p)){
out('<br><small>СВОЁ ДЕЛО · С '+f.since+' ДНЯ</small><strong>'+E.types[f.kind][0]+' № '+(+i+1)+'</strong><p>'+E.shopStyles[f.style]+' · резерв '+f.capital+' ◈ · выплаты '+f.paid+' ◈ · вклад 64 ◈</p>')
btn(el,'Открыть отчёт о бизнесе ↗',()=>marketReport(2),'slim')}
if(peer){
out('<br><small>'+(p.partner?'СЕМЬЯ':p.bond>=5?'БЛИЗКАЯ ДРУЖБА':'ЗНАКОМСТВО')+'</small><strong>'+residentName(peer)+'</strong><div class=ecoMeter><i style="width:'+p.bond*5+'%"></i></div><p>'+(p.friendCity!==id?'На связи из города '+nameOf(p.friendCity):p.meeting!=null?'Планы на вечер · парк № '+(p.meeting+1):'Знакомы уже '+Math.max(1,s.epoch-p.met+1)+' дн.')+'</p>')
if(p.friendCity===id)btn(el,'История · '+residentName(peer),()=>lifeStory(peer),'slim')
else btn(el,'Посмотреть город ↗',()=>travel(p.friendCity,110),'slim')}
else out('<p>Знакомится с соседями и коллегами. В парках можно встретить жителей других кварталов.</p>')
btn(el,'Семейный дневник ↗',()=>familyJournal(p.house),'slim')
if(current()?.c.id===id&&people[idx]?.personKey===p.origin+'/'+p.identity)btn(el,'Наблюдать на карте',()=>follow(idx),'slim')
for(let a of p.ancestors||[])out('<div class=cell>Поколение '+a.generation+'<b>'+residentName({...p,generation:a.generation})+'</b>Образование · '+a.edu+(a.profession?' · мастер · '+E.types[a.profession][0]:'')+(a.fulfilled?' · цель достигнута':'')+'</div>')
for(let e of p.story||[])out('<div class=ecoLine><span>День '+e.day+' · '+eventText(e)+'</span></div>')}
function pinnedHouse(){
try{return localStorage.getItem('seleneFamily:'+uid+':'+id)}catch{return null}}
function regionalOrders(){
if(!own())return
let t=cur(),offers=E.tenders(s,t)
box('Заказы соседей','<div id=ecoBody><div id=ecoData></div></div>')
dlg.scrollTop=0
let el=$('#ecoData'),out=x=>el.insertAdjacentHTML('beforeend',x)
out('<small>ГРУЗОВОЙ ТЕРМИНАЛ · '+nameOf(t.id)+'</small><p>Город покупает одну партию за 9 дней. Контракт получает первый поставщик. Товар списывается при отправке.</p>')
if(!offers.length)out('<strong>Открытых заказов нет</strong>')
for(let v of offers){
out('<div class=ecoLine><span>'+nameOf(v.id)+'</span><b>'+v.left+' дн.</b></div><small>'+v.title+'</small><p>'+v.name+' · нужно '+v.qty+' · в запасе '+t.goods[v.item]+'</p>')
btn(el,'Отправить · +'+v.pay+' ◈',async()=>{if(await act('supplyCouncil',v.id,v.round))regionalOrders()},'slim').disabled=t.goods[v.item]<v.qty}
btn(el,'Вернуться в вестник',()=>cityPaper(),'slim')}
function cityPaper(index=0){
if(!own()||currentCell.r<0)return
let t=cur(),issues=t.paper||[],issue=issues[index]
box('Городской вестник','<div id=ecoBody><div id=ecoTabs></div><div id=ecoData></div></div>')
dlg.scrollTop=0
let el=$('#ecoData'),out=html=>el.insertAdjacentHTML('beforeend',html)
issues.forEach((v,i)=>btn($('#ecoTabs'),String(v.day),()=>cityPaper(i),i===index?'active':''))
out('<small>'+nameOf(t.id)+' · '+(issue?'ВЫПУСК ЗА ДЕНЬ '+issue.day:'ПЕРВЫЙ ВЫПУСК ЗАВТРА')+'</small>')
if(issue){
out('<strong>Обеды · '+issue.served+' из '+issue.total+'</strong>')
if(!issue.stories.length)out('<p>День прошёл спокойно. Все получили обед.</p>')
for(let v of issue.stories){
out('<div class="cell" style="margin:8px 0"><b>'+v.title+'</b>'+v.text+'</div>')
if(v.house&&t.families.some(p=>p.house===v.house))btn(el,'Дневник семьи ↗',()=>familyJournal(v.house),'slim')
else if(v.lot>=0&&t.lots[v.lot]?.[0])btn(el,'К участку № '+(v.lot+1)+' ↗',()=>lot(v.lot),'slim')}
if(index){btn(el,'К свежему выпуску',()=>cityPaper());return}}
out('<small>ЗАДАНИЕ МЭРА · '+(t.foodPrize?'ВЫПОЛНЕНО':'90 ◈')+'</small><strong>Обед для каждого</strong>')
if(!t.foodPrize)out('<div class=ecoMeter><i style="width:'+100*(t.foodStreak||0)/3+'%"></i></div><p>'+(t.foodStreak||0)+' из 3 дней подряд. Всем жителям нужен обед по 1 ◈ без оплаты из казны. При дефиците популярные магазины берут 2 ◈.</p>')
btn(el,'Заказы соседей · '+E.tenders(s,t).length+' ↗',regionalOrders,'slim').id='regionalOrders'
if(t.social){
out('<div class="cell">Жители с близким другом · '+t.social.friends+'<b>Встречи в парках · '+t.social.meetings+'</b>Личных целей достигнуто · '+t.social.goals+'</div>')
let hero=t.families.find(p=>p.meeting!=null)||t.families.find(p=>p.friend)
if(hero)btn(el,'История · '+residentName(hero)+' ↗',()=>lifeStory(hero),'slim').id='storyOpen'}
btn(el,'Проверить магазины ↗',()=>marketReport(2),'slim')
btn(el,'Автобусные линии ↗',()=>busMenu(),'slim')
if(t.lots.some(([k])=>k===29)){
out('<br><small>ИСПЫТАТЕЛЬНЫЙ СТЕНД · '+t.goods[1]+' ДЕТАЛЕЙ</small><p>Мастер космического центра может испытать один прототип в день. Производи детали из стали или покупай их у соседей.</p>')
if(t.labDay===t.day)out('<b>Испытания завершены · +12 науки</b>')
else btn(el,'Испытать · 3 детали → 12 науки',async()=>{if(await act('labRun'))cityPaper()},'slim')}
out('<br><small>ПОСТАВКИ СЕГОДНЯ</small>')
if(t.freight){out('<strong>'+nameOf(t.freight.from)+' · '+t.freight.qty*12+' порций</strong><p>'+(t.day<t.freight.due?'В пути.':'На разгрузке. Нужен работающий грузовой терминал со свободным местом.')+'</p>');return}
let offers=E.suppliers(s,t)
if(!offers.length){out('<p>Рядом нет свободных поставщиков.</p>');return}
out('<p>Отправка на следующий день через грузовой терминал. До магазинов груз везут по дорогам. За каждые 16 проданных партий поставщик растёт до 3 уровня.</p>')
for(let v of offers){
let cost=v.price*v.qty
out('<div class=ecoLine><span>'+nameOf(v.id)+' · ур. '+v.level+'</span><b>'+v.stock+' парт. · +'+v.rate+'/день</b></div>')
if(v.qty)btn(el,'Заказать '+v.qty*12+' порц. за '+cost+' ◈',async()=>{if(await act('buyFood',v.id,cost))cityPaper()},'slim')}}
function familyJournal(house){
if(!own()||currentCell.r<0)return
let t=cur(),ps=E.peopleOf(t),a=E.stats(t,s),group=ps.filter(p=>p.house===house)
if(!group.length)return marketReport(1)
let h=group[0],u=t.housing?.units.find(x=>x.i===h.home)
let spare=group.reduce((n,p)=>n+Math.max(0,(t.wallets[ps.indexOf(p)]??0)-12),0)
box('Семейный дневник','<div id=familyPage></div>');dlg.scrollTop=0
let el=$('#familyPage'),out=x=>el.insertAdjacentHTML('beforeend',x)
let pinned=pinnedHouse()===house
btn(el,pinned?'★ Убрать из мэрии':'☆ Закрепить в мэрии',()=>{
try{localStorage.setItem('seleneFamily:'+uid+':'+id,pinned?'':house)}catch{return note('Сохранение недоступно')}
panel();familyJournal(house)},'slim').id='pinFamily'
out('<p>'+group.map(residentName).join(' · ')+'</p>')
const offGrid=group.filter(p=>p.home>=0&&a.electric.houses.includes(p.home))
if(offGrid.length){
 const head=offGrid.find(p=>p.heating?.collect&&p.heating?.source>=0),n=head?.home??offGrid[0].home
 const paid=offGrid.reduce((cost,p)=>cost+(p.heating?.paid||0),0)
 const note=head?residentName(head)+' ходит за дровами в лесничество № '+(head.heating.source+1)+'.':offGrid.some(p=>p.heating)?'Дрова пришлось заказать с доставкой.':'До подключения нужны дрова.'
 out('<div class="cell">Дом № '+(n+1)+' · Дровяная печь<b>'+note+'</b><small>'+(paid?'Семья потратила '+paid+' ◈ за день. ':'')+'Отопление от сети снимет расходы на дрова.</small></div>')
 btn(el,'Подвести свет ↗',()=>GridDesk.open(n),'action').id='familyGrid'
}
let support=group.reduce((sum,p)=>sum+Math.max(0,p.support||0),0)
out('<div class="cell">При выборе жилья важнее всего<b>'+['Доступная аренда','Близость к работе','Качество района'][E.priority(h)]+'</b><small>'+(support?'Сегодня близкие передали друг другу '+support+' ◈ на повседневные расходы.':'Семья помогает тем, у кого осталось меньше 3 ◈. Каждый сохраняет резерв 12 ◈.')+'</small></div>')
if(h.deed)out('<strong>Своё жильё · № '+(h.home+1)+'</strong><p>Содержание стоит 1 ◈ за место в день. При продаже другой семье выплачивается полная цена, при выкупе фондом — 90%.</p>')
else if(u){
let goal=E.homePrice(u)*group.length
out('<small>СВОЁ ЖИЛЬЁ · '+spare+' / '+goal+' ◈</small><div class=ecoMeter><i style="width:'+Math.min(100,100*spare/goal)+'%"></i></div><p>Семья может выкупить места после трёх дней в одном доме. Каждый оставит в запасе 12 ◈.</p>')}
let history=[]
for(let p of group){
let j=ps.indexOf(p),name=residentName(p)
out('<div class=ecoLine><b>'+name+' · '+p.age+' г.</b><span>'+(t.wallets[j]??12)+' ◈</span></div><p>'+(E.workStatus(p)||(p.remote?'Работа · '+nameOf(p.remote.id):p.job>=0?E.types[t.lots[p.job]?.[0]||0][0]+' № '+(p.job+1):'Ищет работу'))+' · образование '+p.edu+(p.course?' · курс, осталось дней '+p.course:'')+'</p>')
btn(el,E.socialTraits[E.trait(p)]+' · история ↗',()=>lifeStory(p),'slim')
if(E.canWork(p)&&!p.course&&p.edu<(a.levels[13]?3:2)&&a.levels[8]){
let b=btn(el,'Обучение · 2 дня · 25 ◈',async()=>{if(await act('study',p.origin,p.identity))familyJournal(house)},'slim')
b.disabled=t.cash<25}
if(people[j]?.personKey===p.origin+'/'+p.identity&&current()?.c.id===id)btn(el,'Наблюдать · '+name,()=>follow(j),'slim')
for(let e of p.story||[])history.push({...e,name})}
out('<small>СОБЫТИЯ СЕМЬИ</small>')
for(let e of history.sort((x,y)=>y.day-x.day).slice(0,12))out('<div class=ecoLine><span>День '+e.day+' · '+e.name+'<br>'+eventText(e)+'</span></div>')
btn(el,'Все семьи',()=>marketReport(1),'slim')}
function marketReport(tab=0){
if(!own()||currentCell.r<0)return
let t=cur(),h=t.housing,a=E.stats(t,s)
box('Городская экономика','<div id=ecoBody><div id=ecoTabs></div><div id=ecoData></div></div>')
dlg.scrollTop=0
let page=$('#ecoData'),out=x=>page.insertAdjacentHTML('beforeend',x)
;['Жильё','Семьи','Бизнес'].forEach((v,i)=>btn($('#ecoTabs'),v,()=>marketReport(i),i===tab?'active':''))
if(!h){out('<p>Первый отчёт появится после завершения дня. Сейчас свободно мест — '+Math.max(0,a.beds-t.pop)+'.</p>');return}
let row=(label,value)=>out('<div class=ecoLine><span>'+label+'</span><b>'+value+'</b></div>')
if(t.stage)out('<p>Один персонаж представляет '+E.scales[t.stage]+' жителей. Расчёты отчёта приведены на персонажа.</p>')
let total=h.classes.reduce((x,y)=>x+y,0)
if(!tab){
out('<small>АРЕНДА ЗА МЕСТО · ВЧЕРА</small><strong>'+h.avg+' ◈ / день</strong>')
row('Свободно сейчас',Math.max(0,a.beds-t.pop)+' из '+a.beds)
row('Влияние спроса на цену',(h.pressure>0?'+':'')+h.pressure+'%')
row('Сменили дом',h.moves+' сем.')
row('Живут в своём жилье',h.owners||0)
row('Семьи выкупили жильё',h.bought||0)
row('Из них у других семей',h.resales||0)
out('<p>Купить жильё можно после трёх дней в доме. Цена зависит от земли. При нехватке сбережений собственники могут продать жильё другой семье и переехать в более дешёвый дом.</p>')
out('<p>Парки, школы и клиники повышают цену земли. Новое жильё сдерживает рост аренды.</p>')
btn(page,'Цены на карте ↗',()=>edit('map','value','Цены на землю'),'action')
out('<small>АРЕНДА · ДО 6 ДНЕЙ</small><div class=ecoGraph>'+[...h.history].reverse().map(d=>'<div><b>'+d.rent+'</b><i style="height:'+Math.max(3,d.rent*12)+'px"></i>'+d.day+'</div>').join('')+'</div>')
out('<small>ДОМА · ЗАНЯТО ИЗ ВСЕГО</small>')
for(let u of [...h.units].sort((x,y)=>y.rent-x.rent))if(E.types[t.lots[u.i]?.[0]]?.[3])btn(page,'№ '+(u.i+1)+' · '+u.used+' / '+u.capacity+'<b>'+u.rent+' ◈ ↗</b>',()=>lot(u.i),'slim')
}else if(tab===1){
let families=[...new Map(t.families.map(p=>[p.house,p])).values()]
let list=btn(page,'Семейные дневники · '+families.length+' ↗',()=>{
box('Семьи · '+nameOf(id),'<p>Закрепи семью, чтобы следить за её жизнью из мэрии.</p>');dlg.scrollTop=0
for(let p of families)btn(dlg,(pinnedHouse()===p.house?'★ ':'')+residentName(p)+'<span>'+(p.deed?'Своё жильё':p.home>=0?'Дом № '+(p.home+1):'Заселение')+'</span>',()=>familyJournal(p.house),'slim familyEntry')},'action')
list.id='openFamilies'
out('<small>ДОХОД ПОСЛЕ НАЛОГОВ · ЗА ДЕНЬ</small>')
for(let [i,n] of h.classes.entries()){
row(E.strata[i]+' · '+['до 7','7–8,49','от 8,5'][i]+' ◈',n+' чел.')
out('<div class=ecoMeter><i style="width:'+100*n/Math.max(1,total)+'%"></i></div>')}
out('<p>Группа зависит от среднего заработка в семье. Учёба и смена работы меняют доход.</p>')
row('Аренда выше 40% дохода',h.burden+' чел.')
if(a.strained)out('<p>Больше половины жителей тратят на аренду свыше 40% дохода. Предел притока снижен на 1. Добавь жильё или компенсируй часть платы.</p>')
row('Расходы на бесплатные обеды',h.mealAid+' ◈')
row('Расходы на аренду из казны',(h.aidCost??h.aid)+' ◈')
out('<p>Компенсация снижает плату на 1 ◈ для жителей с низким доходом, если место стоит от 2 ◈.</p>')
btn(page,t.rentAid?'Отключить компенсацию':'Включить · до '+h.classes[0]+' ◈/день',async()=>{if(await act('rentAid',t.rentAid?0:1))marketReport(1)},'action').id='rentSwitch'
out('<small>ПЕРЕЕЗДЫ МЕЖДУ ГОРОДАМИ</small>')
if(!t.events.length)out('<p>По торговым маршрутам семьи могут переехать в город с более доступным жильём или лучшими условиями.</p>')
for(let e of t.events)row((e.from===id?'В ':'Из ')+nameOf(e.from===id?e.to:e.from)+' · '+(e.reason||'Переезд'),e.count+' чел.')
btn(page,'Торговые маршруты ↗',()=>{box('Маршруты');routesMenu()},'slim')
}else{
let privateShops=Object.entries(t.business||{}).filter(([,f])=>f.owner)
out('<small>ЧАСТНЫЙ БИЗНЕС · ВЛАДЕЛЬЦЕВ '+privateShops.length+'</small><strong>Семьям +'+(h.dividends||0)+' ◈ за день</strong>')
row('Налог с выплат',(h.shopTax||0)+' ◈')
out('<p>С 10-го дня раз в три дня жители могут арендовать кафе или рынок. Взнос 64 ◈. Из него 40 ◈ получает город, 24 ◈ остаются в резерве бизнеса.</p>')
btn(page,t.permits===false?'Разрешить новые договоры':'Приостановить новые договоры',async()=>{if(await act('permits',t.permits===false?1:0))marketReport(2)},'slim').id='shopPolicy'
for(let [lotId,f] of privateShops){
let p=t.families.find(p=>E.socialKey(p)===f.owner)
if(!p)continue
btn(page,residentName(p)+' ↗<b>№ '+(+lotId+1)+'</b>',()=>lifeStory(p),'slim')
row(E.shopStyles[f.style],'Получено '+f.paid+' ◈')}
out('<p>Выдели торговую зону. При высоком спросе рынок появится раньше и получит приоритет при аренде на 9 дней.</p>')
btn(page,'План города ↗',()=>{dlg.close();planMenu()},'slim')
out('<small>РЫНКИ И КАФЕ · ВЧЕРА</small><p>Покупатели сравнивают цены, время в пути, очереди и репутацию. При прибыли от 12 ◈ сотрудники получают премию.</p>')
let sum=h.shops.reduce((v,b)=>v+b.clients,0)
for(let [key,firm] of Object.entries(t.business||{})){
let i=Number(key)
if(firm.capital==null||firm.capital>=18||!t.lots[i]?.[0])continue
let closed=E.closed(t,i)
row(E.types[firm.kind][0]+' № '+(i+1),closed?'Закрыто · '+(firm.until-t.day)+' дн.':'Резерв '+firm.capital+' ◈')
out('<p>'+(closed?'Новый владелец откроет точку после простоя.':'При нулевом резерве точка закроется на четыре дня. Последняя работающая точка остаётся открытой.')+'</p>')
btn(page,closed?'Открыть сейчас · 30 ◈':'Поддержать · 30 ◈',async()=>{if(await act('rescue',i))marketReport(2)},'slim').disabled=t.cash<30}
if(!h.shops.length)out('<p>Нет работающих точек. Проверь дороги и сотрудников.</p>')
for(let b of [...h.shops].sort((x,y)=>y.clients-x.clients)){
let k=t.lots[b.i]?.[0];if(![5,11].includes(k))continue
btn(page,E.types[k][0]+' № '+(b.i+1)+' ↗<b>'+Math.round(100*b.clients/Math.max(1,sum))+'%</b>',()=>lot(b.i),'slim')
row('Покупатели / запас порций',b.clients+' / '+b.capacity)
row('Цена обеда',(b.price||1)+' ◈')
if(b.style!=null)row('Владельцу после налога',(b.payout-b.tax)+' ◈')
row('Репутация',b.reputation+' / 4')
row('Выручка минус содержание',b.margin+' ◈');if(b.capital!=null)row('Резерв на конец дня',b.capital+' ◈')}
btn(page,'Поставки и задержки ↗',logistics,'action')}
}
function regionPanel(){
let t=cur(),city=id
box('Работа у соседей','<p>Оба города должны открыть сообщение. Сначала местные занимают вакансии, затем приезжают соседи. Смены распределяются в начале дня.</p><p>Два грузовых терминала дают 8 мест в каждую сторону. Два вокзала — 32. Проезд стоит работнику 2 или 1 ◈ соответственно.</p>')
for(let n of t.routes||[]){
let other=s.towns[n];if(!other)continue
let active=t.connections?.includes(n),peer=other.connections?.includes(city)
let stats=E.stats(other,s),free=Math.max(0,stats.jobs-stats.staff-Object.values(other.incoming||{}).reduce((v,x)=>v+x,0))
let status=active&&peer?'Связь открыта':active?'Ждём согласия соседей':peer?'Соседи приглашают':'Нет соглашения'
dlg.insertAdjacentHTML('beforeend','<div class=ecoLine><b>'+nameOf(n)+'</b><span>'+status+'</span></div><p>Вакансии · '+free+'　На работу туда · '+t.families.filter(p=>p.remote?.id===n).length+'</p>')
btn(dlg,active?'Отозвать согласие':'Разрешить поездки',async()=>{if(city===id&&await act('connectJobs',n,active?0:1))regionPanel()},'slim')
btn(dlg,'Перейти в город ↗',()=>travel(n),'slim')}
btn(dlg,'Соединить города торговой дорогой',()=>{box('Межгород');routesMenu()},'action')}
function busMenu(choice=0){
if(!own()||currentCell.r<0)return
let t=cur(),city=id,lines=t.lines||[],options=lines.length<3?E.busOptions(t):[],a=E.stats(t,s)
box('Автобусы','<div id=busPanel></div>');dlg.scrollTop=0
let el=$('#busPanel'),add=x=>el.insertAdjacentHTML('beforeend',x)
let endpoint=r=>'Дом № '+(r.i+1)+' → '+E.types[t.lots[r.j][0]][0]+' № '+(r.j+1)
let change=async(op,n,k)=>{
if(id!==city)return dlg.close()
if(cur()!==t){busMenu();return note('Данные обновились. Проверь маршрут.')}
if(await act(op,n,k)){
if(op==='busRoad')rebuild();else if(current()?.fleet&&!current().preparingFleet)spawnPeople()
dirty=true;busMenu()}}
add('<div class=ecoLine><b>'+lines.length+' / 3 линии</b><span>'+(a.transit?'−':'')+a.transit+' ◈ в день · +'+a.busMood+' к счастью</span></div>')
btn(el,'Работа у соседей · '+(t.commuters||0)+' выезжают ↗',regionPanel,'slim').id='regionJobs'
let transfers=t.families.filter(p=>p.transfer!=null).length
if(transfers)add('<p>С пересадкой · '+transfers+' чел.</p>')
if(options.length){
let r=options[choice]||options[0],map=E.groundMap(t)
add('<p>Выбери маршрут. Прогноз учитывает дорогу до остановок и время в пути.</p><div id=routeTabs></div>')
options.forEach((b,i)=>btn($('#routeTabs'),'Вариант '+(i+1),()=>busMenu(i),b===r?'active':''))
let nodes=r.path.map(i=>map.nodes[i]),xs=nodes.map(v=>v.x),zs=nodes.map(v=>v.z)
let x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2
let scale=Math.min(258/(Math.max(...xs)-Math.min(...xs)||1),105/(Math.max(...zs)-Math.min(...zs)||1))
let pos=v=>[Math.round(150+(v.x-x)*scale),Math.round(70+(v.z-z)*scale)]
let svg='<svg viewBox="0 0 300 140" aria-label="Схема автобусной линии">'
for(let v of map.nodes)for(let w of v.neighbors)if(w.num>v.num&&t.roads[E.link(v.num,w.num)])svg+='<path d="M'+pos(v)+' L'+pos(w)+'" stroke="#35465b" stroke-width="2"/>'
svg+='<polyline points="'+nodes.map(pos).join(' ')+'" fill="none" stroke="#69e0c3" stroke-width="4" stroke-linejoin="round"/>'
for(let v of [nodes[0],nodes.at(-1)]){let [a,b]=pos(v);svg+='<circle cx="'+a+'" cy="'+b+'" r="6" fill="#fff" stroke="#18ad9e" stroke-width="3"/>'}
add(svg+'</svg><b>'+endpoint(r)+'</b><p>Спрос · '+r.demand+' чел.　Мест · 16<br>Баланс за день　'+a.income+' → '+(a.income-12)+' ◈</p>')
let b=btn(el,t.cash<r.price?'Не хватает '+(r.price-t.cash)+' ◈':'Открыть линию · '+r.price+' ◈',()=>change('bus',r.i,r.j),'action')
b.id='launchBus';b.disabled=t.cash<r.price
}else if(!lines.length)add('<p>Пока нет дальних поездок на машине. Проверь спрос после заселения и первого рабочего дня.</p>')
for(let [i,b] of lines.entries()){
add('<div class=busLine style="border-color:'+['#16c8bb','#f7aa3b','#a38bf6'][i]+'"><b>№ '+(i+1)+'　'+endpoint(b)+'</b><p>'+(b.suspended?'Нет связи между остановками':b.started?'Пассажиры · '+b.riders+' из '+16*b.size+'　Не сели · '+b.waiting:'Первые рейсы в следующий игровой день')+'</p></div>')
if(b.started&&!b.suspended){
let hist=b.history||[],saved=hist.reduce((sum,x)=>sum+x.avoided,0)
add('<div class=ecoLine><span>Загрузка</span><b>'+Math.round(100*b.riders/(16*b.size))+'%</b></div><p>За '+hist.length+' дн. машины и автобусы вместе проехали на '+Math.abs(saved)+' дорожных отрезков '+(saved>=0?'меньше':'больше')+', чем при поездках на авто.</p>')
if(b.waiting)add('<p>Не всем хватило мест. Второй автобус добавит 16 мест.</p>')
else if(saved<=0)add('<p>Линия не разгружает дороги. Проверь другие направления.</p>')}
let upgrade=E.busUpgrade(t,i)
if(upgrade)btn(el,'Расширить дороги · '+upgrade.edges.length+' уч. · '+upgrade.cost+' ◈',()=>change('busRoad',i,upgrade.quote),'slim').disabled=t.cash<upgrade.cost
if(b.size===1)btn(el,'Второй автобус · 250 ◈ и 12 ◈/день',()=>change('busChange',i,2),'slim').disabled=t.cash<250
else btn(el,'Снять второй автобус',()=>change('busChange',i,1),'slim')
btn(el,'Показать остановку ↗',()=>{dlg.close();setAsideHidden(true);fly(globalPoint(currentCell,E.groundMap(t).lots[b.i].v),570)},'slim')
btn(el,'Закрыть линию',()=>{box('Закрыть линию № '+(i+1)+'?','<p>Расходы на обслуживание прекратятся. Стоимость открытия не возвращается.</p>');btn(dlg,'Закрыть линию',()=>change('busChange',i,0),'action');btn(dlg,'Назад',()=>busMenu())},'slim')}
add('<p>Каждые 5 пассажиров дают +1 к счастью, максимум +6. Один автобус заменяет до 16 поездок и занимает на дороге место двух машин.</p>')}
function charterMenu(){
if(!own()||cur().mayorStep!==5)return
box('Специализация','<p>Выполни условие в любые шесть дней. За каждое направление город один раз получит 300 ◈. Работает только выбранный бонус. Прогресс сохраняется.</p>')
for(let [i,c] of E.charters(cur()).entries()){
let b=btn(dlg,'<small>'+c.days+' / 6 дней · '+(c.active?'Выбрано':c.days===6?'Включить бонус':'Выбрать')+'</small><b>'+c.name+'</b><span>'+c.goal+'</span><span>Последний день · '+c.summary+'</span><em>'+c.bonus+'</em>',async()=>{if(await act('charter',i)){dlg.close();side.scrollTop=0}},'charterOption')
b.disabled=c.active}
btn(dlg,'Проверить экономику ↗',()=>marketReport(cur().charter===1?2:1),'slim')
dlg.scrollTop=0}
function neighbourhoodMenu(index=0,variant=0){
if(!own()||currentCell.r<0)return
let t=cur(),city=id,plans=E.blockPlans(t,index),plan=plans[variant],a=E.stats(t,s)
box('Проект квартала','<div id=blocks><div id=blockTabs></div><div id=blockSheet></div></div>')
let el=$('#blockSheet'),add=str=>el.insertAdjacentHTML('beforeend',str)
E.neighbourhoods.forEach(([name],i)=>btn($('#blockTabs'),name,()=>neighbourhoodMenu(i),index===i?'active':''))
if(!plan){
add('<p>Нужны четыре свободных участка рядом с дорогой и трубами.</p>')
btn(el,'Подобрать новую улицу',expandDistrict,'action');return}
let [name,kinds,description]=E.neighbourhoods[index]
let after=E.districtPreview(t,s,index,plan),map=E.groundMap(t)
let pts=plan.lots.map(i=>map.lots[i].v)
let mid=pts.reduce((v,p)=>v.add(p),V()).multiplyScalar(.25)
let span=Math.max(...pts.map(v=>v.distanceTo(mid)))+map.step*1.3
let pos=p=>[(p.x-mid.x)/span*74+150,(p.z-mid.z)/span*74+80].map(Math.round).join(',')
let colors={1:'#85e8c6',2:'#f2c778',3:'#8abfee',4:'#d2a3fc',6:'#87d878',9:'#85e8c6'}
let drawing=''
for(let [i,p] of map.lots.entries()){
if(p.v.distanceTo(mid)>span*2.6)continue
let j=plan.lots.indexOf(i)
drawing+='<polygon points="'+p.cell.map(pos).join(' ')+'" fill="'+(j>=0?colors[kinds[j]]:t.lots[i][0]?'#435c72':'#1b3041')+'" stroke="#304558" stroke-width=".65"/>'}
for(let v of map.nodes)for(let w of v.neighbors)if(v.num<w.num&&v.distanceTo(mid)<span*3&&t.roads[E.link(v.num,w.num)])drawing+='<path d="M'+pos(v)+' L'+pos(w)+'" stroke="#98acc1" stroke-width="2"/>'
add('<p>'+description+'</p><svg viewBox="0 0 300 160" aria-label="План застройки">'+drawing+'</svg><div id=sites></div>')
plans.forEach((x,i)=>btn($('#sites'),'Место '+(i+1),()=>neighbourhoodMenu(index,i),i===variant?'active':''))
let diff=v=>(v>0?'+':'')+v
add('<div class=blockMetrics>'+[['Жильё',after.beds-a.beds],['Работа',after.jobs-a.jobs],['Еда',after.food-a.food],['Энергия',after.power-a.power],['Баланс / день',after.income-a.income],['Счастье',after.health-a.health]].map(([title,d])=>'<span>'+title+'<b class="'+(d<0?'bad':'good')+'">'+diff(d)+'</b></span>').join('')+'</div>')
if(after.power<0)add('<p class=bad>Дефицит энергии после стройки · '+after.power+'</p>')
let build=btn(el,t.cash<plan.cost?'Не хватает '+(plan.cost-t.cash)+' ◈':'Построить квартал · '+plan.cost+' ◈',async()=>{
if(city!==id)return dlg.close()
if(await act('district',index,plan.token)){
dlg.close();rebuild();setAsideHidden(true);fly(globalPoint(currentCell,mid),390);note(name+' · построено 4 здания')}},'action')
build.id='buildDistrict';build.disabled=t.cash<plan.cost
dlg.scrollTop=0}
function openMayor(){
let home=me()?.ids?.[0]
if(home==null){
if(currentCell.r<0||E.owner(s,id)){
let free=land.reduce((best,c)=>!E.owner(s,c.id)&&(!best||c.v.dot(center)>best.v.dot(center))?c:best,null)
if(!free)return mine()
flight=zoomAt=null;center.copy(free.v);zoom=goal=148;activate(free)}
return claim()}
if(currentCell.r<0||!own()){
flight=zoomAt=null;following=-1;center.copy(byId.get(home).v);zoom=goal=148;activate(byId.get(home))}
if(zoom<45)fly(currentCell.v,230)
mayorTab=0;side.scrollTop=0;panel();setAsideHidden(false)}

function portrait(i){
 const color=['#ea5d42','#7c4cee','#16836e','#ffca45','#287abb'][i%5],skin=['#fbd69a','#ba825f','#f2b383'][i%3]
 return '<div class="speaker" aria-hidden="true" style="--coat:'+color+';--skin:'+skin+';--hair:'+(i%2?'#23354d':'#59331d')+'"><i><b></b></i></div>'
}
const cityPulse=btn(document.body,'',()=>openMayor())
cityPulse.id='cityPulse'
const streetGuide=btn(document.body,'',()=>chapterWindow())
streetGuide.id='streetGuide'
cityPulse.hidden=streetGuide.hidden=true
let guideStamp='',guideCheck=0
function guideTick(ms){
 const visible=zoom>=135&&own()&&!dlg.open&&!tool
 cityPulse.hidden=!visible
 streetGuide.hidden=!visible||!side.hidden
 if(!visible||ms<guideCheck)return
 guideCheck=ms+350
 const t=cur(),stamp=[id,t.day,t.pop,t.cash,t.projectsBuilt,t.streetStep,t.streetBase?.pop,t.request?.key,t.requestsDone?.length,t.mayorStep,t.xp,t.fund?.[0],t.electric?.lines?.length,t.electric?.ties?.length].join('/')
 if(stamp===guideStamp)return
 guideStamp=stamp
 const a=E.stats(t,s),q=E.streetChapter(t,a),letter=E.streetRequest(t)
 const item=(label,value,bad)=>'<span'+(bad?' class="warning"':'')+'>'+label+'<b>'+value+'</b></span>'
 cityPulse.innerHTML=item('Жители',E.population(t).toLocaleString('ru'))+item('Казна',t.cash+' ◈',t.cash<50)+item('Счастье',a.health+'%',a.health<50)+item(a.electric.off.length?'Без света':'Свет · МВт',a.electric.off.length||((a.power>0?'+':'')+a.power),!!a.electric.off.length)+item('Еда ±',a.fed,a.fed<0)
 $('#powerNav')?.classList.toggle('outage',!!a.electric.off.length)
 cityPulse.children[3].onclick=ev=>{ev.stopPropagation();GridDesk.open()}
 streetGuide.innerHTML='<small>'+(letter?.ready?'✓ Ответ жителя':q?'Первая улица · '+(q.step+1)+'/5':'Жизнь города')+'</small><b>'+(letter?.ready?'Забрать благодарность':q?(q.ready?'✓ ':'' )+q.title:letter?'Просьба соседей':E.mayorAdvice(t,a).first?.[0]||'Мэрия')+' ↗</b>'+(q&&!letter?.ready?'<span>'+q.label+' · '+q.value+' / '+q.goal+'</span>':'')
}
function chapterWindow(){
 if(!own())return
 const t=cur(),a=E.stats(t,s),q=E.streetChapter(t,a),letter=E.streetRequest(t)
 if(letter?.ready||letter?.gone)return meetResident()
 if(!q){
  if(letter)return meetResident()
  let goal=E.mayorPath(t,a)[t.mayorStep||0],advice=E.mayorAdvice(t,a).first
  if(!goal)return charterMenu()
  box(goal.title,'<section class="voice">'+portrait(0)+'<small>После новоселья · совет города</small><p>'+(goal.ready?'Условия выполнены. Загляни в мэрию за наградой.':advice?.[1]||'Открой цели города.')+'</p><div>'+goal.goals.map(([label,v,n])=>label+' · '+v+' / '+n).join('<br>')+'</div></section>')
  if(!goal.ready&&advice?.[3]==='connectElectric')btn(dlg,'Подвести электричество',()=>GridDesk.open(a.electric.repair),'action')
  else if(!goal.ready&&advice?.[2])btn(dlg,advice[0],()=>guideBuilding(advice[2]),'action')
  return btn(dlg,'Открыть цели мэра',()=>{dlg.close();openMayor();mayorTab=2;panel()})
 }
 const ps=E.peopleOf(t),jobs=[0,2,18,1,11]
 let i=ps.findIndex(p=>p.job>=0&&t.lots[p.job]?.[0]===jobs[q.step])
 if(i<0)i=ps.findIndex(p=>E.canWork(p))
 const narrator=ps[i],name=narrator?residentName(narrator):'Мэрия'
 box(name,'<section class="voice">'+portrait(Math.max(i,0))+'<small>Первая улица · '+(q.step+1)+' из 5</small><h3>'+q.title+'</h3><p>'+q.line+'</p><div>'+q.label+' · '+q.value+' / '+q.goal+'</div><progress max="'+q.goal+'" value="'+q.value+'"></progress></section>')
 if(q.ready)btn(dlg,'Завершить главу · +12 науки',async()=>{
  if(await act('streetChapter',q.step,0)){
   guideStamp=''
   if(q.step===4){
    box('Улица ожила','<section class="voice">'+portrait(Math.max(i,0))+'<p>Соседи справились с посевной, наладили обеды и встретили новосёлов. В городе уже '+E.population(cur())+' жителей. Какой район возьмём следующим?</p></section>')
    btn(dlg,'К целям мэра',()=>{dlg.close();openMayor()},'action')
   }else chapterWindow()
  }
 },'action').id='chapterReward'
 else if(q.action==='voice')btn(dlg,'Выслушать просьбу',()=>meetResident(),'action')
 else if(q.action==='field'){
  let crops=E.fieldSupply(t)
  dlg.insertAdjacentHTML('beforeend','<p>Подключено '+crops.area+' м². Агроферма обслуживает 400 м² на уровень. Проведи кистью по пустой земле у дороги.</p>')
  btn(dlg,'Засеять поле · 12 ◈ за участок',()=>edit('field',1,'Посевная'),'action').id='chapterPlant'
  btn(dlg,'Построить или улучшить ферму',()=>guideBuilding(2))
 }else if(q.action==='food'){
  btn(dlg,'Проверить цепочку поставок',logistics,'action')
  for(let k of [2,18,11])btn(dlg,E.types[k][0]+' · '+a.levels[k]+' ур.',()=>guideBuilding(k),'slim')
 }else if(q.action==='house')btn(dlg,'Показать участок или дом',()=>guideBuilding(1),'action')
 else{
  const advice=E.mayorAdvice(t,a).first
  dlg.insertAdjacentHTML('beforeend','<p>Свободно мест '+(a.beds-t.pop)+' · вакансии '+a.margin+' · еда '+a.fed+'</p>')
  if(advice)btn(dlg,advice[0],()=>advice[2]?guideBuilding(advice[2]):dashboard(),'action')
  btn(dlg,'Городские показатели',dashboard)
 }
 if(letter&&q.step>0)btn(dlg,'Ещё просьба · '+requestText[letter.k][0],()=>meetResident(),'slim')
}
function guideBuilding(k){
 const n=E.suggestLot(cur(),k)
 if(n<0)return expandDistrict()
 district(currentCell);setAsideHidden(true);lot(n)
 const filter=$('#catalog input')
 if(filter){filter.value=E.types[k][0];filter.oninput()}
}
const requestText={
 6:['Место для прогулок','После дел хочется пройтись пешком. У нашего дома нет парка в шаговой доступности.','Теперь можно гулять рядом с домом. Спасибо за парк!'],
 7:['Врач рядом','Наш дом не обслуживает ни одна клиника. Поможете нам попасть на приём поближе к дому?','Наш адрес появился в списке клиники. Спасибо!'],
 8:['Дорога в школу','Нашему дому не хватает доступных мест в школе. Можно открыть школу рядом или расширить ту, что уже есть?','Теперь у нашего дома есть доступ к школе. Спасибо!']
}
function meetResident(index=-1){
 if(!own())return
 const t=cur(),q=E.streetRequest(t,index)
 if(!q)return note('У этого дома пока нет просьб')
 const done=q.ready,who=t.families[q.i],text=requestText[q.k]
 const name=q.gone?'Городской архив':residentName(who)
 const speaker=people.findIndex(p=>p.personKey===who?.origin+'/'+who?.identity)
 const home='Дом № '+(q.home+1)
 box(name,'<section class="voice">'+portrait(q.i||0)+'<small>'+home+' · '+(done?'Выполнено':text[0])+'</small><p>'+(q.gone?'Житель сменил адрес. Можно закрыть обращение.':text[done?2:1])+'</p><div>'+(q.gone?'Адрес изменился':done?'Дом обслуживается · +8 науки':'Дом вне зоны обслуживания · +8 науки за помощь')+'</div></section>')
 if(q.gone||done){
  btn(dlg,done?'Принять благодарность':'Закрыть обращение',async()=>{if(await act(done?'replyResident':'deferResident',q.key,q.k)){dlg.close();note(done?'В дневнике жителя появилась запись · +8 науки':'Обращение снято');if(done&&cur().streetStep!==5)chapterWindow()}},'action').id='voiceFinish'
  return
 }
 btn(dlg,(q.active?'Выбрать участок':'Помогу')+' · '+E.types[q.k][0]+' · '+E.price(t,q.k,0)+' ◈',async()=>{
  if(!q.active&&!await act('askResident',q.key,q.k))return
  const d=district(currentCell)
  fly(globalPoint(currentCell,d.lots[q.home].v),680)
  services(q.k)
  $('#hint').textContent=home+' · выбери участок рядом. Проверь охват перед стройкой.'
 },'action').id='voiceBuild'
 if(!q.active)btn(dlg,'Взять просьбу · решить позже',async()=>{if(await act('askResident',q.key,q.k))dlg.close()},'slim').id='voiceAccept'
 if(speaker>=0&&current()?.fleet?.people===people)btn(dlg,'Наблюдать за жителем',()=>follow(speaker),'slim')
 btn(dlg,'Показать дом',()=>{dlg.close();setAsideHidden(true);fly(globalPoint(currentCell,district(currentCell).lots[q.home].v),850)},'slim')
 if(q.active)btn(dlg,'Отложить и освободить список',async()=>{if(await act('deferResident',q.key,q.k))dlg.close()},'slim')
}
const voicePin=btn(document.body,'',()=>meetResident(voiceIndex),'voicePin')
const addressTag=document.createElement('div')
addressTag.className='voicePin'
addressTag.style.pointerEvents='none'
addressTag.hidden=true
document.body.append(addressTag)
let voiceIndex=-1,voiceNext=0,voiceTown,voiceKey
voicePin.hidden=true
function streetVoice(ms){
 const d=current()
 const request=tool?.op==='service'&&tool.id===id&&cur().request
 addressTag.hidden=true
 if(request&&request.k===tool.k&&d?.lots[request.home]&&!dlg.open){
  const p=d.lots[request.home],v=p.v.clone().applyMatrix4(d.root.matrixWorld).project(cam)
  if(Math.abs(v.x)<.8&&Math.abs(v.y)<.75){
   addressTag.hidden=false
   addressTag.textContent='Дом № '+(request.home+1)
   addressTag.style.transform='translate('+Math.round(innerWidth*(1+v.x)/2)+'px,'+Math.round(innerHeight*(1-v.y)/2)+'px) translate(-50%,-130%)'
  }
 }
 if(zoom<175||!own()||tool||dlg.open||!d||flight||!people.length||d.fleet?.people!==people){voicePin.hidden=true;return}
 const t=cur()
 if(ms>=voiceNext||t!==voiceTown||voiceKey!==t.request){
  voiceTown=t;voiceKey=t.request;voiceNext=ms+1700
  const net=E.network(t)
  let q=t.request?E.streetRequest(t,-1,net):null
  if(!q){
   for(let i of [voiceIndex,...people.map((_,i)=>i)]){
    if(!people[i]?.visible||people[i].personKey!==t.families?.[i]?.origin+'/'+t.families?.[i]?.identity)continue
    let v=people[i].v.clone().applyMatrix4(d.root.matrixWorld).project(cam)
    if(Math.abs(v.x)>.78||Math.abs(v.y)>.57)continue
    q=E.streetRequest(t,i,net)
    if(q)break
   }
  }
  voiceIndex=q?.i??-1
  if(q&&!q.gone)voicePin.textContent=(q.ready?'✓ Спасибо':q.active?'Моя просьба':'… '+residentName(t.families[q.i]).split(' ')[0])
 }
 const p=people[voiceIndex]
 if(!p?.visible){voicePin.hidden=true;return}
 const pos=p.v.clone().addScaledVector(up,.19).applyMatrix4(d.root.matrixWorld).project(cam)
 const x=.5*(1+pos.x)*innerWidth,y=.5*(1-pos.y)*innerHeight
 const narrow=innerWidth<761
 const behindGuide=!streetGuide.hidden&&x<260&&y<(narrow?251:245)&&innerHeight>500
 voicePin.hidden=behindGuide||Math.abs(pos.x)>.82||Math.abs(pos.y)>.61||pos.z>1||x<45||x>innerWidth-45
 if(!voicePin.hidden)voicePin.style.transform='translate('+Math.round(innerWidth*(1+pos.x)/2)+'px,'+Math.round(innerHeight*(1-pos.y)/2)+'px) translate(-50%,-110%)'
}
function mayorPanel(t,a){
if(mayorCity!==id){mayorTab=0;mayorCity=id;side.scrollTop=0}
let path=E.mayorPath(t,a),step=t.mayorStep||0,next=path[step],net=E.network(t)
let delta=v=>v>0?'+'+v:String(v)
$('#cityHall')?.classList.toggle('rewardReady',!!next?.ready)
let content=document.createElement('section');content.id='mayor'
side.querySelector('.asideHead').after(content);syncAsideBtn()
let html=(parent,str)=>parent.insertAdjacentHTML('beforeend',str)
let priv=false
let scale=E.scales[t.stage]||1
let programs=E.programmes(t,a),active=programs.find(p=>p.active)
let go=i=>{mayorTab=i;side.scrollTop=0;panel()}
html(content,'<div class=mSummary><span>Жители<b>'+E.population(t).toLocaleString('ru')+' <i>'+(a.growth?delta(a.growth*scale):'')+'</i></b></span><span>Счастье<b>'+a.health+'%</b></span><span>Казна<b>'+(priv?'•••':t.cash)+' ◈</b></span></div><div class=mTabs></div><div class=mPage></div>')
let page=content.lastElementChild
let chapter=E.streetChapter(t,a)
if(chapter){let story=btn(content,'Первая улица · '+(chapter.step+1)+'/5 · '+chapter.title+' ↗',chapterWindow,'slim');content.insertBefore(story,content.querySelector('.mTabs'))}
let letter=E.streetRequest(t,-1,net)
if(letter){
 const b=btn(content,letter.gone?'Закрыть обращение':(letter.ready?'✓ Благодарность':requestText[letter.k][0])+'<span>'+residentName(t.families[letter.i]).split(' ')[0]+' ↗</span>',()=>meetResident(letter.i))
 b.id='voiceOpen';content.insertBefore(b,content.querySelector('.mTabs'))
}
;['Сегодня','Город','Цели','Программы'].forEach((label,i)=>btn(content.querySelector('.mTabs'),label,()=>go(i),i===mayorTab?'selected':''))
function guide(k){
if(!k)return dashboard()
if(E.locked(t,k))return note('Нужно жителей: '+E.locks[k])
let n=E.suggestLot(t,k,net)

if(n<0)return expandDistrict()
setAsideHidden(true);lot(n)
let search=$('#catalog input');if(search){search.value=E.types[k][0];search.oninput()}
note('Выбери «'+E.types[k][0]+'» или улучши здание')}
let {first,reserves,limit}=E.mayorAdvice(t,a)
let tools={logistics,expandDistrict,planMenu,budget,connectElectric:()=>GridDesk.open(a.electric.repair)},toolText={connectElectric:'Подвести электричество',logistics:'Проверить поставки',expandDistrict:'Подобрать улицу',planMenu:'План города',budget:'Бюджет и налоги'}
function task(q){
html(page,'<div class=mGoal><small>ЭТАП '+(step+1)+' ИЗ 5 · +'+q.reward+' ◈</small><strong>'+q.title+'</strong></div>')
if(q.ready)html(page,'<p>Все условия выполнены. Награда сохранена.</p>');else for(let [label,v,n] of q.goals)html(page,'<div class=mLine><span>'+label+'</span><b class="'+(v>=n?'good':'bad')+'">'+(v>=n?'✓ ':'')+v+' / '+n+'</b></div>')
if(q.ready)reward(q)}
function reward(q){btn(page,'Получить '+q.reward+' ◈',async()=>{if(await act('milestone',step)){side.scrollTop=0;note(step===4?'Цель достигнута! Город продолжает жить.':'Этап завершён · +'+q.reward+' ◈');panel()}},'action')}
if(mayorTab===1){
btn(page,'Жильё · семьи · бизнес ↗',()=>marketReport(),'slim')
if(scale>1)html(page,'<p>Расчёты ниже в группах по '+scale+' жителей.</p>')
html(page,'<small>ПЕРЕЕЗД · '+delta(a.growth)+' ЗА ДЕНЬ</small><p>Семьи приезжают при счастье от 60%, если еда доставлена и есть запас по всем пяти пунктам. Ниже 38% жители уезжают.</p>')
for(let [v,k,label] of reserves)btn(page,'<span>'+label+'</span><b>'+delta(v)+' ↗</b>',()=>guide(k),'mReserve '+(v<=0?'short':''))
if(t.reports?.length){
html(page,'<small>ИТОГИ ДНЕЙ · ЖИТЕЛИ / СЧАСТЬЕ / БАЛАНС</small>')
for(let d of t.reports)html(page,'<div class=mLine><span>День '+d.day+'</span><b>'+delta(d.change)+' чел.　'+d.health+'%　'+(priv?'•••':delta(d.income))+' ◈</b></div>')}
let jobs=E.hiring(t,net),ps=E.peopleOf(t)
let requests=[[ps.findIndex(p=>p.home<0),'Нужно жильё',1],[ps.findIndex(p=>p.meal===false&&t.day>1),'Не получил еду',2],[ps.findIndex((p,i)=>E.jobSeeker(p,jobs[i]??-1)),'Ищу работу',4]]
html(page,'<small>ЖИТЕЛИ</small>')
let visible=0
for(let [i,msg,k] of requests)if(i>=0){
visible++
let who=current()?.fleet?.people?.[i]?.name||'Житель № '+(i+1)
btn(page,who+' · '+msg+' ↗',()=>k===2&&a.food>=t.pop?logistics():guide(k),'slim')}
if(!visible)html(page,'<p>У всех есть жильё, работа и еда.</p>')
btn(page,'Соседние города и помощь',neighborsMenu,'slim')}
if(t.village&&mayorTab===2)html(page,'<p>За каждый из первых четырёх этапов жители посёлка получают +3 к счастью. Сейчас бонус +'+Math.min(step,4)*3+'.</p>')
if(mayorTab===0){
btn(page,'Вестник · '+(t.paper?.[0]?.stories[0]?.title||'Поставки и события')+' ↗',()=>cityPaper(),'slim').id='openPaper'
let done=next?.ready?next.goals.length:next?.goals.filter(([,v,n])=>v>=n).length
if(next){
let head=btn(page,'<small>ЭТАП '+(step+1)+' / 5 · '+next.reward+' ◈</small><span>'+next.title+' ↗</span><div>'+next.goals.map(([,v,n])=>'<i class="'+(next.ready||v>=n?'met':'')+'"></i>').join('')+'</div>',()=>go(2),'mTrack')
head.title=done+' из '+next.goals.length+' условий выполнено'}
if(!next){
let chosen=E.charters(t)[t.charter]
btn(page,chosen?chosen.name+' · '+chosen.days+'/6 ↗':'Выбрать специализацию ↗',charterMenu,'slim').id='openCharter'
if(chosen)html(page,'<p>'+(chosen.days===6?chosen.bonus:chosen.goal+' Вчера — '+chosen.summary+'.')+'</p>')
let plan=E.densityPlan(t,a)
if(plan){
let modal=()=>{
box('Плотность ×'+plan.factor,'<p>Один персонаж будет представлять '+plan.factor+' жителей. Число домов и свободных мест останется прежним.</p><div class="cell">Население после перехода<b>'+plan.total.toLocaleString('ru')+'</b></div>')
let added=E.stats({...t,stage:t.stage+1},s).metroCost-a.metroCost
dlg.insertAdjacentHTML('beforeend','<p>Дополнительные расходы на городские службы · '+added+' ◈/день. Баланс после перехода · '+(priv?'•••':a.income-added)+' ◈/день.</p>')
if(plan.opens.length)dlg.insertAdjacentHTML('beforeend','<p>Откроются новые здания</p><div class=tagline>'+plan.opens.map(name=>'<span>'+name+'</span>').join('')+'</div>')
if(plan.missing.length)for(let [label,v,n] of plan.missing)dlg.insertAdjacentHTML('beforeend','<div class=ecoLine><span>'+label+'</span><b>'+(priv&&label==='Казна'?'•••':v)+' / '+n+'</b></div>')
else btn(dlg,'Повысить плотность · '+plan.cost+' ◈',async()=>{if(await act('scale')){dlg.close();side.scrollTop=0}},'action').id='confirmScale'}
btn(page,'Плотность ×'+plan.factor+' · '+(plan.missing.length?'Условия':plan.total.toLocaleString('ru')+' жителей')+' ↗',modal,'slim').id='scalePreview'
if(plan.missing.some(([l])=>l==='Уровни терминалов'))first=['Грузовой терминал','Увеличь пропускную способность для нового масштаба.',12]
}}
if(next?.ready){
html(page,'<strong>Этап пройден</strong><p>'+(path[step+1]?'Дальше — '+path[step+1].title.toLowerCase()+'.':'Город готов к самостоятельной жизни.')+'</p>')
reward(next)}
else if(first||next){
html(page,'<strong>'+(first?.[0]||'Семьи переезжают')+'</strong><p>'+(first?.[1]||'До '+a.growth+' новых жителей за день. Ближайший предел — '+limit[2].toLowerCase()+' (ещё '+limit[0]+' чел.).')+'</p>')
if(first){
let k=first[2],n=k?E.suggestLot(t,k,net):-1,l=n>=0?t.lots[n][1]:0
let label=n<0?'Открыть квартал':(l?'Улучшить':'Построить')+' · '+E.types[k][0]+' · '+E.price(t,k,l)+' ◈'
btn(page,k?label:(toolText[first[3]]||'Открыть управление')+' ↗',tools[first[3]]||(()=>guide(first[2])),'action')}}
btn(page,'Дороги и вокзалы ↗',planMenu,'slim').id='openWorks'
btn(page,'От первого лица · α',StreetPlay.open,'slim').id='openStreet'
if(!t.village||step>=2||t.lines?.length)btn(page,'Автобусы · '+(t.lines?.length||0)+'/3 ↗',()=>busMenu(),'slim').id='busOpen'
if(step>=1)btn(page,'Проекты кварталов ↗',()=>neighbourhoodMenu(),'slim').id='chooseDistrict'
let last=t.reports?.[0]
if(last&&!last.finished)html(page,'<div class=mLast>Вчера　'+delta(last.change*(last.scale||1))+' жит.　'+last.health+'% счастья　'+(priv?'•••':delta(last.income))+' ◈</div>')
if(last?.finished)html(page,'<p>✓ '+last.finished+' · бонус действует</p>')
if(step&&programs.some(p=>p.days<3))btn(page,active?active.name+' · '+active.days+'/3 дн. '+(active.ok?'✓':'→'):'Выбрать программу развития →',()=>go(3),'slim')
btn(page,'День '+t.day+' · '+(priv?'Бюджет':delta(a.income)+' ◈/день')+' · Отчёт ↗',()=>go(1),'slim')
if(!online)btn(page,'Завершить день и поставить на паузу',()=>{
if(online||ticking||lock||gesture||hour>=24)return
let remaining=(24-hour)*2
ticker+=remaining;s.solarSeconds=(s.solarSeconds||0)+remaining
hour=24;rate=0;timeButtons();dirty=true
},'slim').id='finishDay'
let house=pinnedHouse(),star=house&&t.families.find(p=>p.house===house)
if(star)btn(page,'★ '+residentName(star)+' · дневник ↗',()=>familyJournal(house),'slim').id='pinnedJournal'
let shut=Object.keys(t.business||{}).filter(i=>E.closed(t,i)).length
if(shut)btn(page,'Закрылись точки · '+shut+' ↗',()=>marketReport(2),'slim')
btn(page,a.strained?'Дорогое жильё · приток −1 ↗':'Жильё · семьи · бизнес ↗',()=>marketReport(a.strained?1:0),'slim').id='ecoOpen'
btn(page,'Мои города ↗',mine,'slim')
}else if(mayorTab===1){
for(let [label,v,ok] of [['Заняты',a.staff+' / '+t.pop,true],['Энергия',a.power],['Еда после доставки',a.fed],['Свободные участки',t.lots.filter(([k],i)=>!k&&!t.zones[i]).length],['Обслуживание плотной застройки',priv?'•••':a.metroCost,true],['Автобусы',priv?'•••':a.transit,true],['Расходы за день',priv?'•••':a.cost,true],['Баланс за день',(priv?'•••':delta(a.income))+' ◈',a.income>=0]])html(page,'<div class=mLine><span>'+label+'</span><b class="'+((ok??v>=0)?'good':'bad')+'">'+v+'</b></div>')
btn(page,'Мои города',mine,'slim')
}else if(mayorTab===3){
html(page,'<small>ГОРОДСКИЕ ПРОГРАММЫ</small><p>'+(step?'Выбери одну программу. Выполни условие в любые три дня. При смене программы прогресс сохранится. Бонус останется навсегда.':'Заверши первый этап, чтобы выбрать программу.')+'</p>')
programs.forEach((p,i)=>{
let el=btn(page,'<b>'+p.name+' · '+p.days+'/3</b><span>'+p.bonus+'</span><span>'+p.metric+'　'+p.value+' / '+p.target+'</span><em>'+(p.days===3?'✓ Завершено':p.active?p.ok?'Сегодня условие выполнено':'Условие пока не выполнено':step?'Выбрать →':'После этапа 1')+'</em>',()=>act('programme',i),'mProgram'+(p.active?' running':''))
el.disabled=!step||p.active||p.days===3})

}else{
html(page,'<small>ЦЕЛЬ МЭРА</small><strong>200 жителей и прибыльный город</strong><p>Достигни 80% счастья и обеспечь всех базовыми услугами. После финала можно играть дальше.</p>')
path.forEach((q,i)=>{if(i===step)task(q);else html(page,'<div class=mLine><span>'+(q.complete?'✓ ':i+1+'. ')+q.title+'</span><b>'+q.reward+' ◈</b></div>')})
btn(page,'Дополнительные задания',quests,'slim')}
if(!next&&mayorTab===2)html(page,'<strong>✓ Город стал самостоятельным</strong>')
}

function urbanStyle(i){return ['Радиальный центр','Длинные кварталы','Два центра','Излучина','Кольцевой город','Перекрёсток','Три посёлка','Линейный город'][E.layout(i)]}
// Lunar mission UI & frame loop are provided by src/flight.js

function initMobileGuards(){
let tg=window.Telegram?.WebApp
if(tg){try{tg.ready?.();tg.expand?.();tg.disableVerticalSwipes?.();tg.enableClosingConfirmation?.()}catch{}}
const SCROLL_SEL='aside,dialog,#list,#sfsPartList,#sfsPresetPop,#bayReview'
const INTERACTIVE_SEL='button,a,input,select,textarea,label,.partCard'
let gs=null
function findScroller(el){
let cur=el?.nodeType===1?el:el?.parentElement
while(cur&&cur!==document.body){
if(cur.matches?.(SCROLL_SEL)&&cur.scrollHeight>cur.clientHeight+1)return cur
cur=cur.parentElement}
return null}
window.addEventListener('touchstart',e=>{
if(!e.touches.length)return
let t=e.touches[0],target=e.target
gs={x:t.clientX,y:t.clientY,scroller:findScroller(target)}
let interactive=!!target?.closest?.(INTERACTIVE_SEL)
let nearEdge=t.clientX<=28||t.clientX>=innerWidth-28
if(!interactive&&(nearEdge||e.touches.length>1))e.preventDefault()},{passive:false})
window.addEventListener('touchmove',e=>{
if(!e.touches.length)return
if(!e.cancelable||e.target?.closest?.('input[type=range]'))return
if(e.touches.length>1){e.preventDefault();return}
let t=e.touches[0],sc=gs?.scroller
if(sc){
let dx=t.clientX-(gs.x??t.clientX),dy=t.clientY-(gs.y??t.clientY)
let horiz=Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>4
let atTop=sc.scrollTop<=0&&dy>0
let atBot=sc.scrollTop+sc.clientHeight>=sc.scrollHeight-1&&dy<0
if(horiz||atTop||atBot)e.preventDefault()
return}
e.preventDefault()},{passive:false})
window.addEventListener('touchend',()=>{gs=null},{passive:true})
window.addEventListener('touchcancel',()=>{gs=null},{passive:true})
for(let ev of ['gesturestart','gesturechange','gestureend'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false})
let onVp=()=>{window.scrollTo(0,0);resize()}
window.visualViewport?.addEventListener('resize',onVp)
window.addEventListener('orientationchange',onVp)}
function setup(){
let nav=$('nav'),ft=$('footer');let orb=btn($('header'),'Орбита',spaceMenu);orb.id='orbit'
$('#home').innerHTML='<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M12 12l6 6"/></svg>Город';$('#home').title='Поиск города (/)';$('#home').setAttribute('aria-label','Поиск города');$('#home').onclick=find;$('#help').onclick=info
$('#mobile').onclick=()=>setAsideHidden(false);syncAsideBtn()
$('#badge').onclick=()=>{if(zoom<.14){orbitRate=orbitRate===1?720:orbitRate?0:1;advanceSky(0);dirty=true;return}if(following>=0)profile(following);else if(currentCell.r>=0)travel(id,zoom<150?230:1)}
btn(nav,'Мэрия',openMayor).id='cityHall'
btn(nav,'Строить',()=>{if(!own()||currentCell.r<0)return claim()
planMenu()})
btn(nav,'Жители',()=>{if(currentCell.r<0)return note('Здесь океан')
if(!current())district(currentCell);if(!people.length)spawnPeople();residents()})
addUI();skyTools();GridDesk.install()
if(typeof WorldAudio!=='undefined'){
let sb=btn($('header'),'🔊',()=>WorldAudio.toggleMute());sb.id='soundBtn';WorldAudio.syncBtn()
WorldAudio.install()}
if(typeof MayorOnboarding!=='undefined')MayorOnboarding.init()
ft.innerHTML='<span id=distance></span><button id=less>−</button><input id=depth type=range step=.001 min="-8.3" max="8.188" value=0 aria-label="Масштаб"><button id=more>+</button><b id=factor></b><button id=rotate title="Поворот на 30° · Q / E · правая кнопка мыши" aria-label="Повернуть на 30 градусов">↻</button><button id=all title="Планета / система">Система</button>'
installAtlasControls()
$('#more').onclick=()=>wheel(1.85,dx,dy);$('#less').onclick=()=>wheel(.54,dx,dy)
$('#all').onclick=()=>fly(center,zoom>=.14&&zoom<2?Math.exp(-8.3):1);$('#rotate').onclick=()=>orbitYaw(pi/6)
$('#rotate').ondblclick=()=>{bearing=0;let geo=V().crossVectors(up,center);if(geo.lengthSq()>1e-6){right.copy(geo).normalize();previousNormal=center.clone();lastBearing=0}dirty=true}
$('#depth').oninput=e=>{openingSelection=false;flight=zoomAt=null;following=-1;goal=zoom=Math.exp(+e.target.value);dirty=true}
$('#clock').hidden=false;timeButtons();panel();initMobileGuards()}
const touches=new Map()
let yawPointer=null,twistSum=0,twisting=false
function orbitYaw(angle){
flight=null;lastActivity=performance.now()
if(zoom<2.55){
chartAngle+=angle
center.applyAxisAngle(up,angle)
right.applyAxisAngle(up,angle)
if(previousNormal)previousNormal.applyAxisAngle(up,angle)
}else bearing+=angle
dirty=true}
function fingerAngle(){
let [a,b]=touches.values()
return Math.atan2(b[1]-a[1],b[0]-a[0])}
cv.oncontextmenu=e=>e.preventDefault()
let lastTapX=-100,lastTapY=-100,tap=0,drag=99
cv.onwheel=e=>{e.preventDefault();wheel(Math.exp(Math.min(.52,Math.max(-.52,-e.deltaY*(e.deltaMode?.07:.0035)))),e.clientX,e.clientY)}
cv.onpointerdown=e=>{openingSelection=false;Departures.reset()
twistSum=0;twisting=false
if(e.button===2||e.button===1||e.shiftKey&&e.pointerType==='mouse'){yawPointer=e.pointerId;tap=0}
satPress=yawPointer===e.pointerId?null:satelliteAt(e.clientX,e.clientY,e.pointerType!=='mouse');skyMouse=null;cv.setPointerCapture(e.pointerId);flight=zoomAt=null;goal=zoom;following=-1;touches.set(e.pointerId,[e.clientX,e.clientY]);drag=touches.size===1?0:99}
function gap(){let [a,b]=touches.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
cv.onpointermove=e=>{skyMouse=e.pointerType==='mouse'&&!e.buttons?[e.clientX,e.clientY]:null;
if(!touches.has(e.pointerId))return
let [x,y]=touches.get(e.pointerId),a=e.clientX,b=e.clientY,pinch=touches.size===2,prior=pinch?gap():0,oldAngle=pinch?fingerAngle():0
touches.set(e.pointerId,[a,b]);drag+=Math.hypot(x-a,y-b)
if(yawPointer===e.pointerId){
drag=99;orbitYaw((x-a)*2*pi/Math.max(560,innerWidth*.75));return}
if(pinch&&prior>2){
if(Math.min(prior,gap())>32){
let delta=fingerAngle()-oldAngle
twistSum+=Math.atan2(Math.sin(delta),Math.cos(delta))
if(twisting||Math.abs(twistSum)>.065){
twisting=true;orbitYaw(twistSum);twistSum=0}}
else{twisting=false;twistSum=0}
let [u,v]=touches.values(),cx=(u[0]+v[0])/2,cy=(u[1]+v[1])/2
if(twisting)zoomAt=null
if(!twisting&&zoom>.7&&!zoomAt)zoomAt={v:ground(cx-(a-x)*.5,cy-(b-y)*.5),x:cx,y:cy}
if(!zoomAt?.v)zoomAt=null
goal=Math.min(3600,Math.max(Math.exp(-8.3),goal*gap()/prior))
if(zoomAt){zoomAt.x=cx;zoomAt.y=cy
let after=ground(cx,cy);if(after)center.applyQuaternion(new T.Quaternion().setFromUnitVectors(after,zoomAt.v)).normalize()}
drag=99;dirty=true;return}
if(drag<(e.pointerType==="touch"?8:4)||satPress&&e.pointerType!=='mouse'&&drag<=12)return
if(zoom<.14){
// Rotate in the current screen plane so a first drag cannot reset roll.
const pose=cam.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler((y-b)*.005,(x-a)*.005,0,'YXZ')))
center.set(0,0,1).applyQuaternion(pose)
right.set(1,0,0).applyQuaternion(pose)
previousNormal=center.clone();lastBearing=bearing
chartAngle-=(a-x)*.005
dirty=true;return}
center.addScaledVector(right,(x-a)/Math.max(scale*R,160)).addScaledVector(north,(b-y)/Math.max(scale*R,160)/Math.cos(tilt)).normalize()
if(Math.abs(center.y)>.985){center.y=Math.sign(center.y)*.985;center.normalize()}
basis();dirty=true}
cv.onpointercancel=cv.onlostpointercapture=e=>{
if(yawPointer===e.pointerId)yawPointer=null
if(touches.delete(e.pointerId)){drag=99;satPress=zoomAt=null}}
cv.onpointerup=e=>{
if(!touches.has(e.pointerId))return;touches.delete(e.pointerId)
if(document.body.classList.contains("filming")){yawPointer=null;satPress=null;return}
if(yawPointer===e.pointerId){yawPointer=null;return}
if(zoom<.14||chartHits.some(p=>Math.hypot(e.clientX-p.x,e.clientY-p.y)<Math.max(17,p.r))){if(drag<6)chartTap(e.clientX,e.clientY);return}
let hit=satPress;satPress=null
if(touches.size||dlg.open)return
if(hit&&drag<=(e.pointerType==='mouse'?5:12)){tap=0;satelliteInfo(hit.owner);return}
if(drag>(e.pointerType==="touch"?8:5))return
let pin=$('.pin')?.getBoundingClientRect()
if(pin&&e.clientX>=pin.left&&e.clientX<=pin.right&&e.clientY>=pin.top&&e.clientY<=pin.bottom){travel(id,260);return}
let v=ground(e.clientX,e.clientY);if(!v)return
let c=hitCell(v),dbl=performance.now()-tap<340&&Math.hypot(lastTapX-e.clientX,lastTapY-e.clientY)<32;tap=performance.now();lastTapX=e.clientX;lastTapY=e.clientY
if(zoom<125||c.r<0){fly(v,Math.min(2600,zoom*(dbl?6:zoom<8?4:2.35)));return}
if(c!==currentCell){fly(v,zoom);return}
let d=current();if(!d)return
let a=localPoint(c,v),idx=0,dist=1e8
if(!tool&&Departures.pick(d,a))return
if(!GridDesk.active&&zoom>220){
for(let [i,p] of people.entries())if(p.visible){
let projected=p.v.clone().addScaledVector(up,.16).applyMatrix4(d.root.matrixWorld).project(cam);let x=innerWidth*(projected.x+1)/2,y=innerHeight*(1-projected.y)/2
if(Math.hypot(x-e.clientX,y-e.clientY)<11)return profile(i)}}
d.lots.forEach((p,i)=>{let m=!tool&&p.publicLand&&CivicLand.contains(p,a)?-2:insideLot(p,a)?-1:p.v.distanceToSquared(a)
if(p.k){let mid=surface(p._spot||p.v,(p.h||0)*.55).applyMatrix4(d.root.matrixWorld);m=Math.min(m,ray.ray.distanceSqToPoint(mid)*.8)}
if(m<dist){dist=m;idx=i}})
if(GridDesk.hit(e.clientX,e.clientY,d,idx))return
if(tool?.op==='map'){let h=E.network(cur()),a=E.stats(cur(),s);$('#hint').textContent='№ '+(idx+1)+' · '+(lens==='traffic'?'Перегружено сегментов '+a.jam:lens==='value'?h.value[idx]+'/100':lens==='smog'?h.smog[idx]?'Загрязнение':'Чисто':lens==='access'?a.electric.served[idx]?'Есть свет':a.electric.online[idx]?'Не хватает мощности':'Нет линии':lens==='wet'?h.wet[idx]&&a.water>=0&&a.sewer>=0?'Сети работают':'Нет воды или стоков':h[lens]?.[idx]?'В зоне обслуживания':'Вне охвата');return}if(!own()){inspectLot(idx);return}
lot(idx)}
// Leave driving and walking shortcuts to StreetPlay, even for keyboard
// remappers which target the window instead of the focused element.
onkeydown=e=>{if(dlg.open||StreetPlay.state)return
if((e.code==='KeyQ'||e.code==='KeyE')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target?.closest?.('input,textarea,[contenteditable=true]')){
if(!e.repeat){zoomAt=null;orbitYaw((e.code==='KeyQ'?-1:1)*pi/6)}return}
if(e.code==='Home'){e.preventDefault();Departures.reset();openingView();return}if(e.code==='Escape'){Departures.reset();endTool();following=-1;streetCam=false;dirty=true;return}if(e.code==='KeyV'&&following>=0){e.preventDefault();streetCam=!streetCam;goal=streetCam?Math.max(zoom,1900):Math.min(zoom,1200);dirty=true;return}if(e.code==='KeyM'&&typeof WorldAudio!=='undefined'){e.preventDefault();WorldAudio.toggleMute();return}if(e.code==='Slash'||e.key==='/'){e.preventDefault();find();return}if(e.key==='+'||e.key==='=')wheel(1.7,dx,dy);if(e.key==='-')wheel(.58,dx,dy);if(!online&&e.code==='Space'){e.preventDefault();rate=rate?0:1;timeButtons()}}
let previous=0,prevStage=0,frameTick=0
let mobileDpr=1.65,frameCost=17,qualityAt=0,motionUntil=0
function tuneResolution(ms,dt){
if(dt<=0||dt>.12||document.hidden)return
frameCost+=(dt*1000-frameCost)*.06
if(ms-qualityAt<2500)return
let next=frameCost>26?Math.max(1.25,mobileDpr-.20):frameCost<18?Math.min(1.65,mobileDpr+.20):mobileDpr
if(next!==mobileDpr){mobileDpr=next;qualityAt=ms;frameCost=21}}

function setCityIllumination(light,normal=center){
let night=1-light
let golden=4*light*(1-light)
const amber=Math.max(golden,light*(1-smooth(.13,.56,normal.dot(solarRay))))
sun.color.setRGB(.38+.62*light+.34*amber,.53+.423*light-.204*amber,.94-.108*light-.42*amber)
const streetScale=scene.scale.x
const shadowExtent=StreetPlay.eye()?7*streetScale:zoom>5000?6:zoom>1150?13:zoom>460?24:37
if(sun.shadow.camera.right!==shadowExtent){
 Object.assign(sun.shadow.camera,{left:-shadowExtent,right:shadowExtent,top:shadowExtent,bottom:-shadowExtent,near:streetScale,far:170*streetScale})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=shadowExtent*.0007;renderer.shadowMap.needsUpdate=true
}
// The street receives the real ray, including grazing angles. Extinguish
// the direct light at sunset, leaving the sky dome and lamps for fill.
const elevation=normal.dot(solarRay)
sun.intensity=2.72*smooth(-.00465,.105,elevation)*ephemeris.visibility(normal)/(ephemeris.distance**2)
const overcast=Climate.state.sky
sun.intensity*=1.-.834*overcast
amb.intensity=.744+.555*light+.104*overcast*light
amb.color.setRGB(.225+.522*light,.34+.544*light,.69+.337*light)
amb.groundColor.setRGB(.106+.571*light,.134+.469*light,.288+.216*light)
amb.color.r*=1.-.12*overcast;amb.color.g*=1.-.046*overcast
glazingNight.value=night
glassInputs.glassSun.value.copy(solarRay)
if(materials[lamp])materials[lamp].emissiveIntensity=.08+night*1.25
if(materials[lamp2])materials[lamp2].emissiveIntensity=.08+night*1.13
if(materials[lampCool])materials[lampCool].emissiveIntensity=.05+night*.48
}
function frame(ms){
requestAnimationFrame(frame);if(graphicsPaused||ms-previous<15)return
frameTick++
let dt=Math.min(.16,(ms-previous)/1000);previous=ms
if(handheld)tuneResolution(ms,dt)
if(online){hour=Math.min(23.999,serverHour+(performance.now()-received)/2000);ticker=syncedSeconds()}else {ticker+=dt*rate;s.solarSeconds=(s.solarSeconds||0)+dt*rate}
if(!online&&!ticking&&!lock&&!gesture){hour+=dt*rate/2;if(hour>=24){hour=0
if(me()&&!online){ticking=true;let mid=me().ids[0],prevPop=E.population(s.towns[mid]);send({op:'tick',id:mid}).then(ok=>{if(ok){let newPop=E.population(s.towns[mid]);let ms=[150,300,500,1000,5000,10000,25000,50000].find(v=>prevPop<v&&newPop>=v);if(ms)note('🏆 Новый уровень города: '+ms.toLocaleString('ru')+' жит.!');for(let d of cache.values())if(d.signature!==signature(townOf(d.c.id)))drop(d);dirty=true;crowdTileId=-1;if(currentCell.r>=0&&current()&&zoom>105)spawnPeople();panel()}}).finally(()=>ticking=false)}}}
if(dlg.open&&flightPage){WorldAudio.update(zoom,0,false,true);voicePin.hidden=true;advanceSky(dt);missionFrame(ms,dt);return}
if(!Rooms.active&&current()?.pendingWires)rebuild()
advanceSky(dt);idleOrbit(ms,dt);Departures.update(dt);animateCamera(ms,dt)
Climate.tick(dt,currentCell,currentCell.r>=0?cur():null,localSunHour,zoom)
StreetPlay.step(dt)
if(StreetPlay.state&&!StreetPlay.state.ready){
 // A cold town still needs its sliced generation jobs, but never draw a
 // zoomed-in map or populate grass for the wrong camera during entry.
 const loading=current()
 if(loading?.buildings&&!loading.inProgress&&!loading.fleet)spawnPeople(true,loading)
 WorldAudio.update(zoom,sunlight(center),false,true)
 return
}
StreetPlay.sampleFrame(ms);StreetPlay.projectWorld();turnMoon(0);displayTime();MayorDesk.panelData(ms);drawAtlas();tide.value=ticker;missionFrame(ms,dt);logEncounters(ms)
if(dlg?.open&&typeof flightPage!=='undefined'&&flightPage)return
if(Rooms.active){const daylight=sunlight(center);WorldAudio.update(zoom,daylight,false,true);Rooms.draw(dt,daylight);return}
if(tool&&(tool.id!==id||currentCell.r<0))endTool()
if((zoom>20)!==prevStage){prevStage=zoom>20;panel()}
const normal=streetVertical()||center,light=sunlight(normal)
setCityIllumination(light,normal)
for(let d of cache.values())if(d.root.visible){
let opacity=smooth(32,64,zoom)*(StreetPlay.localEye()?1:smooth(0,235,ms-d.born))
// Keep district lines on the map and while surveying land. At street
// height their long dashes looked like cracks in the verge.
const borders=tool||lens?opacity:opacity*(1-smooth(430,980,zoom))
for(const [i,line] of d.fringe.entries()){
 line.visible=borders>.002
 line.material.opacity=(i?.94:.39)*borders
}
 // The trade link is a map annotation. At a junction its straight
 // segments would otherwise draw a second line through the road paint.
 if(d.routes)for(const line of d.routes){
  line.visible=borders>.002
  line.material.opacity=borders
 }
d.range.material.opacity=opacity;if(d.mouth)d.mouth.material.opacity=opacity;d.pavement.material.opacity=opacity;d.hint.material.opacity=opacity
Sight.pavement(d,zoom)
GridArt.update(d,zoom)
d.details[0].material.opacity=.14*opacity;d.details[1].material.opacity=.82*opacity
d.signs.visible=zoom>280&&!!ownId(d.c.id)
let bFade=smooth(66,105,zoom)
if(d.buildings)d.buildings.scale.y=Math.max(.01,bFade)
const gardenView=(d.c===currentCell||StreetPlay.state&&d.streetEdge===currentCell)&&zoom>360&&d.buildings?.visible&&!d.inProgress&&!lens&&!tool
if(gardenView&&!d.gardens&&d.c===currentCell)growGardens(d)
if(d.gardens){
 d.gardens.visible=!!gardenView
 if(gardenView)for(const m of d.gardens.children){
  m.visible=zoom>(m.name==='grass'||m.name==='stone'?(handheld?810:650):m.name==='bush'||m.name==='bank'?360:490)
  m.castShadow=!m.userData.soil&&zoom>1300&&!handheld&&m.name==='bush'
 }
}
if(d.woodsGroup)d.woodsGroup.scale.y=Math.max(.01,bFade)
if(d.popGroup){d.popGroup.visible=!!d.buildings?.visible;if(!d.popBorn&&d.buildings)d.popGroup.scale.y=d.buildings.scale.y}
if(d.popGroup&&d.popBorn){
if(d.popBorn<0)d.popBorn=ms
const pt=smooth(0,1,(ms-d.popBorn)/1150)
// The ring marks a new plot. Keep thresholds, platforms and doors at
// their operating height, even on the first frame or with time paused.
d.popGroup.scale.y=Math.max(.01,bFade)
if(d.popRing&&d.popRingMat){d.popRing.scale.setScalar(1+pt*.55);d.popRingMat.opacity=(1-pt)*.85;if(pt>=1)d.popRing.visible=false}
if(pt>=1)d.popBorn=0}}

const detailWeight=StreetLens.lite?0:smooth(242,486,zoom)
oakLeaves.setDetail(detailWeight);firLeaves.setDetail(detailWeight)
animatePeople(dt,StreetPlay.localEye()||cam)
for(const d of cache.values())if(d.root.visible&&d.works?.length)Industry.update(d,zoom,simTime,d.c===currentCell,s.towns[d.c.id])
for(const d of cache.values())if(d.root.visible&&!d.inProgress&&d.buildings?.visible){
 Sight.canopyShadows(d,zoom,StreetPlay.localEye())
 Sight.scenery(d,zoom)
}
for(const d of cache.values())if(d.root.visible){
 if(d.regionalKey)Regional.update(d)
 if(d.buildings?.visible&&d.bankLife?.length)Banks.animate(d,Regional.time())
}
Departures.display()
streetVoice(ms)
guideTick(ms)
if(typeof CityAtmosphere!=='undefined')CityAtmosphere.update(dt,zoom,localSunHour,light,currentCell.r>=0?cur():null,currentCell,current(),skyVisible(),!!dlg?.open,simTime)
if(typeof WorldAudio!=='undefined')WorldAudio.update(zoom,light,currentCell.r<0,rate===0,CityAtmosphere.weather())
if(typeof MayorOnboarding!=='undefined')MayorOnboarding.tick(zoom)
let _bgEl=$('#badge'),_bgTxt=Departures.caption()||(zoom<.14?speedLabel()+'  ↻':following>=0&&people[following]?(streetCam?'🚗 '+people[following].name+' · Вид с улицы (V)':people[following].name+' · '+people[following].status):currentCell.r<0?'Океан':zoom<12?'216 стран · 23 754 города':zoom<125?title(id):innerWidth<446?nameOf(id):'◉ '+nameOf(id)+' · '+nation(region))
if(_bgEl.textContent!==_bgTxt)_bgEl.textContent=_bgTxt
Banks.tideLine(current());orbitals();renderNetwork();GridDesk.frame(ms)
StreetAtlas.update(zoom)
NearNature.update(currentCell.r>=0?current():null,zoom)
SnowWorld.update(currentCell.r>=0?current():null,light,zoom,dt)
// Cars and walkers cast shadows only in the close view. Refresh in
// their own frame, including the final pose after the player pauses.
// At night the solar term is zero. Leave its texture bound and idle so
// the lamp passes keep running without changing shader variants. Refresh
// on the first lit frame, even if the camera has remained still.
if(zoom>=135&&sun.intensity>0&&(dirty||zoom>900||frameTick%(handheld?18:6)===0||!sun.userData.lit))renderer.shadowMap.needsUpdate=true
sun.userData.lit=sun.intensity>0
if(!skyVisible()){StreetLens.draw(StreetPlay.eye()||cam,light,zoom,dt);ShoreTrip.afterFrame()}
else{
renderer.autoClear=false
try{renderer.clearDepth();renderer.render(scene,atlasCam);Flight3D.drawGlass(renderer)}finally{renderer.autoClear=true}
}}
// Queue shader links without drawing a city into the opening globe.
// On parallel GL backends the GPU can prepare the variants while the
// player chooses a settlement. Keep the materials alive across rebuilds.
const warmMaterials=[]
function primeCityShaders(){
 const g=new T.Group(),geo=cube.clone()
 geo.setAttribute('color',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3).fill(1),3))
 const instance=(mat,geometry=cube)=>{
  const m=new T.InstancedMesh(geometry,mat,1)
  m.setColorAt(0,new T.Color('white'))
  m.castShadow=m.receiveShadow=true
  g.add(m)
 }
 for(const surface of ['street','rock','park']){
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:surface!=='park'})
  mat.forceSinglePass=true
  if(surface==='rock')rockDetail(mat,null,!!currentCell.snow)
  else groundDetail(mat,!!currentCell.snow)
  if(surface==='street')MountainRoad.bind(mat,null,'road')
  StreetLamps.lit(mat,true)
  if(surface==='rock')MountainRoad.bind(mat,null,'rock')
  const m=new T.Mesh(geo,mat)
  m.receiveShadow=true;g.add(m)
 }
 for(const mat of [cityMaterial,handheld?mobileLeaves:woodMat,foliageMat,gardenMat,
     new T.MeshLambertMaterial(),new T.MeshBasicMaterial()])instance(mat,mat.vertexColors?geo:cube)
 for(const kind of ['people','transit'])instance(StreetLamps.lit(SurfaceKit.detail(new T.MeshLambertMaterial(),kind)))
 // Houses and workshops use two types of wall finish. The park floor
 // is opaque, unlike the fading pavement. These are separate GL keys.
 instance(Finishes.coated(cityMaterial))
 instance(Finishes.coated(new T.MeshStandardMaterial()))
 instance(StreetLamps.lit(SurfaceKit.detail(new T.MeshLambertMaterial({vertexColors:true}),'people')),geo)
 MountainRoad.prime(g,geo)
 for(const m of g.children)warmMaterials.push(m.material)
 try{renderer.compile(g,cam,scene)}
 finally{clear(g);geo.dispose()}
}
let openingSelection=false
function openingView(){
openingSelection=true
orbitRate=1;dayTour=atlasPreview=lastSkyTime=null
flight=zoomAt=null;following=-1;streetCam=false;lastActivity=performance.now()
if(online)ticker=syncedSeconds()
updateSun()
let aspect=innerWidth/innerHeight
let base=Math.min((mobile?innerWidth:innerWidth-260)*.414,innerHeight*(mobile?.295:.365))
bearing=-.96;zoom=goal=Math.max(.32,Math.min(.68,Math.min(innerWidth*(aspect<.78?.226:.148),innerHeight*.191)/base))
let skyD=Space.EARTH.r*1e-5*innerHeight/(2*Math.tan(22*pi/180)*base*.30)
let depth=1+skyD/(Space.EARTH.orbitR*1e-5)
let orbit=Space.planetPos("earth",systemTime)
chartAngle=pi/2+Math.atan2(orbit.y,orbit.x)+Math.atan(Math.min(.53,aspect*(aspect<.78?.164:.26))*depth)
chartPitch=Math.atan((aspect<.78?.188:.144)*depth)
dirty=true
// Transform the desired sky pose into the rotating globe's coordinate frame.
let pose=globeToMap.clone().invert().multiply(new T.Quaternion().setFromEuler(new T.Euler(-chartPitch,chartAngle,0,'YXZ')))
center.set(0,0,1).applyQuaternion(pose)
right.set(1,0,0).applyQuaternion(pose)
previousNormal=center.clone();lastBearing=bearing
camera()}
async function start(){
if(online){if(!token){let a=new Uint8Array(24);crypto.getRandomValues(a);token=Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem(location.pathname,token)}
if(!await send()){Dawn.finish();return}
if(me()&&E.spaceportAllowed){for(let tid of me().ids||[]){let t=s.towns[tid],pad=t?.lots.findIndex(b=>b[0]===29);if(pad>=0&&!E.spaceportAllowed(t,pad)){await send({op:'relocate_pad',id:tid});break}}}
setInterval(async()=>{if(!lock&&await send()){
syncRoutes()
if(current()&&currentCell.r>=0&&(current().lastDay!==cur().day||current().customers!==MotorCabin.schedule(cur()))){current().lastDay=cur().day;crowdTileId=-1;if(zoom>105)spawnPeople()}dirty=true;panel()}},4000)}
else if(me()&&E.spaceportAllowed){
let movedPad=false
for(let tid of me().ids||[]){
let t=s.towns[tid];if(!t)continue
let pad=t.lots.findIndex(b=>b[0]===29)
if(pad>=0&&!E.spaceportAllowed(t,pad)){
if(E.act(s,uid,{op:'relocate_pad',id:tid})==='')movedPad=true}}
if(movedPad){try{localStorage.setItem(key,JSON.stringify(s))}catch{}note('🚀 Космоцентр перенесён за город на окраину')}}
Regional.sync()
// Compose the opening from the live ephemeris and the viewport.
id=me()?.ids?.[0]??47084
currentCell=byId.get(id);region=currentCell.r;center.copy(currentCell.v)
resize()
openingView()
primeStreets(currentCell)
await Dawn.prepare(currentCell)
setup();StreetPlay.install();MayorDesk.install();setAsideHidden(true)
lastActivity=previous=performance.now()-16
requestAnimationFrame(ms=>{
 try{frame(ms)}finally{Dawn.finish()}
 if(!online&&!dlg.open){
  const bay=new URLSearchParams(location.search).get('hangar')
  if(bay==='1')spaceProgram(true)
  else if(bay==='approach'||bay==='launch'||bay==='landing')openFlightReplay(bay)
 }
})
}
