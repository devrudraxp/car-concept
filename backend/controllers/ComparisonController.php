<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Middleware\AuthMiddleware;
use App\Models\Car;
use App\Models\Comparison;
use App\Utils\Response;
use App\Validators\Validator;

final class ComparisonController
{
    public static function index(): void
    {
        $user = AuthMiddleware::currentUser();
        $userId = $user ? (int) $user['id'] : null;
        $cars = Comparison::listForOwner($userId, session_id());
        Response::ok([
            'items' => $cars,
            'slugs' => array_column($cars, 'slug'),
        ]);
    }

    public static function store(): void
    {
        $body = Validator::jsonBody();
        $carKey = $body['carId'] ?? $body['car_id'] ?? $body['slug'] ?? '';
        if ($carKey === '') {
            Response::error('carId or slug is required.', 422);
        }
        $car = Car::find(is_numeric($carKey) ? (int) $carKey : (string) $carKey);
        if ($car === null) {
            Response::error('Vehicle not found.', 404);
        }

        $user = AuthMiddleware::currentUser();
        $userId = $user ? (int) $user['id'] : null;
        $added = Comparison::add($userId, session_id(), (int) $car['id']);
        if (!$added) {
            Response::error('Comparison is full. Remove one of the three vehicles first.', 400);
        }

        $cars = Comparison::listForOwner($userId, session_id());
        Response::ok([
            'items' => $cars,
            'slugs' => array_column($cars, 'slug'),
        ], 201);
    }

    public static function destroy(string $carIdOrSlug): void
    {
        $car = Car::find(is_numeric($carIdOrSlug) ? (int) $carIdOrSlug : $carIdOrSlug);
        if ($car === null) {
            Response::error('Vehicle not found.', 404);
        }
        $user = AuthMiddleware::currentUser();
        $userId = $user ? (int) $user['id'] : null;
        Comparison::remove($userId, session_id(), (int) $car['id']);

        $cars = Comparison::listForOwner($userId, session_id());
        Response::ok([
            'items' => $cars,
            'slugs' => array_column($cars, 'slug'),
        ]);
    }

    public static function clear(): void
    {
        $user = AuthMiddleware::currentUser();
        $userId = $user ? (int) $user['id'] : null;
        Comparison::clear($userId, session_id());
        Response::ok(['items' => [], 'slugs' => []]);
    }
}
