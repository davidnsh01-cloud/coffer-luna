const cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,7),sphere=new T.IcosahedronGeometry(1,0),cyl=new T.CylinderGeometry(1,1,1,10),materials={}
const emissiveHex={'#ffefaf':0xffa638,'#ffd089':0xff7b22,'#a8eefc':0x3bc2e6}
let buildingTex=null
if(typeof document!=='undefined'){
let cv=document.createElement('canvas');cv.width=128;cv.height=128;let g=cv.getContext('2d'),im=g.createImageData(128,128)
for(let j=0;j<128;j++)for(let i=0;i<128;i++){
let n=(((i*374761393)^(j*668265263))>>>16)&255,row=j%16===0||((i+8*(j>>4))%32===0)?-10:0
let v=Math.max(218,Math.min(255,238+(n%18)-9+row)),p=(j*128+i)*4
im.data[p]=im.data[p+1]=im.data[p+2]=v;im.data[p+3]=255}
g.putImageData(im,0,0);buildingTex=new T.CanvasTexture(cv);buildingTex.wrapS=buildingTex.wrapT=T.RepeatWrapping;buildingTex.repeat.set(2,2)}
function group(p,x=0,y=0,z=0){let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function shape(p,c,x,y,z,w,h,d,geo=cube){
let mat=materials[c]??=new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.82,metalness:.05,emissive:emissiveHex[c]||0,emissiveIntensity:.12})
let m=new T.Mesh(geo,mat);p.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;return m}
const cityMaterial=typeof navigator!=="undefined"&&navigator.maxTouchPoints>0?new T.MeshLambertMaterial({map:buildingTex,flatShading:true}):new T.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:.85,metalness:.04,map:buildingTex,bumpMap:buildingTex,bumpScale:buildingTex?.016:0})
function batch(root){let sets=new Map();root.updateWorldMatrix(true,true);let inv=root.matrixWorld.clone().invert()
root.traverse(m=>{if(!m.isMesh)return;let key=m.geometry.id+':'+(m.material.emissive?.getHex()?m.material.id:'solid');if(!sets.has(key))sets.set(key,[]);sets.get(key).push(m)})
root.clear();for(let ms of sets.values()){let solid=!ms[0].material.emissive?.getHex(),m=new T.InstancedMesh(ms[0].geometry,solid?cityMaterial:ms[0].material,ms.length),matrix=new T.Matrix4()
ms.forEach((v,i)=>{m.setMatrixAt(i,matrix.multiplyMatrices(inv,v.matrixWorld));if(solid)m.setColorAt(i,v.material.color)});m.castShadow=m.receiveShadow=true;root.add(m)}}
function clear(g){g.traverse(o=>{if(o.isInstancedMesh)o.dispose()});g.clear()}
const grass='#7ac58a',cream='#ffe7bb',roof='#eb664d',blue='#427ba0',glass='#315472',lamp='#ffefaf',lamp2='#ffd089',lampCool='#a8eefc',walk='#d4c8b9',road='#53637a',treegreen='#358166'
function tree(g,x,z,r=1){if(g.safeTree&&!g.safeTree(g,x,z,r))return;let p=group(g,x,0,z);p.scale.setScalar(r);shape(p,'#8c5838',0,.27,0,.095,.54,.095)
if(rand()<.48){shape(p,'#245c4b',0,.52,0,.40,.58,.40,cone);shape(p,treegreen,0,.80,0,.31,.52,.31,cone);shape(p,'#65b368',0,1.06,0,.21,.42,.21,cone)}
else{let topC=['#76a64f','#539957','#8fbf61','#42865c'][Math.floor(rand()*4)],hlC=rand()<.25?'#d89f4e':'#9ad171'
shape(p,topC,0,.64,0,.37,.44,.37,sphere);shape(p,hlC,.11,.74,-.07,.23,.27,.23,sphere)
shape(p,'#38724d',-.19,.56,.08,.215,.234,.21,sphere)
shape(p,topC,.13,.54,.19,.17,.198,.17,sphere)}
if(r>.65){
 shape(p,'#50824d',.112,.061,-.079,.119,.085,.121,sphere)
 shape(p,'#908e78',-.095,.035,.069,.081,.047,.079,sphere)
 shape(p,'#ffcc73',.16,.148,-.096,.028,.029,.03,sphere)
}}

