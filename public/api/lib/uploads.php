<?php
/**
 * Validação e gravação segura de uploads (documentos e imagens).
 * Valida: erro do PHP, tamanho, extensão permitida, tipo MIME real (finfo) e assinatura do arquivo.
 * O arquivo é salvo com nome gerado pelo servidor — o nome enviado pelo usuário nunca vira caminho.
 */
declare(strict_types=1);

/** extensão => [mimes aceitos, assinatura inicial (hex) ou null] */
function document_types(): array
{
    $zip = ['application/zip', 'application/x-zip-compressed', 'application/octet-stream'];
    $ole = ['application/vnd.ms-office', 'application/CDFV2', 'application/x-ole-storage', 'application/octet-stream'];
    return [
        'pdf'  => [['application/pdf'], '255044462d'],
        'doc'  => [array_merge(['application/msword'], $ole), 'd0cf11e0a1b11ae1'],
        'xls'  => [array_merge(['application/vnd.ms-excel'], $ole), 'd0cf11e0a1b11ae1'],
        'ppt'  => [array_merge(['application/vnd.ms-powerpoint'], $ole), 'd0cf11e0a1b11ae1'],
        'docx' => [array_merge(['application/vnd.openxmlformats-officedocument.wordprocessingml.document'], $zip), '504b0304'],
        'xlsx' => [array_merge(['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'], $zip), '504b0304'],
        'pptx' => [array_merge(['application/vnd.openxmlformats-officedocument.presentationml.presentation'], $zip), '504b0304'],
        'jpg'  => [['image/jpeg'], 'ffd8ff'],
        'jpeg' => [['image/jpeg'], 'ffd8ff'],
        'png'  => [['image/png'], '89504e47'],
    ];
}

function image_types(): array
{
    return [
        'jpg'  => ['image/jpeg', 'ffd8ff'],
        'jpeg' => ['image/jpeg', 'ffd8ff'],
        'png'  => ['image/png', '89504e47'],
        'webp' => ['image/webp', '52494646'],
    ];
}

function upload_error_message(int $code): string
{
    switch ($code) {
        case UPLOAD_ERR_INI_SIZE:
        case UPLOAD_ERR_FORM_SIZE:
            return 'O arquivo excede o tamanho máximo permitido pelo servidor.';
        case UPLOAD_ERR_PARTIAL:
            return 'O envio do arquivo foi interrompido. Tente novamente.';
        case UPLOAD_ERR_NO_TMP_DIR:
        case UPLOAD_ERR_CANT_WRITE:
        case UPLOAD_ERR_EXTENSION:
            return 'O servidor não conseguiu gravar o arquivo.';
        default:
            return 'Falha no envio do arquivo.';
    }
}

function slugify(string $text): string
{
    $t = @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $text);
    $t = strtolower($t !== false ? $t : $text);
    $t = preg_replace('/[^a-z0-9]+/', '-', $t) ?? '';
    $t = trim($t, '-');
    return $t !== '' ? mb_substr($t, 0, 50) : 'arquivo';
}

