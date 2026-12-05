import {framingDesk,frameStyles,framedPrint} from './frame-studio.js';
import * as T from 'three';
import {phoneGear,deliveryFee,deliverItem,buyPhone} from './locker.js?v=phone1';
import {marketGoods,marketItem} from './market-catalog.js?v=greenwalk1';
import {postcard} from './market-visuals.js?v=phone1';
import {foodPower,powers} from './food-powers.js';
import {mediaStore} from './phone-media.js';
import {drawMap,followRoute,drawHole} from './phone-map.js';

export function setupPhone({town,game,renderer,page,save,username,refresh}){
 const $=id=>document.getElementById(id),dialog=$('clubPhone'),body=$('phoneBody'),heading=$('phoneHeading'),notice=$('phoneNotice');
 const media=mediaStore(username),urls=[],apps=['Shop','Map','Scorebook','Camera'];
 const owned=()=>!!save.state.wallet?.phone;
 const atHome=()=>page()==='home'&&town.area.id==='home',driving=()=>page()==='home'&&town.driving;
 let route,lastRouteTime=0;
 let screen='',version=0,busy=false,recorder,photoJob,lastFlags='',wallVersion=0;
 const courseName=id=>document.querySelector('[data-course="'+id+'"] h3')?.textContent||id;
 const date=v=>new Date(v).toLocaleString();
 function element(tag,txt){const el=document.createElement(tag);if(txt!=null)el.textContent=txt;body.append(el);return el}
 const ui={body,text:t=>element('p',t),button:(t,fn)=>{const b=element('button',t);b.type='button';b.onclick=async()=>{try{await fn()}catch(e){notice.textContent=e.message}};return b},select:rows=>{const s=element('select');for(const [v,t] of rows)s.add(new Option(t,v));return s}};
 function clear(title){
  ++version;while(urls.length)URL.revokeObjectURL(urls.pop());body.replaceChildren();notice.textContent='';heading.textContent=title;
 }
 function show(){game.cancelCharge();town.keys.clear();game.greenWalk?.keys.clear();if(!dialog.open)dialog.showModal()}
 function close(){dialog.close()}
 function url(blob){const u=URL.createObjectURL(blob);urls.push(u);return u}
 function home(){
  if(!owned())return;
  show();if(driving()){openApp('Map');return}
  screen='home';clear('Prestige Phone');for(const app of apps)ui.button(app,()=>openApp(app));
 }
 async function openApp(app){
  if(!owned()||driving()&&app!=='Map')return;
  screen=app;clear(app);
  if(!driving())ui.button('← Apps',home);
  if(app==='Shop')shop();if(app==='Map'){if(page()==='playing')drawHole(ui,game);drawMap(ui,town,page()==='playing',chosen=>{route=chosen;close()})}
  if(app==='Scorebook')scores(false);if(app==='Camera')await camera();
 }
 function shop(){
  const store=ui.select([['market','Village Market'],['gear','Prestige Pro Shop']]),items=ui.select([]),summary=ui.text('');
  const goods=()=>store.value==='gear'?phoneGear:marketGoods;
  const stock=()=>save.state.wallet||{};
  function available(i){return store.value==='gear'?!stock().owned?.includes(i.id):(!stock().market?.counts?.[i.id]||i.slot==='food')&&(i.slot!=='card'||stock().market?.finished?.includes(i.id))}
  function fill(){items.replaceChildren();for(const i of goods().filter(available))items.add(new Option((store.value==='gear'?i.brand+' ':'')+i.name+' · '+i.price+' coins',i.id));price()}
  function price(){const i=goods().find(x=>x.id===items.value);summary.textContent=i?i.price+' coins + '+deliveryFee+' delivery = '+(i.price+deliveryFee)+' coins. Balance: '+(stock().credits||0)+(i.slot==='food'?' · '+powers[foodPower(i.id)].description:''):'No available products.';order.disabled=!i||busy}
  const order=ui.button('Order for locker delivery',async()=>{
   if(busy||driving())return;busy=true;order.disabled=true;
   try{await deliverItem(store.value,items.value);refresh();notice.textContent='Delivered to your locker.'}finally{busy=false;fill()}
  });store.onchange=fill;items.onchange=price;fill();
 }
 function scores(accomplishments){
  const list=Object.values(save.state.wallet?.scorebook||{}).sort((a,b)=>b.date.localeCompare(a.date));
  ui.button(accomplishments?'Round history':'Accomplishments',()=>{clear('Scorebook');ui.button('← Apps',home);scores(!accomplishments)});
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
   const b=ui.button('Delete round',async()=>{if(!confirm('Delete this round from your scorebook and accomplishments?'))return;await save.update(s=>{delete s.wallet.scorebook[r.id]});openApp('Scorebook')});row.append(b)}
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
  for(const item of all.sort((a,b)=>b.date.localeCompare(a.date))){const el=element(item.kind==='photo'?'img':'video');el.src=url(item.blob);if(item.kind==='video'){el.controls=true;el.preload='metadata'}else el.alt='Photo from '+date(item.date);ui.text(date(item.date))}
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
   ui.text('Choose a wall space and a framed piece.');const slot=ui.select([['0','Left'],['1','Center'],['2','Right']]);
   const available=Object.entries(frames());const select=ui.select([['','Leave empty'],...available.map(([id,f])=>[id,f.title])]);slot.onchange=()=>{select.value=save.state.walls?.[slot.value]||''};slot.onchange();
   ui.button('Save wall display',async()=>{if(!atHome())return;const index=slot.value,id=select.value;await save.update(s=>{s.walls??={};if(id&&!s.frames?.[id]&&id!=='card:'+s.wallet?.market?.selected?.card)throw Error('Frame this piece first.');s.walls[index]=id});await updateWalls();notice.textContent='Wall display saved.'});return;
  }
  const tag=version,photos=await media.all();if(tag!==version)return;
  const sources=photos.filter(p=>p.kind==='photo').sort((a,b)=>b.date.localeCompare(a.date)).map(p=>({id:'photo:'+p.id,title:'Photo · '+date(p.date),url:url(p.blob)}));
  for(const item of marketGoods.filter(i=>i.slot==='card'&&save.state.wallet?.market?.counts?.[i.id])){
   const tex=postcard(item);sources.push({id:'card:'+item.id,title:item.name,url:tex.image.toDataURL()});tex.dispose();
  }
  framingDesk({ui,sources,save,atDesk:()=>screen==='framer'&&dialog.open&&page()==='home'&&town.area.id==='frames',refresh});
 }
 async function updateWalls(){
  const revision=++wallVersion;
  for(const [i,panel] of town.wallPanels.entries()){
   const legacy=save.state.wallet?.market?.selected?.card;
   const key=save.state.walls?.[i]??(i===1&&legacy?'card:'+legacy:null);const frame=save.state.frames?.[key],source=frame?.source||key;let tex=null;
   if(source?.startsWith('card:')){const item=marketItem(source.slice(5));if(item)tex=postcard(item)}
   if(source?.startsWith('photo:')){const pic=await media.get(source.slice(6));if(pic){const u=URL.createObjectURL(pic.blob);try{tex=await new T.TextureLoader().loadAsync(u);tex.colorSpace=T.SRGBColorSpace}finally{URL.revokeObjectURL(u)}}}
   const style=frameStyles.find(s=>s.id===frame?.style);
   if(tex&&style){const composed=new T.CanvasTexture(framedPrint(tex.image,style));composed.colorSpace=T.SRGBColorSpace;tex.dispose();tex=composed}
   if(revision!==wallVersion){tex?.dispose();return}
   panel.material.map?.dispose();panel.material.map=tex;panel.material.needsUpdate=true;panel.visible=!!tex;
  }
 }
 function tick(){
  if(route&&performance.now()-lastRouteTime>350){
   lastRouteTime=performance.now();const hint=$('routeHint');hint.hidden=page()!=='home';
   if(!hint.hidden){const cue=followRoute(town,route);hint.textContent=cue+' · ×';if(cue==='Arrived'){route=null;hint.hidden=true;toast('You have arrived.')}}
  }
  if(driving()&&recorder)stop();
  const flags=[owned(),atHome(),page(),town.driving].join('/');
  if(flags!==lastFlags){lastFlags=flags;$('phoneOpen').hidden=!owned();$('homeFrames').hidden=!atHome();$('townPhoneHint').hidden=!owned();$('homeFrameHint').hidden=!atHome();document.body.classList.toggle('owns-phone',owned());if(dialog.open&&driving()&&screen!=='Map')openApp('Map')}
 }
 $('routeHint').onclick=()=>{route=null;$('routeHint').hidden=true};
 $('phoneOpen').onclick=home;$('homeFrames').onclick=frameShop;$('phoneClose').onclick=close;
 dialog.addEventListener('close',()=>{version++;while(urls.length)URL.revokeObjectURL(urls.pop())});
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;
  if(e.code==='KeyP'&&owned()){e.preventDefault();e.stopImmediatePropagation();if(dialog.open)close();else home()}
  else if(e.code==='KeyF'&&atHome()&&!document.querySelector('dialog[open]')){e.preventDefault();frameShop()}
 },true);
 updateWalls().catch(()=>toast('A framed photo is unavailable on this device.'));
 return {buy,frameShop,tick,afterRender};
}
