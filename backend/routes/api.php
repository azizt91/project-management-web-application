<?php

use App\Http\Controllers\Api\ActivityController;
use App\Http\Controllers\Api\AttachmentController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BoardController;
use App\Http\Controllers\Api\ColumnController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ExportController;
use App\Http\Controllers\Api\TimeEntryController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\SearchController;
use App\Http\Controllers\Api\SubtaskController;
use App\Http\Controllers\Api\TagController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\WorkspaceController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::get('/user', [AuthController::class, 'user']);
    Route::put('/user', [AuthController::class, 'updateProfile']);
    Route::post('/user/avatar', [AuthController::class, 'updateAvatar']);
    Route::put('/user/password', [AuthController::class, 'updatePassword']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    Route::delete('/notifications/{id}', [NotificationController::class, 'destroy']);

    // Workspaces
    Route::apiResource('workspaces', WorkspaceController::class);
    Route::get('/workspaces/{workspace}/members', [WorkspaceController::class, 'members']);
    Route::post('/workspaces/{workspace}/members', [WorkspaceController::class, 'addMember']);
    Route::delete('/workspaces/{workspace}/members/{user}', [WorkspaceController::class, 'removeMember']);
    Route::post('/workspaces/{workspace}/leave', [WorkspaceController::class, 'leave']);

    // Dashboard (per workspace)
    Route::get('/workspaces/{workspace}/dashboard/stats', [DashboardController::class, 'stats']);
    Route::get('/workspaces/{workspace}/dashboard/recent-tasks', [DashboardController::class, 'recentTasks']);

    // Search (per workspace)
    Route::get('/workspaces/{workspace}/search', [SearchController::class, 'search']);

    // Activities (per workspace)
    Route::get('/workspaces/{workspace}/activities', [ActivityController::class, 'index']);

    // Tags (per workspace)
    Route::get('/workspaces/{workspace}/tags', [TagController::class, 'index']);
    Route::post('/workspaces/{workspace}/tags', [TagController::class, 'store']);
    Route::put('/tags/{tag}', [TagController::class, 'update']);
    Route::delete('/tags/{tag}', [TagController::class, 'destroy']);

    // Projects (per workspace)
    Route::get('/workspaces/{workspace}/projects', [ProjectController::class, 'index']);
    Route::post('/workspaces/{workspace}/projects', [ProjectController::class, 'store']);
    Route::get('/projects/{project}', [ProjectController::class, 'show']);
    Route::put('/projects/{project}', [ProjectController::class, 'update']);
    Route::delete('/projects/{project}', [ProjectController::class, 'destroy']);
    Route::post('/projects/{project}/archive', [ProjectController::class, 'archive']);
    Route::post('/projects/{project}/restore', [ProjectController::class, 'restore']);

    // Boards (per project)
    Route::get('/projects/{project}/boards', [BoardController::class, 'index']);
    Route::post('/projects/{project}/boards', [BoardController::class, 'store']);
    Route::get('/boards/{board}', [BoardController::class, 'show']);
    Route::put('/boards/{board}', [BoardController::class, 'update']);
    Route::delete('/boards/{board}', [BoardController::class, 'destroy']);
    Route::get('/boards/{board}/columns', [BoardController::class, 'columns']);

    // Columns (per board)
    Route::get('/boards/{board}/columns-list', [ColumnController::class, 'index']);
    Route::post('/boards/{board}/columns', [ColumnController::class, 'store']);
    Route::get('/columns/{column}', [ColumnController::class, 'show']);
    Route::put('/columns/{column}', [ColumnController::class, 'update']);
    Route::delete('/columns/{column}', [ColumnController::class, 'destroy']);
    Route::post('/boards/{board}/columns/reorder', [ColumnController::class, 'reorder']);

    // Tasks (per column)
    Route::get('/columns/{column}/tasks', [TaskController::class, 'index']);
    Route::post('/columns/{column}/tasks', [TaskController::class, 'store']);
    Route::get('/tasks/{task}', [TaskController::class, 'show']);
    Route::put('/tasks/{task}', [TaskController::class, 'update']);
    Route::delete('/tasks/{task}', [TaskController::class, 'destroy']);
    Route::put('/tasks/{task}/move', [TaskController::class, 'move']);
    Route::post('/tasks/reorder', [TaskController::class, 'batchReorder']);
    Route::post('/tasks/{task}/tags/{tag}', [TaskController::class, 'addTag']);
    Route::delete('/tasks/{task}/tags/{tag}', [TaskController::class, 'removeTag']);
    Route::post('/tasks/{task}/duplicate', [TaskController::class, 'duplicate']);

    // Subtasks (per task)
    Route::get('/tasks/{task}/subtasks', [SubtaskController::class, 'index']);
    Route::post('/tasks/{task}/subtasks', [SubtaskController::class, 'store']);
    Route::put('/subtasks/{subtask}', [SubtaskController::class, 'update']);
    Route::post('/subtasks/{subtask}/toggle', [SubtaskController::class, 'toggle']);
    Route::delete('/subtasks/{subtask}', [SubtaskController::class, 'destroy']);
    Route::post('/tasks/{task}/subtasks/reorder', [SubtaskController::class, 'reorder']);

    // Comments (per task)
    Route::get('/tasks/{task}/comments', [CommentController::class, 'index']);
    Route::post('/tasks/{task}/comments', [CommentController::class, 'store']);
    Route::put('/comments/{comment}', [CommentController::class, 'update']);
    Route::delete('/comments/{comment}', [CommentController::class, 'destroy']);

    // Attachments (per task)
    Route::get('/tasks/{task}/attachments', [AttachmentController::class, 'index']);
    Route::post('/tasks/{task}/attachments', [AttachmentController::class, 'store']);
    Route::get('/attachments/{attachment}/download', [AttachmentController::class, 'download']);
    Route::delete('/attachments/{attachment}', [AttachmentController::class, 'destroy']);

    // Time Entries (per task)
    Route::get('/tasks/{task}/time-entries', [TimeEntryController::class, 'index']);
    Route::post('/tasks/{task}/time-entries/start', [TimeEntryController::class, 'start']);
    Route::post('/tasks/{task}/time-entries/stop', [TimeEntryController::class, 'stop']);
    Route::post('/tasks/{task}/time-entries/log', [TimeEntryController::class, 'log']);
    Route::delete('/time-entries/{timeEntry}', [TimeEntryController::class, 'destroy']);
    Route::get('/time-entries/current', [TimeEntryController::class, 'current']);

    // Export routes
    Route::prefix('export')->group(function () {
        Route::get('/boards/{board}/excel', [ExportController::class, 'boardToExcel']);
        Route::get('/boards/{board}/pdf', [ExportController::class, 'boardToPdf']);
        Route::get('/projects/{project}/excel', [ExportController::class, 'projectToExcel']);
        Route::get('/projects/{project}/pdf', [ExportController::class, 'projectToPdf']);
    });
});

