-- Sindilojas Garanhuns – documentos gerenciáveis pelo painel + acompanhamento de e-mail
-- Execute no SQL Editor do Supabase DEPOIS de 001_init.sql e 002_holiday_requests_via_function.sql.
-- É idempotente: pode ser executado mais de uma vez.

-- ============ Documentos (abas/seções do site) ============
-- Seções:  cct | aditivo | complementar  -> página "Convenções Coletivas"
--          feriados                       -> página "Feriados" (só aparece se houver documentos)
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('cct','aditivo','complementar','feriados')),
  title text not null check (char_length(title) between 3 and 200),
  description text check (description is null or char_length(description) <= 500),
  -- URL pública para visualizar/baixar (storage ou arquivo estático do site)
  file_url text not null,
  -- caminho dentro do bucket "documents"; nulo para arquivos estáticos migrados de /public
  file_path text,
  file_name text,
  file_size bigint check (file_size is null or file_size between 1 and 15728640),
  mime text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists documents_section_idx on public.documents (section, created_at desc);
alter table public.documents enable row level security;

drop trigger if exists documents_touch on public.documents;
create trigger documents_touch before update on public.documents
  for each row execute function public.touch_updated_at();

-- Visitantes: somente leitura. Administradores: acesso total.
drop policy if exists "documents_public_read" on public.documents;
create policy "documents_public_read" on public.documents
  for select to anon, authenticated using (true);

drop policy if exists "documents_admin_all" on public.documents;
create policy "documents_admin_all" on public.documents
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ============ Storage (arquivos dos documentos) ============
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'documents', 'documents', true, 15728640,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'image/jpeg', 'image/png'
  ]
)
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "documents_files_public_read" on storage.objects;
create policy "documents_files_public_read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'documents');

drop policy if exists "documents_files_admin_write" on storage.objects;
create policy "documents_files_admin_write" on storage.objects
  for all to authenticated
  using (bucket_id = 'documents' and public.is_admin())
  with check (bucket_id = 'documents' and public.is_admin());

-- ============ Acompanhamento do envio de e-mail das solicitações ============
alter table public.holiday_requests add column if not exists email_sent boolean not null default false;
alter table public.holiday_requests add column if not exists email_error text;

-- ============ Conteúdo que já existia no site (passa a ser gerenciável) ============
-- CCT 2026/2027 (arquivo já publicado em /public/documentos)
insert into public.documents (section, title, description, file_url, file_name, mime)
select 'cct',
       'Convenção Coletiva de Trabalho 2026/2027',
       'Vigência: 01/03/2026 a 28/02/2027 – Empregados do Comércio Varejista de Garanhuns/PE – Registro MTE PE000541/2026',
       '/documentos/cct-garanhuns-2026-2027.pdf',
       'cct-garanhuns-2026-2027.pdf',
       'application/pdf'
where not exists (select 1 from public.documents where file_url = '/documentos/cct-garanhuns-2026-2027.pdf');

-- Notícia "Seminário Pós NRF 2026" (antes só estática no código)
insert into public.news (title, slug, summary, content, cover_url, category, status, published_at)
values (
  'Seminário Pós NRF 2026 chega a Garanhuns em 6 de abril',
  'seminario-pos-nrf-2026-garanhuns',
  'Em sua terceira turma, o seminário leva a Garanhuns as principais tendências do varejo mundial, inspiradas na NRF 2026. Inscrições gratuitas.',
  E'Vem aí o Seminário Pós NRF 2026! Em sua terceira turma, o encontro chega a Garanhuns com ainda mais força, levando as principais tendências do varejo mundial, inspiradas na NRF 2026.\n\nA próxima parada será em Garanhuns, no dia 6 de abril, das 18h às 22h, no Centro Cultural Sesc, com uma noite de muito conteúdo, inovação e insights que podem transformar o seu negócio.\n\nA iniciativa é da Fecomércio PE, com apoio do Sebrae, Sesc, Senac e Sindilojas Garanhuns. Novas cidades também vão receber o seminário.\n\nServiço\nData: 6 de abril\nHorário: das 18h às 22h\nLocal: Centro Cultural Sesc – R. Cônego Benigno Lira, Centro, Garanhuns – PE\nInscrições gratuitas (link disponível no perfil do Sindilojas Garanhuns no Instagram).',
  '/noticias/seminario-pos-nrf-2026.jpg',
  'Eventos',
  'published',
  '2026-03-23T12:00:00-03:00'
)
on conflict (slug) do nothing;
