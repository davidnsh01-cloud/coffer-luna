// node districtGallery.cjs OUT [--portable]. Build an offline contact sheet from the
// game captures. No model, renderer or game state is duplicated in this page.
const fs=require('node:fs'),path=require('node:path')
const out=path.resolve(process.argv[2]||'../district-review')
const data=JSON.parse(fs.readFileSync(path.join(out,'atlas/catalog.json'),'utf8'))
const sections=[
 ['Городская жизнь',[18,6,30,31,27]],
 ['Транспорт',[25,26,28,12,29]],
 ['Ресурсы и службы',[3,15,17,19,22]]
]
const regions=['Марлия','Сарлия','Окелия']
const notes={
 18:['Деревянный фасад, цветущая вишня и маленькая лавка под зелёной крышей.','Полосатая маркиза, круглая вывеска, корзинки с хлебом и ящики с цветами.','Угловая витрина, синяя кровля и небольшая тележка с выпечкой.'],
 6:['Бамбук, каскад воды и каменный фонарь среди цветущих деревьев.','Ярусы фонтана, тёплые фонари и золотой шар над водой.','Скульптура из орбитальных колец в центре круглого бассейна.'],
 30:['Пруд с кувшинками. Изогнутый деревянный мост ведёт к садовому павильону.','Восьмигранная эстрада с тонкими стойками, латунными деталями и пианино.','Амфитеатр с натянутым тентом и гирляндами над сценой.'],
 31:['Стеклянные своды на деревянном каркасе. За входом видна коллекция пальм.','Сад под викторианским куполом, с боковыми галереями и фонарём на крыше.','Климатические купола из треугольного стекла с лёгким белым каркасом.'],
 27:['Ступенчатые террасы, небольшие сады и стеклянные объёмы, сдвинутые относительно друг друга.','Вертикальные рёбра в стиле ар-деко, медовый свет и многоступенчатый шпиль.','Изогнутый стеклянный фасад, белые пояса перекрытий и вертолётная площадка.'],
 25:['Открытая платформа, черепичная крыша и фонарики у билетного зала.','Кирпичная часовая башня, стеклянный дебаркадер и паровоз у платформы.','Синий навес, светлые ступени башни и перрон для городского экспресса.'],
 26:['Аэровокзал с красными рёбрами крыши, полосатая вышка и самолёт на стоянке.','Светлый каменный фасад с часами. Зелёная башня стоит у края перрона.','Панорамное остекление, синяя диспетчерская вышка и тележки для багажа.'],
 28:['Контейнерные ворота, алый козловой кран и высотная вывеска над складом.','Портовый пакгауз из красного кирпича с башней маяка и зелёным краном.','Контейнерная площадка с жёлтым краном и пунктом управления над воротами.'],
 12:['Деревянные рейки, вывеска HATO и светлая зона сортировки грузов.','Кирпичный склад с часами, арочным витражом и крытой зоной погрузки.','Тёмная металлическая обшивка, солнечные панели и яркий козырёк над грузовой линией.'],
 29:['Красная решётчатая вышка, белая ракета и антенна у центра управления.','Бирюзовые фермы, медные оттенки и зал управления с купольной крышей.','Тёмная рама башни, чёрно-белая ракета и обтекатель радиолокатора.'],
 3:['Белые турбины с красными концами лопастей. Внизу размещена подстанция.','Ветряная мельница с решётчатыми крыльями и кирпичным машинным залом.','Турбины с горизонтальной и вертикальной осями рядом с солнечной крышей подстанции.'],
 15:['Округлый резервуар на сквозных металлических опорах. Под ним открытая система фильтров.','Кирпичная водонапорная башня с медной крышей и арочными окнами.','Башня на центральной опоре, насосная с солнечными панелями и каскад фильтров.'],
 17:['За круглыми отстойниками стоит лаборатория под зелёной вальмовой крышей.','Два кирпичных пролёта с арочными окнами и медные мостики над водой.','Плоская кровля, солнечные панели и вращающиеся скребки в открытых бассейнах.'],
 19:['Пост лесника с крытой верандой и деревянной вышкой среди хвойных деревьев.','Лесной дом с двускатной крышей, ящиками с цветами и дозорной площадкой.','Лесная станция с контрастной отделкой, флагом и открытой лестницей на вышку.'],
 22:['Красный копёр, подъёмное колесо, сортировочный цех и вагонетка на рельсах.','Деревянное ограждение шахты и кирпичный цех с часами под зелёной кровлей.','Жёлтая стальная рама, серый машинный зал и силосы над сортировочной линией.']
}
const places=[
 ['Ново-Грандводск','Сарлия','streets/21037-B',2,'Пекарня, вокзал, фонтан, ботанический сад и лесничество.'],
 ['Люксембург','Аврелия','central/0-C',0,'Станция, пекарня, фонтан и стеклянные купола сада.'],
 ['Малинпорт','Марлия','streets/10027-A',3,'Пекарня, вокзал, садовый мостик, водонапорная башня и ветряная станция.'],
 ['Скаймыс','Марлия','central/10026-A',3,'Высотка с садами на террасах, станция, сквер и пекарня.'],
 ['Кингградск','Астлия','streets/3000-B',2,'Рудник, лесничество, мельница, водоочистка и отстойники.'],
 ['Старо-Квинмаяк','Эвена','streets/76076-C',2,'Портовый терминал, аэропорт, склад, очистные и ветряки.'],
 ['Амурградск','Окелия','central/13030-C',0,'На окраине рядом со стартовой площадкой видны грузовой комплекс и ветряная станция.'],
 ['Ново-Холмгейт','Арена','central/95045-A',3,'Высотка, станция, аэровокзал и ботанический сад.'],
 ['Малинпорт','Марлия','harbours/28-A',0,'Порт с красным краном, проходной и грузовым судном.',true],
 ['Ново-Грандводск','Сарлия','harbours/28-B',0,'Порт с зелёным краном и маяком на краю причала.',true],
 ['Старо-Квинмаяк','Эвена','harbours/28-C',0,'Порт с жёлтым краном, контейнерами и швартовами.',true],
 ['Ново-Холмгейт','Арена','edgeHarbour/28-A',0,'Самый малый запас до отмели среди проверенных прибрежных городов.',true]
]
const films=[
 ['Заводские линии','Selene-Dispatch',92,[[0,'Автозавод','Две партии одним кадром'],[38,'Завод деталей','Вилочный погрузчик'],[56,'Мебельная фабрика','Рабочий с тележкой'],[74,'Сталелитейный завод','Рулон стали на захвате']]],
 ['Работа города','Selene-Districts',86.5,[[0,'Вокзал','Посадка и отправление'],[15.5,'Морской порт','Перегрузка контейнера'],[31,'Аэропорт','Диспетчерская вышка'],[39.5,'Рудник','Погрузка вагонетки'],[55,'Терминал','Линия сортировки'],[70.5,'Ветровая станция','Два типа роторов'],[78,'Очистные','Скребки в отстойниках']]]
]
function model(k,v,l,back,dark){
 return 'atlas/'+k+'-'+v+'-'+l+(back?'-rear':'')+(dark?'-night':'')+'.webp'
}
function block(p,i,dark){
 return places[p][2]+'-'+(places[p][5]?['pier','berth'][i]+(dark?'Night':''):i+(dark?'-night':''))+'.png'
}
const required=[]
for(const [,kinds] of sections)for(const k of kinds){
 if(data.entries[k]?.levels.length!==4||notes[k]?.length!==3)throw Error('Missing building '+k)
 for(const v of 'ABC')for(let l=1;l<=4;l++)for(const b of [0,1])for(const n of [0,1])required.push(model(k,v,l,b,n))
}
for(const [i,p] of places.entries())for(let j=0;j<(p[5]?2:4);j++)for(const dark of [false,true])required.push(block(i,j,dark))
for(const [,file] of films)required.push(file+'.mp4',file+'.jpg')
for(const file of required)if(!(fs.statSync(path.join(out,file)).size>13000))throw Error('Empty capture '+file)
const logo=fs.readFileSync('selene.svg','utf8')
const portable=process.argv.includes('--portable')
const destination=portable?path.join(out,'Selene-Showcase'):out
const game=portable?'Selene.html':path.relative(out,'Selene.html').split(path.sep).map(encodeURIComponent).join('/')
if(portable){
 fs.mkdirSync(destination,{recursive:true})
 for(const file of required){
  fs.mkdirSync(path.dirname(path.join(destination,file)),{recursive:true})
  fs.copyFileSync(path.join(out,file),path.join(destination,file))
 }
 fs.copyFileSync('Selene.html',path.join(destination,game))
}

