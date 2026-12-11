<?php

declare(strict_types=1);

namespace App\Utils;

final class Logger
{
    private static function logPath(): string
    {
        $dir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . 'logs';
        if (!is_dir($dir)) {
            @mkdir($dir, 0750, true);
        }
        return $dir . DIRECTORY_SEPARATOR . 'app.log';
    }

    public static function error(string $message, array $context = []): void
    {
        self::write('ERROR', $message, $context);
    }

    public static function info(string $message, array $context = []): void
    {
        self::write('INFO', $message, $context);
    }

    private static function write(string $level, string $message, array $context): void
    {
        $sanitized = self::redact($context);
        $line = sprintf(
            "[%s] %s: %s %s\n",
            date('Y-m-d H:i:s'),
            $level,
            $message,
            $sanitized ? json_encode($sanitized, JSON_UNESCAPED_SLASHES) : ''
        );
        @file_put_contents(self::logPath(), $line, FILE_APPEND | LOCK_EX);
    }

    private static function redact(array $context): array
    {
        $sensitive = ['password', 'password_hash', 'database_url', 'secret', 'token', 'authorization'];
        $out = [];
        foreach ($context as $k => $v) {
            if (in_array(strtolower((string) $k), $sensitive, true)) {
                $out[$k] = '[REDACTED]';
            } elseif (is_array($v)) {
                $out[$k] = self::redact($v);
            } else {
                $out[$k] = $v;
            }
        }
        return $out;
    }
}
