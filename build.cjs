const fs=require('fs'),r=n=>fs.readFileSync(n,'utf8')
let html=r('src/template.html')
for(let [tag,file] of Object.entries({THREE:'src/three',SPACE:'src/space',CHAIN:'src/chain',ECONOMY:'economy',GEO:'src/geo',MODELS:'src/fragment',ORBIT:'src/orbit',FLIGHT3D:'src/flight3d',FLIGHT:'src/flight',COFFER:'src/coffer'}))html=html.replace('/*'+tag+'*/',()=>r(file+'.js'))
fs.writeFileSync('Coffer-Selene.html',html)