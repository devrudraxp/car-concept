<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Middleware\AdminMiddleware;
use App\Middleware\AuthMiddleware;
use App\Middleware\RateLimitMiddleware;
use App\Models\Testimonial;
use App\Utils\Response;
use App\Validators\Validator;

final class TestimonialController
{
    public static function index(): void
    {
        $user = AuthMiddleware::currentUser();
        $includeAll = ($user && $user['role'] === 'admin' && !empty($_GET['all']));
        $items = $includeAll ? Testimonial::listAll() : Testimonial::listPublic();
        Response::ok(['testimonials' => $items]);
    }

    public static function store(): void
    {
        RateLimitMiddleware::check('testimonials_post', 10, 60);
        $user = AuthMiddleware::currentUser();
        $body = Validator::jsonBody();

        $name = Validator::cleanText($body['name'] ?? ($user['name'] ?? ''), 100);
        $city = Validator::cleanText($body['city'] ?? '', 100);
        $car = Validator::cleanText($body['car'] ?? $body['car_name'] ?? '', 120);
        $rating = (int) ($body['rating'] ?? 5);
        $quote = Validator::cleanText($body['quote'] ?? '', 1000);

        if (mb_strlen($name) < 2 || mb_strlen($city) < 2 || mb_strlen($car) < 2 || mb_strlen($quote) < 15) {
            Response::error('Please provide your name, city, car model, and a story of at least 15 characters.', 422);
        }
        if ($rating < 1 || $rating > 5) {
            Response::error('Rating must be between 1 and 5.', 422);
        }

        $isAdmin = $user && ($user['role'] ?? '') === 'admin';
        $approved = $isAdmin
            ? filter_var($body['is_approved'] ?? true, FILTER_VALIDATE_BOOLEAN)
            : true;

        $item = Testimonial::create([
            'user_id' => $user ? (int) $user['id'] : null,
            'name' => $name,
            'city' => $city,
            'car' => $car,
            'rating' => $rating,
            'quote' => $quote,
            'initials' => Validator::initials($name),
            'is_approved' => $approved,
        ]);

        Response::ok(['testimonial' => $item], 201);
    }

    public static function update(string $id): void
    {
        AdminMiddleware::requireAdmin();
        if (!is_numeric($id)) {
            Response::error('Invalid testimonial ID.', 400);
        }
        $body = Validator::jsonBody();
        $approved = filter_var($body['is_approved'] ?? true, FILTER_VALIDATE_BOOLEAN);
        $updated = Testimonial::updateApproval((int) $id, $approved);
        if ($updated === null) {
            Response::error('Testimonial not found.', 404);
        }
        Response::ok(['testimonial' => $updated]);
    }

    public static function destroy(string $id): void
    {
        AdminMiddleware::requireAdmin();
        if (!is_numeric($id)) {
            Response::error('Invalid testimonial ID.', 400);
        }
        if (!Testimonial::delete((int) $id)) {
            Response::error('Testimonial not found.', 404);
        }
        Response::ok(['message' => 'Testimonial removed.']);
    }
}
