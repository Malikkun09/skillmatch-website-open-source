<?php

namespace App\Services\Matching;

use App\Enums\SkillMatchStatus;
use App\Models\CareerRole;
use App\Models\JobPosting;
use App\Models\JobSkillRequirement;
use App\Models\MatchExplanation;
use App\Models\PortfolioItem;
use App\Models\RoleSkillRequirement;
use App\Models\StudentProfile;
use Illuminate\Support\Collection;

class MatchService
{
    public function calculateForJob(StudentProfile $student, JobPosting $job): MatchResult
    {
        $job->loadMissing(['skillRequirements.skill', 'company']);

        return $this->calculate(
            $student,
            $job->skillRequirements,
            fn (JobSkillRequirement $req) => $req->requiredScore(),
            fn (JobSkillRequirement $req) => $req->is_critical,
            fn (JobSkillRequirement $req) => $req->skill->name,
            fn (JobSkillRequirement $req) => $req->skill_id,
            fn (JobSkillRequirement $req) => $req->weight,
            relatedJurusan: null,
            locationCity: $job->city,
            locationProvince: $job->province,
            requiredSkillIds: $job->skillRequirements->pluck('skill_id'),
        );
    }

    public function calculateForCareerRole(StudentProfile $student, CareerRole $role): MatchResult
    {
        $role->loadMissing('skillRequirements.skill');

        return $this->calculate(
            $student,
            $role->skillRequirements,
            fn (RoleSkillRequirement $req) => $req->requiredScore(),
            fn (RoleSkillRequirement $req) => $req->is_critical,
            fn (RoleSkillRequirement $req) => $req->skill->name,
            fn (RoleSkillRequirement $req) => $req->skill_id,
            fn (RoleSkillRequirement $req) => $req->weight,
            relatedJurusan: $role->related_jurusan ?? [],
            locationCity: null,
            locationProvince: null,
            requiredSkillIds: $role->skillRequirements->pluck('skill_id'),
        );
    }

    public function cacheJobMatch(StudentProfile $student, JobPosting $job, MatchResult $result): MatchExplanation
    {
        return MatchExplanation::updateOrCreate(
            [
                'student_profile_id' => $student->id,
                'job_posting_id' => $job->id,
            ],
            [
                'career_role_id' => null,
                'match_percentage' => $result->percentage,
                'breakdown' => $result->breakdown,
                'recommendation_text' => $result->recommendation,
                'calculated_at' => now(),
            ]
        );
    }

    public function cacheCareerRoleMatch(StudentProfile $student, CareerRole $role, MatchResult $result): MatchExplanation
    {
        return MatchExplanation::updateOrCreate(
            [
                'student_profile_id' => $student->id,
                'career_role_id' => $role->id,
                'job_posting_id' => null,
            ],
            [
                'match_percentage' => $result->percentage,
                'breakdown' => $result->breakdown,
                'recommendation_text' => $result->recommendation,
                'calculated_at' => now(),
            ]
        );
    }

