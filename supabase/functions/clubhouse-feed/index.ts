import postgres from 'npm:postgres@3.4.7';
import {createClient} from 'npm:@supabase/supabase-js@2';
const db=postgres(Deno.env.get('SUPABASE_DB_URL')!,{prepare:false,max:1});
const auth=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}});
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'apikey, authorization, content-type, x-client-info','Content-Type':'application/json'};
const reply=(value:unknown,status=200)=>new Response(JSON.stringify(value),{headers,status});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers});
 if(req.method!=='POST')return reply({error:'Use POST.'},405);
 const token=req.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1];
 if(!token)return reply({error:'Sign in to open the feed.'},401);
 const {data,error}=await auth.auth.getUser(token);
 if(error||!data.user)return reply({error:'Sign in again to open the feed.'},401);
 const uid=data.user.id;
 try{
 const a=await req.json();
 const result=await db.begin(async sql=>{
  await sql`set local role authenticated`;
  await sql`select set_config('request.jwt.claim.sub',${uid},true),set_config('request.jwt.claims',${JSON.stringify({sub:uid,role:'authenticated'})},true)`;
  switch(a.op){
  case 'profile':return (await sql`select * from public.feed_profiles where id=${a.id}`)[0]??null;
  case 'create':return (await sql`insert into public.feed_profiles(handle,avatar) values(${a.handle},${a.avatar}) returning *`)[0];
  case 'edit':return (await sql`update public.feed_profiles set handle=${a.handle},avatar=${a.avatar} where id=${uid} returning *`)[0];
  case 'members':return sql`select * from public.feed_profiles where starts_with(lower(handle),lower(${a.key})) order by handle limit 40`;
  case 'subs':return sql`select creator from public.feed_subs where member=${uid}`;
  case 'subscribe':await sql`insert into public.feed_subs(creator) values(${a.id}) on conflict do nothing`;return true;
  case 'unsubscribe':await sql`delete from public.feed_subs where member=${uid} and creator=${a.id}`;return true;
  case 'like':await sql`insert into public.feed_likes(post) values(${a.id}) on conflict do nothing`;return true;
  case 'unlike':await sql`delete from public.feed_likes where member=${uid} and post=${a.id}`;return true;
  case 'post':await sql`insert into public.feed_posts(kind,title,caption,detail,asset) values(${a.kind},${a.title},${a.caption},${a.detail},${a.asset})`;return true;
  case 'deletePost':await sql`delete from public.feed_posts where id=${a.id} and author=${uid}`;return true;
  case 'comment':await sql`insert into public.feed_comments(post,body) values(${a.id},${a.body})`;return true;
  case 'deleteComment':await sql`delete from public.feed_comments where id=${a.id} and member=${uid}`;return true;
  case 'comments':return sql`select c.*,json_build_object('handle',f.handle,'avatar',f.avatar) as feed_profiles from public.feed_comments c join public.feed_profiles f on f.id=c.member where c.post=${a.id} and (c.approved is true or c.member=${uid}) order by c.created_at limit 100`;
  case 'timeline':return sql`select p.*,json_build_object('handle',f.handle,'avatar',f.avatar) as feed_profiles,(select count(*)::int from public.feed_likes l where l.post=p.id) as likes,exists(select from public.feed_likes l where l.post=p.id and l.member=${uid}) as liked from public.feed_posts p join public.feed_profiles f on f.id=p.author where (${a.id}::uuid is null or p.author=${a.id}::uuid) and (not ${a.following}::boolean or exists(select from public.feed_subs s where s.creator=p.author and s.member=${uid})) order by p.created_at desc,p.id desc limit 12 offset ${Math.max(0,Math.min(100000,Number(a.offset)||0))}`;
  default:throw Error('Unknown feed action.');
  }
 });
 return reply({result});
 }catch(e){console.error('Feed request failed',e.code||e.name);return reply({error:e.code==='23505'?'That feed username is taken.':'The feed could not finish this request. Please try again.'})}
});