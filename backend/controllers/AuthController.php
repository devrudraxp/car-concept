<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Middleware\AuthMiddleware;
use App\Middleware\RateLimitMiddleware;
use App\Models\Comparison;
use App\Models\RecentlyViewed;
use App\Models\User;
use App\Models\Wishlist;
use App\Utils\Response;
use App\Validators\Validator;

final class AuthController
{
    public static function register(): void
    {
        RateLimitMiddleware::check('auth_register', 15, 60);
        $body = Validator::jsonBody();

        $name = Validator::cleanText($body['name'] ?? '', 120);
        $email = strtolower(Validator::cleanText($body['email'] ?? '', 160));
        $phone = Validator::cleanText($body['phone'] ?? '', 20);
        $password = (string) ($body['password'] ?? '');

        if (mb_strlen($name) < 2) {
            Response::error('Please enter your full name (at least 2 characters).', 422);
        }
        if (!Validator::validEmail($email)) {
            Response::error('Please enter a valid email address.', 422);
        }
        if ($phone !== '' && !Validator::validIndianPhone($phone)) {
            Response::error('Please enter a valid 10-digit Indian mobile number.', 422);
        }
        if (strlen($password) < 8) {
            Response::error('Password must be at least 8 characters long.', 422);
        }

        if (User::findByEmail($email) !== null) {
            Response::error('An account with this email already exists.', 409);
        }

        $guestSessionId = session_id();
        $user = User::create([
            'name' => $name,
            'email' => $email,
            'phone' => $phone !== '' ? Validator::normalizeIndianPhone($phone) : null,
            'password' => $password,
            'role' => 'customer',
        ]);

        if ($guestSessionId !== '') {
            Wishlist::mergeSessionToUser($guestSessionId, (int) $user['id']);
            Comparison::mergeSessionToUser($guestSessionId, (int) $user['id']);
            RecentlyViewed::mergeSessionToUser($guestSessionId, (int) $user['id']);
        }

        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $user['id'];
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        AuthMiddleware::resetCache();

        Response::ok([
            'user' => $user,
            'csrfToken' => $_SESSION['csrf_token'],
        ], 201);
    }

    public static function login(): void
    {
        RateLimitMiddleware::check('auth_login', 20, 60);
        $body = Validator::jsonBody();

        $email = strtolower(Validator::cleanText($body['email'] ?? '', 160));
        $password = (string) ($body['password'] ?? '');

        if (!Validator::validEmail($email) || $password === '') {
            Response::error('Enter a valid email address and password.', 422);
        }

        $record = User::findByEmail($email);
        if ($record === null || !password_verify($password, $record['password_hash'])) {
            Response::error('Invalid email or password.', 401);
        }
        if (empty($record['is_active'])) {
            Response::error('This account is disabled.', 403);
        }

        $guestSessionId = session_id();
        if ($guestSessionId !== '') {
            Wishlist::mergeSessionToUser($guestSessionId, (int) $record['id']);
            Comparison::mergeSessionToUser($guestSessionId, (int) $record['id']);
            RecentlyViewed::mergeSessionToUser($guestSessionId, (int) $record['id']);
        }

        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $record['id'];
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        AuthMiddleware::resetCache();

        unset($record['password_hash']);

        Response::ok([
            'user' => $record,
            'csrfToken' => $_SESSION['csrf_token'],
        ]);
    }

    public static function me(): void
    {
        $user = AuthMiddleware::currentUser();
        Response::ok([
            'authenticated' => $user !== null,
            'user' => $user,
            'csrfToken' => $_SESSION['csrf_token'] ?? '',
        ]);
    }

    public static function logout(): void
    {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                (bool) $params['secure'],
                (bool) $params['httponly']
            );
        }
        session_destroy();
        AuthMiddleware::resetCache();
        Response::ok(['message' => 'Signed out successfully.']);
    }
}
