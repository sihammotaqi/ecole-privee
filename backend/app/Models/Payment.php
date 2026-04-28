<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Payment extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'student_id',
        'amount',
        'payment_method',
        'payment_date',
        'reference_number',
        'description',
        'received_by',
    ];

    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    public function recipient()
    {
        return $this->belongsTo(User::class, 'received_by');
    }
}
