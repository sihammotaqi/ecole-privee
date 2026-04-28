<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAcademicClassRequest extends FormRequest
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
            'level_id' => 'required|exists:levels,id',
            'name' => 'required|string|max:100',
            'code' => 'required|string|max:20|unique:academic_classes,code',
            'capacity' => 'nullable|integer|min:1',
            'room_number' => 'nullable|string|max:20',
            'academic_year' => 'required|string|max:9',
            'status' => 'nullable|in:active,inactive',
        ];
    }
}
