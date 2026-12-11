<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Middleware\AdminMiddleware;
use App\Models\Brand;
use App\Models\Car;
use App\Models\Category;
use App\Services\UploadService;
use App\Utils\Response;
use App\Validators\Validator;
use RuntimeException;

final class CarController
{
    public static function index(): void
    {
        $params = $_GET;
        foreach (['brands', 'bodyTypes', 'fuels'] as $listKey) {
            if (isset($params[$listKey]) && is_string($params[$listKey]) && $params[$listKey] !== '') {
                $params[$listKey] = array_filter(array_map('trim', explode(',', $params[$listKey])));
            }
        }
        $result = Car::query($params);
        Response::ok($result);
    }

    public static function show(string $idOrSlug): void
    {
        $car = Car::find($idOrSlug);
        if ($car === null) {
            Response::error('Vehicle not found.', 404);
        }
        $similar = Car::similar($car, 3);
        Response::ok([
            'car' => $car,
            'similar' => $similar,
        ]);
    }

    public static function store(): void
    {
        AdminMiddleware::requireAdmin();
        $data = self::validateCarPayload(Validator::jsonBody(), null);
        $car = Car::create($data);
        Response::ok(['car' => $car], 201);
    }

    public static function update(string $id): void
    {
        AdminMiddleware::requireAdmin();
        if (!is_numeric($id)) {
            Response::error('Invalid car ID.', 400);
        }
        $existing = Car::find((int) $id);
        if ($existing === null) {
            Response::error('Vehicle not found.', 404);
        }
        $data = self::validateCarPayload(Validator::jsonBody(), $existing);
        $car = Car::update((int) $id, $data);
        Response::ok(['car' => $car]);
    }

    public static function destroy(string $id): void
    {
        AdminMiddleware::requireAdmin();
        if (!is_numeric($id)) {
            Response::error('Invalid car ID.', 400);
        }
        if (!Car::delete((int) $id)) {
            Response::error('Vehicle not found.', 404);
        }
        Response::ok(['message' => 'Vehicle deleted successfully.']);
    }

