<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Config\AppConfig;
use App\Utils\Response;

final class CorsMiddleware
{
    public static function handle(): void
    {
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        $allowed = AppConfig::allowedOrigins();

        if ($origin !== '') {
            if (in_array($origin, $allowed, true)) {
                header("Access-Control-Allow-Origin: {$origin}");
                header('Vary: Origin');
                header('Access-Control-Allow-Credentials: true');
            } elseif (!AppConfig::isProduction() && preg_match('/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/', $origin) === 1) {
                header("Access-Control-Allow-Origin: {$origin}");
                header('Vary: Origin');
                header('Access-Control-Allow-Credentials: true');
            } else {
                Response::error('Origin not allowed by CORS policy.', 403);
            }
        }

        header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-CSRF-Token, X-Requested-With');
        header('Access-Control-Max-Age: 86400');

        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
            http_response_code(204);
            exit;
        }
    }
}
