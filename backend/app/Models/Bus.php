<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Bus extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'bus_number',
        'license_plate',
        'capacity',
        'status',
    ];

    public function assignments()
    {
        return $this->hasMany(BusAssignment::class);
    }

    public function enrollments()
    {
        return $this->hasMany(BusEnrollment::class);
    }

    public function locations()
    {
        return $this->hasMany(BusLocation::class);
    }
}
