const assert=require('node:assert/strict'),T=require('./src/three'),geo=require('./src/geo'),E=require('./economy')
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
for(let id of [0,1000,2000,3000,4000,5000]){
 let s=E.fresh(),act=(op,n,k)=>E.act(s,'u',{op,id,n,k})
 assert(!act('claim','village',0))
 for(let round=0;round<3;round++){
 let t=s.towns[id],q=E.streetRequest(t)
 if(!q){assert(round>=2);break}
 assert(!act('askResident',q.key,q.k))
 assert(act('replyResident',q.key,q.k))
 s=JSON.parse(JSON.stringify(s));t=s.towns[id]
 assert.equal(E.streetRequest(t).key,q.key)
 let net=E.network(t),no=false,yes=false
 for(let i=0;i<t.lots.length;i++){
 if(t.lots[i][0]||!net.access[i])continue
 const copy=JSON.parse(JSON.stringify(s))
 if(E.act(copy,'u',{op:'build',id,n:i,k:q.k}))continue
 if(!E.streetRequest(copy.towns[id]).ready){
 assert(E.act(copy,'u',{op:'replyResident',id,n:q.key,k:q.k}));no=true
 }else if(!yes){yes=copy}
 if(yes&&no)break
 }
 assert(yes,'missing reachable lot '+id+' '+q.k)
 s=yes;t=s.towns[id]
 const before=t.science||0
 assert(!act('replyResident',q.key,q.k))
 assert(act('replyResident',q.key,q.k))
 assert.equal(t.science,before+8)
 console.log(id,q.k,no)
 }
}
