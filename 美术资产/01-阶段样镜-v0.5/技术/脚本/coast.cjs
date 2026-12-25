// 04–05 | A seat kept warm. All bearings use the same screen axis.
// View cels: back / turning right / right / front / left / turning left.
const {createCanvas,pen,TAU,rad,sin,cos,ramp,win,track,mix,clamp,pulse,seeded,phase}=require('./paint.cjs')
const {props}=require('./coast-props.cjs')
const frames={F:[49,13,656,501],R:[773,10,601,497],T:[50,554,632,498],B:[752,552,653,501]}
function makeCoast(p,imgs){
 const {g,at,grad,path:ink,clip,fade,line,ell,rect,halo,scope}=p
 const layer=props(p),rng=seeded(250419)
 const water=Array.from({length:268},()=>[rng(),rng(),rng(),rng()])
 const grass=Array.from({length:23},()=>[rng(),rng(),rng(),rng()])
 const views={}
 function prep(key){
  const forward=key[0]!=='-',v=forward?key:key[1]
  const [x,y,w,h]=frames[v]
  const cel=createCanvas(w,h),d=cel.getContext('2d')
  d.save()
  if(!forward){d.translate(w,0);d.scale(-1,1)}
  d.drawImage(imgs['M03-M04'],x,y,w,h,0,0,w,h)
  d.restore()
  // Only the fill light reverses when looking left. The sun stays over the bay.
  const q=pen(d)
  d.globalCompositeOperation='source-atop'
  if(!forward){
    q.rect(0,0,w,h,q.grad(0,0,w,h*.39,'#ffdf8492','#ffd29816','#52305e02','#57305e3a'))
    q.rect(w*.74,0,w*.26,h,q.grad(w*.74,0,w,0,'#d5c1c700','#dfc3c732'))
  }
  q.rect(0,0,w,h,q.grad(0,0,0,h,'#ffe09f18','#69345a0c','#69406223'))
  const sheen=d.createRadialGradient(w*.18,40,0,w*.2,34,w*.51)
  sheen.addColorStop(0,'#ffde8c46');sheen.addColorStop(1,'#ffdd8600')
  q.rect(0,0,w,h,sheen)
  d.globalCompositeOperation='source-over'
  views[key]=cel
 }
 for(let v of ['F','R','T','B','-R','-T'])prep(v)
 function surface(t){
   g.drawImage(imgs.B03,-.5,-.5,1921,1081)
   scope(()=>{
    g.globalCompositeOperation='screen'
    for(let [x,y,r,k] of water){
     const z=471+211*y
     const xx=440+(x-.5)*(208+y*286),a=TAU*k+t*(1.4+r*2.66)
     let power=clamp(sin(a)*.6+.42)*(.11+.45*(1-2*Math.abs(.5-x)))
     let length=3+k*16+y*14
     fade(power,()=>line(xx+sin(a)*4,z+sin(a+2)*1.88,xx+sin(a)*4+length,z+sin(a+2.2)*1.88,'#fff5c3',.85+y*1.38))
    }
    fade(.095+.015*sin(t),()=>halo(440,370,420,'#ffdc9a'))
   })
 }
 function coastalGrass(t){
   for(const [k,r,j,u] of grass){
    let x=21+150*j,y=1056+hStep(j),len=88+r*170,lean=u*109+28*k+sin(2*t+.05+u*1.6)*11+sin(4.6*t+u)*2.1
    let topX=x+lean,Y=y-len
    let color=k>.6?'#79514c':'#bb7a46'
    ink('M'+x+' '+y+' Q'+x+' '+(y-len*.73)+' '+topX+' '+Y+' Q'+(x+5)+' '+(y-len*.61)+' '+(x+5)+' '+y+'Z',color)
    if(k<.46)at(topX,Y,52+r*6,1,()=>{
      ink('M-1 1 C5 -41 16 -50 0 -85 Q8 -57 -4 -51 L-3 -46 Q-9 -36 0 3Z',grad(-7,-77,4,0,'#ffd889','#edb45f','#b96c3d'))
      line(-4,-3,3,-68,'#fbc876',1.86)
    })
   }
 }
 function hStep(x){return 66+47*x}
 function shade(x,y,w,h,alpha=1){
   fade(alpha,()=>at(x,y,-1.32,1,()=>{
     g.scale(w,h)
     const v=g.createRadialGradient(0,0,0,0,0,1)
     v.addColorStop(0,'#27152fba');v.addColorStop(.52,'#381b37a0');v.addColorStop(.81,'#59233754');v.addColorStop(1,'#62253700')
     rect(-1,-1,2,2,v)
   }))
 }
 function actor(pose,t){
   const {x,y,z=1,ang=0,v='B',hat=false,scarf=false,blink=0}=pose
   const img=views[v]
   at(x,y,ang,z,()=>{
     const h=278,w=h*img.width/img.height
     g.drawImage(img,-w/2,-h,w,h+1)
     // Hold drawn contour changes on twos. Eye closes under a curved lid.
     if(blink>0){
      const targets=v==='F'?[-39,59]:v==='R'?[122]:v==='-R'?[-122]:[]
      for(let tx of targets){
       let ty=v==='F'?-153:-158
       at(tx,ty,0,1,()=>{
         const u=g.createRadialGradient(0,0,10,0,0,22)
         u.addColorStop(0,'#e4cfc4');u.addColorStop(.44,'#e4cfc4');u.addColorStop(1,'#e4cfc400')
         ell(0,0,22,22,u)
         ink('M-12 -1 Q-2 8 11 -2',null,'#49303d',4.6)
       })
      }
     }
     if(hat)layer.captain(t,v==='B'?0:v==='T'?1:2)
     if(scarf)layer.scarf(t)
   })
 }
 function layout(t,opts={}){
  const K=(...rows)=>track(t,rows),B=(...times)=>win(t,...times),f=phase(t)
  const captain={
   x:K([45,907],[45.56,903],[45.77,924],[46.2,715],[46.36,721],[46.77,549],[47.1,557],[47.38,557],[48.61,569],[49.64,568],[50.25,556],[50.72,565],[51.31,491],[51.63,497],[53.68,497]),
   y:790-9*B(45.76,45.97,46.05,46.2)-8*B(46.33,46.52,46.6,46.77)-7*B(50.69,50.99,51.12,51.3)+1.6*sin(2.3*t+.37),
   v:f<45.25?'B':f<45.48?'T':f<47.71?'R':f<48.12?'T':f<49.86?'B':f<50.17?'T':f<51.51?'R':f<52.58?'T':'R',
   ang:K([45,1.3],[45.45,5],[45.78,7],[46.11,-4],[46.4,4.8],[46.66,-4.2],[47.15,6.4],[47.65,4],[48.49,0],[49.73,-1],[50.41,6.1],[51.2,-3.1],[51.61,2.6],[53.01,3.5],[53.7,3.3]),
   z:.98,hat:true,blink:B(46.07,46.12,46.19,46.26)>.65||B(52.67,52.71,52.83,52.88)>.7
  }
  const hero={
    x:K([45,1296],[45.62,1290],[46.14,1312],[46.94,1318],[47.08,1324],[47.56,1172],[47.76,1178],[48.2,1026],[48.51,1042],[49.64,1043],[50.18,1058],[50.72,1104],[51.32,1029],[51.93,915],[52.17,918],[52.45,939],[52.88,923],[53.8,922]),
    y:790-8*B(47.11,47.33,47.42,47.56)-10*B(47.76,47.94,48.04,48.2)+1.3*sin(2.13*t)-5*B(51.21,51.5,51.61,51.93),
    v:f<45.78?'-T':f<47.79?'-R':f<48.25?'-T':f<49.62?'B':f<49.84?'T':f<51.24?'R':'F',
    ang:K([45,-2],[45.96,-6.6],[46.36,-1],[46.82,-6],[47.06,2],[47.43,-5],[47.73,2.8],[48.18,-4],[48.66,-.38],[49.57,-1.5],[49.91,7.3],[50.19,4],[50.74,11],[51.38,-5],[51.87,-3],[52.5,7.1],[53,3.3],[53.83,4.3]),
    z:1.026,blink:B(46.66,46.72,46.86,46.93)>.55||B(50.49,50.56,50.63,50.71)>.55||B(52.92,52.97,53.15,53.21)>.55
  }
  const guest={
    x:K([49.04,2130],[49.17,2044],[49.56,1909],[49.88,1821],[50.44,1727],[50.64,1738],[51.7,1739],[52.35,1711],[52.72,1708],[53.23,1622],[53.64,1579],[53.95,1573]),
    y:943-4.7*sin(16*t)*B(49.02,49.31,50.12,50.55)-6.7*sin(16*t)*B(52.44,52.87,53.5,53.76)+1.63*sin(2*t),
    v:f<50.1?'-T':f<53.1?'-R':'-T',
    ang:K([49.11,-6],[49.71,-4],[50.13,-6],[50.44,2.5],[51.15,4.2],[52.17,-3],[52.6,1.27],[53.08,-5.5],[53.49,-2.67],[53.8,-4.7])+sin(16*t)*2.2*(B(49,49.31,50.11,50.46)+B(52.47,52.89,53.28,53.63)),
    z:.915,scarf:true,blink:B(51.14,51.2,51.3,51.36)>.5
  }
  const bx=K([45,1524],[46.94,1526],[47.18,1521],[47.71,1396],[47.93,1407],[48.44,1309],[49.95,1309],[50.58,1313],[50.87,1294],[51.19,1237],[51.71,998],[51.99,923],[52.4,924],[52.97,913],[54,912])
  const by=K([45,792],[47.27,791],[47.42,766],[47.71,791],[47.91,790],[48.1,765],[48.39,790],[50.6,790],[50.78,785],[51.05,761],[51.57,783],[51.91,802],[52.23,797],[52.49,801],[53.95,800])
  const bagX=t<49?Math.min(bx,hero.x+266):bx
  const br=K([45,-4],[47.09,-4],[47.32,-12],[47.68,3.4],[47.92,-2],[48.15,-7],[48.52,1],[48.87,-1.1],[50.58,-1],[50.91,-14],[51.24,-8],[51.83,6.6],[52.15,-2],[52.56,.89],[53.1,-2],[54,-1])
  const action=B(50.05,50.52,52.04,52.15),pull=ramp(t,50.44,51.97)
  const bscale=.944+.033*pull
  return {captain,hero,guest,bag:{x:bagX,y:by,rot:br,z:bscale,action,pull}}
 }
 function render(t,opts={}){
   const K=(...rows)=>track(t,rows),B=(...times)=>win(t,...times)
   const {captain:c,hero:m,guest:h,bag:b}=layout(t)
   const closer=t>=49,z=closer?1.143+.032*ramp(t,49.38,53.74):1
   scope(()=>{
     if(closer){g.translate(1920,812);g.scale(z,z);g.translate(-1920,-812)}
     surface(t)
     // Contact shadows occupy only the plane the object actually rests on.
     clip('M267 754 L1551 754 L1627 809 L204 809Z',()=>{
       shade(c.x+13,782,226,34,.92);shade(m.x+15,782,231,35,.93)
       shade(b.x+16,788,143,26,.74- .58*b.action)
       shade(c.x,789,145,14,.79);shade(m.x,789,155,14,.79)
       shade(b.x,790,99,13,.71*(1-b.action))
     })
     actor(c,t)
     const invite1=B(46.54,46.98,47.21,47.54)
     if(invite1>.01){
       const px=c.x+119+15*invite1,py=c.y-83
       const ex=px+17+57*invite1,ey=py+invite1*(42+22*B(46.95,47.06,47.12,47.27))
       shade(ex-12,788,61,9,.59*invite1)
       layer.paw(t,px,py,ex,ey,.94)
     }
     actor(m,t)
     const snug=ramp(t,51.22,51.8)
     // The inside arm reaches from behind the bag into view only after the turn.
     if(snug>.01)fade(snug,()=>ell(b.x-7,b.y-48,95,52,'#60204334',b.rot))
     const upright=ramp(t,50.88,51.36)
     layer.strap(t,b.x,b.y+14*upright,b.rot,b.z,b.action)
     layer.bag(t,b.x,b.y,b.rot,b.z,b.action)
     const first=B(47.11,47.33,48.27,48.55)
     if(first>.02){
       const px=m.x+123,py=m.y-86
       const targetX=Math.min(px+97,b.x-69),targetY=b.y-83
       layer.paw(t,px,py,mix(px+25,targetX,first),mix(py+12,targetY,first),.91)
     }
     if(t>=51.46){
       const show=ramp(t,51.46,51.82),px=m.x-109,py=m.y-90
       layer.paw(t,px,py,mix(px+21,b.x-64,show),mix(py+25,b.y-78,show),.91)
     }
     if(t>=50.18){
       const reach=ramp(t,50.18,50.56),hug=ramp(t,51.02,51.78)
       const invite=B(52.03,52.39,53.54,53.89)
       let px=m.x+118,py=m.y-88
       let ex=mix(px+31,Math.min(px+97,b.x-61+132*hug),reach)
       let ey=mix(py+9,b.y-83+11*hug,reach)
       px+=invite*17;py+=invite*7
       ex=mix(ex,px+83,invite)
       ey=mix(ey,py+39+20*B(52.30,52.46,52.52,52.71)-9*B(52.67,52.79,52.82,52.96)+17*B(52.86,53.05,53.12,53.32),invite)
       shade(ex,789,67,10,.65*invite)
       layer.paw(t,px,py,ex,ey,.98)
     }
     if(closer){
       shade(h.x+34,939,193,24,.85);shade(h.x+7,943,101,13,.7)
       actor(h,t)
     }
     coastalGrass(t)
     // Warm light bleeding from behind the fine backlit edge, no exposure change to the white fur.
     scope(()=>{
        g.globalCompositeOperation='screen'
        fade(.13+.023*sin(3*t),()=>halo(403,539,337,'#ffaf5a'))
        fade(.026,()=>halo(673,870,820,'#ffa958'))
     })
   })
 }
 return {render,layout,views}
}
module.exports={makeCoast}
