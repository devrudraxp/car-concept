<?php

declare(strict_types=1);

namespace App\Models;

final class ContactMessage extends BaseModel
{
    public static function create(array $data): array
    {
        $reference = 'CM-' . strtoupper(bin2hex(random_bytes(4)));
        $stmt = self::db()->prepare('
            INSERT INTO contact_messages (reference_code, user_id, name, phone, email, subject, intent, car_slug, message, status)
            VALUES (:reference_code, :user_id, :name, :phone, :email, :subject, :intent, :car_slug, :message, :status)
            RETURNING id, reference_code, name, phone, email, subject, intent, car_slug, status, created_at
        ');
        $stmt->execute([
            ':reference_code' => $reference,
            ':user_id' => $data['user_id'] ?? null,
            ':name' => $data['name'],
            ':phone' => $data['phone'],
            ':email' => strtolower($data['email']),
            ':subject' => $data['subject'] ?: 'General Enquiry',
            ':intent' => $data['intent'] ?: 'contact',
            ':car_slug' => $data['car_slug'] ?: null,
            ':message' => $data['message'],
            ':status' => 'new',
        ]);
        return $stmt->fetch();
    }

    public static function listAll(): array
    {
        $stmt = self::db()->query('SELECT * FROM contact_messages ORDER BY created_at DESC');
        return $stmt->fetchAll();
    }

    public static function updateStatus(int $id, string $status): ?array
    {
        $stmt = self::db()->prepare('UPDATE contact_messages SET status = :status WHERE id = :id RETURNING *');
        $stmt->execute([':id' => $id, ':status' => $status]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function countAll(): int
    {
        return (int) self::db()->query('SELECT COUNT(*) FROM contact_messages')->fetchColumn();
    }
}
