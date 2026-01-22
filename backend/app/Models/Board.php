<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Board extends Model
{
    use HasFactory;

    protected $fillable = [
        'project_id',
        'name',
        'description',
        'is_default',
        'position',
    ];

    protected $casts = [
        'is_default' => 'boolean',
        'position' => 'double',
    ];

    /**
     * Project this board belongs to.
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * Columns in this board.
     */
    public function columns(): HasMany
    {
        return $this->hasMany(Column::class)->orderBy('position');
    }

    /**
     * Get all tasks in this board (through columns).
     */
    public function tasks(): HasMany
    {
        return $this->hasManyThrough(Task::class, Column::class);
    }

    /**
     * Create default columns for a new board.
     */
    public function createDefaultColumns(): void
    {
        $defaultColumns = [
            ['name' => 'To Do', 'color' => '#64748b', 'position' => 1000],
            ['name' => 'In Progress', 'color' => '#3b82f6', 'position' => 2000],
            ['name' => 'Done', 'color' => '#22c55e', 'position' => 3000, 'is_done_column' => true],
        ];

        foreach ($defaultColumns as $column) {
            $this->columns()->create($column);
        }
    }
}
