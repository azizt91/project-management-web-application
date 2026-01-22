<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Subtask extends Model
{
    use HasFactory;

    protected $fillable = [
        'task_id',
        'title',
        'is_completed',
        'position',
        'completed_at',
    ];

    protected $casts = [
        'is_completed' => 'boolean',
        'position' => 'double',
        'completed_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::updating(function (Subtask $subtask) {
            // Auto-set completed_at when marking as completed
            if ($subtask->isDirty('is_completed')) {
                $subtask->completed_at = $subtask->is_completed ? now() : null;
            }
        });
    }

    /**
     * Parent task this subtask belongs to.
     */
    public function task(): BelongsTo
    {
        return $this->belongsTo(Task::class);
    }

    /**
     * Toggle completion status.
     */
    public function toggle(): void
    {
        $this->update(['is_completed' => !$this->is_completed]);
    }
}
