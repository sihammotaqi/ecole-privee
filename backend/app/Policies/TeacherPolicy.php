<?php

namespace App\Policies;

use App\Models\Teacher;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class TeacherPolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user)
    {
        return $user->hasPermissionTo('teachers.view');
    }

    public function view(User $user, Teacher $teacher)
    {
        if ($user->hasPermissionTo('teachers.view')) {
            return true;
        }

        // Teacher can view their own profile
        if ($user->hasRole('teacher')) {
            return $user->teacher && $user->teacher->id === $teacher->id;
        }

        return false;
    }

    public function create(User $user)
    {
        return $user->hasPermissionTo('teachers.create');
    }

    public function update(User $user, Teacher $teacher)
    {
        return $user->hasPermissionTo('teachers.edit');
    }

    public function delete(User $user, Teacher $teacher)
    {
        return $user->hasPermissionTo('teachers.delete');
    }
}
