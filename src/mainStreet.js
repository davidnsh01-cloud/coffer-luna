// Regional local businesses and municipal services. The same four-stage
// models are used in the district, on the street and in network sessions.
const MainStreet=(()=>{
 const titles=[
  ['Лавка у дома','Угловой магазин','Гастроном','Торговая галерея'],
  ['Дорожная колонка','Парная АЗС','Автостоп','Станция с павильоном'],
  ['Скважина','Насосный узел','Нефтяная площадка','Промысел с переработкой'],
  ['Аптека','Рецептурный отдел','Аптека с лабораторией','Фармацевтический центр'],
  ['Котельная','Тепловой пункт','Теплоцентраль','Энергоцентр'],
  ['Газовая станция','Пункт редукции','Узел очистки','Газораспределительный центр'],
  ['Свой дом','Дом с верандой','Загородный дом','Вилла с садом']
 ]
 const brands=[['КЕДР','NORD','КЕДР'],['ВОЛНА','TIDE','РИФ'],['АРКА','MILE','УРБАН']]
 const colors=[
  ['#2e6456','#de8150','#f5e6cd','#344a4c','#9d5b3e'],
  ['#167882','#da7047','#fff1ca','#176471','#bf7439'],
  ['#36507d','#d8553f','#f3ead8','#303d53','#a36b45']
 ]
 const tone=['#d8873f','#0f9b92','#396596','#64816b']
 const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
 function climate(c,p){
  return c.snow?0:(p?.finish?.coast||c.near?.some(n=>n.r<0)||c.kind===3||c.r>=0&&c.id!=null&&E.kindOf(c.id)===3)?1:2
 }
 function stationName(c,p,f,i){
  return brands[climate(c,p)][f?.style??((c.r+i)%3+3)%3]
 }
 function exterior(tile,p,k,l,i,isPop){
  const t=s.towns[tile.c.id],f=t?.properties?.[i],plan=f?.plan
  const region=climate(tile.c,p)
  const v=f?.style??((tile.c.r+i)%3+3)%3,finish=plan?.finish??(v+l)%4
  const form=[region,plan?.w||0,plan?.h||0,finish].join('.')
  return Industry.add(tile,p,k,l,i,v,isPop,{variant:v,form,region,finish,plan,winter:!region})
 }
 function architecture(d){
  const {k,l,v,deck:y,metric:{mx:X,my:Y},box,panel,pane,awning,glow,beam,detail,shade,pool,pot,bench,sign,place,pi}=d
  const {region=2,finish=0,plan}=d.features||{},[primary,signal,cream,dark,wood]=colors[region]
  const cold=region===0,coast=region===1,house=k===39,plant=k===35||k===37||k===38,station=k===34,pharma=k===36
  const trim=pharma?'#0b8469':plant?[primary,'#b55329','#465666'][v]:house?tone[finish]:[primary,signal,dark][v]
  const accent=station?['#ffd567','#fff2e3','#63dec8'][v]:coast?'#a2ddd4':'#f7cf81'
  const wall=house?[cream,'#deb890','#c2d8cb','#f0d4bf'][finish]:cream
  const h=(house?3.02:plant?2.92:3.24)*Y,base=y+(house?.155:.093)*Y
  const w=plant?.62+l*.036:clamp((plan?.w||7)*1.48*X,1.02,1.52)
  const depth=plant?.66:station?.622:clamp((plan?.h||5)*1.48*X,.652,1.22)
  const x=plant?.505:0,z=plant?-.245:station?-.49:-.161,front=z+depth*.5
  const top=base+h
  shade(x,y+.002,z,w+.256,depth+.247)
  box('#8c8980',x,(y+base)*.5-.012,z,w+.018,base-y+.024,depth+.013)
  box(wall,x,base+h*.5,z,w,h,depth)
  const surround=1.37*X
  const half=w*.5
  for(const side of [-1,1]){
   const col=x+side*(half-.018)
   box(trim,col,base+h*.5,front+.007,.046,h,.047)
   if(!plant){
    const span=(w-surround)*.5-.125,cx=x+side*(surround*.5+.046+span*.5)
    pane(cx,base+h*.457,front+.018,span,h*(house?.412:.539),house?2:3,2,v===1?2:1,dark)
    box(trim,cx,base+h*(house?.229:.162),front+.046,span+.038,.025,.074)
    if(house||k===33)flowerbox(d,cx,base+h*(house?.212:.156),front+.083,span,wood,coast,cold)
    if(coast||l>=3){
     for(const s of [-1,1]){
      const u=cx+s*(span*.5+.027)
      box(trim,u,base+h*.46,front+.052,.045,h*.58,.033)
      detail(()=>{for(let a=0;a<8;a++)box(accent,u,base+h*(.218+a*.065),front+.07,.033,.008,.016,.2)})
     }
    }
   }
   place(x+side*(half+.01),base,z,side*pi*.5,()=>{
    const count=depth>.842?3:2
    for(let j=0;j<count;j++)pane((j+.5-count/2)*depth/count,h*.49,.008,depth/count*.61,h*.403,2,2,j%2,dark)
   })
   detail(()=>{
    for(let j=0;j<3;j++)box(wood,col,base+h*(.065+j*.06),front+.025,.055,.008,.043)
    box(dark,x+side*(half+.011),base+h*.5,z-depth*.46,.019,h,.017)
   })
  }
  if(plant)for(const side of [-1,1])pane(x+side*w*.33,base+h*.48,front+.011,w*.211,h*.385,1,2,1,dark)
  StreetEntry.swing(d,x,base,front+.042,surround,base+2.252*Y,dark,{house,frame:trim})
  const tile=cold?'#e5eef4':coast?['#bb6038','#cf7b44','#a34c3b'][v]:dark
  box(trim,x,top-.028,z,w+.081,.076,depth+.077)
  let height=top+.075
  if((house||cold)&&!plant||coast&&l===1&&!station){
   const rise=(cold?1.98:house?1.52:.83)*Y
   if(coast||v===2&&!cold)d.hipped(x,top+.004,z,w+.143,depth+.122,rise,tile,trim)
   else d.roof(x,top+.014,z,w+.142,depth+.13,rise,tile,wall,true)
   height+=rise
   if(house){
    box('#a95e48',x-w*.294,top+.51*rise,z-.11,.095,rise+.125,.094)
    box(dark,x-w*.294,top+rise+.078,z-.11,.123,.034,.118)
     height=Math.max(height,top+rise+.102)
   }
  }else{
   box(cold?'#deebf6':'#73828b',x,top+.011,z,w+.093,.038,depth+.09)
   if(plant&&v===0||!plant&&l>1){
    // Rest the fan feet on the membrane. Count the casing in the silhouette.
    d.extractor(x-w*.29,top+.132,z-.06)
    height=Math.max(height,top+.224)
   }
   if(l>=3)for(let j=0;j<3;j++){
    const px=x+w*.226,zz=z+(j-1)*.136
    box('#d1dcdf',px,top+.074,zz,w*.312,.019,.133,.201)
    for(let r=0;r<4;r++)box('#335370',px+(r-1.5)*w*.076,top+.083,zz,w*.071,.009,.119,.201)
    height=Math.max(height,top+.174)
   }
  }
  // Shape, overhang and roofline remain legible at map scale, while
  // narrow detailing drops out in the next level of detail.
  if(plant){
   if(v===0){
    for(let j=-2;j<=2;j++)box(trim,x+.052+j*w*.102,top+.055,z,w*.036,.039,depth*.954)
   }else if(v===1){
    const a=x+w*.062
    d.roof(a,top+.036,z,w+.021,depth+.045,.109,cold?tile:trim,wall,false)
    pane(a,top+.07,front+.024,w*.378,.052,4,1,1,dark)
    height=Math.max(height,top+.221)
   }else{
    for(let j=0;j<2;j++){
     const zz=z+(.247-.5*j)*depth
     box(cream,x,top+.074,zz,w+.049,.024,depth*.514,.18)
     box(trim,x,top+.071,zz-depth*.242,w+.051,.087,.022)
     detail(()=>{for(let b=-1;b<=1;b++)box(dark,x+b*w*.29,top+.076,zz-depth*.257,w*.244,.042,.016)})
    }
    height=Math.max(height,top+.18)
   }
  }else if(house){
   if(v===1){
    // A sheltered entrance with a small gable on timber brackets.
    const a=base+2.49*Y
    d.roof(x,a,front+.149,.545,.385,.122,tile,wall,false)
    d.disc(trim,x,a+.049,front+.326,.032,.014)
    for(const side of [-1,1])beam(wood,x+side*.196,a-.133,front+.039,x+side*.196,a-.015,front+.296,.021)
    height=Math.max(height,a+.207)
   }
   if(v===2)for(const side of [-1,1]){
    const a=x+side*(w*.302)
    for(let j=0;j<4;j++)box(wood,a,base+h*(.283+j*.107),front+.075,.035,.039,.021)
   }
  }else if(!station){
   if(v===1){
    const crown=top+.081,facade=front+.035
    box(trim,x,crown-.044,facade,w*.76,.118,.085)
    box(wall,x,crown+.016,facade,w*.561,.072,.1)
    box(trim,x,crown+.058,facade,w*.562,.018,.114)
    detail(()=>{for(let j=-3;j<=3;j++)box(wood,x+w*.068*j,crown+.013,facade+.055,.024,.052,.024)})
    height=Math.max(height,crown+.07)
   }
   if(v===2){
    const fascia=top+.019
    for(const a of [-1,1]){
     const b=x+a*(half-.049)
     box(trim,b,fascia-.083,front+.073,.078,.31,.088)
     box(wood,b,fascia+.071,front+.073,.107,.033,.12)
     for(const j of [0,1,2])glow('#ffdda3',b,fascia-.049-j*.051,front+.119,.045,.026,.012)
    }
    height=Math.max(height,fascia+.101)
   }
  }
  const name=house?'':station?brands[region][v]:['ЛАВКА','АЗС','НЕФТЬ','АПТЕКА','ТЕПЛО','ГАЗ'][k-33]
  if(name)sign(name,x,base+2.761*Y,front+.046,plant?.336:pharma?.528:station?.268:.406,.563*Y,trim,cream)
  if(pharma)for(const [w,h] of [[.053,.17],[.17,.053]])glow('#9fffb2',x-.433,base+2.661*Y,front+.102,w,h,.026)
  if(!plant){
   const end=front+(house?.323:.259)
   if(!station){
    if(!house&&(k===33||pharma||coast)){
     if(v===0)awning(x,top-.017,front+.021,w+.045,.207,trim,cream,13)
     else if(v===1){
      const g=front+.134
      for(let j=-1;j<=1;j++)box(trim,x,top-.011,g+j*.085,w+.052,.033,.021)
      for(let j=-6;j<=6;j++)box(wood,x+j*w*.079,top+.009,g,.031,.02,.248,.035)
      for(const a of [-1,1])beam(dark,x+a*w*.416,top-.122,front+.022,x+a*w*.416,top-.012,g+.078,.024)
     }else{
      box(trim,x,top+.047,front+.112,w-.121,.042,.229,.087)
      glow('#ffedc1',x,top+.021,front+.19,w-.177,.013,.023)
     }
    }else if(coast&&v!==1)awning(x,top-.017,front+.021,w+.045,.207,trim,cream,13)
    else if(v!==1){
     box(tile,x,base+2.511*Y,front+.183,.522,.032,.337,.08)
     for(const side of [-1,1]){
      box(wood,x+side*.229,y+1.211*Y,end,.035,2.455*Y,.041)
      beam(wood,x+side*.229,y+1.93*Y,end,x+side*.229,y+2.465*Y,end-.151,.029)
     }
    }
    bench(x-w*.309,y,front+.328,0,.29)
    pot(x+w*.38,y,front+.165,.072,coast?3:v)
    if(house&&l>=2){
     for(const side of [-1,1])d.fence(side*.57,y,.901,.632,l+1,trim,.136)
     d.post(.782,.744,2.17*Y,dark)
    }
    if(l>=3&&k===33)stand(d,.543,front+.366,wood,cold)
    if(l===4||house&&l===3){
     for(let j=0;j<3;j++)pot(.825,y,.015+j*.21,.072,j)
    }
   }
  }
  pool(x,y+.006,front+.167,.701,.675)
  if(station)height=Math.max(height,filling(d,trim,accent,cream,dark,cold,coast))
  if(plant)height=Math.max(height,plantYard(d,trim,accent,cold))
  return height
 }
 function flowerbox(d,x,y,z,w,wood,coast,cold){
  const {box,ball,detail,metric:{my:Y}}=d
  box(wood,x,y-.063*Y,z,w,.181*Y,.066)
  box(cold?'#dfebf4':'#563c29',x,y+.042*Y,z,w*.92,.043*Y,.051)
  detail(()=>{
   for(let j=0;j<9;j++){
    const xx=x+w*(j-4)*.095,h=(.08+(j*13%5)*.031)*Y
    ball(cold?'#356452':j%2?'#729a44':'#477846',xx,y+h,z,.023,h,.03)
    if(!cold)ball((coast?['#f4968a','#fff3bd','#de4757']:['#9471ac','#edbe40','#fff1dc'])[j%3],xx,y+2*h-.001,z+.009,.014,.011,.016)
   }
  })
 }
 function stand(d,x,z,wood,cold){
  const {box,ball,detail,solid,deck:y,metric:{mx:X,my:Y}}=d
  d.place(x,y,z,0,()=>{
   box(wood,0,.368,0,1.34,.727,.63)
   solid('counter',0,.414,0,1.37,.824,.67)
   for(let a of [-1,1])box('#a26535',0,.786,a*.301,1.356,.179,.059)
   for(let j=-1;j<=1;j++){
    box('#623d30',j*.424,.743,0,.386,.026,.49)
    detail(()=>{for(let a=0;a<9;a++)ball(['#c74231','#e2a331','#8da747'][j+1],j*.424+(a%3-1)*.12,.838+.028*(a%2),((a/3|0)-1)*.122,.074,.067)})
   }
  },X,Y)
 }
 // Only instantiated stations need this small shared face. The five-litre
 // preset is fixed, while price and the live meter belong to the dispenser.
 let pumpFace
 function instrument(){
  if(pumpFace)return pumpFace
  const el=document.createElement('canvas')
  el.width=512;el.height=256
  const g=el.getContext('2d')
  const area=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  area('#101f2a',0,0,512,256)
  area('#314955',4,4,504,248)
  area('#101f2a',7,7,498,242)
  area('#173431',21,18,470,167)
  const print=(txt,c,x,y,size,font='Arial')=>{
   g.fillStyle=c;g.font='bold '+size+'px '+font;g.fillText(txt,x,y)
  }
  print('ОБЪЁМ ПОРЦИИ','#96cec0',41,60,24)
  print('5.00','#adffe7',34,158,106,'Consolas, monospace')
  print('Л','#adffe7',305,158,47)
  area('#3b645c',367,37,3,124)
  print('АИ','#9ed7cc',397,78,33)
  print('95','#ffd581',385,143,61)
  for(let i=0;i<19;i++)area(i%3?'#75b6a1':'#acdec5',32+i*17,209,12,12)
  area('#406359',375,199,104,34)
  print('E 5','#eafae6',406,224,23)
  const map=new T.CanvasTexture(el)
  map.colorSpace=T.SRGBColorSpace
  return pumpFace=new T.MeshBasicMaterial({map})
 }
 function filling(d,c,gold,cream,ink,cold,coast){
  const {l,v,metric:{mx:X,my:Y},deck:y,box,panel,sign,solid,detail,pi,glow,shade,pool,beam,disc}=d
  const height=(3.62+l*.185)*Y,top=y+height
  const radius=v===1?.824:v===2?.757:.755,slim=l===1
  let number=0
  shade(0,y+.002,.439,1.875,1.042)
  // The court is at grade. Keep a clear central lane to the shop door.
  box('#898788',0,y+.002,.428,1.806,.009,1.065)
  for(const s of [-1,1]){
   for(const p of [-.151,.151])box('#e9ddc0',s*.424+p,y+.008,.45,.015,.002,.791)
   if(s===1&&slim)continue
   const x=.415*s
   box(cream,x,y+.046*Y,.394,1.11*X,.084*Y,.633)
   box(c,x,y+height*.5,.339,.329*X,height,.321*X)
   box(ink,x,y+.253*Y,.339,.391*X,.505*Y,.387*X)
   solid('post',x,y+.842*Y,.339,.43*X,1.684*Y,.401*X)
   for(const side of [-1,1])beam(ink,x,top-.112,.339,x+side*.242,top-.027,.339,.031)
   const n=l===4||l===3&&s===-1?2:1
   for(let j=0;j<n;j++){
    const z=j?.207:.542
    d.place(x,y+.094*Y,z,j?pi:0,()=>{
     const badge='0'+(++number)
     solid('dispenser',0,.888,0,.919,1.776,.611)
     box(ink,0,.075,0,.944,.143,.632)
     panel(c,0,.527,0,.815,.798,.526)
     box(cream,0,1.258,0,.82,.759,.543)
     box(c,0,1.684,0,.873,.124,.596)
     glow('#fff1c4',0,1.579,.28,.731,.053,.024)
     box(ink,0,1.372,.288,.633,.307,.031)
     for(let a=0;a<3;a++){
      const u=(a-1)*.193
      box(ink,u,1.064,.277,.159,.107,.025)
      box(['#159669','#ee9e39','#bd3334'][a],u,1.064,.299,.133,.081,.029)
     }
     d.disc(cream,0,.577,.27,.162,.028)
     d.disc(ink,0,.577,.288,.136,.018)
     detail(()=>{
      d.add('#ffffff',d.flat,0,1.372,.309,.595,.286,.004,0,0,0,instrument())
      d.label(badge,0,.577,.305,.328,.225)
      for(let a=0;a<4;a++)box(ink,0,.216+a*.028,.266,.494,.011,.012)
      for(let a=-1;a<=1;a++)box('#f4f1df',a*.193,1.064,.315,a?.061:.013,.009,.006)
      box('#f4f1df',-.193,1.081,.315,.03,.008,.006,0,0,-.707)
      box('#f4f1df',-.193,1.047,.315,.03,.008,.006,0,0,.707)
      box('#f4f1df',.193,1.064,.315,.012,.048,.006)
      panel(ink,0,.911,.273,.82,.047,.033)
      for(let s of [-1,1]){
       const hose=[[.405,1.54,0],[.597,1.267,0],[.612,.53,.022],[.55,.233,.03],[.464,.213,.077],[.421,.433,.168],[.457,.841,.201],[.439,1.232,.211]]
       for(let i=1;i<hose.length;i++){
        const [x,y,z]=hose[i-1],[u,w,h]=hose[i]
        beam('#1b2832',x*s,y,z,u*s,w,h,.034)
       }
       const tone=s>0?'#219268':'#e95545'
       beam(tone,.454*s,1.126,.21,.427*s,1.418,.213,.081)
       beam(ink,.455*s,1.137,.212,.524*s,1.182,.219,.032)
       beam(ink,.524*s,1.182,.219,.511*s,1.338,.216,.032)
       beam(tone,.511*s,1.338,.216,.446*s,1.366,.211,.065)
       beam('#c1c6c4',.427*s,1.418,.213,.427*s,1.47,.077,.035)
       panel('#879398',.454*s,1.11,.212,.071,.044,.07)
      }
     })
    },X,Y)
    pool(x,y+.016,z,.68,.591)
   }
   for(const dz of [.085,.684])for(const side of [-1,1]){
    const u=x+side*.51*X
    d.drum('#ffc537',u,y+.399*Y,dz,.07*X,.785*Y)
    d.drum(ink,u,y+.575*Y,dz,.071*X,.119*Y)
    solid('post',u,y+.395*Y,dz,.14*X,.79*Y,.14*X)
   }
  }
  const center=slim?-.352:0,w=slim?.893:radius*2+.102
  const roof=cold?'#e5eff7':cream,depth=.835
  if(v===1){
   for(const side of [-1,1])box(roof,center+side*w*.244,top+.062,.404,w*.503,.054,depth,0,0,side*.141)
   box(c,center,top+.043,.831,w,.119,.064)
   box(gold,center,top+.008,.871,w,.018,.018)
  }else{
   box(roof,center,top,.424,w,.048,depth)
   for(const s of [-1,1]){
    box(c,center+s*(w*.5-.013),top,.424,.048,.107,depth+.038)
    box(c,center,top,.424+s*.409,w+.031,.119,.047)
    glow(gold,center,top-.031,.424+s*.436,w+.02,.014,.011)
   }
   if(v===0)box(gold,center,top+.063,.429,w+.047,.015,depth+.04)
  }
  sign(brands[d.features?.region??2][v],center,top+.015,.855,.384,.078,c,cream)
  for(let j=-1;j<=1;j++)glow('#ffe7b5',center+j*w*.28,top-.032,.459,.206,.018,.035)
  if(l>=2){
   const x=.763,z=.768
   box(ink,x,y+.224,z,.033,.442,.044)
   solid('post',x,y+.204,z,.091,.423,.075)
   box(c,x,y+.365,z,.187,.264,.063)
   for(let j=0;j<3;j++){
    box(ink,x,y+.29+j*.067,z+.036,.155,.057,.015)
    for(let a=0;a<3;a++)glow(['#a5fac6','#ffc87b','#faf5df'][j],x-.043+a*.04,y+.292+j*.066,z+.047,.023,.026,.006)
   }
  }
  if(l>=3){
   for(const s of [-1,1]){
    const xx=center+s*w*.21
    box(ink,xx,top+.125,.341,w*.4,.026,.398,.11)
    for(let i=-2;i<=2;i++)box(cold?'#adbed0':'#354a6b',xx+i*w*.076,top+.143,.342,w*.072,.013,.39,.11)
   }
  }
  return top+.228
 }
 // A walking beam is rocked about the saddle bearing. The pitman joins the
 // live crank pin to the rear of the beam. The polished rod follows the nose.
 function derrick(d,x,z,size,offset,c){
  const {deck:y,box,panel,solid,beam,disc,place,motion,detail,pi}=d
  const g='#263644',paint='#ebad3e',steel='#899a9e'
  const speed=.97+.066*d.l,angle=t=>t*speed+offset
  const phi=t=>Math.asin(.264*Math.sin(angle(t)))
  const rod=t=>.911+.461*Math.sin(phi(t)),crank=t=>angle(t)
  place(x,y,z,0,()=>{
   solid('well',0,.303,0,1.223,.606,.408)
   box('#777675',0,.026,0,1.27,.052,.485)
   for(const s of [-1,1]){
    const u=s*.117
    panel(g,0,.081,u,1.201,.042,.052)
    for(let side of [-1,1])beam(g,.033,.912,u,.032+side*.273,.097,u,.055,.059)
    for(let a=0;a<4;a++)panel(steel,.033,.223+a*.154,u,.39-a*.088,.021,.036)
   }
   panel(g,.033,.904,0,.143,.078,.329)
   disc(steel,.033,.918,0,.067,.355)
   box(c,-.366,.194,0,.298,.207,.319)
   box(g,-.339,.296,0,.192,.063,.317)
   detail(()=>{
    for(let i=0;i<5;i++)box(steel,-.469+i*.034,.193,.167,.014,.122,.011)
    for(let s of [-1,1])for(let j=0;j<3;j++)panel(steel,(j-1)*.501,.084,s*.203,.041,.048,.031)
   })
   place(.033,.918,0,0,()=>motion((m,t)=>m.makeRotationZ(phi(t)),()=>{
    panel(c,.009,.012,0,.968,.091,.157)
    for(const side of [-1,1])panel(paint,.018,.011,side*.081,.94,.021,.011)
    for(let j=-2;j<=2;j++){
     const u=.465+.045*Math.cos(j*.42)
     panel(c,u,-.051+j*.076,0,.117,.097,.213,0,0,.239*j)
     box(paint,u+.04,-.05+j*.076,.108,.033,.071,.012,0,0,.239*j)
    }
    panel(g,-.395,.017,0,.142,.086,.52)
   },'walking-beam'))
   place(-.365,.318,0,0,()=>motion((m,t)=>m.makeRotationZ(crank(t)),()=>{
    for(let side of [-1,1]){
     panel(g,0,0,side*.199,.328,.064,.052)
     disc(paint,.122,0,side*.206,.097,.074)
     disc(steel,-.108,0,side*.219,.032,.091)
    }
   },'counterweight'))
   motion((m,t)=>{
    const a=crank(t),p=phi(t)
    const x0=-.365-.108*Math.cos(a),y0=.318-.108*Math.sin(a)
    const dx=.033-.395*Math.cos(p)-x0,dy=.918-.395*Math.sin(p)-y0
    return m.makeRotationZ(-Math.atan2(dx,dy)).scale(V(1,Math.hypot(dx,dy),1)).setPosition(x0+dx/2,y0+dy/2,0)
   },()=>{for(let s of [-1,1])panel(steel,0,0,s*.232,.026,1,.029)},'pitman')
   panel(g,.546,.186,0,.073,.322,.078)
   for(const h of [.125,.297,.352])d.drum(paint,.546,h,0,.066,.028)
   motion((m,t)=>m.makeTranslation(.546,rod(t)-.394,0),()=>panel(steel,0,0,0,.021,.672,.023),'polished-rod')
  },size,size)
  d.continuous=true
 }
 function plantYard(d,c,r,cold){
  const {k,l,v,deck:y,place,dome,add,metal,box,panel,drum,disc,detail,beam,solid,tank,ladder,pi}=d
  const fire=k===37,well=k===35,metallic=cold?'#b7c9ce':'#d6d8cf',pipe=fire?'#d46536':'#ecab34'
  let h=.76
  if(well){
   derrick(d,-.308,-.048,1,0,['#c54634','#0f8575','#285188'][v])
   h=1.354
   if(l>=3)derrick(d,-.412,.512,.662,2.75,c)
   if(l===4){
    for(let a=0;a<2;a++){
     const H=.966+a*.397,x=-.78+.282*a
     tank(x,y,-.674,.093,H,metallic,c)
     ladder(x,y,-.56,H,.061)
     d.warning(x,y+H,-.67,.116)
     solid('tower',x,y+H/2,-.674,.211,H,.215)
     h=Math.max(h,H+.261)
    }
   }
   for(let j=0;j<Math.min(3,l);j++){
    const x=.123+j*.317
    tank(x,y,-.779,.126,.293+.035*l,metallic,c)
    solid('storage',x,y+.141,-.779,.251,.394,.261)
   }
  }else{
   const z=-.47
   for(let j=0;j<Math.min(l+1,4);j++){
    const x=j%2===0?-.633:-.193,w=z+.534*(j>>1),hei=.415+.071*l
    if(fire){
     tank(x,y,w,.181,hei,metallic,c)
     const top=hei+.402+.131*l-.053*j
     h=Math.max(h,top+.18)
     drum('#6b747d',x,y+(hei+top)/2,w,.071,top-hei)
     for(let a=0;a<5;a++)drum(a%2?'#e6e8da':'#bc4232',x,y+top-a*.092,w,.073,.094)
     d.warning(x,y+top,w,.116)
     ladder(x,y,w+.181,hei,.083)
    }else{
     drum(metallic,x,y+.29,w,.16,.389,Math.PI/2)
     for(let a of [-1,1]){
      d.ball(metallic,x,y+.29,w+a*.19,.16,.16,.081)
      disc(c,x,y+.29,w+a*.131,.172,.031)
      box('#46515d',x,y+.102,w+a*.11,.27,.173,.072)
     }
     drum(pipe,x,y+.498,w,.037,.144)
     drum(c,x,y+.565,w,.08,.027)
    }
    solid('storage',x,y+.255,w,.361,.51,.401)
   }
  }
  if(k===38&&l===4){
   // A fourth-stage pressure regulating bank above the rear pair of vessels.
   for(const a of [-1,1]){
    const x=-.417+a*.141
    drum(pipe,x,y+.371,-.754,.019,.72)
    drum(c,x,y+.62,-.754,.053,.107)
    disc(metallic,x,y+.656,-.705,.041,.032)
   }
   panel(pipe,-.417,y+.723,-.754,.359,.041,.048)
   h=Math.max(h,y+.765)
  }
  for(let s of [-1,1]){
   const zz=-.814+s*.029
   panel(pipe,.059,y+.161,zz,1.347,.033,.033)
   panel(pipe,.681,y+.155,zz,.037,.293,.033)
  }
  d.rail(-.337,y,.816,.947,5,c)
  solid('rail',-.337,y+.071,.816,.949,.153,.026)
  d.post(.818,.518,2.6*d.metric.my)
  return h
 }
 titles.forEach((names,i)=>DistrictPlans.register(i+33,names,architecture))
 return {exterior,stationName}
})()
