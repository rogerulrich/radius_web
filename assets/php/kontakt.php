<?php
/**
 * RADIUS Praxis für Ernährung – Kontaktformular (angebot.html#kontakt)
 *
 * - Versand per SMTP mit PHPMailer (kein mail()).
 * - Zugangsdaten in config.php ausserhalb des Web-Roots (siehe config.sample.php).
 * - Spam-Schutz ohne Google: Honeypot, Mindest-Ausfüllzeit, Rate-Limit pro IP.
 * - Es werden KEINE Formulardaten auf dem Server gespeichert. Das Rate-Limit
 *   speichert nur einen gesalzenen Hash der IP-Adresse mit Zeitstempeln
 *   (wird nach einer Stunde verworfen).
 */

declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as MailException;

require __DIR__ . '/PHPMailer/Exception.php';
require __DIR__ . '/PHPMailer/PHPMailer.php';
require __DIR__ . '/PHPMailer/SMTP.php';

header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

const MIN_FILL_MS      = 3000;   // mind. 3 Sekunden zwischen Seitenaufruf und Absenden
const RATE_MAX         = 10;     // max. Anfragen ...
const RATE_WINDOW_S    = 3600;   // ... pro Stunde und IP
const MAX_LEN_LINE     = 200;
const MAX_LEN_TEXT     = 5000;

/** Kürzt UTF-8-Text sicher – auch auf Servern ohne mbstring. */
function cut(string $v, int $max): string
{
    if (function_exists('mb_substr')) return mb_substr($v, 0, $max, 'UTF-8');
    return preg_match('/^.{0,' . $max . '}/us', $v, $m) ? $m[0] : '';
}

$wantsJson = (isset($_SERVER['HTTP_ACCEPT']) && str_contains($_SERVER['HTTP_ACCEPT'], 'application/json'))
    || (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'fetch');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(405, false, 'Methode nicht erlaubt.');
}

$config = load_config();

// ---------------------------------------------------------------- Felder ---
$standorte = [
    'wauwil'   => 'Beratungsräumlichkeiten Wauwil',
    'menziken' => 'Beratungsräumlichkeiten Gesundheitszentrum Menziken',
];
$formen = [
    'erstberatung'   => 'Erstberatung Ernährungsberatung',
    'folge45'        => 'Folgeberatung bis 45min',
    'folge30'        => 'Folgeberatung bis 30min',
    'telefon15'      => 'Telefonische Konsultation bis 15min',
    'bia'            => 'BIA-Messung (Körperzusammensetzung)',
    'schulung'       => 'Anfrage Schulung / Vortrag',
    'therapie'       => 'Anfrage Ernährungstherapie und klinische Ernährung',
];
$verordnungen = [
    'ja'   => 'Ja, ich bringe diese zur Beratung mit',
    'nein' => 'Nein, ich nehme eine Beratung als Selbstzahlende/r in Anspruch',
];
$laender = ['+41', '+49', '+43', '+33', '+39', '+423'];

$in = [
    'vorname'     => line($_POST['vorname'] ?? ''),
    'nachname'    => line($_POST['nachname'] ?? ''),
    'geb_tag'     => line($_POST['geb_tag'] ?? ''),
    'geb_monat'   => line($_POST['geb_monat'] ?? ''),
    'geb_jahr'    => line($_POST['geb_jahr'] ?? ''),
    'vorwahl'     => line($_POST['vorwahl'] ?? '+41'),
    'telefon'     => line($_POST['telefon'] ?? ''),
    'email'       => line($_POST['email'] ?? ''),
    'standort'    => line($_POST['standort'] ?? ''),
    'beratung'    => array_values(array_filter((array)($_POST['beratungsform'] ?? []), 'is_string')),
    'verordnung'  => line($_POST['verordnung'] ?? ''),
    'thema'       => text($_POST['thema'] ?? ''),
    'datenschutz' => isset($_POST['datenschutz']),
];

