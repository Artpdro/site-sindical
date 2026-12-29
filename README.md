# Sindilojas Garanhuns – Site institucional

Vite + React + TypeScript + Tailwind + shadcn/ui. O servidor é **PHP + MySQL** (pasta `public/api/`), pronto para a hospedagem **Hostinger**: notícias, documentos, área administrativa (`/admin`) e solicitações de domingos/feriados com envio de e-mail por SMTP.

## Publicar na Hostinger
Veja o passo a passo completo em **[DEPLOY-HOSTINGER.md](DEPLOY-HOSTINGER.md)**.

## Rodando localmente
```bash
npm install --legacy-peer-deps
cp public/api/config.example.php public/api/config.php   # para testar sem MySQL use 'db_driver' => 'sqlite'
php -S 127.0.0.1:8081 -t public                          # API
npm run dev                                              # site (o Vite encaminha /api e /uploads para o PHP)
```
Sem a API no ar, o site continua exibindo o conteúdo estático de contingência (`src/data`), e o painel mostra aviso de servidor indisponível.

## Estrutura do backend (`public/api`)
| Arquivo | Função |
|---|---|
| `auth.php` | login, logout e estado da sessão (+ token CSRF) |
| `news.php` | notícias (público e admin) e upload de capa |
| `documents.php` | documentos por seção (público e admin) |
| `holiday.php` | solicitação de domingos/feriados: grava no banco e envia e-mail por SMTP |
| `install.php` | cria o primeiro administrador (uso único; apagar depois) |
| `bootstrap.php`, `seed.php`, `seed-data.json` | banco, sessão, CSRF, criação das tabelas e importação do conteúdo inicial |
| `config.php` (não versionado) | senhas do banco e do SMTP |

## Conteúdo estático (contingência)
`src/data/noticias.ts` e `src/data/convencoes.ts` só são exibidos se a API estiver fora do ar. Com o banco ativo vale somente o que está nele, então o que o admin excluir não reaparece. O conteúdo inicial (CCTs, aditivos e a notícia do Seminário) é importado para o banco automaticamente no primeiro acesso.

## Seções de documentos
Para criar uma nova seção, inclua a chave em `DOCUMENT_SECTIONS` (`src/lib/documents.ts`) e em `document_sections()` (`public/api/bootstrap.php`).

## Conteúdos a preencher (arquivos em `src/data`)
`site.ts` (contato e logo), `diretoria.ts`, `feriados.ts`, `convencoes.ts`, `parceiros.ts`. Para a logo: coloque o arquivo em `public/` e defina `logoSrc` em `site.ts`.
