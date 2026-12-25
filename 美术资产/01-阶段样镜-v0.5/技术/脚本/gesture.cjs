// Screen-right is her left. Work in the H04 cel's 1086 x 1448 registration.
// Sleeve, bent upper arm, forearm and fingers have different pivots.
// A hand remains five independently articulated silhouettes even on the end holds.
const {rad,sin,cos,mix,ramp,clamp,atan2,win,track}=require('./paint.cjs')
function gesture(p){
 const {g,at,scope,fade,path:draw,clip,grad,ell,line,halo}=p
 const dark='#4a252c',crease='#985745',glow='#f5bd94',rim='#fac59e',shadow='#ae6961'
 const outline=1.93
 const bodyCut='M-20 -20 H1200 V782 L840 788 Q828 831 779 889 Q790 958 794 1002 Q799 1060 781 1135 Q760 1192 750 1222 L758 1270 L781 1449 L0 1460 Z'
 function star(x,y,r,z){
   at(x,y,r,z,()=>{
    draw('M0 -22 L6 -7 L26 -1 L8 6 L1 23 L-6 6 L-25 0 L-7 -7 Z',grad(-13,-13,12,13,'#ffedac','#eda348','#ad5f30'), '#683524',1.7)
    draw('M0 -19 L3 -3 L20 -1 L0 0 L-18 0 L-5 -4Z','#fff0b7')
    draw('M-7 0 L0 -8 L8 -1 L1 8 Z','#e99747','#93502b',1.15)
    ell(-1,-3,3.9,2,'#fff4c8',-29)
   })
 }
 function bracelet(r){
   at(0,3,r,1,()=>{
    // Foreshortened, rigid gold star bangle.
    draw('M-55 -10 C-42 0 44 8 57 -7 Q61 -4 56 4 C31 18 -30 14 -58 1Z',grad(-56,0,55,-3,'#af602c','#ffe399','#e9a655','#fcdc83'),'#623124',1.68)
    draw('M-53 -8 Q-14 9 54 -4',null,'#ffdf9e',2.74)
    star(-7,5,-1,.95)
    line(19,8,38,6,'#fff1bd',1.86)
   })
 }
 function fingers(arc,fold=0){
   // Wrist anchored at (0,0). Length and tilt differ at each knuckle.
   const tips=[[-42,-119,113,14.15,-11.4],[-9,-126,125,14.2,-2.8],[23,-121,113,13.47,7.7],[50,-110,82,11.63,18.9]]
   for(let j=3;j>=0;j--){
    let [x,y,h,w,rot]=tips[j]
    rot+=(j-1.5)*2*arc+arc*1.4
    at(x,y,rot,1,()=>{
      const f=fold*(j<2?0:1),H=h*(1-.86*f),r=w*.8
      const d='M'+(-w)+' 4 Q'+(-w-.8)+' '+(-H*.18)+' '+(-w+.36)+' '+(-H*.47)+' L'+(-r-.3)+' '+(-H+r)+
       ' C'+(-r-.8)+' '+(-H-r*.33)+' '+(r-1)+' '+(-H-r*.37)+' '+r+' '+(-H+r+1.5)+
       ' Q'+(w+1)+' '+(-H*.5)+' '+w+' -3 L'+(w-1)+' 13 Q1 19 '+(-w)+' 10Z'
      const shape=draw(d,grad(-w,-H,w,0,'#f2b595','#e9a789','#df9d80'),dark,1.86)
      clip(shape,()=>{
        draw('M'+(-w+1)+' '+(-H)+' L'+(-w+2)+' '+(-H*.39)+' L-5 1 L-3 16 L-22 10Z','#bd75675c')
        draw('M0 '+(-H)+' Q'+(w+1)+' '+(-H+.2)+' '+(w-2)+' '+(-H*.5)+' L'+(w+1)+' '+(-H*.23)+' L28 '+(-H)+'Z','#ffcf9c')
        if(f<.5){
          draw('M-8 '+(-H*.31)+' q7 -2 13 1 M-6 '+(-H*.65)+' q6 -1.2 11 1.2',null,'#bb7258a8',1.34)
          draw('M2 '+(-H+3)+' Q7 '+(-H+4)+' 8 '+(-H+13),null,'#ffd6a5',2)
        }
      })
    })
   }
   // Thumb is on the inner side of the waving palm.
   const palm='M-42 8 Q-45 -17 -58 -33 Q-80 -53 -90 -80 L-109 -117 Q-115 -130 -105 -135 Q-98 -139 -90 -130 C-79 -118 -71 -104 -61 -99 Q-56 -95 -56 -116 L-55 -122 Q-45 -129 -31 -121 Q-25 -116 -23 -126 Q-13 -131 6 -126 Q8 -115 11 -121 Q23 -126 36 -118 Q38 -109 40 -111 L58 -112 Q63 -112 62 -100 C66 -54 46 -36 41 -18 L38 9Z'
   const skin=draw(palm,grad(-20,-128,22,1,'#e9a889','#e6a484','#dfa07f'))
   clip(skin,()=>{
    draw('M-119 -138 L-94 -99 Q-81 -65 -65 -61 Q-37 -53 -32 -24 L-16 -19 Q-8 -17 17 -27 Q1 -10 13 3 L-45 14Z','#c17b66a8')
    draw('M62 -110 Q65 -80 48 -43 L37 -17 L48 10 L71 9 L77 -106Z',glow)
    draw('M58 -92 Q51 -73 44 -63 Q40 -60 26 -48 Q46 -57 53 -64Z','#d28971')
    draw('M-97 -128 Q-79 -114 -74 -99 L-69 -95 Q-79 -98 -88 -114Z',rim)
   })
   draw('M-42 8 Q-45 -17 -58 -33 Q-80 -53 -90 -80 L-109 -117 Q-115 -130 -105 -135 Q-98 -139 -90 -130 C-79 -118 -71 -104 -61 -99 Q-56 -95 -56 -116 L-55 -120 M-31 -124 Q-25 -115 -23 -124 M6 -125 Q9 -116 11 -122 M36 -119 Q38 -110 40 -114 M62 -110 Q66 -64 48 -34 Q41 -26 38 9',null,dark,outline)
   draw('M-49 -90 Q-23 -84 -20 -56 L-22 -44 M-37 -99 Q-11 -90 4 -88 M-12 -88 Q26 -87 46 -103 M-69 -83 L-77 -80 M-31 -118 Q-31 -113 -33 -110 M7 -122 L4 -115 M37 -116 L34 -109',null,'#aa6553',1.45)
   draw('M-51 -76 Q-25 -66 -26 -47 Q-28 -68 -51 -76 M-12 -35 Q-7 -32 18 -38 Q-4 -28 -12 -35','#c87a67')
   if(fold>.13){
     // Curled little and ring fingers come forward as the other two open.
     for(let j=0;j<2;j++)at(22+j*27,-116+j*5,10+2*j,1,()=>{
      const l=(j?42:55)*fold
      draw('M-13 1 Q-13 -11 1 -12 Q13 -11 14 -3 L14 '+(l-13)+' Q14 '+(l+5)+' -1 '+(l+2)+' Q-14 '+(l+1)+' -12 '+(l-15)+'Z',grad(-12,0,2,l,'#efa986','#dda083','#d48d75'),dark,1.6)
      line(-9,l*.38,10,l*.4,'#a76056',1.4)
     })
   }
 }
 function upper(a,A){
   const R=clamp(a.raise),ang=A*rad
   const tuck=1-R,ox=842,oy=873
   const shift=5*R
   const sx=ox+shift,sy=oy-R*12
   const L=470-66*R*R
   const pt=(x,y)=>[sx+cos(ang)*x-sin(ang)*y,sy+sin(ang)*x+cos(ang)*y]
   let [px,py]=pt(63,83),[qx,qy]=pt(-54,122)
   // Deltoid over the front seam of the sailor collar without slipping away from the neck.
   let top='M838 796 C876 805 '+(px-8)+' '+(py-82)+' '+px+' '+py+' L'+pt(57,242).join(' ')+' L'+pt(-50,241).join(' ')+' L'+(qx-1)+' '+qy+' Q800 955 780 888 Q820 849 838 796Z'
   const skin=draw(top,grad(812,817,879,962,'#e3a484','#e2a586','#d79980'),dark,outline)
   clip(skin,()=>{
    draw('M773 869 Q801 881 '+(qx+14)+' '+(qy-63)+' L'+(qx+5)+' '+(qy+70)+' L758 1036Z','#b2695d')
    draw('M837 799 Q810 879 786 889 L780 880Z','#aa695a')
    draw('M841 799 C880 807 '+(px-9)+' '+(py-77)+' '+(px-1)+' '+(py-1)+' Q'+(px-22)+' '+(py-75)+' 841 799Z','#ffcb99')
    draw('M804 931 Q812 954 '+(qx+4)+' '+(qy-1),null,'#9e5f56',1.5)
   })
   // A fold extends out of the armhole when the shoulder lifts.
   draw('M779 889 Q788 926 798 964 Q797 980 795 1006 L771 955Z',grad(785,914,802,972,'#ccb0b0','#a48494','#83677f'))
   draw('M779 891 Q792 942 795 1004 Q801 1071 781 1135 L751 1222',null,'#422637',1.65)
   draw('M780 912 Q786 959 796 976 L793 968Z','#8e7082')
   at(sx,sy,A,1,()=>{
    // Upper arm beneath the cuff. The hidden elbow remains the origin of the forearm.
    let s='M-54 175 L62 175 Q61 271 55 '+(L-28)+' Q48 '+(L+24)+' -5 '+(L+26)+' Q-48 '+(L+37)+' -55 '+(L-3)+' L-54 215Z'
    const u=draw(s,grad(-44,231,57,L,'#ae695c','#d99c81','#e6a787'),dark,outline)
    clip(u,()=>{
      draw('M-64 130 L70 125 L65 255 Q6 242 -57 318Z','#95584e')
      draw('M63 226 Q59 367 41 '+L+' L65 '+L+'Z','#f7bd93')
      draw('M-47 '+(L-14)+' Q-31 '+(L-31)+' -5 '+(L-27),null,'#a2594d',2.08)
    })
    const sleeve='M-55 134 Q-75 124 -65 169 Q-62 206 -87 248 Q-80 262 -58 261 Q-7 265 34 239 Q64 222 96 226 Q97 210 72 166 Q75 114 67 109 Q59 105 61 117 Q26 134 -55 134Z'
    const cloth=draw(sleeve,grad(65,112,-28,256,'#e2c1ac','#c5aaa7','#b39aa1'),'#372230',outline)
    clip(cloth,()=>{
      draw('M-55 134 Q22 147 63 115 Q-7 142 -55 134 M-52 158 L-15 163 L-55 190Z','#917380')
      draw('M52 152 Q38 185 5 202 Q-23 212 -48 203Z','#967580')
      draw('M-62 172 Q-60 229 -47 263 L-87 265Z','#755c71')
      draw('M62 119 Q70 116 69 158 Q76 139 70 115 M73 172 Q97 223 94 224 L87 209Z','#ffdfa9')
      draw('M-32 244 Q36 215 68 218 Q19 218 -32 244Z','#d7b6aa')
    })
   })
   return pt(0,L)
 }
 function forearm(ex,ey,wx,wy,rotation,a){
   const phi=atan2(wx-ex,ey-wy)/rad
   let len=Math.hypot(wx-ex,wy-ey)
   if(len<40)return
   at(ex,ey,phi,1,()=>{
     const tilt=(rotation-phi)*rad
     const end=(x,y)=>[x*cos(tilt)-y*sin(tilt),-len+y*cos(tilt)+x*sin(tilt)].join(' ')
     const d='M-53 8 Q-63 -27 -59 '+(-len*.3)+' C-56 '+(-len*.57)+' '+end(-40,Math.min(60,len*.14))+' '+end(-39,-2)+' L'+end(38,-2)+' C'+end(38,Math.min(60,len*.14))+' 53 '+(-len*.59)+' 57 '+(-len*.31)+' Q65 11 47 36 C28 59 -42 65 -53 8Z'
     const arm=draw(d,grad(-52,0,44,-len,'#b57163','#d5967d','#e2a286','#e6a684'),dark,outline)
     clip(arm,()=>{
       draw('M-43 '+(-len-2)+' Q-44 '+(-len*.65)+' -43 '+(-len*.46)+' L-19 -35 Q-7 22 35 44 Q-13 34 -39 17 L-50 46 L-70 36 L-66 '+(-len)+'Z','#a4615678')
       draw('M37 '+(-len)+' Q57 '+(-len*.47)+' 57 -7 Q47 '+(-len*.21)+' 31 '+(-len)+'Z','#fac294')
       draw('M'+end(-44,4)+' Q'+end(-3,23)+' '+end(41,11)+' L'+end(44,-14)+' L'+end(-43,-21)+'Z','#a46156')
       if(len>161)draw('M-40 -4 Q-33 -20 -23 -22',null,'#984f46',1.36)
     })
   })
   at(wx,wy,rotation,1,()=>{
     fingers(a.wave,a.two||0)
     bracelet(-rotation*.21+3.4*a.wave)
   })
 }
 function wave(a){
   const r=clamp(a.raise),w=a.wave
   if(r<.001)return
   const ar=mix(2,-29.8,r)-1.92*w*r
   const [ex,ey]=upper(a,ar)
   const v=ramp(r,.02,.91),right=1-ramp(r,.4,.89)
   const wx=ex+mix(28,71+91*w,r)+89*sin(r*Math.PI)
   const wy=ey+mix(442,-435,v)+14*w*w
   const roll=2.8+16.4*w+61*right+1.4*sin(4.41*a.t)*(1-r)
   forearm(ex,ey,wx,wy,roll,a)
 }
 return {wave,bodyCut,forearm,upper,fingers,bracelet}
}
module.exports={gesture}
