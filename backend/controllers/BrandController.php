<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Middleware\AdminMiddleware;
use App\Models\Brand;
use App\Utils\Response;
use App\Validators\Validator;
use Throwable;

final class BrandController
{
    public static function index(): void
    {
        Response::ok(['brands' => Brand::all()]);
    }

    public static function show(string $idOrSlug): void
    {
        $brand = Brand::find($idOrSlug);
        if ($brand === null) {
            Response::error('Brand not found.', 404);
        }
        Response::ok(['brand' => $brand]);
    }

    public static function store(): void
    {
        AdminMiddleware::requireAdmin();
        $body = Validator::jsonBody();
        $name = Validator::cleanText($body['name'] ?? '', 100);
        if (mb_strlen($name) < 2) {
            Response::error('Brand name is required.', 422);
        }
        $slug = Validator::slugify(Validator::cleanText($body['slug'] ?? $name, 120));
        if (Brand::find($slug) !== null) {
            Response::error('Brand already exists.', 409);
        }
        $brand = Brand::create([
            'name' => $name,
            'slug' => $slug,
            'country' => Validator::cleanText($body['country'] ?? 'India', 80),
            'logo_initials' => strtoupper(Validator::cleanText($body['logo_initials'] ?? Validator::initials($name), 10)),
            'description' => Validator::cleanText($body['description'] ?? '', 500),
        ]);
        Response::ok(['brand' => $brand], 201);
    }

    public static function update(string $id): void
    {
        AdminMiddleware::requireAdmin();
        if (!is_numeric($id)) {
            Response::error('Invalid brand ID.', 400);
        }
        $existing = Brand::find((int) $id);
        if ($existing === null) {
            Response::error('Brand not found.', 404);
        }
        $body = Validator::jsonBody();
        $name = Validator::cleanText($body['name'] ?? $existing['name'], 100);
        $slug = Validator::slugify(Validator::cleanText($body['slug'] ?? $name, 120));
        $brand = Brand::update((int) $id, [
            'name' => $name,
            'slug' => $slug,
            'country' => Validator::cleanText($body['country'] ?? $existing['country'], 80),
            'logo_initials' => strtoupper(Validator::cleanText($body['logo_initials'] ?? $existing['logo_initials'], 10)),
            'description' => Validator::cleanText($body['description'] ?? ($existing['description'] ?? ''), 500),
        ]);
        Response::ok(['brand' => $brand]);
    }

    public static function destroy(string $id): void
    {
        AdminMiddleware::requireAdmin();
        if (!is_numeric($id)) {
            Response::error('Invalid brand ID.', 400);
        }
        try {
            if (!Brand::delete((int) $id)) {
                Response::error('Brand not found.', 404);
            }
            Response::ok(['message' => 'Brand deleted.']);
        } catch (Throwable) {
            Response::error('Cannot delete a brand that still has vehicles assigned.', 409);
        }
    }
}
