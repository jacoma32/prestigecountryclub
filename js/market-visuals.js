import * as T from 'three';
import {marketItem,courseOf,foodShape,markerSymbols} from './market-catalog.js?v=foodpowers1';

function shape(geo,color,x,y,z){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.84}));m.position.set(x,y,z);return m;
}
export function snackModel(item){
 const g=new T.Group();
 const kind=foodShape(item.id);
 if(kind==='apple'){
  g.add(shape(new T.SphereGeometry(.069,16,12),item.color,0,.04,0),shape(new T.CylinderGeometry(.005,.006,.035,6),'#735135',0,.113,0));
 }else if(kind==='cookie'){
  g.add(shape(new T.CylinderGeometry(.078,.078,.027,24),item.color,0,0,0));
  for(let n=0;n<7;n++)g.add(shape(new T.SphereGeometry(.009,7,5),'#4e352b',.045*Math.cos(n),.014,.049*Math.sin(n)));
 }else if(kind==='sandwich'){
  for(const [y,c,h] of [[0,'#d9a55c',.035],[.027,'#739c4e',.024],[.046,item.id==='garden'?'#57824d':item.id==='turkey'?'#e2b260':'#b95243',.024],[.072,'#e4b678',.035]])
   g.add(shape(new T.BoxGeometry(.17,h,.14),c,0,y,0));
 }else{
  g.add(shape(new T.CylinderGeometry(.055,.039,.17,14),item.color,0,.04,0),shape(new T.CylinderGeometry(.06,.06,.014,14),'#f0e7cc',0,.133,0),shape(new T.CylinderGeometry(.006,.006,.085,8),'#dadac5',.015,.174,0));
 }
 return g;
}
function printedSurface(w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;paint(canvas.getContext('2d'));
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;return texture;
}
export function postcard(item){
 return printedSurface(420,260,c=>{
  const palettes={royal:['#cadcdc','#769855','#416844'],ocean:['#c3dce0','#6ba8bc','#c8b67e'],summit:['#bfced6','#737e93','#34584d'],misty:['#d8d0dd','#9991a5','#586961'],dunes:['#efce97','#cf9961','#ad774b']};
  const [sky,hill,land]=palettes[courseOf(item.id)];c.fillStyle='#f7ebcf';c.fillRect(0,0,420,260);c.fillStyle=item.id.endsWith('-sky')?'#e5ae90':sky;c.fillRect(12,12,396,184);if(item.id.endsWith('-sky')){c.fillStyle='#ffe9b4';c.beginPath();c.arc(312,76,23,0,Math.PI*2);c.fill()}
  c.fillStyle=hill;c.beginPath();c.moveTo(12,120);
  if(['summit','misty'].includes(courseOf(item.id))){for(const [x,y] of [[90,47],[132,94],[209,34],[260,101],[325,64],[408,122]])c.lineTo(x,y)}
  else{c.bezierCurveTo(141,48,242,152,408,92)}
  c.lineTo(408,196);c.lineTo(12,196);c.fill();c.fillStyle=land;c.beginPath();c.moveTo(12,156);c.bezierCurveTo(136,100,260,213,408,135);c.lineTo(408,196);c.lineTo(12,196);c.fill();
  c.fillStyle='#443e32';c.fillRect(280,88,3,61);c.fillStyle='#fff9e4';c.beginPath();c.moveTo(283,88);c.lineTo(311,96);c.lineTo(283,104);c.fill();c.fillStyle='#263f34';c.font='bold 25px Georgia';c.fillText(item.name,16,232);
 });
}
export function syncMarketGear(game,town,selected,custom){
 const tee=marketItem(selected.tee),towel=marketItem(selected.towel);
 const drawn=selected.marker==='custom'&&custom?.art?custom.art:null;
 const marker=drawn?{id:'custom:'+drawn.length+drawn.slice(-24),custom:drawn}:marketItem(selected.marker)||{id:'standard',color:'#9b8769'};
 game.tee.children[0].material.color.set(tee?.color||0xe0b480);
 if(!game.marketTowel){
  const cloth=new T.PlaneGeometry(.22,.39,10,8),pos=cloth.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setZ(i,.022*Math.cos(pos.getX(i)*62)+.018*pos.getY(i));cloth.computeVertexNormals();
  const m=new T.MeshStandardMaterial({side:T.DoubleSide});m.map=printedSurface(64,128,c=>{c.fillStyle='white';c.fillRect(0,0,64,128);c.fillStyle='#b6b6b6';for(const y of [100,107,114])c.fillRect(0,y,64,3)});
  game.marketTowel=new T.Mesh(cloth,m);game.marketTowel.position.set(.13,.47,.18);game.marketTowel.rotation.y=.5;game.bag.add(game.marketTowel);
 }
 game.marketTowel.visible=!!towel;if(towel)game.marketTowel.material.color.set(towel.color);
 if(game.marketMarkerId!==marker?.id){
  game.marketMarker?.material.map.dispose();game.marketMarker?.material.dispose();game.marketMarker?.geometry.dispose();game.marketMarker?.removeFromParent();
  game.marketMarker=null;game.marketMarkerId=marker?.id;
  if(marker){
   const map=printedSurface(96,96,marker.custom?()=>{}:c=>{c.fillStyle=marker.color;c.fillRect(0,0,96,96);c.strokeStyle='#fff6cb';c.lineWidth=4;c.beginPath();c.arc(48,48,41,0,Math.PI*2);c.stroke();c.fillStyle='#fff6cb';c.font='bold 56px Georgia';c.textAlign='center';c.fillText(markerSymbols[marker.id]||"•",48,66)});
   if(marker.custom){
    const image=new Image();image.onload=()=>{const c=map.image.getContext('2d');c.clearRect(0,0,96,96);c.save();c.beginPath();c.arc(48,48,47,0,Math.PI*2);c.clip();c.drawImage(image,0,0,96,96);c.restore();map.needsUpdate=true};image.src=marker.custom;
   }
   game.marketMarker=new T.Mesh(new T.CircleGeometry(.075,32),new T.MeshBasicMaterial({map,depthTest:false,transparent:!!marker.custom}));game.marketMarker.renderOrder=53;game.marketMarker.rotation.x=-Math.PI/2;game.marketMarker.visible=false;game.scene.add(game.marketMarker);
  }
 }
}
