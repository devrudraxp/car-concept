<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Middleware\AdminMiddleware;
use App\Middleware\AuthMiddleware;
use App\Middleware\RateLimitMiddleware;
use App\Models\Car;
use App\Models\Enquiry;
use App\Utils\Response;
use App\Validators\Validator;

final class EnquiryController
{
    public static function store(): void
    {
        RateLimitMiddleware::check('enquiries_post', 20, 60);
        $body = Validator::jsonBody();

        if (Validator::cleanText($body['website'] ?? '', 200) !== '') {
            Response::error('Unable to process this request.', 400);
        }

        $type = Validator::cleanText($body['type'] ?? 'vehicle', 40) ?: 'vehicle';
        $name = Validator::cleanText($body['name'] ?? '', 100);
        $phone = Validator::cleanText($body['phone'] ?? '', 20);
        $email = strtolower(Validator::cleanText($body['email'] ?? '', 160));
        $carSlug = Validator::cleanText($body['carSlug'] ?? $body['car_slug'] ?? '', 140);
        $message = Validator::cleanText($body['message'] ?? '', 2000);

        $allowedTypes = ['vehicle', 'callback', 'contact', 'selling', 'consultation'];
        if (
            !in_array($type, $allowedTypes, true) ||
            mb_strlen($name) < 2 ||
            !Validator::validIndianPhone($phone) ||
            !Validator::validEmail($email) ||
            mb_strlen($message) < 10
        ) {
            Response::error('Please check your name, Indian mobile number, email and message (at least 10 characters).', 422);
        }

        $carId = null;
        if ($carSlug !== '') {
            $car = Car::find($carSlug);
            if ($car === null) {
                Response::error('The selected vehicle could not be found.', 400);
            }
            $carId = (int) $car['id'];
        }

        $user = AuthMiddleware::currentUser();
        $record = Enquiry::create([
            'user_id' => $user ? (int) $user['id'] : null,
            'type' => $type,
            'name' => $name,
            'phone' => Validator::normalizeIndianPhone($phone),
            'email' => $email,
            'car_id' => $carId,
            'car_slug' => $carSlug,
            'message' => $message,
        ]);

        Response::ok([
            'id' => (int) $record['id'],
            'reference' => $record['reference_code'],
            'receivedAt' => $record['created_at'],
        ], 201);
    }

    public static function index(): void
    {
        $user = AuthMiddleware::requireAuth();
        $items = ($user['role'] === 'admin')
            ? Enquiry::listAll(null)
            : Enquiry::listAll((int) $user['id']);
        Response::ok(['enquiries' => $items]);
    }

    public static function updateStatus(string $id): void
    {
        AdminMiddleware::requireAdmin();
        if (!is_numeric($id)) {
            Response::error('Invalid enquiry ID.', 400);
        }
        $body = Validator::jsonBody();
        $status = Validator::cleanText($body['status'] ?? '', 30);
        if (!in_array($status, ['new', 'in_review', 'contacted', 'resolved', 'archived'], true)) {
            Response::error('Invalid enquiry status.', 422);
        }
        $updated = Enquiry::updateStatus((int) $id, $status);
        if ($updated === null) {
            Response::error('Enquiry not found.', 404);
        }
        Response::ok(['enquiry' => $updated]);
    }
}
