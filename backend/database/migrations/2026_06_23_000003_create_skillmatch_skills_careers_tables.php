<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('skills', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('domain');
            $table->text('description')->nullable();
            $table->boolean('is_verifiable')->default(false);
            $table->foreignId('parent_skill_id')->nullable()->constrained('skills')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('career_roles', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('category');
            $table->boolean('entry_level')->default(true);
            $table->string('avg_salary_range')->nullable();
            $table->json('related_jurusan')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('role_skill_requirements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('career_role_id')->constrained()->cascadeOnDelete();
            $table->foreignId('skill_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('required_level')->default(3);
            $table->unsignedTinyInteger('weight')->default(5);
            $table->boolean('is_critical')->default(false);
            $table->unique(['career_role_id', 'skill_id']);
            $table->timestamps();
        });

        Schema::create('student_skills', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('skill_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('quiz_score')->default(0);
            $table->unsignedTinyInteger('project_score')->default(0);
            $table->unsignedTinyInteger('experience_score')->default(0);
            $table->unsignedTinyInteger('self_score')->default(0);
            $table->unsignedTinyInteger('final_score')->default(0);
            $table->unsignedTinyInteger('level')->default(1);
            $table->unsignedSmallInteger('evidence_count')->default(0);
            $table->timestamp('last_evidence_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->unique(['student_profile_id', 'skill_id']);
            $table->timestamps();
        });

        Schema::create('career_targets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('career_role_id')->constrained()->cascadeOnDelete();
            $table->string('priority')->default('primary');
            $table->timestamp('set_at')->useCurrent();
            $table->unique(['student_profile_id', 'career_role_id']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('career_targets');
        Schema::dropIfExists('student_skills');
        Schema::dropIfExists('role_skill_requirements');
        Schema::dropIfExists('career_roles');
        Schema::dropIfExists('skills');
    }
};
