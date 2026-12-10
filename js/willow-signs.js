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
export function paintedSign(group,id,x,y,z,width,text){
 const height=width*signRatio;
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=217;
 const g=canvas.getContext('2d');g.fillStyle='#2a3b34';g.fillRect(0,0,1024,217);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 const m=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,toneMapped:false,side:T.DoubleSide}));
 m.position.set(x,y,z);group.add(m);
 loader.load(href(id),art=>{
  const c=document.createElement('canvas');c.width=art.image.width;c.height=art.image.height;
  const ctx=c.getContext('2d');ctx.drawImage(art.image,0,0);
  if(blank.has(id)&&text)lettering(ctx,c.width,c.height,text);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  m.material.map=tex;m.material.needsUpdate=true;map.dispose();art.dispose();
 });
 return m;
}
// Which blank board suits a brand: irons, polo and cap, golf balls or a golf bag.
export function boardFor(stock){
 const count={};for(const i of stock)count[i.slot]=(count[i.slot]||0)+1;
 const top=Object.entries(count).sort((a,b)=>b[1]-a[1])[0]?.[0];
 return top==='ball'?'balls':top==='bag'?'bag':top==='shirt'||top==='hat'?'polo':'club';
}
