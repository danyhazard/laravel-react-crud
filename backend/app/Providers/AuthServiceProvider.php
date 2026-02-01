<?php

namespace App\Providers;

use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;

class AuthServiceProvider extends ServiceProvider
{
    public function boot()
    {
        Gate::define('products.view', function ($user) {
            return $user->hasPermission('products.view');
        });

        Gate::define('products.create', function ($user) {
            return $user->hasPermission('products.create');
        });

        Gate::define('products.update', function ($user) {
            return $user->hasPermission('products.update');
        });

        Gate::define('products.delete', function ($user) {
            return $user->hasPermission('products.delete');
        });

        Gate::define('dashboard.view', function ($user) {
            return $user->hasPermission('dashboard.view');
        });

        Gate::define('users.manage', function ($user) {
            return $user->hasPermission('users.manage');
        });
    }
}
