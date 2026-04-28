<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateInvoiceRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $id = $this->route('invoice');
        return [
            'student_id' => 'sometimes|required|exists:students,id',
            'invoice_number' => 'sometimes|required|string|max:50|unique:invoices,invoice_number,' . $id,
            'issue_date' => 'sometimes|required|date',
            'due_date' => 'sometimes|required|date|after_or_equal:issue_date',
            'total_amount' => 'sometimes|required|numeric|min:0',
            'paid_amount' => 'nullable|numeric|min:0',
            'status' => 'nullable|in:unpaid,partially_paid,paid,overdue,cancelled',
            'notes' => 'nullable|string',
        ];
    }
}
