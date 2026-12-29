<?php
/**
 * Núcleo compartilhado: configuração, banco (PDO), sessão segura, CSRF, helpers JSON.
 * Incluído por todos os endpoints. Não é acessível diretamente (veja .htaccess).
 */

declare(strict_types=1);

if (!defined('API_BOOT')) {
    define('API_BOOT', true);
}

date_default_timezone_set('America/Recife');
mb_internal_encoding('UTF-8');

// Nunca exibir erros ao visitante; registrar no log do servidor.
ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

set_exception_handler(function (Throwable $e): void {
    error_log('[sindical-api] ' . get_class($e) . ': ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode(['ok' => false, 'error' => 'Erro interno do servidor. Tente novamente em instantes.']);
    exit;
});

/* ------------------------------------------------------------------ */
/* Configuração                                                        */
/* ------------------------------------------------------------------ */

function cfg(string $key, $default = null)
{
    static $config = null;
    if ($config === null) {
        $file = __DIR__ . '/config.php';
        $config = is_file($file) ? (require $file) : [];
        if (!is_array($config)) {
            $config = [];
        }
    }
    if (array_key_exists($key, $config) && $config[$key] !== '' && $config[$key] !== null) {
        return $config[$key];
    }
    $env = getenv(strtoupper($key));
    if ($env !== false && $env !== '') {
        return $env;
    }
    return $default;
}

/** Seções do site que recebem documentos. A chave é gravada no banco (mesmas chaves do front-end). */
function document_sections(): array
{
    return [
        'cct-comercio'         => ['label' => 'Comércio – Convenção Coletiva',          'page' => 'Convenções Coletivas'],
        'aditivo-comercio'     => ['label' => 'Comércio – Termos Aditivos',             'page' => 'Convenções Coletivas'],
        'cct-supermercado'     => ['label' => 'Supermercados – Convenção Coletiva',     'page' => 'Convenções Coletivas'],
        'aditivo-supermercado' => ['label' => 'Supermercados – Termos Aditivos',        'page' => 'Convenções Coletivas'],
        'complementar'         => ['label' => 'Documentos Complementares',              'page' => 'Convenções Coletivas'],
        'feriados'             => ['label' => 'Documentos de Feriados',                 'page' => 'Feriados'],
    ];
}

/* ------------------------------------------------------------------ */
/* Respostas JSON                                                      */
/* ------------------------------------------------------------------ */

function send_security_headers(): void
{
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: same-origin');
    header('Cache-Control: no-store');
}

function json_out(array $data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    send_security_headers();
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function json_fail(string $message, int $status = 400, array $extra = []): void
{
    json_out(array_merge(['ok' => false, 'error' => $message], $extra), $status);
}

function request_method(): string
{
    return strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
}

/** Corpo JSON da requisição (ou array vazio). */
function read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return [];
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        json_fail('Corpo da requisição inválido.', 400);
    }
    return $data;
}

