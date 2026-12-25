// node render.cjs frames 56.15 57.30 58.50 ...
const {root,createCanvas,pen,cues,lip,ramp,win,assets,getCue}=require('./paint.cjs')
const {makeCoast}=require('./coast.cjs')
const {makeRoom}=require('./room.cjs')
const {spawn}=require('node:child_process'),{once}=require('node:events'),fs=require('node:fs'),path=require('node:path')
const dir=process.env.STAGE_TEMP||path.join(root,'验收')
const FF=process.env.FFMPEG||'ffmpeg'
const settings=process.argv.slice(2),mode=settings.shift()
const fps=24
const audio=path.resolve(root,'技术','音轨')
const loadNames=['H04','B01','B03','M03-M04']
function overlays(t,p,opts){
 const {fade,g,rect,grad,label,scope}=p
 const b=getCue(t),tim=lip.timings[b.id]||[b.start+.1,b.end-.1]
 if(opts.clean||!b.text)return
 const str=b.text
 const start=Math.max(b.start,tim[0]-.115),end=Math.min(b.end,Math.max(tim[0]+1.23,tim[1]+.35))
 const early=t>=2&&t<5
 fade(win(t,start,start+.057,end-.10,end),()=>scope(()=>{
   const y=early?197:973
   if(!early)rect(0,842,1920,238,grad(0,842,0,1080,'#0d0b1b00','#100a2330','#120d2441'))
   g.shadowColor='#150b22ba';g.shadowBlur=7;g.shadowOffsetY=3
   label(str,960,y,str.length>27?43:47,'#fffaf2','center',600,'Microsoft YaHei','#261927ce')
 }))
}
function soundArgs(start,duration){
 const input=[]
 for(const track of ['guide','music','foley'])input.push('-ss',String(start),'-t',String(duration),'-i',path.join(audio,track+'.mp3'))
 // On the bench extend the already available sea bed under the two shots.
 // This omits the legacy paper rustles attached to the photograph.
 let bed='[3:a]',fx=''
 if(start>=45 && start<54){
   const l=Math.min(duration,54-start)
   input.push('-ss',String(start+11),'-t',String(l),'-i',path.join(audio,'foley.mp3'))
   bed='[sea]'
   fx='[4:a]atrim=0:'+l+',asetpts=PTS-STARTPTS,afade=t=out:st='+Math.max(0,l-.15)+':d=0.15[ss];[3:a]asetpts=PTS-STARTPTS,afade=t=in:st='+Math.max(0,l-.15)+':d=0.15[ff];[ss][ff]amix=inputs=2:normalize=0:duration=longest[sea];'
 }
 const filter=fx+'[1:a]pan=stereo|c0=c0|c1=c0[v];[v][2:a]'+bed+'amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.94:latency=1:level=false,aresample=48000,apad,atrim=0:'+duration+',afade=t=in:st=0:d=0.028,afade=t=out:st='+(duration-.13)+':d=0.13[au]'
 return [...input,'-filter_complex',filter,'-map','0:v','-map','[au]','-c:a','aac','-ar','48000','-b:a','192k']
}
async function main(){
 const imgs=await assets(loadNames)
 const c=createCanvas(1920,1080),g=c.getContext('2d'),p=pen(g)
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 const room=makeRoom(p,imgs),coast=makeCoast(p,imgs)
 function frame(t,clean=false){
  g.save()
  if(t>=45&&t<54)coast.render(t,{clean})
  else room.render(t,{clean})
  overlays(t,p,{clean})
  g.restore()
  return c
 }
 if(mode==='detail'){
   const [x,y,w,h,...ts]=settings
   const target=createCanvas(+w*2,+h*2),ctx=target.getContext('2d')
   for(const t of ts){
    const pic=t==='orig'?imgs.H04:frame(+t,true)
    ctx.clearRect(0,0,target.width,target.height)
    ctx.fillStyle='#353349';ctx.fillRect(0,0,target.width,target.height)
    ctx.drawImage(pic,+x,+y,+w,+h,0,0,target.width,target.height)
    fs.writeFileSync(path.join(dir,'close'+t+'.png'),target.toBuffer('image/png'))
   }
   return
 }
 if(mode==='frames'||mode==='bare'){
  for(const x of settings){
   fs.writeFileSync(path.join(dir,'f'+x+'.jpg'),frame(+x,mode==='bare').toBuffer('image/jpeg',97))
  }
  return
 }
 if(mode==='board'){
   const [name,cols0,...ts]=settings,cols=Number(cols0),w=cols===2?720:cols===3?530:432,h=Math.round(w*9/16)
   const sheet=createCanvas(cols*w,(h+24)*Math.ceil(ts.length/cols)),d=sheet.getContext('2d')
   d.fillStyle='#171c29';d.fillRect(0,0,sheet.width,sheet.height)
   for(const [i,t0] of ts.entries()){
      const t=+t0,x=i%cols*w,y=Math.floor(i/cols)*(h+24)
      d.drawImage(frame(t,true),x,y,w,h)
      d.font='bold 14px Consolas';d.fillStyle='#ffe1ba';d.fillText(getCue(t).id+'    /    '+t.toFixed(2)+'s',x+8,y+h+17)
   }
   fs.writeFileSync(path.join(dir,name+'.jpg'),sheet.toBuffer('image/jpeg',94))
   return
 }
 if(mode!=='film')throw Error('Choose film | frames | bare | board')
 const [filename,st,en,take]=settings,out=path.resolve(root,filename),start=+st,len=+en-start,clean=take==='clean'
 if(fs.existsSync(out)||!(len>0)||path.extname(out)!=='.mp4')throw Error('Choose an unused positive-length output')
 let args=['-hide_banner','-nostdin','-loglevel','error','-n','-f','rawvideo','-pixel_format','rgba','-video_size','1920x1080','-framerate','24','-i','pipe:0',
  ...(clean?['-an']:soundArgs(start,len)),'-t',String(len),'-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','fast','-crf',clean?'14':'16','-threads','4','-tune','animation','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','48','-metadata','title=海边小屋 | '+path.basename(out,'.mp4'),'-metadata','comment=创作阶段审片样镜 · 系统普通话临时读白 · 不代表本人','-movflags','+faststart',out]
 const proc=spawn(FF,args,{stdio:['pipe','ignore','pipe'],windowsHide:true})
 const done=once(proc,'close');let err=''
 proc.stderr.on('data',b=>err+=b.toString())
 proc.stdin.on('error',e=>{err+=String(e)})
 for(let i=0;i<Math.round(len*fps);i++){
   const when=start+i/fps
   const buf=Buffer.from(frame(when,clean).data())
   if(!proc.stdin.write(buf))await once(proc.stdin,'drain')
   if(i%120===0)console.log(i,'/',Math.round(len*fps))
 }
 proc.stdin.end()
 let [rc]=await done
 if(rc!==0)throw Error(err)
 console.log('PASS',path.basename(out),len,'seconds',fs.statSync(out).size,'bytes')
}
main().catch(e=>{console.error(e.stack);process.exitCode=1})
