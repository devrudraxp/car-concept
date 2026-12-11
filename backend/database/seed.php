<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/services/EnvLoader.php';
require_once dirname(__DIR__) . '/utils/Logger.php';
require_once dirname(__DIR__) . '/config/app.php';
require_once dirname(__DIR__) . '/config/database.php';

use App\Config\AppConfig;
use App\Config\Database;
use App\Services\EnvLoader;

AppConfig::init(dirname(__DIR__));

$seedData = require __DIR__ . '/seeds/indian_cars_data.php';

try {
    $pdo = Database::connection();
    $pdo->beginTransaction();

    // 1. Seed Categories
    $categoryStmt = $pdo->prepare('
        INSERT INTO categories (name, slug, description)
        VALUES (:name, :slug, :description)
        ON CONFLICT (slug) DO UPDATE SET
            name = EXCLUDED.name,
            description = EXCLUDED.description
        RETURNING id, name
    ');
    $categoryIds = [];
    foreach ($seedData['categories'] as $cat) {
        $categoryStmt->execute([
            ':name' => $cat['name'],
            ':slug' => $cat['slug'],
            ':description' => $cat['description'],
        ]);
        $row = $categoryStmt->fetch();
        $categoryIds[$row['name']] = (int) $row['id'];
    }

    // 2. Seed Brands
    $brandStmt = $pdo->prepare('
        INSERT INTO brands (name, slug, country, logo_initials, description)
        VALUES (:name, :slug, :country, :logo_initials, :description)
        ON CONFLICT (slug) DO UPDATE SET
            name = EXCLUDED.name,
            country = EXCLUDED.country,
            logo_initials = EXCLUDED.logo_initials,
            description = EXCLUDED.description
        RETURNING id, name
    ');
    $brandIds = [];
    foreach ($seedData['brands'] as $brand) {
        $brandStmt->execute([
            ':name' => $brand['name'],
            ':slug' => $brand['slug'],
            ':country' => $brand['country'],
            ':logo_initials' => $brand['logo_initials'],
            ':description' => $brand['description'],
        ]);
        $row = $brandStmt->fetch();
        $brandIds[$row['name']] = (int) $row['id'];
    }

    // 3. Seed Cars
    $carStmt = $pdo->prepare('
        INSERT INTO cars (
            slug, brand_id, category_id, model, fuel, transmission, seats, price, year, status,
            popularity, image, gallery, engine, power, torque, mileage, efficiency_value,
            dimensions, boot_space, safety, highlights, description, tags, featured, offer_check
        ) VALUES (
            :slug, :brand_id, :category_id, :model, :fuel, :transmission, :seats, :price, :year, :status,
            :popularity, :image, :gallery::jsonb, :engine, :power, :torque, :mileage, :efficiency_value,
            :dimensions, :boot_space, :safety::jsonb, :highlights::jsonb, :description, :tags::jsonb, :featured, :offer_check
        )
        ON CONFLICT (slug) DO UPDATE SET
            brand_id = EXCLUDED.brand_id,
            category_id = EXCLUDED.category_id,
            model = EXCLUDED.model,
            fuel = EXCLUDED.fuel,
            transmission = EXCLUDED.transmission,
            seats = EXCLUDED.seats,
            price = EXCLUDED.price,
            year = EXCLUDED.year,
            status = EXCLUDED.status,
            popularity = EXCLUDED.popularity,
            image = EXCLUDED.image,
            gallery = EXCLUDED.gallery,
            engine = EXCLUDED.engine,
            power = EXCLUDED.power,
            torque = EXCLUDED.torque,
            mileage = EXCLUDED.mileage,
            efficiency_value = EXCLUDED.efficiency_value,
            dimensions = EXCLUDED.dimensions,
            boot_space = EXCLUDED.boot_space,
            safety = EXCLUDED.safety,
            highlights = EXCLUDED.highlights,
            description = EXCLUDED.description,
            tags = EXCLUDED.tags,
            featured = EXCLUDED.featured,
            offer_check = EXCLUDED.offer_check
    ');

    foreach ($seedData['cars'] as $car) {
        $carStmt->execute([
            ':slug' => $car['slug'],
            ':brand_id' => $brandIds[$car['brand']],
            ':category_id' => $categoryIds[$car['bodyType']],
            ':model' => $car['model'],
            ':fuel' => $car['fuel'],
            ':transmission' => $car['transmission'],
            ':seats' => $car['seats'],
            ':price' => $car['price'],
            ':year' => $car['year'],
            ':status' => $car['status'],
            ':popularity' => $car['popularity'],
            ':image' => $car['image'],
            ':gallery' => json_encode($car['gallery'], JSON_UNESCAPED_SLASHES),
            ':engine' => $car['engine'],
            ':power' => $car['power'],
            ':torque' => $car['torque'],
            ':mileage' => $car['mileage'],
            ':efficiency_value' => $car['efficiencyValue'],
            ':dimensions' => $car['dimensions'],
            ':boot_space' => $car['bootSpace'],
            ':safety' => json_encode($car['safety'], JSON_UNESCAPED_UNICODE),
            ':highlights' => json_encode($car['highlights'], JSON_UNESCAPED_UNICODE),
            ':description' => $car['description'],
            ':tags' => json_encode($car['tags'], JSON_UNESCAPED_UNICODE),
            ':featured' => $car['featured'] ? 'true' : 'false',
            ':offer_check' => $car['offerCheck'] ? 'true' : 'false',
        ]);
    }

    // 4. Seed Testimonials (only if empty so admin additions are preserved)
    $tCount = (int) $pdo->query('SELECT COUNT(*) FROM testimonials')->fetchColumn();
    if ($tCount === 0) {
        $tStmt = $pdo->prepare('
            INSERT INTO testimonials (name, city, car_name, rating, quote, initials, is_approved)
            VALUES (:name, :city, :car_name, :rating, :quote, :initials, TRUE)
        ');
        foreach ($seedData['testimonials'] as $item) {
            $tStmt->execute([
                ':name' => $item['name'],
                ':city' => $item['city'],
                ':car_name' => $item['car_name'],
                ':rating' => $item['rating'],
                ':quote' => $item['quote'],
                ':initials' => $item['initials'],
            ]);
        }
    }

    // 5. Seed Default Admin & Demo Customer (using password_hash)
    // Admin credentials come from backend/.env: ADMIN_EMAIL / ADMIN_PASSWORD
    // (falls back to SEED_ADMIN_PASSWORD, then the dev default).
    $adminPass = EnvLoader::get('ADMIN_PASSWORD', EnvLoader::get('SEED_ADMIN_PASSWORD', 'Admin@CarConcept2026'));
    $adminEmail = strtolower((string) EnvLoader::get('ADMIN_EMAIL', 'admin@carconcept.in'));
    $userStmt = $pdo->prepare('
        INSERT INTO users (name, email, phone, password_hash, role, is_active)
        VALUES (:name, :email, :phone, :password_hash, :role, TRUE)
        ON CONFLICT (email) DO NOTHING
    ');
    $userStmt->execute([
        ':name' => 'CAR CONCEPT Admin',
        ':email' => $adminEmail,
        ':phone' => '9876543210',
        ':password_hash' => password_hash((string) $adminPass, PASSWORD_DEFAULT),
        ':role' => 'admin',
    ]);
    $userStmt->execute([
        ':name' => 'Aditi Sharma',
        ':email' => 'customer@carconcept.in',
        ':phone' => '9876501234',
        ':password_hash' => password_hash('Customer@2026', PASSWORD_DEFAULT),
        ':role' => 'customer',
    ]);

    $pdo->commit();
    echo sprintf(
        "Seeded %d categories, %d brands, %d Indian cars, and default users.\n",
        count($seedData['categories']),
        count($seedData['brands']),
        count($seedData['cars'])
    );
} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    fwrite(STDERR, 'Seeding failed: ' . $e->getMessage() . "\n");
    exit(1);
}
