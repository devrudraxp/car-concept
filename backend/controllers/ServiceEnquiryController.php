<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Middleware\AdminMiddleware;
use App\Middleware\AuthMiddleware;
use App\Middleware\RateLimitMiddleware;
use App\Models\Car;
use App\Models\ServiceEnquiry;
use App\Utils\Response;
use App\Validators\Validator;

final class ServiceEnquiryController
{
    public static function store(): void
    {
        RateLimitMiddleware::check('service_enquiries_post', 20, 60);
        $body = Validator::jsonBody();

        if (Validator::cleanText($body['website'] ?? '', 200) !== '') {
            Response::error('Unable to process this request.', 400);
        }

        $serviceType = Validator::cleanText($body['serviceType'] ?? $body['service_type'] ?? $body['type'] ?? 'consultation', 40);
        $name = Validator::cleanText($body['name'] ?? '', 100);
        $phone = Validator::cleanText($body['phone'] ?? '', 20);
        $email = strtolower(Validator::cleanText($body['email'] ?? '', 160));
        $carSlug = Validator::cleanText($body['carSlug'] ?? $body['car_slug'] ?? '', 140);
        $city = Validator::cleanText($body['city'] ?? '', 100);
        $budget = isset($body['budgetInr']) && is_numeric($body['budgetInr']) ? (float) $body['budgetInr'] : null;
        $message = Validator::cleanText($body['message'] ?? '', 2000);

        $allowed = ['consultation', 'selling', 'callback', 'buying', 'finance', 'used-cars', 'support'];
        if (
            !in_array($serviceType, $allowed, true) ||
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
        $record = ServiceEnquiry::create([
            'user_id' => $user ? (int) $user['id'] : null,
            'service_type' => $serviceType,
            'name' => $name,
            'phone' => Validator::normalizeIndianPhone($phone),
            'email' => $email,
            'car_id' => $carId,
            'car_slug' => $carSlug,
            'city' => $city,
            'budget_inr' => $budget,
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
        AdminMiddleware::requireAdmin();
        Response::ok(['serviceEnquiries' => ServiceEnquiry::listAll()]);
    }

    public static function updateStatus(string $id): void
    {
        AdminMiddleware::requireAdmin();
        if (!is_numeric($id)) {
            Response::error('Invalid service enquiry ID.', 400);
        }
        $body = Validator::jsonBody();
        $status = Validator::cleanText($body['status'] ?? '', 30);
        if (!in_array($status, ['new', 'scheduled', 'completed', 'cancelled'], true)) {
            Response::error('Invalid service enquiry status.', 422);
        }
        $updated = ServiceEnquiry::updateStatus((int) $id, $status);
        if ($updated === null) {
            Response::error('Service enquiry not found.', 404);
        }
        Response::ok(['serviceEnquiry' => $updated]);
    }
}
