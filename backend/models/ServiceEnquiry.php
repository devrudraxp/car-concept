<?php

declare(strict_types=1);

namespace App\Models;

final class ServiceEnquiry extends BaseModel
{
    public static function create(array $data): array
    {
        $reference = 'SE-' . strtoupper(bin2hex(random_bytes(4)));
        $stmt = self::db()->prepare('
            INSERT INTO service_enquiries (
                reference_code, user_id, service_type, name, phone, email, car_id, car_slug, city, budget_inr, message, status
            ) VALUES (
                :reference_code, :user_id, :service_type, :name, :phone, :email, :car_id, :car_slug, :city, :budget_inr, :message, :status
            )
            RETURNING id, reference_code, service_type, name, phone, email, car_slug, status, created_at
        ');
        $stmt->execute([
            ':reference_code' => $reference,
            ':user_id' => $data['user_id'] ?? null,
            ':service_type' => $data['service_type'],
            ':name' => $data['name'],
            ':phone' => $data['phone'],
            ':email' => strtolower($data['email']),
            ':car_id' => $data['car_id'] ?? null,
            ':car_slug' => $data['car_slug'] ?: null,
            ':city' => $data['city'] ?: null,
            ':budget_inr' => $data['budget_inr'] ?? null,
            ':message' => $data['message'],
            ':status' => 'new',
        ]);
        return $stmt->fetch();
    }

    public static function listAll(): array
    {
        $stmt = self::db()->query('SELECT * FROM service_enquiries ORDER BY created_at DESC');
        return $stmt->fetchAll();
    }

    public static function updateStatus(int $id, string $status): ?array
    {
        $stmt = self::db()->prepare('UPDATE service_enquiries SET status = :status WHERE id = :id RETURNING *');
        $stmt->execute([':id' => $id, ':status' => $status]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function countAll(): int
    {
        return (int) self::db()->query('SELECT COUNT(*) FROM service_enquiries')->fetchColumn();
    }
}
