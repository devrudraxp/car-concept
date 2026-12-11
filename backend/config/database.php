<?php

declare(strict_types=1);

namespace App\Config;

use App\Services\EnvLoader;
use App\Utils\Logger;
use PDO;
use PDOException;
use RuntimeException;

final class Database
{
    private static ?PDO $instance = null;

    public static function connection(): PDO
    {
        if (self::$instance instanceof PDO) {
            return self::$instance;
        }

        $databaseUrl = EnvLoader::get('DATABASE_URL');
        if ($databaseUrl === null) {
            throw new RuntimeException('Database configuration is missing.');
        }

        $config = self::parseDatabaseUrl($databaseUrl);

        $dsn = sprintf(
            'pgsql:host=%s;port=%d;dbname=%s;sslmode=%s',
            $config['host'],
            $config['port'],
            $config['dbname'],
            $config['sslmode']
        );

        try {
            $pdo = new PDO($dsn, $config['user'], $config['password'], [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::ATTR_TIMEOUT => 10,
            ]);
            $pdo->exec("SET TIME ZONE 'Asia/Kolkata'");
            self::$instance = $pdo;
            return $pdo;
        } catch (PDOException $e) {
            Logger::error('PostgreSQL PDO connection failed', [
                'host' => $config['host'],
                'port' => $config['port'],
                'dbname' => $config['dbname'],
                'code' => (string) $e->getCode(),
            ]);
            throw new RuntimeException('Unable to connect to the database service.');
        }
    }

    /**
     * Securely parse DATABASE_URL into PDO PostgreSQL parameters.
     *
     * @return array{host:string, port:int, dbname:string, user:string, password:string, sslmode:string}
     */
    public static function parseDatabaseUrl(string $url): array
    {
        $parts = parse_url($url);
        if ($parts === false || empty($parts['host']) || empty($parts['path'])) {
            throw new RuntimeException('Invalid DATABASE_URL format.');
        }

        $scheme = strtolower($parts['scheme'] ?? '');
        if (!in_array($scheme, ['postgres', 'postgresql'], true)) {
            throw new RuntimeException('Unsupported database scheme; PostgreSQL is required.');
        }

        $host = $parts['host'];
        $port = isset($parts['port']) ? (int) $parts['port'] : 5432;
        $dbname = ltrim($parts['path'], '/');
        $user = isset($parts['user']) ? rawurldecode($parts['user']) : '';
        $password = isset($parts['pass']) ? rawurldecode($parts['pass']) : '';

        if ($dbname === '' || $user === '') {
            throw new RuntimeException('DATABASE_URL must include database name and username.');
        }

        $query = [];
        if (!empty($parts['query'])) {
            parse_str($parts['query'], $query);
        }

        $defaultSsl = in_array($host, ['localhost', '127.0.0.1', '::1'], true) ? 'prefer' : 'require';
        $sslmode = (string) ($query['sslmode'] ?? EnvLoader::get('DB_SSLMODE', $defaultSsl));
        $allowedSsl = ['disable', 'allow', 'prefer', 'require', 'verify-ca', 'verify-full'];
        if (!in_array($sslmode, $allowedSsl, true)) {
            $sslmode = $defaultSsl;
        }

        return [
            'host' => $host,
            'port' => $port,
            'dbname' => $dbname,
            'user' => $user,
            'password' => $password,
            'sslmode' => $sslmode,
        ];
    }
}
