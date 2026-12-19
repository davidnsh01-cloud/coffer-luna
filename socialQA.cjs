const assert=require('node:assert/strict'),T=require('./src/three.js'),geo=require('./src/geo.js'),E=require('./economy.js')
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
let s=E.fresh()
for(let id of [0,1])assert(!E.act(s,'u',{op:'claim',id}))
function check(){
let people=Object.values(s.towns).flatMap(t=>t.families)
let map=new Map(people.map(p=>[E.socialKey(p),p]))
assert.equal(map.size,people.length)
for(let p of people){
if(!p.friend)continue
let q=map.get(p.friend)
assert(q&&q!==p)
assert.equal(q.friend,E.socialKey(p))
assert.equal(p.bond,q.bond)
if(p.meeting!=null)assert.equal(q.meeting,p.meeting)
if(p.partner){assert.equal(q.partner,E.socialKey(p));assert.equal(p.house,q.house);assert.notEqual(p.lineage,q.lineage)}
}}
for(let d=0;d<24;d++){
E.advance(s);check()
if(d===10)s=JSON.parse(JSON.stringify(s))
if(d<12)assert(!s.towns[0].unions)}
let [t,b]=Object.values(s.towns)
console.log(t.social,t.unions)
assert(t.unions>0&&t.social.goals>0)
let i=t.families.findIndex(p=>p.bond>=5&&!p.partner&&!p.deed)
assert(i>=0)
let p=t.families[i],friend=t.families.find(q=>E.socialKey(q)===p.friend)
t.families.splice(i,1);b.families.unshift(p);b.wallets.unshift(t.wallets.splice(i,1)[0]);b.pop++;t.pop--
p.home=p.job=-1
E.advance(s);check()
assert.equal(friend.friendCity,b.id)
assert.equal(p.friendCity,t.id)
assert.equal(p.meeting,undefined)
let previous=E.socialKey(p)
p.age=77;b.day=24
E.advance(s);check()
assert.equal(p.age,16)
assert.notEqual(previous,E.socialKey(p))
assert.notEqual(friend.friend,previous)
assert.equal(p.ancestors.length,1)
console.log('Social OK')
