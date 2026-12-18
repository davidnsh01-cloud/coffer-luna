const fs=require('fs'),r=n=>fs.readFileSync(n,'utf8')
let html=r('src/template.html')
for(let [tag,file] of Object.entries({THREE:'src/three',SPACE:'src/space',CHAIN:'src/chain',ECONOMY:'economy',GEO:'src/geo',MODELS:'src/fragment',AUDIO:'src/audio',ATMOSPHERE:'src/atmosphere',ORBIT:'src/orbit',FLIGHT3D:'src/flight3d',FLIGHT:'src/flight',COFFER:'src/coffer',COLONY:'src/colony',ONBOARD:'src/onboard'}))html=html.replace('/*'+tag+'*/',()=>r(file+'.js'))
fs.writeFileSync('Coffer-Selene.html',html)