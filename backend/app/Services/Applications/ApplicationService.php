<?php

namespace App\Services\Applications;

use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\ApplicationStatusLog;
use App\Models\JobPosting;
use App\Models\StudentProfile;
use App\Services\Matching\MatchService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ApplicationService
{
    public function __construct(
        private readonly MatchService $matchService,
    ) {}

    public function apply(
        StudentProfile $student,
        JobPosting $job,
        ?string $coverLetter = null,
        ?array $portfolioIds = null,
    ): Application {
        if ($job->status->value !== 'active') {
            throw ValidationException::withMessages([
                'job' => ['Lowongan tidak aktif.'],
            ]);
        }

        if ($job->deadline && $job->deadline->isPast()) {
            throw ValidationException::withMessages([
                'job' => ['Lowongan sudah ditutup.'],
            ]);
        }

        if (Application::where('student_profile_id', $student->id)
            ->where('job_posting_id', $job->id)
            ->exists()) {
            throw ValidationException::withMessages([
                'job' => ['Kamu sudah melamar posisi ini.'],
            ]);
        }

        $match = $this->matchService->calculateForJob($student, $job);

        if (! $match->canApply) {
            throw ValidationException::withMessages([
                'match' => ['Match score terlalu rendah untuk melamar. Tingkatkan skill terlebih dahulu.'],
            ]);
        }

        return DB::transaction(function () use ($student, $job, $coverLetter, $portfolioIds, $match) {
            $application = Application::create([
                'student_profile_id' => $student->id,
                'job_posting_id' => $job->id,
                'match_score' => $match->percentage,
                'match_explanation' => $match->toArray(),
                'cover_letter' => $coverLetter,
                'selected_portfolio_ids' => $portfolioIds,
                'status' => ApplicationStatus::Pending,
                'applied_at' => now(),
            ]);

            ApplicationStatusLog::create([
                'application_id' => $application->id,
                'status' => ApplicationStatus::Pending->value,
                'note' => 'Lamaran dikirim',
                'changed_by_user_id' => $student->user_id,
            ]);

            $this->matchService->cacheJobMatch($student, $job, $match);

            return $application->load(['jobPosting.company', 'statusLogs']);
        });
    }

    public function updateStatus(
        Application $application,
        ApplicationStatus $status,
        int $changedByUserId,
        ?string $note = null,
    ): Application {
        return DB::transaction(function () use ($application, $status, $changedByUserId, $note) {
            $application->update(['status' => $status]);

            ApplicationStatusLog::create([
                'application_id' => $application->id,
                'status' => $status->value,
                'note' => $note,
                'changed_by_user_id' => $changedByUserId,
            ]);

            return $application->fresh(['statusLogs', 'studentProfile.user', 'jobPosting']);
        });
    }
}
