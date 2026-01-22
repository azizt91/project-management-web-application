<?php

namespace App\Http\Requests\Task;

use Illuminate\Foundation\Http\FormRequest;

class BatchReorderTasksRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     * We check individual task permissions in the controller.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     * 
     * Accepts an array of task positions for batch reordering.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'tasks' => ['required', 'array', 'min:1'],
            'tasks.*.id' => ['required', 'exists:tasks,id'],
            'tasks.*.column_id' => ['required', 'exists:columns,id'],
            'tasks.*.position' => ['required', 'numeric'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'tasks.required' => 'Tasks array is required.',
            'tasks.*.id.required' => 'Each task must have an ID.',
            'tasks.*.id.exists' => 'One or more tasks do not exist.',
            'tasks.*.column_id.required' => 'Each task must have a column ID.',
            'tasks.*.position.required' => 'Each task must have a position.',
            'tasks.*.position.numeric' => 'Position must be a numeric value.',
        ];
    }
}
