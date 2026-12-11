<?php

declare(strict_types=1);

namespace App\Models;

final class Brand extends BaseModel
{
    public static function all(): array
    {
        $stmt = self::db()->query('
            SELECT b.*, COUNT(c.id)::int AS car_count
            FROM brands b
            LEFT JOIN cars c ON c.brand_id = b.id
            GROUP BY b.id
            ORDER BY b.name ASC
        ');
        return $stmt->fetchAll();
    }

    public static function find(int|string $idOrSlug): ?array
    {
        $sql = is_numeric($idOrSlug)
            ? 'SELECT b.*, COUNT(c.id)::int AS car_count FROM brands b LEFT JOIN cars c ON c.brand_id = b.id WHERE b.id = :key GROUP BY b.id LIMIT 1'
            : 'SELECT b.*, COUNT(c.id)::int AS car_count FROM brands b LEFT JOIN cars c ON c.brand_id = b.id WHERE b.slug = :key GROUP BY b.id LIMIT 1';
        $stmt = self::db()->prepare($sql);
        $stmt->execute([':key' => is_numeric($idOrSlug) ? (int) $idOrSlug : $idOrSlug]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function create(array $data): array
    {
        $stmt = self::db()->prepare('
            INSERT INTO brands (name, slug, country, logo_initials, description)
            VALUES (:name, :slug, :country, :logo_initials, :description)
            RETURNING *
        ');
        $stmt->execute([
            ':name' => $data['name'],
            ':slug' => $data['slug'],
            ':country' => $data['country'] ?: 'India',
            ':logo_initials' => $data['logo_initials'] ?: 'CC',
            ':description' => $data['description'] ?: null,
        ]);
        return $stmt->fetch();
    }

    public static function update(int $id, array $data): ?array
    {
        $stmt = self::db()->prepare('
            UPDATE brands
            SET name = :name, slug = :slug, country = :country, logo_initials = :logo_initials, description = :description
            WHERE id = :id
            RETURNING *
        ');
        $stmt->execute([
            ':id' => $id,
            ':name' => $data['name'],
            ':slug' => $data['slug'],
            ':country' => $data['country'] ?: 'India',
            ':logo_initials' => $data['logo_initials'] ?: 'CC',
            ':description' => $data['description'] ?: null,
        ]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function delete(int $id): bool
    {
        $stmt = self::db()->prepare('DELETE FROM brands WHERE id = :id');
        $stmt->execute([':id' => $id]);
        return $stmt->rowCount() > 0;
    }
}
