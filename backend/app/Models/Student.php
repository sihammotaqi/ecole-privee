<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Student extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'student_number',
        'birth_date',
        'birth_place',
        'gender',
        'address',
        'medical_info',
        'enrollment_date',
        'previous_school',
    ];

    protected $casts = [
        'birth_date'      => 'date',
        'enrollment_date' => 'date',
    ];

    // ─── Relationships ────────────────────────────────────────────────────────

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function parents()
    {
        return $this->belongsToMany(SchoolParent::class, 'student_parent', 'student_id', 'parent_id')
            ->withPivot('relationship', 'is_primary');
    }

    public function enrollments()
    {
        return $this->hasMany(Enrollment::class);
    }

    public function grades()
    {
        return $this->hasMany(Grade::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function invoices()
    {
        return $this->hasMany(Invoice::class);
    }

    public function schoolFees()
    {
        return $this->hasMany(SchoolFee::class);
    }

    public function busEnrollments()
    {
        return $this->hasMany(BusEnrollment::class);
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    /**
     * Get the student's current active enrollment.
     */
    public function currentEnrollment()
    {
        return $this->enrollments()
            ->where('status', 'enrolled')
            ->orderByDesc('created_at')
            ->first();
    }

    /**
     * Get the student's current class.
     */
    public function currentClass()
    {
        return $this->currentEnrollment()?->academicClass;
    }

    /**
     * Calculate the student's overall average across all grades.
     */
    public function getOverallAverageAttribute(): float|null
    {
        return $this->grades()->avg('score');
    }
}
