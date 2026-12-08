create table public.feed_profiles (
 id uuid primary key default auth.uid() references auth.users on delete cascade,
 handle text not null check(handle ~ '^[A-Za-z0-9_]{3,24}$'),
 avatar text not null default 'flag' check(avatar in ('flag','ball','trophy','pine','sun','bird'))
);
create unique index feed_handle on public.feed_profiles(lower(handle));
create table public.feed_posts (
 id uuid primary key default gen_random_uuid(),
 author uuid not null default auth.uid() references public.feed_profiles on delete cascade,
 kind text not null check(kind in ('photo','video','scorecard','achievement')),
 title text not null check(length(trim(title)) between 1 and 64),
 caption text not null default '' check(length(caption)<=200),
 detail text not null default '' check(length(detail)<=600),
 asset text, created_at timestamptz not null default now(),
 check(case when kind in ('photo','video') then asset is not null and asset ~ ('^'||author::text||'/[0-9a-f-]{36}[.](png|jpg|webm|mp4)$') else asset is null end)
);
create index feed_recent on public.feed_posts(created_at desc,id desc);
create table public.feed_likes(post uuid references public.feed_posts on delete cascade,member uuid default auth.uid() references public.feed_profiles on delete cascade,primary key(post,member));
create table public.feed_subs(creator uuid references public.feed_profiles on delete cascade,member uuid default auth.uid() references public.feed_profiles on delete cascade,primary key(creator,member),check(creator<>member));
create table public.feed_comments(id uuid primary key default gen_random_uuid(),post uuid not null references public.feed_posts on delete cascade,member uuid not null default auth.uid() references public.feed_profiles on delete cascade,body text not null check(length(trim(body)) between 1 and 180),approved boolean not null default false,created_at timestamptz not null default now());
create index feed_comments_post on public.feed_comments(post,created_at);
alter table public.feed_profiles enable row level security;
revoke all on public.feed_profiles from public,anon,authenticated;
grant select,delete on public.feed_profiles to authenticated;
create policy members_read on public.feed_profiles for select to authenticated using (true);
create policy own_insert on public.feed_profiles for insert to authenticated with check (id=(select auth.uid()));
create policy own_delete on public.feed_profiles for delete to authenticated using (id=(select auth.uid()));
alter table public.feed_posts enable row level security;
revoke all on public.feed_posts from public,anon,authenticated;
grant select,delete on public.feed_posts to authenticated;
create policy members_read on public.feed_posts for select to authenticated using (true);
create policy own_insert on public.feed_posts for insert to authenticated with check (author=(select auth.uid()));
create policy own_delete on public.feed_posts for delete to authenticated using (author=(select auth.uid()));
alter table public.feed_likes enable row level security;
revoke all on public.feed_likes from public,anon,authenticated;
grant select,delete on public.feed_likes to authenticated;
create policy members_read on public.feed_likes for select to authenticated using (true);
create policy own_insert on public.feed_likes for insert to authenticated with check (member=(select auth.uid()));
create policy own_delete on public.feed_likes for delete to authenticated using (member=(select auth.uid()));
alter table public.feed_subs enable row level security;
revoke all on public.feed_subs from public,anon,authenticated;
grant select,delete on public.feed_subs to authenticated;
create policy members_read on public.feed_subs for select to authenticated using (true);
create policy own_insert on public.feed_subs for insert to authenticated with check (member=(select auth.uid()));
create policy own_delete on public.feed_subs for delete to authenticated using (member=(select auth.uid()));
alter table public.feed_comments enable row level security;
revoke all on public.feed_comments from public,anon,authenticated;
grant select,delete on public.feed_comments to authenticated;
create policy members_read on public.feed_comments for select to authenticated using (approved or member=(select auth.uid()));
create policy own_insert on public.feed_comments for insert to authenticated with check (member=(select auth.uid()) and not approved);
create policy own_delete on public.feed_comments for delete to authenticated using (member=(select auth.uid()));
grant insert(handle,avatar),update(handle,avatar) on public.feed_profiles to authenticated;
create policy edit_self on public.feed_profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
grant insert(title,caption,kind,detail,asset) on public.feed_posts to authenticated;
grant insert(post) on public.feed_likes to authenticated;
grant insert(creator) on public.feed_subs to authenticated;
grant insert(post,body) on public.feed_comments to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('clubhouse-feed','clubhouse-feed',false,26214400,array['image/jpeg','image/png','video/webm','video/mp4']);
create policy feed_media_upload on storage.objects for insert to authenticated with check(bucket_id='clubhouse-feed' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy feed_media_read on storage.objects for select to authenticated using(bucket_id='clubhouse-feed' and ((storage.foldername(name))[1]=(select auth.uid())::text or exists(select 1 from public.feed_posts p where p.asset=name)));
create policy feed_media_delete on storage.objects for delete to authenticated using(bucket_id='clubhouse-feed' and (storage.foldername(name))[1]=(select auth.uid())::text);
