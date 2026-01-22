<?php

namespace Database\Seeders;

use App\Models\Board;
use App\Models\Column;
use App\Models\Comment;
use App\Models\Project;
use App\Models\Subtask;
use App\Models\Tag;
use App\Models\Task;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // =============================================
        // USERS
        // =============================================
        $admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => Hash::make('password'),
        ]);

        $member1 = User::create([
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'password' => Hash::make('password'),
        ]);

        $member2 = User::create([
            'name' => 'Jane Smith',
            'email' => 'jane@example.com',
            'password' => Hash::make('password'),
        ]);

        $this->command->info('✓ Created 3 users (admin, john, jane)');

        // =============================================
        // WORKSPACE 1: Tech Startup
        // =============================================
        $workspace1 = Workspace::create([
            'name' => 'Tech Startup',
            'description' => 'Our main product development workspace',
            'owner_id' => $admin->id,
        ]);
        $workspace1->members()->attach($admin->id, ['role' => 'admin']);
        $workspace1->members()->attach($member1->id, ['role' => 'member']);
        $workspace1->members()->attach($member2->id, ['role' => 'member']);

        // Tags for Workspace 1
        $tags1 = [
            Tag::create(['workspace_id' => $workspace1->id, 'name' => 'Bug', 'color' => '#ef4444']),
            Tag::create(['workspace_id' => $workspace1->id, 'name' => 'Feature', 'color' => '#22c55e']),
            Tag::create(['workspace_id' => $workspace1->id, 'name' => 'Enhancement', 'color' => '#3b82f6']),
            Tag::create(['workspace_id' => $workspace1->id, 'name' => 'Documentation', 'color' => '#a855f7']),
            Tag::create(['workspace_id' => $workspace1->id, 'name' => 'Urgent', 'color' => '#f97316']),
        ];

        // Project 1: Mobile App
        $project1 = Project::create([
            'workspace_id' => $workspace1->id,
            'name' => 'Mobile App Development',
            'description' => 'React Native mobile application',
            'color' => '#6366f1',
            'status' => 'active',
        ]);

        $board1 = Board::create([
            'project_id' => $project1->id,
            'name' => 'Sprint Board',
            'is_default' => true,
            'position' => 1000,
        ]);

        $columns1 = [
            Column::create(['board_id' => $board1->id, 'name' => 'Backlog', 'color' => '#64748b', 'position' => 1000]),
            Column::create(['board_id' => $board1->id, 'name' => 'To Do', 'color' => '#3b82f6', 'position' => 2000]),
            Column::create(['board_id' => $board1->id, 'name' => 'In Progress', 'color' => '#f59e0b', 'position' => 3000]),
            Column::create(['board_id' => $board1->id, 'name' => 'Review', 'color' => '#a855f7', 'position' => 4000]),
            Column::create(['board_id' => $board1->id, 'name' => 'Done', 'color' => '#22c55e', 'position' => 5000, 'is_done_column' => true]),
        ];

        // Create sample tasks
        $this->createSampleTasks($columns1, [$admin, $member1, $member2], $tags1);

        // Project 2: Web Dashboard
        $project2 = Project::create([
            'workspace_id' => $workspace1->id,
            'name' => 'Web Dashboard',
            'description' => 'Admin dashboard for analytics',
            'color' => '#ec4899',
            'status' => 'active',
        ]);

        $board2 = Board::create([
            'project_id' => $project2->id,
            'name' => 'Main Board',
            'is_default' => true,
            'position' => 1000,
        ]);
        $board2->createDefaultColumns();

        // Project 3: API Backend
        $project3 = Project::create([
            'workspace_id' => $workspace1->id,
            'name' => 'API Backend',
            'description' => 'Laravel REST API',
            'color' => '#14b8a6',
            'status' => 'active',
        ]);

        $board3 = Board::create([
            'project_id' => $project3->id,
            'name' => 'Development Board',
            'is_default' => true,
            'position' => 1000,
        ]);
        $board3->createDefaultColumns();

        $this->command->info('✓ Created Workspace 1: Tech Startup (3 projects)');

        // =============================================
        // WORKSPACE 2: Marketing Team
        // =============================================
        $workspace2 = Workspace::create([
            'name' => 'Marketing Team',
            'description' => 'Marketing campaigns and content',
            'owner_id' => $member1->id,
        ]);
        $workspace2->members()->attach($member1->id, ['role' => 'admin']);
        $workspace2->members()->attach($member2->id, ['role' => 'member']);

        // Tags for Workspace 2
        Tag::create(['workspace_id' => $workspace2->id, 'name' => 'Social Media', 'color' => '#1da1f2']);
        Tag::create(['workspace_id' => $workspace2->id, 'name' => 'Email', 'color' => '#ea4335']);
        Tag::create(['workspace_id' => $workspace2->id, 'name' => 'Blog', 'color' => '#ff6900']);

        // Project 1: Q1 Campaign
        $project4 = Project::create([
            'workspace_id' => $workspace2->id,
            'name' => 'Q1 Campaign',
            'description' => 'First quarter marketing campaign',
            'color' => '#f43f5e',
            'status' => 'active',
        ]);

        $board4 = Board::create([
            'project_id' => $project4->id,
            'name' => 'Campaign Board',
            'is_default' => true,
            'position' => 1000,
        ]);
        $board4->createDefaultColumns();

        // Project 2: Content Calendar
        $project5 = Project::create([
            'workspace_id' => $workspace2->id,
            'name' => 'Content Calendar',
            'description' => 'Content planning and scheduling',
            'color' => '#8b5cf6',
            'status' => 'active',
        ]);

        $board5 = Board::create([
            'project_id' => $project5->id,
            'name' => 'Content Board',
            'is_default' => true,
            'position' => 1000,
        ]);
        $board5->createDefaultColumns();

        // Project 3: Brand Guidelines
        $project6 = Project::create([
            'workspace_id' => $workspace2->id,
            'name' => 'Brand Guidelines',
            'description' => 'Brand identity and guidelines',
            'color' => '#0ea5e9',
            'status' => 'active',
        ]);

        $board6 = Board::create([
            'project_id' => $project6->id,
            'name' => 'Guidelines Board',
            'is_default' => true,
            'position' => 1000,
        ]);
        $board6->createDefaultColumns();

        $this->command->info('✓ Created Workspace 2: Marketing Team (3 projects)');

        $this->command->info('');
        $this->command->info('🎉 Database seeding completed!');
        $this->command->info('');
        $this->command->info('Login credentials:');
        $this->command->info('  Admin: admin@example.com / password');
        $this->command->info('  Member 1: john@example.com / password');
        $this->command->info('  Member 2: jane@example.com / password');
    }

    /**
     * Create sample tasks with subtasks and comments.
     */
    private function createSampleTasks(array $columns, array $users, array $tags): void
    {
        $taskData = [
            // Backlog
            ['column' => 0, 'title' => 'Research competitor apps', 'priority' => 'low', 'assignee' => 0],
            ['column' => 0, 'title' => 'Define user personas', 'priority' => 'medium', 'assignee' => 1],
            
            // To Do
            ['column' => 1, 'title' => 'Design login screen', 'priority' => 'high', 'assignee' => 2, 'tags' => [1]],
            ['column' => 1, 'title' => 'Implement authentication API', 'priority' => 'high', 'assignee' => 0, 'tags' => [1]],
            ['column' => 1, 'title' => 'Write unit tests', 'priority' => 'medium', 'assignee' => 1, 'tags' => [3]],
            
            // In Progress
            ['column' => 2, 'title' => 'Build dashboard component', 'priority' => 'high', 'assignee' => 0, 'tags' => [1], 'subtasks' => ['Create layout', 'Add charts', 'Connect API']],
            ['column' => 2, 'title' => 'Fix navigation bug', 'priority' => 'urgent', 'assignee' => 1, 'tags' => [0, 4]],
            
            // Review
            ['column' => 3, 'title' => 'Profile page redesign', 'priority' => 'medium', 'assignee' => 2, 'tags' => [2], 'subtasks' => ['Update avatar', 'Add bio field', 'Social links']],
            
            // Done
            ['column' => 4, 'title' => 'Setup project structure', 'priority' => 'high', 'assignee' => 0, 'completed' => true],
            ['column' => 4, 'title' => 'Configure CI/CD pipeline', 'priority' => 'medium', 'assignee' => 0, 'completed' => true, 'tags' => [3]],
        ];

        $position = 1000;
        foreach ($taskData as $data) {
            $task = Task::create([
                'column_id' => $columns[$data['column']]->id,
                'title' => $data['title'],
                'description' => 'This is a sample task description for "' . $data['title'] . '".',
                'priority' => $data['priority'],
                'position' => $position,
                'assignee_id' => $users[$data['assignee']]->id,
                'created_by' => $users[0]->id,
                'due_date' => now()->addDays(rand(1, 14)),
                'completed_at' => isset($data['completed']) ? now() : null,
            ]);

            // Attach tags
            if (isset($data['tags'])) {
                foreach ($data['tags'] as $tagIndex) {
                    $task->tags()->attach($tags[$tagIndex]->id);
                }
            }

            // Create subtasks
            if (isset($data['subtasks'])) {
                $subtaskPosition = 1000;
                foreach ($data['subtasks'] as $index => $subtaskTitle) {
                    Subtask::create([
                        'task_id' => $task->id,
                        'title' => $subtaskTitle,
                        'position' => $subtaskPosition,
                        'is_completed' => $index === 0, // First subtask is completed
                        'completed_at' => $index === 0 ? now() : null,
                    ]);
                    $subtaskPosition += 1000;
                }
            }

            // Add a sample comment to some tasks
            if (rand(0, 1)) {
                Comment::create([
                    'task_id' => $task->id,
                    'user_id' => $users[rand(0, 2)]->id,
                    'content' => 'This is a sample comment on the task. Let me know if you need any help!',
                ]);
            }

            $position += 1000;
        }
    }
}
