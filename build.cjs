const fs=require('fs'),r=n=>fs.readFileSync(n,'utf8')
const logo=r('selene.svg')
let html=r('src/template.html').replace('/*SITEICON*/',Buffer.from(logo).toString('base64')).replace('/*LOGO*/',logo).replace('<!--DAWN-->',()=>r('src/dawn.html')).replace('/*DAWNSTYLE*/',()=>r('src/dawn.css')).replace('/*INTERFACE*/',()=>r('src/interface.css')+'\n'+r('src/theme.css')+'\n'+r('src/workshop.css'))
for(let [tag,file] of Object.entries({THREE:'src/three',SPACE:'src/space',PLOTBOOK:'src/plotBook',PIPES:'src/conduits',MAYORENGINE:'src/mayorEngine',ECONOMY:'economy',GEO:'src/geo',MODELS:'src/fragment',BOTANY:'src/botany',VERANDAS:'src/verandas',SWATCHES:'src/streetAtlas',SURFACES:'src/surfaceKit',FINISHES:'src/finishes',DISTRICT:'src/districtKit',WORKSHOPS:'src/workshops',UTILITIES:'src/utilities',RESOURCES:'src/resources',CITYTRANSIT:'src/cityTransport',LANDMARKS:'src/landmarks',PARKS:'src/parks',PARKLAND:'src/parkland',GROUNDS:'src/grounds',CONSTABULARY:'src/constabulary',MAINSTREET:'src/mainStreet',FACTORIES:'src/factories',ACOUSTICS:'src/acoustics',AUDIO:'src/audio',CLIMATE:'src/climate',NIGHTFIELD:'src/nightField',STREETLAMPS:'src/streetLamps',ATMOSPHERE:'src/atmosphere',MOTORCABIN:'src/motorCabin',ACCESS:'src/access',STREETMOTION:'src/streetMotion',FOOTWAYS:'src/footways',THRESHOLDS:'src/thresholds',QUARTER:'src/quarter',CAMPUS:'src/campus',HOMES:'src/homes',FRONTAGE:'src/frontage',INSTITUTIONS:'src/institutions',YARDS:'src/yards',REGIONAL:'src/regional',RAILWAY:'src/railway',APRON:'src/apron',AIRFIELD:'src/airfield',DEPARTURES:'src/departures',SIGHT:'src/sight',WATERS:'src/waters',BANKS:'src/banks',PASTURE:'src/pasture',SOLAR:'src/solar',WORKS:'src/works',VEHICLEGLASS:'src/vehicleGlass',STREETCAR:'src/roadster',TYRES:'src/terrainContact',MOUNTAINROAD:'src/mountainRoad',IMPACT:'src/impact',CHASSIS:'src/chassis',ENTRANCES:'src/entrances',STREETWORLD:'src/streetWorld',PARKGUIDE:'src/parkGuide',SHORETRIP:'src/shoreTrip',INTERCITY:'src/intercity',WAYFINDER:'src/wayfinder',STREETSKY:'src/streetSky',NEARNATURE:'src/nearNature',LENS:'src/streetLens',TYRETRACES:'src/tyreTraces',FULLVIEW:'src/fullView',STREETPLAY:'src/streetPlay',MAYORDESK:'src/mayorDesk',DAWN:'src/dawn',FASCIA:'src/fascia',ROOMKIT:'src/roomKit',FURNITURE:'src/roomFurniture',ROOMWORK:'src/roomWork',ROOMHOST:'src/roomHost',TENANT:'src/tenant',SERVICEROOMS:'src/serviceRooms',ROOMPLANS:'src/roomPlans',ROOMS:'src/rooms',PORTRAITART:'src/portraitArt',PORTRAITS:'src/streetPeople',GRIDDEN:'src/gridDesk',GRIDART:'src/gridArt',SKYWATCH:'src/skywatch',ORBIT:'src/orbit',RESIDENTS:'src/neighbours',WINTER:'src/winter',PORTVIEW:'src/launchGround',ROCKETART:'src/rocketArt',LUNARSURFACE:'src/lunarSurface',FLIGHT3D:'src/flight3d',ASSEMBLY:'src/assembly',HANGAR:'src/hangar',WORKSHOP:'src/workshop',FLIGHT:'src/flight',STUDIO:'src/studio',COLONY:'src/colony',ONBOARD:'src/onboard'})){
  const marker='/*'+tag+'*/'
  if(html.indexOf(marker)<0 || html.indexOf(marker)!==html.lastIndexOf(marker)){
    throw Error('Expected a single template marker '+marker)
  }
  html=html.replace(marker,()=>r(file+'.js'))
}
const sounds=['grove','drizzle','shore','ignition','motor','coast','throttle','streets','roadSounds']
if(html.split('/*FOLEY*/').length!==2)throw Error('Sound bank marker')
html=html.replace('/*FOLEY*/',()=>JSON.stringify(Object.fromEntries(sounds.map(key=>[key,fs.readFileSync('src/'+key+'.mp3').toString('base64')]))))
for(const [tag,name] of [['GALAXY','galaxy'],['STONEWEBP','materials'],['LEAFWEBP','leaves']]){
 const marker='/*'+tag+'*/'
 if(html.split(marker).length!==2)throw Error('Missing street texture '+name)
 html=html.replace(marker,()=>fs.readFileSync('src/'+name+'.webp').toString('base64'))
}
// Check the assembled scripts as well as the individual modules. A missing
// brace or a duplicate global must never replace a working offline game.
const {Script}=require('node:vm')
for(const [,source] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)){
  new Script(source,{filename:'Selene.html'})
}
if(process.argv.includes('--check')){
  // A checkout can use CRLF even when Pages serves the LF Git blob.
  const normalize=text=>text.replace(/\r\n/g,'\n')
  if(!fs.existsSync('Selene.html')||normalize(r('Selene.html'))!==normalize(html)){
    console.error('Missing or outdated Selene.html. Run node build.cjs and review the diff.')
    process.exitCode=1
  }else{
    console.log('Selene.html matches the source files.')
  }
}else{
  fs.writeFileSync('Selene.html',html)
}