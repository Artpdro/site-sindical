<?php
/**
 * Notícias.
 *   GET  /api/news.php[?limit=3]            (público) notícias publicadas, mais recentes primeiro
 *   GET  /api/news.php?id=7                 (público) notícia publicada com conteúdo completo
 *   GET  /api/news.php?admin=1[&id=7]       (admin)   inclui rascunhos e agendadas
 *   POST /api/news.php?action=create|update|delete  (admin, multipart/form-data + CSRF)
 */
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';
require __DIR__ . '/lib/uploads.php';

handle_cors();
$pdo = db();

const NEWS_CATEGORIES = ['Institucional', 'Eventos', 'Convenção', 'Feriados', 'Serviços', 'Parceiros', 'Jurídico', 'Comunicados'];

function news_image(array $r): ?string
{
    if (!empty($r['image_path'])) {
        return '/' . ltrim($r['image_path'], '/');
    }
    return $r['image_url'] ?: null;
}

function news_public(array $r, bool $withContent, bool $admin = false): array
{
    $out = [
        'id'           => (int) $r['id'],
        'title'        => $r['title'],
        'category'     => $r['category'],
        'excerpt'      => $r['excerpt'],
        'image'        => news_image($r),
        'link_url'     => $r['link_url'],
        'has_content'  => trim((string) $r['content']) !== '',
        'published_at' => $r['published_at'],
    ];
    if ($withContent) {
        $out['content'] = $r['content'];
    }
    if ($admin) {
        $out['status']     = $r['status'];
        $out['image_url']  = $r['image_url'];
        $out['has_upload'] = !empty($r['image_path']);
        $out['scheduled']  = $r['status'] === 'published' && $r['published_at'] > now();
        $out['updated_at'] = $r['updated_at'];
        $out['content']    = $r['content'];
    }
    return $out;
}

if (request_method() === 'GET') {
    $isAdmin = !empty($_GET['admin']);
    if ($isAdmin) {
        require_admin();
    }
    $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;

    if ($id > 0) {
        if ($isAdmin) {
            $stmt = $pdo->prepare('SELECT * FROM news WHERE id = ?');
            $stmt->execute([$id]);
        } else {
            $stmt = $pdo->prepare("SELECT * FROM news WHERE id = ? AND status = 'published' AND published_at <= ?");
            $stmt->execute([$id, now()]);
        }
        $row = $stmt->fetch();
        if (!$row) {
            json_fail('Notícia não encontrada.', 404);
        }
        header('Cache-Control: no-cache');
        json_out(['ok' => true, 'item' => news_public($row, true, $isAdmin)]);
    }

    if ($isAdmin) {
        $rows = $pdo->query('SELECT * FROM news ORDER BY published_at DESC, id DESC')->fetchAll();
        json_out([
            'ok'         => true,
            'categories' => NEWS_CATEGORIES,
            'limits'     => ['max_image_mb' => (int) cfg('max_image_mb', 5)],
            'items'      => array_map(fn($r) => news_public($r, false, true), $rows),
        ]);
    }

    $limit = isset($_GET['limit']) ? max(1, min(50, (int) $_GET['limit'])) : 50;
    $stmt = $pdo->prepare("SELECT * FROM news WHERE status = 'published' AND published_at <= ? ORDER BY published_at DESC, id DESC LIMIT $limit");
    $stmt->execute([now()]);
    header('Cache-Control: no-cache');
    json_out(['ok' => true, 'items' => array_map(fn($r) => news_public($r, false), $stmt->fetchAll())]);
}

if (request_method() !== 'POST') {
    json_fail('Método não permitido.', 405);
}

require_admin();
require_csrf();
$action = (string) ($_GET['action'] ?? '');

