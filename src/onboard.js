const MayorOnboarding=(()=>{
const STORE_KEY='cw-onboard-done'
let dismissed=false,flags={space:false},lastSig=''
try{dismissed=localStorage.getItem(STORE_KEY)==='1'}catch{}
function saveDismiss(){try{localStorage.setItem(STORE_KEY,'1')}catch{}}
function mark(key){if(key)flags[key]=true;update()}
function reset(){
dismissed=false;flags={space:false}
try{localStorage.removeItem(STORE_KEY)}catch{}
if(typeof dlg!=='undefined'&&dlg.open)dlg.close()
update()}
function state(){
let hasCity=typeof me==='function'&&!!me()
let hasSpace=!!flags.space
if(hasCity){
for(let tid of me().ids){
let t=typeof townOf==='function'?townOf(tid):null
if(!t)continue
if(t.lots?.some(a=>a[0]===29)||t.mission)hasSpace=true}}
if(typeof s!=='undefined'&&s.colonies&&Object.keys(s.colonies).length>0)hasSpace=true
let zoomed=typeof zoom!=='undefined'&&(zoom>=165||flags.zoomed)
if(typeof zoom!=='undefined'&&zoom>=165)flags.zoomed=true
if(!hasCity){
 const here=currentCell?.r>=0&&!E.owner(s,id)
 return {step:1,total:4,title:'Шаг 1/4 · Стань мэром',
  text:here?'Прими этот город или выбери другой на карте. Тебя ждут 56 ◈ и ключи от машины.':'Выбери свободный город и нажми «Мэр».',
  cta:here?'Открыть назначение':'Найти свободный город',run:()=>{
   if(currentCell?.r>=0&&!E.owner(s,id))return MayorDesk.main()
   const free=land.find(c=>!E.owner(s,c.id))
   if(free)travel(free.id,165)
  }}
}
const m=me().mayor
if(!m||!m.shifts&&!m.sales&&!m.firstHome&&!m.firstStop&&!m.firstShop){
 return {step:2,total:4,title:'Шаг 2/4 · Личные дела',
  text:'В книжке мэра выбери «Найти работу». Можно сразу купить квартиру или открыть свою лавку.',
  cta:own()?'Записная книжка':'В свой город',run:()=>own()?MayorDesk.main():travel(me().ids[0],122)}
}
if(!hasSpace){
 const intro=MayorDesk.firstSale()
 if(intro)return intro
}
if(!zoomed)return {step:3,total:4,title:'Шаг 3/4 · Улицы вблизи',text:'Приблизь город до уровня улиц, чтобы увидеть транспорт, фонари и жителей.',cta:'Приблизить к улицам',run:()=>{
let myId=me()?.ids?.[0]
if(myId!=null&&typeof travel==='function')travel(myId,240)}}
if(!hasSpace)return {step:4,total:4,title:'Шаг 4/4 · Космос и колония',text:'Открой космическую программу или построй свой 3D-аванпост на Лунаре.',cta:'Открыть 3D-колонию',run:()=>{
mark('space');if(typeof openColony==='function')openColony('moon')}}
return {step:4,total:4,done:true}}
function update(){
let el=typeof document!=='undefined'&&document.querySelector('#onboardCard')
if(!el)return
if(dismissed){el.hidden=true;return}
let st=state()
if(st.done){
if(lastSig!=='done'){
lastSig='done';el.hidden=true;saveDismiss();dismissed=true
if(typeof note==='function')note('🎉 Обучение пройдено! Все инструменты открыты.')
if(typeof WorldAudio!=='undefined')WorldAudio.play('level')}
return}
let sig=[id,st.step,st.title,st.cta,st.text].join('|')
if(sig===lastSig&&!el.hidden)return
lastSig=sig
el.hidden=false
el.innerHTML=`<div class=obHead><span>${st.title}</span><button type=button class=obClose aria-label="Скрыть подсказку" title="Скрыть обучение">×</button></div><div class=obTrack><div class=obFill style="width:${st.step*25}%"></div></div><p class=obText>${st.text}</p><button type=button class=obAct>${st.cta} →</button>`
if(typeof window!=='undefined'&&window.matchMedia?.('(max-width:640px), (max-height:500px)')?.matches){
let title=el.querySelector('.obHead span')
if(title?.setAttribute){
title.tabIndex=0;title.setAttribute('role','button')
let toggle=()=>{el.classList.toggle('expanded');title.setAttribute('aria-expanded',String(el.classList.contains('expanded')))}
title.onclick=toggle;title.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}}}}
el.querySelector('.obClose').onclick=()=>{dismissed=true;saveDismiss();el.hidden=true}
el.querySelector('.obAct').onclick=()=>{if(typeof WorldAudio!=='undefined')WorldAudio.play('click');st.run()}}
let lastTickMs=0
function tick(curZoom){
if(dismissed)return
if(curZoom>=165&&!flags.zoomed)flags.zoomed=true
let now=performance.now();if(now-lastTickMs<450)return;lastTickMs=now
update()}
function init(){lastSig='';update()}
return {init,update,tick,mark,reset}})()
