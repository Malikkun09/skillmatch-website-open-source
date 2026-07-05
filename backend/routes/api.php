<?php

use App\Http\Controllers\Api\Admin\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Api\Company\CompanyController;
use App\Http\Controllers\Api\PublicProfileController;
use App\Http\Controllers\Api\School\SchoolAdminController;
use App\Http\Controllers\Api\Student\StudentProfileController;
use App\Http\Controllers\Api\Student\StudentWorkspaceController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', fn () => response()->json([
        'success' => true,
        'message' => 'SkillMatch API is running',
        'timestamp' => now()->toIso8601String(),
    ]));

    // Public
    Route::get('/skills', [CatalogController::class, 'skills']);
    Route::get('/career-roles', [CatalogController::class, 'careerRoles']);
    Route::get('/career-roles/{careerRole}', [CatalogController::class, 'careerRoleShow']);
    Route::get('/u/{username}', [PublicProfileController::class, 'show']);

    // Auth (rate limited)
    Route::middleware('throttle:auth')->group(function () {
        Route::post('/auth/register', [AuthController::class, 'register']);
        Route::post('/auth/login', [AuthController::class, 'login']);
    });

    Route::middleware(['auth:sanctum', 'active'])->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        // Student
        Route::middleware('role:student')->prefix('student')->group(function () {
            Route::get('/profile', [StudentProfileController::class, 'show']);
            Route::put('/profile', [StudentProfileController::class, 'update']);
            Route::get('/onboarding-status', [StudentProfileController::class, 'onboardingStatus']);
            Route::put('/skills/self-assess', [StudentProfileController::class, 'selfAssessSkills']);
            Route::get('/skills', [StudentProfileController::class, 'skills']);
            Route::post('/career-targets', [StudentProfileController::class, 'storeCareerTarget']);
            Route::get('/skill-gap', [StudentProfileController::class, 'skillGap']);
            Route::get('/role-recommendations', [StudentProfileController::class, 'roleRecommendations']);

            Route::get('/portfolio', [StudentWorkspaceController::class, 'portfolioIndex']);
            Route::post('/portfolio', [StudentWorkspaceController::class, 'portfolioStore']);
            Route::put('/portfolio/reorder', [StudentWorkspaceController::class, 'portfolioReorder']);
            Route::put('/portfolio/{portfolioItem}', [StudentWorkspaceController::class, 'portfolioUpdate']);
            Route::delete('/portfolio/{portfolioItem}', [StudentWorkspaceController::class, 'portfolioDestroy']);

            Route::get('/quizzes', [StudentWorkspaceController::class, 'quizIndex']);
            Route::get('/quizzes/{quiz}', [StudentWorkspaceController::class, 'quizShow']);
            Route::post('/quizzes/{quiz}/submit', [StudentWorkspaceController::class, 'quizSubmit']);

            Route::post('/roadmap/generate', [StudentWorkspaceController::class, 'roadmapGenerate']);
            Route::get('/roadmap', [StudentWorkspaceController::class, 'roadmapShow']);
            Route::put('/roadmap/milestones/{week}/tasks/{taskIndex}', [StudentWorkspaceController::class, 'roadmapUpdateMilestone']);

            Route::get('/jobs', [StudentWorkspaceController::class, 'jobs']);
            Route::get('/jobs/{job}', [StudentWorkspaceController::class, 'jobShow']);
            Route::post('/jobs/{job}/apply', [StudentWorkspaceController::class, 'apply']);

            Route::get('/applications', [StudentWorkspaceController::class, 'applications']);
            Route::get('/applications/{applicationId}', [StudentWorkspaceController::class, 'applicationShow']);
        });

        // Company / Recruiter
        Route::middleware('role:company')->prefix('company')->group(function () {
            Route::get('/profile', [CompanyController::class, 'profile']);
            Route::put('/profile', [CompanyController::class, 'updateProfile']);
            Route::get('/jobs', [CompanyController::class, 'jobs']);
            Route::post('/jobs', [CompanyController::class, 'storeJob']);
            Route::get('/jobs/{job}/applications', [CompanyController::class, 'jobApplications']);
            Route::put('/applications/{application}/status', [CompanyController::class, 'updateApplicationStatus']);
        });

        // School Admin
        Route::middleware('role:school_admin')->prefix('school')->group(function () {
            Route::get('/students', [SchoolAdminController::class, 'students']);
            Route::get('/students/{student}/readiness', [SchoolAdminController::class, 'studentReadiness']);
            Route::get('/analytics', [SchoolAdminController::class, 'analytics']);
        });

        // Super Admin
        Route::middleware('role:super_admin')->prefix('admin')->group(function () {
            Route::get('/dashboard', [AdminController::class, 'dashboard']);
            Route::put('/companies/{company}/verify', [AdminController::class, 'verifyCompany']);
            Route::put('/users/{user}/active', [AdminController::class, 'toggleUserActive']);
        });
    });
});
