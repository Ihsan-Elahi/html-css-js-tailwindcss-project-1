<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/db.php';

ini_set('display_errors', '0');
ini_set('log_errors', '1');

$frontendUrl = rtrim((string) (getenv('FRONTEND_URL') ?: ''), '/');
$requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';

if ($requestOrigin !== '' && $requestOrigin !== $frontendUrl) {
    http_response_code(403);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => ['message' => 'Origin not allowed.']]);
    exit;
}

if ($requestOrigin !== '') {
    header("Access-Control-Allow-Origin: {$frontendUrl}");
    header('Vary: Origin');
    header('Access-Control-Allow-Credentials: true');
}

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$isProduction = getenv('APP_ENV') === 'production';
ini_set('session.use_strict_mode', '1');
session_name(defined('API_SESSION_NAME') ? API_SESSION_NAME : 'PHPSESSID');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => $isProduction,
    'httponly' => true,
    'samesite' => $isProduction ? 'None' : 'Lax',
]);
session_start();

set_error_handler(static function (int $severity, string $message, string $file, int $line): bool {
    if (!(error_reporting() & $severity)) {
        return false;
    }
    throw new ErrorException($message, 0, $severity, $file, $line);
});

set_exception_handler(static function (Throwable $exception): void {
    error_log((string) $exception);
    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode(['error' => ['message' => 'An unexpected server error occurred.']]);
    exit;
});

function api_require_method(string $method): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== $method) {
        header('Allow: ' . $method . ', OPTIONS');
        api_error('Method not allowed.', 405);
    }
}

function api_json(mixed $data, int $status = 200): never
{
    http_response_code($status);
    echo json_encode(
        ['data' => $data],
        JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR,
    );
    exit;
}

function api_error(string $message, int $status): never
{
    http_response_code($status);
    echo json_encode(
        ['error' => ['message' => $message]],
        JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE,
    );
    exit;
}
