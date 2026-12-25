'use strict'
// 左臂。分开绘制肩、袖口内层、上臂、前臂和手腕，手掌与星链同时换原画。
// 坐标均在 H04 的画布中，金星中心作手腕锚点。单位为 24fps 的局部帧号。
const {createCanvas,pen,rad,clamp,mix,ramp}=require('./paint.cjs')
const [dark,edge,fold]=['#402236','#522830','#a66558']
const torso='M0 753 L338 753 L440 743 L465 737 L480 730 L506 730 L516 731 Q522 727 520 684 L665 664 Q663 704 671 730 L695 730 L704 735 L784 746 L890 748 L843 793 Q820 848 781 887 C795 948 797 989 792 1026 Q804 1089 775 1158 L750 1208 Q751 1236 758 1258 Q759 1271 726 1303 L737 1314 L812 1448 L0 1448Z'
const full='M0 753 L338 753 L440 743 L465 737 L480 730 L506 730 L516 731 Q522 727 520 684 L665 664 Q663 704 671 730 L695 730 L704 735 L784 746 L1090 746 L1090 1448 L0 1448Z'
// 描画线位与对应手掌切入前臂的横截面。切口在腕链下方，保留完整金星和投影。
const cels={
 A01:[855,965,24,-38,27,1.12, [34,36,41],'M777 678H1030V1002H780Z'],
 A02:[838,668,0,-36,36,1.12, [25,29,32],'M715 351H945V733H715Z'],
 A03:[966,675,24,-40,32,1.12,[33,36,42],'M867 356H1125V738H867Z'],
 A08:[887,954,39,-34,26,1.12,[35,38,45],'M825 721H1086V979L964 1020L790 962Z'],
 A10:[765,910,-9,-35,31,1, [1,3,5],
 'M734.1 940 L731.9 920 Q721 918 728.8 907.3 Q728 895 721.8 877 Q716.2 858 729.4 826 L715.5 812 Q712.8 785.8 722.4 781 Q723.8 768 728.4 761 Q716.2 755 723.3 745 Q733 740 738 734 Q745.5 724 753.5 727 Q760.8 715.2 772.1 720.7 Q794 729 824 750 C837 760 826 776 819 792 L789 868 Q788 882 793.1 895 Q802 897 795.6 907 L802 947 L736 952Z']
}
// 手掌只在换姿势时换片，前臂的旋转和投影长度独立计算。
function prepare(name,img){
 let [x,y,ang,l,r,scale,rgb,path]=cels[name]
 const w=440,h=396, cx=220,cy=360
 let canvas=createCanvas(w,h),q=pen(canvas.getContext('2d')),g=q.g
 q.scope(()=>{
   g.translate(cx,cy)
   g.beginPath();g.rect(-cx,-cy,w,cy+26);g.clip()
   g.rotate(-ang*rad);g.translate(-x,-y)
   q.clip(path,()=>g.drawImage(img,0,0))
 })
 const px=g.getImageData(0,0,w,h),d=px.data
 for(let j=0;j<d.length;j+=4){
   if(d[j+3]<31||(name==='A10'&&d[j+2]-d[j]>19)){d[j+3]=0;continue}
   const lit=clamp((d[j]-50)/145)
   const gold=clamp((d[j+1]-d[j+2]-34)/35)
   const k=lit*(1-gold*.48)
   for(let c=0;c<3;c++)d[j+c]-=rgb[c]*k
 }
 g.putImageData(px,0,0)
 return {canvas,cx,cy,l,r,scale}
}
// 原画参考轮廓。S 为肩外缘，B/C/D/E 围成松袖，L/R 为袖下上臂两端，J 为肘最低点，I 为肘弯。
const base= [904,992, 920,982, 946,1100, 757,1153, 781,1007, 779,1137,902,1105, 852,1450,871,1320]
const rise= [895,982, 907,982, 952,1065, 801,1159, 785,1028, 806,1142,910,1071, 928,1348,944,1178]
const high= [901,888, 914,884, 980,959, 838,1089, 782,973, 854,1042,951,960, 1042,1168,987,993]
const sweep=[904,890, 916,887, 981,955, 837,1085, 782,971, 853,1042,952,960, 1000,1157,987,994]
const down= [876,997, 886,995, 918,1085, 755,1157, 782,1027, 771,1146,878,1094, 867,1358,900,1199]
const fist= [892,968, 905,967, 921,1080, 751,1128, 779,991, 757,1075,882,1065, 807,1284,872,1175]
const interp=(a,b,t)=>a.map((x,j)=>mix(x,b[j],t))
// 三次样条，有方向约束，在腕或肘到达极值时自动减速。
function spline(f,keys){
 if(f<=keys[0][0])return keys[0].slice(1)
 if(f>=keys.at(-1)[0])return keys.at(-1).slice(1)
 const k=keys.findIndex(a=>a[0]>=f), a=keys[k-1],b=keys[k],prev=keys[k-2],next=keys[k+1]
 const span=b[0]-a[0],t=(f-a[0])/span
 return a.slice(1).map((u,n)=>{
  let j=n+1,v=b[j],sl=(v-u)/span
  function tangent(left,right){return left*right<=0?0:2*left*right/(left+right)}
  let d1=prev?tangent((u-prev[j])/(a[0]-prev[0]),sl):0
  let d2=next?tangent(sl,(next[j]-v)/(next[0]-b[0])):0
  return mix(u,v,t*t*(3-2*t))+span*t*(1-t)*((1-t)*d1-t*d2)
 })
}
const up=[
 [4,864,1730,80],[7,982,1440,66],[10,1050,1195,41],[12,1068,1092,24],
 [15,1093,943,16],[17,1089,836,9],[20,1072,759,0],[23,1064,744,-1.5],
 [26,1077,753,0],[31,1150,743,13],[36,1193,768,24],
 [38,1189,771,24.5],[41,1141,760,15],[46,1067,749,-1],[47,1066,752,-1.5],
 [51,1112,749,7],[54,1150,759,15],[55,1153,766,16],
 [58,1117,764,10],[62,1074,782,1],[64,1078,828,4],[67,1115,945,22],
 [70,1105,1080,39],[73,1056,1246,54],[76,950,1450,77],[79,849,1692,88]]
