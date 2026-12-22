<?php
/**
 * Documentos das abas/seções do site.
 *   GET  /api/documents.php?section=cct-olinda        (público) lista documentos da seção
 *   GET  /api/documents.php?admin=1                   (admin)   lista tudo + seções
 *   POST /api/documents.php?action=create|update|delete   (admin, multipart/form-data + CSRF)
 */
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';
require __DIR__ . '/lib/uploads.php';

handle_cors();
$pdo = db();
$sections = document_sections();

function doc_url(array $r): ?string
{
    if (!empty($r['file_path'])) {
        return '/' . ltrim($r['file_path'], '/');
    }
    return $r['external_url'] ?: null;
}

function doc_public(array $r): array
{
    return [
        'id'          => (int) $r['id'],
        'section'     => $r['section'],
        'title'       => $r['title'],
        'description' => $r['description'],
        'url'         => doc_url($r),
        'is_file'     => !empty($r['file_path']),
        'file_name'   => $r['file_name'],
        'file_size'   => $r['file_size'] !== null ? (int) $r['file_size'] : null,
        'sort_order'  => (int) $r['sort_order'],
        'updated_at'  => $r['updated_at'],
    ];
}

if (request_method() === 'GET') {
    if (!empty($_GET['admin'])) {
        require_admin();
        $rows = $pdo->query('SELECT * FROM documents ORDER BY section, sort_order, id')->fetchAll();
        json_out([
            'ok'       => true,
            'sections' => array_map(fn($k, $v) => ['key' => $k, 'label' => $v['label'], 'page' => $v['page']], array_keys($sections), $sections),
            'limits'   => ['max_mb' => (int) cfg('max_document_mb', 15)],
            'items'    => array_map('doc_public', $rows),
        ]);
    }

    $section = (string) ($_GET['section'] ?? '');
    if (!isset($sections[$section])) {
        json_fail('Seção inválida.', 400);
    }
    $stmt = $pdo->prepare('SELECT * FROM documents WHERE section = ? ORDER BY sort_order, id');
    $stmt->execute([$section]);
    header('Cache-Control: no-cache');
    json_out(['ok' => true, 'items' => array_map('doc_public', $stmt->fetchAll())]);
}

if (request_method() !== 'POST') {
    json_fail('Método não permitido.', 405);
}

require_admin();
require_csrf();
$action = (string) ($_GET['action'] ?? '');

/** Campos comuns validados. */
function read_doc_fields(array $sections): array
{
    $title = clean_text($_POST['title'] ?? '', 255);
    $desc  = clean_text($_POST['description'] ?? '', 2000);
    $ext   = clean_text($_POST['external_url'] ?? '', 1000);
    $section = (string) ($_POST['section'] ?? '');

    if (!isset($sections[$section])) {
        json_fail('Selecione a aba/seção do site onde o documento será exibido.', 422);
    }
    if ($title === '') {
        json_fail('Informe o título do documento.', 422);
    }
    $url = null;
    if ($ext !== '') {
        $url = clean_url($ext);
        if ($url === null) {
            json_fail('O link informado é inválido (use http:// ou https://).', 422);
        }
    }
    return [$section, $title, $desc !== '' ? $desc : null, $url];
}

if ($action === 'create') {
    [$section, $title, $desc, $url] = read_doc_fields($sections);

    $file = null;
    if (has_upload('file')) {
        $file = save_document_upload('file', $title);
    } elseif ($url === null) {
        json_fail('Envie um arquivo ou informe um link para o documento.', 422);
    }

    // Novo documento aparece no topo da lista.
    $min = $pdo->prepare('SELECT COALESCE(MIN(sort_order), 0) FROM documents WHERE section = ?');
    $min->execute([$section]);
    $order = (int) $min->fetchColumn() - 1;

    $pdo->prepare(
        'INSERT INTO documents (section, title, description, file_path, file_name, file_size, mime, external_url, sort_order, created_at, updated_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)'
    )->execute([
        $section, $title, $desc,
        $file['path'] ?? null, $file['name'] ?? null, $file['size'] ?? null, $file['mime'] ?? null,
        $file ? null : $url, $order, now(), now(),
    ]);
    $id = (int) $pdo->lastInsertId();
    $row = $pdo->query('SELECT * FROM documents WHERE id = ' . $id)->fetch();
    json_out(['ok' => true, 'item' => doc_public($row)], 201);
}

$id = (int) ($_POST['id'] ?? 0);
$stmt = $pdo->prepare('SELECT * FROM documents WHERE id = ?');
$stmt->execute([$id]);
$current = $stmt->fetch();
if (!$current) {
    json_fail('Documento não encontrado.', 404);
}

if ($action === 'update') {
    [$section, $title, $desc, $url] = read_doc_fields($sections);

    $path = $current['file_path'];
    $name = $current['file_name'];
    $size = $current['file_size'];
    $mime = $current['mime'];
    $ext  = $current['external_url'];
    $oldToDelete = null;

    if (has_upload('file')) {                      // substituir arquivo
        $file = save_document_upload('file', $title);
        $oldToDelete = $current['file_path'];
        [$path, $name, $size, $mime, $ext] = [$file['path'], $file['name'], $file['size'], $file['mime'], null];
    } elseif (empty($current['file_path'])) {      // documento só com link: permite trocar o link
        if ($url === null) {
            json_fail('Informe um link ou envie um arquivo para este documento.', 422);
        }
        $ext = $url;
    }

    $moved = $section !== $current['section'];
    $order = (int) $current['sort_order'];
    if ($moved) {
        $min = $pdo->prepare('SELECT COALESCE(MIN(sort_order), 0) FROM documents WHERE section = ?');
        $min->execute([$section]);
        $order = (int) $min->fetchColumn() - 1;
    }

    $pdo->prepare(
        'UPDATE documents SET section=?, title=?, description=?, file_path=?, file_name=?, file_size=?, mime=?, external_url=?, sort_order=?, updated_at=? WHERE id=?'
    )->execute([$section, $title, $desc, $path, $name, $size, $mime, $ext, $order, now(), $id]);

    delete_upload($oldToDelete);   // só apaga o arquivo antigo depois de gravar o novo com sucesso
    $row = $pdo->query('SELECT * FROM documents WHERE id = ' . $id)->fetch();
    json_out(['ok' => true, 'item' => doc_public($row)]);
}

if ($action === 'delete') {
    $pdo->prepare('DELETE FROM documents WHERE id = ?')->execute([$id]);
    delete_upload($current['file_path']);
    json_out(['ok' => true]);
}

json_fail('Ação inválida.', 400);
