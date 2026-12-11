<?php

declare(strict_types=1);

namespace App\Models;

final class Enquiry extends BaseModel
{
    public static function create(array $data): array
    {
        $reference = 'CC-' . strtoupper(bin2hex(random_bytes(4)));
        $stmt = self::db()->prepare('
            INSERT INTO enquiries (reference_code, user_id, type, name, phone, email, car_id, car_slug, message, status)
            VALUES (:reference_code, :user_id, :type, :name, :phone, :email, :car_id, :car_slug, :message, :status)
            RETURNING id, reference_code, type, name, phone, email, car_slug, status, created_at
        ');
        $stmt->execute([
            ':reference_code' => $reference,
            ':user_id' => $data['user_id'] ?? null,
            ':type' => $data['type'],
            ':name' => $data['name'],
            ':phone' => $data['phone'],
            ':email' => strtolower($data['email']),
            ':car_id' => $data['car_id'] ?? null,
            ':car_slug' => $data['car_slug'] ?: null,
            ':message' => $data['message'],
            ':status' => 'new',
        ]);
        return $stmt->fetch();
    }

    public static function listAll(?int $userId = null): array
    {
        if ($userId !== null) {
            $stmt = self::db()->prepare('
                SELECT e.*, b.name AS car_brand, c.model AS car_model
                FROM enquiries e
                LEFT JOIN cars c ON c.id = e.car_id
                LEFT JOIN brands b ON b.id = c.brand_id
                WHERE e.user_id = :user_id
                ORDER BY e.created_at DESC
            ');
            $stmt->execute([':user_id' => $userId]);
            return $stmt->fetchAll();
        }
        $stmt = self::db()->query('
            SELECT e.*, b.name AS car_brand, c.model AS car_model
            FROM enquiries e
            LEFT JOIN cars c ON c.id = e.car_id
            LEFT JOIN brands b ON b.id = c.brand_id
            ORDER BY e.created_at DESC
        ');
        return $stmt->fetchAll();
    }

    public static function updateStatus(int $id, string $status): ?array
    {
        $stmt = self::db()->prepare('
            UPDATE enquiries SET status = :status
            WHERE id = :id
            RETURNING *
        ');
        $stmt->execute([':id' => $id, ':status' => $status]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function countAll(): int
    {
        return (int) self::db()->query('SELECT COUNT(*) FROM enquiries')->fetchColumn();
    }
}
