const {execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),assert=require('assert/strict')
const {vis,film,root}=require('./cues.cjs')
const {ranges}=require('./blocking.cjs')
const {FF,probe}=require('./媒体工具.cjs')
process.chdir(root)
const run=(...args)=>execFileSync(FF,['-nostdin','-y','-v','error','-xerror',...args],{windowsHide:true})
const check=(file,count)=>{
 const {streams:[v,...other]}=JSON.parse(execFileSync(probe,['-v','error','-count_frames','-show_entries','stream=width,height,codec_type,codec_name,pix_fmt,r_frame_rate,nb_read_frames,nb_frames,duration','-of','json',file],{windowsHide:true}))
 assert.equal(other.length,0)
 assert.deepEqual([v.codec_type,v.codec_name,v.width,v.height,v.pix_fmt,v.r_frame_rate,+v.nb_frames,+v.nb_read_frames],['video','h264',1920,1080,'yuv420p','24/1',count,count])
 assert(Math.abs(+v.duration-count/24)<.002)
 console.log(file,count,'OK')
 return {file,...v}
}
const filmFile='Hanser-出镜审片.mp4',clean='Hanser-出镜净版.mp4'
const report=[check(filmFile,film.frames),check(clean,film.frames)]
for(const file of [filmFile,clean]){
 const frames=JSON.parse(execFileSync(probe,['-v','error','-skip_frame','nokey','-select_streams','v','-show_entries','frame=pts_time','-of','json',file],{windowsHide:true})).frames.map(i=>Math.round(i.pts_time*24))
 assert(vis.every(l=>frames.includes(l.f0)),JSON.stringify(frames))
}
const subs=fs.readFileSync('出镜字幕.srt','utf8').trim().split(/\r?\n\r?\n/).map(q=>q.split(/\r?\n/)[2])
assert.deepEqual(subs,vis.map(x=>x.line))
assert.equal(vis.flatMap(x=>x.beats).length,vis.map(x=>x.line).join('').replace(/\p{P}/gu,'').length)
assert.equal(film.cat.length,16)
const titles=['开场问候','关心近况','别太焦虑','故事总会走向结局','不要害怕','新年约定']
const scenes=[...new Set(vis.map(l=>l.ch))]
fs.mkdirSync('分段净版',{recursive:true})
for(const [i,id] of scenes.entries()){
 const [a,b]=ranges[id]
 const file='分段净版/'+id+'-'+titles[i]+'.mp4'
 run('-ss',(a/24).toFixed(7),'-i',clean,'-an','-c:v','copy','-frames:v',String(b-a),'-movflags','+faststart',file)
 report.push(check(file,b-a))
}
run('-i',filmFile,'-vf','freezedetect=n=-55dB:d=0.6,metadata=mode=print:file=校验/停帧.log','-f','null','-')
const set=[10,83,104,120,134,166,176,190,200,208,216,224,234,271,320,448,502,558,563,602,644,739,803,923,978,1059,1120,1223,1285,1330,1421,1492,1524,1535,1549,1590,1645,1656,1667,1675]
for(let i=0;i<2;i++){
 let select=set.slice(i*20,i*20+20).map(n=>'eq(n\\,'+n+')').join('+')
 run('-i',filmFile,'-vf','select='+select+',scale=432:243:flags=lanczos,tile=4x5','-frames:v','1','-q:v','2','校验/成片抽帧-'+(i+1)+'.jpg')
}
const results={lines:vis.length,offscreen:film.lines.length-vis.length,syllables:vis.flatMap(x=>x.beats).length,scenes,ranges,contactFrames:set,media:report}
fs.writeFileSync('校验/视频核验.json',JSON.stringify(results,null,2))
