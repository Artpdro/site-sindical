<?php
/**
 * Notícias.
 *   GET  /api/news.php[?limit=3]          (público) notícias publicadas, mais recentes primeiro
 *   GET  /api/news.php?slug=xxx           (público) uma notícia publicada
 *   GET  /api/news.php?admin=1[&id=7]     (admin)   inclui rascunhos
 *   POST /api/news.php?action=create|update|status|delete   (admin, JSON + CSRF)
 *   POST /api/news.php?action=cover       (admin, multipart: image + CSRF) -> { url }
 * As linhas devolvidas têm o mesmo formato usado pelo front-end (News).
 */
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';
require __DIR__ . '/lib/uploads.php';

handle_cors();
$pdo = db();

const NEWS_CATEGORIES = ['Institucional', 'Eventos', 'Convenção Coletiva', 'Comércio', 'Jurídico', 'Outros'];

function news_row(array $r): array
{
    return [
        'id'           => (string) $r['id'],
        'title'        => $r['title'],
        'slug'         => $r['slug'],
        'summary'      => $r['summary'],
        'content'      => $r['content'],
        'cover_url'    => $r['cover_url'],
        'category'     => $r['category'],
        'status'       => $r['status'],
        'published_at' => iso($r['published_at']),
        'created_at'   => iso($r['created_at']),
        'updated_at'   => iso($r['updated_at']),
    ];
}

/** Caminho relativo (uploads/news/...) se a capa foi enviada pelo painel; null se for arquivo do site ou link externo. */
function own_cover_path(?string $url): ?string
{
    if ($url && preg_match('#^/uploads/news/[a-f0-9]+\.(jpg|png|webp)$#', $url)) {
        return ltrim($url, '/');
    }
    return null;
}

if (request_method() === 'GET') {
    $isAdmin = !empty($_GET['admin']);
    if ($isAdmin) {
        require_admin();
        if (isset($_GET['id'])) {
            $stmt = $pdo->prepare('SELECT * FROM news WHERE id = ?');
            $stmt->execute([(int) $_GET['id']]);
            $row = $stmt->fetch();
            json_out(['ok' => true, 'item' => $row ? news_row($row) : null]);
        }
        $rows = $pdo->query('SELECT * FROM news ORDER BY created_at DESC, id DESC')->fetchAll();
        json_out(['ok' => true, 'items' => array_map('news_row', $rows)]);
    }

    header('Cache-Control: no-cache');
    if (isset($_GET['slug'])) {
        $stmt = $pdo->prepare("SELECT * FROM news WHERE slug = ? AND status = 'published' AND published_at <= ?");
        $stmt->execute([(string) $_GET['slug'], now()]);
        $row = $stmt->fetch();
        json_out(['ok' => true, 'item' => $row ? news_row($row) : null]);
    }
    $limit = isset($_GET['limit']) ? max(1, min(100, (int) $_GET['limit'])) : 100;
    $stmt = $pdo->prepare("SELECT * FROM news WHERE status = 'published' AND published_at <= ? ORDER BY published_at DESC, id DESC LIMIT $limit");
    $stmt->execute([now()]);
    json_out(['ok' => true, 'items' => array_map('news_row', $stmt->fetchAll())]);
}

if (request_method() !== 'POST') {
    json_fail('Método não permitido.', 405);
}

require_admin();
require_csrf();
$action = (string) ($_GET['action'] ?? '');

if ($action === 'cover') {
    if (!has_upload('image')) {
        json_fail('Selecione a imagem.', 422);
    }
    json_out(['ok' => true, 'url' => '/' . save_image_upload('image')], 201);
}

$b = read_json_body();

function find_news(PDO $pdo, int $id): array
{
    $stmt = $pdo->prepare('SELECT * FROM news WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) {
        json_fail('Notícia não encontrada.', 404);
    }
    return $row;
}

