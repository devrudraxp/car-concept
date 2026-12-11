<?php

declare(strict_types=1);

namespace App\Config;

use App\Services\EnvLoader;

final class AppConfig
{
    public static function init(string $basePath): void
    {
        EnvLoader::load($basePath);

        $isProd = self::isProduction();
        ini_set('display_errors', $isProd ? '0' : '0');
        ini_set('log_errors', '1');
        error_reporting(E_ALL);

        date_default_timezone_set('Asia/Kolkata');
    }

    public static function isProduction(): bool
    {
        return strtolower((string) EnvLoader::get('APP_ENV', 'development')) === 'production';
    }

    public static function allowedOrigins(): array
    {
        $raw = EnvLoader::get('ALLOWED_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173');
        $origins = array_filter(array_map('trim', explode(',', (string) $raw)));
        $frontend = EnvLoader::get('FRONTEND_URL');
        if ($frontend && !in_array(rtrim($frontend, '/'), $origins, true)) {
            $origins[] = rtrim($frontend, '/');
        }
        return array_values(array_unique($origins));
    }

    public static function secret(): string
    {
        return (string) EnvLoader::get('APP_SECRET', 'car-concept-dev-secret-change-in-production');
    }

    public static function startSession(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }

        $secure = EnvLoader::bool('COOKIE_SECURE', self::isProduction());
        $sameSite = (string) EnvLoader::get('SESSION_SAMESITE', $secure ? 'None' : 'Lax');
        $lifetime = (int) EnvLoader::get('SESSION_LIFETIME', '604800');
        $name = (string) EnvLoader::get('SESSION_NAME', 'car_concept_session');

        session_name($name);
        session_set_cookie_params([
            'lifetime' => $lifetime,
            'path' => '/',
            'domain' => '',
            'secure' => $secure,
            'httponly' => true,
            'samesite' => $sameSite,
        ]);

        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');
        session_start();

        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
    }
}
