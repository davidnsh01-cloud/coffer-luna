const fs=require('fs'),r=n=>fs.readFileSync(n,'utf8')
let html=r('src/template.html').replace('/*LOGO*/',r('selene.svg'))
for(let [tag,file] of Object.entries({THREE:'src/three',SPACE:'src/space',ECONOMY:'economy',GEO:'src/geo',MODELS:'src/fragment',AUDIO:'src/audio',ATMOSPHERE:'src/atmosphere',ORBIT:'src/orbit',FLIGHT3D:'src/flight3d',FLIGHT:'src/flight',STUDIO:'src/studio',COLONY:'src/colony',ONBOARD:'src/onboard'})){
  const marker='/*'+tag+'*/'
  if(html.indexOf(marker)<0 || html.indexOf(marker)!==html.lastIndexOf(marker)){
    throw Error('Expected a single template marker '+marker)
  }
  html=html.replace(marker,()=>r(file+'.js'))
}
fs.writeFileSync('Selene.html',html)