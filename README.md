# Site do Sindilojas Santa Cruz do Capibaribe

Site institucional (React + Vite + Tailwind) com notícias, painel administrativo e formulário de
solicitação de domingos e feriados. As notícias ficam no [Supabase](https://supabase.com); as solicitações
não são guardadas em banco: cada cadastro **chega por e-mail** ao sindicato.

## Como rodar

```bash
npm install --legacy-peer-deps
cp .env.example .env     # preencha as duas variáveis do Supabase
npm run dev
```

Sem o `.env`, o site abre normalmente, mas o painel, o login e o envio de solicitações ficam indisponíveis.

**Notícias (modo atual: fixas).** O site exibe somente as notícias de `src/data/noticiasIniciais.ts`, sem depender do
Supabase. Para publicar outra, acrescente um item nesse arquivo e coloque a imagem em `public/imagens/noticias/`.
Para voltar às notícias cadastradas no painel `/admin/noticias`, adicione `VITE_NOTICIAS_DO_BANCO=true` ao `.env`.

## Configurar o Supabase (uma vez)

1. Crie um projeto em supabase.com e copie, em **Settings > API**, a *Project URL* e a chave **anon** para o `.env`
   (`VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`). Nunca use a `service_role` no front-end.
2. No **SQL Editor**, execute o arquivo `supabase/migrations/001_init.sql`. Ele cria as tabelas
   (`news`, `admins`), as regras de segurança (RLS) e o bucket de imagens `news-images`.
3. Em **Authentication > Providers > Email**, desative *Allow new users to sign up*.
4. Em **Authentication > Users**, crie o usuário administrador (e-mail e senha, com *Auto Confirm*).
5. No SQL Editor, autorize esse usuário como administrador:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'admin@exemplo.com';
   ```
6. (Só se for usar as notícias do painel, com `VITE_NOTICIAS_DO_BANCO=true`) Publicar a primeira notícia, com o informativo dos feriados de novembro: no SQL Editor, execute
   `supabase/migrations/002_noticia_feriados_novembro.sql`. Pode ser executado mais de uma vez sem duplicar, e a notícia
   depois é editada ou excluída em `/admin/noticias` como qualquer outra. A imagem de capa fica em `public/imagens/noticias/`.

## Receber as solicitações por e-mail (uma vez)

O formulário chama a função `supabase/functions/holiday-request`, que valida os dados e envia o e-mail pelo
[Resend](https://resend.com). O site só mostra "Solicitação enviada" se o e-mail foi aceito pelo Resend.

1. Crie uma conta no Resend e uma chave de API (*API Keys*).
2. Com a [Supabase CLI](https://supabase.com/docs/guides/cli) logada e ligada ao projeto (`supabase link`):

   ```bash
   supabase secrets set RESEND_API_KEY=re_xxxxxxxx NOTIFY_EMAIL=email-do-sindicato@exemplo.com
   supabase functions deploy holiday-request --no-verify-jwt
   ```

   - `NOTIFY_EMAIL` é quem recebe as solicitações (aceita vários, separados por vírgula). Não há destinatário padrão no código.
   - Opcionais: `MAIL_FROM` (remetente, ex.: `Sindilojas Santa Cruz <avisos@seudominio.com.br>`) e
     `ALLOWED_ORIGIN` (ex.: `https://seusite.com.br`) para aceitar pedidos só do seu domínio.
3. Atenção ao remetente: sem `MAIL_FROM` a função usa `onboarding@resend.dev`, que só entrega no e-mail
   usado para criar a conta do Resend. Para enviar a qualquer destinatário, verifique um domínio no Resend e configure `MAIL_FROM`.

O e-mail traz empresa, tipo (domingo/feriado), data, responsável, telefone, e-mail e observações; ao clicar em
*Responder*, a resposta vai direto para a empresa.

## Áreas do site

| Endereço | Descrição |
| --- | --- |
| `/noticias`, `/noticias/:slug` | Notícias publicadas (público) |
| `/domingos-e-feriados` | Calendário de feriados e acesso à solicitação |
| `/domingos-e-feriados/solicitar` | Formulário de solicitação de abertura (público); envia e-mail ao sindicato |
| `/admin/login` | Entrada do painel |
| `/admin/noticias` | Cadastrar, editar, publicar/despublicar e excluir notícias |

`/feriados` continua funcionando e redireciona para `/domingos-e-feriados`.

## Segurança

- Visitantes só leem notícias **publicadas**; não escrevem em nenhuma tabela.
- O formulário não grava dados no banco e a chave do Resend fica só como *secret* da função (nunca no front-end).
  A função valida tudo no servidor e ignora robôs (campo-isca).
- Apenas usuários listados em `public.admins` acessam o painel; a regra é aplicada no banco (RLS), não só na tela.
- Dados institucionais (endereço, telefone, e-mail) ficam em `src/data/sindicato.ts`.
