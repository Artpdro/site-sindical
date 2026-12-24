# Sindilojas Garanhuns – Site institucional

Vite + React + TypeScript + Tailwind + shadcn/ui, com Supabase (auth, banco e storage) para notícias, área administrativa e solicitações de domingos/feriados.

## Rodando localmente
```bash
npm install --legacy-peer-deps
cp .env.example .env   # preencha com os dados do seu projeto Supabase
npm run dev
```

## Configuração do Supabase
1. Crie um projeto em supabase.com e copie **Project URL** e **anon key** para o `.env` (nunca use a `service_role` no frontend).
2. No **SQL Editor**, execute, nesta ordem: `001_init.sql` (tabelas, RLS, bucket de imagens), `002_holiday_requests_via_function.sql`, `003_documents_and_admin.sql` (documentos, bucket de arquivos e importação do conteúdo que já existia no site: CCT 2026/2027 e notícia do Seminário Pós NRF) e `004_cct_comercio_supermercados.sql` (separa as Convenções Coletivas em Comércio e Supermercados, cada uma com seus Termos Aditivos, e importa os PDFs de `public/documentos`). Todas podem ser executadas mais de uma vez.
3. **Authentication > Providers > Email**: desative **Allow new users to sign up** (não há cadastro público).
4. **Authentication > Users > Add user**: crie o administrador (e-mail + senha forte, Auto Confirm).
5. Autorize-o como admin no SQL Editor:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'admin@exemplo.com';
   ```
6. Acesse `/admin` (a tela de login aparece nessa mesma URL).

## E-mail das solicitações de domingos/feriados
As solicitações são enviadas pela Edge Function `supabase/functions/holiday-request` (grava no banco e envia e-mail via [Resend](https://resend.com)).
```bash
supabase functions deploy holiday-request --no-verify-jwt
supabase secrets set RESEND_API_KEY=re_xxx NOTIFY_EMAIL=arthurplima17@gmail.com
```
A função **sempre grava a solicitação antes** de tentar o e-mail e informa se o aviso saiu de fato (`emailSent`): o visitante só vê "enviada com sucesso" quando o e-mail foi aceito pelo Resend; caso contrário vê "registrada, mas o aviso por e-mail falhou" com o telefone do sindicato. O motivo da falha fica em `holiday_requests.email_error` (painel do Supabase). `NOTIFY_EMAIL` aceita vários destinatários separados por vírgula. Sem domínio verificado no Resend, o remetente `onboarding@resend.dev` só entrega para o e-mail da conta Resend; para outros destinatários, verifique um domínio e defina `MAIL_FROM`.

## Painel administrativo (`/admin`)
- **Notícias:** criar, editar, excluir, rascunho/publicar, imagem de destaque, categoria e data (data futura agenda).
- **Documentos:** enviar, substituir e excluir arquivos nas páginas do site, com título e descrição. Seções: *Convenções Coletivas* (CCT, Termos Aditivos, Documentos Complementares) e *Feriados* (o bloco "Documentos" só aparece na página quando há arquivos). PDF, Word, Excel, PowerPoint, JPG ou PNG, até 15 MB; extensão, tamanho e assinatura real do arquivo são validados no navegador e o bucket também limita tipo e tamanho no servidor.
- Para criar novas seções de documentos, inclua a chave em `DOCUMENT_SECTIONS` (`src/lib/documents.ts`) e na restrição `documents_section_check` do banco.

## Conteúdo estático (contingência)
`src/data/noticias.ts` e `src/data/convencoes.ts` só são exibidos se o Supabase não estiver configurado ou estiver fora do ar. Com o banco ativo, vale somente o que está no banco, então o que o admin excluir não reaparece. As migrações 003 e 004 importam esse conteúdo para o banco para que possa ser gerenciado.

## Acesso administrativo
Não há link público para o painel: acesse digitando `/admin` (ou `/admin/login`) na URL do site.

## Segurança
- Visitantes só leem notícias `published` (política RLS); criar/editar/excluir exige estar em `public.admins`.
- Solicitações de domingos/feriados: visitantes só podem inserir (nunca ler); administradores acessam pelo painel do Supabase.
- Upload de imagens restrito a admins (JPG/PNG/WebP até 5 MB).

## Conteúdos a preencher (arquivos em `src/data`)
`site.ts` (contato e logo), `diretoria.ts`, `feriados.ts`, `convencoes.ts`, `parceiros.ts`.
Para a logo: coloque o arquivo em `public/` e defina `logoSrc` em `site.ts`.

## Deploy no Netlify
O repositório já traz `netlify.toml` (build, redirecionamento SPA, cabeçalhos de segurança e `noindex` no `/admin`), `.nvmrc` (Node 22) e `.npmrc`.

1. **Supabase primeiro** (veja acima): rode `001_init.sql` e `002_...sql`, desative o cadastro público, crie o admin e publique a função `holiday-request`.
2. No Netlify: **Add new site > Import from Git**, escolha este repositório e a branch. Build e pasta já vêm do `netlify.toml` (`npm run build` / `dist`).
3. **Site configuration > Environment variables**: `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (use apenas a chave `anon`). Essas variáveis são lidas **no build**: depois de alterá-las, faça *Trigger deploy*.
4. No Supabase, **Authentication > URL Configuration**: defina *Site URL* com o endereço do Netlify (ex.: `https://seu-site.netlify.app`) e adicione-o em *Redirect URLs*.
5. Acesse `https://seu-site.netlify.app/admin` (não há link no site), entre com o usuário admin e gerencie as notícias.

## Deploy na Hostinger (hospedagem estática)
O site é estático (o "backend" é o Supabase), então basta enviar a pasta `dist`:
1. Crie o `.env` local com `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (as variáveis são embutidas **no build**).
2. `npm install --legacy-peer-deps && npm run build`.
3. No hPanel, ative o **SSL** do domínio e envie **todo o conteúdo de `dist/`** (inclusive o arquivo oculto `.htaccess`) para `public_html/`. O `.htaccess` faz o fallback do React Router (`/admin`, `/noticias/...`), força HTTPS, aplica cabeçalhos de segurança e `noindex` no admin.
4. No Supabase, em **Authentication > URL Configuration**, defina *Site URL* e *Redirect URLs* com o domínio.
5. Acesse `https://seudominio.com.br/admin`.

Outras hospedagens: configure o fallback de todas as rotas para `index.html` e as mesmas variáveis.

## Deploy (genérico)
Site SPA: configure fallback de todas as rotas para `index.html` e as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no provedor.
