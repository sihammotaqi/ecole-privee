<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreStudentRequest extends FormRequest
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

            // Student fields
            'student_number' => 'required|string|max:20|unique:students,student_number',
            'birth_date' => 'required|date',
            'birth_place' => 'nullable|string|max:100',
            'gender' => 'required|in:male,female',
            'address' => 'nullable|string',
            'medical_info' => 'nullable|string',
            'enrollment_date' => 'required|date',
            'previous_school' => 'nullable|string|max:150',
        ];
    }
}
