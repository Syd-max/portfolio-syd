-- Run once in the Supabase SQL Editor. No service-role key is needed by the app.
begin;
create table public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.portfolio_admins enable row level security;
revoke all on public.portfolio_admins from anon, authenticated;
grant select on public.portfolio_admins to authenticated;
create policy "Admins may read only their own membership" on public.portfolio_admins
  for select to authenticated using (user_id = (select auth.uid()));

create function public.is_portfolio_admin() returns boolean language sql stable security definer
  set search_path = '' as $$
    select exists(select 1 from public.portfolio_admins where user_id = (select auth.uid()));
  $$;
revoke all on function public.is_portfolio_admin() from public, anon;
grant execute on function public.is_portfolio_admin() to authenticated;

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (length(slug) between 2 and 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check(length(title) between 2 and 100),
  category text not null check(length(category) between 2 and 60),
  summary text not null check(length(summary) between 5 and 240),
  description text not null check(length(description) between 10 and 10000),
  technologies text[] not null default '{}' check(cardinality(technologies)<=20),
  image_url text check(image_url is null or (length(image_url)<=2048 and image_url ~ '^https://')),
  github_url text check(github_url is null or (length(github_url)<=2048 and github_url ~ '^https://')),
  live_url text check(live_url is null or (length(live_url)<=2048 and live_url ~ '^https://')),
  status text not null default 'draft' check(status in ('draft','published')),
  featured boolean not null default false,
  sort_order integer not null default 0 check(sort_order between 0 and 9999),
  created_at timestamptz not null default now()
);
create index projects_public_order on public.projects(status,sort_order);
alter table public.projects enable row level security;
revoke all on public.projects from anon,authenticated;
grant select on public.projects to anon,authenticated;
grant insert,update,delete on public.projects to authenticated;
create policy "Visitors see published projects" on public.projects for select to anon,authenticated using(status='published');
create policy "Owners read all projects" on public.projects for select to authenticated using((select public.is_portfolio_admin()));
create policy "Owners create projects" on public.projects for insert to authenticated with check((select public.is_portfolio_admin()));
create policy "Owners update projects" on public.projects for update to authenticated using((select public.is_portfolio_admin())) with check((select public.is_portfolio_admin()));
create policy "Owners delete projects" on public.projects for delete to authenticated using((select public.is_portfolio_admin()));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('project-images','project-images',true,4194304,array['image/png','image/jpeg','image/webp']);
-- Only upload public project artwork here. Draft records stay private, but bucket URLs are public.
create policy "Owners upload project images" on storage.objects for insert to authenticated
with check(bucket_id='project-images' and (select public.is_portfolio_admin()) and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Owners read uploaded image metadata" on storage.objects for select to authenticated
using(bucket_id='project-images' and (select public.is_portfolio_admin()) and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Owners delete their project images" on storage.objects for delete to authenticated
using(bucket_id='project-images' and (select public.is_portfolio_admin()) and (storage.foldername(name))[1]=(select auth.uid())::text);

insert into public.projects(slug,title,category,summary,description,live_url,status,featured,sort_order) values
('litera-smart-library','LITERA','Web application','A smarter home for the school library.','LITERA Smart Library is a digital library management system for SMAN 4 Tangerang Selatan. A real-world exploration of bringing library management into a database-driven web application.','https://litera-sman4.vercel.app/','published',true,0),
('indscript-community','Indscript Community','Community','Connecting people. Keeping things organised.','A community platform with member registration and approval management. The project brings the public registration experience and the administrative approval workflow into one web platform.','https://byirsyad.web.id/','published',true,1),
('pride-industri-2026','PRIDE Industri 2026','Event website','From the first sign-up to the final check-in.','An event website for PRIDE Industri 2026, featuring competition registration, administration dashboards, and QR-based attendance. Built around the practical needs of running an event online and on the ground.','https://prideindustri.web.id/','published',true,2);
commit;
