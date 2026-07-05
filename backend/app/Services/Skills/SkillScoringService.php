<?php

namespace App\Services\Skills;

use App\Models\PortfolioItem;
use App\Models\Skill;
use App\Models\StudentProfile;
use App\Models\StudentSkill;
use Illuminate\Support\Collection;

class SkillScoringService
{
    public const WEIGHT_QUIZ = 0.35;

    public const WEIGHT_PROJECT = 0.35;

    public const WEIGHT_EXPERIENCE = 0.20;

    public const WEIGHT_SELF = 0.10;

    public function recalculate(StudentProfile $profile, Skill $skill): StudentSkill
    {
        $studentSkill = StudentSkill::firstOrCreate(
            [
                'student_profile_id' => $profile->id,
                'skill_id' => $skill->id,
            ],
            [
                'quiz_score' => 0,
                'project_score' => 0,
                'experience_score' => 0,
                'self_score' => 0,
            ]
        );

        $projectScore = $this->calculateProjectScore($profile, $skill->id);
        $experienceScore = $this->calculateExperienceScore($profile, $skill->id);

        $selfContribution = min($studentSkill->self_score, 50) * self::WEIGHT_SELF;

        $finalScore = (int) round(
            ($studentSkill->quiz_score * self::WEIGHT_QUIZ) +
            ($projectScore * self::WEIGHT_PROJECT) +
            ($experienceScore * self::WEIGHT_EXPERIENCE) +
            $selfContribution
        );

        if ($studentSkill->self_score > 0 && $projectScore === 0 && $studentSkill->quiz_score === 0) {
            $finalScore = min($finalScore, 25);
        }

        if ($studentSkill->verified_at) {
            $finalScore = min(100, max($finalScore, 91));
        }

        $evidenceCount = $this->countEvidence($profile, $skill->id, $studentSkill);

        $studentSkill->update([
            'project_score' => $projectScore,
            'experience_score' => $experienceScore,
            'final_score' => min(100, max(0, $finalScore)),
            'level' => $this->scoreToLevel($finalScore, $studentSkill->verified_at !== null),
            'evidence_count' => $evidenceCount,
            'last_evidence_at' => $evidenceCount > 0 ? now() : $studentSkill->last_evidence_at,
        ]);

        return $studentSkill->fresh(['skill']);
    }

    public function applyQuizScore(StudentProfile $profile, Skill $skill, int $quizScore): StudentSkill
    {
        $studentSkill = StudentSkill::firstOrCreate(
            [
                'student_profile_id' => $profile->id,
                'skill_id' => $skill->id,
            ]
        );

        $studentSkill->update([
            'quiz_score' => min(100, max(0, $quizScore)),
        ]);

        return $this->recalculate($profile, $skill);
    }

    public function applySelfAssessment(StudentProfile $profile, int $skillId, int $selfScore): StudentSkill
    {
        $skill = Skill::findOrFail($skillId);

        $studentSkill = StudentSkill::firstOrCreate(
            [
                'student_profile_id' => $profile->id,
                'skill_id' => $skill->id,
            ]
        );

        $studentSkill->update([
            'self_score' => min(100, max(0, $selfScore * 20)),
        ]);

        return $this->recalculate($profile, $skill);
    }

    public function recalculateFromPortfolio(StudentProfile $profile): void
    {
        $skillIds = $profile->portfolioItems()
            ->get()
            ->flatMap(fn (PortfolioItem $item) => $item->skills_tagged ?? [])
            ->unique()
            ->filter();

        $skills = Skill::whereIn('id', $skillIds)->get();

        foreach ($skills as $skill) {
            $this->recalculate($profile, $skill);
        }
    }

    private function calculateProjectScore(StudentProfile $profile, int $skillId): int
    {
        $items = $profile->portfolioItems()
            ->where('type', 'project')
            ->get()
            ->filter(fn (PortfolioItem $item) => in_array($skillId, $item->skills_tagged ?? [], true));

        if ($items->isEmpty()) {
            return 0;
        }

        $score = 0;

        foreach ($items as $item) {
            $score += $item->external_url ? 15 : 3;
            $score += $item->file_url ? 5 : 0;
            $score += $item->is_featured ? 5 : 0;
        }

        return min(100, $score);
    }

    private function calculateExperienceScore(StudentProfile $profile, int $skillId): int
    {
        $items = $profile->portfolioItems()
            ->where('type', 'experience')
            ->get()
            ->filter(fn (PortfolioItem $item) => in_array($skillId, $item->skills_tagged ?? [], true));

        return min(100, $items->count() * 20);
    }

    private function countEvidence(StudentProfile $profile, int $skillId, StudentSkill $studentSkill): int
    {
        $portfolioCount = $profile->portfolioItems()
            ->get()
            ->filter(fn (PortfolioItem $item) => in_array($skillId, $item->skills_tagged ?? [], true))
            ->count();

        return $portfolioCount + ($studentSkill->quiz_score > 0 ? 1 : 0);
    }

    private function scoreToLevel(int $score, bool $verified): int
    {
        if ($verified) {
            return 5;
        }

        return match (true) {
            $score >= 91 => 5,
            $score >= 76 => 4,
            $score >= 51 => 3,
            $score >= 26 => 2,
            default => 1,
        };
    }
}
