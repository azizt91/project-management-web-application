<?php

namespace App\Notifications;

use App\Models\Comment;
use App\Models\Task;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class TaskCommentedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    protected Task $task;
    protected Comment $comment;
    protected string $commenterName;

    /**
     * Create a new notification instance.
     */
    public function __construct(Task $task, Comment $comment, string $commenterName)
    {
        $this->task = $task;
        $this->comment = $comment;
        $this->commenterName = $commenterName;
    }

    /**
     * Get the notification's delivery channels.
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $projectName = $this->task->column->board->project->name ?? 'Unknown Project';
        
        return (new MailMessage)
            ->subject('New Comment on: ' . $this->task->title)
            ->greeting('Hello ' . $notifiable->name . '!')
            ->line($this->commenterName . ' commented on a task you\'re working on.')
            ->line('**Task:** ' . $this->task->title)
            ->line('**Project:** ' . $projectName)
            ->line('**Comment:** ' . $this->comment->body)
            ->action('View Task', url('/projects/' . ($this->task->column->board->project->uuid ?? '')))
            ->line('Thank you for using our application!');
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'task_commented',
            'task_id' => $this->task->id,
            'task_title' => $this->task->title,
            'comment_id' => $this->comment->id,
            'comment_body' => $this->comment->body,
            'commenter_name' => $this->commenterName,
            'project_id' => $this->task->column->board->project->uuid ?? null,
            'project_name' => $this->task->column->board->project->name ?? null,
        ];
    }
}
