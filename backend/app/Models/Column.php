<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Column extends Model
{
    use HasFactory;

    protected $fillable = [
        'board_id',
        'name',
        'color',
        'position',
        'task_limit',
        'is_done_column',
    ];

    protected $casts = [
        'position' => 'double',
        'task_limit' => 'integer',
        'is_done_column' => 'boolean',
    ];

    /**
     * Board this column belongs to.
     */
    public function board(): BelongsTo
    {
        return $this->belongsTo(Board::class);
    }

    /**
     * Tasks in this column.
     */
    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class)->orderBy('position');
    }

    /**
     * Check if column has reached its WIP limit.
     */
    public function isAtLimit(): bool
    {
        if ($this->task_limit === null) {
            return false;
        }
        return $this->tasks()->count() >= $this->task_limit;
    }

    /**
     * Get the next position value for a new task.
     */
    public function getNextTaskPosition(): float
    {
        $maxPosition = $this->tasks()->max('position') ?? 0;
        return $maxPosition + 1000;
    }
}
