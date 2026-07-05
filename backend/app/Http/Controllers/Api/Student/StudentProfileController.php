<?php

namespace App\Http\Controllers\Api\Student;

use App\Enums\CareerTargetPriority;
use App\Http\Controllers\Concerns\ResolvesStudentProfile;
use App\Http\Controllers\Controller;
use App\Http\Requests\Student\SelfAssessSkillsRequest;
use App\Http\Requests\Student\StoreCareerTargetRequest;
use App\Http\Requests\Student\UpdateStudentProfileRequest;
use App\Http\Resources\CareerRoleResource;
use App\Http\Resources\StudentProfileResource;
use App\Http\Resources\StudentSkillResource;
use App\Http\Traits\ApiResponse;
use App\Models\CareerRole;
use App\Models\CareerTarget;
use App\Services\Matching\MatchService;
use App\Services\Profile\ProfileCompletenessService;
use App\Services\Skills\GapAnalysisService;
use App\Services\Skills\SkillScoringService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentProfileController extends Controller
{
    use ApiResponse, ResolvesStudentProfile;

    public function __construct(
        private readonly ProfileCompletenessService $profileCompleteness,
        private readonly SkillScoringService $skillScoring,
        private readonly GapAnalysisService $gapAnalysis,
        private readonly MatchService $matchService,
    ) {}

    public function show(Request $request): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $profile->load('school');

        return $this->success(new StudentProfileResource($profile));
    }

    public function update(UpdateStudentProfileRequest $request): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $profile->update($request->validated());
        $this->profileCompleteness->calculate($profile);

        return $this->success(new StudentProfileResource($profile->fresh('school')), 'Profil diperbarui');
    }

    public function onboardingStatus(Request $request): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        return $this->success([
            'onboarding_step' => $profile->onboarding_step,
            'profile_completeness' => $profile->profile_completeness,
            'has_career_target' => $profile->careerTargets()->exists(),
            'has_skills' => $profile->skills()->exists(),
            'has_portfolio' => $profile->portfolioItems()->exists(),
        ]);
    }

    public function selfAssessSkills(SelfAssessSkillsRequest $request): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $skills = [];
        foreach ($request->skills as $item) {
            $skills[] = $this->skillScoring->applySelfAssessment(
                $profile,
                $item['skill_id'],
                $item['level']
            );
        }

        $this->profileCompleteness->calculate($profile);

        return $this->success(
            StudentSkillResource::collection(collect($skills)->load('skill')),
            'Self-assessment tersimpan'
        );
    }

    public function skills(Request $request): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $skills = $profile->skills()->with('skill')->orderByDesc('final_score')->get();

        return $this->success(StudentSkillResource::collection($skills));
    }

    public function storeCareerTarget(StoreCareerTargetRequest $request): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        if ($request->priority === CareerTargetPriority::Primary->value) {
            $profile->careerTargets()
                ->where('priority', CareerTargetPriority::Primary)
                ->update(['priority' => CareerTargetPriority::Secondary]);
        }

        $target = CareerTarget::updateOrCreate(
            [
                'student_profile_id' => $profile->id,
                'career_role_id' => $request->career_role_id,
            ],
            [
                'priority' => $request->priority,
                'set_at' => now(),
            ]
        );

        $this->profileCompleteness->calculate($profile);

        return $this->created([
            'career_target' => $target->load('careerRole'),
        ], 'Target karier disimpan');
    }

    public function skillGap(Request $request): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $target = $profile->primaryCareerTarget();

        if (! $target) {
            return $this->error('Belum ada target karier utama. Pilih target karier terlebih dahulu.', 422);
        }

        return $this->success($this->gapAnalysis->analyze($profile, $target->careerRole));
    }

    public function roleRecommendations(Request $request): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $roles = CareerRole::where('is_active', true)->with('skillRequirements.skill')->get();

        $recommendations = $roles->map(function (CareerRole $role) use ($profile) {
            $match = $this->matchService->calculateForCareerRole($profile, $role);
            $this->matchService->cacheCareerRoleMatch($profile, $role, $match);

            return [
                'role' => new CareerRoleResource($role),
                'match' => $match->toArray(),
            ];
        })
            ->sortByDesc(fn ($item) => $item['match']['match_percentage'])
            ->take(5)
            ->values();

        return $this->success($recommendations);
    }
}
