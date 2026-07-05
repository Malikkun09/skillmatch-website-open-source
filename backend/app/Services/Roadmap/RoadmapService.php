<?php

namespace App\Services\Roadmap;

use App\Enums\RoadmapStatus;
use App\Models\CareerRole;
use App\Models\LearningRoadmap;
use App\Models\StudentProfile;
use App\Services\Skills\GapAnalysisService;
use Illuminate\Support\Str;

class RoadmapService
{
    public function __construct(
        private readonly GapAnalysisService $gapAnalysis,
    ) {}

    public function generate(StudentProfile $student, CareerRole $role, int $weeks = 6): LearningRoadmap
    {
        $gap = $this->gapAnalysis->analyze($student, $role);
        $prioritySkills = $gap['priority_skills'];
        $snapshotHash = $this->buildSnapshotHash($student, $role);

        $existing = $student->learningRoadmaps()
            ->where('career_role_id', $role->id)
            ->where('status', RoadmapStatus::Active)
            ->where('skill_snapshot_hash', $snapshotHash)
            ->first();

        if ($existing) {
            return $existing;
        }

        $student->learningRoadmaps()
            ->where('status', RoadmapStatus::Active)
            ->update(['status' => RoadmapStatus::Abandoned]);

        $milestones = $this->buildMilestones($prioritySkills, $role, $weeks);

        return LearningRoadmap::create([
            'student_profile_id' => $student->id,
            'career_role_id' => $role->id,
            'milestones' => $milestones,
            'status' => RoadmapStatus::Active,
            'generated_by' => 'rule',
            'skill_snapshot_hash' => $snapshotHash,
        ]);
    }

    public function updateMilestoneTask(LearningRoadmap $roadmap, int $week, int $taskIndex, bool $completed): LearningRoadmap
    {
        $milestones = $roadmap->milestones;

        if (! isset($milestones[$week]['tasks'][$taskIndex])) {
            return $roadmap;
        }

        $milestones[$week]['tasks'][$taskIndex]['completed'] = $completed;

        $allDone = collect($milestones)->every(
            fn ($m) => collect($m['tasks'] ?? [])->every(fn ($t) => ($t['completed'] ?? false) === true)
        );

        $roadmap->update([
            'milestones' => $milestones,
            'status' => $allDone ? RoadmapStatus::Completed : RoadmapStatus::Active,
        ]);

        return $roadmap->fresh();
    }

    private function buildSnapshotHash(StudentProfile $student, CareerRole $role): string
    {
        $student->loadMissing('skills');

        $payload = $student->skills
            ->map(fn ($s) => "{$s->skill_id}:{$s->final_score}")
            ->sort()
            ->implode('|');

        return hash('sha256', $role->id.'|'.$payload);
    }

    private function buildMilestones(array $prioritySkills, CareerRole $role, int $weeks): array
    {
        $milestones = [];
        $skillNames = collect($prioritySkills)->pluck('skill')->all();

        if (empty($skillNames)) {
            $skillNames = ['Portfolio', 'Soft Skills'];
        }

        for ($week = 1; $week <= $weeks; $week++) {
            $skill = $skillNames[($week - 1) % count($skillNames)];

            $milestones[] = [
                'week' => $week,
                'title' => "Minggu {$week}: Kuasai dasar {$skill}",
                'tasks' => [
                    [
                        'title' => "Pelajari konsep dasar {$skill} (min. 3 jam)",
                        'completed' => false,
                    ],
                    [
                        'title' => "Buat artefak kecil yang menunjukkan {$skill}",
                        'completed' => false,
                    ],
                    [
                        'title' => 'Upload bukti ke portfolio SkillMatch',
                        'completed' => false,
                    ],
                ],
                'expected_evidence' => "Project atau sertifikat terkait {$skill}",
                'resources' => [
                    [
                        'title' => 'Dokumentasi resmi / MDN',
                        'url' => 'https://developer.mozilla.org',
                        'type' => 'free',
                    ],
                ],
            ];
        }

        $milestones[0]['title'] = 'Minggu 1: Fondasi menuju '.$role->name;

        return $milestones;
    }
}
