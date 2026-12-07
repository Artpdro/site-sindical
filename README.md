# Site do Sindilojas Santa Cruz do Capibaribe

Site institucional (React + Vite + Tailwind) com notícias, solicitações de domingos e feriados
e painel administrativo. Os dados ficam no [Supabase](https://supabase.com).

## Como rodar

```bash
npm install --legacy-peer-deps
cp .env.example .env     # preencha as duas variáveis do Supabase
npm run dev
```

Sem o `.env`, o site abre normalmente, mas notícias, solicitações e login do painel ficam indisponíveis.

## Configurar o Supabase (uma vez)

1. Crie um projeto em supabase.com e copie, em **Settings > API**, a *Project URL* e a chave **anon** para o `.env`
   (`VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`). Nunca use a `service_role` no front-end.
2. No **SQL Editor**, execute o arquivo `supabase/migrations/001_init.sql`. Ele cria as tabelas
   (`news`, `holiday_requests`, `admins`), as regras de segurança (RLS) e o bucket de imagens `news-images`.
3. Em **Authentication > Providers > Email**, desative *Allow new users to sign up*.
4. Em **Authentication > Users**, crie o usuário administrador (e-mail e senha, com *Auto Confirm*).
5. No SQL Editor, autorize esse usuário como administrador:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'admin@exemplo.com';
   ```

## Áreas do site

| Endereço | Descrição |
| --- | --- |
| `/noticias`, `/noticias/:slug` | Notícias publicadas (público) |
| `/domingos-e-feriados` | Calendário de feriados e acesso à solicitação |
| `/domingos-e-feriados/solicitar` | Formulário de solicitação de abertura (público) |
| `/admin/login` | Entrada do painel |
| `/admin/solicitacoes` | Solicitações com status (pendente, aprovada, recusada), filtros e busca |
| `/admin/noticias` | Cadastrar, editar, publicar/despublicar e excluir notícias |

`/feriados` continua funcionando e redireciona para `/domingos-e-feriados`.

## Segurança

- Visitantes só leem notícias **publicadas** e só conseguem **criar** solicitações (sempre como pendentes);
  nunca leem, alteram ou excluem solicitações.
- Apenas usuários listados em `public.admins` acessam o painel; a regra é aplicada no banco (RLS), não só na tela.
- Dados institucionais (endereço, telefone, e-mail) ficam em `src/data/sindicato.ts`.
