-- ============================================================================
-- KONG STYLES - Esquema de Producción para Supabase + Vercel
-- Ejecutar en Supabase -> SQL Editor
-- ============================================================================

-- 1. Estado completo de la tienda (productos, categorías, sliders, secciones, textos)
create table if not exists public.store_state (
  id text primary key default 'main',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.store_state enable row level security;

-- Lectura pública opcional (el backend usa service_role para leer/escribir)
drop policy if exists "Public read store_state" on public.store_state;
create policy "Public read store_state"
  on public.store_state
  for select
  using (true);

-- 2. Credenciales del administrador (NUNCA expuestas al público)
create table if not exists public.admin_credentials (
  id text primary key default 'primary',
  email text not null,
  password_hash text not null,
  updated_at timestamptz not null default now()
);

-- RLS habilitado SIN políticas públicas: solo service_role puede leer/escribir desde el servidor
alter table public.admin_credentials enable row level security;

-- 3. Bucket público para imágenes de la tienda (productos, portada, lookbook, logo)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'store-media',
  'store-media',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];

-- Política de lectura pública para las imágenes en store-media
drop policy if exists "Public read store-media" on storage.objects;
create policy "Public read store-media"
  on storage.objects
  for select
  using (bucket_id = 'store-media');
