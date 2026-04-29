<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Teacher extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'employee_number',
        'specialization',
        'qualification',
        'experience_years',
        'hire_date',
        'salary',
    ];

    protected $casts = [
        'hire_date'        => 'date',
        'salary'           => 'decimal:2',
        'experience_years' => 'integer',
    ];

    // ─── Relationships ────────────────────────────────────────────────────────

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function classes()
    {
        return $this->belongsToMany(AcademicClass::class, 'class_subject_teacher', 'teacher_id', 'class_id')
            ->withPivot('subject_id');
    }

    public function subjects()
    {
        return $this->belongsToMany(Subject::class, 'class_subject_teacher', 'teacher_id', 'subject_id')
            ->withPivot('class_id')
            ->distinct();
    }

    public function evaluations()
    {
        return $this->hasMany(Evaluation::class);
    }

    public function schedules()
    {
        return $this->hasMany(Schedule::class);
    }

    public function classSubjectTeacher()
    {
        return $this->hasMany(ClassSubjectTeacher::class);
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    /**
     * Get the teacher's full name via user relationship.
     */
    public function getFullNameAttribute(): string
    {
        return $this->user?->full_name ?? '';
    }

    /**
     * Get distinct subjects this teacher teaches.
     */
    public function getUniqueSubjectsAttribute()
    {
        return $this->subjects()->distinct()->get();
    }
}
