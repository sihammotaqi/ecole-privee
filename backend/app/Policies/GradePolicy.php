<?php

namespace App\Policies;

use App\Models\Grade;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class GradePolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user)
    {
        return $user->hasPermissionTo('grades.view');
    }

    public function view(User $user, Grade $grade)
    {
        if ($user->hasPermissionTo('grades.view')) {
            return true;
        }

        if ($user->hasRole('parent') && $user->schoolParent) {
            return $user->schoolParent->students()->where('students.id', $grade->student_id)->exists();
        }

        if ($user->hasRole('student')) {
            return $user->student && $user->student->id === $grade->student_id;
        }

        return false;
    }

    public function create(User $user)
    {
        return $user->hasPermissionTo('grades.create');
    }

    public function update(User $user, Grade $grade)
    {
        if ($user->hasPermissionTo('grades.edit')) {
            return true;
        }

        // Teacher can update grades they entered
        if ($user->hasRole('teacher')) {
            return $user->id === $grade->graded_by;
        }

        return false;
    }

    public function delete(User $user, Grade $grade)
    {
        return $user->hasPermissionTo('grades.delete');
    }
}
