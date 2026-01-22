<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Activity extends Model
{
    use HasFactory;

    const TYPE_CREATED = 'created';
    const TYPE_UPDATED = 'updated';
    const TYPE_MOVED = 'moved';
    const TYPE_ASSIGNED = 'assigned';
    const TYPE_UNASSIGNED = 'unassigned';
    const TYPE_COMPLETED = 'completed';
    const TYPE_REOPENED = 'reopened';
    const TYPE_COMMENTED = 'commented';
    const TYPE_ATTACHMENT_ADDED = 'attachment_added';
    const TYPE_ATTACHMENT_REMOVED = 'attachment_removed';
    const TYPE_TAG_ADDED = 'tag_added';
    const TYPE_TAG_REMOVED = 'tag_removed';
    const TYPE_SUBTASK_ADDED = 'subtask_added';
    const TYPE_SUBTASK_COMPLETED = 'subtask_completed';

    protected $fillable = [
        'task_id',
        'user_id',
        'type',
        'field',
        'old_value',
        'new_value',
        'metadata',
    ];

    protected $casts = [
        'metadata' => 'array',
    ];

    /**
     * Task this activity belongs to.
     */
    public function task(): BelongsTo
    {
        return $this->belongsTo(Task::class);
    }

    /**
     * User who performed this activity.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Log a task creation.
     */
    public static function logCreated(Task $task, User $user): self
    {
        return self::create([
            'task_id' => $task->id,
            'user_id' => $user->id,
            'type' => self::TYPE_CREATED,
        ]);
    }

    /**
     * Log a field update.
     */
    public static function logUpdated(Task $task, User $user, string $field, $oldValue, $newValue): self
    {
        return self::create([
            'task_id' => $task->id,
            'user_id' => $user->id,
            'type' => self::TYPE_UPDATED,
            'field' => $field,
            'old_value' => is_array($oldValue) ? json_encode($oldValue) : (string) $oldValue,
            'new_value' => is_array($newValue) ? json_encode($newValue) : (string) $newValue,
        ]);
    }

    /**
     * Log a task move.
     */
    public static function logMoved(Task $task, User $user, Column $fromColumn, Column $toColumn): self
    {
        return self::create([
            'task_id' => $task->id,
            'user_id' => $user->id,
            'type' => self::TYPE_MOVED,
            'old_value' => $fromColumn->name,
            'new_value' => $toColumn->name,
            'metadata' => [
                'from_column_id' => $fromColumn->id,
                'to_column_id' => $toColumn->id,
            ],
        ]);
    }

    /**
     * Log an assignment.
     */
    public static function logAssigned(Task $task, User $user, User $assignee): self
    {
        return self::create([
            'task_id' => $task->id,
            'user_id' => $user->id,
            'type' => self::TYPE_ASSIGNED,
            'new_value' => $assignee->name,
            'metadata' => [
                'assignee_id' => $assignee->id,
            ],
        ]);
    }

    /**
     * Log completion.
     */
    public static function logCompleted(Task $task, User $user): self
    {
        return self::create([
            'task_id' => $task->id,
            'user_id' => $user->id,
            'type' => self::TYPE_COMPLETED,
        ]);
    }
}
