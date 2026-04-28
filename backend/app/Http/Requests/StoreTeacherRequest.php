<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTeacherRequest extends FormRequest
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
        return [
            // User fields
            'first_name' => 'required|string|max:50',
            'last_name' => 'required|string|max:50',
            'email' => 'required|string|email|max:100|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
            'phone' => 'nullable|string|max:20',

            // Teacher fields
            'employee_number' => 'required|string|max:20|unique:teachers,employee_number',
            'specialization' => 'nullable|string|max:100',
            'qualification' => 'nullable|string|max:150',
            'experience_years' => 'nullable|integer|min:0',
            'hire_date' => 'required|date',
            'salary' => 'nullable|numeric|min:0',
        ];
    }
}
