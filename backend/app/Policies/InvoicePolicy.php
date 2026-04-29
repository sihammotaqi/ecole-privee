<?php

namespace App\Policies;

use App\Models\Invoice;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class InvoicePolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user)
    {
        return $user->hasPermissionTo('invoices.view');
    }

    public function view(User $user, Invoice $invoice)
    {
        if ($user->hasPermissionTo('invoices.view')) {
            return true;
        }

        // Parent can view invoices for their own children
        if ($user->hasRole('parent') && $user->schoolParent) {
            return $user->schoolParent->students()->where('students.id', $invoice->student_id)->exists();
        }

        return false;
    }

    public function create(User $user)
    {
        return $user->hasPermissionTo('invoices.create');
    }

    public function update(User $user, Invoice $invoice)
    {
        return $user->hasPermissionTo('invoices.edit');
    }

    public function delete(User $user, Invoice $invoice)
    {
        return $user->hasPermissionTo('invoices.delete');
    }
}
