// A few deliberately small recognisable details. The captain's cap is based on
// the user's second plush reference. The little blue canvas bag belongs to the viewer.
const {rad,sin,cos,mix,clamp,ramp,win,track}=require('./paint.cjs')
function props(p) {
 const {g,scope,at,grad,path:ink,clip,fade,line,ell,halo,rect}=p
 const outline='#502f38',blue='#303455',hem='#283251',brass='#f4c970',glint='#fff2b4'
 function star(x,y,angle,r,col='#f9c764'){
   at(x,y,angle,r,()=>{
    ink('M0 -12 L3 -4 L11 -4 L5 2 L7 10 L0 6 L-7 10 L-5 2 L-11 -4 L-3 -4 Z',col,'#795045',1.42)
    ink('M0 -10 L1 -1 L9 -3 L1 2 L0 4 L-1 0 L-8 -3 L-2 -3Z','#ffe7a4')
   })
 }
 function captain(t,turn,blink=0){
  // The hat sits into the fleece and casts a contact shadow.
  at(0,-212,-2.8,1,()=>{
    ell(0,5,108,16,'#82505536')
    const drift=3.6*sin(t*4.43)+2.8*sin(t*2.66)+1.7*sin(t*9.74)
    at(76,-16,drift,1,()=>{
      ink('M-7 -13 Q32 -20 63 -8 L43 1 L50 22 Q23 8 4 10Z',grad(10,0,56,4,'#384879','#56618c','#292d52'),hem,1.86)
      ink('M1 -2 Q38 -3 41 4 Q27 1 -2 7Z','#5f70a0')
      ink('M4 -4 L48 20 L35 22 L35 34 Q12 24 -1 6Z','#3a456c',hem,1.45)
    })
    const hat=ink('M-95 -16 Q-99 -38 -109 -70 Q-112 -82 -102 -87 Q-49 -110 24 -103 Q81 -98 103 -90 Q113 -87 109 -73 L93 -16 Q66 -2 0 1 Q-52 1 -95 -16Z',grad(-91,-72,86,-40,'#ffecbf','#fff1d7','#f4dfca','#ceb7bc'),outline,2.25)
    clip(hat,()=>{
     ink('M74 -104 Q108 -70 83 -54 L64 -49 L85 -49 L60 -7 L102 -3 L123 -96Z','#b192a1')
     ink('M-104 -85 Q-67 -107 28 -102 Q-61 -95 -98 -77 L-88 -28Z','#fff5be')
     ink('M-7 -104 Q-10 -75 -6 -31 M-89 -88 Q-96 -73 -81 -41',null,'#b08a815f',1.4)
     ink('M-104 -34 Q0 -14 101 -36 L99 -12 Q10 13 -98 -7Z',grad(-88,-12,88,-32,'#46548a','#405280','#283153'),hem,2.1)
     ink('M-101 -32 Q0 -11 101 -33',null,brass,2.25)
    })
    if(turn>0){
     let cx=turn===1?68:51
     at(cx,-57,-7,.9,()=>{
       ell(0,0,19,21,'#ffcf75',0,'#875033',2)
       ell(0,0,14,17,'#fff0c2',0,'#bd7740',2)
       ink('M0 -10 V10 M-9 -1 H9 M-11 4 Q0 19 11 4',null,'#c18e4d',2.15)
       ell(0,-10,3,3,null,0,'#c18e4d',1.3)
     })
     ink('M-13 -14 Q54 -10 94 -23 L131 -5 Q136 5 116 8 Q51 19 -13 -14Z',grad(26,0,112,6,'#3b446f','#202747'),hem,1.95)
     ink('M11 -9 Q96 8 126 -4',null,'#fbbe6e',1.56)
    }else{
      ink('M-66 -12 Q-18 -6 9 -7 T73 -13',null,'#82759c',1.9)
      ell(75,-20,5,5,brass,0,outline,1.6)
    }
  })
 }
 function scarf(t){
   const d=4*sin(t*3.23)+2.3*sin(t*6.03)
   at(86,-70,d,1,()=>{
     ink('M-8 -11 C20 -5 58 -17 102 -4 L94 17 L96 27 Q58 17 29 27 Q-2 30 -19 11Z','#993f48',outline,1.8)
     ink('M-6 -12 Q30 0 91 -5 L67 24 Q41 18 -15 31Z','#c96653',outline,1.72)
     ink('M71 -4 L59 22 M79 -5 L67 22',null,'#fba369',3)
   })
   ink('M-136 -89 Q-120 -98 -84 -88 Q9 -56 126 -97 Q145 -103 149 -80 L144 -55 Q142 -44 108 -40 Q-4 -18 -114 -50 Q-150 -63 -136 -89Z',grad(-143,-65,126,-50,'#ffd08e','#d97858','#bc4954','#8d344c'),outline,2.1)
   ink('M-127 -88 Q-19 -42 128 -94 M-133 -78 Q-5 -26 136 -87',null,'#ffb573',2)
   ink('M-108 -65 Q-1 -31 89 -55 Q-27 -22 -108 -65Z','#913748')
   at(73,-59,5,1,()=>{
     ink('M-9 -4 Q-13 1 -9 16 L-1 25 L16 13 L21 -12 L5 -14Z','#8c3044')
     ink('M-6 4 Q-10 31 -21 49 L6 58 Q21 28 12 -3Z','#b64c4f',outline,1.75)
     ink('M-15 39 L8 48 M-11 34 L11 42',null,'#ffb97a',2.5)
     ell(3,-1,18,17,'#c9544c',-2,outline,1.83)
     ink('M-8 -10 Q-8 1 -1 9 L3 11 Q-2 5 1 -14Z','#e97752')
   })
 }
 // Shoulder strap passes behind the front bag. Its weight causes a delayed curve.
 function strap(t,bx,by,angle,s,grab){
   at(bx,by,angle,s,()=>{
      let sway=(.89+sin(5.2*t))*4.8*grab+4
      const a='M-81 -84 C-119 '+(-127+sway)+' -65 '+(-154+sway)+' -23 -127 S79 '+(-156-sway)+' 88 -95'
      ink(a,null,'#282340',13)
      ink(a,null,'#3a4d73',9)
      ink(a,null,'#596b93',2.25)
      ink('M-67 -92 C-28 -140 26 -152 70 -97',null,'#443547',10)
      ink('M-67 -92 C-28 -140 26 -152 70 -97',null,'#af744e',6.8)
      ink('M-66 -94 C-28 -141 26 -154 70 -99',null,'#ecb672',2.55)
   })
 }
 function bag(t,bx,by,angle,s,grab){
  at(bx,by,angle,s,()=>{
    let d=0
    const sh=ink('M-83 -98 Q-79 -112 -61 -112 L64 -110 Q90 -108 91 -87 L94 -18 Q94 -4 78 -1 Q15 5 -73 -1 Q-94 -3 -94 -20 L-92 -76Z',grad(-80,-107,61,5,'#536a90','#375076','#2c3c64','#253154'),'#291e36',2.82)
    clip(sh,()=>{
      ink('M64 -103 L72 -15 Q66 -2 60 7 L101 4 L101 -110Z','#202744')
      ink('M-89 -18 Q-50 -14 -3 -15 Q14 -14 28 -20 Q45 -3 87 -15 L80 -1 L-88 9Z','#1b2446')
      ink('M-73 -21 Q-33 -6 9 -17',null,'#7b81a3',1.8)
      ink('M-67 -83 L-70 -28 Q-67 -20 -51 -20 L46 -19 Q60 -18 58 -35 L57 -79Z','#40557e','#202849',1.97)
      ink('M-70 -59 L58 -64 L57 -38 Q27 -43 -13 -39 L-51 -41 L-66 -49Z','#29385c')
      ink('M-99 0 L-88 -55 L-79 -6Z','#a27d7a')
    })
    ink('M-85 -98 Q-82 -118 -65 -120 Q-8 -126 50 -121 C61 -121 72 -116 72 -104 L75 -62 Q38 -45 1 -46 Q-50 -47 -82 -57Z',grad(-52,-119,16,-51,'#6f88a8','#546c93','#475781'),'#302641',2.3)
    ink('M-82 -104 Q-75 -118 -54 -119 L49 -119 L61 -116 Q-63 -116 -82 -104Z','#ffce87')
    ink('M-72 -101 L-70 -65 Q1 -44 66 -66 L66 -102',null,'#9f96a0',1.52)
    ink('M-81 -65 Q-96 -83 -102 -65 L-102 -35 Q-102 -27 -91 -27 L-82 -30Z','#384972',hem,2)
    ink('M48 -111 L47 -90 L55 -91 L58 -116Z','#ffb66b','#995241',1.4)
    ink('M-12 -74 Q-4 -78 7 -74 L9 -28 Q-1 -20 -12 -27Z',grad(-5,-76,-2,-27,'#e39b5d','#8f513b'),'#603f45',2)
    ink('M-12 -54 L9 -55 L8 -38 L-12 -37Z','#5a4140','#f4cc7d',2.4)
    ell(-2,-45,3.8,3.8,'#ffdf94')
    star(-52,-85,-14,1.14)
    // A small H-like star pull swings with the load, without lettering.
    at(84,-69,5*sin(t*3)+24*grab,1,()=>{
      line(0,0,2,29,brass,2.1)
      ell(2,31,3,3,'#fff4ab',0,'#945439',1.4)
      star(2,44,2,.83,'#8bc3dc')
    })
    ell(82,-86,4,4,'#e8aa61',0,'#513042',1.7)
    ink('M-92 -79 Q-86 -118 -70 -117',null,'#ffd18a',2.7)
  })
 }
 // Overlay a short, soft extremity, rooted inside the side contour.
 function paw(t,x,y,tx,ty,s=1,fadeIn=1){
    const side=tx<x?-1:1
    const length=Math.hypot(tx-x,ty-y),angle=Math.atan2(ty-y,Math.abs(tx-x))/rad
    scope(()=>{
     g.translate(x,y);g.scale(side,1);g.rotate(angle*rad);g.scale(s,s)
     const L=Math.max(25,Math.min(117,length/s)),r=Math.min(1,L/61)
     // Soft roots taper into the mass. Both tips have a little clump of fur.
     const upper='M-16 -16 Q'+(.16*L)+' -33 '+(.43*L)+' -30 C'+(.58*L)+' -39 '+(L+6)+' -28 '+(L+6)+' -13 Q'+(L+18)+' -8 '+(L+13)+' 8'
     const lower=' C'+(L+8)+' 29 '+(L-13)+' 30 '+(.65*L)+' 28 Q'+(.25*L)+' 37 -4 23 Q-12 21 -15 15'
     const end=' Q-21 4 -15 -2 L-26 -2 Q-24 -10 -16 -16Z'
     const col=grad(-6,-32,L*.34,32,'#f0d7c7','#e6d1c8','#d5babe')
     const m=ink(upper+lower+end,col)
     clip(m,()=>{
       ink('M-23 -1 Q-13 14 '+(.2*L)+' 18 L'+(.16*L)+' 11 Q'+(.56*L)+' 24 '+(.75*L)+' 8 L'+(.69*L)+' 17 Q'+(L+8)+' 12 '+(L+14)+' -4 L'+(L+18)+' 31 L-16 49Z','#bfa5b3')
       ink('M-9 -22 Q'+(.4*L)+' -26 '+(.58*L)+' -26 L'+(.46*L)+' -20 Q'+(L-7)+' -27 '+(L+7)+' -7 Q'+(L+5)+' -41 -3 -39Z','#ffe5b1')
       ink('M'+(L-16)+' -28 Q'+(L+1)+' -25 '+(L+6)+' -13 L'+(L-7)+' -17Z','#ffedbc')
     })
     const edge=grad(-17,1,L,-2,'#94545400','#855455b0','#6f4546')
     ink(upper+lower,null,edge,1.6)
     ink('M'+(L+5)+' -14 q-2 -2 -6 -1 M'+(L-16)+' 28 q11 -4 13 -9',null,'#855559a9',1.18)
    })
 }
 return {star,captain,scarf,strap,bag,paw}
}
module.exports={props}
