<?php

declare(strict_types=1);

namespace App\Models;

final class Wishlist extends BaseModel
{
    public static function listForOwner(?int $userId, string $sessionId): array
    {
        if ($userId !== null) {
            $stmt = self::db()->prepare('
                SELECT c.*, b.name AS brand_name, cat.name AS category_name
                FROM wishlists w
                INNER JOIN cars c ON c.id = w.car_id
                INNER JOIN brands b ON b.id = c.brand_id
                INNER JOIN categories cat ON cat.id = c.category_id
                WHERE w.user_id = :user_id
                ORDER BY w.created_at DESC
            ');
            $stmt->execute([':user_id' => $userId]);
        } else {
            $stmt = self::db()->prepare('
                SELECT c.*, b.name AS brand_name, cat.name AS category_name
                FROM wishlists w
                INNER JOIN cars c ON c.id = w.car_id
                INNER JOIN brands b ON b.id = c.brand_id
                INNER JOIN categories cat ON cat.id = c.category_id
                WHERE w.session_id = :session_id AND w.user_id IS NULL
                ORDER BY w.created_at DESC
            ');
            $stmt->execute([':session_id' => $sessionId]);
        }

        return array_map([Car::class, 'formatRow'], $stmt->fetchAll());
    }

    public static function add(?int $userId, string $sessionId, int $carId): void
    {
        if ($userId !== null) {
            $stmt = self::db()->prepare('
                INSERT INTO wishlists (user_id, session_id, car_id)
                VALUES (:user_id, NULL, :car_id)
                ON CONFLICT (user_id, car_id) WHERE user_id IS NOT NULL DO NOTHING
            ');
            $stmt->execute([':user_id' => $userId, ':car_id' => $carId]);
        } else {
            $stmt = self::db()->prepare('
                INSERT INTO wishlists (user_id, session_id, car_id)
                VALUES (NULL, :session_id, :car_id)
                ON CONFLICT (session_id, car_id) WHERE session_id IS NOT NULL AND user_id IS NULL DO NOTHING
            ');
            $stmt->execute([':session_id' => $sessionId, ':car_id' => $carId]);
        }
    }

    public static function remove(?int $userId, string $sessionId, int $carId): bool
    {
        if ($userId !== null) {
            $stmt = self::db()->prepare('DELETE FROM wishlists WHERE user_id = :user_id AND car_id = :car_id');
            $stmt->execute([':user_id' => $userId, ':car_id' => $carId]);
        } else {
            $stmt = self::db()->prepare('DELETE FROM wishlists WHERE session_id = :session_id AND user_id IS NULL AND car_id = :car_id');
            $stmt->execute([':session_id' => $sessionId, ':car_id' => $carId]);
        }
        return $stmt->rowCount() > 0;
    }

    public static function mergeSessionToUser(string $sessionId, int $userId): void
    {
        $stmt = self::db()->prepare('
            INSERT INTO wishlists (user_id, session_id, car_id)
            SELECT :user_id, NULL, car_id FROM wishlists WHERE session_id = :session_id AND user_id IS NULL
            ON CONFLICT (user_id, car_id) WHERE user_id IS NOT NULL DO NOTHING
        ');
        $stmt->execute([':user_id' => $userId, ':session_id' => $sessionId]);
        $del = self::db()->prepare('DELETE FROM wishlists WHERE session_id = :session_id AND user_id IS NULL');
        $del->execute([':session_id' => $sessionId]);
    }
}
