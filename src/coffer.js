let cofferTab='overview',cofferRange='all',cofferCat='all',cofferPrivate=false,cofferSelHex=0
let cofferHabits={categorized:true,reconciled:true,onPlan:true,habitStreak:true,recurringTracked:true}
let cofferCsvRes=null,cofferAudit=null,cofferTokenOpen=false,cofferTechOpen=false,cofferInvestOpen=false
let cofferWalletOpen=false,cofferSpecOpen=false,cofferShowSeed=false,pendingCofferToken=''
const CF_WALLET_KEY='cw-selene-wallet-v1'
const CF_DEMO_CSV='Date,Category,Amount,Currency,Description\nDay-1,Продукти,-12,COF,Demo zero-cash row 1\nDay-2,Транспорт,-4,COF,Demo zero-cash row 2\nDay-3,Зв\'язок,-3,COF,Demo zero-cash row 3\nDay-4,Продукти,-8,COF,Demo zero-cash row 4\nDay-4,Підписки,-2,COF,Demo zero-cash row 5'

function cfGetWallet(){
let CC=E.CofferChain;if(!CC?.walletFromMnemonic)return null
let phrase=''
try{phrase=localStorage.getItem(CF_WALLET_KEY)||''}catch{}
let w=CC.walletFromMnemonic(phrase)
if(!w){phrase=CC.generateMnemonic(uid+':'+id);try{localStorage.setItem(CF_WALLET_KEY,phrase)}catch{};w=CC.walletFromMnemonic(phrase)}
return w}

function cfSetMnemonic(phrase){
let CC=E.CofferChain,w=CC?.walletFromMnemonic?.(phrase)
if(!w)return null
try{localStorage.setItem(CF_WALLET_KEY,w.mnemonic)}catch{}
return w}

function cfCheckDeepLink(){
try{
let q=new URLSearchParams(location.search).get('coffer_zk')
if(!q||!/^COF-ZK-[A-F0-9]{8,24}$/i.test(q.trim()))return
pendingCofferToken=q.trim().toUpperCase()
cofferTokenOpen=true
history.replaceState(null,'',location.pathname+location.hash)
note('Код Coffer получен — можно засчитать отметку')
if(typeof own==='function'&&own())openCoffer('overview')
}catch{}}

const CF_CATS={all:'Все',tax:'Налоги',build:'Стройка',space:'Космос',trade:'Торговля',invest:'Инвестиции',debt:'Долги'}
const CF_CAT_COL={tax:'#63e6be',build:'#9b8cff',space:'#58c4ff',trade:'#ffd479',invest:'#74f2ce',debt:'#ff7d8a'}
const CF_ASSETS=[
{k:'btc',code:'BTC',name:'Bitcoin',col:'#f7a948',sub:'Высокая волатильность'},
{k:'eth',code:'ETH',name:'Ethereum',col:'#8f9eff',sub:'Умеренный риск'},
{k:'sel',code:'SEL',name:'Селена-фонд',col:'#5eead4',sub:'Растёт вместе с орбитой'}
]
const CF_HABIT_LIST=[
['categorized','Разобрал траты',''],
['reconciled','Сверил остатки',''],
['onPlan','В рамках плана',''],
['habitStreak','Держу серию',''],
['recurringTracked','Подписки под контролем','']
]
const CF_TX_LABELS={
genesis:'Запуск сети',
zk_attest:'Ежедневная отметка',
validator_reg:'Узел сети',
shielded_commit:'Фонд помощи',
gov_vote:'Выбор бонуса',
gov_exec:'Бонус включён'
}
const CF_PROP_COPY={
growth:['Быстрый рост городов','Ускоряет прирост жителей для дисциплинированных городов (+25% роста)'],
space:['Дешевле полёты в космос','Снижает стоимость запусков ракет и спутников для участников сети на 20%'],
green:['Счастье и экономия','+8 к счастью жителей и −15% расходов на службы после сверки казны']
}

function fmtCf(v,signed=false){
if(cofferPrivate)return '•••• ◈'
let n=Math.round(Number(v)||0),s=Math.abs(n).toLocaleString('ru-RU')
if(n<0)return '−'+s+' ◈'
return (signed&&n>0?'+':'')+s+' ◈'}

function cfLabel(txt){
return String(txt||'').replace(/#(\d+)/g,(_,num)=>typeof nameOf==='function'?nameOf(+num):'#'+num)}

function requireOwnedTown(){
if(!own()){box('Coffer · Личный кабинет','<p>Управление финансами и отметками доступно только для ваших городов. В чужих городах балансы скрыты ради приватности.</p>');btn(dlg,'Мои города',mine,'action');return false}
return true}

function cfDrawNetChart(canvas,snap){
if(!canvas)return
let r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2)
let w=Math.max(260,Math.round(r.width)),h=Math.max(120,Math.round(r.height))
if(canvas.width!==w*dpr||canvas.height!==h*dpr){canvas.width=w*dpr;canvas.height=h*dpr}
let g=canvas.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0)
g.clearRect(0,0,w,h)
let raw=snap.c.hist||[],curPt=[snap.t.day,snap.cash,snap.realEstate,snap.vault+snap.marketVal,snap.debt,snap.netWorth]
let pts=raw.length?raw.slice():[[Math.max(1,snap.t.day-1),Math.round(snap.cash*.92),snap.realEstate,0,0,Math.round(snap.netWorth*.95)]]
if(pts.at(-1)[0]!==curPt[0]||pts.at(-1)[5]!==curPt[5])pts.push(curPt)
else pts[pts.length-1]=curPt
if(cofferRange==='7d')pts=pts.slice(-7)
else if(cofferRange==='30d')pts=pts.slice(-30)
if(pts.length===1)pts=[pts[0],pts[0]]
let vals=pts.map(p=>p[5]),maxV=Math.max(100,...vals,snap.realEstate+snap.cash+snap.vault+snap.marketVal)*1.08
let padL=8,padR=44,padT=10,padB=18,pw=w-padL-padR,ph=h-padT-padB
g.strokeStyle='rgba(155,185,235,.12)';g.lineWidth=1;g.font='10px ui-monospace,monospace';g.fillStyle='#89a3c2';g.textAlign='left'
for(let i=0;i<=2;i++){
let y=padT+ph*i/2,v=Math.round(maxV*(1-i/2))
g.beginPath();g.moveTo(padL,y);g.lineTo(w-padR,y);g.stroke()
g.fillText(cofferPrivate?'••••':v>=1000?(v/1000).toFixed(1)+'k':v,w-padR+5,y+3)}
let xAt=i=>padL+(pw*i/Math.max(1,pts.length-1))
let yAt=v=>padT+ph*(1-Math.max(0,Math.min(maxV,v))/maxV)
let drawArea=(topFn,fill,stroke)=>{
g.beginPath();g.moveTo(xAt(0),yAt(0))
for(let i=0;i<pts.length;i++)g.lineTo(xAt(i),yAt(topFn(pts[i])))
g.lineTo(xAt(pts.length-1),yAt(0));g.closePath();g.fillStyle=fill;g.fill()
if(stroke){g.beginPath();for(let i=0;i<pts.length;i++){let x=xAt(i),y=yAt(topFn(pts[i]));i?g.lineTo(x,y):g.moveTo(x,y)}g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}}
drawArea(p=>p[1]+p[2]+p[3],'rgba(155,140,255,.22)',null)
drawArea(p=>p[1]+p[3],'rgba(94,234,212,.22)',null)
drawArea(p=>p[5],'rgba(143,125,242,.12)','#a594ff')
if(pts.some(p=>p[4]>0)){
g.setLineDash([4,4]);g.strokeStyle='#ff7c8c';g.lineWidth=1.4;g.beginPath()
pts.forEach((p,i)=>{let x=xAt(i),y=yAt(p[4]);i?g.lineTo(x,y):g.moveTo(x,y)})
g.stroke();g.setLineDash([])}
g.fillStyle='#7e98b8';g.textAlign='center'
for(let i of new Set([0,Math.floor((pts.length-1)/2),pts.length-1]))g.fillText('Д'+pts[i][0],xAt(i),h-4)}

