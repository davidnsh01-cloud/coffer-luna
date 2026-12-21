const assert=require('node:assert/strict'),T=require('./src/three'),geo=require('./src/geo'),E=require('./economy')
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
for(let id of [0,1000,2000,3000,4000,5000]){
 let s=E.fresh(),act=(op,n,k)=>E.act(s,'u',{op,id,n,k})
 assert(!act('claim','village',0))
 for(let d=0;d<90;d++){
  let t=s.towns[id],a=E.stats(t,s),q=E.streetChapter(t,a)
  if(!q)break
  if(q.ready){
   assert(!act('streetChapter',q.step))
   assert(act('streetChapter',q.step))
   s=JSON.parse(JSON.stringify(s));continue
  }
  assert(act('streetChapter',q.step))
  if(q.step===0){
   let r=E.streetRequest(t)
   assert(!act('askResident',r.key,r.k))
   for(let i=0;i<t.lots.length;i++){
    let copy=JSON.parse(JSON.stringify(s))
    if(!E.act(copy,'u',{op:'build',id,n:i,k:r.k})&&E.streetRequest(copy.towns[id]).ready){s=copy;break}
   }
   assert(!act('replyResident',r.key,r.k))
  }else if(q.step===1){
   let net=E.network(t)
   for(let i=0;i<t.lots.length&&E.fieldSupply(t,net).used<100;i++)
    if(!t.lots[i][0]&&net.access[i])act('field',[i],1)
   assert(E.fieldSupply(t).used>=100)
  }else if(q.step===3){
   assert(!act('build',E.suggestLot(t,1),1))
  }else{
   let f=E.mayorAdvice(t,a).first,k=f?.[2]
   if(k)act('build',E.suggestLot(t,k),k)
   if(f?.[3]==='expandDistrict'){let p=E.expansion(t);if(p)act(p.op,p.line,2)}
   assert(!act('tick'))
  }
 }
 const t=s.towns[id]
 console.log(id,t.day,t.streetStep,t.pop)
 assert.equal(t.streetStep,5)
}