// -------------------------------------------------------------- Spam ---
$honeypot = trim((string)($_POST['website'] ?? ''));
$elapsed  = (int)($_POST['_elapsed'] ?? 0);
if ($honeypot !== '') {
    // Bot: so tun, als ob alles geklappt hätte, aber nichts versenden.
    respond(200, true, 'Vielen Dank für Ihre Kontaktaufnahme.');
}
if ($elapsed < MIN_FILL_MS) {
    respond(400, false, 'Das Formular wurde zu schnell abgeschickt. Bitte warten Sie einen Moment und versuchen Sie es erneut. (JavaScript muss aktiviert sein.)');
}
if (!rate_limit_ok((string)($config['rate_limit_salt'] ?? 'radius'))) {
    respond(429, false, 'Es wurden zu viele Anfragen gesendet. Bitte versuchen Sie es später erneut oder rufen Sie uns an.');
}

// -------------------------------------------------------- Validierung ---
$err = [];
if ($in['vorname'] === '')  $err['vorname']  = 'Bitte geben Sie Ihren Vornamen ein.';
if ($in['nachname'] === '') $err['nachname'] = 'Bitte geben Sie Ihren Nachnamen ein.';

$d = (int)$in['geb_tag']; $m = (int)$in['geb_monat']; $y = (int)$in['geb_jahr'];
if (!ctype_digit($in['geb_tag']) || !ctype_digit($in['geb_monat']) || !ctype_digit($in['geb_jahr'])
    || !checkdate($m, $d, $y) || $y < 1900 || mktime(0, 0, 0, $m, $d, $y) > time()) {
    $err['geburtsdatum'] = 'Bitte geben Sie ein gültiges Geburtsdatum ein.';
}
if (!in_array($in['vorwahl'], $laender, true)) $in['vorwahl'] = '+41';
$telDigits = preg_replace('/\D+/', '', $in['telefon']);
if ($telDigits === '' || strlen($telDigits) < 6 || strlen($telDigits) > 15 || !preg_match('/^[0-9 ()\/.\-]+$/', $in['telefon'])) {
    $err['telefon'] = 'Bitte geben Sie eine gültige Telefonnummer ein.';
}
if ($in['email'] === '' || !PHPMailer::validateAddress($in['email']) || !filter_var($in['email'], FILTER_VALIDATE_EMAIL)) {
    $err['email'] = 'Bitte geben Sie eine gültige E-Mail-Adresse ein.';
}
if (!isset($standorte[$in['standort']])) $err['standort'] = 'Bitte wählen Sie einen Standort.';
$in['beratung'] = array_values(array_intersect($in['beratung'], array_keys($formen)));
if (!$in['beratung']) $err['beratungsform'] = 'Bitte wählen Sie mindestens eine Beratungsform.';
if (!isset($verordnungen[$in['verordnung']])) $err['verordnung'] = 'Bitte beantworten Sie diese Frage.';
if (!$in['datenschutz']) $err['datenschutz'] = 'Bitte bestätigen Sie, dass Sie die Datenschutzerklärung gelesen haben.';

if ($err) {
    respond(422, false, 'Bitte überprüfen Sie die markierten Felder.', $err);
}

// ------------------------------------------------------------ E-Mail ---
$telefon = $in['vorwahl'] . ' ' . ltrim($in['telefon'], '0');
$rows = [
    'Vorname'                              => $in['vorname'],
    'Nachname'                             => $in['nachname'],
    'Geburtsdatum'                         => sprintf('%02d.%02d.%04d', $d, $m, $y),
    'Telefon'                              => $telefon,
    'Email'                                => $in['email'],
    'Ich wünsche die Beratung am Standort' => $standorte[$in['standort']],
    'Gewünschte Beratungsform'             => implode("\n", array_map(fn($k) => $formen[$k], $in['beratung'])),
    'Ärztliche Verordnung'                 => $verordnungen[$in['verordnung']],
    'Mein Beratungsthema'                  => $in['thema'] !== '' ? $in['thema'] : '–',
];

