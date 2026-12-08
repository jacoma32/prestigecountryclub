import {isStarter,starterMedia,loopExcerpt,starterMembers,starterPosts} from './starter-shorts.js?v=replays2';
import {client} from './member-auth.js?v=username1';
import {achievementRows} from './club-achievements.js';
const avatars={flag:'⛳',ball:'⚪',trophy:'🏆',pine:'🌲',sun:'☀️',bird:'🦅'};
const bucket=client.storage.from('clubhouse-feed');
async function result(request){const {data,error}=await request;if(error)throw error;return data}
async function feed(op,fields={}){
 const {data,error}=await client.functions.invoke('clubhouse-feed',{body:{op,...fields}});
 if(error||data?.error)throw Error(data?.error||error.message);return data.result;
}
function el(tag,txt,cls){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n}
export async function clubhouseFeed({body,notice,save,media,username,courseName,url}){
 const root=el('section',null,'feed-shell');body.append(root);
 const nav=el('nav'),page=el('div',null,'feed-pane');root.append(nav,page);
 let generation=0,me;
 let uid,attempt=0;
 function say(t){if(root.isConnected)notice.textContent=t}
 function button(parent,label,fn){
  const b=el('button',label);b.type='button';parent.append(b);
  b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await fn()}catch(e){say(e.message)}finally{b.disabled=false}};return b;
 }
 function reset(){generation++;page.onscroll=null;page.querySelectorAll('video').forEach(v=>v.pause());page.replaceChildren();page.scrollTop=0;say('');return generation}
 function input(label,max,value=''){const wrap=el('label',label),n=el('input');n.maxLength=max;n.value=value;wrap.append(n);page.append(wrap);return n}
 function badge(p){return (avatars[p.avatar]||avatars.flag)+' @'+p.handle}
 async function settings(){
  reset();page.append(el('h3',me?'Feed settings':'Create your feed profile'));
  const name=input('Feed username',24,me?.handle||username.replace(/[^A-Za-z0-9_]/g,'').slice(0,24));
  const wrap=el('label','Profile picture'),pic=el('select');
  Object.entries(avatars).forEach(([k,v])=>pic.add(new Option(v+' '+k,k)));pic.value=me?.avatar||'flag';wrap.append(pic);page.append(wrap);
  button(page,'Save profile',async()=>{
   const handle=name.value.trim();if(!/^[a-zA-Z0-9_]{3,24}$/.test(handle))throw Error('Use 3–24 letters, numbers, or underscores.');
   const fields={handle,avatar:pic.value};me=await feed(me?'edit':'create',fields);
   await timeline();
  });
 }
 async function comments(p){
  const g=reset();page.append(el('h3','Comments · '+p.title));
  const rows=await feed('comments',{id:p.id});
  if(g!==generation)return;
  rows.forEach(row=>{const card=el('article',null,'feed-comment');page.append(card);button(card,badge(row.feed_profiles,row.member),()=>timeline(row.member));card.append(el('p',row.body));if(!row.approved)card.append(el('small','Waiting for review'));if(row.member===uid)button(card,'Delete',async()=>{await feed('deleteComment',{id:row.id});await comments(p)})});
  if(!rows.length)page.append(el('p','No comments yet.'));
  const message=input('Add a comment',180);button(page,'Send for review',async()=>{if(!message.value.trim())throw Error('Write a comment first.');await feed('comment',{id:p.id,body:message.value.trim()});await comments(p)});
 }
 async function compose(){
  const g=reset();page.append(el('h3','Share a short'));
  const title=input('Post name (required)',64),caption=input('Description (optional)',200);
  page.append(el('h3','Choose from your phone'));
  const preview=el('figure',null,'share-preview'),grid=el('div',null,'share-library');let selected;
  const choices=[];
  for(const r of Object.values(save.state.wallet?.scorebook||{})){const total=r.scores.reduce((a,b)=>a+b,0);choices.push({kind:'scorecard',scores:r.scores,name:courseName(r.course)+' · '+total+' strokes',detail:courseName(r.course)+' · '+new Date(r.date).toLocaleDateString()+'\n'+r.scores.map((n,i)=>'H'+(i+1)+' · '+n).join('  |  ')})}
  for(const a of achievementRows(save.state).filter(a=>a.now>=a.goal))choices.push({kind:'achievement',name:a.name,detail:a.group+' · '+a.name});
  for(const m of (await media.all()).sort((a,b)=>b.date.localeCompare(a.date)))choices.push({kind:m.kind,name:m.kind+' · '+new Date(m.date).toLocaleString(),blob:m.blob});
  if(g!==generation)return;

  page.append(el('small','Shared with signed-in club members. Photos and videos come from your in-game camera. Maximum 25 MB.'));
  if(!choices.length){page.append(el('p','Take a photo, finish a round, or unlock an achievement to share it here.'));return}
  page.append(preview,grid);
  const buttons=[];
  function select(c,i){
   selected=c;preview.querySelector('video')?.pause();preview.replaceChildren();
   if(c.blob){
    const asset=el(c.kind==='video'?'video':'img');asset.src=c.src;
    if(c.kind==='video'){asset.controls=true;asset.playsInline=true;asset.preload='metadata'}else asset.alt=c.name;
    asset.onerror=()=>preview.replaceChildren(el('p','This device could not display this '+c.kind+'. Choose another item.'));
    preview.append(asset);
   }else if(c.scores){
    const table=el('table'),body=el('tbody');table.append(body);table.setAttribute('aria-label','Hole-by-hole score');
    for(let start=0;start<c.scores.length;start+=6){
     const holes=el('tr'),scores=el('tr');holes.append(el('th','Hole'));scores.append(el('th','Shots'));
     c.scores.slice(start,start+6).forEach((n,j)=>{holes.append(el('th',start+j+1));scores.append(el('td',n))});body.append(holes,scores);
    }
    preview.append(el('strong',c.name),table);
   }else preview.append(el('span','🏆'),el('strong',c.name),el('small',c.detail));
   if(c.blob||c.scores)preview.append(el('figcaption',c.scores?c.detail.split('\n')[0]:c.name));
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  }
  choices.forEach((c,i)=>{
   const b=el('button');b.type='button';b.setAttribute('aria-label','Preview '+c.name);
   if(c.blob){
    c.src=url(c.blob);const thumb=el(c.kind==='video'?'video':'img');
    if(c.kind==='video'){thumb.muted=true;thumb.playsInline=true;thumb.preload='metadata';thumb.src=c.src+'#t=0.01'}
    else{thumb.alt='';thumb.loading='lazy';thumb.src=c.src}
    b.append(thumb);
   }else b.append(el('strong',c.scores?c.scores.reduce((a,n)=>a+n,0)+' strokes':'🏆'));
   b.append(el('small',c.name));b.onclick=()=>select(c,i);grid.append(b);buttons.push(b);
  });
  select(choices[0],0);
  button(page,'Publish short',async()=>{
   const c=selected,name=title.value.trim(),description=caption.value.trim();if(!name)throw Error('Give your short a name.');
   let asset=null;if(c.blob){
    if(c.blob.size>26214400)throw Error('Choose a smaller clip or record a shorter one.');
    const type=c.blob.type.split(';')[0],ext={'image/png':'png','image/jpeg':'jpg','video/mp4':'mp4','video/webm':'webm'}[type];if(!ext)throw Error('This recording format cannot be shared.');
    asset=uid+'/'+crypto.randomUUID()+'.'+ext;await result(bucket.upload(asset,c.blob,{contentType:type}));
   }
   try{await feed('post',{kind:c.kind,title:name,caption:description,detail:c.detail||'',asset})}catch(e){if(asset)await bucket.remove([asset]);throw e}
   await timeline(uid);
  });
 }
 async function members(){
  const g=reset();page.append(el('h3','Club members'));
  const search=input('Find a feed username',24);
  const list=el('div',null,'member-list');page.append(list);
  let revision=0;
  async function find(){
   const seq=++revision,key=search.value.trim().replace(/[^a-z0-9_]/gi,'');
   const rows=await feed('members',{key});
   if(seq!==revision||g!==generation)return;list.replaceChildren();
   const matches=[...rows,...starterMembers.filter(p=>p.handle.toLowerCase().startsWith(key.toLowerCase()))];matches.forEach(p=>button(list,badge(p),()=>timeline(p.id)));if(!matches.length)list.append(el('p','No matching members.'));
  }
  search.oninput=()=>find().catch(e=>say(e.message));await find();
 }
 async function timeline(profileId=null,following=false){
  if(!me)return settings();const g=reset();const loading=el('p','Loading shorts…');page.append(loading);
  let subs=await feed('subs');if(g!==generation)return;
  if(profileId){
   const p=isStarter(profileId)?starterMembers.find(m=>m.id===profileId):await feed('profile',{id:profileId});if(g!==generation)return;
   const head=el('header',null,'feed-profile');page.append(head);head.append(el('strong',badge(p)));
   if(profileId===uid)button(head,'Edit profile',settings);else{
    const on=subs.some(s=>s.creator===profileId);button(head,on?'Unsubscribe':'Subscribe',async()=>{await feed(on?'unsubscribe':'subscribe',{id:profileId});await timeline(profileId)});
   }
  }
  if(following&&!subs.length){loading.remove();page.append(el('p','Open a member’s profile and subscribe to see their shorts here.'));return}
  const stack=el('div',null,'short-stack');page.append(stack);let offset=0,archiveOffset=0,membersDone=isStarter(profileId);
  const archive=starterPosts.filter(p=>(!profileId||p.author===profileId)&&(!following||subs.some(s=>s.creator===p.author)));
  page.onscroll=()=>{const frame=page.getBoundingClientRect();for(const v of stack.querySelectorAll('video')){const r=v.getBoundingClientRect();if(r.bottom<frame.top||r.top>frame.bottom)v.pause()}};
  async function batch(){
   const posts=membersDone?[]:await feed('timeline',{id:profileId,following,offset});
   const memberCount=posts.length;offset+=memberCount;membersDone=memberCount<12;
   if(membersDone&&archiveOffset<archive.length){
    const batch=archive.slice(archiveOffset,archiveOffset+12-memberCount);
    const stats=new Map((await feed('starterStats',{ids:batch.map(p=>p.id)})).map(row=>[row.post,row]));
    for(const post of batch)posts.push({likes:0,liked:false,...stats.get(post.id),...post,feed_profiles:starterMembers.find(m=>m.id===post.author),asset:starterMedia(post.id)?.url});
    archiveOffset+=batch.length;
   }
   if(g!==generation)return;
   if(!posts.length&&!offset){
    stack.append(el('h3',following?'No shorts from your subscriptions yet':'No shorts yet'),el('p','Share a scorecard, achievement, or something from your in-game camera.'));
    button(stack,'Create a short',compose);
   }
   for(const p of posts){
    const card=el('article',null,'feed-short'),visual=el('div',null,'feed-visual '+p.kind);card.append(visual);
    if(p.asset){
     const sample=isStarter(p.author)?starterMedia(p.id):null;
     const src=sample?.url||(await result(bucket.createSignedUrl(p.asset,3600))).signedUrl;if(g!==generation)return;
     const m=el(p.kind==='video'?'video':'img');m.src=src;
     if(p.kind==='video'){m.controls=true;m.playsInline=true;m.loop=!sample?.end;if(sample?.end)loopExcerpt(m,sample);m.preload='metadata';m.onplay=()=>stack.querySelectorAll('video').forEach(v=>{if(v!==m)v.pause()})}else {m.alt=p.title;m.loading='lazy'}visual.append(m);
    }else visual.append(el('small',p.kind==='achievement'?'ACHIEVEMENT':'SCORECARD'),el('strong',p.detail));
    stack.append(card);button(card,badge(p.feed_profiles,p.author),()=>timeline(p.author));card.append(el('h3',p.title));if(p.caption)card.append(el('p',p.caption));
    const bar=el('div',null,'feed-actions');card.append(bar);let on=p.liked,count=p.likes;
    const label=()=> (on?'♥':'♡')+' '+count;const like=button(bar,label(),async()=>{await feed(on?'unlike':'like',{id:p.id});count+=on?-1:1;on=!on;like.textContent=label()});button(bar,'Comments',()=>comments(p));
    if(p.author===uid)button(bar,'Delete',async()=>{if(!confirm('Delete this short?'))return;await feed('deletePost',{id:p.id});if(p.asset)await bucket.remove([p.asset]);await timeline(profileId,following)});
   }
   if(!membersDone||archiveOffset<archive.length){const more=button(stack,'More shorts',async()=>{await batch();more.remove()})}
  }
  try{await batch()}finally{loading.remove()}
 }
 async function start(){
  const n=++attempt;reset();nav.replaceChildren();page.append(el('h3','Opening Clubhouse Feed…'));
  const slow=setTimeout(()=>{if(n===attempt&&root.isConnected){page.replaceChildren(el('p','The feed is taking longer than usual to connect.'));button(page,'Try again',start)}},8000);
  try{
   const {data,error}=await client.auth.getSession();if(error)throw error;if(!data.session)throw Error('Sign in again to open the feed.');
   const id=data.session.user.id;
   const profile=await feed('profile',{id});
   if(n!==attempt||!root.isConnected)return;clearTimeout(slow);uid=id;me=profile;
   for(const [label,fn] of [['Feed',()=>timeline()],['Following',()=>timeline(null,true)],['Members',members],['＋ Post',compose],['Profile',()=>timeline(uid)]])button(nav,label,()=>me?fn():settings());
   if(!me){settings();return}
   page.replaceChildren(el('p','Loading shorts…'));await timeline();
  }catch(e){
   if(n!==attempt||!root.isConnected)return;
   page.replaceChildren(el('h3','Couldn’t open the feed'),el('p',e.message||'Check your connection and try again.'));
   button(page,'Try again',start);
  }finally{clearTimeout(slow)}
 }
 await start();
}