function cfDrawSpark(canvas,hist,col){
if(!canvas||!hist?.length)return
let r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2)
let w=Math.max(80,Math.round(r.width||120)),h=Math.max(32,Math.round(r.height||36))
canvas.width=w*dpr;canvas.height=h*dpr
let g=canvas.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0)
let min=Math.min(...hist),max=Math.max(...hist),span=Math.max(.5,max-min)
g.beginPath()
hist.forEach((v,i)=>{let x=2+(w-4)*i/Math.max(1,hist.length-1),y=h-4-(h-8)*(v-min)/span;i?g.lineTo(x,y):g.moveTo(x,y)})
g.strokeStyle=col;g.lineWidth=2;g.stroke()
g.lineTo(w-2,h-2);g.lineTo(2,h-2);g.closePath()
g.fillStyle=col+'26';g.fill()}

function cfHexLayout(w,h,snap){
let cx=w*.5,cy=h*.52,rad=Math.min(w,h)*.128
let items=[]
items.push({idx:-1,x:cx,y:cy,title:'100% ПОРЯДОК',sub:'Главная цель · 1 000 влияния',ready:snap.orderScore>=90||snap.influence>=1000,active:snap.influence>=1000,icon:'⬡',desc:'Максимальная дисциплина и 1 000 Влияния без раскрытия вашей казны.',buff:'Высший статус вашего города в сети'})
let votedAny=(snap.ch.proposals||[]).some(pr=>pr.voters.includes(snap.addr))
let outerMeta=[
{idx:6,title:'Узел сети',icon:'⚡',cond:'Включите свой узел в разделе «Сеть» (нужно от 10 Влияния)',ok:snap.isValidator||(snap.ch.validators[snap.addr]?.blocks||0)>0,buff:'Поддержка сети и бонус +4 Влияния'},
{idx:7,title:'Отметка',icon:'🔒',cond:'Сделайте хотя бы 1 ежедневную отметку на «Главной»',ok:snap.streak>=1||(snap.c.lastAttestDay||-1)>0,buff:'Влияние растёт без раскрытия баланса'},
{idx:8,title:'Серия 7д',icon:'🔥',cond:'Отмечайтесь 7 дней подряд',ok:snap.streak>=7,buff:'Быстрый рост города: +3 жителя в день'},
{idx:9,title:'Голос сети',icon:'🗳',cond:'Выберите общий бонус для городов в разделе «Сеть»',ok:votedAny,buff:'Вы влияете на правила всей игры'},
{idx:10,title:'Луна',icon:'🌕',cond:'Прилунение или добыча лунной руды',ok:!!snap.t.mission?.milestones?.landed||(snap.t.minerals?.[0]||0)+(snap.t.minerals?.[1]||0)>0,buff:'Космическая экономика города'},
{idx:11,title:'Орбита',icon:'🛰',cond:'Запущенный спутник или космический полёт',ok:(s.satellites||[]).some(v=>v.id===snap.t.id)||!!snap.t.mission,buff:'Выход города на орбиту'}
]
for(let i=0;i<6;i++){
let a=-Math.PI/2+i*Math.PI/3,m=E.medals[i]
items.push({idx:i,x:cx+Math.cos(a)*rad*1.92,y:cy+Math.sin(a)*rad*1.92,title:m[0],sub:m[1],buff:m[2],len:m[3],ready:snap.hexReady[i],active:!!snap.t.buffs[i],rem:snap.t.buffs[i]||0,icon:['⬡','✓','▦','🔥','↻','★'][i]})
let ao=-Math.PI/2+i*Math.PI/3+Math.PI/6,om=outerMeta[i]
items.push({idx:om.idx,x:cx+Math.cos(ao)*rad*3.22,y:cy+Math.sin(ao)*rad*3.22,title:om.title,sub:'Сеть',cond:om.cond,buff:om.buff,ready:om.ok,active:om.ok,icon:om.icon})}
return {rad:rad*.86,items}}

function cfDrawHexTree(canvas,snap){
if(!canvas)return
let r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2)
let w=Math.max(300,Math.round(r.width)),h=Math.max(290,Math.round(r.height))
if(canvas.width!==w*dpr||canvas.height!==h*dpr){canvas.width=w*dpr;canvas.height=h*dpr}
let g=canvas.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0)
g.clearRect(0,0,w,h)
let {rad,items}=cfHexLayout(w,h,snap),cx=w*.5,cy=h*.52
g.strokeStyle='rgba(155,140,255,.22)';g.lineWidth=1.5
for(let it of items){
if(it.idx<0)continue
g.beginPath();g.moveTo(cx,cy);g.lineTo(it.x,it.y);g.stroke()}
let hexPath=(x,y,hr)=>{g.beginPath();for(let i=0;i<6;i++){let a=Math.PI/6+i*Math.PI/3;i?g.lineTo(x+Math.cos(a)*hr,y+Math.sin(a)*hr):g.moveTo(x+Math.cos(a)*hr,y+Math.sin(a)*hr)}g.closePath()}
for(let it of items){
let hr=it.idx<0?rad*1.12:it.idx<6?rad*.96:rad*.78
hexPath(it.x,it.y,hr)
g.fillStyle=it.active?'#1a3d3f':it.ready?'#24244a':'#111b32'
g.fill()
g.strokeStyle=it.idx===cofferSelHex?'#ffffff':it.active?'#69efc4':it.ready?'#b29cff':'#33486b'
g.lineWidth=it.idx===cofferSelHex?2.8:1.6;g.stroke()
g.fillStyle=it.active?'#8ef4cf':it.ready?'#e0d6ff':'#8da4c4'
g.font='bold 14px system-ui';g.textAlign='center';g.textBaseline='middle'
g.fillText(it.icon,it.x,it.y-hr*.22)
g.font='10px system-ui';g.fillStyle='#eaf2ff'
g.fillText(it.title,it.x,it.y+hr*.28)
if(it.idx>=0&&it.idx<6&&it.rem>0){
g.fillStyle='#ffe183';g.font='bold 9px ui-monospace,monospace';g.fillText(it.rem+'д',it.x,it.y+hr*.58)}}}

