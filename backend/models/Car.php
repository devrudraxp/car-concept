<?php

declare(strict_types=1);

namespace App\Models;

final class Car extends BaseModel
{
    public static function formatRow(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'slug' => $row['slug'],
            'brandId' => (int) $row['brand_id'],
            'brand' => $row['brand_name'],
            'categoryId' => (int) $row['category_id'],
            'bodyType' => $row['category_name'],
            'model' => $row['model'],
            'fuel' => $row['fuel'],
            'transmission' => $row['transmission'],
            'seats' => (int) $row['seats'],
            'price' => (float) $row['price'],
            'year' => (int) $row['year'],
            'status' => $row['status'],
            'popularity' => (int) $row['popularity'],
            'image' => $row['image'],
            'gallery' => self::decodeJsonArray($row['gallery']),
            'engine' => $row['engine'],
            'power' => $row['power'],
            'torque' => $row['torque'],
            'mileage' => $row['mileage'],
            'efficiencyValue' => (float) $row['efficiency_value'],
            'dimensions' => $row['dimensions'],
            'bootSpace' => $row['boot_space'],
            'safety' => self::decodeJsonArray($row['safety']),
            'highlights' => self::decodeJsonArray($row['highlights']),
            'description' => $row['description'],
            'tags' => self::decodeJsonArray($row['tags']),
            'featured' => (bool) $row['featured'],
            'offerCheck' => (bool) $row['offer_check'],
            'createdAt' => $row['created_at'],
            'updatedAt' => $row['updated_at'],
        ];
    }

    public static function query(array $params): array
    {
        $where = ['1=1'];
        $bindings = [];

        if (!empty($params['q'])) {
            $where[] = "(LOWER(b.name || ' ' || c.model || ' ' || cat.name || ' ' || c.fuel || ' ' || c.transmission || ' ' || c.description) LIKE :q)";
            $bindings[':q'] = '%' . strtolower(trim((string) $params['q'])) . '%';
        }

        if (!empty($params['brands']) && is_array($params['brands'])) {
            $placeholders = [];
            foreach (array_values($params['brands']) as $idx => $brand) {
                $ph = ":brand_{$idx}";
                $placeholders[] = $ph;
                $bindings[$ph] = $brand;
            }
            if ($placeholders) {
                $where[] = 'b.name IN (' . implode(', ', $placeholders) . ')';
            }
        } elseif (!empty($params['brand'])) {
            $where[] = 'LOWER(b.name) = LOWER(:brand)';
            $bindings[':brand'] = trim((string) $params['brand']);
        }

        if (!empty($params['bodyTypes']) && is_array($params['bodyTypes'])) {
            $placeholders = [];
            foreach (array_values($params['bodyTypes']) as $idx => $cat) {
                $ph = ":cat_{$idx}";
                $placeholders[] = $ph;
                $bindings[$ph] = $cat;
            }
            if ($placeholders) {
                $where[] = 'cat.name IN (' . implode(', ', $placeholders) . ')';
            }
        } elseif (!empty($params['category'])) {
            $where[] = 'LOWER(cat.name) = LOWER(:category)';
            $bindings[':category'] = trim((string) $params['category']);
        }

        if (!empty($params['fuels']) && is_array($params['fuels'])) {
            $placeholders = [];
            foreach (array_values($params['fuels']) as $idx => $fuel) {
                $ph = ":fuel_{$idx}";
                $placeholders[] = $ph;
                $bindings[$ph] = $fuel;
            }
            if ($placeholders) {
                $where[] = 'c.fuel IN (' . implode(', ', $placeholders) . ')';
            }
        } elseif (!empty($params['fuel'])) {
            $where[] = 'LOWER(c.fuel) = LOWER(:fuel)';
            $bindings[':fuel'] = trim((string) $params['fuel']);
        }

        if (!empty($params['transmission'])) {
            $tr = (string) $params['transmission'];
            if ($tr === 'Manual') {
                $where[] = "(c.transmission ~* '(MT|Manual)')";
            } elseif ($tr === 'Automatic') {
                $where[] = "(c.transmission ~* '(AT|Automatic|CVT|IVT|DCT|DSG|DCA|AMT)')";
            } elseif ($tr === 'AMT') {
                $where[] = "(c.transmission ~* 'AMT')";
            } elseif ($tr === 'CVT / IVT') {
                $where[] = "(c.transmission ~* '(CVT|IVT)')";
            } else {
                $where[] = "(c.transmission ~* '(DCT|DSG|DCA)')";
            }
        }

        if (!empty($params['seats'])) {
            $where[] = 'c.seats = :seats';
            $bindings[':seats'] = (int) $params['seats'];
        }

        if (isset($params['minPrice']) && $params['minPrice'] !== '') {
            $where[] = 'c.price >= :min_price';
            $bindings[':min_price'] = (float) $params['minPrice'];
        }

        if (isset($params['maxPrice']) && $params['maxPrice'] !== '') {
            $where[] = 'c.price <= :max_price';
            $bindings[':max_price'] = (float) $params['maxPrice'];
        }

        if (isset($params['minEfficiency']) && (float) $params['minEfficiency'] > 0) {
            $where[] = 'c.efficiency_value >= :min_eff';
            $bindings[':min_eff'] = (float) $params['minEfficiency'];
        }

        if (!empty($params['collection'])) {
            $col = (string) $params['collection'];
            if ($col === 'offers') {
                $where[] = 'c.offer_check = TRUE';
            } else {
                $where[] = 'c.tags @> :col_tag::jsonb';
                $bindings[':col_tag'] = json_encode([$col]);
            }
        }

        if (isset($params['featured']) && ($params['featured'] === '1' || $params['featured'] === 'true' || $params['featured'] === true)) {
            $where[] = 'c.featured = TRUE';
        }

        $sortMap = [
            'price-asc' => 'c.price ASC, c.popularity DESC',
            'price-desc' => 'c.price DESC, c.popularity DESC',
            'newest' => "c.year DESC, (CASE WHEN c.status = 'New launch' THEN 1 ELSE 0 END) DESC, c.popularity DESC",
            'alpha' => 'b.name ASC, c.model ASC',
            'popular' => 'c.popularity DESC, c.id ASC',
        ];
        $sortKey = (string) ($params['sort'] ?? 'popular');
        $orderBy = $sortMap[$sortKey] ?? $sortMap['popular'];

        $whereSql = implode(' AND ', $where);

        $countStmt = self::db()->prepare("
            SELECT COUNT(*)
            FROM cars c
            INNER JOIN brands b ON b.id = c.brand_id
            INNER JOIN categories cat ON cat.id = c.category_id
            WHERE {$whereSql}
        ");
        $countStmt->execute($bindings);
        $total = (int) $countStmt->fetchColumn();

        $limit = isset($params['limit']) ? max(1, min(100, (int) $params['limit'])) : 100;
        $page = isset($params['page']) ? max(1, (int) $params['page']) : 1;
        $offset = ($page - 1) * $limit;

        $sql = "
            SELECT c.*, b.name AS brand_name, cat.name AS category_name
            FROM cars c
            INNER JOIN brands b ON b.id = c.brand_id
            INNER JOIN categories cat ON cat.id = c.category_id
            WHERE {$whereSql}
            ORDER BY {$orderBy}
            LIMIT :limit OFFSET :offset
        ";

        $stmt = self::db()->prepare($sql);
        foreach ($bindings as $k => $v) {
            $stmt->bindValue($k, $v);
        }
        $stmt->bindValue(':limit', $limit, \PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, \PDO::PARAM_INT);
        $stmt->execute();

        $rows = array_map([self::class, 'formatRow'], $stmt->fetchAll());

        return [
            'items' => $rows,
            'total' => $total,
            'page' => $page,
            'limit' => $limit,
            'totalPages' => (int) ceil($total / $limit),
        ];
    }

    public static function find(int|string $idOrSlug): ?array
    {
        $sql = is_numeric($idOrSlug)
            ? 'SELECT c.*, b.name AS brand_name, cat.name AS category_name FROM cars c INNER JOIN brands b ON b.id = c.brand_id INNER JOIN categories cat ON cat.id = c.category_id WHERE c.id = :key LIMIT 1'
            : 'SELECT c.*, b.name AS brand_name, cat.name AS category_name FROM cars c INNER JOIN brands b ON b.id = c.brand_id INNER JOIN categories cat ON cat.id = c.category_id WHERE c.slug = :key LIMIT 1';
        $stmt = self::db()->prepare($sql);
        $stmt->execute([':key' => is_numeric($idOrSlug) ? (int) $idOrSlug : $idOrSlug]);
        $row = $stmt->fetch();
        return $row ? self::formatRow($row) : null;
    }

    public static function similar(array $car, int $limit = 3): array
    {
        $stmt = self::db()->prepare('
            SELECT c.*, b.name AS brand_name, cat.name AS category_name,
              (
                (CASE WHEN c.category_id = :cat_id THEN 4 ELSE 0 END) +
                (CASE WHEN c.fuel = :fuel THEN 3 ELSE 0 END) +
                (CASE WHEN ABS(c.price - :price) <= (:price * 0.3) THEN 2 ELSE 0 END) +
                (CASE WHEN c.brand_id = :brand_id THEN 1 ELSE 0 END)
              ) AS match_score
            FROM cars c
            INNER JOIN brands b ON b.id = c.brand_id
            INNER JOIN categories cat ON cat.id = c.category_id
            WHERE c.id <> :id
            ORDER BY match_score DESC, c.popularity DESC
            LIMIT :limit
        ');
        $stmt->bindValue(':cat_id', (int) $car['categoryId'], \PDO::PARAM_INT);
        $stmt->bindValue(':fuel', $car['fuel']);
        $stmt->bindValue(':price', $car['price']);
        $stmt->bindValue(':brand_id', (int) $car['brandId'], \PDO::PARAM_INT);
        $stmt->bindValue(':id', (int) $car['id'], \PDO::PARAM_INT);
        $stmt->bindValue(':limit', $limit, \PDO::PARAM_INT);
        $stmt->execute();

        return array_map([self::class, 'formatRow'], $stmt->fetchAll());
    }

    public static function create(array $data): array
    {
        $stmt = self::db()->prepare('
            INSERT INTO cars (
                slug, brand_id, category_id, model, fuel, transmission, seats, price, year, status,
                popularity, image, gallery, engine, power, torque, mileage, efficiency_value,
                dimensions, boot_space, safety, highlights, description, tags, featured, offer_check
            ) VALUES (
                :slug, :brand_id, :category_id, :model, :fuel, :transmission, :seats, :price, :year, :status,
                :popularity, :image, :gallery::jsonb, :engine, :power, :torque, :mileage, :efficiency_value,
                :dimensions, :boot_space, :safety::jsonb, :highlights::jsonb, :description, :tags::jsonb, :featured, :offer_check
            )
            RETURNING id
        ');
        $stmt->execute(self::bindParams($data));
        $id = (int) $stmt->fetchColumn();
        return self::find($id);
    }

    public static function update(int $id, array $data): ?array
    {
        $params = self::bindParams($data);
        $params[':id'] = $id;
        $stmt = self::db()->prepare('
            UPDATE cars SET
                slug = :slug,
                brand_id = :brand_id,
                category_id = :category_id,
                model = :model,
                fuel = :fuel,
                transmission = :transmission,
                seats = :seats,
                price = :price,
                year = :year,
                status = :status,
                popularity = :popularity,
                image = :image,
                gallery = :gallery::jsonb,
                engine = :engine,
                power = :power,
                torque = :torque,
                mileage = :mileage,
                efficiency_value = :efficiency_value,
                dimensions = :dimensions,
                boot_space = :boot_space,
                safety = :safety::jsonb,
                highlights = :highlights::jsonb,
                description = :description,
                tags = :tags::jsonb,
                featured = :featured,
                offer_check = :offer_check
            WHERE id = :id
        ');
        $stmt->execute($params);
        return self::find($id);
    }

    public static function delete(int $id): bool
    {
        $stmt = self::db()->prepare('DELETE FROM cars WHERE id = :id');
        $stmt->execute([':id' => $id]);
        return $stmt->rowCount() > 0;
    }

    public static function countAll(): int
    {
        return (int) self::db()->query('SELECT COUNT(*) FROM cars')->fetchColumn();
    }

    private static function bindParams(array $data): array
    {
        return [
            ':slug' => $data['slug'],
            ':brand_id' => (int) $data['brand_id'],
            ':category_id' => (int) $data['category_id'],
            ':model' => $data['model'],
            ':fuel' => $data['fuel'],
            ':transmission' => $data['transmission'],
            ':seats' => (int) $data['seats'],
            ':price' => (float) $data['price'],
            ':year' => (int) $data['year'],
            ':status' => $data['status'],
            ':popularity' => (int) ($data['popularity'] ?? 80),
            ':image' => $data['image'],
            ':gallery' => json_encode($data['gallery'] ?? [$data['image']], JSON_UNESCAPED_SLASHES),
            ':engine' => $data['engine'],
            ':power' => $data['power'],
            ':torque' => $data['torque'],
            ':mileage' => $data['mileage'],
            ':efficiency_value' => (float) ($data['efficiency_value'] ?? 0),
            ':dimensions' => $data['dimensions'],
            ':boot_space' => $data['boot_space'],
            ':safety' => json_encode($data['safety'] ?? [], JSON_UNESCAPED_UNICODE),
            ':highlights' => json_encode($data['highlights'] ?? [], JSON_UNESCAPED_UNICODE),
            ':description' => $data['description'],
            ':tags' => json_encode($data['tags'] ?? [], JSON_UNESCAPED_UNICODE),
            ':featured' => !empty($data['featured']) ? 'true' : 'false',
            ':offer_check' => !empty($data['offer_check']) ? 'true' : 'false',
        ];
    }
}
