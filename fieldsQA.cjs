const assert=require('node:assert/strict'),T=require('./src/three'),geo=require('./src/geo'),E=require('./economy')
const {land,byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
for(let c of land.filter((_,i)=>!(i%938))){
 const id=c.id,s=E.fresh(),act=(op,n,k)=>E.act(s,'u',{op,id,n,k})
 assert(!act('claim','village',0))
 const t=s.towns[id],d=E.groundMap(t),net=E.network(t)
 let cut=false
 for(let [i,p] of d.lots.entries()){
 if(t.lots[i][0]||!net.access[i])continue
 let v=p.v,line=[v.x-d.step*.3,v.z,v.x+d.step*.3,v.z]
 const plan=E.survey(d,t,line,2)
 if(plan.error||!plan.cut.jobs.some(([n])=>n===i))continue
 const cost=t.cash
 assert(!act('field',[i,i],1))
 assert.equal(cost-t.cash,12)
 assert(act('build',i,1))
 assert(act('paint',[i],1))
 let total=t.fields[i],loss=E.survey(d,t,line,2).cropLoss
 assert(loss>0)
 assert(!act('avenue',line,2))
 assert.equal(Object.values(t.fields).reduce((a,b)=>a+b,0),total-loss)
 assert.deepEqual(E.fieldSupply(t),E.fieldSupply(JSON.parse(JSON.stringify(t))))
 E.advance(s)
 cut=true;break
 }
 assert(cut,'no cut '+id)
}
console.log('Fields, survey, harvest and saves OK')
