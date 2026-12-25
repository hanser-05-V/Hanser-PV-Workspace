/* 逐字发音的临时曝光，以每句起点为 0 帧，24fps。每组为入点 / 出点 / 字音 / 轻重。 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.join(__dirname,'..')
const snapshot=require('./首轮审查快照.json')
const read=id=>snapshot[id]
const {cat,base}=read('records'),{items}=read('seed')
const lines=base.map(x=>({...x,...items.find(y=>x.id===y.id)})).filter(x=>!x.deleted)
const text=snapshot.text.trim().split(/\r?\n/).filter(x=>x.trim())
assert.deepEqual(lines.map(x=>x.line),text)
const fps=24
// [总帧数, 句中表情切入, 句尾表情切入, 眨眼的最低点, 音节分组...]
const edit={
 '01b':[70,0,0,[20],[10,19,'en'],[27,61,'kai shi lu zhi le ma']],
 '01c':[54,0,15,[14],[2,16,'o o'],[20,39,'kai shi le']],
 '01f':[30,0,0,[],[6,27,'qiang qiang']],
 '01g.1':[32,0,0,[],[5,27,'mao guai men']],
 '01g.2':[52,0,0,[],[3,39,'xin nian kuai le ya']],
 '01k':[119,51,98,[6,97],[3,39,'shi jian guo de hao kuai ya'],[44,80,'yi zhuan yan jiu yi jing shi'],[80,113,'er ling er qi nian le ne']],
 '01l':[96,0,0,[59],[4,53,'hui tou kan kan gang gang guo qu de'],[54,84,'er ling er liu nian']],
 '06a':[42,0,27,[26],[6,28,'hai you a']],
 '06b':[85,0,0,[68],[3,22,'zhe yi nian'],[29,66,'you mei you tai lei ya']],
 '06c':[86,0,47,[46],[3,43,'you mei you hao hao chi fan'],[49,76,'hao hao shui jiao']],
 '06d':[82,0,58,[4],[5,66,'you mei you hao hao zhao gu zi ji ne']],
 '06e':[128,0,89,[9,88],[6,30,'zhe yi nian li'],[36,61,'ying gai ye you guo'],[62,115,'hen duo bu rong yi de shi hou ba']],
 '11a':[64,0,40,[39],[7,48,'na wo xiang gen ni shuo ya']],
 '11b':[58,0,28,[30],[5,42,'bie tai jiao lv la']],
 '14':[67,0,37,[51],[6,55,'gu shi zong hui zou xiang jie ju']],
 '18a':[76,0,38,[37],[6,31,'bu yao hai pa'],[39,66,'bu yao hou hui']],
 '18b':[87,0,0,[5,66],[4,28,'zhi yu na ge'],[29,74,'ni xiang yao cheng wei de ren']],
 '22a':[79,29,57,[28],[6,36,'guo qu zhe yi nian'],[43,66,'xin ku la']],
 '22b':[52,0,34,[5],[4,37,'ni zhen de hen bang']],
 '22c':[84,0,0,[28],[4,26,'er ling er qi'],[31,47,'rang wo men'],[47,74,'yi qi jia you']],
 '22d':[80,0,47,[],[3,35,'xin nian kuai le ya'],[40,62,'mao guai men']],
 '22g':[153,54,109,[53,107],[20,44,'er ling er qi'],[50,77,'rang wo men yi qi'],[77,102,'kan kan ding pei ban'],[102,129,'de zi ji ba']]
}
let offset=0,vis=[]
for(const l of lines){
 if(!l.visible){l.start=l.end=null;continue}
 const [len,mid,tail,blinks,...groups]=edit[l.id]
 l.f0=offset;l.start=offset/fps;offset+=len;l.end=offset/fps;l.len=len;l.blinks=blinks
 l.ch=l.id.slice(0,2)
 l.poses=[[0,l.flow[0]]]
 if(l.flow[1])l.poses.push([mid,l.flow[1]])
 if(l.flow[2]&&l.flow[2]!==l.poses.at(-1)[1])l.poses.push([tail,l.flow[2]])
 let letters=Array.from(l.line.replace(/\p{P}/gu,'')),beats=[]
 for(const [a,b,str] of groups){
  let syll=str.split(' '),w=syll.map((s,i)=>(i===syll.length-1?1.34:/^(le|de|yi|men|ge|ne|ji)$/.test(s)?.78:/^(tai|hao|xin|kan|guai|bang|ding|jia|qiang|lei|kuai)$/.test(s)?1.13:1))
  let u=a,k=(b-a)/w.reduce((x,y)=>x+y)
  syll.forEach((phon,i)=>{beats.push({char:letters.shift(),phon,a:u,b:u+k*w[i],last:i===syll.length-1});u+=k*w[i]})
 }
 assert.ok(!letters.length&&beats.at(-1).char,l.id)
 l.beats=beats
 l.subIn=Math.max(1,groups[0][0]-3);l.subOut=Math.min(len-1,groups.at(-1)[1]+(l.id==='22g'?15:7))
 vis.push(l)
}
assert.equal(vis.length,22);assert.equal(lines.length,47)
function stamp(x){return new Date(Math.round(x*1000)).toISOString().slice(11,23).replace('.',',')}
const film={fps,frames:offset,lines,cat:cat.filter(c=>/^E\d\d$/.test(c[0])).map(c=>[...c.slice(0,4),c[0]])}
if(require.main===module){
 fs.writeFileSync(path.join(root,'审片数据.js'),'window.FILM='+JSON.stringify(film,null,1)+';\n')
 fs.writeFileSync(path.join(root,'出镜字幕.srt'),'\uFEFF'+vis.map((l,i)=>[i+1,stamp((l.f0+l.subIn)/fps)+' --> '+stamp((l.f0+l.subOut)/fps),l.line,''].join('\r\n')).join('\r\n'))
 console.table(vis.map(({id,f0,start,len,poses,line})=>[id,f0,start.toFixed(2),len,poses.map(x=>x.join(':')).join(' '),line]))
 console.log(offset,offset/fps)
}
module.exports={root,vis,film}