$html = '<!doctype html><html lang="de"><meta charset="utf-8"><body style="font-family:Helvetica,Arial,sans-serif;color:#5E7688;background:#F5F5F5;padding:24px">'
    . '<table role="presentation" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:#fff;border-collapse:collapse">'
    . '<tr><td colspan="2" style="background:#A2B9AF;padding:16px 20px;font-size:18px;color:#fff">Neue Anfrage über das Kontaktformular</td></tr>';
$text = "Neue Anfrage über das Kontaktformular (radius-ernaehrung.ch)\n\n";
foreach ($rows as $label => $value) {
    $html .= '<tr><td style="padding:10px 20px;border-bottom:1px solid #eee;vertical-align:top;width:38%;font-weight:bold">' . e($label) . '</td>'
        . '<td style="padding:10px 20px;border-bottom:1px solid #eee;vertical-align:top;color:#333">' . nl2br(e($value)) . '</td></tr>';
    $text .= $label . ":\n  " . str_replace("\n", "\n  ", $value) . "\n\n";
}
$html .= '<tr><td colspan="2" style="padding:12px 20px;font-size:12px;color:#888">Gesendet am ' . e(date('d.m.Y H:i')) . '. Mit «Antworten» schreiben Sie direkt an die anfragende Person.</td></tr></table></body></html>';

try {
    $mail = mailer($config);
    $mail->addAddress((string)$config['to_email'], (string)($config['to_name'] ?? ''));
    $mail->addReplyTo($in['email'], $in['vorname'] . ' ' . $in['nachname']);
    $mail->Subject = 'Kontaktformular: ' . $in['vorname'] . ' ' . $in['nachname'];
    $mail->isHTML(true);
    $mail->Body    = $html;
    $mail->AltBody = $text;
    $mail->send();
} catch (MailException $ex) {
    error_log('kontakt.php: Versand fehlgeschlagen: ' . $ex->getMessage());
    respond(500, false, 'Ihre Nachricht konnte leider nicht gesendet werden. Bitte versuchen Sie es später erneut oder kontaktieren Sie uns telefonisch unter 041 980 55 55.');
}

// Bestätigung an den Absender – bewusst OHNE Formularinhalte (Gesundheitsdaten).
if (!empty($config['send_confirmation'])) {
    try {
        $c = mailer($config);
        $c->addAddress($in['email']);
        $c->Subject = 'Ihre Anfrage bei der RADIUS Praxis für Ernährung';
        $c->isHTML(false);
        $c->Body = "Guten Tag\n\n"
            . "Vielen Dank für Ihre Kontaktaufnahme. Wir werden uns schnellstmöglich mit Ihnen in Verbindung setzen.\n\n"
            . "Freundliche Grüsse\nRADIUS Praxis für Ernährung\n\n"
            . "Glasiweg 3a, 6242 Wauwil · 041 980 55 55\n"
            . "Spitalstrasse 1, 5737 Menziken · 062 765 31 31\n"
            . "radius@hin.ch · www.radius-ernaehrung.ch\n\n"
            . "Diese Nachricht wurde automatisch versendet.";
        $c->send();
    } catch (MailException $ex) {
        error_log('kontakt.php: Bestätigung fehlgeschlagen: ' . $ex->getMessage());
    }
}

respond(200, true, 'Vielen Dank für Ihre Kontaktaufnahme. Wir werden uns schnellstmöglich mit Ihnen in Verbindung setzen.');

// ========================================================== Hilfsfunktionen ===

function load_config(): array
{
    $candidates = array_filter([
        getenv('RADIUS_CONFIG') ?: null,
        // 1. Empfohlen: eine Ebene ÜBER dem Web-Root (nicht per Browser erreichbar)
        isset($_SERVER['DOCUMENT_ROOT']) && $_SERVER['DOCUMENT_ROOT'] !== '' ? dirname(rtrim($_SERVER['DOCUMENT_ROOT'], '/\\')) . '/radius-config.php' : null,
        // 2. Fallback: neben diesem Skript (per .htaccess gesperrt)
        __DIR__ . '/config.php',
    ]);
    foreach ($candidates as $file) {
        if (is_file($file) && is_readable($file)) {
            $cfg = require $file;
            if (is_array($cfg) && !empty($cfg['smtp_host']) && !empty($cfg['to_email'])) {
                return $cfg;
            }
        }
    }
    error_log('kontakt.php: keine gültige config.php gefunden');
    respond(500, false, 'Das Formular ist zurzeit nicht verfügbar. Bitte kontaktieren Sie uns telefonisch unter 041 980 55 55.');
}

