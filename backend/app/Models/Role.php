<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Permission\Models\Role as SpatieRole;

class Role extends SpatieRole
{
    use HasFactory, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'display_name',
        'description',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];



    // NOTE: Do NOT override permissions() here.
    // Spatie's parent SpatieRole already defines it correctly using the
    // 'role_has_permissions' pivot table from config/permission.php.
    // Overriding it with 'role_permission' was breaking all permission checks.

    /**
     * Scope a query to only include system roles.
     *
     * @param \Illuminate\Database\Eloquent\Builder $query
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public function scopeSystem($query)
    {
        return $query->whereIn('name', ['admin', 'director', 'teacher', 'student', 'parent', 'accountant']);
    }

    /**
     * Get the display label for the role.
     *
     * @return string
     */
    public function getDisplayLabelAttribute(): string
    {
        return $this->display_name ?? ucfirst($this->name);
    }

    /**
     * Get the color for the role badge.
     *
     * @return string
     */
    public function getColorAttribute(): string
    {
        return match ($this->name) {
            'admin' => 'red',
            'director' => 'purple',
            'teacher' => 'blue',
            'student' => 'green',
            'parent' => 'yellow',
            'accountant' => 'indigo',
            default => 'gray'
        };
    }

    /**
     * Check if this is a system role.
     *
     * @return bool
     */
    public function isSystemRole(): bool
    {
        return in_array($this->name, ['admin', 'director', 'teacher', 'student', 'parent', 'accountant']);
    }

    /**
     * Get the dashboard route for this role.
     *
     * @return string
     */
    public function getDashboardRoute(): string
    {
        return match ($this->name) {
            'admin' => '/admin/dashboard',
            'director' => '/director/dashboard',
            'teacher' => '/teacher/dashboard',
            'student' => '/student/dashboard',
            'parent' => '/parent/dashboard',
            'accountant' => '/accountant/dashboard',
            default => '/dashboard'
        };
    }
}
