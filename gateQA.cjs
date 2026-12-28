const E=require('./economy.js')
const T=require('./src/three.js'),g=require('./src/geo.js'),{land}=g(T),a=require('fs').readFileSync('src/orbit.js','utf8'),mix=(a,b,t)=>a.clone().lerp(b,t),localPoint=(c,v)=>new T.Vector3(v.dot(c.east),0,v.dot(c.south)).multiplyScalar(E.mapRadius/v.dot(c.v))
let gate=new Function('mix','localPoint',a.slice(a.indexOf('function sharedGate'),a.indexOf('function* paint'))+';return sharedGate')(mix,localPoint)
function endpoint(c,n){
let {x,z}=gate(c,c.near.indexOf(n))
return c.v.clone().multiplyScalar(E.mapRadius+.122-(x*x+z*z)/(2*E.mapRadius)).addScaledVector(c.east,x).addScaledVector(c.south,z)}
let max=0,count=0
for(let c of land)for(let n of c.near)if(n.r>=0&&c.i<n.i){
let dist=endpoint(c,n).distanceTo(endpoint(n,c))
max=Math.max(max,dist);count++}
console.log(count,max);require('assert')(max<.08)
