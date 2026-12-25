const {createCanvas,loadImage,pen}=require('../制作/paint.cjs')
const {makeArm}=require('../制作/arm.cjs')
const path=require('path'),fs=require('fs')
const dir=path.resolve(__dirname,'../动作')
const {pose}=require('../制作/blocking.cjs')
const {vis}=require('../制作/cues.cjs')
const assert=require('node:assert/strict')
;(async()=>{
 const imgs={}
 for(const name of ['A01','A02','A03','A08','A09','A10','E00','E05'])imgs[name]=await loadImage(path.resolve(name.startsWith('E')?path.resolve(__dirname,'../表情'):dir,name+'.png'))
 const c=createCanvas(1420,1448),p=pen(c.getContext('2d')),draw=await makeArm(p,imgs)
 function sheet(mode,seq,cols,left,top,width,height,s,name){
 let W=width*s,H=height*s,board=createCanvas(Math.round(W*cols),Math.round(H*Math.ceil(seq.length/cols))),b=pen(board.getContext('2d'))
 seq.forEach((f,j)=>{
 p.rect(0,0,1420,1448,'#374b6b')
 draw(mode,f)
 p.clip('M0 0H1086V718L681 723L664 665L520 683L503 729L372 744L0 744Z',()=>p.g.drawImage(imgs.E05,0,0))
 b.g.drawImage(c,left,top,width,height,W*(j%cols),H*Math.floor(j/cols),W,H)
 b.label(String(f),W*(j%cols)+W-18,H*Math.floor(j/cols)+15,17,'#fff','center',500)
 })
 fs.writeFileSync(path.resolve(__dirname,'手臂'+name+'.png'),board.toBuffer('image/png'))
 }
 if(process.argv.length>2) {
 const [mode,seq,cols,left,top,width,height,s,name]=process.argv.slice(2)
 sheet(mode,seq.split(',').map(Number),+cols,+left,+top,+width,+height,+s,name)
 }else{
 // 使用制作表帧号逐帧检查手臂层。样张的脸固定为 E05，专看肘、袖及手型。
 const score=[]
 for(const {id,len,f0} of vis.filter(v=>/^(01g|22[cd])/.test(v.id))){
  let minGap=1000,right=0,top=2000,count=0
  for(let j=0;j<len;j++){
   const a=pose(f0+j)
   p.g.clearRect(0,0,1420,1448);draw(a.mode,a.armF)
   const data=p.g.getImageData(750,300,670,980).data
   for(let yy=0;yy<980;yy+=2)for(let xx=0;xx<670;xx+=2){
    if(data[(yy*670+xx)*4+3]<128)continue
    const x=xx+750,y=yy+300
    right=Math.max(right,x);top=Math.min(top,y)
    if(y<686)minGap=Math.min(minGap,x-906)
   }
   count++
  }
  assert(minGap>0 && right<1416)
  score.push({id,count,right,top,clearance:minGap===1000?'—':minGap})
 }
 console.table(score)
 sheet('hello',[0,5,8,10,12,14,16,18,20,24,30,36,46,54,62,66,67,70,72,79],5,595,300,800,990,.39,'全')
 sheet('fist',[38,39,42,45,47,51,57,61,66,75,78,83],4,610,650,460,650,.75,'拳全')
 sheet('bye',[2,8,12,16,20,23,28,32,38,42,46,49,52,55,57,59,62,63,65,67,69,70,71,72],6,675,350,670,930,.34,'别')
 }
})()
