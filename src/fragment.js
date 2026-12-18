const cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,7),sphere=new T.IcosahedronGeometry(1,0),cyl=new T.CylinderGeometry(1,1,1,10),materials={}
function group(p,x=0,y=0,z=0){let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function shape(p,c,x,y,z,w,h,d,geo=cube){
let mat=materials[c]??=new T.MeshStandardMaterial({color:c,flatShading:true,emissive:c==='#ffefaf'?0xffaf45:0,emissiveIntensity:.12})
let m=new T.Mesh(geo,mat);p.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;return m}
const cityMaterial=new T.MeshStandardMaterial({color:0xffffff,flatShading:true})
function batch(root){let sets=new Map();root.updateWorldMatrix(true,true);let inv=root.matrixWorld.clone().invert()
root.traverse(m=>{if(!m.isMesh)return;let key=m.geometry.id+':'+(m.material.emissive?.getHex()?m.material.id:'solid');if(!sets.has(key))sets.set(key,[]);sets.get(key).push(m)})
root.clear();for(let ms of sets.values()){let solid=!ms[0].material.emissive?.getHex(),m=new T.InstancedMesh(ms[0].geometry,solid?cityMaterial:ms[0].material,ms.length),matrix=new T.Matrix4()
ms.forEach((v,i)=>{m.setMatrixAt(i,matrix.multiplyMatrices(inv,v.matrixWorld));if(solid)m.setColorAt(i,v.material.color)});m.castShadow=m.receiveShadow=true;root.add(m)}}
function clear(g){g.traverse(o=>{if(o.isInstancedMesh)o.dispose()});g.clear()}
const grass='#7ac58a',cream='#ffe7bb',roof='#eb664d',blue='#427ba0',glass='#315472',lamp='#ffefaf',walk='#d4c8b9',road='#53637a',treegreen='#358166'
function tree(g,x,z,r=1){if(g.safeTree&&!g.safeTree(g,x,z,r))return;let p=group(g,x,0,z);p.scale.setScalar(r);shape(p,'#8c5838',0,.27,0,.095,.54,.095)
if(rand()<.48){shape(p,'#245c4b',0,.52,0,.40,.58,.40,cone);shape(p,treegreen,0,.80,0,.31,.52,.31,cone);shape(p,'#65b368',0,1.06,0,.21,.42,.21,cone)}
else{let topC=['#76a64f','#539957','#8fbf61','#42865c'][Math.floor(rand()*4)],hlC=rand()<.25?'#d89f4e':'#9ad171'
shape(p,topC,0,.64,0,.37,.44,.37,sphere);shape(p,hlC,.11,.74,-.07,.23,.27,.23,sphere)}}

function building(p,k,l,i,rotors){if(k>=17)return civicModel(p,k,l,i);if(k>=9)return urban(p,k,l,i);let h=.1,b=(...a)=>shape(p,...a)
if(k===2){
let groundC=['#a87c45','#967542','#886c3f','#78643a'][l-1]||'#b3844c'
b('#6e5132',0,.018,.34,1.88,.055,1.15);b(groundC,0,.032,.34,1.82,.04,1.08)
for(let j=-3;j<=3;j++){b('#8e643a',j*.28,.085,.90,.04,.11,.04);b('#8e643a',j*.28,.085,-.22,.04,.11,.04)}
b('#8e643a',0,.105,.90,1.76,.025,.025);b('#8e643a',0,.105,-.22,1.76,.025,.025)
let crop1=l>=3?'#62b850':'#81b541',crop2=l>=4?'#53cf8a':l>=2?'#f0cf54':'#e4cd5e'
for(let j=0;j<6;j++)b(j%2?crop2:crop1,j*.29-.725,.095,.34,.18,.12+l*.05,1.02)
let barnW=l>=3?'#c8523d':roof,barnRoof=l>=4?'#3d6a80':glass,wallW=l>=3?'#fff2db':cream
b(barnW,-.34,.32,-.50,.92,.64,.66);b(wallW,-.34,.25,-.16,.38,.50,.04);b('#5a3b27',-.34,.22,-.15,.22,.44,.045)
for(let s of [-1,1])b(barnRoof,-.34+s*.24,.74,-.50,.62,.075,.82).rotation.z=-s*.46
b(wallW,.52,.48,-.48,.24,.96,.24,cyl);b(barnW,.52,1.00,-.48,.28,.26,.28,cone)
if(l>=2){
b(wallW,.78,.44,-.48,.20,.88,.20,cyl);b(barnW,.78,.93,-.48,.23,.22,.23,cone)
b('#f2cf66',-.82,.14,.16,.20,.14,.22);b('#e5c158',-.76,.26,.16,.16,.12,.16)
b(roof,.18,.15,.68,.24,.15,.36);b('#2b3844',.06,.11,.56,.07,.13,.13,cyl);b('#ffd24a',.29,.09,.80,.06,.10,.10,cyl)
b(cream,.76,.48,.05,.05,.94,.05,cyl);let wf=group(p,.76,.92,.08);rotors.push(wf);for(let a=0;a<4;a++){let arm=group(wf);arm.rotation.z=a*tau/4;shape(arm,'#e8eff5',0,.17,0,.04,.30,.02)}}
if(l>=3){
b('#e9f4fa',-.38,.20,.34,.58,.32,.86);b('#74cfe3',-.38,.40,.34,.62,.14,.90);b(cream,-.38,.48,.34,.64,.04,.06)
tree(p,-.84,-.74,.65)}
if(l>=4){
b('#57c7d9',.36,.24,.38,.52,.42,.52,sphere);b(cream,.36,.08,.38,.56,.08,.56,cyl)
b('#275482',-.34,.82,-.50,.48,.05,.52).rotation.z=-.38
b('#90e8ff',.04,.22,.34,1.34,.04,.04)}
h=1.28+.12*l}
else if(k===3){
b('#b8c0c8',0,.04,0,1.65,.08,1.65)
for(let j=0;j<Math.min(l+1,4);j++){let x=j%2?.5:-.5,z=j<2?-.46:.55,y=1.35+(j%2)*.55
b(cream,x,y/2,z,.065,y,.065,cyl);let f=group(p,x,y,z+.09);rotors.push(f)
for(let a=0;a<3;a++){let arm=group(f);arm.rotation.z=a*tau/3;shape(arm,'#fffcf3',0,.34,0,.075,.64,.04)}b(roof,x,y,z+.11,.09,.09,.09,sphere)}
if(l>=3)b('#3b6e94',0,.14,0,.64,.16,.52);h=2.5}
else if(k===6){
b('#66a86e',0,.018,0,1.94,.036,1.94);b(walk,0,.028,0,1.82,.028,1.82);b('#72b877',0,.042,0,1.62,.026,1.62)
b(walk,0,.05,0,.30,.032,1.86);b(walk,0,.05,0,1.86,.032,.30);b(walk,0,.054,0,.66,.036,.66,cyl)
b(cream,0,.11,0,.44,.12,.44,cyl);b('#4cd3ed',0,.18,0,.37,.055,.37,cyl);b('#a8f4fa',0,.33,0,.08,.36,.08,cyl)
if(l>=2)b('#d9f8ff',0,.50,0,.16,.06,.16,cyl)
for(let sx of [-.68,.68]){b('#8c5636',sx,.10,-.22,.22,.06,.09);b('#8c5636',sx,.10,.22,.22,.06,.09);b('#394652',sx,.18,.82,.05,.32,.05,cyl);b(lamp,sx,.36,.82,.09,.09,.09,sphere)}
let flC=['#f47ca6','#ffd95e','#c494f5','#ff7b63']
for(let m=0;m<4+l*2;m++){let a=m*tau/(4+l*2)+.4,rd=.56+(m%2)*.18;b('#418753',Math.cos(a)*rd,.08,Math.sin(a)*rd,.16,.06,.16);b(flC[m%4],Math.cos(a)*rd,.12,Math.sin(a)*rd,.07,.06,.07,sphere)}
for(let [vx,vz] of [[-1,-1],[1,-1],[-1,1],[1,1]])tree(p,vx*.66,vz*.66,.78+l*.14)
if(l>=2){b('#9c6844',-.56,.20,.56,.06,.34,.06,cyl);b('#9c6844',-.24,.20,.56,.06,.34,.06,cyl);b('#9c6844',-.56,.20,.26,.06,.34,.06,cyl);b('#9c6844',-.24,.20,.26,.06,.34,.06,cyl);b('#df7756',-.40,.40,.41,.44,.14,.42,cone)}
if(l>=3){b('#4ec4de',.52,.07,-.52,.52,.04,.46);b(cream,.52,.085,-.52,.56,.03,.50);b('#a67851',.52,.11,-.52,.18,.04,.50)}
if(l>=4){b('#eef6fc',.48,.22,.48,.48,.26,.48);b('#8fe4f7',.48,.40,.48,.46,.32,.46,sphere);b(lamp,0,.58,0,.11,.11,.11,sphere)}
h=1.45+.15*l}
else{
b(walk,0,.022,0,1.94,.044,1.94)
let pal1=['#ffd486','#ffb599','#a8d5de','#f7e7c8'],pal2=['#e8b878','#e8987c','#7eb8cc','#dce6ed'],pal3=['#d88c68','#5b8aa8','#88ad8f','#b892c4'],pal4=['#f8fafc','#dcebf7','#f4e6c8','#e6f5ee']
let resC=l===1?pal1[i%4]:l===2?pal2[i%4]:l===3?pal3[i%4]:pal4[i%4]
let offC=l===1?'#4d7fa6':l===2?'#3b6994':l===3?'#2d5982':'#6cb0d6'
let clC=l===1?'#f5f7fb':l===2?'#e8f1fa':l===3?'#d9ecf7':'#ffffff'
let schC=l===1?'#f2cb77':l===2?'#e5b162':l===3?'#df9456':'#edd185'
let cafC=l===1?'#f7a97c':l===2?'#e38666':l===3?'#d46e66':'#f5c782'
let color=k===4?offC:k===7?clC:k===8?schC:k===5?cafC:resC
let floors=k===4?(l+3+(i%3)):k===5?(l<=1?1:l===2?2:l===3?2:3):k===7?(l+1):k===8?(l+1):(l+1)
h=floors*.44
let wM=k===4&&l>=3?1.26:1.38,dM=k===4&&l>=3?1.16:1.24
b(color,0,h/2,0,wM,h,dM)
if(k===4&&l>=3){b('#9de0f5',0,h+.32,0,1.02,.64,.94);b('#3a6d94',0,h+.66,0,1.08,.07,1.00);h+=.68}
if(l>=2)b('#728499',0,.07,0,wM+.10,.14,dM+.10)
for(let j=0;j<Math.min(floors,6);j++){
for(let a of [-1,1])for(let v=-1;v<=1;v++){
let c=rand()<.38?lamp:glass
b(c,v*(wM*.30),j*.44+.24,a*(dM*.505),.24,.21,.03)
b(c,a*(wM*.505),j*.44+.24,v*(dM*.29),.03,.21,.22)}
b(l>=3?'#fff8e6':cream,0,j*.44+.43,0,wM+.07,.05,dM+.07)}
b(glass,0,.21,dM*.51,.28,.40,.04)
if(l>=2)b(l>=3?'#62c6bd':roof,0,.44,dM*.59,.54,.07,.24)
if(k===5){
for(let j=-3;j<=3;j++)b(j%2?cream:roof,j*.19,.44,dM*.56,.19,.06,.34).rotation.x=.32
b('#6e4831',-.52,.11,.78,.16,.14,.16,cyl);b(l>=3?'#4cb5a8':roof,-.52,.28,.78,.28,.07,.28,cone)
if(l>=3){b(lamp,.52,.18,.78,.06,.24,.06,cyl);b('#78cce0',0,h+.22,0,.85,.34,.75,sphere);h+=.36}}
else if(k===1||k===8){
let rc=k===8?'#586d8c':(l>=3?'#3a526e':(i%2?roof:'#6c5070'))
for(let a of [-1,1])b(rc,a*.38,h+.15,0,.85,.095,1.46).rotation.z=-a*.41
b(cream,.40,h+.32,-.30,.16,.42,.16)
if(k===8&&l>=3){b(cream,0,h+.32,.36,.32,.56,.32);b(lamp,0,h+.34,.53,.14,.14,.03,cyl);b(rc,0,h+.70,.36,.38,.28,.38,cone)}
h+=.52}
else{
b(glass,-.22,h+.14,0,.62,.24,.72);b('#d3e1e8',.42,h+.10,-.30,.28,.20,.34)
if(l>=4&&k===4){b(lamp,0,h+.03,0,wM*.92,.06,dM*.92);b('#dce8f2',0,h+.38,0,.06,.68,.06,cyl)}
if(l>=3&&k===7){b('#edf5fa',0,h+.12,0,.78,.06,.78);b(roof,0,h+.16,0,.44,.03,.12);b(roof,0,h+.16,0,.12,.03,.44)}}
if(k===7){b(roof,0,h+.32,.44,.48,.14,.08);b(roof,0,h+.32,.44,.14,.48,.08);h+=.55}
tree(p,-.83,.75,.66);tree(p,.81,-.72,.76);if(l>=3)tree(p,-.78,-.74,.58)}

return h}
const first='Аня Мирон Оля Лео Макс Фая Соня Тарас Ира Дэн Эмма Артём Лив Роман Лия Илья'.split(' '),last='Мэй Вега Даль Орлов Ким Ли Нова Сато Янсен Пак Винтер Волк Рей Смит Лис Амир Скай Вале'.split(' '),jobs=['','', 'Агроном','Инженер','Аналитик','Бариста','Садовник','Врач','Учитель','','Токарь','Продавец','Диспетчер','Профессор','Пожарный','Технолог','Администратор','Оператор','Пекарь','Лесник','Пильщик','Столяр','Шахтёр','Металлург','Механик','Машинист','Пилот','','Капитан','Инженер полётов']
function budget(){
if(typeof openCoffer==='function'){openCoffer('budget');return}
let a=E.stats(cur(),s);box('Городской бюджет','<p>Резерв воды '+a.water+' ед. Баланс поставок еды: ' + a.trade + ' ед. за день. За сутки поступит '+(a.income+a.cost)+' монет, содержание зданий обойдётся в '+a.cost+'. Доход зависит от занятости. Школа добавляет 18% к производительности, нехватка энергии снижает её на 45%.</p><p>Рост требует свободного жилья, вакансий, еды и счастья от 60%. При счастье ниже 38% жители уезжают.</p>')
btn(dlg,'Финансирование служб →',dashboard);btn(dlg,'Налоги · '+['Низкие','Обычные','Высокие'][cur().policy+1]+' ↻',async()=>{if(await act('policy'))budget()})
if(a.income<=0&&cur().cash<=24)btn(dlg,'Запросить резерв +60',async()=>{if(await act('reserve'))dlg.close()})}
function lot(n){if(!current()){district(currentCell);dirty=true}
selected=n;following=-1
highlight(n)
let [k,l]=cur().lots[n]
function desc(j){let [,price,jobs,beds,power,food,cost]=E.types[j];return [({10:'выпуск деталей',11:'доход и текстиль',12:'+4 за трассу',13:'продуктивность +8%',14:'счастье +4, до +8',15:'+100 воды',16:'доход от туризма'})[j],jobs&&jobs+' вакансий',beds&&beds+' мест для жилья',power&&'энергия '+(power>0?'+':'')+power,food&&'еда +'+food,'расход '+cost+'/день',({5:'счастье +3',6:'счастье +5',7:'счастье +6, быстрее заселение',8:'счастье +4, рост продуктивности'})[j]].filter(Boolean).join(' · ')}
box(E.types[k][0],'<p>Участок № '+(n+1)+' · В казне '+cur().cash+' ◈</p>')
if(!own()){dlg.insertAdjacentHTML('beforeend','<p>Строить может только владелец города.</p>');return}
let buy=j=>async()=>{if(await act('build',n,j)){dlg.close();highlight(n)}}
let h=E.network(cur()),inv=cur().inv?.[n]||{},rec=E.recipe[k]
dlg.insertAdjacentHTML('beforeend','<p>'+(h.access[n]?h.wet[n]?'Подключён к сетям':'Нет труб':'Нет доступа к дороге')+' · Земля '+h.value[n]+'/100</p><p>'+(rec?(E.resources[rec[0]]||'Сырьё')+' → '+E.resources[rec[1]]+'<br>':'')+Object.entries(inv).map(([i,q])=>E.resources[i]+' × '+q).join(' · ')+'</p>')
if(cur().wards?.[n])dlg.insertAdjacentHTML('beforeend','<p>'+wardNames[cur().wards[n]]+' район</p>')
if(cur().zones[n])dlg.insertAdjacentHTML('beforeend','<p>'+E.types[cur().zones[n]][0]+' · '+E.zoneReason(cur(),n,s)+'</p>')
if(k===29)btn(dlg,'Лунная программа →',spaceProgram,'action');if(k){dlg.insertAdjacentHTML('beforeend','<p>Уровень '+l+' из 4. На каждом уровне добавляется</p><p>'+desc(k)+'</p>')
if(l<4){
let t=cur(),preview=structuredClone(t);preview.lots[n][1]++
let before=E.stats(t,s),after=E.stats(preview,s),gain=after.income-before.income,cost=E.price(t,k,l)
let order=E.cityOrder(t)
dlg.insertAdjacentHTML('beforeend','<div class="cell">Бюджет после улучшения <b>'+before.income+' → '+after.income+' ◈/день</b>'+(gain>0?'Окупаемость около '+Math.ceil(cost/gain)+' дн.':'Учитывает текущие продажи')+'<br>Энергия '+before.power+' → '+after.power+' · вакансии '+before.jobs+' → '+after.jobs+'</div>')
if(rec||k===12)dlg.insertAdjacentHTML('beforeend','<p>Заказ со склада · '+E.resources[order.item]+' × '+order.units+' по '+order.price+' ◈ · ещё '+order.left+' дн.</p>')}
if(l<4)btn(dlg,'Улучшить до '+(l+1)+' уровня · '+E.price(cur(),k,l)+' ◈',buy(k),'action')
btn(dlg,'Снести · вернуть '+Math.floor(E.types[k][1]*l*.35)+' ◈',()=>{box('Снести здание?','<p>Участок № '+(n+1)+' · '+E.types[k][0]+'. Уровни будут потеряны.</p>');btn(dlg,'Подтвердить снос',async()=>{if(await act('remove',n)){dlg.close();hideMark()}})})
if(people.some(p=>p.job===n||p.home===n))btn(dlg,'Кто здесь живёт или работает?',()=>residents(n))}
else {btn(dlg,'Дороги и зонирование ↗',planMenu,'action');E.types.forEach(([name,price],j)=>{if(j&&E.locked(cur(),j))btn(dlg,name+' · от '+E.locks[j],()=>{}).disabled=true;else if(j===29&&E.spaceportAllowed&&!E.spaceportAllowed(cur(),n))btn(dlg,name+' · только за городом (далеко от жилья)',()=>{}).disabled=true;else if(j)btn(dlg,'<div>'+name+'<br><span class=muted>'+desc(j)+'</span></div><b>'+E.price(cur(),j,0)+' ◈</b>',buy(j))})}}
function residents(n){box('Жители','<p>Выбери человека, чтобы камера следовала за ним. Нажми на имя внизу экрана, чтобы открыть личный бюджет.</p>')
if(typeof n!=='number')btn(dlg,'Рынок труда →',workplaces);people.forEach((p,i)=>{if(typeof n==='number'&&n!==p.home&&n!==p.job)return
btn(dlg,p.name+'<span class=muted>'+p.status+' · '+p.role+' · дом '+(p.home+1)+(p.job===undefined?'':' → № '+(p.job+1))+'</span>',()=>follow(i))})}
function profile(i){
let p=people[i],v=E.resident(cur(),i),a=E.stats(cur(),s)
let distance=p.job===undefined?0:Math.round(current().lots[p.home].v.distanceTo(current().lots[p.job].v)/3)
box(p.name,'<p>'+p.role+' · дом № '+(p.home+1)+(p.job===undefined?'':' · работа № '+(p.job+1))+'</p><div class=grid><div class=cell>Личный счёт<b>'+v.balance+' ◈</b></div><div class=cell>Остаток за день<b>'+v.net+' ◈</b></div></div><p>Зарплата '+v.wage+' · налоги '+v.tax+' · расходы '+v.expense+'. Личные деньги хранятся отдельно от казны.</p><p>'+(p.job===undefined?'Ищу работу. Откройте новые вакансии.':a.power<0?'Опять отключили свет. Нам нужна энергия.':a.fed<0?'В магазинах мало еды. Нужна ферма.':distance>4?'До работы далеко, целых '+distance+' кварталов.':'Вечером встречаемся у места отдыха № '+(p.park+1)+'.')+'</p>')
if(p.job!=null&&p.paths[0].minutes){
let path=p.paths[0]
dlg.insertAdjacentHTML('beforeend','<div class=cell>Дом → работа<b>'+path.minutes+' мин · '+(path.walk?'пешком':'на машине')+'</b><small>'+(path.walk?'Можно пройти по тропам':'С учётом трафика и 3 мин на парковку')+'</small></div>')
if(path.length>1)btn(dlg,'Показать путь до работы',()=>{
dlg.close();following=-1;hideMark();let arr=[]
for(let j=1;j<path.length;j++)seg(arr,surface(path[j-1],.27),surface(path[j],.27))
mark=lines(current().root,arr,0xffed67);note('Дом № '+(p.home+1)+' → работа № '+(p.job+1)+' · '+path.minutes+' мин')})}
if(p.agenda)dlg.insertAdjacentHTML('beforeend','<p>'+p.status+' · Сегодня</p><div class="cell">Дом № '+(p.home+1)+' → '+p.activity+' № '+(p.agenda[1]+1)+' → '+p.visit+' № '+(p.park+1)+' → Дом</div>')
let person=E.peopleOf(cur())[i]
dlg.insertAdjacentHTML('beforeend','<p>Возраст '+person.age+' · семья № '+(1+Number(person.house.split('/').at(-1)))+' · '+['Базовое','Среднее','Высшее','Научное'][person.edu]+' образование · родом из '+nameOf(person.origin)+' · '+(person.meal?'Продукты куплены за 1 ◈':'Покупки ещё не было')+'</p>')
let relatives=E.peopleOf(cur()).map((v,j)=>v.house===person.house&&i!==j?j:-1).filter(j=>j>=0&&people[j])
for(let j of relatives)btn(dlg,'Семья · '+people[j].name,()=>profile(j))
btn(dlg,'Следовать за жителем →',()=>follow(i),'action')
btn(dlg,'🚗 Прогулка · вид с улицы (3D)',()=>{follow(i,true);note('Вид с улицы · нажми V или Esc для выхода')},'action')
btn(dlg,'Открыть дом',()=>lot(p.home))
if(p.job!==undefined)btn(dlg,'Открыть работу',()=>lot(p.job))}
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
dlg.insertAdjacentHTML('beforeend','<p>Анонимные переводы идут через Shielded Relay Pool без раскрытия отправителя и получателя. История пересылается обезличенно.</p>')
if(typeof openCoffer==='function')btn(dlg,'⛓ Открыть Shielded Pool →',()=>openCoffer('chain'),'action')
for(let _entry of s.log)dlg.insertAdjacentHTML('beforeend','<p>🔒 Анонимный релей сети · транш подтверждён</p>')}