function mailer(array $cfg): PHPMailer
{
    $m = new PHPMailer(true);
    $m->CharSet  = PHPMailer::CHARSET_UTF8;
    $m->Encoding = PHPMailer::ENCODING_BASE64;
    $m->isSMTP();
    $m->Host       = (string)$cfg['smtp_host'];
    $m->Port       = (int)($cfg['smtp_port'] ?? 587);
    $secure        = strtolower((string)($cfg['smtp_secure'] ?? 'tls'));
    $m->SMTPSecure = $secure === 'ssl' ? PHPMailer::ENCRYPTION_SMTPS : ($secure === 'tls' ? PHPMailer::ENCRYPTION_STARTTLS : '');
    $m->SMTPAutoTLS = $secure !== 'none';
    $m->SMTPAuth   = ($cfg['smtp_user'] ?? '') !== '';
    $m->Username   = (string)($cfg['smtp_user'] ?? '');
    $m->Password   = (string)($cfg['smtp_pass'] ?? '');
    $m->Timeout    = 20;
    $m->setFrom((string)$cfg['from_email'], (string)($cfg['from_name'] ?? 'RADIUS Praxis für Ernährung'));
    return $m;
}

/** Einzeilige Eingabe: Steuerzeichen/Zeilenumbrüche entfernen (Header-Injection). */
function line(mixed $v): string
{
    $v = is_string($v) ? $v : '';
    $v = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v) ?? '';
    return cut(trim($v), MAX_LEN_LINE);
}

function text(mixed $v): string
{
    $v = is_string($v) ? $v : '';
    $v = str_replace(["\r\n", "\r"], "\n", $v);
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/u', '', $v) ?? '';
    return cut(trim($v), MAX_LEN_TEXT);
}

function e(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function rate_limit_ok(string $salt): bool
{
    $ip  = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    $dir = rtrim(sys_get_temp_dir(), '/\\') . '/radius-ratelimit';
    if (!is_dir($dir) && !@mkdir($dir, 0700, true)) {
        return true; // lieber senden als blockieren, wenn kein Temp-Verzeichnis
    }
    $file = $dir . '/' . hash('sha256', $salt . '|' . $ip) . '.json';
    $now  = time();
    $fh   = @fopen($file, 'c+');
    if (!$fh) return true;
    flock($fh, LOCK_EX);
    $hits = json_decode((string)stream_get_contents($fh), true);
    $hits = array_values(array_filter(is_array($hits) ? $hits : [], fn($t) => is_int($t) && $t > $now - RATE_WINDOW_S));
    $ok = count($hits) < RATE_MAX;
    if ($ok) $hits[] = $now;
    ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($hits));
    flock($fh, LOCK_UN); fclose($fh);
    // alte Dateien aufräumen
    if (random_int(1, 50) === 1) {
        foreach (glob($dir . '/*.json') ?: [] as $f) {
            if (@filemtime($f) < $now - RATE_WINDOW_S) @unlink($f);
        }
    }
    return $ok;
}

function respond(int $status, bool $ok, string $message, array $errors = []): never
{
    global $wantsJson;
    http_response_code($status);
    if ($wantsJson) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $message, 'errors' => (object)$errors], JSON_UNESCAPED_UNICODE);
        exit;
    }
    // Ohne JavaScript: auf Danke- bzw. Formularseite zurückleiten
    $base = rtrim(dirname($_SERVER['SCRIPT_NAME'] ?? '/assets/php/kontakt.php', 3), '/\\');
    header('Location: ' . $base . ($ok ? '/danke.html' : '/angebot.html?fehler=1#kontakt'), true, 303);
    exit;
}
