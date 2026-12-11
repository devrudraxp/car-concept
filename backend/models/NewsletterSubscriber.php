<?php

declare(strict_types=1);

namespace App\Models;

final class NewsletterSubscriber extends BaseModel
{
    public static function subscribe(string $email): array
    {
        $stmt = self::db()->prepare('
            INSERT INTO newsletter_subscribers (email, status)
            VALUES (:email, \'active\')
            ON CONFLICT (email) DO NOTHING
            RETURNING id, email, status, created_at
        ');
        $stmt->execute([':email' => strtolower($email)]);
        $row = $stmt->fetch();
        return [
            'inserted' => $row !== false,
            'subscriber' => $row ?: null,
        ];
    }

    public static function listAll(): array
    {
        $stmt = self::db()->query('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC');
        return $stmt->fetchAll();
    }

    public static function delete(int $id): bool
    {
        $stmt = self::db()->prepare('DELETE FROM newsletter_subscribers WHERE id = :id');
        $stmt->execute([':id' => $id]);
        return $stmt->rowCount() > 0;
    }

    public static function countAll(): int
    {
        return (int) self::db()->query('SELECT COUNT(*) FROM newsletter_subscribers')->fetchColumn();
    }
}
