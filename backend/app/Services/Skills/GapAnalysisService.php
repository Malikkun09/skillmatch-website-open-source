<?php

namespace App\Services\Skills;

use App\Enums\SkillMatchStatus;
use App\Models\CareerRole;
use App\Models\StudentProfile;

class GapAnalysisService
{
    public function analyze(StudentProfile $student, CareerRole $role): array
    {
        $role->loadMissing(['skillRequirements.skill']);
        $student->loadMissing('skills.skill');

        $gaps = [];
        $met = [];
        $partial = [];

        foreach ($role->skillRequirements as $req) {
            $userScore = $student->getSkillScore($req->skill_id);
            $required = $req->requiredScore();

            $item = [
                'skill_id' => $req->skill_id,
                'skill' => $req->skill->name,
                'required_level' => $req->required_level,
                'required_score' => $required,
                'user_score' => $userScore,
                'gap' => max(0, $required - $userScore),
                'is_critical' => $req->is_critical,
                'weight' => $req->weight,
            ];

            if ($userScore >= $required) {
                $item['status'] = SkillMatchStatus::Met->value;
                $met[] = $item;
            } elseif ($userScore >= ($required * 0.6)) {
                $item['status'] = SkillMatchStatus::Partial->value;
                $partial[] = $item;
            } else {
                $item['status'] = SkillMatchStatus::Gap->value;
                $gaps[] = $item;
            }
        }

        usort($gaps, fn ($a, $b) => ($b['is_critical'] <=> $a['is_critical']) ?: ($b['gap'] <=> $a['gap']));

        $totalRequired = count($role->skillRequirements);
        $readiness = $totalRequired > 0
            ? (int) round((count($met) + (count($partial) * 0.5)) / $totalRequired * 100)
            : 0;

        return [
            'career_role' => [
                'id' => $role->id,
                'name' => $role->name,
                'slug' => $role->slug,
            ],
            'readiness_percentage' => $readiness,
            'summary' => [
                'met' => count($met),
                'partial' => count($partial),
                'gap' => count($gaps),
                'total' => $totalRequired,
            ],
            'met_skills' => $met,
            'partial_skills' => $partial,
            'gap_skills' => $gaps,
            'priority_skills' => array_slice($gaps, 0, 3),
        ];
    }
}
