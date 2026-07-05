<?php

namespace App\Http\Controllers\Api\School;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;
use App\Models\StudentProfile;
use App\Services\Profile\ProfileCompletenessService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SchoolAdminController extends Controller
{
    use ApiResponse;

    public function __construct(
        private readonly ProfileCompletenessService $profileCompleteness,
    ) {}

    public function students(Request $request): JsonResponse
    {
        $admin = $request->user()->schoolAdminProfile;

        if (! $admin) {
            return $this->error('Profil admin sekolah belum tersedia.', 404);
        }

        $students = StudentProfile::where('school_id', $admin->school_id)
            ->with('user')
            ->withCount(['portfolioItems', 'applications'])
            ->orderByDesc('profile_completeness')
            ->paginate($request->integer('per_page', 20));

        return $this->success([
            'items' => $students->map(fn (StudentProfile $s) => [
                'id' => $s->id,
                'name' => $s->user?->name,
                'jurusan' => $s->jurusan,
                'kelas' => $s->kelas,
                'profile_completeness' => $s->profile_completeness,
                'portfolio_count' => $s->portfolio_items_count,
                'application_count' => $s->applications_count,
            ]),
            'meta' => [
                'current_page' => $students->currentPage(),
                'last_page' => $students->lastPage(),
                'total' => $students->total(),
            ],
        ]);
    }

    public function studentReadiness(Request $request, StudentProfile $student): JsonResponse
    {
        $admin = $request->user()->schoolAdminProfile;

        if (! $admin || $student->school_id !== $admin->school_id) {
            return $this->error('Tidak diizinkan.', 403);
        }

        $student->load(['skills.skill', 'careerTargets.careerRole', 'applications']);

        return $this->success([
            'student' => [
                'id' => $student->id,
                'name' => $student->user?->name,
                'jurusan' => $student->jurusan,
                'profile_completeness' => $student->profile_completeness,
            ],
            'career_targets' => $student->careerTargets->map(fn ($t) => [
                'role' => $t->careerRole->name,
                'priority' => $t->priority,
            ]),
            'top_skills' => $student->skills->sortByDesc('final_score')->take(5)->values()->map(fn ($s) => [
                'skill' => $s->skill->name,
                'final_score' => $s->final_score,
                'level' => $s->level,
            ]),
            'applications' => $student->applications->count(),
        ]);
    }

    public function analytics(Request $request): JsonResponse
    {
        $admin = $request->user()->schoolAdminProfile;

        if (! $admin) {
            return $this->error('Profil admin sekolah belum tersedia.', 404);
        }

        $students = StudentProfile::where('school_id', $admin->school_id);

        return $this->success([
            'total_students' => (clone $students)->count(),
            'avg_profile_completeness' => (int) round((clone $students)->avg('profile_completeness') ?? 0),
            'ready_for_internship' => (clone $students)->where('profile_completeness', '>=', 70)->count(),
            'with_portfolio' => (clone $students)->whereHas('portfolioItems')->count(),
        ]);
    }
}
