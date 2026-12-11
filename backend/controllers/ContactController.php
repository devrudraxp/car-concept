<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Middleware\AdminMiddleware;
use App\Middleware\AuthMiddleware;
use App\Middleware\RateLimitMiddleware;
use App\Models\ContactMessage;
use App\Utils\Response;
use App\Validators\Validator;

final class ContactController
{
    public static function store(): void
    {
        RateLimitMiddleware::check('contact_post', 20, 60);
        $body = Validator::jsonBody();

        if (Validator::cleanText($body['website'] ?? '', 200) !== '') {
            Response::error('Unable to process this request.', 400);
        }

        $name = Validator::cleanText($body['name'] ?? '', 100);
        $phone = Validator::cleanText($body['phone'] ?? '', 20);
        $email = strtolower(Validator::cleanText($body['email'] ?? '', 160));
        $subject = Validator::cleanText($body['subject'] ?? 'General Enquiry', 160);
        $intent = Validator::cleanText($body['intent'] ?? $body['type'] ?? 'contact', 40);
        $carSlug = Validator::cleanText($body['carSlug'] ?? $body['car_slug'] ?? '', 140);
        $message = Validator::cleanText($body['message'] ?? '', 2000);

        if (
            mb_strlen($name) < 2 ||
            !Validator::validIndianPhone($phone) ||
            !Validator::validEmail($email) ||
            mb_strlen($message) < 10
        ) {
            Response::error('Please check your name, Indian mobile number, email and message (at least 10 characters).', 422);
        }

        $user = AuthMiddleware::currentUser();
        $record = ContactMessage::create([
            'user_id' => $user ? (int) $user['id'] : null,
            'name' => $name,
            'phone' => Validator::normalizeIndianPhone($phone),
            'email' => $email,
            'subject' => $subject,
            'intent' => $intent,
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
        AdminMiddleware::requireAdmin();
        Response::ok(['messages' => ContactMessage::listAll()]);
    }

    public static function updateStatus(string $id): void
    {
        AdminMiddleware::requireAdmin();
        if (!is_numeric($id)) {
            Response::error('Invalid message ID.', 400);
        }
        $body = Validator::jsonBody();
        $status = Validator::cleanText($body['status'] ?? '', 30);
        if (!in_array($status, ['new', 'read', 'replied', 'archived'], true)) {
            Response::error('Invalid contact message status.', 422);
        }
        $updated = ContactMessage::updateStatus((int) $id, $status);
        if ($updated === null) {
            Response::error('Contact message not found.', 404);
        }
        Response::ok(['message' => $updated]);
    }
}
