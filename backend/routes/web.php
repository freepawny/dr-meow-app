<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'service' => 'DR. MEOWW API',
        'status' => 'ok',
        'health' => '/api/v1/health',
    ]);
});
