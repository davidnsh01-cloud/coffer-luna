let T=require('./src/three.js'),g=require('./src/geo.js'),E=require('./economy.js'),{byId}=g(T),assert=require('assert/strict');E.configure(i=>g.streetMap(T,E,byId.get(i)),byId)
let s=E.fresh(),fire=i=>E.act(s,'u'+i,{id:i,op:'launch'})
for(let i=0;i<4;i++){E.act(s,'u'+i,{id:i,op:'claim'});assert(fire(i));Object.assign(s.towns[i],{science:1200,cash:6000});if(i<3){assert(!fire(i));assert(fire(i))}else assert(fire(i))}
assert.equal(s.satellites.length,3)
for(let i=0;i<60;i++)E.advance(s)
assert.equal(s.satellites.length,0);assert(!fire(3))
let size=[...byId.keys()].map(i=>Math.round(105*E.extent(i)**2));console.log('orbits OK',Math.min(...size),Math.max(...size),new Set(size).size)
