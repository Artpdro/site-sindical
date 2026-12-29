# Publicação na Hostinger (Premium Web Hosting)

O site é React (Vite) e o servidor usa **PHP + MySQL** da própria Hostinger (pasta `public/api/`). Não há Node nem serviço externo em produção.
Tudo fica no mesmo domínio: `https://seudominio.com.br/admin`.

## 1. Preparar no hPanel (uma vez)
1. **SSL:** ative o SSL gratuito do domínio (o `.htaccess` força HTTPS).
2. **Banco de dados:** *Bancos de dados > Gerenciamento > MySQL*. Crie banco, usuário e senha e anote os três (o hPanel acrescenta o prefixo `u123456789_`).
3. **E-mail:** *E-mails > Contas de e-mail*. Crie uma caixa (ex.: `site@seudominio.com.br`) e anote a senha. SMTP da Hostinger: `smtp.hostinger.com`, porta `465` (SSL).
4. **PHP:** *Avançado > Configuração do PHP*. Use a versão **8.1 ou superior**. Confirme as extensões `pdo_mysql`, `mbstring`, `fileinfo` e `openssl` (já vêm ligadas) e `upload_max_filesize` e `post_max_size` de pelo menos **16M**.

## 2. Gerar o site (na sua máquina)
```bash
npm install --legacy-peer-deps
npm run build
```
Não há variáveis de ambiente nem chaves no build.

## 3. Enviar
No **Gerenciador de Arquivos** (ou FTP), envie **todo o conteúdo de `dist/`** para `public_html/`, incluindo o arquivo oculto `.htaccess` (ative "mostrar arquivos ocultos" para conferir). Isso envia o site, a API (`api/`), os PDFs das CCTs (`documentos/`) e a pasta `uploads/`.

## 4. Configurar (segredos nunca vão para o Git)
Em `public_html/api/`, copie `config.example.php` para **`config.php`** e preencha:
- `db_host` (`localhost`), `db_name`, `db_user`, `db_pass`;
- `smtp_user`, `smtp_pass` e `mail_from` (use o **mesmo** endereço da caixa criada);
- `holiday_to`: e-mail(s) do sindicato que recebem as solicitações de domingos e feriados (vários, separados por vírgula);
- `setup_token`: um texto longo e aleatório, usado só uma vez no passo 5.

As tabelas e o conteúdo atual (CCTs, aditivos e a notícia do Seminário) são criados **automaticamente no primeiro acesso ao site**.

## 5. Criar o administrador
1. Abra `https://seudominio.com.br/api/install.php`, informe o `setup_token`, nome, e-mail e senha (mínimo 10 caracteres).
2. **Apague `api/install.php` do servidor.** (Ele também se bloqueia sozinho depois do primeiro admin.)
3. Entre em `https://seudominio.com.br/admin` (não há link público para o painel).

## 6. Teste obrigatório depois de publicar
1. Abra `https://seudominio.com.br/api/config.php`: deve dar **403** (se abrir algo, avise).
2. Entre no `/admin`, suba um documento e crie uma notícia.
3. Envie o formulário de **Solicitação de Domingos e Feriados** e confira se o e-mail chegou em `holiday_to`. Se o e-mail falhar, o visitante vê o aviso "registrada, mas não conseguimos enviar o aviso por e-mail" e o motivo fica na coluna `email_error` da tabela `holiday_requests` (phpMyAdmin).

## Atualizar o site depois
Gere o build de novo e envie o conteúdo de `dist/` **por cima**. **Não apague nem substitua** `api/config.php`, `api/storage/` e `uploads/`: contêm suas senhas, as sessões e os arquivos enviados pelo painel.
Faça backup do banco (hPanel > Backups, ou exportação no phpMyAdmin) e da pasta `uploads/`.

## Uso do painel (`/admin`)
- **Notícias:** criar, editar, excluir, rascunho/publicar, imagem de destaque (JPG, PNG ou WebP, até 5 MB), categoria e data (data futura agenda a publicação).
- **Documentos:** enviar, substituir e excluir arquivos nas páginas do site, com título e descrição. Seções: Convenções Coletivas (Comércio e Supermercados, cada um com CCT e Termos Aditivos, mais Documentos Complementares) e Feriados. Formatos: PDF, Word, Excel, PowerPoint, JPG, PNG, até 15 MB.

## Desenvolvimento local
```bash
cp public/api/config.example.php public/api/config.php   # use 'db_driver' => 'sqlite' para testar sem MySQL
php -S 127.0.0.1:8081 -t public                          # API (o banco SQLite é criado sozinho)
npm run dev                                              # site em http://localhost:8080 (o Vite encaminha /api e /uploads)
```

## Segurança (resumo)
- Senhas com `password_hash`; sessão em cookie HttpOnly e SameSite=Strict (Secure em HTTPS), com expiração por inatividade.
- Token CSRF e checagem de origem em toda escrita; rotas do painel retornam 401 sem login.
- Bloqueio por 15 minutos após 5 tentativas de login erradas.
- Uploads validados por extensão, conteúdo real (finfo) e assinatura; arquivos renomeados pelo servidor; `uploads/` não executa scripts.
- Consultas com prepared statements; textos exibidos como texto puro; `config.php`, `bootstrap.php`, `storage/` e `lib/` bloqueados pelo `.htaccess`.
- Formulário de feriados: validação de CNPJ, data e domingo no servidor, campo oculto anti-robô e limite de 5 solicitações por CNPJ por hora.
