// Recreate the optional local review gallery. These files are not shipped in
// Selene.html. A full run writes 800 images and 4,284 temporary video frames.
// node districtCapture.cjs OUT [all|screens|takes|encode|city-video|portable]
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process')
const [dir,mode='all']=process.argv.slice(2)
if(!dir||!['all','screens','takes','encode','city-video','portable'].includes(mode))throw Error('Supply an output directory and a valid mode.')
const out=path.resolve(dir)
if(out===__dirname)throw Error('Use a dedicated capture directory')
fs.mkdirSync(out,{recursive:true})
const city=[
 [25,'B',3000,116,372],[28,'A',10027,-1,372],[26,'C',13030,79,204],
 [22,'B',3000,116,372],[12,'A',10026,61,372],[3,'C',13030,79,180],[17,'A',10026,61,204]
]
const factories=[
 [24,'C',13030,79,912],[10,'A',10026,61,432],[21,'B',3000,116,432],[23,'C',13030,79,432]
]
function run(bin,args){
 const res=spawnSync(bin,args.map(String),{cwd:__dirname,stdio:'inherit',windowsHide:true})
 if(res.error)throw res.error
 if(res.status!==0)throw Error(bin+' failed '+args.join(' '))
}
const command=(file,...args)=>run(process.execPath,[file,...args])
const ff=(...args)=>run(process.env.FFMPEG||'ffmpeg',['-nostdin','-loglevel','error','-y',...args])
const review=(sub,...args)=>command('districtReview.cjs',path.join(out,sub),...args)
function screens(){
 review('atlas','atlas','3,6,12,15,17,18,19,22,25,26,27,28,29,30,31',3000,48,'ABC')
 for(const [id,types,levels] of [
  [10027,'18,30,25,3,15','44432'],[21037,'31,18,25,19,6','44334'],
  [76076,'28,26,12,17,3','43434'],[3000,'22,19,3,17,15','44334']
 ])review('streets','quarter',types,id,-1,levels)
 for(const [id,types,levels,site=-3] of [
  [13030,'29,3,12','433',-1],[10026,'27,18,6,25','4344'],[0,'18,25,6,31','4344'],[95045,'27,26,25,31','4434']
 ])review('central','quarter',types,id,site,levels)
 for(const id of [10027,21037,76076,95045])review(id===95045?'edgeHarbour':'harbours','site',28,id,-1)
}
function takes(){
 for(const [k,,id,site] of city)review('motion','take',k,id,site)
 for(const [k,,id,site] of factories)command('factoryReview.cjs',path.join(out,'orders'),k===24?'sequence':'take',k,id,site)
}
function film(sub,items,title){
 const folder=path.join(out,sub),frames=[]
 for(const [k,v,,,count] of items)for(let f=0;f<count;f++){
  const name=k+'-'+v+'-'+String(f).padStart(3,'0')+'.jpg'
  if(!fs.existsSync(path.join(folder,name)))throw Error('Missing '+name)
  frames.push("file '"+name+"'")
 }
 const list=path.join(folder,'frames.txt'),file=path.join(out,title)
 fs.writeFileSync(list,frames.join('\n')+'\n')
 ff('-f','concat','-safe',1,'-r',24,'-i',list,'-an','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
  '-c:v','libx264','-colorspace','bt709','-preset','medium','-crf',15,'-threads',6,'-movflags','+faststart',file+'.mp4')
 ff('-ss',6,'-i',file+'.mp4','-frames:v',1,'-q:v',2,file+'.jpg')
}
if(mode==='all'||mode==='screens')screens()
if(mode==='all'||mode==='takes')takes()
if(mode==='all'||mode==='encode')film('orders',factories,'Selene-Dispatch')
if(['all','encode','city-video'].includes(mode))film('motion',city,'Selene-Districts')
if(mode==='portable'||mode==='all')command('districtGallery.cjs',out,...(mode==='portable'?['--portable']:[]))
