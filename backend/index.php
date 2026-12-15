<?php

declare(strict_types=1);

use App\Config\AppConfig;
use App\Middleware\CorsMiddleware;
use App\Middleware\CsrfMiddleware;
use App\Routes\ApiRouter;
use App\Utils\Logger;
use App\Utils\Response;

$basePath = __DIR__;

// Serve static image uploads when running via PHP's built-in development server
$requestUri = $_SERVER['REQUEST_URI'] ?? '/';
$parsedPath = parse_url($requestUri, PHP_URL_PATH) ?: '/';
if (php_sapi_name() === 'cli-server' && str_starts_with($parsedPath, '/uploads/')) {
    $target = realpath($basePath . $parsedPath);
    $uploadsRoot = realpath($basePath . '/uploads');
    if ($target !== false && $uploadsRoot !== false && str_starts_with($target, $uploadsRoot) && is_file($target)) {
        $ext = strtolower(pathinfo($target, PATHINFO_EXTENSION));
        if (in_array($ext, ['jpg', 'jpeg', 'png', 'webp'], true)) {
            return false;
        }
    }
}

// Autoload backend classes cleanly without requiring Composer
spl_autoload_register(static function (string $class) use ($basePath): void {
    $prefix = 'App\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }
    $relative = substr($class, strlen($prefix));
    $parts = explode('\\', $relative);
    if (count($parts) < 2) {
        return;
    }
    $folderMap = [
        'Config' => 'config',
        'Controllers' => 'controllers',
        'Models' => 'models',
        'Middleware' => 'middleware',
        'Routes' => 'routes',
        'Services' => 'services',
        'Validators' => 'validators',
        'Utils' => 'utils',
    ];
    $group = $parts[0];
    $file = $parts[1];
    $dir = $folderMap[$group] ?? strtolower($group);
    $path = $basePath . DIRECTORY_SEPARATOR . $dir . DIRECTORY_SEPARATOR . $file . '.php';
    if (is_file($path)) {
        require_once $path;
    }
});

// Explicit config filename map for lowercase filenames
require_once $basePath . '/config/app.php';
require_once $basePath . '/config/database.php';
require_once $basePath . '/routes/api.php';

// JSON error handlers must be registered BEFORE config/CORS/session setup:
// any throwable there previously leaked an HTML 500 page, which the frontend
// surfaces as a bare "Request failed with status code 500".
set_exception_handler(static function (Throwable $e): void {
    try {
        Logger::error('Unhandled API exception', [
            'type' => get_class($e),
            'message' => $e->getMessage(),
            'file' => basename($e->getFile()),
            'line' => $e->getLine(),
        ]);
    } catch (Throwable) {
        // Logging must never mask the JSON error response.
    }
    Response::error('An unexpected server error occurred. Please try again.', 500);
});

register_shutdown_function(static function (): void {
    $error = error_get_last();
    if ($error === null || !in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_USER_ERROR], true)) {
        return;
    }
    try {
        Logger::error('Fatal API error', [
            'type' => (string) $error['type'],
            'message' => $error['message'],
            'file' => basename($error['file']),
            'line' => $error['line'],
        ]);
    } catch (Throwable) {
    }
    if (!headers_sent()) {
        Response::error('An unexpected server error occurred. Please try again.', 500);
    }
});

AppConfig::init($basePath);
CorsMiddleware::handle();
AppConfig::startSession();

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
if ($method === 'POST' && isset($_POST['_method'])) {
    $override = strtoupper((string) $_POST['_method']);
    if (in_array($override, ['PUT', 'PATCH', 'DELETE'], true)) {
        $method = $override;
    }
}

// Normalize API path whether deployed at /api/* or /<subfolder>/backend/api/*
// Apache/mod_rewrite may also expose the route via PATH_INFO
// (e.g. /index.php/api/health) — prefer whichever candidate contains /api.
$pathInfo = $_SERVER['PATH_INFO'] ?? '';
$parsedPath = str_contains($pathInfo, '/api') ? $pathInfo : $parsedPath;
$apiPos = strpos($parsedPath, '/api');
$apiPath = $apiPos !== false ? substr($parsedPath, $apiPos) : $parsedPath;
if (str_ends_with($apiPath, '/index.php')) {
    $apiPath = substr($apiPath, 0, -strlen('/index.php'));
}
$apiPath = rtrim($apiPath, '/') ?: '/';

// URLs without the /api prefix (service root "/", "/health", "/cars", ...)
// are treated as /api/* so Render's root URL and prefix-less clients work.
if (!str_starts_with($apiPath, '/api')) {
    $apiPath = $apiPath === '/' ? '/api' : '/api' . $apiPath;
}
// Collapse an accidental double prefix (/api/api/...) from a mis-set base URL.
while (str_starts_with($apiPath, '/api/api/')) {
    $apiPath = substr($apiPath, 4);
}
if ($apiPath === '/api/api') {
    $apiPath = '/api';
}

CsrfMiddleware::verifyIfSessionAuthenticated();

ApiRouter::dispatch($method, $apiPath);
