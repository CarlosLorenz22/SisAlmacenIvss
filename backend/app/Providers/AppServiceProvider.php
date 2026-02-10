<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Fix para constantes OCI8 en namespace
        if (!defined('Yajra\Pdo\OCI_DEFAULT')) {
            define('Yajra\Pdo\OCI_DEFAULT', defined('OCI_DEFAULT') ? OCI_DEFAULT : 0);
        }
        if (!defined('Yajra\Pdo\OCI_COMMIT_ON_SUCCESS')) {
            define('Yajra\Pdo\OCI_COMMIT_ON_SUCCESS', defined('OCI_COMMIT_ON_SUCCESS') ? OCI_COMMIT_ON_SUCCESS : 32);
        }
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
