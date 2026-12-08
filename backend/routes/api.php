<?php

use App\Http\Controllers\Api\V1\Admin;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Learner\DashboardController;
use App\Http\Controllers\Api\V1\Learner\EnrollmentController;
use App\Http\Controllers\Api\V1\Learner\LearningController;
use App\Http\Controllers\Api\V1\Learner\OrderController;
use App\Http\Controllers\Api\V1\Learner\PaymentController;
use App\Http\Controllers\Api\V1\Learner\ResourceController;
use App\Http\Controllers\Api\V1\Public;
use App\Http\Resources\Api\V1\UserResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', fn () => response()->json(['success' => true, 'message' => 'OK']));

    Route::prefix('public')->name('public.')->group(function () {
        Route::get('/profile', [Public\PortfolioController::class, 'profile'])->name('profile');
        Route::get('/skills', [Public\PortfolioController::class, 'skills'])->name('skills');
        Route::get('/technologies', [Public\PortfolioController::class, 'technologies'])->name('technologies');
        Route::get('/experiences', [Public\PortfolioController::class, 'experiences'])->name('experiences');
        Route::get('/educations', [Public\PortfolioController::class, 'educations'])->name('educations');
        Route::get('/social-links', [Public\PortfolioController::class, 'socialLinks'])->name('social-links');
        Route::get('/settings', [Public\PortfolioController::class, 'settings'])->name('settings');
        Route::post('/contact', [Public\PortfolioController::class, 'contact'])->middleware('throttle:5,1')->name('contact');
        Route::get('/projects', [Public\ProjectController::class, 'index'])->name('projects.index');
        Route::get('/projects/{slug}', [Public\ProjectController::class, 'show'])->name('projects.show');

        Route::get('/blog/categories', [Public\BlogController::class, 'categories'])->name('blog.categories');
        Route::get('/blog/tags', [Public\BlogController::class, 'tags'])->name('blog.tags');
        Route::get('/blog', [Public\BlogController::class, 'index'])->name('blog.index');
        Route::get('/blog/{slug}', [Public\BlogController::class, 'show'])->name('blog.show');

        Route::get('/course-categories', [Public\CourseController::class, 'categories'])->name('course-categories');
        Route::get('/courses', [Public\CourseController::class, 'index'])->name('courses.index');
        Route::get('/courses/{slug}', [Public\CourseController::class, 'show'])->name('courses.show');
    });

    Route::prefix('auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1');
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:3,1');
        Route::post('/reset-password', [AuthController::class, 'resetPassword']);

        Route::middleware('auth:sanctum')->group(function () {
            Route::post('/logout', [AuthController::class, 'logout']);
            Route::get('/me', [AuthController::class, 'me']);
        });
    });

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/user', fn (Request $request) => new UserResource($request->user()));

        Route::prefix('admin')->middleware('role:admin')->group(function () {
            Route::get('/dashboard', fn () => response()->json([
                'success' => true,
                'message' => 'Admin dashboard.',
                'data' => [],
            ]));

            Route::get('/profile', [Admin\ProfileController::class, 'show']);
            Route::put('/profile', [Admin\ProfileController::class, 'update']);
            Route::apiResource('skills', Admin\SkillController::class)->except('show');
            Route::apiResource('technologies', Admin\TechnologyController::class)->except('show');
            Route::apiResource('experiences', Admin\ExperienceController::class)->except('show');
            Route::apiResource('educations', Admin\EducationController::class)->except('show');
            Route::apiResource('social-links', Admin\SocialLinkController::class)
                ->except('show')
                ->parameters(['social-links' => 'socialLink']);
            Route::apiResource('projects', Admin\ProjectController::class);
            Route::apiResource('blog-categories', Admin\BlogCategoryController::class)
                ->parameters(['blog-categories' => 'blogCategory']);
            Route::apiResource('tags', Admin\TagController::class);
            Route::apiResource('posts', Admin\PostController::class);
            Route::apiResource('course-categories', Admin\CourseCategoryController::class)
                ->parameters(['course-categories' => 'courseCategory']);
            Route::apiResource('courses', Admin\CourseController::class);
            Route::apiResource('course-sections', Admin\CourseSectionController::class)
                ->except('show')
                ->parameters(['course-sections' => 'courseSection']);
            Route::apiResource('lessons', Admin\LessonController::class)->except('show');
            Route::get('lesson-resources', [Admin\LessonMaterialController::class, 'index']);
            Route::post('lesson-resources', [Admin\LessonMaterialController::class, 'store']);
            Route::put('lesson-resources/{lessonResource}', [Admin\LessonMaterialController::class, 'update']);
            Route::delete('lesson-resources/{lessonResource}', [Admin\LessonMaterialController::class, 'destroy']);
            Route::get('orders', [Admin\OrderController::class, 'index']);
            Route::get('orders/{order}', [Admin\OrderController::class, 'show']);
            Route::get('payments', [Admin\PaymentController::class, 'index']);
            Route::get('payments/{payment}', [Admin\PaymentController::class, 'show']);
            Route::post('payments/{payment}/approve', [Admin\PaymentController::class, 'approve']);
            Route::post('payments/{payment}/reject', [Admin\PaymentController::class, 'reject']);
            Route::get('messages', [Admin\ContactMessageController::class, 'index']);
            Route::put('messages/{message}', [Admin\ContactMessageController::class, 'update']);
            Route::delete('messages/{message}', [Admin\ContactMessageController::class, 'destroy']);
            Route::get('media', [Admin\MediaController::class, 'index']);
            Route::post('media', [Admin\MediaController::class, 'store']);
            Route::delete('media/{media}', [Admin\MediaController::class, 'destroy']);
        });

        Route::prefix('learner')->middleware('role:learner')->group(function () {
            Route::get('/dashboard', [DashboardController::class, 'index']);

            Route::get('/orders', [OrderController::class, 'index']);
            Route::post('/orders', [OrderController::class, 'store']);
            Route::get('/orders/{order}', [OrderController::class, 'show']);
            Route::post('/orders/{order}/payments', [PaymentController::class, 'store']);
            Route::get('/payments', [PaymentController::class, 'index']);
            Route::get('/payments/{payment}', [PaymentController::class, 'show']);

            Route::get('/enrollments', [EnrollmentController::class, 'index']);
            Route::post('/enrollments', [EnrollmentController::class, 'store']);
            Route::get('/courses/{course}/learn', [LearningController::class, 'show']);
            Route::post('/lessons/{lesson}/progress', [LearningController::class, 'updateProgress']);
            Route::get('/resources/{lessonResource}/download', [ResourceController::class, 'download']);
        });
    });
});