/** Valida os campos da notícia. */
function read_news_fields(array $b): array
{
    $title   = clean_text($b['title'] ?? '', 200);
    $summary = clean_text($b['summary'] ?? '', 500);
    $content = clean_text($b['content'] ?? '', 60000);
    $cat     = clean_text($b['category'] ?? '', 60);
    $status  = (string) ($b['status'] ?? 'draft');
    $cover   = isset($b['cover_url']) && $b['cover_url'] !== null ? clean_text($b['cover_url'], 500) : '';

    if (mb_strlen($title) < 3) json_fail('Informe um título (3 a 200 caracteres).', 422);
    if (mb_strlen($summary) < 3) json_fail('Informe uma descrição resumida (até 500 caracteres).', 422);
    if (mb_strlen($content) < 10) json_fail('Escreva o conteúdo completo da notícia.', 422);
    if (!in_array($cat, NEWS_CATEGORIES, true)) json_fail('Selecione uma categoria válida.', 422);
    if (!in_array($status, ['draft', 'published'], true)) json_fail('Status inválido.', 422);

    // Capa: caminho do próprio site (/noticias, /uploads) ou link http(s).
    if ($cover !== '' && !preg_match('#^/[A-Za-z0-9._/-]+$#', $cover) && clean_url($cover) === null) {
        json_fail('Endereço da imagem de capa inválido.', 422);
    }
    if ($cover !== '' && strpos($cover, '..') !== false) {
        json_fail('Endereço da imagem de capa inválido.', 422);
    }

    $ts = strtotime((string) ($b['published_at'] ?? ''));
    if ($ts === false) json_fail('Informe a data de publicação.', 422);

    return [$title, $summary, $content, $cat, $status, $cover !== '' ? $cover : null, date('Y-m-d H:i:s', $ts)];
}

/** Gera um slug único a partir do título. */
function unique_slug(PDO $pdo, string $title, ?int $ignoreId = null): string
{
    $base = slugify($title);
    $slug = $base;
    for ($i = 2; $i < 1000; $i++) {
        $stmt = $pdo->prepare('SELECT COUNT(*) FROM news WHERE slug = ? AND id <> ?');
        $stmt->execute([$slug, $ignoreId ?? 0]);
        if ((int) $stmt->fetchColumn() === 0) {
            return $slug;
        }
        $slug = $base . '-' . $i;
    }
    return $base . '-' . bin2hex(random_bytes(3));
}

if ($action === 'create') {
    [$title, $summary, $content, $cat, $status, $cover, $published] = read_news_fields($b);
    $pdo->prepare(
        'INSERT INTO news (title, slug, summary, content, cover_url, category, status, published_at, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)'
    )->execute([$title, unique_slug($pdo, $title), $summary, $content, $cover, $cat, $status, $published, now(), now()]);
    json_out(['ok' => true, 'item' => news_row(find_news($pdo, (int) $pdo->lastInsertId()))], 201);
}

$id = (int) ($b['id'] ?? 0);
$current = find_news($pdo, $id);

if ($action === 'update') {
    [$title, $summary, $content, $cat, $status, $cover, $published] = read_news_fields($b);
    // O endereço público (slug) não muda ao editar, para não quebrar links já compartilhados.
    $pdo->prepare(
        'UPDATE news SET title=?, summary=?, content=?, cover_url=?, category=?, status=?, published_at=?, updated_at=? WHERE id=?'
    )->execute([$title, $summary, $content, $cover, $cat, $status, $published, now(), $id]);
    if (own_cover_path($current['cover_url']) && $current['cover_url'] !== $cover) {
        delete_upload(own_cover_path($current['cover_url']));
    }
    json_out(['ok' => true, 'item' => news_row(find_news($pdo, $id))]);
}

if ($action === 'status') {
    $status = (string) ($b['status'] ?? '');
    if (!in_array($status, ['draft', 'published'], true)) json_fail('Status inválido.', 422);
    $pdo->prepare('UPDATE news SET status=?, updated_at=? WHERE id=?')->execute([$status, now(), $id]);
    json_out(['ok' => true, 'item' => news_row(find_news($pdo, $id))]);
}

if ($action === 'delete') {
    $pdo->prepare('DELETE FROM news WHERE id = ?')->execute([$id]);
    delete_upload(own_cover_path($current['cover_url']));
    json_out(['ok' => true]);
}

json_fail('Ação inválida.', 400);
