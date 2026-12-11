<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Utils\Response;

final class AdminMiddleware
{
    public static function requireAdmin(): array
    {
        $user = AuthMiddleware::requireAuth();
        if (($user['role'] ?? 'customer') !== 'admin') {
            Response::error('Administrator access required.', 403);
        }
        return $user;
    }
}
