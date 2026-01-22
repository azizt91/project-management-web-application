<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Support\Str;

class Project extends Model
{
    use HasFactory;

    protected $fillable = [
        'uuid',
        'workspace_id',
        'name',
        'slug',
        'description',
        'color',
        'icon',
        'status',
        'start_date',
        'due_date',
    ];

    protected $casts = [
        'start_date' => 'date',
        'due_date' => 'date',
    ];

    protected static function booted(): void
    {
        static::creating(function (Project $project) {
            if (empty($project->uuid)) {
                $project->uuid = (string) Str::uuid();
            }
            if (empty($project->slug)) {
                $project->slug = Str::slug($project->name) . '-' . Str::random(6);
            }
        });
    }

    /**
     * Get the route key name for Laravel routing.
     */
    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    /**
     * Workspace this project belongs to.
     */
    public function workspace(): BelongsTo
    {
        return $this->belongsTo(Workspace::class);
    }

    /**
     * Boards in this project.
     */
    public function boards(): HasMany
    {
        return $this->hasMany(Board::class)->orderBy('position');
    }

    /**
     * Get the default board for this project.
     */
    public function defaultBoard(): BelongsTo
    {
        return $this->belongsTo(Board::class)->where('is_default', true);
    }

    /**
     * All tasks in this project (through boards and columns).
     */
    public function tasks(): HasManyThrough
    {
        // This is a 3-level relationship, we'll use a query scope instead
        return $this->hasManyThrough(
            Task::class,
            Column::class,
            'board_id', // Foreign key on columns table
            'column_id', // Foreign key on tasks table
            'id', // Local key on projects table
            'id' // Local key on columns table (through boards)
        );
    }

    /**
     * Get completion percentage of this project.
     */
    public function getCompletionPercentageAttribute(): float
    {
        $totalTasks = 0;
        $completedTasks = 0;

        foreach ($this->boards as $board) {
            foreach ($board->columns as $column) {
                $columnTaskCount = $column->tasks()->count();
                $totalTasks += $columnTaskCount;
                
                if ($column->is_done_column) {
                    $completedTasks += $columnTaskCount;
                } else {
                    $completedTasks += $column->tasks()->whereNotNull('completed_at')->count();
                }
            }
        }

        return $totalTasks > 0 ? round(($completedTasks / $totalTasks) * 100, 1) : 0;
    }
}
