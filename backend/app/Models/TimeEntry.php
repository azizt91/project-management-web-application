<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TimeEntry extends Model
{
    use HasFactory;

    protected $fillable = [
        'task_id',
        'user_id',
        'started_at',
        'ended_at',
        'duration',
        'description',
        'is_running',
    ];

    protected $casts = [
        'started_at' => 'datetime',
        'ended_at' => 'datetime',
        'duration' => 'integer',
        'is_running' => 'boolean',
    ];

    /**
     * Get the task that owns the time entry.
     */
    public function task(): BelongsTo
    {
        return $this->belongsTo(Task::class);
    }

    /**
     * Get the user that owns the time entry.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get formatted duration string (HH:MM:SS)
     */
    public function getFormattedDurationAttribute(): string
    {
        $hours = floor($this->duration / 3600);
        $minutes = floor(($this->duration % 3600) / 60);
        $seconds = $this->duration % 60;

        return sprintf('%02d:%02d:%02d', $hours, $minutes, $seconds);
    }

    /**
     * Start the timer.
     */
    public function start(): void
    {
        $this->update([
            'started_at' => now(),
            'is_running' => true,
        ]);
    }

    /**
     * Stop the timer and calculate duration.
     */
    public function stop(): void
    {
        if (!$this->is_running) return;

        $endTime = now();
        $additionalSeconds = $this->started_at->diffInSeconds($endTime);

        $this->update([
            'ended_at' => $endTime,
            'duration' => $this->duration + $additionalSeconds,
            'is_running' => false,
        ]);
    }
}
