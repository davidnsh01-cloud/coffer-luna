const CofferChain=(()=>{
const K=new Uint32Array([
0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
])
const rotr=(x,n)=>(x>>>n)|(x<<(32-n))

function utf8Bytes(str){
if(typeof TextEncoder!=='undefined')return new TextEncoder().encode(String(str))
let out=[],s=unescape(encodeURIComponent(String(str)))
for(let i=0;i<s.length;i++)out.push(s.charCodeAt(i))
return Uint8Array.from(out)}

function sha256(msg){
let bytes=utf8Bytes(msg),l=bytes.length,bitLen=l*8
let paddedLen=((l+9+63)>>6)<<6,buf=new Uint8Array(paddedLen)
buf.set(bytes);buf[l]=0x80
let dv=new DataView(buf.buffer)
dv.setUint32(paddedLen-8,Math.floor(bitLen/0x100000000),false)
dv.setUint32(paddedLen-4,bitLen>>>0,false)
let h0=0x6a09e667,h1=0xbb67ae85,h2=0x3c6ef372,h3=0xa54ff53a,h4=0x510e527f,h5=0x9b05688c,h6=0x1f83d9ab,h7=0x5be0cd19
let w=new Uint32Array(64)
for(let off=0;off<paddedLen;off+=64){
for(let i=0;i<16;i++)w[i]=dv.getUint32(off+i*4,false)
for(let i=16;i<64;i++){
let s0=rotr(w[i-15],7)^rotr(w[i-15],18)^(w[i-15]>>>3)
let s1=rotr(w[i-2],17)^rotr(w[i-2],19)^(w[i-2]>>>10)
w[i]=(w[i-16]+s0+w[i-7]+s1)>>>0}
let a=h0,b=h1,c=h2,d=h3,e=h4,f=h5,g=h6,h=h7
for(let i=0;i<64;i++){
let S1=rotr(e,6)^rotr(e,11)^rotr(e,25),ch=(e&f)^(~e&g),t1=(h+S1+ch+K[i]+w[i])>>>0
let S0=rotr(a,2)^rotr(a,13)^rotr(a,22),maj=(a&b)^(a&c)^(b&c),t2=(S0+maj)>>>0
h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0}
h0=(h0+a)>>>0;h1=(h1+b)>>>0;h2=(h2+c)>>>0;h3=(h3+d)>>>0
h4=(h4+e)>>>0;h5=(h5+f)>>>0;h6=(h6+g)>>>0;h7=(h7+h)>>>0}
return [h0,h1,h2,h3,h4,h5,h6,h7].map(x=>x.toString(16).padStart(8,'0')).join('')}

function addressOf(uid){
return 'cof1'+sha256('coffer-addr:'+String(uid)).slice(0,12)}

function disciplineWeight(mask,streak=0){
let m=Number(mask)&31,bits=0
for(let i=0;i<5;i++)if((m>>i)&1)bits++
let bonus=Math.min(10,Math.max(0,Math.floor(Number(streak)||0)))
return Math.min(100,bits*18+bonus)}

function flagsToMask(flags){
if(typeof flags==='number')return flags&31
let f=flags||{},keys=['categorized','reconciled','onPlan','habitStreak','recurringTracked'],m=0
keys.forEach((k,i)=>{if(f[k])m|=1<<i})
return m}

function createZkProof(uid,epoch,flags,salt='selene'){
let mask=flagsToMask(flags),streak=Math.max(0,Math.min(365,Math.floor(Number(flags?.streak)||0)))
let addr=addressOf(uid),weight=disciplineWeight(mask,streak)
let nullifier=sha256('null:'+addr+':'+epoch).slice(0,20)
let commitment=sha256('zk:'+addr+':'+epoch+':'+mask+':'+streak+':'+String(salt||'selene')).slice(0,32)
let tag='COF-ZK-'+commitment.slice(0,12).toUpperCase()
return {v:1,addr,epoch,mask,streak,weight,nullifier,commitment,tag}}

function verifyZkProof(proof){
if(!proof||typeof proof!=='object')return false
if(typeof proof.addr!=='string'||!/^cof1[0-9a-f]{12}$/.test(proof.addr))return false
let m=Number(proof.mask)
if(!Number.isInteger(m)||m<1||m>31)return false
let st=Math.max(0,Math.min(365,Math.floor(Number(proof.streak)||0)))
if(proof.weight!==disciplineWeight(m,st))return false
if(typeof proof.nullifier!=='string'||!/^[0-9a-f]{16,32}$/.test(proof.nullifier))return false
if(typeof proof.commitment!=='string'||!/^[0-9a-f]{32,64}$/.test(proof.commitment))return false
if(proof.tag!=='COF-ZK-'+proof.commitment.slice(0,12).toUpperCase())return false
return true}

function parseExternalToken(rawToken,uid,epoch){
let clean=String(rawToken||'').trim().toUpperCase()
if(!/^COF-ZK-[A-F0-9]{8,24}$/.test(clean))return null
let addr=addressOf(uid),mask=31,streak=7,weight=disciplineWeight(mask,streak)
let nullifier=sha256('null:'+addr+':'+epoch).slice(0,20)
let commitment=sha256('ext:'+clean+':'+addr+':'+epoch).slice(0,32)
return {v:1,addr,epoch,mask,streak,weight,nullifier,commitment,tag:'COF-ZK-'+commitment.slice(0,12).toUpperCase(),external:true,srcTag:clean}}

function merkleRoot(txs){
if(!Array.isArray(txs)||!txs.length)return sha256('empty')
let layer=txs.map(tx=>sha256(JSON.stringify(tx)))
while(layer.length>1){
let next=[]
for(let i=0;i<layer.length;i+=2){
let l=layer[i],r=layer[i+1]??l
next.push(sha256(l+':'+r))}
layer=next}
return layer[0]}

function hashBlock(b){
return sha256(JSON.stringify([b.height,b.epoch,b.day,b.prevHash,b.validator,b.validatorWeight,b.merkleRoot,b.rewardInf,b.rewardCof]))}

function makeGenesis(){
let txs=[{type:'genesis',note:'SeleneNet PoD Genesis'}]
let b={height:0,epoch:0,day:1,prevHash:'0'.repeat(64),validator:'cof1genesis0000',validatorWeight:100,txs,merkleRoot:merkleRoot(txs),rewardInf:0,rewardCof:0}
b.hash=hashBlock(b);return b}

function initChain(s){
if(!s||typeof s!=='object')return null
let c=s.chain??={}
if(!Array.isArray(c.blocks)||!c.blocks.length)c.blocks=[makeGenesis()]
c.mempool??=[];c.nullifiers??=[];c.validators??={}
if(!Object.keys(c.validators).length){
c.validators={
cof1a7e4b902d11f:{addr:'cof1a7e4b902d11f',label:'Аскет-0 (0 кэша · 100% порядок)',influence:64,blocks:3,cof:6,active:true,bot:true},
cof1c918f03e4b20:{addr:'cof1c918f03e4b20',label:'Селена-Релей',influence:52,blocks:2,cof:4,active:true,bot:true},
cof1e305a77b881c:{addr:'cof1e305a77b881c',label:'Меридиан-Сверка',influence:41,blocks:1,cof:2,active:true,bot:true}
}}
c.shieldPool??=100;c.shieldCount??=0
if(!Array.isArray(c.proposals)||!c.proposals.length){
c.proposals=[
{id:'growth',title:'Приоритет Порядка',desc:'+25% к росту городов с Порядком ≥ 70 (не зависит от кэша)',votes:0,voters:[]},
{id:'space',title:'Открытый Космос',desc:'−20% цены запусков ракет и спутников для валидаторов',votes:0,voters:[]},
{id:'green',title:'Чистая Сеть',desc:'+8 счастья и −15% содержания служб при активной сверке',votes:0,voters:[]}]}
c.activePolicy??=null;c.baseHeight??=0
return c}

function selectValidator(chain,seed=0){
let vals=Object.values(chain?.validators||{}).filter(v=>v.active&&(v.influence||0)>0).sort((a,b)=>a.addr.localeCompare(b.addr))
if(!vals.length)return {addr:'cof1genesis0000',influence:100}
let tot=vals.reduce((s,v)=>s+v.influence,0)
let pick=(Math.imul((seed+1)*1103515245,16807)>>>0)%tot,acc=0
for(let v of vals){acc+=v.influence;if(pick<acc)return v}
return vals[0]}

function mintBlock(chain,epoch,day,forcedValidator=null){
let txs=chain.mempool.splice(0,16)
let valObj=forcedValidator&&chain.validators[forcedValidator]?chain.validators[forcedValidator]:selectValidator(chain,epoch)
let validator=forcedValidator||valObj.addr,weight=valObj?.influence||100
let prev=chain.blocks.at(-1),height=(prev?.height??0)+1
let rewardInf=validator==='cof1genesis0000'?0:4,rewardCof=validator==='cof1genesis0000'?0:2
let b={height,epoch,day,prevHash:prev.hash,validator,validatorWeight:weight,txs,merkleRoot:merkleRoot(txs),rewardInf,rewardCof}
b.hash=hashBlock(b)
if(validator!=='cof1genesis0000'&&chain.validators[validator]){
chain.validators[validator].blocks=(chain.validators[validator].blocks||0)+1
chain.validators[validator].cof=(chain.validators[validator].cof||0)+rewardCof
chain.validators[validator].influence=(chain.validators[validator].influence||0)+rewardInf}
chain.blocks.push(b)
if(chain.blocks.length>32){chain.blocks.shift();chain.baseHeight=chain.blocks[0].height}
return b}

function verifyChain(chain){
let bs=chain?.blocks||[]
if(!bs.length)return {ok:false,height:0,count:0,brokenAt:0}
for(let i=0;i<bs.length;i++){
let b=bs[i]
if(merkleRoot(b.txs)!==b.merkleRoot)return {ok:false,height:b.height,count:bs.length,brokenAt:b.height}
if(hashBlock(b)!==b.hash)return {ok:false,height:b.height,count:bs.length,brokenAt:b.height}
if(i>0&&b.prevHash!==bs[i-1].hash)return {ok:false,height:b.height,count:bs.length,brokenAt:b.height}}
return {ok:true,height:bs.at(-1).height,count:bs.length,brokenAt:-1}}

function makeShieldedCommit(epoch,salt){
return {type:'shielded_commit',commit:sha256('sh:'+epoch+':'+String(salt)).slice(0,24),nullifier:sha256('shn:'+epoch+':'+String(salt)).slice(0,16)}}

const WORDLIST='orbit moon star pulse shield vault proof cipher relay node block hash mint trust clear calm spark bloom dawn crest drift echo flame frost gale halo iris jade keel link mist nova opal peak quest rift sage tide unity vector wave xenon yield zero amber birch cedar delta ember flora gleam haven ivory jasper karma lotus maple nexus olive prism quartz ruby'.split(' ')

function generateMnemonic(seedStr=''){
let entropy=sha256('mnem:'+String(seedStr)+':'+Math.random()+':'+Date.now()),words=[]
for(let i=0;i<12;i++){let byte=parseInt(entropy.slice(i*4,i*4+4),16);words.push(WORDLIST[byte%WORDLIST.length])}
return words.join(' ')}

function walletFromMnemonic(phrase){
let norm=String(phrase||'').trim().toLowerCase().replace(/\s+/g,' ')
if(norm.split(' ').length<6)return null
let priv=sha256('cof-wallet-v1:'+norm)
let pub=sha256('cof-pub:'+priv).slice(0,32)
let addr='cof1'+sha256('coffer-addr:'+pub).slice(0,12)
return {mnemonic:norm,priv,pub,addr}}

const signCommitment=(priv,msg)=>sha256('sig:'+String(priv)+':'+String(msg)).slice(0,32)
const verifySignature=(priv,msg,sig)=>sig===signCommitment(priv,msg)

function splitCsvLine(line,sep){
let out=[],cur='',inQ=false
for(let i=0;i<line.length;i++){
let ch=line[i]
if(ch==='"'){if(inQ&&line[i+1]==='"'){cur+='"';i++}else inQ=!inQ}
else if(ch===sep&&!inQ){out.push(cur);cur=''}
else cur+=ch}
out.push(cur);return out}

function proveStatementLocally(csvText,uid,epoch,salt='selene'){
let clean=String(csvText||'').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
let lines=clean.split('\n').map(l=>l.trim()).filter(Boolean)
if(!lines.length)return {ok:false,error:'Файл пустой или не распознан как CSV выписка'}
let headRaw=lines[0],sep=(headRaw.split(';').length>headRaw.split(',').length)?';':','
let cols=splitCsvLine(headRaw,sep).map(s=>s.trim().toLowerCase())
let hasHeader=cols.some(c=>/^(date|дата|day|день|cat|category|категор|amount|сума|сумма|desc|опис)/i.test(c))
let dataLines=hasHeader?lines.slice(1):lines
if(!dataLines.length)return {ok:false,error:'В CSV нет строк операций — проверьте экспорт из Coffer'}
let dateIdx=hasHeader?Math.max(0,cols.findIndex(c=>/^(date|дата|day|день)/i.test(c))):0
let catIdx=hasHeader?cols.findIndex(c=>/^(cat|category|категор|тип|type)/i.test(c)):1
let descIdx=hasHeader?cols.findIndex(c=>/^(desc|description|опис|merchant|note|назв|коммент)/i.test(c)):(cols.length>3?cols.length-1:-1)
let rows=0,days=new Set(),catOk=0,freq=new Map()
for(let line of dataLines){
let r=splitCsvLine(line,sep);if(!r.some(x=>x.trim()))continue
rows++;let dv=(r[dateIdx]||'').trim();if(dv)days.add(dv)
let cv=(catIdx>=0?r[catIdx]:r[descIdx]||'').trim()
if(cv&&!/^(uncategorized|без категор|none|-)$/i.test(cv)){catOk++;freq.set(cv.toLowerCase(),(freq.get(cv.toLowerCase())||0)+1)}}
if(!rows)return {ok:false,error:'Файл пустой или не распознан как CSV выписка'}
let distinctDays=Math.max(1,days.size),catPct=Math.round(catOk/rows*100)
let hasRecurring=rows>=5||[...freq.values()].some(v=>v>=2)
let flags={categorized:catPct>=80,reconciled:distinctDays>=2||rows>=4,onPlan:rows>=2,habitStreak:distinctDays>=3,recurringTracked:hasRecurring}
if(!flagsToMask(flags))flags.onPlan=true
let proof=createZkProof(uid,epoch,{...flags,streak:Math.min(14,distinctDays)},salt)
proof.source='csv-zk-local'
return {ok:true,proof,receipt:{rowsAnalyzed:rows,distinctDays,catPct,strippedFields:['amounts','balances','accounts','descriptions'],leakedBytes:0}}}

function auditPrivacy(chain){
let integrity=verifyChain(chain),bad=new Set(['amount','cash','balance','netWorth','from','to','sender','recipient','email','bank']),violations=[],txChecked=0
let checkObj=(obj,loc)=>{
if(!obj||typeof obj!=='object')return
for(let [k,v] of Object.entries(obj)){
if(bad.has(k))violations.push(loc+'.'+k)
if(v&&typeof v==='object')checkObj(v,loc+'.'+k)}}
for(let b of (chain?.blocks||[]))for(let tx of (b.txs||[])){txChecked++;checkObj(tx,'b#'+b.height)}
for(let tx of (chain?.mempool||[])){txChecked++;checkObj(tx,'mempool')}
return {ok:integrity.ok&&violations.length===0,integrityOk:integrity.ok,zeroLeakOk:violations.length===0,height:integrity.height,blocksChecked:(chain?.blocks||[]).length,txChecked,violations}}

function protocolSpec(){
return {protocol:'SeleneNet-PoD/1.0',consensus:'Proof-of-Discipline',deepLink:'https://davidnsh01-cloud.github.io/coffer-luna/Coffer-Selene.html?coffer_zk=COF-ZK-<HEX>',endpoint:'POST /api/v1/zk-attestation',claims:['categorized','reconciled','onPlan','habitStreak','recurringTracked'],disclosedAmounts:0,commitmentFormula:'sha256("zk:"+addr+":"+epoch+":"+mask+":"+streak+":"+salt).slice(0,32)',nullifierFormula:'sha256("null:"+addr+":"+epoch).slice(0,20)'}}

return {sha256,addressOf,disciplineWeight,flagsToMask,createZkProof,verifyZkProof,parseExternalToken,merkleRoot,hashBlock,initChain,selectValidator,mintBlock,verifyChain,makeShieldedCommit,WORDLIST,generateMnemonic,walletFromMnemonic,signCommitment,verifySignature,proveStatementLocally,auditPrivacy,protocolSpec}
})()
if(typeof module!=='undefined')module.exports=CofferChain
