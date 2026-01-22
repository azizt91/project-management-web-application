<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>{{ $board->name }} - Task Report</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 12px;
            line-height: 1.4;
            color: #333;
        }
        .header {
            background: linear-gradient(135deg, #4F46E5, #7C3AED);
            color: white;
            padding: 20px;
            margin-bottom: 20px;
        }
        .header h1 {
            font-size: 24px;
            margin-bottom: 5px;
        }
        .header p {
            opacity: 0.9;
        }
        .stats {
            display: flex;
            margin-bottom: 20px;
            padding: 0 20px;
        }
        .stat-box {
            background: #f3f4f6;
            padding: 15px;
            border-radius: 8px;
            margin-right: 15px;
            min-width: 120px;
            text-align: center;
        }
        .stat-box .number {
            font-size: 24px;
            font-weight: bold;
            color: #4F46E5;
        }
        .stat-box .label {
            font-size: 11px;
            color: #666;
        }
        .column-section {
            padding: 0 20px;
            margin-bottom: 25px;
        }
        .column-header {
            background: #f9fafb;
            padding: 10px 15px;
            border-left: 4px solid #4F46E5;
            margin-bottom: 10px;
        }
        .column-header h2 {
            font-size: 16px;
            color: #111;
        }
        .task-table {
            width: 100%;
            border-collapse: collapse;
        }
        .task-table th {
            background: #f3f4f6;
            padding: 8px 10px;
            text-align: left;
            font-size: 10px;
            text-transform: uppercase;
            color: #666;
            border-bottom: 2px solid #e5e7eb;
        }
        .task-table td {
            padding: 10px;
            border-bottom: 1px solid #e5e7eb;
            vertical-align: top;
        }
        .task-title {
            font-weight: 600;
            color: #111;
        }
        .task-desc {
            font-size: 10px;
            color: #666;
            margin-top: 3px;
        }
        .priority {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 10px;
            font-size: 10px;
            font-weight: 600;
        }
        .priority-low { background: #e5e7eb; color: #374151; }
        .priority-medium { background: #dbeafe; color: #1d4ed8; }
        .priority-high { background: #fed7aa; color: #c2410c; }
        .priority-urgent { background: #fecaca; color: #dc2626; }
        .tag {
            display: inline-block;
            padding: 2px 6px;
            border-radius: 8px;
            font-size: 9px;
            color: white;
            margin-right: 3px;
            margin-bottom: 3px;
        }
        .footer {
            margin-top: 30px;
            padding: 15px 20px;
            border-top: 1px solid #e5e7eb;
            font-size: 10px;
            color: #666;
            text-align: center;
        }
        .overdue {
            color: #dc2626;
            font-weight: 600;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $board->name }}</h1>
        <p>{{ $board->project?->name ?? 'Project' }} • Generated on {{ now()->format('F d, Y H:i') }}</p>
    </div>

    <div class="stats">
        <div class="stat-box">
            <div class="number">{{ $totalTasks }}</div>
            <div class="label">Total Tasks</div>
        </div>
        <div class="stat-box">
            <div class="number">{{ $completedTasks }}</div>
            <div class="label">Completed</div>
        </div>
        <div class="stat-box">
            <div class="number">{{ $overdueTasks }}</div>
            <div class="label">Overdue</div>
        </div>
    </div>

    @foreach($columns as $column)
    <div class="column-section">
        <div class="column-header">
            <h2>{{ $column->name }} ({{ $column->tasks->count() }})</h2>
        </div>

        @if($column->tasks->count() > 0)
        <table class="task-table">
            <thead>
                <tr>
                    <th width="35%">Task</th>
                    <th width="12%">Priority</th>
                    <th width="15%">Assignee</th>
                    <th width="12%">Due Date</th>
                    <th width="26%">Tags</th>
                </tr>
            </thead>
            <tbody>
                @foreach($column->tasks as $task)
                <tr>
                    <td>
                        <div class="task-title">{{ $task->title }}</div>
                        @if($task->description)
                        <div class="task-desc">{{ Str::limit(strip_tags($task->description), 80) }}</div>
                        @endif
                    </td>
                    <td>
                        <span class="priority priority-{{ $task->priority ?? 'medium' }}">
                            {{ ucfirst($task->priority ?? 'Medium') }}
                        </span>
                    </td>
                    <td>{{ $task->assignee?->name ?? '-' }}</td>
                    <td class="{{ $task->isOverdue() ? 'overdue' : '' }}">
                        {{ $task->due_date?->format('M d, Y') ?? '-' }}
                    </td>
                    <td>
                        @foreach($task->tags as $tag)
                        <span class="tag" style="background-color: {{ $tag->color }}">{{ $tag->name }}</span>
                        @endforeach
                        @if($task->tags->isEmpty())
                        -
                        @endif
                    </td>
                </tr>
                @endforeach
            </tbody>
        </table>
        @else
        <p style="padding: 10px; color: #666; font-style: italic;">No tasks in this column</p>
        @endif
    </div>
    @endforeach

    <div class="footer">
        PM Tool • Board Export • {{ now()->format('Y') }}
    </div>
</body>
</html>
