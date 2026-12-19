const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
let s=E.fresh(),act=(op,n,k)=>E.act(s,'u',{op,id:0,n,k})
assert(!act('claim'))
let t=s.towns[0],p=t.families[0],day=()=>assert(!act('tick'))
assert(!act('study',p.origin,p.identity))
assert(act('study',p.origin,p.identity))
day();assert.equal(p.course,1);day();assert.equal(p.course,0);assert.equal(p.edu,1)
for(let i=0;i<3;i++)t.wallets[i]=300
day();day()
assert(p.deed)
assert.equal(p.rent,0)
assert(t.wallets.every(v=>v>=0))
let shop=t.housing.shops[1].i
t.business[shop].capital=1
t.business[shop].portions=0;t.inv[shop][1]=0;t.haul=t.haul.filter(x=>x.j!==shop)
day()
assert(E.closed(t,shop))
assert(!E.hiring(t).includes(shop))
let cash=t.cash;assert(!act('rescue',shop));assert.equal(t.cash,cash-30)
assert(act('rescue',shop));assert(!E.closed(t,shop))
t.business[shop].capital=1;t.business[shop].portions=0;t.inv[shop][1]=0;t.haul=t.haul.filter(x=>x.j!==shop)
day();assert(E.closed(t,shop))
for(let j=0;j<4;j++)day()
assert(!E.closed(t,shop))
for(let i=0;i<30;i++)day()
console.log('Day',t.day,'owners',t.housing.owners,'sales',t.housing.sold,'shops',t.housing.shops.length)
assert(t.families.every(p=>(p.story?.length||0)<=8))
assert(t.families.every(p=>!p.deed||p.home===p.deed.lot))
assert(t.housing.units.every(u=>u.used<=u.capacity))
assert(t.housing.owners>0&&t.housing.owners<t.pop)
console.log('Ownership by income',E.strata.map((name,i)=>[name,t.families.filter(p=>p.tier===i&&p.deed).length,t.housing.classes[i]]))
// Force a low-reserve seller and a funded renter to exercise secondary sales.
s=E.fresh();assert(!act('claim'));t=s.towns[0];day()
let byPrice=t.housing.units.slice().sort((x,y)=>x.rent-y.rent)
let cheap=byPrice[0].i,dear=byPrice.at(-1).i
for(let j=0;j<6;j++){
let v=t.families[j];v.stay=5;v.home=j<3?dear:cheap
if(j<3)v.deed={lot:dear,cost:100}
t.wallets[j]=j<3?0:500}
day()
assert.equal(t.housing.resales,1)
assert(t.families.slice(0,3).every((v,i)=>!v.deed&&t.wallets[i]>40))
assert(t.families.slice(3,6).every(v=>v.deed?.lot===dear))
console.log('Family resale OK')
