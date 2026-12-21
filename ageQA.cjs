const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
let s=E.fresh(),act=(op,n,k,id=0)=>E.act(s,'u',{op,id,n,k})
assert(!act('claim'))
const ages=[0,6,15,16,20,21,67,68]
let t=s.towns[0],work=E.hiring(t)
for(const [i,age] of ages.entries()){
  let p=t.families[i]
  Object.assign(p,{age,edu:3,job:work[0]})
  if(age<16||age>=68)Object.assign(p,{remote:{kind:5,stop:1},bus:0,transfer:1,intern:{kind:5,left:1}})
}
s=JSON.parse(JSON.stringify(s));t=s.towns[0]
let jobs=E.hiring(t)
for(const [i,age] of ages.entries()){
  let eligible=age>=16&&age<68
  assert.equal(Number.isInteger(jobs[i]),eligible,'local age '+age)
  let v=E.resident(t,i,ages.map(()=>work[0]))
  if(!eligible){assert.equal(v.wage,age>=68?4:0);assert.equal(v.tax,0);assert(!v.profession.kind)}
  assert.equal(E.canOpenShop(t.families[i]),age>=21&&age<68)
}
E.advance(s)
for(let i of [0,1,2,7]){
  let p=t.families[i]
  assert.equal(p.job,-1)
  for(let k of ['remote','bus','transfer','intern'])assert.equal(p[k],undefined)
  assert(!E.jobSeeker(p))
}
t.day=24;E.advance(s)
assert.equal(t.families[6].job,-1)
assert.equal(E.resident(t,6).wage,4)
assert.equal(t.families[2].age,16)
E.advance(s);assert(t.families[2].job>=0)
console.log('Local hiring, payroll, retirement and birthdays OK')
s=E.fresh()
let b=byId.get(0).near.find(v=>v.r>=0).id
assert(!act('claim'));assert(!act('claim',null,0,b));assert(!act('route',b))
t=s.towns[0];t.pop=350
for(let x of t.lots)if([1,3].includes(x[0]))x[1]=4
E.peopleOf(t)
assert(!act('connectJobs',b,1));E.advance(s)
assert(!act('connectJobs',0,1,b))
let base=JSON.stringify(s)
E.advance(s)
let index=t.families.findIndex(p=>p.remote)
assert(index>=0)
for(let age of ages){
  let state=JSON.parse(base),city=state.towns[0],p=city.families[index]
  p.age=age
  E.advance(state)
  assert.equal(!!p.remote,age>=16&&age<68,'commuter age '+age)
  if(!E.canWork(p)){
    assert(!p.remote&&p.bus==null&&p.job===-1)
    assert.equal(E.resident(city,index).tax,0)
    let other=state.towns[b]
    city.families.splice(index,1);city.pop--
    other.families.unshift(p);other.wallets.unshift(city.wallets.splice(index,1)[0]);other.pop++
    E.advance(state)
    assert(p.job===-1&&!p.remote&&p.bus==null)
  }
}
console.log('Regional hiring and transfer OK')
