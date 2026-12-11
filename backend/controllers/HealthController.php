<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;
use App\Utils\Response;
use Throwable;

final class HealthController
{
    public static function check(): void
    {
        try {
            $pdo = Database::connection();
            $pdo->query('SELECT 1');
            Response::ok([
                'status' => 'healthy',
                'database' => 'connected',
                'php' => PHP_VERSION,
                'timestamp' => date('c'),
            ]);
        } catch (Throwable) {
            Response::error('Database health check failed.', 500, [
                'status' => 'unhealthy',
                'database' => 'disconnected',
            ]);
        }
    }
}
