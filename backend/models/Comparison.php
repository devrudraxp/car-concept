<?php

declare(strict_types=1);

namespace App\Models;

final class Comparison extends BaseModel
{
    public const MAX_ITEMS = 3;

    public static function listForOwner(?int $userId, string $sessionId): array
    {
        if ($userId !== null) {
            $stmt = self::db()->prepare('
                SELECT c.*, b.name AS brand_name, cat.name AS category_name
                FROM comparisons cmp
                INNER JOIN cars c ON c.id = cmp.car_id
                INNER JOIN brands b ON b.id = c.brand_id
                INNER JOIN categories cat ON cat.id = c.category_id
                WHERE cmp.user_id = :user_id
                ORDER BY cmp.position ASC, cmp.created_at ASC
            ');
            $stmt->execute([':user_id' => $userId]);
        } else {
            $stmt = self::db()->prepare('
                SELECT c.*, b.name AS brand_name, cat.name AS category_name
                FROM comparisons cmp
                INNER JOIN cars c ON c.id = cmp.car_id
                INNER JOIN brands b ON b.id = c.brand_id
                INNER JOIN categories cat ON cat.id = c.category_id
                WHERE cmp.session_id = :session_id AND cmp.user_id IS NULL
                ORDER BY cmp.position ASC, cmp.created_at ASC
            ');
            $stmt->execute([':session_id' => $sessionId]);
        }

        return array_map([Car::class, 'formatRow'], $stmt->fetchAll());
    }

    public static function add(?int $userId, string $sessionId, int $carId): bool
    {
        $existing = self::listForOwner($userId, $sessionId);
        foreach ($existing as $car) {
            if ((int) $car['id'] === $carId) {
                return true;
            }
        }
        if (count($existing) >= self::MAX_ITEMS) {
            return false;
        }

        $pos = count($existing);
        if ($userId !== null) {
            $stmt = self::db()->prepare('
                INSERT INTO comparisons (user_id, session_id, car_id, position)
                VALUES (:user_id, NULL, :car_id, :position)
                ON CONFLICT (user_id, car_id) WHERE user_id IS NOT NULL DO NOTHING
            ');
            $stmt->execute([':user_id' => $userId, ':car_id' => $carId, ':position' => $pos]);
        } else {
            $stmt = self::db()->prepare('
                INSERT INTO comparisons (user_id, session_id, car_id, position)
                VALUES (NULL, :session_id, :car_id, :position)
                ON CONFLICT (session_id, car_id) WHERE session_id IS NOT NULL AND user_id IS NULL DO NOTHING
            ');
            $stmt->execute([':session_id' => $sessionId, ':car_id' => $carId, ':position' => $pos]);
        }
        return true;
    }

    public static function remove(?int $userId, string $sessionId, int $carId): bool
    {
        if ($userId !== null) {
            $stmt = self::db()->prepare('DELETE FROM comparisons WHERE user_id = :user_id AND car_id = :car_id');
            $stmt->execute([':user_id' => $userId, ':car_id' => $carId]);
        } else {
            $stmt = self::db()->prepare('DELETE FROM comparisons WHERE session_id = :session_id AND user_id IS NULL AND car_id = :car_id');
            $stmt->execute([':session_id' => $sessionId, ':car_id' => $carId]);
        }
        return $stmt->rowCount() > 0;
    }

    public static function clear(?int $userId, string $sessionId): void
    {
        if ($userId !== null) {
            $stmt = self::db()->prepare('DELETE FROM comparisons WHERE user_id = :user_id');
            $stmt->execute([':user_id' => $userId]);
        } else {
            $stmt = self::db()->prepare('DELETE FROM comparisons WHERE session_id = :session_id AND user_id IS NULL');
            $stmt->execute([':session_id' => $sessionId]);
        }
    }

    public static function mergeSessionToUser(string $sessionId, int $userId): void
    {
        $guestItems = self::listForOwner(null, $sessionId);
        foreach ($guestItems as $item) {
            self::add($userId, $sessionId, (int) $item['id']);
        }
        $del = self::db()->prepare('DELETE FROM comparisons WHERE session_id = :session_id AND user_id IS NULL');
        $del->execute([':session_id' => $sessionId]);
    }
}
