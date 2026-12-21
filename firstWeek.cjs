const T=require('./src/three'), geo=require('./src/geo'), E=require('./economy')
const assert=require('node:assert/strict')
const {byId}=geo(T)
E.configure(id=>geo.streetMap(T,E,byId.get(id)),byId)
const ids=[0,47084,1000,2000,3000,4000,5000,6000,7000,8000,9000,69127]
const baseline=new Map()
function run(id,actions){
  const s=E.fresh()
  function act(op,n,k){
    const error=E.act(s,'u',{op,n,k,id})
    if(error)throw Error([id,actions,error].join(' '))
  }
  act('claim','village',0)
  const t=s.towns[id],start=t.cash
  assert.equal(t.pop,32)
  assert(t.lots.some((a,i)=>a[0]&&i>8))
  for(const k of actions)act('build',E.suggestLot(t,k),k)
  const spent=start-t.cash
  for(let d=0;d<7;d++)E.advance(s)
  const a=E.stats(t,s)
  if(!actions.length)baseline.set(id,t.pop)
  return {spent,pop:t.pop,cash:t.cash,happiness:a.health,gain:t.pop-baseline.get(id)}
}
for(const actions of [[],[1],[2],[8],[7],[6],[4],[1,7],[1,8],[1,6],[1,2]]){
  const rows=ids.map(id=>run(id,actions))
  const ranges={}
  for(const key of Object.keys(rows[0])){
    const values=rows.map(r=>r[key])
    assert(values.every(Number.isFinite))
    ranges[key]=[Math.min(...values),Math.max(...values)].join('..')
  }
  console.log(actions.join('+')||'wait',Object.values(ranges).join(' '),'grew vs wait',rows.filter(r=>r.gain>0).length)
}
