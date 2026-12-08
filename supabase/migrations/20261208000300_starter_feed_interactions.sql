create table public.starter_likes (
 post uuid not null check(post between 'cadd1e00-1200-4000-8000-000000000001' and 'cadd1e00-1200-4000-8000-000000000100'),
 member uuid default auth.uid() references public.feed_profiles on delete cascade, primary key(post,member));
create table public.starter_subs (
 creator uuid not null check(creator between 'cadd1e00-1100-4000-8000-000000000001' and 'cadd1e00-1100-4000-8000-000000000020'),
 member uuid default auth.uid() references public.feed_profiles on delete cascade,primary key(creator,member));
alter table public.feed_comments add column starter_post uuid check(starter_post between 'cadd1e00-1200-4000-8000-000000000001' and 'cadd1e00-1200-4000-8000-000000000100'),
 alter column post drop not null,
 add constraint comment_has_one_target check(num_nonnulls(post,starter_post)=1);
grant insert(starter_post) on public.feed_comments to authenticated;
create index feed_comments_starter on public.feed_comments(starter_post,created_at) where starter_post is not null;
alter table public.starter_likes enable row level security;
revoke all on public.starter_likes from public,anon,authenticated;
grant select,delete,insert(post) on public.starter_likes to authenticated;
create policy read_members on public.starter_likes for select to authenticated using (true);
create policy add_self on public.starter_likes for insert to authenticated with check(member=(select auth.uid()));
create policy remove_self on public.starter_likes for delete to authenticated using(member=(select auth.uid()));
alter table public.starter_subs enable row level security;
revoke all on public.starter_subs from public,anon,authenticated;
grant select,delete,insert(creator) on public.starter_subs to authenticated;
create policy read_members on public.starter_subs for select to authenticated using (member=(select auth.uid()));
create policy add_self on public.starter_subs for insert to authenticated with check(member=(select auth.uid()));
create policy remove_self on public.starter_subs for delete to authenticated using(member=(select auth.uid()));
