<?php

declare(strict_types=1);

namespace App\Models;

final class Category extends BaseModel
{
    public static function all(): array
    {
        $stmt = self::db()->query('
            SELECT cat.*, COUNT(c.id)::int AS car_count
            FROM categories cat
            LEFT JOIN cars c ON c.category_id = cat.id
            GROUP BY cat.id
            ORDER BY cat.name ASC
        ');
        return $stmt->fetchAll();
    }

    public static function find(int|string $idOrSlug): ?array
    {
        $sql = is_numeric($idOrSlug)
            ? 'SELECT * FROM categories WHERE id = :key LIMIT 1'
            : 'SELECT * FROM categories WHERE slug = :key LIMIT 1';
        $stmt = self::db()->prepare($sql);
        $stmt->execute([':key' => is_numeric($idOrSlug) ? (int) $idOrSlug : $idOrSlug]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function create(array $data): array
    {
        $stmt = self::db()->prepare('
            INSERT INTO categories (name, slug, description)
            VALUES (:name, :slug, :description)
            RETURNING *
        ');
        $stmt->execute([
            ':name' => $data['name'],
            ':slug' => $data['slug'],
            ':description' => $data['description'] ?: null,
        ]);
        return $stmt->fetch();
    }

    public static function update(int $id, array $data): ?array
    {
        $stmt = self::db()->prepare('
            UPDATE categories
            SET name = :name, slug = :slug, description = :description
            WHERE id = :id
            RETURNING *
        ');
        $stmt->execute([
            ':id' => $id,
            ':name' => $data['name'],
            ':slug' => $data['slug'],
            ':description' => $data['description'] ?: null,
        ]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function delete(int $id): bool
    {
        $stmt = self::db()->prepare('DELETE FROM categories WHERE id = :id');
        $stmt->execute([':id' => $id]);
        return $stmt->rowCount() > 0;
    }
}