function ui(){
 const $=id=>document.getElementById(id)
 const icons={
  open:'M6 18 18 6M7 6h11v11',full:'M4 9V4h5M15 4h5v5M4 15v5h5M15 20h5v-5',
  left:'m14 6-6 6 6 6',right:'m10 6 6 6-6 6',close:'M6 6l12 12M6 18 18 6',
  columns:'M3 5h18v14H3zM9 5v14m6-14v14',
  day:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
  night:'M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z'
 }
 const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'
 document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
 const flat=sections.flatMap(g=>g[1])
 const styles='ABC'
 const list=(parent,cls,key,text,value,src)=>{
  const b=document.createElement('button')
  b.className=cls;b.dataset[key]=value
  if(src){
   const img=new Image()
   img.alt='';img.src=src;b.append(img)
  }
  b.append(text)
  $(parent).append(b)
  return b
 }
 function mark(key,value){
  document.querySelectorAll('button[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',String(value)===b.dataset[key]?'true':'false'))
 }
 document.querySelectorAll('[data-nav]').forEach(el=>el.innerHTML='<button data-step="-1" aria-label="Предыдущее здание">'+icon('left')+'</button><button data-step="1" aria-label="Следующее здание">'+icon('right')+'</button>')
 document.querySelectorAll('[data-light]').forEach(el=>el.innerHTML='<button data-dark="0">'+icon('day')+'День</button><button data-dark="1">'+icon('night')+'Ночь</button>')
 for(const [section,kinds] of sections){
  const title=document.createElement('div')
  title.className='label';title.textContent=section;$('library').append(title)
  for(const k of kinds){
   list('library','entry','kind',data.entries[k].name,k,model(k,'BAC'[flat.indexOf(k)%3],4,false,false))
   $('selectKind').add(new Option(data.entries[k].name,k))
  }
 }
 for(let i=0;i<3;i++)list('countries','','style',regions[i],i,'')
 for(let i=1;i<=4;i++)list('levels','','level',String(i),i,'')
 for(const name of ['countries','levels'])for(const b of $(name).children){
  const image=new Image()
  image.alt=''
  b.prepend(image)
 }
 for(const [i,p] of places.entries()){
  if(i===0||p[5]&&!places[i-1][5]){
   const title=document.createElement('div')
   title.className='label scenesub';title.textContent=i===0?'Улицы':'Причалы';$('placeList').append(title)
  }
  const b=list('placeList','entry','scene',p[0],i,block(i,p[3],false))
  const suffix=document.createElement('em')
  suffix.textContent=p[1];b.append(suffix)
 }
 for(const [i,f] of films.entries())list('filmTabs','','film',f[0],i)
 let section='build',kind=18,level=4,region=1,rear=0,dark=0,city=0,angle=places[city][3],film=-1
 const player=$('player')
 const time=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')
 const illustrate=v=>model(kind,styles[v],level,rear,dark)
 const scene=()=>block(city,angle,dark)
 const caption=()=>data.entries[kind].name+' · '+data.entries[kind].levels[level-1]+' · '+(rear?'Двор':'Фасад')+' · '+(dark?'Ночь':'День')
 function update(){
  mark('dark',dark)
  if(section==='places'){
   const p=places[city]
   $('land').textContent=p[1]+'   /   '+(p[5]?'Причал':'Квартал')
   $('place').textContent=p[0];$('areaNote').textContent=p[4]
   $('sceneImg').src=scene();$('sceneImg').alt=p[0]+' · '+p[4]
   $('placeZoom').classList.toggle('square',!!p[5])
   const views=p[5]?['С берега','У судна']:['Вид 1','Вид 2','Вид 3','Вид 4']
   $('angles').replaceChildren()
   views.forEach((title,i)=>list('angles','','angle',title,i))
   mark('angle',angle);mark('scene',city)
  }else if(section==='build'){
   $('modelImg').src=illustrate(region)
   $('modelImg').alt=caption()+' · '+regions[region]
   $('kind').textContent=data.entries[kind].name
   $('stage').textContent=data.entries[kind].levels[level-1]
   $('mature').hidden=level===4
   $('note').textContent=notes[kind][region]
   $('selectKind').value=kind
   $('count').textContent='ЗДАНИЕ  '+String(1+flat.indexOf(kind)).padStart(2,'0')+' / '+flat.length
   for(let i=0;i<3;i++)$('countries').children[i].firstChild.src=illustrate(i)
   for(let i=1;i<=4;i++){
    const b=$('levels').children[i-1]
    b.firstChild.src=model(kind,styles[region],i,rear,dark)
    b.title=data.entries[kind].levels[i-1]
   }
   $('captureNote').textContent='Один тестовый участок в городе '+data.location.split(' · ')[0]+' для всех зданий. Для сравнения заданы региональный стиль, уровень и освещение. Названия стран служат примерами каждого стиля.'
   for(const [k,v] of Object.entries({kind,style:region,level,rear}))mark(k,v)
  }
 }
 // Bring the selected view back on screen when the controls sit below it.
 function reveal(el){
  const {height,top}=el.getBoundingClientRect()
  if(top<-height*.18||top>innerHeight*.65)el.scrollIntoView({block:'start'})
 }
 function watch(i){
  if(i===film)return
  player.pause();film=i
  const [title,file,,chapters]=films[i]
  mark('film',film)
  $('movieTitle').textContent=title
  $('synopsis').textContent=i?'Семь площадок крупным планом. Выберите эпизод, чтобы перейти к нему.':'Первые 38 секунд показывают две машины подряд. Кран забирает груз с одной линии и передаёт на другую, затем возвращается пустым.'
  $('direct').href=file+'.mp4'
  player.poster=file+'.jpg';player.src=file+'.mp4';player.load()
  $('chapters').replaceChildren()
  chapters.forEach(([t,name,desc],j)=>{
   const b=list('chapters','chapter','jump','',j)
   b.innerHTML='<time>'+time(t)+'</time><div><strong>'+name+'</strong><small>'+desc+'</small></div>'
  })
  mark('jump',0)
 }
 player.addEventListener('timeupdate',()=>{
  if(film>=0)mark('jump',films[film][3].reduce((a,[s],i)=>s<=player.currentTime?i:a,0))
 })
 function tab(t){
  section=t
  if(t!=='films')player.pause()
  for(const s of ['build','places','films'])$(s).hidden=s!==t
  if(t==='films')watch(film<0?0:film)
  mark('tab',t);update()
 }
 function expand(all){
  const area=section==='places'
  $('viewerTitle').textContent=area?places[city][0]+' · '+places[city][1]:caption()
  $('panes').replaceChildren()
  for(const i of all?[0,1,2]:[region]){
   const f=document.createElement('figure'),img=new Image(),cap=document.createElement('figcaption')
   img.src=area?scene():illustrate(i)
   img.alt=cap.textContent=area?places[city][4]:regions[i]
   f.append(img,cap);$('panes').append(f)
  }
  $('viewer').showModal();$('viewer').scrollTop=0
 }
 function step(n){kind=flat[(flat.indexOf(kind)+n+flat.length)%flat.length];update()}
 $('selectKind').onchange=e=>{kind=+e.target.value;update()}
 $('viewer').onclick=e=>{if(e.target===$('viewer'))$('viewer').close()}
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset
  if(b.id==='close')return $('viewer').close()
  if(['compare','modelZoom','placeZoom'].includes(b.id))return expand(b.id==='compare')
  if(d.tab)return tab(d.tab)
  if(d.step)return step(+d.step)
  if(d.film!=null){watch(+d.film);return reveal(player)}
  if(d.jump!=null){
   player.currentTime=films[film][3][+d.jump][0];player.play().catch(()=>{})
   return reveal(player)
  }
  if(d.kind)kind=+d.kind
  if(d.dark!=null)dark=+d.dark
  if(d.style!=null)region=+d.style
  if(d.level)level=+d.level
  if(d.rear!=null)rear=+d.rear
  if(d.scene!=null){city=+d.scene;angle=places[city][3]}
  if(d.angle!=null)angle=+d.angle
  update()
  if(d.style!=null||d.level||d.kind)reveal($('modelZoom'))
  if(d.scene!=null||d.angle!=null)reveal($('placeZoom'))
 })
 document.addEventListener('keydown',e=>{
  if(e.target.tagName==='SELECT'||e.ctrlKey||e.metaKey||e.altKey||$('viewer').open||section!=='build')return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  if(['1','2','3','4'].includes(e.key)){level=+e.key;update()}
 })
 tab('build')
}
const html=`<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SELENE · Архитектура</title>
<style>
*{box-sizing:border-box}
:root{color-scheme:dark;--bg:#111718;--surface:#182122;--border:#2e3939;--paper:#f5f3e9;--quiet:#a4b4b4;--mint:#a1efd6;--honey:#ffd296;--r:17px}
html{background:var(--bg);color:var(--paper);font:15px/1.46 "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif}
body,h1,h2,h3,p,figure{margin:0}
button,a,select{font:inherit;color:inherit;border:none;outline-offset:4px;cursor:pointer;text-decoration:none;-webkit-tap-highlight-color:transparent}
button{display:flex;align-items:center;justify-content:center;gap:8px;padding:0;background:none;border-radius:9px;line-height:1.28}
button:hover,a:hover{color:var(--mint);background:#ffffff08}
button:focus-visible,select:focus-visible,a:focus-visible{outline:2px solid var(--honey)}
select{max-width:100%;padding:9px 14px;background:var(--surface);border:1px solid var(--border);border-radius:9px}
svg{height:18px;width:18px;flex:none}
img{display:block;max-width:100%;object-fit:cover}
[hidden]{display:none!important}
#top{border-bottom:1px solid var(--border)}
.head,main{max-width:1592px;margin:auto;padding-inline:clamp(16px,3vw,52px)}
.head{height:80px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:22px}
.wordmark,.link,.tabs,.row,.spread,.navPair{display:flex;align-items:center;gap:11px}
.wordmark{font-weight:700;font-size:19px;letter-spacing:.145em}
.wordmark svg{width:37px;height:37px}
.wordmark small{letter-spacing:0;font-weight:400;font-size:14px;color:var(--quiet);border-left:1px solid #455152;padding-left:14px;margin-left:4px}
.link{justify-self:end;font-size:14px;gap:8px;border:1px solid #445152;padding:9px 16px;border-radius:32px}
.tabs{padding:4px;background:#0b1011;border:1px solid #2a3434;border-radius:13px;gap:2px}
.tabs button{min-height:35px;font-size:13px;font-weight:600;padding:7px 15px;color:var(--quiet);white-space:nowrap;flex:1}
.tabs button[aria-pressed=true]{color:var(--paper);background:#313f40;box-shadow:inset 0 0 0 1px #465454}
.head .tabs button[aria-pressed=true]{background:var(--mint);color:#0c2420;box-shadow:none}
main{padding-block:clamp(20px,3.1vh,44px);min-height:calc(100svh - 80px)}
.workspace{display:grid;grid-template-columns:clamp(194px,16vw,253px) minmax(0,1fr) clamp(286px,23.5vw,357px);gap:clamp(20px,2.45vw,44px);align-items:start}
.label{font-size:11px;font-weight:650;letter-spacing:.135em;text-transform:uppercase;color:var(--quiet)}
.library{border-right:1px solid var(--border);padding-right:16px}
.library .label{margin:20px 0 9px 10px}
.library .label:first-child{margin-top:3px}
.catalog{display:flex;flex-direction:column;gap:1px}
#mature:not([hidden]){display:block;margin:3px 0 4px;color:var(--honey)}
.entry{width:100%;justify-content:flex-start;gap:10px;padding:5px 8px;font-size:14px;text-align:left;font-weight:500;border:1px solid transparent}
.entry img{width:clamp(27px,3.4vh,36px);aspect-ratio:1;border-radius:5px}
.entry[aria-pressed=true]{color:var(--mint);border-color:#375b53;background:#1e3632;font-weight:650}
.compact{display:none}
.frame{min-width:0;text-align:center}
.zoom{position:relative;padding:0;overflow:hidden;width:100%;border-radius:var(--r);cursor:zoom-in;background:var(--surface)}
.zoom:hover{background:var(--surface)}
.zoom>img{width:100%;aspect-ratio:1;border-radius:inherit;object-fit:contain}
.mainArt{max-width:min(100%,calc(100svh - 219px));margin:auto;min-width:min(100%,425px)}
.expand{display:grid;place-items:center;background:#0a1518bc;color:white;width:38px;height:38px;position:absolute;bottom:14px;right:14px;border-radius:50%}
.tools{margin:17px auto 0;display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.tools .tabs button{padding:6px 12px}
.spread{justify-content:space-between}
.navPair{gap:7px}
.navPair button,dialog .close{flex:none;width:35px;height:35px;background:var(--surface);border:1px solid #3c4b4b;border-radius:50%}
.navPair button:hover,dialog .close:hover{background:#364345}
.small{font-size:13px;color:var(--quiet)}
.counter{color:var(--mint);letter-spacing:.06em;font-variant-numeric:tabular-nums;font-size:13px;font-weight:650}
h1{font-size:clamp(28px,2.35vw,40px);line-height:1.07;font-weight:650;letter-spacing:-.035em;margin:14px 0 9px}
.lede{font-size:14px;color:#b9c5c3;line-height:1.56}
.controls{margin-top:24px}
.group{padding-top:18px;border-top:1px solid var(--border);margin-top:20px}
.choices{display:grid;gap:9px;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:12px}
.choices button{text-align:center;display:flex;min-width:0;flex-direction:column;gap:4px;font-size:13px;line-height:1.45;font-weight:500;color:var(--quiet)}
.choices img{border:2px solid transparent;object-fit:cover;aspect-ratio:1.09;width:100%;padding:2px;border-radius:11px}
.choices button:hover img{border-color:#70847f}
.choices button[aria-pressed=true]{color:var(--mint);font-weight:650}
.choices button[aria-pressed=true] img{border-color:var(--mint)}
.levels{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.lvName{color:var(--honey);padding-top:11px;font-weight:600;font-size:15px}
.subtle{color:var(--mint);font-weight:600;font-size:13px;padding:5px 2px}
.info{padding:16px 0 3px;margin-top:21px;border-top:1px solid var(--border);color:#9aabaa;font-size:12px}
.info summary{cursor:pointer;color:#b4c3c1}
.info p{margin-top:10px}
#compare{margin-right:2px}
.film,.scene{display:grid;grid-template-columns:minmax(0,1fr) clamp(284px,27vw,366px);gap:clamp(22px,3vw,46px)}
.scene img{object-fit:contain;max-height:calc(100svh - 224px);aspect-ratio:1.5}
.scene .zoom.square img{aspect-ratio:1}
.scene .zoom.square{max-width:calc(100svh - 224px);margin:auto}
.scene h1,.film h1{margin-top:9px}
.scene .entry img{aspect-ratio:1.35;object-fit:cover;width:51px;height:34px}
.scene .catalog{display:grid;gap:1px;margin-top:14px}
.scene .entry{padding-block:5px}
.scene .lede{font-size:14px}
.scene .entry em{font-style:normal;color:var(--quiet);margin-left:auto;font-size:12px}
.scenesub{margin-top:16px}
video{width:100%;display:block;max-height:calc(100svh - 186px);aspect-ratio:1;border-radius:var(--r);background:#0a0d0e}
.filmArt{width:100%;max-width:calc(100svh - 170px);justify-self:center}
.film .tabs{margin-bottom:17px}
.film .tabs button{white-space:normal}
.chapters{display:grid;gap:3px}
.chapter{padding:12px 10px;text-align:left;justify-content:start;gap:17px}
.chapter strong,.chapter small{display:block}
.chapter strong{font-size:15px;font-weight:600}
.chapter small{color:var(--quiet);font-size:13px;margin-top:4px}
time{font-variant-numeric:tabular-nums;font-size:14px;color:var(--honey)}
.chapter[aria-pressed=true]{background:#203c36;color:var(--mint)}
dialog{width:min(96vw,1940px);max-width:100vw;max-height:97svh;background:#141c1c;border-radius:18px;border:1px solid #354443;padding:18px;color:var(--paper)}
dialog::backdrop{background:#030808df}
dialog .spread{padding:0 2px 15px}
#panes{display:flex;gap:13px;justify-content:center}
#panes figure{flex:1;min-width:0}
#panes img{margin:auto;object-fit:contain;max-height:calc(95svh - 126px);border-radius:10px}
figcaption{font-size:14px;text-align:center;color:#d6e6e1;margin-top:8px}
@media(max-height:860px) and (min-width:981px){
 .head{height:67px}.entry{gap:8px;font-size:13px;padding-block:3px}.library .label{margin:12px 0 5px 8px}
 .library .entry img{width:clamp(23px,3.5vh,28px)}
 .group{padding-top:12px;margin-top:13px}.controls{margin-top:13px}.choices{margin-top:7px}
 .mainArt{max-width:calc(100svh - 181px)}.info{margin-top:15px;padding-top:12px}
}
@media(max-width:1110px){.wordmark small{display:none}.workspace{grid-template-columns:184px minmax(0,1fr) 264px;gap:19px}.entry{font-size:13px}.library{padding-right:10px}.tools{gap:7px}.tools .tabs button{font-size:12px;padding:6px 9px}}
@media(max-width:980px){
 .workspace{grid-template-columns:minmax(0,1fr) 272px;gap:22px}
 .library{display:none}.compact{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}
 .compact select{flex:1;min-width:0}.film,.scene{grid-template-columns:minmax(0,1fr) 267px;gap:20px}
 .head{gap:10px;height:68px}.head .tabs button{padding:7px 11px}
 .mainArt{max-width:100%}.scene .entry em{display:none}
}
@media(max-width:740px){
 .head{grid-template-columns:1fr 1fr;gap:10px 5px;height:auto;padding-block:11px}
 .head .tabs{grid-row:2;grid-column:1/-1}.wordmark{font-size:16px}.wordmark svg{width:30px;height:30px}
 .link{font-size:13px;padding:7px 13px}
 main{padding-top:6px}
 .workspace,.film,.scene{display:flex;flex-direction:column;align-items:stretch;gap:18px}
 .compact{margin-top:10px}.rowcount{display:none}.zoom{border-radius:13px}.tools{margin-top:12px;display:grid;grid-template-columns:1fr 1fr}
 .tabs button{font-size:13px;gap:5px}.tools .tabs button{min-height:33px;padding:7px 4px;font-size:12px}.tools svg{width:15px;height:15px}
 .desk h1{font-size:27px;margin-top:0}.choices{margin-top:7px}.group{padding-top:14px;margin-top:16px}.levels{gap:9px}
 .controls{margin-top:12px}.frame{width:100%}
 .scene .entry em{display:inline}.scene .catalog{grid-template-columns:1fr}.scene .tools{grid-template-columns:1fr}
 .filmArt{max-width:none}video{max-height:68svh}.scene .zoom{margin-top:11px}
 #panes{flex-direction:column;align-items:stretch}#panes figure{flex:auto}dialog{padding:12px}dialog .spread{position:sticky;top:-12px;background:#141c1c;z-index:1;padding:9px 0 12px;font-size:14px}
}
@media(max-width:400px){.tools button{gap:3px}.tools svg{display:none}.entry{font-size:13px}.head .tabs button{font-size:12px;padding:7px 6px}}
</style>
</head><body>
<header id="top"><div class="head">
 <div class="wordmark">${logo} SELENE <small>Архитектура</small></div>
 <nav class="tabs" aria-label="Разделы">
  <button data-tab="build">Здания</button><button data-tab="places">Кварталы</button><button data-tab="films">В движении</button>
 </nav>
 <a class="link" href="${game}" target="_blank" rel="noopener">Открыть игру <i data-icon="open"></i></a>
</div></header>
<main>
 <section id="build" class="workspace" aria-label="Сравнение зданий">
  <aside id="library" class="library"></aside>
  <div class="frame">
   <div class="compact"><select aria-label="Здание" id="selectKind"></select><div class="navPair" data-nav></div></div>
   <button class="zoom mainArt" aria-label="Увеличить здание" id="modelZoom"><img id="modelImg" alt=""><span class="expand"><i data-icon="full"></i></span></button>
   <div class="tools">
    <div class="tabs" data-light></div>
    <div class="tabs"><button data-rear="0">Фасад</button><button data-rear="1">Со двора</button></div>
   </div>
  </div>
  <div class="desk">
   <div class="spread rowcount"><span class="counter" id="count"></span><div class="navPair" data-nav></div></div>
   <h1 id="kind" aria-live="polite"></h1>
   <p class="lede"><span id="mature" class="label" hidden>После всех улучшений</span><span id="note"></span></p>
   <div class="controls">
    <div class="group">
     <div class="spread"><span class="label">Страна</span><button class="subtle" id="compare"><i data-icon="columns"></i>Сравнить три</button></div>
     <div id="countries" class="choices"></div>
    </div>
    <div class="group">
     <span class="label">Уровень</span>
     <div id="levels" class="choices levels"></div>
     <div id="stage" class="lvName" aria-live="polite"></div>
    </div>
    <details class="info"><summary>Как сняты эти виды</summary>
     <p id="captureNote"></p>
     <p>Используйте стрелки для смены здания и цифры от 1 до 4 для выбора уровня. Нажмите на кадр, чтобы рассмотреть его крупно.</p>
    </details>
   </div>
  </div>
 </section>
 <section id="places" hidden class="scene" aria-label="Кварталы и гавани">
  <div class="frame">
   <button class="zoom" id="placeZoom" aria-label="Увеличить кадр"><img id="sceneImg" alt=""><span class="expand"><i data-icon="full"></i></span></button>
   <div class="tools">
    <div class="tabs" data-light></div><div id="angles" class="tabs"></div>
   </div>
  </div>
  <div class="desk">
   <div id="land" class="counter"></div>
   <h1 id="place" aria-live="polite"></h1>
   <p id="areaNote" class="lede"></p>
   <div id="placeList" class="catalog"></div>
   <div class="small info">В тестовых мирах здания построены на свободных участках. Дороги и местный стиль определяет игра. Для сравнения заданы время суток и бюджет на строительство.</div>
  </div>
 </section>
 <section id="films" class="film" hidden aria-label="Видео игрового процесса">
  <div class="filmArt">
   <video playsinline controls preload="metadata" id="player" muted aria-label="Запись игры"></video>
   <div class="spread scenesub"><span class="small">Запись SELENE · 24 кадра/с · Без звука</span><a class="subtle" id="direct" target="_blank" rel="noopener">MP4 ↗</a></div>
  </div>
  <div class="desk">
   <div class="tabs" id="filmTabs"></div>
   <h1 id="movieTitle"></h1><p id="synopsis" class="lede"></p>
   <div class="group chapters" id="chapters"></div>
   <div class="small info">Действия техники показывают работу внутри участка. Они не меняют запасы, реальные поставки или маршруты между городами.</div>
  </div>
 </section>
</main>
<dialog id="viewer"><div class="spread"><strong id="viewerTitle"></strong><button class="close" id="close" aria-label="Закрыть"><i data-icon="close"></i></button></div><div id="panes"></div></dialog>
<script>
const {data,sections,regions,notes,places,films}=${JSON.stringify({data,sections,regions,notes,places,films})}
${model}
${block}
${ui}
ui()
</script>
</body></html>`
fs.writeFileSync(path.join(destination,"Selene-Architecture.html"),html)
console.log("Gallery ready",required.length,"assets")
