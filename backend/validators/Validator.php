<?php

declare(strict_types=1);

namespace App\Validators;

final class Validator
{
    public static function cleanText(mixed $value, int $maxLength = 500): string
    {
        if (!is_string($value)) {
            return '';
        }
        $trimmed = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $value) ?? '');
        if (mb_strlen($trimmed) > $maxLength) {
            return mb_substr($trimmed, 0, $maxLength);
        }
        return $trimmed;
    }

    public static function validEmail(string $email): bool
    {
        return mb_strlen($email) <= 160 && filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
    }

    public static function validIndianPhone(string $phone): bool
    {
        $digits = preg_replace('/\D/', '', $phone) ?? '';
        if (strlen($digits) === 12 && str_starts_with($digits, '91')) {
            $digits = substr($digits, 2);
        }
        return preg_match('/^[6-9]\d{9}$/', $digits) === 1;
    }

    public static function normalizeIndianPhone(string $phone): string
    {
        $digits = preg_replace('/\D/', '', $phone) ?? '';
        if (strlen($digits) === 12 && str_starts_with($digits, '91')) {
            $digits = substr($digits, 2);
        }
        return $digits;
    }

    public static function slugify(string $value): string
    {
        $slug = strtolower(trim($value));
        $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';
        return trim($slug, '-');
    }

    public static function initials(string $name): string
    {
        $parts = preg_split('/\s+/', trim($name)) ?: [];
        $letters = '';
        foreach (array_slice($parts, 0, 2) as $part) {
            if ($part !== '') {
                $letters .= strtoupper(mb_substr($part, 0, 1));
            }
        }
        return $letters !== '' ? $letters : 'CC';
    }

    public static function validUrlOrPath(string $value): bool
    {
        if ($value === '') {
            return false;
        }
        if (str_starts_with($value, '/') || str_starts_with($value, 'uploads/')) {
            return !str_contains($value, '..');
        }
        return filter_var($value, FILTER_VALIDATE_URL) !== false
            && preg_match('/^https?:\/\//i', $value) === 1;
    }

    public static function jsonBody(): array
    {
        $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
        if (str_contains(strtolower($contentType), 'multipart/form-data')) {
            return $_POST;
        }
        $raw = file_get_contents('php://input');
        if ($raw === false || trim($raw) === '') {
            return [];
        }
        $decoded = json_decode($raw, true);
        return is_array($decoded) ? $decoded : [];
    }
}
