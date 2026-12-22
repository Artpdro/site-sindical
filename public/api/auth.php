<?php
/**
 * Autenticação do painel administrativo.
 *   GET  /api/auth.php            -> estado da sessão + token CSRF
 *   POST /api/auth.php?action=login   { email, password }
 *   POST /api/auth.php?action=logout
 */
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';

handle_cors();
start_session();

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_WINDOW_MINUTES = 15;

if (request_method() === 'GET') {
    $admin = current_admin();
    json_out([
        'ok'        => true,
        'logged_in' => $admin !== null,
        'admin'     => $admin ? ['name' => $admin['name'], 'email' => $admin['email']] : null,
        'csrf'      => csrf_token(),
    ]);
}

if (request_method() !== 'POST') {
    json_fail('Método não permitido.', 405);
}

require_csrf();
$action = $_GET['action'] ?? '';

if ($action === 'logout') {
    destroy_session();
    // Nova sessão limpa só para entregar um CSRF novo ao navegador.
    start_session();
    json_out(['ok' => true, 'csrf' => csrf_token()]);
}

if ($action !== 'login') {
    json_fail('Ação inválida.', 400);
}

$body     = read_json_body();
$email    = strtolower(clean_text($body['email'] ?? '', 190));
$password = is_string($body['password'] ?? null) ? $body['password'] : '';
$ip       = client_ip();
$pdo      = db();

// Limite de tentativas por IP e por e-mail.
$since = date('Y-m-d H:i:s', time() - LOCK_WINDOW_MINUTES * 60);
$cnt = $pdo->prepare('SELECT COUNT(*) FROM login_attempts WHERE attempted_at >= ? AND (ip = ? OR email = ?)');
$cnt->execute([$since, $ip, $email]);
if ((int) $cnt->fetchColumn() >= MAX_FAILED_ATTEMPTS) {
    json_fail('Muitas tentativas de acesso. Aguarde ' . LOCK_WINDOW_MINUTES . ' minutos e tente novamente.', 429);
}

if ($email === '' || $password === '') {
    json_fail('Informe e-mail e senha.', 422);
}

$stmt = $pdo->prepare('SELECT id, email, name, password_hash FROM admins WHERE email = ?');
$stmt->execute([$email]);
$admin = $stmt->fetch();

// Compara sempre um hash (mesmo sem usuário) para não vazar quais e-mails existem pelo tempo de resposta.
$hash  = $admin['password_hash'] ?? '$2y$10$usesomesillystringforsaltuQ8mZ6e0xkqJZ3yW0u6e5s5G9uXxO2';
$valid = password_verify($password, $hash) && $admin;

if (!$valid) {
    $pdo->prepare('INSERT INTO login_attempts (ip, email, attempted_at) VALUES (?, ?, ?)')->execute([$ip, $email, now()]);
    json_fail('E-mail ou senha incorretos.', 401);
}

// Login bem-sucedido: limpa tentativas, renova hash se necessário e troca o ID da sessão.
$pdo->prepare('DELETE FROM login_attempts WHERE email = ?')->execute([$email]);
if (password_needs_rehash($admin['password_hash'], PASSWORD_DEFAULT)) {
    $pdo->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')
        ->execute([password_hash($password, PASSWORD_DEFAULT), $admin['id']]);
}
$pdo->prepare('UPDATE admins SET last_login_at = ? WHERE id = ?')->execute([now(), $admin['id']]);

session_regenerate_id(true);
$_SESSION['admin_id']  = (int) $admin['id'];
$_SESSION['logged_at'] = time();
$_SESSION['last_seen'] = time();
$_SESSION['csrf']      = bin2hex(random_bytes(32));

json_out([
    'ok'    => true,
    'admin' => ['name' => $admin['name'], 'email' => $admin['email']],
    'csrf'  => $_SESSION['csrf'],
]);
