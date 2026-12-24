-- Convenções Coletivas separadas por categoria: Comércio e Supermercados,
-- cada uma com sua CCT e, abaixo, os respectivos Termos Aditivos.
-- Idempotente: pode ser executada mais de uma vez.

-- 1) Novas seções
alter table public.documents drop constraint if exists documents_section_check;

-- Documentos já cadastrados nas seções antigas pertenciam ao comércio (única categoria publicada até aqui).
update public.documents set section = 'cct-comercio'     where section = 'cct';
update public.documents set section = 'aditivo-comercio' where section = 'aditivo';

alter table public.documents add constraint documents_section_check
  check (section in ('cct-comercio','aditivo-comercio','cct-supermercado','aditivo-supermercado','complementar','feriados'));

-- 2) CCT do Comércio 2026/2027 (mesmo registro PE000541/2026): passa a apontar para o arquivo enviado pelo sindicato
update public.documents
   set title = 'Convenção Coletiva de Trabalho 2026/2027 – Comércio',
       file_url = '/documentos/cct-comercio-garanhuns-2026-2027.pdf',
       file_name = 'cct-comercio-garanhuns-2026-2027.pdf'
 where file_url = '/documentos/cct-garanhuns-2026-2027.pdf';

-- 3) Novos documentos (created_at = data de registro no MTE, para ordenar do mais recente ao mais antigo)
insert into public.documents (section, title, description, file_url, file_name, mime, created_at)
select v.section, v.title, v.description, v.file_url, v.file_name, 'application/pdf', v.created_at::timestamptz
from (values
  ('cct-comercio',
   'Convenção Coletiva de Trabalho 2026/2027 – Comércio',
   'Vigência: 01/03/2026 a 28/02/2027 – Empregados do Comércio Varejista de Garanhuns/PE – Registro MTE PE000541/2026',
   '/documentos/cct-comercio-garanhuns-2026-2027.pdf', 'cct-comercio-garanhuns-2026-2027.pdf', '2026-06-18T12:00:00-03:00'),
  ('aditivo-comercio',
   'Termo Aditivo à CCT 2026/2027 – Jornada de trabalho (Comércio)',
   'Vigência: 01/12/2026 a 28/02/2027 – Adequação da jornada e do repouso semanal à Emenda Constitucional nº 141/2026 – Registro MTE PE001530/2026 (21/12/2026)',
   '/documentos/termo-aditivo-comercio-garanhuns-2026-2027-pe001530.pdf', 'termo-aditivo-comercio-garanhuns-2026-2027-pe001530.pdf', '2026-12-21T12:00:00-03:00'),
  ('cct-supermercado',
   'Convenção Coletiva de Trabalho 2026/2027 – Supermercados',
   'Vigência: 01/05/2026 a 30/04/2027 – Empregados nas Empresas de Supermercados e Similares – Registro MTE PE000882/2026 (28/08/2026)',
   '/documentos/cct-supermercados-garanhuns-2026-2027.pdf', 'cct-supermercados-garanhuns-2026-2027.pdf', '2026-08-28T12:00:00-03:00'),
  ('cct-supermercado',
   'Convenção Coletiva de Trabalho 2025/2027 – Supermercados',
   'Vigência: 01/05/2025 a 30/04/2027 – Empregados nas Empresas de Supermercados e Similares – Registro MTE PE000861/2025 (15/07/2025)',
   '/documentos/cct-supermercados-garanhuns-2025-2027.pdf', 'cct-supermercados-garanhuns-2025-2027.pdf', '2025-07-15T12:00:00-03:00'),
  ('aditivo-supermercado',
   'Termo Aditivo à CCT 2026/2027 – Jornada de trabalho (Supermercados)',
   'Vigência: 16/12/2026 a 30/04/2027 – Adequação da jornada e da escala 5x2 à Emenda Constitucional nº 141/2026 – Registro MTE PE001449/2026 (11/12/2026)',
   '/documentos/termo-aditivo-supermercados-garanhuns-2026-2027-pe001449.pdf', 'termo-aditivo-supermercados-garanhuns-2026-2027-pe001449.pdf', '2026-12-11T12:00:00-03:00'),
  ('aditivo-supermercado',
   'Termo Aditivo à CCT 2026/2027 – Dia do Mercadeiro (Supermercados)',
   'Vigência: 01/05/2026 a 30/04/2027 – Flexibilização da abertura em 19/10/2026 – Registro MTE PE000989/2026 (24/09/2026)',
   '/documentos/termo-aditivo-supermercados-garanhuns-2026-2027-pe000989.pdf', 'termo-aditivo-supermercados-garanhuns-2026-2027-pe000989.pdf', '2026-09-24T12:00:00-03:00')
) as v(section, title, description, file_url, file_name, created_at)
where not exists (select 1 from public.documents d where d.file_url = v.file_url);
