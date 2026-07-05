<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('job_postings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->string('type')->default('internship');
            $table->text('description');
            $table->text('requirements_text')->nullable();
            $table->string('city')->nullable();
            $table->string('province')->nullable();
            $table->unsignedInteger('salary_min')->nullable();
            $table->unsignedInteger('salary_max')->nullable();
            $table->boolean('is_remote')->default(false);
            $table->date('deadline')->nullable();
            $table->string('status')->default('draft');
            $table->timestamps();

            $table->index(['status', 'deadline']);
        });

        Schema::create('job_skill_requirements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_posting_id')->constrained()->cascadeOnDelete();
            $table->foreignId('skill_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('min_level')->default(3);
            $table->unsignedTinyInteger('weight')->default(5);
            $table->boolean('is_critical')->default(false);
            $table->unique(['job_posting_id', 'skill_id']);
            $table->timestamps();
        });

        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('job_posting_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('match_score')->default(0);
            $table->json('match_explanation')->nullable();
            $table->text('cover_letter')->nullable();
            $table->json('selected_portfolio_ids')->nullable();
            $table->string('status')->default('pending');
            $table->timestamp('applied_at')->useCurrent();
            $table->timestamps();

            $table->unique(['student_profile_id', 'job_posting_id']);
            $table->index('status');
        });

        Schema::create('application_status_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('application_id')->constrained()->cascadeOnDelete();
            $table->string('status');
            $table->text('note')->nullable();
            $table->foreignId('changed_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('match_explanations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('job_posting_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('career_role_id')->nullable()->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('match_percentage')->default(0);
            $table->json('breakdown');
            $table->text('recommendation_text')->nullable();
            $table->timestamp('calculated_at')->useCurrent();
            $table->timestamps();

            $table->index(['student_profile_id', 'job_posting_id']);
            $table->index(['student_profile_id', 'career_role_id']);
        });

        Schema::create('learning_roadmaps', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('career_role_id')->constrained()->cascadeOnDelete();
            $table->json('milestones');
            $table->string('status')->default('active');
            $table->string('generated_by')->default('rule');
            $table->string('skill_snapshot_hash')->nullable();
            $table->timestamps();

            $table->index(['student_profile_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('learning_roadmaps');
        Schema::dropIfExists('match_explanations');
        Schema::dropIfExists('application_status_logs');
        Schema::dropIfExists('applications');
        Schema::dropIfExists('job_skill_requirements');
        Schema::dropIfExists('job_postings');
    }
};
