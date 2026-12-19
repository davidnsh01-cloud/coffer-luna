// Diagnostic only. Use an idle machine and compare runs in the same environment.
const {performance} = require('node:perf_hooks')
const T = require('./src/three.js'), geo = require('./src/geo.js'), E = require('./economy.js')
const {byId} = geo(T)
E.configure(id => geo.streetMap(T,E,byId.get(id)),byId)
for(const count of [1,2]){
  const s=E.fresh()
  for(let id=0;id<count;id++){
    const error=E.act(s,'qa',{op:'claim',id})
    if(error) throw Error(error)
  }
  const times=[]
  for(let day=0;day<70;day++){
    const start=performance.now()
    E.advance(s)
    if(day>=10) times.push(performance.now()-start)
  }
  times.sort((a,b)=>a-b)
  const ms=q=>+times[Math.ceil(times.length*q)-1].toFixed(2)
  console.log(JSON.stringify({node:process.version,cities:count,agents:Object.values(s.towns).reduce((n,t)=>n+t.pop,0),
    days:times.length,p50ms:ms(.5),p95ms:ms(.95),maxMs:ms(1),saveBytes:Buffer.byteLength(JSON.stringify(s))}))
}
