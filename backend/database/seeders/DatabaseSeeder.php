<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Role;
use App\Models\Permission;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Create Roles
        $roles = [
            'admin' => 'Administrateur',
            'director' => 'Directeur',
            'teacher' => 'Enseignant',
            'student' => 'Élève',
            'parent' => 'Parent',
            'accountant' => 'Comptable',
        ];

        foreach ($roles as $name => $displayName) {
            Role::firstOrCreate(
                ['name' => $name],
                ['display_name' => $displayName, 'guard_name' => 'api']
            );
        }

        // 2. Create Permissions (Basic set for testing)
        $permissions = [
            'dashboard.view',
            'users.view',
            'users.create',
            'users.edit',
            'users.delete',
            'students.view',
            'teachers.view',
            'classes.view',
            'schedules.view',
            'fees.view',
            'payments.view',
            'reports.view',
            'settings.view',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(
                ['name' => $permission],
                ['display_name' => ucwords(str_replace('.', ' ', $permission)), 'guard_name' => 'api']
            );
        }

        // 3. Link all permissions to Admin and Director
        $adminRole = Role::where('name', 'admin')->first();
        $directorRole = Role::where('name', 'director')->first();
        $allPermissions = Permission::all();

        $adminRole->syncPermissions($allPermissions);
        $directorRole->syncPermissions($allPermissions);

        // 4. Create Admin User
        $admin = User::firstOrCreate(
            ['email' => 'admin@ecole.com'],
            [
                'role_id' => $adminRole->id,
                'first_name' => 'Administrateur',
                'last_name' => 'Système',
                'password' => Hash::make('admin123'),
                'status' => 'active',
            ]
        );

        // Assign role through Spatie as well to be sure
        $admin->assignRole('admin');

        echo "Seeding complete. Admin user: admin@ecole.com / admin123\n";
    }
}
