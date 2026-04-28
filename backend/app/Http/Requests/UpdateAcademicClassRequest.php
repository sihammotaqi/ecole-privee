<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAcademicClassRequest extends FormRequest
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
        $id = $this->route('class');
        return [
            'level_id' => 'sometimes|required|exists:levels,id',
            'name' => 'sometimes|required|string|max:100',
            'code' => 'sometimes|required|string|max:20|unique:academic_classes,code,' . $id,
            'capacity' => 'nullable|integer|min:1',
            'room_number' => 'nullable|string|max:20',
            'academic_year' => 'sometimes|required|string|max:9',
            'status' => 'nullable|in:active,inactive',
        ];
    }
}
