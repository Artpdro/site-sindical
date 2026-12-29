<?php
/**
 * Solicitação de abertura em domingos e feriados.
 *   POST /api/holiday.php  (JSON)
 * Resposta: { ok: true, emailSent: bool, id }  -> a solicitação é SEMPRE gravada antes;
 *                                                emailSent informa se o aviso por e-mail saiu de verdade.
 *           { ok: false, error: "invalid_data" | "invalid_date" | "rate_limited" | ... }
 */
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';

handle_cors();

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as MailException;

if (request_method() !== 'POST') {
    json_fail('method_not_allowed', 405, ['error' => 'method_not_allowed']);
}

function valid_cnpj(string $c): bool
{
    if (strlen($c) !== 14 || preg_match('/^(\d)\1{13}$/', $c)) {
        return false;
    }
    foreach ([12, 13] as $len) {
        $sum = 0;
        $weight = $len - 7;
        for ($i = 0; $i < $len; $i++) {
            $sum += (int) $c[$i] * $weight;
            $weight = $weight === 2 ? 9 : $weight - 1;
        }
        $dv = $sum % 11 < 2 ? 0 : 11 - $sum % 11;
        if ((int) $c[$len] !== $dv) {
            return false;
        }
    }
    return true;
}

$b = read_json_body();

// Honeypot anti-robô: campo invisível que humanos não preenchem.
if (!empty($b['website'])) {
    json_out(['ok' => true, 'emailSent' => true]);
}

$digits  = fn($v, int $max): string => substr(preg_replace('/\D/', '', is_string($v) ? $v : '') ?? '', 0, $max);
$company = clean_text($b['company_name'] ?? '', 200);
$cnpj    = $digits($b['cnpj'] ?? '', 30);
$name    = clean_text($b['responsible_name'] ?? '', 200);
$phone   = $digits($b['phone'] ?? '', 30);
$email   = clean_text($b['email'] ?? '', 200);
$type    = clean_text($b['request_type'] ?? '', 10);
$date    = clean_text($b['desired_date'] ?? '', 10);
$notes   = clean_text($b['notes'] ?? '', 1000);

$invalid = mb_strlen($company) < 2 || !valid_cnpj($cnpj) || mb_strlen($name) < 2
    || !in_array(strlen($phone), [10, 11], true)
    || !filter_var($email, FILTER_VALIDATE_EMAIL)
    || !in_array($type, ['domingo', 'feriado'], true)
    || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date);
if ($invalid) {
    json_fail('invalid_data', 400, ['error' => 'invalid_data']);
}
$d = DateTime::createFromFormat('Y-m-d', $date);
if (!$d || $d->format('Y-m-d') !== $date || $date < date('Y-m-d')
    || ($type === 'domingo' && $d->format('w') !== '0')) {
    json_fail('invalid_date', 400, ['error' => 'invalid_date']);
}

$pdo = db();

// Limite contra abuso: no máximo 5 solicitações por CNPJ por hora.
$recent = $pdo->prepare('SELECT COUNT(*) FROM holiday_requests WHERE cnpj = ? AND created_at >= ?');
$recent->execute([$cnpj, date('Y-m-d H:i:s', time() - 3600)]);
if ((int) $recent->fetchColumn() >= 5) {
    json_fail('rate_limited', 429, ['error' => 'rate_limited']);
}

$pdo->prepare(
    'INSERT INTO holiday_requests (company_name, cnpj, responsible_name, phone, email, request_type, desired_date, notes, ip, created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?)'
)->execute([$company, $cnpj, $name, $phone, $email, $type, $date, $notes !== '' ? $notes : null, client_ip(), now()]);
$requestId = (int) $pdo->lastInsertId();

function mark_mail(PDO $pdo, int $id, bool $ok, ?string $err): void
{
    $pdo->prepare('UPDATE holiday_requests SET email_sent = ?, email_error = ? WHERE id = ?')
        ->execute([$ok ? 1 : 0, $err !== null ? mb_substr($err, 0, 500) : null, $id]);
}