function cfDownloadCsv(snap){
let lines=['Date,Category,Amount,Currency,Description']
for(let tx of snap.c.ledger){
let desc=cfLabel(tx[4]).replace(/"/g,'""')
lines.push('Day-'+tx[1]+','+(CF_CATS[tx[2]]||tx[2])+','+tx[3]+',COF,"'+desc+'"')}
let blob=new Blob(['\ufeff'+lines.join('\n')],{type:'text/csv;charset=utf-8'})
let url=URL.createObjectURL(blob),a=document.createElement('a')
a.href=url;a.download='coffer-'+snap.t.id+'-day'+snap.t.day+'.csv';a.click()
setTimeout(()=>URL.revokeObjectURL(url),1000)}

function openCoffer(tab){
if(tab==='ledger')tab='budget'
if(tab)cofferTab=tab
if(!requireOwnedTown())return
let snap=E.cofferSnapshot(s,uid,id)
if(!snap)return
box('◉ Coffer · '+nameOf(id),'<div id=cofferApp></div>')
let app=$('#cofferApp'),t=snap.t,a=snap.a,c=snap.c,mk=snap.mk,ch=snap.ch,CC=E.CofferChain
let ownedIds=me()?.ids||[id]
let runCf=async(n,k,msg)=>{if(await act('coffer',n,k)){if(msg)note(msg);openCoffer(cofferTab)}}
let runCh=async(n,k,msg)=>{if(await act('chain',n,k)){if(msg)note(msg);openCoffer(cofferTab)}}

let head=document.createElement('div');head.className='cfTop'
let tabsWrap=document.createElement('div');tabsWrap.className='cfTabs'
;[
['overview','Главная'],
['chain','Сеть'],
['budget','Бюджет'+(snap.unreconciled?' ('+snap.unreconciled+')':'')],
['achievements','Награды']
].forEach(([tk,tl])=>btn(tabsWrap,tl,()=>{cofferTab=tk;openCoffer()},'cfTab'+(cofferTab===tk?' on':'')))
head.append(tabsWrap)

let rightCtrl=document.createElement('div');rightCtrl.className='cfPills'
if(ownedIds.length>1){
let sel=document.createElement('select');sel.className='cfSelect';sel.title='Переключить город'
for(let cid of ownedIds){let opt=document.createElement('option');opt.value=cid;opt.textContent=nameOf(cid);if(cid===id)opt.selected=true;sel.append(opt)}
sel.onchange=()=>{let cid=+sel.value;dlg.close();travel(cid,148);id=cid;openCoffer(cofferTab)}
rightCtrl.append(sel)}
let eyeBtn=btn(rightCtrl,'👁',()=>{cofferPrivate=!cofferPrivate;panel();openCoffer()},'cfPill'+(cofferPrivate?' on':''))
eyeBtn.title=cofferPrivate?'Показать суммы':'Скрыть суммы (режим стримера)'
let ext=document.createElement('a');ext.className='cfExt';ext.href='https://app.coffer.capital/';ext.target='_blank';ext.rel='noopener';ext.textContent='Coffer ↗'
rightCtrl.append(ext);head.append(rightCtrl)
app.append(head)

let body=document.createElement('div');body.className='cfBody';app.append(body)

if(cofferTab==='overview'){
let bonusGrowth=snap.influence>0?Math.min(3,Math.floor(snap.streak/2)+(snap.activePolicy==='growth'?2:1)):0
let scaleDisc=snap.influence>=40?'−40% к налогам роста':'от 40 влияния'
let topStrip=document.createElement('div');topStrip.className='cfGrid3';body.append(topStrip)
topStrip.innerHTML=
`<div class=cfCard><small>ПОРЯДОК</small><div class=cfScore>${snap.orderScore}<span>%</span></div><div class=cfSub>Зависит только от регулярного учёта</div></div>`+
`<div class=cfCard><small>ВЛИЯНИЕ</small><div class=cfBig style="color:#a799ff">${snap.influence}</div><div class=cfSub>Рост города: <b class=good>+${bonusGrowth} жит./дн.</b> · ${scaleDisc}</div></div>`+
`<div class=cfCard><small>СЕРИЯ</small><div class=cfBig style="color:#8ef2cc">${snap.streak} дн.</div><div class=cfSub>Узел сети: <b>${snap.isValidator?'работает':'выключен'}</b></div></div>`

let midGrid=document.createElement('div');midGrid.className='cfGrid2';body.append(midGrid)

let zkCard=document.createElement('div');zkCard.className='cfCard'
let maskPreview=CC.flagsToMask(cofferHabits)
let nextStk=(t.day-(c.lastAttestDay??-10)<=2)?(snap.streak+1):1
let weightPreview=CC.disciplineWeight(maskPreview,nextStk)
let gainInf=Math.max(4,Math.round(weightPreview*.25))
let alreadyToday=ch.nullifiers.includes(CC.createZkProof(uid,t.day,{...cofferHabits,streak:nextStk},c.seq||0).nullifier)
zkCard.innerHTML=`<div class=cfRow><small>ЕЖЕДНЕВНАЯ ОТМЕТКА COFFER</small><span class=cfBadgePriv>${alreadyToday?'✓ Сегодня отмечено':'Доступно сейчас'}</span></div>
<div class=cfSub>Отметь, что в делах порядок — получишь <b>+${gainInf} Влияния</b>. Твой баланс и суммы остаются в тайне.</div>
<div class=cfCheckGrid id=cfHabitsWrap></div>
<div class=cfBtnRow id=cfZkActions></div>
<div class=cfDropZone id=cfCsvDrop>
  <div><b>Связать с app.coffer.capital</b> · загрузите выписку — порядок проверится прямо в браузере, не отправляя суммы.</div>
  <div class=cfBtnRow style="margin-top:6px"><button type=button id=cfPickCsv>📂 Загрузить выписку (CSV)</button><button type=button id=cfDemoCsv class=cfPill>Попробовать на примере</button><button type=button id=cfTokTog class="cfPill${cofferTokenOpen||pendingCofferToken?' on':''}">Есть код?</button></div>
  <input type=file id=cfCsvFile accept=".csv,.txt" hidden>
</div>
<div id=cfTokBox style="display:${cofferTokenOpen||pendingCofferToken?'flex':'none'};gap:6px;align-items:center"><input id=cfExtTok placeholder="Вставьте код из app.coffer.capital (COF-ZK-...)" style="margin:0;flex:1 1 200px;padding:7px 10px;border-radius:8px"><button id=cfExtBtn class=action>Применить</button></div>
<div id=cfCsvReceiptHost></div>`
midGrid.append(zkCard)
let hw=zkCard.querySelector('#cfHabitsWrap')
for(let [hk,hl] of CF_HABIT_LIST){
let item=document.createElement('button');item.type='button';item.className='cfCheckItem'+(cofferHabits[hk]?' on':'')
item.innerHTML='<span>'+(cofferHabits[hk]?'✓ ':'○ ')+'<b>'+hl+'</b></span>'
item.onclick=()=>{cofferHabits[hk]=!cofferHabits[hk];openCoffer('overview')}
hw.append(item)}
let zka=zkCard.querySelector('#cfZkActions')
let zkBtn=btn(zka,alreadyToday?'✓ Сегодня уже отмечено':'✓ Отметиться за сегодня (+'+gainInf+' влияния)',()=>runCh('attest',{flags:cofferHabits},'Отметка засчитана! +'+gainInf+' Влияния'),'action')
zkBtn.disabled=alreadyToday||!maskPreview
let extIn=zkCard.querySelector('#cfExtTok')
if(pendingCofferToken)extIn.value=pendingCofferToken
zkCard.querySelector('#cfTokTog').onclick=()=>{cofferTokenOpen=!cofferTokenOpen;openCoffer('overview')}
zkCard.querySelector('#cfExtBtn').onclick=()=>{let tok=extIn.value.trim();if(!tok)return note('Вставьте код Coffer');pendingCofferToken='';cofferTokenOpen=false;runCh('attest',{token:tok},'Код Coffer засчитан!')}

function renderCsvReceipt(){
let host=zkCard.querySelector('#cfCsvReceiptHost');host.innerHTML=''
if(!cofferCsvRes)return
if(!cofferCsvRes.ok){host.innerHTML='<div class=cfReceipt style="border-color:#ff7c8c66;color:#ffb4be">⚠ '+cofferCsvRes.error+'</div>';return}
let {proof,receipt}=cofferCsvRes
let csvGain=Math.max(4,Math.round((proof.weight||60)*.25))
host.innerHTML=`<div class=cfReceipt><div class=cfRow><b>✓ Выписка проверена локально</b><span class=cfBadgePriv>Суммы скрыты: 0 ◈</span></div>
<div class=muted style="font-size:12px;margin:4px 0">Проверено операций: <b>${receipt.rowsAnalyzed}</b> · Дней: <b>${receipt.distinctDays}</b> · Разнесено по категориям: <b>${receipt.catPct}%</b></div>
<div class=cfBtnRow><button id=cfSendCsvProof class=action>Засчитать (+${csvGain} влияния)</button><button id=cfClearCsv class=cfPill>Закрыть</button></div></div>`
host.querySelector('#cfSendCsvProof').onclick=()=>{let pf=cofferCsvRes.proof;cofferCsvRes=null;runCh('attest',{proof:pf},'Выписка Coffer засчитана! +'+csvGain+' Влияния')}
host.querySelector('#cfSendCsvProof').disabled=alreadyToday
host.querySelector('#cfClearCsv').onclick=()=>{cofferCsvRes=null;renderCsvReceipt()}}
let processCsv=txt=>{cofferCsvRes=CC.proveStatementLocally(txt,uid,t.day,c.seq||0);renderCsvReceipt()}
let csvDrop=zkCard.querySelector('#cfCsvDrop'),csvFile=zkCard.querySelector('#cfCsvFile')
zkCard.querySelector('#cfPickCsv').onclick=()=>csvFile.click()
zkCard.querySelector('#cfDemoCsv').onclick=()=>processCsv(CF_DEMO_CSV)
csvFile.onchange=()=>{let f=csvFile.files?.[0];if(!f)return;f.text().then(processCsv)}
csvDrop.ondragover=ev=>{ev.preventDefault();csvDrop.classList.add('over')}
csvDrop.ondragleave=()=>csvDrop.classList.remove('over')
csvDrop.ondrop=ev=>{ev.preventDefault();csvDrop.classList.remove('over');let f=ev.dataTransfer?.files?.[0];if(f)f.text().then(processCsv)}
renderCsvReceipt()

let ordCard=document.createElement('div');ordCard.className='cfCard'
ordCard.innerHTML=`<small>ИЗ ЧЕГО СКЛАДЫВАЕТСЯ ПОРЯДОК</small><div class=cfSub>Даже без денег порядок ускоряет рост города</div><div id=cfOrdPillars></div>
<div class=cfBanner style="margin-top:auto"><span>Большой город ≠ богатый город. Порядок важнее денег.</span></div>`
midGrid.append(ordCard)
let opEl=ordCard.querySelector('#cfOrdPillars')
for(let [pl,ps,pd] of snap.orderPillars){
opEl.insertAdjacentHTML('beforeend',`<div class=cfPillar><div class=cfRow><b>${pl}</b><span>${pd} · <b>${ps}/25</b></span></div><div class=cfBar><div style="width:${ps*4}%;background:${ps>=18?'#62e5b4':ps>=10?'#ffd479':'#ff7c8c'}"></div></div></div>`)}

}else if(cofferTab==='chain'){
let vals=Object.values(ch.validators||{})
let totInf=Math.max(1,vals.filter(v=>v.active).reduce((acc,v)=>acc+(v.influence||0),0))
let canClaimDay=t.day-(c.lastShieldClaim??-10)>=5

body.insertAdjacentHTML('beforeend','<div class=cfIntro>Анонимная сеть городов: решает регулярный порядок, а не размер казны. Чужой баланс никто не видит.</div>')

let topCards=document.createElement('div');topCards.className='cfGrid2';body.append(topCards)
let nodeCard=document.createElement('div');nodeCard.className='cfCard'
nodeCard.innerHTML=`<div class=cfRow><small>МОЙ УЗЕЛ СЕТИ</small><span class=cfBadgePriv style="${snap.isValidator?'':'border-color:#8ea8d640;color:#9bb3ce;background:#182442'}">${snap.isValidator?'● Работает':'○ Выключен'}</span></div>
<div class=cfBig style="color:${snap.isValidator?'#62e5b4':'#cfe2f6'}">${snap.isValidator?'Узел активен':'Ожидает запуска'}</div>
<p class=muted>Поддерживайте работу сети — за это ваш город получает дополнительное Влияние.${!snap.isValidator&&snap.influence<10?' Нужно от 10 Влияния (сделайте отметку на «Главной»).':''}</p>
<div class=cfBtnRow id=cfNodeBtns></div>`
topCards.append(nodeCard)
let nb=nodeCard.querySelector('#cfNodeBtns')
btn(nb,snap.isValidator?'Выключить узел':'⚡ Включить узел',()=>runCh('validator',{},snap.isValidator?'Узел выключен':'Ваш узел включён в сеть!'),snap.isValidator?'':'action').disabled=!snap.isValidator&&snap.influence<10
if(ch.mempool.length>0||snap.isValidator){
btn(nb,'Подтвердить сейчас (+4 влияния)',()=>runCh('mine_block',{},'Операции подтверждены! +4 Влияния'))}

let shCard=document.createElement('div');shCard.className='cfCard'
shCard.innerHTML=`<small>ОБЩИЙ ФОНД ВЗАИМОПОМОЩИ</small><div class=cfBig style="color:#62e5b4">${ch.shieldPool} ◈</div>
<p class=muted>Помогайте другим городам анонимно: в сети сохраняется только факт участия — без имён и сумм.${!canClaimDay?' Помощь можно получать раз в 5 дней.':snap.orderScore<65?' Для получения нужно от 65% Порядка.':''}</p>
<div class=cfBtnRow id=cfShBtns></div>`
topCards.append(shCard)
let sb=shCard.querySelector('#cfShBtns')
btn(sb,'Поддержать (20 ◈ → +8 влияния)',()=>runCh('shielded_send',{},'Взнос отправлен! +8 Влияния')).disabled=t.cash<20
btn(sb,'Получить +25 ◈',()=>runCh('shielded_claim',{},'Помощь из фонда зачислена (+25 ◈)!'),'action').disabled=snap.orderScore<65||ch.shieldPool<25||!canClaimDay

let midG=document.createElement('div');midG.className='cfGrid2';body.append(midG)
let daoCard=document.createElement('div');daoCard.className='cfCard';daoCard.innerHTML='<small>ВЫБОР БОНУСА ДЛЯ ВСЕХ ГОРОДОВ</small><div class=cfSub>Голоса зависят от Влияния, а не от размера казны</div>';midG.append(daoCard)
for(let pr of ch.proposals){
let voted=pr.voters.includes(snap.addr),activeP=ch.activePolicy===pr.id
let [pTitle,pDesc]=CF_PROP_COPY[pr.id]||[pr.title,pr.desc]
let pe=document.createElement('div');pe.className='cfPropCard'
pe.innerHTML=`<div class=cfRow><b>${pTitle}${activeP?' · включён ✓':''}</b><span>${pr.votes}/35</span></div><div class=muted style="font-size:12px">${pDesc}</div><div class=cfBar><div style="width:${Math.min(100,Math.round(pr.votes/35*100))}%;background:#9f8bff"></div></div>`
let vb=btn(pe,voted?'✓ Вы проголосовали':'Проголосовать',()=>runCh('vote',{propId:pr.id},'Ваш голос учтён!'),'cfPill'+(voted?' on':''))
vb.disabled=voted||snap.influence<5
daoCard.append(pe)}

let expCard=document.createElement('div');expCard.className='cfCard'
expCard.innerHTML=`<small>ЛИДЕРЫ ПО ПОРЯДКУ</small><div class=cfSub>Место зависит от дисциплины и регулярных отметок</div><div id=cfValBoard></div>`
midG.append(expCard)
let vbEl=expCard.querySelector('#cfValBoard')
for(let v of vals.slice().sort((x,y)=>(y.influence||0)-(x.influence||0))){
let pct=v.active?Math.round((v.influence||0)/totInf*100):0,isMe=v.addr===snap.addr
let vLabel=isMe?'★ Вы · '+nameOf(id):(v.label||'Участник сети')
vbEl.insertAdjacentHTML('beforeend',`<div class=cfValRow><b>${vLabel}</b><span><b>${v.influence||0}</b> влияния · ${v.active?'работает ('+pct+'%)':'выкл'}</span></div>`)}

let techToggle=btn(body,(cofferTechOpen?'▾ ':'▸ ')+'⚙ Подробнее о блокчейне, приватности и API',()=>{cofferTechOpen=!cofferTechOpen;openCoffer('chain')},'cfDrawerBtn')
techToggle.style.width='100%'
if(cofferTechOpen){
let drw=document.createElement('div');drw.className='cfDrawer';body.append(drw)
let toolsRow=document.createElement('div');toolsRow.className='cfBtnRow';drw.append(toolsRow)
btn(toolsRow,'🔍 Проверить отсутствие утечек',()=>{cofferAudit=CC.auditPrivacy(ch);openCoffer('chain')})
btn(toolsRow,'🔑 Ключ для переноса',()=>{cofferWalletOpen=!cofferWalletOpen;openCoffer('chain')},'cfPill'+(cofferWalletOpen?' on':''))
btn(toolsRow,'</> API для разработчиков Coffer',()=>{cofferSpecOpen=!cofferSpecOpen;openCoffer('chain')},'cfPill'+(cofferSpecOpen?' on':''))

if(cofferAudit){
let au=cofferAudit
drw.insertAdjacentHTML('beforeend',`<div class=cfReceipt><div class=cfRow><b>🔍 Проверка приватности и целостности</b><span class=cfBadgePriv>${au.ok?'✓ 0 утечек':'⚠ Ошибка'}</span></div><div class=muted style="font-size:12px;margin-top:4px">Цепь SHA-256 & Merkle: <b class="${au.integrityOk?'good':'bad'}">${au.integrityOk?'в порядке':'ошибка'}</b> · Проверено блоков: <b>${au.blocksChecked}</b> (до #${au.height}) · Операций: <b>${au.txChecked}</b> · Утечек баланса/адресов: <b class="${au.zeroLeakOk?'good':'bad'}">${au.violations.length}</b></div></div>`)}

if(cofferWalletOpen){
let wal=cfGetWallet(),wc=document.createElement('div');wc.className='cfWalletBox';drw.append(wc)
wc.innerHTML=`<div class=cfRow><small>🔑 ПЕРЕНОСИМЫЙ КЛЮЧ УЧАСТНИКА (12 СЛОВ)</small><span class=cfAddr>${wal?.addr||snap.addr}</span></div>
<div class=muted style="font-size:11px;margin:4px 0">Хранится только в этом браузере. Позволяет перенести профиль на другое устройство.</div>
<div class=cfHash style="margin:6px 0;padding:6px 8px;background:#091020;border-radius:8px">${cofferShowSeed?(wal?.mnemonic||''):'•••• •••• •••• •••• (нажмите «Показать 12 слов»)'}</div>
<div class=cfBtnRow id=cfWalBtns></div>`
let wb=wc.querySelector('#cfWalBtns')
btn(wb,cofferShowSeed?'Скрыть фразу':'Показать 12 слов',()=>{cofferShowSeed=!cofferShowSeed;openCoffer('chain')})
btn(wb,'Копировать',()=>{if(wal&&navigator.clipboard?.writeText)navigator.clipboard.writeText(wal.mnemonic).then(()=>note('12 слов скопированы'))})
btn(wb,'Скачать JSON',()=>{if(!wal)return;let b=new Blob([JSON.stringify({addr:wal.addr,pub:wal.pub,mnemonic:wal.mnemonic},null,2)],{type:'application/json'});let u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='selenenet-wallet.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)})
let impRow=document.createElement('div');impRow.className='cfRow';impRow.style.marginTop='6px'
impRow.innerHTML='<input id=cfImpSeed placeholder="Восстановить по 12 словам (через пробел)" style="margin:0;flex:1 1 220px;padding:6px 9px;border-radius:8px"><button id=cfImpBtn>Восстановить</button>'
wc.append(impRow)
wc.querySelector('#cfImpBtn').onclick=()=>{let nw=cfSetMnemonic($('#cfImpSeed').value);if(!nw)return note('Нужно минимум 6 слов через пробел');note('Ключ восстановлен');cofferShowSeed=true;openCoffer('chain')}}

if(cofferSpecOpen){
let specStr=JSON.stringify(CC.protocolSpec(),null,2),sc=document.createElement('div');sc.className='cfCard';drw.append(sc)
sc.innerHTML='<div class=cfRow><small>API ДЛЯ РАЗРАБОТЧИКОВ COFFER</small><button id=cfCopySpec>Копировать JSON</button></div><pre class=cfSpecPre></pre>'
sc.querySelector('pre').textContent=specStr
sc.querySelector('#cfCopySpec').onclick=()=>navigator.clipboard?.writeText?.(specStr).then(()=>note('Спецификация скопирована'))}

let blkWrap=document.createElement('div');blkWrap.className='cfCard'
blkWrap.innerHTML=`<small>ПОСЛЕДНИЕ ЗАПИСИ БЛОКЧЕЙНА (#${snap.chainValid.height})</small>`
drw.append(blkWrap)
for(let blk of ch.blocks.slice(-5).reverse()){
let txsHtml=blk.txs.map(tx=>`<span class=cfTxPill><b>${CF_TX_LABELS[tx.type]||tx.type}</b></span>`).join('')
blkWrap.insertAdjacentHTML('beforeend',`<div class=cfBlockCard><div class=cfRow><b>Блок #${blk.height} · Д${blk.day}</b><span class=cfHash title="${blk.hash}">${blk.hash.slice(0,12)}… · merkle ${blk.merkleRoot.slice(0,8)}…</span></div><div class=cfPills>${txsHtml}</div></div>`)}}

}else if(cofferTab==='budget'){
let canBuff=t.day-(c.lastRecDay??-10)>=6
let bHero=document.createElement('div');bHero.className='cfCard'
bHero.innerHTML=`<div class=cfRow style="margin-bottom:4px"><small>ЛИЧНЫЙ БЮДЖЕТ ГОРОДА</small><span class=cfBadgePriv>🔒 Видно только вам</span></div>
<div class=cfGrid3><div><small>В КАЗНЕ</small><div class=cfBig>${fmtCf(snap.cash)}</div><div class=muted>Свободно: ${fmtCf(snap.safeToSpend)}</div></div>
<div><small>ЗАПАС НА ДНЕЙ</small><div class=cfBig>${snap.runwayDays} дн.</div><div class=muted>В подушке: ${fmtCf(snap.vault)}</div></div>
<div><small>ДОХОД ЗА ДЕНЬ</small><div class="cfBig ${a.income>=0?'good':'bad'}">${fmtCf(a.income,true)}</div><div class=muted>За 6 дней: ${fmtCf(a.income*6,true)}</div></div></div>
<div class=cfRow style="margin-top:8px;border-top:1px solid #ffffff16;padding-top:10px;gap:8px">
  <div class=cfPills id=cfTaxPills><span class=muted>Налоги:</span></div>
  <div class=cfBtnRow id=cfRecBtns></div>
</div>`
body.append(bHero)
let taxName=['Низкие (+счастье)','Обычные','Высокие (+доход)'][t.policy+1]
btn($('#cfTaxPills'),taxName+' ↻',async()=>{if(await act('policy'))openCoffer('budget')},'cfPill on')
if(a.income<=0&&t.cash<=24)btn($('#cfTaxPills'),'Резерв +60 ◈',async()=>{if(await act('reserve'))openCoffer('budget')},'action')
let recBtns=$('#cfRecBtns')
btn(recBtns,canBuff?'✓ Сверить казну (−30% расходов на 5 дн.)':'✓ Сверить операции ('+snap.unreconciled+')',()=>runCf('reconcile',{note:'День '+t.day},canBuff?'Казна сверена! Скидка −30% на 5 дней':'Операции сверены'),'action')
btn(recBtns,'⬇ Выписка CSV',()=>cfDownloadCsv(snap))

let envCard=document.createElement('div');envCard.className='cfCard';envCard.innerHTML='<small>РАСХОДЫ НА ГОРОД</small>';body.append(envCard)
for(let [fi,fl,kinds] of [[0,'Энергия, вода и отходы',[3,15,17]],[1,'Школы, больницы и парки',[6,7,8,13,14]],[2,'Дороги и транспорт',[]]]){
let curF=t.fund?.[fi]??100,upkeep=fi===2?Math.round(Object.keys(t.roads||{}).length*.018*curF/100):Math.round(t.lots.reduce((sum,[k,l])=>sum+(kinds.includes(k)?E.types[k][6]*l*curF/100:0),0))
let er=document.createElement('div');er.className='cfEnv'
er.innerHTML=`<div class=cfRow><b>${fl}</b><span>${curF}% · ${fmtCf(upkeep)}/день</span></div>
<div class=cfPaceTrack><div class="cfPaceFill${curF>100?' over':''}" style="width:${Math.min(100,Math.round(curF/150*100))}%"></div><i class=cfPaceTick style="left:66.6%"></i></div>
<input type=range min=50 max=150 step=25 value=${curF}>`
er.querySelector('input').onchange=async ev=>{if(await act('fund',fi,+ev.target.value))openCoffer('budget')}
envCard.append(er)}

let vdGrid=document.createElement('div');vdGrid.className='cfGrid2';body.append(vdGrid)
let vCard=document.createElement('div');vCard.className='cfCard'
vCard.innerHTML=`<small>ПОДУШКА БЕЗОПАСНОСТИ (+4% / 6 ДН.)</small><div class=cfBig>${fmtCf(snap.vault)}</div><p class=muted>Каждые 6 дней начисляется +${fmtCf(Math.max(1,Math.round(snap.vault*.04)))}.</p><div class=cfBtnRow id=cfVaultBtns></div>`
vdGrid.append(vCard)
let vb=vCard.querySelector('#cfVaultBtns')
btn(vb,'+100 ◈',()=>runCf('vault',{amount:100},'+100 ◈ в Подушку'),'action').disabled=t.cash<100
btn(vb,'−100 ◈',()=>runCf('vault',{amount:-100},'Вывод 100 ◈')).disabled=snap.vault<100
btn(vb,'Снять всё',()=>runCf('vault',{amount:-snap.vault},'Подушка переведена в казну')).disabled=snap.vault<=0

let dCard=document.createElement('div');dCard.className='cfCard'
dCard.innerHTML=`<small>КРЕДИТ</small><div class=cfBig style="color:${snap.debt?'#ff98a4':'#8ef2cc'}">${fmtCf(snap.debt)}</div><p class=muted>Лимит: <b>${fmtCf(snap.creditLimit)}</b> · Процент: <b>2.5% в день</b></p><div class=cfBtnRow id=cfDebtBtns></div>`
vdGrid.append(dCard)
let db=dCard.querySelector('#cfDebtBtns')
btn(db,'Взять +300 ◈',()=>runCf('loan',{amount:300},'+300 ◈ кредит')).disabled=snap.debt+300>snap.creditLimit
btn(db,'Погасить 150 ◈',()=>runCf('loan',{amount:-150},'Погашено по кредиту'),'action').disabled=snap.debt<=0||t.cash<=0
btn(db,'Погасить всё',()=>runCf('loan',{amount:-snap.debt},'Кредит погашен')).disabled=snap.debt<=0||t.cash<=0

let invToggle=btn(body,(cofferInvestOpen?'▾ ':'▸ ')+'📈 Инвестиции города · Портфель '+fmtCf(snap.marketVal),()=>{cofferInvestOpen=!cofferInvestOpen;openCoffer('budget')},'cfDrawerBtn')
invToggle.style.width='100%'
if(cofferInvestOpen){
let mkCard=document.createElement('div');mkCard.className='cfDrawer';mkCard.innerHTML='<div class=cfGrid3 id=cfMkList></div>';body.append(mkCard)
let ml=mkCard.querySelector('#cfMkList')
for(let as of CF_ASSETS){
let hst=mk.hist[as.k]||[mk[as.k]],px=mk[as.k],prev=hst.at(-2)??px,pct=prev?((px-prev)/prev*100):0,hold=c.port[as.k]||0
let boxEl=document.createElement('div');boxEl.className='cfSubCard'
boxEl.innerHTML=`<div class=cfRow><b>${as.code} · ${as.name}</b><span class="${pct>=0?'good':'bad'}">${pct>=0?'+':''}${pct.toFixed(1)}%</span></div>
<div class=cfRow style="margin:4px 0"><b style="font-size:17px;color:${as.col}">${px.toFixed(1)} ◈</b><span class=muted>У вас: ${hold}</span></div>
<canvas class=cfSpark id="cfSp_${as.k}" height=36></canvas><div class=cfBtnRow id="cfAb_${as.k}"></div>`
ml.append(boxEl)
let ab=boxEl.querySelector('#cfAb_'+as.k)
btn(ab,'+1',()=>runCf('trade',{asset:as.k,qty:1},'Куплено 1 '+as.code),'action').disabled=t.cash<Math.round(px)
btn(ab,'+5',()=>runCf('trade',{asset:as.k,qty:5},'Куплено 5 '+as.code)).disabled=t.cash<Math.round(px*5)
btn(ab,'−1',()=>runCf('trade',{asset:as.k,qty:-1},'Продано 1 '+as.code)).disabled=hold<1
btn(ab,'Всё',()=>runCf('trade',{asset:as.k,qty:-hold},'Продано '+hold+' '+as.code)).disabled=hold<1
requestAnimationFrame(()=>cfDrawSpark($('#cfSp_'+as.k),hst,as.col))}}

let ledCard=document.createElement('div');ledCard.className='cfCard'
ledCard.innerHTML=`<div class=cfRow style="margin-bottom:6px"><small>ИСТОРИЯ ОПЕРАЦИЙ (${c.ledger.length})</small><div class=cfPills id=cfCatPills></div></div><div class=cfLedger id=cfTxList></div>`
body.append(ledCard)
for(let [ck,cl] of Object.entries(CF_CATS))btn($('#cfCatPills'),cl,()=>{cofferCat=ck;openCoffer('budget')},'cfPill'+(cofferCat===ck?' on':''))
let rows=c.ledger.filter(tx=>cofferCat==='all'||tx[2]===cofferCat)
let txEl=$('#cfTxList')
if(!rows.length)txEl.innerHTML='<p class=muted>Записей пока нет — они появятся после строек, налогов и космических миссий.</p>'
for(let tx of rows){
let col=CF_CAT_COL[tx[2]]||'#9ebad0',recd=tx[0]<=(c.recSeq||0)
txEl.insertAdjacentHTML('beforeend',`<div class=cfTxRow><span class=cfDay>Д${tx[1]}</span><span class=cfDot style="background:${col}"></span><span class=cfCat>${CF_CATS[tx[2]]||tx[2]}</span><span class=cfDesc>${cfLabel(tx[4])}</span><span class=cfStatus title="${recd?'Сверено':'Не сверено'}">${recd?'✓':'○'}</span><b class="${tx[3]>=0?'good':'bad'}">${fmtCf(tx[3],true)}</b></div>`)}
if(c.checks.length){
body.insertAdjacentHTML('beforeend',`<div class=cfCard><small>ПРОШЛЫЕ СВЕРКИ</small><div class=cfPills style="margin-top:4px">${c.checks.slice(0,6).map(chk=>'<span class=cfTag>✓ Д'+chk.day+' · '+fmtCf(chk.cash)+'</span>').join('')}</div></div>`)}

}else if(cofferTab==='achievements'){
let hxWrap=document.createElement('div');hxWrap.className='cfHexLayout';body.append(hxWrap)
let leftHex=document.createElement('div');leftHex.className='cfCard';leftHex.innerHTML='<small>НАГРАДЫ И ДОСТИЖЕНИЯ</small><canvas id=cfHexCanvas height=320></canvas><div class=muted style="font-size:12px;text-align:center">Нажмите на любую ячейку — награды даются за порядок, а не за деньги</div>'
let rightHex=document.createElement('div');rightHex.className='cfCard';rightHex.id='cfHexDetail'
hxWrap.append(leftHex,rightHex)

let renderDetail=()=>{
let hc=$('#cfHexCanvas'),{items}=cfHexLayout(hc.clientWidth||380,320,snap)
cfDrawHexTree(hc,snap)
let sel=items.find(x=>x.idx===cofferSelHex)||items[1]
let det=$('#cfHexDetail')
let statusTxt=sel.active?(sel.rem?'✓ Бонус активен ещё '+sel.rem+' дн.':'✓ Бонус активен'):sel.ready?'★ Можно забрать!':'○ Пока закрыто'
let condMap=[
'Все здания подключены к дороге и хватает воды, света и стоков',
'Казна сверена и не более 5 несверенных операций',
'Доход в плюсе, счастье от 70% и запас в Подушке от 5 дней',
'Серия отметок от 3 дней (или накопления от 250 ◈)',
'Есть линия снабжения, спутник или полёт на Луну',
'Выполнено хотя бы 4 из 5 основных условий'
]
det.innerHTML=`<small>ДЕТАЛИ НАГРАДЫ</small><h3 style="margin:6px 0">${sel.icon} ${sel.title}${sel.sub?' · '+sel.sub:''}</h3>
<p style="color:${sel.active?'#8ef4cf':sel.ready?'#ffd479':'#9bb3ce'}">${statusTxt}</p>
<p class=muted><b>Что нужно:</b> ${sel.cond||condMap[sel.idx]||sel.desc}</p>
<p class=muted><b>Награда:</b> ${sel.buff}</p><div id=cfHexBtns></div>`
let hb=det.querySelector('#cfHexBtns')
if(sel.idx>=0&&sel.idx<6){
btn(hb,sel.active?'Бонус активен':'Забрать бонус (+8 влияния)',()=>runCf('claim_hex',{idx:sel.idx},'Бонус включён: '+sel.title),'action').disabled=!sel.ready||sel.active
if(!online)btn(hb,'Попробовать бонус',async()=>{if(await act('demo',sel.idx))openCoffer('achievements')}).disabled=sel.active}
if(online){
det.insertAdjacentHTML('beforeend','<hr><small>КОД ИЗ COFFER</small><input id=cfTicket placeholder="Вставьте код Coffer">')
btn(det,'Применить',async()=>{if(await act('ticket',$('#cfTicket').value.trim()))openCoffer('achievements')})}
det.insertAdjacentHTML('beforeend','<div class=cfBanner><span>Веди реальный учёт в</span><a href="https://app.coffer.capital/" target="_blank" rel="noopener">Открыть настоящий Coffer ↗</a></div>')}

requestAnimationFrame(()=>{
renderDetail()
let hc=$('#cfHexCanvas')
hc.onclick=ev=>{
let r=hc.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top
let {rad,items}=cfHexLayout(r.width,r.height,snap)
let hit=items.find(it=>Math.hypot(it.x-x,it.y-y)<=rad*1.05)
if(hit){cofferSelHex=hit.idx;renderDetail()}}})}}

function openWallet(){
let CC=E.CofferChain;if(!CC)return
CC.initChain(s)
let wal=cfGetWallet(),ownedId=me()?.ids?.includes(id)?id:me()?.ids?.[0]
let snap=ownedId!=null?E.cofferSnapshot(s,uid,ownedId):null
let ch=s.chain,valid=CC.verifyChain(ch),addr=wal?.addr||snap?.addr||CC.addressOf(uid)
let cofBal=snap?snap.cofTokens:0,infBal=snap?snap.influence:0
let valEntry=ch.validators?.[snap?.addr||addr]
let runWalCh=async(n,k,msg)=>{
if(ownedId==null)return note('Сначала займите любой город')
if(await send({op:'chain',id:ownedId,n,k})){panel();if(msg)note(msg);openWallet()}}

box('💎 Кошелёк · SeleneNet (COF)','<div id=cofferApp></div>')
let app=$('#cofferApp'),body=document.createElement('div');body.className='cfBody';app.append(body)

let hero=document.createElement('div');hero.className='cfCard'
hero.innerHTML=`<div class=cfRow><small>КОШЕЛЁК КРИПТОВАЛЮТЫ COF</small><span class=cfBadgePriv style="${valid.ok?'':'border-color:#ff7c8c66;color:#ffb4be;background:#3b1822'}">${valid.ok?'● SeleneNet работает · Блок #'+valid.height:'⚠ Ошибка цепи'}</span></div>
<div class=cfRow style="align-items:baseline"><div class=cfBig style="color:#8ef2cc">${cofBal} COF</div><div class=cfSub>Влияние: <b>${infBal}</b> · Добыто блоков: <b>${valEntry?.blocks||0}</b> · Узел: <b>${snap?.isValidator?'включён':'выключен'}</b></div></div>
<div class=cfRow id=cfWalAddrRow><span class=cfAddr title="Ваш анонимный адрес в SeleneNet">${addr}</span><span class=cfBadgePriv>🔒 Казна скрыта</span></div>
<div class=cfBtnRow id=cfWalQuick></div>`
body.append(hero)
let cpBtn=btn(hero.querySelector('#cfWalAddrRow'),'📋 Копировать адрес',()=>{if(navigator.clipboard?.writeText)navigator.clipboard.writeText(addr).then(()=>note('Адрес скопирован: '+addr))})
hero.querySelector('#cfWalAddrRow').insertBefore(cpBtn,hero.querySelector('#cfWalAddrRow').lastChild)

let qa=hero.querySelector('#cfWalQuick')
if(ownedId!=null){
if(!snap.todayAttested)btn(qa,'✓ Отметиться за сегодня (+влияние)',()=>runWalCh('attest',{flags:cofferHabits},'Отметка засчитана! Влияние начислено'),'action')
btn(qa,snap.isValidator?'Выключить узел':'⚡ Включить узел',()=>runWalCh('validator',{},snap.isValidator?'Узел выключен':'Узел включён в SeleneNet!'),snap.isValidator?'':'action').disabled=!snap.isValidator&&infBal<10
btn(qa,'⛏ Добыть блок (+2 COF)',()=>runWalCh('mine_block',{},'Блок добыт! +2 COF и +4 Влияния'),'action').disabled=!ch.mempool.length&&!snap.isValidator
btn(qa,'Сеть Coffer →',()=>{if(id!==ownedId){id=ownedId;currentCell=byId.get(id);region=currentCell.r}openCoffer('chain')})
}else{
btn(qa,'Взять Люксембург и начать майнить COF',async()=>{
if(await send({op:'claim',id:0,n:null,k:0})){id=0;currentCell=byId.get(0);region=0;rebuild();panel();dirty=true;note('Люксембург под управлением — можно майнить COF!');openWallet()}},'action')}
btn(qa,'🛡 Проверить сеть',()=>{cofferAudit=CC.auditPrivacy(ch);openWallet()})

if(cofferAudit){
let au=cofferAudit
body.insertAdjacentHTML('beforeend',`<div class=cfReceipt><div class=cfRow><b>🔍 Проверка сети SeleneNet</b><span class=cfBadgePriv>${au.ok?'✓ 0 утечек':'⚠ Ошибка'}</span></div><div class=muted style="font-size:12px;margin-top:4px">Цепь SHA-256 & Merkle: <b class="${au.integrityOk?'good':'bad'}">${au.integrityOk?'в порядке':'ошибка'}</b> · Блоков: <b>${au.blocksChecked}</b> (до #${au.height}) · Утечек: <b class="${au.zeroLeakOk?'good':'bad'}">${au.violations.length}</b></div></div>`)}

let wc=document.createElement('div');wc.className='cfWalletBox';body.append(wc)
wc.innerHTML=`<div class=cfRow><small>🔑 ВХОД В КОШЕЛЁК И РЕЗЕРВНАЯ ФРАЗА (12 СЛОВ)</small></div>
<div class=muted style="font-size:11px;margin:4px 0">Публичный ключ: <code>${wal?.pub||'—'}</code> · Ключ хранится только в вашем браузере.</div>
<div class=cfHash style="margin:6px 0;padding:7px 9px;background:#091020;border-radius:8px;word-break:break-word">${cofferShowSeed?(wal?.mnemonic||''):'•••• •••• •••• •••• (нажмите «Показать 12 слов»)'}</div>
<div class=cfBtnRow id=cfWalBtns></div>
<div class=cfRow style="margin-top:8px"><input id=cfWalImp placeholder="Войти по 12 словам (через пробел)" style="margin:0;flex:1 1 200px;padding:7px 10px;border-radius:8px"><button id=cfWalImpBtn class=action>Войти</button></div>`
let wb=wc.querySelector('#cfWalBtns')
btn(wb,cofferShowSeed?'Скрыть фразу':'Показать 12 слов',()=>{cofferShowSeed=!cofferShowSeed;openWallet()})
btn(wb,'Копировать 12 слов',()=>{if(wal&&navigator.clipboard?.writeText)navigator.clipboard.writeText(wal.mnemonic).then(()=>note('12 слов скопированы'))})
btn(wb,'Скачать JSON',()=>{if(!wal)return;let b=new Blob([JSON.stringify({addr:wal.addr,pub:wal.pub,mnemonic:wal.mnemonic},null,2)],{type:'application/json'});let u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='selenenet-wallet.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)})
btn(wb,'Новый ключ',()=>{let nw=cfSetMnemonic(CC.generateMnemonic(uid+':'+Date.now()));if(nw){cofferShowSeed=true;note('Создан новый ключ: '+nw.addr);openWallet()}})
wc.querySelector('#cfWalImpBtn').onclick=()=>{let nw=cfSetMnemonic($('#cfWalImp').value);if(!nw)return note('Нужно минимум 6 слов через пробел');cofferShowSeed=true;note('Вход выполнен: '+nw.addr);openWallet()}

let blkWrap=document.createElement('div');blkWrap.className='cfCard'
blkWrap.innerHTML=`<small>⛓ ПОСЛЕДНИЕ БЛОКИ SELENENET (ВСЕГО #${valid.height} · ОЧЕРЕДЬ: ${ch.mempool.length})</small>`
body.append(blkWrap)
for(let blk of ch.blocks.slice(-5).reverse()){
let txsHtml=blk.txs.map(tx=>`<span class=cfTxPill><b>${CF_TX_LABELS[tx.type]||tx.type}</b></span>`).join('')
blkWrap.insertAdjacentHTML('beforeend',`<div class=cfBlockCard><div class=cfRow><b>Блок #${blk.height} · Д${blk.day}</b><span class=cfHash title="${blk.hash}">${blk.hash.slice(0,12)}… · merkle ${blk.merkleRoot.slice(0,8)}…</span></div><div class=cfSub>Валидатор: <b>${blk.validator}</b> · Награда: +${blk.rewardInf} влияния, +${blk.rewardCof} COF</div><div class=cfPills style="margin-top:3px">${txsHtml}</div></div>`)}
}
