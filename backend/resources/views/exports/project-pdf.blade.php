<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>{{ $project->name }} - Project Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 11px;
            line-height: 1.4;
            color: #333;
        }
        .header {
            background: linear-gradient(135deg, #4F46E5, #7C3AED);
            color: white;
            padding: 20px;
            margin-bottom: 15px;
        }
        .header h1 { font-size: 22px; margin-bottom: 5px; }
        .header p { opacity: 0.9; font-size: 11px; }
        .stats {
            padding: 0 20px;
            margin-bottom: 20px;
        }
        .stats table { width: 100%; }
        .stats td {
            background: #f3f4f6;
            padding: 12px;
            text-align: center;
            border-radius: 6px;
            width: 25%;
        }
        .stats .number { font-size: 20px; font-weight: bold; color: #4F46E5; }
        .stats .label { font-size: 10px; color: #666; }
        .board-section {
            padding: 0 20px;
            margin-bottom: 20px;
            page-break-inside: avoid;
        }
        .board-header {
            background: #1f2937;
            color: white;
            padding: 10px 15px;
            margin-bottom: 10px;
        }
        .board-header h2 { font-size: 14px; }
        .column-row {
            background: #f9fafb;
            padding: 8px 12px;
            border-left: 3px solid #4F46E5;
            margin-bottom: 8px;
            font-weight: 600;
            font-size: 12px;
        }
        .task-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
        }
        .task-table th {
            background: #e5e7eb;
            padding: 6px 8px;
            text-align: left;
            font-size: 9px;
            text-transform: uppercase;
        }
        .task-table td {
            padding: 8px;
            border-bottom: 1px solid #e5e7eb;
            font-size: 10px;
        }
        .priority {
            display: inline-block;
            padding: 2px 6px;
            border-radius: 8px;
            font-size: 9px;
            font-weight: 600;
        }
        .priority-low { background: #e5e7eb; color: #374151; }
        .priority-medium { background: #dbeafe; color: #1d4ed8; }
        .priority-high { background: #fed7aa; color: #c2410c; }
        .priority-urgent { background: #fecaca; color: #dc2626; }
        .tag {
            display: inline-block;
            padding: 1px 5px;
            border-radius: 6px;
            font-size: 8px;
            color: white;
            margin-right: 2px;
        }
        .footer {
            margin-top: 20px;
            padding: 10px 20px;
            border-top: 1px solid #e5e7eb;
            font-size: 9px;
            color: #666;
            text-align: center;
        }
        .overdue { color: #dc2626; }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $project->name }}</h1>
        <p>{{ $project->workspace?->name ?? 'Workspace' }} • Generated on {{ now()->format('F d, Y H:i') }}</p>
    </div>

    <div class="stats">
        <table>
            <tr>
                <td>
                    <div class="number">{{ $project->boards->count() }}</div>
                    <div class="label">Boards</div>
                </td>
                <td>
                    <div class="number">{{ $totalTasks }}</div>
                    <div class="label">Total Tasks</div>
                </td>
                <td>
                    <div class="number">{{ $completedTasks }}</div>
                    <div class="label">Completed</div>
                </td>
                <td>
                    <div class="number">{{ $overdueTasks }}</div>
                    <div class="label">Overdue</div>
                </td>
            </tr>
        </table>
    </div>

    @foreach($project->boards as $board)
    <div class="board-section">
        <div class="board-header">
            <h2>{{ $board->name }}</h2>
        </div>

        @foreach($board->columns as $column)
            @if($column->tasks->count() > 0)
            <div class="column-row">{{ $column->name }} ({{ $column->tasks->count() }})</div>
            <table class="task-table">
                <thead>
                    <tr>
                        <th width="40%">Task</th>
                        <th width="10%">Priority</th>
                        <th width="15%">Assignee</th>
                        <th width="12%">Due Date</th>
                        <th width="23%">Tags</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($column->tasks as $task)
                    <tr>
                        <td>{{ $task->title }}</td>
                        <td>
                            <span class="priority priority-{{ $task->priority ?? 'medium' }}">
                                {{ ucfirst($task->priority ?? 'Medium') }}
                            </span>
                        </td>
                        <td>{{ $task->assignee?->name ?? '-' }}</td>
                        <td class="{{ $task->isOverdue() ? 'overdue' : '' }}">
                            {{ $task->due_date?->format('M d') ?? '-' }}
                        </td>
                        <td>
                            @foreach($task->tags as $tag)
                            <span class="tag" style="background-color: {{ $tag->color }}">{{ $tag->name }}</span>
                            @endforeach
                        </td>
                    </tr>
                    @endforeach
                </tbody>
            </table>
            @endif
        @endforeach
    </div>
    @endforeach

    <div class="footer">
        PM Tool • Project Export • {{ now()->format('Y') }}
    </div>
</body>
</html>
