const fs=require('fs'),r=n=>fs.readFileSync(n,'utf8')
let html=r('src/template.html')
for(let [tag,file] of Object.entries({THREE:'src/three',ECONOMY:'economy',GEO:'src/geo',MODELS:'src/fragment',ORBIT:'src/orbit'}))html=html.replace('/*'+tag+'*/',()=>r(file+'.js'))
fs.writeFileSync('Coffer-Selene.html',html)