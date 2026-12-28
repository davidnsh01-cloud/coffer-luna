// New saves only. No money, buildings, inventory or workers injected.
// By default test all 216 regions. SELENE_TRADE_ALL=1 exercises every settlement.
const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads')
const all=process.env.SELENE_TRADE_ALL==='1'
const count=all?Math.min(6,Math.max(1,Number(process.env.SELENE_TRADE_THREADS)||2)):1
const total=()=>({started:0,shift:0,site:0,wired:0,extraLine:0,warehouse:0,sale:0,local:0,imported:0,firstDay:0,poor:0,faults:0})
if(isMainThread){
 const results=total(),bad=[]
 let ended=0
 for(let slot=0;slot<count;slot++){
  const worker=new Worker(__filename,{workerData:slot})
  worker.on('message',row=>{
   if(row.progress){console.log('Worker',slot,'has tested',row.progress,'towns');return}
   for(const k in results)results[k]+=row.results[k]
   bad.push(...row.bad)
  })
  worker.on('error',err=>{console.error(err);process.exitCode=1})
  worker.on('exit',code=>{
   if(code)process.exitCode=1
   if(++ended===count){
    console.log(results)
    if(bad.length)console.log(bad.slice(0,18))
    if(results.faults||results.started!==(all?23754:216)||results.sale!==results.started||results.shift!==results.started)process.exitCode=1
   }
  })
 }
}else{
 const T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js'),{land,byId}=geo(T)
 E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
 const results=total(),bad=[]
 const cities=all?land:Array.from({length:216},(_,r)=>byId.get(1000*r+(r*17+11)%E.cities(r)))
 for(let n=workerData;n<cities.length;n+=count){
  const id=cities[n].id
  results.started++
  try{start(id)}catch(error){
   if(bad.length<18)bad.push([id,error.message])
   results.faults++
  }
  if(results.started%1250===0)parentPort.postMessage({progress:results.started})
 }
 parentPort.postMessage({results,bad})
 function start(id){
  const s=E.fresh(),who='merchant'
  const go=(op,n,k)=>{const msg=E.act(s,who,{op,id,n,k});if(msg)throw Error(op+' · '+msg)}
  go('claim')
  const t=s.towns[id],mayor=s.players[who].mayor,a=E.stats(t,s)
  const job=t.lots.findIndex(([kind],i)=>E.life.work[kind]&&a.gates[i]>=0&&a.electric.served[i])
  if(job<0)throw Error('No powered employer')
  go('mayorShift',job)
  if(mayor.shifts!==1||mayor.wallet<=56)throw Error('Wage not paid')
  results.shift++
  const loc=E.life.suggest(t,33,a)[0]
  if(!loc)throw Error('No available property')
  const i=loc.i
  results.site++
  const supplier=E.life.source(t,a,0)
  if(!supplier)throw Error('No bread supplier')
  results.warehouse++
  if(mayor.wallet<E.price(t,33,0)+supplier.unit+1)results.poor++
  go('build',i,33)
  let after=E.stats(t,s)
  if(!after.electric.served[i]){
   go('feeder',i,'tap')
   after=E.stats(t,s)
   results.extraLine++
  }
  if(!E.life.ready(t,after,i))throw Error('Shop offline')
  results.wired++
  const start=mayor.wallet
  go('mayorOrder',i,{g:0,mode:'courier'})
  const shop=t.properties[i],buyer=shop.queue[0]
  if(!buyer||shop.stock[0]!==6)throw Error('No customer or bread')
  const wallet=t.wallets[buyer.n]??(12+buyer.n%9)
  go('mayorServe',i,buyer.key)
  if(shop.stock[0]!==5||t.wallets[buyer.n]!==wallet-buyer.bill||shop.sales!==1||t.families[buyer.n].basket.site!==i||
    mayor.wallet!==start-supplier.unit-1+buyer.bill)throw Error('Receipt did not reconcile')
  results.sale++
  if(supplier.local)results.local++
  else results.imported++
  if(mayor.shifts===1&&t.day===shop.day)results.firstDay++
 }
}
