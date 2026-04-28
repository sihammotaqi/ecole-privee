<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Subject extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'code',
        'description',
        'coefficient',
    ];

    public function classes()
    {
        return $this->belongsToMany(AcademicClass::class, 'class_subject_teacher', 'subject_id', 'class_id')
            ->withPivot('teacher_id');
    }
}
