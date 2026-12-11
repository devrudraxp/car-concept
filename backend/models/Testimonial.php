<?php

declare(strict_types=1);

namespace App\Models;

final class Testimonial extends BaseModel
{
    public static function listPublic(): array
    {
        $stmt = self::db()->query('
            SELECT id, name, city, car_name AS car, rating, quote, initials, is_approved, created_at
            FROM testimonials
            WHERE is_approved = TRUE
            ORDER BY id ASC
        ');
        return $stmt->fetchAll();
    }

    public static function listAll(): array
    {
        $stmt = self::db()->query('
            SELECT id, user_id, name, city, car_name AS car, rating, quote, initials, is_approved, created_at
            FROM testimonials
            ORDER BY created_at DESC, id DESC
        ');
        return $stmt->fetchAll();
    }

    public static function create(array $data): array
    {
        $stmt = self::db()->prepare('
            INSERT INTO testimonials (user_id, name, city, car_name, rating, quote, initials, is_approved)
            VALUES (:user_id, :name, :city, :car_name, :rating, :quote, :initials, :is_approved)
            RETURNING id, name, city, car_name AS car, rating, quote, initials, is_approved, created_at
        ');
        $stmt->execute([
            ':user_id' => $data['user_id'] ?? null,
            ':name' => $data['name'],
            ':city' => $data['city'],
            ':car_name' => $data['car'],
            ':rating' => (int) $data['rating'],
            ':quote' => $data['quote'],
            ':initials' => $data['initials'],
            ':is_approved' => !empty($data['is_approved']) ? 'true' : 'false',
        ]);
        return $stmt->fetch();
    }

    public static function updateApproval(int $id, bool $approved): ?array
    {
        $stmt = self::db()->prepare('
            UPDATE testimonials SET is_approved = :approved
            WHERE id = :id
            RETURNING id, name, city, car_name AS car, rating, quote, initials, is_approved, created_at
        ');
        $stmt->execute([':id' => $id, ':approved' => $approved ? 'true' : 'false']);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function delete(int $id): bool
    {
        $stmt = self::db()->prepare('DELETE FROM testimonials WHERE id = :id');
        $stmt->execute([':id' => $id]);
        return $stmt->rowCount() > 0;
    }

    public static function countAll(): int
    {
        return (int) self::db()->query('SELECT COUNT(*) FROM testimonials')->fetchColumn();
    }
}
