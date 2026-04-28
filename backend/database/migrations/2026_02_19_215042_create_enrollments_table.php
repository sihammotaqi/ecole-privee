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
        Schema::create('enrollments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->onDelete('cascade');
            $table->foreignId('class_id')->constrained('academic_classes')->onDelete('cascade');
            $table->string('academic_year', 9);
            $table->date('enrollment_date');
            $table->enum('status', ['enrolled', 'transferred', 'graduated', 'withdrawn'])->default('enrolled');
            $table->timestamps();

            $table->unique(['student_id', 'class_id', 'academic_year'], 'unique_student_class_year');
            $table->index('student_id');
            $table->index('class_id');
            $table->index('academic_year');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('enrollments');
    }
};
