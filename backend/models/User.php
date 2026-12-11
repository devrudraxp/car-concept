<?php

declare(strict_types=1);

namespace App\Models;

final class User extends BaseModel
{
    public static function findByEmail(string $email): ?array
    {
        $stmt = self::db()->prepare('
            SELECT id, name, email, phone, password_hash, role, is_active, created_at, updated_at
            FROM users
            WHERE LOWER(email) = LOWER(:email)
            LIMIT 1
        ');
        $stmt->execute([':email' => $email]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function findPublicById(int $id): ?array
    {
        $stmt = self::db()->prepare('
            SELECT id, name, email, phone, role, is_active, created_at, updated_at
            FROM users
            WHERE id = :id
            LIMIT 1
        ');
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function create(array $data): array
    {
        $stmt = self::db()->prepare('
            INSERT INTO users (name, email, phone, password_hash, role, is_active)
            VALUES (:name, :email, :phone, :password_hash, :role, TRUE)
            RETURNING id, name, email, phone, role, is_active, created_at, updated_at
        ');
        $stmt->execute([
            ':name' => $data['name'],
            ':email' => strtolower($data['email']),
            ':phone' => $data['phone'] ?: null,
            ':password_hash' => password_hash($data['password'], PASSWORD_DEFAULT),
            ':role' => $data['role'] ?? 'customer',
        ]);
        return $stmt->fetch();
    }

    public static function allPublic(): array
    {
        $stmt = self::db()->query('
            SELECT id, name, email, phone, role, is_active, created_at, updated_at
            FROM users
            ORDER BY created_at DESC
        ');
        return $stmt->fetchAll();
    }

    public static function updateRole(int $id, string $role): ?array
    {
        $stmt = self::db()->prepare('
            UPDATE users SET role = :role
            WHERE id = :id
            RETURNING id, name, email, phone, role, is_active, created_at, updated_at
        ');
        $stmt->execute([':id' => $id, ':role' => $role]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function countAll(): int
    {
        return (int) self::db()->query('SELECT COUNT(*) FROM users')->fetchColumn();
    }
}
