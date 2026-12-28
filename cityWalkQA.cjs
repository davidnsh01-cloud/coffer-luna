// Check the disposable walk without reading or writing a real player profile.
// node cityWalkQA.cjs [output] [desktop|mobile] [full] [fixture folder]
const run=require('./transitHarness.cjs'),assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs'),os=require('node:os')
const {spawnSync}=require('node:child_process')
const [out,device='desktop',depth,root]=process.argv.slice(2)
const mobile=device==='mobile',full=depth==='full'
const dir=root||fs.mkdtempSync(path.join(os.tmpdir(),'selene-walk-'))
if(!root){
 const r=spawnSync(process.execPath,[path.join(__dirname,'cityWalk.cjs'),dir],{encoding:'utf8'})
 if(r.status)throw Error(r.stderr||'build')
}
const game=path.join(dir,'Walk.html')
assert.ok(!/\blocalStorage\b/.test(fs.readFileSync(game,'utf8')))
run(async({page})=>{
 const rows=[]
 const shot=async key=>{
  if(out){
   fs.mkdirSync(out,{recursive:true})
   await page.screenshot({path:path.join(out,key+'.jpg'),quality:94})
  }
 }
 const check=async mode=>{
  const site={rail:3000,strip:3000,gate:3000,parking:10026,market:13030,dry:55060,garage:55060,crossing:55060}[mode]??3000
  await page.waitForFunction(({site,mode})=>{
   const d=current(),stop=d?.rail?.find(t=>t.now?.active)
   return !flight&&d?.c?.id===site&&d?.buildings&&d.root.visible&&!d.inProgress&&
    (mode==='rail'?stop?.coaches?.some(b=>b.visible):['strip','gate'].includes(mode)?d.airport?.root?.visible:true)
  },{mode,site},{timeout:47000})
  await page.waitForTimeout(688)
  const row=await page.evaluate(mode=>{
   const d=current(),el=document.querySelector('#walkMenu'),r=el.getBoundingClientRect()
   function overlaps(q){const p=q.getBoundingClientRect();return !!(p.width&&p.height&&p.right>r.left&&p.bottom>r.top&&r.right>p.left&&r.bottom>p.top)}
   const overlay=Array.from(document.querySelectorAll('header,#clock,nav,footer,#badge,#mobile,#cityPulse,#streetGuide,#walkName,#walkTools')).filter(overlaps)
   const line=d.rail?.find(t=>t.now?.active)
   return {mode,site:id,zoom:Math.round(zoom),light:+sunlight(center).toFixed(2),storage:localStorage.length,
    towns:Object.keys(s.towns).length,bays:d.ps[mode==='market'?248:525]?.bay?.slots.length,gate:!!d.ps[16]?.carGate,crossing:[...d.controls.values()].some(q=>q.id===3),instances:d.works.length,trip:Departures.caption(),
    coach:line?.coaches?.filter(b=>b.visible).length,plane:d.airport?.plane?.visible,
    overlap:overlay.map(e=>e.id||e.tagName),button:[r.left,r.top,r.width,r.height].map(Math.round),
    ok:document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5)?.closest('button')===el}
  },mode)
  rows.push(row)
  await shot(mode)
 }
 await check('rail')
 if(full){
  await page.waitForTimeout(3800);await shot('platform')
  await page.locator('#walkPause').click()
  const paused=await page.evaluate(()=>[simTime,rate])
  assert.equal(paused[1],0)
  await page.waitForTimeout(300)
  assert.equal(await page.evaluate(()=>simTime),paused[0])
  await page.locator('#walkPause').click()
  await page.locator('#walkLight').click()
  assert(await page.evaluate(()=>sunlight(center)<.45))
  await page.locator('#walkLight').click()
  await page.locator('#walkHud').click()
  assert(await page.locator('header').isVisible())
  await page.locator('#walkMenu').click()
  await page.locator('#walkToggle').click()
  assert(await page.locator('#walkTools').isVisible())
 }
 for(const mode of (full?'strip gate school university yard tower farm factory clinic cafe hotel office depot shop square dry garage crossing market parking rail':'strip gate school dry parking').split(' ')){
  await page.locator('#walkMenu').click({timeout:6500})
  if(mode==='strip')await shot('menu')
  const control=page.locator('#walkSpots button[data-place='+mode+']')
  assert.equal(await control.count(),1)
  await control.click({timeout:6800})
  await check(mode)
  if(mode==='dry'){
   await page.locator('#walkMenu').click({timeout:6500})
   await page.locator('#walkSun').click()
   await page.waitForTimeout(350);await shot('night')
   const v=await page.evaluate(()=>sunlight(center))
   assert(v<.41,'night '+v)
  }
 }
 console.log(JSON.stringify(rows))
 assert.ok(rows.every(r=>r.storage===0&&r.towns===5&&r.instances>0&&r.ok&&!r.overlap.length))
 assert.equal(rows.find(r=>r.mode==='parking').bays,4)
 if(full){
  assert.equal(rows.find(r=>r.mode==='market').bays,3)
  assert(rows.find(r=>r.mode==='garage').gate)
  assert(rows.find(r=>r.mode==='crossing').crossing)
 }
 assert(rows[0].coach>=1)
 assert.ok(rows.filter(r=>r.mode==='gate'||r.mode==='strip').every(r=>r.plane))
 assert(rows.find(r=>r.mode==='dry').light>.52)
 if(full){
  const before=await page.evaluate(()=>{localStorage.setItem('cw-selene-1','sentinel');return s.towns[3000].lots[162].slice()})
  await page.reload()
  await page.waitForSelector('#walkMenu')
  const stored=await page.evaluate(()=>[localStorage.getItem('cw-selene-1'),s.towns[3000].lots[162]])
  assert.deepEqual(stored,['sentinel',before])
 }
},{mobile,game,width:+process.env.WALK_W||(mobile?390:1366),height:+process.env.WALK_H||(mobile?844:838)}).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{
 if(!root){fs.unlinkSync(game);fs.rmdirSync(dir)}
})
