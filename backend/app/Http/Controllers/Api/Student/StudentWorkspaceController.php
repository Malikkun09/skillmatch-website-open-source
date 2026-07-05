<?php

namespace App\Http\Controllers\Api\Student;

use App\Http\Controllers\Concerns\ResolvesStudentProfile;
use App\Http\Controllers\Controller;
use App\Http\Requests\Student\ApplyJobRequest;
use App\Http\Requests\Student\StorePortfolioItemRequest;
use App\Http\Requests\Student\SubmitQuizRequest;
use App\Http\Resources\ApplicationResource;
use App\Http\Resources\JobPostingResource;
use App\Http\Resources\LearningRoadmapResource;
use App\Http\Resources\PortfolioItemResource;
use App\Http\Resources\QuizCategoryResource;
use App\Http\Traits\ApiResponse;
use App\Models\CareerRole;
use App\Models\JobPosting;
use App\Models\PortfolioItem;
use App\Models\QuizCategory;
use App\Services\Applications\ApplicationService;
use App\Services\Matching\MatchService;
use App\Services\Portfolio\PortfolioService;
use App\Services\Quiz\QuizSubmissionService;
use App\Services\Roadmap\RoadmapService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentWorkspaceController extends Controller
{
    use ApiResponse, ResolvesStudentProfile;

    public function __construct(
        private readonly PortfolioService $portfolioService,
        private readonly QuizSubmissionService $quizSubmission,
        private readonly RoadmapService $roadmapService,
        private readonly ApplicationService $applicationService,
        private readonly MatchService $matchService,
    ) {}

    // Portfolio
    public function portfolioIndex(Request $request): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $items = $profile->portfolioItems()->orderBy('sort_order')->get();

        return $this->success(PortfolioItemResource::collection($items));
    }

    public function portfolioStore(StorePortfolioItemRequest $request): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $item = $this->portfolioService->create($profile, $request->validated());

        return $this->created(new PortfolioItemResource($item), 'Portfolio ditambahkan');
    }

    public function portfolioUpdate(StorePortfolioItemRequest $request, PortfolioItem $portfolioItem): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        if ($portfolioItem->student_profile_id !== $profile->id) {
            return $this->error('Tidak diizinkan.', 403);
        }

        $item = $this->portfolioService->update($portfolioItem, $request->validated());

        return $this->success(new PortfolioItemResource($item), 'Portfolio diperbarui');
    }

    public function portfolioDestroy(Request $request, PortfolioItem $portfolioItem): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        if ($portfolioItem->student_profile_id !== $profile->id) {
            return $this->error('Tidak diizinkan.', 403);
        }

        $portfolioItem->delete();

        return $this->success(message: 'Portfolio dihapus');
    }

    public function portfolioReorder(Request $request): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $request->validate([
            'ordered_ids' => ['required', 'array'],
            'ordered_ids.*' => ['integer', 'exists:portfolio_items,id'],
        ]);

        $this->portfolioService->reorder($profile, $request->ordered_ids);

        return $this->success(message: 'Urutan portfolio diperbarui');
    }

    // Quiz
    public function quizIndex(): JsonResponse
    {
        $quizzes = QuizCategory::where('is_active', true)->withCount('questions')->get();

        return $this->success(QuizCategoryResource::collection($quizzes));
    }

    public function quizShow(QuizCategory $quiz): JsonResponse
    {
        $quiz->load(['questions' => fn ($q) => $q->orderBy('sort_order')]);

        return $this->success(new QuizCategoryResource($quiz));
    }

    public function quizSubmit(SubmitQuizRequest $request, QuizCategory $quiz): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $attempt = $this->quizSubmission->submit(
            $profile,
            $quiz,
            $request->answers,
            $request->duration_seconds
        );

        return $this->success([
            'attempt_id' => $attempt->id,
            'score' => $attempt->score,
            'passed' => $attempt->score >= $quiz->passing_score,
            'completed_at' => $attempt->completed_at?->toIso8601String(),
        ], 'Quiz disubmit');
    }

    // Roadmap
    public function roadmapGenerate(Request $request): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $request->validate([
            'career_role_id' => ['nullable', 'exists:career_roles,id'],
            'weeks' => ['nullable', 'integer', 'min:4', 'max:12'],
        ]);

        $roleId = $request->career_role_id ?? $profile->primaryCareerTarget()?->career_role_id;

        if (! $roleId) {
            return $this->error('Pilih target karier terlebih dahulu.', 422);
        }

        $role = CareerRole::findOrFail($roleId);
        $roadmap = $this->roadmapService->generate($profile, $role, $request->integer('weeks', 6));

        return $this->created(new LearningRoadmapResource($roadmap->load('careerRole')), 'Roadmap dibuat');
    }

    public function roadmapShow(Request $request): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $roadmap = $profile->activeRoadmap()?->load('careerRole');

        if (! $roadmap) {
            return $this->error('Belum ada roadmap aktif.', 404);
        }

        return $this->success(new LearningRoadmapResource($roadmap));
    }

    public function roadmapUpdateMilestone(Request $request, int $week, int $taskIndex): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $request->validate(['completed' => ['required', 'boolean']]);

        $roadmap = $profile->activeRoadmap();

        if (! $roadmap) {
            return $this->error('Belum ada roadmap aktif.', 404);
        }

        $weekIndex = $week - 1;
        $updated = $this->roadmapService->updateMilestoneTask(
            $roadmap,
            $weekIndex,
            $taskIndex,
            $request->boolean('completed')
        );

        return $this->success(new LearningRoadmapResource($updated->load('careerRole')), 'Progress roadmap diperbarui');
    }

    // Jobs & Applications
    public function jobs(Request $request): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $jobs = JobPosting::active()
            ->with(['company', 'skillRequirements.skill'])
            ->latest()
            ->paginate($request->integer('per_page', 15));

        $jobs->getCollection()->transform(function (JobPosting $job) use ($profile) {
            $match = $this->matchService->calculateForJob($profile, $job);
            $job->match_data = $match->toArray();

            return $job;
        });

        $jobs->setCollection(
            $jobs->getCollection()->sortByDesc(fn ($job) => $job->match_data['match_percentage'])->values()
        );

        return $this->success([
            'items' => JobPostingResource::collection($jobs->items()),
            'meta' => [
                'current_page' => $jobs->currentPage(),
                'last_page' => $jobs->lastPage(),
                'per_page' => $jobs->perPage(),
                'total' => $jobs->total(),
            ],
        ]);
    }

    public function jobShow(Request $request, JobPosting $job): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $job->load(['company', 'skillRequirements.skill']);
        $match = $this->matchService->calculateForJob($profile, $job);
        $job->match_data = $match->toArray();

        return $this->success(new JobPostingResource($job));
    }

    public function apply(ApplyJobRequest $request, JobPosting $job): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $application = $this->applicationService->apply(
            $profile,
            $job,
            $request->cover_letter,
            $request->selected_portfolio_ids
        );

        return $this->created(new ApplicationResource($application), 'Lamaran terkirim');
    }

    public function applications(Request $request): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $applications = $profile->applications()
            ->with(['jobPosting.company', 'statusLogs'])
            ->latest('applied_at')
            ->get();

        return $this->success(ApplicationResource::collection($applications));
    }

    public function applicationShow(Request $request, int $applicationId): JsonResponse
    {
        $profile = $this->studentProfileOrFail($request->user());
        if ($profile instanceof JsonResponse) {
            return $profile;
        }

        $application = $profile->applications()
            ->with(['jobPosting.company', 'statusLogs'])
            ->findOrFail($applicationId);

        return $this->success(new ApplicationResource($application));
    }
}
