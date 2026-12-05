export const fittingFee=15;
export const frameStyles=[
 ['birch','Plain birch',20,'#d1ad7a','#ab8557','#fcf5df',12],
 ['ebony','Black gallery',30,'#272825','#4c4e49','#ffffff',14],
 ['white','White lacquer',35,'#eceae0','#bab8ae','#deddd1',16],
 ['oak','Honey oak',45,'#996e40','#cfab74','#f2e8cd',22],
 ['sea','Sea glass',55,'#64988f','#b2d3c4','#fff6df',18],
 ['walnut','Deep walnut',65,'#513a2d','#896348','#f7ead4',24],
 ['silver','Brushed silver',80,'#a8aba9','#e9e9e2','#333e43',15],
 ['cherry','Cherrywood',90,'#773e32','#b16b52','#efe0bf',27],
 ['brass','Antique brass',110,'#92733d','#e3c383','#eee0bc',25],
 ['gilt','Gilded arch',145,'#b49149','#f6d794','#284137',31]
].map(([id,name,price,color,edge,mat,width])=>({id,name,price,color,edge,mat,width}));
export function purchaseFrame(state,source,title,styleId){
 const style=frameStyles.find(s=>s.id===styleId);
 if(!style||!(source.startsWith('photo:')||source.startsWith('card:')))throw Error('Choose a picture and frame.');
 if(source.startsWith('card:')&&!state.wallet?.market?.counts?.[source.slice(5)])throw Error('Buy this postcard first.');
 const key=source+'@'+style.id;
 if(state.frames?.[key])return false;
 const total=style.price+fittingFee;
 if((state.wallet?.credits||0)<total)throw Error('You need '+total+' coins to frame this piece.');
 state.wallet.credits-=total;state.frames??={};state.frames[key]={title:title+' · '+style.name,source,style:style.id};return true;
}
export function framedPrint(image,style){
 const c=document.createElement('canvas');c.width=600;c.height=400;
 const g=c.getContext('2d'),w=c.width,h=c.height,b=style.width;
 g.fillStyle=style.color;g.fillRect(0,0,w,h);
 g.strokeStyle=style.edge;g.lineWidth=3;g.strokeRect(3,3,w-6,h-6);g.strokeRect(b-3,b-3,w-2*b+6,h-2*b+6);
 if(style.id==='gilt'||style.id==='brass'){
  for(let x=10;x<w-8;x+=12)for(const y of [b/2,h-b/2]){g.beginPath();g.arc(x,y,2,0,Math.PI*2);g.fillStyle=style.edge;g.fill()}
  for(let y=10;y<h-8;y+=12)for(const x of [b/2,w-b/2]){g.beginPath();g.arc(x,y,2,0,Math.PI*2);g.fill()}
 }
 g.fillStyle=style.mat;g.fillRect(b,b,w-2*b,h-2*b);
 const scale=Math.min((w-2*b-26)/image.width,(h-2*b-26)/image.height);
 g.drawImage(image,(w-image.width*scale)/2,(h-image.height*scale)/2,image.width*scale,image.height*scale);
 return c;
}
export function framingDesk({ui,sources,save,atDesk,refresh}){
 if(!sources.length){ui.text('Take a photo with your phone or bring a course postcard.');return}
 const make=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el};
 ui.text('Choose a picture');const grid=make('div');grid.className='frame-browser';ui.body.append(grid);
 const details=make('section');details.className='frame-options';ui.body.append(details);
 let selected=null,style=frameStyles[0],pending=false;
 for(const source of sources){
  const button=make('button'),thumb=make('img');button.type='button';thumb.src=source.url;thumb.loading='lazy';thumb.alt=source.title;button.title=source.title;
  button.append(thumb);grid.append(button);button.setAttribute('aria-pressed','false');
  button.onclick=()=>{if(pending)return;selected=source;for(const child of grid.children)child.setAttribute('aria-pressed',String(child===button));render()};
 }
 function render(){
  details.replaceChildren();const title=make('h3',selected.title),preview=make('div');preview.className='frame-preview';
  const img=new Image();img.onload=()=>preview.replaceChildren(framedPrint(img,style));img.src=selected.url;
  const list=make('div');list.className='frame-swatches';details.append(title,preview,make('p','Choose a frame'),list);
  const cost=make('p'),buy=make('button'),status=make('p');status.setAttribute('role','status');details.append(cost,buy,status);
  function quote(){
   const total=style.price+fittingFee,owned=save.state.frames?.[selected.id+'@'+style.id];
   cost.textContent=style.price+' coins for the frame + '+fittingFee+' fitting = '+total+' coins total. Balance: '+(save.state.wallet?.credits||0)+'.';
   buy.textContent=owned?'Already framed':'Frame for '+total+' coins';buy.disabled=!!owned||pending||(save.state.wallet?.credits||0)<total;
   if(img.complete&&img.naturalWidth)preview.replaceChildren(framedPrint(img,style));
   for(const swatch of list.children)swatch.setAttribute('aria-pressed',String(swatch.dataset.style===style.id));
  }
  for(const s of frameStyles){
   const b=make('button',s.name+' · '+s.price);b.type='button';b.dataset.style=s.id;b.style.borderLeft='9px solid '+s.color;b.onclick=()=>{if(!pending){style=s;status.textContent='';quote()}};list.append(b);
  }
  buy.type='button';buy.onclick=async()=>{
   if(pending||!atDesk())return;pending=true;buy.disabled=true;
   try{const added=await save.update(state=>purchaseFrame(state,selected.id,selected.title,style.id));refresh();status.textContent=added?'Ready to hang at home.':'You already own this framed piece.'}
   catch(e){status.textContent=e.message}finally{pending=false;quote()}
  };quote();
 }
}
