import * as T from 'three';
// Painted Willow Creek signs from assets/willow-signs. Blank boards get their lettering printed on top.
const loader=new T.TextureLoader();
const href=id=>new URL('../assets/willow-signs/'+id+'.webp?v=signs1',import.meta.url).href;
export const signRatio=217/1024;
const blank=new Set(['club','polo','balls','bag']);
export function lettering(g,w,h,text){
 const words=String(text).toUpperCase().split(' ');
 const lines=words.length>2&&text.length>14?[words.slice(0,Math.ceil(words.length/2)).join(' '),words.slice(Math.ceil(words.length/2)).join(' ')]:[words.join(' ')];
 const x0=370,x1=w-70,cx=(x0+x1)/2,maxW=x1-x0;
 let size=lines.length>1?92:104;
 g.textAlign='center';g.textBaseline='middle';
 const fit=()=>{g.font='bold '+size+'px Georgia, "Times New Roman", serif';return Math.max(...lines.map(l=>g.measureText(l).width))};
 while(fit()>maxW&&size>30)size-=2;
 const gap=size*1.06,top=h/2-(lines.length-1)*gap/2;
 lines.forEach((line,i)=>{
  const y=top+i*gap;
  g.lineJoin='round';g.lineWidth=size*.12;g.strokeStyle='rgba(30,16,8,.85)';g.strokeText(line,cx,y+3);
  g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=8;g.shadowOffsetY=4;
  g.fillStyle='#f4e7c3';g.fillText(line,cx,y);
  g.shadowColor='transparent';g.lineWidth=2;g.strokeStyle='#caa65f';g.strokeText(line,cx,y);
 });
}

// Different emblems for different boards. The irons are cleared away and a new picture is painted in their place.
let logoImage=null;
function getLogo(done){
 if(logoImage?.complete&&logoImage.naturalWidth)return done(logoImage);
 if(!logoImage){logoImage=new Image();logoImage.src=new URL('../assets/prestige-logo.webp?v=logo1',import.meta.url).href}
 logoImage.addEventListener('load',()=>done(logoImage),{once:true});logoImage.addEventListener('error',()=>done(null),{once:true});
}
function coinStack(g,x,y,count,r){
 const th=r*.34;
 for(let i=0;i<count;i++){
  const cy=y-i*th;
  g.fillStyle='#8a6620';g.beginPath();g.ellipse(x,cy+th*.55,r,r*.42,0,0,Math.PI*2);g.fill();
  g.fillStyle='#b98d2c';g.fillRect(x-r,cy-th*.1,r*2,th*.7);
  g.fillStyle='#b98d2c';g.beginPath();g.ellipse(x,cy+th*.6,r,r*.42,0,0,Math.PI);g.fill();
  const top=g.createLinearGradient(x-r,cy,x+r,cy);top.addColorStop(0,'#e8c25e');top.addColorStop(.45,'#fff1a8');top.addColorStop(1,'#c99a34');
  g.fillStyle=top;g.beginPath();g.ellipse(x,cy-th*.1,r,r*.42,0,0,Math.PI*2);g.fill();
  g.strokeStyle='#8a6620';g.lineWidth=1.4;g.stroke();
  g.strokeStyle='rgba(138,102,32,.55)';g.beginPath();g.ellipse(x,cy-th*.1,r*.68,r*.28,0,0,Math.PI*2);g.stroke();
 }
}
const emblems={
 coins(g,w,h){
  g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=8;g.shadowOffsetY=4;
  coinStack(g,90,h-34,7,44);coinStack(g,170,h-26,4,40);coinStack(g,246,h-34,9,40);coinStack(g,298,h-24,3,30);
  g.restore();
  g.save();g.translate(150,62);g.rotate(-.35);
  const face=g.createRadialGradient(-6,-6,4,0,0,36);face.addColorStop(0,'#fff1a8');face.addColorStop(1,'#c99a34');
  g.fillStyle=face;g.beginPath();g.ellipse(0,0,34,34,0,0,Math.PI*2);g.fill();g.strokeStyle='#8a6620';g.lineWidth=3;g.stroke();
  g.lineWidth=1.5;g.beginPath();g.ellipse(0,0,25,25,0,0,Math.PI*2);g.stroke();
  g.fillStyle='#8a6620';g.font='bold 34px Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillText('P',0,2);g.restore();
 },
 flag(g,w,h){
  g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=8;g.shadowOffsetY=4;
  g.fillStyle='#4e7d3c';g.beginPath();g.ellipse(170,h-28,128,30,0,0,Math.PI*2);g.fill();
  g.fillStyle='#6fa150';g.beginPath();g.ellipse(170,h-34,112,22,0,0,Math.PI*2);g.fill();
  g.fillStyle='#d9d4c3';g.fillRect(166,26,5,h-62);
  g.fillStyle='#d6a636';g.beginPath();g.moveTo(171,28);g.lineTo(250,48);g.lineTo(171,70);g.closePath();g.fill();
  g.strokeStyle='#8a6620';g.lineWidth=2;g.stroke();
  g.fillStyle='#fffbea';g.beginPath();g.arc(120,h-44,14,0,Math.PI*2);g.fill();g.strokeStyle='#bdb59c';g.lineWidth=1.5;g.stroke();
  g.restore();
 },
 logo(g,w,h,img){
  if(!img)return;
  const size=h-12;g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=8;g.shadowOffsetY=3;
  g.drawImage(img,24,6,size,size);g.restore();
 }
};
export function emblemBoard(g,w,h,kind,done){
 // Cover the emblem with a patch of bare board from the right, keeping the gold border.
 g.drawImage(g.canvas,420,16,300,h-32,26,16,300,h-32);
 const finish=img=>{emblems[kind]?.(g,w,h,img);done()};
 kind==='logo'?getLogo(finish):finish();
}
export function paintedSign(group,id,x,y,z,width,text,emblem){
 const height=width*signRatio;
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=217;
 const g=canvas.getContext('2d');g.fillStyle='#2a3b34';g.fillRect(0,0,1024,217);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 const m=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,toneMapped:false,side:T.DoubleSide}));
 m.position.set(x,y,z);group.add(m);
 loader.load(href(id),art=>{
  const c=document.createElement('canvas');c.width=art.image.width;c.height=art.image.height;
  const ctx=c.getContext('2d');ctx.drawImage(art.image,0,0);
  const apply=()=>{
   if(blank.has(id)&&text)lettering(ctx,c.width,c.height,text);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
   m.material.map=tex;m.material.needsUpdate=true;map.dispose();art.dispose();
  };
  if(emblem&&blank.has(id))emblemBoard(ctx,c.width,c.height,emblem,apply);else apply();
 });
 return m;
}
// Which blank board suits a brand: irons, polo and cap, golf balls or a golf bag.
export function boardFor(stock){
 const count={};for(const i of stock)count[i.slot]=(count[i.slot]||0)+1;
 const top=Object.entries(count).sort((a,b)=>b[1]-a[1])[0]?.[0];
 return top==='ball'?'balls':top==='bag'?'bag':top==='shirt'||top==='hat'?'polo':'club';
}
