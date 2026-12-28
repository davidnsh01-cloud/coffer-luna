// Exercise a complete new term using only the startup budget and earned income.
const assert=require('node:assert/strict')
const T=require('./src/three.js'),geo=require('./src/geo.js'),{byId}=geo(T),E=require('./economy.js')
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
const days=process.env.SELENE_TERM_LONG==='1'?120:16
const cities=process.env.SELENE_TERM_ALL==='1'?Array.from({length:216},(_,r)=>r*1000+(31*r+17)%E.cities(r)):[125140,72078,55060,10026,13030,86019,39011,0]
const visit=id=>{
 let s=E.fresh()
 const go=(op,n,k)=>{const e=E.act(s,'qa',{op,id,n,k});if(e)throw Error(id+' '+op+' '+JSON.stringify([n,k])+' '+e)}
 go('claim')
 const town=()=>s.towns[id],m=()=>s.players.qa.mayor,a=()=>E.stats(town(),s)
 const limits=()=>{assert.ok(m().wallet>=0&&m().wallet%1===0);assert.ok(town().cash>=0)}
 assert.equal(m().wallet,56)
 const active=(i)=>{if(!a().electric.served[i])go('feeder',i,'tap');assert.ok(a().electric.served[i],'unpowered '+id+' #'+i)}
 const build=k=>{
  const pick=E.life.suggest(town(),k,a())[0]
  assert.ok(pick,'no parcel '+id+' for '+k)
  go('build',pick.i,k);active(pick.i)
  return pick.i
 }
 const plug=(c,i)=>{
  if(!a().utilities.service[c].served[i])go('pipe',i,{mode:'tap',c})
  assert.ok(a().utilities.service[c].served[i])
 }
 const lot=k=>town().lots.findIndex(([j])=>j===k)
 const houses=town().lots.map(([j,l],i)=>j===1&&l===1?i:-1).filter(i=>i>=0)
 const wind=lot(3)
 if(town().lots[wind][1]===1)go('build',wind,3)
 const shop=build(33),well=build(35),lab=build(36)
 plug(0,lab)
 build(37);build(38)
 const house=houses[0]
 assert.ok(house!=null,id+' no starting flat')
 for(let c=0;c<4;c++)plug(c,house)
 limits()
 let peakLength=0,station=-1,flat=-1,plot=-1,receipts=0,meals=0,stops=0,medicine=0
 const history=[]
 function order(i,g){
  const t=town(),f=t.properties[i]
  if(f.stock[g]<E.life.pack[g]&&m().wallet>=8){
   const vendor=E.life.source(t,a(),g)
   if(g===3)assert.ok(vendor.local)
   if(t.day%3)go('mayorOrder',i,{g,mode:'courier'})
   else{
    go('mayorOrder',i,{g,mode:'pickup',from:vendor.i})
    assert.equal(m().cargo.to,i)
    go('mayorDrive',420)
    go('mayorOrder',i,{g,mode:'unload'})
    assert.ok(!m().cargo)
   }
  }
  for(let j=0;j<5&&f.queue.length;j++){
   const q=f.queue[0],before=t.wallets[q.n],stock=f.stock[g]
   go('mayorServe',i,q.key)
   if(before!=null)assert.equal(t.wallets[q.n],before-q.bill)
   assert.equal(f.stock[g],stock-q.qty)
   assert.equal(t.families[q.n].basket.site,i)
   receipts++
   if(g===3)stops++;else meals++
  }
 }
 for(let d=0;d<days;d++){
  const t=town(),start=t.day
  go('mayorShift',d%2?well:lab)
  order(shop,0)
  if(station<0&&m().wallet>=E.price(t,34,0)+10){
   station=build(34);history.push('fuel@'+d)
  }
  if(station>=0)order(station,3)
  if(flat<0&&m().wallet>=42&&station>=0){
   go('mayorFlat',house)
   flat=house;history.push('flat@'+d)
  }
  if(flat>=0&&plot<0&&m().wallet>=E.price(t,39,0)+12){
   plot=build(39)
   const f=t.properties[plot],plan=E.life.book.reflect(E.life.book.presets(39,f.plan.finish)[1][1])
   go('mayorPlan',plot,{rev:f.rev,plan})
   history.push('home@'+d)
  }
  if(d===12)go('mayorGrant',10)
  limits()
  E.advance(s)
  assert.equal(t.day,start+1)
  medicine+=t.workshop.bought
  if(d%3===0||d===days-1){
   const balance=m().wallet,budget=t.cash
   const saved=JSON.stringify(s,(k,v)=>{
    if(typeof v==='number'&&!Number.isFinite(v))throw Error('Non-finite save field '+k)
    return v
   })
   peakLength=Math.max(peakLength,saved.length)
   s=E.migrateWorld(JSON.parse(saved))
   assert.equal(town().cash,budget)
   assert.equal(town().day,start+1)
   assert.equal(m().wallet,balance)
   assert.equal(town().properties[shop].sales+ (station>=0?town().properties[station].sales:0),receipts)
  }
 }
 const t=town()
 console.log({id,receipts,meals,stops,medicine,wallet:m().wallet,cash:t.cash,history,peakLength})
 assert.ok(plot>=0&&flat>=0&&meals>0&&stops>0)
 assert.equal(m().sales,receipts);assert.equal(m().shifts,days);assert.equal(m().donated,10)
 assert.equal(t.workshop.given,medicine)
 assert.ok(t.workshop.produced>0&&t.workshop.refined>0)
 assert.equal(t.properties[plot].rev,2)
 return {receipts,meals,stops,medicine}
}
let total={receipts:0,meals:0,stops:0,medicine:0}
for(const id of cities){
 try{const result=visit(id);for(const k in total)total[k]+=result[k]}
 catch(e){console.error('Town',id,e.stack.split('\n').slice(0,6).join('\n'));process.exitCode=1}
}
console.log(days+'-day term',cities.length,total)
