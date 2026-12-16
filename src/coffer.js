let cofferTab='overview',cofferRange='all',cofferCat='all',cofferPrivate=false,cofferRecOpen=false,cofferSelHex=0
let cofferHabits={categorized:true,reconciled:true,onPlan:true,habitStreak:true,recurringTracked:true}
let cofferCsvRes=null,cofferAudit=null,cofferWalletOpen=false,cofferSpecOpen=false,cofferShowSeed=false,pendingCofferToken=''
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
history.replaceState(null,'',location.pathname+location.hash)
note('ZK-талон Coffer получен: '+pendingCofferToken)
if(typeof own==='function'&&own())openCoffer('overview')
}catch{}}

const CF_CATS={all:'Все',tax:'Налоги',build:'Стройка',space:'Космос',trade:'Торговля',invest:'Инвестиции',debt:'Долги'}
const CF_CAT_COL={tax:'#63e6be',build:'#9b8cff',space:'#58c4ff',trade:'#ffd479',invest:'#74f2ce',debt:'#ff7d8a'}
const CF_ASSETS=[
{k:'btc',code:'BTC',name:'Bitcoin',col:'#f7a948',sub:'Высокая волатильность (±7%)'},
{k:'eth',code:'ETH',name:'Ethereum',col:'#8f9eff',sub:'Смарт-контракты (±6%)'},
{k:'sel',code:'SEL',name:'Селена-ETF',col:'#5eead4',sub:'Растёт с орбитой (±3.5%+)'}
]
const CF_HABIT_LIST=[
['categorized','Разобрал операции','Категории и теги актуальны'],
['reconciled','Сверил остатки','Баланс проверен без расхождений'],
['onPlan','В рамках плана','Нет бесконтрольного перерасхода'],
['habitStreak','Держу серию','Регулярный учёт каждый цикл'],
['recurringTracked','Подписки под контролем','Учтены будущие списания и налоги']
]
const CF_TX_LABELS={
genesis:'Genesis SeleneNet',
zk_attest:'ZK-Аттестация',
validator_reg:'Регистрация ноды',
shielded_commit:'Shielded Commit',
gov_vote:'DAO Голос',
gov_exec:'Исполнение DAO'
}

function fmtCf(v,signed=false){
if(cofferPrivate)return '•••• ◈'
let n=Math.round(Number(v)||0),s=Math.abs(n).toLocaleString('ru-RU')
if(n<0)return '−'+s+' ◈'
return (signed&&n>0?'+':'')+s+' ◈'}

