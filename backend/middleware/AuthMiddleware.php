<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Models\User;
use App\Services\JwtService;
use App\Utils\Response;

final class AuthMiddleware
{
    private static ?array $cachedUser = null;
    private static bool $resolved = false;

    public static function currentUser(): ?array
    {
        if (self::$resolved) {
            return self::$cachedUser;
        }
        self::$resolved = true;

        $userId = null;

        if (!empty($_SESSION['user_id'])) {
            $userId = (int) $_SESSION['user_id'];
        } else {
            $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
            if (preg_match('/^Bearer\s+(\S+)$/i', $authHeader, $matches) === 1) {
                $payload = JwtService::decode($matches[1]);
                if ($payload !== null && isset($payload['sub'])) {
                    $userId = (int) $payload['sub'];
                }
            }
        }

        if ($userId !== null && $userId > 0) {
            $user = User::findPublicById($userId);
            if ($user !== null && ($user['is_active'] ?? true)) {
                self::$cachedUser = $user;
                return $user;
            }
        }

        self::$cachedUser = null;
        return null;
    }

    public static function requireAuth(): array
    {
        $user = self::currentUser();
        if ($user === null) {
            Response::error('Authentication required.', 401);
        }
        return $user;
    }

    public static function resetCache(): void
    {
        self::$resolved = false;
        self::$cachedUser = null;
    }
}
