<?php

namespace App\Policies;

use App\Models\Student;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class StudentPolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user)
    {
        return $user->hasPermissionTo('students.view');
    }

    public function view(User $user, Student $student)
    {
        if ($user->hasPermissionTo('students.view')) {
            return true;
        }

        // Parent can view their own child
        if ($user->hasRole('parent') && $user->schoolParent) {
            return $user->schoolParent->students()->where('students.id', $student->id)->exists();
        }

        // Student can view their own profile
        if ($user->hasRole('student')) {
            return $user->student && $user->student->id === $student->id;
        }

        return false;
    }

    public function create(User $user)
    {
        return $user->hasPermissionTo('students.create');
    }

    public function update(User $user, Student $student)
    {
        return $user->hasPermissionTo('students.edit');
    }

    public function delete(User $user, Student $student)
    {
        return $user->hasPermissionTo('students.delete');
    }
}
