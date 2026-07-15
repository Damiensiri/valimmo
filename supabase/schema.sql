create extension if not exists pgcrypto;

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  legacy_id integer,
  category text not null check (category in ('location', 'vente', 'commerce')),
  transaction text check (transaction in ('location', 'vente')),
  title text not null,
  city text not null,
  property_type text not null,
  surface numeric(10,2),
  price numeric(12,2),
  rent numeric(12,2),
  deposit numeric(12,2),
  fees numeric(12,2),
  charges numeric(12,2),
  description text not null default '',
  images jsonb not null default '[]'::jsonb,
  dpe_url text,
  ges_url text,
  status text not null default 'disponible'
    check (status in ('disponible', 'reserve', 'loue', 'vendu')),
  visible boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint properties_category_transaction_check check (
    (category = 'location' and transaction = 'location') or
    (category = 'vente' and transaction = 'vente') or
    (category = 'commerce' and transaction in ('location', 'vente'))
  )
);

create unique index if not exists properties_category_legacy_id_idx
  on public.properties(category, legacy_id)
  where legacy_id is not null;

create index if not exists properties_public_listing_idx
  on public.properties(category, visible, status, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists properties_set_updated_at on public.properties;
create trigger properties_set_updated_at
before update on public.properties
for each row execute function public.set_updated_at();

alter table public.properties enable row level security;

drop policy if exists "Public can read visible properties" on public.properties;
create policy "Public can read visible properties"
on public.properties for select
to anon, authenticated
using (visible = true or auth.role() = 'authenticated');

drop policy if exists "Authenticated users can insert properties" on public.properties;
create policy "Authenticated users can insert properties"
on public.properties for insert
to authenticated
with check (true);

drop policy if exists "Authenticated users can update properties" on public.properties;
create policy "Authenticated users can update properties"
on public.properties for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated users can delete properties" on public.properties;
create policy "Authenticated users can delete properties"
on public.properties for delete
to authenticated
using (true);

grant usage on schema public to anon, authenticated;
grant select on public.properties to anon;
grant select, insert, update, delete on public.properties to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'property-media', 'property-media', true, 10485760,
  array['image/jpeg','image/png','image/webp','image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view property media" on storage.objects;
create policy "Public can view property media"
on storage.objects for select
to public
using (bucket_id = 'property-media');

drop policy if exists "Authenticated users can upload property media" on storage.objects;
create policy "Authenticated users can upload property media"
on storage.objects for insert
to authenticated
with check (bucket_id = 'property-media');

drop policy if exists "Authenticated users can update property media" on storage.objects;
create policy "Authenticated users can update property media"
on storage.objects for update
to authenticated
using (bucket_id = 'property-media')
with check (bucket_id = 'property-media');

drop policy if exists "Authenticated users can delete property media" on storage.objects;
create policy "Authenticated users can delete property media"
on storage.objects for delete
to authenticated
using (bucket_id = 'property-media');
