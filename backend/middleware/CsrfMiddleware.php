<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Utils\Response;

final class CsrfMiddleware
{
    public static function verifyIfSessionAuthenticated(): void
    {
        $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
        if (in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
            return;
        }

        // Only enforce CSRF token on cookie-session authenticated mutations (Bearer JWT is immune to CSRF).
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
        if (stripos($authHeader, 'Bearer ') === 0) {
            return;
        }

        if (empty($_SESSION['user_id'])) {
            return;
        }

        $sessionToken = $_SESSION['csrf_token'] ?? '';
        $headerToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';

        if ($sessionToken === '' || $headerToken === '' || !hash_equals($sessionToken, $headerToken)) {
            Response::error('Invalid or missing CSRF token.', 403);
        }
    }
}