const parkDisc=new T.CylinderGeometry(1,1,1,32)
function building(p,k,l,i,rotors){if(k>=17&&k!==30&&k!==31)return civicModel(p,k,l,i);if(k>=9&&k!==30&&k!==31)return urban(p,k,l,i);let h=.1,b=(...a)=>shape(p,...a)
if(k===2){
let groundC=['#a87c45','#967542','#7d653d','#6d5b39'][l-1]||'#a87c45'
b('#6e5132',0,.018,.44,1.88,.04,.94);b(groundC,0,.032,.44,1.82,.03,.88)
for(let j=-3;j<=3;j++){b('#8e643a',j*.28,.085,.90,.04,.11,.04);b('#8e643a',j*.28,.085,-.02,.04,.11,.04)}
b('#8e643a',0,.105,.90,1.76,.024,.024);b('#8e643a',0,.105,-.02,1.76,.024,.024)
b('#9c8e78',0,.024,-.50,1.84,.048,.74)
let barnW=l>=4?'#f0f5fa':l>=3?'#e3c8a4':roof,barnRoof=l>=4?'#2f5b82':l>=3?'#8f4232':glass,wallW=cream
b('#efe4cb',-.34,.865,-.54,.084,.07,.76)
for(let x of [-.745,.065])b('#f9e9c7',x,.32,-.222,.06,.60,.045)
for(let s of [-1,1])b('#efe6cf',-.34,.23,-.19,.023,.414,.023).rotation.z=s*.46
for(let j=0;j<3;j++)b('#a8b4bc',.46,.25+.27*j,-.56,.236,.025,.236,cyl)
b(barnW,-.34,.32,-.54,.88,.60,.60);b(wallW,-.34,.25,-.23,.36,.46,.04);b('#5a3b27',-.34,.22,-.22,.20,.40,.045)
for(let s of [-1,1])b(barnRoof,-.34+s*.23,.71,-.54,.60,.07,.72).rotation.z=-s*.46
if(l>=3)for(let sx of [-.66,-.02])b(lamp2,sx,.38,-.54,.04,.18,.26)
if(l>=4)b('#255387',-.34,.82,-.54,.44,.04,.46).rotation.z=-.40
let siloC=l>=3?'#dce6f0':wallW,siloTop=l>=4?'#41b8d4':barnW
b(siloC,.46,.46,-.56,.22,.92,.22,cyl);b(siloTop,.46,.96,-.56,.26,.24,.26,cone)
if(l>=2){
b(siloC,.73,.42,-.56,.19,.84,.19,cyl);b(siloTop,.73,.88,-.56,.22,.21,.22,cone)
b(lamp2,-.34,.52,-.21,.10,.06,.06)
b('#f2cf66',.16,.11,-.22,.18,.12,.20);b('#e5c158',.22,.21,-.22,.14,.10,.15)
b('#d94b34',-.74,.14,-.22,.22,.14,.32);b('#2b3844',-.84,.10,-.32,.06,.12,.12,cyl);b('#ffd24a',-.63,.09,-.12,.055,.09,.09,cyl)
b(cream,.76,.46,-.20,.05,.88,.05,cyl);let wf=group(p,.76,.88,-.17);rotors.push(wf)
for(let a=0;a<4;a++){let arm=group(wf);arm.rotation.z=a*tau/4;shape(arm,'#e8eff5',0,.16,0,.04,.28,.02)}}
if(l===2){
for(let x of [-.56,0,.56])b('#397f95',x,.21,.44,.025,.026,.80)
b('#a4bcc4',0,.21,.84,1.6,.04,.04)}
if(l===3)for(let j=-2;j<=2;j++)b(cream,-.42,.42,.44+j*.17,.72,.035,.022)
if(l>=4)for(let x of [-.44,.44])b('#42758d',x,.42,.44,.18,.05,.18,cyl)
if(l<=2){
let crop1=l===2?'#62b850':'#81b541',crop2=l===2?'#f0cf54':'#e4cd5e'
for(let j=0;j<6;j++)b(j%2?crop2:crop1,j*.28-.70,.085,.44,.19,.09+l*.045,.78)}
else if(l===3){
b('#e9f4fa',-.42,.18,.44,.68,.26,.74);b('#7dd6ea',-.42,.35,.44,.72,.12,.78);b(lamp,-.42,.18,.44,.42,.14,.46)
for(let j=0;j<3;j++)b(j%2?'#eccf54':'#62b850',.18+j*.26,.09,.44,.19,.14,.74)
tree(p,.74,.16,.52)}
else{
for(let sx of [-.44,.44]){b(cream,sx,.08,.44,.58,.08,.58,cyl);b(lampCool,sx,.22,.44,.52,.38,.52,sphere);b(lamp,sx,.18,.44,.22,.18,.22,sphere)}
b('#4eb862',0,.08,.44,.20,.08,.76);b('#90e8ff',0,.14,.44,.04,.04,.74)}
h=1.25+.14*l}
else if(k===3){
b('#b8c0c8',0,.04,0,1.65,.08,1.65)
for(let j=0;j<Math.min(l+1,4);j++){let x=j%2?.5:-.5,z=j<2?-.46:.55,y=1.35+(j%2)*.55
b(cream,x,y/2,z,.065,y,.065,cyl);let f=group(p,x,y,z+.09);rotors.push(f)
for(let a=0;a<3;a++){let arm=group(f);arm.rotation.z=a*tau/3;shape(arm,'#fffcf3',0,.34,0,.075,.64,.04)}b(roof,x,y,z+.11,.09,.09,.09,sphere)}
if(l>=4)for(let x of [-.68,0,.68])b(lampCool,x,.18,.75,.082,.18,.082,cyl)
if(l>=3)b('#3b6e94',0,.14,0,.64,.16,.52);h=2.5}
else if(isPark(k)){
// Dimensions are in plot space, shared with parkPoint.
let botanical=k===31,garden=k===30,stone=botanical?'#eedbbb':'#ebd8b5'
b('#42794a',0,.026,0,1.98,.052,1.98)
b('#7bb958',0,.054,0,1.92,.028,1.92)
b(stone,0,.079,0,.86,.024,.86,parkDisc)
b(stone,0,.078,.84,.24,.022,.31)
b('#489761',0,.098,0,.568,.025,.568,parkDisc)
for(let j=0;j<4;j++){
let x=j%2?.76:-.76,z=j<2?-.76:.76
// Compact trees sit entirely within the reserved square.
let crown=j===1&&botanical?'#f0a7c0':['#3f9064','#75ab50','#519656','#458462'][(i+j)%4]
let top=.52+.035*l+.07*((i+j)%3)
b('#8b583b',x,top*.48,z,.047,top,.047,cyl)
b(crown,x,top,z,.213,.27,.213,sphere)
b(j===1&&botanical?'#f7cbdd':'#99c765',x-.045,top+.125,z+.032,.155,.165,.157,sphere)
if(l>=2){b('#486c48',x*.86,.132,z*.94,.26,.15,.147)
b(j%2?'#ffe364':'#ec98aa',x*.86,.235,z*.94,.084,.066,.075,sphere)}
for(let n=0;n<2+l;n++){
let a=(j+.27+n*.085)*pi/2
b(['#fff4b1','#ff8e99','#bc95ff','#ffb55a'][(j+i)%4],Math.sin(a)*.49,.16,Math.cos(a)*.49,.058,.068,.058,sphere)}
let a=j*pi/2+.40,X=Math.sin(a)*.91,Z=Math.cos(a)*.91
b('#33494b',X,.29,Z,.021,.46,.021,cyl);b(lamp,X,.55,Z,.056,.095,.056,sphere)
if(j<2||l>=3){let side=j%2?1:-1
b('#a55f3b',side*.887,.14,j<2?0:-.28,.108,.085,.23)
b('#754b34',side*.946,.23,j<2?0:-.28,.032,.17,.23)}}
if(botanical){
b(cream,0,.17,0,.405,.13,.405,parkDisc)
for(let a=0;a<3;a++){let x=Math.sin(a*2.094)*.17,z=Math.cos(a*2.094)*.17
b('#79cfc8',x,.25,z,.215,.26+.06*l,.215,sphere)
b(cream,x,.49+.06*l,z,.045,.065,.045,cone)}
if(l>=3)b(lamp,0,.82,0,.085,.13,.085,sphere)
}else{
let r=garden?.445:.365
b('#fff0ca',0,.16,0,r,.12,r,parkDisc)
b('#46c8dc',0,.224,0,r-.045,.024,r-.045,parkDisc)
if(garden){for(let j=-2;j<=2;j++)b('#a56e46',0,.255,j*.085,.22,.023,.074)
for(let x of [-.12,.12])b('#734f37',x,.34,0,.025,.032,.48)}
if(garden)for(let x of [-.24,.22])b('#64a55b',x,.245,.12,.08,.015,.065,cyl)
for(let j=0;j<l;j++){
let y=.30+.155*j,R=.19-j*.036
b(cream,0,y,0,R*.36,.17,R*.36,cyl)
b(j===l-1?lamp:'#a0edf6',0,y+.076,0,R,.036,R,parkDisc)}
if(l>=2)for(let j=0;j<6;j++){let a=j*pi/3
b('#afeaf5',.21*Math.sin(a),.33,.21*Math.cos(a),.017,.21,.017,cyl)}}
h=1.3+.12*l}
else{
b(walk,0,.022,0,1.94,.044,1.94)
let pal1=['#ffd486','#ffb599','#a8d5de','#f7e7c8'],pal2=['#e8b878','#e8987c','#7eb8cc','#dce6ed'],pal3=['#d88c68','#5b8aa8','#88ad8f','#b892c4'],pal4=['#f8fafc','#dcebf7','#f4e6c8','#e6f5ee']
let resC=l===1?pal1[i%4]:l===2?pal2[i%4]:l===3?pal3[i%4]:pal4[i%4]
let offC=l===1?'#4d7fa6':l===2?'#3b6994':l===3?'#2d5982':'#6cb0d6'
let clC=l===1?'#f5f7fb':l===2?'#e8f1fa':l===3?'#d9ecf7':'#ffffff'
let schC=l===1?'#f2cb77':l===2?'#e5b162':l===3?'#df9456':'#edd185'
let cafC=l===1?'#f7a97c':l===2?'#e38666':l===3?'#d46e66':'#f5c782'
let color=k===4?offC:k===7?clC:k===8?schC:k===5?cafC:resC
let floors=k===4?(l+3+(i%3)):k===5?(l<=1?1:l<=3?2:3):k===7?(l+1):k===8?(l+1):(l+1)
h=floors*.44
let wM=k===4&&l>=3?1.26:1.38,dM=k===4&&l>=3?1.16:1.24
b(color,0,h/2,0,wM,h,dM)
// Street frontage, recessed glazing and roofline. Leave the entrance clear.
if(k===4){
 const stone=['#eddbbd','#c9deda','#e6b9a3'][i%3],metal='#344859'
 for(let side of [-1,1]){
  for(let x of [-.46,-.15,.15,.46]){
   b(stone,x*wM,h*.5,side*(dM*.5+.03),.042,h,.058)
   b(stone,side*(wM*.5+.03),h*.5,x*dM,.058,h,.042)
  }
  b(metal,side*.395,.224,dM*.5+.036,.35,.325,.038)
  b('#8cc6cc',side*.395,.258,dM*.5+.063,.31,.19,.015)
  b(stone,side*.39,.10,.745,.36,.115,.144)
  for(let n=-1;n<=1;n++)b(n?'#427358':'#86ab60',side*.39+n*.112,.192,.75,.082,.082,.076,sphere)
 }
 b(metal,0,.448,.751,1.39,.054,.284)
 b('#f4cc8d',0,.443,.902,1.34,.035,.024)
 if(l<3){
  b(metal,0,h+.024,0,wM+.1,.067,dM+.1)
  b('#b8b7ad',0,h+.067,0,wM-.04,.023,dM-.04)
  for(let q=-1;q<=1;q++)b('#486680',q*.326,h+.116,.43,.293,.04,.248).rotation.x=.24
 }
}
if(k===5){
 const accent=i%2?'#216c64':'#a24e36'
 b(accent,0,.067,0,wM+.068,.13,dM+.06)
 for(let side of [-1,1]){
  b(accent,side*.47,.266,.644,.371,.313,.04)
  b('#82bac4',side*.47,.265,.671,.298,.235,.023)
  b(cream,side*.47,.265,.686,.019,.236,.016)
  b(cream,side*.47,.146,.69,.354,.039,.106)
 }
 if(l<4){
  b(accent,0,h+.046,0,1.49,.094,1.32)
  b('#f0d9b8',0,h+.099,0,1.35,.02,1.18)
  for(let n=0;n<4;n++)b('#537467',-.44+n*.29,h+.19,-.43,.153,.124,.124,sphere)
 }
}
if(k===4&&l>=3){b(l>=4?lampCool:'#9de0f5',0,h+.32,0,1.02,.64,.94);b('#3a6d94',0,h+.66,0,1.08,.07,1.00);h+=.68}
if(l>=2)b('#728499',0,.07,0,wM+.10,.14,dM+.10)
for(let j=0;j<Math.min(floors,6);j++){
for(let a of [-1,1])for(let v=-1;v<=1;v++){
let wRoll=(j*3+v+i+l)%5,c=wRoll===0?lamp:wRoll===2?lamp2:glass
b(c,v*(wM*.30),j*.44+.24,a*(dM*.505),.24,.21,.03)
b(c,a*(wM*.505),j*.44+.24,v*(dM*.29),.03,.21,.22)}
b(l>=3?'#fff8e6':cream,0,j*.44+.43,0,wM+.07,.05,dM+.07)}
b(glass,0,.21,dM*.51,.28,.40,.04)
if(l>=2)b(l>=3?'#62c6bd':roof,0,.44,dM*.59,.54,.07,.24)
if(k===5){
for(let j=-3;j<=3;j++)b(j%2?cream:roof,j*.19,.44,dM*.56,.19,.06,.34).rotation.x=.32
b('#6e4831',-.52,.11,.78,.16,.14,.16,cyl);b(l>=3?'#4cb5a8':roof,-.52,.28,.78,.28,.07,.28,cone)
if(l>=2)b(lamp2,.52,.20,.78,.06,.24,.06,cyl)
if(l>=4){b('#5bb874',0,h+.04,0,wM*.84,.06,dM*.80);b(lampCool,0,h+.18,0,.64,.22,.56);b(lamp,0,h+.32,0,.18,.08,.18,sphere);h+=.36}}
else if(k===1||k===8){
let rc=k===8?'#586d8c':(l>=3?'#3a526e':(i%2?roof:'#6c5070'))
for(let a of [-1,1])b(rc,a*.38,h+.15,0,.85,.095,1.46).rotation.z=-a*.41
b(cream,.40,h+.32,-.30,.16,.42,.16)
if(k===8&&l>=3){b(cream,0,h+.32,.36,.32,.56,.32);b(lamp,0,h+.34,.53,.14,.14,.03,cyl);b(rc,0,h+.70,.36,.38,.28,.38,cone)}
h+=.52}
else{
b(glass,-.22,h+.14,0,.62,.24,.72);b('#d3e1e8',.42,h+.10,-.30,.28,.20,.34)
if(l>=4&&k===4){b(lamp,0,h+.03,0,wM*.92,.06,dM*.92);b('#dce8f2',0,h+.38,0,.06,.68,.06,cyl);h+=.42}
if(l>=3&&k===7){b('#edf5fa',0,h+.12,0,.78,.06,.78);b(roof,0,h+.16,0,.44,.03,.12);b(roof,0,h+.16,0,.12,.03,.44)}}
if(k===7){b(roof,0,h+.32,.44,.48,.14,.08);b(roof,0,h+.32,.44,.14,.48,.08);h+=.55}
tree(p,-.83,.75,.66);tree(p,.81,-.72,.76);if(l>=3)tree(p,-.78,-.74,.58)}

return h}
const first='Аня Мирон Оля Лео Макс Фая Соня Тарас Ира Дэн Эмма Артём Лив Роман Лия Илья'.split(' '),last='Мэй Вега Даль Орлов Ким Ли Нова Сато Янсен Пак Винтер Волк Рей Смит Лис Амир Скай Вале'.split(' '),jobs=['','', 'Агроном','Инженер','Аналитик','Бариста','Садовник','Врач','Учитель','','Токарь','Продавец','Диспетчер','Профессор','Пожарный','Технолог','Администратор','Оператор','Пекарь','Лесник','Пильщик','Столяр','Шахтёр','Металлург','Механик','Машинист','Пилот','','Капитан','Инженер полётов','Парковый смотритель','Ботаник']
function budget(){
let a=E.stats(cur(),s);box('Городской бюджет','<p>Резерв воды '+a.water+' ед. Баланс поставок еды: ' + a.trade + ' ед. за день. За сутки поступит '+(a.income+a.cost)+' монет, содержание зданий обойдётся в '+a.cost+'. Доход зависит от занятости. Школа добавляет 18% к производительности, нехватка энергии снижает её на 45%.</p><p>Рост требует свободного жилья, вакансий, еды и счастья от 60%. При счастье ниже 38% жители уезжают.</p>')
btn(dlg,'Финансирование служб →',dashboard);btn(dlg,'Налоги · '+['Низкие','Обычные','Высокие'][cur().policy+1]+' ↻',async()=>{if(await act('policy'))budget()})
if(a.income<=0&&cur().cash<=24)btn(dlg,'Запросить резерв +60',async()=>{if(await act('reserve'))dlg.close()})}
function lot(n){if(!current()){district(currentCell);dirty=true}
selected=n;following=-1
highlight(n)
let [k,l]=cur().lots[n]
function desc(j){let [,price,jobs,beds,power,food,cost]=E.types[j];return [({10:'выпуск деталей',11:'доход и текстиль',12:'+4 за трассу',13:'продуктивность +8%',14:'счастье +4, до +8',15:'+100 воды',16:'доход от туризма'})[j],jobs&&jobs+' вакансий',beds&&beds+' мест для жилья',power&&'энергия '+(power>0?'+':'')+power,food&&'еда +'+food,'расход '+cost+'/день',({5:'счастье +3',6:'малый парк · счастье +5',7:'счастье +6, быстрее заселение',8:'счастье +4, рост продуктивности',30:'большой парк · счастье +8, широкий охват',31:'ботанический сад · счастье +8, оранжерея'})[j]].filter(Boolean).join(' · ')}
box(cur().fields?.[n]?'Посевное поле':E.types[k][0],'<p>Участок № '+(n+1)+' · В казне '+cur().cash+' ◈</p>')
if(!own()){dlg.insertAdjacentHTML('beforeend','<p>Строить может только владелец города.</p>');return}
if(!k){
 let t=cur(),area=t.fields?.[n],crops=E.fieldSupply(t)
 if(area||!t.zones[n]&&!t.sites?.[n])btn(dlg,area?'Убрать посевы · '+area+' м²':'Засеять поле · 12 ◈',async()=>{if(await act('field',[n],area?0:1)){dlg.close();rebuild()}},'slim').id='fieldLot'
 if(area){
 dlg.insertAdjacentHTML('beforeend','<p>'+(E.network(t).access[n]?'Есть подъезд':'Проведи дорогу по краю поля')+' · В работе '+crops.used+' из '+crops.area+' м² подключённых полей города. Агроферма обслуживает 400 м² за уровень. Зимой урожай вдвое ниже.</p>')
 return
 }}
let parcel=E.parcel(cur(),n)
dlg.insertAdjacentHTML('beforeend','<div class="cell">Цена земли · '+parcel.price+' ◈'+(parcel.capacity?' · выкуп места '+E.homePrice(parcel)+' ◈　Аренда '+parcel.rent+' ◈ за место в день':'')+'</div>')
let buy=j=>async()=>{if(await act('build',n,j)){dlg.close();highlight(n)
let lot=current()?.lots[n]
if(lot&&!streetCam){
if(handheld)setAsideHidden(true)
fly(globalPoint(currentCell,lot._spot||lot.v),Math.max(zoom,handheld?460:345))
flight.duration=390;flight.direct=true}
setTimeout(()=>{if(selected===n)hideMark()},1800)}}
let h=E.network(cur()),inv=cur().inv?.[n]||{},rec=E.recipe[k]
dlg.insertAdjacentHTML('beforeend','<p>'+(h.access[n]?h.wet[n]?'Подключён к сетям':'Нет труб':'Нет доступа к дороге')+' · Земля '+h.value[n]+'/100</p><p>'+(rec?(E.resources[rec[0]]||'Сырьё')+' → '+E.resources[rec[1]]+'<br>':'')+Object.entries(inv).map(([i,q])=>E.resources[i]+' × '+q).join(' · ')+'</p>')
if(cur().wards?.[n])dlg.insertAdjacentHTML('beforeend','<p>'+wardNames[cur().wards[n]]+' район</p>')
if(cur().zones[n])dlg.insertAdjacentHTML('beforeend','<p>'+E.types[cur().zones[n]][0]+' · '+E.zoneReason(cur(),n,s)+'</p>')
if(k===29){
if(E.spaceportAllowed&&!E.spaceportAllowed(cur(),n)){
dlg.insertAdjacentHTML('beforeend','<p style="color:#ffd27d">⚠ Космоцентр сейчас в жилой зоне. Перенеси его за город.</p>')
btn(dlg,'🚀 Перенести космоцентр на окраину (бесплатно)',async()=>{if(await act('relocate_pad')){dlg.close();rebuild();let np=cur().lots.findIndex(b=>b[0]===29);if(np>=0&&current()?.lots[np])fly(globalPoint(currentCell,current().lots[np].v),290);note('🚀 Космоцентр перенесён на окраину')}},'action')}
btn(dlg,'Лунная программа →',spaceProgram,'action')}
if(k){dlg.insertAdjacentHTML('beforeend','<p>Уровень '+l+' из 4. На каждом уровне добавляется</p><p>'+desc(k)+'</p>')
if(l<4){
let t=cur(),preview=structuredClone(t);preview.lots[n][1]++
let before=E.stats(t,s),after=E.stats(preview,s),gain=after.income-before.income,cost=E.price(t,k,l)
let order=E.cityOrder(t)
dlg.insertAdjacentHTML('beforeend','<div class="cell">Бюджет после улучшения <b>'+before.income+' → '+after.income+' ◈/день</b>'+(gain>0?'Окупаемость около '+Math.ceil(cost/gain)+' дн.':'Учитывает текущие продажи')+'<br>Энергия '+before.power+' → '+after.power+' · рабочие места '+before.jobs+' → '+after.jobs+'<br>Приток '+before.growth+' → '+after.growth+' чел./день · счастье '+before.health+' → '+after.health+'%'+'</div>')
if(rec||k===12)dlg.insertAdjacentHTML('beforeend','<p>Заказ со склада · '+E.resources[order.item]+' × '+order.units+' по '+order.price+' ◈ · ещё '+order.left+' дн.</p>')}
if(l<4)btn(dlg,'Улучшить до '+(l+1)+' уровня · '+E.price(cur(),k,l)+' ◈',buy(k),'action')
if(k===6){
btn(dlg,'🌳 Расширить в Большой парк · '+Math.max(40,E.price(cur(),30,0)-35)+' ◈',async()=>{if(await act('convert_park',n,30)){dlg.close();highlight(n);setTimeout(()=>{if(selected===n)hideMark()},1800)}})
btn(dlg,'🌺 Перестроить в Ботанический сад · '+Math.max(60,E.price(cur(),31,0)-35)+' ◈',async()=>{if(await act('convert_park',n,31)){dlg.close();highlight(n);setTimeout(()=>{if(selected===n)hideMark()},1800)}})}
btn(dlg,'Снести · вернуть '+Math.floor(E.types[k][1]*l*.35)+' ◈',()=>{box('Снести здание?','<p>Участок № '+(n+1)+' · '+E.types[k][0]+'. Уровни будут потеряны.</p>');btn(dlg,'Подтвердить снос',async()=>{if(await act('remove',n)){dlg.close();hideMark()}})})
if(people.some(p=>p.job===n||p.home===n))btn(dlg,'Кто здесь живёт или работает?',()=>residents(n))}
else {
let t=cur(),peak=Math.max(t.peak||0,E.population(t))
let groups=[['Жизнь',[1,9,4,5,6,30,31,7,8,13,14,16,27]],['Сети',[3,15,17]],['Еда',[2,18,11]],['Заводы',[10,19,20,21,22,23,24]],['Транспорт',[12,25,26,28,29]]]
dlg.insertAdjacentHTML('beforeend','<section id="catalog"><small>НАСЕЛЕНИЕ · '+E.population(t).toLocaleString('ru')+' ЖИТ.</small><input type="search" aria-label="Поиск постройки" placeholder="Найти постройку"><div class="cats"></div><div class="list"></div></section>')
let base=$('#catalog'),input=base.querySelector('input'),tabs=base.querySelector('.cats'),list=base.querySelector('.list'),tab=-1
function draw(){
let term=input.value.trim().toLowerCase()
list.replaceChildren()
Array.from(tabs.children).forEach((el,j)=>el.classList.toggle('on',tab===j-1))
let keys=(tab<0?groups.flatMap(g=>g[1]):groups[tab][1]).filter(j=>E.types[j][0].toLowerCase().includes(term)).sort((a,b)=>Number(E.locked(t,a))-Number(E.locked(t,b)))
for(let j of keys){
let cost=E.price(t,j,0),need=E.locks[j]||0,locked=E.locked(t,j)
let reason=locked?'Откроется при '+need.toLocaleString('ru')+' жителях · ещё '+(need-peak).toLocaleString('ru'):j===29&&!E.spaceportAllowed(t,n)?'Нужна окраина вдали от жилья':cost>t.cash?'Не хватает '+(cost-t.cash)+' ◈':''
let item=btn(list,'<div><strong>'+E.types[j][0]+'</strong><small>'+desc(j)+'</small>'+(reason?'<em>'+reason+'</em>':'')+'</div><b>'+cost+' ◈</b>',buy(j))
item.disabled=!!reason}
if(!keys.length)list.textContent='Нет совпадений. Попробуй другое название.'}
;['Все',...groups.map(g=>g[0])].forEach((label,j)=>btn(tabs,label,()=>{tab=j-1;input.value='';draw()}))
input.oninput=()=>{tab=-1;draw()};draw()
btn(dlg,'Дороги и зонирование ↗',planMenu)}}