/** Aplica CORS apenas para origens explicitamente permitidas (desenvolvimento). */
function handle_cors(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed = cfg('allowed_origins', []);
    if (is_string($allowed)) {
        $allowed = array_filter(array_map('trim', explode(',', $allowed)));
    }
    if ($origin !== '' && in_array($origin, $allowed, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Vary: Origin');
    }
    if (request_method() === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

/* ------------------------------------------------------------------ */
/* Banco de dados                                                      */
/* ------------------------------------------------------------------ */

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $driver = (string) cfg('db_driver', 'mysql');
    if ($driver === 'sqlite') {
        $path = (string) cfg('db_sqlite_path', __DIR__ . '/storage/dev.sqlite');
        $pdo = new PDO('sqlite:' . $path);
        $pdo->exec('PRAGMA foreign_keys = ON');
    } else {
        $dsn = sprintf(
            'mysql:host=%s;dbname=%s;charset=utf8mb4',
            (string) cfg('db_host', 'localhost'),
            (string) cfg('db_name', '')
        );
        $pdo = new PDO($dsn, (string) cfg('db_user', ''), (string) cfg('db_pass', ''));
    }
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);

    ensure_schema($pdo, $driver);
    return $pdo;
}

function db_driver(): string
{
    return (string) cfg('db_driver', 'mysql');
}

/** Cria as tabelas na primeira execução e importa o conteúdo que já existia no site. */
function ensure_schema(PDO $pdo, string $driver): void
{
    // Sonda barata: se a tabela existe, o esquema já foi criado.
    try {
        $pdo->query('SELECT 1 FROM news LIMIT 1');
        return;
    } catch (Throwable $e) {
        // tabela ausente: cria abaixo
    }

    $mysql = $driver !== 'sqlite';
    $pk    = $mysql ? 'INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT';
    $tail  = $mysql ? ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci' : '';
    $long  = $mysql ? 'MEDIUMTEXT' : 'TEXT';

    $pdo->exec("CREATE TABLE IF NOT EXISTS admins (
        id $pk,
        email VARCHAR(190) NOT NULL UNIQUE,
        name VARCHAR(120) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at DATETIME NOT NULL,
        last_login_at DATETIME NULL
    )$tail");

    $pdo->exec("CREATE TABLE IF NOT EXISTS documents (
        id $pk,
        section VARCHAR(40) NOT NULL,
        title VARCHAR(255) NOT NULL,
        description VARCHAR(600) NULL,
        file_url VARCHAR(500) NOT NULL,
        file_path VARCHAR(255) NULL,
        file_name VARCHAR(255) NULL,
        file_size INT NULL,
        mime VARCHAR(100) NULL,
        created_at DATETIME NOT NULL,
        updated_at DATETIME NOT NULL
    )$tail");
    $pdo->exec('CREATE INDEX idx_documents_section ON documents (section, created_at)');

    $pdo->exec("CREATE TABLE IF NOT EXISTS news (
        id $pk,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(120) NOT NULL UNIQUE,
        summary VARCHAR(600) NOT NULL,
        content $long NOT NULL,
        cover_url VARCHAR(500) NULL,
        category VARCHAR(60) NOT NULL,
        status VARCHAR(12) NOT NULL DEFAULT 'draft',
        published_at DATETIME NOT NULL,
        created_at DATETIME NOT NULL,
        updated_at DATETIME NOT NULL
    )$tail");
    $pdo->exec('CREATE INDEX idx_news_status ON news (status, published_at)');

    $pdo->exec("CREATE TABLE IF NOT EXISTS login_attempts (
        id $pk,
        ip VARCHAR(45) NOT NULL,
        email VARCHAR(190) NOT NULL,
        attempted_at DATETIME NOT NULL
    )$tail");
    $pdo->exec('CREATE INDEX idx_login_attempts ON login_attempts (ip, attempted_at)');

    $pdo->exec("CREATE TABLE IF NOT EXISTS holiday_requests (
        id $pk,
        company_name VARCHAR(200) NOT NULL,
        cnpj VARCHAR(14) NOT NULL,
        responsible_name VARCHAR(200) NOT NULL,
        phone VARCHAR(14) NOT NULL,
        email VARCHAR(200) NOT NULL,
        request_type VARCHAR(10) NOT NULL,
        desired_date DATE NOT NULL,
        notes VARCHAR(1000) NULL,
        email_sent TINYINT NOT NULL DEFAULT 0,
        email_error VARCHAR(500) NULL,
        ip VARCHAR(45) NULL,
        created_at DATETIME NOT NULL
    )$tail");
    $pdo->exec('CREATE INDEX idx_holiday_cnpj ON holiday_requests (cnpj, created_at)');

    // Importa o conteúdo que antes era fixo no código (nada do site atual se perde).
    require_once __DIR__ . '/seed.php';
    run_seed($pdo);
}

function now(): string
{
    return date('Y-m-d H:i:s');
}

/* ------------------------------------------------------------------ */
/* Sessão, CSRF e autenticação                                         */
/* ------------------------------------------------------------------ */

function is_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
}

const SESSION_IDLE_SECONDS     = 7200;   // 2 h sem atividade
const SESSION_ABSOLUTE_SECONDS = 43200;  // 12 h no máximo

