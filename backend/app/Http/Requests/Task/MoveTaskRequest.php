<?php

namespace App\Http\Requests\Task;

use Illuminate\Foundation\Http\FormRequest;

class MoveTaskRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('move', $this->route('task'));
    }

    /**
     * Get the validation rules that apply to the request.
     * 
     * Optimized for drag & drop operations.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'column_id' => ['required', 'exists:columns,id'],
            'position' => ['required', 'numeric'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'column_id.required' => 'Target column is required for moving a task.',
            'column_id.exists' => 'Target column does not exist.',
            'position.required' => 'Position is required for ordering.',
            'position.numeric' => 'Position must be a numeric value (supports fractional indexing).',
        ];
    }
}
