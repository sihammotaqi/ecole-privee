<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TimeSlot extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'start_time',
        'end_time',
        'day_of_week',
        'type',
    ];

    public function schedules()
    {
        return $this->hasMany(Schedule::class);
    }
}