function residents(n){box('Жители','<p>Выбери человека, чтобы камера следовала за ним. Нажми на имя внизу экрана, чтобы открыть личный бюджет.</p>')
if(typeof n!=='number')btn(dlg,'Рынок труда →',workplaces);people.forEach((p,i)=>{if(typeof n==='number'&&n!==p.home&&n!==p.job)return
btn(dlg,p.name+'<span class=muted>'+p.status+' · '+p.role+' · дом '+(p.home+1)+(p.job===undefined?'':' → № '+(p.job+1))+'</span>',()=>follow(i))})}
function profile(i){
let p=people[i],v=E.resident(cur(),i),a=E.stats(cur(),s),citizen=E.peopleOf(cur())[i]
if(!E.canWork(citizen))p={...p,job:undefined,role:E.workStatus(citizen)}
let distance=p.job===undefined?0:Math.round(current().lots[p.home].v.distanceTo(current().lots[p.job].v)/3)
box(p.name,'<p>'+p.role+' · дом № '+(p.home+1)+(p.job===undefined?'':citizen.remote?' · остановка № '+(p.job+1):' · работа № '+(p.job+1))+'</p><div class=grid><div class=cell>Личный счёт<b>'+v.balance+' ◈</b></div><div class=cell>Остаток за день<b>'+v.net+' ◈</b></div></div><p>'+(citizen.age>=68?'Пенсия ':citizen.age<16?'Трудовой доход ':'Зарплата ')+v.wage+' · налоги '+v.tax+' · расходы '+v.expense+'. Личные деньги хранятся отдельно от казны.</p><p>'+(E.workStatus(citizen)?E.workStatus(citizen)+' · возраст '+citizen.age:citizen.remote?'Езжу на работу в соседний город.':p.job===undefined?'Ищу работу. Откройте новые вакансии.':a.power<0?'Опять отключили свет. Нам нужна энергия.':a.fed<0?'В магазинах мало еды. Нужна ферма.':distance>4?'До работы далеко, целых '+distance+' кварталов.':'Вечером встречаемся у места отдыха № '+(p.park+1)+'.')+'</p>')

if(own()&&citizen&&(!cur().request||cur().request.key===E.socialKey(citizen))&&E.streetRequest(cur(),i))btn(dlg,'Поговорить · просьба жителя',()=>meetResident(i),'action')
let {kind,xp,rank}=v.profession
if(kind)dlg.insertAdjacentHTML('beforeend','<div class=cell>'+E.types[kind][0]+' · '+['Ученик','Специалист','Мастер'][rank]+'<b>'+(rank===2?'Надбавка +2 ◈ в день':xp+' / '+(rank?24:8)+' опыта · далее +1 ◈ в день')+'</b><small>'+(rank===2?'Учит новичков на предприятии. На производстве даёт +1 к выпуску при наличии сырья.':'Опыт сохраняется при смене места работы по специальности.')+'</small></div>')
if(E.canWork(citizen)&&citizen.intern)dlg.insertAdjacentHTML('beforeend','<p>Стажировка · '+E.types[citizen.intern.kind][0]+' · осталось смен '+citizen.intern.left+'<br>+1 опыт за смену по специальности при работающей школе.</p>')
else if(own()&&kind&&xp<=20&&citizen&&a.levels[8])btn(dlg,'Стажировка · +1 опыт на 4 смены · 20 ◈',async()=>{if(await act('intern',citizen.origin,citizen.identity))profile(i)},'slim')
if(E.canWork(citizen)&&citizen.remote)dlg.insertAdjacentHTML('beforeend','<p>'+nameOf(citizen.remote.id)+' · '+E.types[citizen.remote.kind][0]+' · '+(citizen.remote.train?'электричка за 1':'автобус за 2')+' ◈</p>')
if(E.canWork(citizen)&&citizen.bus!=null)dlg.insertAdjacentHTML('beforeend','<p>На работу · автобус № '+(citizen.bus+1)+(citizen.transfer==null?'':' → № '+(citizen.transfer+1))+'</p>')
if(citizen?.tier!=null){
let size=cur().families.filter(x=>x.house===citizen.house).length
dlg.insertAdjacentHTML('beforeend','<p>'+E.strata[citizen.tier]+' · семья из '+size+' чел.<br>'+(citizen.deed?'Своё жильё · содержание 1 ◈':'Аренда '+(citizen.rent-citizen.aid)+' ◈')+(citizen.aid?' с компенсацией':'')+' · премия '+v.bonus+' ◈'+(citizen.strained?'<br>На жильё уходит больше 40% дохода семьи.':'')+'</p>')
if(own())btn(dlg,'Семейный дневник ↗',()=>familyJournal(citizen.house),'slim')}
if(p.job!=null&&p.paths[0].minutes){
let path=p.paths[0]
let minStr=Math.max(1,Math.round(path.minutes))
dlg.insertAdjacentHTML('beforeend','<div class=cell>Дом → работа<b>'+minStr+' мин · '+(path.walk?'пешком':'на машине')+'</b><small>'+(path.walk?'Можно пройти по тропам':'С учётом трафика и 3 мин на парковку')+'</small></div>')
if(path.length>1)btn(dlg,'Показать путь до работы',()=>{
dlg.close();following=-1;hideMark();let arr=[]
for(let j=1;j<path.length;j++)seg(arr,surface(path[j-1],.27),surface(path[j],.27))
mark=lines(current().root,arr,0xffed67);note('Дом № '+(p.home+1)+' → работа № '+(p.job+1)+' · '+minStr+' мин')})}
if(p.agenda)dlg.insertAdjacentHTML('beforeend','<p>'+p.status+' · Сегодня</p><div class="cell">Дом № '+(p.home+1)+' → '+p.activity+' № '+(p.agenda[1]+1)+' → '+p.visit+' № '+(p.park+1)+' → Дом</div>')
let person=E.peopleOf(cur())[i]
if(own())btn(dlg,'Личная история · '+E.socialTraits[E.trait(person)]+' ↗',()=>lifeStory(person),'slim')
dlg.insertAdjacentHTML('beforeend','<p>Возраст '+person.age+' · семья № '+(1+Number(person.house.split('/').at(-1)))+' · '+['Базовое','Среднее','Высшее','Научное'][person.edu]+' образование · родом из '+nameOf(person.origin)+' · '+(person.meal?(person.lastMeal===0?'Обед за счёт города':'Продукты · '+(person.lastMeal||1)+' ◈'):'Покупки ещё не было')+'</p>')
let relatives=E.peopleOf(cur()).map((v,j)=>v.house===person.house&&i!==j?j:-1).filter(j=>j>=0&&people[j])
for(let j of relatives)btn(dlg,'Семья · '+people[j].name,()=>profile(j))
btn(dlg,'Следовать за жителем →',()=>follow(i),'action')
btn(dlg,'🚗 Прогулка · вид с улицы (3D)',()=>{follow(i,true);note('Вид с улицы · нажми V или Esc для выхода')},'action')
btn(dlg,'Открыть дом',()=>lot(p.home))
if(p.job!==undefined)btn(dlg,citizen.remote?'Открыть остановку':'Открыть работу',()=>lot(p.job))}
function follow(i,street=false){following=i;streetCam=!!street;selected=-1;hideMark();goal=street?1950:1600;dirty=true;dlg.close()}
function quests(){let t=cur(),p=me();if(!own())return note('Задания доступны в своём городе')
let ready=E.ready(t,p,s,uid)
box('Задания','<p>'+(p.region===null?'Мэр · развивай кварталы и связывай города.':'Губернатор · развивай сеть городов своей страны.')+' За каждое задание +45 ◈.</p>')
E.tasks.forEach((q,i)=>{if(i===7)q=p.region===null?'Семь уровней парков и счастье от 90%':'Засели три города суммарно до 400 жителей';if(i===8)q=p.region===null?'Обеспечь работой, энергией и едой 175 жителей':'Окажи помощь соседям дважды';if(i===3&&s.pool>=150)q='Открой общую железную дорогу';let done=t.done.includes(i);btn(dlg,(done?'✓ ':'')+(i===4?(p.region===null?'Возьми второй город под управление':'Открой второй город в своей стране'):q)+(ready[i]&&!done?'<b>+45</b>':''),async()=>{if(await act('task',i))quests()}).disabled=done||!ready[i]})}
function union(){box('Союз городов','<p>Общая железная дорога · '+s.pool+' / 150 ◈. После открытия каждый город получает +5 монет в день и +6 счастья.</p>')
if(own()&&me().region!==null){
let country=Object.values(s.towns).filter(c=>rOf(c.id)===region),supply=country.reduce((n,c)=>n+E.rawPower(c),0)
dlg.insertAdjacentHTML('beforeend','<p>Энергосеть · '+nation(region)+' · '+country.length+' городов · баланс '+supply+'. '+(me().grid?'Сеть включена.':'Проект губернатора.')+' При общем балансе от нуля сеть покрывает дефицит каждого города страны, включая города других мэров.</p>')
if(!me().grid)btn(dlg,'Соединить города · 80 ◈',async()=>{if(await act('grid'))union()})}
routesMenu();if(s.pool<150&&own())btn(dlg,'Внести 30 ◈',async()=>{if(await act('rail'))union()})
dlg.insertAdjacentHTML('beforeend','<p>Помощь городам · 20 ◈ из казны. '+(online?'Открой эту же ссылку на втором устройстве, чтобы играть вместе.':'В одиночном мире можно помогать своим городам.')+'</p>')
for(let i of Object.keys(s.towns).map(Number))if(i!==id&&own())btn(dlg,title(i)+'<b>+20</b>',async()=>{if(await act('aid',i))union()})
if(s.log.length)dlg.insertAdjacentHTML('beforeend','<p>Последние поставки между городами</p>')
for(let [from,to] of s.log)if(byId.has(from)&&byId.has(to))dlg.insertAdjacentHTML('beforeend','<p>'+nameOf(from)+' → '+nameOf(to)+'</p>')}
