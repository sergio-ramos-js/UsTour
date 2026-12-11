<?php

use App\Http\Controllers\Public\DriverPageController;
use App\Http\Requests\Admin\ChoferRequest;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'public/home')->name('home');

require __DIR__.'/admin.php';
require __DIR__.'/settings.php';

$reservados = implode('|', array_map(
    static fn (string $slug): string => preg_quote($slug, '/'),
    ChoferRequest::reservedSlugs(),
));

Route::get('{slug}', [DriverPageController::class, 'show'])
    ->name('drivers.show')
    ->where('slug', '^(?!'.$reservados.'$)[a-z0-9]+(?:-[a-z0-9]+)*$');
