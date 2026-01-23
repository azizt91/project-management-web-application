<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Task extends Model
{
    use HasFactory;

    protected $fillable = [
        'column_id',
        'assignee_id',
        'created_by',
        'title',
        'description',
        'priority',
        'position',
        'due_date',
        'completed_at',
    ];

    protected $casts = [
        'position' => 'double',
        'due_date' => 'date',
        'completed_at' => 'datetime',
    ];

    protected $appends = ['subtask_progress'];

    /**
     * Column this task belongs to.
     */
    public function column(): BelongsTo
    {
        return $this->belongsTo(Column::class);
    }

    /**
     * User assigned to this task.
     */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }

    /**
     * User who created this task.
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Tags attached to this task.
     */
    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class, 'task_tags')->withTimestamps();
    }

    /**
     * Subtasks (checklist items) for this task.
     */
    public function subtasks(): HasMany
    {
        return $this->hasMany(Subtask::class)->orderBy('position');
    }

    /**
     * Comments on this task.
     */
    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class)->orderBy('created_at', 'desc');
    }

    /**
     * Activity log for this task.
     */
    public function activities(): HasMany
    {
        return $this->hasMany(Activity::class)->orderBy('created_at', 'desc');
    }

    /**
     * File attachments for this task.
     */
    public function attachments(): HasMany
    {
        return $this->hasMany(Attachment::class);
    }

    /**
     * Time entries for this task.
     */
    public function timeEntries(): HasMany
    {
        return $this->hasMany(TimeEntry::class);
    }

    /**
     * Get subtask progress as a percentage.
     */
    public function getSubtaskProgressAttribute(): array
    {
        $total = $this->subtasks()->count();
        $completed = $this->subtasks()->where('is_completed', true)->count();
        
        return [
            'total' => $total,
            'completed' => $completed,
            'percentage' => $total > 0 ? round(($completed / $total) * 100) : 0,
        ];
    }

    /**
     * Check if task is overdue.
     */
    public function isOverdue(): bool
    {
        if ($this->due_date === null || $this->completed_at !== null) {
            return false;
        }
        return $this->due_date->isPast();
    }

    /**
     * Mark task as completed.
     */
    public function markAsCompleted(): void
    {
        $this->update(['completed_at' => now()]);
    }

    /**
     * Mark task as incomplete.
     */
    public function markAsIncomplete(): void
    {
        $this->update(['completed_at' => null]);
    }

    /**
     * Calculate new position between two tasks (fractional indexing).
     */
    public static function calculatePosition(?float $before, ?float $after): float
    {
        if ($before === null && $after === null) {
            return 1000;
        }
        if ($before === null) {
            return $after - 500;
        }
        if ($after === null) {
            return $before + 1000;
        }
        return ($before + $after) / 2;
    }
}
