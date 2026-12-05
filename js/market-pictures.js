import {foodShape,markerSymbols} from './market-catalog.js?v=aisles2';
import {postcard} from './market-visuals.js?v=aisles2';
const pictures=new Map();
function illustrate(item){
 const canvas=document.createElement('canvas');canvas.width=236;canvas.height=154;
 const c=canvas.getContext('2d'),ink='#4d493d',cream='#fff4cc';
 function poly(points,fill){c.fillStyle=fill;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
 function oval(x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.fill()}
 const bg=c.createLinearGradient(0,0,236,154);bg.addColorStop(0,'#faf5e9');bg.addColorStop(1,'#d6ccba');c.fillStyle=bg;c.fillRect(0,0,236,154);
 oval(120,124,65,7,'#c4b9a5');const color=item.color;
 if(item.slot==='card'){
  const tex=postcard(item);c.translate(118,77);c.rotate(-.055);c.drawImage(tex.image,-98,-61,196,122);tex.dispose();
 }else if(item.slot==='tee'){
  c.translate(119,75);c.rotate(-.09);c.fillStyle='#d1b895';c.fillRect(-69,-52,138,108);c.fillStyle='#ede2c8';c.fillRect(-64,-48,128,98);
  for(let i=-2;i<=2;i++){const x=i*23;poly([[x-8,-22],[x+8,-22],[x+3,-10],[x+2,31],[x,42],[x-2,31],[x-3,-10]],color);oval(x,-22,8,3,ink);oval(x,-23,6,2,color)}
  c.fillStyle='#304638';c.fillRect(-69,-52,138,14);oval(0,-45,6,2,'#eee4cf');
 }else if(item.slot==='marker'){
  oval(118,82,49,43,'#897348');oval(118,77,49,43,'#bca875');oval(118,77,44,38,color);c.textAlign='center';c.textBaseline='middle';c.font='bold 55px Georgia';c.fillStyle=cream;c.fillText(markerSymbols[item.id],118,78);
 }else if(item.slot==='towel'){
  poly([[52,92],[130,53],[191,66],[191,96],[113,128],[52,115]],'#807c70');poly([[52,87],[133,45],[190,63],[111,105]],color);poly([[52,87],[111,105],[111,123],[52,108]],color);poly([[111,105],[190,63],[190,86],[111,123]],color);
  for(const d of [0,6,12])poly([[66+d,80-d*.5],[69+d,79-d*.5],[128+d,96-d*.5],[125+d,98-d*.5]],cream);
  for(const y of [108,114])poly([[112,y],[187,y-38],[187,y-36],[112,y+2]],'#ffffff60');
 }else{
  const kind=foodShape(item.id);
  if(kind==='drink'){
   poly([[82,52],[155,52],[146,121],[94,121]],color);oval(120,119,26,5,color);oval(118,51,37,9,'#eee9da');oval(118,50,31,6,color);poly([[132,51],[137,51],[147,22],[142,21]],'#648166');poly([[89,66],[94,68],[99,106],[96,105]],'#fff8');
  }else if(kind==='sandwich'){
   for(const [y,fill] of [[91,'#ae793d'],[85,'#e6c07d'],[77,color],[72,'#61854c'],[66,'#e5c686']])poly([[49,y],[116,y-26],[185,y+1],[117,y+28]],fill);
   for(let i=0;i<12;i++)oval(87+(i*19)%58,57+(i*7)%18,2,1,'#bb955d');
  }else if(kind==='apple'){oval(105,85,29,36,color);oval(129,83,30,38,color);poly([[116,55],[121,55],[130,32],[125,31]],'#735135');oval(106,45,14,6,'#69844d');oval(95,73,4,10,'#f4b19a')}
  else{oval(118,86,53,36,'#986633');oval(118,80,54,36,color);for(let i=0;i<12;i++)oval(118+Math.cos(i*2.4)*Math.sqrt(i)*12,80+Math.sin(i*2.4)*Math.sqrt(i)*8,4,3,'#5c392b')}
 }
 return canvas.toDataURL();
}
export function productPicture(item){
 if(!pictures.has(item.id))pictures.set(item.id,illustrate(item));
 const img=document.createElement('img');img.src=pictures.get(item.id);img.width=118;img.height=77;img.alt='';return img;
}
