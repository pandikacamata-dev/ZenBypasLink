<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

function respond(int $status, array $body): never {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['success' => false, 'error' => 'Method tidak diizinkan.']);
}

$apiKey = getenv('ZENNQ_API_KEY');
if (!$apiKey) {
    respond(500, ['success' => false, 'error' => 'API key belum dikonfigurasi di server.']);
}

$raw = file_get_contents('php://input');
$payload = json_decode($raw ?: '', true);
$url = is_array($payload) ? trim((string)($payload['url'] ?? '')) : '';

if (!$url || !filter_var($url, FILTER_VALIDATE_URL)) {
    respond(400, ['success' => false, 'error' => 'URL tidak valid.']);
}

$parts = parse_url($url);
if (!$parts || !in_array(strtolower($parts['scheme'] ?? ''), ['http', 'https'], true)) {
    respond(400, ['success' => false, 'error' => 'URL harus menggunakan HTTP atau HTTPS.']);
}

$ch = curl_init('https://zennq.web.id/api/bypass');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_TIMEOUT => 30,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'x-api-key: ' . $apiKey
    ],
    CURLOPT_POSTFIELDS => json_encode(['url' => $url], JSON_UNESCAPED_SLASHES)
]);

$responseBody = curl_exec($ch);
$curlError = curl_error($ch);
$statusCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($responseBody === false) {
    respond(502, ['success' => false, 'error' => 'Tidak dapat menghubungi layanan bypass.']);
}

$apiData = json_decode($responseBody, true);
$bypassedUrl = is_array($apiData) ? ($apiData['data']['bypassedUrl'] ?? null) : null;

if ($statusCode < 200 || $statusCode >= 300 || !is_string($bypassedUrl) ||
    !filter_var($bypassedUrl, FILTER_VALIDATE_URL)) {
    $message = is_array($apiData)
        ? ($apiData['message'] ?? $apiData['error'] ?? 'Layanan bypass menolak permintaan.')
        : 'Respons layanan bypass tidak valid.';
    respond(502, ['success' => false, 'error' => (string)$message]);
}

respond(200, ['success' => true, 'bypassedUrl' => $bypassedUrl]);
