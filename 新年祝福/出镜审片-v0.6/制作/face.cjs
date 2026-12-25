const {createCanvas,pen,rad,clamp,ramp,win,track,mix,sin,cos}=require('./paint.cjs')
// 表情对应闭合口半宽、两边嘴角抬起量、张口力度
const shapes=[[27,3,.8],[34,7,.86],[21,2.5,.78],[17,1,.82],[46,16,1.5],[39,13,1.2],[],[22,1,.76],[28,3,.76],[29,3,.8],[19,-1.5,.73],[33,7,.88],[27,2,.9],[35,8,1.04],[44,14,1.2],[46,17,1.16],[33,7,1]]
function mouth(a){
 const {l,f,eyes}=a
 const [rw,arc,energy]=shapes[+eyes.slice(1)]
 let h=0,w=rw,round=0
 for(const {a:start,b,phon:s,last} of l.beats){
  const u=(f-start)/(b-start)
  if(u<-.25||u>1.25)continue
  const stop=/^[bmp]/.test(s),o=/^(o|wo|guo|zuo|shuo|you|hou|tou|liu|lu|ku|bu|gu|ju|yu|zhu|gu|ru|qu|duo|hu|lv|u|zong|rong|zou|wu)$/.test(s)
  let [width,high]= o?[15,26]:s.includes('a')?[31,38]:s.includes('e')?[27,23]:s.includes('i')?[31,14]:[21,19]
  if(s==='en') high=3
  if(s==='qiang'){width=35;high=53}
  if(s==='ya'||s==='la'||s==='jia'||s==='bang'){width=34;high=42}
  if(s==='o'){width=12;high=30}
  if(s==='de'||s==='le'||s==='ne')high=18
  const peak=stop?.59:.44,open=win(u,stop?.17:-.21,peak,last?.69:.56,last?1.03:1.19)
  const ease=win(u,stop?.08:-.21,peak*.88,.72,1.19)
  if(stop&&u<.24)h*=ramp(u,.14,.22)
  w=mix(w,width*(.94+.17*energy)+Math.max(0,arc)*.27,ease)
  round=mix(round,o?1:0,ease)
  h=Math.max(h,high*energy*open*(1+.045*sin(a.F*1.08)))
 }
 if(l.id==='01b'&&f<20)h=0
 if((l.id==='01c'||l.id==='01k')&&eyes==='E03'&&h<3){round=.32;w=17}
 return {h,w,round,arc,energy}
}
function drawMouth(p,a,m){
 const {at,ell,path,grad,fade,clip,halo}=p
 const {w,h,round,arc}=m
 const g=clamp(h/9),j=arc*(1-.84*round)
 const y0=-j*.64-h*.22
 const top=y0+j*(1-g*.56)-h*(.11+.18*round),bottom=top+h
 const W=w*(.88+.12*g)*(m.energy<.85?.79:1)
 at(589+(a.eyes==='E09'?-3:0),627+a.nod*.12-h*.055,-5.8,1,()=>{
   fade(.24,()=>halo(0,bottom+1,W*.67,'#cd594b73'))
   if(h<2.45){
    const ink=grad(-W,0,W,0,'#38161a','#652428','#b46557','#6a282b','#38161a')
    path('M'+(-W)+' '+y0+' Q-4 '+(y0+j*2.04)+' '+W+' '+(y0-.55),null,ink,2.07)
    path('M'+(-W-1)+' '+y0+' q2 -1 5 '+(j*.2)+' l-4 1Z','#542625')
    path('M'+W+' '+(y0-1.4)+' l-6 '+(j*.29+1.5)+' l6 .3Z','#542625')
   }else{
    const upper=top*1.334-y0*.334,lower=bottom*1.334-y0*.334
    const k=Math.min(1.15,.60+round*.42+h*.003+(m.energy<.85?.24:0))
    const shape='M'+(-W)+' '+y0+' C'+(-W*.89)+' '+upper+' '+(W*.79)+' '+upper+' '+W+' '+(y0-.55)+' C'+(W*k)+' '+lower+' '+(-W*k*.94)+' '+(lower+1)+' '+(-W)+' '+y0+'Z'
    clip(path(shape,grad(0,top,2,bottom,'#50212a','#763134','#aa4544')),()=>{
      ell(0,bottom+2,.88*W,.66*h,'#a84e4d')
      ell(-1,bottom+3,.85*W,.6*h,grad(0,bottom-h/2,0,bottom,'#d36c61','#e37d6b'))
      if(round<.7&&h>4){
       const depth=Math.min(m.energy<.85?2.8:6.5,h*.31)*(1-round)
       path('M'+(-W*.9)+' '+(top-6)+' L'+(W*.9)+' '+(top-6)+' Q'+(W*.79)+' '+(top+depth)+' '+(W*.44)+' '+(top+depth)+' Q0 '+(top+depth+1)+' '+(-W*.52)+' '+(top+depth)+' Q'+(-W*.8)+' '+(top+depth)+' '+(-W*.9)+' '+(top-6)+'Z',grad(-W,top,W,top,'#b18684','#f8e5db','#d8b6a9'))
      }
    })
    path(shape,null,'#4d1e25',1.75)
   }
   fade(.64,()=>ell(-1,bottom+5,3.6,1.35,'#ffe0bf'))
 })
}
// 只将新眉眼、脸颊接回相同的发际和下颌轮廓。每次换表情，颈部、发结、吊坠不换版。
function eyeCel(img,key){
 const c=createCanvas(466,316),g=c.getContext('2d')
 const x=340,y=303
 g.drawImage(img,-x,-y)
 const data=g.getImageData(0,0,c.width,c.height),d=data.data
 for(let px=0;px<d.length;px+=4){
  const X=x+px/4%c.width,Y=y+Math.floor(px/4/c.width)
  const edge=win(X,344,389,748,800)*ramp(Y,306,359)
  const end=key==="E04"?519+67*ramp(Math.abs(X-581),16,50):537+49*ramp(Math.abs(X-581),15,56)
  const m=edge*(1-ramp(Y,end-3,end+12))
  d[px+3]=Math.round(255*m)
 }
 g.putImageData(data,0,0)
 return c
}
const skull='M0 94 L436 94 L502 108 L519 115 L541 116 L582 100 L1086 88 L1086 733 L812 724 L707 724 L676 719 L668 703 L666 666 Q640 686 604 712 Q599 716 586 711 Q553 699 519 682 L517 713 L488 723 L438 730 L0 730Z'
const lock='M507 121 L522 140 L529 158 L532 144 L538 116 L582 105 L700 93 L809 147 L807 0 H430 V95 Z'
const gem='M734 576 L740 576 L741 591 L741 610 L752 632 L751 637 L760 659 L750 665 L761 694 L727 692 L735 667 L722 678 L725 643 L723 644 L734 616Z'
function makeHead(p,imgs){
 const {g,clip,at,path,grad,fade,halo,ell,scope}=p
 const faces={}
 for(const [key,img] of Object.entries(imgs))if(key[0]==='E'||/^B1/.test(key))faces[key]=eyeCel(img,key)
 // 头发、耳饰、脸底和口腔分层
 const hc=createCanvas(1086,765),q=pen(hc.getContext('2d'))
 q.clip(skull,()=>q.g.drawImage(imgs.E00,0,0))
 q.clip('M722 607 L734 603 L735 586 L744 586 L754 612 L774 667 L766 699 L717 697 Z',()=>{
   q.path('M735 587 L741 587 L747 606 L756 636 L766 693 L718 697 L721 632Z',q.grad(720,626,759,659,'#3b222b','#37212b','#492b30'))
   q.path('M726 627 Q733 654 724 687 Q742 667 726 627Z','#291824')
 })
 // 准备台词口型的底色。采样原画嘴部两侧皮肤，保留鼻子及下巴。
 const area=q.g.getImageData(539,590,100,87),d=area.data
 for(let y=0;y<87;y++)for(let x=0;x<100;x++){
   const alpha=win(x,6,19,82,95)*win(y,19,26,49,60)
   for(let k=0;k<3;k++){
    const i=(y*100+x)*4+k
    d[i]=mix(d[i],mix(d[y*400+4+k],d[y*400+392+k],x/100),alpha)
   }
 }
 q.g.putImageData(area,539,590)
 // 鬓角在移动的耳坠后面收尖
 q.scope(()=>{
   q.g.globalCompositeOperation='destination-out'
   q.path('M757 646 Q755 685 733 708 L723 714 L778 716 L770 678 L764 654 Z','#000')
 })
 q.path('M746 633 Q761 662 735 706 Q757 687 759 649Z',q.grad(747,653,751,696,'#40242b','#3c232b','#39212a'))
 q.path('M758 646 Q760 683 735 706 Q754 687 758 646Z','#201721')
 // 单独提取耳坠
 const charm=createCanvas(60,130),cp=pen(charm.getContext('2d'))
 cp.g.translate(-714,-574);cp.clip(gem,()=>cp.g.drawImage(imgs.E00,0,0))
 const curl=createCanvas(340,172),ap=pen(curl.getContext('2d'))
 ap.g.translate(-465,0);ap.clip(lock,()=>ap.g.drawImage(imgs.E00,0,0))
 const facesOf=id=>g.drawImage(faces[id],340,303)
 // 两只眼各自由上睑和下睑限幅，避开睫毛、脸颊，视线在两个注视点间移动。
 const rims={
  E07:'M426 517 Q463 476 513 500 L512 534 L457 541 Q436 536 426 517 M635 488 Q678 459 718 487 L704 518 L643 519Z',
  E08:'M426 517 Q463 476 513 500 L512 531 L457 538 Q436 536 426 517 M635 488 Q678 459 718 487 L704 514 L643 517Z',
  E12:'M426 515 Q467 473 514 499 L511 532 L455 540 Q437 531 426 515 M635 486 Q673 456 717 483 L701 516 L644 519Z',
  E03:'M424 516 Q464 456 514 485 L515 533 L455 541 Q438 536 424 516 M631 479 Q671 444 719 477 L709 518 L640 521Z'
 }
 function look(a){
   if(!rims[a.eyes]||a.blink)return
   const id=a.l.id,f=a.f
   const dx=({'06a':3*win(f,1,4,16,19),'06b':-3.3*win(f,17,20,28,31)+1.8*win(f,61,64,68,71),'06c':2.6*win(f,2,5,20,23),'06d':-2.8*win(f,23,26,35,38),'01k':-5.2*win(f,54,57,71,74),'22b':2.4*win(f,10,13,19,22),'22g':-2.6*win(f,66,68,79,82),'11b':-2.8*win(f,10,12,16,19)+2*win(f,20,21,24,26)})[id]||0
   if(dx)clip(rims[a.eyes],()=>g.drawImage(faces[a.eyes],340+dx,303))
 }
 function head(a,m){
   g.drawImage(hc,0,0)
   at(530,146,-a.roll*.19+a.spring*4.8,1,()=>g.drawImage(curl,-65,-146))
   // 在眨眼时换视线；脸颊与嘴角随语气提起
   let k=a.blink||a.eyes
   if(a.blink&&a.blink[0]==='E'){
     facesOf(a.eyes)
     clip('M375 464 L509 435 L610 429 L710 421 L779 453 L754 555 L385 560 Z',()=>facesOf(a.blink))
   }else if(a.blink){
     facesOf(a.eyes)
     clip('M374 468 L438 453 L540 437 L609 435 L708 423 L766 446 L751 559 L380 570 Z',()=>facesOf(k))
   }else facesOf(k)
   look(a)
   const lift=clamp((m.arc+2)/18)
   fade(lift*.43,()=>{halo(481,567,54,'#ee756280');halo(683,545,52,'#ed765d80')})
   drawMouth(p,a,m)
   const swing=-a.roll*.95+1.25*sin(a.t*4.5)+a.spring*4.55+1.2*sin(a.F*.3)
   at(737,582,swing,1,()=>g.drawImage(charm,-23,-8))
   fade(.32*clamp(.4+.54*sin(a.t*3)+.1*a.spring),()=>halo(737,581,7,'#ffde91'))
 }
 return head
}
module.exports={makeHead,mouth}
