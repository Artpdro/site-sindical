<?php
/**
 * Solicitação de abertura em feriados.
 *   POST /api/holiday.php   (JSON)  -> valida, grava no banco e envia e-mail por SMTP.
 * A solicitação é sempre gravada; se o SMTP falhar, o usuário recebe erro claro e o registro fica marcado.
 */
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';

handle_cors();

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as MailException;

if (request_method() !== 'POST') {
    json_fail('Método não permitido.', 405);
}

const MUNICIPIOS = ['Olinda', 'Paulista', 'Abreu e Lima', 'Igarassu', 'Itapissuma', 'Ilha de Itamaracá'];

function valid_cnpj(string $cnpj): bool
{
    $c = preg_replace('/\D/', '', $cnpj) ?? '';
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
    json_out(['ok' => true]);
}

$company = clean_text($b['company'] ?? '', 190);
$cnpj    = clean_text($b['cnpj'] ?? '', 20);
$muni    = clean_text($b['municipality'] ?? '', 80);
$name    = clean_text($b['applicant_name'] ?? '', 150);
$role    = clean_text($b['applicant_role'] ?? '', 20);
$email   = clean_text($b['email'] ?? '', 190);
$phone   = clean_text($b['phone'] ?? '', 30);
$date    = clean_text($b['holiday_date'] ?? '', 10);
$hname   = clean_text($b['holiday_name'] ?? '', 150);
$hours   = clean_text($b['hours'] ?? '', 80);
$notes   = clean_text($b['notes'] ?? '', 2000);

$errors = [];
if ($company === '') $errors['company'] = 'Informe a razão social ou nome da empresa.';
if (!valid_cnpj($cnpj)) $errors['cnpj'] = 'CNPJ inválido.';
if (!in_array($muni, MUNICIPIOS, true)) $errors['municipality'] = 'Selecione o município.';
if ($name === '') $errors['applicant_name'] = 'Informe o nome do solicitante.';
if (!in_array($role, ['socio', 'contador'], true)) $errors['applicant_role'] = 'Informe se você é sócio ou contador.';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors['email'] = 'E-mail inválido.';
if (strlen(preg_replace('/\D/', '', $phone) ?? '') < 10) $errors['phone'] = 'Telefone inválido (informe DDD + número).';
$d = DateTime::createFromFormat('Y-m-d', $date);
if (!$d || $d->format('Y-m-d') !== $date) {
    $errors['holiday_date'] = 'Informe a data do feriado.';
} elseif ($d < new DateTime('today')) {
    $errors['holiday_date'] = 'A data do feriado não pode estar no passado.';
}
if ($errors) {
    json_fail('Corrija os campos destacados.', 422, ['fields' => $errors]);
}

$pdo = db();

// Limite simples por IP (máx. 5 solicitações por hora) contra abuso.
$recent = $pdo->prepare('SELECT COUNT(*) FROM holiday_requests WHERE ip = ? AND created_at >= ?');
$recent->execute([client_ip(), date('Y-m-d H:i:s', time() - 3600)]);
if ((int) $recent->fetchColumn() >= 5) {
    json_fail('Muitas solicitações em pouco tempo. Tente novamente mais tarde.', 429);
}

$pdo->prepare(
    'INSERT INTO holiday_requests (company, cnpj, municipality, applicant_name, applicant_role, email, phone, holiday_date, holiday_name, hours, notes, ip, created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)'
)->execute([$company, $cnpj, $muni, $name, $role, $email, $phone, $date, $hname ?: null, $hours ?: null, $notes ?: null, client_ip(), now()]);
$requestId = (int) $pdo->lastInsertId();

/* ---------------- Envio SMTP ---------------- */
$smtpHost = (string) cfg('smtp_host', '');
$smtpUser = (string) cfg('smtp_user', '');
$smtpPass = (string) cfg('smtp_pass', '');
$toList   = array_filter(array_map('trim', explode(',', (string) cfg('holiday_to', ''))));

