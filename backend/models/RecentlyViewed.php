<?php

declare(strict_types=1);

namespace App\Models;

final class RecentlyViewed extends BaseModel
{
    public const MAX_ITEMS = 6;

    public static function listForOwner(?int $userId, string $sessionId): array
    {
        if ($userId !== null) {
            $stmt = self::db()->prepare('
                SELECT c.*, b.name AS brand_name, cat.name AS category_name
                FROM recently_viewed rv
                INNER JOIN cars c ON c.id = rv.car_id
                INNER JOIN brands b ON b.id = c.brand_id
                INNER JOIN categories cat ON cat.id = c.category_id
                WHERE rv.user_id = :user_id
                ORDER BY rv.viewed_at DESC
                LIMIT :limit
            ');
            $stmt->bindValue(':user_id', $userId, \PDO::PARAM_INT);
        } else {
            $stmt = self::db()->prepare('
                SELECT c.*, b.name AS brand_name, cat.name AS category_name
                FROM recently_viewed rv
                INNER JOIN cars c ON c.id = rv.car_id
                INNER JOIN brands b ON b.id = c.brand_id
                INNER JOIN categories cat ON cat.id = c.category_id
                WHERE rv.session_id = :session_id AND rv.user_id IS NULL
                ORDER BY rv.viewed_at DESC
                LIMIT :limit
            ');
            $stmt->bindValue(':session_id', $sessionId);
        }
        $stmt->bindValue(':limit', self::MAX_ITEMS, \PDO::PARAM_INT);
        $stmt->execute();

        return array_map([Car::class, 'formatRow'], $stmt->fetchAll());
    }

    public static function record(?int $userId, string $sessionId, int $carId): void
    {
        if ($userId !== null) {
            $stmt = self::db()->prepare('
                INSERT INTO recently_viewed (user_id, session_id, car_id, viewed_at)
                VALUES (:user_id, NULL, :car_id, NOW())
                ON CONFLICT (user_id, car_id) WHERE user_id IS NOT NULL
                DO UPDATE SET viewed_at = NOW()
            ');
            $stmt->execute([':user_id' => $userId, ':car_id' => $carId]);
        } else {
            $stmt = self::db()->prepare('
                INSERT INTO recently_viewed (user_id, session_id, car_id, viewed_at)
                VALUES (NULL, :session_id, :car_id, NOW())
                ON CONFLICT (session_id, car_id) WHERE session_id IS NOT NULL AND user_id IS NULL
                DO UPDATE SET viewed_at = NOW()
            ');
            $stmt->execute([':session_id' => $sessionId, ':car_id' => $carId]);
        }
    }

    public static function clear(?int $userId, string $sessionId): void
    {
        if ($userId !== null) {
            $stmt = self::db()->prepare('DELETE FROM recently_viewed WHERE user_id = :user_id');
            $stmt->execute([':user_id' => $userId]);
        } else {
            $stmt = self::db()->prepare('DELETE FROM recently_viewed WHERE session_id = :session_id AND user_id IS NULL');
            $stmt->execute([':session_id' => $sessionId]);
        }
    }

    public static function mergeSessionToUser(string $sessionId, int $userId): void
    {
        $stmt = self::db()->prepare('
            INSERT INTO recently_viewed (user_id, session_id, car_id, viewed_at)
            SELECT :user_id, NULL, car_id, viewed_at FROM recently_viewed WHERE session_id = :session_id AND user_id IS NULL
            ON CONFLICT (user_id, car_id) WHERE user_id IS NOT NULL
            DO UPDATE SET viewed_at = GREATEST(recently_viewed.viewed_at, EXCLUDED.viewed_at)
        ');
        $stmt->execute([':user_id' => $userId, ':session_id' => $sessionId]);
        $del = self::db()->prepare('DELETE FROM recently_viewed WHERE session_id = :session_id AND user_id IS NULL');
        $del->execute([':session_id' => $sessionId]);
    }
}
