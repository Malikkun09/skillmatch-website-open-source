<?php

namespace Database\Seeders;

use App\Enums\JobPostingStatus;
use App\Enums\JobPostingType;
use App\Enums\UserRole;
use App\Models\CareerRole;
use App\Models\Company;
use App\Models\JobPosting;
use App\Models\QuizCategory;
use App\Models\QuizQuestion;
use App\Models\Role;
use App\Models\RoleSkillRequirement;
use App\Models\School;
use App\Models\Skill;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SkillMatchSeeder extends Seeder
{
    public function run(): void
    {
        $roles = collect(UserRole::cases())->map(fn (UserRole $role) => Role::firstOrCreate(
            ['slug' => $role->value],
            ['name' => $role->label(), 'permissions' => []]
        ));

        $school = School::firstOrCreate(
            ['npsn' => '20201401'],
            [
                'name' => 'SMK Negeri 1 Jakarta',
                'city' => 'Jakarta',
                'province' => 'DKI Jakarta',
                'type' => 'SMK',
            ]
        );

        $skills = $this->seedSkills();
        $careerRoles = $this->seedCareerRoles($skills);
        $this->seedQuizzes($skills, $careerRoles['web_dev']);
        $this->seedUsers($roles, $school, $skills, $careerRoles);
    }

    private function seedSkills(): array
    {
        $definitions = [
            ['name' => 'HTML & CSS', 'slug' => 'html-css', 'domain' => 'Frontend'],
            ['name' => 'JavaScript', 'slug' => 'javascript', 'domain' => 'Frontend'],
            ['name' => 'React', 'slug' => 'react', 'domain' => 'Frontend'],
            ['name' => 'PHP', 'slug' => 'php', 'domain' => 'Backend'],
            ['name' => 'Laravel', 'slug' => 'laravel', 'domain' => 'Backend'],
            ['name' => 'MySQL', 'slug' => 'mysql', 'domain' => 'Database'],
            ['name' => 'Git', 'slug' => 'git', 'domain' => 'Tools'],
            ['name' => 'Linux', 'slug' => 'linux', 'domain' => 'Infrastructure'],
            ['name' => 'Komunikasi', 'slug' => 'komunikasi', 'domain' => 'Soft Skills'],
            ['name' => 'Problem Solving', 'slug' => 'problem-solving', 'domain' => 'Soft Skills'],
        ];

        $skills = [];
        foreach ($definitions as $def) {
            $skills[$def['slug']] = Skill::firstOrCreate(['slug' => $def['slug']], $def);
        }

        return $skills;
    }

    private function seedCareerRoles(array $skills): array
    {
        $webDev = CareerRole::firstOrCreate(
            ['slug' => 'frontend-developer-junior'],
            [
                'name' => 'Frontend Developer Junior',
                'description' => 'Membangun antarmuka web interaktif untuk perusahaan dan startup.',
                'category' => 'IT & Software',
                'entry_level' => true,
                'avg_salary_range' => 'Rp 4-7 juta',
                'related_jurusan' => ['RPL', 'TKJ', 'Multimedia'],
                'is_active' => true,
            ]
        );

        $requirements = [
            'html-css' => ['level' => 3, 'weight' => 8, 'critical' => true],
            'javascript' => ['level' => 3, 'weight' => 9, 'critical' => true],
            'react' => ['level' => 3, 'weight' => 8, 'critical' => true],
            'git' => ['level' => 2, 'weight' => 5, 'critical' => false],
            'komunikasi' => ['level' => 2, 'weight' => 4, 'critical' => false],
        ];

        foreach ($requirements as $slug => $req) {
            RoleSkillRequirement::firstOrCreate(
                ['career_role_id' => $webDev->id, 'skill_id' => $skills[$slug]->id],
                [
                    'required_level' => $req['level'],
                    'weight' => $req['weight'],
                    'is_critical' => $req['critical'],
                ]
            );
        }

        $backendDev = CareerRole::firstOrCreate(
            ['slug' => 'backend-developer-junior'],
            [
                'name' => 'Backend Developer Junior',
                'description' => 'Mengembangkan API dan logika server untuk aplikasi web.',
                'category' => 'IT & Software',
                'entry_level' => true,
                'avg_salary_range' => 'Rp 5-8 juta',
                'related_jurusan' => ['RPL', 'TKJ'],
                'is_active' => true,
            ]
        );

        foreach ([
            'php' => ['level' => 3, 'weight' => 8, 'critical' => true],
            'laravel' => ['level' => 3, 'weight' => 9, 'critical' => true],
            'mysql' => ['level' => 3, 'weight' => 8, 'critical' => true],
            'git' => ['level' => 2, 'weight' => 5, 'critical' => false],
        ] as $slug => $req) {
            RoleSkillRequirement::firstOrCreate(
                ['career_role_id' => $backendDev->id, 'skill_id' => $skills[$slug]->id],
                [
                    'required_level' => $req['level'],
                    'weight' => $req['weight'],
                    'is_critical' => $req['critical'],
                ]
            );
        }

        return ['web_dev' => $webDev, 'backend_dev' => $backendDev];
    }

    private function seedQuizzes(array $skills, CareerRole $webDevRole): void
    {
        $quiz = QuizCategory::firstOrCreate(
            ['slug' => 'web-fundamentals'],
            [
                'name' => 'Web Development Fundamentals',
                'description' => 'Quiz dasar HTML, CSS, JavaScript untuk siswa SMK RPL.',
                'career_role_id' => $webDevRole->id,
                'time_limit_minutes' => 30,
                'passing_score' => 60,
                'is_active' => true,
            ]
        );

        if ($quiz->questions()->exists()) {
            return;
        }

        $questions = [
            [
                'skill' => 'html-css',
                'question' => 'Tag HTML mana yang digunakan untuk membuat hyperlink?',
                'options' => ['<div>', '<a>', '<span>', '<link>'],
                'answer' => '<a>',
            ],
            [
                'skill' => 'html-css',
                'question' => 'Properti CSS apa yang mengatur jarak dalam elemen?',
                'options' => ['margin', 'padding', 'border', 'gap'],
                'answer' => 'padding',
            ],
            [
                'skill' => 'javascript',
                'question' => 'Keyword apa untuk mendeklarasikan variabel yang tidak bisa di-reassign?',
                'options' => ['var', 'let', 'const', 'static'],
                'answer' => 'const',
            ],
            [
                'skill' => 'javascript',
                'question' => 'Method array mana yang mengubah setiap elemen dan mengembalikan array baru?',
                'options' => ['forEach', 'map', 'filter', 'reduce'],
                'answer' => 'map',
            ],
            [
                'skill' => 'react',
                'question' => 'Hook React apa yang digunakan untuk state lokal?',
                'options' => ['useEffect', 'useState', 'useMemo', 'useRef'],
                'answer' => 'useState',
            ],
            [
                'skill' => 'git',
                'question' => 'Perintah Git untuk menyimpan perubahan ke repository lokal?',
                'options' => ['git push', 'git commit', 'git pull', 'git clone'],
                'answer' => 'git commit',
            ],
        ];

        foreach ($questions as $i => $q) {
            QuizQuestion::create([
                'quiz_category_id' => $quiz->id,
                'skill_id' => $skills[$q['skill']]->id,
                'question' => $q['question'],
                'options' => $q['options'],
                'correct_answer' => $q['answer'],
                'difficulty' => 2,
                'sort_order' => $i + 1,
            ]);
        }
    }

    private function seedUsers($roles, School $school, array $skills, array $careerRoles): void
    {
        $studentRole = $roles->firstWhere('slug', UserRole::Student->value);
        $companyRole = $roles->firstWhere('slug', UserRole::Company->value);
        $adminRole = $roles->firstWhere('slug', UserRole::SuperAdmin->value);

        $student = User::firstOrCreate(
            ['email' => 'siswa@skillmatch.test'],
            [
                'role_id' => $studentRole->id,
                'name' => 'Andi Pratama',
                'username' => 'andi-pratama',
                'password' => Hash::make('password'),
                'is_active' => true,
            ]
        );

        StudentProfile::firstOrCreate(
            ['user_id' => $student->id],
            [
                'school_id' => $school->id,
                'jurusan' => 'RPL',
                'kelas' => 'XII',
                'graduation_year' => 2026,
                'city' => 'Jakarta',
                'province' => 'DKI Jakarta',
                'bio' => 'Siswa SMK RPL yang tertarik web development.',
                'onboarding_step' => 3,
                'profile_completeness' => 40,
            ]
        );

        $companyUser = User::firstOrCreate(
            ['email' => 'recruiter@skillmatch.test'],
            [
                'role_id' => $companyRole->id,
                'name' => 'HR Tech Startup',
                'password' => Hash::make('password'),
                'is_active' => true,
            ]
        );

        $company = Company::firstOrCreate(
            ['user_id' => $companyUser->id],
            [
                'name' => 'TechNusa Digital',
                'industry' => 'Technology',
                'size' => '11-50',
                'city' => 'Jakarta',
                'province' => 'DKI Jakarta',
                'description' => 'Startup produk digital untuk UMKM Indonesia.',
                'is_verified' => true,
                'verified_at' => now(),
            ]
        );

        $job = JobPosting::firstOrCreate(
            [
                'company_id' => $company->id,
                'title' => 'Frontend Developer Intern',
            ],
            [
                'type' => JobPostingType::Internship,
                'description' => 'Magang 3-6 bulan membangun dashboard React untuk klien UMKM.',
                'requirements_text' => 'Pengalaman project React, memahami Git, komunikasi baik.',
                'city' => 'Jakarta',
                'province' => 'DKI Jakarta',
                'salary_min' => 2000000,
                'salary_max' => 3500000,
                'is_remote' => false,
                'deadline' => now()->addMonths(2)->toDateString(),
                'status' => JobPostingStatus::Active,
            ]
        );

        if (! $job->skillRequirements()->exists()) {
            foreach ([
                'html-css' => ['level' => 3, 'weight' => 7, 'critical' => true],
                'javascript' => ['level' => 3, 'weight' => 8, 'critical' => true],
                'react' => ['level' => 3, 'weight' => 9, 'critical' => true],
                'git' => ['level' => 2, 'weight' => 5, 'critical' => false],
            ] as $slug => $req) {
                $job->skillRequirements()->create([
                    'skill_id' => $skills[$slug]->id,
                    'min_level' => $req['level'],
                    'weight' => $req['weight'],
                    'is_critical' => $req['critical'],
                ]);
            }
        }

        User::firstOrCreate(
            ['email' => 'admin@skillmatch.test'],
            [
                'role_id' => $adminRole->id,
                'name' => 'Super Admin',
                'password' => Hash::make('password'),
                'is_active' => true,
            ]
        );
    }
}
