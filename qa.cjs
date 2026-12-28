// Run from a disposable fixture so existing saves and screenshots stay untouched.
const fs = require('node:fs')
const path = require('node:path')
const {spawnSync} = require('node:child_process')
const assert = require('node:assert/strict')
process.chdir(__dirname)
const groups = {core: [], browser: [], world: ['worldQA.cjs']}
for (const file of fs.readdirSync('.').sort()) {
  if (!/QA\.cjs$/.test(file) || file === 'worldQA.cjs') continue
  groups[/playwright|transitHarness/.test(fs.readFileSync(file,'utf8')) ? 'browser' : 'core'].push(file)
}
groups.core.push('serverFlight.cjs')
groups.browser.push('buildingReview.cjs')
groups.smoke = ['saveQA.cjs','engineQA.cjs','lifeQA.cjs','housingQA.cjs','socialQA.cjs','enterpriseQA.cjs']
groups.all = [...groups.core, ...groups.browser, ...groups.world]
const mode = process.argv[2] || 'smoke'
if (!Object.hasOwn(groups,mode)) throw Error('Use smoke, core, browser, world or all')
if (['browser','all'].includes(mode)) require.resolve('playwright-core')
fs.mkdirSync('.qa',{recursive:true})
const dir = fs.mkdtempSync(path.resolve('.qa',mode+'-'))
const cwd = path.join(dir,'game')
console.log(dir)
fs.mkdirSync(cwd)
for (const file of ['src','index.html','street.html','planet.jpg','selene.svg','selene.webmanifest','selene-180.png','selene-192.png','selene-512.png','build.cjs','economy.js','neighbors.json','server.cjs','transitHarness.cjs','cityWalk.cjs',...groups[mode]]) {
  fs.cpSync(file,path.join(cwd,file),{recursive:true})
}
const build = spawnSync(process.execPath,['build.cjs'],{cwd,encoding:'utf8'})
assert.equal(build.status,0,build.stderr)
const read = f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n')
const html = read(path.join(cwd,'Selene.html'))
assert(html===read('Selene.html'),'Stale HTML. Run node build.cjs and review the diff.')
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)]
assert(scripts.length)
for (const [,code] of scripts) new Function(code)
// Keep all screenshots and throw-away towns in this run's working tree.
const out=path.join(dir,'shots')
fs.mkdirSync(out)
function argumentsFor(file){
  const upgrade=/^(shop|office|clinic|school|hotel|university|fire)UpgradeQA\.cjs$/.exec(file)
  if(upgrade)return [out,'10026',upgrade[1]]
  if(file==='incidentQA.cjs')return [out,'10026','fire','test']
  if(file==='schoolBusQA.cjs')return [out,'86019']
  if(file==='aridQA.cjs')return [out,'desktop','55060']
  if(file==='buildingReview.cjs')return [out,'seams']
  if(['journeyQA.cjs','motorAccessQA.cjs','carDesignQA.cjs','transportDesignQA.cjs'].includes(file))return [out]
  return []
}
const results = []
for (const file of groups[mode]) {
  const start = Date.now()
  const log = fs.openSync(path.join(dir,file+'.log'),'w')
  const r = spawnSync(process.execPath,[file,...argumentsFor(file)],{cwd,windowsHide:true,stdio:['ignore',log,log],
    env:{...process.env,SHOT:'',QA_SHOTS_DIR:''}})
  fs.closeSync(log)
  const row = {file,ok:r.status===0,ms:Date.now()-start,error:r.error?.message||r.signal}
  results.push(row)
  fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify(results,null,2))
  console.log(row.ok?'PASS':'FAIL',file,row.ms)
  if (!row.ok) process.exitCode=1
}
console.log(results.filter(x=>x.ok).length+'/'+results.length)
