<?php
/**
 * Documentos das seções do site (Convenções Coletivas, Feriados...).
 *   GET  /api/documents.php?section=cct-comercio   (público)  lista os documentos da seção
 *   GET  /api/documents.php?admin=1                (admin)    lista tudo
 *   POST /api/documents.php?action=create|update|delete   (admin, multipart/form-data + CSRF)
 * As linhas devolvidas têm o mesmo formato usado pelo front-end (DocumentRow).
 */
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';
require __DIR__ . '/lib/uploads.php';

handle_cors();
$pdo = db();
$sections = document_sections();

function doc_row(array $r): array
{
    return [
        'id'          => (string) $r['id'],
        'section'     => $r['section'],
        'title'       => $r['title'],
        'description' => $r['description'],
        'file_url'    => $r['file_url'],
        'file_path'   => $r['file_path'],
        'file_name'   => $r['file_name'],
        'file_size'   => $r['file_size'] !== null ? (int) $r['file_size'] : null,
        'mime'        => $r['mime'],
        'created_at'  => iso($r['created_at']),
        'updated_at'  => iso($r['updated_at']),
    ];
}

if (request_method() === 'GET') {
    if (!empty($_GET['admin'])) {
        require_admin();
        $rows = $pdo->query('SELECT * FROM documents ORDER BY created_at DESC, id DESC')->fetchAll();
        json_out(['ok' => true, 'items' => array_map('doc_row', $rows)]);
    }
    $section = (string) ($_GET['section'] ?? '');
    if (!isset($sections[$section])) {
        json_fail('Seção inválida.', 400);
    }
    $stmt = $pdo->prepare('SELECT * FROM documents WHERE section = ? ORDER BY created_at DESC, id DESC');
    $stmt->execute([$section]);
    header('Cache-Control: no-cache');
    json_out(['ok' => true, 'items' => array_map('doc_row', $stmt->fetchAll())]);
}

if (request_method() !== 'POST') {
    json_fail('Método não permitido.', 405);
}

require_admin();
require_csrf();
$action = (string) ($_GET['action'] ?? '');

/** Campos de texto validados: [seção, título, descrição]. */
function read_doc_fields(array $sections): array
{
    $section = (string) ($_POST['section'] ?? '');
    $title   = clean_text($_POST['title'] ?? '', 200);
    $desc    = clean_text($_POST['description'] ?? '', 500);
    if (!isset($sections[$section])) {
        json_fail('Selecione a seção do site onde o documento será exibido.', 422);
    }
    if (mb_strlen($title) < 3) {
        json_fail('Informe o título (3 a 200 caracteres).', 422);
    }
    return [$section, $title, $desc !== '' ? $desc : null];
}

if ($action === 'create') {
    [$section, $title, $desc] = read_doc_fields($sections);
    if (!has_upload('file')) {
        json_fail('Selecione o arquivo.', 422);
    }
    $file = save_document_upload('file', $title);
    $pdo->prepare(
        'INSERT INTO documents (section, title, description, file_url, file_path, file_name, file_size, mime, created_at, updated_at)
         VALUES (?,?,?,?,?,?,?,?,?,?)'
    )->execute([$section, $title, $desc, '/' . $file['path'], $file['path'], $file['name'], $file['size'], $file['mime'], now(), now()]);
    $id = (int) $pdo->lastInsertId();
    $stmt = $pdo->prepare('SELECT * FROM documents WHERE id = ?');
    $stmt->execute([$id]);
    json_out(['ok' => true, 'item' => doc_row($stmt->fetch())], 201);
}

$id = (int) ($_POST['id'] ?? 0);
$stmt = $pdo->prepare('SELECT * FROM documents WHERE id = ?');
$stmt->execute([$id]);
$current = $stmt->fetch();
if (!$current) {
    json_fail('Documento não encontrado.', 404);
}

if ($action === 'update') {
    [$section, $title, $desc] = read_doc_fields($sections);
    $fileUrl = $current['file_url'];
    $path = $current['file_path'];
    $name = $current['file_name'];
    $size = $current['file_size'];
    $mime = $current['mime'];
    $oldToDelete = null;

    if (has_upload('file')) {                       // substituir o arquivo
        $file = save_document_upload('file', $title);
        $oldToDelete = $current['file_path'];       // só apaga o antigo depois de gravar no banco
        [$fileUrl, $path, $name, $size, $mime] = ['/' . $file['path'], $file['path'], $file['name'], $file['size'], $file['mime']];
    }

    $pdo->prepare(
        'UPDATE documents SET section=?, title=?, description=?, file_url=?, file_path=?, file_name=?, file_size=?, mime=?, updated_at=? WHERE id=?'
    )->execute([$section, $title, $desc, $fileUrl, $path, $name, $size, $mime, now(), $id]);

    delete_upload($oldToDelete);
    $stmt = $pdo->prepare('SELECT * FROM documents WHERE id = ?');
    $stmt->execute([$id]);
    json_out(['ok' => true, 'item' => doc_row($stmt->fetch())]);
}

if ($action === 'delete') {
    $pdo->prepare('DELETE FROM documents WHERE id = ?')->execute([$id]);
    delete_upload($current['file_path']);   // arquivos estáticos do site (/documentos) não têm file_path e ficam intactos
    json_out(['ok' => true]);
}

json_fail('Ação inválida.', 400);
