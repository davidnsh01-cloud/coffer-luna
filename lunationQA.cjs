const run=require('./transitHarness.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const [out,device]=process.argv.slice(2),mobile=device==='mobile'
run(async({page})=>{
 if(out&&out!=='-')fs.mkdirSync(out,{recursive:true})
 const click=b=>mobile?b.tap({timeout:4000}):b.click({timeout:4000})
 await page.evaluate(()=>{rate=0;auto=false;lastActivity=Infinity})
 const a=await page.evaluate(()=>worldSeconds())
 await click(page.locator('#watchSky'))
 const measures=[]
 const width=(await page.locator('#skyStudio').boundingBox()).width
 console.log('viewport',width)
 if(!mobile)assert.ok(width>840)
 for(let i=0;i<6;i++){
  await click(page.locator('#skyTabs button').nth(i))
  const data=await page.evaluate(i=>{
   const p=document.querySelector('#skySeek'),canvas=document.querySelector('#skyStage canvas'),thumb=document.createElement('canvas')
   thumb.width=128;thumb.height=90
   const ctx=thumb.getContext('2d',{willReadFrequently:true}),q=[]
   for(const v of [100,2500,5000]){
    p.value=v;p.dispatchEvent(new Event('input'))
    ctx.drawImage(canvas,0,0,128,90)
    const px=ctx.getImageData(0,0,128,90).data
    let r=0,b=0,m=0,count=0
    for(let j=0;j<px.length;j+=4){
     const x=j/4%128,y=Math.floor(j/512)
     if(i===5&&((x-64)**2+(y-45)**2>19**2))continue
     count++;r+=px[j];b+=px[j+2];m=Math.max(m,px[j])}
    q.push([Math.round(r/count),Math.round(b/count),m,document.querySelector('#skyBar strong').textContent])
   }
   return q
  },i)
  console.log(i,JSON.stringify(data))
  measures.push(data)
  if(out&&out!=='-')await page.screenshot({path:out+'/mode'+i+'.jpg',quality:93})
 }
 assert.equal(measures[3][2][3],'Полная фаза')
 assert.equal(measures[5][2][3],'В тени Земли')
 assert.ok(measures[5][2][0]>measures[5][2][1]&&measures[5][2][0]<measures[5][0][0])
 assert.ok(measures[3][0][0]>measures[3][2][0])
 assert.ok(measures[2][0][0]>measures[2][2][0])
 await click(page.locator('#skyPlay'));await page.waitForTimeout(500)
 assert.ok(await page.evaluate(()=>+document.querySelector('#skySeek').value>5000))
 await click(page.locator('dialog .close'))
 assert.equal(await page.evaluate(()=>worldSeconds()),a)
},{mobile,width:mobile?390:1440,height:mobile?844:880}).catch(err=>{console.error(err);process.exitCode=1})
