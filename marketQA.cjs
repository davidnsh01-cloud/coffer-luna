// Trades go through one ledger. Test price changes and two guests
// trying to buy the same product, then JSON persistence and gifting.
const assert=require('node:assert/strict')
const T=require('./src/three.js'),geo=require('./src/geo.js'),{byId}=geo(T),E=require('./economy.js')
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
const s=E.fresh(),a=125140,b=125141,c=10026
const cmd=(who,id,op,n,k)=>E.act(s,who,{id,op,n,k})
const ok=(...args)=>assert.equal(cmd(...args),'',JSON.stringify(args))
ok('host',a,'claim');ok('visitor',b,'claim');ok('station',c,'claim')
const person=who=>s.players[who].mayor
const seller=person('host'),buyer=person('visitor'),keeper=person('station')
const t=s.towns[a],site=s.towns[c]
const lot=(t,k)=>E.life.suggest(t,k,E.stats(t,s))[0].i
const i=lot(t,33),j=lot(site,34)
ok('host',a,'build',i,33);ok('station',c,'build',j,34)
ok('host',a,'mayorOrder',i,{g:0,mode:'courier'});ok('station',c,'mayorOrder',j,{g:3,mode:'courier'})
const shop=t.properties[i],pump=site.properties[j]
const make=(who='visitor',g=0)=>{
 const gas=g===3,f=gas?pump:shop
 return [who,gas?c:a,'counterSale',gas?j:i,{g,price:who===f.owner?0:f.price[g],kind:f.kind,sale:f.sales,day:(gas?site:t).day,rev:person(who).bagRev||0}]
}
const accounts=()=>JSON.stringify([buyer,seller,keeper,shop,pump,t.cash,site.cash])
function decline(...args){
 const was=accounts()
 assert.ok(cmd(...args),JSON.stringify(args))
 assert.equal(accounts(),was)
}
const old=make()
ok('host',a,'mayorPrice',i,{g:0,v:3})
decline(...old);decline('visitor',a,'counterSale',i,{});decline('visitor',a,'counterSale',i,null)
decline('visitor',a,'mayorOrder',i,{g:0,mode:'courier'})
decline('visitor',a,'mayorShare','nobody',{g:0})
ok('host',a,'mayorOpen',i,false);decline(...make());ok('host',a,'mayorOpen',i,true)
const address=make();decline('visitor',a,'counterSale',i,{...address[4],price:-2})
decline('visitor',a,'counterSale',i,{...address[4],g:3})
decline('visitor',a,'counterSale',j,address[4])
decline('unassigned',a,'counterSale',i,address[4])
const grant=seller.wallet,cash=t.cash,initial=buyer.wallet
const first=make()
ok(...first);decline(...first)
assert.deepEqual(buyer.bag,[1,0,0]);assert.equal(seller.wallet,grant+3);assert.equal(shop.stock[0],5)
ok('host',a,'mayorAuto',i,true)
ok(...make());ok(...make())
assert.equal(shop.sales,3);assert.equal(shop.gross,9)
assert.deepEqual(shop.receipts[0],[t.day,-1,0,3,1])
assert.equal(seller.wallet,grant+9-1-2)
assert.equal(shop.week.at(-1).tax,1);assert.equal(t.cash,cash+1)
assert.equal(buyer.wallet,initial-9)
assert.equal(shop.week.at(-1).wages,2)
ok(...make('host'))
assert.deepEqual(seller.bag,[1,0,0])
assert.equal(shop.withdrawn,1)
assert.equal(shop.sales,3);assert.equal(shop.stock[0],2)
const one=make('visitor',3),last=make('host',3),before=keeper.wallet
assert.equal(buyer.fuel,30)
ok(...one);decline(...one);decline(...last)
assert.equal(buyer.fuel,35);assert.equal(keeper.wallet,before+4);assert.equal(pump.stock[3],0)
assert.equal(pump.sales,1);assert.equal(pump.week.at(-1).units[3],5)
ok('station',c,'mayorOrder',j,{g:3,mode:'courier'})
buyer.fuel=43;decline(...make('visitor',3));buyer.fuel=35
const unspent=buyer.wallet;buyer.wallet=0;decline(...make());buyer.wallet=unspent
ok(...make());ok(...make());decline(...make())
ok('host',a,'mayorOrder',i,{g:0,mode:'courier'})
ok(...make());assert.equal(E.life.bagSize(buyer),6);decline(...make())
const home=s.towns[b],r=E.peopleOf(home).find(p=>p.age>=18),who=E.socialKey(r)
r.meal=false
const gift={day:home.day,g:0,rev:buyer.bagRev}
// A still-current bag and named neighbour remain valid across midnight.
home.day++
ok('visitor',b,'mayorShare',who,gift)
assert(r.meal&&r.treat.g===0)
decline('visitor',b,'mayorShare',who,gift)
decline('visitor',b,'mayorShare',who,{...gift,rev:buyer.bagRev})
assert.equal(buyer.bag[0],5)
const next=JSON.parse(JSON.stringify(s))
E.migrateWorld(next)
assert.deepEqual(next.players.visitor.mayor,buyer)
assert.deepEqual(next.towns[a].properties[i],shop)
assert.deepEqual(next.towns[c].properties[j],pump)
assert.equal(next.towns[b].families.find(v=>E.socialKey(v)===who).treat.g,0)
console.log('PASS visitor groceries, shared till, 5 litres, tax, price, close, sold out, duplicate, own stock and gift after reload')
