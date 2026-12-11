<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Middleware\AdminMiddleware;
use App\Middleware\RateLimitMiddleware;
use App\Models\NewsletterSubscriber;
use App\Utils\Response;
use App\Validators\Validator;

final class NewsletterController
{
    public static function subscribe(): void
    {
        RateLimitMiddleware::check('newsletter_subscribe', 20, 60);
        $body = Validator::jsonBody();
        $email = strtolower(Validator::cleanText($body['email'] ?? '', 160));

        if (!Validator::validEmail($email)) {
            Response::error('Enter a valid email address.', 422);
        }

        $result = NewsletterSubscriber::subscribe($email);
        Response::ok([
            'message' => $result['inserted']
                ? 'Subscription saved. Watch your inbox for the next CAR CONCEPT edit.'
                : 'This email is already subscribed.',
        ], $result['inserted'] ? 201 : 200);
    }

    public static function index(): void
    {
        AdminMiddleware::requireAdmin();
        Response::ok(['subscribers' => NewsletterSubscriber::listAll()]);
    }

    public static function destroy(string $id): void
    {
        AdminMiddleware::requireAdmin();
        if (!is_numeric($id)) {
            Response::error('Invalid subscriber ID.', 400);
        }
        if (!NewsletterSubscriber::delete((int) $id)) {
            Response::error('Subscriber not found.', 404);
        }
        Response::ok(['message' => 'Subscriber removed.']);
    }
}
