const {createCanvas,loadImage,pen}=require('./paint.cjs')
const {film,root}=require('./cues.cjs')
const path=require('path'),fs=require('fs'),crypto=require('crypto'),assert=require('assert')
async function load(){
 const imgs={},seen=new Set,report=[]
 for(const dir of ['表情','动作','制作']){
 for(const item of fs.readdirSync(path.join(root,dir)).filter(x=>/^[EAB]\d\d\.png$/.test(x))){
   let key=item.slice(0,3),b=fs.readFileSync(path.join(root,dir,item)),img=imgs[key]=await loadImage(path.join(root,dir,item))
   const digest=crypto.createHash('sha256').update(b).digest('hex')
   const w=img.width,h=img.height
   if(key!=='B01'){
    assert.equal(b[25],6,key)
    if(key.startsWith('E')){assert(w===1086&&h===1448);assert(!seen.has(digest))}
    if(require.main===module){
     const g=createCanvas(w,h).getContext('2d');g.drawImage(img,0,0)
     const d=g.getImageData(0,0,w,h).data
     let clear=0,solid=0
     for(let i=3;i<d.length;i+=4){clear+=d[i]===0;solid+=d[i]>=240}
     assert(clear>120000 && solid>200000)
     report.push({key,w,h,clear,solid,digest})
    }
   }
   seen.add(digest)
 }
 }
 if(require.main===module)fs.writeFileSync(path.join(root,'校验','透明原画核验.json'),JSON.stringify(report,null,2))
 return imgs
}
if(require.main===module)load().then(imgs=>{
 const sheet=createCanvas(1920,1640),p=pen(sheet.getContext('2d')),{g,rect,label}=p
 rect(0,0,1920,1640,'#101420')
 label('海边小屋    /    表情原画',36,46,30,'#f1ebdb','left',700)
 label('H A N S E R      •      2 0 2 7      /      0 6',1885,47,18,'#e6bb8e','right',600,'Arial')
 film.cat.forEach(([key,name],i)=>{
   const x=34+466*(i%4),y=92+383*(i>>2)
   rect(x,y,452,368,'#252538')
   g.drawImage(imgs[key],328,329,496,359,x,y,452,327)
   rect(x,y+318,452,50,'#1c2030')
   label(key,x+17,y+344,20,'#edc490','left',600,'Consolas')
   label(name,x+85,y+344,20,'#ece8df','left',600)
   label(key==='E05'?'R3  ·  已通过':key==='E00'||key==='E07'?'沿用':'新绘',x+431,y+344,16,key==='E05'?'#8adccc':'#a5b1c8','right',500)
 })
 fs.writeFileSync(path.join(root,'表情总览.jpg'),sheet.toBuffer('image/jpeg',95))
})
module.exports={load}