function mark_mail(PDO $pdo, int $id, bool $ok, ?string $err): void
{
    $pdo->prepare('UPDATE holiday_requests SET email_sent = ?, email_error = ? WHERE id = ?')
        ->execute([$ok ? 1 : 0, $err !== null ? mb_substr($err, 0, 500) : null, $id]);
}

if ($smtpHost === '' || $smtpUser === '' || $smtpPass === '' || !$toList) {
    mark_mail($pdo, $requestId, false, 'SMTP não configurado');
    error_log('[sindical-api] holiday.php: SMTP não configurado (config.php).');
    json_fail('Não foi possível enviar sua solicitação neste momento. Tente novamente mais tarde ou entre em contato por telefone.', 503);
}

require __DIR__ . '/lib/PHPMailer/Exception.php';
require __DIR__ . '/lib/PHPMailer/PHPMailer.php';
require __DIR__ . '/lib/PHPMailer/SMTP.php';

$h = fn(string $s): string => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
$roleLabel = $role === 'socio' ? 'Sócio da empresa' : 'Contador';
$dateBr = $d->format('d/m/Y');

$rows = [
    'Empresa'               => $company,
    'CNPJ'                  => $cnpj,
    'Município'             => $muni,
    'Solicitante'           => $name . ' (' . $roleLabel . ')',
    'E-mail'                => $email,
    'Telefone'              => $phone,
    'Data do feriado'       => $dateBr,
    'Feriado'               => $hname ?: '—',
    'Horário de funcionamento' => $hours ?: '—',
    'Observações'           => $notes ?: '—',
];
$html = '<h2 style="font-family:Arial">Nova solicitação de abertura em feriado #' . $requestId . '</h2>'
      . '<table cellpadding="8" cellspacing="0" style="border-collapse:collapse;font-family:Arial;font-size:14px">';
$text = "Nova solicitação de abertura em feriado #$requestId\n\n";
foreach ($rows as $k => $v) {
    $html .= '<tr><td style="border:1px solid #ddd;background:#f4f6f8"><strong>' . $h($k) . '</strong></td><td style="border:1px solid #ddd">' . nl2br($h($v)) . '</td></tr>';
    $text .= "$k: $v\n";
}
$html .= '</table><p style="font-family:Arial;font-size:12px;color:#777">Enviado pelo site em ' . date('d/m/Y H:i') . '. Responda este e-mail para falar com o solicitante.</p>';

try {
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host       = $smtpHost;
    $mail->SMTPAuth   = true;
    $mail->Username   = $smtpUser;
    $mail->Password   = $smtpPass;
    $secure = (string) cfg('smtp_secure', 'ssl');
    if ($secure === 'none') {          // somente para testes locais
        $mail->SMTPSecure  = '';
        $mail->SMTPAutoTLS = false;
    } else {
        $mail->SMTPSecure = $secure === 'tls' ? PHPMailer::ENCRYPTION_STARTTLS : PHPMailer::ENCRYPTION_SMTPS;
    }
    $mail->Port       = (int) cfg('smtp_port', $secure === 'tls' ? 587 : 465);
    $mail->Timeout    = 15;
    $mail->CharSet    = 'UTF-8';

    $from = (string) cfg('mail_from', $smtpUser);
    $mail->setFrom($from, (string) cfg('mail_from_name', 'Site'));
    foreach ($toList as $to) {
        $mail->addAddress($to);
    }
    $mail->addReplyTo($email, $name);
    $mail->Subject = "Solicitação de abertura em feriado — $company ($dateBr)";
    $mail->isHTML(true);
    $mail->Body    = $html;
    $mail->AltBody = $text;
    $mail->send();

    mark_mail($pdo, $requestId, true, null);
} catch (MailException $e) {
    mark_mail($pdo, $requestId, false, $e->getMessage());
    error_log('[sindical-api] holiday.php SMTP: ' . $e->getMessage());
    json_fail('Não foi possível enviar sua solicitação por e-mail. Tente novamente em alguns minutos ou entre em contato por telefone.', 502);
}

json_out(['ok' => true, 'protocol' => $requestId]);
