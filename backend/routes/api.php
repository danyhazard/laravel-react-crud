<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\PermissionController;
use App\Http\Controllers\Api\UserController;

Route::prefix('v1')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/register', [AuthController::class, 'register']);

    Route::middleware('auth:sanctum')->group(function () {
        
        Route::post('/logout', [AuthController::class, 'logout']);


        Route::get('/me', function () {
            $user = auth()->user();

            return response()->json([
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->roles->pluck('name'),
                'permissions' => $user->permissions()->pluck('name'),
            ]);
        })->middleware('can:dashboard.view');


        Route::get('/dashboard', [DashboardController::class, 'index'])
            ->middleware('can:dashboard.view');

        Route::middleware('can:products.view')->group(function () {
            Route::get('/products', [ProductController::class, 'index']);
            Route::get('/products/{product}', [ProductController::class, 'show']);
        });

        Route::post('/products', [ProductController::class, 'store'])
            ->middleware('can:products.create');

        Route::put('/products/{product}', [ProductController::class, 'update'])
            ->middleware('can:products.update');

        Route::delete('/products/{product}', [ProductController::class, 'destroy'])
            ->middleware('can:products.delete');

        // Role & Permission Management Routes
        Route::middleware('can:users.manage')->group(function () {
            // Roles
            Route::get('/roles', [RoleController::class, 'index']);
            Route::post('/roles', [RoleController::class, 'store']);
            Route::get('/roles/{role}', [RoleController::class, 'show']);
            Route::put('/roles/{role}', [RoleController::class, 'update']);
            Route::delete('/roles/{role}', [RoleController::class, 'destroy']);
            Route::post('/roles/{role}/permissions', [RoleController::class, 'assignPermissions']);

            // Permissions
            Route::get('/permissions', [PermissionController::class, 'index']);
            Route::post('/permissions', [PermissionController::class, 'store']);
            Route::get('/permissions/{permission}', [PermissionController::class, 'show']);
            Route::put('/permissions/{permission}', [PermissionController::class, 'update']);
            Route::delete('/permissions/{permission}', [PermissionController::class, 'destroy']);

            // Users Management
            Route::get('/users', [UserController::class, 'index']);
            Route::post('/users', [UserController::class, 'store']);
            Route::get('/users/{user}', [UserController::class, 'show']);
            Route::put('/users/{user}', [UserController::class, 'update']);
            Route::delete('/users/{user}', [UserController::class, 'destroy']);
            Route::post('/users/{user}/roles', [UserController::class, 'assignRoles']);
            Route::post('/users/{user}/permissions', [UserController::class, 'assignPermissions']);
        });
    });
});
