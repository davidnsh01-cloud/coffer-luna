let cofferTab='overview',cofferRange='all',cofferCat='all',cofferPrivate=false,cofferRecOpen=false,cofferSelHex=0

const CF_CATS={all:'Все',tax:'Налоги',build:'Стройка',space:'Космос',trade:'Торговля',invest:'Инвестиции',debt:'Долги'}
const CF_CAT_COL={tax:'#63e6be',build:'#9b8cff',space:'#58c4ff',trade:'#ffd479',invest:'#74f2ce',debt:'#ff7d8a'}
const CF_ASSETS=[
{k:'btc',code:'BTC',name:'Bitcoin',col:'#f7a948',sub:'Высокая волатильность (±7%)'},
{k:'eth',code:'ETH',name:'Ethereum',col:'#8f9eff',sub:'Смарт-контракты (±6%)'},
{k:'sel',code:'SEL',name:'Селена-ETF',col:'#5eead4',sub:'Растёт с орбитой (±3.5%+)'}
]

function fmtCf(v,signed=false){
if(cofferPrivate)return '•••• ◈'
let n=Math.round(Number(v)||0),s=Math.abs(n).toLocaleString('ru-RU')
if(n<0)return '−'+s+' ◈'
return (signed&&n>0?'+':'')+s+' ◈'}

