<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RolesPermissionsSeeder::class,  // Must be first — everything depends on roles
            LevelSeeder::class,
            SubjectSeeder::class,
            AcademicClassSeeder::class,
            TeacherSeeder::class,
            StudentSeeder::class,
            ParentSeeder::class,
            EvaluationSeeder::class,
            FinanceSeeder::class,
            TransportSeeder::class,
            ScheduleSeeder::class,
            NotificationSeeder::class,
        ]);

        $this->command->info('✅ Database seeded successfully!');
        $this->command->info('');
        $this->command->info('Demo accounts:');
        $this->command->table(
            ['Role', 'Email', 'Password'],
            [
                ['Admin',      'admin@ecole.com',      'admin123'],
                ['Director',   'director@ecole.com',   'director123'],
                ['Teacher',    'teacher@ecole.com',    'teacher123'],
                ['Student',    'student@ecole.com',    'student123'],
                ['Parent',     'parent@ecole.com',     'parent123'],
                ['Accountant', 'accountant@ecole.com', 'accountant123'],
            ]
        );
    }
}
