const assert=require('node:assert/strict'),E=require('./economy.js'),T=require('./src/three.js'),planet=require('./src/geo.js'),{land,byId}=planet(T)
let map=id=>planet.streetMap(T,E,byId.get(id))
E.configure(map,byId)
let seen=new Set(),min=1,max=0
for(let j=0;j<100;j++){
let c=land[j*233],d=map(c.id);seen.add(E.layout(c.id));assert.equal(d.lots.length,E.capacity(c.id))
let visited=new Set([d.lots[0].gate]);for(let p of visited)for(let v of p.neighbors)visited.add(v)
assert(d.lots.every(p=>p.cell.length>=3&&visited.has(p.gate)))
function area(cell){return cell.reduce((a,p,i)=>a+p.x*cell[(i+1)%cell.length].z-p.z*cell[(i+1)%cell.length].x,0)}
let ratio=d.lots.reduce((v,p)=>v+area(p.cell),0)/area(d.poly);min=Math.min(min,ratio);max=Math.max(max,ratio)}
console.log('100 cities',seen.size,min,max);assert(min>.999&&max<1.001)
let s=E.fresh(),act=(op,n,k)=>E.act(s,'p',{op,id:0,n,k})
assert(!act('claim'));let t=s.towns[0],tile=map(0),h=E.network(t)
let i=tile.lots.map((p,i)=>i).filter(i=>!t.lots[i][0]&&!h.access[i]).sort((a,b)=>tile.lots[b].v.length()-tile.lots[a].v.length())[0]
let vs=tile.lots[i].cell;assert(!act('road',[h.gates.find(x=>x>=0),vs[0].num],2));assert(!act('road',[vs[0].num,vs[1].num],2))
assert(E.network(t).wet[i]);console.log('outer lot',i,tile.lots[i].v.length(),tile.step)
assert(!act('build',i,29));assert(!act('expedition','assemble',[1,1,0]));assert(!act('expedition','start'));E.runFlights(s,120)
assert.equal(t.mission.phase,'landed');assert(!act('expedition','mine',0));E.runFlights(s,15);assert(!act('expedition','return'));E.runFlights(s,120);assert.equal(t.minerals[0],6);assert(!act('expedition','use',0));assert.equal(t.minerals[0],0);assert(act('expedition','use',0))
console.log('expedition OK')