/** Lê e valida os campos do formulário de notícia. */
function read_news_fields(): array
{
    $title    = clean_text($_POST['title'] ?? '', 255);
    $category = clean_text($_POST['category'] ?? '', 60);
    $content  = clean_text($_POST['content'] ?? '', 60000);
    $excerpt  = clean_text($_POST['excerpt'] ?? '', 500);
    $status   = (string) ($_POST['status'] ?? 'draft');
    $link     = clean_text($_POST['link_url'] ?? '', 1000);
    $imgUrl   = clean_text($_POST['image_url'] ?? '', 1000);

    if ($title === '') {
        json_fail('Informe o título da notícia.', 422);
    }
    if (!in_array($category, NEWS_CATEGORIES, true)) {
        json_fail('Selecione uma categoria válida.', 422);
    }
    if (!in_array($status, ['draft', 'published'], true)) {
        json_fail('Status inválido.', 422);
    }
    $linkOk = $link !== '' ? clean_url($link) : null;
    if ($link !== '' && $linkOk === null) {
        json_fail('O link externo é inválido (use http:// ou https://).', 422);
    }
    $imgOk = $imgUrl !== '' ? clean_url($imgUrl) : null;
    if ($imgUrl !== '' && $imgOk === null) {
        json_fail('O endereço da imagem é inválido (use http:// ou https://).', 422);
    }
    if ($content === '' && $linkOk === null) {
        json_fail('Escreva o conteúdo da notícia (ou informe um link externo).', 422);
    }
    if ($excerpt === '' && $content !== '') {
        $flat = preg_replace('/\s+/u', ' ', $content) ?? $content;
        $excerpt = mb_strlen($flat) > 180 ? rtrim(mb_substr($flat, 0, 177)) . '...' : $flat;
    }

    // Data de publicação (aceita "YYYY-MM-DD" ou "YYYY-MM-DDTHH:MM"). Vazia = agora.
    $rawDate = clean_text($_POST['published_at'] ?? '', 25);
    if ($rawDate === '') {
        $published = now();
    } else {
        $ts = strtotime(str_replace('T', ' ', $rawDate));
        if ($ts === false) {
            json_fail('Data de publicação inválida.', 422);
        }
        $published = date('Y-m-d H:i:s', strlen($rawDate) <= 10 ? strtotime($rawDate . ' 09:00:00') : $ts);
    }

    return [$title, $category, $excerpt !== '' ? $excerpt : null, $content !== '' ? $content : null, $status, $linkOk, $imgOk, $published];
}

if ($action === 'create') {
    [$title, $category, $excerpt, $content, $status, $link, $imgUrl, $published] = read_news_fields();
    $imagePath = has_upload('image') ? save_image_upload('image') : null;

    $pdo->prepare(
        'INSERT INTO news (title, category, excerpt, content, image_path, image_url, link_url, status, published_at, created_at, updated_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)'
    )->execute([$title, $category, $excerpt, $content, $imagePath, $imagePath ? null : $imgUrl, $link, $status, $published, now(), now()]);
    $id = (int) $pdo->lastInsertId();
    $row = $pdo->query('SELECT * FROM news WHERE id = ' . $id)->fetch();
    json_out(['ok' => true, 'item' => news_public($row, false, true)], 201);
}

$id = (int) ($_POST['id'] ?? 0);
$stmt = $pdo->prepare('SELECT * FROM news WHERE id = ?');
$stmt->execute([$id]);
$current = $stmt->fetch();
if (!$current) {
    json_fail('Notícia não encontrada.', 404);
}

if ($action === 'update') {
    [$title, $category, $excerpt, $content, $status, $link, $imgUrl, $published] = read_news_fields();

    $imagePath = $current['image_path'];
    $imageUrl  = $current['image_url'];
    $oldToDelete = null;

    if (has_upload('image')) {
        $oldToDelete = $current['image_path'];
        $imagePath = save_image_upload('image');
        $imageUrl = null;
    } elseif (!empty($_POST['remove_image'])) {
        $oldToDelete = $current['image_path'];
        $imagePath = null;
        $imageUrl = $imgUrl;
    } elseif (!$imagePath) {
        $imageUrl = $imgUrl;
    }

    $pdo->prepare(
        'UPDATE news SET title=?, category=?, excerpt=?, content=?, image_path=?, image_url=?, link_url=?, status=?, published_at=?, updated_at=? WHERE id=?'
    )->execute([$title, $category, $excerpt, $content, $imagePath, $imageUrl, $link, $status, $published, now(), $id]);

    delete_upload($oldToDelete);
    $row = $pdo->query('SELECT * FROM news WHERE id = ' . $id)->fetch();
    json_out(['ok' => true, 'item' => news_public($row, false, true)]);
}

if ($action === 'delete') {
    $pdo->prepare('DELETE FROM news WHERE id = ?')->execute([$id]);
    delete_upload($current['image_path']);
    json_out(['ok' => true]);
}

json_fail('Ação inválida.', 400);
