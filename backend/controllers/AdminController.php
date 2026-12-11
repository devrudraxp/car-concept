<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Middleware\AdminMiddleware;
use App\Models\Car;
use App\Models\ContactMessage;
use App\Models\Enquiry;
use App\Models\NewsletterSubscriber;
use App\Models\ServiceEnquiry;
use App\Models\Testimonial;
use App\Models\User;
use App\Utils\Response;
use App\Validators\Validator;

final class AdminController
{
    public static function stats(): void
    {
        AdminMiddleware::requireAdmin();
        Response::ok([
            'stats' => [
                'totalUsers' => User::countAll(),
                'totalCars' => Car::countAll(),
                'totalEnquiries' => Enquiry::countAll(),
                'totalContactMessages' => ContactMessage::countAll(),
                'totalServiceEnquiries' => ServiceEnquiry::countAll(),
                'totalSubscribers' => NewsletterSubscriber::countAll(),
                'totalTestimonials' => Testimonial::countAll(),
            ],
        ]);
    }

    public static function users(): void
    {
        AdminMiddleware::requireAdmin();
        Response::ok(['users' => User::allPublic()]);
    }

    public static function updateUserRole(string $id): void
    {
        $admin = AdminMiddleware::requireAdmin();
        if (!is_numeric($id)) {
            Response::error('Invalid user ID.', 400);
        }
        if ((int) $id === (int) $admin['id']) {
            Response::error('You cannot change your own administrator role.', 400);
        }
        $body = Validator::jsonBody();
        $role = Validator::cleanText($body['role'] ?? '', 20);
        if (!in_array($role, ['customer', 'admin'], true)) {
            Response::error('Role must be customer or admin.', 422);
        }
        $updated = User::updateRole((int) $id, $role);
        if ($updated === null) {
            Response::error('User not found.', 404);
        }
        Response::ok(['user' => $updated]);
    }
}
