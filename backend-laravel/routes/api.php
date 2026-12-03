<?php

use App\Http\Controllers\Api\Admin\AuthController;
use App\Http\Controllers\Api\Admin\BannerController as AdminBannerController;
use App\Http\Controllers\Api\Admin\MenuController as AdminMenuController;
use App\Http\Controllers\Api\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Api\BannerController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\MenuController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PaymentWebhookController;
use App\Http\Controllers\JourneyController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\Api\HeroTagController;
use Illuminate\Support\Facades\Route;

// Public Endpoints
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/menus', [MenuController::class, 'index']);
Route::get('/banners', [BannerController::class, 'index']);
Route::get('/location', [LocationController::class, 'show']);
Route::get('/locations', [LocationController::class, 'index']);
Route::get('/journeys', [JourneyController::class, 'index']);
Route::get('/settings', [SettingController::class, 'index']);
Route::get('/reviews', [ReviewController::class, 'index']);

Route::post('/orders', [OrderController::class, 'store']);
Route::post('/reviews', [ReviewController::class, 'store']);
Route::get('/orders/{code}', [OrderController::class, 'show']);
Route::post('/payments/webhook', [PaymentWebhookController::class, 'handle']);
Route::get('/hero-tags', [HeroTagController::class, 'index']);

// Admin Auth
Route::post('/admin/login', [AuthController::class, 'login']);
Route::post('/admin/register', [AuthController::class, 'register']);
Route::post('/admin/reset-password', [AuthController::class, 'resetPassword']);

// Protected Admin Endpoints
Route::middleware('auth:sanctum')->prefix('admin')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Khusus Super Admin (Hanya admin@perkopian.id)
    Route::middleware('super_admin')->group(function () {
        Route::get('/users', [AuthController::class, 'listAdmins']);
        Route::patch('/users/{id}/verify', [AuthController::class, 'verifyAdmin']);
        Route::delete('/users/{id}', [AuthController::class, 'deleteAdmin']);
    });

    Route::apiResource('/menus', AdminMenuController::class)->except(['show']);
    Route::apiResource('/banners', AdminBannerController::class)->except(['show']);

    // Multi-Lokasi & Jadwal Mangkal
    Route::post('/locations', [LocationController::class, 'store']);
    Route::put('/locations/{spot}', [LocationController::class, 'updateSpot']);
    Route::patch('/locations/{spot}/toggle', [LocationController::class, 'toggleStatus']);
    Route::delete('/locations/{spot}', [LocationController::class, 'destroy']);

    Route::post('/settings/logo', [SettingController::class, 'updateLogo']);

    // Kelola Perjalanan (Tentang Kami)
    Route::post('/journeys', [JourneyController::class, 'store']);
    Route::put('/journeys/{journey}', [JourneyController::class, 'update']);
    Route::post('/journeys/{journey}', [JourneyController::class, 'update']);
    Route::delete('/journeys/{journey}', [JourneyController::class, 'destroy']);

    Route::get('/orders', [AdminOrderController::class, 'index']);
    Route::patch('/orders/{order}/status', [AdminOrderController::class, 'updateStatus']);

    // Kelola Ulasan Pengunjung
    Route::put('/reviews/{review}', [ReviewController::class, 'update']);
    Route::delete('/reviews/{review}', [ReviewController::class, 'destroy']);

    // Kelola Hero Tags
    Route::post('/hero-tags', [HeroTagController::class, 'store']);
    Route::put('/hero-tags/{id}', [HeroTagController::class, 'update']);
    Route::delete('/hero-tags/{id}', [HeroTagController::class, 'destroy']);

    // Khusus Super Admin (Hanya admin@perkopian.id)
    Route::middleware('super_admin')->group(function () {
        Route::get('/users', [AuthController::class, 'listAdmins']);
        Route::patch('/users/{id}/verify', [AuthController::class, 'verifyAdmin']);
        Route::patch('/users/{id}/reset-password', [AuthController::class, 'resetUserPassword']);
        Route::delete('/users/{id}', [AuthController::class, 'deleteAdmin']);
    });
});