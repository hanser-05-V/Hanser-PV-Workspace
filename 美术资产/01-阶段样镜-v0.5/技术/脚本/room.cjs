const {createCanvas,pen,rad,sin,cos,clamp,ramp,win,seeded,TAU,getCue,lip}=require('./paint.cjs')
const {facePaint}=require('./face.cjs')
const {gesture}=require('./gesture.cjs')
const {animate}=require('./acting.cjs')
const hairOutline='M0 90 L300 90 L480 90 L501 111 L524 115 L548 117 L596 103 L784 101 L1086 91 L1086 745 L781 734 L766 659 L722 660 L718 718 L674 732 L665 724 L667 668 Q648 683 608 708 Q600 716 589 712 Q546 698 520 682 L518 717 L508 726 L478 735 L0 742Z'
const bodyOutline='M0 1450 L0 750 L459 745 L510 726 L520 720 L520 681 Q573 664 653 656 L666 664 L667 713 L676 729 L730 736 L1086 744 L1086 1450Z'
function makeRoom(p,imgs){
 const {g,at,fade,ell,clip,rect,scope,grad,halo,path:draw,line,label}=p
 const hands=gesture(p),face=facePaint(p),bg=imgs.B01
 const plates=[]
 for(const focus of [0,1.15,3.25]){
   let c=createCanvas(1920,1080),d=c.getContext('2d')
   d.imageSmoothingQuality='high'
   d.drawImage(bg,0,0,1920,1080)
   if(focus){d.filter='blur('+focus+'px)';d.drawImage(bg,-1,-1,1922,1082);d.filter='none'}
   plates.push(c)
 }
 const rng=seeded(121227),sea=Array.from({length:168},()=>[rng(),rng(),rng(),rng()])
 function roomLight(t,bl){
   const y=clamp(bl,0,1.9999),n=Math.floor(y)
   g.drawImage(plates[n],0,0)
   fade(y-n,()=>g.drawImage(plates[n+1],0,0))
   scope(()=>{
    g.globalCompositeOperation='screen'
    for(const [u,v,w,k] of sea){
     const x=663+(u-.5)*(81+v*182),y0=540+93*v
     const ph=TAU*k+t*(.65+2.48*w)
     const w2=3+12*k
     fade((1-bl*.27)*(.12+.12*sin(ph)),()=>line(x+sin(ph)*3,y0+sin(ph+.3),x+sin(ph)*3+w2,y0+sin(ph+.8),'#c2d6fe',1.5+w))
    }
    fade(.047+.008*sin(t*1.78+.55),()=>{halo(763,698,278,'#ffd295');halo(1597,324,222,'#fca15a')})
   })
 }
 function hair(a){
  const fly=a.ahoge
  // Head-attached curl, key positions follow the acceleration of the head.
  at(530,151,-a.roll*.25+fly*10,1,()=>{
   const f=clamp(fly,-1.2,1.2)
   const tip=222+9*f,down=-43+39*f
   const shape='M-1 10 C-34 -150 '+(172+f*34)+' '+(-197+f*22)+' '+tip+' '+down+' C'+(191+15*f)+' '+(-144+49*f)+' '+(11+f*15)+' '+(-136+8*f)+' -1 10Z'
   draw(shape,grad(0,-50,196,-83,'#75463e','#935848','#6e4339'),'#371f24',1.6)
   draw('M-4 -26 Q-7 -99 73 -126 Q13 -100 2 -44Z','#a17a86')
  })
 }
 function actor(a){
  if(a.face<.01)return
  // Perspective from a fixed camera. The hips remain on the floor cushion.
  // Torso and cranium advance to different depths, independently of neck roll.
  const t=a.t,L=a.lean,breath=a.breath
  const f=2320,theta=(1.4+L*10.4+.42*breath)*rad
  const dz=815*sin(theta)
  const sT=.787*f/(f-dz),sH=.781*f/(f-dz-56*L)
  const q=1+a.extra
  const cX=1163+a.sway+a.moveX-12*L+(breath*1.15)
  const cY=622+a.moveY+(1-cos(theta))*670-2.65*breath+1.75*L
  const tx=cX,ty=cY
  const zT=sT*q,zH=sH*q
  const aT=(a.roll*.172-1.16)+.09*breath
  const headX=tx-3.1*L,headY=ty+(a.nod*2.24+.82*a.mouth.a/6+3.3*L)*q
  const roll=a.roll+.23*breath
  const model=imgs.H04
  const origin=(z,fn)=>at(tx,ty,aT,z,()=>{g.translate(-592,-698);fn()})
  origin(zT,()=>{
   clip(bodyOutline,()=>{
    if(a.raise>.001)clip(hands.bodyCut,()=>g.drawImage(model,0,0))
    else g.drawImage(model,0,0)
   })
   if(a.raise>.001)hands.wave(a)
   draw('M520 711 Q523 682 519 638 L660 639 L665 718 Q622 737 597 738 Q560 736 520 716Z',grad(515,674,667,711,'#995952','#9e6058','#ac7166'))
   draw('M519 714 Q577 743 599 743 Q623 735 665 700 L661 647 L520 652Z','#864b49')
  })
  at(headX,headY,roll,zH,()=>{
   g.translate(-592,-698)
   clip(hairOutline,()=>g.drawImage(model,0,0))
   hair(a)
   face.expression(a)
  })
 }
 function hud(t){
   const c='#fff4e5'
   fade(.84*(1-ramp(t,10.1,11.58)),()=>{
    const x=78,y=75
    ell(x,y,10.2,10.2,t%1>.71?'#ff463e83':'#f0423d')
    label('REC',x+27,y+2,26,c,'left',600,'Arial')
    label('00:00:'+('0'+Math.floor(t)).slice(-2),x+111,y+3,26,c,'left',400,'Consolas')
    for(const [i,j,s,h] of [[40,40,1,1],[1880,40,-1,1],[40,1040,1,-1],[1880,1040,-1,-1]]){
      line(i,j,i+s*35,j,c,2);line(i,j,i,j+h*35,c,2)
    }
   })
 }
 function render(t,opts={}){
  const a=animate(t)
  roomLight(t,a.focus)
  actor(a)
  if(t<12&&!opts.clean)hud(t)
  if(t<.28)fade(1-ramp(t,0,.28),()=>rect(0,0,1920,1080,'#090d1a'))
 }
 return {render,actor,roomLight}
}
module.exports={makeRoom}
