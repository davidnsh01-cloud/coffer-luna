// Pair the two independently generated approaches at each district boundary.
// Feed all shards of one build together. No need to hold a planet's geometry in RAM.
const fs=require('node:fs'),path=require('node:path')
const folders=process.argv.slice(2).filter(s=>s!=='--details')
if(!folders.length)throw Error('Usage: node roadSurvey.cjs directory ... [--details]')
const waiting=new Map(),seen=new Set()
const gaps=[],turns=[],folds=[]
const angle=d=>Math.acos(Math.min(1,Math.max(-1,d)))*180/Math.PI
const length=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
const turn=(a,b)=>angle(-a.reduce((n,x,i)=>n+x*b[i],0))
const round=x=>+x.toFixed(5)
let pairs=0,worstGap=0,worstApproach=0,worstJoin=0
for(const folder of folders){
 for(const file of fs.readdirSync(folder).filter(s=>/^\d+\.joins$/.test(s))){
  for(const row of JSON.parse(fs.readFileSync(path.join(folder,file),'utf8'))){
   const [a,b,gate,approach,tip,dot]=row,key=a+'/'+b
   if(seen.has(key))throw Error('Duplicate exit '+key)
   if(![...gate,...approach,...tip,dot].every(Number.isFinite))throw Error('Invalid exit '+key)
   seen.add(key)
   if(dot<-.38)folds.push([key,round(angle(dot))])
   const opposite=b+'/'+a,other=waiting.get(opposite)
   if(!other){waiting.set(key,row);continue}
   waiting.delete(opposite)
   pairs++
   const gap=length(other[2],gate),curve=turn(approach,other[3]),join=turn(tip,other[4])
   worstGap=Math.max(worstGap,gap)
   worstApproach=Math.max(worstApproach,curve)
   worstJoin=Math.max(worstJoin,join)
   if(gap>.08)gaps.push([opposite,round(gap)])
   if(curve>60||join>60)turns.push([opposite,round(curve),round(join)])
  }
 }
}
const lone=Array.from(waiting.keys())
console.log(JSON.stringify({exits:seen.size,pairs,worstGap,worstApproach,worstJoin,
 gaps:gaps.length,turns:turns.length,folds:folds.length,lone:lone.length}))
if(process.argv.includes('--details'))console.log(JSON.stringify({gaps,turns,folds,lone}))
if(!pairs||gaps.length||turns.length||folds.length||lone.length)process.exitCode=1
