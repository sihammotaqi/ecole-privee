<?php

namespace App\Policies;

use App\Models\Payment;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class PaymentPolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user)
    {
        return $user->hasPermissionTo('payments.view');
    }

    public function view(User $user, Payment $payment)
    {
        if ($user->hasPermissionTo('payments.view')) {
            return true;
        }

        // Parent can view payments for their own children
        if ($user->hasRole('parent') && $user->schoolParent) {
            return $user->schoolParent->students()->where('students.id', $payment->student_id)->exists();
        }

        return false;
    }

    public function create(User $user)
    {
        return $user->hasPermissionTo('payments.create');
    }

    public function update(User $user, Payment $payment)
    {
        return $user->hasPermissionTo('payments.edit');
    }

    public function delete(User $user, Payment $payment)
    {
        return $user->hasPermissionTo('payments.delete');
    }
}
