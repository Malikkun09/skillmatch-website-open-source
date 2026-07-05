<?php

namespace App\Http\Controllers\Api\Company;

use App\Enums\ApplicationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Company\StoreJobPostingRequest;
use App\Http\Requests\Company\UpdateApplicationStatusRequest;
use App\Http\Resources\ApplicationResource;
use App\Http\Resources\CompanyResource;
use App\Http\Resources\JobPostingResource;
use App\Http\Traits\ApiResponse;
use App\Models\Application;
use App\Models\JobPosting;
use App\Services\Applications\ApplicationService;
use App\Services\Matching\MatchService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CompanyController extends Controller
{
    use ApiResponse;

    public function __construct(
        private readonly ApplicationService $applicationService,
        private readonly MatchService $matchService,
    ) {}

    public function profile(Request $request): JsonResponse
    {
        $company = $request->user()->company;

        if (! $company) {
            return $this->error('Profil perusahaan belum tersedia.', 404);
        }

        return $this->success(new CompanyResource($company));
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $company = $request->user()->company;

        if (! $company) {
            return $this->error('Profil perusahaan belum tersedia.', 404);
        }

        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'industry' => ['nullable', 'string', 'max:100'],
            'size' => ['nullable', 'string', 'max:50'],
            'city' => ['nullable', 'string', 'max:100'],
            'province' => ['nullable', 'string', 'max:100'],
            'logo_url' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
        ]);

        $company->update($data);

        return $this->success(new CompanyResource($company->fresh()), 'Profil perusahaan diperbarui');
    }

    public function jobs(Request $request): JsonResponse
    {
        $company = $request->user()->company;

        if (! $company) {
            return $this->error('Profil perusahaan belum tersedia.', 404);
        }

        $jobs = $company->jobPostings()
            ->with('skillRequirements.skill')
            ->withCount('applications')
            ->latest()
            ->get();

        return $this->success(JobPostingResource::collection($jobs));
    }

    public function storeJob(StoreJobPostingRequest $request): JsonResponse
    {
        $company = $request->user()->company;

        if (! $company) {
            return $this->error('Profil perusahaan belum tersedia.', 404);
        }

        $job = DB::transaction(function () use ($request, $company) {
            $job = $company->jobPostings()->create($request->safe()->except('skills'));

            foreach ($request->input('skills', []) as $skill) {
                $job->skillRequirements()->create([
                    'skill_id' => $skill['skill_id'],
                    'min_level' => $skill['min_level'],
                    'weight' => $skill['weight'] ?? 5,
                    'is_critical' => $skill['is_critical'] ?? false,
                ]);
            }

            return $job;
        });

        return $this->created(
            new JobPostingResource($job->load('skillRequirements.skill')),
            'Lowongan dibuat'
        );
    }

    public function jobApplications(Request $request, JobPosting $job): JsonResponse
    {
        $company = $request->user()->company;

        if (! $company || $job->company_id !== $company->id) {
            return $this->error('Tidak diizinkan.', 403);
        }

        $applications = $job->applications()
            ->with(['studentProfile.user', 'studentProfile.skills.skill', 'statusLogs'])
            ->orderByDesc('match_score')
            ->get();

        return $this->success(ApplicationResource::collection($applications));
    }

    public function updateApplicationStatus(
        UpdateApplicationStatusRequest $request,
        Application $application,
    ): JsonResponse {
        $company = $request->user()->company;

        if (! $company || $application->jobPosting->company_id !== $company->id) {
            return $this->error('Tidak diizinkan.', 403);
        }

        $updated = $this->applicationService->updateStatus(
            $application,
            $request->enum('status', ApplicationStatus::class),
            $request->user()->id,
            $request->note
        );

        return $this->success(new ApplicationResource($updated), 'Status lamaran diperbarui');
    }
}
