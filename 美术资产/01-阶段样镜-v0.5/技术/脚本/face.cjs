// Painted exposure layers. Eye whites and irises have their own occlusion,
// with keyed upper/lower eyelids. No scaling of eyeball artwork to fake blinks.
const {sin,cos,mix,clamp,rad,win,ramp}=require('./paint.cjs')
function facePaint(p){
 const {scope,at,ell,line,g,path:ink,clip,grad,halo,fade}=p
 function mouth(a){
  const {mouth:m,joy,excite:x}=a
  const op=m.a*1.08*(1+x*.43),h=op, r=23*(1+joy*.47)+x*3
  const w=mix(r,m.w*(.99+.22*joy+.18*x),ramp(h,0,6))
  const smile=1.4+joy*6.8+x*3
  at(589,627+a.nod*.31,-5.7,1,()=>{
   ell(0,0,41,13,grad(-40,1,40,-1,'#daa187','#dba38a','#dca58c'))
   const y=-smile*.5
   const u=smile-.34*h
   const c='#521f20'
   if(h>1.35){
    const d='M'+(-w)+' '+y+' C'+(-w*.77)+' '+(y+u)+' '+(w*.64)+' '+(y+u-.3)+' '+w+' '+(y-.72)+
     ' C'+(w*.83)+' '+(y+u+1.23*h+1.2)+' '+(-w*.7)+' '+(y+u+1.2*h+1)+' '+(-w)+' '+y
    const l=ink(d,grad(0,-4,0,h*.89+4,'#612631','#a13b41','#db7064'))
    clip(l,()=>{
     ell(0,h*.93+1,.86*w,h*.44+1,'#db706b')
     if(h>4.2)ink('M'+(-w-2)+' -18 L'+(w+3)+' -18 L'+(w+3)+' '+(y-.7)+' Q0 '+(y+u*1.48+Math.min(8,h*.49))+' '+(-w-2)+' '+y+'Z','#fff0db')
    })
    ink(d,null,c,1.43)
   }else{
    ink('M'+(-w)+' '+y+' Q-3 '+(y+smile*1.9)+' '+w+' '+(y-.67),null,'#7d3c3d',1.65)
    ink('M'+(-w)+' '+y+' q7 2 14 2.4 M'+w+' '+(y-.67)+' q-6 2 -16 3',null,'#38181d',1.94)
   }
   fade(.36,()=>ink('M-7 '+(h*.72+8)+' q5.3 1 10 0',null,'#ffe2bf',1.8))
  })
 }
 function eyes(a,s){
  const l=s<0,c=clamp(a.close),joy=a.smileEyes,open=1-c
  const col='#1c121d',brow=a.brow
  if(l){
    ink('M399 514 L406 502 L419 486 L438 484 L442 475 Q468 454 508 469 L518 479 L533 496 L536 531 L510 547 L452 547 Q425 539 404 518Z',grad(408,480,498,551,'#d19378','#d99e84','#dda38a'))
    ink('M447 475 Q479 460 518 477 Q484 462 447 475Z','#8e5046')
  }else{
    ink('M613 486 Q625 446 662 448 L687 451 L713 454 L740 472 L750 478 L732 483 L705 518 L696 523 L634 527 L607 500Z',grad(651,451,681,524,'#dc9d81','#e2a68c','#dca288'))
    ink('M625 463 Q647 442 684 453 Q651 444 625 463Z','#88504a')
  }
  const baseX=l?466:680,baseY=l?511:491
  at(baseX,baseY,-6,1,()=>{
   const sign=l?-1:1
   const u=-25.1-4.9*a.excite-brow*2.2-a.gazeY*.22
   const hi=mix(u,16-joy*36,c),lo=mix(30-2*a.joy,16-joy*36,c)
   const y1=mix(l?-4:-3,8,c),y2=mix(l?-3:-4,8,c)
   const topControl=(hi-(y1+y2)*.125)/.75
   const top='M-50 '+y1+' C-26 '+topControl+' 25 '+topControl+' 50 '+y2
   const bottom=' C39 '+(lo-4)+' 24 '+lo+' 8 '+lo+' Q-20 '+(lo+3*open)+' -30 '+(lo-5*open)+' Q-46 '+(lo-10*open)+' -50 '+y1+'Z'
   if(c<.89){
    clip(ink(top+bottom,grad(-15,hi,-13,28,'#947582','#d9b9b6','#ead0c4')),()=>{
     const irisX=(l?13:-12)+a.gazeX,irisY=-1+a.gazeY-a.nod*.32
     at(irisX,irisY,0,1,()=>{
      ell(0,0,30.15,33.1,grad(0,-25,1,29,'#251a1e','#372022','#614029','#9a5a32','#d38f51'),0,'#20161a',3.5)
      ink('M-26 10 Q-16 0 1 6 Q17 -1 27 8 L23 23 Q6 38 -10 32 L-24 22Z','#d2894a65')
      ink('M-23 14 L-18 10 L-13 17 L-7 13 L4 21 L6 16 L14 11 L18 15 L23 14 L18 28 L7 32 L-13 31Z','#cf843e80')
      ell(0,24,14,10.3,'#f8c166a9')
      ink('M-27 -9 Q-20 -21 -4 -17 Q10 -23 27 -8 L23 -19 L4 -28 L-17 -24Z','#170f1b38')
      ell(1,0,7.5,10.4,'#342122',0,'#1a1418',1.3)
      ell(-13,-14,7.6,5.2,'#ffddc2',-21)
      ell(-4,-17.3,1.64,1.72,'#fff5d4')
      ell(26,10,5.5,2.3,'#f6c5a7',17)
      ell(-23.3,17,3.4,1.56,'#fff5e1',13)
      if(a.flash)fade(a.flash,()=>halo(-13,-17,18,'#ffd780d5'))
     })
     ink(top+' L56 -63 L-55 -60Z',null,'#43243c39',14)
    })
    ink('M-22 '+(lo+.25)+' Q1 '+(lo+.88)+' 23 '+(lo-.33),null,'#361d24',1.54)
    line(sign*25,lo-1,sign*28,lo-1.6,'#612e2c',1)
   }
   const h=topControl,far=49,wing=62,yy=mix(-5,7,c)
   if(c<.89){
     const w=sign
     scope(()=>{
      g.scale(-w,1)
      const o=l?y1:y2,i=l?y2:y1
      ink('M-63 '+yy+' L-54 '+(o-2)+' Q-47 '+(hi*.73-4)+' -38 '+(hi*.8-5)+' L-47 '+(hi*.8-8)+' L-31 '+(hi*.8-9)+' C-13 '+(h-12)+' 29 '+(h-9)+' 57 '+(i-1)+' C24 '+(h+1.9)+' -17 '+(h-.4)+' -40 '+(o+3)+' Q-40 '+(o+11)+' -30 '+(o+23*open)+' L-52 '+(o+3)+'Z',col)
     })
     ink(top,null,col,2.05)
     ink('M-34 '+(hi-6)+' Q-1 '+(hi-22-4*brow)+' 33 '+(hi-6),null,'#8a4c4473',1.32)
   }else{
     const q=41-75*joy
     ink('M-52 7 Q0 '+q+' 52 7 Q0 '+(q+12)+' -52 7Z',col)
     ink('M-52 7 Q0 '+q+' 52 7',null,col,1.42)
     line(sign*43,6+.13*(q-6),sign*56,joy>0.5?3:7,col,2.1)
     if(joy>.3)ink('M'+(sign*27)+' '+(q*.23+2)+' q'+(sign*14)+' 5 '+(sign*22)+' 3 l'+(-sign*10)+' 5Z',col)
     ink('M-26 '+(q*.34-5)+' Q0 '+(q*.57-2)+' 29 '+(q*.34-5),null,'#92504386',1.4)
   }
  })
  // Fine fringe restores the natural overlap in front of the outer eyelids.
  if(l){
   ink('M397 484 Q411 500 395 506 L412 521 Q405 503 415 493 L425 473 L404 490Z','#6f4039')
   ink('M421 465 Q416 497 398 514 Q412 501 422 479Z','#3c2529')
   ink('M393 492 Q396 508 414 543 Q405 531 398 517Z','#361f24')
  }else{
   ink('M747 471 L759 462 L753 496 Q747 515 733 528 Q741 509 738 484 Q724 473 711 455Z','#6e403a')
   ink('M695 431 Q711 463 744 478 Q738 511 725 525 Q740 506 749 476 Q718 466 695 431Z','#331f25')
  }
 }
 function earring(a){
   const delta=-a.roll*1.12+1.3*sin(3.9*a.t)+a.ahoge*25+1.08*a.nod
   // Pendulum on the visible earlobe; all three facets hang from the same pin.
   ink('M730 589 L743 586 Q754 611 766 636 L768 669 Q753 694 739 702 L747 686 L731 695 L720 684 L722 660 Q728 618 730 589Z',grad(722,650,772,636,'#39212a','#3b242d','#42262c'))
   ink('M723 619 Q735 637 725 689 Q739 654 723 619Z','#2b1b24')
   at(737,582,delta,1,()=>{
    ell(0,0,3.25,3.25,'#ffcc72',0,'#703e24',1.1)
    ink('M0 1 Q-4 7 1 12 Q4 17 -2 23 L1 36',null,'#d39d53',2.45)
    ell(1,34,4.35,4.35,null,0,'#e7b45a',2.1)
    ink('M0 38 L15 51 L-13 62 Z','#dac6c9','#31202c',1.6)
    ink('M-9 61 L14 54 L21 76 L7 83 L4 77 L-12 92Z','#55799a','#30212a',1.45)
    ink('M-7 63 L13 55 L3 68 L-10 88Z','#b3ccda')
    line(-11,62,15,52,'#e8ac4a',2.8)
    line(9,79,13.2,91,'#c39955',1.65)
    ink('M17 86 L25 111 L-9 106Z','#5e8299','#e6b064',1.25)
    ink('M16 88 L1 104 L13 101Z','#cddeed')
   })
 }
 function expression(a){
  mouth(a);eyes(a,-1);eyes(a,1);earring(a)
  fade(a.joy*.38,()=>{halo(487,570,52,'#e56d5855');halo(676,553,49,'#eb725f55')})
 }
 return {expression,eyes,mouth}
}
module.exports={facePaint}