function cfLabel(txt){
return String(txt||'').replace(/#(\d+)/g,(_,num)=>typeof nameOf==='function'?nameOf(+num):'#'+num)}

function requireOwnedTown(){
if(!own()){box('Coffer Capital','<p>Финансовый кабинет доступен для городов под вашим управлением. Выберите свой город или возьмите управление свободным.</p>');btn(dlg,'Мои города',mine,'action');return false}
return true}

function cfDrawNetChart(canvas,snap){
if(!canvas)return
let r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2)
let w=Math.max(260,Math.round(r.width)),h=Math.max(150,Math.round(r.height))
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
let padL=10,padR=48,padT=14,padB=22,pw=w-padL-padR,ph=h-padT-padB
g.strokeStyle='rgba(155,185,235,.12)';g.lineWidth=1;g.font='10px ui-monospace,monospace';g.fillStyle='#89a3c2';g.textAlign='left'
for(let i=0;i<=3;i++){
let y=padT+ph*i/3,v=Math.round(maxV*(1-i/3))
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
let idxs=[0,Math.floor((pts.length-1)/2),pts.length-1]
for(let i of new Set(idxs))g.fillText('Д'+pts[i][0],xAt(i),h-6)}

function cfDrawSpark(canvas,hist,col){
if(!canvas||!hist?.length)return
let r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2)
let w=Math.max(80,Math.round(r.width||120)),h=Math.max(34,Math.round(r.height||38))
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
items.push({idx:-1,x:cx,y:cy,title:'1 МЛН ◈',sub:'Цель капитала',ready:snap.netWorth>=1e6,active:snap.netWorth>=1e6,icon:'◈',desc:'Главная веха Coffer: чистый капитал города 1 000 000 ◈.',buff:'Легендарный статус мира Selene'})
let outerMeta=[
{idx:6,title:'Орбита',icon:'🛰',cond:'Запустите спутник или полёт',ok:(s.satellites||[]).some(v=>v.id===snap.t.id)||!!snap.t.mission,buff:'Признание космической державы'},
{idx:7,title:'Луна',icon:'🌕',cond:'Прилунение или добытая руда',ok:!!snap.t.mission?.milestones?.landed||(snap.t.minerals?.[0]||0)+(snap.t.minerals?.[1]||0)>0,buff:'Лунная сырьевая база'},
{idx:8,title:'Крипто',icon:'₿',cond:'Портфель от 300 ◈',ok:snap.marketVal>=300,buff:'Диверсификация в рынках'},
{idx:9,title:'Подушка',icon:'🛡',cond:'Запас казны на 8+ дней',ok:snap.runwayDays>=8,buff:'Устойчивость к кризисам'},
{idx:10,title:'Торговец',icon:'✈',cond:'Открытая линия или рейс',ok:(snap.t.routes?.length||0)>0,buff:'Межгородской торговый узел'},
{idx:11,title:'Магнат',icon:'🏛',cond:'Чистые активы 25 000+ ◈',ok:snap.netWorth>=25000,buff:'Крупный капитал города'}
]
for(let i=0;i<6;i++){
let a=-Math.PI/2+i*Math.PI/3,m=E.medals[i]
items.push({idx:i,x:cx+Math.cos(a)*rad*1.92,y:cy+Math.sin(a)*rad*1.92,title:m[0],sub:m[1],buff:m[2],len:m[3],ready:snap.hexReady[i],active:!!snap.t.buffs[i],rem:snap.t.buffs[i]||0,icon:['⬡','✓','▦','◈','↻','★'][i]})
let ao=-Math.PI/2+i*Math.PI/3+Math.PI/6,om=outerMeta[i]
items.push({idx:om.idx,x:cx+Math.cos(ao)*rad*3.22,y:cy+Math.sin(ao)*rad*3.22,title:om.title,sub:'Мастерство',cond:om.cond,buff:om.buff,ready:om.ok,active:om.ok,icon:om.icon})}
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
g.font=(it.idx<0?'bold 15px':'bold 14px')+' system-ui';g.textAlign='center';g.textBaseline='middle'
g.fillText(it.icon,it.x,it.y-hr*.22)
g.font=(it.idx<0?'bold 11px':'10px')+' system-ui';g.fillStyle='#eaf2ff'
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
box('◉ Coffer Capital · '+nameOf(id),'<div id=cofferApp></div>')
let app=$('#cofferApp'),t=snap.t,a=snap.a,c=snap.c,mk=snap.mk
let ownedIds=me()?.ids||[id]
let run=async(n,k,msg)=>{if(await act('coffer',n,k)){if(msg)note(msg);openCoffer(cofferTab)}}
let head=document.createElement('div');head.className='cfTop'
if(ownedIds.length>1){
let citiesWrap=document.createElement('div');citiesWrap.className='cfPills'
for(let cid of ownedIds){let b=btn(citiesWrap,nameOf(cid),()=>{dlg.close();travel(cid,148);id=cid;openCoffer(cofferTab)},'cfPill'+(cid===id?' on':''))}
head.append(citiesWrap)}
let tabsWrap=document.createElement('div');tabsWrap.className='cfTabs'
;[
['overview','Огляд'],
['accounts','Рахунки'],
['ledger','Транзакції'+(snap.unreconciled?' ('+snap.unreconciled+')':'')],
['budget','Бюджет'],
['achievements','Досягнення']
].forEach(([tk,tl])=>btn(tabsWrap,tl,()=>{cofferTab=tk;openCoffer()},'cfTab'+(cofferTab===tk?' on':'')))
head.append(tabsWrap)
let rightCtrl=document.createElement('div');rightCtrl.className='cfPills'
btn(rightCtrl,cofferPrivate?'👁 Скрыто':'👁 Стример',()=>{cofferPrivate=!cofferPrivate;panel();openCoffer()},'cfPill'+(cofferPrivate?' on':''))
let ext=document.createElement('a');ext.className='cfExt';ext.href='https://app.coffer.capital/';ext.target='_blank';ext.rel='noopener';ext.textContent='app.coffer.capital ↗'
rightCtrl.append(ext);head.append(rightCtrl)
app.append(head)

let body=document.createElement('div');body.className='cfBody';app.append(body)

if(cofferTab==='overview'){
let hist=c.hist||[],prevNw=hist.length?hist[Math.max(0,hist.length-2)][5]:snap.netWorth
let dNw=snap.netWorth-prevNw,allVals=hist.map(x=>x[5]).concat(snap.netWorth)
let hiV=Math.max(...allVals),loV=Math.min(...allVals)
let topGrid=document.createElement('div');topGrid.className='cfGrid2';body.append(topGrid)
let hero=document.createElement('div');hero.className='cfCard cfHero'
hero.innerHTML=`<div class=cfRow><div><small>ЧИСТЫЕ АКТИВЫ · ${nameOf(id)}</small><div class=cfBig>${fmtCf(snap.netWorth)}</div>
<div class=cfSub><span class="${dNw>=0?'good':'bad'}">${fmtCf(dNw,true)}</span> за сутки · H ${fmtCf(hiV)} · L ${fmtCf(loV)}${ownedIds.length>1?' · Портфель ('+ownedIds.length+' гор.): <b>'+fmtCf(snap.totals.netWorth)+'</b>':''}</div></div>
<div class=cfPills id=cfRangePills></div></div><canvas id=cfNetChart height=168></canvas><div class=cfAlloc id=cfAllocBar></div><div class=cfLeg id=cfAllocLeg></div>`
topGrid.append(hero)
for(let [rk,rl] of [['7d','7д'],['30d','30д'],['all','Усе']])btn($('#cfRangePills'),rl,()=>{cofferRange=rk;cfDrawNetChart($('#cfNetChart'),snap);renderRangeState()},'cfPill'+(cofferRange===rk?' on':''))
function renderRangeState(){[...$('#cfRangePills').children].forEach((b,i)=>b.classList.toggle('on',['7d','30d','all'][i]===cofferRange))}
let segs=[
['Казна',snap.cash,'#62e5b4'],
['Подушка',snap.vault,'#38bdf8'],
['Рынки',snap.marketVal,'#5496ff'],
['Недвижимость',snap.realEstate,'#9f8bff'],
['Склад и Луна',snap.goodsVal+snap.mineralsVal,'#ffd479']
],totPos=Math.max(1,segs.reduce((s,x)=>s+x[1],0))
let ab=$('#cfAllocBar'),lg=$('#cfAllocLeg')
for(let [sn,sv,sc] of segs){if(sv<=0)continue;let pct=(sv/totPos*100);ab.insertAdjacentHTML('beforeend','<div style="width:'+pct.toFixed(1)+'%;background:'+sc+'" title="'+sn+': '+fmtCf(sv)+'"></div>');lg.insertAdjacentHTML('beforeend','<span><i style="background:'+sc+'"></i>'+sn+' '+Math.round(pct)+'%</span>')}
if(snap.debt>0){ab.insertAdjacentHTML('beforeend','<div class=cfDebtBar style="width:'+Math.min(35,Math.round(snap.debt/totPos*100))+'%" title="Долг: '+fmtCf(snap.debt)+'"></div>');lg.insertAdjacentHTML('beforeend','<span><i style="background:#ff7c8c"></i>Долг −'+fmtCf(snap.debt)+'</span>')}

let healthCard=document.createElement('div');healthCard.className='cfCard'
let hGrade=snap.healthScore>=80?'Відмінно':snap.healthScore>=55?'Надійно':'Увага'
healthCard.innerHTML=`<div class=cfRow><div><small>ФІНАНСОВЕ ЗДОРОВ'Я</small><div class=cfScore>${snap.healthScore}<span>/100</span> <em>${hGrade}</em></div></div><span class=cfTag>Подушка: ${snap.runwayDays} дн.</span></div><div id=cfPillars></div>`
topGrid.append(healthCard)
let pEl=healthCard.querySelector('#cfPillars')
for(let [pl,ps,pd] of snap.pillars){
pEl.insertAdjacentHTML('beforeend',`<div class=cfPillar><div class=cfRow><b>${pl}</b><span>${pd} · <b>${ps}/20</b></span></div><div class=cfBar><div style="width:${ps*5}%;background:${ps>=14?'#62e5b4':ps>=8?'#ffd479':'#ff7c8c'}"></div></div></div>`)}

let botGrid=document.createElement('div');botGrid.className='cfGrid2';body.append(botGrid)
let msCard=document.createElement('div');msCard.className='cfCard'
let miles=[1500,5000,15000,50000,100000,1000000],nextM=miles.find(m=>snap.netWorth<m)||1e6
msCard.innerHTML=`<small>ВІХИ КАПІТАЛУ</small><div class=cfRow style="margin:6px 0"><b>Следующая цель: ${fmtCf(nextM)}</b><span>${Math.min(100,Math.round(snap.netWorth/nextM*100))}%</span></div><div class=cfMiles>${miles.map(m=>'<div class="cfMile'+(snap.netWorth>=m?' on':'')+'">'+(m>=1e6?'1M':(m/1000)+'k')+'</div>').join('')}</div>`
botGrid.append(msCard)

let actCard=document.createElement('div');actCard.className='cfCard'
actCard.innerHTML=`<small>БЫСТРЫЕ ДЕЙСТВИЯ · ДЕНЬ ${t.day}</small><p class=muted>Сверено до чека #${c.recSeq} · не сверено операций: <b>${snap.unreconciled}</b> · доход города: <b class="${a.income>=0?'good':'bad'}">${fmtCf(a.income,true)}</b>/дн.</p><div class=cfBtnRow id=cfQuickBtns></div>`
botGrid.append(actCard)
let qb=actCard.querySelector('#cfQuickBtns')
btn(qb,'✓ Сверка (Точный учёт −30%)',()=>{cofferRecOpen=true;openCoffer('ledger')},'action')
btn(qb,'🛡 +100 ◈ в Подушку',()=>run('vault',{amount:100},'+100 ◈ в Подушку')).disabled=t.cash<100
btn(qb,'🚀 Космоцентр',spaceProgram)

requestAnimationFrame(()=>cfDrawNetChart($('#cfNetChart'),snap))
}else if(cofferTab==='accounts'){
let topG=document.createElement('div');topG.className='cfGrid2';body.append(topG)

let vCard=document.createElement('div');vCard.className='cfCard'
let nextYDay=Math.max(0,6-(t.day-(c.lastVaultDay||0)))
vCard.innerHTML=`<small>ПОДУШКА · COFFER VAULT (+4% / 6 ДН.)</small><div class=cfBig>${fmtCf(snap.vault)}</div><p class=muted>Защита от кризисов и пассивный сложный доход: +${fmtCf(Math.max(1,Math.round(snap.vault*.04)))} каждые 6 дней (${snap.vault>0?'до начисления '+nextYDay+' дн.':'пополните от 100 ◈'}). Казна: <b>${fmtCf(snap.cash)}</b>.</p><div class=cfBtnRow id=cfVaultBtns></div>`
topG.append(vCard)
let vb=vCard.querySelector('#cfVaultBtns')
btn(vb,'+100 ◈',()=>run('vault',{amount:100},'+100 ◈ в Подушку'),'action').disabled=t.cash<100
btn(vb,'+250 ◈',()=>run('vault',{amount:250},'+250 ◈ в Подушку')).disabled=t.cash<250
btn(vb,'−100 ◈',()=>run('vault',{amount:-100},'Вывод 100 ◈')).disabled=snap.vault<100
btn(vb,'Снять всё',()=>run('vault',{amount:-snap.vault},'Подушка переведена в казну')).disabled=snap.vault<=0

let dCard=document.createElement('div');dCard.className='cfCard'
dCard.innerHTML=`<small>КРЕДИТНАЯ ЛИНИЯ COFFER</small><div class=cfBig style="color:${snap.debt?'#ff98a4':'#8ef2cc'}">${fmtCf(snap.debt)}</div><p class=muted>Доступный лимит под залог недвижимости (25%): <b>${fmtCf(snap.creditLimit)}</b>. Ставка: <b>2.5%/день</b>${snap.debt?' (~'+fmtCf(snap.dailyInterest)+'/день)':''}.</p><div class=cfBtnRow id=cfDebtBtns></div>`
topG.append(dCard)
let db=dCard.querySelector('#cfDebtBtns')
btn(db,'Взять +300 ◈',()=>run('loan',{amount:300},'+300 ◈ кредит')).disabled=snap.debt+300>snap.creditLimit
btn(db,'Погасить 150 ◈',()=>run('loan',{amount:-150},'Погашено по займу'),'action').disabled=snap.debt<=0||t.cash<=0
btn(db,'Погасить всё',()=>run('loan',{amount:-snap.debt},'Займ полностью погашен')).disabled=snap.debt<=0||t.cash<=0

let mkCard=document.createElement('div');mkCard.className='cfCard';mkCard.innerHTML=`<small>КРИПТО И ФОНДЫ · ПОРТФЕЛЬ ${fmtCf(snap.marketVal)}</small><div class=cfGrid3 id=cfMkList></div>`;body.append(mkCard)
let ml=mkCard.querySelector('#cfMkList')
for(let as of CF_ASSETS){
let hst=mk.hist[as.k]||[mk[as.k]],px=mk[as.k],prev=hst.at(-2)??px,pct=prev?((px-prev)/prev*100):0,hold=c.port[as.k]||0
let boxEl=document.createElement('div');boxEl.className='cfSubCard'
boxEl.innerHTML=`<div class=cfRow><b>${as.code} · ${as.name}</b><span class="${pct>=0?'good':'bad'}">${pct>=0?'+':''}${pct.toFixed(1)}%</span></div>
<div class=cfRow style="margin:4px 0"><b style="font-size:18px;color:${as.col}">${px.toFixed(1)} ◈</b><span class=muted>В портфеле: ${hold} (${fmtCf(hold*px)})</span></div>
<canvas class=cfSpark id="cfSp_${as.k}" height=40></canvas><div class=muted style="font-size:11px;margin:4px 0">${as.sub}</div><div class=cfBtnRow id="cfAb_${as.k}"></div>`
ml.append(boxEl)
let ab=boxEl.querySelector('#cfAb_'+as.k)
btn(ab,'+1',()=>run('trade',{asset:as.k,qty:1},'Куплено 1 '+as.code),'action').disabled=t.cash<Math.round(px)
btn(ab,'+5',()=>run('trade',{asset:as.k,qty:5},'Куплено 5 '+as.code)).disabled=t.cash<Math.round(px*5)
btn(ab,'−1',()=>run('trade',{asset:as.k,qty:-1},'Продано 1 '+as.code)).disabled=hold<1
btn(ab,'Всё',()=>run('trade',{asset:as.k,qty:-hold},'Продано '+hold+' '+as.code)).disabled=hold<1
requestAnimationFrame(()=>cfDrawSpark($('#cfSp_'+as.k),hst,as.col))}

let astCard=document.createElement('div');astCard.className='cfCard'
astCard.innerHTML=`<small>СЧЕТА ГОРОДОВ И МАТЕРИАЛЬНЫЕ АКТИВЫ</small><div class=cfGrid2 id=cfCityAccts></div>`
body.append(astCard)
let ca=astCard.querySelector('#cfCityAccts')
let realCol=document.createElement('div');realCol.className='cfSubCard'
realCol.innerHTML=`<b>Имущество города</b><div class=muted>Застройка и участки (65%): <b>${fmtCf(snap.realEstate)}</b><br>Товары на складах: <b>${fmtCf(snap.goodsVal)}</b><br>Лунная руда и кристаллы: <b>${fmtCf(snap.mineralsVal)}</b></div>`
ca.append(realCol)
let cityCol=document.createElement('div');cityCol.className='cfSubCard';cityCol.innerHTML='<b>Управление счетами</b>'
for(let cid of ownedIds){
let row=document.createElement('div');row.className='cfRow';row.style.marginTop='6px'
row.innerHTML='<span>'+(cid===id?'● ':'○ ')+nameOf(cid)+' · <b>'+fmtCf(s.towns[cid]?.cash||0)+'</b></span>'
if(cid!==id)btn(row,'Перевести 100 ◈',()=>run('transfer',{toId:cid,amount:100},'Перевод 100 ◈ в '+nameOf(cid))).disabled=t.cash<100
cityCol.append(row)}
ca.append(cityCol)
}else if(cofferTab==='ledger'){
let recCard=document.createElement('div');recCard.className='cfCard'
let lastChk=c.checks?.[0]
recCard.innerHTML=`<div class=cfRow><div><small>ЗВІРКА КАЗНИ · CHECKPOINTS</small><div>Не сверено операций: <b style="color:${snap.unreconciled?'#ffd479':'#8ef2cc'}">${snap.unreconciled}</b>${lastChk?' · Последний чек: День '+lastChk.day+' («'+lastChk.note+'»)':''}</div></div>
<div class=cfBtnRow><button class="cfBtnPrimary" id=cfToggleRec>✓ Провести звірку</button><button id=cfCsvBtn>⬇ Выписка CSV</button></div></div>`
body.append(recCard)
recCard.querySelector('#cfToggleRec').onclick=()=>{cofferRecOpen=!cofferRecOpen;openCoffer('ledger')}
recCard.querySelector('#cfCsvBtn').onclick=()=>cfDownloadCsv(snap)
if(cofferRecOpen){
let canBuff=t.day-(c.lastRecDay??-10)>=6
let panelRec=document.createElement('div');panelRec.className='cfRecBox'
panelRec.innerHTML=`<div><b>Мастер сверки · 3 шага</b><div class=muted>1. Сверка остатка казны: <b>${fmtCf(snap.cash)}</b> · 2. Проверка последних ${snap.unreconciled} записей · 3. ${canBuff?'Награда: «Точный учёт» (−30% содержания на 5 дн.) и +10 опыта':'Сброс чекпоинта (бонус раз в 6 дн.)'}</div></div>
<div class=cfRow style="margin-top:8px"><input id=cfRecNote maxlength=48 placeholder="Комментарий к чеку сверки (например: Сверка дня ${t.day})"><button class="action" id=cfRecDone>Поставить печать сверки</button></div>`
recCard.append(panelRec)
panelRec.querySelector('#cfRecDone').onclick=()=>{let nv=$('#cfRecNote').value;cofferRecOpen=false;run('reconcile',{note:nv},'Чек сверки сохранён')}}

let ledCard=document.createElement('div');ledCard.className='cfCard'
ledCard.innerHTML=`<div class=cfRow style="margin-bottom:8px"><small>ТРАНЗАКЦІЇ (${c.ledger.length})</small><div class=cfPills id=cfCatPills></div></div><div class=cfLedger id=cfTxList></div>`
body.append(ledCard)
for(let [ck,cl] of Object.entries(CF_CATS))btn($('#cfCatPills'),cl,()=>{cofferCat=ck;openCoffer('ledger')},'cfPill'+(cofferCat===ck?' on':''))
let rows=c.ledger.filter(tx=>cofferCat==='all'||tx[2]===cofferCat)
let txEl=$('#cfTxList')
if(!rows.length)txEl.innerHTML='<p class=muted>Записей пока нет — они появятся с наступлением новых игровых суток, стройками, сделками и полётами.</p>'
for(let tx of rows){
let col=CF_CAT_COL[tx[2]]||'#9ebad0',recd=tx[0]<=(c.recSeq||0)
txEl.insertAdjacentHTML('beforeend',`<div class=cfTxRow><span class=cfDay>Д${tx[1]}</span><span class=cfDot style="background:${col}"></span><span class=cfCat>${CF_CATS[tx[2]]||tx[2]}</span><span class=cfDesc>${cfLabel(tx[4])}</span><span class=cfStatus title="${recd?'Сверено':'После чека'}">${recd?'✓':'○'}</span><b class="${tx[3]>=0?'good':'bad'}">${fmtCf(tx[3],true)}</b></div>`)}
if(c.checks.length){
body.insertAdjacentHTML('beforeend',`<div class=cfCard><small>ИСТОРИЯ СВЕРОК</small><div class=cfPills style="margin-top:6px">${c.checks.slice(0,6).map(ch=>'<span class=cfTag>✓ Д'+ch.day+' · '+fmtCf(ch.cash)+' · '+ch.note+'</span>').join('')}</div></div>`)}
}else if(cofferTab==='budget'){
let bHero=document.createElement('div');bHero.className='cfCard'
bHero.innerHTML=`<div class=cfGrid3><div><small>МОЖНО ПОТРАТИТЬ</small><div class=cfBig>${fmtCf(snap.safeToSpend)}</div><div class=muted>Свободный лимит сверх резерва на 3 дня</div></div>
<div><small>ЗАПАС · RUNWAY</small><div class=cfBig>${snap.runwayDays} дн.</div><div class=muted>Казна + Подушка при расходе ${fmtCf(a.cost)}/дн.</div></div>
<div><small>ПРОГНОЗ ЗА 6 ДНЕЙ</small><div class="cfBig ${a.income>=0?'good':'bad'}">${fmtCf(a.income*6,true)}</div><div class=muted>Сальдо: ${fmtCf(a.income,true)}/день</div></div></div>
<div class=cfRow style="margin-top:10px;border-top:1px solid #ffffff16;padding-top:10px"><span>Налоговая ставка:</span><div class=cfPills id=cfTaxPills></div></div>`
body.append(bHero)
let taxName=['Низкие (+счастье)','Обычные','Высокие (+доход)'][t.policy+1]
btn($('#cfTaxPills'),taxName+' ↻',async()=>{if(await act('policy'))openCoffer('budget')},'cfPill on')
if(a.income<=0&&t.cash<=24)btn($('#cfTaxPills'),'Запросить резерв +60 ◈',async()=>{if(await act('reserve'))openCoffer('budget')},'action')

let envCard=document.createElement('div');envCard.className='cfCard';envCard.innerHTML='<small>КОНВЕРТЫ РАСХОДОВ И ФИНАНСИРОВАНИЕ СЛУЖБ</small>';body.append(envCard)
let envItems=[
[0,'Энергия, вода, стоки',[3,15,17]],
[1,'Школы, клиники, парки',[6,7,8,13,14]],
[2,'Дороги и логистика',[]]
]
for(let [fi,fl,kinds] of envItems){
let curF=t.fund?.[fi]??100,upkeep=fi===2?Math.round(Object.keys(t.roads||{}).length*.018*curF/100):Math.round(t.lots.reduce((sum,[k,l])=>sum+(kinds.includes(k)?E.types[k][6]*l*curF/100:0),0))
let over=curF>100
let er=document.createElement('div');er.className='cfEnv'
er.innerHTML=`<div class=cfRow><b>${fl}</b><span>${curF}% · ${fmtCf(upkeep)}/день</span></div>
<div class=cfPaceTrack><div class="cfPaceFill${over?' over':''}" style="width:${Math.min(100,Math.round(curF/150*100))}%"></div><i class=cfPaceTick style="left:66.6%" title="Норма 100%"></i></div>
<input type=range min=50 max=150 step=25 value=${curF}>`
er.querySelector('input').onchange=async ev=>{if(await act('fund',fi,+ev.target.value))openCoffer('budget')}
envCard.append(er)}

let upList=[]
for(let sv of (s.satellites||[]))if(sv.id===t.id)upList.push(['🛰 Спутник города',sv.left+' дн. осталось','+25 ◈ и +2 очка/дн.'])
E.medals.forEach((m,i)=>{if(t.buffs[i])upList.push(['✦ '+m[1],t.buffs[i]+' дн.',m[2]])})
if(snap.debt>0)upList.push(['💳 Проценты по займу','ежедневно','−'+fmtCf(snap.dailyInterest)])
if(snap.vault>0)upList.push(['🛡 Доход Подушки','через '+Math.max(0,6-(t.day-(c.lastVaultDay||0)))+' дн.','+'+fmtCf(Math.max(1,Math.round(snap.vault*.04)))])
if(t.mission&&!['done','lost'].includes(t.mission.phase))upList.push(['🚀 Экспедиция к Луне',t.mission.sub,'в полёте'])
body.insertAdjacentHTML('beforeend',`<div class=cfCard><small>ПОПЕРЕДУ · ПРЕДСТОЯЩИЕ СОБЫТИЯ</small>${upList.length?upList.map(x=>'<div class=cfTxRow><b>'+x[0]+'</b><span class=cfDesc>'+x[2]+'</span><span class=cfTag>'+x[1]+'</span></div>').join(''):'<p class=muted>Нет активных подписок и обязательств.</p>'}</div>`)
}else if(cofferTab==='achievements'){
let hxWrap=document.createElement('div');hxWrap.className='cfHexLayout';body.append(hxWrap)
let leftHex=document.createElement('div');leftHex.className='cfCard';leftHex.innerHTML='<small>ДЕРЕВО НАВЫКОВ · COFFER CLUB</small><canvas id=cfHexCanvas height=320></canvas><div class=muted style="font-size:11px;text-align:center">Нажми на любой гекс, чтобы посмотреть условия и активировать бонус</div>'
let rightHex=document.createElement('div');rightHex.className='cfCard';rightHex.id='cfHexDetail'
hxWrap.append(leftHex,rightHex)

let renderDetail=()=>{
let hc=$('#cfHexCanvas'),{rad,items}=cfHexLayout(hc.clientWidth||380,320,snap)
cfDrawHexTree(hc,snap)
let sel=items.find(x=>x.idx===cofferSelHex)||items[1]
let det=$('#cfHexDetail')
let statusTxt=sel.active?(sel.rem?'✓ Активен ещё '+sel.rem+' дн.':'✓ Выполнено'):sel.ready?'★ Условия выполнены — можно забрать!':'○ Условия пока не выполнены'
let condMap=[
'Все здания подключены к дороге и нет дефицита энергии/воды/стоков',
'Проведена сверка казны и не более 5 несверенных операций',
'Положительный доход, счастье ≥ 70% и Подушка от 5 дней',
'В Подушке от 250 ◈ или на рынках от 250 ◈',
'Открыта линия, запущен спутник или лунная миссия',
'Выполнены хотя бы 4 из 5 базовых вех Coffer'
]
det.innerHTML=`<small>ИНСПЕКТОР ГЕКСА</small><h3 style="margin:6px 0">${sel.icon} ${sel.title}${sel.sub?' · '+sel.sub:''}</h3>
<p style="color:${sel.active?'#8ef4cf':sel.ready?'#ffd479':'#9bb3ce'}">${statusTxt}</p>
<p class=muted><b>Условие:</b> ${sel.cond||condMap[sel.idx]||sel.desc}</p>
<p class=muted><b>Эффект:</b> ${sel.buff}</p><div id=cfHexBtns></div>`
let hb=det.querySelector('#cfHexBtns')
if(sel.idx>=0&&sel.idx<6){
btn(hb,sel.active?'Бонус активен':'Активировать бонус (+8 очк.)',()=>run('claim_hex',{idx:sel.idx},'Активирован бонус: '+sel.sub),'action').disabled=!sel.ready||sel.active
if(!online)btn(hb,'Демо-просмотр бонуса',async()=>{if(await act('demo',sel.idx))openCoffer('achievements')}).disabled=sel.active}
if(online){
det.insertAdjacentHTML('beforeend','<hr><small>ПОДКЛЮЧЕНИЕ СЕРВЕРА COFFER</small><p class=muted>Талон игрока: <b>'+uid+'</b></p><input id=cfTicket placeholder="Подписанный талон Coffer">')
btn(det,'Применить талон',async()=>{if(await act('ticket',$('#cfTicket').value.trim()))openCoffer('achievements')})}
det.insertAdjacentHTML('beforeend','<div class=cfBanner><span>Реальные финансы веди в <b>Coffer Capital</b></span><a href="https://app.coffer.capital/" target="_blank" rel="noopener">Открыть app.coffer.capital ↗</a></div>')}

requestAnimationFrame(()=>{
renderDetail()
let hc=$('#cfHexCanvas')
hc.onclick=ev=>{
let r=hc.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top
let {rad,items}=cfHexLayout(r.width,r.height,snap)
let hit=items.find(it=>Math.hypot(it.x-x,it.y-y)<=rad*1.05)
if(hit){cofferSelHex=hit.idx;renderDetail()}}})}}
