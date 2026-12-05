import * as T from 'three';

export const homes=[
 {id:'cottage',name:'Heritage Cottage',price:0,description:'A single gable and a brick chimney.'},
 {id:'coastal',name:'Coastal Bungalow',price:1450,description:'A low roof, a covered porch and white columns.'},
 {id:'lodge',name:'Fairway Lodge',price:2300,description:'A steep roof and twin timber-trimmed dormers.'}
];
const renovations=[
 {id:'shutters',name:'Window shutters',price:180,description:'Dark green shutters on the front windows.'},
 {id:'boxes',name:'Flower boxes',price:240,description:'Timber planters with flowering shrubs.'},
 {id:'oak',name:'Parquet floor',price:420,description:'A patterned oak floor inside your home.'}
];
const paints=[
 {id:'linen',name:'Warm linen',color:'#dfd1b6'}, {id:'sage',name:'Garden sage',color:'#9fad91'},
 {id:'blue',name:'Harbour blue',color:'#849fb0'}, {id:'rose',name:'Terracotta',color:'#c48c71'}
].map(p=>({...p,price:85,description:'Exterior paint'}));
const sections={Homes:homes,Renovations:renovations,Paint:paints};
const read=s=>({home:'cottage',paint:'linen',owned:{cottage:true},upgrades:{},...s.realty});
function houseParts(style,paint,upgrades,modelDoor){
 const parts=[],wall=(paints.find(p=>p.id===paint)||paints[0]).color;
 function prism(profile,z,d,color){
  const n=profile.length,vertices=[];
  for(const dz of [-d/2,d/2])for(const [x,y] of profile)vertices.push([x,y,z+dz]);
  const face=[...profile.keys()],faces=[face.slice().reverse(),face.map(i=>i+n)];
  for(let i=0;i<n;i++){const j=(i+1)%n;faces.push([i,j,j+n,i+n])}
  parts.push({vertices,faces,color});
 }
 function box(x,y,z,w,h,d,c){prism([[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]],z,d,c)}
 const eave=3.8,rise=style==='lodge'?3.3:style==='coastal'?1.25:2.15,roof=style==='coastal'?'#657777':'#4c504b',trim='#f3e8d4',wood='#755a45';
 box(0,0,-4.9,10,eave,.2,wall);for(const side of [-1,1]){
  box(side*4.9,0,0,.2,eave,10,wall);box(side*2.97,0,4.91,4.06,eave,.18,wall);
 }
 box(0,2.68,4.91,1.9,eave-2.68,.18,wall);
 prism([[-5,eave],[5,eave],[0,eave+rise]],0,9.98,wall);
 prism([[-5.4,eave-.12],[0,eave+rise+.16],[5.4,eave-.12],[5.4,eave+.10],[0,eave+rise+.38],[-5.4,eave+.10]],0,10.7,roof);
 if(modelDoor)box(0,0,5.04,1.78,2.65,.12,wood);
 for(const x of [-3,3]){
  box(x,1.06,5.04,2.2,1.65,.16,trim);box(x,1.16,5.15,1.99,1.45,.07,'#73939a');box(x,1.16,5.20,.09,1.46,.05,trim);
  if(upgrades.shutters)for(const side of [-1,1])box(x+side*1.3,1.07,5.1,.35,1.62,.13,'#354e40');
  if(upgrades.boxes){box(x,.77,5.28,2.3,.36,.46,wood);for(let i=0;i<7;i++)box(x+(i-3)*.29,1.13,5.3,.28,.13+(i%2)*.07,.29,i%2?'#b97479':'#648052')}
 }
 if(style==='coastal'){box(0,3.12,5.83,9.3,.23,2.05,roof);for(const x of [-4.25,-1.55,1.55,4.25])box(x,0,6.62,.19,3.12,.19,trim)}
 if(style==='lodge')for(const x of [-2.65,2.65]){
  box(x,4.05,3.5,1.65,1.3,2.7,wall);box(x,4.28,4.89,1.12,.85,.1,'#759296');
  prism([[x-1.05,5.35],[x+1.05,5.35],[x,6.28]],3.6,3.1,roof);
 }
 if(style==='cottage')box(-3.3,4.15,-2.6,.88,2.1,.9,'#a77a60');
 return parts;
}
export function houseModel(style,paint,upgrades={},modelDoor=true){
 const group=new T.Group(),materials=new Map();
 for(const {vertices,faces,color} of houseParts(style,paint,upgrades,modelDoor)){
  const coords=[];for(const face of faces){
   // Triangulate concave as well as convex profiles (including the gabled roof).
   const a=vertices[face[0]],flat=face.every(i=>vertices[i][2]===a[2]);
   const triangles=flat?T.ShapeUtils.triangulateShape(face.map(i=>new T.Vector2(vertices[i][0],vertices[i][1])),[]):[[0,1,2],[0,2,3]];
   for(const tri of triangles)for(const j of tri)coords.push(...vertices[face[j]]);
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3));geometry.computeVertexNormals();
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.84}));
  const mesh=new T.Mesh(geometry,materials.get(color));mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
 }
 return group;
}
function parquet(g,w,h){
 g.fillStyle='#ae815a';g.fillRect(0,0,w,h);
 for(let row=0;row<4;row++)for(let col=0;col<4;col++)for(let k=0;k<4;k++){
  g.fillStyle=['#bd946b','#a47a55','#c59c72','#b68b62'][(k+col+row)%4];
  const x=col*w/4,y=row*h/4;
  if((row+col)%2)g.fillRect(x+k*w/16,y,w/16-1,h/4-1);else g.fillRect(x,y+k*h/16,w/4-1,h/16-1);
 }
}
export function parquetTexture(){
 const c=document.createElement('canvas');c.width=c.height=256;parquet(c.getContext('2d'),256,256);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(3,3);return map;
}
export function listingPicture(style,paint,upgrades={},floor=false){
 const c=document.createElement('canvas');c.width=440;c.height=240;const g=c.getContext('2d');
 if(floor){parquet(g,440,240);return c}
 g.fillStyle='#e9e4d7';g.fillRect(0,0,440,240);g.fillStyle='#bbc6aa';g.fillRect(0,172,440,68);
 const faces=[];
 for(const part of houseParts(style,paint,upgrades,true))for(const face of part.faces){
  const points=face.map(i=>part.vertices[i]),depth=points.reduce((d,[x,y,z])=>d+.36*x+.22*y+z,0)/points.length;
  faces.push({points,depth,color:part.color});
 }
 for(const {points,color} of faces.sort((a,b)=>a.depth-b.depth)){
  g.beginPath();points.forEach(([x,y,z],i)=>g[i?'lineTo':'moveTo'](220+22*x-8*z,185-22*y+4*z+1.6*x));g.closePath();g.fillStyle=color;g.fill();g.strokeStyle='rgba(49,43,29,.15)';g.lineWidth=.7;g.stroke();
 }
 return c;
}
export function setupRealty(town,save,refresh){
 const dialog=document.getElementById('realtyDialog'),body=document.getElementById('realtyBody'),tabs=document.getElementById('realtyTabs'),notice=document.getElementById('realtyNotice');
 let current='Homes',busy=false,previous;
 function apply(){
  const s=read(save.state),model=houseModel(s.home,s.paint,s.upgrades,false);
  if(previous){previous.removeFromParent();const materials=new Set();previous.traverse(m=>{if(m.isMesh){m.geometry.dispose();materials.add(m.material)}});materials.forEach(m=>m.dispose())}
  previous=model;town.homeShell.add(model);town.parquet.visible=!!s.upgrades.oak;
 }
 function active(s,id){return current==='Homes'?s.home===id:current==='Paint'?s.paint===id:!!s.upgrades[id]}
 function cost(s,item){return current==='Homes'&&s.owned[item.id]?0:item.price}
 function render(){
  const s=read(save.state);body.replaceChildren();document.getElementById('realtyBalance').textContent=(save.state.wallet?.credits||0)+' coins';
  for(const b of tabs.children){b.setAttribute('aria-pressed',String(b.textContent===current));b.disabled=busy}
  for(const item of sections[current]){
   const card=document.createElement('article'),title=document.createElement('h3'),desc=document.createElement('p'),button=document.createElement('button');
   const image=listingPicture(current==='Homes'?item.id:s.home,current==='Paint'?item.id:s.paint,current==='Renovations'?{...s.upgrades,[item.id]:true}:s.upgrades,item.id==='oak');
   image.setAttribute('role','img');image.setAttribute('aria-label',item.name+' preview');title.textContent=item.name;desc.textContent=item.description;
   const price=cost(s,item);button.disabled=busy||active(s,item.id);button.textContent=active(s,item.id)?(current==='Renovations'?'Installed':'Current'):price?(current==='Homes'?'Buy home':current==='Paint'?'Paint home':'Install')+' · '+price+' coins':'Move in · Owned';
   button.onclick=async()=>{
    if(busy||town.area.id!=='realty')return;busy=true;render();
    try{await save.update(state=>{
     const next=read(state);if(active(next,item.id))return;
     const amount=cost(next,item);if((state.wallet?.credits||0)<amount)throw Error('You need '+amount+' coins.');
     if(amount)state.wallet.credits-=amount;
     if(current==='Homes'){next.owned[item.id]=true;next.home=item.id}
     else if(current==='Paint')next.paint=item.id;else next.upgrades[item.id]=true;
     state.realty=next;
    });apply();refresh();notice.textContent=item.name+' applied to your home.'}catch(e){notice.textContent=e.message}finally{busy=false;render()}
   };
   card.append(image,title,desc,button);body.append(card);
  }
 }
 for(const tab of Object.keys(sections)){const b=document.createElement('button');b.textContent=tab;b.onclick=()=>{if(!busy){current=tab;notice.textContent='';render()}};tabs.append(b)}
 apply();return {open(tab='Homes'){if(busy||town.area.id!=='realty')return;current=tab;notice.textContent='';render();if(!dialog.open)dialog.showModal()}};
}
