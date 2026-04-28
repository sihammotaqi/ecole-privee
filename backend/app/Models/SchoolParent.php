<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolParent extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'school_parents';

    protected $fillable = [
        'user_id',
        'profession',
        'employer',
        'work_phone',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function students()
    {
        return $this->belongsToMany(Student::class, 'student_parent', 'parent_id', 'student_id')
            ->withPivot('relationship', 'is_primary');
    }
}
