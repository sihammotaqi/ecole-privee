<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('evaluations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('class_id')->constrained('academic_classes');
            $table->foreignId('subject_id')->constrained('subjects');
            $table->foreignId('teacher_id')->constrained('teachers');
            $table->foreignId('evaluation_type_id')->constrained('evaluation_types');
            $table->string('title', 200);
            $table->text('description')->nullable();
            $table->decimal('max_score', 5, 2)->default(20.00);
            $table->date('evaluation_date');
            $table->string('academic_year', 9);
            $table->timestamps();
            $table->softDeletes();

            $table->index('class_id');
            $table->index('subject_id');
            $table->index('evaluation_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('evaluations');
    }
};
