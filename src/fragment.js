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
function tree(g,x,z,r=1){if(g.safeTree&&!g.safeTree(g,x,z,r))return;let p=group(g,x,0,z);p.scale.setScalar(r);shape(p,'#a06946',0,.27,0,.09,.54,.09)
if(rand()<.48){shape(p,treegreen,0,.6,0,.34,.72,.34,cone);shape(p,'#60ab61',0,.91,0,.27,.6,.27,cone)}
else shape(p,['#86aa52','#539957','#97bf66','#42865c'][Math.floor(rand()*4)],0,.67,0,.35,.44,.35,sphere)}

function building(p,k,l,i,rotors){if(k>=17)return civicModel(p,k,l,i);if(k>=9)return urban(p,k,l,i);let h=.1,b=(...a)=>shape(p,...a)
if(k===2){b('#b3844c',0,.02,.34,1.84,.06,1.11)
for(let j=0;j<6;j++)b(j%2?'#e4cd5e':'#81b541',j*.3-.75,.095,.33,.19,.13+l*.055,1.05)
b(roof,-.32,.31,-.48,.9,.62,.63);b(cream,-.32,.25,-.14,.4,.5,.04)
for(let s of [-1,1])b(glass,-.32+s*.24,.73,-.48,.6,.065,.8).rotation.z=-s*.46
b(cream,.54,.46,-.47,.23,.92,.23,cyl);b(roof,.99,.96,-.47,.26,.23,.26,cone).position.x=.54;h=1.1}
else if(k===3){for(let j=0;j<Math.min(l+1,4);j++){let x=j%2?.5:-.5,z=j<2?-.46:.55,y=1.28+(j%2)*.52
b(cream,x,y/2,z,.057,y,.057,cyl);let f=group(p,x,y,z+.08);rotors.push(f)
for(let a=0;a<3;a++){let arm=group(f);arm.rotation.z=a*tau/3;shape(arm,'#fffcf3',0,.31,0,.073,.61,.04)}b(roof,x,y,z+.105,.08,.08,.08,sphere)}h=2.4}
else if(k===6){b(walk,0,.012,0,.33,.035,2);b(walk,0,.012,0,2,.035,.32)
b(cream,0,.085,0,.42,.13,.42,cyl);b('#51cde9',0,.16,0,.36,.05,.36,cyl);b('#92eff6',0,.32,0,.073,.42,.073,cyl)
for(let v of [-1,1])for(let w of [-1,1])tree(p,v*.61,w*.64,.72+l*.18);h=1.4}
else{
b(walk,0,.019,0,1.96,.038,1.96)
let color=k===4?blue:k===7?'#f8faff':k===8?'#ffd782':k===5?'#ffad7f':['#ffd486','#ffb599','#a8d5de'][i%3],floors=k===4?l+3+i%4:k===5?l:l+1
h=floors*.415
b(color,0,h/2,0,1.32,h,1.21)
for(let j=0;j<floors;j++){for(let a of [-1,1])for(let v=-1;v<=1;v++){let c=rand()<.29?lamp:glass
b(c,v*.395,j*.415+.23,a*.61,.247,.218,.025);b(c,a*.665,j*.415+.23,v*.35,.024,.22,.225)}
b(cream,0,j*.415+.41,0,1.38,.05,1.28)}
b(glass,0,.203,.628,.25,.406,.032)
if(k===1||k===8){for(let a of [-1,1])b(i%2?roof:'#54547e',a*.363,h+.146,0,.828,.09,1.45).rotation.z=-a*.414;b(cream,.39,h+.3,-.32,.15,.41,.16);h+=.46}
else if(k===5){for(let j=-3;j<=3;j++)b(j%2?cream:roof,j*.192,.42,.763,.194,.055,.36).rotation.x=.3}
else{b(glass,-.24,h+.135,0,.59,.23,.72);b('#d3e1e8',.42,h+.1,-.32,.26,.19,.34)}
if(k===7){b(roof,0,h+.36,.38,.55,.16,.09);b(roof,0,h+.36,.38,.16,.55,.09);h+=.65}
tree(p,-.83,.75,.63);tree(p,.81,-.72,.73)}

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
else {btn(dlg,'Дороги и зонирование ↗',planMenu,'action');E.types.forEach(([name,price],j)=>{if(j&&E.locked(cur(),j))btn(dlg,name+' · от '+E.locks[j],()=>{}).disabled=true;else if(j)btn(dlg,'<div>'+name+'<br><span class=muted>'+desc(j)+'</span></div><b>'+E.price(cur(),j,0)+' ◈</b>',buy(j))})}}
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
