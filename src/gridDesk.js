// Power desk and its projected, interactive network. The canvas is a
// transparent annotation only. All decisions and costs come from Engine.
const GridDesk=(()=>{
 const bolt='M14 2 4 14h7l-1 8 10-13h-7z'
 const ico=(path,size=18)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+path+'"/></svg>'
 const modes=[
  ['tap','Участок','M12 3 2 8l10 5 10-5L12 3zM2 12l10 5 10-5M2 16l10 5 10-5'],
  ['pair','Линия','M6 17 17 6M4 16a2.5 2.5 0 1 0 .1 0M19 3a2.5 2.5 0 1 0 .1 0'],
  ['cut','Снять','m4 7 4-4 3 3m2 12 3 3 4-4M3 3l18 18M15 9l5-5M4 20l5-5']
 ]
 const color={line:'#69ffcf',wind:'#fff0ad',cold:'#ff815f',short:'#ffc761',normal:'#dbeeed',choose:'#9bcaff'}
 let active=null,canvas,ctx,arcs=[],atlas=null,goTo=null
 const label=(t,i)=>E.types[t.lots[i]?.[0]||0][0]+' № '+(i+1)
 const signed=n=>n>0?'+'+n:String(n)
 function history(t){
  const h=t.electric?.history||[]
  if(h.length<2)return '<p class="gdFine">График появится через два игровых дня.</p>'
  const max=Math.max(1,...h.flatMap(r=>[r[1],r[2]]))
  let svg='<svg viewBox="0 0 304 58" aria-label="Выработка и спрос по дням"><path d="M2 16h300 M2 34h300 M2 52h300" stroke="#c2d4dc23"/>'
  for(const [j,c] of [[1,'#75edbd'],[2,'#f7cc82']]){
   const line=h.map((r,i)=>[4+i*296/(h.length-1),52-r[j]*46/max].join(',')).join(' ')
   svg+='<polyline fill="none" stroke="'+c+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3" points="'+line+'"/>'
  }
  return '<div class="gdHistory"><div><small>Дни '+h[0][0]+' – '+h.at(-1)[0]+'</small><span>Выработка</span><i>Спрос</i></div>'+svg+'</svg></div>'
 }
 function report(){
  const t=cur(),e=E.electricity(t,s),heat=t.heating
  box('Энергобаланс','<section id="gdSeries"><p>'+nameOf(id)+' · день '+t.day+(e.winter?' · зимний расход':'')+'</p>'+history(t)+'</section>')
  const parent=$('#gdSeries')
  const row=(k,v)=>parent.insertAdjacentHTML('beforeend','<div class="gdList"><span>'+k+'</span><b>'+v+'</b></div>')
  row('Ветряные станции · '+e.winds.length,e.generation+' МВт')
  const survey=current()?.gridArt
  if(survey){
   row('Уличные столбы / мачты',survey.poles+' / '+survey.towers)
   row('Воздушные / подземные участки',survey.spans.length+' / '+survey.underground.length)
  }
  row('Получено / передано',e.imported+' / '+e.exported+' МВт')
  row('Потребление / спрос',e.consumed+' / '+e.allLoad+' МВт')
  if(e.heat)row('Из них на обогрев',e.heat+' МВт')
  if(e.bridge!=null&&e.spare)row('Резерв других веток',e.spare+' МВт')
  if(e.remoteSpare)row('Свободно у соседей',e.remoteSpare+' МВт')
  row('Нет линии / перегрузка',e.idle.length+' / '+e.shortage.length)
  row('Домов с печами',e.houses.length)
  row('Влияние печей на счастье',(e.penalty?'−'+e.penalty:'0')+' п. п.')
  row('Дрова на семью',e.fuel*2+' ◈ или '+e.fuel*4+' ◈ с привозом')
  if(heat?.households){
   row('День '+heat.day+' · заготовлено / привезено',heat.local+' / '+heat.imported)
   row('Потратили семьи',heat.paid+' ◈')
   if(heat.arrears)row('Покрыто из казны',heat.arrears+' ◈')
   const worker=t.families.find(p=>p.heating?.collect&&p.heating.source>=0&&e.houses.includes(p.home))
   if(worker)btn(parent,'За дровами · '+residentName(worker)+' ↗',()=>{
    endTool();familyJournal(worker.house)
   },'slim').id='fuelFamily'
  }
  parent.insertAdjacentHTML('beforeend','<p>Лесничество выдаёт брёвна со склада. Зимой семье нужны две охапки вместо одной. Подключи дом к линии, чтобы вернуть электрическое отопление.</p>')
  for(const i of e.off.slice(0,8))btn(parent,label(t,i)+' ↗',()=>{dlg.close();select(i,true)},'slim')
  if(!e.woods.length)btn(dlg,'Построить лесничество',()=>{endTool();guideBuilding(19)})
 }
 function finishAtlas(){
  atlas?.el.remove();atlas=null
  document.body.classList.remove('showPowerMap')
 }
 function showTown(town){
  finishAtlas()
  if(tool)endTool()
  setAsideHidden(true);goTo=town;travel(town,handheld?415:355)
 }
 function showWorldLink(from,to){
  dlg.close();endTool();finishAtlas();setAsideHidden(true)
  const a=byId.get(from).v,b=byId.get(to).v,angle=a.angleTo(b)
  const axis=V().crossVectors(a,b).normalize()
  const focus=a.clone().applyAxisAngle(axis,angle*.5)
  const el=document.createElement('section')
  el.id='powerAtlas';el.setAttribute('aria-label','Магистраль')
  document.body.append(el);document.body.classList.add('showPowerMap')
  atlas={from,to,el}
  el.innerHTML='<div class="gdHead">'+ico(bolt,21)+'<strong>Магистраль</strong></div><div class="gdLinks"></div>'
  btn(el.firstChild,ico('M5 5l14 14M19 5 5 19'),finishAtlas,'gdClose').setAttribute('aria-label','Скрыть магистраль')
  for(const i of [from,to]){
   const b=btn(el.lastChild,'<b>'+nameOf(i)+'</b><small></small>',()=>{
    if(ownId(i))showTown(i)
    else{finishAtlas();travel(i,260)}
   })
   b.dataset.node=i
  }
  volumes()
  fly(focus,Math.max(.74,Math.min(52,.735/Math.max(.008,Math.sin(angle*.5)))))
 }
 function volumes(){
  if(!atlas)return
  const {from,to,el}=atlas
  if(!s.towns[from]?.electric?.ties?.includes(to)){finishAtlas();return}
  atlas.flow=E.gridTransit(s,from)[from]?.[to]||0
  el.querySelector('strong').textContent='Магистраль · '+(atlas.flow?Math.abs(atlas.flow)+' МВт':'в резерве')
  for(const b of el.querySelectorAll('[data-node]')){
   const t=s.towns[+b.dataset.node],e=E.electricity(t,s)
   b.lastChild.textContent=(e.imported?'Получает '+e.imported:e.exported?'Отдаёт '+e.exported:e.power>=0?'Резерв '+e.power:'Не хватает '+(-e.power))+' МВт'
  }
 }
 function pickTown(){
  const towns=me()?.ids||[]
  if(!towns.length)return claim()
  if(towns.length===1)return showTown(towns[0])
  box('Электросети','<p>Выбери город для управления сетью.</p>')
  for(const i of towns){
   const e=E.electricity(s.towns[i],s)
   btn(dlg,'<span><b>'+nameOf(i)+'</b><small>'+(e.off.length?'Без света · '+e.off.length:'Все здания подключены')+'</small></span><strong>'+signed(e.power)+' МВт ↗</strong>',()=>showTown(i),'gdPeer')
  }
 }
 function peers(){
  const t=cur(),g=t.electric
  box('Между городами','<section id="gdPeers"><p>Магистраль связывает узлы двух городов. Излишки свободно перетекают туда, где есть спрос. Участки без линии остаются отключёнными.</p></section>')
  const rank=v=>v.electric.offers?.includes(id)?0:g.ties?.includes(v.id)?1:g.offers?.includes(v.id)?2:3
  const list=$('#gdPeers'),towns=Object.values(s.towns).filter(v=>v.id!==t.id&&v.electric).sort((a,b)=>rank(a)-rank(b)||E.tieCost(id,a.id)-E.tieCost(id,b.id))
  if(!towns.length)list.insertAdjacentHTML('beforeend','<p>Пока в мире один управляемый город. Возьми второй или пригласи другого мэра.</p>')
  for(const v of towns){
   const to=v.id,price=E.tieCost(id,to),connected=g.ties?.includes(to)
   const sent=g.offers?.includes(to),incoming=v.electric.offers?.includes(id)
   const ours=me()?.ids.includes(to)||s.players[E.owner(s,to)]?.bot,pay=!connected&&!sent&&(ours||incoming)
   const title=connected?'Отключить':sent?'Отозвать':!pay?'Предложить':(ours?'Соединить':'Принять')+' · '+price+' ◈'
   const other=E.electricity(v,s)
   const b=btn(list,'<span><b>'+nameOf(to)+'</b><small>'+(incoming?'Входящий запрос':sent?'Ждём ответа':connected?'Подключён':nation(rOf(to)))+' · '+signed(other.power)+' МВт</small></span><strong>'+title+'</strong>',async()=>{
    if(connected){
     if(!b.dataset.confirm){b.dataset.confirm=1;b.querySelector('strong').textContent='Точно отключить?';return}
    }
    if(await act('gridTie',to,connected?0:sent?2:1)){peers();refresh()}
   },'gdPeer')
   b.dataset.peer=to;b.disabled=pay&&price>t.cash
   if(connected)btn(list,'На планете · '+nameOf(to)+' ↗',()=>showWorldLink(t.id,to),'gdOnMap')
  }
  if(me()?.region===region&&!me().grid)btn(dlg,'Общая сеть страны · 80 ◈',async()=>{if(await act('grid')){peers();refresh()}})
  btn(dlg,'Другие города ↗',()=>{endTool();mine()})
 }
 function open(n=null){
  finishAtlas()
  if(!own()||!cur()?.electric)return pickTown()
  if(tool)endTool()
  if(dlg.open)dlg.close()
  $('#note').hidden=true
  following=-1;streetCam=false
  const hidden=side.hidden
  setAsideHidden(true)
  tool={op:'map',k:'electric',id};lens=''
  const el=document.createElement('section')
  el.id='gridDesk';el.setAttribute('aria-label','Электросеть города')
  document.body.append(el);document.body.classList.add('wiring')
  el.innerHTML='<div class="gdHead"><div class="gdBolt">'+ico(bolt,23)+'</div><div><small>'+nameOf(id)+'</small><h2>Электросеть</h2></div></div><div id="gridNumbers"></div><div class="gdRouteKey" hidden><span>Провод</span><span>Кабель под землёй</span></div><div id="gridModes"></div><div id="gridHint" role="status"></div><div id="gdBottom"></div>'
  const close=btn(el.firstChild,ico('M5 5l14 14M5 19 19 5'),endTool,'gdClose')
  close.setAttribute('aria-label','Закрыть сеть')
  active={el,hidden,mode:'tap',first:null,lot:null,end:null,index:-1,plan:null}
  for(const [k,str,path] of modes){
   const b=btn($('#gridModes'),ico(path)+str,()=>mode(k))
   b.dataset.mode=k
  }
  btn($('#gdBottom'),ico('M3 4v16h18M7 15l4-5 4 3 5-8')+'Баланс',report)
  btn($('#gdBottom'),ico('M2 19h20 M3 19V9l6-3v13 M13 19V4l7 3v12 M15 10h1 M15 14h1')+'Города',peers)
  const pipes=btn($('#gdBottom'),ico('M3 6h14v4h4v8h-6v-4H3zM7 5v10m7-10v10')+'Трубы',()=>{endTool();MayorDesk.pipes()})
  pipes.id='gdUtilities';pipes.title='Вода, канализация, отопление и газ'
  refresh();mode('tap')
  if(n!=null)select(n,true)
  else if(zoom<180||zoom>750)fly(currentCell.v,handheld?450:390)
  dirty=true
 }
 function close(){
  if(!active)return
  active.el.remove()
  document.body.classList.remove('wiring')
  const hide=active.hidden
  active=null;tool=null;lens=''
  if(canvas)canvas.hidden=true
  setAsideHidden(hide);dirty=true
 }
 function mode(k){
  if(!active)return
  Object.assign(active,{mode:k,first:null,end:null,lot:null,plan:null})
  for(const b of $('#gridModes').children)b.setAttribute('aria-pressed',b.dataset.mode===k)
  const text=k==='tap'?'Коснись участка, чтобы увидеть маршрут и цену подключения.':k==='pair'?'Выбери первый узел. Вторым касанием укажи конец линии.':'Нажми на пролёт линии. До снятия увидишь, кто останется без света.'
  hint(text)
 }
 function hint(str){$('#gridHint').innerHTML='<span>'+str+'</span>'}
 function refresh(){
  if(!active||!own()||id!==tool?.id)return
  const t=cur(),a=active,e=a.grid=E.electricity(t,s)
  a.stamp=stamp(t)
  const n=$('#gridNumbers'),enough=e.power>=0
  const cover=e.allLoad?Math.round(e.consumed/e.allLoad*100):100
  n.innerHTML='<div class="gdBalance"><div><strong>'+e.generation+'</strong><small>Ветер · МВт</small></div><div><strong>'+e.consumed+' / '+e.allLoad+'</strong><small>Подача / спрос</small></div><div class="'+(enough?'gdOk':'gdBad')+'"><strong>'+signed(e.power)+'</strong><small>'+(enough?'Резерв':'Дефицит')+'</small></div></div>'+
   '<div class="gdMeter"><i style="width:'+cover+'%"></i></div><div class="gdKeys"><span>Есть ток · '+cover+'%</span><span>Нет линии · '+e.idle.length+'</span><span>Перегрузка · '+e.shortage.length+'</span></div>'
  if(e.off.length){
   const b=btn(n,(e.houses.length?'Печи · '+e.houses.length+'   /   −'+e.penalty+' к счастью':e.off.length+' без света')+'<b>Найти ↗</b>',()=>{
    if(active){active.index=(active.index+1)%e.off.length;select(e.off[active.index],true)}
   },'gdFault')
   b.id='gridLocate'
  }
  if(e.imported||e.exported)n.insertAdjacentHTML('beforeend','<small class="gdTrade">'+(e.imported?'Из других городов +'+e.imported:'В другие города −'+e.exported)+' МВт</small>')
  if(a.lot!=null)select(a.lot,false)
  else if(a.end!=null)preview([a.first,a.end])
 }
 function stamp(t){return [t.day,t.cash,t.pop,t.electric?.ties?.length,t.electric?.offers?.length,t.fund?.[0],t.electric?.state].join('|')}
 function select(n,centerOn){
  const a=active
  if(!a||!cur().lots[n])return
  mode('tap');a.lot=n
  let p=current()?.lots?.[n]
  if(centerOn){
   const v=p?globalPoint(currentCell,p._spot||p.v):currentCell.v
   const z=Math.min(930,Math.max(480,zoom))
   fly(v.clone(),z)
   if(flight){flight.duration=385;flight.direct=true}
  }
  const e=a.grid,t=cur(),k=t.lots[n][0],plant=k===3
  if(e.served[n]&&(!plant||e.group[n]===e.main)){
   hint('<b>'+label(t,n)+'</b>'+(plant?'Ветер · уровень '+t.lots[n][1]:'Подключено · '+(e.request[n]||0)+' МВт'))
   if(plant&&t.lots[n][1]<4)inspect(n)
  }else if(e.shortage.includes(n)){
   if(e.bridge!=null)return preview(n)
   hint('<b>'+label(t,n)+'</b>Провода есть, не хватает мощности. Улучши ветряк или свяжи города.')
   if(e.winds.length)inspect(e.winds.find(i=>e.group[i]===e.group[n])??e.winds[0],'К станции')
  }else if(!e.live.length){
   hint('В сети нет источников. Построй ветряк, проверь подъезд или подключи другой город.')
   btn($('#gridHint'),'Ветряная станция',()=>{endTool();guideBuilding(3)},'action')
  }else preview(n)
 }
 function inspect(n,text='Открыть участок'){
  btn($('#gridHint'),text+' ↗',()=>{endTool();lot(n)})
 }
 function preview(arg){
  const a=active,t=cur(),p=a.plan=E.wirePlan(t,s,arg,a.mode,a.grid)
  if(!p?.keys.length){
   hint(a.mode==='tap'?'<b>'+label(t,arg)+'</b>Здесь уже есть линия. Выбери другой участок.':'Этот отрезок недоступен. Выбери другую точку.')
   a.first=a.end=null;return
  }
  const take=p.mode==='cut'
  const change=(p.gain.length?' · свет в '+p.gain.length+' зд.':'')+(p.lost.length?' · без света '+p.lost.length:'')
  const bridge=p.mode==='tap'&&a.grid.shortage.includes(arg)
  const warning=p.after.shortage.length>a.grid.shortage.length?' · возможна перегрузка':''
  hint('<b>'+(bridge?'Объединить ветки · № '+(arg+1):p.mode==='tap'?label(t,arg):take?'Убрать линию':'Новая линия')+'</b>'+p.keys.length+' прол. '+change+warning+' · в казне '+t.cash+' ◈')
  const area=$('#gridHint')
  const b=btn(area,take?'Снять линию':'Подключить за '+p.cost+' ◈',async()=>{
   if(a!==active||a.plan!==p)return
   b.disabled=true
   if(await act('feeder',arg,p.mode)&&active===a){
    setAsideHidden(true);mode(a.mode);refresh()
    hint(take?'Линия снята.'+(p.lost.length?' Без света осталось зданий · '+p.lost.length:''):'Линия готова.'+(p.gain.length?' Теперь со светом ещё '+p.gain.length+' зд.':''))
   }else b.disabled=false
  },take?'gdDanger':'action')
  b.id='gridApply';b.disabled=t.cash<p.cost
  btn(area,'Отмена',()=>mode(a.mode),'gdCancel')
 }
 function card(n){
  const t=cur()
  if(!own()||!t.electric)return
  const e=E.electricity(t,s),k=t.lots[n][0]
  const str=e.served[n]?(k===3?'Выработка от ветра':e.request[n]?'Подключено · '+e.request[n]+' МВт':'Свет есть'):(e.shortage.includes(n)?'Не хватает мощности':k===3?'Нет подъезда':'Нет линии')
  let b=btn(dlg,ico(bolt)+ '<span>'+(k?str+(e.houses.includes(n)?' · дровяная печь':''):'Проверить подключение')+'</span><b>Сети ↗</b>',()=>open(n),'gridCard')
  if(k&&!e.served[n])b.classList.add('gdBad')
 }
 function hit(x,y,d,idx){
  const a=active
  if(!a||!d||d.c.id!==id)return false
  if(a.mode==='tap'){select(idx,false);return true}
  const nodes=a.nodes
  if(!nodes)return true
  if(a.mode==='cut'){
   let best=handheld?24:14,pair=null
   for(const key in cur().electric.lines){
    const [u,v]=key.split('/').map(Number),j=nodes[u],k=nodes[v]
    if(!j||!k)continue
    const dist=segPointDist(j[0],j[1],k[0],k[1],x,y)
    if(dist<best){pair=[u,v];best=dist}
   }
   if(pair){[a.first,a.end]=pair;preview(pair)}
   else{mode('cut');hint('Нажми ближе к проводу или увеличь карту.')}
   return true
  }
  let pick=null,dist=handheld?38:24
  for(let i=0;i<nodes.length;i++)if(nodes[i]){
   const v=nodes[i],r=Math.hypot(x-v[0],y-v[1])
   if(r<dist){pick=i;dist=r}
  }
  if(pick==null){hint('Нажми на точку или увеличь карту.');return true}
  if(a.first==null||a.end!=null||a.first===pick){
   mode('pair');a.first=pick
   hint('Теперь укажи конечную точку линии.')
  }else{a.end=pick;preview([a.first,pick])}
  return true
 }
 function stroke(c,p,q,ink,w){
  c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1])
  c.lineWidth=w;c.strokeStyle=ink;c.stroke()
 }
 function dot(c,p,ink,r,border='#102934'){
  c.beginPath();c.arc(p[0],p[1],r,0,tau)
  c.fillStyle=ink;c.fill()
  if(border){c.strokeStyle=border;c.lineWidth=r>5?1.85:1.2;c.stroke()}
 }
 function drawTown(a,c,d,ms){
  if(!d?.nodes||d.c.id!==id)return
  const t=cur(),e=a.grid
  const pt=v=>{
   const p=surface(v,.127).applyMatrix4(d.root.matrix).project(cam)
   return [(p.x+1)*innerWidth*.5,(1-p.y)*innerHeight*.5]
  }
  // The projected picking coordinates and the painted line share the same
  // anchor. A secondary node sharing a pole keeps its own cable endpoint.
  const g=d.gridArt
  if(a.survey!==g){
   a.survey=g;a.duct=new Set(g?.underground)
   const el=a.el.querySelector('.gdRouteKey')
   if(el)el.hidden=!a.duct.size
  }
  const nodes=a.nodes=d.nodes.map((v,i)=>{
   const pole=g?.map.get(i)
   return pt(pole&&!pole.buried&&pole.n===i?pole.p:v)
  }),live=new Set(e.live)
  const match=new Set(a.plan?.keys||[]),z=Math.min(1,zoom/640)
  const here=p=>p[0]>-30&&p[1]>-30&&p[0]<innerWidth+30&&p[1]<innerHeight+30
  c.fillStyle='rgba(4,21,34,.47)';c.fillRect(0,0,innerWidth,innerHeight)
  c.lineCap='round'
  const edge=key=>{
   const [u,v]=key.split('/').map(Number),p=nodes[u],q=nodes[v]
   if(!p||!q||!here(p)&&!here(q))return
   const selected=match.has(key),hot=live.has(u),ink=selected?a.mode==='cut'?'#ff624c':'#fff3a0':hot?color.line:'#a3b8c6'
   stroke(c,p,q,'#0c2438c9',selected?8:4.7)
   if(!selected&&a.duct?.has(key))c.setLineDash([8,5])
   else if(!hot&&!selected)c.setLineDash([3,3])
   stroke(c,p,q,ink,selected?4.2:1.14+1.54*z)
   c.setLineDash([])
   if(selected&&a.mode!=='cut'){
    const x=(ms/1120)%1
    dot(c,[p[0]+(q[0]-p[0])*x,p[1]+(q[1]-p[1])*x],'#fff',2.4,null)
   }
  }
  for(const key in t.electric.lines)if(!match.has(key))edge(key)
  for(const key of match)edge(key)
  for(let i=0;i<nodes.length;i++){
   const p=nodes[i]
   if(!here(p))continue
   if(i===a.first||i===a.end)dot(c,p,'#ffe2a1',8)
   else if(e.circuit[i]!=null)dot(c,p,live.has(i)?'#c0ffe8':'#ccd4de',a.mode==='pair'?4.6:2.45)
   else if(a.mode==='pair')dot(c,p,'#eaf1fb',2.7)
  }
  for(let i=0;i<d.lots.length;i++){
   const k=t.lots[i]?.[0],lot=d.lots[i]
   if(!k&&a.lot!==i)continue
   const p=pt(lot._spot||lot.v)
   if(!here(p))continue
   const plant=k===3,alert=k&&!e.served[i],q=nodes[e.point[i]]
   const ink=alert?e.online[i]?color.short:color.cold:plant?color.wind:color.line
   if(q&&a.mode==='tap'&&zoom>320)stroke(c,p,q,ink+'93',1.2)
   if(a.lot===i){
    c.beginPath()
    for(const [ii,u] of lot.cell.entries()){const [x,y]=pt(u);if(ii)c.lineTo(x,y);else c.moveTo(x,y)}
    c.closePath();c.fillStyle='#ffe97936';c.fill();c.lineWidth=2.7;c.strokeStyle='#ffdf8a';c.stroke()
   }
   if(a.mode!=='tap'&&!plant&&i!==a.lot)continue
   if(!plant&&!alert&&a.lot!==i){dot(c,p,ink,1+2.2*z);continue}
   const radius=plant?10:8.7
   dot(c,p,ink,radius)
   if(plant){
    for(let n=0;n<3;n++){
     let angle=n*tau/3-.9
     stroke(c,p,[p[0]+6*Math.cos(angle),p[1]+6*Math.sin(angle)],'#193441',2.4)
    }
   }else{
    c.fillStyle='#182637';c.font='bold 12px system-ui';c.textAlign='center'
    c.fillText(alert?'!':'+',p[0],p[1]+4)
   }
  }
 }
 function frame(ms){
  if(goTo!=null&&!flight){
   const target=goTo;goTo=null
   if(id===target&&own()&&!StreetPlay.state&&!dlg.open)open()
  }
  if(atlas&&!flight&&(zoom>=70||zoom<=.14||StreetPlay.state||dlg.open||tool))finishAtlas()
  const a=active,showWorld=zoom>.14&&zoom<70&&arcs.length&&!StreetPlay.state&&!document.body.classList.contains('filming')
  if(!a&&!showWorld){if(canvas&&!canvas.hidden)canvas.hidden=true;return}
  if(!canvas){
   canvas=document.createElement('canvas');canvas.id='gridLens';canvas.setAttribute('aria-hidden','true')
   document.body.append(canvas);ctx=canvas.getContext('2d')
  }
  const ratio=Math.min(1.5,devicePixelRatio)
  const w=Math.floor(innerWidth*ratio),h=Math.floor(innerHeight*ratio)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;ctx.setTransform(ratio,0,0,ratio,0,0)}
  canvas.hidden=false;ctx.clearRect(0,0,innerWidth,innerHeight)
  if(a&&tool?.id===id&&own()){
   if(a.stamp!==stamp(cur()))refresh()
   drawTown(a,ctx,current(),ms)
  }else if(showWorld){
   for(const [u,v,from,to] of arcs){
    const selected=atlas&&[from,to].includes(atlas.from)&&[from,to].includes(atlas.to)
    if(atlas&&!selected)continue
    let last=null,axis=V().crossVectors(u,v).normalize(),theta=u.angleTo(v)
    const ends=[],steps=Math.max(12,Math.ceil(68*theta))
    ctx.beginPath()
    for(let j=0;j<=steps;j++){
     const p=u.clone().applyAxisAngle(axis,theta*j/steps)
     if(p.dot(center)<.001){last=null;continue}
     const q=screenPos(p)
     if(last)ctx.lineTo(q[0],q[1])
     else ctx.moveTo(q[0],q[1])
     last=q
     if(j===0||j===steps)ends.push([j,q])
    }
    ctx.lineWidth=selected?6.3:4.6;ctx.strokeStyle='#102437de';ctx.stroke()
    ctx.lineWidth=selected?3.2:2;ctx.strokeStyle='#70ffce';ctx.stroke()
    if(selected&&atlas.flow){
     const f=(ms/3110)%1,forward=atlas.from===from?atlas.flow>0:atlas.flow<0
     const point=u.clone().applyAxisAngle(axis,theta*(forward?f:1-f))
     if(point.dot(center)>.01)dot(ctx,screenPos(point),'#f4fff7',4)
    }
    for(const [j,q] of ends){
      dot(ctx,q,'#ffe485',selected?7:4.4)
      if(selected){
       const label=nameOf(j?to:from)
       ctx.font='bold 13px system-ui'
       const w=ctx.measureText(label).width+20,x=Math.max(8,Math.min(innerWidth-w-8,q[0]-w*.5))
       const y=q[1]+(q[1]>dy?12:-40)
       ctx.fillStyle='#0b1e2eee';ctx.beginPath();ctx.roundRect(x,y,w,29,9);ctx.fill()
       ctx.textAlign='center';ctx.fillStyle='#fff4ca';ctx.fillText(label,x+w*.5,y+19)
      }
    }
   }
  }
 }
 // Cache the powered addresses after a successful command or LAN packet.
 // Signatures only change for affected districts, never for a clock tick alone.
 function sync(){
  arcs=[]
  for(const t of Object.values(s.towns)){
   if(!t.electric)continue
   for(const to of t.electric.ties||[])if(to>t.id&&byId.has(to))arcs.push([byId.get(t.id).v,byId.get(to).v,t.id,to])
  }
  for(const d of cache.values()){
   const t=s.towns[d.c.id]
   if(!t?.electric||!d.power||!d.buildings)continue
   const after=E.electricity(t,s)
   const changed=d.power.off.join('/')!==after.off.join('/')||d.power.live.join('/')!==after.live.join('/')||d.gridCode!==JSON.stringify(t.electric.lines)
   if(changed){
    if(StreetPlay.state?.d===d&&Rooms.active){
     // A distant switch can change this floor without evicting its visitor.
     d.power=after;d.pendingWires=true
     Rooms.supply(after.served[Rooms.active.g.index]!==false)
    }else if(d.c.id!==id&&!flightPage&&!d.inProgress){
     drop(d);dirty=true
    }else d.signature='renew feeder'
   }else d.power=after
  }
  volumes()
  if(active&&id===tool?.id&&own())refresh()
 }
 function install(){
  const bar=$('nav'),items=[...bar.children]
  const grid=btn(bar,ico(bolt,21)+'<span>Сети</span>',()=>open())
  grid.id='powerNav';items[2].before(grid)
  items[5].querySelector('span').textContent='Космос'
  const orbit=btn(bar,ico('M16 5c5 1 8 3 5 6S9 19 4 19s-3-4 0-7M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0')+'<span>Орбита</span>',spaceMenu,'secondaryNav mobileOrbit')
  orbit.id='orbitMore'
  const more=btn(bar,ico('M4 12h1M11 12h1M18 12h1',22)+'<span>Ещё</span>',()=>{
   const visible=bar.classList.toggle('unfold')
   more.setAttribute('aria-expanded',visible)
  })
  more.id='navMore';more.setAttribute('aria-expanded','false')
  for(const b of items.slice(3))b.classList.add('secondaryNav')
  document.addEventListener('click',e=>{
   if(!more.contains(e.target)){bar.classList.remove('unfold');more.setAttribute('aria-expanded','false')}
  },true)
  addEventListener('keydown',e=>{
   if(e.code==='Escape'&&atlas)finishAtlas()
   if(e.code==='KeyP'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.repeat&&!dlg.open&&!StreetPlay.state&&own()){
    if(active)endTool();else open()
   }
  })
  sync()
 }
 return {open,close,frame,card,install,hit,sync,get active(){return active}}
})()
