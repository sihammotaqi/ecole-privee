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
}
