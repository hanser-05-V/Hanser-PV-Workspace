const {createCanvas,pen,track,clamp,ramp,win,mix,sin,cos,rad,seeded}=require('./paint.cjs')
const {load}=require('./assets.cjs')
const {makeHead,mouth}=require('./face.cjs')
const {makeArm}=require('./arm.cjs')
const {pose,ranges}=require('./blocking.cjs')
const {vis,film}=require('./cues.cjs')
async function init(){
 const imgs=await load()
 const c=createCanvas(1920,1080),g=c.getContext('2d'),p=pen(g)
 const {scope,path,at,clip,grad,rect,ell,fade,halo,label,line}=p
 const drawBody=await makeArm(p,imgs),drawHead=makeHead(p,imgs)
 const backdrops=[.85,2.3,3.5].map(blur=>{
  const b=createCanvas(1920,1080),d=b.getContext('2d')
  d.imageSmoothingQuality='high';d.filter='blur('+blur+'px)'
  d.drawImage(imgs.B01,-7,-5,1934,1090)
  return b
 })
 const random=seeded(271231),waves=Array.from({length:124},()=>[random(),random(),random(),random()])
 function background(a){
  const {l,t,z,F}=a
  const [b,e]=ranges[l.ch],u=(F-b)/(e-b)
  const [k,px,py,focus]={
   '01':[1.012,950,510,F<114?2:0],
   '06':[1.115+u*.023,1090,570,2],
   '11':[1.06+.04*u,740,660,1],
   '14':[1.035-.018*u,1550,410,0],
   '18':[1.102+.012*u,1210,460,2],
   '22':[1.037-.025*u,1250,530,F<1535?1:2]
  }[l.ch]
  at(px,py,0,k,()=>{
   g.translate(-px,-py)
   const rack=(from,to,w)=>{g.drawImage(backdrops[from],0,0);fade(w,()=>g.drawImage(backdrops[to],0,0))}
   if(l.ch==='01'&&F>103&&F<125)rack(2,0,ramp(F,103,125))
   else if(l.ch==='22'&&F>1524&&F<1549)rack(1,2,ramp(F,1524,1549))
   else g.drawImage(backdrops[focus],0,0)
   scope(()=>{
    g.globalCompositeOperation='screen'
    for(const [r,v,d,phase] of waves){
      let theta=6.2832*phase+t*(1.25+1.7*d)
      const x=646+(r-.5)*(55+v*148)+cos(theta)*4,y=544+v*92+sin(theta)*1.7
      g.globalAlpha=(.115+.1*sin(theta))*(1-.21*focus)
      line(x,y,x+2+14*d,y+.3*sin(theta),'#ccdafa',1+v*1.4)
    }
    g.globalAlpha=.08+.004*sin(t*1.5)
    halo(757,700,235,'#ffbd70');halo(1717,342,191,'#ff9c43')
    g.globalAlpha=.06;halo(647,227,136,'#fff3c7')
   })
  })
 }
 function actor(a){
   const {x,y,z,roll,tilt,nod,turn,headX}=a
   if(turn){
    at(x,y,tilt+(roll-tilt)*.48,z,()=>g.drawImage(imgs[turn],-592,-698))
    return
   }
   const m=mouth(a),dz=1+(z-.83)*.065
   at(x,y,tilt,z,()=>{
    g.translate(-592,-698)
    drawBody(a.mode,a.armF)
    path('M520 711 Q523 682 519 638 L660 639 L665 718 Q622 737 597 738 Q560 736 520 716Z',grad(515,674,667,711,'#995952','#9e6058','#ac7166'))
    path('M520 692 Q579 728 600 731 Q628 719 664 687 L661 647 L520 652Z','#874b49')
   })
   const angle=roll+sin(a.F*.26)*.1
   at(x+headX*z,y+(nod+m.h*.043)*z,angle,z*dz,()=>{
    g.translate(-592,-698)
    drawHead(a,m)
   })
 }
 function overlays(a,clean){
   const {F,t,l,f}=a
   if(F<229&&!clean){
    fade(.9*(1-ramp(F,185,228)),()=>{
      const x=78,y=78,h='#fff5ec'
      ell(x,y,11,11,F%24<17?'#ff554b':'#ed534776')
      label('REC',x+26,y,27,h,'left',700,'Arial')
      label('00:00:0'+Math.floor(t),x+101,y+1,24,h,'left',400,'Consolas')
      for(const [x,y,j,k] of [[40,40,1,1],[1880,40,-1,1],[40,1040,1,-1],[1880,1040,-1,-1]]){
       line(x,y,x+j*34,y,h,2);line(x,y,x,y+k*34,h,2)
      }
    })
   }
   if(!clean)fade(win(f,l.subIn-1,l.subIn+1,l.subOut-2,l.subOut),()=>{
     rect(0,837,1920,243,grad(0,837,0,1080,'#12132100','#12132130','#12132165'))
     g.shadowColor='#150f24a8';g.shadowBlur=5;g.shadowOffsetY=3
     label(l.line,960,968,48,'#fff9f1','center',600,'Microsoft YaHei','#291f32de')
   })
   fade(1-a.light,()=>rect(0,0,1920,1080,'#0c101f'))
 }
 return function frame(F,clean=false){
   const a=pose(F)
   background(a)
   actor(a)
   overlays(a,clean)
   return c
 }
}
module.exports={init}
