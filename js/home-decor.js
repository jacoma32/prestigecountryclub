import {furnishings,furnitureModel,footprint,fits} from './furniture.js';
const byId=id=>furnishings.find(f=>f.id===id);
export function setupDecor(town,save,page,refresh){
 const home=town.areas.home,base=[...home.blocks],placed=[],dialog=document.getElementById('decorDialog'),body=document.getElementById('decorBody');
 const at=id=>town.area.id===id&&page()==='home';
 const stock=()=>save.state.furniture||{};
 const area=[-5.9,5.9,-4.8,4.65],reserved=[[-1.05,1.05,2.5,5],[-.72,.72,-4.85,-3.45],[2.48,3.55,-1.26,-.52],[1.34,1.96,-2.33,-1.67],[4.04,4.66,-2.33,-1.67]];
 function obstacles(all,skip){
  const x=town.location.x,z=town.location.z;
  const shapes=[...base,...reserved,[x-.33,x+.33,z-.33,z+.33]];
  for(const [id,p] of Object.entries(all))if(id!==skip&&p.spot&&byId(p.type))shapes.push(footprint(byId(p.type),...p.spot));
  return shapes;
 }
 function sync(){
  for(const m of placed)m.removeFromParent();placed.length=0;home.blocks=[...base];
  for(const p of Object.values(stock())){
   const item=byId(p.type);if(!item||!p.spot)continue;const [x,z,q]=p.spot,m=furnitureModel(item);m.position.set(x,0,z);m.rotation.y=q*Math.PI/2;home.group.add(m);placed.push(m);
   if(item.kind!=='rug')home.blocks.push(footprint(item,x,z,q));
  }
 }
 function node(tag,text){const e=document.createElement(tag);if(text)e.textContent=text;return e}
 function productPicture(item){
  const image=node('img');image.src='./assets/furniture/'+item.id+'.webp';
  image.width=360;image.height=220;image.alt=item.name;image.className='furniture-picture';return image;
 }
 let busy=false;
 function shop(selected){
  if(!at('furniture'))return;
  body.replaceChildren();document.getElementById('decorTitle').textContent='Prestige Home';if(!dialog.open)dialog.showModal();
  body.append(node('p','Purchases go into home storage. Balance: '+(save.state.wallet?.credits||0)+' coins.'));
  const status=node('p');status.setAttribute('role','status');body.append(status);
  for(const item of selected?[byId(selected)]:furnishings){
   const b=node('button',item.name+' · '+item.price+' coins');b.prepend(productPicture(item));body.append(b);
   b.onclick=async()=>{
    if(busy||!at('furniture'))return;busy=true;b.disabled=true;const id=crypto.randomUUID();
    try{await save.update(s=>{if((s.wallet?.credits||0)<item.price)throw Error('You need '+item.price+' coins.');s.furniture??={};if(s.furniture[id])return;s.wallet.credits-=item.price;s.furniture[id]={type:item.id,spot:null}});refresh();if(!dialog.open||!at('furniture'))return;shop(selected);body.prepend(node('p',item.name+' is in home storage.'))}catch(e){status.textContent=e.message}finally{busy=false;b.disabled=false}
   };
  }
 }
 function arrange(initial){
  if(!at('home')||town.transition)return;town.keys.clear();
  body.replaceChildren();document.getElementById('decorTitle').textContent='Arrange furniture';if(!dialog.open)dialog.showModal();
  const ids=Object.keys(stock()).filter(k=>byId(stock()[k].type));
  if(!ids.length){body.append(node('p','Visit Prestige Home near the museum to buy furniture.'));return}
  const sel=node('select');sel.setAttribute('aria-label','Owned furniture');
  for(const id of ids){const entry=stock()[id];sel.add(new Option(byId(entry.type).name+' · '+(entry.spot?'In room':'Stored'),id))}
  const preview=node('div');preview.className='placement-picture';
  sel.value=initial||ids[0];body.append(sel,preview,node('p','Tap the floor plan or focus it and use the arrow keys. The door is at the bottom. Gray areas are occupied or reserved for access.'));
  const canvas=node('canvas');canvas.tabIndex=0;canvas.width=520;canvas.height=440;canvas.setAttribute('aria-label','Choose a furniture position on the floor plan');body.append(canvas);
  const note=node('p'),rotate=node('button','Rotate 90°'),place=node('button','Place here'),store=node('button','Put in storage');body.append(rotate,place,store,note);note.setAttribute('role','status');
  let x,z,q;const cx=n=>260+n*40,cz=n=>220+n*40;
  function valid(all){return !!all[sel.value]&&fits(footprint(byId(all[sel.value].type),x,z,q),area,obstacles(all,sel.value))}
  function draw(){const all=stock(),item=byId(all[sel.value].type),ok=valid(all),g=canvas.getContext('2d');
   g.fillStyle='#e4d4b8';g.fillRect(0,0,520,440);
   function rect(r,color){g.fillStyle=color;g.fillRect(cx(r[0]),cz(r[2]),(r[1]-r[0])*40,(r[3]-r[2])*40)}
   for(const r of obstacles(all,sel.value))rect(r,'#a69e8f');
   for(const [id,p] of Object.entries(all))if(id!==sel.value&&p.spot){const it=byId(p.type);if(!it)continue;rect(footprint(it,...p.spot),'#797568')}
   rect(footprint(item,x,z,q),ok?'#55765b':'#ab594b');g.fillStyle='#fff';g.textAlign='center';g.font='bold 14px sans-serif';g.fillText(['↓','→','↑','←'][q],cx(x),cz(z)+5);
   g.fillStyle='#433c32';g.fillText('Door',260,429);place.disabled=!ok||busy;store.disabled=!all[sel.value].spot||busy;note.textContent=ok?'Ready to place.':'Choose an open spot or rotate the piece.';
  }
  function pick(){
   const all=stock(),entry=all[sel.value];preview.replaceChildren(productPicture(byId(entry.type)));[x,z,q]=entry.spot||[0,0,0];
   if(!entry.spot&&!valid(all)){outer:for(let j=-8;j<=8;j++)for(let i=-10;i<=10;i++){x=i*.5;z=j*.5;if(valid(all))break outer}}
   draw();
  }
  canvas.onclick=e=>{if(busy)return;const b=canvas.getBoundingClientRect();x=Math.round((((e.clientX-b.left)/b.width)*13-6.5)*4)/4;z=Math.round((((e.clientY-b.top)/b.height)*11-5.5)*4)/4;draw()};
  canvas.onkeydown=e=>{const steps={ArrowUp:[0,-.25],ArrowDown:[0,.25],ArrowLeft:[-.25,0],ArrowRight:[.25,0]},step=steps[e.key];if(step&&!busy){e.preventDefault();x+=step[0];z+=step[1];draw()}};
  rotate.onclick=()=>{if(!busy){q=(q+1)%4;draw()}};sel.onchange=pick;
  async function commit(remove){
   if(busy||!at('home'))return;busy=true;sel.disabled=place.disabled=rotate.disabled=store.disabled=true;
   const id=sel.value;
   try{await save.update(s=>{const all=s.furniture||{};if(!all[id])throw Error('This item is unavailable.');if(!remove&&!valid(all))throw Error('That spot is occupied. Choose another.');all[id].spot=remove?null:[x,z,q]});sync();dialog.close()}catch(e){note.textContent=e.message}finally{busy=false;sel.disabled=rotate.disabled=false;place.disabled=!valid(stock());store.disabled=!stock()[id]?.spot}
  }
  place.onclick=()=>commit(false);store.onclick=()=>commit(true);pick();
 }
 window.addEventListener('keydown',e=>{if(e.code==='KeyH'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!document.querySelector('dialog[open]')&&at('home')){e.preventDefault();arrange()}});
 document.getElementById('arrangeHome').onclick=()=>arrange();sync();
 let last;
 return {shop,arrange,tick(){const visible=at('home');if(visible!==last){last=visible;document.getElementById('arrangeHome').hidden=!visible;document.getElementById('decorHint').hidden=!visible}}};
}
