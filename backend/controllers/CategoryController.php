<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Middleware\AdminMiddleware;
use App\Models\Category;
use App\Utils\Response;
use App\Validators\Validator;
use Throwable;

final class CategoryController
{
    public static function index(): void
    {
        Response::ok(['categories' => Category::all()]);
    }

    public static function store(): void
    {
        AdminMiddleware::requireAdmin();
        $body = Validator::jsonBody();
        $name = Validator::cleanText($body['name'] ?? '', 80);
        if (mb_strlen($name) < 2) {
            Response::error('Category name is required.', 422);
        }
        $slug = Validator::slugify(Validator::cleanText($body['slug'] ?? $name, 100));
        if (Category::find($slug) !== null) {
            Response::error('Category already exists.', 409);
        }
        $category = Category::create([
            'name' => $name,
            'slug' => $slug,
            'description' => Validator::cleanText($body['description'] ?? '', 500),
        ]);
        Response::ok(['category' => $category], 201);
    }

    public static function update(string $id): void
    {
        AdminMiddleware::requireAdmin();
        if (!is_numeric($id)) {
            Response::error('Invalid category ID.', 400);
        }
        $existing = Category::find((int) $id);
        if ($existing === null) {
            Response::error('Category not found.', 404);
        }
        $body = Validator::jsonBody();
        $name = Validator::cleanText($body['name'] ?? $existing['name'], 80);
        $slug = Validator::slugify(Validator::cleanText($body['slug'] ?? $name, 100));
        $category = Category::update((int) $id, [
            'name' => $name,
            'slug' => $slug,
            'description' => Validator::cleanText($body['description'] ?? ($existing['description'] ?? ''), 500),
        ]);
        Response::ok(['category' => $category]);
    }

    public static function destroy(string $id): void
    {
        AdminMiddleware::requireAdmin();
        if (!is_numeric($id)) {
            Response::error('Invalid category ID.', 400);
        }
        try {
            if (!Category::delete((int) $id)) {
                Response::error('Category not found.', 404);
            }
            Response::ok(['message' => 'Category deleted.']);
        } catch (Throwable) {
            Response::error('Cannot delete a category that still has vehicles assigned.', 409);
        }
    }
}
