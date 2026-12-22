# Publicação na Hostinger e uso do painel

O site continua sendo React (Vite). O que é novo: uma pasta `public/api/` (PHP + MySQL) que a Hostinger executa
nativamente, sem Node em produção. Tudo fica no mesmo domínio: `https://seudominio.com.br/admin`.

## 1. Preparar no hPanel (uma vez)
1. **Banco de dados:** *Bancos de dados > MySQL* → crie banco + usuário + senha. Anote os três.
2. **E-mail:** *E-mails > Contas de e-mail* → crie uma caixa (ex.: `site@seudominio.com.br`). Anote a senha.
   SMTP da Hostinger: `smtp.hostinger.com`, porta `465` (SSL).
3. **PHP:** *Avançado > Configuração do PHP* → versão **8.1 ou superior**; extensões `pdo_mysql`, `mbstring`, `fileinfo`, `openssl` ligadas (padrão).
   Confira `upload_max_filesize` e `post_max_size` ≥ 16M.
4. **SSL** ativo para o domínio (o `.htaccess` força HTTPS).

## 2. Gerar o site e enviar
```bash
npm ci --legacy-peer-deps
npm run build
```
Envie **todo o conteúdo de `dist/`** (inclusive o arquivo oculto `.htaccess`) para `public_html/` pelo Gerenciador de Arquivos ou FTP.
> Se o Gerenciador de Arquivos esconder arquivos ocultos, ative "mostrar arquivos ocultos".

## 3. Configurar segredos (nunca vão para o Git)
Em `public_html/api/`, copie `config.example.php` para **`config.php`** e preencha: banco, SMTP, `mail_from`,
`holiday_to` (quem recebe as solicitações de feriado) e um `setup_token` longo e aleatório.
As tabelas e o conteúdo atual do site (documentos e notícias) são criados automaticamente no primeiro acesso.

## 4. Criar o administrador
1. Abra `https://seudominio.com.br/api/install.php`, informe o `setup_token`, nome, e-mail e senha (mín. 10 caracteres).
2. **Apague `api/install.php` do servidor.** (Ele já se bloqueia sozinho depois do primeiro admin.)
3. Entre em `https://seudominio.com.br/admin`.

## 5. Permissões
`api/storage/` e `uploads/` (com `documents/` e `news/`) precisam ser graváveis pelo PHP (normalmente 755 já basta na Hostinger).

## Uso do painel
- **Documentos:** escolha a aba/seção, título, descrição e envie o arquivo (PDF, Word, Excel, PowerPoint, JPG, PNG — até 15 MB) ou informe um link.
  Editar permite substituir o arquivo; excluir apaga o arquivo do servidor. Aparece no site na hora.
- **Notícias:** crie, edite, exclua; rascunho não aparece no site; data futura agenda a publicação. Imagem até 5 MB.
- **Formulário de feriados** (`/abertura-feriados`): grava a solicitação no banco **e** envia o e-mail para `holiday_to`.
  Se o SMTP falhar, o visitante vê uma mensagem de erro e a solicitação fica no banco com `email_sent = 0` e o motivo em `email_error`.

## Desenvolvimento local
`php -S 127.0.0.1:8099 -t public` (com `db_driver => 'sqlite'` no `config.php`) e, em outro terminal, `npm run dev`
(o Vite encaminha `/api` e `/uploads` para o PHP).

## Segurança (resumo)
Senhas com `password_hash`; sessão HttpOnly + SameSite=Strict (+ Secure em HTTPS), expira por inatividade; token CSRF e checagem
de origem em toda escrita; bloqueio após 5 logins errados (15 min); uploads validados por extensão, conteúdo real (finfo) e assinatura,
renomeados pelo servidor e sem execução de scripts em `uploads/`; consultas com prepared statements; textos das notícias exibidos como texto puro.