    /**
     * @param  Collection<int, JobSkillRequirement|RoleSkillRequirement>  $requirements
     */
    private function calculate(
        StudentProfile $student,
        Collection $requirements,
        callable $requiredScoreFn,
        callable $isCriticalFn,
        callable $skillNameFn,
        callable $skillIdFn,
        callable $weightFn,
        ?array $relatedJurusan,
        ?string $locationCity,
        ?string $locationProvince,
        Collection $requiredSkillIds,
    ): MatchResult {
        $student->loadMissing('skills.skill');

        $skillBreakdown = [];
        $totalWeight = 0;
        $weightedScore = 0;
        $hasCriticalGap = false;

        foreach ($requirements as $req) {
            $skillId = $skillIdFn($req);
            $userScore = $student->getSkillScore($skillId);
            $required = $requiredScoreFn($req);
            $weight = $weightFn($req);

            $weightedScore += ($userScore / 100) * $weight;
            $totalWeight += $weight;

            $status = match (true) {
                $userScore >= $required => SkillMatchStatus::Met,
                $userScore >= ($required * 0.6) => SkillMatchStatus::Partial,
                default => SkillMatchStatus::Gap,
            };

            if ($isCriticalFn($req) && $status === SkillMatchStatus::Gap) {
                $hasCriticalGap = true;
            }

            $skillBreakdown[] = [
                'skill_id' => $skillId,
                'skill' => $skillNameFn($req),
                'required' => $required,
                'user_score' => $userScore,
                'status' => $status->value,
                'is_critical' => $isCriticalFn($req),
            ];
        }

        $baseMatch = $totalWeight > 0 ? ($weightedScore / $totalWeight) * 100 : 0;

        $bonuses = [];
        $bonusTotal = 0;

        if ($locationCity && $student->city && $student->city === $locationCity) {
            $bonuses[] = ['type' => 'location', 'points' => 5, 'label' => 'Lokasi sama'];
            $bonusTotal += 5;
        } elseif ($locationProvince && $student->province && $student->province === $locationProvince) {
            $bonuses[] = ['type' => 'location', 'points' => 3, 'label' => 'Provinsi sama'];
            $bonusTotal += 3;
        }

        if ($relatedJurusan && $student->jurusan && in_array($student->jurusan, $relatedJurusan, true)) {
            $bonuses[] = ['type' => 'jurusan', 'points' => 5, 'label' => 'Jurusan relevan'];
            $bonusTotal += 5;
        }

        if ($this->hasMatchingProject($student, $requiredSkillIds)) {
            $bonuses[] = ['type' => 'portfolio', 'points' => 5, 'label' => 'Project relevan'];
            $bonusTotal += 5;
        }

        $penalties = [];
        $penaltyTotal = 0;

        if ($hasCriticalGap) {
            $penalties[] = ['type' => 'critical_gap', 'points' => 10, 'label' => 'Skill kritis belum terpenuhi'];
            $penaltyTotal += 10;
        }

        if ($student->portfolioItems()->count() === 0) {
            $penalties[] = ['type' => 'no_portfolio', 'points' => 5, 'label' => 'Belum ada portfolio'];
            $penaltyTotal += 5;
        }

        if ($student->profile_completeness < 70) {
            $penalties[] = ['type' => 'incomplete_profile', 'points' => 5, 'label' => 'Profil belum lengkap'];
            $penaltyTotal += 5;
        }

        $finalMatch = (int) round(max(0, min(100, $baseMatch + $bonusTotal - $penaltyTotal)));

        $breakdown = [
            'skills' => $skillBreakdown,
            'bonuses' => $bonuses,
            'penalties' => $penalties,
            'base_match' => (int) round($baseMatch),
        ];

        return new MatchResult(
            percentage: $finalMatch,
            breakdown: $breakdown,
            recommendation: $this->generateRecommendation($skillBreakdown, $finalMatch),
            canApply: $finalMatch >= 40,
            isRecommended: $finalMatch >= 60,
        );
    }

    private function hasMatchingProject(StudentProfile $student, Collection $requiredSkillIds): bool
    {
        return $student->portfolioItems()
            ->where('type', 'project')
            ->get()
            ->contains(function (PortfolioItem $item) use ($requiredSkillIds) {
                return ! empty(array_intersect($item->skills_tagged ?? [], $requiredSkillIds->all()));
            });
    }

    private function generateRecommendation(array $skillBreakdown, int $finalMatch): string
    {
        $gaps = collect($skillBreakdown)
            ->where('status', SkillMatchStatus::Gap->value)
            ->sortByDesc('is_critical')
            ->take(3)
            ->pluck('skill')
            ->all();

        if ($finalMatch >= 60) {
            return 'Profilmu cukup kuat untuk role ini. Siapkan cover letter dan highlight project terbaikmu.';
        }

        if (empty($gaps)) {
            return 'Tingkatkan portfolio dan lengkapi profil untuk meningkatkan peluang.';
        }

        return 'Fokuskan belajar pada: '.implode(', ', $gaps).'. Selesaikan roadmap minggu ini sebelum apply.';
    }
}
