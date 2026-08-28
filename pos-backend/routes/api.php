<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\StockController;
use App\Http\Controllers\UserController;

// Public routes
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Cashier + Manager + Admin
    Route::middleware('role:cashier,manager,admin')->group(function () {
        Route::get('/products/lookup', [ProductController::class, 'lookup']);
        Route::apiResource('transactions', TransactionController::class)->only(['index', 'store', 'show']);
    });

    // Manager + Admin only
    Route::middleware('role:manager,admin')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'summary']);
        Route::apiResource('products', ProductController::class);
        Route::post('/stock/in', [StockController::class, 'stockIn']);
        Route::post('/stock/opname', [StockController::class, 'opname']);
        Route::get('/stock/logs', [StockController::class, 'logs']);
    });

    // Admin only
    Route::middleware('role:admin')->group(function () {
        Route::apiResource('users', UserController::class);
    });
});
