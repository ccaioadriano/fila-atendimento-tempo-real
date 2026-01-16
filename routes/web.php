<?php

use App\Http\Controllers\Attendant\DashboardController;
use App\Http\Controllers\Client\QueueController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

// Rotas do Cliente
Route::prefix('queue')->name('queue.')->group(function () {
    Route::get('/join', [QueueController::class, 'join'])->name('join');
    Route::post('/join', [QueueController::class, 'store'])->name('store');
    Route::get('/status/{queueEntry}', [QueueController::class, 'status'])->name('status');
});

// Rotas do Atendente
Route::prefix('attendant')->name('attendant.')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::post('/call-next', [DashboardController::class, 'callNext'])->name('call-next');
    Route::post('/finish/{queueEntry}', [DashboardController::class, 'finish'])->name('finish');
});