function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $dir = __DIR__ . '/storage/sessions';
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }
    if (is_dir($dir) && is_writable($dir)) {
        session_save_path($dir);
    }
    session_name('sindical_admin');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'secure'   => is_https(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_start();
}

function csrf_token(): string
{
    start_session();
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

/** Exige token CSRF válido e origem do mesmo site em qualquer requisição que altera dados. */
function require_csrf(): void
{
    start_session();

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '') {
        $originHost = parse_url($origin, PHP_URL_HOST) . (parse_url($origin, PHP_URL_PORT) ? ':' . parse_url($origin, PHP_URL_PORT) : '');
        $host = $_SERVER['HTTP_HOST'] ?? '';
        $allowed = cfg('allowed_origins', []);
        if (is_string($allowed)) {
            $allowed = array_filter(array_map('trim', explode(',', $allowed)));
        }
        if (!hash_equals(strtolower($host), strtolower((string) $originHost)) && !in_array($origin, $allowed, true)) {
            json_fail('Origem não permitida.', 403);
        }
    }

    $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $real = $_SESSION['csrf'] ?? '';
    if ($real === '' || $sent === '' || !hash_equals($real, $sent)) {
        json_fail('Sessão expirada ou requisição inválida. Recarregue a página e tente novamente.', 403);
    }
}

/** Retorna o admin logado ou null (aplica expiração por inatividade). */
function current_admin(): ?array
{
    start_session();
    if (empty($_SESSION['admin_id'])) {
        return null;
    }
    $t = time();
    if (($t - ($_SESSION['last_seen'] ?? 0)) > SESSION_IDLE_SECONDS
        || ($t - ($_SESSION['logged_at'] ?? 0)) > SESSION_ABSOLUTE_SECONDS) {
        destroy_session();
        return null;
    }
    $_SESSION['last_seen'] = $t;

    $stmt = db()->prepare('SELECT id, email, name FROM admins WHERE id = ?');
    $stmt->execute([(int) $_SESSION['admin_id']]);
    $admin = $stmt->fetch();
    if (!$admin) {
        destroy_session();
        return null;
    }
    return $admin;
}

/** Protege uma rota administrativa: 401 se não autenticado. */
function require_admin(): array
{
    $admin = current_admin();
    if (!$admin) {
        json_fail('Não autenticado.', 401);
    }
    return $admin;
}

function destroy_session(): void
{
    start_session();
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires'  => time() - 42000,
            'path'     => $p['path'],
            'secure'   => $p['secure'],
            'httponly' => $p['httponly'],
            'samesite' => 'Strict',
        ]);
    }
    session_destroy();
}

function client_ip(): string
{
    return substr((string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'), 0, 45);
}

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

/** DATETIME do banco (horário de Recife) -> ISO 8601 com fuso, como o front espera. */
function iso(?string $dt): ?string
{
    return $dt ? date('c', strtotime($dt)) : null;
}

function clean_text($value, int $max): string
{
    $s = is_string($value) ? $value : '';
    $s = str_replace(["\r\n", "\r"], "\n", $s);   // FormData do navegador envia CRLF
    $s = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $s) ?? '';
    $s = trim($s);
    return mb_substr($s, 0, $max);
}

/** Aceita apenas URLs http(s). */
function clean_url($value, int $max = 1000): ?string
{
    $u = clean_text($value, $max);
    if ($u === '') {
        return null;
    }
    if (!preg_match('#^https?://#i', $u) || filter_var($u, FILTER_VALIDATE_URL) === false) {
        return null;
    }
    return $u;
}

function upload_dir(string $sub): string
{
    $dir = dirname(__DIR__) . '/uploads/' . $sub;
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    return $dir;
}

function delete_upload(?string $relativePath): void
{
    if (!$relativePath) {
        return;
    }
    // Só remove arquivos dentro de /uploads (evita path traversal).
    $base = realpath(dirname(__DIR__) . '/uploads');
    $full = realpath(dirname(__DIR__) . '/' . ltrim($relativePath, '/'));
    if ($base && $full && strpos($full, $base . DIRECTORY_SEPARATOR) === 0 && is_file($full)) {
        @unlink($full);
    }
}
