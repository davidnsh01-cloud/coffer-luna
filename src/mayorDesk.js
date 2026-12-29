// The mayor's notebook. All changes go through E.act, including offline play.
// A route is only a local hint. Paid cargo is part of the saved world.
const MayorDesk=(()=>{
 const life=E.life,book=life.book
 const inkKey='cw-ui-ink'
 try{if(localStorage.getItem(inkKey)==='night')document.documentElement.dataset.ink='night'}catch{}
 const purse=()=>me()?.mayor,owner=i=>cur().properties?.[i]?.owner===uid,here=i=>Rooms.active?.g.index===i&&Rooms.active.id===id
 const money=n=>Number(n||0).toLocaleString('ru')+' ◈',sign=n=>(n>0?'+':'')+money(n)
 const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
 const paints=['#336798','#a7493d','#397965','#d6c8ab','#44515f','#d4a445']
 const dyes=['#487560','#884d45','#396583','#936b47','#785c84','#8f3d48','#267c7f','#4b566c']
 const paths={
  bag:'M5 8h14l1 13H4L5 8ZM9 11V6a3 3 0 1 1 6 0v5',
  cup:'M4 8h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zm13 1h2a3 3 0 1 1 0 6h-2M8 5l1-2m3 2 1-2',
  mayor:'M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M4 21v-2q0-5 8-5t8 5v2 M9 15l3 4 3-4',
  trade:'M3 11v10h18V11M2 9l2-6h16l2 6c0 4-5 4-5 0c0 4-5 4-5 0c0 4-5 4-5 0c0 4-5 4-5 0ZM9 21v-6h6v6',
  pump:'M3 21V4q0-1 1-1h9q1 0 1 1v17M2 21h14M4 11h9M17 4l4 4v9q-2 3-3 0v-4q0-2-3-2M19 6v3h2',
  home:'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',
  pipe:'M2 8h8V4h4v4h8v4h-8v8h-4v-8H2zM5 6v8M19 6v8M8 17h8',
  job:'M3 7h18v13H3zM8 7V4h8v3M3 11l9 3 9-3M12 12v4',
  arrow:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',close:'M6 6l12 12M6 18 18 6',
  key:'M13 15a6 6 0 1 0-4-4l-7 7v4h4v-3h3zM15 8h1',
  chart:'M3 4v16h18M7 16v-3M13 16V9M19 16V4',
  meter:'M3 19v-4a9 9 0 0 1 18 0v4ZM12 15l5-6M6 15l1-1M12 9V8',
  car:'M3 11l3-7h12l3 7M3 11h18v7H3zM5 18v3M19 18v3M6 14h2M16 14h2',
  grid:'M3 3h18v18H3zM3 13h9M15 13h6M12 13v8M9 3v6',
  pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 0 1 14 0zM10 10a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  heart:'M12 21 4 13C-2 7 6 0 12 7c6-7 14 0 8 6ZM6 12h3l2-3 2 6 2-3h3',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
  sun:'M17 12a5 5 0 1 0-10 0a5 5 0 1 0 10 0M2 12h2m16 0h2M12 2v2m0 16v2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1'
 }
 const icon=key=>'<svg class="cdIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.72" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>'
 const symbol=k=>({1:'home',33:'trade',34:'pump',35:'pump',36:'heart',37:'sun',38:'pipe',39:'home'})[k]||'job'
 const add=(el,html)=>el.insertAdjacentHTML('beforeend',html)
 function node(el,c,html='',tag='div'){
  const b=document.createElement(tag);b.className=c;b.innerHTML=html;el.append(b);return b
 }
 function tap(el,label,fn,c='',key=''){
  const b=btn(el,label,fn,c);b.type='button'
  if(key)b.dataset.cd=key
  return b
 }
 function pic(el,key,title,fn,c=''){
  const b=tap(el,icon(key),fn,'cdSquare '+c);b.title=title;b.setAttribute('aria-label',title);return b
 }
 function group(b,h){return node(b,'cdPart','<span>'+h+'</span>')}
 const hint=(el,info)=>node(el,'cdHint',info,'p')
 const line=(el,key,label,info,fn,tail='',id='')=>tap(el,icon(key)+'<span><strong>'+label+'</strong><small>'+info+'</small></span>'+(tail?'<b>'+tail+'</b>':'')+icon('arrow'),fn,'cdLine',id)
 const facts=(el,list)=>node(el,'cdFacts',list.map(([a,b])=>'<div><small>'+a+'</small><b>'+b+'</b></div>').join(''))
 const addr=(i,t=cur())=>E.types[t.lots[i][0]][0]+' № '+(i+1)
 const business=book.business
 let task=null,launch,quick,nav,viewKey,openId,dirtyEdit=false,serial=0,pendingTicket=-1
 let inspection=null
 function endInspection(){
  WorldAudio.stopPreview()
  inspection?.close();inspection=null
 }
 function shell(title,tab=0,back=null,label=''){
  endInspection()
  const first=!dlg.open||!dlg.classList.contains('civic')
  // A short trip can end before the periodic fuel report. Settle it when
  // the driver opens the logbook, including arrival and pump actions.
  if(first&&StreetPlay.state?.driving)travelCost(StreetPlay.state,0,true)
  const was=dlg.scrollTop
  if(!first)dlg.scrollTop=0
  dirtyEdit=false;openId=id
  if(first)StreetPlay.pauseFor(dlg)
  dlg.classList.add('civic');dlg.replaceChildren()
  dlg.setAttribute('aria-labelledby','civicTitle')
  const head=node(dlg,'cdHead')
  if(back)pic(head,'back','Назад',back)
  node(head,'cdTitle','<small>'+esc(label||nameOf(id))+'</small><h2 id="civicTitle">'+esc(title)+'</h2>')
  if(purse())node(head,'cdPurse',money(purse().wallet)).title='Личный счёт'
  pic(head,'close','Закрыть',()=>dlg.close(),'close')
  if(tab!==null&&own()){
   const bar=node(dlg,'cdTabs')
   const actions=[['mayor','Мэр',main],['trade','Дело',trades],['home','Жильё',homes],['pipe','Сети',()=>pipes()]]
   actions.forEach(([key,txt,fn],j)=>{
    const b=tap(bar,icon(key)+txt,fn,j===tab?'on':'',key)
    b.setAttribute('aria-pressed',String(j===tab))
   })
  }
  const content=node(dlg,'cdBody'),stamp=++serial
  if(!dlg.open)dlg.showModal()
  const keep=!first&&viewKey===title;viewKey=title
  requestAnimationFrame(()=>{if(stamp===serial&&dlg.classList.contains('civic'))dlg.scrollTop=keep?was:0})
  return content
 }
 function discard(){endInspection();dlg.classList.remove('civic');dlg.removeAttribute('aria-labelledby');dirtyEdit=false;viewKey='';serial++}
 async function post(op,n,k,after){
  if(openId!==id||!dlg.open||pendingTicket===serial)return false
  const token=pendingTicket=serial
  let ok
  try{
   // A periodic LAN refresh can be between its request and response just
   // as a visitor taps Pay. Wait for it, but never submit from a closed view.
   while(lock&&token===serial&&dlg.open)await new Promise(r=>setTimeout(r,18))
   if(token!==serial||!dlg.open||openId!==id)return false
   ok=await act(op,n,k)
  }finally{if(pendingTicket===token)pendingTicket=-1}
  if(!ok)return false
  if(token===serial&&dlg.open){
   const balance=dlg.querySelector('.cdPurse')
   if(balance&&purse())balance.textContent=money(purse().wallet)
   if(typeof after==='function')after()
  }
  return true
 }
 const hairTone=v=>['#502d20','#2a252a','#ae6941','#483a34','#b99468','#332523','#2f2521','#747670'][v]
 const skinTone=v=>['#ffca99','#bc7955','#ffcb9b','#ca8965','#f4c095','#e2a57f','#835340','#e0a778'][v]
 function avatar(v){
  const hair=hairTone(v),skin=skinTone(v)
  const cap=v===2||v===5,glasses=v===0||v===3||v===7
  return '<svg class="cdAvatar" viewBox="0 0 80 84" aria-hidden="true"><rect width="80" height="84" rx="18" fill="#1f4950"/><circle cx="41" cy="41" r="33" fill="#64b6a2"/><path fill="'+hair+'" d="M18 59Q9 12 39 10T63 59Z" opacity="'+(v%2===0?1:0)+'"/><path fill="'+dyes[v]+'" d="M5 84Q8 57 39 57T75 84Z"/><path fill="#fff0cc" d="M24 61l15 21 16-21-8-4H31Z"/><path fill="'+skin+'" d="M32 46v16l7 7 8-7V46Z"/><path fill="'+skin+'" d="M20 32q-6-1-3 8l6 5Q29 59 40 59t17-14q8-1 6-13h-4Q57 13 39 14T20 32Z"/><path fill="'+hair+'" d="M20 37Q13 7 41 9q24 1 18 28l-7-13q-15 8-28 2Z"/><g fill="#292a2d"><circle cx="31" cy="36" r="1.9"/><circle cx="48" cy="36" r="1.9"/></g><path fill="none" stroke="#9c5544" stroke-width="1.8" stroke-linecap="round" d="M35 47q4 4 9 0"/>'+(glasses?'<g fill="none" stroke-width="2" stroke="#203942"><rect x="24" y="31" width="13" height="10" rx="4"/><rect x="42" y="31" width="13" height="10" rx="4"/><path d="M37 34h5"/></g>':'')+(cap?'<path fill="'+dyes[v]+'" d="M17 23Q16 5 38 6t24 17q-21-5-45 0"/><path stroke="#f4d699" stroke-width="5" d="M17 22h51"/>':'')+'</svg>'
 }
 function invitation(){
  const p=me()
  if(E.owner(s,id))return 'В гостях'
  return (p?.region===null&&p.ids.length>=2)||(p?.region!=null&&p.region!==currentCell.r)?'Мои города':'Стать мэром'
 }
 function accept(){
  const b=shell(invitation(),null)
  const p=me(),t=cur()
  node(b,'cdWeather',skyline()+'<div><b>'+Climate.title+'</b><span>День '+t.day+'</span></div>')
  node(b,'cdWelcome',icon('key')+'<div><h3>'+nameOf(id)+'</h3><p>'+E.population(t)+' жителей · '+E.capacity(id)+' участков</p></div>')
  if(p?.region===null&&p.ids.length>=2){
   hint(b,'Мэр управляет двумя городами. Чтобы вернуться, выбери один из них ниже.')
  }else if(p&&p.region!=null&&p.region!==currentCell.r){
   hint(b,'Губернатор принимает города только в своей стране.')
  }else if(!E.owner(s,id)){
   hint(b,purse()?'Твои деньги, машина и опыт сохранятся. У каждого города своя казна.':'Получишь ключи от машины, 56 ◈ и личную историю. Здесь можно жить, работать и открыть своё дело.')
   tap(b,'Принять город',()=>post('claim',null,0,()=>{rebuild();panel();dirty=true;main()}),'cdPrimary','accept')
   if(!StreetPlay.state)tap(b,'Другие варианты старта',()=>{discard();claim()},'cdSoft')
  }else hint(b,'Здесь уже есть мэр. Можно заходить в здания и гулять по городу.')
  if(purse()){
   const l=StreetPlay.state,spot=Rooms.active?.g.index
   if(spot!=null&&here(spot)&&t.properties?.[spot]?.kind===33)tap(b,'Купить продукты',()=>shopping(spot),'cdPrimary','shopHere')
   const stop=l&&fuelSite(l)
   if(l&&stop>=0)tap(b,'Заправить машину',()=>shopping(stop),'cdPrimary','stopHere')
  }
  if(p?.ids?.length)towns(b)
 }
 function towns(b){
  group(b,'Мои города')
  const list=node(b,'cdPair')
  for(const i of me().ids){
   const a=tap(list,icon('pin')+nameOf(i),()=>{dlg.close();if(StreetPlay.state)StreetPlay.close();travel(i,320)})
   a.disabled=i===id
  }
 }
 // The map card folds away when the city dashboard is visible. Offer
 // the same next action in the notebook, without advancing a sale.
 function firstSale(a){
  const m=purse()
  if(!m||m.sales||!(m.firstStop||m.firstShop)||!own())return
  const t=cur(),list=Object.keys(t.properties||{}).map(Number).filter(i=>owner(i)&&business(t.properties[i].kind))
  const i=list.find(k=>t.properties[k].queue?.length)??list[0]
  if(i==null)return
  const f=t.properties[i],tag=addr(i)
  const offer=(text,cta,run)=>({step:2,total:4,title:'Шаг 2/4 · Первая продажа',text:tag+'. '+text,cta,run})
  if(m.cargo||task?.kind==='pickup')return offer('Продолжи поставку. Разгрузись у своего здания.','К поставке',main)
  if(!f.open)return offer('Открой точку для покупателей.','Открыть управление',()=>property(i))
  if(a&&!life.ready(t,a,i))return offer('Проверь дорогу и питание.','К подключению',()=>property(i))
  if(f.queue?.length)return offer('Покупатель уже ждёт. Прими оплату и проверь чек.','Открыть кассу',()=>register(i))
  if(f.boxed?.some(Boolean))return offer('Возьми коробку у синего табло возле двери. Кольцо на плане покажет стеллаж.','К коробкам',()=>toBoxes(i))
  if(!f.stock?.some(Boolean)){
   if(a&&!life.source(t,a,f.kind===34?3:0))return offer('Для поставок нужен работающий склад.','К поставщикам',trades)
   return offer('Выбери '+(f.kind===34?'5 л бензина':'партию хлеба')+'. Курьер привезёт сразу, забрать на машине дешевле.','Выбрать товар',()=>supply(i))
  }
  return offer('Проверь свет и цены. По утрам приходят новые покупатели.','Проверить точку',()=>property(i))
 }
 function main(){
  if(!own()||!purse())return accept()
  const m=purse(),t=cur(),story=life.story(me()),a=E.stats(t,s)
  const b=shell('Записная книжка')
  const card=tap(b,avatar(m.look)+'<span><small>МЭР · '+story.age+'</small><strong>'+esc(story.name)+'</strong><small>'+esc(story.token[0].toUpperCase()+story.token.slice(1))+'</small></span>'+icon('arrow'),style,'cdIdentity','style')
  card.setAttribute('aria-label','Изменить образ и цвет машины')
  const bio=node(b,'cdBio','<summary><b>'+story.title+'</b> · '+(story.done?'✓ ':'')+story.goal+'</summary><p>'+story.history+'</p>','details')
  bio.open=!m.shifts&&!m.books.length&&!story.done
  facts(b,[['Казна',money(t.cash)],['Смены',m.shifts],['Продажи',m.sales],['Здоровье',(t.workshop?.health??100)+'%']])
  const spot=Rooms.active?.g.index
  if(spot!=null){
   group(b,'Ты здесь')
   atLot(b,spot,a)
  }
  if(m.cargo||task?.kind==='pickup')delivery(b)
  else{
   const tip=firstSale(a)
   if(tip)line(b,'meter','Первая продажа · '+tip.cta,tip.text,tip.run,'','firstSale')
  }
  if(life.bagSize(m))line(b,'bag','Угостить соседей','Продукты из лавки',()=>gifts(),life.bagSize(m)+' / '+life.bagLimit,'bag')
  group(b,'Сегодня')
  if(StreetPlay.state?.ready&&!Rooms.active)line(b,'pin','Навигатор','Улицы и поездки в другие города',places,'Y','places')
  line(b,'job','Найти работу',m.worked===(s.epoch||0)?'Смена оплачена · новая завтра':'Выбери место и выполни заказ',jobs,'','jobs')
  const shops=Object.entries(t.properties||{}).filter(([,f])=>f.owner===uid&&business(f.kind))
  if(shops.length){
   const waiting=shops.reduce((n,[,f])=>n+f.queue.length,0)
   const dry=shops.filter(([,f])=>!f.stock.some(Boolean)).length
   const detail=waiting?'В очереди · '+waiting:dry?'Пустые точки · '+dry:'Запасы, цены и отчёт'
   line(b,'trade',shops.length===1?addr(+shops[0][0]):'Мои предприятия',detail,trades,'','openTrade')
  }else line(b,'trade','Открыть своё дело','Лавка, заправка и поставщики',trades,'','openTrade')
  line(b,'home','Купить и обустроить','Квартира или собственный участок',homes)
  const fuel=m.fuel.toFixed(1)+' л'
  line(b,'car','Моя машина',(m.odometer/1000||0).toFixed(1)+' км · '+(m.cargo?life.goods[m.cargo.g]+' в багажнике':'Багажник пуст'),car,fuel,'car')
  line(b,'heart','Здоровье горожан',sickness(t)+' · лекарства и амбулатории',medical)
  line(b,'meter','Кошелёк','Операции и вклад в город',ledger,money(m.wallet),'ledger')
  towns(b)
 }
 function style(){
  if(!own())return accept()
  const b=shell('Образ мэра',null,main)
  const m=purse()
  let look=m.look,paint=m.paint
  const row=node(b,'cdFaces'),choose=node(b,'cdSwatches')
  function update(){
   ;[...row.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===look)))
   ;[...choose.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===paint)))
  }
  dyes.forEach((c,i)=>{
   const el=tap(row,avatar(i),()=>{look=i;update()});el.setAttribute('aria-label','Образ '+(i+1))
  })
  choose.before(group(b,'Цвет машины'))
  paints.forEach((c,i)=>{
   const el=tap(choose,'',()=>{paint=i;update()});el.style.setProperty('--tone',c)
   el.setAttribute('aria-label',['Синий','Красный','Зелёный','Кремовый','Графит','Медовый'][i])
  })
  update()
  tap(b,'Сохранить',()=>post('mayorStyle',look,paint,main),'cdPrimary','wear')
 }
 function ledger(){
  const b=shell('Личные деньги',null,main)
  facts(b,[['В казне',money(cur().cash)],['Вложено',money(purse().donated)]])
  group(b,'Пополнить казну из кошелька')
  const row=node(b,'cdPair')
  for(const n of [5,10,25,50])tap(row,money(n),()=>post('mayorGrant',n,null,ledger)).disabled=purse().wallet<n
  group(b,'Последние операции')
  if(!purse().books.length)hint(b,'Здесь появятся доходы и расходы.')
  for(const [town,day,delta,title] of purse().books){
   node(b,'cdTx','<span>'+esc(title)+'<small>'+nameOf(town)+' · день '+day+'</small></span><b class="'+(delta>=0?'cdIn':'cdOut')+'">'+sign(delta)+'</b>')
  }
 }
 function attach(i){
  const t=cur(),k=t.lots[i]?.[0]
  if(!k||!own())return
  if(owner(i))btn(dlg,icon(symbol(k))+'<span>Моя недвижимость · '+(business(k)?'Товары и касса':'План и мебель')+'</span>',()=>property(i),'cdShortcut')
  else if(k===1&&t.lots[i][1]===1)btn(dlg,'Купить квартиру · 32 ◈',()=>flat(i),'cdShortcut')
  else if(k===35||k===36)btn(dlg,'Производство и подработка',()=>industry(i),'cdShortcut')
  else if(life.work[k])btn(dlg,'Доступная смена · +'+life.work[k][1]+' ◈',()=>job(i),'cdShortcut')
  else if(k===37||k===38||k===15||k===17)btn(dlg,'Открыть карту сети',()=>pipes(E.pipes.source.indexOf(k),i),'cdShortcut')
  if(k!==6&&k!==30&&k!==31)btn(dlg,'Подземные сети у здания',()=>pipes(0,i),'cdShortcut')
 }
 function atLot(b,i,a){
  const [k,l]=cur().lots[i]
  if(owner(i))line(b,symbol(k),addr(i),business(k)?'Касса, склад и план':'Обустройство дома',()=>property(i))
  else if(k===1&&l===1)line(b,'key',addr(i),'Купить квартиру',()=>flat(i),money(32))
  else if(life.work[k])line(b,'job',addr(i),life.work[k][0],()=>job(i),money(life.work[k][1]))
  else line(b,'pipe',addr(i),a.electric.served[i]?'Электричество подключено':'Нет питания',()=>pipes(0,i))
 }
 function myLots(b,trade){
  const t=cur(),a=E.stats(t,s)
  const list=Object.entries(t.properties||{}).filter(([key,f])=>f.owner===uid&&business(f.kind)===trade)
  if(list.length)group(b,trade?'Мои предприятия':'Мои адреса')
  for(const [key,f] of list){
   const i=+key,area=Math.round(f.plan.w*f.plan.h*book.unit**2)
   const meta=trade?(life.ready(t,a,i)?'Открыто · '+f.queue.length+' в очереди':!f.open?'Закрыто':'Проверь питание и дорогу'):'Этаж 1 · '+area+' м²'
   line(b,symbol(f.kind),addr(i),meta,()=>property(i),trade?money(f.gross):'', 'property'+i)
  }
 }
 function buildOption(b,k,detail){
  line(b,symbol(k),E.types[k][0],detail,()=>sites(k),money(E.price(cur(),k,0)),'build'+k)
 }
 function trades(){
  if(!own())return accept()
  const b=shell('Своё дело',1),t=cur(),x=t.workshop||{}
  if(purse().cargo||task?.kind==='pickup')delivery(b)
  myLots(b,true)
  group(b,'Открыть на личные деньги')
  buildOption(b,33,'Хлеб, кофе и свежие фрукты')
  buildOption(b,34,'Топливо для жителей и своего авто')
  group(b,'Производство · казна '+money(t.cash))
  facts(b,[['Нефть',(x.oil||0)+' барр.'],['Бензин',(x.petrol||0)+' л'],['Налог',money(x.tax)]])
  listed(b,35,'Нефть и переработка')
  buildOption(b,35,'Скважина и переработка в бензин')
  if(!t.lots.some(v=>v[0]===12))buildOption(b,12,'Склад для закупок и поставок')
  line(b,'heart','Аптеки','Производство лекарств и здоровье',medical)
 }
 function listed(b,k,txt){
  cur().lots.forEach(([v,l],i)=>{if(v===k)line(b,symbol(k),addr(i),txt+' · ур. '+l,()=>industry(i))})
 }
 function sickness(t){
  const n=t.workshop?.sick||0
  return !n?'Все здоровы':n%10===1&&n%100!==11?'Болеет '+n+' житель':'Заболевших · '+n
 }
 function medical(){
  const b=shell('Городское здоровье',null,main)
  const x=cur().workshop||{}
  facts(b,[['Здоровье',(x.health??100)+'%'],['Болеют',x.sick||0],['На складе',x.pills||0]])
  node(b,'cdGauge','<i style="width:'+(x.health??100)+'%"></i>')
  hint(b,'За день произведено '+(x.lastPills||0)+' уп. Куплено '+(x.bought||0)+'. Получили помощь в клинике '+(x.treated||0)+'.')
  group(b,'Казна '+money(cur().cash))
  listed(b,36,'Производство лекарств')
  buildOption(b,36,'Нужны вода и электричество')
  buildOption(b,7,'Лечение жителей по соседству')
  line(b,'pipe','Чистая вода и отопление','Снижают риск болезни',()=>pipes())
 }
 function homes(){
  if(!own())return accept()
  const b=shell('Жильё',2),t=cur(),a=E.stats(t,s)
  myLots(b,false)
  group(b,'Свой участок')
  buildOption(b,39,'Фундамент, стены, отделка и мебель')
  group(b,'Квартиры в продаже')
  const homes=t.lots.flatMap(([v,l],i)=>v===1&&l===1&&!t.properties?.[i]&&a.gates[i]>=0?[i]:[])
  if(!homes.length)hint(b,'Свободных квартир нет. Можно построить одноэтажный жилой дом из городского бюджета.')
  for(const i of homes.slice(0,16))line(b,'key',addr(i),'Меблированная · '+(a.electric.served[i]?'есть свет':'нужно питание'),()=>flat(i),money(32),'flat'+i)
  if(!homes.length)buildOption(b,1,'Новое жильё для города')
 }
 function flat(i){
  const b=shell('Квартира № '+(i+1),null,homes)
  hint(b,'Отдельная квартира в жилом доме. Соседи сохранят жильё. Можно менять комнаты и мебель, габариты останутся прежними.')
  tap(b,'Купить за '+money(32),()=>post('mayorFlat',i,null,()=>refresh(i,()=>property(i))),'cdPrimary','buyFlat')
  locate(b,i)
 }
 function sites(k){
  const lifeBuy=life.personal(k),t=cur(),a=E.stats(t,s)
  const back=k===39||k===1?homes:k===36||k===7?medical:k===37||k===38||k===15||k===17?()=>pipes(E.pipes.source.indexOf(k)):trades
  const b=shell(E.types[k][0],null,back)
  const cost=E.price(t,k,0),list=life.suggest(t,k,a)
  facts(b,[[lifeBuy?'Личные деньги':'Казна',money(lifeBuy?purse().wallet:t.cash)],['Цена',money(cost)]])
  if(!list.length){hint(b,'Нет свободного места вдоль улицы. Продли дорогу или выбери другой город.');return}
  group(b,'Участки с дорогой')
  let pick=list[0]
  const row=node(b,'cdLots')
  const label=node(b,'cdHint')
  const primary=tap(b,'',()=>post('build',pick.i,k,()=>lifeBuy?property(pick.i):industry(pick.i)),'cdPrimary','construct')
  function draw(){
   ;[...row.children].forEach((n,j)=>n.classList.toggle('on',list[j]===pick))
   label.textContent=(pick.wide?'Просторный участок':'Компактный участок')+' · '+(pick.near?'Линия электропередачи рядом':'Потребуется провести свет')
   primary.textContent='Построить на № '+(pick.i+1)+' за '+money(cost)
  }
  for(const q of list)tap(row,'№ '+(q.i+1),()=>{pick=q;draw()})
  draw()
  if(!StreetPlay.state)tap(b,'Осмотреть участок на карте',()=>showLot(pick.i),'cdSoft')
  if(lifeBuy&&purse().wallet<cost)line(b,'job','Взять смену','Не хватает '+money(cost-purse().wallet),jobs)
 }
 function showLot(i){
  dlg.close()
  if(StreetPlay.state)StreetPlay.close()
  if(!current())district(currentCell)
  if(!current()?.lots[i])return
  selected=i;following=-1;highlight(i)
  fly(globalPoint(currentCell,current().lots[i].v).normalize(),580)
  note('Участок № '+(i+1)+' · коснись его на карте')
 }
 function refresh(i,after){
  const revisit=here(i)
  if(revisit)Rooms.teardown()
  rebuild()
  if(revisit&&cur().lots[i][0])StreetPlay.visit(i)
  after()
 }
 function toBoxes(i){
  if(here(i)){dlg.close();return}
  if(StreetPlay.state)return route(i)
  dlg.close();StreetPlay.visit(i)
 }
 function locate(b,i,txt='Войти в здание',primary=true){
  if(here(i))return
  if(StreetPlay.state){
   tap(b,icon('pin')+'Отметить на мини-карте',()=>route(i),'cdSoft','pin')
  }else{
   const r=node(b,'cdPair')
   tap(r,icon('key')+txt,()=>{dlg.close();StreetPlay.visit(i)},primary?'cdPrimary':'cdSoft','visit')
   tap(r,icon('pin')+'На карте',()=>showLot(i),'','map')
  }
 }
 function power(b,i,a,after){
  if(a.gates[i]<0){hint(b,'Для работы восстанови дорогу.');return}
  if(a.electric.served[i])return
  const q=E.wirePlan(cur(),s,i,'tap',a.electric)
  if(q)tap(b,icon('bolt')+'Подвести свет · '+money(q.cost)+' из казны',()=>post('feeder',i,'tap',after),'cdPrimary','power')
  else hint(b,'Нет электричества. Проверь мощность ветростанций и соединение с кварталом.')
 }
 function industry(i){
  const t=cur(),[k,l]=t.lots[i],a=E.stats(t,s),x=t.workshop||{},c=E.pipes.source.indexOf(k)
  const b=shell(addr(i),null,k===36||k===7?medical:c>=0?()=>pipes(c):trades)
  const again=()=>industry(i)
  facts(b,[['Уровень',l+' из 4'],['В казне',money(t.cash)],['Свет',a.electric.served[i]?'Есть':'Нет']])
  power(b,i,a,again)
  if(k===35){
   hint(b,'За день на этом участке можно добыть до '+l*3+' барр. нефти и произвести '+l*10+' л бензина. Местное топливо дешевле привозного.')
   facts(b,[['В городе за день','+'+(x.lastOil||0)+' барр.'],['Бензин','+'+(x.lastFuel||0)+' л'],['Запас',(x.petrol||0)+' л']])
  }
  if(k===36){
   hint(b,'До '+l*4+' упаковок в день. Лекарства покупают заболевшие жители по 1 ◈. Запас в городе — '+(x.pills||0)+'.')
   line(b,'pipe','Водоснабжение',a.utilities.service[0].served[i]?'Работает':'Нужно для производства',()=>pipes(0,i))
  }
  if(c>=0)line(b,'pipe',E.pipes.names[c],'Подключить район',()=>pipes(c,i))
  if(k===38)hint(b,'На входе магистральный газ. Собственные скважины приносят казне до 1 ◈ в день за дом за счёт попутного газа.')
  if(life.work[k])line(b,'job',life.work[k][0],'Работа за '+money(life.work[k][1]),()=>job(i))
  if(l<4)tap(b,'Улучшить · '+money(E.price(t,k,l)),()=>post('build',i,k,again),'cdSoft','upgrade')
  locate(b,i)
 }
 function property(i){
  if(!owner(i))return own()?main():accept()
  const t=cur(),f=t.properties[i],k=f.kind,l=t.lots[i][1],a=E.stats(t,s),trade=business(k)
  const b=shell(addr(i),trade?1:2,trade?trades:homes),again=()=>property(i)
  power(b,i,a,again)
  const crates=trade&&f.byHand&&f.boxed?.some(Boolean)
  if(trade){
   const result=f.gross-Math.floor(f.gross/8)-f.cost
   line(b,'chart','Отчёт по кассе',f.sales+' '+(f.sales%10===1&&f.sales%100!==11?'чек':f.sales%10>=2&&f.sales%10<=4&&(f.sales%100<12||f.sales%100>14)?'чека':'чеков')+' · за всё время',()=>report(i),sign(result),'report')
   if(purse().cargo||task?.kind==='pickup')delivery(b)
   const row=node(b,'cdPair')
   const q=f.queue[0],empty=!q&&!crates&&!f.stock.some(Boolean)
   tap(row,icon('meter')+'Касса · '+f.queue.length,()=>register(i),q?'cdPrimary':'cdSoft','checkout')
   tap(row,'Закупка и цены',()=>supply(i),empty?'cdPrimary':'cdSoft','stock')
   let msg=!f.open?'Закрыто':!life.ready(t,a,i)?'Нет питания или дороги':!f.stock.some(Boolean)?f.boxed?.some(Boolean)?'Коробки у входа. Возьми товар у синего табло и отнеси к стеллажу.':f.kind===34?'Резервуар пуст. Закажи бензин.':'Полки пусты. Закажи первую партию.':!q?'Пока нет заказов. Проверь цены или дождись утра.':esc(residentName(E.peopleOf(t)[q.n]))+' · '+life.goods[q.g]+' · '+money(q.bill)
   hint(b,msg)
   if(crates&&!q)tap(b,icon('bag')+(here(i)?'К коробкам':'Выложить товар'),()=>toBoxes(i),'cdPrimary','toCrates')
   const status=node(b,'cdPair')
   for(const [field,action,label] of [['open','mayorOpen',f.open?'Открыто':'Закрыто'],['auto','mayorAuto',f.auto?'Нанят кассир':'Лично на кассе']]){
    const el=tap(status,'<i class="cdDot"></i>'+label,()=>post(action,i,!f[field],again),f[field]?'on':'',field)
    el.setAttribute('aria-pressed',String(f[field]))
   }
   hint(b,f.auto?'Кассир обслужит утреннюю очередь за 1 ◈ с чека.':'Обслуживай посетителей по одному или найми кассира.')
  }else facts(b,[['Площадь',Math.round(f.plan.w*f.plan.h*book.unit**2)+' м²'],['Мебель',f.plan.items.length],['Уровень',l]])
  locate(b,i,'Войти в здание',!trade)
  line(b,'grid','План и мебель',k===1?'Отделка и обстановка':'Стены, размеры и обстановка',()=>design(i),'','design')
  line(b,'pipe','Коммуникации',a.utilities.service.map((q,j)=>q.served[i]?E.pipes.names[j]:'').filter(Boolean).join(' · ')||'Посмотреть подземные сети',()=>pipes(0,i))
  if(k!==1){
   group(b,'Облик здания')
   const row=node(b,'cdPair')
   ;['01','02','03'].forEach((name,v)=>tap(row,'Фасад '+name,()=>post('mayorFacade',i,v,()=>refresh(i,again)),v===f.style?'on':'','facade'+v).disabled=f.style===v)
   if(l<4)tap(b,'Улучшить до '+(l+1)+' ур. · '+money(E.price(t,k,l)),()=>post('build',i,k,again),'cdSoft','upgrade')
  }
  tap(b,'Продать недвижимость',()=>{
   const r=shell('Продажа',null,again)
   hint(r,addr(i)+'. Отделка и обстановка будут потеряны.'+(trade?' Сначала нужно распродать остатки.':''))
   tap(r,'Продать за '+money(k===1?16:Math.floor(E.types[k][1]*l*.5)),()=>post('mayorSell',i,null,()=>refresh(i,trade?trades:homes)),'cdDanger','confirmSell')
   tap(r,'Отмена',again,'cdSoft')
  },'cdQuiet','sell')
 }
 function report(i,selected=cur().day){
  if(!owner(i))return main()
  const t=cur(),f=t.properties[i],b=shell('Отчёт по кассе',null,()=>property(i),addr(i))
  const week=Array.from({length:7},(_,j)=>{
   const day=t.day+j-6
   const x=f.week?.find(x=>x.day===day)||{day,paid:0,checks:0,wages:0,tax:0,goods:0,units:[0,0,0,0]}
   return {...x,out:x.wages+x.tax+x.goods}
  })
  const total=key=>week.reduce((sum,x)=>sum+x[key],0)
  const paid=total('paid'),spent=total('out')
  facts(b,[['Выручка',money(paid)],['Расходы',money(spent)],['Итог за 7 дней',sign(paid-spent)]])
  const graph=node(b,'cdWeek'),peak=Math.max(1,...week.flatMap(x=>[x.paid,x.out]))
  graph.setAttribute('aria-label','Выручка и расходы в монетах по дням')
  node(b,'cdKey','<span>Выручка</span><span>Расходы</span>')
  const details=node(b,'cdItem')
  const select=x=>{
   for(const btn of graph.children)btn.setAttribute('aria-pressed',String(btn.dataset.day===String(x.day)))
   details.replaceChildren()
   node(details,'cdItemHead','<strong>День '+x.day+(x.day===t.day?' · сегодня':'')+'</strong><b>'+sign(x.paid-x.out)+'</b>')
   facts(details,[['Закупки',money(x.goods)],['Кассир',money(x.wages)],['Налог',money(x.tax)]])
   const sold=x.units.flatMap((n,k)=>n?[life.goods[k]+' × '+n+(k===3?' л':'')]:[])
   hint(details,sold.length?'Продажи на '+money(x.paid)+' · '+sold.join(' · '):'В этот день ещё нет чеков.')
  }
  for(const x of week){
   const mark=v=>'<i style="height:'+(v?Math.max(4,Math.round(100*v/peak)):0)+'%"></i>'
   const el=tap(graph,'<span>'+mark(x.paid)+mark(x.out)+'</span><small>'+(x.day<=0?'·':x.day)+'</small>',()=>select(x))
   el.disabled=x.day<=0;el.dataset.day=x.day
   el.title='День '+x.day+' · '+money(x.paid)+' / '+money(x.out)
   el.setAttribute('aria-label',el.title)
  }
  select(week.find(d=>d.day===selected)??week.at(-1))
  group(b,'С открытия')
  facts(b,[['Выручка',money(f.gross)],['Налог',money(Math.floor(f.gross/8))],['Чеки',f.sales]])
  hint(b,'Итог учитывает закупки, доставку, кассира и налог. Покупка помещения и мебель проходят через личный кошелёк.')
  tap(b,'Товары и цены',()=>supply(i),'cdSoft','toStock')
 }
 // A physical order is settled by the shared simulation. The display price
 // and purchase revision are captured when the customer looks at the shelf.
 const offer=(t,f,m,g)=>({g,kind:f.kind,price:f.owner===uid?0:f.price[g],day:t.day,sale:f.sales,rev:m.bagRev||0})
 function shopping(i,message=''){
  const t=cur(),f=t.properties?.[i],m=purse(),l=StreetPlay.state
  if(!m||!f||!business(f.kind))return accept()
  const fuel=f.kind===34,mine=owner(i)
  if(fuel&&mine)return car()
  if(fuel?!closeTo(l,i):!here(i)){dlg.close();return}
  const b=shell(fuel?'У колонки':mine?'Взять с полки':'Покупки',null,mine?()=>supply(i):null,addr(i))
  const ready=life.ready(t,E.stats(t,s),i),count=life.bagSize(m)
  if(fuel){
   facts(b,[['В баке',m.fuel.toFixed(2)+' л'],['Бензин','АИ-95'],['На АЗС',f.stock[3]+' л']])
  }else{
   facts(b,[['Хлеб',m.bag?.[0]||0],['Фрукты',m.bag?.[1]||0],['Кофе',m.bag?.[2]||0]])
   group(b,'В пакете · '+count+' / '+life.bagLimit)
  }
  if(message)hint(b,esc(message))
  const reason=!ready?'Точка сейчас закрыта.':fuel&&m.fuel>40?'В баке нет места для пяти литров.':!fuel&&count>=life.bagLimit?'Пакет полон. Угости кого-нибудь в своём городе.':''
  if(reason)hint(b,reason)
  for(const g of fuel?[3]:[0,1,2]){
   const wanted=offer(t,f,m,g),enough=f.stock[g]>=(fuel?5:1),price=wanted.price
   const info=!enough?'Распродано':m.wallet<price?'Не хватает '+money(price-m.wallet):fuel?'Заправить машину':'На полке · '+f.stock[g]
   const action=line(b,fuel?'pump':g===2?'cup':'bag',fuel?'Бензин · 5 л':life.goods[g],info,async()=>{
    if(action.disabled||pendingTicket===serial)return
    if(fuel?!closeTo(l,i):!here(i)){dlg.close();return}
    const stamp=serial
    action.disabled=true
    const ok=await post('counterSale',i,wanted)
    if(stamp!==serial||!dlg.open||id!==openId)return
    if(!ok){shopping(i,dlg.querySelector('.warning')?.textContent||'Заказ не проведён. Сверь цену и остаток.');return}
    WorldAudio.play(fuel?'gas':mine?'click':'till')
    shopping(i,fuel?'В баке ещё пять литров.':life.goods[g]+' · в пакете'+(price?' · списано '+money(price):''))
   },price?money(price):'Взять','take'+g)
   action.disabled=!!reason||!enough||m.wallet<price
  }
  if(!fuel){
   hint(b,mine?'Товар уйдёт с полки без выручки. Угостить соседей можно из записной книжки.':'Владельцу поступят деньги. Продукты можно подарить соседям в своём городе.')
   if(mine&&count)tap(b,'Угостить соседей',()=>gifts(),'cdSoft','share')
  }
  tap(b,fuel?'Продолжить путь':'Вернуться в зал',()=>dlg.close(),'cdPrimary','backToShop')
 }
 function gifts(g=-1,message='',page=0){
  const t=cur(),m=purse()
  if(!own()||!m)return accept()
  const b=shell('Угостить соседей',null,main,'Пакет · '+life.bagSize(m)+' / '+life.bagLimit)
  if(message)hint(b,esc(message))
  if(!life.bagSize(m)){
   hint(b,'В пакете пусто. Продукты можно взять в своей лавке или купить в гостях.')
   tap(b,'Вернуться',main,'cdPrimary','finishGift')
   return
  }
  const row=node(b,'cdPair')
  for(let a=0;a<3;a++)if(m.bag[a]){
   if(!(m.bag[g]>0))g=a
   tap(row,life.goods[a]+' × '+m.bag[a],()=>gifts(a),a===g?'on':'','treat'+a)
  }
  // Before the first payday residents have no recorded meal or housing
  // history yet. Match the initial street addresses, never invent hunger.
  const people=E.peopleOf(t),homes=[]
  if(people.some(p=>p.home==null)){
   const net=E.network(t)
   t.lots.forEach(([k,level],i)=>{
    if(net.access[i])for(let j=0;j<E.types[k][3]*level&&homes.length<people.length;j++)homes.push(i)
   })
  }
  const neighbours=people.map((p,n)=>({p,home:p.home??homes[n],order:(Math.imul(p.identity+1,2654435761)+Math.imul(t.day+t.id,2246822519))>>>0}))
   .filter(({p})=>!(p.treat?.city===t.id&&p.treat.day===t.day)&&(g!==2||p.age>=18))
   .sort((a,b)=>Number(b.p.meal===false)-Number(a.p.meal===false)||a.order-b.order)
  hint(b,!neighbours.length?'Сегодня больше некому предложить это угощение.':g===2?'Предложи взрослому соседу кофе.':neighbours[0].p.meal===false?'Первыми показаны соседи без обеда. Угостить каждого можно раз в день.':'Выбери соседа. Каждого можно угостить один раз в день.')
  const pages=Math.ceil(neighbours.length/8)
  page=Math.max(0,Math.min(pages-1,page))
  for(const {p,home} of neighbours.slice(8*page,8*page+8)){
   const name=residentName(p),args={g,rev:m.bagRev},key=E.socialKey(p)
   const info=(home>=0?'Дом № '+(home+1):home===-1?'В поиске жилья':'Житель города')+(p.meal===false?' · без обеда':'')
   line(b,'mayor',esc(name),info,()=>post('mayorShare',key,args,()=>{
    WorldAudio.play('click')
    dlg.scrollTop=0;gifts(g,name+' · угощение вручено',page)
   }),'Подарить','give'+p.identity)
  }
  if(pages>1){
   const go=n=>{dlg.scrollTop=0;gifts(g,'',n)}
   const control=node(b,'cdPair')
   tap(control,'← Назад',()=>go(page-1),'cdQuiet','priorGuests').disabled=page===0
   tap(control,'Дальше · '+(page+1)+' / '+pages+' →',()=>go(page+1),'cdSoft','moreGuests').disabled=page===pages-1
  }
 }
 function supply(i,counts=[],receipt=null){
  const t=cur(),a=E.stats(t,s),f=t.properties[i],again=()=>supply(i,counts)
  const b=shell('Товары и цены',null,()=>property(i),addr(i))
  if(receipt){
   const {qty,g,cost}=receipt
   const info=life.goods[g]+' · '+qty+(g===3?' л':' шт.')+' за '+money(cost)
   const hand=f.byHand&&g!==3
   line(b,hand?'bag':'meter',hand?'К коробкам у входа':f.queue.length?'К кассе · '+f.queue.length:'Поставка принята',info,()=>hand?toBoxes(i):register(i),'','arrived')
  }
  if(purse().cargo||task?.kind==='pickup')delivery(b)
  if(f.kind===33){
   const toggle=node(b,'cdPair')
   for(const [label,hand] of [['Автовыкладка',false],['Выложу сам',true]]){
    const el=tap(toggle,label,()=>post('mayorPacking',i,hand,again),!!f.byHand===hand?'on':'',hand?'manual':'automatic')
    el.setAttribute('aria-pressed',String(!!f.byHand===hand))
   }
   if(f.byHand)hint(b,'Повернись к двери. Слева на стене синее табло. Возьми там коробку и отнеси к стеллажу. Кольцо на плане покажет путь.')
  }
  for(const g of f.kind===33?[0,1,2]:[3]){
   const price=f.price[g],src=life.source(t,a,g),stock=life.stored(f,g),cap=life.capacity(t,i,g)
   const pack=life.pack[g],u=g===3?' л':' шт.'
   const item=node(b,'cdItem')
   const row=node(item,'cdItemHead','<strong>'+life.goods[g]+'</strong><span>'+stock+' / '+cap+u+'</span>')
   node(item,'cdGauge','<i style="width:'+stock*100/cap+'%"></i>')
   if(f.byHand)hint(item,'На полках '+f.stock[g]+' · в коробках '+(f.boxed?.[g]||0))
   const counter=node(item,'cdCounter','<small>Цена за '+(g===3?'5 л':'шт.')+'</small>')
   for(const v of [-1,1]){
    const el=tap(counter,v<0?'−':'+',()=>post('mayorPrice',i,{g,v:price+v},again),'','price'+g+(v>0?'plus':'minus'))
    el.disabled=price+v<2||price+v>8
    if(v<0)node(counter,'',money(price),'b')
   }
   if(src){
    const select=node(item,'cdPacks')
    select.setAttribute('role','group');select.setAttribute('aria-label','Партия · '+life.goods[g])
    const options=[]
    for(let n=1;n<=life.maxPacks;n++){
     const label=n*pack+u
     const option=tap(select,label,()=>{counts[g]=n;draw()},'','pack'+g+'x'+n)
     option.setAttribute('aria-label',life.goods[g]+' · '+label)
     options.push(option)
    }
    const origin=node(item,'cdVendor')
    const totals=node(item,'cdEstimate')
    const ways=node(item,'cdPair cdShipping')
    function draw(){
     const count=counts[g]||1
     const send=life.quote(t,purse(),a,i,g,count,'courier')
     const take=life.quote(t,purse(),a,i,g,count,'pickup')
     options.forEach((el,j)=>el.setAttribute('aria-pressed',String(j+1===count)))
     origin.textContent=addr(src.i)+(send.vendor?' · '+(!send.local?'привозной':send.local===count?'местный':'часть местная'):'')
     totals.replaceChildren();ways.replaceChildren()
     if(!send.vendor||send.error&&take.error){
      totals.textContent=take.error||send.error
      totals.classList.add('negative')
      return
     }
     totals.classList.remove('negative')
     totals.innerHTML='<span>Если продать всё</span><b>'+money(send.paid)+'</b><span>Налог</span><b>'+money(send.tax)+'</b>'+(send.wages?'<span>Кассир</span><b>'+money(send.wages)+'</b>':'')
     for(const [q,mode] of [[send,'courier'],[take,'pickup']]){
      const ship=mode==='courier'
      const title=ship?'Курьер':'Забрать'
      const gain=q.error||('Итог '+sign(q.expected))
      const params={g,count,from:q.vendor.i,total:q.total,rev:q.rev,mode}
      const order=tap(ways,'<span>'+title+' · '+money(q.total)+'</span><small>'+esc(gain)+'</small>',()=>{
       if(!ship)return route(q.vendor.i,'pickup',{to:i,g,count,quoted:q.total})
       post('mayorOrder',i,params,()=>{counts[g]=1;supply(i,counts,{qty:q.qty,g,cost:q.total})})
      },ship?'cdPrimary':'cdSoft',(ship?'order':'pickup')+g)
      order.disabled=!!q.error
      order.classList.toggle('negative',!q.error&&q.expected<0)
      order.setAttribute('aria-label',title+' · '+money(q.total))
      order.title=q.error||'После закупки, налога и оплаты кассира при полной продаже по текущей цене'
     }
    }
    draw()
   }else hint(item,g===3?'Нужен склад или нефтепромысел с бензином.':'Нужен работающий склад. Проверь дорогу и питание.')
   if(t.lots[i][1]>=2){
    const on=!!(f.repeat&(1<<g))
    const el=tap(item,'<i class="cdDot"></i>Автозаказ · '+(on?'Вкл':'Выкл'),()=>post('mayorRepeat',i,{g,on:!on},again),on?'on':'','repeat'+g)
    el.setAttribute('aria-pressed',String(on))
    el.setAttribute('aria-label','Автозаказ · '+life.goods[g])
   }
  }
  hint(b,'Итог показывает, сколько останется после закупки, налога и оплаты кассира, если продать всю партию по этой цене. Спрос и бензин для поездки считаются отдельно.')
  hint(b,t.lots[i][1]<2?'Со второго уровня можно включить регулярную доставку каждого товара.':'Автозаказ привозит одну партию в день при остатке до половины партии. Только в открытое заведение. В кошельке останется минимум 10 ◈.')
  if(f.byHand&&f.boxed?.some(Boolean))locate(b,i,'Выложить товар')
  if(!life.source(t,a,0)&&!t.lots.some(([k])=>k===12))buildOption(b,12,'Склад для поставок')
  tap(b,'Перейти к кассе',()=>register(i),'cdSoft','cashier')
  if(f.kind===33&&here(i))tap(b,icon('bag')+'Взять с полки',()=>shopping(i),'cdSoft','personal')
  if(f.withdrawn)hint(b,'Взято для себя · '+f.withdrawn+' шт. без продажи')
 }
 async function ring(i,key){
  if(!owner(i))return accept()
  const f=cur().properties[i],q=f.queue?.[0]
  const live=Rooms.active?.K?.line
  if(!q||here(i)&&(!live?.waiting||E.socialKey(live.person)!==q.key)){
   if(dlg.open)register(i)
   else Rooms.active?.post('Подожди покупателя у кассы')
   return
  }
  if(key!=null&&key!==q.key){register(i);return}
  const m=purse(),before=m.wallet
  if(await act('mayorServe',i,q.key)){
   WorldAudio.play('till')
   if(live)live.waiting=false
   if(dlg.open)register(i,{g:q.g,value:purse().wallet-before})
   else Rooms.active?.post(life.goods[q.g]+' · '+sign(purse().wallet-before))
  }else if(dlg.open)register(i)
 }
 function register(i,receipt){
  const t=cur(),f=t.properties[i],q=f.queue[0]
  const b=shell('Касса',null,()=>property(i),addr(i))
  if(receipt)node(b,'cdPaid',icon('meter')+'<strong>'+(f.sales===1?'Первая продажа':'На счёт')+' · '+life.goods[receipt.g]+'</strong><b>'+sign(receipt.value)+'</b>')
  facts(b,[['Очередь',f.queue.length],['Выручка',money(f.gross)],['Чеки',f.sales]])
  if(q){
   const v=E.peopleOf(t)[q.n]
   node(b,'cdTicket','<small>Заказ · '+esc(residentName(v))+'</small><strong>'+life.goods[q.g]+' × '+q.qty+(q.g===3?' л':'')+'</strong><span>К оплате '+money(q.bill)+'</span>')
   if(here(i)&&!Rooms.active.K?.line?.waiting)tap(b,'Вернуться к прилавку',()=>dlg.close(),'cdPrimary','wait')
   else tap(b,'Принять '+money(q.bill),()=>ring(i,q.key),'cdPrimary','serve')
  }else hint(b,f.stock.some(Boolean)?'Сейчас нет покупателей. Проверь цену, свет и режим работы.':'Товар закончился. Время сделать заказ.')
  tap(b,'Заказать товар',()=>supply(i),'cdSoft')
  if(f.receipts.length)group(b,'Чеки · день / оплачено / на счёт')
  for(const [d,n,g,paid,net] of f.receipts){
   node(b,'cdTx','<span>'+life.goods[g]+(n<0?' · гость':'')+'<small>День '+d+' · оплачено '+money(paid)+'</small></span><b class="cdIn">'+sign(net)+'</b>')
  }
  hint(b,'Каждые 8 ◈ выручки дают 1 ◈ налога городу.')
 }
 const pay=i=>life.work[cur().lots[i][0]][1]+Math.min(4,Math.floor(purse().shifts/5))
 function jobs(){
  const b=shell('Смены',null,main),t=cur(),a=E.stats(t,s)
  hint(b,purse().worked===(s.epoch||0)?'Сегодня ты уже отработал смену. Загляни завтра.':'Одна смена в день. Опыт повышает оплату каждые пять смен.')
  const work=[]
  t.lots.forEach(([k],i)=>{if(life.work[k]&&a.gates[i]>=0&&a.electric.served[i])work.push(i)})
  work.sort((x,y)=>pay(y)-pay(x))
  for(const i of work)line(b,'job',addr(i),life.work[t.lots[i][0]][0],()=>job(i),'+'+money(pay(i)),'work'+i)
  if(!work.length){hint(b,'Нет работающих предприятий. Проверь дорогу и электричество.');buildOption(b,2,'Работа на ферме')}
 }
 const shifts={
  2:['Выбрать спелые плоды','Собрать в ящик','Отвезти на весы'],
  5:['Смолоть зёрна','Сварить эспрессо','Взбить молоко','Подать чашку'],
  11:['Сверить накладную','Распаковать ящик','Поставить на полку'],
  12:['Открыть ворота','Взвесить груз','Принять палету','Поставить штамп'],
  18:['Замесить тесто','Дать подняться','Испечь хлеб','Упаковать'],
  19:['Выбрать ствол','Распилить','Сложить в штабель'],
  35:['Остановить насос','Смазать шарнир','Запустить привод','Снять показания'],
  36:['Принять партию','Сверить сроки','Разложить по шкафам']
 }
 function job(i){
  if(!own())return accept()
  const t=cur(),[k]=t.lots[i],a=E.stats(t,s)
  if(!life.work[k])return jobs()
  const b=shell(addr(i),null,jobs),salary=pay(i),stages=shifts[k]
  if(task?.i===i||purse().cargo)delivery(b)
  group(b,life.work[k][0]+' · +'+money(salary))
  if(!a.electric.served[i]||a.gates[i]<0){power(b,i,a,()=>job(i));return}
  if(purse().worked===(s.epoch||0)){hint(b,'Оплаченная смена на сегодня уже была.');return}
  if(!here(i)||Rooms.active.level!==1){
   hint(b,'Зайди на первый этаж. Найди планшет у входа или открой «Мэр» в здании.')
   locate(b,i,'К работе')
   return
  }
  let stage=0
  const gauge=node(b,'cdGauge','<i></i>'),text=hint(b,'Выбери первое действие.')
  gauge.setAttribute('role','progressbar')
  gauge.setAttribute('aria-label','Шаги смены')
  gauge.setAttribute('aria-valuemax',String(stages.length))
  function progress(){
   gauge.firstElementChild.style.width=stage/stages.length*100+'%'
   gauge.setAttribute('aria-valuenow',String(stage))
  }
  progress()
  const row=node(b,'cdSteps')
  const order=stages.map((v,j)=>j)
  let seed=t.day+i+purse().shifts
  for(let j=order.length-1;j>0;j--){seed=Math.imul(seed,1664525)+1013904223;const key=(seed>>>0)%(j+1);[order[key],order[j]]=[order[j],order[key]]}
  for(const j of order){
   const step=tap(row,stages[j],async()=>{
    if(!here(i)||Rooms.active.level!==1||lock)return
    if(j!==stage){text.textContent='Сначала нужно '+stages[stage].toLowerCase()+'.';return}
    WorldAudio.play('stepJob');stage++
    progress()
    step.disabled=true;step.textContent='✓ '+stages[j]
    text.textContent=stage===stages.length?'Смена окончена.':'Готово '+stage+' из '+stages.length+'. Что дальше?'
    if(stage===stages.length){
     if(await post('mayorShift',i,null,()=>{
      row.replaceChildren();text.textContent='Получено '+money(salary)+' · всего смен '+purse().shifts
      tap(row,'Продолжить прогулку',()=>dlg.close(),'cdPrimary','finished');tap(row,'К делам мэра',main,'cdSoft')
     }))WorldAudio.play('till')
     else if(step.isConnected){
      stage--;progress();step.disabled=false;step.textContent=stages[j]
      text.textContent='Смена не оплачена. Попробуй последний шаг ещё раз.'
     }
    }
   },'cdSoft','step'+j)
  }
 }
 function distance(l,i,car=false){
  if(!l?.ready||l.id!==id)return Infinity
  const loc=car?l.car:l.driving?l.car:l.player,v=l.d.lots[i]?.v
  if(!loc||!v)return Infinity
  const pump=cur().lots[i]?.[0]===34
  if(pump){
   let d=Infinity
   for(const f of l.district.fixtures)if(f.kind==='dispenser'&&f.site.i===i)d=Math.min(d,Math.hypot(loc.x-f.x,loc.z-f.z))
   if(d<Infinity)return d*StreetUnits.metres
  }
  return StreetUnits.metres*Math.hypot(loc.x-v.x,loc.z-v.z)
 }
 function closeTo(l,i){
  return !!l?.ready&&l.id===id&&!!l.car&&Math.abs(l.speed||0)<StreetUnits.local(.65)&&distance(l,i,true)<(cur().lots[i]?.[0]===34?12:28)&&(l.driving||here(i)||distance(l,i)<24)
 }
 // The physical encounter is captured at 120 Hz. Only send one signed
 // impact for that encounter, including when a fuel report is in flight.
 const dents=[]
 let reporting=false
 const preview={}
 const damage=()=>life.condition(purse()||preview)
 async function flushDamage(){
  if(reporting)return
  reporting=true
  try{
   while(dents.length){
    if(lock){await new Promise(resolve=>setTimeout(resolve,35));continue}
    const q=dents[0],m=purse()
    if(!m||q.uid!==uid||m.home!==q.home||damage().wear>=100){dents.shift();continue}
    // Keep the same revision even after a lost response. A retry must
    // never apply an impact to a newly repaired car.
    q.rev??=damage().revision
    const ok=await send({id:q.home,op:'mayorImpact',n:q.km,k:q.rev})
    if(!ok&&online&&!q.retried&&damage().revision===q.rev){
     q.retried=true
     await new Promise(resolve=>setTimeout(resolve,300))
     continue
    }
    dents.shift()
   }
  }finally{
   reporting=false
   // The driver can open the workshop before the LAN response arrives.
   if(dlg.open&&openId===id&&dlg.querySelector('.cdBodywork[data-waiting]')){
    const warning=dlg.querySelector('.warning')
    car()
    if(warning)dlg.prepend(warning)
   }
  }
 }
 function accident(km){
  if(!life.impact(km)||damage().wear>=100)return false
  const m=purse()
  if(!m)life.dent(preview,km)
  else{
   dents.push({uid,home:m.home,km})
   flushDamage()
  }
  return true
 }
 function inspectHit(hit,label){
  const b=shell(label,null,car,'Осмотр кузова')
  const frame=node(b,'cdStage')
  const canvas=node(frame,'cdPreview','','canvas')
  canvas.width=handheld?672:960;canvas.height=canvas.width/2;canvas.tabIndex=0
  canvas.setAttribute('aria-label','Осмотреть кузов. Веди пальцем или нажимай стрелки. Home вернёт к месту удара.')
  inspection=StreetPlay.inspectCar(canvas,hit)
  for(const [q,word] of [[-1,'Повернуть влево'],[1,'Повернуть вправо']]){
   const arrow=pic(frame,'arrow',word,()=>inspection.turn(q*Math.PI/6),'cdSpin')
   if(q<0)arrow.classList.add('left')
  }
  const zoom=tap(frame,'+',()=>{
   const close=inspection.zoom()
   zoom.textContent=close?'−':'+'
   zoom.setAttribute('aria-pressed',String(close))
   zoom.setAttribute('aria-label',close?'Показать целиком':'Приблизить место удара')
  },'cdSpin zoom','zoomHit')
  zoom.setAttribute('aria-label','Приблизить место удара')
  zoom.setAttribute('aria-pressed','false')
  tap(b,'К ремонту',car,'cdSoft','backToCar')
 }
 function damageMap(status,hits){
  const h=hits[hits.length-1],left=h.x>0,front=h.z>=0
  const label=Math.abs(h.x)<475?(front?'Передний бампер':'Задний бампер'):
   Math.abs(h.z)<492?(left?'Левая дверь':'Правая дверь'):
   (left?'Левое':'Правое')+(front?' переднее':' заднее')+' крыло'
  // Top view. The nose points up and local +X is to the driver's left.
  const dots=hits.map(({x,z,loss},i)=>{
   const r=(3+Math.sqrt(loss)*.55).toFixed(1),cx=36-22*x/1000,cy=63-48*z/1000
   return '<g transform="translate('+cx+' '+cy+')" fill="'+(i===hits.length-1?'#ff9967':'#edc073')+'"><circle r="'+(Number(r)+4)+'" opacity=".25"/><circle r="'+r+'" stroke="#ffefcd" stroke-width="1.25"/></g>'
  }).join('')
  const svg='<svg viewBox="0 0 72 126" aria-hidden="true"><path d="M32 6L36 2 40 6" fill="none" stroke="#e5eaff" stroke-width="2"/><g stroke="#adbbdf" stroke-linejoin="round" stroke-width="1.5"><rect x="14" y="15" width="44" height="96" rx="11" fill="#52648b"/><path d="M20 39Q36 35 52 39L48 52H24ZM20 92L24 83H48L52 92Q36 96 20 92ZM18 47L22 56V79L18 85ZM54 47L50 56V79L54 85Z" fill="#192139"/><path d="M19 22H29M43 22H53" stroke="#ffe7ae" stroke-width="3"/><path d="M20 105H29M43 105H52" stroke="#ff907e" stroke-width="3"/></g>'+dots+'</svg>'
  node(status,'cdHit',svg+'<span><small>Последний удар</small><strong>'+label+'</strong>Эквивалент удара · '+Math.abs(h.km)+' км/ч</span>')
  if(StreetPlay.state?.car)tap(status,'Осмотреть в 3D',()=>inspectHit(h,label),'cdSoft','inspectHit')
 }
 function workshop(b,m){
  const c=damage(),h=100-c.wear
  const status=node(b,'cdBodywork','<div>'+icon('car')+'<strong>Кузов</strong><b>'+h+'%</b></div><meter min="0" low="36" high="69" optimum="100" max="100" value="'+h+'"></meter>')
  if(reporting||dents.length){
   status.dataset.waiting=''
   hint(b,'Сверяем с сервером…')
   return
  }
  if(!c.wear)return
  const used=m&&m.lastFix===(s.epoch||0)
  if(c.hits.length)damageMap(status,c.hits)
  hint(b,'Скорость до '+Math.round((39-.23*c.wear)*3.6)+' км/ч. При аварии деньги не списываются.')
  const fix=async mode=>{
   if(!m){preview.bodywork=null;dlg.close();WorldAudio.play('service');return}
   const view=serial
   if(!dlg.open||pendingTicket===view)return
   pendingTicket=view
   try{
    while(lock&&view===serial&&dlg.open)await new Promise(resolve=>setTimeout(resolve,40))
    if(view!==serial||!dlg.open)return
    if(await send({op:'mayorRepair',id:m.home,n:mode,k:c.revision})){
     WorldAudio.play('service')
     if(dlg.open&&serial===view)car()
    }
   }finally{if(pendingTicket===view)pendingTicket=null}
  }
  if(!m){tap(b,'Восстановить машину',()=>fix('free'),'cdPrimary','free');return}
  const cost=c.cost
  tap(b,'Ремонт из кошелька · '+cost+' ◈',()=>fix('workshop'),'cdPrimary','repair').disabled=m.wallet<cost
  tap(b,used?'Инструменты будут завтра':'Починить самому · +'+Math.min(24,c.wear)+'% бесплатно',()=>fix('tools'),'cdSoft','tools').disabled=!!used
 }
 function car(){
  if(!purse()){
   if(!damage().wear)return accept()
   const box=shell('Моя машина',null,null,'Пробная поездка')
   workshop(box,null);return
  }
  const b=shell('Моя машина',null,main),m=purse(),t=cur(),l=StreetPlay.state,a=E.stats(t,s)
  facts(b,[['Бак',m.fuel.toFixed(2)+' л'],['Пробег',((m.odometer||0)/1000).toFixed(2)+' км']])
  node(b,'cdGauge','<i style="width:'+m.fuel/45*100+'%"></i>')
  workshop(b,m)
  if(m.cargo||task?.kind==='pickup')delivery(b)
  if(!l)tap(b,'Выйти к машине',()=>{dlg.close();StreetPlay.open()},'cdPrimary','drive')
  else hint(b,l.driving?'Припаркуйся у колонки для заправки.':l.car?'На мини-карте машина отмечена буквой P. Подойди к двери и нажми «За руль».':'Машина осталась в другом городе.')
  if(task?.kind==='fuel')tap(b,'Убрать метку',()=>{cancelTask();dlg.close()},'cdSoft','finishRoute')
  group(b,'Заправить бак')
  for(const [n,f] of Object.entries(t.properties||{}))if(f.kind===34&&f.owner===uid){
   const i=+n,r=closeTo(l,i)&&life.ready(t,a,i)&&f.stock[3]>=5
   if(r)tap(b,addr(i)+' · 5 л за 2 ◈',()=>post('mayorFuel',i,null,()=>{if(task?.id===id&&task.kind==='fuel'&&task.i===i)cancelTask();car()}),'cdPrimary','fill')
   else line(b,'pump',addr(i),f.stock[3]+' л · '+(!life.ready(t,a,i)?'Не работает':f.stock[3]<5?'Нужна поставка':'Доедь до колонки'),()=>f.stock[3]<5?property(i):route(i,'fuel'))
  }
  tap(b,m.wallet<7&&m.fuel<=1?'Запросить аварийный литр':'Канистра · 5 л за 7 ◈',async()=>{if(own())return post('mayorFuel',-1,null,car);const view=serial;if(await send({op:'mayorFuel',n:-1,id:me().ids[0]})&&dlg.open&&view===serial)car()},'cdSoft','can').disabled=m.fuel>40
  if(l)tap(b,(l.windows?'Поднять':'Опустить')+' стёкла',()=>{l.windows=!l.windows;WorldAudio.play('glass');dlg.close()},'cdSoft','windows')
  line(b,'car','Гараж','Изменить цвет кузова',style)
 }
 function route(i,kind='pin',extra={}){
  if(purse()?.cargo){
   const b=shell('Груз в пути',null,main)
   hint(b,'Сначала отвези оплаченный груз.');delivery(b);return
  }
  const l=StreetPlay.state
  if(l?.shore)ShoreTrip.finish(l)
  cancelTask()
  task={id,i,kind,...extra}
  dlg.close()
  if(!StreetPlay.state)StreetPlay.open()
 }
 function resolve(){
  const q=purse()?.cargo
  if(q)return {id:q.id,i:q.to,kind:'unload',g:q.g,to:q.to}
  if(task&&task.id===id&&!cur().lots[task.i]?.[0])task=null
  if(task?.site&&townOf(task.id).lots[task.i]?.[0]!==task.site){
   cancelTask();note('Здание изменилось · выбери новый адрес')
  }
  return task
 }
 function delivery(b){
  const dest=resolve(),l=StreetPlay.state
  if(!dest||!['pickup','unload'].includes(dest.kind))return
  const {i,g,to,kind}=dest,pick=kind==='pickup'
  group(b,pick?'Самовывоз':'В багажнике')
  if(id!==dest.id){
   line(b,'pin',nameOf(dest.id),life.goods[g]+' · № '+(i+1),()=>{if(l)return tripCard(l,dest);dlg.close();travel(dest.id,320)})
   return
  }
  if(!owner(to)){task=null;return}
  const a=E.stats(cur(),s),m=purse()
  const count=pick?dest.count||1:Math.max(1,Math.round(m.cargo.qty/life.pack[g]))
  const order=pick?life.quote(cur(),m,a,to,g,count,'pickup'):null
  const src=pick?order.vendor:null
  if(pick&&src&&src.i!==i){task.i=src.i;return delivery(b)}
  const r=node(b,'cdItem')
  const qty=pick?count*life.pack[g]:m.cargo.qty
  node(r,'cdItemHead','<strong>'+life.goods[g]+' · '+qty+(g===3?' л':' шт.')+'</strong><span>'+addr(i)+'</span>')
  if(pick&&order.error){
   hint(r,order.error)
   if(count>1)tap(r,'Уменьшить до одной партии',()=>{task.count=1;task.quoted=null;navigate()},'cdSoft','smaller')
  }else if(closeTo(l,i)){
   if(pick&&dest.quoted!=null&&order.total!==dest.quoted)hint(r,'Цена изменилась. Было '+money(dest.quoted)+', сейчас '+money(order.total)+'.')
   const data=pick?{g,mode:kind,count,from:i,total:order.total,rev:order.rev}:{g,mode:kind,from:i}
   tap(r,pick?'Забрать за '+money(order.total):'Разгрузить',()=>post('mayorOrder',to,data,()=>{
    cancelTask()
    if(pick){dlg.close();note('Вези груз · '+addr(to))}
    else property(to)
   }),'cdPrimary',kind)
  }else{
   hint(r,pick?'Остановись у поставщика. К оплате '+money(order.total)+'.':'Остановись у своего здания с грузом. На АЗС подъезжай к колонкам.')
   tap(r,l?'Показать метку':'Выйти к машине',()=>{dlg.close();if(!l)StreetPlay.open()},'cdSoft')
  }
  if(pick)tap(r,'Отменить маршрут',()=>{cancelTask();property(to)},'cdQuiet')
 }
 function target(l){
  const q=resolve()
  if(!q||!l.d||!l.district)return
  if(q.id!==l.id)return Intercity.leg(l,q)
  l.itinerary=null
  let v=l.d.lots[q.i]?.v
  if(!v)return
  if(cur().lots[q.i]?.[0]===34){
   for(const f of l.district.fixtures)if(f.kind==='dispenser'&&f.site.i===q.i){v=f;break}
  }
  return {v,q}
 }
 // The moving map and the dashboard use one reverse shortest-path tree.
 // Keep only connected road centre lines. Extra fillets and exits in the
 // collision grid must not act as shortcuts through a bend or a back yard.
 function roadGuide(district,goal){
  const edges=district.roads.slice(0,district.mainCount).concat(district.tails||[]),graph=new Map()
  function point(p){
   if(!graph.has(p))graph.set(p,{p,arcs:[],len:Infinity,via:null,pending:false})
   return graph.get(p)
  }
  for(const e of edges){
   const a=point(e.a),b=point(e.b)
   a.arcs.push([b,e.len]);b.arcs.push([a,e.len])
  }
  function nearest(v){
   let best=Infinity,winner,t
   for(const r of edges){
    const x=v.x-r.a.x,z=v.z-r.a.z
    const m=Math.min(r.len,Math.max(0,x*r.ux+z*r.uz))
    const d=(x-r.ux*m)**2+(z-r.uz*m)**2
    if(d<best){winner=r;best=d;t=m}
   }
   return winner&&{e:winner,t,x:winner.a.x+t*winner.ux,z:winner.a.z+t*winner.uz,off:Math.sqrt(best)}
  }
  const end=nearest(goal),work=[]
  function put(node,len,via){
   if(node.len<=len+.000001)return
   node.len=len;node.via=via
   if(!node.pending){node.pending=true;work.push(node)}
  }
  if(end){
   put(graph.get(end.e.a),end.t,null);put(graph.get(end.e.b),end.e.len-end.t,null)
   for(let j=0;j<work.length;j++){
    const v=work[j]
    v.pending=false
    for(const [u,d] of v.arcs)put(u,v.len+d,v)
   }
  }
  return from=>{
   const p=nearest(from)
   if(!p||!end)return null
   const path=[p],a=graph.get(p.e.a),b=graph.get(p.e.b)
   let len
   if(p.e===end.e)len=Math.abs(p.t-end.t)
   else{
    const f=a.len+p.t,g=b.len+p.e.len-p.t
    if(!Number.isFinite(f+g))return null
    len=Math.min(f,g)
    for(let v=f<=g?a:b;v;v=v.via)path.push(v.p)
   }
   path.push(end)
   return {path,metres:Math.round((len+p.off+end.off)*StreetUnits.metres)}
  }
 }
 function trail(l,p,dest=target(l)){
  if(!dest||!l.ready||!l.district)return null
  const {q,v}=dest
  let g=l.guide
  if(!v)return null
  if(!g||g.district!==l.district||g.index!==q.i||g.goal!==v){
   g=l.guide={district:l.district,index:q.i,goal:v,solve:roadGuide(l.district,v)}
  }
  if(g.x!==p.x||g.z!==p.z){
   g.route=g.solve(p);g.x=p.x;g.z=p.z
  }
  return g.route
 }
 function directions(l){
  if(!l?.ready||l.shore||l.transition||dlg.open)return
  if(Rooms.active){
   if(task?.id===l.id&&task.kind==='pin'&&here(task.i))cancelTask()
   return
  }
  const dest=target(l)
  if(!dest){l.guidance=null;return}
  const {q,trip}=dest,range=!trip&&cur().lots[q.i]?.[0]===34?12:28
  const inRange=!trip&&q.kind!=='pin'&&(l.driving?distance(l,q.i,true)<range:closeTo(l,q.i))
  Wayfinder.advance(l,dest,()=>trail(l,l.car,dest),range,inRange)
 }
 function cancelTask(){
  task=null
  const l=StreetPlay.state
  if(l){l.guidance=null;l.guide=null;l.itinerary=null;l.hudAt=null;l.mapTime=-1}
 }
 function cities(term='',mine=false){
  const l=StreetPlay.state
  if(!l?.ready)return
  const b=shell('Другой город',null,()=>places(),'Навигатор')
  const input=node(b,'cdFind','','input')
  input.type='search';input.placeholder='Название города или его номер'
  input.setAttribute('aria-label','Поиск города');input.value=term
  const tags=node(b,'cdWays'),list=node(b,'cdPlaces')
  const all=tap(tags,'Все города',()=>{mine=false;show()},'','allCities')
  const owned=tap(tags,'Под управлением',()=>{mine=true;show()},'','myCities')
  owned.hidden=!me()?.ids?.some(n=>n!==l.id)
  if(owned.hidden)tags.hidden=true
  function show(limit=10){
   const query=input.value.trim()
   all.setAttribute('aria-pressed',String(!mine))
   owned.setAttribute('aria-pressed',String(mine))
   list.replaceChildren()
   const {count,list:rows}=Intercity.cities(l.d.c,query,limit,mine)
   if(!count){hint(list,'Нет совпадений. Введи часть названия или номер города.');return}
   group(list,(query?'Найдено · '+count:'Ближайшие города')+' · по прямой')
   for(const {c,metres} of rows){
    const road=l.d.exits[l.d.c.near.indexOf(c)]
    const detail=nation(c.r)+' · № '+c.id+(road?.length>1?' · прямой выезд':'')
    line(list,road?.length>1?'car':'pin',esc(nameOf(c.id)),detail,
     ()=>places(c.id,()=>cities(query,mine)),Intercity.length(metres),'city'+c.id)
   }
   if(rows.length<count)tap(list,'Ещё города',()=>show(limit+12),'cdSoft','moreCities')
  }
  input.oninput=()=>show();show()
 }
 function itinerary(b,plan){
  if(!plan){
   hint(b,'Нет сквозной автодороги. Проверь выезды или выбери город на этом материке.')
   return
  }
  const {ids}=plan,view=node(b,'cdItinerary')
  const back=node(view,'cdMapPlot','','canvas')
  back.width=840;back.height=224
  back.setAttribute('aria-hidden','true')
  const c=back.getContext('2d')
  const first=byId.get(ids[0]),last=byId.get(ids.at(-1)),path=ids.map(i=>byId.get(i))
  // Flatten the corridor in a frame aligned with the trip. Keep north
  // out of this schematic so that a north-south trip remains legible.
  const u=last.v.clone().sub(first.v).normalize(),w=first.v.clone().cross(u).normalize()
  const xyz=a=>[a.v.dot(u),a.v.dot(w)]
  const pts=path.map(xyz),xs=pts.map(v=>v[0]),ys=pts.map(v=>v[1])
  const x0=Math.min(...xs),y0=Math.min(...ys),h=Math.max(...ys)-y0
  const k=734/Math.max(.00001,Math.max(...xs)-x0),f=Math.min(k,134/Math.max(h,.00001))
  const xy=o=>{const [x,y]=xyz(o);return [53+(x-x0)*k,112+(y-y0-h*.5)*f]}
  const stroke=(colour,width)=>{c.strokeStyle=colour;c.lineWidth=width;c.stroke()}
  c.lineJoin='round';c.lineCap='round'
  c.beginPath()
  const seen=new Set(path)
  for(const a of path)for(const b of a.near){
   if(!a.roadLinks.has(b.id))continue
   c.moveTo(...xy(a));c.lineTo(...xy(b))
   if(!seen.has(b)){
    seen.add(b)
    for(const n of b.near)if(b.roadLinks.has(n.id)){c.moveTo(...xy(b));c.lineTo(...xy(n))}
   }
  }
  stroke('#b1c1f133',3)
  c.beginPath()
  for(const a of path)c.lineTo(...xy(a))
  stroke('#141e36',18);stroke('#ffce82',9)
  for(const a of path){
   const end=a===first||a===last
   if(!end&&ids.length>28)continue
   c.beginPath();c.arc(...xy(a),end?15:8,0,Math.PI*2)
   c.fillStyle=a===first?'#8fddf1':a===last?'#ffce82':'#161f35';c.fill()
   stroke(end?'#fff5db':'#ffce82',end?5:4)
  }
  const distance=Intercity.length(plan.metres)
  node(view,'cdTripSpan','<span>Между центрами</span><strong>≈ '+distance+'</strong>')
  const part=node(b,'cdStops')
  const stop=(n,label)=>node(part,'','<i></i><span>'+esc(nameOf(n))+'</span><small>'+label+'</small>')
  stop(ids[0],'Сейчас')
  if(ids.length>2)stop(ids[1],'Дальше')
  if(ids.length>3){
   const more=tap(part,'Ещё по пути · '+(ids.length-3),()=>{
    const row=node(part,'cdMoreStops',ids.slice(2,-1).map(i=>esc(nameOf(i))).join(' → '))
    more.replaceWith(row)
   },'cdQuiet','allStops')
  }
  stop(ids.at(-1),'Цель')
 }
 function depart(l,q,back){
  const b=shell('Поездка',null,back,nameOf(q.id))
  const t=townOf(q.id),plan=Intercity.plan(l,q.id)
  node(b,'cdWelcome',icon(symbol(q.site))+'<div><h3>'+esc(addr(q.i,t))+'</h3><p>'+esc(nameOf(q.id))+'</p></div>')
  if(plan)tap(b,icon('car')+(l.driving?'Начать поездку':'К машине'),()=>{
   if(townOf(q.id).lots[q.i]?.[0]!==q.site){note('Этот адрес изменился');back();return}
   route(q.i,q.kind,{id:q.id,site:q.site})
  },'cdPrimary','startTrip')
  itinerary(b,plan)
  if(!plan)tap(b,'Сменить город',()=>cities(),'cdSoft','cities')
 }
 function tripCard(l,q){
  const t=townOf(q.id),k=t.lots[q.i]?.[0],trip=Intercity.leg(l,q).trip
  const b=shell('Маршрут',null,null,nameOf(q.id))
  const paid=q.kind==='unload'
  const detail=paid?'Груз · '+life.goods[q.g]:q.kind==='pickup'?'К поставщику':nameOf(q.id)
  node(b,'cdWelcome',icon(k?symbol(k):'pin')+'<div><h3>'+esc(k?addr(q.i,t):'Адрес закрыт')+'</h3><p>'+esc(detail)+'</p></div>')
  itinerary(b,trip.v?trip:null)
  tap(b,'Продолжить путь',()=>dlg.close(),'cdPrimary','resumeRoute')
  if(paid){hint(b,'Оплаченный груз остаётся в машине до разгрузки.');return}
  const options=node(b,'cdPair')
  tap(options,'Другое место',()=>places(),'cdSoft','places')
  tap(options,'Убрать метку',()=>{cancelTask();dlg.close()},'cdSoft','finishRoute')
 }
 function places(city=id,back=null){
  const l=StreetPlay.state
  if(!l?.ready||Rooms.active||l.transition)return
  // Button handlers can pass a click event instead of an address.
  if(!Number.isSafeInteger(city))city=l.id
  const away=city!==l.id,t=away?townOf(city):cur(),a=E.stats(t,s),routeJob=resolve()
  const b=shell(away?nameOf(city):'Навигатор',null,away?back:null,away?'Выбери адрес':nameOf(id))
  if(routeJob&&['pickup','unload'].includes(routeJob.kind)){
   delivery(b)
   if(routeJob.kind==='unload'){hint(b,'Сначала отвези оплаченный груз. Он останется в багажнике даже при выходе из игры.');return}
  }
  if(!away)line(b,'car','Другой город','Поиск по всей планете',()=>cities(),'','cities')
  const tags=node(b,'cdWays')
  const input=node(b,'cdFind','','input')
  input.type='search';input.placeholder='Название или номер участка'
  input.setAttribute('aria-label','Поиск по городу')
  const list=node(b,'cdPlaces')
  const stops=[]
  for(let i=0;i<t.lots.length;i++){
   const k=t.lots[i][0]
   if(!k||!away&&!l.d.lots[i]?.v)continue
   const mine=t.properties?.[i]?.owner===uid,play=isPark(k),job=life.work[k],f=t.properties?.[i]
   // Council previews render starter roads before a player adopts the town.
   // Their empty gate table means access is assumed. Only -1 is a cut road.
   const connected=a.gates[i]!==-1,electric=a.electric.served[i]!==false
   let detail=play?'Прогулка':!connected?'Нет подъезда':!electric?'Нет света':job?job[0]:mine?'Мой адрес':k===1?'Жильё':k===3?'Электроэнергия':'Уровень '+t.lots[i][1]
   if(k===34&&f&&connected&&electric)detail=f.stock[3]+' л · '+(f.stock[3]>=5?'У колонки':'Ждут топливо')
   const iconKey=play?'sun':symbol(k)
   const info={i,k,mine,play,job,detail,iconKey,name:addr(i,t),direct:away?0:Math.round(distance(l,i))}
   stops.push(info)
  }
  stops.sort((x,y)=>x.direct-y.direct||x.i-y.i)
  const filters=[[away?'Все':'Рядом',()=>true],['Работа',x=>x.job],['Отдых',x=>x.play||x.k===5],['Мои',x=>x.mine]]
  const choices=[]
  let groupIndex=0
  const show=()=>{
   const term=input.value.trim().toLocaleLowerCase('ru').replace(/^№\s*/,'')
   for(const [i,btn] of choices)btn.setAttribute('aria-pressed',String(i===groupIndex))
   list.replaceChildren()
   const matches=stops.filter(x=>filters[groupIndex][1](x)&&(!term||(/^\d+$/.test(term)?String(x.i+1)===term:x.name.toLocaleLowerCase('ru').includes(term))))
   if(!matches.length){hint(list,'Здесь нет такого адреса. Измени поиск или категорию.');return}
   group(list,(away?'Адреса':'По прямой')+' · '+matches.length)
   let offset=0
   function more(){
    for(const x of matches.slice(offset,offset+12)){
     const kind=x.k===34&&purse()&&t.properties?.[x.i]?'fuel':'pin'
     const choose=()=>away?depart(l,{id:city,i:x.i,kind,site:x.k},()=>places(city,back)):route(x.i,kind)
     line(list,x.iconKey,x.name,x.detail,choose,away?'':x.direct+' м','go'+x.i)
    }
    offset+=12
    if(offset<matches.length){
     const next=tap(list,'Ещё места',()=>{next.remove();more()},'cdSoft')
    }
   }
   more()
  }
  for(const [i,[name,filter]] of filters.entries()){
   if(i&&!stops.some(filter))continue
   const btn=tap(tags,name,()=>{groupIndex=i;show()},'','category'+i)
   choices.push([i,btn])
  }
  input.oninput=show;show()
 }
 function routeCard(l,q){
  const b=shell('Маршрут',null),t=cur(),k=t.lots[q.i][0],g=l.guidance
  node(b,'cdWelcome',icon(isPark(k)?'sun':symbol(k))+'<div><h3>'+addr(q.i)+'</h3><p>'+esc(g?.title||'Ищу путь')+(g?.metres?' · '+g.metres+' м':'')+'</p></div>')
  if(q.kind==='fuel'&&t.properties?.[q.i]){
   const i=q.i
   if(closeTo(l,i))tap(b,'Заправиться',()=>owner(i)?car():shopping(i),'cdPrimary','atFuel')
   else hint(b,'Подъедь к колонке и остановись в пределах 12 м.')
  }else if(l.driving)hint(b,'Остановись у края дороги. Дальше пройдём пешком.')
  else if(g?.door)hint(b,'Посмотри на дверь и нажми «Войти».')
  if(own()&&(owner(q.i)||life.work[k]))atLot(b,q.i,E.stats(t,s))
  tap(b,'Продолжить путь',()=>dlg.close(),'cdPrimary','resumeRoute')
  const options=node(b,'cdPair')
  tap(options,'Другое место',places,'cdSoft','places')
  tap(options,'Убрать метку',()=>{cancelTask();dlg.close()},'cdSoft','finishRoute')
 }
 function routeLine(l,c,p,scale){
  if(l.shore)return ShoreTrip.draw(l.shore,c,p,scale)
  const dest=target(l)
  if(!dest?.v)return
  const g=l.guidance
  const path=l.driving&&!g?.approach?trail(l,p,dest)?.path:g?.path
  if(!path?.length||g?.active)return
  const paint=(tone,w)=>{
   c.lineWidth=w/scale;c.strokeStyle=tone;c.stroke()
  }
  c.save()
  c.beginPath()
  const start=l.driving&&!g?.approach?path[0]:p
  c.moveTo(start.x,start.z)
  for(const q of path)c.lineTo(q.x,q.z)
  if(dest.trip&&l.driving&&Math.hypot(p.x-dest.v.x,p.z-dest.v.z)<22)Intercity.continuation(l,dest.trip,c)
  c.lineJoin='round';paint('#523e23',10);paint('#ffd47a',6)
  c.setLineDash([4/scale,7/scale])
  c.beginPath();c.moveTo(p.x,p.z);c.lineTo(path[0].x,path[0].z)
  if(l.driving){c.moveTo(path.at(-1).x,path.at(-1).z);c.lineTo(dest.v.x,dest.v.z)}
  paint('#ffefbd',4)
  c.restore()
 }
 function pin(l,ctx,p,scale){
  if(l.shore)return ShoreTrip.draw(l.shore,ctx,p,scale,true)
  const dest=target(l)
  if(!dest?.v)return
  if(l.guidance?.board)return
  const v=l.guidance?.marker||dest.v
  const dx=v.x-p.x,dz=v.z-p.z,r=Math.min(136/Math.max(.001,Math.hypot(dx,dz)),scale)
  const x=(-Math.cos(p.yaw)*dx+Math.sin(p.yaw)*dz)*r,y=(-Math.sin(p.yaw)*dx-Math.cos(p.yaw)*dz)*r
  ctx.save()
  ctx.translate(x,y);ctx.rotate(Math.PI/4)
  ctx.fillStyle='#f8bc59';ctx.strokeStyle='#443a2b';ctx.lineWidth=3
  ctx.fillRect(-12,-12,24,24);ctx.strokeRect(-12,-12,24,24);ctx.restore()
 }
 function navigate(){
  const q=resolve(),l=StreetPlay.state
  if(l?.shore){
   const t=l.shore,b=shell(t.arrived?'На берегу':'Прогулка к воде',null)
   if(t.arrived){
    const view=node(b,'cdShoreCard')
    const img=node(view,'','','img')
    img.alt='Открытка с берега · '+nameOf(l.id)
    const bar=node(view,'cdShoreBar')
    const link=node(bar,'cdPrimary','Сохранить PNG','a')
    link.hidden=true
    tap(bar,'Другой ракурс',()=>dlg.close(),'cdQuiet','retake')
    tap(bar,'Завершить',()=>{ShoreTrip.finish(l);dlg.close()},'cdQuiet','routeEnd')
    ShoreTrip.postcard(img,link)
   }else{
    hint(b,t.lost?'Не нашёл свободного прохода. Отойди на открытую улицу и попробуй снова.':
     l.driving?'Стрелки ведут к дороге у воды. Остановись в свободном месте и выйди из машины. Оставшийся путь пройди пешком.':
     'Следуй за бирюзовыми стрелками. Метка на мини-карте показывает берег. Если сядешь в машину, маршрут пойдёт по улицам.')
    if(t.lost)tap(b,'Проложить заново',()=>{l.shore={id:l.id};dlg.close()},'cdPrimary','routeRetry')
    else tap(b,'Продолжить',()=>dlg.close(),'cdPrimary','routeBack')
    tap(b,'Убрать маршрут',()=>{ShoreTrip.finish(l);dlg.close()},'cdQuiet','routeEnd')
   }
   return
  }
  if(q&&q.id!==id&&l)return tripCard(l,q)
  if(q&&q.id===id){
   if(q.kind==='fuel'&&closeTo(l,q.i))return owner(q.i)?car():shopping(q.i)
   if(q.kind==='unload'||q.kind==='pickup'){
    const b=shell('Маршрут',null,main)
    delivery(b);return
   }
   if(l)return routeCard(l,q)
  }
  if(l?.driving&&fuelSite(l)>=0){const i=fuelSite(l);return owner(i)?car():shopping(i)}
  main()
 }
 let remaining=0,busy=false,lastReport=0
 function travelCost(l,metres,flush=false){
  const p=purse()
  if(!p)return
  remaining+=Math.max(0,Number.isFinite(metres)?metres:0)
  if(remaining<1||busy||lock||!flush&&remaining<Math.min(200,p.fuel*10000)&&performance.now()-lastReport<15000)return
  const n=Math.min(5000,Math.floor(remaining))
  busy=true;lastReport=performance.now()
  send({op:'mayorDrive',id:me().ids[0],n}).then(ok=>{if(ok)remaining-=n}).finally(()=>{busy=false})
 }
 const empty=()=>purse()&&purse().fuel*10000<=Math.floor(remaining)
 // Only the actively visited district needs an index of pump handles.
 // Vehicle refuelling also stays available from the mounted GPS.
 const fuelHandles=new WeakMap()
 function nozzle(l){
  if(!l?.ready||l.driving||l.rest||l.jump||l.transition||l.crossing||Rooms.active||!purse())return null
  let handles=fuelHandles.get(l.district)
  if(!handles){
   const seen=new Map()
   handles=[]
   for(const f of l.district.fixtures)if(f.kind==='dispenser'){
    const i=f.site.i,n=(seen.get(i)||0)+1
    seen.set(i,n);handles.push({f,i,n})
   }
   fuelHandles.set(l.district,handles)
  }
  if(!handles.length)return null
  let best=StreetUnits.local(2.43),pick=null
  const p=l.player,sn=Math.sin(p.yaw),cs=Math.cos(p.yaw)
  for(const v of handles){
   const dx=v.f.x-p.x,dz=v.f.z-p.z,d=Math.hypot(dx,dz)
   if(d>=best||sn*dx+cs*dz<d*.689||cur().properties?.[v.i]?.kind!==34)continue
   pick=v;best=d
  }
  return pick
 }
 function dispenser(handle,personal=false,message=''){
  const {i,n}=handle,l=StreetPlay.state,t=cur(),f=t.properties?.[i],m=purse()
  if(!l||!m||!f||f.kind!==34)return
  const visiting=!owner(i),order=offer(t,f,m,3)
  const q=visiting?null:f.queue[0],self=personal||!q,day=t.day,ok=life.ready(t,E.stats(t,s),i)
  const tag=MainStreet.stationName(l.d.c,l.d.lots[i],f,i)
  const b=shell('Колонка № '+n,null,null,tag+'   /   АИ-95'),ticket=serial
  if(!visiting){
  const bar=node(b,'cdPair')
  tap(bar,icon('pump')+'Водитель',()=>dispenser(handle),self?'':'on','serveCar').disabled=!q
  tap(bar,icon('car')+'Моя машина',()=>dispenser(handle,true),self?'on':'','ownCar')
  }
  const price=visiting?order.price:self?2:q.bill
  const reader=node(b,'cdFuelReader','<div><small>'+esc(self?'Личный бак':residentName(E.peopleOf(t)[q.n]))+'</small><small>АИ-95</small></div><div><b>0,00 <i>л</i></b><strong>'+money(price)+'</strong></div><div class="cdGauge"><i></i></div>')
  const volume=reader.querySelector('b'),fill=reader.querySelector('.cdGauge i')
  facts(b,[['На АЗС',f.stock[3]+' л'],['Заказ','5 л'],self?['В баке',m.fuel.toFixed(1)+' л']:['В очереди',f.queue.length]])
  const blocked=!ok?'Проверь дорогу, свет и режим работы станции.':f.stock[3]<5?'Бензин закончился. Закажи поставку.':
   self&&!closeTo(l,i)?'Подгони машину ближе к колонке.':self&&m.fuel>40?'В бак не поместится ещё 5 л.':self&&m.wallet<price?'Для заправки нужно '+money(price):''
  const note=hint(b,message?esc(message):blocked||'Включи подачу. На пяти литрах сработает отсечка.')
  let progress=0,flow=false,t0=0,paying=false,frame=0
  const valid=()=>dlg.open&&serial===ticket&&openId===id&&StreetPlay.state===l&&nozzle(l)?.i===i
  function pump(now){
   if(!valid()||!flow)return
   progress=Math.min(1,progress+Math.max(0,Math.min(.15,(now-t0)*.001))/2.15);t0=now
   fill.style.width=(progress*100)+'%'
   volume.firstChild.data=(Math.floor(progress*500)/100).toFixed(2).replace('.',',')+' '
   if(progress<1){frame=requestAnimationFrame(pump);return}
   flow=false;WorldAudio.play('switch')
   note.textContent='Отсечка · 5 литров. Подтверди расчёт.'
   button.textContent=(self?'Оплатить ':'Принять ')+money(price)
  }
  async function operate(){
   if(!valid()){dlg.close();return}
   if(blocked||paying)return
   if(progress<1){
    cancelAnimationFrame(frame);flow=!flow;WorldAudio.play(flow?'gas':'switch')
    note.textContent=flow?'Идёт подача бензина…':'Подача приостановлена'
    button.textContent=flow?'Пауза':'Продолжить'
    if(flow){t0=performance.now();frame=requestAnimationFrame(pump)}
    return
   }
   // Closing, pausing and reaching the cutoff never write stock. Settle
   // only one complete, still current order through the shared engine.
   const outlet=cur().properties?.[i],next=outlet?.queue?.[0]
   if(!self&&(cur().day!==day||next?.key!==q.key||next?.bill!==price)){
    dispenser(handle,false,'Очередь изменилась. Прежний заказ отменён.');return
   }
   paying=true;button.disabled=true
   const before=m.wallet
   const paid=visiting?await post('counterSale',i,order):await post(self?'mayorFuel':'mayorServe',i,self?null:q.key)
   if(!valid())return
   if(!paid){dispenser(handle,self,'Платёж не прошёл. Проверь заказ.');return}
   WorldAudio.play('till')
   if(self&&task?.id===id&&task.kind==='fuel'&&task.i===i)cancelTask()
   const done=self?'В баке '+purse().fuel.toFixed(2)+' л':'Чек закрыт · '+sign(purse().wallet-before)
   dispenser(handle,self,done)
  }
  const button=tap(b,icon('pump')+'Начать заправку',operate,'cdPrimary','pump')
  button.disabled=!!blocked
  if(blocked&&message)hint(b,blocked)
  if(!visiting)tap(b,'Управление АЗС',()=>property(i),'cdSoft','manageStop')
 }
 function fuelSite(l){
  if(!l.driving||Math.abs(l.speed)>StreetUnits.local(.65))return -1
  for(const [key,v] of Object.entries(cur().properties||{}))if(v.kind===34&&purse()&&closeTo(l,+key))return +key
  return -1
 }
 function hud(l){
  if(!quick)return
  quick.hidden=!l?.ready
  if(!l?.ready)return
  quick.title='Записная книжка · B'
  const m=purse(),dest=target(l),station=fuelSite(l)
  let summary=m&&l.driving?Math.max(0,m.fuel-remaining*.0001).toFixed(1)+' л':own()?'Мэр':invitation()
  if(quick.last!==summary){quick.innerHTML=(m&&l.driving?icon('pump'):m&&own()?avatar(m.look):icon('mayor'))+summary;quick.last=summary}
  let label='',detail='',glyph='',active=false
  if(l.shore&&!Rooms.active){
   label=l.shore.label||'Ищем берег…';active=!!l.shore.arrived
  }else if(dest&&!Rooms.active&&!l.transition){
   const {q}=dest,g=l.guidance
   const title=q.kind==='unload'?'Разгрузить':q.kind==='pickup'?'Забрать':q.kind==='fuel'?'Заправить':'Цель'
   const here=g&&g.index===q.i&&g.drive===l.driving&&g.kind===q.kind
   active=!!(here&&g.active)
   const toCar=here&&g.board
   const name=dest.trip?(nameOf(q.id)+' · № '+(q.i+1)):addr(q.i)
   const where=q.kind==='pin'&&name.length<=16?name:title+' № '+(q.i+1)
   detail=(toCar?'К машине':where)+(here&&g.metres?' · '+g.metres+' м':'')
   label=active&&!toCar&&q.kind!=='pin'?title:here?g.title:'Ищу путь…'
   glyph=here&&g.key||'straight'
   if(active&&!toCar&&q.kind!=='pin')detail=name
   if(dest.trip&&!toCar){
    const trip=dest.trip
    detail=trip.next==null?nameOf(q.id):(here&&g.metres!=null?Intercity.length(g.metres)+' · ':'')+nameOf(trip.next)
    if(l.elapsed-trip.changed<2.7&&here&&g.key==='straight')label='Новый маршрут'
   }
  }else if(station>=0&&!Rooms.active){label='Заправиться';active=true}
  if(m&&l.driving&&empty()){label='Бак пуст · канистра';active=true;glyph=detail=''}
  nav.hidden=!label
  const stamp=label+'|'+detail+'|'+glyph
  if(nav.last!==stamp){
   const key=label&&!handheld?'<kbd>Y</kbd>':''
   const arrow=glyph?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+Wayfinder.signs[glyph][1]+'"/></svg>':''
   nav.innerHTML=arrow+(detail?'<span><b>'+esc(label)+'</b><small>'+esc(detail)+'</small></span>':esc(label))+key
   nav.title=detail?label+' · '+detail:label
   nav.classList.toggle('guided',!!detail)
   nav.last=stamp
  }
  nav.classList.toggle('near',active)
  nav.classList.toggle('shore',!!l.shore)
 }
 // A small town portrait uses the same local sun and weather as the scene.
 function skyline(){
  const c=Climate.state,night=sunlight(center)<.18,winter=c.season===3
  const rain=c.rain>.045,snow=c.snow>.06,grey=rain||snow||c.mist>.5
  const hi=night?'#112541':grey?'#55798e':'#4084ab',lo=night?'#715e77':grey?'#aec5c6':'#f6cd8f'
  const light=night?'#ffcb7d':'#e8e6ca',roof=winter?'#cfdee1':night?'#243c50':'#9e5543'
  let svg='<svg class="cdSky" role="img" aria-label="'+esc(Climate.title)+'" viewBox="0 0 462 113" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cdHorizon" x2="0" y2="1"><stop stop-color="'+hi+'"/><stop offset="1" stop-color="'+lo+'"/></linearGradient></defs>'
  svg+='<path fill="url(#cdHorizon)" d="M0 0h462v113H0z"/>'
  if(night){
   for(let j=0;j<22;j++)svg+='<circle fill="#e5faf3" opacity=".48" cx="'+(35+j*127%407)+'" cy="'+(j*11%38+3)+'" r="'+(.37+j*.037)+'"/>'
   svg+='<path d="M358 14a13 13 0 1 0 15 19q-23 2-15-19" fill="#fff4c7"/>'
  }else svg+='<circle cx="353" cy="35" r="29" fill="#fff5bd" opacity=".24"/><circle cx="353" cy="35" r="15" fill="#fff1b6"/>'
  svg+='<path d="M0 59Q86 25 148 66T309 54Q395 31 462 56V113H0" fill="'+(night?'#2e4358':'#60898a')+'"/><path d="M0 74Q107 39 207 72T410 59L462 44V113H0" fill="'+(winter?'#dbe7e9':night?'#253344':'#43766c')+'"/>'
  for(const [x,y,size] of [[264,34,1],[212,51,.63],[295,58,.52]]){
   svg+='<g transform="translate('+x+' '+y+') scale('+size+')" fill="'+(night?'#a0b9c7':'#f0f4e7')+'"><path d="M-2 58-1 0H1L2 58Z"/><circle r="2.1"/>'
   for(let j=0;j<3;j++)svg+='<path transform="rotate('+(j*120+13+x%81)+')" d="M0 0 -2 -10 0 -29 1 -29 1 0Z"/>'
   svg+='</g>'
  }
  const ground=winter?'#cfdee1':night?'#15283a':'#254e4c'
  for(let j=0;j<22;j++){
   const x=(j*37+33)%439,y=j*13%24
   svg+='<path transform="translate('+x+' '+y+')" d="M-6 88 0 60 6 88Z" fill="'+ground+'"/>'
  }
  for(const [x,y,n] of [[37,76,2],[68,69,3],[103,81,2],[141,83,2],[307,81,2],[333,74,3],[368,68,4],[404,78,2]]){
   svg+='<g transform="translate('+x+' '+y+')"><path fill="'+(night?'#182f3e':'#ecd1a6')+'" d="M0 0h'+(n*8+3)+'v26H0z"/><path fill="'+roof+'" d="M-3 0 2 -9H'+(n*8+1)+'L'+(n*8+6)+' 0Z"/>'
   for(let k=0;k<n;k++)svg+='<path fill="'+(k%3===1||!night?'#44616a':light)+'" d="M'+(4+8*k)+' 5h4v6h-4zm0 10h4v6h-4z"/>'
   svg+='</g>'
  }
  svg+='<path fill="'+ground+'" d="M0 89Q91 91 183 98L274 86 388 98 462 86V114H0Z"/>'
  if(rain||snow)for(let i=0;i<94;i++){
   const x=i*47%459,y=(i*73+37)%110
   svg+=snow?'<circle cx="'+x+'" cy="'+y+'" r="'+(.61+(i%4)*.321)+'" fill="#fff" opacity=".74"/>':'<path d="M'+x+' '+y+'l-1.8 5" stroke="#cfe7f1" stroke-width="1" opacity=".64"/>'
  }
  return svg+'</svg>'
 }
 function screenGuide(){
  const launched=FullView.app()
  const apple=/iPhone|iPad|iPod/.test(navigator.platform)||/iPhone|iPad/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
  const b=shell(launched?'Запуск с иконки':'Без вкладок',null,null,'SELENE')
  if(launched)hint(b,'Игра уже открыта с экрана «Домой».')
  else{
   const steps=apple?['В Safari нажми «Поделиться»','Выбери «На экран Домой»','Включи «Открыть как веб-приложение», если есть, и нажми «Добавить»']:
    ['Открой меню браузера','Выбери «Установить» или «На главный экран»','Подтверди добавление игры']
   const row=node(b,'cdInstall')
   for(const [j,step] of steps.entries())node(row,'','<b>'+(j+1)+'</b><span>'+step+'</span>')
   hint(b,'Запускай SELENE с иконки. Для игры нужен интернет.')
  }
  FullView.transfer(b)
 }
 function soundPanel(b){
  const mix=node(b,'cdMix'),head=node(mix,'cdMixHead')
  const status=node(head,'','Звук города','strong')
  status.setAttribute('aria-live','polite')
  let playing=null
  const controls=[]
  tap(head,'Сбросить',()=>{
   StreetMix.reset()
   controls.forEach(p=>p())
   status.textContent='Уровни сброшены'
  },'cdResetMix','mixReset')
  const sync=()=>{
   playing=null;WorldAudio.stopPreview()
   const muted=WorldAudio.isMuted()
   status.textContent=!WorldAudio.supported?'В браузере нет звука':muted?'Звук выключен':'Звук города'
   for(const b of mix.querySelectorAll('.cdSample')){
    b.disabled=!WorldAudio.supported||muted
    b.setAttribute('aria-pressed','false')
   }
  }
  for(const [k,name] of [['car','Машина'],['feet','Шаги'],['outside','Окружение']]){
   const row=node(mix,'cdTrack')
   const button=tap(row,'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M6 4v16l14-8Z"/><rect x="5" y="5" width="14" height="14" rx="3"/></svg>',async()=>{
    const stop=playing?.key===k
    sync()
    if(stop||WorldAudio.isMuted())return
    if(!StreetMix.read(k)){status.textContent='Прибавь громкость';return}
    const token=playing={key:k}
    button.setAttribute('aria-pressed','true')
    status.textContent='Слушаем · '+name
    const ok=await WorldAudio.preview(k)
    if(playing!==token)return
    sync()
    if(!ok)status.textContent='Нажми ещё раз'
   },'cdSample','sample-'+k)
   button.setAttribute('aria-label','Послушать · '+name);button.title='Послушать · '+name
   const label=node(row,'','<span>'+name+'</span><input type="range" min="0" max="100"><output></output>','label')
   const slider=label.querySelector('input')
   slider.setAttribute('aria-label',name)
   slider.disabled=!WorldAudio.supported
   function draw(){
    const n=StreetMix.read(k)
    slider.value=n
    slider.setAttribute('aria-valuetext',n+'%')
    slider.style.setProperty('--volume',n+'%')
    label.lastElementChild.value=n+'%'
   }
   controls.push(draw);draw()
   slider.oninput=()=>{StreetMix.change(k,+slider.value);draw()}
  }
  return sync
 }
 function almanac(){
  if(dlg.open||tool||$('#roomPanel')&&!$('#roomPanel').hidden)return
  const l=StreetPlay.state,inTown=currentCell.r>=0,t=inTown&&cur()
  const b=shell(inTown?nameOf(id):'Местное время',null,null,'Сейчас')
  if(inTown){
   const w=Climate.state
   node(b,'cdWeather',skyline()+'<div><b>'+Climate.title+'</b><span>День '+t.day+'</span></div>')
   facts(b,[['Ветер',w.wind>.7?'Сильный':w.wind>.36?'Умеренный':'Слабый'],['Дорога',w.snow>.1?'Снег':w.wet>.61?'Лужи':w.wet>.22?'Влажная':'Сухая'],['Обзор',w.mist>.42?'Туман':w.mist>.18?'Дымка':'Ясно']])
  }
  if(l?.ready&&!Rooms.active)line(b,'pin','Навигатор','Адреса здесь и в других городах',places,'Y','places')
  const deck=node(b,'cdDesk'),options=node(deck,'cdOptions')
  const row=node(options,'cdPair')
  const audio=tap(row,'',()=>{WorldAudio.toggleMute();paint();sync()},'cdSoft','volume')
  const quality=tap(row,'',()=>{StreetLens.toggle();$('#walkQuality b').textContent=StreetLens.label;paint()},'cdSoft','detail')
  function paint(){
   audio.disabled=!WorldAudio.supported
   audio.textContent=audio.disabled?'Звук недоступен':'Звук · '+(WorldAudio.isMuted()?'Выкл':'Вкл')
   quality.textContent='Графика · '+StreetLens.label
   audio.setAttribute('aria-pressed',String(!audio.disabled&&!WorldAudio.isMuted()))
  }
  paint()
  const themes=node(options,'cdTheme','<span>Тема</span>')
  for(const [vm,label] of [['dawn','Фарфор'],['night','Сумерки']]){
   const button=tap(themes,label,()=>{
    document.documentElement.dataset.ink=vm
    try{localStorage.setItem(inkKey,vm)}catch{}
    for(const el of themes.querySelectorAll('button'))el.setAttribute('aria-pressed',String(button===el))
   },'','ink-'+vm)
   button.setAttribute('aria-pressed',String((document.documentElement.dataset.ink||'dawn')===vm))
  }
  const screens=node(options,'cdPair')
  if(!FullView.app()&&(FullView.active()||FullView.available()))tap(screens,FullView.title(),FullView.toggle,'cdSoft','fullscreen')
  tap(screens,FullView.app()?'Перенос мира':'Запуск с иконки',screenGuide,'cdSoft','install')
  const sync=soundPanel(deck)
  sync()
  if(l){
   if(!Rooms.active){
    const test=l.measure
    if(test&&!test.running){
     group(b,'Плавность за 15 секунд')
     facts(b,[['Среднее',test.fps+' кадр/с'],['95% кадров','до '+test.p95+' мс'],['Дольше 50 мс',test.slow+' из '+test.samples]])
    }
    tap(b,test?.running?'Остановить замер':test?'Повторить замер · 15 с':'Проверить плавность · 15 с',()=>{
     StreetPlay.measure();dlg.close()
    },'cdSoft','frameTime')
   }
   group(b,'Управление')
   const keys=handheld?[...(l.driving?[['←  →','Руль'],['↑','Вперёд'],['↓','Тормоз, затем задний ход'],['↑ + ↓','Удерживать на месте'],['Скольжение','Переводи палец на соседнюю стрелку']]:[['Стик','Слегка — шаг, до края — бег']]),['Свайп','Осмотреться'],['Мини-карта','Масштаб или план этажа'],['Мэр','Личные дела и заказы']]:
    [['WASD',l.driving?'Газ, реверс и руль':'Идти'],['E','Действовать'],['Пробел',l.driving?'Тормозить':'Прыгнуть'],['Shift',l.driving?'Ручной тормоз':'Бежать'],['B','Записная книжка'],...(Rooms.active?[['H','Выбрать этаж'],['L','Свет']]:[['Y','Навигатор и действия по маршруту']]),['M','Мини-карта или план'],['Tab','Захватить или отпустить курсор']]
   if(!handheld&&l.driving)keys.splice(4,0,['N','Окна'],['V','Камера'],['Q','Оглянуться'])
   if(l.driving)keys.push([handheld?'Спидометр':'H','Сигнал. При остановке встречный водитель попробует сдать назад.'],['Парковка','При движении назад из салона видны траектория и расстояние до препятствия'],['Обзор','Внешнюю камеру можно повернуть вокруг машины'])
   if(!Rooms.active)keys.push(['Маршрут','Жёлтые стрелки ведут к адресу. Бирюзовые — к воде.'])
   const area=node(b,'cdControls')
   for(const [key,txt] of keys)node(area,'','<kbd>'+key+'</kbd><span>'+txt+'</span>')
   tap(b,'Вернуться',()=>dlg.close(),'cdPrimary','backToGame')
  }else if(inTown){
   if(own()){
    const a=E.stats(t,s),svc=a.utilities
    group(b,'Город')
    line(b,'heart','Здоровье · '+(t.workshop?.health??100)+'%',sickness(t),medical)
    line(b,'pipe','Коммуникации',svc.service.map((n,j)=>E.pipes.names[j]+' '+n.homes).join(' · '),()=>pipes())
    line(b,'bolt','Электричество',a.electric.off.length?'Нет света · '+a.electric.off.length:'Все здания подключены',()=>{dlg.close();GridDesk.open()})
   }
   tap(b,own()?'К делам мэра':invitation(),main,'cdPrimary')
  }
 }
 let lastWeather='',pulseAt=0,launchStamp=''
 function panelData(ms){
  if(ms<pulseAt&&ms>pulseAt-500)return
  pulseAt=ms+360
  const w=Climate.state,l=StreetPlay.state
  const info=Climate.title,show=currentCell.r>=0&&zoom>12&&dayTour==null
  const glyph=w.rain>.045?'rain':w.snow>.06?'snow':w.mist>.46?'mist':sunlight(center)>.1?'sun':'moon'
  const tag=glyph+info+show
  if(lastWeather!==tag){
   const label=$('#time'),chip=$('#walkTown')
   if(label)label.dataset.weather=show?info:''
   if(chip){
    const icon={sun:'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11ZM16 4v5m-2.5-2.5h5',rain:'M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11 2 3 3 0 0 1 1 6ZM8 17l-1 3m6-3-1.5 4m6-4-1 3',snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l3-1-1-3m12 12-1-3 3-1M6 18l1-3-3-1m16-4-3-1 1-3',mist:'M4 7h15M2 12h14M6 17h16M20 12h2'}
    chip.querySelector('i').innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+icon[glyph]+'"/></svg>'
    chip.title=info+' · Навигатор, звук и управление'
   }
   lastWeather=tag
  }
  if(!l&&launch){
   const m=purse(),stamp=own()&&m?m.look+'/'+m.wallet:'new'
   if(stamp!==launchStamp){
    launchStamp=stamp
    launch.innerHTML=stamp==='new'?icon('mayor')+'Мэр':avatar(m.look)+'<span>Мэр</span><strong>'+money(m.wallet)+'</strong>'
   }
  }
 }
 function hotPanel(el){
  el.setAttribute('role','button')
  el.setAttribute('tabindex','0')
  el.title='Погода, навигатор и настройки'
  el.setAttribute('aria-label',el.id==='walkTown'?'Навигатор, погода, звук и управление':'Погода, звук и настройки')
  el.addEventListener('click',almanac)
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();almanac()}})
 }
 function install(){
  hotPanel($('#time'));hotPanel($('#walkTown'))
  launch=document.createElement('button');launch.id='civicLaunch'
  launch.innerHTML=icon('mayor')+'Мэр'
  launch.title='Мэр · жильё, работа, бизнес и сети'
  launch.addEventListener('click',main)
  $('#streetEnter').after(launch)
  quick=tap($('#streetHud'),icon('mayor')+'Мэр',main)
  quick.id='walkMayor';quick.hidden=true
  nav=tap($('#streetHud'),'',()=>empty()&&StreetPlay.state?.driving?car():navigate())
  nav.id='walkRoute';nav.hidden=true
  dlg.addEventListener('close',()=>{if(!dlg.open)discard()})
  window.addEventListener('pagehide',()=>travelCost(StreetPlay.state,0,true))
  document.addEventListener('visibilitychange',()=>{if(document.hidden)travelCost(StreetPlay.state,0,true)})
 }
 function resident(p,b=dlg){
  const health=p.vital??(92+(p.identity%9)),fresh=p.basket?.city===id&&p.basket.day>=cur().day-1
  const a=node(b,'cdPerson','<div><b>Здоровье '+health+'%</b><small>'+(health<72?'Нужен отдых':p.medicine?.city===id&&p.medicine.day>=cur().day-1?'Получено лекарство':'В порядке')+'</small></div>')
  node(a,'cdGauge','<i style="width:'+health+'%;'+(health<72?'background:#efaf71':'')+'"></i>')
  if(fresh)hint(a,'Покупка · '+life.goods[p.basket.g]+' · № '+(p.basket.site+1)+' · '+money(p.basket.price))
  if(p.vehicle)hint(a,'Машина · в баке '+p.vehicle.fuel+' л')
 }
 // The plan is shown from above, entrance at the bottom. An erased edge is a doorway.
 // Top-down furniture, aligned to the same +Z front as the room mesh.
 // A double cell bed has a pillow end and a separate matching foot.
 const planMarks={
  rack:'M3 6H27V23H3Z M3 11H27M3 17H27M9 6V11 M18 6V11 M14 11V17 M8 17V23 M21 17V23',
  counter:'M3 9H27V23H3Z M7 12H14V20H7Z M18 16H23 M18 19H23 M16 6H24V11H16Z',
  cooler:'M3 7Q3 5 5 5H25Q27 5 27 7V21Q27 24 24 24H6Q3 24 3 21Z M15 5V24 M5 19H25 M7 14L11 10 M19 14L23 10',
  table:'M5 7Q3 7 3 11V18Q3 22 6 22H24Q27 22 27 18V11Q27 7 24 7Z M11 4H19 M11 25H19 M8 11H12 M18 18H22',
  seat:'M4 11V8Q4 4 9 4H21Q26 4 26 8V11 M8 11H22V22H8Z M4 10H8V21H4Z M22 10H26V21H22Z',
  lamp:'M9 21A11 11 0 1 1 21 21 M12 21Q12 19 10 17A7 7 0 1 1 20 17Q18 19 18 21Z M13 25H17 M15 21V16',
  fern:'M15 15Q6 4 15 2Q24 4 15 15 Q23 3 28 10Q28 18 15 15 Q29 17 23 24Q15 26 15 15 Q16 26 7 24Q1 18 15 15 Q1 18 2 10Q6 3 15 15Z',
  bed:'M5 27V5Q5 3 8 3H22Q25 3 25 5V27 M9 7H21V13H9Z M5 16H25 M5 20H25',
  foot:'M5 1V23Q5 25 7 25H23Q25 25 25 23V1 M5 18H25 M5 21H25',
  sofa:'M4 10V6H26V10 M3 10H7V22H3Z M23 10H27V22H23Z M7 11H23 M15 11V21 M7 21H23',
  pantry:'M3 6H27V23H3Z M6 9H14V18H6Z M9 11H11 M19 9H23V12H19Z M19 15H23V18H19Z M3 20H27',
  book:'M3 7H27V22H3Z M7 7V22 M12 7V22 M16 7V22 M17 7L21 22 M20 7L24 22',
  radio:'M4 9Q4 7 6 7H24Q26 7 26 9V21Q26 23 24 23H6Q4 23 4 21Z M8 7L19 3 M16 15A4.5 4.5 0 1 0 7 15A4.5 4.5 0 1 0 16 15 M19 12H23M19 16H23M19 19H21',
  cabinet:'M3 5H27V23H3Z M15 5V23 M11 13V16 M19 13V16',
  fridge:'M6 4H24V24H6Z M6 12H24 M10 7V9 M10 16V20',
  desk:'M3 7H27V20H3Z M9 7V20 M21 7V20 M12 12H18 M12 16H16 M12 23H18'
 }
 function furniture(key){
  return '<svg viewBox="0 0 30 30" aria-hidden="true" class="cdFurniture"><path d="'+planMarks[key]+'" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"/></svg>'
 }
 function design(i){
  if(!owner(i))return accept()
  const t=cur(),f=t.properties[i],kind=f.kind,rev=f.rev,copy=o=>JSON.parse(JSON.stringify(o)),initial=f.plan
  let plan=copy(initial),mode='move',angle=0,grab=-1,toolTab=0
  const b=shell('План и мебель',null,()=>property(i),addr(i)),past=[]
  const stage=node(b,'cdDesigner'),left=node(stage,'cdDrawing'),right=node(stage,'cdKit')
  const size=node(left,'cdItemHead'),grid=node(left,'cdGrid')
  node(left,'cdDoor','ВХОД')
  const toolRow=node(right,'cdToolRow')
  const tip=hint(right,''),tools=node(right,'cdTools'),colors=node(right,'cdPair')
  const bottom=node(b,'cdCost'),status=hint(bottom,'')
  const control=node(bottom,'cdPair')
  const undo=tap(control,'Отменить ход',()=>{if(past.length){plan=past.pop();grab=-1;draw()}},'','undo')
  const commit=tap(control,'Применить',()=>post('mayorPlan',i,{rev,plan},()=>refresh(i,()=>property(i))),'cdPrimary','apply')
  const labels=['Мебель','Стены','Отделка','Планы']
  const help={move:'Нажми на мебель, затем на свободную клетку.',turn:'Нажми на предмет, чтобы повернуть его.',erase:'Коснись предмета, чтобы убрать его.',wall0:'Левая грань клетки. Повторное нажатие убирает стену.',wall1:'Нижняя грань клетки. Повторное нажатие оставляет проход.'}
  labels.forEach((text,j)=>tap(toolRow,text,()=>{toolTab=j;mode=j===0?'move':j===1?'wall0':'none';tools.scrollTop=0;grab=-1;draw()},'','tab'+j))
  function use(next){
   past.push(plan)
   if(past.length>50)past.shift()
   plan=next;grab=-1;WorldAudio.play('click');draw()
  }
  function covers(p,x,y){
   return p.items.findIndex(([a,b,r,k])=>(a===x&&b===y)||(k==='bed'&&a+[0,1,0,-1][r]===x&&b+[-1,0,1,0][r]===y))
  }
  function hit(x,y){
   const p=copy(plan),j=covers(p,x,y)
   if(mode==='none')return
   if(mode==='move'){
    if(j>=0){grab=grab===j?-1:j;draw();return}
    if(grab<0)return
    p.items[grab][0]=x;p.items[grab][1]=y
   }else if(mode==='erase'||mode==='turn'){
    if(j<0)return
    if(mode==='erase')p.items.splice(j,1)
    else p.items[j][2]=(p.items[j][2]+1)%4
   }else if(mode==='wall0'||mode==='wall1'){
    const d=Number(mode==='wall1')
    if(!(d?y:x))return
    const edge=p.walls.findIndex(([a,b,q])=>x===a&&b===y&&d===q)
    if(edge<0)p.walls.push([x,y,d]);else p.walls.splice(edge,1)
   }else if(j<0&&p.items.length<28)p.items.push([x,y,angle,mode])
   else return
   use(p)
  }
  function choose(value,txt,tone){
   const mark=tone?'<span class="cdSample" style="color:'+tone+';transform:rotate('+(-90*(mode===value?angle:0))+'deg)">'+furniture(value)+'</span>':''
   const el=tap(tools,mark+txt,()=>{
    angle=tone&&value===mode?(angle+1)%4:0
    grab=-1;mode=value;draw()
   },value===mode?'on':'',value)
   el.setAttribute('aria-pressed',String(value===mode))
  }
  function resize(dw,dh){
   const p=copy(plan),left=dw/2
   if(p.items.some(([x,y])=>x+left<0||x+left>=p.w+dw||y>=p.h+dh)||p.walls.some(([x,y,d])=>x+left<+!d||x+left>=p.w+dw||y>=p.h+dh)){
    tip.textContent='Сначала освободи край будущего фундамента.';return
   }
   p.w+=dw;p.h+=dh
   for(const item of [...p.items,...p.walls])item[0]+=left
   use(p)
  }
  function draw(){
   const p=plan,q=book.quote(initial,p,kind)
   const area=Math.round(p.w*p.h*book.unit**2)
   size.innerHTML='<strong>'+area+' м²</strong><span>'+(p.w*book.unit).toFixed(1)+' × '+(p.h*book.unit).toFixed(1)+' м</span>'
   grid.style.setProperty('--cols',p.w);grid.replaceChildren()
   for(let y=p.h-1;y>=0;y--)for(let x=0;x<p.w;x++){
    const j=covers(p,x,y),item=p.items[j],def=item&&book.byKey[item[3]],door=x===(p.w>>1)&&!y
    const el=tap(grid,'',()=>hit(x,y),door?'entry':'')
    el.dataset.cell=x+'-'+y
    el.setAttribute('aria-label',(def?def[1]:door?'Вход':'Клетка')+' '+(x+1)+', '+(y+1))
    if(item){
     const anchor=item[0]===x&&item[1]===y
     el.title=def[1];el.classList.add('object')
     if(grab===j)el.classList.add('picked')
     el.style.setProperty('--tone',def[4])
     el.setAttribute('aria-pressed',String(grab===j))
     const drawing=node(el,'cdPiece',furniture(anchor?item[3]:'foot'),'span')
     drawing.style.transform='rotate('+(-item[2]*90)+'deg)'
     if(item[3]!=='bed'||!anchor)node(drawing,'cdNose','▾','span')
    }
    if(p.walls.some(([a,b,d])=>a===x&&b===y&&d===0))el.classList.add('wallX')
    if(p.walls.some(([a,b,d])=>a===x&&b===y&&d===1))el.classList.add('wallY')
   }
   ;[...toolRow.children].forEach((el,j)=>el.classList.toggle('on',toolTab===j))
   const scroll=tools.scrollTop
   tools.replaceChildren();colors.replaceChildren()
   if(toolTab===0){
    choose('move','Перенос');choose('turn','Поворот');choose('erase','Убрать')
    for(const [value,txt,cost,bits,tone] of book.catalog)if(bits&(business(kind)?1:2))choose(value,txt+' · '+cost,tone)
    tip.textContent=grab>=0?book.byKey[p.items[grab][3]][1]+' · укажи новое место.':help[mode]||'Поставь на пустую клетку. Повторный выбор поворачивает предмет '+['↓','→','↑','←'][angle]
   }else if(toolTab===1){
    choose('wall0','│ Стена');choose('wall1','─ Стена')
    if(kind!==1)for(const [dw,dh,txt] of [[-2,0,'Уже'],[2,0,'Шире'],[0,-1,'Короче'],[0,1,'Глубже']]){
     const el=tap(tools,txt,()=>resize(dw,dh),'','size'+txt)
     el.disabled=![5,7,9].includes(p.w+dw)||p.h+dh<4||p.h+dh>8
    }
    tip.textContent=help[mode]+(kind===1?' Габариты квартиры заданы домом.':'')
   }else if(toolTab===3){
    tip.textContent='Примерь план. Мебель и стены изменятся, когда нажмёшь «Применить».'
    tap(tools,'Отразить',()=>use(book.reflect(p)),'','mirror')
    tap(tools,'Как было',()=>use(copy(initial)),'','restore').disabled=JSON.stringify(p)===JSON.stringify(initial)
    book.presets(kind,p.finish).forEach(([label,trial],j)=>{
     if(kind===1&&(trial.w!==initial.w||trial.h!==initial.h))return
     const q=book.quote(initial,trial,kind)
     const chosen=JSON.stringify([trial.w,trial.h,trial.walls,trial.items])===JSON.stringify([p.w,p.h,p.walls,p.items])
     const msg=q.error||q.area+' м² · '+(q.cost?money(q.cost):'без доплаты')
     const item=tap(tools,'<b>'+label+'</b><span>'+esc(msg)+'</span>',()=>use(trial),'cdExample'+(chosen?' on':''),'pattern'+j)
     item.disabled=!!q.error||chosen;item.setAttribute('aria-pressed',String(chosen))
    })
   }else{
    const tones=['#b28d74','#6c9382','#7793ac','#ac7463']
    ;['Мёд','Шалфей','Туман','Терракота'].forEach((txt,v)=>{
     tap(tools,'<i style="--tone:'+tones[v]+'"></i>'+txt,()=>use({...copy(p),finish:v}),v===p.finish?'on':'','finish'+v).disabled=v===p.finish
    })
    tip.textContent='Выбери палитру стен и обивки. Изменение стоит 3 ◈.'
   }
   tools.scrollTop=scroll;undo.disabled=!past.length
   dirtyEdit=JSON.stringify(p)!==JSON.stringify(initial)
   const error=q.error||(q.cost>purse().wallet?'Не хватает '+money(q.cost-purse().wallet):'')
   status.textContent=error||(dirtyEdit?q.cost?'Проходы свободны · останется '+money(purse().wallet-q.cost):'Проходы свободны · без доплаты':'Все проходы свободны')
   status.classList.toggle('warn',!!error)
   commit.textContent='Применить'+(q.cost?' · '+money(q.cost):'')
   commit.disabled=!!error||!dirtyEdit
  }
  draw()
 }
 // An orthographic cutaway of the actual street graph, not a second topology.
 function pipes(c=0,focus=-1){
  if(!own())return accept()
  const t=cur(),a=E.stats(t,s),P=E.pipes,u=a.utilities,st=u.service[c],bit=1<<c
  const town=E.groundMap(t),{nodes,lots}=town,live=new Set(st.live),lines=t.mains.links
  const kind=P.source[c],color=P.tones[c],back=focus>=0&&owner(focus)?()=>property(focus):null
  const b=shell('Подземные сети',3,back)
  b.style.setProperty('--network',color)
  const bar=node(b,'cdNetworks')
  P.names.forEach((name,j)=>{
   const btn=tap(bar,name,()=>pipes(j,focus),c===j?'on':'','service'+j)
   btn.style.setProperty('--network',P.tones[j])
  })
  facts(b,[['Дома',st.homes+' / '+u.households],['Нагрузка',st.delivered+' / '+st.capacity],['Казна',money(t.cash)]])
  const ids=t.lots.flatMap(([k],i)=>k?[i]:[])
  const addresses=ids.filter(i=>!isPark(t.lots[i][0]))
  const panel=node(b,'cdMapBox'),canvas=node(panel,'cdDiagram','','canvas')
  canvas.setAttribute('aria-label','Схема труб и участков. Перетащи, чтобы сдвинуть.')
  const ctx=canvas.getContext('2d'),toolbar=node(panel,'cdMapTools')
  const key=node(b,'cdLegend','<span>Источник</span><span>Подключено</span><span>Без услуги</span>')
  const modes=node(b,'cdToolRow'),options=node(b,'cdPipeOptions')
  const desc=hint(b,''),apply=tap(b,'',async()=>{
   if(quote)await post('pipe',quote.n,{c,mode:quote.at?quote.add?'tap':'close':mode},()=>pipes(c,selected))
  },'cdPrimary','pipeApply')
  const plan=(n,method)=>P.plan(t,a,c,n,method)
  const requires=addresses.filter(i=>!st.served[i]&&!st.sources.includes(i)).sort((i,j)=>Number(t.lots[j][0]===1)-Number(t.lots[i][0]===1))
  let selected=addresses.includes(focus)?focus:requires[0]??addresses[0]??-1,mode='tap',pts=[],quote=null,pressed=null
  let cx=0,cz=0,scale=1,W=580,H=264,userZoom=false
  let picks=[]
  const descSource=()=>E.types[kind][0]
  const coord=v=>[W/2+(v.x-cx)*scale,H/2+(v.z-cz)*scale]
  function fit(){
   const vs=(addresses.length?addresses.map(i=>lots[i].v):nodes)
   const xs=vs.map(p=>p.x),zs=vs.map(p=>p.z)
   const x=Math.min(...xs),z=Math.min(...zs),r=Math.max(...xs),d=Math.max(...zs)
   cx=(x+r)/2;cz=(z+d)/2
   scale=Math.min(W/(r-x+7),H/(d-z+7))
   userZoom=false
  }
  function at(i){
   const p=lots[i]?.v
   if(!p)return
   cx=p.x;cz=p.z;scale=Math.max(14,scale);userZoom=true
  }
  function zoom(f){scale=Math.max(.8,Math.min(65,scale*f));userZoom=true;draw()}
  tap(toolbar,'+',()=>zoom(1.6)).setAttribute('aria-label','Приблизить')
  tap(toolbar,'−',()=>zoom(.625)).setAttribute('aria-label','Отдалить')
  pic(toolbar,'grid','Все дома',()=>{fit();draw()})
  function draw(){
   if(!canvas.isConnected)return
   const rect=canvas.getBoundingClientRect()
   if(!rect.width||!rect.height)return
   const w=Math.round(rect.width),h=Math.round(rect.height)
   if(w!==W||h!==H||!canvas.dataset.sized){
    W=w;H=h;canvas.dataset.sized='1';canvas.width=W*2;canvas.height=H*2
    ctx.setTransform(2,0,0,2,0,0)
    if(!userZoom)fit()
   }
   ctx.clearRect(0,0,W,H)
   ctx.lineCap=ctx.lineJoin='round';picks=[]
   function segment(a,b,tone,width){
    const [x,y]=coord(a),[e,f]=coord(b)
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(e,f);ctx.lineWidth=width;ctx.strokeStyle=tone;ctx.stroke()
   }
   function bead(x,y,r,tone,dot=false){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=tone;ctx.fill()
    if(dot){ctx.lineWidth=1.8;ctx.strokeStyle='#faf9ed';ctx.stroke()}
   }
   const advertised=new Set(quote?.edges||[])
   for(const edge in t.roads){
    const [i,j]=edge.split('/').map(Number)
    segment(nodes[i],nodes[j],'#385464',Math.max(3,Math.min(13,.44*scale)))
   }
   for(const edge in lines){
    if(!(lines[edge]&bit))continue
    const [i,j]=edge.split('/').map(Number)
    segment(nodes[i],nodes[j],live.has(i)?color:'#8c919f',2.35)
   }
   for(const i of addresses){
    const src=st.sources.includes(i),p=lots[i].v
    const [x,y]=coord(p),selectedLot=mode==='tap'&&selected===i
    const connected=st.served[i]
    const gate=nodes[a.gates[i]]
    if(gate&&connected)segment(p,gate,color,1.55)
    if(x<0||x>W||y<0||y>H)continue
    const r=Math.max(3,Math.min(10,.79*scale)),size=src?Math.max(6,r):r
    if(selectedLot)bead(x,y,size+3,'#ffcb79')
    bead(x,y,size,src?'#f5e8ae':connected?color:'#547181',src||selectedLot)
    if(r>7||selectedLot){
     ctx.fillStyle=connected||src?'#112839':'#fff';ctx.textAlign='center';ctx.font='bold '+((i+1)>99?8:10)+'px system-ui'
     ctx.fillText(i+1,x,y+3)
    }
    if(mode==='tap')picks.push([x,y,i])
   }
   ctx.setLineDash([5,4])
   for(const edge of advertised){
    const [i,j]=edge.split('/').map(Number)
    segment(nodes[i],nodes[j],quote.add?'#fcf6d6':'#ff9873',3.6)
   }
   ctx.setLineDash([])
   if(mode!=='tap')nodes.forEach((p,i)=>{
    const [x,y]=coord(p)
    if(x<0||x>W||y<0||y>H)return
    if(mode==='cut'&&!p.neighbors.some(v=>lines[Math.min(i,v.num)+'/'+Math.max(i,v.num)]&bit))return
    picks.push([x,y,i])
    bead(x,y,pts.includes(i)?6:Math.min(4,.44*scale),pts.includes(i)?'#ffca80':live.has(i)?'#fff8db':'#9ebdc5',pts.includes(i))
   })
  }
  function render(){
   quote=null;options.replaceChildren()
   ;[...modes.children].forEach((el,n)=>el.classList.toggle('on',['tap','pair','cut'][n]===mode))
   if(mode==='tap'){
    const menu=node(options,'cdSelect','','select')
    menu.setAttribute('aria-label','Выбрать здание')
    for(const i of addresses){
     const name=addr(i)+' · '+(st.sources.includes(i)?'Источник':st.served[i]?'Есть':'Нет')
     menu.append(new Option(name,i,i===selected,i===selected))
    }
    menu.onchange=()=>{selected=Number(menu.value);at(selected);render()}
    pic(options,'pin','К участку',()=>{at(selected);draw()})
    const online=st.served[selected],source=st.sources.includes(selected)
    quote=plan(selected,online?'close':'tap')
    desc.textContent=source?'Источник сети. Выбери дом для подключения.':online?'Здание обслуживается. Можно перекрыть ввод, сохранив трубу.':!st.sources.length?'Нужен источник с дорогой и электричеством.':st.pumping[selected]?'Труба есть. Увеличь мощность источника.':quote?'Ввод к зданию · новых участков трубы '+quote.edges.length+'.':'Нет пути. Проверь дорогу и источник.'
    apply.textContent=online?'Перекрыть ввод':'Подключить'+(quote?' · '+money(quote.cost):'')
   }else{
    if(pts.length===2)quote=plan(pts,mode)
    desc.textContent=!pts.length?'Выбери первый узел на схеме. Колесо или кнопки меняют масштаб.':pts.length===1?'Теперь укажи второй узел.':quote?'На маршруте '+quote.edges.length+' участков. Проверь пунктир на схеме.':mode==='cut'?'Нет непрерывной трубы между узлами.':'Здесь уже проложена линия.'
    apply.textContent=(mode==='pair'?'Проложить':'Демонтировать')+(quote?' · '+money(quote.cost):'')
   }
   apply.hidden=!quote;draw()
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pressed={x:e.clientX,y:e.clientY,cx,cz,id:e.pointerId}}
  canvas.onpointermove=e=>{
   if(pressed?.id!==e.pointerId)return
   if(!pressed.moved&&Math.hypot(e.clientX-pressed.x,e.clientY-pressed.y)<5)return
   pressed.moved=true;userZoom=true
   cx=pressed.cx-(e.clientX-pressed.x)/scale;cz=pressed.cz-(e.clientY-pressed.y)/scale;draw()
  }
  canvas.onpointercancel=canvas.onlostpointercapture=()=>{pressed=null}
  canvas.onpointerup=e=>{
   if(pressed?.id!==e.pointerId)return
   const p=pressed;pressed=null
   if(p.moved)return
   const rect=canvas.getBoundingClientRect()
   let best=26,n=-1
   for(const [x,y,key] of picks){
    const d=Math.hypot(e.clientX-rect.left-x,e.clientY-rect.top-y)
    if(d<best){n=key;best=d}
   }
   if(n<0)return
   if(mode==='tap')selected=n
   else pts=pts.length===1&&pts[0]!==n?[pts[0],n]:[n]
   render()
  }
  canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.8:1.25)}
  for(const [key,name] of [['tap','Здание'],['pair','Линия'],['cut','Демонтаж']])tap(modes,name,()=>{mode=key;pts=[];render()},'','mode'+key)
  if(!StreetPlay.state)line(b,'bolt','Электросеть','Подать питание на источники',()=>{dlg.close();GridDesk.open()})
  if(!st.sources.length||st.capacity<=st.delivered)buildOption(b,kind,'Источник · из казны')
  const inds=addresses.filter(i=>t.lots[i][0]===kind)
  for(const i of inds)line(b,'pipe',addr(i),st.sources.includes(i)?'Работает · ур. '+t.lots[i][1]:'Проверь дорогу и питание',()=>industry(i))
  if(st.sources.length&&st.capacity>st.delivered)tap(b,'Добавить источник · '+descSource(),()=>sites(kind),'cdQuiet')
  fit();if(focus>=0)at(focus);render()
  const ro=new ResizeObserver(()=>{if(!canvas.isConnected)ro.disconnect();else draw()})
  ro.observe(canvas)
 }
 return {install,main,trades,firstSale,almanac,screenGuide,panelData,shopping,nozzle,dispenser,attach,discard,style,property,design,jobs,job,car,ring,register,supply,pipes,hud,pin,places,directions,trail,roadGuide,routeLine,travelCost,empty,resident,damage,accident,
  get bodywork(){return (purse()||preview).bodywork},
  get wear(){const b=(purse()||preview).bodywork;return b?Math.min(100,b.front+b.rear):0},
  get paint(){return paints[purse()?.paint]||null},get dye(){return dyes[purse()?.look]||null},get skin(){return skinTone(purse()?.look??0)},get hair(){return hairTone(purse()?.look??0)},get task(){return resolve()}}
})()
