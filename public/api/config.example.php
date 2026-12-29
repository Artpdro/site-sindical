<?php
/**
 * Configuração do backend.
 *
 * COMO USAR (Hostinger):
 *   1. Copie este arquivo para  config.php  (na mesma pasta, public_html/api/config.php)
 *   2. Preencha os valores abaixo.
 *   3. NUNCA envie config.php para o Git (já está no .gitignore).
 *
 * Alternativa: em vez de editar o arquivo, você pode definir variáveis de ambiente
 * com os mesmos nomes em maiúsculas (ex.: DB_HOST, SMTP_PASS). O arquivo tem prioridade.
 */

return [
    // ---------- Banco de dados ----------
    // Produção (Hostinger): "mysql". Para testes locais sem MySQL: "sqlite".
    'db_driver' => 'mysql',
    'db_host'   => 'localhost',
    'db_name'   => 'u000000000_sindical',
    'db_user'   => 'u000000000_sindical',
    'db_pass'   => 'COLOQUE_A_SENHA_DO_BANCO',
    // Só usado com sqlite:
    'db_sqlite_path' => __DIR__ . '/storage/dev.sqlite',

    // ---------- E-mail (SMTP) ----------
    // Hostinger: crie uma caixa de e-mail no hPanel (E-mails > Contas de e-mail)
    // e use os dados dela. Servidor: smtp.hostinger.com, porta 465 (SSL) ou 587 (TLS).
    'smtp_host'   => 'smtp.hostinger.com',
    'smtp_port'   => 465,
    'smtp_secure' => 'ssl',            // 'ssl' (porta 465) ou 'tls' (porta 587)
    'smtp_user'   => 'site@seudominio.com.br',
    'smtp_pass'   => 'COLOQUE_A_SENHA_DA_CAIXA_DE_EMAIL',
    // Remetente: use o MESMO endereço da caixa SMTP (exigência de SPF/anti-spam).
    'mail_from'      => 'site@seudominio.com.br',
    'mail_from_name' => 'Sindilojas Garanhuns',
    // Quem recebe as solicitações de abertura em feriados (pode ser mais de um, separados por vírgula):
    'holiday_to'  => 'sindicato@seudominio.com.br',

    // ---------- Segurança ----------
    // Token de uma vez só para criar o primeiro administrador em /api/install.php.
    // Gere algo longo e aleatório. Depois de criar o admin, o instalador se desativa sozinho.
    'setup_token' => 'TROQUE_POR_UM_TOKEN_LONGO_E_ALEATORIO',
    // Origens extras permitidas (CORS) — só para desenvolvimento. Em produção deixe vazio.
    'allowed_origins' => [],

    // ---------- Uploads ----------
    'max_document_mb' => 15,
    'max_image_mb'    => 5,
];