// 结尾只做一次更慢的挥别，保留回摆后的停顿。
const farewell=up.filter(([t])=>t<=47||t>=62)
const punch=[
 [38,840,1590,5],[42,854,1326,8],[46,838,1080,5],[51,805,947,-7],
 [53,804,949,-9],[57,811,977,-11],[61,815,906,-6],[63,814,914,-7],
 [67,810,937,-9],[73,811,950,-10],[76,817,1010,-8],[80,838,1322,-3],[83,829,1605,1]]
function pose(mode,f){
 if(mode==='fist'){
  if(f<=38||f>=83)return
  const [x,y,a]=spline(f,punch)
  const h=ramp(f,38,51)*(1-ramp(f,74,83)),shape=interp(base,fist,h)
  shape[15]+=(y-948)*.26*h
  return {x,y,a,shape,name:'A10'}
 }
 if(mode!=='hello'&&mode!=='bye')return
 const bye=mode==='bye'
 if(bye)f=spline(f,[[0,0],[12,12],[23,20],[38,36],[51,46],[56,62],[63,70],[70,79]])[0]
 if(f<=4||f>=79)return
 let [x,y,a]=spline(f,bye?farewell:up)
 let s=ramp(f,5,12),h=ramp(f,12,20),t=ramp(f,62,70),z=ramp(f,70,79)
 // 第二下的幅度和停留时间都更小。告别的手略低，掌心收得更柔和。
 const lofty=h*(1-t)
 if(bye){
  y+=lofty*33
  x=mix(x,1072+(x-1072)*.74,lofty)
  a*=1-lofty*.29
 }
 const out=clamp((x-1070)/123), shape=interp(interp(interp(interp(base,rise,s),interp(high,sweep,out),h),down,t),base,z)
 if(bye){shape[15]+=16*lofty;shape[17]+=16*lofty}
 const name=f<15.5?'A01':f>=67?'A08':f<18?'A03':a>10?'A03':'A02'
 return {x,y,a,name,shape}
}
function upper(p,k){
 const [sx,sy,,,cx,cy,dx,dy,,ey]=k
 const {path,clip,grad}=p
 const u=clamp((987-sy)/105)
 const shoulder='M776 880 L833 794 C'+(908-u*28)+' 816 '+(912-u*24)+' '+(sy-85+u*62)+' '+sx+' '+sy+' L'+(sx-1)+' '+(sy+46)+' L763 '+(ey+32)+'Z'
 path(shoulder,grad(782,899,915,863,'#d3987b','#dd9e80','#dd9f81'),edge,1.4)
 clip(shoulder,()=>{
  path(`M837 795 C${908-u*28} 815 ${912-u*24} ${sy-85+u*62} ${sx} ${sy} L${sx-5} ${sy+13} C${904-u*25} ${sy-85+u*61} ${902-u*27} 825 834 803Z`,'#f3b48d')
  path('M775 871 L844 790 L793 910 L782 924Z',fold)
  path(`M785 ${ey-3} Q804 ${ey-52+u*20} 818 ${918-u*6} Q800 ${ey-13} ${815+u*5} ${ey+13} L776 ${ey+17}Z`,fold)
  path(`M785 ${ey+3} Q803 ${ey-40} 817 ${923-u*7} Q800 ${ey-32} 791 ${ey+14}Z`,'#693334')
 })
 path(shoulder,null,edge,1.4)
 path(`M${dx} ${dy} L${dx+15} ${dy-68} L${cx-36} ${cy-32} L${cx} ${cy} Q${cx-18} ${cy+52} ${dx} ${dy}Z`,grad(dx,dy,cx,cy,'#5f4864','#826580','#9c7888'),dark,1.2)
}
function cuff(p,k){
 const [, ,bx,by,cx,cy,dx,dy,ex,ey,lx,ly,rx,ry]=k
 const {path,clip,grad}=p
 const X=(x,y)=>mix(mix(ex,bx,x),mix(dx,cx,x),y)
 const Y=(x,y)=>mix(mix(ey,by,x),mix(dy,cy,x),y)
 const P=(x,y)=>X(x,y)+' '+Y(x,y)
 // 前片的底边与上臂相交处是 L 与 R，内侧袖筒留在上臂后面。
 const hem=`M${ex} ${ey} C${P(.39,.09)} ${P(.85,-.05)} ${bx} ${by} Q${P(1.06,.02)} ${P(.979,.28)} Q${P(1.055,.88)} ${cx} ${cy} C${P(.90,.88)} ${rx+17} ${ry-6} ${rx} ${ry} C${rx-31} ${ry+5} ${lx+35} ${ly-18} ${lx} ${ly} C${lx-9} ${ly+4} ${dx+3} ${dy-11} ${dx+2} ${dy-2} Q${dx} ${dy+2} ${dx-2} ${dy-7} Q${P(.05,.70)} ${P(.005,.26)}Z`
 path(hem,grad(ex,ey,cx,cy,'#bf9ba0','#cca69f','#cba398'),dark,1.35)
 clip(hem,()=>{
  path(`M${P(-.05,0)} Q${P(.07,.21)} ${P(.32,.18)} Q${P(.03,.42)} ${P(.08,.89)} L${P(.19,.99)} L${P(-.16,1.1)}Z`,'#8e7086')
  path(`M${P(.18,.69)} Q${P(.46,.55)} ${P(.79,.19)} Q${P(.54,.86)} ${P(.18,.69)}Z`,'#9b7989')
  path(`M${P(.80,.49)} L${P(1.02,.09)} L${P(1,.33)}Z`,'#9e7a87')
  path(`M${P(.62,.045)} Q${P(.87,.003)} ${P(.99,.075)} L${P(.96,.29)} Q${P(1,.53)} ${P(.966,.95)} L${P(1.1,1.02)} L${P(1.1,-.25)}Z`,'#f2b995')
 })
 path(hem,null,dark,1.28)
}
function wrist(p,pose,cel){
 const {x,y,a}=pose, {scale,l,r,canvas,cx,cy}=cel
 const sin=Math.sin(a*rad),cos=Math.cos(a*rad)
 const point=(u,v)=>[x+scale*(u*cos-v*sin),y+scale*(u*sin+v*cos)]
 const draw=()=>p.at(x,y,a,scale,()=>p.g.drawImage(canvas,-cx,-cy))
 return {left:point(l,24),right:point(r,24),draw,cos,sin}
}
function wave(p,pose,cel){
 const {shape:k}=pose
 const [,,,,,,,,,,lx,ly,rx,ry,jx,jy,ix,iy]=k
 const {left:[ax,ay],right:[bx,by],draw,cos,sin}=wrist(p,pose,cel)
 const {path,grad,clip}=p
 const wh=Math.max(24,Math.hypot(jx-bx,jy-by)*.34)
 const arc=Math.max(8,Math.hypot(ix-ax,iy-ay)*.42)
 const outer=`M${lx-3} ${ly-5} C${lx+(jx-lx)*.32} ${ly+(jy-ly)*.52} ${jx-58} ${jy} ${jx} ${jy} C${jx+61} ${jy} ${bx-sin*wh+13} ${by+cos*wh} ${bx} ${by}`
 const inner=`M${ax} ${ay} C${ax-sin*arc-4} ${ay+cos*arc} ${ix+(ax-ix)*.22} ${iy-(iy-ay)*.30} ${ix} ${iy} L${rx-3} ${ry-8}`
 const skin=outer+' L'+inner.slice(1)+'Z'
 path(skin,grad(ax,ay,jx,jy,'#d99c81','#d69a7c','#ce9278'))
 clip(skin,()=>{
   path(`M${lx-20} ${ly-23} L${rx+25} ${ry-19} L${rx+24} ${ry+29} Q${rx-15} ${ry+5} ${lx+44} ${ly+5} C${lx+7} ${ly+33} ${lx+(jx-lx)*.48} ${ly+(jy-ly)*.64} ${jx} ${jy+4} L${jx-110} ${jy+15} L${lx-38} ${ly+26}Z`,'#a76659')
   // 腕侧柔和暗部与原画金链的投影衔接。
   path(`M${bx-6*cos} ${by-6*sin} Q${bx-sin*26} ${by+cos*26} ${bx-sin*56+2} ${by+cos*56} L${bx+8} ${by-6}Z`,grad(bx,by,bx-sin*54,by+cos*54,'#aa6c59','#b4746100'))
   const u=clamp((jy-iy)/172)
   path(`M${ix+3} ${iy-5} Q${ix-21} ${iy+48} ${ix-10-sin*44} ${iy+104*u} Q${ix-33-sin*26} ${iy+74*u} ${ix} ${iy}Z`,'#a76555')
   path(`M${ix+1} ${iy-3} Q${ix-18-sin*13} ${iy+35*u} ${ix-13-sin*40} ${iy+80*u} Q${ix-24-sin*20} ${iy+55*u} ${ix-1} ${iy}Z`,edge)
   path(`M${jx-76} ${jy-39} C${jx-32} ${jy-10} ${jx+17} ${jy+22} ${jx+87} ${jy-101} L${jx+88} ${jy+18} L${jx-59} ${jy+12}Z`,'#b1705e')
 })
 path(outer,null,edge,1.7);path(inner,null,edge,1.55)
 cuff(p,k)
 draw()
}
function fistArm(p,pose,cel,body){
 const {shape:k}=pose
 const [,,,,,,,,,,lx,ly,rx,ry,jx,jy]=k
 const {left:[ax,ay],right:[bx,by],draw,sin,cos}=wrist(p,pose,cel)
 const {path,clip,grad}=p
 const back=`M${lx-9} ${ly-11} L${rx-5} ${ry-13} Q${rx-6} ${ry+22} ${rx-4} ${jy-114} Q${rx-16} ${jy-59} ${jx} ${jy-27} Q${lx-11} ${jy-60} ${lx-9} ${ly-11}Z`
 path(back,grad(lx,ly,rx,ry+38,'#ae6758','#d8977c','#d7997c'),edge,1.6)
 clip(back,()=>path(`M${lx-13} ${ly-14} L${rx+12} ${ry-22} L${rx+6} ${ry+40} Q${rx-48} ${ry+5} ${lx} ${ly+64}Z`,fold))
 cuff(p,k)
 body()
 const h=Math.max(14,jy-ay)
 const arm=`M${ax} ${ay} C${ax-h*.34*sin} ${ay+h*.34*cos} ${jx-67} ${jy-156} ${jx-64} ${jy-98} C${jx-64} ${jy-54} ${jx-31} ${jy-33} ${jx-21} ${jy-11} Q${jx-12} ${jy+5} ${jx+10} ${jy-3} C${jx+37} ${jy-11} ${jx+35} ${jy-36} ${jx+52} ${jy-56} C${jx+99} ${jy-125} ${bx-h*.40*sin} ${by+h*.40*cos} ${bx} ${by}`
 path(arm,grad(ax,ay,jx+19,jy-42,'#d99e84','#d7997f','#ce9179'))
 clip(arm,()=>path(`M${jx-63} ${jy-170} Q${jx-61} ${jy-85} ${jx-27} ${jy-39} Q${jx-4} ${jy+17} ${jx+39} ${jy-37} L${jx+11} ${jy+24} L${jx-91} ${jy}Z`,'#ae6e60'))
 path(arm,null,edge,1.55);draw()
}
async function makeArm(p,imgs){
 const hands=Object.fromEntries(Object.keys(cels).map(name=>[name,prepare(name,imgs[name])]))
 const idle=()=>p.clip(full,()=>p.g.drawImage(imgs.E00,0,0))
 return function drawBody(mode,f){
  const key=pose(mode,f)
  if(!key)return idle()
  upper(p,key.shape)
  if(mode==='fist'){
    fistArm(p,key,hands[key.name],()=>p.clip(torso,()=>p.g.drawImage(imgs.E00,0,0)))
  }else{
    wave(p,key,hands[key.name])
    p.clip(torso,()=>p.g.drawImage(imgs.E00,0,0))
  }
 }
}
module.exports={makeArm}