/** Retorna true se há um arquivo realmente enviado no campo. */
function has_upload(string $field): bool
{
    return isset($_FILES[$field]) && is_array($_FILES[$field])
        && ($_FILES[$field]['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE;
}

/**
 * @return array{path:string,name:string,size:int,mime:string}
 */
function save_document_upload(string $field, string $titleForName): array
{
    $f = $_FILES[$field];
    if (is_array($f['error'])) {
        json_fail('Envie apenas um arquivo por vez.', 422);
    }
    if ($f['error'] !== UPLOAD_ERR_OK) {
        json_fail(upload_error_message((int) $f['error']), 422);
    }
    $max = (int) cfg('max_document_mb', 15) * 1024 * 1024;
    if ($f['size'] <= 0 || $f['size'] > $max) {
        json_fail('O arquivo deve ter no máximo ' . (int) cfg('max_document_mb', 15) . ' MB.', 422);
    }
    if (!is_uploaded_file($f['tmp_name']) && !(defined('API_TESTING') && API_TESTING)) {
        json_fail('Upload inválido.', 422);
    }

    $original = clean_text($f['name'] ?? '', 200);
    $ext = strtolower(pathinfo($original, PATHINFO_EXTENSION));
    $types = document_types();
    if (!isset($types[$ext])) {
        json_fail('Formato não permitido. Use: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, JPG ou PNG.', 422);
    }
    // Bloqueia nomes tipo "arquivo.php.pdf" que tentam enganar configurações permissivas.
    if (preg_match('/\.(php\d?|phtml|phar|pl|py|cgi|sh|exe|js|html?|htaccess)(\.|$)/i', $original)) {
        json_fail('Nome de arquivo não permitido.', 422);
    }

    [$mimes, $sig] = $types[$ext];
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = (string) $finfo->file($f['tmp_name']);
    if (!in_array($mime, $mimes, true)) {
        json_fail('O conteúdo do arquivo não corresponde ao formato ".' . $ext . '".', 422);
    }
    $head = bin2hex((string) file_get_contents($f['tmp_name'], false, null, 0, 8));
    if ($sig !== null && strpos($head, $sig) !== 0) {
        json_fail('O arquivo parece corrompido ou em formato inválido.', 422);
    }

    $stored = slugify($titleForName) . '-' . bin2hex(random_bytes(6)) . '.' . $ext;
    $dest = upload_dir('documents') . '/' . $stored;
    if (!@move_uploaded_file($f['tmp_name'], $dest) && !(defined('API_TESTING') && API_TESTING && @rename($f['tmp_name'], $dest))) {
        json_fail('Não foi possível salvar o arquivo no servidor.', 500);
    }
    @chmod($dest, 0644);

    return ['path' => 'uploads/documents/' . $stored, 'name' => $original, 'size' => (int) $f['size'], 'mime' => $mime];
}

/** @return string caminho relativo salvo (uploads/news/...) */
function save_image_upload(string $field): string
{
    $f = $_FILES[$field];
    if (is_array($f['error'])) {
        json_fail('Envie apenas uma imagem.', 422);
    }
    if ($f['error'] !== UPLOAD_ERR_OK) {
        json_fail(upload_error_message((int) $f['error']), 422);
    }
    $maxMb = (int) cfg('max_image_mb', 5);
    if ($f['size'] <= 0 || $f['size'] > $maxMb * 1024 * 1024) {
        json_fail("A imagem deve ter no máximo {$maxMb} MB.", 422);
    }
    if (!is_uploaded_file($f['tmp_name']) && !(defined('API_TESTING') && API_TESTING)) {
        json_fail('Upload inválido.', 422);
    }

    $ext = strtolower(pathinfo((string) $f['name'], PATHINFO_EXTENSION));
    $types = image_types();
    if (!isset($types[$ext])) {
        json_fail('Imagem em formato não permitido. Use JPG, PNG ou WEBP.', 422);
    }
    [$mime, $sig] = $types[$ext];
    $real = (string) (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
    if ($real !== $mime) {
        json_fail('O arquivo não é uma imagem ' . strtoupper($ext) . ' válida.', 422);
    }
    if (strpos(bin2hex((string) file_get_contents($f['tmp_name'], false, null, 0, 4)), $sig) !== 0) {
        json_fail('A imagem parece corrompida.', 422);
    }
    $info = @getimagesize($f['tmp_name']);
    if (!$info || $info[0] < 50 || $info[1] < 50 || $info[0] > 8000 || $info[1] > 8000) {
        json_fail('Dimensões da imagem inválidas (mínimo 50px, máximo 8000px).', 422);
    }

    $stored = bin2hex(random_bytes(10)) . '.' . ($ext === 'jpeg' ? 'jpg' : $ext);
    $dest = upload_dir('news') . '/' . $stored;
    if (!@move_uploaded_file($f['tmp_name'], $dest) && !(defined('API_TESTING') && API_TESTING && @rename($f['tmp_name'], $dest))) {
        json_fail('Não foi possível salvar a imagem no servidor.', 500);
    }
    @chmod($dest, 0644);
    return 'uploads/news/' . $stored;
}
