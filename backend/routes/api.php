<?php

declare(strict_types=1);

namespace App\Routes;

use App\Controllers\AdminController;
use App\Controllers\AuthController;
use App\Controllers\BrandController;
use App\Controllers\CarController;
use App\Controllers\CategoryController;
use App\Controllers\ComparisonController;
use App\Controllers\ContactController;
use App\Controllers\EnquiryController;
use App\Controllers\HealthController;
use App\Controllers\NewsletterController;
use App\Controllers\RecentlyViewedController;
use App\Controllers\ServiceEnquiryController;
use App\Controllers\TestimonialController;
use App\Controllers\WishlistController;
use App\Utils\Response;

final class ApiRouter
{
    public static function dispatch(string $method, string $path): void
    {
        $routes = [
            // Service root / health aliases (visiting the Render URL directly)
            ['GET', '#^/$#', [HealthController::class, 'check']],
            ['GET', '#^/api$#', [HealthController::class, 'check']],
            ['GET', '#^/health$#', [HealthController::class, 'check']],

            // Health
            ['GET', '#^/api/health$#', [HealthController::class, 'check']],

            // Authentication
            ['POST', '#^/api/auth/register$#', [AuthController::class, 'register']],
            ['POST', '#^/api/auth/login$#', [AuthController::class, 'login']],
            ['GET', '#^/api/auth/me$#', [AuthController::class, 'me']],
            ['POST', '#^/api/auth/logout$#', [AuthController::class, 'logout']],

            // Cars
            ['GET', '#^/api/cars$#', [CarController::class, 'index']],
            ['POST', '#^/api/cars$#', [CarController::class, 'store']],
            ['GET', '#^/api/cars/([^/]+)$#', [CarController::class, 'show']],
            ['PUT', '#^/api/cars/([^/]+)$#', [CarController::class, 'update']],
            ['POST', '#^/api/cars/([^/]+)$#', [CarController::class, 'update']], // multipart _method=PUT support
            ['DELETE', '#^/api/cars/([^/]+)$#', [CarController::class, 'destroy']],

            // Brands
            ['GET', '#^/api/brands$#', [BrandController::class, 'index']],
            ['POST', '#^/api/brands$#', [BrandController::class, 'store']],
            ['GET', '#^/api/brands/([^/]+)$#', [BrandController::class, 'show']],
            ['PUT', '#^/api/brands/([^/]+)$#', [BrandController::class, 'update']],
            ['DELETE', '#^/api/brands/([^/]+)$#', [BrandController::class, 'destroy']],

            // Categories
            ['GET', '#^/api/categories$#', [CategoryController::class, 'index']],
            ['POST', '#^/api/categories$#', [CategoryController::class, 'store']],
            ['PUT', '#^/api/categories/([^/]+)$#', [CategoryController::class, 'update']],
            ['DELETE', '#^/api/categories/([^/]+)$#', [CategoryController::class, 'destroy']],

            // Wishlist
            ['GET', '#^/api/wishlist$#', [WishlistController::class, 'index']],
            ['POST', '#^/api/wishlist$#', [WishlistController::class, 'store']],
            ['DELETE', '#^/api/wishlist/([^/]+)$#', [WishlistController::class, 'destroy']],

            // Comparison
            ['GET', '#^/api/compare$#', [ComparisonController::class, 'index']],
            ['POST', '#^/api/compare$#', [ComparisonController::class, 'store']],
            ['DELETE', '#^/api/compare$#', [ComparisonController::class, 'clear']],
            ['DELETE', '#^/api/compare/([^/]+)$#', [ComparisonController::class, 'destroy']],

            // Enquiries
            ['POST', '#^/api/enquiries$#', [EnquiryController::class, 'store']],
            ['GET', '#^/api/enquiries$#', [EnquiryController::class, 'index']],
            ['PATCH', '#^/api/enquiries/([^/]+)/status$#', [EnquiryController::class, 'updateStatus']],

            // Contact
            ['POST', '#^/api/contact$#', [ContactController::class, 'store']],
            ['GET', '#^/api/contact$#', [ContactController::class, 'index']],
            ['PATCH', '#^/api/contact/([^/]+)/status$#', [ContactController::class, 'updateStatus']],

            // Testimonials
            ['GET', '#^/api/testimonials$#', [TestimonialController::class, 'index']],
            ['POST', '#^/api/testimonials$#', [TestimonialController::class, 'store']],
            ['PATCH', '#^/api/testimonials/([^/]+)$#', [TestimonialController::class, 'update']],
            ['DELETE', '#^/api/testimonials/([^/]+)$#', [TestimonialController::class, 'destroy']],

            // Newsletter
            ['POST', '#^/api/newsletter/subscribe$#', [NewsletterController::class, 'subscribe']],
            ['POST', '#^/api/newsletter$#', [NewsletterController::class, 'subscribe']],
            ['GET', '#^/api/newsletter/subscribers$#', [NewsletterController::class, 'index']],
            ['DELETE', '#^/api/newsletter/subscribers/([^/]+)$#', [NewsletterController::class, 'destroy']],

            // Recently Viewed
            ['GET', '#^/api/recently-viewed$#', [RecentlyViewedController::class, 'index']],
            ['POST', '#^/api/recently-viewed$#', [RecentlyViewedController::class, 'store']],
            ['DELETE', '#^/api/recently-viewed$#', [RecentlyViewedController::class, 'clear']],

            // Service Enquiries
            ['POST', '#^/api/services/enquiry$#', [ServiceEnquiryController::class, 'store']],
            ['GET', '#^/api/services/enquiry$#', [ServiceEnquiryController::class, 'index']],
            ['PATCH', '#^/api/services/enquiry/([^/]+)/status$#', [ServiceEnquiryController::class, 'updateStatus']],

            // Admin
            ['GET', '#^/api/admin/stats$#', [AdminController::class, 'stats']],
            ['GET', '#^/api/admin/users$#', [AdminController::class, 'users']],
            ['PATCH', '#^/api/admin/users/([^/]+)/role$#', [AdminController::class, 'updateUserRole']],
        ];

        foreach ($routes as [$routeMethod, $pattern, $handler]) {
            if ($method === $routeMethod && preg_match($pattern, $path, $matches) === 1) {
                array_shift($matches);
                $params = array_map('urldecode', $matches);
                $handler(...$params);
                return;
            }
        }

        Response::error('API endpoint not found.', 404);
    }
}
