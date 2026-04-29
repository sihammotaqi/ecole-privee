<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class AcademicClass extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'academic_classes';

    protected $fillable = [
        'level_id',
        'name',
        'code',
        'capacity',
        'room_number',
        'academic_year',
        'status',
    ];

    // ─── Relationships ────────────────────────────────────────────────────────

    public function level()
    {
        return $this->belongsTo(Level::class);
    }

    public function subjects()
    {
        return $this->belongsToMany(Subject::class, 'class_subject_teacher', 'class_id', 'subject_id')
            ->withPivot('teacher_id');
    }

    public function teachers()
    {
        return $this->belongsToMany(Teacher::class, 'class_subject_teacher', 'class_id', 'teacher_id')
            ->withPivot('subject_id');
    }

    public function enrollments()
    {
        return $this->hasMany(Enrollment::class, 'class_id');
    }

    public function students()
    {
        return $this->belongsToMany(Student::class, 'enrollments', 'class_id', 'student_id')
            ->withPivot('academic_year', 'status', 'enrollment_date');
    }

    public function schedules()
    {
        return $this->hasMany(Schedule::class, 'class_id');
    }

    public function evaluations()
    {
        return $this->hasMany(Evaluation::class, 'class_id');
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    /**
     * Get enrolled student count.
     */
    public function getEnrolledCountAttribute(): int
    {
        return $this->enrollments()->where('status', 'enrolled')->count();
    }

    /**
     * Check if the class is at capacity.
     */
    public function isAtCapacity(): bool
    {
        return $this->enrolled_count >= $this->capacity;
    }
}
