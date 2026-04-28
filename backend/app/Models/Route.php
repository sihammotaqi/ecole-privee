<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Route extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'description',
        'start_location',
        'end_location',
    ];

    public function stops()
    {
        return $this->hasMany(RouteStop::class)->orderBy('order_index');
    }

    public function assignments()
    {
        return $this->hasMany(BusAssignment::class);
    }

    public function enrollments()
    {
        return $this->hasMany(BusEnrollment::class);
    }
}
