<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;
use App\Models\Company;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    use ApiResponse;

    public function dashboard(): JsonResponse
    {
        return $this->success([
            'users' => User::count(),
            'students' => User::whereHas('role', fn ($q) => $q->where('slug', 'student'))->count(),
            'companies' => Company::count(),
            'verified_companies' => Company::where('is_verified', true)->count(),
            'active_jobs' => \App\Models\JobPosting::active()->count(),
            'applications' => \App\Models\Application::count(),
        ]);
    }

    public function verifyCompany(Company $company): JsonResponse
    {
        $company->update([
            'is_verified' => true,
            'verified_at' => now(),
        ]);

        return $this->success([
            'id' => $company->id,
            'name' => $company->name,
            'is_verified' => true,
        ], 'Perusahaan terverifikasi');
    }

    public function toggleUserActive(Request $request, User $user): JsonResponse
    {
        $request->validate(['is_active' => ['required', 'boolean']]);

        $user->update(['is_active' => $request->boolean('is_active')]);

        return $this->success([
            'id' => $user->id,
            'is_active' => $user->is_active,
        ], 'Status user diperbarui');
    }
}
