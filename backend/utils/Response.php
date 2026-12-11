<?php

declare(strict_types=1);

namespace App\Utils;

final class Response
{
    public static function json(array $payload, int $status = 200): never
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('X-Content-Type-Options: nosniff');
        header('X-Frame-Options: DENY');
        header('Referrer-Policy: strict-origin-when-cross-origin');
        echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    public static function error(string $message, int $status = 400, array $extra = []): never
    {
        self::json(array_merge([
            'ok' => false,
            'error' => $message,
        ], $extra), $status);
    }

    public static function ok(array $data = [], int $status = 200): never
    {
        self::json(array_merge(['ok' => true], $data), $status);
    }
}