/* ---------------- Envio SMTP ---------------- */
$smtpHost = (string) cfg('smtp_host', '');
$smtpUser = (string) cfg('smtp_user', '');
$smtpPass = (string) cfg('smtp_pass', '');
$toList   = array_filter(array_map('trim', explode(',', (string) cfg('holiday_to', ''))));

if ($smtpHost === '' || $smtpUser === '' || $smtpPass === '' || !$toList) {
    mark_mail($pdo, $requestId, false, 'SMTP não configurado');
    error_log('[sindical-api] holiday.php: SMTP não configurado (api/config.php).');
    json_out(['ok' => true, 'emailSent' => false, 'id' => $requestId]);
}

require __DIR__ . '/lib/PHPMailer/Exception.php';
require __DIR__ . '/lib/PHPMailer/PHPMailer.php';
require __DIR__ . '/lib/PHPMailer/SMTP.php';

$h = fn(string $s): string => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
$tipo = $type === 'domingo' ? 'Domingo' : 'Feriado';
$dateBr = $d->format('d/m/Y');
$cnpjFmt = preg_replace('/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/', '$1.$2.$3/$4-$5', $cnpj);

$rows = [
    'Empresa'        => $company,
    'CNPJ'           => $cnpjFmt,
    'Responsável'    => $name,
    'Telefone'       => $phone,
    'E-mail'         => $email,
    'Tipo'           => $tipo,
    'Data pretendida' => $dateBr,
    'Observações'    => $notes !== '' ? $notes : '—',
];
$html = '<h2 style="font-family:Arial">Nova solicitação de ' . $h(mb_strtolower($tipo)) . ' #' . $requestId . '</h2>'
      . '<table cellpadding="8" cellspacing="0" style="border-collapse:collapse;font-family:Arial;font-size:14px">';
$text = "Nova solicitação de " . mb_strtolower($tipo) . " #$requestId\n\n";
foreach ($rows as $k => $v) {
    $html .= '<tr><td style="border:1px solid #ddd;background:#f4f6f8"><strong>' . $h($k) . '</strong></td><td style="border:1px solid #ddd">' . nl2br($h($v)) . '</td></tr>';
    $text .= "$k: $v\n";
}
$html .= '</table><p style="font-family:Arial;font-size:12px;color:#777">Enviado pelo site em ' . date('d/m/Y H:i') . '. Responda este e-mail para falar com o solicitante.</p>';

try {
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host     = $smtpHost;
    $mail->SMTPAuth = true;
    $mail->Username = $smtpUser;
    $mail->Password = $smtpPass;
    $secure = (string) cfg('smtp_secure', 'ssl');
    if ($secure === 'none') {          // somente para testes locais
        $mail->SMTPSecure  = '';
        $mail->SMTPAutoTLS = false;
    } else {
        $mail->SMTPSecure = $secure === 'tls' ? PHPMailer::ENCRYPTION_STARTTLS : PHPMailer::ENCRYPTION_SMTPS;
    }
    $mail->Port    = (int) cfg('smtp_port', $secure === 'tls' ? 587 : 465);
    $mail->Timeout = 15;
    $mail->CharSet = 'UTF-8';

    $mail->setFrom((string) cfg('mail_from', $smtpUser), (string) cfg('mail_from_name', 'Sindilojas Garanhuns'));
    foreach ($toList as $to) {
        $mail->addAddress($to);
    }
    $mail->addReplyTo($email, $name);
    $mail->Subject = "Solicitação de " . mb_strtolower($tipo) . " – $company";
    $mail->isHTML(true);
    $mail->Body    = $html;
    $mail->AltBody = $text;
    $mail->send();

    mark_mail($pdo, $requestId, true, null);
    json_out(['ok' => true, 'emailSent' => true, 'id' => $requestId]);
} catch (MailException $e) {
    mark_mail($pdo, $requestId, false, $e->getMessage());
    error_log('[sindical-api] holiday.php SMTP: ' . $e->getMessage());
    json_out(['ok' => true, 'emailSent' => false, 'id' => $requestId]);
}