function cfLabel(txt){
return String(txt||'').replace(/#(\d+)/g,(_,num)=>typeof nameOf==='function'?nameOf(+num):'#'+num)}

function requireOwnedTown(){
if(!own()){box('Coffer · SeleneNet','<p>Личный кабинет и ZK-пруфы доступны только для городов под вашим управлением. В чужих городах балансы скрыты ради анонимности.</p>');btn(dlg,'Мои города',mine,'action');return false}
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
items.push({idx:-1,x:cx,y:cy,title:'100% ПОРЯДОК',sub:'Цель сети · 1 000 INF',ready:snap.orderScore>=90||snap.influence>=1000,active:snap.influence>=1000,icon:'⬡',desc:'Главная веха CofferChain: максимальная дисциплина и 1 000 Влияния без единого раскрытия баланса.',buff:'Максимальный авторитет ноды в SeleneNet'})
let votedAny=(snap.ch.proposals||[]).some(pr=>pr.voters.includes(snap.addr))
let outerMeta=[
{idx:6,title:'Валидатор',icon:'⚡',cond:'Запустите ноду-валидатор (от 10 INF, без монет)',ok:snap.isValidator||(snap.ch.validators[snap.addr]?.blocks||0)>0,buff:'Добыча блоков и +4 INF / +2 COF'},
{idx:7,title:'ZK-Пруф',icon:'🔒',cond:'Отправьте хотя бы 1 ZK-пруф привычек',ok:snap.streak>=1||(snap.c.lastAttestDay||-1)>0,buff:'Доказательство порядка без раскрытия сумм'},
{idx:8,title:'Серия 7д',icon:'🔥',cond:'Серия регулярного учёта от 7 дней',ok:snap.streak>=7,buff:'Бонус роста города +3 жит./день'},
{idx:9,title:'DAO Голос',icon:'🗳',cond:'Проголосуйте Влиянием в DAO сети',ok:votedAny,buff:'Управление правилами планеты Selene'},
{idx:10,title:'Луна',icon:'🌕',cond:'Прилунение или добыча лунной руды',ok:!!snap.t.mission?.milestones?.landed||(snap.t.minerals?.[0]||0)+(snap.t.minerals?.[1]||0)>0,buff:'Освоение орбитальной экономики'},
{idx:11,title:'Орбита',icon:'🛰',cond:'Запущенный спутник или космический полёт',ok:(s.satellites||[]).some(v=>v.id===snap.t.id)||!!snap.t.mission,buff:'Космическая независимость города'}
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
g.font=(it.idx<0?'bold 14px':'bold 14px')+' system-ui';g.textAlign='center';g.textBaseline='middle'
g.fillText(it.icon,it.x,it.y-hr*.22)
g.font=(it.idx<0?'bold 10px':'10px')+' system-ui';g.fillStyle='#eaf2ff'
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
if(tab)cofferTab=tab
if(!requireOwnedTown())return
let snap=E.cofferSnapshot(s,uid,id)
if(!snap)return
box('◉ Coffer · SeleneNet · '+nameOf(id),'<div id=cofferApp></div>')
let app=$('#cofferApp'),t=snap.t,a=snap.a,c=snap.c,mk=snap.mk,ch=snap.ch,CC=E.CofferChain
let ownedIds=me()?.ids||[id]
let runCf=async(n,k,msg)=>{if(await act('coffer',n,k)){if(msg)note(msg);openCoffer(cofferTab)}}
let runCh=async(n,k,msg)=>{if(await act('chain',n,k)){if(msg)note(msg);openCoffer(cofferTab)}}

let head=document.createElement('div');head.className='cfTop'
let idWrap=document.createElement('div');idWrap.className='cfPills'
idWrap.innerHTML='<span class=cfAddr title="Псевдонимный адрес без раскрытия казны">'+snap.addr+'</span><span class=cfBadgePriv>🔒 ZERO-WEALTH</span>'
if(ownedIds.length>1){
for(let cid of ownedIds)btn(idWrap,nameOf(cid),()=>{dlg.close();travel(cid,148);id=cid;openCoffer(cofferTab)},'cfPill'+(cid===id?' on':''))}
head.append(idWrap)

let tabsWrap=document.createElement('div');tabsWrap.className='cfTabs'
;[
['overview','🛡 Порядок и Влияние'],
['chain','⛓ Блокчейн'+(ch.mempool.length?' ('+ch.mempool.length+')':'')],
['ledger','🧾 Сверка'+(snap.unreconciled?' ('+snap.unreconciled+')':'')],
['budget','🎯 Бюджет'],
['achievements','⬡ Дерево Coffer']
].forEach(([tk,tl])=>btn(tabsWrap,tl,()=>{cofferTab=tk;openCoffer()},'cfTab'+(cofferTab===tk?' on':'')))
head.append(tabsWrap)

let rightCtrl=document.createElement('div');rightCtrl.className='cfPills'
btn(rightCtrl,cofferPrivate?'👁 Скрыто':'👁 Стример',()=>{cofferPrivate=!cofferPrivate;panel();openCoffer()},'cfPill'+(cofferPrivate?' on':''))
let ext=document.createElement('a');ext.className='cfExt';ext.href='https://app.coffer.capital/';ext.target='_blank';ext.rel='noopener';ext.textContent='app.coffer.capital ↗'
rightCtrl.append(ext);head.append(rightCtrl)
app.append(head)

let body=document.createElement('div');body.className='cfBody';app.append(body)

if(cofferTab==='overview'){
let bonusGrowth=snap.influence>0?Math.min(3,Math.floor(snap.streak/2)+(snap.activePolicy==='growth'?2:1)):0
let scaleDisc=snap.influence>=40?'−40%':'0%'
let topStrip=document.createElement('div');topStrip.className='cfGrid3';body.append(topStrip)
topStrip.innerHTML=
`<div class=cfCard><small>ВЛИЯНИЕ В СЕТИ (PoD)</small><div class=cfBig style="color:#a799ff">${snap.influence} INF</div><div class=cfSub>Рост города: <b class=good>+${bonusGrowth} жит./дн.</b> · Скидка развития: <b>${scaleDisc}</b></div></div>`+
`<div class=cfCard><small>ИНДЕКС ПОРЯДКА</small><div class=cfScore>${snap.orderScore}<span>/100</span></div><div class=cfSub>Зависит только от дисциплины, не от монет</div></div>`+
`<div class=cfCard><small>СЕРИЯ ПРИВЫЧЕК</small><div class=cfBig style="color:#8ef2cc">${snap.streak} дн.</div><div class=cfSub>Баланс токенов: <b>${snap.cofTokens} COF</b> · Нода: <b>${snap.isValidator?'Активна':'Выкл.'}</b></div></div>`

let midGrid=document.createElement('div');midGrid.className='cfGrid2';body.append(midGrid)

let zkCard=document.createElement('div');zkCard.className='cfCard'
let maskPreview=CC.flagsToMask(cofferHabits)
let nextStk=(t.day-(c.lastAttestDay??-10)<=2)?(snap.streak+1):1
let weightPreview=CC.disciplineWeight(maskPreview,nextStk)
let alreadyToday=ch.nullifiers.includes(CC.createZkProof(uid,t.day,{...cofferHabits,streak:nextStk},c.seq||0).nullifier)
zkCard.innerHTML=`<div class=cfRow><div><small>COFFER ZK-ЧЕК-ИН · PROOF-OF-DISCIPLINE</small><div class=cfSub>Раскрыто сумм в блокчейн: <b class=good>0 ◈</b> · Прогноз веса: <b id=cfZkWeight>${weightPreview}/100</b> (+${Math.max(4,Math.round(weightPreview*.25))} INF)</div></div><span class=cfBadgePriv>${alreadyToday?'✓ Отправлено за День '+t.day:'Доступно сейчас'}</span></div>
<div class=cfCheckGrid id=cfHabitsWrap></div>
<div class=cfBtnRow id=cfZkActions></div>
<div class=cfDropZone id=cfCsvDrop>
  <div><b>📂 Локальный CSV ZK-провер</b> · выписка из <code>app.coffer.capital</code> проверяется в браузере и никуда не отправляется</div>
  <div class=cfBtnRow style="margin-top:6px"><button type=button id=cfPickCsv>Выбрать CSV файл</button><button type=button id=cfDemoCsv class=cfPill>Тест с демо-выпиской (0 ◈ кэша)</button></div>
  <input type=file id=cfCsvFile accept=".csv,.txt" hidden>
</div>
<div id=cfCsvReceiptHost></div>
<div class=cfRow style="margin-top:4px;border-top:1px solid #ffffff14;padding-top:8px"><input id=cfExtTok placeholder="Вставить ZK-талон из app.coffer.capital (COF-ZK-...)" style="margin:0;flex:1 1 220px;padding:7px 10px;border-radius:8px"><button id=cfExtBtn>Привязать талон</button></div>`
midGrid.append(zkCard)
let hw=zkCard.querySelector('#cfHabitsWrap')
for(let [hk,hl,hs] of CF_HABIT_LIST){
let item=document.createElement('button');item.type='button';item.className='cfCheckItem'+(cofferHabits[hk]?' on':'')
item.innerHTML='<span>'+(cofferHabits[hk]?'☑ ':'☐ ')+'<b>'+hl+'</b></span><small>'+hs+'</small>'
item.onclick=()=>{cofferHabits[hk]=!cofferHabits[hk];openCoffer('overview')}
hw.append(item)}
let zka=zkCard.querySelector('#cfZkActions')
let zkBtn=btn(zka,'⬡ Сформировать ZK-пруф и отправить в сеть',()=>runCh('attest',{flags:cofferHabits},'ZK-пруф принят в мемпул!'),'action')
zkBtn.disabled=alreadyToday||!maskPreview
let extIn=zkCard.querySelector('#cfExtTok')
if(pendingCofferToken)extIn.value=pendingCofferToken
zkCard.querySelector('#cfExtBtn').onclick=()=>{let tok=extIn.value.trim();pendingCofferToken='';runCh('attest',{token:tok},'Внешний ZK-талон Coffer подтверждён!')}

function renderCsvReceipt(){
let host=zkCard.querySelector('#cfCsvReceiptHost');host.innerHTML=''
if(!cofferCsvRes)return
if(!cofferCsvRes.ok){host.innerHTML='<div class=cfReceipt style="border-color:#ff7c8c66;color:#ffb4be">⚠ '+cofferCsvRes.error+'</div>';return}
let {proof,receipt}=cofferCsvRes
host.innerHTML=`<div class=cfReceipt><div class=cfRow><b>✓ Квитанция приватности (Privacy Receipt)</b><span class=cfBadgePriv>Утекло сумм: ${receipt.leakedBytes} ◈</span></div>
<div class=muted style="font-size:11px;margin:4px 0">Проверено строк: <b>${receipt.rowsAnalyzed}</b> · Дней: <b>${receipt.distinctDays}</b> · Категоризация: <b>${receipt.catPct}%</b><br>Отброшены поля: <code>${receipt.strippedFields.join(', ')}</code><br>Тег: <b>${proof.tag}</b> · Вес: <b>${proof.weight}/100</b></div>
<div class=cfBtnRow><button id=cfSendCsvProof class=action>⬡ Отправить CSV ZK-пруф в сеть</button><button id=cfClearCsv class=cfPill>Скрыть</button></div></div>`
host.querySelector('#cfSendCsvProof').onclick=()=>{let pf=cofferCsvRes.proof;cofferCsvRes=null;runCh('attest',{proof:pf},'Локальный CSV ZK-пруф принят в SeleneNet!')}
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
ordCard.innerHTML=`<div class=cfRow><div><small>4 ОПОРЫ ПОРЯДКА (АНОНИМНО)</small><div class=cfSub>Никто не видит, сколько у города монет — важна только дисциплина</div></div></div><div id=cfOrdPillars></div>
<div class=cfBanner style="margin-top:auto"><span>Большой город ≠ богатый город. Порядок ускоряет рост даже при нулевой казне.</span></div>`
midGrid.append(ordCard)
let opEl=ordCard.querySelector('#cfOrdPillars')
for(let [pl,ps,pd] of snap.orderPillars){
opEl.insertAdjacentHTML('beforeend',`<div class=cfPillar><div class=cfRow><b>${pl}</b><span>${pd} · <b>${ps}/25</b></span></div><div class=cfBar><div style="width:${ps*4}%;background:${ps>=18?'#62e5b4':ps>=10?'#ffd479':'#ff7c8c'}"></div></div></div>`)}

let privCard=document.createElement('div');privCard.className='cfCard';body.append(privCard)
privCard.innerHTML=`<div class=cfRow><div><small>🔒 ЛИЧНЫЙ ПРИВАТНЫЙ ОБЗОР (ТОЛЬКО ДЛЯ ВАС)</small><div class=cfSub>Чистые активы: <b>${fmtCf(snap.netWorth)}</b>${ownedIds.length>1?' · Портфель ('+ownedIds.length+' гор.): <b>'+fmtCf(snap.totals.netWorth)+'</b>':''} · Подушка: <b>${snap.runwayDays} дн.</b></div></div>
<div class=cfPills><button class=cfPill id=cfGoChain>⛓ Сеть SeleneNet →</button><button class=cfPill id=cfGoRec>✓ Сверка казны</button></div></div><canvas id=cfNetChart height=120></canvas>`
privCard.querySelector('#cfGoChain').onclick=()=>openCoffer('chain')
privCard.querySelector('#cfGoRec').onclick=()=>{cofferRecOpen=true;openCoffer('ledger')}
requestAnimationFrame(()=>cfDrawNetChart($('#cfNetChart'),snap))
}else if(cofferTab==='chain'){
let vals=Object.values(ch.validators||{}),activeVals=vals.filter(v=>v.active)
let totInf=Math.max(1,activeVals.reduce((sum,v)=>sum+(v.influence||0),0)),myV=ch.validators[snap.addr]
let myShare=myV?.active?Math.round((myV.influence||0)/totInf*100):0
let polTitle={growth:'Приоритет Порядка (+рост)',space:'Открытый Космос (−20% запуск)',green:'Чистая Сеть (+8 счастья)'}[ch.activePolicy]||'Не выбрана'

let statsBar=document.createElement('div');statsBar.className='cfGrid3';body.append(statsBar)
statsBar.innerHTML=
`<div class=cfCard><small>SELENENET · CONSENSUS PoD</small><div class=cfBig>#${snap.chainValid.height}</div><div class=cfSub><b class="${snap.chainValid.ok?'good':'bad'}">${snap.chainValid.ok?'✓ SHA-256 цепь валидна':'⚠ Ошибка хеша'}</b> · Мемпул: <b>${ch.mempool.length}</b></div></div>`+
`<div class=cfCard><small>МОЯ НОДА-ВАЛИДАТОР</small><div class=cfRow><b style="font-size:18px;color:#8ef2cc">${snap.isValidator?'● АКТИВНА ('+myShare+'%)':'○ ОСТАНОВЛЕНА'}</b></div><div class=cfSub>Блоков: <b>${myV?.blocks||0}</b> · <b>${snap.cofTokens} COF</b> · <b>${snap.influence} INF</b></div></div>`+
`<div class=cfCard><small>ПРАВИЛО СЕТИ (DAO)</small><div style="font-size:15px;font-weight:700;color:#d6cbff">${polTitle}</div><div class=cfSub>Активных нод: <b>${activeVals.length}</b> · Выбирает Влияние, не капитал</div></div>`

let actStrip=document.createElement('div');actStrip.className='cfBtnRow';body.append(actStrip)
btn(actStrip,snap.isValidator?'Остановить ноду':'⚡ Запустить ноду-валидатор (от 10 INF, без монет)',()=>runCh('validator',{},snap.isValidator?'Нода остановлена':'Нода зарегистрирована в SeleneNet!'),snap.isValidator?'':'action').disabled=!snap.isValidator&&snap.influence<10
btn(actStrip,'⛏ Собрать блок (SHA-256 · +4 INF, +2 COF)',()=>runCh('mine_block',{},'Новый блок добыт и подписан!'),'action').disabled=!ch.mempool.length&&!snap.isValidator
btn(actStrip,'🔍 Аудит приватности цепи',()=>{cofferAudit=CC.auditPrivacy(ch);openCoffer('chain')})
btn(actStrip,'🔑 Кошелёк SeleneNet',()=>{cofferWalletOpen=!cofferWalletOpen;openCoffer('chain')},'cfPill'+(cofferWalletOpen?' on':''))
btn(actStrip,'</> API-мост app.coffer.capital',()=>{cofferSpecOpen=!cofferSpecOpen;openCoffer('chain')},'cfPill'+(cofferSpecOpen?' on':''))

if(cofferAudit){
let au=cofferAudit
body.insertAdjacentHTML('beforeend',`<div class=cfReceipt><div class=cfRow><b>🔍 ОТЧЁТ АУДИТА SELENENET</b><span class=cfBadgePriv>${au.ok?'✓ АУДИТ ПРОЙДЕН':'⚠ ОБНАРУЖЕНА ОШИБКА'}</span></div><div class=muted style="font-size:11px;margin-top:4px">Целостность SHA-256 & Merkle: <b class="${au.integrityOk?'good':'bad'}">${au.integrityOk?'OK':'ERR'}</b> · Проверено блоков: <b>${au.blocksChecked}</b> (до #${au.height}) · Операций: <b>${au.txChecked}</b> · Утечек сумм/адресов: <b class="${au.zeroLeakOk?'good':'bad'}">${au.violations.length}</b></div></div>`)}

if(cofferWalletOpen){
let wal=cfGetWallet(),wc=document.createElement('div');wc.className='cfWalletBox';body.append(wc)
wc.innerHTML=`<div class=cfRow><small>🔑 ПЕРЕНОСИМЫЙ АНОНИМНЫЙ КОШЕЛЁК SELENENET (12 СЛОВ)</small><span class=cfAddr>${wal?.addr||snap.addr}</span></div>
<div class=muted style="font-size:11px;margin:4px 0">Публичный ключ: <code>${wal?.pub||'—'}</code> · Хранится только в этом браузере</div>
<div class=cfHash style="margin:6px 0;padding:6px 8px;background:#091020;border-radius:8px">${cofferShowSeed?(wal?.mnemonic||''):'•••• •••• •••• •••• (нажми «Показать 12 слов»)'}</div>
<div class=cfBtnRow id=cfWalBtns></div>`
let wb=wc.querySelector('#cfWalBtns')
btn(wb,cofferShowSeed?'Скрыть фразу':'Показать 12 слов',()=>{cofferShowSeed=!cofferShowSeed;openCoffer('chain')})
btn(wb,'Копировать 12 слов',()=>{if(wal&&navigator.clipboard?.writeText)navigator.clipboard.writeText(wal.mnemonic).then(()=>note('12 слов скопированы'))})
btn(wb,'Скачать JSON-бекап',()=>{if(!wal)return;let b=new Blob([JSON.stringify({addr:wal.addr,pub:wal.pub,mnemonic:wal.mnemonic},null,2)],{type:'application/json'});let u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='selenenet-wallet.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)})
let impRow=document.createElement('div');impRow.className='cfRow';impRow.style.marginTop='6px'
impRow.innerHTML='<input id=cfImpSeed placeholder="Импорт 12 слов (через пробел)" style="margin:0;flex:1 1 220px;padding:6px 9px;border-radius:8px"><button id=cfImpBtn>Восстановить</button>'
wc.append(impRow)
wc.querySelector('#cfImpBtn').onclick=()=>{let nw=cfSetMnemonic($('#cfImpSeed').value);if(!nw)return note('Нужно минимум 6 слов через пробел');note('Кошелёк восстановлен: '+nw.addr);cofferShowSeed=true;openCoffer('chain')}}

if(cofferSpecOpen){
let specStr=JSON.stringify(CC.protocolSpec(),null,2),sc=document.createElement('div');sc.className='cfCard';body.append(sc)
sc.innerHTML='<div class=cfRow><small>DEVELOPER API SPEC · МОСТ COFFER ↔ SELENENET</small><button id=cfCopySpec>Копировать JSON</button></div><pre class=cfSpecPre></pre>'
sc.querySelector('pre').textContent=specStr
sc.querySelector('#cfCopySpec').onclick=()=>navigator.clipboard?.writeText?.(specStr).then(()=>note('Спецификация скопирована'))}

let midG=document.createElement('div');midG.className='cfGrid2';body.append(midG)
let shCard=document.createElement('div');shCard.className='cfCard'
let canClaimDay=t.day-(c.lastShieldClaim??-10)>=5
shCard.innerHTML=`<small>SHIELDED RELAY POOL · АНОНИМНАЯ КАССА ВЗАИМОПОМОЩИ</small><div class=cfBig style="color:#62e5b4">${ch.shieldPool} ◈</div>
<p class=muted>Вместо прямых переводов между друзьями (которые можно отследить) переводы идут через общий пул в виде обезличенных ZK-обязательств (0 адресов и 0 сумм в блокчейне).</p>
<div class=cfBtnRow id=cfShBtns></div>`
midG.append(shCard)
let sb=shCard.querySelector('#cfShBtns')
btn(sb,'🔒 Внести 20 ◈ → +8 INF',()=>runCh('shielded_send',{},'Анонимный commit записан в сеть!')).disabled=t.cash<20
btn(sb,'🎁 Грант сети +25 ◈',()=>runCh('shielded_claim',{},'Анонимный грант зачислен (+25 ◈)!'),'action').disabled=snap.orderScore<65||ch.shieldPool<25||!canClaimDay

let daoCard=document.createElement('div');daoCard.className='cfCard';daoCard.innerHTML='<small>DAO СЕТИ · ГОЛОСОВАНИЕ ВЛИЯНИЕМ (НЕ КАПИТАЛОМ)</small>';midG.append(daoCard)
for(let pr of ch.proposals){
let voted=pr.voters.includes(snap.addr),activeP=ch.activePolicy===pr.id
let pe=document.createElement('div');pe.className='cfPropCard'
pe.innerHTML=`<div class=cfRow><b>${pr.title}${activeP?' ✓':''}</b><span>${pr.votes}/35 INF</span></div><div class=muted style="font-size:11px">${pr.desc}</div><div class=cfBar><div style="width:${Math.min(100,Math.round(pr.votes/35*100))}%;background:#9f8bff"></div></div>`
let vb=btn(pe,voted?'Голос учтён':'Голосовать ('+snap.influence+' INF)',()=>runCh('vote',{propId:pr.id},'Голос записан в мемпул DAO!'),'cfPill'+(voted?' on':''))
vb.disabled=voted||snap.influence<5
daoCard.append(pe)}

let expCard=document.createElement('div');expCard.className='cfCard'
expCard.innerHTML=`<small>РЕЙТИНГ ВАЛИДАТОРОВ PoD (${vals.length} · РАНЖИРОВАНИЕ ПО ДИСЦИПЛИНЕ)</small><div id=cfValBoard></div>`
body.append(expCard)
let vbEl=expCard.querySelector('#cfValBoard')
for(let v of vals.slice().sort((x,y)=>(y.influence||0)-(x.influence||0))){
let pct=v.active?Math.round((v.influence||0)/totInf*100):0,isMe=v.addr===snap.addr
vbEl.insertAdjacentHTML('beforeend',`<div class=cfValRow><b>${isMe?'★ Вы · ':''}${v.label||v.addr}</b><span class=cfHash>${v.addr}</span><span><b>${v.influence||0} INF</b> · ${v.blocks||0} бл. · ${v.active?pct+'%':'выкл'}</span></div>`)}

let blkCard=document.createElement('div');blkCard.className='cfCard'
blkCard.innerHTML=`<small>ОБОЗРЕВАТЕЛЬ БЛОКОВ SELENENET (ПОСЛЕДНИЕ ${Math.min(10,ch.blocks.length)} ИЗ #${snap.chainValid.height})</small>`
body.append(blkCard)
for(let blk of ch.blocks.slice(-10).reverse()){
let txsHtml=blk.txs.map(tx=>{
let lbl=CF_TX_LABELS[tx.type]||tx.type
let meta=tx.tag?tx.tag+(tx.src?' ['+tx.src+']':''):tx.commit?'commit:'+tx.commit.slice(0,10):tx.propId?tx.propId:tx.addr||''
return `<span class=cfTxPill><b>${lbl}</b> ${meta}</span>`}).join('')
blkCard.insertAdjacentHTML('beforeend',`<div class=cfBlockCard><div class=cfRow><b>Блок #${blk.height} · Д${blk.day}</b><span class=cfHash title="${blk.hash}">hash: ${blk.hash.slice(0,12)}… · prev: ${blk.prevHash.slice(0,8)}… · merkle: ${blk.merkleRoot.slice(0,8)}…</span></div><div class=cfSub>Валидатор: <b>${blk.validator}</b> (вес ${blk.validatorWeight}) · Награда: +${blk.rewardInf} INF, +${blk.rewardCof} COF</div><div class=cfPills style="margin-top:4px">${txsHtml}</div></div>`)}
}else if(cofferTab==='ledger'){
let recCard=document.createElement('div');recCard.className='cfCard'
let lastChk=c.checks?.[0]
recCard.innerHTML=`<div class=cfRow><div><small>ЗВІРКА КАЗНИ · 🔒 ПРИВАТНЫЙ ЖУРНАЛ (НЕ ПУБЛИКУЕТСЯ В БЛОКЧЕЙН)</small><div>Не сверено операций: <b style="color:${snap.unreconciled?'#ffd479':'#8ef2cc'}">${snap.unreconciled}</b>${lastChk?' · Последний чек: День '+lastChk.day+' («'+lastChk.note+'»)':''}</div></div>
<div class=cfBtnRow><button class="cfBtnPrimary" id=cfToggleRec>✓ Провести звірку</button><button id=cfCsvBtn>⬇ Выписка CSV</button></div></div>`
body.append(recCard)
recCard.querySelector('#cfToggleRec').onclick=()=>{cofferRecOpen=!cofferRecOpen;openCoffer('ledger')}
recCard.querySelector('#cfCsvBtn').onclick=()=>cfDownloadCsv(snap)
if(cofferRecOpen){
let canBuff=t.day-(c.lastRecDay??-10)>=6
let panelRec=document.createElement('div');panelRec.className='cfRecBox'
panelRec.innerHTML=`<div><b>Мастер сверки · 3 шага</b><div class=muted>1. Сверка остатка казны: <b>${fmtCf(snap.cash)}</b> · 2. Проверка последних ${snap.unreconciled} записей · 3. ${canBuff?'Награда: «Точный учёт» (−30% содержания на 5 дн.) и +10 опыта':'Сброс чекпоинта (бонус раз в 6 дн.)'}</div></div>
<div class=cfRow style="margin-top:8px"><input id=cfRecNote maxlength=48 placeholder="Комментарий к чеку сверки (День ${t.day})"><button class="action" id=cfRecDone>Поставить печать сверки</button></div>`
recCard.append(panelRec)
panelRec.querySelector('#cfRecDone').onclick=()=>{let nv=$('#cfRecNote').value;cofferRecOpen=false;runCf('reconcile',{note:nv},'Чек сверки сохранён')}}

let ledCard=document.createElement('div');ledCard.className='cfCard'
ledCard.innerHTML=`<div class=cfRow style="margin-bottom:8px"><small>ЛИЧНЫЕ ТРАНЗАКЦІЇ (${c.ledger.length})</small><div class=cfPills id=cfCatPills></div></div><div class=cfLedger id=cfTxList></div>`
body.append(ledCard)
for(let [ck,cl] of Object.entries(CF_CATS))btn($('#cfCatPills'),cl,()=>{cofferCat=ck;openCoffer('ledger')},'cfPill'+(cofferCat===ck?' on':''))
let rows=c.ledger.filter(tx=>cofferCat==='all'||tx[2]===cofferCat)
let txEl=$('#cfTxList')
if(!rows.length)txEl.innerHTML='<p class=muted>Записей пока нет — они появятся с наступлением новых игровых суток, стройками и полётами.</p>'
for(let tx of rows){
let col=CF_CAT_COL[tx[2]]||'#9ebad0',recd=tx[0]<=(c.recSeq||0)
txEl.insertAdjacentHTML('beforeend',`<div class=cfTxRow><span class=cfDay>Д${tx[1]}</span><span class=cfDot style="background:${col}"></span><span class=cfCat>${CF_CATS[tx[2]]||tx[2]}</span><span class=cfDesc>${cfLabel(tx[4])}</span><span class=cfStatus title="${recd?'Сверено':'После чека'}">${recd?'✓':'○'}</span><b class="${tx[3]>=0?'good':'bad'}">${fmtCf(tx[3],true)}</b></div>`)}
if(c.checks.length){
body.insertAdjacentHTML('beforeend',`<div class=cfCard><small>ИСТОРИЯ СВЕРОК</small><div class=cfPills style="margin-top:6px">${c.checks.slice(0,6).map(ch=>'<span class=cfTag>✓ Д'+ch.day+' · '+fmtCf(ch.cash)+' · '+ch.note+'</span>').join('')}</div></div>`)}
}else if(cofferTab==='budget'){
let bHero=document.createElement('div');bHero.className='cfCard'
bHero.innerHTML=`<div class=cfRow style="margin-bottom:6px"><small>🔒 ПРИВАТНЫЙ БЮДЖЕТ · НЕ ВЛИЯЕТ НА ВЕС НОДЫ В СЕТИ</small><span class=cfBadgePriv>Личные расчёты</span></div>
<div class=cfGrid3><div><small>МОЖНО ПОТРАТИТЬ</small><div class=cfBig>${fmtCf(snap.safeToSpend)}</div><div class=muted>Сверх 3-дневного резерва</div></div>
<div><small>ПОДУШКА · RUNWAY</small><div class=cfBig>${snap.runwayDays} дн.</div><div class=muted>В резерве: ${fmtCf(snap.vault)}</div></div>
<div><small>САЛЬДО ЗА 6 ДНЕЙ</small><div class="cfBig ${a.income>=0?'good':'bad'}">${fmtCf(a.income*6,true)}</div><div class=muted>Доход: ${fmtCf(a.income,true)}/день</div></div></div>
<div class=cfRow style="margin-top:10px;border-top:1px solid #ffffff16;padding-top:10px"><span>Налоговая ставка:</span><div class=cfPills id=cfTaxPills></div></div>`
body.append(bHero)
let taxName=['Низкие (+счастье)','Обычные','Высокие (+доход)'][t.policy+1]
btn($('#cfTaxPills'),taxName+' ↻',async()=>{if(await act('policy'))openCoffer('budget')},'cfPill on')
if(a.income<=0&&t.cash<=24)btn($('#cfTaxPills'),'Запросить резерв +60 ◈',async()=>{if(await act('reserve'))openCoffer('budget')},'action')

let envCard=document.createElement('div');envCard.className='cfCard';envCard.innerHTML='<small>КОНВЕРТЫ РАСХОДОВ СЛУЖБ</small>';body.append(envCard)
for(let [fi,fl,kinds] of [[0,'Энергия, вода, стоки',[3,15,17]],[1,'Школы, клиники, парки',[6,7,8,13,14]],[2,'Дороги и логистика',[]]]){
let curF=t.fund?.[fi]??100,upkeep=fi===2?Math.round(Object.keys(t.roads||{}).length*.018*curF/100):Math.round(t.lots.reduce((sum,[k,l])=>sum+(kinds.includes(k)?E.types[k][6]*l*curF/100:0),0))
let er=document.createElement('div');er.className='cfEnv'
er.innerHTML=`<div class=cfRow><b>${fl}</b><span>${curF}% · ${fmtCf(upkeep)}/день</span></div>
<div class=cfPaceTrack><div class="cfPaceFill${curF>100?' over':''}" style="width:${Math.min(100,Math.round(curF/150*100))}%"></div><i class=cfPaceTick style="left:66.6%"></i></div>
<input type=range min=50 max=150 step=25 value=${curF}>`
er.querySelector('input').onchange=async ev=>{if(await act('fund',fi,+ev.target.value))openCoffer('budget')}
envCard.append(er)}

let vdGrid=document.createElement('div');vdGrid.className='cfGrid2';body.append(vdGrid)
let vCard=document.createElement('div');vCard.className='cfCard'
vCard.innerHTML=`<small>ПОДУШКА (VAULT · +4% / 6 ДН.)</small><div class=cfBig>${fmtCf(snap.vault)}</div><p class=muted>Начисление каждые 6 дней (+${fmtCf(Math.max(1,Math.round(snap.vault*.04)))}). Казна: <b>${fmtCf(snap.cash)}</b>.</p><div class=cfBtnRow id=cfVaultBtns></div>`
vdGrid.append(vCard)
let vb=vCard.querySelector('#cfVaultBtns')
btn(vb,'+100 ◈',()=>runCf('vault',{amount:100},'+100 ◈ в Подушку'),'action').disabled=t.cash<100
btn(vb,'−100 ◈',()=>runCf('vault',{amount:-100},'Вывод 100 ◈')).disabled=snap.vault<100
btn(vb,'Снять всё',()=>runCf('vault',{amount:-snap.vault},'Подушка переведена в казну')).disabled=snap.vault<=0

let dCard=document.createElement('div');dCard.className='cfCard'
dCard.innerHTML=`<small>КРЕДИТНАЯ ЛИНИЯ</small><div class=cfBig style="color:${snap.debt?'#ff98a4':'#8ef2cc'}">${fmtCf(snap.debt)}</div><p class=muted>Лимит 25% застройки: <b>${fmtCf(snap.creditLimit)}</b> · Ставка: <b>2.5%/дн.</b></p><div class=cfBtnRow id=cfDebtBtns></div>`
vdGrid.append(dCard)
let db=dCard.querySelector('#cfDebtBtns')
btn(db,'Взять +300 ◈',()=>runCf('loan',{amount:300},'+300 ◈ кредит')).disabled=snap.debt+300>snap.creditLimit
btn(db,'Погасить 150 ◈',()=>runCf('loan',{amount:-150},'Погашено по займу'),'action').disabled=snap.debt<=0||t.cash<=0
btn(db,'Погасить всё',()=>runCf('loan',{amount:-snap.debt},'Займ погашен')).disabled=snap.debt<=0||t.cash<=0

let mkCard=document.createElement('div');mkCard.className='cfCard';mkCard.innerHTML=`<small>ЛИЧНЫЕ РЫНКИ · ПОРТФЕЛЬ ${fmtCf(snap.marketVal)}</small><div class=cfGrid3 id=cfMkList></div>`;body.append(mkCard)
let ml=mkCard.querySelector('#cfMkList')
for(let as of CF_ASSETS){
let hst=mk.hist[as.k]||[mk[as.k]],px=mk[as.k],prev=hst.at(-2)??px,pct=prev?((px-prev)/prev*100):0,hold=c.port[as.k]||0
let boxEl=document.createElement('div');boxEl.className='cfSubCard'
boxEl.innerHTML=`<div class=cfRow><b>${as.code} · ${as.name}</b><span class="${pct>=0?'good':'bad'}">${pct>=0?'+':''}${pct.toFixed(1)}%</span></div>
<div class=cfRow style="margin:4px 0"><b style="font-size:17px;color:${as.col}">${px.toFixed(1)} ◈</b><span class=muted>В портфеле: ${hold}</span></div>
<canvas class=cfSpark id="cfSp_${as.k}" height=36></canvas><div class=cfBtnRow id="cfAb_${as.k}"></div>`
ml.append(boxEl)
let ab=boxEl.querySelector('#cfAb_'+as.k)
btn(ab,'+1',()=>runCf('trade',{asset:as.k,qty:1},'Куплено 1 '+as.code),'action').disabled=t.cash<Math.round(px)
btn(ab,'+5',()=>runCf('trade',{asset:as.k,qty:5},'Куплено 5 '+as.code)).disabled=t.cash<Math.round(px*5)
btn(ab,'−1',()=>runCf('trade',{asset:as.k,qty:-1},'Продано 1 '+as.code)).disabled=hold<1
btn(ab,'Всё',()=>runCf('trade',{asset:as.k,qty:-hold},'Продано '+hold+' '+as.code)).disabled=hold<1
requestAnimationFrame(()=>cfDrawSpark($('#cfSp_'+as.k),hst,as.col))}
}else if(cofferTab==='achievements'){
let hxWrap=document.createElement('div');hxWrap.className='cfHexLayout';body.append(hxWrap)
let leftHex=document.createElement('div');leftHex.className='cfCard';leftHex.innerHTML='<small>ДЕРЕВО НАВЫКОВ · COFFER CLUB & SELENENET</small><canvas id=cfHexCanvas height=320></canvas><div class=muted style="font-size:11px;text-align:center">Нажми на любой гекс — успех считается по Порядку и исследованиям, а не по деньгам</div>'
let rightHex=document.createElement('div');rightHex.className='cfCard';rightHex.id='cfHexDetail'
hxWrap.append(leftHex,rightHex)

let renderDetail=()=>{
let hc=$('#cfHexCanvas'),{items}=cfHexLayout(hc.clientWidth||380,320,snap)
cfDrawHexTree(hc,snap)
let sel=items.find(x=>x.idx===cofferSelHex)||items[1]
let det=$('#cfHexDetail')
let statusTxt=sel.active?(sel.rem?'✓ Активен ещё '+sel.rem+' дн.':'✓ Выполнено'):sel.ready?'★ Условия выполнены — можно забрать!':'○ Условия пока не выполнены'
let condMap=[
'Все здания подключены к дороге и нет дефицита энергии/воды/стоков',
'Проведена сверка казны и не более 5 несверенных операций',
'Положительный доход, счастье ≥ 70% и Подушка от 5 дней',
'Серия регулярного учёта от 3 дней (или Подушка/рынок от 250 ◈)',
'Открыта линия, запущен спутник или лунная миссия',
'Выполнены хотя бы 4 из 5 базовых вех Coffer'
]
det.innerHTML=`<small>ИНСПЕКТОР ГЕКСА</small><h3 style="margin:6px 0">${sel.icon} ${sel.title}${sel.sub?' · '+sel.sub:''}</h3>
<p style="color:${sel.active?'#8ef4cf':sel.ready?'#ffd479':'#9bb3ce'}">${statusTxt}</p>
<p class=muted><b>Условие:</b> ${sel.cond||condMap[sel.idx]||sel.desc}</p>
<p class=muted><b>Эффект:</b> ${sel.buff}</p><div id=cfHexBtns></div>`
let hb=det.querySelector('#cfHexBtns')
if(sel.idx>=0&&sel.idx<6){
btn(hb,sel.active?'Бонус активен':'Активировать бонус (+8 очк.)',()=>runCf('claim_hex',{idx:sel.idx},'Активирован бонус: '+sel.sub),'action').disabled=!sel.ready||sel.active
if(!online)btn(hb,'Демо-просмотр бонуса',async()=>{if(await act('demo',sel.idx))openCoffer('achievements')}).disabled=sel.active}
if(online){
det.insertAdjacentHTML('beforeend','<hr><small>ПОДКЛЮЧЕНИЕ СЕРВЕРА COFFER</small><p class=muted>Адрес ноды: <b>'+snap.addr+'</b></p><input id=cfTicket placeholder="Подписанный талон Coffer">')
btn(det,'Применить талон',async()=>{if(await act('ticket',$('#cfTicket').value.trim()))openCoffer('achievements')})}
det.insertAdjacentHTML('beforeend','<div class=cfBanner><span>Веди реальный учёт без утечек в</span><a href="https://app.coffer.capital/" target="_blank" rel="noopener">app.coffer.capital ↗</a></div>')}

requestAnimationFrame(()=>{
renderDetail()
let hc=$('#cfHexCanvas')
hc.onclick=ev=>{
let r=hc.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top
let {rad,items}=cfHexLayout(r.width,r.height,snap)
let hit=items.find(it=>Math.hypot(it.x-x,it.y-y)<=rad*1.05)
if(hit){cofferSelHex=hit.idx;renderDetail()}}})}}
