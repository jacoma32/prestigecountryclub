import {bankPanel} from './creek-bank.js';
import {clubhouseFeed} from './clubhouse-feed.js?v=starterreplays2';
import {achievementRows,rememberCard} from './club-achievements.js';
import {framingDesk,frameStyles,framedPrint} from './frame-studio.js';
import * as T from 'three';
import {merchants,venues} from './willow-directory.js?v=lookout1';
import {phoneGear,phoneCreek,deliveryFee,deliverItem,buyPhone} from './locker.js?v=wc3';
import {marketGoods,marketItem} from './market-catalog.js?v=greenwalk1';
import {postcard} from './market-visuals.js?v=phone1';
import {foodPower,powers} from './food-powers.js';
import {mediaStore} from './phone-media.js';
import {drawMap,followRoute,drawHole,routeRibbon} from './phone-map.js?v=lookout1';

export function setupPhone({town,game,renderer,page,save,username,refresh}){
 const $=id=>document.getElementById(id),dialog=$('clubPhone'),body=$('phoneBody'),heading=$('phoneHeading'),notice=$('phoneNotice');
 const media=mediaStore(username),urls=[],apps=['Shop','Map','Scorebook','Achievements','Camera','Clubhouse Feed','Bank'];
 const owned=()=>!!save.state.wallet?.phone;
 const atHome=()=>page()==='home'&&town.area.id==='home',driving=()=>page()==='home'&&town.driving;
 let route,lastRouteTime=0;
 let screen='',version=0,busy=false,recorder,photoJob,lastFlags='',wallVersion=0;
 const courseName=id=>document.querySelector('[data-course="'+id+'"] h3')?.textContent||id;
 const date=v=>new Date(v).toLocaleString();
 function element(tag,txt){const el=document.createElement(tag);if(txt!=null)el.textContent=txt;body.append(el);return el}
 const ui={body,text:t=>element('p',t),button:(t,fn)=>{const b=element('button',t);b.type='button';b.onclick=async()=>{try{await fn()}catch(e){notice.textContent=e.message}};return b},select:rows=>{const s=element('select');for(const [v,t] of rows)s.add(new Option(t,v));return s}};
 function appIcon(name){
  const paths={
   Shop:'M6 11h20l-2 15H8z M11 12V9a5 5 0 0 1 10 0v3',
   Map:'M3 8l8-4 10 4 8-4v20l-8 4-10-4-8 4z M11 4v20 M21 8v20',
   Scorebook:'M7 4h20v24H7z M4 9h6 M4 16h6 M4 23h6 M14 11h8 M14 16h8 M14 21h5',
   Achievements:'M10 4h12v7a6 6 0 0 1-12 0z M10 7H5v3a5 5 0 0 0 6 5 M22 7h5v3a5 5 0 0 1-6 5 M16 18v7 M10 27h12',
   'Clubhouse Feed':'M5 5h22v17H15l-7 6v-6H5z M13 10l7 4-7 4z',
   Bank:'M3 11l13-7 13 7z M6 25h20 M4 28h24 M8 13v10 M16 13v10 M24 13v10',
   Camera:'M4 10h6l2-4h8l2 4h6v16H4z M21 17a5 5 0 1 1-10 0 5 5 0 1 1 10 0'
  };
  const icon=document.createElement('canvas');icon.width=icon.height=96;icon.setAttribute('aria-hidden','true');
  const ctx=icon.getContext('2d');ctx.scale(3,3);ctx.strokeStyle='#fff9e6';ctx.lineWidth=1.8;ctx.lineJoin=ctx.lineCap='round';ctx.stroke(new Path2D(paths[name]));return icon;
 }
 function clear(title){
  dialog.dataset.screen=screen;
  $('phoneBack').hidden=!apps.includes(screen)||driving();
  body.scrollTop=0;
  ++version;while(urls.length)URL.revokeObjectURL(urls.pop());body.replaceChildren();notice.textContent='';heading.textContent=title;
 }
 function show(){game.cancelCharge();town.keys.clear();game.greenWalk?.keys.clear();if(!dialog.open)dialog.showModal()}
 function close(){dialog.close()}
 function url(blob){const u=URL.createObjectURL(blob);urls.push(u);return u}
 function home(){
  if(!owned())return;
  show();if(driving()){openApp('Map');return}
  screen='home';clear('Prestige Phone');
  const member=element('div');member.className='phone-member';
  const crest=document.createElement('img');crest.src='./assets/prestige-crest.webp';crest.alt='';
  const name=document.createElement('strong');name.textContent='@'+username;
  const balance=document.createElement('span');balance.textContent=(save.state.wallet?.credits||0).toLocaleString()+' coins';
  member.append(crest,name,balance);
  const grid=element('div');grid.className='phone-launcher';
  for(const app of apps){const button=ui.button(app,()=>openApp(app));button.dataset.app=app;button.prepend(appIcon(app));grid.append(button)}
 }
 async function openApp(app){
  if(!owned()||driving()&&app!=='Map')return;
  screen=app;clear(app);

  if(app==='Clubhouse Feed'){try{await clubhouseFeed({body,notice,save,media,username,courseName,url})}catch(e){notice.textContent=e.message}return}
  if(app==='Bank'){bankPanel(body,save,false,refresh);return}
  if(app==='Shop')shop();if(app==='Map'){if(route)ui.button('Stop directions',()=>{route=null;routeRibbon(town,null);openApp('Map')});if(page()==='playing')drawHole(ui,game);drawMap(ui,town,page()==='playing',chosen=>{route=chosen;routeRibbon(town,route.path);close()})}
  if(app==='Achievements'){
   const rows=achievementRows(save.state),count=rows.filter(r=>r.now>=r.goal).length;
   ui.text(count+' of '+rows.length+' unlocked');const meter=element('progress');meter.max=rows.length;meter.value=count;meter.setAttribute('aria-label','Achievements unlocked');
   let section='';for(const r of rows){if(r.group!==section){section=r.group;element('h3',section)}const row=ui.text(r.name);row.className='achievement-row';const value=document.createElement('strong');value.textContent=r.now>=r.goal?'✓':r.now+'/'+r.goal;value.setAttribute('aria-label',r.now>=r.goal?'Unlocked':value.textContent);row.append(value)}
  }
  if(app==='Scorebook')scores(false);if(app==='Camera')await camera();
 }
 // Willow Creek stock is bought in town: the phone only takes the golfer to the shop's front door.
 function creekShop(i){
  const m=merchants.find(x=>x.id===i.store);if(m)return {name:m.brand+' shop',x:m.x,z:m.z+8.4};
  const v=venues.find(x=>x.id===i.store);if(!v)return null;
  const names={riverGear:'Heron Trail Outfitters',millGoods:'Old Mill Mercantile',willowClub:'WCCC Outfitter'};
  return {name:names[v.id]||v.name,x:v.x,z:v.z+(v.id==='willowClub'?v.d/2+4.4:10.4)};
 }
 function shop(){
  const store=ui.select([['market','Village Market'],['gear','Prestige Pro Shop'],['creek','Willow Creek']]),items=ui.select([]),summary=ui.text('');
  store.setAttribute('aria-label','Choose a shop');items.setAttribute('aria-label','Choose an item');
  const goods=()=>store.value==='gear'?phoneGear:store.value==='creek'?phoneCreek:marketGoods;
  const stock=()=>save.state.wallet||{};
  function available(i){if(store.value==='creek')return true;return store.value==='gear'?!stock().owned?.includes(i.id):(!stock().market?.counts?.[i.id]||i.slot==='food')&&(i.slot!=='card'||stock().market?.finished?.includes(i.id))}
  function fill(){items.replaceChildren();for(const i of goods().filter(available))items.add(new Option((store.value==='gear'||store.value==='creek'?i.brand+' ':'')+i.name+' · '+i.price+' coins',i.id));price()}
  function price(){const i=goods().find(x=>x.id===items.value);const shop=store.value==='creek'&&i?creekShop(i):null;if(typeof order!=='undefined'){order.disabled=store.value==='creek'?!shop||page()!=='home'||town.driving:!i;order.textContent=store.value==='creek'?(shop?'Go to '+shop.name:'Go to shop'):'Order for locker delivery'}if(store.value==='creek'){summary.textContent=i&&shop?i.name+' is sold at '+shop.name+' in Willow Creek for '+i.price+' coins. Go there, then buy it at the counter.'+(page()!=='home'?' Finish your round first.':''):'';return}summary.textContent=i?i.price+' coins + '+deliveryFee+' delivery = '+(i.price+deliveryFee)+' coins. Balance: '+(stock().credits||0)+(i.slot==='food'?' · '+powers[foodPower(i.id)].description:''):'No available products.';order.disabled=!i||busy}
  const order=ui.button('Order for locker delivery',async()=>{
   if(store.value==='creek'){const shop=creekShop(goods().find(x=>x.id===items.value)||{});if(shop&&page()==='home'&&!town.driving){dialog.close();town.moveTo(town.areas.outside,shop.x,shop.z,Math.PI)}return}
   if(busy||driving())return;busy=true;order.disabled=true;
   try{await deliverItem(store.value,items.value);refresh();notice.textContent='Delivered to your locker.'}finally{busy=false;fill()}
  });store.onchange=fill;items.onchange=price;fill();
 }
 function scores(accomplishments){
  const list=Object.values(save.state.wallet?.scorebook||{}).sort((a,b)=>b.date.localeCompare(a.date));
  ui.button(accomplishments?'Round history':'Accomplishments',()=>{clear('Scorebook');scores(!accomplishments)});
  if(!list.length){ui.text('Finish a 9- or 18-hole round to start your scorebook.');return}
  const total=r=>r.scores.reduce((a,b)=>a+b,0);
  if(accomplishments){
   ui.text(list.length+' rounds finished · '+list.reduce((n,r)=>n+r.scores.length,0)+' holes played');
   for(const length of [9,18]){
    const ranked=list.filter(r=>r.scores.length===length).sort((a,b)=>total(a)-total(b));if(!ranked.length)continue;
    element('h3','Top three · '+length+' holes');ranked.slice(0,3).forEach((r,i)=>ui.text((i+1)+'. '+courseName(r.course)+' · '+total(r)));
    element('h3','Course bests · '+length+' holes');const seen=new Set();for(const r of ranked)if(!seen.has(r.course)){seen.add(r.course);ui.text(courseName(r.course)+' · '+total(r))}
   }
   ui.text('Best single hole: '+Math.min(...list.map(r=>Math.min(...r.scores)))+' strokes');return;
  }
  for(const r of list){const row=element('details'),title=document.createElement('summary'),line=document.createElement('p');title.textContent=courseName(r.course)+' · '+total(r)+' strokes · '+r.scores.length+' holes';line.textContent=date(r.date)+' · '+r.scores.map((s,i)=>'H'+(i+1)+' '+s).join(' · ');row.append(title,line);
   const b=ui.button('Delete round',async()=>{if(!confirm('Delete this round from your scorebook and accomplishments?'))return;await save.update(s=>{if(s.wallet.scorebook[r.id])rememberCard(s.wallet,s.wallet.scorebook[r.id]);delete s.wallet.scorebook[r.id]});openApp('Scorebook')});row.append(b)}
 }
 async function camera(){
  ui.text('Photos and videos stay in this browser on this device.');
  ui.button('Take photo',()=>{if(driving())return;photoJob=true;close()});
  if(typeof MediaRecorder!=='undefined'&&renderer.domElement.captureStream)ui.button('Record video',()=>{
   if(driving()||recorder)return;const stream=renderer.domElement.captureStream(30);let rec;
   try{rec=new MediaRecorder(stream)}catch(e){stream.getTracks().forEach(t=>t.stop());throw e}
   const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   rec.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());recorder=null;$('stopFilm').hidden=true;
    try{await media.add('video',new Blob(chunks,{type:rec.mimeType}));toast('Video saved to your phone.')}catch{toast('Video could not be saved on this device.')}};
   rec.start(1000);recorder=rec;$('stopFilm').hidden=false;close();
  });
  element('h3','Camera roll');const tag=version,all=await media.all();if(tag!==version)return;
  if(!all.length){ui.text('Your photos and videos will appear here.');return}const gallery=element('div');gallery.className='camera-gallery';
  for(const item of all.sort((a,b)=>b.date.localeCompare(a.date))){const el=element(item.kind==='photo'?'img':'video');el.src=url(item.blob);if(item.kind==='video'){el.controls=true;el.preload='metadata'}else el.alt='Photo from '+date(item.date);const card=document.createElement('figure'),caption=document.createElement('figcaption');caption.textContent=date(item.date);card.append(el,caption);gallery.append(card)}
 }
 function toast(message){const t=$('deviceToast');t.textContent=message;t.hidden=false;clearTimeout(t.timer);t.timer=setTimeout(()=>t.hidden=true,3200)}
 function stop(){if(recorder?.state==='recording')recorder.stop()}
 $('stopFilm').onclick=stop;
 function afterRender(){
  if(!photoJob)return;photoJob=false;
  renderer.domElement.toBlob(async blob=>{try{if(!blob)throw Error();await media.add('photo',blob);toast('Photo saved to your phone.')}catch{toast('Photo could not be saved on this device.')}},'image/jpeg',.92);
 }
 async function buy(){
  if(town.area.id!=='market')return;town.speak('Prestige Phone','5,000 coins · Shop, map, scorebook and camera.');
  const b=document.createElement('button');b.className='glass';b.textContent=owned()?'Already owned':'Buy phone · 5,000 coins';b.disabled=owned();$('villageBody').append(b);
  b.onclick=async()=>{b.disabled=true;try{await buyPhone();refresh();$('villageDialog').close();home()}catch(e){let msg=b.nextElementSibling;if(!msg){msg=document.createElement('p');b.after(msg)}msg.textContent=e.message;b.disabled=false}};
 }
 const frames=()=>{const old=marketItem(save.state.wallet?.market?.selected?.card);return {...(old?{['card:'+old.id]:{title:old.name}}:{}),...save.state.frames}};
 async function frameShop(){
  if(!['frames','home'].includes(town.area.id)||page()!=='home')return;
  const hanging=atHome();show();screen=hanging?'walls':'framer';clear(hanging?'Your walls':'Prestige Frames');
  if(hanging){
   const tag=version,available=frames(),images=new Map();
   ui.text('Choose a wall space, then tap a framed piece to preview it.');
   const slots=element('div');slots.className='wall-layout';
   const large=element('div');large.className='wall-art-preview';
   const grid=element('div');grid.className='frame-browser wall-library';
   const positions=['Left','Center','Right'];
   let index=0,choice=wallKey(0),saving=false;
   function picture(key){
    const src=images.get(key);
    if(!src)return document.createTextNode(key?'Picture unavailable':'Empty');
    const img=document.createElement('img');img.src=src;img.alt=available[key]?.title||'Framed picture';return img;
   }
   function render(){
    slots.replaceChildren();positions.forEach((name,i)=>{
     const b=document.createElement('button');b.type='button';b.disabled=saving;b.setAttribute('aria-pressed',String(i===index));
     const art=document.createElement('span');art.append(picture(i===index?choice:wallKey(i)));
     b.append(art,name);b.onclick=()=>{index=i;choice=wallKey(i);notice.textContent='';render()};slots.append(b);
    });
    large.replaceChildren(picture(choice));large.setAttribute('aria-label',positions[index]+' wall preview');
    for(const b of grid.children){b.disabled=saving||!!b.dataset.missing;b.setAttribute('aria-pressed',String(b.dataset.key===choice))}
    confirm.disabled=saving||choice===wallKey(index);
   }
   const confirm=ui.button('Save wall display',async()=>{
    if(saving||!atHome())return;
    const key=choice,slot=index;saving=true;render();
    try{
     await save.update(s=>{if(key&&!s.frames?.[key]&&key!=='card:'+s.wallet?.market?.selected?.card)throw Error('Frame this piece first.');(s.walls??={})[slot]=key});
     await updateWalls();if(tag===version)notice.textContent=positions[slot]+' wall saved.';
    }finally{saving=false;if(tag===version)render()}
   });
   function tile(key,title){
    const b=document.createElement('button');b.type='button';b.dataset.key=key;b.title=title;b.setAttribute('aria-label',title);
    if(key&&!images.has(key))b.dataset.missing='true';
    b.append(key?picture(key):document.createTextNode('Leave empty'));
    b.onclick=()=>{choice=key;notice.textContent='';render()};grid.append(b);
   }
   tile('','Leave empty');render();
   for(const [key,frame] of Object.entries(available)){
    let tex;
    try{
     tex=await frameTexture(key,frame);
     if(tag!==version)return;
     if(tex){
      const thumb=document.createElement('canvas');thumb.width=600;thumb.height=400;
      thumb.getContext('2d').drawImage(tex.image,0,0,600,400);images.set(key,thumb.toDataURL('image/jpeg',.9));
     }
    }catch{if(tag!==version)return}finally{tex?.dispose()}
    tile(key,frame.title);render();
   }
   if(!Object.keys(available).length)ui.text('Bring a photo or postcard to Prestige Frames to start your wall.');
   return;
  }
  const tag=version,photos=await media.all();if(tag!==version)return;
  const sources=photos.filter(p=>p.kind==='photo').sort((a,b)=>b.date.localeCompare(a.date)).map(p=>({id:'photo:'+p.id,title:'Photo · '+date(p.date),url:url(p.blob)}));
  for(const item of marketGoods.filter(i=>i.slot==='card'&&save.state.wallet?.market?.counts?.[i.id])){
   const tex=postcard(item);sources.push({id:'card:'+item.id,title:item.name,url:tex.image.toDataURL()});tex.dispose();
  }
  framingDesk({ui,sources,save,atDesk:()=>screen==='framer'&&dialog.open&&page()==='home'&&town.area.id==='frames',refresh});
 }
 function wallKey(i){
  const legacy=save.state.wallet?.market?.selected?.card;
  return save.state.walls?.[i]??(i===1&&legacy?'card:'+legacy:'');
 }
 async function frameTexture(key,frame){
  const source=frame?.source||key;let tex=null;
   if(source?.startsWith('card:')){const item=marketItem(source.slice(5));if(item)tex=postcard(item)}
   if(source?.startsWith('photo:')){const pic=await media.get(source.slice(6));if(pic){const u=URL.createObjectURL(pic.blob);try{tex=await new T.TextureLoader().loadAsync(u);tex.colorSpace=T.SRGBColorSpace}finally{URL.revokeObjectURL(u)}}}
   const style=frameStyles.find(s=>s.id===frame?.style);
   if(tex&&style){const composed=new T.CanvasTexture(framedPrint(tex.image,style));composed.colorSpace=T.SRGBColorSpace;tex.dispose();tex=composed}
  return tex;
 }
 async function updateWalls(){
  const revision=++wallVersion;
  for(const [i,panel] of town.wallPanels.entries()){
   const key=wallKey(i),tex=await frameTexture(key,save.state.frames?.[key]);
   if(revision!==wallVersion){tex?.dispose();return}
   panel.material.map?.dispose();panel.material.map=tex;panel.material.needsUpdate=true;panel.visible=!!tex;
  }
 }
 function tick(){
  if(route&&performance.now()-lastRouteTime>350){
   lastRouteTime=performance.now();
   if(page()==='home'&&followRoute(town,route)){route=null;routeRibbon(town,null);toast('You have arrived.')}

  }
  if(driving()&&recorder)stop();
  const flags=[owned(),atHome(),page(),town.driving].join('/');
  if(flags!==lastFlags){lastFlags=flags;$('phoneOpen').hidden=!owned();$('homeFrames').hidden=!atHome();$('townPhoneHint').hidden=!owned();$('homeFrameHint').hidden=!atHome();document.body.classList.toggle('owns-phone',owned());if(dialog.open&&driving()&&screen!=='Map')openApp('Map')}
 }
 $('routeHint').onclick=()=>{route=null;$('routeHint').hidden=true};
 $('phoneBack').onclick=home;
 $('phoneOpen').onclick=home;$('homeFrames').onclick=frameShop;$('phoneClose').onclick=close;
 dialog.addEventListener('close',()=>{body.querySelectorAll('video').forEach(v=>v.pause());version++;while(urls.length)URL.revokeObjectURL(urls.pop())});
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;
  if(e.code==='KeyP'&&owned()){e.preventDefault();e.stopImmediatePropagation();if(dialog.open)close();else home()}
  else if(e.code==='KeyF'&&atHome()&&!document.querySelector('dialog[open]')){e.preventDefault();frameShop()}
 },true);
 updateWalls().catch(()=>toast('A framed photo is unavailable on this device.'));
 return {buy,frameShop,tick,afterRender};
}
