<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Utils\Response;

final class RateLimitMiddleware
{
    public static function check(string $bucket, int $maxRequests = 30, int $windowSeconds = 60): void
    {
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        $key = sha1($bucket . '|' . $ip);
        $dir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . 'ratelimit';
        if (!is_dir($dir)) {
            @mkdir($dir, 0750, true);
        }
        $file = $dir . DIRECTORY_SEPARATOR . $key . '.json';
        $now = time();
        $cutoff = $now - $windowSeconds;

        $timestamps = [];
        if (is_file($file)) {
            $raw = @file_get_contents($file);
            $decoded = $raw !== false ? json_decode($raw, true) : null;
            if (is_array($decoded)) {
                $timestamps = array_values(array_filter($decoded, static fn($ts) => is_int($ts) && $ts > $cutoff));
            }
        }

        if (count($timestamps) >= $maxRequests) {
            header('Retry-After: ' . $windowSeconds);
            Response::error('Too many requests. Please wait a moment and try again.', 429);
        }

        $timestamps[] = $now;
        @file_put_contents($file, json_encode($timestamps), LOCK_EX);
    }
}
