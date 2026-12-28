// Only the visited floor creates these props and its live instruments.
// Read from the same town as the municipal screen. Displays never transact.
function serviceRoom(K,F,layout){
 const {spec,theme:t,box,soft,part,ball,rod,tube,sign,contact,action,glowBox,animated,obstacle,ticks}=K
 const {xl:x,xr:u,z,a,b,back,relax,rearBreak}=layout
 const k=spec.k,pharmacy=k===36,field=k===35,heat=k===37
 if(!pharmacy&&!field&&!heat&&k!==38)return false
 const teal='#147575',ivory='#e4eae2',carbon='#233139',iron='#607681',orange='#dc713a',blue='#3083a6'
 const accent=pharmacy?teal:field?orange:heat?'#cd4938':'#be882a'
 const meters=()=>{
  const t=cur(),f=t.workshop||{},stats=E.stats(t,s)
  if(pharmacy)return ['Здоровье жителей   '+(f.health??100)+' %','На складе   '+(f.pills||0)+' уп.','Получили лекарства   '+(f.bought||0),'Выпуск   '+(f.lastPills||0)+' уп.']
  if(field)return ['Нефть   '+(f.oil||0)+' барр.','За сутки   +'+(f.lastOil||0)+' барр.','Бензин   '+(f.petrol||0)+' л','Выпуск   '+(f.lastFuel||0)+' л']
  const m=stats.utilities.service[heat?2:3]
  return ['Подключено домов   '+m.homes,'Расход   '+m.delivered+' / '+m.capacity,'Узлов в сети   '+m.live.length,'Источников   '+m.sources.length]
 }
 const title=pharmacy?'Лаборатория':field?'Нефть и бензин':heat?'Теплосеть':'Газовая сеть'
 const mint='#d3efe5'
 const packet=(x,y,z,n)=>{
  const c=[teal,'#d47153',blue,'#859851','#ab8ec2'][n%5]
  if(n%4===0){
   tube('#83462c',x,y+.056,z,.076,.112,'paint')
   tube(ivory,x,y+.123,z,.061,.03)
   tube(c,x,y+.061,z,.077,.053)
  }else{
   const h=.102+.028*(n%3)
   box(n%2?ivory:mint,x,y+h/2,z,.111,h,.065)
   box(c,x,y+.035,z+.033,.11,.036,.004)
   box(carbon,x,y+h-.026,z+.033,.061,.006,.003)
  }
 }
 if(pharmacy){
  // Display shelves, coloured carton bands and amber glass vials.
  const wall=z+.357
  F.cabinet(x,wall,2.73,.802,.397)
  box(teal,x,1.536,wall-.086,2.742,1.55,.093)
  for(let j=0;j<4;j++){
   const y=.84+j*.327
   box(ivory,x,y,wall,2.754,.035,.371)
   for(let i=0;i<(K.lite?11:15);i++){
    const r=(i+.5)/(K.lite?11:15)
    packet(x+(r-.5)*2.592,y+.018,wall+.069,j*4+i)
   }
   glowBox('#ffe3af',x,y-.021,wall+.115,2.681,.012,.018)
  }
  sign(x,2.155,wall+.026,2.4,.214,0,'АПТЕКА   ·   SELENE',teal,ivory,true)
  F.cabinet(x,z+2.166,2.455,.959,.623)
  soft(carbon,x-.387,1.012,z+2.193,.522,.131,.34,'steel')
  const display=F.board(x-.387,1.287,z+2.158,.699,'Выдача',meters,'screen')
  for(let i=0;i<4;i++)packet(x+.367+.144*i,.962,z+2.194,i+2)
  action(x,1.185,z+2.491,'Проверить запас лекарств',r=>{display.next();r.read('Аптека · '+nameOf(r.id),meters())},1.96,'screen')
  F.sofa(u,z+.652,2.316,'#3e8a88');F.plant(u+1.372,z+.562,1.166)
  for(const [w,h] of [[.542,.192],[.192,.531]])glowBox('#89cf96',u,1.732,z+.134,w,h,.071)
  F.cabinet(a,back+.028,2.87,.882,.782)
  F.basin(a-.787,.896,back)
  // Inspection station, tray and articulated magnifier.
  tube(iron,a+.883,1.211,back,.032,.649)
  rod(iron,a+.883,1.53,back,a+.557,1.639,back+.129,.033)
  part('shade',teal,a+.556,1.618,back+.126,.26,.152,.26)
  for(let j=0;j<5;j++)packet(a+.181+.119*j,.883,back+.173,j+11)
  F.board(a,1.979,back-.472,1.193,'Партии',meters,'screen')
  action(a,1.08,back+.293,'Сверить журнал',r=>r.read(title,meters()),1.88,'paper')
  relax()
 }else{
  const c=z+.421
  const deck='#334953',alloy='#9eacaa',signal='#eeb644'
  const local=(x,y,Z,d,h,c)=>tube(c,x,y,Z,d,h,'steel',Math.PI/2)
  const load={oil:0,litres:0,rate:0,live:false}
  let sample=-1
  function readPlant(){
   if(spec.time<sample)return
   sample=spec.time+1.5
   const town=cur(),f=town.workshop||{},a=E.stats(town,s),net=a.utilities?.service[heat?2:3]
   const units=field?town.lots.reduce((n,[k,l],i)=>n+(k===35&&a.gates[i]>=0&&a.electric.served[i]?l:0),0):0
   load.live=spec.powered&&a.gates[spec.address]>=0
   load.oil=Math.min(1,(f.oil||0)/(40+16*units))
   load.litres=Math.min(1,(f.petrol||0)/(140+35*units))
   load.rate=net?.capacity?Math.min(1,net.delivered/net.capacity):0
  }
  readPlant()
  ticks.push(readPlant)
  // Analogue dials follow stored oil, stored fuel or actual network load.
  // The pivot is at the base of the needle, so it always meets the scale.
  function gauge(q,y,Z,d,channel='rate'){
   local(q,y,Z,d,.076,carbon);local(q,y,Z+.042,.892*d,.014,ivory)
   for(let j=0;j<=8;j++){
    const v=(j-4)*.54,h=d*.355
    part('box',j>6?'#a53a33':carbon,q+h*Math.sin(v),y+h*Math.cos(v),Z+.051,d*.039,d*(j%2?.082:.133),.004,0,0,-v)
   }
   const needle=animated('box','#b63725',q,y,Z+.055,d*.043,d*.319,.005)
   local(q,y,Z+.06,d*.119,.015,carbon)
   ticks.push(()=>{
    const f=spec.powered&&load.live?load[channel]:0,a=-2.16+4.32*f
    needle.position.x=q+Math.sin(a)*.159*d;needle.position.y=y+Math.cos(a)*.159*d
    needle.rotation.z=-a
   })
  }
  function wheel(q,y,Z,d,pigment){
   local(q,y,Z-.078,.071,.194,alloy)
   part('hoop',pigment,q,y,Z,d,d,d)
   for(let j=0;j<3;j++){
    const a=Math.PI*2*j/3
    rod(pigment,q,y,Z,q+.44*d*Math.cos(a),y+.44*d*Math.sin(a),Z,.022)
   }
   local(q,y,Z+.012,.068,.044,carbon)
  }
  const plate=field?'#3d5056':heat?'#27424d':'#435861'
  box(deck,x,.067,c+.388,2.69,.134,1.291,'steel')
  for(const dir of [-1,1]){
   box(plate,x+dir*1.287,1.232,z+.245,.072,2.343,.092,'steel')
   for(let j=0;j<3;j++)box(alloy,x+dir*1.288,.493+j*.783,z+.253,.108,.044,.127,'steel')
  }
  for(const y of [.406,1.522,2.316])box(plate,x,y,z+.194,2.636,.071,.09,'steel')
  for(let j=0;j<13;j++)part('box',j%2?signal:carbon,x-1.233+.205*j,.068,c+1.039,.152,.064,.008,0,0,.13)
  if(field){
   for(const [i,q] of [x-.608,x+.608].entries()){
    const y=1.016,pipe=i?teal:orange
    tube(i?iron:'#86949a',q,y,c+.322,.814,2*y-.267,'steel')
    ball(iron,q,2*y-.153,c+.322,.811,.34,.812)
    for(const h of [.303,.53,1.642,2*y-.182])tube(h===.53?pipe:carbon,q,h,c+.322,.854,.071,'steel')
    tube(pipe,q,1.054,c+.951,.086,1.364,'steel')
    for(const h of [.397,1.722]){
     rod(pipe,q,h,c+.521,q,h,c+.952,.109)
     tube(alloy,q,h,c+.947,.141,.061,'steel')
    }
    gauge(q,1.421,c+.991,.275,i?'litres':'oil')
    wheel(q,1.016,c+1.053,.326,pipe)
    box(carbon,q+.226,1.422,c+.718,.092,.462,.036)
    const level=animated('box',i?'#80d6bf':'#ffc068',q+.226,1.426,c+.741,.049,.005,.012)
    ticks.push(()=>{
     level.scale.y=.006+.398*(i?load.litres:load.oil)
     level.position.y=1.221+level.scale.y*.5
    })
    for(let j=0;j<=5;j++)box(ivory,q+.284,1.224+j*.079,c+.736,.033,.009,.015)
    rod(pipe,q,2*y-.026,c+.322,q,2.419,c+.322,.109)
    rod(pipe,q,2.419,c+.322,q,2.419,z+.074,.109)
    sign(q,1.842,c+.769,.55,.151,0,i?'БЕНЗИН':'НЕФТЬ',carbon,ivory)
   }
  }else if(heat){
   // One enamelled heating unit. A ceramic rim and inspection glass
   // frame its changing glow. Return and supply pipes flank the machine.
   const center=x-.115,port=c+.867,base=1.055
   for(const dir of [-1,1]){
    box(plate,center+dir*.483,.309,c+.356,.19,.374,.841,'steel')
    box(alloy,center+dir*.472,.158,c+.356,.323,.05,.918,'steel')
    const q=x+dir*1.08,pipe=dir===1?blue:accent
    tube(pipe,q,1.246,c+.512,.149,2.209,'steel')
    for(const h of [.359,.743,1.768,2.256])tube(alloy,q,h,c+.512,.233,.065,'steel')
    rod(pipe,q,2.328,c+.512,q,2.328,z+.076,.151)
    rod(pipe,q,.653,c+.512,center,.653,c+.512,.149)
    gauge(q,1.499,c+.616,.292)
    wheel(q,1.107,c+.693,.302,dir===1?'#568cb1':'#d94732')
   }
   local(center,base,c+.416,1.543,.814,'#d7e3dc')
   local(center,base,port-.056,1.592,.117,deck)
   local(center,base,port+.01,1.411,.091,'#b7392d')
   local(center,base,port+.071,1.008,.039,carbon)
   local(center,base,port+.094,.775,.029,alloy)
   local(center,base,port+.109,.642,.016,deck)
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    local(center+.463*Math.cos(a),base+.463*Math.sin(a),port+.101,.052,.028,alloy)
   }
   // A single emissive lens. It extinguishes on disconnection, even in daylight.
   const glass=animated('ball','#583a2c',center,base,port+.119,.521,.521,.068)
   ticks.push(()=>{
    const lit=spec.powered&&load.live&&load.rate>0
    const heat=lit?(.36+.43*Math.sqrt(load.rate))*(1+.038*Math.sin(spec.time*8.13)):0
    glass.material.emissive.setRGB(1.24*heat,.393*heat,.052*heat)
   })
   for(let i=-1;i<=1;i++)box(carbon,center+.121*i,base,port+.161,.018,.548,.022,'steel')
   tube(iron,center,2.033,c+.284,.381,.638,'steel')
   for(const y of [1.874,2.278])tube(deck,center,y,c+.284,.447,.076,'steel')
   rod(iron,center,2.297,c+.284,center,2.297,z+.077,.374)
   sign(center,.464,port+.072,.58,.136,0,'ТЕПЛО',deck,ivory)
  }else{
   // Distribution manifold with two reduction loops and separate meters.
   const color='#dfa62e'
   for(const dir of [-1,1]){
    const q=x+dir*1.109
    tube(color,q,1.243,c+.469,.151,2.214,'steel')
    rod(color,q,2.329,c+.469,q,2.329,z+.082,.154)
    for(const y of [.26,.688,1.554,2.106]){
     tube(alloy,q,y,c+.469,.205,.047,'steel')
     rod(iron,q,y,z+.181,q,y,c+.454,.056)
    }
   }
   for(let j=0;j<2;j++){
    const y=.594+j*.889,Z=c+.51,q=x-.277
    rod(color,x-1.106,y,Z,x+1.106,y,Z,.157)
    for(const off of [-.904,-.553,.019,.726,.874]){
     part('tube',deck,x+off,y,Z,.269,.048,.269,0,0,Math.PI/2,'steel')
    }
    soft(iron,q,y,Z,.432,.339,.338,'steel')
    tube(iron,q,y+.177,Z,.151,.234,'steel')
    ball(teal,q,y+.333,Z,.51,.211,.533)
    for(const h of [.293,.36])tube(plate,q,y+h,Z,.547,.032,'steel')
    tube(alloy,q,y+.461,Z,.202,.107,'steel')
    wheel(x-.747,y,Z+.229,.29,'#be4435')
    soft('#557588',x+.337,y,Z,.465,.34,.343,'steel')
    sign(x+.337,y,Z+.182,.376,.146,0,'0'+(j+1)+'   /   ГАЗ',carbon,ivory)
    tube(iron,x+.337,y+.279,Z,.048,.259,'steel')
    gauge(x+.337,y+.433,Z+.016,.281)
   }
  }
  contact(x,c+.452,3.187,1.66)
  obstacle(x,c+.467,2.67,1.33)
  action(x,1.454,c+1.139,'Снять показания',r=>r.read(title,meters()),2.166,'screen')
  F.cabinet(u,z+.612,2.544,.947,.861)
  const status=F.board(u,1.715,z+.198,1.858,title,meters,'screen')
  soft(carbon,u,1.016,z+.731,1.593,.162,.502,'steel',.133)
  for(let i=-4;i<=4;i++){
   const x=u+.158*i
   tube(i%3?teal:orange,x,1.113,z+.811,.079,.038)
   glowBox(i%3?'#8de9c8':'#ffb478',x,1.126,z+.602,.061,.014,.038)
  }
  action(u,1.26,z+.954,'Открыть сводку',r=>{status.next();r.read(title,meters())},2.14,'screen')
  F.chair(u+.639,z+2.019,Math.PI+.179)
  rearBreak()
  F.shelves(b,back-.287,2.716,2.117,1)
  F.cabinet(b+.523,back+1.638,1.557,.781,.699)
  F.book(b+.348,.798,back+1.663,accent,.216)
 }
 return true
}
