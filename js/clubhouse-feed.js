import {client} from './member-auth.js?v=username1';
import {achievementRows} from './club-achievements.js';
const avatars={flag:'⛳',ball:'⚪',trophy:'🏆',pine:'🌲',sun:'☀️',bird:'🦅'};
const bucket=client.storage.from('clubhouse-feed');
async function result(request){const {data,error}=await request;if(error)throw error;return data}
function el(tag,txt,cls){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n}
export async function clubhouseFeed({body,notice,save,media,username,courseName}){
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
   const fields={handle,avatar:pic.value};me=await result((me?client.from('feed_profiles').update(fields).eq('id',uid):client.from('feed_profiles').insert(fields)).select().single());
   await timeline();
  });
 }
 async function comments(p){
  const g=reset();page.append(el('h3','Comments · '+p.title));
  const rows=await result(client.from('feed_comments').select('id,body,approved,member,feed_profiles(handle,avatar)').eq('post',p.id).order('created_at').limit(100));
  if(g!==generation)return;
  rows.forEach(row=>{const card=el('article',null,'feed-comment');page.append(card);button(card,badge(row.feed_profiles),()=>timeline(row.member));card.append(el('p',row.body));if(!row.approved)card.append(el('small','Waiting for review'));if(row.member===uid)button(card,'Delete',async()=>{await result(client.from('feed_comments').delete().eq('id',row.id));await comments(p)})});
  if(!rows.length)page.append(el('p','No comments yet.'));
  const message=input('Add a comment',180);button(page,'Send for review',async()=>{if(!message.value.trim())throw Error('Write a comment first.');await result(client.from('feed_comments').insert({post:p.id,body:message.value.trim()}));await comments(p)});
 }
 async function compose(){
  const g=reset();page.append(el('h3','Share a short'));
  const title=input('Post name (required)',64),caption=input('Description (optional)',200);
  const wrap=el('label','Choose from your phone'),select=el('select');wrap.append(select);page.append(wrap);
  const choices=[];
  for(const r of Object.values(save.state.wallet?.scorebook||{})){const total=r.scores.reduce((a,b)=>a+b,0);choices.push({kind:'scorecard',name:courseName(r.course)+' · '+total+' strokes',detail:courseName(r.course)+' · '+new Date(r.date).toLocaleDateString()+'\n'+r.scores.map((n,i)=>'H'+(i+1)+' · '+n).join('  |  ')})}
  for(const a of achievementRows(save.state).filter(a=>a.now>=a.goal))choices.push({kind:'achievement',name:a.name,detail:a.group+' · '+a.name});
  for(const m of await media.all())choices.push({kind:m.kind,name:m.kind+' · '+new Date(m.date).toLocaleString(),blob:m.blob});
  if(g!==generation)return;
  choices.forEach((c,i)=>select.add(new Option(c.name,i)));
  page.append(el('small','Shared with signed-in club members. Photos and videos come from your in-game camera. Maximum 25 MB.'));
  if(!choices.length){page.append(el('p','Take a photo, finish a round, or unlock an achievement to share it here.'));return}
  button(page,'Publish short',async()=>{
   const c=choices[select.value],name=title.value.trim(),description=caption.value.trim();if(!name)throw Error('Give your short a name.');
   let asset=null;if(c.blob){
    if(c.blob.size>26214400)throw Error('Choose a smaller clip or record a shorter one.');
    const type=c.blob.type.split(';')[0],ext={'image/png':'png','image/jpeg':'jpg','video/mp4':'mp4','video/webm':'webm'}[type];if(!ext)throw Error('This recording format cannot be shared.');
    asset=uid+'/'+crypto.randomUUID()+'.'+ext;await result(bucket.upload(asset,c.blob,{contentType:type}));
   }
   try{await result(client.from('feed_posts').insert({kind:c.kind,title:name,caption:description,detail:c.detail||'',asset}))}catch(e){if(asset)await bucket.remove([asset]);throw e}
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
   const rows=await result(client.from('feed_profiles').select().ilike('handle',key.replaceAll('_','\\\\_')+'%').order('handle').limit(40));
   if(seq!==revision||g!==generation)return;list.replaceChildren();
   rows.forEach(p=>button(list,badge(p),()=>timeline(p.id)));if(!rows.length)list.append(el('p','No matching members.'));
  }
  search.oninput=()=>find().catch(e=>say(e.message));await find();
 }
 async function timeline(profileId=null,following=false){
  if(!me)return settings();const g=reset();const loading=el('p','Loading shorts…');page.append(loading);
  let subs=await result(client.from('feed_subs').select('creator').eq('member',uid));if(g!==generation)return;
  if(profileId){
   const p=await result(client.from('feed_profiles').select().eq('id',profileId).single());if(g!==generation)return;
   const head=el('header',null,'feed-profile');page.append(head);head.append(el('strong',badge(p)));
   if(profileId===uid)button(head,'Edit profile',settings);else{
    const on=subs.some(s=>s.creator===profileId);button(head,on?'Unsubscribe':'Subscribe',async()=>{await result(on?client.from('feed_subs').delete().eq('creator',profileId).eq('member',uid):client.from('feed_subs').insert({creator:profileId}));await timeline(profileId)});
   }
  }
  if(following&&!subs.length){loading.remove();page.append(el('p','Open a member’s profile and subscribe to see their shorts here.'));return}
  const stack=el('div',null,'short-stack');page.append(stack);let offset=0;
  page.onscroll=()=>{const frame=page.getBoundingClientRect();for(const v of stack.querySelectorAll('video')){const r=v.getBoundingClientRect();if(r.bottom<frame.top||r.top>frame.bottom)v.pause()}};
  async function batch(){
   let q=client.from('feed_posts').select('*,feed_profiles(handle,avatar),feed_likes(count)').order('created_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+11);
   if(profileId)q=q.eq('author',profileId);if(following)q=q.in('author',subs.map(s=>s.creator));
   const posts=await result(q);if(g!==generation)return;
   const liked=posts.length?await result(client.from('feed_likes').select('post').eq('member',uid).in('post',posts.map(p=>p.id))):[];
   if(g!==generation)return;
   if(!posts.length&&!offset){
    stack.append(el('h3',following?'No shorts from your subscriptions yet':'No shorts yet'),el('p','Share a scorecard, achievement, or something from your in-game camera.'));
    button(stack,'Create a short',compose);
   }
   for(const p of posts){
    const card=el('article',null,'feed-short'),visual=el('div',null,'feed-visual '+p.kind);card.append(visual);
    if(p.asset){
     const signed=await result(bucket.createSignedUrl(p.asset,3600));if(g!==generation)return;
     const m=el(p.kind==='video'?'video':'img');m.src=signed.signedUrl;
     if(p.kind==='video'){m.controls=true;m.playsInline=true;m.loop=true;m.preload='metadata';m.onplay=()=>stack.querySelectorAll('video').forEach(v=>{if(v!==m)v.pause()})}else {m.alt=p.title;m.loading='lazy'}visual.append(m);
    }else visual.append(el('small',p.kind==='achievement'?'ACHIEVEMENT':'SCORECARD'),el('strong',p.detail));
    stack.append(card);button(card,badge(p.feed_profiles),()=>timeline(p.author));card.append(el('h3',p.title));if(p.caption)card.append(el('p',p.caption));
    const bar=el('div',null,'feed-actions');card.append(bar);let on=liked.some(l=>l.post===p.id),count=p.feed_likes[0]?.count||0;
    const label=()=> (on?'♥':'♡')+' '+count;const like=button(bar,label(),async()=>{await result(on?client.from('feed_likes').delete().eq('post',p.id).eq('member',uid):client.from('feed_likes').insert({post:p.id}));count+=on?-1:1;on=!on;like.textContent=label()});button(bar,'Comments',()=>comments(p));
    if(p.author===uid)button(bar,'Delete',async()=>{if(!confirm('Delete this short?'))return;await result(client.from('feed_posts').delete().eq('id',p.id));if(p.asset)await bucket.remove([p.asset]);await timeline(profileId,following)});
   }
   offset+=posts.length;if(posts.length===12){const more=button(stack,'More shorts',async()=>{await batch();more.remove()})}
  }
  try{await batch()}finally{loading.remove()}
 }
 async function start(){
  const n=++attempt;reset();nav.replaceChildren();page.append(el('h3','Opening Clubhouse Feed…'));
  const slow=setTimeout(()=>{if(n===attempt&&root.isConnected){page.replaceChildren(el('p','The feed is taking longer than usual to connect.'));button(page,'Try again',start)}},8000);
  try{
   const {data,error}=await client.auth.getSession();if(error)throw error;if(!data.session)throw Error('Sign in again to open the feed.');
   const id=data.session.user.id;
   const profile=await result(client.from('feed_profiles').select().eq('id',id).maybeSingle());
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