    private static function validateCarPayload(array $body, ?array $existing): array
    {
        $brandId = (int) ($body['brand_id'] ?? $body['brandId'] ?? ($existing['brandId'] ?? 0));
        $categoryId = (int) ($body['category_id'] ?? $body['categoryId'] ?? ($existing['categoryId'] ?? 0));

        if ($brandId <= 0 && !empty($body['brand'])) {
            $b = Brand::find(Validator::slugify((string) $body['brand']));
            $brandId = $b ? (int) $b['id'] : 0;
        }
        if ($categoryId <= 0 && !empty($body['bodyType'])) {
            $cat = Category::find(Validator::slugify((string) $body['bodyType']));
            $categoryId = $cat ? (int) $cat['id'] : 0;
        }

        $brand = Brand::find($brandId);
        $category = Category::find($categoryId);
        if ($brand === null || $category === null) {
            Response::error('Valid brand and body-style category are required.', 422);
        }

        $model = Validator::cleanText($body['model'] ?? ($existing['model'] ?? ''), 120);
        if (mb_strlen($model) < 2) {
            Response::error('Model name is required.', 422);
        }

        $slug = Validator::slugify(Validator::cleanText($body['slug'] ?? ($existing['slug'] ?? ($brand['name'] . ' ' . $model)), 140));
        if ($slug === '') {
            Response::error('Valid slug is required.', 422);
        }

        $existingWithSlug = Car::find($slug);
        if ($existingWithSlug !== null && ($existing === null || (int) $existingWithSlug['id'] !== (int) $existing['id'])) {
            Response::error('A vehicle with this slug already exists.', 409);
        }

        $fuel = Validator::cleanText($body['fuel'] ?? ($existing['fuel'] ?? ''), 30);
        if (!in_array($fuel, ['Petrol', 'Diesel', 'CNG', 'Hybrid', 'Electric'], true)) {
            Response::error('Fuel must be Petrol, Diesel, CNG, Hybrid, or Electric.', 422);
        }

        $status = Validator::cleanText($body['status'] ?? ($existing['status'] ?? 'Available'), 30);
        if (!in_array($status, ['Available', 'New launch', 'Upcoming'], true)) {
            Response::error('Invalid availability status.', 422);
        }

        $price = (float) ($body['price'] ?? ($existing['price'] ?? 0));
        if ($price <= 0 || $price > 500000000) {
            Response::error('Price must be a valid positive INR amount.', 422);
        }

        $seats = (int) ($body['seats'] ?? ($existing['seats'] ?? 5));
        if ($seats < 2 || $seats > 12) {
            Response::error('Seating capacity must be between 2 and 12.', 422);
        }

        $year = (int) ($body['year'] ?? ($existing['year'] ?? 2025));
        if ($year < 2000 || $year > 2030) {
            Response::error('Model year must be between 2000 and 2030.', 422);
        }

        $image = Validator::cleanText($body['image'] ?? ($existing['image'] ?? ''), 500);
        if (!empty($_FILES['image_file']['tmp_name'])) {
            try {
                $image = UploadService::storeCarImage($_FILES['image_file']);
            } catch (RuntimeException $e) {
                Response::error($e->getMessage(), 422);
            }
        }
        if (!Validator::validUrlOrPath($image)) {
            Response::error('A valid image URL or uploaded image is required.', 422);
        }

        $parseList = static function (mixed $val): array {
            if (is_array($val)) {
                return array_values(array_filter(array_map(static fn($v) => Validator::cleanText((string) $v, 200), $val)));
            }
            if (is_string($val)) {
                $trimmed = trim($val);
                if (str_starts_with($trimmed, '[')) {
                    $decoded = json_decode($trimmed, true);
                    if (is_array($decoded)) {
                        return array_values(array_filter(array_map(static fn($v) => Validator::cleanText((string) $v, 200), $decoded)));
                    }
                }
                return array_values(array_filter(array_map(static fn($v) => Validator::cleanText($v, 200), preg_split('/[\r\n,]+/', $trimmed) ?: [])));
            }
            return [];
        };

        $gallery = $parseList($body['gallery'] ?? ($existing['gallery'] ?? [$image]));
        if (empty($gallery)) {
            $gallery = [$image];
        }

        return [
            'slug' => $slug,
            'brand_id' => $brandId,
            'category_id' => $categoryId,
            'model' => $model,
            'fuel' => $fuel,
            'transmission' => Validator::cleanText($body['transmission'] ?? ($existing['transmission'] ?? 'Manual / Automatic'), 100),
            'seats' => $seats,
            'price' => $price,
            'year' => $year,
            'status' => $status,
            'popularity' => (int) ($body['popularity'] ?? ($existing['popularity'] ?? 80)),
            'image' => $image,
            'gallery' => $gallery,
            'engine' => Validator::cleanText($body['engine'] ?? ($existing['engine'] ?? 'Details awaited'), 180),
            'power' => Validator::cleanText($body['power'] ?? ($existing['power'] ?? 'Details awaited'), 120),
            'torque' => Validator::cleanText($body['torque'] ?? ($existing['torque'] ?? 'Details awaited'), 120),
            'mileage' => Validator::cleanText($body['mileage'] ?? ($existing['mileage'] ?? 'Details awaited'), 120),
            'efficiency_value' => (float) ($body['efficiencyValue'] ?? $body['efficiency_value'] ?? ($existing['efficiencyValue'] ?? 0)),
            'dimensions' => Validator::cleanText($body['dimensions'] ?? ($existing['dimensions'] ?? 'Details awaited'), 120),
            'boot_space' => Validator::cleanText($body['bootSpace'] ?? $body['boot_space'] ?? ($existing['bootSpace'] ?? 'Details awaited'), 120),
            'safety' => $parseList($body['safety'] ?? ($existing['safety'] ?? [])),
            'highlights' => $parseList($body['highlights'] ?? ($existing['highlights'] ?? [])),
            'description' => Validator::cleanText($body['description'] ?? ($existing['description'] ?? ''), 2000) ?: "{$brand['name']} {$model} in India.",
            'tags' => $parseList($body['tags'] ?? ($existing['tags'] ?? [])),
            'featured' => filter_var($body['featured'] ?? ($existing['featured'] ?? false), FILTER_VALIDATE_BOOLEAN),
            'offer_check' => filter_var($body['offerCheck'] ?? $body['offer_check'] ?? ($existing['offerCheck'] ?? false), FILTER_VALIDATE_BOOLEAN),
        ];
    }
}
