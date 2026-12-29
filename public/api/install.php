<?php
/**
 * Instalador de uma única execução: cria o primeiro administrador.
 *
 * Acesse  https://SEU-DOMINIO/api/install.php  , informe o token definido em config.php
 * (chave "setup_token") e escolha e-mail/senha. Assim que existir um administrador,
 * esta página deixa de funcionar. Por segurança, apague este arquivo depois de usar.
 */
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';
send_security_headers();
header('Content-Type: text/html; charset=utf-8');

function page(string $body): void
{
    echo '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
       . '<meta name="robots" content="noindex"><title>Instalação</title>'
       . '<style>body{font-family:system-ui,sans-serif;max-width:420px;margin:48px auto;padding:0 16px;color:#1a2433}'
       . 'label{display:block;margin-top:14px;font-size:14px;font-weight:600}input{width:100%;padding:10px;margin-top:4px;border:1px solid #bbb;border-radius:6px;box-sizing:border-box}'
       . 'button{margin-top:20px;padding:11px 18px;border:0;border-radius:6px;background:#0f3d75;color:#fff;font-weight:600;cursor:pointer}'
       . '.err{background:#fde8e8;color:#9b1c1c;padding:10px;border-radius:6px;margin-top:14px}.ok{background:#e6f4ea;color:#1e6b34;padding:10px;border-radius:6px}</style>'
       . $body . '</html>';
    exit;
}

$token = (string) cfg('setup_token', '');
if ($token === '' || strpos($token, 'TROQUE_POR') === 0) {
    page('<h1>Instalação bloqueada</h1><p>Defina <code>setup_token</code> em <code>api/config.php</code> antes de continuar.</p>');
}

$pdo = db();
if ((int) $pdo->query('SELECT COUNT(*) FROM admins')->fetchColumn() > 0) {
    page('<h1>Já instalado</h1><p>Já existe um administrador. Apague o arquivo <code>api/install.php</code> do servidor.</p>');
}

$error = '';
if (request_method() === 'POST') {
    $sent  = (string) ($_POST['token'] ?? '');
    $name  = clean_text($_POST['name'] ?? '', 120);
    $email = strtolower(clean_text($_POST['email'] ?? '', 190));
    $pass  = (string) ($_POST['password'] ?? '');

    if (!hash_equals($token, $sent)) {
        $error = 'Token de instalação incorreto.';
    } elseif ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error = 'Informe um nome e um e-mail válido.';
    } elseif (strlen($pass) < 10) {
        $error = 'A senha deve ter pelo menos 10 caracteres.';
    } else {
        $pdo->prepare('INSERT INTO admins (email, name, password_hash, created_at) VALUES (?, ?, ?, ?)')
            ->execute([$email, $name, password_hash($pass, PASSWORD_DEFAULT), now()]);
        page('<h1>Administrador criado</h1><p class="ok">Acesse <a href="/admin">/admin</a> e entre com o e-mail informado.</p>'
           . '<p><strong>Importante:</strong> apague agora o arquivo <code>api/install.php</code> do servidor.</p>');
    }
}

page('<h1>Criar administrador</h1>'
   . ($error ? '<div class="err">' . htmlspecialchars($error, ENT_QUOTES, 'UTF-8') . '</div>' : '')
   . '<form method="post" autocomplete="off">'
   . '<label>Token de instalação<input name="token" type="password" required></label>'
   . '<label>Nome<input name="name" required></label>'
   . '<label>E-mail (será o login)<input name="email" type="email" required></label>'
   . '<label>Senha (mín. 10 caracteres)<input name="password" type="password" minlength="10" required></label>'
   . '<button type="submit">Criar administrador</button></form>');
