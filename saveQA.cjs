// Synthetic save only. Exercise a round trip and optional fields from older games.
const assert = require('node:assert/strict')
const T = require('./src/three.js'), geo = require('./src/geo.js'), E = require('./economy.js')
const {byId} = geo(T)
E.configure(id => geo.streetMap(T,E,byId.get(id)),byId)
const state = E.fresh()
assert.equal(E.act(state,'qa',{op:'claim',id:0}),'')
for(let d=0;d<16;d++) E.advance(state)
assert.deepEqual(state.towns[0].chronicle.map(row=>row[0]),[1,8,15])
const snapshot = JSON.stringify(state)
const copy = JSON.parse(snapshot)
const ids = t => t.families.map(E.socialKey)
assert.deepEqual(ids(copy.towns[0]),ids(state.towns[0]))
const view = s => {
  const t = s.towns[0]
  assert.equal(t.pop,t.wallets.length)
  assert.equal(t.pop,t.families.length)
  assert.equal(t.pop,new Set(ids(t)).size)
  assert(t.wallets.every(n=>Number.isFinite(n)&&n>=0))
  return [s.epoch,t.cash,t.lots,t.wallets,ids(t),t.families.map(p=>[p.friend,p.house,p.job])]
}
for(let d=0;d<8;d++){
  E.advance(copy)
  E.advance(state)
  assert.deepEqual(view(copy),view(state))
}
const legacy = JSON.parse(snapshot)
const t = legacy.towns[0]
delete t.chronicle
delete t.paper
delete t.social
for(const p of t.families){
  delete p.practice
  delete p.friend
  delete p.bond
  delete p.friendCity
}
E.advance(legacy)
view(legacy)
assert(t.social && t.paper.length)
assert.equal(t.chronicle.length,1)
console.log('Save round trip OK')
