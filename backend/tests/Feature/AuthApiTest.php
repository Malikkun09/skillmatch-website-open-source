<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_health_endpoint_returns_ok(): void
    {
        $response = $this->getJson('/api/v1/health');

        $response->assertOk()
            ->assertJsonPath('success', true);
    }

    public function test_student_can_register_and_login(): void
    {
        $this->seed();

        $register = $this->postJson('/api/v1/auth/register', [
            'name' => 'Budi Santoso',
            'email' => 'budi@skillmatch.test',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'student',
            'jurusan' => 'RPL',
        ]);

        $register->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['data' => ['token', 'user']]);

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => 'budi@skillmatch.test',
            'password' => 'password123',
        ]);

        $login->assertOk()->assertJsonPath('success', true);

        $token = $login->json('data.token');

        $me = $this->withToken($token)->getJson('/api/v1/auth/me');
        $me->assertOk()->assertJsonPath('data.email', 'budi@skillmatch.test');
    }

    public function test_seeded_student_can_access_skills_catalog(): void
    {
        $this->seed();

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => 'siswa@skillmatch.test',
            'password' => 'password',
        ]);

        $token = $login->json('data.token');

        $skills = $this->withToken($token)->getJson('/api/v1/skills');
        $skills->assertOk()->assertJsonPath('success', true);

        $this->assertGreaterThan(0, count($skills->json('data')));
    }

    public function test_match_calculation_returns_breakdown_for_job(): void
    {
        $this->seed();

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => 'siswa@skillmatch.test',
            'password' => 'password',
        ]);

        $token = $login->json('data.token');

        $jobs = $this->withToken($token)->getJson('/api/v1/student/jobs');
        $jobs->assertOk();

        $firstJob = $jobs->json('data.items.0');
        $this->assertNotNull($firstJob);
        $this->assertArrayHasKey('match', $firstJob);
        $this->assertArrayHasKey('match_percentage', $firstJob['match']);
        $this->assertArrayHasKey('breakdown', $firstJob['match']);
    }
}
