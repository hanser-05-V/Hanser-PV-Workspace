/* Original 2D cel exposure + compositing. All time values are absolute seconds in the original film. */
const {createCanvas,loadImage,Path2D,GlobalFonts}=require('@napi-rs/canvas')
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'../..')
const cues=JSON.parse(fs.readFileSync(path.resolve(root,'技术/音轨/cues.json'),'utf8')).beats
const lip=JSON.parse(fs.readFileSync(path.resolve(root,'技术/音轨/lip.json'),'utf8'))
const PI=Math.PI,TAU=PI*2,rad=PI/180,{cos,sin,exp,sqrt,atan2,abs}=Math
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x)),mix=(x,y,w)=>x+(y-x)*w
function ease(v){return v<=0?0:v>=1?1:v*v*(3-2*v)}
function ramp(t,x,y){return ease((t-x)/(y-x))}
const win=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))
function track(t,keys){
 if(t<=keys[0][0])return keys[0][1]
 for(let i=1;i<keys.length;i++){
  const [t2,v2]=keys[i],[t1,v1]=keys[i-1]
  if(t<t2)return mix(v1,v2,ramp(t,t1,t2))
 }
 return keys.at(-1)[1]
}
const pulse=(t,start,f,d)=>t<start?0:Math.sin(f*(t-start))*Math.exp(-(t-start)*d)
function seeded(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function pen(context){
 const g=context
 function scope(fn){g.save();fn();g.restore()}
 function fade(a,fn){if(a<.001)return;scope(()=>{g.globalAlpha*=clamp(a);fn()})}
 function at(x,y,rot,z,fn){scope(()=>{g.translate(x,y);g.rotate(rot*rad);g.scale(z,z);fn()})}
 function stroke(path,co,w=1){g.strokeStyle=co;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(path)}
 function path(p,f,c,w){const a=typeof p==='string'?new Path2D(p):p;if(f){g.fillStyle=f;g.fill(a)} if(c)stroke(a,c,w);return a}
 function ell(x,y,a,b,f,r=0,c,w=1){const p=new Path2D;p.ellipse(x,y,a,b,r*rad,0,TAU);path(p,f,c,w);return p}
 function line(x,y,X,Y,col,w=1){const p=new Path2D;p.moveTo(x,y);p.lineTo(X,Y);stroke(p,col,w)}
 function rect(x,y,w,h,co){g.fillStyle=co;g.fillRect(x,y,w,h)}
 function grad(x,y,X,Y,...stops){const p=g.createLinearGradient(x,y,X,Y);stops.forEach((c,i)=>p.addColorStop(i/(stops.length-1),c));return p}
 function halo(x,y,r,c){const p=g.createRadialGradient(x,y,0,x,y,r);p.addColorStop(0,c);p.addColorStop(1,c.substring(0,7)+'00');rect(x-r,y-r,2*r,2*r,p)}
 function clip(p,fn){scope(()=>{g.clip(typeof p==='string'?new Path2D(p):p);fn()})}
 function label(txt,x,y,size,co,align='center',bold=500,font='Microsoft YaHei',edge=null){
  g.font=bold+' '+size+'px "'+font+'",sans-serif';g.textAlign=align;g.textBaseline='middle'
  if(edge){g.strokeStyle=edge;g.lineWidth=Math.max(2,size*.084);g.lineJoin='round';g.strokeText(txt,x,y)}
  g.fillStyle=co;g.fillText(txt,x,y)
 }
 return {g,scope,fade,at,path,ell,line,grad,rect,halo,clip,label}
}
async function assets(names){
 const out={}
 for(const name of names)out[name]=await loadImage(path.join(root,'原画',name+'.png'))
 return out
}
const getCue=t=>cues.find(v=>v.start<=t&&t<v.end)||cues.at(-1)
const phase=(t,step=2)=>Math.floor(t*24/step+.00001)*step/24
module.exports={root,createCanvas,loadImage,Path2D,pen,cues,lip,PI,TAU,rad,cos,sin,exp,sqrt,atan2,abs,clamp,mix,ease,ramp,win,track,pulse,seeded,assets,getCue,phase}
