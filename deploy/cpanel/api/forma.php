<?php
/**
 * Mlinpek — POST /api/forma (cPanel). Same contract as functions/api/forma.ts (Cloudflare):
 * JSON { form: "kontakt" | "prijava-posao", data: {...} } → e-mail via the server's mail().
 *
 * Routing (client, 7. 12. 2026):
 *   - job applications and inquiries of type "Zapošljavanje" (vrsta=posao) → JOBS_TO
 *   - every other inquiry, "Opći upit" included → GENERAL_TO
 */
const GENERAL_TO = ['mlinpek@bih.net.ba'];
const JOBS_TO = ['pravna.sluzba@mlinpek.ba', 'rusmir.alibegovic@mlinpek.ba'];
const FROM = 'Mlinpek web <info@mlinpek.ba>';
const FORMS = ['kontakt', 'prijava-posao'];
const MAX_BODY = 40000;

const LABELS = [
  'vrsta' => 'Vrsta upita', 'ime' => 'Ime i prezime', 'tvrtka' => 'Tvrtka', 'email' => 'E-mail', 'telefon' => 'Telefon', 'poruka' => 'Poruka',
  'radno_mjesto' => 'Radno mjesto', 'datum_prijave' => 'Datum prijave', 'ime_prezime' => 'Ime i prezime', 'datum_rodjenja' => 'Datum rođenja',
  'adresa' => 'Adresa', 'grad' => 'Grad / Općina', 'vozacka_dozvola' => 'Vozačka dozvola', 'kategorija_vozacke' => 'Kategorija',
  'strucna_sprema' => 'Stručna sprema', 'skola' => 'Škola / fakultet', 'zvanje' => 'Zvanje / smjer', 'godina_zavrsetka' => 'Godina završetka',
  'poslodavac1_naziv' => '1. poslodavac', 'poslodavac1_pozicija' => '1. pozicija', 'poslodavac1_period' => '1. period', 'poslodavac1_zadaci' => '1. zadaci',
  'poslodavac2_naziv' => '2. poslodavac', 'poslodavac2_pozicija' => '2. pozicija', 'poslodavac2_period' => '2. period', 'poslodavac2_zadaci' => '2. zadaci',
  'strani_jezici' => 'Strani jezici', 'rad_na_racunaru' => 'Rad na računaru', 'kursevi' => 'Kursevi i certifikati', 'pocetak' => 'Početak rada',
  'ocekivana_plata' => 'Očekivana neto plata (KM)', 'izvor' => 'Saznao/la za oglas', 'izvor_ostalo' => 'Ostalo', 'doprinos_pozicija' => 'Pozicija za doprinos',
  'zasto' => 'Zašto je pravi kandidat', 'smjene' => 'Rad u smjenama', 'osudjivan' => 'Osuđivan/a', 'osudjivan_osnov' => 'Osnov', 'saglasnost' => 'Izjava i saglasnost',
  'mjesto' => 'Mjesto',
];
const VRSTE = ['opcenito' => 'Opći upit', 'proizvodi' => 'Pitanje o proizvodima', 'pekare' => 'Naše pekare', 'posao' => 'Zapošljavanje',
  'suradnja' => 'Poslovna suradnja', 'brasno' => 'Veleprodaja brašna', 'pekarski' => 'Distribucija pekarskih proizvoda'];

function out(int $status, array $body): void {
  http_response_code($status);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode($body);
  exit;
}
function clean_header(string $s): string { return trim(preg_replace('/[\r\n]+/', ' ', $s)); }
function mime_header(string $s): string { return '=?UTF-8?B?' . base64_encode($s) . '?='; }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(405, ['ok' => false]);
$raw = file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
if ($raw === false || strlen($raw) > MAX_BODY) out(413, ['ok' => false]);
$payload = json_decode($raw, true);
if (!is_array($payload)) out(400, ['ok' => false]);
$form = is_string($payload['form'] ?? null) ? $payload['form'] : '';
if (!in_array($form, FORMS, true) || !is_array($payload['data'] ?? null)) out(400, ['ok' => false]);

$data = [];
foreach ($payload['data'] as $k => $v) {
  if (is_string($k) && is_string($v) && strlen($k) < 40) $data[$k] = trim(mb_substr($v, 0, 5000));
}
// honeypots — pretend success, send nothing
if (!empty($data['bot-field']) || !empty($data['bot_field'])) out(200, ['ok' => true]);

$isJob = $form === 'prijava-posao';
$aboutJobs = $isJob || ($data['vrsta'] ?? '') === 'posao';
$to = $aboutJobs ? JOBS_TO : GENERAL_TO;

$who = $data['ime_prezime'] ?? ($data['ime'] ?? 'nepoznato');
$vrsta = VRSTE[$data['vrsta'] ?? ''] ?? ($data['vrsta'] ?? 'Opći upit');
$subject = $isJob ? 'Prijava za posao: ' . ($data['radno_mjesto'] ?? '—') . ' — ' . $who : 'Upit s web stranice (' . $vrsta . ') — ' . $who;
$subject = clean_header(mb_substr($subject, 0, 200));

$lines = [];
foreach ($data as $k => $v) {
  if ($v === '' || $k === 'bot-field' || $k === 'bot_field') continue;
  if ($k === 'vrsta') $v = VRSTE[$v] ?? $v;
  $lines[] = (LABELS[$k] ?? $k) . ":\n" . $v . "\n";
}
$text = $subject . "\n" . str_repeat('—', 40) . "\n\n" . implode("\n", $lines) . "\n—\nPoslano s web stranice Mlinpek (mlinpek.ba).";

$headers = [
  'From: ' . FROM,
  'MIME-Version: 1.0',
  'Content-Type: text/plain; charset=UTF-8',
  'Content-Transfer-Encoding: 8bit',
  'X-Mailer: Mlinpek web',
];
$email = $data['email'] ?? '';
if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL)) $headers[] = 'Reply-To: ' . clean_header($email);

$ok = mail(implode(', ', $to), mime_header($subject), $text, implode("\r\n", $headers), '-f info@mlinpek.ba');
if (!$ok) out(502, ['ok' => false, 'error' => 'send_failed']);
out(200, ['ok' => true]);
