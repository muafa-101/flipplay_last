<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CreatorStudioController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserCollectionController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| FlipPlay REST API Routes (Modul 4 + Modul 5 + Modul 6)
|--------------------------------------------------------------------------
*/

// Public Authentication Routes (both /api/* and /api/auth/* supported)
Route::post('register', [AuthController::class, 'register']);
Route::post('login', [AuthController::class, 'login']);

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
});

// Public Media Catalog Routes
Route::get('media', [MediaController::class, 'index']);
Route::get('media/{medium}', [MediaController::class, 'show']);

// Protected Routes (Requires valid JWT Bearer Token)
Route::middleware('jwt.auth')->group(function () {
    // Authenticated User Session & Profile
    Route::post('logout', [AuthController::class, 'logout']);
    Route::post('refresh', [AuthController::class, 'refresh']);
    Route::get('me', [AuthController::class, 'me']);

    Route::prefix('auth')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::post('refresh', [AuthController::class, 'refresh']);
        Route::get('me', [AuthController::class, 'me']);
    });

    // User Endpoints
    Route::get('users', [UserController::class, 'index']);
    Route::get('users/{user}', [UserController::class, 'show']);

    // User Media Collection (Many-to-Many Attach & Detach, owner only)
    Route::prefix('users/{user}/collection')->group(function () {
        Route::get('/', [UserCollectionController::class, 'index']);
        Route::post('/', [UserCollectionController::class, 'store']);
        Route::delete('/{medium}', [UserCollectionController::class, 'destroy']);
    });

    // Creator-only Routes (Requires JWT + 'creator' role)
    Route::middleware('role:creator')->group(function () {
        // Creator Studio CRUD & Asset Upload
        Route::prefix('creator-studio')->group(function () {
            Route::get('media', [CreatorStudioController::class, 'index']);
            Route::post('media', [CreatorStudioController::class, 'store']);
            Route::get('media/{medium}', [CreatorStudioController::class, 'show']);
            Route::match(['put', 'patch'], 'media/{medium}', [CreatorStudioController::class, 'update']);
            Route::delete('media/{medium}', [CreatorStudioController::class, 'destroy']);
            Route::post('media/{medium}/thumbnail', [CreatorStudioController::class, 'uploadThumbnail']);
        });

        // Legacy Module 4 write routes restricted to creator role
        Route::post('media', [MediaController::class, 'store']);
        Route::match(['put', 'patch'], 'media/{medium}', [MediaController::class, 'update']);
        Route::delete('media/{medium}', [MediaController::class, 'destroy']);
    });
});
