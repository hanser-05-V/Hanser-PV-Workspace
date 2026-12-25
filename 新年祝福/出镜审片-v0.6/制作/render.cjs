const {film,vis,root}=require('./cues.cjs')
const {init}=require('./stage.cjs')
const {createCanvas,pen}=require('./paint.cjs')
const {spawn}=require('node:child_process'),{once}=require('node:events'),fs=require('node:fs'),path=require('node:path')
const {FF}=require('./媒体工具.cjs')
const [mode='film',...arg]=process.argv.slice(2)
async function main(){
 const frame=await init()
 function save(c,name,q=94){fs.writeFileSync(path.join(root,'校验',name+'.jpg'),c.toBuffer('image/jpeg',q))}
 if(mode==='frames'){
  for(const x of arg)save(frame(+x),'F'+x,97)
 }else if(mode==='sheet'){
  const name=arg.shift(),cols=+arg.shift(),w=+arg.shift(),h=w*9/16
  const sel=arg.length?arg.map(Number):vis.map(l=>l.f0+Math.floor(l.len*.58))
  const c=createCanvas(cols*w,Math.ceil(sel.length/cols)*h),p=pen(c.getContext('2d'))
  p.g.imageSmoothingQuality='high'
  sel.forEach((F,i)=>{
    const x=(i%cols)*w,y=Math.floor(i/cols)*h
    p.g.drawImage(frame(F),x,y,w,h)
    p.rect(x,y,57,21,'#101323c9');p.label('F'+F,x+4,y+11,15,'#ffd496','left',500,'Consolas')
  })
  save(c,name)
 }else if(mode==='poster')save(frame(220,true),'封面',97)
 else{
  const clean=mode==='clean'
  const out=path.join(root,'Hanser-'+(clean?'出镜净版':'出镜审片')+'.mp4')
  const keys='expr:'+vis.map(x=>'eq(n,'+x.f0+')').join('+')
  const child=spawn(FF,['-nostdin','-y','-hide_banner','-loglevel','error','-f','rawvideo','-pixel_format','rgba','-video_size','1920x1080','-framerate','24','-i','pipe:0','-an','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:v','libx264','-preset','veryfast','-crf','15','-force_key_frames',keys,'-movflags','+faststart',out],{stdio:['pipe','ignore','inherit'],windowsHide:true})
  const done=once(child,'close')
  const started=Date.now()
  for(let i=0;i<film.frames;i++){
    const c=frame(i,clean)
    if(!child.stdin.write(c.data()))await once(child.stdin,'drain')
    if(i%120===0)console.log(i,Math.round((Date.now()-started)/1000)+'s')
  }
  child.stdin.end()
  const [code]=await done
  if(code)throw Error('encoder '+code)
  console.log('完成',out,film.frames)
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
